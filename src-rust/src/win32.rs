use serde::Serialize;
use std::ffi::OsStr;
use std::os::windows::ffi::OsStrExt;
use std::path::Path;
use windows::core::PCWSTR;
use windows::Win32::Foundation::{BOOL, HWND, LPARAM, POINT, RECT, WPARAM};
use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS};
use windows::Win32::System::Registry::{RegCloseKey, RegOpenKeyExW, RegSetValueExW, HKEY_CURRENT_USER, KEY_WRITE, REG_SZ};
use windows::Win32::System::Threading::{AttachThreadInput, GetCurrentThreadId};
use windows::Win32::UI::Input::KeyboardAndMouse::{
    keybd_event, SetFocus, KEYEVENTF_KEYUP, VIRTUAL_KEY, VK_MEDIA_NEXT_TRACK,
    VK_MEDIA_PLAY_PAUSE, VK_MEDIA_PREV_TRACK, VK_VOLUME_DOWN, VK_VOLUME_UP,
};
use windows::Win32::UI::Shell::ShellExecuteW;
use windows::Win32::UI::WindowsAndMessaging::{
    EnumChildWindows, EnumWindows, FindWindowExW, FindWindowW, GetAncestor, GetClassNameW,
    GetForegroundWindow, GetParent, GetSystemMetrics, GetWindowLongPtrW, GetWindowTextLengthW,
    GetWindowTextW, GetWindowThreadProcessId, IsIconic, IsWindowVisible, SendMessageW, SetForegroundWindow,
    SetParent, SetWindowLongPtrW, SetWindowPos, ShowWindow, SystemParametersInfoW, GA_ROOT,
    GWL_EXSTYLE, GWL_STYLE, HWND_TOP, SM_CXSCREEN, SM_CYSCREEN, SPIF_SENDCHANGE,
    SPIF_UPDATEINIFILE, SPI_SETDESKWALLPAPER, SWP_FRAMECHANGED, SWP_NOACTIVATE, SWP_SHOWWINDOW,
    SW_RESTORE, SW_SHOWNORMAL, WM_COMMAND, WS_CHILD, WS_EX_APPWINDOW, WS_EX_TOOLWINDOW, WS_POPUP,
    WS_VISIBLE,
};

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct WindowLedge {
    pub title: String,
    pub x: i32,
    pub y: i32,
    pub width: i32,
    pub height: i32,
}

fn to_wide(s: &str) -> Vec<u16> {
    OsStr::new(s).encode_wide().chain(std::iter::once(0)).collect()
}

pub fn screen_size() -> (i32, i32) {
    unsafe { (GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN)) }
}

pub fn get_cursor_pos() -> (i32, i32) {
    unsafe {
        let mut pt = POINT::default();
        let _ = windows::Win32::UI::WindowsAndMessaging::GetCursorPos(&mut pt);
        (pt.x, pt.y)
    }
}

unsafe extern "system" fn enum_workerw_cb(hwnd: HWND, lparam: LPARAM) -> BOOL {
    let mut buf = [0u16; 256];
    let len = GetClassNameW(hwnd, &mut buf);
    if len > 0 {
        let cls = String::from_utf16_lossy(&buf[..len as usize]);
        if cls == "WorkerW" {
            let out = lparam.0 as *mut HWND;
            *out = hwnd;
        }
    }
    BOOL(1)
}

pub fn find_desktop_parent() -> HWND {
    unsafe {
        let progman_cls = to_wide("Progman");
        let progman = FindWindowW(PCWSTR(progman_cls.as_ptr()), PCWSTR::null()).unwrap_or(HWND(std::ptr::null_mut()));
        let mut workerw = HWND(std::ptr::null_mut());
        if !progman.0.is_null() {
            let _ = EnumChildWindows(progman, Some(enum_workerw_cb), LPARAM(&mut workerw as *mut HWND as isize));
        }
        if !workerw.0.is_null() {
            workerw
        } else {
            progman
        }
    }
}

pub fn pin_to_desktop(hwnd_raw: isize, if_needed: bool) {
    if hwnd_raw == 0 {
        return;
    }
    unsafe {
        let hwnd = HWND(hwnd_raw as *mut std::ffi::c_void);
        let parent_target = find_desktop_parent();
        if parent_target.0.is_null() {
            return;
        }

        let cur_ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
        let has_tool = (cur_ex & (WS_EX_TOOLWINDOW.0 as isize)) != 0
            && (cur_ex & (WS_EX_APPWINDOW.0 as isize)) == 0;
        let cur_parent = GetParent(hwnd).unwrap_or(HWND(std::ptr::null_mut()));

        if if_needed && cur_parent == parent_target && has_tool {
            return;
        }

        let new_ex = (cur_ex | (WS_EX_TOOLWINDOW.0 as isize)) & !(WS_EX_APPWINDOW.0 as isize);
        SetWindowLongPtrW(hwnd, GWL_EXSTYLE, new_ex);

        let cur_style = GetWindowLongPtrW(hwnd, GWL_STYLE);
        let new_style = (cur_style | (WS_CHILD.0 as isize) | (WS_VISIBLE.0 as isize)) & !(WS_POPUP.0 as isize);
        SetWindowLongPtrW(hwnd, GWL_STYLE, new_style);

        let _ = SetParent(hwnd, parent_target);
        let (sw, sh) = screen_size();
        let _ = ShowWindow(hwnd, SW_RESTORE);
        let _ = SetWindowPos(
            hwnd,
            HWND_TOP,
            0,
            0,
            sw,
            sh,
            SWP_SHOWWINDOW | SWP_NOACTIVATE | SWP_FRAMECHANGED,
        );
    }
}

pub fn focus_desktop_input(hwnd_raw: isize) {
    if hwnd_raw == 0 {
        return;
    }
    unsafe {
        let hwnd = HWND(hwnd_raw as *mut std::ffi::c_void);
        let mut root = GetAncestor(hwnd, GA_ROOT);
        if root.0.is_null() {
            let progman_cls = to_wide("Progman");
            root = FindWindowW(PCWSTR(progman_cls.as_ptr()), PCWSTR::null()).unwrap_or(HWND(std::ptr::null_mut()));
        }

        let rw_cls = to_wide("Chrome_RenderWidgetHostHWND");
        let render_hwnd = FindWindowExW(hwnd, HWND(std::ptr::null_mut()), PCWSTR(rw_cls.as_ptr()), PCWSTR::null())
            .unwrap_or(HWND(std::ptr::null_mut()));
        let target = if !render_hwnd.0.is_null() { render_hwnd } else { hwnd };

        let cur_thread = GetCurrentThreadId();
        let mut pid = 0u32;
        let target_thread = GetWindowThreadProcessId(target, Some(&mut pid));
        let fg_thread = if !root.0.is_null() {
            GetWindowThreadProcessId(root, Some(&mut pid))
        } else {
            0
        };

        if fg_thread != 0 && fg_thread != cur_thread {
            let _ = AttachThreadInput(cur_thread, fg_thread, true);
        }
        if target_thread != 0 && target_thread != cur_thread {
            let _ = AttachThreadInput(cur_thread, target_thread, true);
        }

        if !root.0.is_null() {
            let _ = SetForegroundWindow(root);
        }
        let _ = SetFocus(hwnd);
        if !render_hwnd.0.is_null() {
            let _ = SetFocus(render_hwnd);
        }

        if target_thread != 0 && target_thread != cur_thread {
            let _ = AttachThreadInput(cur_thread, target_thread, false);
        }
        if fg_thread != 0 && fg_thread != cur_thread {
            let _ = AttachThreadInput(cur_thread, fg_thread, false);
        }
    }
}

pub fn send_media_key(action: &str) {
    let vk: Option<VIRTUAL_KEY> = match action.to_lowercase().as_str() {
        "playpause" | "play" | "pause" => Some(VK_MEDIA_PLAY_PAUSE),
        "nexttrack" | "next" | "skip" => Some(VK_MEDIA_NEXT_TRACK),
        "previoustrack" | "prev" | "previous" => Some(VK_MEDIA_PREV_TRACK),
        "volup" | "volumeup" => Some(VK_VOLUME_UP),
        "voldown" | "volumedown" => Some(VK_VOLUME_DOWN),
        _ => None,
    };
    if let Some(key) = vk {
        unsafe {
            keybd_event(key.0 as u8, 0, Default::default(), 0);
            keybd_event(key.0 as u8, 0, KEYEVENTF_KEYUP, 0);
        }
    }
}

pub fn toggle_desktop_icons() {
    unsafe {
        let progman_cls = to_wide("Progman");
        let defview_cls = to_wide("SHELLDLL_DefView");
        let progman = FindWindowW(PCWSTR(progman_cls.as_ptr()), PCWSTR::null()).unwrap_or(HWND(std::ptr::null_mut()));
        let mut def_view = FindWindowExW(progman, HWND(std::ptr::null_mut()), PCWSTR(defview_cls.as_ptr()), PCWSTR::null())
            .unwrap_or(HWND(std::ptr::null_mut()));
        if def_view.0.is_null() {
            let workerw = find_desktop_parent();
            if !workerw.0.is_null() {
                def_view = FindWindowExW(workerw, HWND(std::ptr::null_mut()), PCWSTR(defview_cls.as_ptr()), PCWSTR::null())
                    .unwrap_or(HWND(std::ptr::null_mut()));
            }
        }
        if !def_view.0.is_null() {
            SendMessageW(def_view, WM_COMMAND, WPARAM(0x7402), LPARAM(0));
        }
    }
}

pub fn open_shell(target: &str) {
    unsafe {
        let op = to_wide("open");
        let file = to_wide(target);
        ShellExecuteW(
            HWND(std::ptr::null_mut()),
            PCWSTR(op.as_ptr()),
            PCWSTR(file.as_ptr()),
            PCWSTR::null(),
            PCWSTR::null(),
            SW_SHOWNORMAL,
        );
    }
}

pub fn set_wallpaper(img_path: &Path) -> bool {
    let wpath = to_wide(&img_path.to_string_lossy());
    unsafe {
        SystemParametersInfoW(
            SPI_SETDESKWALLPAPER,
            0,
            Some(wpath.as_ptr() as *mut std::ffi::c_void),
            SPIF_UPDATEINIFILE | SPIF_SENDCHANGE,
        )
        .is_ok()
    }
}

pub fn register_autostart(exe_path: &Path) -> bool {
    unsafe {
        let subkey = to_wide("Software\\Microsoft\\Windows\\CurrentVersion\\Run");
        let mut hkey = windows::Win32::System::Registry::HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, PCWSTR(subkey.as_ptr()), 0, KEY_WRITE, &mut hkey).is_err() {
            return false;
        }
        let val_name = to_wide("ClearDarkDesktop");
        let val_str = format!("\"{}\"", exe_path.to_string_lossy());
        let val_wide = to_wide(&val_str);
        let bytes = std::slice::from_raw_parts(val_wide.as_ptr() as *const u8, val_wide.len() * 2);
        let ok = RegSetValueExW(hkey, PCWSTR(val_name.as_ptr()), 0, REG_SZ, Some(bytes)).is_ok();
        let _ = RegCloseKey(hkey);
        ok
    }
}

struct LedgeCollector {
    list: Vec<WindowLedge>,
    self_pid: u32,
    screen_w: i32,
    screen_h: i32,
}

unsafe extern "system" fn enum_ledges_cb(hwnd: HWND, lparam: LPARAM) -> BOOL {
    let ctx = &mut *(lparam.0 as *mut LedgeCollector);
    if !IsWindowVisible(hwnd).as_bool() || IsIconic(hwnd).as_bool() {
        return BOOL(1);
    }

    let mut pid = 0u32;
    GetWindowThreadProcessId(hwnd, Some(&mut pid));
    if pid == ctx.self_pid {
        return BOOL(1);
    }

    let mut cloaked = 0u32;
    let _ = DwmGetWindowAttribute(
        hwnd,
        DWMWA_CLOAKED,
        &mut cloaked as *mut u32 as *mut std::ffi::c_void,
        std::mem::size_of::<u32>() as u32,
    );
    if cloaked != 0 {
        return BOOL(1);
    }

    let mut cls_buf = [0u16; 128];
    let cls_len = GetClassNameW(hwnd, &mut cls_buf);
    let cls = String::from_utf16_lossy(&cls_buf[..cls_len.max(0) as usize]);
    if matches!(
        cls.as_str(),
        "Progman" | "WorkerW" | "Shell_TrayWnd" | "Shell_SecondaryTrayWnd" | "Windows.UI.Core.CoreWindow"
    ) {
        return BOOL(1);
    }

    let title_len = GetWindowTextLengthW(hwnd);
    if title_len <= 0 {
        return BOOL(1);
    }
    let mut t_buf = vec![0u16; (title_len + 1) as usize];
    let actual = GetWindowTextW(hwnd, &mut t_buf);
    let title = String::from_utf16_lossy(&t_buf[..actual.max(0) as usize]);

    let mut rect = RECT::default();
    if DwmGetWindowAttribute(
        hwnd,
        DWMWA_EXTENDED_FRAME_BOUNDS,
        &mut rect as *mut RECT as *mut std::ffi::c_void,
        std::mem::size_of::<RECT>() as u32,
    )
    .is_err()
    {
        return BOOL(1);
    }

    let w = rect.right - rect.left;
    let h = rect.bottom - rect.top;
    if w >= 140 && h >= 80 && rect.top >= 0 && rect.top < ctx.screen_h - 40 && w < ctx.screen_w {
        ctx.list.push(WindowLedge {
            title,
            x: rect.left,
            y: rect.top,
            width: w,
            height: h,
        });
    }

    BOOL(1)
}

pub fn get_window_ledges() -> Vec<WindowLedge> {
    let (sw, sh) = screen_size();
    let mut collector = LedgeCollector {
        list: Vec::new(),
        self_pid: std::process::id(),
        screen_w: sw,
        screen_h: sh,
    };
    unsafe {
        let _ = EnumWindows(Some(enum_ledges_cb), LPARAM(&mut collector as *mut LedgeCollector as isize));
    }
    collector.list
}

pub fn get_foreground_fullscreen_title() -> Option<String> {
    unsafe {
        let fg = GetForegroundWindow();
        if fg.0.is_null() {
            return None;
        }
        let mut pid = 0u32;
        GetWindowThreadProcessId(fg, Some(&mut pid));
        if pid == std::process::id() {
            return None;
        }
        let mut cls_buf = [0u16; 128];
        let cls_len = GetClassNameW(fg, &mut cls_buf);
        let cls = String::from_utf16_lossy(&cls_buf[..cls_len.max(0) as usize]);
        if matches!(cls.as_str(), "Progman" | "WorkerW" | "Shell_TrayWnd") {
            return None;
        }
        let mut rect = RECT::default();
        if DwmGetWindowAttribute(
            fg,
            DWMWA_EXTENDED_FRAME_BOUNDS,
            &mut rect as *mut RECT as *mut std::ffi::c_void,
            std::mem::size_of::<RECT>() as u32,
        )
        .is_err()
        {
            return None;
        }
        let (sw, sh) = screen_size();
        let w = rect.right - rect.left;
        let h = rect.bottom - rect.top;
        if w >= sw - 8 && h >= sh - 8 {
            let len = GetWindowTextLengthW(fg);
            if len > 0 {
                let mut buf = vec![0u16; (len + 1) as usize];
                let act = GetWindowTextW(fg, &mut buf);
                return Some(String::from_utf16_lossy(&buf[..act.max(0) as usize]));
            }
        }
        None
    }
}
