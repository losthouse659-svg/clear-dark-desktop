Set fso = CreateObject("Scripting.FileSystemObject")
Set WshShell = CreateObject("WScript.Shell")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)
electron = appDir & "\node_modules\electron\dist\electron.exe"
WshShell.CurrentDirectory = appDir
cmd = """" & electron & """ """ & appDir & """"
WshShell.Run cmd, 1, False
