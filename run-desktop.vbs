Set WshShell = CreateObject("WScript.Shell")
appDir = "C:\Users\Lokas\.gemini\antigravity\scratch\clear-dark-desktop"
electron = appDir & "\node_modules\electron\dist\electron.exe"
WshShell.CurrentDirectory = appDir
cmd = """" & electron & """ """ & appDir & """"
WshShell.Run cmd, 1, False
