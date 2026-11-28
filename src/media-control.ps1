param([string]$action)

$code = @"
using System;
using System.Runtime.InteropServices;
public class MediaKeys {
    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
    public static void Send(byte key) {
        keybd_event(key, 0, 0, 0);
        keybd_event(key, 0, 2, 0);
    }
}
"@

if (-not ([System.Management.Automation.PSTypeName]'MediaKeys').Type) {
    Add-Type -TypeDefinition $code -Language CSharp
}

switch ($action) {
    "playpause" { [MediaKeys]::Send(0xB3) }
    "next"      { [MediaKeys]::Send(0xB0) }
    "prev"      { [MediaKeys]::Send(0xB1) }
    "volup"     { [MediaKeys]::Send(0xAF) }
    "voldown"   { [MediaKeys]::Send(0xAE) }
}
