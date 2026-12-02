using System;
using System.Runtime.InteropServices;

public class DesktopFocus {
    [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr OpenWindowStation(string lpszWinSta, bool fInherit, uint dwDesiredAccess);
    [DllImport("user32.dll", SetLastError = true)] public static extern bool SetProcessWindowStation(IntPtr hWinSta);
    [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);
    [DllImport("user32.dll", SetLastError = true)] public static extern bool SetThreadDesktop(IntPtr hDesktop);

    [DllImport("user32.dll")] public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
    [DllImport("user32.dll")] public static extern IntPtr FindWindowEx(IntPtr parentHandle, IntPtr childAfter, string className, string windowTitle);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern IntPtr SetFocus(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr hWnd, uint gaFlags);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();

    const uint GA_ROOT = 2;

    public static void Main(string[] args) {
        if (args.Length < 1) return;

        IntPtr hwinsta = OpenWindowStation("winsta0", false, 0x037F);
        if (hwinsta != IntPtr.Zero) SetProcessWindowStation(hwinsta);
        IntPtr hDesk = OpenDesktop("Default", 0, false, 0x01FF);
        if (hDesk != IntPtr.Zero) SetThreadDesktop(hDesk);

        string rawHwnd = args[0].Trim();
        long hwndVal = rawHwnd.StartsWith("0x", StringComparison.OrdinalIgnoreCase)
            ? Convert.ToInt64(rawHwnd.Substring(2), 16)
            : Convert.ToInt64(rawHwnd);
        IntPtr hWnd = new IntPtr(hwndVal);

        IntPtr root = GetAncestor(hWnd, GA_ROOT);
        if (root == IntPtr.Zero) root = FindWindow("Progman", null);

        IntPtr renderHwnd = FindWindowEx(hWnd, IntPtr.Zero, "Chrome_RenderWidgetHostHWND", null);
        IntPtr focusTarget = renderHwnd != IntPtr.Zero ? renderHwnd : hWnd;

        uint pid;
        uint curThread = GetCurrentThreadId();
        uint targetThread = GetWindowThreadProcessId(focusTarget, out pid);
        uint fgThread = root != IntPtr.Zero ? GetWindowThreadProcessId(root, out pid) : 0;

        if (fgThread != 0 && fgThread != curThread) AttachThreadInput(curThread, fgThread, true);
        if (targetThread != 0 && targetThread != curThread) AttachThreadInput(curThread, targetThread, true);

        if (root != IntPtr.Zero) SetForegroundWindow(root);
        SetFocus(hWnd);
        if (renderHwnd != IntPtr.Zero) SetFocus(renderHwnd);

        if (targetThread != 0 && targetThread != curThread) AttachThreadInput(curThread, targetThread, false);
        if (fgThread != 0 && fgThread != curThread) AttachThreadInput(curThread, fgThread, false);
    }
}
