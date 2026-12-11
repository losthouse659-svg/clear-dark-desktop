const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage, globalShortcut, session } = require('electron');
const path = require('path');
const fs = require('fs');

// Ensure Web Audio API starts immediately without waiting for user gesture
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const http = require('http');
const https = require('https');
const os = require('os');
const { exec, execFile } = require('child_process');

const logFile = path.join(__dirname, 'launch_debug.log');
function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  try { fs.appendFileSync(logFile, line); } catch {}
  console.log(msg);
}

log('=== MAIN.JS LOADED ===');

// Strict single instance lock to prevent multiple desktop instances
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  log('Another instance of Clear Dark Desktop is already running. Quitting duplicate.');
  app.quit();
  process.exit(0);
}

app.on('second-instance', () => {
  log('Second instance launch intercepted. Focusing existing main window.');
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

process.on('uncaughtException', (err) => {
  log(`Uncaught Exception: ${err.stack || err}`);
});
process.on('unhandledRejection', (reason) => {
  log(`Unhandled Rejection: ${reason}`);
});

let mainWindow = null;
let overlayWindow = null;
let isWinterModeActive = true;
let isIciclesActive = true;
let isEdgeFrostActive = true;
let currentWeatherMode = 'snow';
let userCoordinates = { lat: 49.2089, lon: 16.4847, city: 'Brno-Žebětín' }; // { lat, lon, city }
let isAutoWeatherActive = true; // Auto-match live weather outside
let latestThermalState = { cpu: 0, gpuTemp: 50, gpuUtil: 0, tempScore: 50, isHot: false };
let tray = null;
let windowHwnd = null;

let pendingSpotifyCommands = [];
let latestSpotifyState = null;
let latestWeatherState = null;

// Configured application targets
const localAppDir = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
const APP_LAUNCHERS = {
  steam: 'start steam://open/main',
  discord: `"${path.join(localAppDir, 'Discord', 'Discord.exe')}"`,
  browser: 'start msedge',
  chrome: 'start msedge',
  spotify: 'start spotify:',
  cs2: 'start steam://rungameid/730',
  leetify: 'start https://leetify.com/app/profile/',
  faceit: 'start https://www.faceit.com/',
  weather: 'start https://wttr.in/Prague',
  rocketleague: 'start com.epicgames.launcher://apps/9773aa1aa54f4f7b80e44bef04986cea:530145df28a24424923f5828cc9031a1:Sugar?action=launch',
  forza: 'start steam://rungameid/2483190',
  dirt: 'start steam://rungameid/310560',
  dirtrally: 'start steam://rungameid/310560',
  ets2: 'start steam://rungameid/227300',
  oblivity: 'start steam://rungameid/1389990',
  assettocorsa: 'start steam://rungameid/244210',
  raft: 'start steam://rungameid/648800',
  borderlands2: 'start steam://rungameid/49520',
  thehunter: 'start steam://rungameid/518790',
  amongus: 'start steam://rungameid/945360',
  geometrydash: 'start steam://rungameid/322170',
  epic: `"${path.join(localAppDir, 'Epic Games', 'Launcher', 'EpicGamesLauncher.exe')}"`,
  totalcmd: '"C:\\Program Files\\totalcmd\\TOTALCMD64.EXE"',
  notepad: 'notepad.exe',
  cyberpunk: 'start steam://rungameid/1091500',
  doom: 'start steam://rungameid/379720',
  doometernal: 'start steam://rungameid/782330',
  gta5: 'start steam://rungameid/271590',
  witcher3: 'start steam://rungameid/292030',
  minecraft: 'start minecraft:',
  antigravity: `"${path.join(localAppDir, 'Programs', 'antigravity', 'Antigravity.exe')}"`,
  explorer: 'explorer.exe'
};

let backgroundWatchdogInterval = null;
let monitorsStarted = false;
let isPausedForGame = false;
let isManuallyHidden = false;
let activeBlockingGame = null;
let autoGameModeEnabled = true;
let gameWatchdogInterval = null;

const GAME_PROCESS_NAMES = [
  'cs2.exe',
  'csgo.exe',
  'gta5.exe',
  'playgtav.exe',
  'gta5_enhanced.exe',
  'gtavlauncher.exe',
  'rdr2.exe',
  'valorant-win64-shipping.exe',
  'rocketleague.exe',
  'forzahorizon5.exe',
  'cyberpunk2077.exe',
  'witcher3.exe',
  'doom.exe',
  'doometernalx64vk.exe',
  'eurotrucks2.exe',
  'acs.exe',
  'drt.exe'
];

function isAppSuspended() {
  return isPausedForGame || isManuallyHidden;
}

function suspendDesktop(reason, gameName = null) {
  if (reason === 'game') {
    isPausedForGame = true;
    activeBlockingGame = gameName;
    log(`[GameMode] Suspending Clear Dark Desktop for game: ${gameName}`);
  } else if (reason === 'manual') {
    isManuallyHidden = true;
    log('[Manual] Hiding/pausing Clear Dark Desktop');
  }

  try {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.destroy();
      overlayWindow = null;
    }
  } catch {}

  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.destroy();
      mainWindow = null;
      windowHwnd = null;
    }
  } catch {}

  updateTrayMenu();
}

function resumeDesktop() {
  if (isAppSuspended()) return;
  if (!mainWindow || mainWindow.isDestroyed()) {
    log('[GameMode] Resuming Clear Dark Desktop');
    createWindow();
  }
  updateTrayMenu();
}

function checkRunningGames(callback) {
  execFile('tasklist', ['/FO', 'CSV', '/NH'], { windowsHide: true }, (err, stdout) => {
    if (err || !stdout) {
      if (callback) callback(null);
      return;
    }
    const lower = stdout.toLowerCase();
    let detected = null;
    for (const proc of GAME_PROCESS_NAMES) {
      if (lower.includes(`"${proc}"`)) {
        detected = proc;
        break;
      }
    }

    if (autoGameModeEnabled) {
      if (detected && !isPausedForGame) {
        suspendDesktop('game', detected);
      } else if (!detected && isPausedForGame) {
        isPausedForGame = false;
        activeBlockingGame = null;
        resumeDesktop();
      }
    } else if (isPausedForGame) {
      isPausedForGame = false;
      activeBlockingGame = null;
      resumeDesktop();
    }

    if (callback) callback(detected);
  });
}

function startGameWatchdog() {
  if (gameWatchdogInterval) return;
  gameWatchdogInterval = setInterval(() => {
    checkRunningGames();
  }, 3000);
}

function pinToDesktop(ifNeeded = false) {
  if (!windowHwnd) return;
  const pinExe = path.join(__dirname, 'DesktopPin.exe');
  if (fs.existsSync(pinExe)) {
    const args = ifNeeded ? [windowHwnd, '--if-needed'] : [windowHwnd];
    if (!ifNeeded) log(`Executing DesktopPin: ${windowHwnd}`);
    execFile(pinExe, args, (err, stdout) => {
      if (err) {
        log(`DesktopPin error: ${err.message}`);
      } else if (!ifNeeded && stdout && stdout.trim()) {
        log(`DesktopPin output: ${stdout.trim()}`);
      }
    });
  }
}

function startBackgroundWatchdog() {
  if (backgroundWatchdogInterval) return;
  backgroundWatchdogInterval = setInterval(() => {
    if (mainWindow && !mainWindow.isDestroyed() && windowHwnd) {
      if (mainWindow.isAlwaysOnTop()) mainWindow.setAlwaysOnTop(false);
      pinToDesktop(true);
    }
  }, 15000);
}

function startSpotifyHttpBridge() {
  const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/spotify-state') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(latestSpotifyState || { hasMedia: false }));
      return;
    }

    if (req.method === 'POST' && req.url === '/spotify-state') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          log(`[Spotify Bridge] POST: ${data.title} | img: ${data.image} | Queue: ${data.nextTracks ? data.nextTracks.length : 0}`);
          latestSpotifyState = data;
          latestSpotifyState.timestamp = Date.now();
          if (mainWindow && !mainWindow.isDestroyed()) {
            log(`[Spotify Bridge] mainWindow exists, sending media-update: ${data.title}`);
            mainWindow.webContents.send('media-update', data);
          } else {
            log(`[Spotify Bridge] WARNING: mainWindow is null or destroyed!`);
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
        } catch (e) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: e.message }));
        }
      });
      return;
    }

    if (req.method === 'GET' && req.url === '/spotify-command') {
      const nextCmd = pendingSpotifyCommands.shift() || null;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(nextCmd || {}));
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/debug-views')) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.executeJavaScript(`
          Array.from(document.querySelectorAll('.screen-view')).map(v => ({
            id: v.id,
            classes: v.className,
            hasActive: v.classList.contains('active'),
            childrenCount: v.children.length,
            firstBanner: v.querySelector('.dot-text-banner')?.id
          }))
        `).then(info => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(info));
        }).catch(err => {
          res.writeHead(500);
          res.end(err.message);
        });
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/eval')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const code = parsedUrl.searchParams.get('code');
      if (mainWindow && !mainWindow.isDestroyed() && code) {
        mainWindow.webContents.executeJavaScript(code).then(resData => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ result: resData }));
        }).catch(err => {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        });
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/record-demo')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const outPath = parsedUrl.searchParams.get('path') || path.join(__dirname, 'assets', 'clear_dark_desktop_demo.mp4');
      if (!mainWindow || mainWindow.isDestroyed()) {
        res.writeHead(500);
        res.end('No window');
        return;
      }
      (async () => {
        try {
          const { spawn } = require('child_process');
          const ffmpeg = spawn('ffmpeg', [
            '-y', '-f', 'image2pipe', '-vcodec', 'png', '-r', '20', '-i', '-',
            '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', outPath
          ], { stdio: ['pipe', 'ignore', 'pipe'] });

          let ffErr = '';
          ffmpeg.stderr.on('data', d => { ffErr += d.toString(); });

          const prevMode = await mainWindow.webContents.executeJavaScript(`typeof currentWeatherMode !== 'undefined' ? currentWeatherMode : 'partlyCloudy'`);
          await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('home');`);

          const totalFrames = 360; // 18 seconds at 20fps
          for (let i = 0; i < totalFrames; i++) {
            const t0 = Date.now();
            if (i === 50) {
              await mainWindow.webContents.executeJavaScript(`document.querySelector('.ws-weather-chip[data-weather-mode="snow"]')?.click();`);
            } else if (i === 140) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('focus');`);
            } else if (i === 220) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('steam');`);
            } else if (i === 280) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('downloads');`);
            } else if (i === 330) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('home'); document.querySelector('.ws-weather-chip[data-weather-mode="${prevMode}"]')?.click();`);
            }
            const img = await mainWindow.webContents.capturePage();
            const ok = ffmpeg.stdin.write(img.toPNG());
            if (!ok) await new Promise(r => ffmpeg.stdin.once('drain', r));
            const wait = 50 - (Date.now() - t0);
            if (wait > 0) await new Promise(r => setTimeout(r, wait));
          }

          ffmpeg.stdin.end();
          await new Promise((resolve, reject) => {
            ffmpeg.on('close', code => code === 0 ? resolve() : reject(new Error(ffErr.slice(-500))));
          });

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', path: outPath }));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      })();
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/capture-page')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const outPath = parsedUrl.searchParams.get('path');
      if (mainWindow && !mainWindow.isDestroyed() && outPath) {
        mainWindow.webContents.capturePage().then(img => {
          fs.writeFileSync(outPath, img.toPNG());
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', path: outPath }));
        }).catch(err => {
          res.writeHead(500);
          res.end(err.message);
        });
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/pin')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const target = parsedUrl.searchParams.get('target') || 'progman';
      pinToDesktop(target);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ 
        status: 'ok', 
        target, 
        hwnd: windowHwnd, 
        pid: process.pid,
        handleHex: mainWindow ? mainWindow.getNativeWindowHandle().toString('hex') : null
      }));
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/switch-mode')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const targetMode = parsedUrl.searchParams.get('mode');
      if (mainWindow && !mainWindow.isDestroyed() && targetMode) {
        mainWindow.webContents.executeJavaScript(`
          switchMode('${targetMode}');
          document.querySelector('.screen-view.active')?.id;
        `).then(activeId => {
          log(`[Switch Mode] Switched to '${targetMode}', active ID is: ${activeId}`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', mode: targetMode, activeId }));
        }).catch(err => {
          log(`[Switch Mode] Error: ${err}`);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        });
      } else {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid' }));
      }
      return;
    }

    if (req.method === 'GET' && req.url === '/reload') {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.reloadIgnoringCache();
      }
      if (overlayWindow && !overlayWindow.isDestroyed()) {
        overlayWindow.webContents.reloadIgnoringCache();
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'reloaded' }));
      return;
    }

    if (req.method === 'GET' && req.url === '/capture') {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.capturePage().then(img => {
          const buf = img.toPNG();
          res.writeHead(200, { 'Content-Type': 'image/png' });
          res.end(buf);
        }).catch(err => {
          res.writeHead(500);
          res.end(err.message);
        });
      } else {
        res.writeHead(503);
        res.end('Window not ready');
      }
      return;
    }

    if (req.method === 'GET' && req.url === '/overlay-capture') {
      if (overlayWindow && !overlayWindow.isDestroyed()) {
        overlayWindow.webContents.capturePage().then(img => {
          const buf = img.toPNG();
          res.writeHead(200, { 'Content-Type': 'image/png' });
          res.end(buf);
        }).catch(err => {
          res.writeHead(500);
          res.end(err.message);
        });
      } else {
        res.writeHead(503);
        res.end('Overlay not ready');
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/overlay-eval')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const code = parsedUrl.searchParams.get('code');
      if (overlayWindow && !overlayWindow.isDestroyed() && code) {
        overlayWindow.webContents.executeJavaScript(code).then(resData => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ result: resData }));
        }).catch(err => {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        });
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/eval')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const code = parsedUrl.searchParams.get('code');
      if (mainWindow && !mainWindow.isDestroyed() && code) {
        mainWindow.webContents.executeJavaScript(code).then(resData => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ result: resData }));
        }).catch(err => {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        });
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/record-demo')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const outPath = parsedUrl.searchParams.get('path') || path.join(__dirname, 'assets', 'clear_dark_desktop_demo.mp4');
      if (!mainWindow || mainWindow.isDestroyed()) {
        res.writeHead(500);
        res.end('No window');
        return;
      }
      (async () => {
        try {
          const { spawn } = require('child_process');
          const ffmpeg = spawn('ffmpeg', [
            '-y', '-f', 'image2pipe', '-vcodec', 'png', '-r', '20', '-i', '-',
            '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', outPath
          ], { stdio: ['pipe', 'ignore', 'pipe'] });

          let ffErr = '';
          ffmpeg.stderr.on('data', d => { ffErr += d.toString(); });

          const prevMode = await mainWindow.webContents.executeJavaScript(`typeof currentWeatherMode !== 'undefined' ? currentWeatherMode : 'partlyCloudy'`);
          await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('home');`);

          const totalFrames = 360; // 18 seconds at 20fps
          for (let i = 0; i < totalFrames; i++) {
            const t0 = Date.now();
            if (i === 50) {
              await mainWindow.webContents.executeJavaScript(`document.querySelector('.ws-weather-chip[data-weather-mode="snow"]')?.click();`);
            } else if (i === 140) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('focus');`);
            } else if (i === 220) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('steam');`);
            } else if (i === 280) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('downloads');`);
            } else if (i === 330) {
              await mainWindow.webContents.executeJavaScript(`if (typeof switchMode === 'function') switchMode('home'); document.querySelector('.ws-weather-chip[data-weather-mode="${prevMode}"]')?.click();`);
            }
            const img = await mainWindow.webContents.capturePage();
            const ok = ffmpeg.stdin.write(img.toPNG());
            if (!ok) await new Promise(r => ffmpeg.stdin.once('drain', r));
            const wait = 50 - (Date.now() - t0);
            if (wait > 0) await new Promise(r => setTimeout(r, wait));
          }

          ffmpeg.stdin.end();
          await new Promise((resolve, reject) => {
            ffmpeg.on('close', code => code === 0 ? resolve() : reject(new Error(ffErr.slice(-500))));
          });

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', path: outPath }));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      })();
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/capture-page')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const outPath = parsedUrl.searchParams.get('path');
      if (mainWindow && !mainWindow.isDestroyed() && outPath) {
        mainWindow.webContents.capturePage().then(img => {
          fs.writeFileSync(outPath, img.toPNG());
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', path: outPath }));
        }).catch(err => {
          res.writeHead(500);
          res.end(err.message);
        });
      }
      return;
    }

    if (req.method === 'GET' && req.url.startsWith('/pin')) {
      const parsedUrl = new URL(req.url, 'http://127.0.0.1:45789');
      const target = parsedUrl.searchParams.get('target') || 'progman';
      pinToDesktop(target);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ 
        status: 'ok', 
        target, 
        hwnd: windowHwnd, 
        pid: process.pid,
        handleHex: mainWindow ? mainWindow.getNativeWindowHandle().toString('hex') : null
      }));
      return;
    }

    res.writeHead(404);
    res.end();
  });

  server.listen(45789, '127.0.0.1', () => {
    console.log('Spotify HTTP Bridge server running on 127.0.0.1:45789');
  });

  server.on('error', (err) => {
    console.warn('Spotify HTTP Bridge warning:', err.message);
  });
}

function createWindow() {
  log('createWindow called');
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.bounds;
  log(`Primary display bounds: ${width}x${height}`);

  mainWindow = new BrowserWindow({
    width: width,
    height: height,
    x: 0,
    y: 0,
    frame: false,
    transparent: false,
    backgroundColor: '#06070a',
    alwaysOnTop: false,
    skipTaskbar: true,
    minimizable: false,
    resizable: false,
    show: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.setSkipTaskbar(true);
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.webContents.on('console-message', (_e, _level, message) => {
    log(`[Renderer] ${message}`);
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.setSkipTaskbar(true);
    mainWindow.show();
    const handleBuf = mainWindow.getNativeWindowHandle();
    const hwndDecimal = handleBuf.readBigInt64LE ? handleBuf.readBigInt64LE(0).toString(10) : handleBuf.readInt32LE(0).toString(10);
    windowHwnd = hwndDecimal;
    log(`mainWindow ready-to-show triggered, HWND decimal: ${windowHwnd} (0x${BigInt(windowHwnd).toString(16)})`);
    log(`Window visible: ${mainWindow.isVisible()}, isMinimized: ${mainWindow.isMinimized()}, bounds: ${JSON.stringify(mainWindow.getBounds())}`);

    setTimeout(() => {
      pinToDesktop();
    }, 200);
  });

  mainWindow.on('show', () => {
    mainWindow.setSkipTaskbar(true);
    log('mainWindow show event fired');
  });

  mainWindow.on('focus', () => {
    mainWindow.setSkipTaskbar(true);
  });

  mainWindow.on('restore', () => {
    mainWindow.setSkipTaskbar(true);
  });

  // When minimize is attempted (e.g. Win+D), keep window restored on desktop
  mainWindow.on('minimize', (e) => {
    e.preventDefault();
    mainWindow.restore();
  });

  mainWindow.webContents.once('did-finish-load', () => {
    if (latestWeatherState && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('weather-update', latestWeatherState);
    }
    if (latestSpotifyState && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('media-update', latestSpotifyState);
    }
    setTimeout(async () => {
      try {
        if (mainWindow && !mainWindow.isDestroyed()) {
          const image = await mainWindow.webContents.capturePage();
          const previewPath = path.join(__dirname, 'assets', 'render_preview.png');
          fs.writeFileSync(previewPath, image.toPNG());
        }
      } catch (err) {
        console.error('Capture preview error:', err);
      }
    }, 1500);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    windowHwnd = null;
  });

  createOverlayWindow();

  try {
    createTray();
  } catch (err) {
    fs.appendFileSync(path.join(__dirname, 'error.log'), `Tray error: ${err.message}\n`);
  }

  // Start background monitoring loops once
  if (!monitorsStarted) {
    monitorsStarted = true;
    startSystemStatsMonitor();
    startRunningAppsMonitor();
    startInstalledGamesMonitor();
    startWindowLedgesMonitor();
    fetchWeather();
    setInterval(fetchWeather, 10 * 60 * 1000); // every 10 mins
  }
}

function createOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) return;
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.bounds;
  log(`createOverlayWindow called: ${width}x${height}`);

  overlayWindow = new BrowserWindow({
    title: 'Clear Dark Overlay',
    width: width,
    height: height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    show: false,
    enableLargerThanScreen: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.loadFile(path.join(__dirname, 'src', 'overlay.html'));

  overlayWindow.webContents.on('console-message', (_e, _level, message) => {
    log(`[Overlay] ${message}`);
  });

  overlayWindow.once('ready-to-show', () => {
    overlayWindow.setBounds({ x: 0, y: 0, width: width, height: height });
    overlayWindow.show();
    overlayWindow.setIgnoreMouseEvents(true, { forward: true });
    overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    log('overlayWindow visible and click-through topmost');
    if (currentWindowLedges && currentWindowLedges.length > 0) {
      overlayWindow.webContents.send('window-ledges-update', currentWindowLedges);
    }
    overlayWindow.webContents.send('winter-mode-state', isWinterModeActive);
    overlayWindow.webContents.send('icicles-state', isIciclesActive);
    overlayWindow.webContents.send('weather-mode-change', currentWeatherMode);
    overlayWindow.webContents.send('thermal-state', latestThermalState);
  });

  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });
}

// Keep overlay always on top
setInterval(() => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  }
}, 3000);

// Relay global cursor position to overlay so user can shovel snow off app windows
let lastOverlayCursorX = -9999;
let lastOverlayCursorY = -9999;
setInterval(() => {
  if (!overlayWindow || overlayWindow.isDestroyed()) return;
  if (!isWinterModeActive && currentWeatherMode !== 'snow') return;
  if (!currentWindowLedges || currentWindowLedges.length === 0) return;
  try {
    const pt = screen.getCursorScreenPoint();
    if (pt && (pt.x !== lastOverlayCursorX || pt.y !== lastOverlayCursorY)) {
      lastOverlayCursorX = pt.x;
      lastOverlayCursorY = pt.y;
      overlayWindow.webContents.send('overlay-cursor-pos', { x: pt.x, y: pt.y });
    }
  } catch {}
}, 30);

let prevCpuTimes = null;
function getCpuUsage() {
  const cpus = os.cpus();
  if (!cpus || cpus.length === 0) return 0;
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    for (const type in cpu.times) {
      total += cpu.times[type];
    }
    idle += cpu.times.idle;
  }
  if (!prevCpuTimes) {
    prevCpuTimes = { idle, total };
    return 5;
  }
  const idleDiff = idle - prevCpuTimes.idle;
  const totalDiff = total - prevCpuTimes.total;
  prevCpuTimes = { idle, total };
  if (totalDiff === 0) return 0;
  return Math.min(100, Math.max(0, Math.round((1 - idleDiff / totalDiff) * 100)));
}

function broadcastThermalState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('thermal-state', latestThermalState);
  }
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('thermal-state', latestThermalState);
  }
}

function checkGpuThermal() {
  exec('nvidia-smi --query-gpu=temperature.gpu,utilization.gpu --format=csv,noheader,nounits', (err, stdout) => {
    if (!err && stdout) {
      const parts = stdout.trim().split(',');
      if (parts.length >= 2) {
        const gpuTemp = parseInt(parts[0].trim(), 10) || 50;
        const gpuUtil = parseInt(parts[1].trim(), 10) || 0;
        const cpu = latestThermalState.cpu || 0;
        const tempScore = Math.max(gpuTemp, Math.round(35 + cpu * 0.5));
        const isHot = tempScore >= 65;
        latestThermalState = { cpu, gpuTemp, gpuUtil, tempScore, isHot };
        broadcastThermalState();
      }
    }
  });
}

function startSystemStatsMonitor() {
  checkGpuThermal();
  setInterval(checkGpuThermal, 4000);

  setInterval(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      const cpu = getCpuUsage();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const ramPercent = Math.round((usedMem / totalMem) * 100);
      const ramUsedGb = (usedMem / (1024 * 1024 * 1024)).toFixed(1);
      const ramTotalGb = (totalMem / (1024 * 1024 * 1024)).toFixed(1);

      latestThermalState.cpu = cpu;
      latestThermalState.tempScore = Math.max(latestThermalState.gpuTemp || 50, Math.round(35 + cpu * 0.5));
      latestThermalState.isHot = latestThermalState.tempScore >= 65;
      broadcastThermalState();

      mainWindow.webContents.send('system-stats', {
        cpu,
        ramPercent,
        ramUsedGb,
        ramTotalGb
      });
    }
  }, 2000);
}

const KNOWN_PROCESSES = {
  steam: ['steam.exe'],
  discord: ['Discord.exe'],
  browser: ['msedge.exe', 'chrome.exe'],
  spotify: ['Spotify.exe'],
  cs2: ['cs2.exe', 'csgo.exe']
};

function translateWeather(desc) {
  if (!desc) return 'Clear';
  const d = desc.toLowerCase();
  if (d.includes('rain') || d.includes('drizzle')) return 'Showers';
  if (d.includes('snow') || d.includes('blizzard')) return 'Snow';
  if (d.includes('fog') || d.includes('mist')) return 'Fog';
  if (d.includes('thunder')) return 'Thunderstorm';
  if (d.includes('overcast') || d.includes('cloudy')) return 'Cloudy';
  if (d.includes('partly')) return 'Partly Cloudy';
  if (d.includes('clear') || d.includes('sunny')) return 'Clear';
  return desc;
}

function getWeatherIcon(desc) {
  if (!desc) return '☀️';
  const d = desc.toLowerCase();
  if (d.includes('rain')) return '🌧️';
  if (d.includes('snow')) return '❄️';
  if (d.includes('fog') || d.includes('mist')) return '🌫️';
  if (d.includes('thunder')) return '⛈️';
  if (d.includes('cloudy') || d.includes('overcast')) return '☁️';
  if (d.includes('partly')) return '⛅';
  return '☀️';
}

function resolveWeatherModeFromCondition(rawDesc, tempC) {
  const d = String(rawDesc || '').toLowerCase();
  const t = parseInt(tempC, 10);
  const now = new Date();
  const hour = now.getHours();
  const isNight = (hour >= 17 || hour < 7);

  // If snow mentioned or freezing temperature with precipitation -> snow
  if (d.includes('snow') || d.includes('ice') || d.includes('sleet') || d.includes('blizzard') || (!isNaN(t) && t <= 0 && (d.includes('rain') || d.includes('cloud')))) {
    return 'snow';
  }
  // Rain / drizzle / showers / thunderstorm
  if (d.includes('rain') || d.includes('drizzle') || d.includes('shower') || d.includes('thunder')) {
    return 'rain';
  }
  // Overcast / fog / mist / haze
  if (d.includes('overcast') || d.includes('fog') || d.includes('mist') || d.includes('haze')) {
    return isNight ? 'overcastNight' : 'overcast';
  }
  // Partly cloudy
  if (d.includes('partly') || d.includes('cloud')) {
    return isNight ? 'overcastNight' : 'partlyCloudy';
  }
  // Clear / Sunny
  if (isNight) {
    return 'clearNight';
  }
  return 'clearDay';
}

function wmoCodeToCondition(code) {
  const c = Number(code);
  if (c === 0) return 'Clear';
  if (c === 1 || c === 2) return 'Partly cloudy';
  if (c === 3) return 'Overcast';
  if (c === 45 || c === 48) return 'Fog';
  if ((c >= 51 && c <= 57)) return 'Drizzle';
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return 'Rain';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'Snow';
  if (c >= 95) return 'Thunderstorm';
  return 'Partly cloudy';
}

function fetchWeather() {
  if (!userCoordinates) {
    const req = http.get('http://ip-api.com/json/?fields=status,city,lat,lon', { timeout: 4000 }, (res) => {
      let geoData = '';
      res.on('data', chunk => geoData += chunk);
      res.on('end', () => {
        try {
          const geoJson = JSON.parse(geoData);
          if (geoJson && geoJson.status === 'success' && geoJson.lat && geoJson.lon) {
            userCoordinates = {
              lat: Number(geoJson.lat),
              lon: Number(geoJson.lon),
              city: geoJson.city || 'Detected Location'
            };
            log(`[Geolocation Auto-IP] Detected location via ip-api: ${userCoordinates.city} (${userCoordinates.lat}, ${userCoordinates.lon})`);
            queryWttrWeather();
            return;
          }
        } catch (e) {}
        fetchGeoFallbackIpWhoIs();
      });
    });
    req.on('error', () => fetchGeoFallbackIpWhoIs());
    req.on('timeout', () => { req.destroy(); fetchGeoFallbackIpWhoIs(); });
    return;
  }
  queryWttrWeather();
}

function fetchGeoFallbackIpWhoIs() {
  const req = https.get('https://ipwho.is/', { timeout: 4000 }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const j = JSON.parse(data);
        if (j && j.success && j.latitude && j.longitude) {
          userCoordinates = {
            lat: Number(j.latitude),
            lon: Number(j.longitude),
            city: j.city || 'Detected Location'
          };
          log(`[Geolocation Fallback] Detected location via ipwho.is: ${userCoordinates.city}`);
        }
      } catch {}
      queryWttrWeather();
    });
  });
  req.on('error', () => queryWttrWeather());
  req.on('timeout', () => { req.destroy(); queryWttrWeather(); });
}

function emitWeatherPayload(tempC, rawDesc) {
  const detectedMode = resolveWeatherModeFromCondition(rawDesc, tempC);
  const detectedCity = (userCoordinates && userCoordinates.city) ? userCoordinates.city : 'Prague';
  const payload = {
    city: detectedCity,
    temp: `${Math.round(Number(tempC))}°C`,
    desc: translateWeather(rawDesc),
    rawDesc,
    icon: getWeatherIcon(rawDesc),
    weatherMode: detectedMode,
    isAuto: isAutoWeatherActive,
    coords: userCoordinates
  };
  latestWeatherState = payload;

  if (isAutoWeatherActive && detectedMode !== currentWeatherMode) {
    currentWeatherMode = detectedMode;
    log(`[Weather Auto] Live condition "${rawDesc}" (${payload.temp} in ${detectedCity}) mapped to mode: ${currentWeatherMode}`);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('weather-mode-change', currentWeatherMode);
    }
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.webContents.send('weather-mode-change', currentWeatherMode);
    }
  }

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('weather-update', payload);
  }
}

function queryWttrWeather() {
  const lat = userCoordinates ? userCoordinates.lat.toFixed(4) : '50.0755';
  const lon = userCoordinates ? userCoordinates.lon.toFixed(4) : '14.4378';
  const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day`;

  const omReq = https.get(openMeteoUrl, { timeout: 5000 }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        if (json && json.current && typeof json.current.temperature_2m !== 'undefined') {
          const rawDesc = wmoCodeToCondition(json.current.weather_code);
          emitWeatherPayload(json.current.temperature_2m, rawDesc);
          return;
        }
      } catch {}
      queryWttrFallback(`${lat},${lon}`);
    });
  });
  omReq.on('error', () => queryWttrFallback(`${lat},${lon}`));
  omReq.on('timeout', () => { omReq.destroy(); queryWttrFallback(`${lat},${lon}`); });
}

function queryWttrFallback(queryTarget) {
  const req = https.get(`https://wttr.in/${queryTarget}?format=j1`, {
    headers: { 'User-Agent': 'curl/7.68.0' },
    timeout: 5000
  }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        const cur = json.current_condition[0];
        if (!userCoordinates || !userCoordinates.city) {
          const area = json.nearest_area?.[0]?.areaName?.[0]?.value;
          if (area) userCoordinates = { ...(userCoordinates || {}), city: area };
        }
        emitWeatherPayload(cur.temp_C, cur.weatherDesc[0].value);
      } catch (e) {}
    });
  });
  req.on('error', () => {});
  req.on('timeout', () => req.destroy());
}

function startRunningAppsMonitor() {
  setInterval(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      exec('tasklist /NH /FO CSV', (err, stdout) => {
        if (err || !stdout) return;
        const lowerOut = stdout.toLowerCase();
        const active = {};
        for (const [key, exes] of Object.entries(KNOWN_PROCESSES)) {
          active[key] = exes.some(exe => lowerOut.includes(exe.toLowerCase()));
        }
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('running-apps', active);
        }
      });
    }
  }, 4000);
}

function updateTrayMenu() {
  if (!tray) return;

  const statusText = isPausedForGame
    ? `Clear Dark Desktop (Pozastaveno: ${activeBlockingGame})`
    : isManuallyHidden
      ? 'Clear Dark Desktop (Skryto)'
      : 'Clear Dark Desktop Dashboard';
  tray.setToolTip(statusText);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: isManuallyHidden ? 'Obnovit pozadí (Zobrazit)' : 'Skrýt / Pozastavit pozadí (Ctrl+Alt+H)',
      click: () => {
        if (isManuallyHidden) {
          isManuallyHidden = false;
          resumeDesktop();
        } else {
          suspendDesktop('manual');
        }
      }
    },
    {
      label: 'Automaticky vypnout při hrách (CS2, GTA...)',
      type: 'checkbox',
      checked: autoGameModeEnabled,
      click: (menuItem) => {
        autoGameModeEnabled = menuItem.checked;
        if (!autoGameModeEnabled && isPausedForGame) {
          isPausedForGame = false;
          activeBlockingGame = null;
          resumeDesktop();
        } else if (autoGameModeEnabled) {
          checkRunningGames();
        }
        updateTrayMenu();
      }
    },
    { type: 'separator' },
    {
      label: 'Zobrazit dashboard na ploše',
      click: () => {
        isManuallyHidden = false;
        if (!mainWindow || mainWindow.isDestroyed()) {
          createWindow();
          return;
        }
        mainWindow.show();
        mainWindow.focus();
      }
    },
    {
      label: 'Skrýt / Zobrazit ikony na ploše',
      click: () => {
        toggleDesktopIcons();
      }
    },
    {
      label: 'Obnovit tapetu (Dark OLED)',
      click: () => {
        applyWallpaper();
      }
    },
    { type: 'separator' },
    {
      label: 'Ukončit',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
}

function createTray() {
  if (tray) {
    updateTrayMenu();
    return;
  }

  const iconPath = path.join(__dirname, 'assets', 'icon.ico');
  let iconToUse = null;
  if (fs.existsSync(iconPath)) {
    iconToUse = nativeImage.createFromPath(iconPath);
  }

  if (!iconToUse || iconToUse.isEmpty()) {
    const pngPath = path.join(__dirname, 'assets', 'icon.png');
    if (fs.existsSync(pngPath)) {
      iconToUse = nativeImage.createFromPath(pngPath);
    }
  }

  if (!iconToUse) return;

  tray = new Tray(iconToUse);
  updateTrayMenu();
  tray.on('click', () => {
    if (isManuallyHidden) {
      isManuallyHidden = false;
      resumeDesktop();
      return;
    }
    if (!mainWindow) {
      if (!isPausedForGame) createWindow();
      return;
    }
    setTimeout(() => {
      pinToDesktop();
    }, 200);
  });
}

function getMediaInfoInternal(callback) {
  const scriptPath = path.join(__dirname, 'src', 'media-bridge.ps1');
  exec(`powershell -ExecutionPolicy Bypass -File "${scriptPath}"`, (err, stdout) => {
    if (err || !stdout) {
      callback({ hasMedia: false });
      return;
    }
    try {
      const data = JSON.parse(stdout.trim());
      callback(data);
    } catch {
      callback({ hasMedia: false });
    }
  });
}

function toggleDesktopIcons() {
  const psCmd = `
  $cur = (Get-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced' -Name 'HideIcons').HideIcons
  $newVal = if ($cur -eq 1) { 0 } else { 1 }
  Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced' -Name 'HideIcons' -Value $newVal
  Add-Type -TypeDefinition @"
  using System;
  using System.Runtime.InteropServices;
  public class Refresh {
      [DllImport("shell32.dll")]
      public static extern void SHChangeNotify(int wEventId, uint uFlags, IntPtr dwItem1, IntPtr dwItem2);
      public static void Do() { SHChangeNotify(0x8000000, 0, IntPtr.Zero, IntPtr.Zero); }
  }
"@
  [Refresh]::Do()
  `;
  exec(`powershell -Command "${psCmd}"`);
}

function applyWallpaper() {
  const wpPath = path.join(__dirname, 'assets', 'wallpaper.png');
  const psCmd = `
  Add-Type -TypeDefinition @"
  using System;
  using System.Runtime.InteropServices;
  public class Wall {
      [DllImport("user32.dll", CharSet = CharSet.Auto)]
      public static extern int SystemParametersInfo(int uAction, int uParam, string lpvParam, int fuWinIni);
      public static void SetWp(string path) { SystemParametersInfo(20, 0, path, 0x01 | 0x02); }
  }
"@
  [Wall]::SetWp("${wpPath}")
  `;
  exec(`powershell -Command "${psCmd}"`);
}

const KNOWN_GAME_COVERS = {
  '730': 'assets/games/cs2.jpg',
  '227300': 'assets/games/ets2.jpg',
  '310560': 'assets/games/dirtrally.jpg',
  '1389990': 'assets/games/oblivity.jpg',
  '2483190': 'assets/games/forza.jpg',
  '4001890': 'assets/games/4001890.jpg',
  'rocketleague': 'assets/games/rocketleague.jpg',
  '244210': 'assets/games/assettocorsa.jpg',
  '49520': 'assets/games/borderlands2.jpg',
  '648800': 'assets/games/raft.jpg',
  '518790': 'assets/games/thehunter.jpg',
  '945360': 'assets/games/amongus.jpg',
  '322170': 'assets/games/geometrydash.jpg',
  '397900': 'assets/games/businesstour.jpg',
  '1568590': 'assets/games/goosegooseduck.jpg',
  '431240': 'assets/games/golfwithyourfriends.jpg',
  '2631520': 'assets/games/sosops.jpg',
  '2384370': 'assets/games/straftat.jpg',
  '444200': 'assets/games/worldoftanks.jpg',
  '552990': 'assets/games/worldofwarships.jpg'
};

const activeArtworkFetches = new Set();
function resolveGameCover(appId, name) {
  if (KNOWN_GAME_COVERS[appId]) return KNOWN_GAME_COVERS[appId];

  // 1. Check local assets/games/ folder
  const localCover = path.join(__dirname, 'assets', 'games', `${appId}.jpg`);
  if (fs.existsSync(localCover)) {
    KNOWN_GAME_COVERS[appId] = `assets/games/${appId}.jpg`;
    return KNOWN_GAME_COVERS[appId];
  }

  // 2. Check local Steam client librarycache
  const steamCacheDir = path.join('C:\\Program Files (x86)\\Steam\\appcache\\librarycache', String(appId));
  if (fs.existsSync(steamCacheDir)) {
    try {
      const candidates = ['library_600x900.jpg', 'header.jpg', 'library_hero.jpg'];
      for (const cand of candidates) {
        const p = path.join(steamCacheDir, cand);
        if (fs.existsSync(p) && fs.statSync(p).size > 3000) {
          fs.copyFileSync(p, localCover);
          KNOWN_GAME_COVERS[appId] = `assets/games/${appId}.jpg`;
          return KNOWN_GAME_COVERS[appId];
        }
      }
      const files = fs.readdirSync(steamCacheDir).filter(f => f.endsWith('.jpg'));
      for (const f of files) {
        const p = path.join(steamCacheDir, f);
        if (fs.statSync(p).size > 6000) {
          fs.copyFileSync(p, localCover);
          KNOWN_GAME_COVERS[appId] = `assets/games/${appId}.jpg`;
          return KNOWN_GAME_COVERS[appId];
        }
      }
    } catch {}
  }

  // 3. Trigger automatic background fetch from Steam Web API for any new game
  if (!activeArtworkFetches.has(appId)) {
    activeArtworkFetches.add(appId);
    const apiUrl = `https://store.steampowered.com/api/appdetails?appids=${appId}`;
    https.get(apiUrl, { timeout: 7000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const appData = json[appId] && json[appId].data;
          const imgUrl = appData && (appData.header_image || appData.capsule_image);
          if (imgUrl) {
            const fileStream = fs.createWriteStream(localCover);
            https.get(imgUrl, (imgRes) => {
              imgRes.pipe(fileStream);
              fileStream.on('finish', () => {
                fileStream.close();
                KNOWN_GAME_COVERS[appId] = `assets/games/${appId}.jpg`;
                log(`[Game Cover] Successfully downloaded and cached real artwork for ${name} (${appId})`);
                if (mainWindow && !mainWindow.isDestroyed()) {
                  mainWindow.webContents.send('installed-games-update', getInstalledGamesList());
                }
              });
            }).on('error', () => {});
          }
        } catch {}
      });
    }).on('error', () => {
      activeArtworkFetches.delete(appId);
    });
  }

  // Reliable Steam CDN header fallback while downloading
  return `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg`;
}

function getInstalledGamesList() {
  const steamApps = 'C:\\Program Files (x86)\\Steam\\steamapps';
  const installedGames = [];

  // 1. Steam Installed Games
  if (fs.existsSync(steamApps)) {
    try {
      const files = fs.readdirSync(steamApps);
      for (const f of files) {
        if (f.startsWith('appmanifest_') && f.endsWith('.acf')) {
          const text = fs.readFileSync(path.join(steamApps, f), 'utf-8');
          const idMatch = text.match(/"appid"\s+"(\d+)"/);
          const nameMatch = text.match(/"name"\s+"([^"]+)"/);
          const stateMatch = text.match(/"StateFlags"\s+"(\d+)"/);

          const appId = idMatch ? idMatch[1] : null;
          const name = nameMatch ? nameMatch[1] : null;
          const stateFlags = stateMatch ? parseInt(stateMatch[1], 10) : 0;

          if (!appId || appId === '228980' || name === 'Steamworks Common Redistributables') continue;

          // StateFlags 4 means Fully Installed
          const isInstalled = (stateFlags & 4) !== 0;
          if (isInstalled && name) {
            const cover = resolveGameCover(appId, name);
            installedGames.push({
              id: `steam_${appId}`,
              appId: appId,
              name: name,
              cover: cover,
              tag: 'Installed',
              launchUrl: `steam://rungameid/${appId}`,
              source: 'Steam',
              installed: true
            });
          }
        }
      }
    } catch (err) {
      log('Error reading steam installed games: ' + err.message);
    }
  }

  // 2. Epic Games (Rocket League)
  const rlDir = path.join(os.homedir(), 'Epic Games', 'rocketleague');
  if (fs.existsSync(rlDir)) {
    installedGames.push({
      id: 'epic_rocketleague',
      appId: 'rocketleague',
      name: 'Rocket League',
      cover: 'assets/games/rocketleague.jpg',
      tag: 'Installed',
      launchUrl: 'com.epicgames.launcher://apps/9773aa1aa54f4f7b80e44bef04986cea:530145df28a24424923f5828cc9031a1:Sugar?action=launch',
      source: 'Epic Games',
      installed: true
    });
  }

  return installedGames;
}

let lastInstalledGamesJson = '';
function startInstalledGamesMonitor() {
  setInterval(() => {
    try {
      const currentList = getInstalledGamesList();
      const json = JSON.stringify(currentList);
      if (json !== lastInstalledGamesJson) {
        lastInstalledGamesJson = json;
        log(`[Games Monitor] Installed games changed (${currentList.length} games): ${currentList.map(g => g.name).join(', ')}`);
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('installed-games-update', currentList);
        }
      }
    } catch (e) {
      log('[Games Monitor] Error checking installed games: ' + e.message);
    }
  }, 3000);
}

let lastWindowLedgesJson = '';
let currentWindowLedges = [];

function getWindowLedges() {
  return new Promise((resolve) => {
    const exePath = path.join(__dirname, 'GetWindowRects3.exe');
    if (!fs.existsSync(exePath)) return resolve(null);
    let settled = false;
    const safetyTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, 2800);
    execFile(exePath, { timeout: 2500, windowsHide: true, encoding: 'utf8' }, (err, stdout, stderr) => {
      if (settled) return;
      settled = true;
      clearTimeout(safetyTimer);
      if (err || !stdout) {
        if (err) log(`[WindowLedges] execFile error: ${err.message} | stderr: ${stderr || ''}`);
        return resolve(null);
      }
      try {
        const sanitized = stdout.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
        const parsed = JSON.parse(sanitized);
        resolve(Array.isArray(parsed) ? parsed : null);
      } catch (parseErr) {
        log(`[WindowLedges] JSON parse error: ${parseErr.message} | raw: ${stdout.slice(0, 200)}`);
        resolve(null);
      }
    });
  });
}

let isFetchingLedges = false;
let lastLedgesFetchAt = 0;
function startWindowLedgesMonitor() {
  setInterval(async () => {
    const now = Date.now();
    if (isFetchingLedges) {
      if (now - lastLedgesFetchAt < 3200) return;
      isFetchingLedges = false;
    }
    isFetchingLedges = true;
    lastLedgesFetchAt = now;
    try {
      const list = await getWindowLedges();
      if (list === null) return;
      const json = JSON.stringify(list);
      if (json !== lastWindowLedgesJson) {
        lastWindowLedgesJson = json;
        currentWindowLedges = list;
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('window-ledges-update', list);
        }
        if (overlayWindow && !overlayWindow.isDestroyed()) {
          overlayWindow.webContents.send('window-ledges-update', list);
        }
      }
    } catch {} finally {
      isFetchingLedges = false;
    }
  }, 120);
}

let steamLiveSession = {
  appId: null,
  baseBytes: 0,
  sessionStartTime: 0,
  lastManifestBytes: 0
};

function checkSteamDownloadStatus() {
  const steamDir = 'C:\\Program Files (x86)\\Steam';
  const steamApps = path.join(steamDir, 'steamapps');
  const contentLogPath = path.join(steamDir, 'logs', 'content_log.txt');
  const dlDir = path.join(steamApps, 'downloading');

  if (!fs.existsSync(steamApps)) return { isDownloading: false };

  try {
    // 1. Check if downloading folder has active patch file
    let activePatchAppId = null;
    let patchMtime = 0;
    if (fs.existsSync(dlDir)) {
      const files = fs.readdirSync(dlDir);
      for (const f of files) {
        if (f.startsWith('state_') && f.endsWith('.patch')) {
          const m = f.match(/state_(\d+)_/);
          if (m) {
            activePatchAppId = m[1];
            try {
              const st = fs.statSync(path.join(dlDir, f));
              patchMtime = st.mtimeMs;
            } catch {}
          }
        }
      }
    }

    // 2. Parse content_log.txt for last download rate and timestamps
    let lastRateMbps = 0;
    let lastRateTime = 0;
    let lastStateLine = '';

    if (fs.existsSync(contentLogPath)) {
      try {
        const lines = fs.readFileSync(contentLogPath, 'utf-8').trim().split('\n');
        for (let i = lines.length - 1; i >= Math.max(0, lines.length - 150); i--) {
          const line = lines[i];
          if (!lastRateMbps) {
            const rateMatch = line.match(/Current download rate:\s+([\d.]+)\s+Mbps/i);
            if (rateMatch) {
              lastRateMbps = parseFloat(rateMatch[1]);
              const timeMatch = line.match(/\[(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\]/);
              if (timeMatch) lastRateTime = new Date(timeMatch[1]).getTime();
            }
          }
          if (!lastStateLine && (line.includes('state changed :') || line.includes('App update changed :') || line.includes('scheduler update :'))) {
            lastStateLine = line;
          }
        }
      } catch (e) {
        log('Error reading content_log.txt: ' + e.message);
      }
    }

    // 3. Find active appmanifest
    const files = fs.readdirSync(steamApps);
    let activeManifest = null;

    for (const f of files) {
      if (f.startsWith('appmanifest_') && f.endsWith('.acf')) {
        const full = path.join(steamApps, f);
        const text = fs.readFileSync(full, 'utf-8');
        const bToDl = text.match(/"BytesToDownload"\s+"(\d+)"/);
        const bDl = text.match(/"BytesDownloaded"\s+"(\d+)"/);
        const nameMatch = text.match(/"name"\s+"([^"]+)"/);
        const appIdMatch = text.match(/"appid"\s+"(\d+)"/);
        const stateMatch = text.match(/"StateFlags"\s+"(\d+)"/);

        if (bToDl && bDl) {
          const toDl = BigInt(bToDl[1]);
          const dl = BigInt(bDl[1]);
          if (toDl > 0n && dl < toDl) {
            const st = fs.statSync(full);
            activeManifest = {
              appId: appIdMatch ? appIdMatch[1] : null,
              name: nameMatch ? nameMatch[1] : 'Steam Hra',
              stateFlags: stateMatch ? parseInt(stateMatch[1], 10) : 0,
              bytesDownloaded: Number(dl),
              bytesToDownload: Number(toDl),
              manifestMtime: st.mtimeMs
            };
            break;
          }
        }
      }
    }

    if (!activeManifest) return { isDownloading: false };

    // Precise download activity determination:
    // StateFlags & 512 is Steam's UpdatePaused flag
    const isPausedFlag = (activeManifest.stateFlags & 512) !== 0;
    const now = Date.now();
    const isPatchActive = (now - patchMtime) < 15000;
    const isRateActive = (now - lastRateTime) < 90000 && lastRateMbps > 0.5;

    // Actively downloading if not paused and either patch is updating or rate was logged recently
    const isActuallyDownloading = !isPausedFlag && (isPatchActive || isRateActive);

    const speedMbps = isActuallyDownloading ? (lastRateMbps > 0 ? lastRateMbps : 60.0) : 0;
    const speedBytesPerSec = (speedMbps * 1000 * 1000) / 8;
    const speedMbSec = (speedBytesPerSec / (1024 * 1024)).toFixed(1);

    // Live in-memory persistent download session tracking (ticks down every second)
    if (!steamLiveSession.appId || steamLiveSession.appId !== activeManifest.appId) {
      steamLiveSession.appId = activeManifest.appId;
      steamLiveSession.baseBytes = activeManifest.bytesDownloaded;
      steamLiveSession.sessionStartTime = now;
      steamLiveSession.lastManifestBytes = activeManifest.bytesDownloaded;
    } else {
      if (activeManifest.bytesDownloaded > steamLiveSession.lastManifestBytes) {
        steamLiveSession.baseBytes = activeManifest.bytesDownloaded;
        steamLiveSession.sessionStartTime = now;
        steamLiveSession.lastManifestBytes = activeManifest.bytesDownloaded;
      }
    }

    let liveBytesDl = activeManifest.bytesDownloaded;
    if (isActuallyDownloading && speedBytesPerSec > 1000) {
      const elapsedSec = Math.max(0, (now - steamLiveSession.sessionStartTime) / 1000);
      liveBytesDl = steamLiveSession.baseBytes + Math.round(elapsedSec * speedBytesPerSec);
      liveBytesDl = Math.min(activeManifest.bytesToDownload, liveBytesDl);
    }

    const bytesRem = Math.max(0, activeManifest.bytesToDownload - liveBytesDl);
    const pct = Math.min(100, Math.max(0, Math.floor((liveBytesDl / activeManifest.bytesToDownload) * 100)));

    let remainTimeStr = 'Pozastaveno';
    let remainTimeFormatted = 'Pozastaveno';
    let etaClockStr = '--:--';
    let etaSubStr = 'Ve frontě Steamu';

    if (isActuallyDownloading && speedBytesPerSec > 50000) {
      const secRem = Math.round(bytesRem / speedBytesPerSec);
      const h = Math.floor(secRem / 3600);
      const m = Math.floor((secRem % 3600) / 60);
      const s = secRem % 60;

      const pad = (n) => String(n).padStart(2, '0');
      remainTimeFormatted = h > 0 ? `${h}h ${m}m ${pad(s)}s` : `${m}m ${pad(s)}s`;
      remainTimeStr = `${pad(h)}:${pad(m)}:${pad(s)}`; // e.g. 05:22:43

      const etaDate = new Date(now + secRem * 1000);
      etaClockStr = `${pad(etaDate.getHours())}:${pad(etaDate.getMinutes())}`;
      etaSubStr = `za ${h > 0 ? h + ' hod ' : ''}${m} min`;
    }

    const dlGb = (liveBytesDl / (1024 * 1024 * 1024)).toFixed(1);
    const totalGb = (activeManifest.bytesToDownload / (1024 * 1024 * 1024)).toFixed(1);

    return {
      isDownloading: true,
      isSuspended: !isActuallyDownloading,
      appId: activeManifest.appId,
      name: activeManifest.name,
      progress: pct,
      bytesDownloaded: liveBytesDl,
      bytesToDownload: activeManifest.bytesToDownload,
      dlFormatted: `${dlGb} GB / ${totalGb} GB`,
      speed: isActuallyDownloading ? `${speedMbps.toFixed(1)} Mbps (${speedMbSec} MB/s)` : '0.0 MB/s (Pozastaveno)',
      speedSimple: isActuallyDownloading ? `${speedMbps.toFixed(1)} Mbps` : '0.0 MB/s',
      remainTime: remainTimeFormatted,
      remainTimeRaw: remainTimeStr,
      eta: etaClockStr,
      etaSub: etaSubStr
    };
  } catch (err) {
    log('Error checking download status: ' + err.message);
  }
  return { isDownloading: false };
}

// IPC Handlers
ipcMain.handle('get-download-status', async () => {
  return checkSteamDownloadStatus();
});

ipcMain.handle('get-installed-games', async () => {
  return getInstalledGamesList();
});

ipcMain.handle('launch-app', async (_event, appName) => {
  log(`[Launch App] Request: ${appName}`);
  if (!appName) return { success: false, error: 'Empty appName' };

  if (appName.startsWith('steam://') || appName.startsWith('com.epicgames.') || appName.startsWith('http://') || appName.startsWith('https://')) {
    log(`[Launch App] Executing protocol URL: ${appName}`);
    exec(`start "" "${appName}"`, (err) => {
      if (err) log(`[Launch App] Protocol launch error: ${err.message}`);
    });
    return { success: true, app: appName };
  }

  const cmd = APP_LAUNCHERS[appName];
  if (cmd) {
    exec(cmd, (err) => {
      if (err) log(`[Launch App] Launch error: ${err.message}`);
    });
    return { success: true, app: appName };
  }

  // Direct start fallback
  exec(`start "" "${appName}"`, (err) => {
    if (err) log(`[Launch App] Fallback launch error: ${err.message}`);
  });
  return { success: true, app: appName };
});

ipcMain.handle('get-window-ledges', async () => {
  return currentWindowLedges;
});

ipcMain.on('winter-mode-state', (_event, active) => {
  isWinterModeActive = !!active;
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('winter-mode-state', isWinterModeActive);
  }
});

ipcMain.on('icicles-state', (_event, active) => {
  isIciclesActive = !!active;
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('icicles-state', isIciclesActive);
  }
});

ipcMain.handle('get-icicles-enabled', async () => {
  return isIciclesActive;
});

ipcMain.on('edge-frost-state', (_event, active) => {
  isEdgeFrostActive = !!active;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('edge-frost-state', isEdgeFrostActive);
  }
});

ipcMain.handle('get-edge-frost-enabled', async () => {
  return isEdgeFrostActive;
});

ipcMain.on('weather-mode-change', (_event, mode) => {
  currentWeatherMode = mode;
  log(`[Weather Mode] Switched manually to: ${mode}`);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('weather-mode-change', mode);
  }
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('weather-mode-change', mode);
  }
});

ipcMain.handle('get-weather-mode', async () => {
  return currentWeatherMode;
});

ipcMain.on('auto-weather-state', (_event, active) => {
  isAutoWeatherActive = !!active;
  log(`[Weather Auto] Auto weather state set to: ${isAutoWeatherActive}`);
  if (isAutoWeatherActive && latestWeatherState) {
    const detected = resolveWeatherModeFromCondition(latestWeatherState.rawDesc || latestWeatherState.desc, latestWeatherState.temp);
    if (detected) {
      currentWeatherMode = detected;
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('weather-mode-change', currentWeatherMode);
      if (overlayWindow && !overlayWindow.isDestroyed()) overlayWindow.webContents.send('weather-mode-change', currentWeatherMode);
    }
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('auto-weather-state', isAutoWeatherActive);
  }
});

ipcMain.handle('get-auto-weather-enabled', async () => {
  return isAutoWeatherActive;
});

ipcMain.on('update-user-location', (_event, coords) => {
  if (coords && coords.lat && coords.lon) {
    const lat = Number(coords.lat);
    const lon = Number(coords.lon);
    userCoordinates = {
      lat,
      lon,
      city: coords.city || (userCoordinates && userCoordinates.city) || ''
    };
    if (!userCoordinates.city) {
      https.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=cs`, { timeout: 3500 }, (res) => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => {
          try {
            const j = JSON.parse(d);
            const city = j.city || j.locality || j.principalSubdivision;
            if (city && userCoordinates) userCoordinates.city = city;
          } catch {}
          fetchWeather();
        });
      }).on('error', () => fetchWeather());
      return;
    }
    log(`[Geolocation GPS] Received exact user coords: ${lat.toFixed(4)}, ${lon.toFixed(4)} (${userCoordinates.city})`);
    fetchWeather();
  }
});

ipcMain.on('refresh-weather', () => {
  userCoordinates = null;
  fetchWeather();
});

ipcMain.on('snow-splat-relay', (_event, data) => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('snow-splat', data);
  }
});

ipcMain.handle('install-game', async (_event, appId) => {
  log(`[Steam Install] Initiating download for AppId: ${appId}`);
  exec(`start "" "steam://install/${appId}"`, (err) => {
    if (err) log(`[Steam Install] Error: ${err.message}`);
  });
  return { success: true, appId };
});

ipcMain.handle('media-control', async (_event, action, extra = {}) => {
  log(`[Media Control] Action received: ${action}`);
  let cmdAction = action;
  let psAction = String(action).toLowerCase();

  if (psAction === 'playpause' || psAction === 'play' || psAction === 'pause') {
    cmdAction = 'playPause';
    psAction = 'playpause';
  } else if (psAction === 'nexttrack' || psAction === 'next' || psAction === 'skip') {
    cmdAction = 'nextTrack';
    psAction = 'next';
  } else if (psAction === 'previoustrack' || psAction === 'prev' || psAction === 'previous') {
    cmdAction = 'previousTrack';
    psAction = 'prev';
  } else if (psAction === 'volup' || psAction === 'volumeup') {
    psAction = 'volup';
  } else if (psAction === 'voldown' || psAction === 'volumedown') {
    psAction = 'voldown';
  }

  // Enqueue for direct Spicetify execution
  pendingSpotifyCommands.push({ action: cmdAction, ...extra });
  
  // Also send fallback Windows hardware media key
  const scriptPath = path.join(__dirname, 'src', 'media-control.ps1');
  exec(`powershell -ExecutionPolicy Bypass -File "${scriptPath}" -action "${psAction}"`, (err) => {
    if (err) log(`[Media Control] Hardware key error: ${err.message}`);
  });
  return { success: true, action: cmdAction, psAction };
});

ipcMain.handle('open-wallpaper-dialog', async () => {
  const { dialog } = require('electron');
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Vybrat tapetu na plochu',
      buttonLabel: 'Nastavit jako tapetu',
      filters: [
        { name: 'Obrázky (JPG, PNG, WebP)', extensions: ['jpg', 'jpeg', 'png', 'webp', 'bmp'] }
      ],
      properties: ['openFile']
    });

    if (!result.canceled && result.filePaths && result.filePaths.length > 0) {
      const selectedPath = result.filePaths[0];
      const buffer = fs.readFileSync(selectedPath);
      const ext = path.extname(selectedPath).toLowerCase().replace('.', '');
      const mime = ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : 'image/jpeg');
      const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`;
      const fileName = path.basename(selectedPath);
      return { success: true, filePath: selectedPath, fileName, dataUrl };
    }
  } catch (err) {
    log(`[Wallpaper Dialog] Error: ${err.message}`);
  }
  return { success: false, canceled: true };
});

ipcMain.handle('save-and-set-wallpaper', async (_event, dataUrlOrPath) => {
  try {
    const customWpPath = path.join(__dirname, 'assets', 'custom_wallpaper.png');
    if (typeof dataUrlOrPath === 'string' && dataUrlOrPath.startsWith('data:image')) {
      const base64Data = dataUrlOrPath.replace(/^data:image\/\w+;base64,/, '');
      fs.writeFileSync(customWpPath, Buffer.from(base64Data, 'base64'));
    } else if (typeof dataUrlOrPath === 'string' && fs.existsSync(dataUrlOrPath)) {
      fs.copyFileSync(dataUrlOrPath, customWpPath);
    } else {
      return { success: false, error: 'Invalid data' };
    }

    // Set Windows desktop wallpaper
    const escapedPath = customWpPath.replace(/\\/g, '\\\\');
    const psCmd = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class Wall {
    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern int SystemParametersInfo(int uAction, int uParam, string lpvParam, int fuWinIni);
    public static void SetWp(string path) { SystemParametersInfo(20, 0, path, 0x01 | 0x02); }
}
"@
[Wall]::SetWp("${escapedPath}")
`;
    exec(`powershell -Command "${psCmd}"`);
    log(`[Wallpaper] Custom wallpaper set to ${customWpPath}`);
    return { success: true, path: customWpPath };
  } catch (err) {
    log(`[Wallpaper] Error: ${err.message}`);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('get-media-info', async () => {
  if (latestSpotifyState && Date.now() - latestSpotifyState.timestamp < 4000) {
    return latestSpotifyState;
  }
  return new Promise((resolve) => {
    getMediaInfoInternal((data) => resolve(data));
  });
});

ipcMain.handle('toggle-desktop-icons', async () => {
  toggleDesktopIcons();
  return { success: true };
});

ipcMain.handle('set-wallpaper', async () => {
  applyWallpaper();
  return { success: true };
});

ipcMain.handle('minimize-window', async () => {
  if (mainWindow) mainWindow.blur();
  return { success: true };
});

ipcMain.handle('close-app', async () => {
  app.exit(0);
  return { success: true };
});

ipcMain.on('focus-desktop-input', () => {
  if (!mainWindow || mainWindow.isDestroyed() || !windowHwnd) return;
  const focusExe = path.join(__dirname, 'DesktopFocus.exe');
  if (fs.existsSync(focusExe)) {
    execFile(focusExe, [windowHwnd], () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.focus();
      }
    });
  } else {
    mainWindow.focus();
    mainWindow.webContents.focus();
  }
});

ipcMain.handle('complete-first-run-setup', async (_event, lang) => {
  try {
    app.setLoginItemSettings({
      openAtLogin: true,
      path: process.execPath,
      args: [app.getAppPath()]
    });
  } catch (e) {
    log(`setLoginItemSettings error: ${e.message}`);
  }

  try {
    const setupPath = path.join(app.getPath('userData'), 'setup-state.json');
    fs.writeFileSync(setupPath, JSON.stringify({
      language: lang === 'en' ? 'en' : 'cs',
      autoStart: true,
      alwaysBackground: true,
      configuredAt: new Date().toISOString()
    }, null, 2));
  } catch (e) {
    log(`setup-state write error: ${e.message}`);
  }

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setAlwaysOnTop(false);
    mainWindow.setSkipTaskbar(true);
  }
  pinToDesktop(false);
  startBackgroundWatchdog();

  return { success: true, autoStart: true, alwaysBackground: true };
});

function httpGetJson(urlStr) {
  const https = require('https');
  return new Promise((resolve, reject) => {
    const req = https.get(urlStr, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClearDarkDesktop/1.0' },
      timeout: 8000
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('Request timeout')); });
  });
}

ipcMain.handle('load-i18n-cache', async (_event, lang) => {
  try {
    const safeLang = String(lang || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeLang) return {};
    const filePath = path.join(app.getPath('userData'), 'i18n', `${safeLang}.json`);
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {}
  return {};
});

ipcMain.handle('save-i18n-cache', async (_event, { lang, dict }) => {
  try {
    const safeLang = String(lang || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeLang || !dict || typeof dict !== 'object') return false;
    const dir = path.join(app.getPath('userData'), 'i18n');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const filePath = path.join(dir, `${safeLang}.json`);
    fs.writeFileSync(filePath, JSON.stringify(dict, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('translate-texts', async (_event, { targetLang, texts }) => {
  const safeLang = String(targetLang || '').trim();
  if (!safeLang || !Array.isArray(texts) || texts.length === 0) return {};

  const dir = path.join(app.getPath('userData'), 'i18n');
  const filePath = path.join(dir, `${safeLang.replace(/[^a-zA-Z0-9_-]/g, '')}.json`);
  let existing = {};
  try {
    if (fs.existsSync(filePath)) existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {}

  const uniqueMissing = Array.from(new Set(texts.filter(t => typeof t === 'string' && t.trim().length > 0 && !existing[t])));
  if (uniqueMissing.length === 0) return existing;

  const SEP = '\n[[[CD_SEP_99]]]\n';
  const chunks = [];
  let current = [];
  let curLen = 0;
  for (const t of uniqueMissing) {
    if (current.length >= 18 || curLen + t.length > 1400) {
      if (current.length) chunks.push(current);
      current = [t];
      curLen = t.length;
    } else {
      current.push(t);
      curLen += t.length + SEP.length;
    }
  }
  if (current.length) chunks.push(current);

  for (const chunk of chunks) {
    const joined = chunk.join(SEP);
    let translatedParts = null;
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(safeLang)}&dt=t&q=${encodeURIComponent(joined)}`;
      const json = await httpGetJson(url);
      if (Array.isArray(json) && Array.isArray(json[0])) {
        const fullTranslated = json[0].map(seg => (seg && seg[0]) ? seg[0] : '').join('');
        const parts = fullTranslated.split(/\[\[\[\s*CD_SEP_99\s*\]\]\]/i);
        if (parts.length === chunk.length) {
          translatedParts = parts.map(p => p.trim());
        }
      }
    } catch (e) {
      log(`GTX batch translate failed (${safeLang}): ${e.message}`);
    }

    if (!translatedParts) {
      // Fallback per item via GTX or MyMemory
      translatedParts = [];
      for (const item of chunk) {
        let out = item;
        try {
          const u1 = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(safeLang)}&dt=t&q=${encodeURIComponent(item)}`;
          const j1 = await httpGetJson(u1);
          if (Array.isArray(j1) && Array.isArray(j1[0])) {
            out = j1[0].map(s => (s && s[0]) ? s[0] : '').join('').trim() || item;
          }
        } catch {
          try {
            const u2 = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(item)}&langpair=en|${encodeURIComponent(safeLang)}`;
            const j2 = await httpGetJson(u2);
            if (j2 && j2.responseData && j2.responseData.translatedText) {
              out = j2.responseData.translatedText;
            }
          } catch {}
        }
        translatedParts.push(out);
      }
    }

    for (let i = 0; i < chunk.length; i++) {
      if (translatedParts[i]) {
        existing[chunk[i]] = translatedParts[i];
      }
    }
  }

  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), 'utf8');
  } catch {}

  return existing;
});

// ============================================================================
// FOCUS MODE: Game/App Blocker, CapCut Auto-Launcher & Floating Top Pill
// ============================================================================
let focusPillWindow = null;
let focusActive = false;
let focusEndTime = 0;
let focusTotalSec = 0;
let focusAlwaysShow = false;
let focusAllowedKeys = new Set(['comet', 'clipchamp', 'antigravity']);
let focusTimerInterval = null;
let focusBlockerInterval = null;

const FOCUS_CATEGORY_EXES = {
  antigravity: ['antigravity.exe'],
  discord: ['discord.exe'],
  spotify: ['spotify.exe'],
  browsers: ['chrome.exe', 'msedge.exe', 'firefox.exe', 'opera.exe', 'opera_gx.exe', 'brave.exe', 'vivaldi.exe'],
  games: [
    'steam.exe', 'steamwebhelper.exe', 'epicgameslauncher.exe', 'epicwebhelper.exe',
    'riotclientservices.exe', 'valorant.exe', 'valorant-win64-shipping.exe', 'leagueclient.exe',
    'battle.net.exe', 'eadesktop.exe', 'ubisoftconnect.exe',
    'cs2.exe', 'csgo.exe', 'forzahorizon5.exe', 'forzahorizon4.exe', 'rocketleague.exe',
    'eurotrucks2.exe', 'dirtrally.exe', 'dirtrally2.exe', 'cyberpunk2077.exe', 'witcher3.exe',
    'gta5.exe', 'gtav.exe', 'playgtav.exe', 'minecraft.windows.exe', 'minecraftlauncher.exe',
    'robloxplayerbeta.exe', 'robloxstudiobeta.exe', 'among us.exe', 'raft.exe',
    'borderlands2.exe', 'thehuntercotw_f.exe', 'acs.exe', 'oblivity.exe', 'geometrydash.exe',
    'worldoftanks.exe', 'worldofwarships.exe', 'fortniteclient-win64-shipping.exe',
    'r5apex.exe', 'tslgame.exe'
  ],
  other: ['telegram.exe', 'whatsapp.exe']
};

function getCurrentlyBlockedExes() {
  const blocked = new Set(FOCUS_CATEGORY_EXES.other);
  for (const [key, list] of Object.entries(FOCUS_CATEGORY_EXES)) {
    if (key === 'other') continue;
    if (!focusAllowedKeys.has(key)) {
      for (const exe of list) blocked.add(exe);
    }
  }
  return blocked;
}

function getFocusStatePayload() {
  const remainingSec = focusActive ? Math.max(0, Math.ceil((focusEndTime - Date.now()) / 1000)) : 0;
  return {
    active: focusActive,
    remainingSec,
    totalSec: focusTotalSec,
    alwaysShow: focusAlwaysShow
  };
}

function broadcastFocusState() {
  const payload = getFocusStatePayload();
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('focus-state-update', payload);
  }
  if (focusPillWindow && !focusPillWindow.isDestroyed()) {
    focusPillWindow.webContents.send('focus-state-update', payload);
  }
}

function createOrShowFocusPill() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const screenW = primaryDisplay.bounds.width;
  const w = 250;
  const h = 56;
  const x = Math.round((screenW - w) / 2);
  const y = 8;

  if (focusPillWindow && !focusPillWindow.isDestroyed()) {
    focusPillWindow.setBounds({ x, y, width: w, height: h });
    focusPillWindow.showInactive();
    focusPillWindow.setAlwaysOnTop(true, 'screen-saver');
    broadcastFocusState();
    return;
  }

  focusPillWindow = new BrowserWindow({
    title: 'Clear Dark Focus Pill',
    width: w,
    height: h,
    x,
    y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  focusPillWindow.setAlwaysOnTop(true, 'screen-saver');
  focusPillWindow.loadFile(path.join(__dirname, 'src', 'focus-pill.html'));
  focusPillWindow.once('ready-to-show', () => {
    if (focusActive && focusPillWindow && !focusPillWindow.isDestroyed()) {
      focusPillWindow.showInactive();
      focusPillWindow.setAlwaysOnTop(true, 'screen-saver');
      broadcastFocusState();
    }
  });
  focusPillWindow.on('closed', () => {
    focusPillWindow = null;
  });
}

function closeFocusPill() {
  if (focusPillWindow && !focusPillWindow.isDestroyed()) {
    focusPillWindow.close();
    focusPillWindow = null;
  }
}

function launchClipchamp() {
  try {
    const psCmd = `
      $app = Get-StartApps | Where-Object { $_.Name -like '*Clipchamp*' } | Select-Object -First 1;
      if ($app) { Start-Process ("shell:AppsFolder\\" + $app.AppID); exit 0 }
      exit 1
    `;
    execFile('powershell', ['-NoProfile', '-Command', psCmd], { windowsHide: true }, (err) => {
      if (err) {
        log('[Focus Mode] Clipchamp UWP not found, opening Clipchamp Web in Comet...');
        const cometPath = 'C:\\Program Files\\Perplexity\\Comet\\Application\\comet.exe';
        if (fs.existsSync(cometPath)) {
          exec(`start "" "${cometPath}" "https://app.clipchamp.com/"`);
        } else {
          exec('start "" "https://app.clipchamp.com/"');
        }
      } else {
        log('[Focus Mode] Launched Clipchamp via StartApps');
      }
    });
  } catch (e) {
    log('[Focus Mode] Clipchamp launch error: ' + e.message);
  }
}

function runFocusProcessBlocker() {
  if (!focusActive) return;
  const blockedSet = getCurrentlyBlockedExes();
  exec('tasklist /NH /FO CSV', { windowsHide: true }, (err, stdout) => {
    if (err || !stdout || !focusActive) return;
    const seen = new Set();
    const lines = stdout.split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim()) continue;
      const m = line.match(/^"([^"]+)"/);
      if (!m) continue;
      const procName = m[1];
      const lower = procName.toLowerCase();
      if (blockedSet.has(lower) && !seen.has(lower)) {
        seen.add(lower);
        exec(`taskkill /F /IM "${procName}"`, { windowsHide: true }, (kErr) => {
          if (!kErr) {
            log(`[Focus Mode] Blocked & terminated: ${procName}`);
            const displayName = procName.replace(/\.exe$/i, '');
            if (focusPillWindow && !focusPillWindow.isDestroyed()) {
              focusPillWindow.webContents.send('focus-blocked-notice', displayName);
            }
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('focus-blocked-notice', displayName);
            }
          }
        });
      }
    }
  });
}

function stopFocusModeInternal() {
  focusActive = false;
  focusEndTime = 0;
  if (focusTimerInterval) { clearInterval(focusTimerInterval); focusTimerInterval = null; }
  if (focusBlockerInterval) { clearInterval(focusBlockerInterval); focusBlockerInterval = null; }
  closeFocusPill();
  broadcastFocusState();
  log('[Focus Mode] Stopped / Unlocked.');
}

ipcMain.handle('focus-start', async (_event, opts = {}) => {
  const durationSec = Math.max(5, Math.min(43200, parseInt(opts.durationSec || 1500, 10)));
  focusAlwaysShow = !!opts.alwaysShowPill;
  if (Array.isArray(opts.allowedApps)) {
    focusAllowedKeys = new Set(opts.allowedApps);
  }
  focusTotalSec = durationSec;
  focusEndTime = Date.now() + durationSec * 1000;
  focusActive = true;

  if (focusTimerInterval) clearInterval(focusTimerInterval);
  if (focusBlockerInterval) clearInterval(focusBlockerInterval);

  createOrShowFocusPill();
  broadcastFocusState();
  if (focusAllowedKeys.has('clipchamp')) {
    launchClipchamp();
  }
  runFocusProcessBlocker();

  focusTimerInterval = setInterval(() => {
    if (!focusActive) return;
    if (Date.now() >= focusEndTime) {
      stopFocusModeInternal();
      return;
    }
    if (focusPillWindow && !focusPillWindow.isDestroyed()) {
      focusPillWindow.setAlwaysOnTop(true, 'screen-saver');
    }
    broadcastFocusState();
  }, 1000);

  focusBlockerInterval = setInterval(runFocusProcessBlocker, 1200);
  log(`[Focus Mode] Started for ${durationSec}s (alwaysShow=${focusAlwaysShow})`);
  return getFocusStatePayload();
});

ipcMain.handle('focus-stop', async () => {
  stopFocusModeInternal();
  return getFocusStatePayload();
});

ipcMain.handle('focus-get-state', async () => {
  return getFocusStatePayload();
});

ipcMain.on('focus-set-always-show', (_event, val) => {
  focusAlwaysShow = !!val;
  broadcastFocusState();
});

ipcMain.on('focus-set-allowed', (_event, apps) => {
  if (Array.isArray(apps)) {
    focusAllowedKeys = new Set(apps);
  }
});

ipcMain.on('focus-pill-expanded', (_event, expanded) => {
  if (!focusPillWindow || focusPillWindow.isDestroyed()) return;
  const primaryDisplay = screen.getPrimaryDisplay();
  const screenW = primaryDisplay.bounds.width;
  const w = expanded ? 290 : 250;
  const h = expanded ? 120 : 56;
  const x = Math.round((screenW - w) / 2);
  focusPillWindow.setBounds({ x, y: 8, width: w, height: h });
});

app.whenReady().then(() => {
  try {
    session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
      if (permission === 'geolocation') {
        return callback(true);
      }
      callback(true);
    });
    session.defaultSession.setPermissionCheckHandler((webContents, permission) => {
      if (permission === 'geolocation') {
        return true;
      }
      return true;
    });
  } catch (e) {}
  startSpotifyHttpBridge();
  createTray();
  startBackgroundWatchdog();
  startGameWatchdog();
  checkRunningGames((detectedGame) => {
    if (!detectedGame) {
      createWindow();
    }
  });

  try {
    screen.on('display-metrics-changed', () => {
      setTimeout(() => pinToDesktop(false), 300);
    });
  } catch {}

  try {
    globalShortcut.register('CommandOrControl+Alt+D', () => {
      isManuallyHidden = false;
      if (!mainWindow || mainWindow.isDestroyed()) {
        if (!isPausedForGame) createWindow();
        return;
      }
      mainWindow.show();
      mainWindow.focus();
    });
    globalShortcut.register('CommandOrControl+Alt+H', () => {
      if (isManuallyHidden) {
        isManuallyHidden = false;
        resumeDesktop();
      } else {
        suspendDesktop('manual');
      }
    });
  } catch (err) {
    fs.appendFileSync(path.join(__dirname, 'error.log'), `Shortcut error: ${err.message}\n`);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && !isAppSuspended()) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (isAppSuspended()) return;
  if (process.platform !== 'darwin') app.quit();
});
