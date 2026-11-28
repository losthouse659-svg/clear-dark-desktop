const { execSync } = require('child_process');

console.log('Killing electron processes...');
try {
  execSync('taskkill /F /IM electron.exe');
} catch (e) {
  console.log('No electron process to kill or already stopped.');
}

setTimeout(() => {
  console.log('Launching Electron on WinSta0\\Default...');
  try {
    const launcher = 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\LaunchOnUserDesktop.exe';
    const electron = 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\node_modules\\electron\\dist\\electron.exe';
    const appDir = 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop';
    
    const cmd = `"${launcher}" "${electron}" "${appDir}" "${appDir}"`;
    console.log('Running cmd:', cmd);
    const res = execSync(cmd);
    console.log(res.toString());
  } catch (err) {
    console.error('Launch failed:', err.message);
  }
}, 1200);
