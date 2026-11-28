const fs = require('fs');
const path = require('path');
const https = require('https');

const gamesDir = path.join(__dirname, '..', 'assets', 'games');
if (!fs.existsSync(gamesDir)) fs.mkdirSync(gamesDir, { recursive: true });

const games = [
  { id: '730', file: 'cs2.jpg', name: 'Counter-Strike 2' },
  { id: '227300', file: 'ets2.jpg', name: 'Euro Truck Simulator 2' },
  { id: '310560', file: 'dirtrally.jpg', name: 'DiRT Rally' },
  { id: '1389990', file: 'oblivity.jpg', name: 'Oblivity' },
  { id: '244210', file: 'assettocorsa.jpg', name: 'Assetto Corsa' },
  { id: '49520', file: 'borderlands2.jpg', name: 'Borderlands 2' },
  { id: '648800', file: 'raft.jpg', name: 'Raft' },
  { id: '945360', file: 'amongus.jpg', name: 'Among Us' },
  { id: '518790', file: 'thehunter.jpg', name: 'theHunter: Call of the Wild' },
  { id: '322170', file: 'geometrydash.jpg', name: 'Geometry Dash' },
  { id: '431240', file: 'golfwithyourfriends.jpg', name: 'Golf With Your Friends' },
  { id: '552990', file: 'worldofwarships.jpg', name: 'World of Warships' },
  { id: '1407200', file: 'worldoftanks.jpg', name: 'World of Tanks' },
  { id: '1568590', file: 'goosegooseduck.jpg', name: 'Goose Goose Duck' },
  { id: '2386720', file: 'straftat.jpg', name: 'STRAFTAT' },
  { id: '2475460', file: 'sosops.jpg', name: 'SOS OPS!' },
  { id: '3527290', file: 'peak.jpg', name: 'PEAK' },
  { id: '397900', file: 'businesstour.jpg', name: 'Business Tour' },
  { id: '3478870', file: 'geoguessr.jpg', name: 'GeoGuessr' },
  { id: '2483190', file: 'forza.jpg', name: 'Forza Horizon 6' }
];

function download(url, dest) {
  return new Promise((resolve) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, (redir) => {
          redir.pipe(file);
          file.on('finish', () => { file.close(); resolve(true); });
        }).on('error', () => resolve(false));
      } else if (res.statusCode === 200) {
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(true); });
      } else {
        file.close();
        try { fs.unlinkSync(dest); } catch {}
        resolve(false);
      }
    }).on('error', () => {
      file.close();
      try { fs.unlinkSync(dest); } catch {}
      resolve(false);
    });
  });
}

async function run() {
  console.log(`Downloading ${games.length} covers...`);
  for (const g of games) {
    const dest = path.join(gamesDir, g.file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log(`Already exists: ${g.file}`);
      continue;
    }
    // Try library_600x900_2x first
    let ok = await download(`https://cdn.cloudflare.steamstatic.com/steam/apps/${g.id}/library_600x900_2x.jpg`, dest);
    if (!ok || !fs.existsSync(dest) || fs.statSync(dest).size < 1000) {
      // Try library_600x900
      ok = await download(`https://cdn.cloudflare.steamstatic.com/steam/apps/${g.id}/library_600x900.jpg`, dest);
    }
    if (!ok || !fs.existsSync(dest) || fs.statSync(dest).size < 1000) {
      // Try header
      ok = await download(`https://cdn.cloudflare.steamstatic.com/steam/apps/${g.id}/header.jpg`, dest);
    }
    console.log(`Downloaded ${g.name} (${g.file}): ${ok ? 'OK' : 'Failed'}`);
  }
  console.log('Finished downloading game covers.');
}

run();
