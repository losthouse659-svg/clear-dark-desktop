const { execFileSync } = require('child_process');

const taskName = 'ClearDarkDesktop';
const vbsPath = 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\run-desktop.vbs';
const taskRun = 'wscript.exe "' + vbsPath + '"';

try {
  const out = execFileSync('schtasks.exe', [
    '/create',
    '/tn', taskName,
    '/tr', taskRun,
    '/sc', 'ONLOGON',
    '/it',
    '/f'
  ]);
  console.log('Task set to ONLOGON:', out.toString().trim());
} catch(e) {
  console.error('Error setting task:', e.message);
}
