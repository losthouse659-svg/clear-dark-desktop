const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const targets = [
  {
    path: 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\assets\\ost\\doom_ost.jpg',
    urls: [
      'https://m.media-amazon.com/images/I/71s8pGk8LCL._SL1200_.jpg',
      'https://cdn.cloudflare.steamstatic.com/steam/apps/379720/library_600x900_2x.jpg',
      'https://cdn.cloudflare.steamstatic.com/steam/apps/379720/header.jpg'
    ]
  },
  {
    path: 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\assets\\ost\\cyberpunk_ost.jpg',
    urls: [
      'https://m.media-amazon.com/images/I/81Pj6u0Wb3L._SL1500_.jpg',
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900_2x.jpg',
      'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg'
    ]
  },
  {
    path: 'C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\assets\\ost\\minecraft_ost.jpg',
    urls: [
      'https://m.media-amazon.com/images/I/51wBf+Vl-tL._SL1000_.jpg',
      'https://upload.wikimedia.org/wikipedia/en/e/ed/Minecraft_-_Volume_Alpha_cover.jpg'
    ]
  }
];

function downloadOne(url, dest) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadOne(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Status ${res.statusCode}`));
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => stream.close(() => resolve(dest)));
      stream.on('error', reject);
    }).on('error', reject);
  });
}

async function run() {
  for (const t of targets) {
    let success = false;
    for (const url of t.urls) {
      try {
        console.log(`Downloading ${path.basename(t.path)} from ${url}...`);
        await downloadOne(url, t.path);
        const sz = fs.statSync(t.path).size;
        if (sz > 1000) {
          console.log(`Successfully downloaded ${path.basename(t.path)}: ${sz} bytes`);
          success = true;
          break;
        }
      } catch (e) {
        console.warn(`Failed ${url}: ${e.message}`);
      }
    }
    if (!success) {
      // Fallback: copy from games
      if (t.path.includes('doom')) {
        fs.copyFileSync('C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\assets\\games\\doom.jpg', t.path);
        console.log('Copied fallback for doom_ost');
      } else if (t.path.includes('cyberpunk')) {
        fs.copyFileSync('C:\\Users\\Lokas\\.gemini\\antigravity\\scratch\\clear-dark-desktop\\assets\\games\\cyberpunk.jpg', t.path);
        console.log('Copied fallback for cyberpunk_ost');
      }
    }
  }
}

run();
