# Clear Dark Desktop

[![License: MIT](https://img.shields.io/badge/License-MIT-00d8ff.svg)](LICENSE)
[![Platform: Windows 10/11](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0a0d14.svg)](#download--quick-install-windows-10--11)
[![Electron](https://img.shields.io/badge/Built%20with-Electron%20%2B%20Win32-6366f1.svg)](#architecture)

Open-source OLED dark glassmorphism desktop replacement, live atmospheric weather engine, and Focus Mode productivity hub for Windows 10/11.

## Preview

| Desktop Dashboard | Focus Mode & App Blocker |
| :---: | :---: |
| ![Clear Dark Desktop Dashboard](assets/render_preview.png) | ![Clear Dark Desktop Focus Mode](assets/preview_focus.png) |

## Features

- **Native Desktop Embedding (`WorkerW` + `DesktopFocus`)**:
  - Embeds directly behind Windows desktop icons via custom Win32/C# interop (`DesktopPin.cs`) without covering active application windows.
  - Solves `WS_CHILD` Electron keyboard focus via `DesktopFocus.cs` (`AttachThreadInput` + `SetFocus`), allowing direct typing into desktop inputs.
  - First-run bilingual onboarding (**Czech / English**).
- **Focus Mode (Cyber-Zen & App Blocker)**:
  - Custom countdown timer with preset durations and manual **Hours / Minutes / Seconds** input.
  - **Floating Top Mini-Pill** (`always-on-top` expandable HUD) showing remaining time during active focus sessions.
  - **Allowed Apps Whitelist & Game/Distraction Blocker**: Automatically launches Clipchamp and keeps whitelisted tools (Comet, Clipchamp, Antigravity, etc.) running while blocking games and distracting apps for the duration of the session.
- **Live Atmospheric Weather System** (auto-synced to real local weather + manual modes):
  - **Snow** with physical accumulation on desktop cards and open application windows, edge spill-over, cursor shoveling, snowballs & snowmen.
  - **Rain**, **Overcast / Fog**, **Partly Cloudy**, **Clear Day**, **Clear Night** (Aurora Borealis & meteors), and **Overcast Night**.
  - Dynamic 9×9 LED dot-matrix weather icon alongside the OLED clock.
  - Click-through **Overlay Window** rendering effects strictly behind active foreground app interiors.
- **Interactive Desktop Widgets**:
  - Live **Spotify** player, queue & audio visualizer.
  - **Volume** glass card, **Downloads** monitor & **Steam** game launcher hub with 3D coverflow.
- **Standalone Windows Installer**:
  - Includes a single-file `ClearDarkDesktop-Setup.exe` builder (`installer/ClearDarkDesktopInstaller.cs`) that deploys the app and Electron runtime to `%LocalAppData%\ClearDarkDesktop` and configures startup.

## Download & Quick Install (Windows 10 / 11)

Download **`ClearDarkDesktop-Setup.exe`** from [Releases](https://github.com/losthouse659-svg/clear-dark-desktop/releases) — it bundles the full app and Electron runtime, configures automatic startup on Windows boot, and launches immediately without needing Node.js.

## Running from Source

```bash
git clone https://github.com/losthouse659-svg/clear-dark-desktop.git
cd clear-dark-desktop
npm install
npm start
```

## Architecture

- `main.js` / `preload.js` — Electron main process, Win32 window pinning, Focus Mode process blocker, Spotify/Media & Steam bridges.
- `src/` — OLED glassmorphism UI (`index.html`, `style.css`, `app.js`), weather particle canvas, and Focus Mode HUD.
- `DesktopPin.cs` / `DesktopFocus.cs` — Native C# Win32 utilities for `WorkerW` reparenting and keyboard focus routing.
- `installer/` — Standalone Windows installer builder.

## License

Licensed under the [MIT License](LICENSE).
