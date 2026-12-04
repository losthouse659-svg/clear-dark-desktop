# Clear Dark Desktop

[![License: MIT](https://img.shields.io/badge/License-MIT-00d8ff.svg)](LICENSE)
[![Platform: Windows 10/11](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0a0d14.svg)](#option-1-quick-install-recommended--no-nodejs-required)
[![Electron](https://img.shields.io/badge/Built%20with-Electron%20%2B%20Win32-6366f1.svg)](#architecture)

Open-source OLED dark glassmorphism desktop replacement, live atmospheric weather engine, and Focus Mode productivity hub for Windows 10/11.

## Feature Showcase

| Live Desktop & Weather Dashboard | Focus Mode & App Blocker |
| :---: | :---: |
| ![Clear Dark Desktop Home](assets/preview_home.png) | ![Clear Dark Desktop Focus Mode](assets/preview_focus.png) |

| Steam 3D Coverflow Hub | Downloads Monitor |
| :---: | :---: |
| ![Steam 3D Coverflow Hub](assets/preview_steam.png) | ![Downloads Monitor](assets/preview_downloads.png) |

| Live Snow & Physical Accumulation | First-Run Zero-Config Onboarding (EN / CS) |
| :---: | :---: |
| ![Live Snow Weather Engine](assets/preview_snow.png) | ![First-Run Language Setup](assets/preview_setup.png) |

---

## How to Download & Install

### Requirements
- **OS:** Windows 10 or Windows 11 (64-bit)
- **For Option 2 (Source):** [Node.js](https://nodejs.org/) v18+ and [Git](https://git-scm.com/)

### Option 1: Quick Install (Recommended — No Node.js Required)
1. Open the [GitHub Releases](https://github.com/losthouse659-svg/clear-dark-desktop/releases) page.
2. Download **`ClearDarkDesktop-Setup.exe`** from the latest release assets.
3. Run **`ClearDarkDesktop-Setup.exe`**.
   - If Windows SmartScreen appears, click **More info** → **Run anyway**.
   - The installer automatically deploys the app and Electron runtime to `%LocalAppData%\ClearDarkDesktop`, creates startup entries, and launches the dashboard.

### Option 2: Download & Run from Source (GitHub Repo)
1. **Clone the repository** (or click **Code → Download ZIP** and extract it):
   ```bash
   git clone https://github.com/losthouse659-svg/clear-dark-desktop.git
   cd clear-dark-desktop
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start the application:**
   ```bash
   npm start
   ```
   > **Tip (No Console Window):** You can also double-click **`run-desktop.vbs`** (silent launch) or **`start.bat`** inside the project folder. Both use portable relative paths and work from any directory.

---

## First-Run Setup (Automatic Configuration)

The very first time you launch **Clear Dark Desktop**, an English onboarding screen appears:

1. **Choose Your Language:** Click **English** or **Čeština**.
2. **Automatic Setup:** Right after you pick a language, the app automatically configures everything else in the background:
   - Saves your language preference (`en` or `cs`).
   - Registers **Auto-Start with Windows** (via Windows Login Items) so it launches automatically on boot.
   - Pins the dashboard to your desktop background (`WorkerW` layer behind desktop icons) and starts a background watchdog so it **always stays behind active application windows**.

---

## How to Use & Configure

### Desktop Navigation (Left Dock)
- **Home:** OLED clock, 9×9 LED weather matrix, live Spotify player & audio visualizer, volume card, and quick weather controls.
- **Downloads:** Real-time download monitor and quick file access.
- **Steam:** 3D coverflow launcher for your installed Steam games.
- **Focus:** Built-in productivity timer, Cyber-Zen desktop theme, and process blocker.

### Focus Mode Setup
1. Open the **Focus** tab from the left dock.
2. Choose a preset duration (`15 min`, `25 min`, `45 min`, `1h`, `2h`) or click directly into **Hours / Minutes / Seconds** to type any custom duration.
3. Toggle **Allowed Apps** (`Comet`, `Clipchamp`, `Antigravity`, `Spotify`, `Discord`, `Browsers`, `Games`) to choose which apps stay open during focus sessions.
4. *(Optional)* Enable **"Always show countdown in top mini pill"** so the floating top black pill displays the remaining time continuously without needing to click it.
5. Click **LOCK & START FOCUS** to activate the blocker and floating top HUD.

### Weather & Tray Controls
- **Live Weather:** Automatically syncs to your local weather on startup, or switch manually between **Snow**, **Rain**, **Overcast**, **Partly Cloudy**, **Clear Day**, **Clear Night (Aurora)**, and **Overcast Night**.
- **System Tray Icon:** Right-click the tray icon in the Windows taskbar to toggle desktop icons, restore the OLED wallpaper, bring the dashboard back to the desktop layer, or exit the app.
- **Shortcut:** Press `Ctrl + Alt + D` to refocus the dashboard if needed, or `Esc` inside any sub-view to return to Home.

---

## Architecture

- `main.js` / `preload.js` — Electron main process, Win32 window pinning, background watchdog, first-run auto-config, Focus Mode process blocker, Spotify/Media & Steam bridges.
- `src/` — OLED glassmorphism UI (`index.html`, `style.css`, `app.js`), weather particle canvas, and Focus Mode HUD.
- `DesktopPin.cs` / `DesktopFocus.cs` — Native C# Win32 utilities for `WorkerW` reparenting and keyboard focus routing (`AttachThreadInput`).
- `installer/` — Standalone Windows installer builder (`ClearDarkDesktopInstaller.cs`).

## License

Licensed under the [MIT License](LICENSE).
