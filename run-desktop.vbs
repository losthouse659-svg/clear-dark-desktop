Set fso = CreateObject("Scripting.FileSystemObject")
Set WshShell = CreateObject("WScript.Shell")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = appDir
rustExe = appDir & "\clear-dark-desktop.exe"
If fso.FileExists(rustExe) Then
  WshShell.Run """" & rustExe & """", 1, False
Else
  electron = appDir & "\node_modules\electron\dist\electron.exe"
  WshShell.Run """" & electron & """ """ & appDir & """", 1, False
End If
