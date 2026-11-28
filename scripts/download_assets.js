const fs = require('fs');
const path = require('path');
const https = require('https');

const assetsDir = path.join(__dirname, '..', 'assets');
const gamesDir = path.join(assetsDir, 'games');
const ostDir = path.join(assetsDir, 'ost');

if (!fs.existsSync(gamesDir)) fs.mkdirSync(gamesDir, { recursive: true });
if (!fs.existsSync(ostDir)) fs.mkdirSync(ostDir, { recursive: true });

const downloads = [
  // Steam games (vertical posters)
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/730/library_600x900_2x.jpg', dest: path.join(gamesDir, 'cs2.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900_2x.jpg', dest: path.join(gamesDir, 'cyberpunk.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_600x900_2x.jpg', dest: path.join(gamesDir, 'forza.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/310560/library_600x900_2x.jpg', dest: path.join(gamesDir, 'dirtrally.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/227300/library_600x900_2x.jpg', dest: path.join(gamesDir, 'ets2.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1389990/library_600x900_2x.jpg', dest: path.join(gamesDir, 'oblivity.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/252950/library_600x900_2x.jpg', dest: path.join(gamesDir, 'rocketleague.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/379720/library_600x900_2x.jpg', dest: path.join(gamesDir, 'doom.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/782330/library_600x900_2x.jpg', dest: path.join(gamesDir, 'doometernal.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/library_600x900_2x.jpg', dest: path.join(gamesDir, 'gta5.jpg') },
  { url: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/library_600x900_2x.jpg', dest: path.join(gamesDir, 'witcher3.jpg') },

  // OST covers
  { url: 'https://i.scdn.co/image/ab67616d0000b2737604b9016e788ee5a5ea11db', dest: path.join(ostDir, 'doom_ost.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d0000b273b573a46693b4f62ca8f6dcf7', dest: path.join(ostDir, 'cyberpunk_ost.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d0000b273703901cf085b14c33f2679c1', dest: path.join(ostDir, 'minecraft_ost.jpg') },
  
  // Real music album art
  { url: 'https://i.scdn.co/image/ab67616d0000b2739e29fcb2a0b61b2b11bf7332', dest: path.join(ostDir, 'midnight_city.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d00001e02afb30c4db84dc1b59eb1ee7e', dest: path.join(ostDir, 'track1.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d00001e02f3bd7b97cd9bd4d2d1926dd0', dest: path.join(ostDir, 'track2.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d00001e0233326fa58b3a57d0a09b837f', dest: path.join(ostDir, 'track3.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d00001e0285345a32ec232deb6d8ed1d7', dest: path.join(ostDir, 'track4.jpg') },
  { url: 'https://i.scdn.co/image/ab67616d00001e025d691c8458eb444d9bc9757f', dest: path.join(ostDir, 'track5.jpg') }
];

function downloadFile(item) {
  return new Promise((resolve) => {
    const file = fs.createWriteStream(item.dest);
    https.get(item.url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (redirRes) => {
          redirRes.pipe(file);
          file.on('finish', () => {
            file.close();
            console.log(`Downloaded: ${path.basename(item.dest)}`);
            resolve(true);
          });
        }).on('error', (err) => {
          console.error(`Error redirect ${item.url}:`, err.message);
          resolve(false);
        });
      } else {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Downloaded: ${path.basename(item.dest)}`);
          resolve(true);
        });
      }
    }).on('error', (err) => {
      console.error(`Error downloading ${item.url}:`, err.message);
      resolve(false);
    });
  });
}

async function run() {
  console.log(`Starting download of ${downloads.length} assets...`);
  for (const item of downloads) {
    await downloadFile(item);
  }
  console.log('All downloads finished.');
}

run();
