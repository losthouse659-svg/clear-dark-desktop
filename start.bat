@echo off
cd /d "%~dp0"
if exist "clear-dark-desktop.exe" (
  start "" "clear-dark-desktop.exe"
) else (
  start "" "node_modules\electron\dist\electron.exe" .
)
