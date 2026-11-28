Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(1200) | Out-Null
    $netTask.Result
}

try {
    [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media, ContentType = WindowsRuntime] | Out-Null
    $manager = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
    
    $session = $manager.GetCurrentSession()
    if (-not $session) {
        $sessions = $manager.GetSessions()
        foreach ($s in $sessions) {
            if ($s.SourceAppUserModelId -like "*Spotify*" -or $s.SourceAppUserModelId -like "*spotify*") {
                $session = $s
                break
            }
        }
        if (-not $session -and $sessions.Count -gt 0) {
            $session = $sessions[0]
        }
    }

    if ($session) {
        $prop = Await ($session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
        $info = $session.GetPlaybackInfo()
        $status = if ($info) { $info.PlaybackStatus.ToString() } else { "Unknown" }
        
        $obj = @{
            hasMedia = $true
            source = $session.SourceAppUserModelId
            title = $prop.Title
            artist = $prop.Artist
            album = $prop.AlbumTitle
            status = $status
        }
        $obj | ConvertTo-Json -Compress
    } else {
        '{"hasMedia":false}'
    }
} catch {
    '{"hasMedia":false, "error":"' + $_.Exception.Message.Replace('"', '\"') + '"}'
}
