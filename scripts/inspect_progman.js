const { execSync } = require('child_process');
const fs = require('fs');

const csCode = `
using System;
using System.Text;
using System.Runtime.InteropServices;

public class ProgmanInspect {
    [DllImport("user32.dll")] public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);
    [DllImport("user32.dll")] public static extern bool SetThreadDesktop(IntPtr hDesktop);
    [DllImport("user32.dll")] public static extern IntPtr FindWindow(string c, string t);
    [DllImport("user32.dll")] public static extern IntPtr FindWindowEx(IntPtr p, IntPtr c, string cl, string t);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
    [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    public delegate bool EnumChildProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr hWndParent, EnumChildProc lpEnumFunc, IntPtr lParam);

    public static void Main() {
        IntPtr hDesk = OpenDesktop("Default", 0, false, 0x01FF);
        if (hDesk != IntPtr.Zero) SetThreadDesktop(hDesk);

        IntPtr progman = FindWindow("Progman", null);
        Console.WriteLine("Progman: 0x" + progman.ToString("X"));

        EnumChildWindows(progman, (hWnd, lParam) => {
            StringBuilder sbClass = new StringBuilder(256);
            GetClassName(hWnd, sbClass, 256);
            StringBuilder sbTitle = new StringBuilder(256);
            GetWindowText(hWnd, sbTitle, 256);
            Console.WriteLine("  Child: 0x" + hWnd.ToString("X") + " class=" + sbClass + " title=" + sbTitle + " visible=" + IsWindowVisible(hWnd));
            return true;
        }, IntPtr.Zero);
    }
}
`;

fs.writeFileSync('C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\ProgmanInspect.cs', csCode);
execSync('C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe /nologo /out:C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\ProgmanInspect.exe C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\ProgmanInspect.cs');
const out = execSync('C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\ProgmanInspect.exe').toString();
console.log(out);
