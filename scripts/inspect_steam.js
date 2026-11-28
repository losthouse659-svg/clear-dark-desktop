const fs = require('fs');
const path = require('path');
const https = require('https');

const vdfPath = 'C:\\Program Files (x86)\\Steam\\userdata\\1903057959\\config\\localconfig.vdf';
const content = fs.readFileSync(vdfPath, 'utf8');

// Search for "apps" section in localconfig
console.log('File size:', content.length);

// Let's find matches for appids with LastPlayed > 0 or play time
const lines = content.split('\n');
let currentAppId = null;
let apps = {};

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  const appMatch = line.match(/^"(\d+)"$/);
  if (appMatch) {
    currentAppId = appMatch[1];
    apps[currentAppId] = apps[currentAppId] || {};
  }
  if (currentAppId) {
    const kvMatch = line.match(/^"([^"]+)"\s+"([^"]+)"$/);
    if (kvMatch) {
      apps[currentAppId][kvMatch[1]] = kvMatch[2];
    }
  }
}

console.log('Found apps in localconfig:', Object.keys(apps).length);
// Filter apps that have LastPlayed or Playtime or name
const playedApps = Object.entries(apps)
  .filter(([id, data]) => data.LastPlayed || data.Playtime || data.badge_data || data.LaunchOptions)
  .map(([id, data]) => ({ id, ...data }));

console.log('Apps with played/config data:', playedApps.length);
console.log(JSON.stringify(playedApps.slice(0, 30), null, 2));
