using System;
using System.Text;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public class DesktopPin {
    [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr OpenWindowStation(string lpszWinSta, bool fInherit, uint dwDesiredAccess);
    [DllImport("user32.dll", SetLastError = true)] public static extern bool SetProcessWindowStation(IntPtr hWinSta);
    [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);
    [DllImport("user32.dll", SetLastError = true)] public static extern bool SetThreadDesktop(IntPtr hDesktop);

    [DllImport("user32.dll")] public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
    [DllImport("user32.dll")] public static extern IntPtr FindWindowEx(IntPtr parentHandle, IntPtr childAfter, string className, string windowTitle);
    [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr hWndParent, EnumWindowsProc lpEnumFunc, IntPtr lParam);
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")] public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);
    [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll", EntryPoint = "GetWindowLongPtr")] public static extern IntPtr GetWindowLongPtr64(IntPtr hWnd, int nIndex);
    [DllImport("user32.dll", EntryPoint = "SetWindowLongPtr")] public static extern IntPtr SetWindowLongPtr64(IntPtr hWnd, int nIndex, IntPtr dwNewLong);

    const int GWL_STYLE = -16;
    const long WS_CHILD = 0x40000000L;
    const long WS_POPUP = 0x80000000L;
    const long WS_VISIBLE = 0x10000000L;
    static readonly IntPtr HWND_TOP = new IntPtr(0);
    const uint SWP_SHOWWINDOW = 0x0040;

    public static void Main(string[] args) {
        if (args.Length < 1) {
            Console.WriteLine("Usage: DesktopPin.exe <hwnd_decimal_or_hex>");
            return;
        }

        IntPtr hwinsta = OpenWindowStation("winsta0", false, 0x037F);
        if (hwinsta != IntPtr.Zero) SetProcessWindowStation(hwinsta);
        IntPtr hDesk = OpenDesktop("Default", 0, false, 0x01FF);
        if (hDesk != IntPtr.Zero) SetThreadDesktop(hDesk);

        IntPtr progman = FindWindow("Progman", null);
        IntPtr targetWorkerW = IntPtr.Zero;
        if (progman != IntPtr.Zero) {
            EnumChildWindows(progman, (hChild, lParam) => {
                StringBuilder sb = new StringBuilder(256);
                GetClassName(hChild, sb, 256);
                if (sb.ToString() == "WorkerW") {
                    targetWorkerW = hChild;
                }
                return true;
            }, IntPtr.Zero);
        }

        IntPtr parentToUse = targetWorkerW != IntPtr.Zero ? targetWorkerW : progman;

        string rawHwnd = args[0].Trim();
        long hwndVal = rawHwnd.StartsWith("0x", StringComparison.OrdinalIgnoreCase) 
            ? Convert.ToInt64(rawHwnd.Substring(2), 16) 
            : Convert.ToInt64(rawHwnd);
        IntPtr hWnd = new IntPtr(hwndVal);

        int screenW = Screen.PrimaryScreen.Bounds.Width;
        int screenH = Screen.PrimaryScreen.Bounds.Height;

        bool ifNeededOnly = args.Length > 1 && args[1] == "--if-needed";
        if (ifNeededOnly && GetParent(hWnd) == parentToUse) {
            return;
        }

        long style = GetWindowLongPtr64(hWnd, GWL_STYLE).ToInt64();
        style = (style | WS_CHILD | WS_VISIBLE) & ~WS_POPUP;
        SetWindowLongPtr64(hWnd, GWL_STYLE, new IntPtr(style));

        IntPtr prev = SetParent(hWnd, parentToUse);
        Console.WriteLine(string.Format("Reparented 0x{0:X} to Desktop WorkerW 0x{1:X}. Previous: 0x{2:X}", hwndVal, parentToUse.ToInt64(), prev.ToInt64()));

        ShowWindow(hWnd, 9); // SW_RESTORE
        SetWindowPos(hWnd, HWND_TOP, 0, 0, screenW, screenH, SWP_SHOWWINDOW);
        Console.WriteLine("DesktopPin successfully positioned window as permanent desktop background.");
    }
}
