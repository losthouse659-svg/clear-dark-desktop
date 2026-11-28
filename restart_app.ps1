$procs = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*clear-dark-desktop*' -and $_.Name -like '*electron*' }
foreach ($p in $procs) {
    try { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue } catch {}
}
Start-Sleep -Seconds 1
schtasks /run /tn ClearDarkDesktop
Start-Sleep -Seconds 3
for ($i = 0; $i -lt 10; $i++) {
    try {
        $info = Invoke-RestMethod -Uri 'http://127.0.0.1:45789/debug-views' -TimeoutSec 2
        Write-Output ("Connected! " + ($info | ConvertTo-Json -Compress))
        break
    } catch {
        Start-Sleep -Seconds 1
    }
}
