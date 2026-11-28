const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const electronExe = 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\node_modules\\electron\\dist\\electron.exe';
const appDir = 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop';
const logFile = path.join(appDir, 'daemon.log');

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  try { fs.appendFileSync(logFile, line); } catch {}
  console.log(msg);
}

log('Daemon starting...');

try {
  execSync('taskkill /F /IM electron.exe');
  log('Cleaned up existing electron processes.');
} catch (e) {
  log('No existing electron process found.');
}

function startElectron() {
  log(`Spawning Electron: ${electronExe} ${appDir}`);
  const child = spawn(electronExe, [appDir], {
    cwd: appDir,
    stdio: 'pipe'
  });

  child.stdout.on('data', d => {
    const s = d.toString();
    log(`[Electron]: ${s.trim()}`);
  });

  child.stderr.on('data', d => {
    const s = d.toString();
    log(`[Electron Err]: ${s.trim()}`);
  });

  child.on('close', code => {
    log(`Electron closed with code ${code}. Restarting in 3 seconds...`);
    setTimeout(startElectron, 3000);
  });

  child.on('error', err => {
    log(`Electron spawn error: ${err.message}`);
  });
}

startElectron();

// Keep node alive indefinitely
setInterval(() => {}, 60000);
