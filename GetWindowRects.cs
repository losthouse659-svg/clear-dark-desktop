using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

public class Program {
    public struct RECT {
        public int Left, Top, Right, Bottom;
    }

    class WinItem {
        public long Hwnd;
        public int Left, Top, Width, Height;
        public bool IsMax;
        public bool IsFg;
        public string Title;
    }

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr OpenWindowStation(string lpszWinSta, bool fInherit, uint dwDesiredAccess);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool SetProcessWindowStation(IntPtr hWinSta);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool SetThreadDesktop(IntPtr hDesktop);

    [DllImport("user32.dll")]
    public static extern bool EnumDesktopWindows(IntPtr hDesktop, EnumWindowsProc lpfn, IntPtr lParam);
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool IsIconic(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern int GetClassName(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

    [DllImport("user32.dll")]
    public static extern int GetWindowLong(IntPtr hWnd, int nIndex);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    const int GWL_EXSTYLE = -20;
    const int WS_EX_TRANSPARENT = 0x00000020;
    const int WS_EX_TOOLWINDOW = 0x00000080;

    [DllImport("dwmapi.dll")]
    public static extern int DwmGetWindowAttribute(IntPtr hwnd, int dwAttribute, out int pvAttribute, int cbAttribute);

    [DllImport("dwmapi.dll", EntryPoint = "DwmGetWindowAttribute")]
    public static extern int DwmGetWindowAttributeRect(IntPtr hwnd, int dwAttribute, out RECT pvAttribute, int cbAttribute);

    const int DWMWA_EXTENDED_FRAME_BOUNDS = 9;
    const int DWMWA_CLOAKED = 14;
    const uint WINSTA_ALL = 0x037F;
    const uint DESKTOP_ALL = 0x01FF;

    static string EscapeJson(string s) {
        if (string.IsNullOrEmpty(s)) return "";
        var sb = new StringBuilder(s.Length);
        foreach (char c in s) {
            if (c == '\\') sb.Append("\\\\");
            else if (c == '"') sb.Append("\\\"");
            else if (c == '\n') sb.Append("\\n");
            else if (c == '\r') sb.Append("\\r");
            else if (c == '\t') sb.Append("\\t");
            else if (c < 0x20 || c == 0x7F) sb.Append(' ');
            else sb.Append(c);
        }
        return sb.ToString();
    }

    public static void Main() {
        Console.OutputEncoding = Encoding.UTF8;
        IntPtr hWinSta = OpenWindowStation("winsta0", false, WINSTA_ALL);
        if (hWinSta != IntPtr.Zero) {
            SetProcessWindowStation(hWinSta);
        }

        IntPtr hDesk = OpenDesktop("default", 0, false, DESKTOP_ALL);
        if (hDesk != IntPtr.Zero) {
            SetThreadDesktop(hDesk);
        }

        IntPtr fg = GetForegroundWindow();
        var items = new List<WinItem>();

        EnumDesktopWindows(hDesk, (hWnd, lParam) => {
            if (!IsWindowVisible(hWnd) || IsIconic(hWnd)) return true;

            int exStyle = GetWindowLong(hWnd, GWL_EXSTYLE);
            if ((exStyle & WS_EX_TRANSPARENT) != 0) return true;
            if ((exStyle & WS_EX_TOOLWINDOW) != 0) return true;

            int cloaked = 0;
            DwmGetWindowAttribute(hWnd, DWMWA_CLOAKED, out cloaked, sizeof(int));
            if (cloaked != 0) return true;

            RECT r;
            int hr = DwmGetWindowAttributeRect(hWnd, DWMWA_EXTENDED_FRAME_BOUNDS, out r, Marshal.SizeOf(typeof(RECT)));
            if (hr != 0 || (r.Right - r.Left <= 0)) {
                if (!GetWindowRect(hWnd, out r)) return true;
            }

            int w = r.Right - r.Left;
            int h = r.Bottom - r.Top;

            if (w < 150 || h < 60) return true;
            if (r.Bottom <= 0 || r.Top >= 1080 || r.Right <= 0 || r.Left >= 1920) return true;

            StringBuilder sbClass = new StringBuilder(256);
            GetClassName(hWnd, sbClass, 256);
            string cls = sbClass.ToString();
            if (cls == "Progman" || cls == "WorkerW" || cls == "Shell_TrayWnd" || cls == "Shell_SecondaryTrayWnd" || cls == "Windows.UI.Core.CoreWindow") return true;

            StringBuilder sbTitle = new StringBuilder(256);
            GetWindowText(hWnd, sbTitle, 256);
            string title = sbTitle.ToString().Trim();

            // Ignore self window and transparent/game overlays
            if (title.IndexOf("Clear Dark Desktop", StringComparison.OrdinalIgnoreCase) >= 0 ||
                title.IndexOf("Clear Dark Overlay", StringComparison.OrdinalIgnoreCase) >= 0 ||
                title.IndexOf("Discord Overlay", StringComparison.OrdinalIgnoreCase) >= 0 ||
                title.IndexOf("NVIDIA GeForce Overlay", StringComparison.OrdinalIgnoreCase) >= 0 ||
                title.IndexOf("GameOverlay", StringComparison.OrdinalIgnoreCase) >= 0 ||
                title.IndexOf("Windows Input Experience", StringComparison.OrdinalIgnoreCase) >= 0 ||
                title.IndexOf("Microsoft Text Input Application", StringComparison.OrdinalIgnoreCase) >= 0) return true;

            if (string.IsNullOrEmpty(title)) {
                uint pid = 0;
                GetWindowThreadProcessId(hWnd, out pid);
                if (pid > 0) {
                    try {
                        Process p = Process.GetProcessById((int)pid);
                        title = p.ProcessName;
                    } catch {}
                }
            }

            if (string.IsNullOrEmpty(title) || title == "Program Manager") return true;

            bool isMax = (w >= 1916 && h >= 1030 && r.Left <= 4 && r.Top <= 4);
            bool isFg = (hWnd == fg);

            items.Add(new WinItem {
                Hwnd = hWnd.ToInt64(),
                Left = r.Left,
                Top = r.Top,
                Width = w,
                Height = h,
                IsMax = isMax,
                IsFg = isFg,
                Title = EscapeJson(title)
            });

            return true;
        }, IntPtr.Zero);

        // Put foreground active window at the very top (index 0) if present
        int fgIdx = items.FindIndex(x => x.IsFg);
        if (fgIdx > 0) {
            var fgItem = items[fgIdx];
            items.RemoveAt(fgIdx);
            items.Insert(0, fgItem);
        }

        var jsonList = new List<string>();
        foreach (var it in items) {
            jsonList.Add(string.Format("{{\"id\":\"win_{0}\",\"x\":{1},\"y\":{2},\"w\":{3},\"h\":{4},\"isMax\":{5},\"isFg\":{6},\"title\":\"{7}\"}}",
                it.Hwnd, it.Left, it.Top, it.Width, it.Height, it.IsMax ? "true" : "false", it.IsFg ? "true" : "false", it.Title));
        }

        Console.WriteLine("[" + string.Join(",", jsonList.ToArray()) + "]");
    }
}
