const { execSync } = require('child_process');
const fs = require('fs');

const csCode = `
using System;
using System.Text;
using System.Runtime.InteropServices;

public class DesktopInspect {
    [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);
    [DllImport("user32.dll", SetLastError = true)] public static extern bool SetThreadDesktop(IntPtr hDesktop);
    [DllImport("user32.dll")] public static extern IntPtr FindWindow(string c, string t);
    [DllImport("user32.dll")] public static extern IntPtr FindWindowEx(IntPtr p, IntPtr c, string cl, string t);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
    [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    public static void Main() {
        IntPtr hDesk = OpenDesktop("Default", 0, false, 0x01FF);
        if (hDesk != IntPtr.Zero) {
            SetThreadDesktop(hDesk);
        }

        IntPtr progman = FindWindow("Progman", null);
        Console.WriteLine("Progman: " + progman + " (0x" + progman.ToString("X") + ") visible=" + IsWindowVisible(progman));

        IntPtr shellInProg = FindWindowEx(progman, IntPtr.Zero, "SHELLDLL_DefView", null);
        Console.WriteLine("  Progman -> SHELLDLL_DefView: 0x" + shellInProg.ToString("X"));

        Console.WriteLine("Enumerating top-level WorkerW windows:");
        EnumWindows((hWnd, lParam) => {
            StringBuilder sb = new StringBuilder(256);
            GetClassName(hWnd, sb, 256);
            if (sb.ToString() == "WorkerW") {
                IntPtr shell = FindWindowEx(hWnd, IntPtr.Zero, "SHELLDLL_DefView", null);
                Console.WriteLine("WorkerW: 0x" + hWnd.ToString("X") + " visible=" + IsWindowVisible(hWnd) + " contains SHELLDLL_DefView: 0x" + shell.ToString("X"));
            }
            return true;
        }, IntPtr.Zero);
    }
}
`;

fs.writeFileSync('C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\DesktopInspect.cs', csCode);
execSync('C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe /nologo /out:C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\DesktopInspect.exe C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\DesktopInspect.cs');
const out = execSync('C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\DesktopInspect.exe').toString();
console.log(out);
