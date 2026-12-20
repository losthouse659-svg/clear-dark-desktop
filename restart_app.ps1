Get-Process clear-dark-desktop -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process electron -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1
$rustExe = Join-Path $PSScriptRoot "clear-dark-desktop.exe"
if (Test-Path $rustExe) {
    Start-Process $rustExe -WorkingDirectory $PSScriptRoot
} else {
    schtasks /run /tn ClearDarkDesktop
}
Start-Sleep -Seconds 3
Invoke-RestMethod -Uri 'http://127.0.0.1:45789/game-sensor' -TimeoutSec 5 | ConvertTo-Json -Compress
