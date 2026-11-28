# Clear Dark Desktop

Custom OLED dark glassmorphism desktop replacement & live atmospheric weather engine for Windows 10/11 built with Electron.

## Features
- **Live Atmospheric Weather System** (auto-synced to real local weather + manual modes):
  - **Snow** with physical accumulation on desktop cards and open application windows, edge spill-over, cursor shoveling, snowballs & snowmen
  - **Rain**, **Overcast / Fog**, **Partly Cloudy**, **Clear Day**, **Clear Night** (with Aurora Borealis & meteors), **Overcast Night**
  - Dynamic 9×9 LED dot-matrix weather icon alongside the OLED clock
- **Interactive Desktop Widgets**:
  - Live **Spotify** player, queue & audio visualizer
  - **Volume** glass card & **Steam / Downloads** hub with 3D coverflow
  - Foreground click-through **Overlay Window** rendering effects on open Windows apps without blocking clicks or covering active app interiors
- **Standalone Windows Installer**:
  - Includes a single-file `ClearDarkDesktop-Setup.exe` builder (`ClearDarkDesktopInstaller.cs`) that deploys the app + Electron runtime to `%LocalAppData%\ClearDarkDesktop` and configures automatic startup on Windows boot.

## Download & Quick Install (Windows 10 / 11)
Download **`ClearDarkDesktop-Setup.exe`** from [Releases](https://github.com/losthouse659-svg/clear-dark-desktop/releases) — it bundles the full app and Electron runtime, configures automatic startup on Windows boot, and launches immediately without needing Node.js.

## Running from Source
```bash
npm install
npm start
```
