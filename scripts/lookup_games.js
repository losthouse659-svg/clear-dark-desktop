const fs = require('fs');
const https = require('https');

const appIds = [
  "730",     // Counter-Strike 2
  "2483190", // Forza Horizon 6
  "227300",  // Euro Truck Simulator 2
  "310560",  // DiRT Rally
  "1389990", // Oblivity
  "49520",
  "231120",
  "244210",
  "322170",
  "365670",
  "397900",
  "431240",
  "518790",
  "552990",
  "648800",
  "725680",
  "935690",
  "945360",
  "1124260",
  "1407200",
  "1568590",
  "2386720",
  "2475460",
  "2676230",
  "2832330",
  "2923300",
  "3478870",
  "3527290",
  "3949040"
];

function getAppName(appId) {
  return new Promise((resolve) => {
    https.get(`https://store.steampowered.com/api/appdetails?appids=${appId}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json[appId] && json[appId].success && json[appId].data) {
            resolve({
              id: appId,
              name: json[appId].data.name,
              type: json[appId].data.type,
              cover: `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900_2x.jpg`,
              header: json[appId].data.header_image
            });
          } else {
            resolve({ id: appId, error: 'Not found or private' });
          }
        } catch {
          resolve({ id: appId, error: 'Parse error' });
        }
      });
    }).on('error', () => resolve({ id: appId, error: 'Net error' }));
  });
}

async function run() {
  const results = [];
  for (const id of appIds) {
    const res = await getAppName(id);
    console.log(`${id}: ${res.name || res.error}`);
    if (res.name) results.push(res);
  }
  fs.writeFileSync('C:\\Users\\Lokas\\.gemini\antigravity\\scratch\\clear-dark-desktop\\scripts\\steam_library.json', JSON.stringify(results, null, 2));
  console.log('Saved library info to steam_library.json');
}

run();
