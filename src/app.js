// ==========================================================================
// Clear Dark Desktop - Logic, Navigation & Multi-Mode Orchestrator
// ==========================================================================

// 7x5 Dot Matrix font mapping for numbers, uppercase, lowercase and accents
const FONT_7x5 = {
  // Numbers
  '0': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,1,1], [1,0,1,0,1], [1,1,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  '1': [ [0,0,1,0,0], [0,1,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,1,1,1,0] ],
  '2': [ [0,1,1,1,0], [1,0,0,0,1], [0,0,0,0,1], [0,0,0,1,0], [0,0,1,0,0], [0,1,0,0,0], [1,1,1,1,1] ],
  '3': [ [0,1,1,1,0], [1,0,0,0,1], [0,0,0,0,1], [0,0,1,1,0], [0,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  '4': [ [0,0,0,1,0], [0,0,1,1,0], [0,1,0,1,0], [1,0,0,1,0], [1,1,1,1,1], [0,0,0,1,0], [0,0,0,1,0] ],
  '5': [ [1,1,1,1,1], [1,0,0,0,0], [1,1,1,1,0], [0,0,0,0,1], [0,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  '6': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,0], [1,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  '7': [ [1,1,1,1,1], [0,0,0,0,1], [0,0,0,1,0], [0,0,1,0,0], [0,1,0,0,0], [0,1,0,0,0], [0,1,0,0,0] ],
  '8': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  '9': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,1], [0,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],

  // Uppercase
  'A': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1] ],
  'B': [ [1,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,0] ],
  'C': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,1], [0,1,1,1,0] ],
  'D': [ [1,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,0] ],
  'E': [ [1,1,1,1,1], [1,0,0,0,0], [1,0,0,0,0], [1,1,1,1,0], [1,0,0,0,0], [1,0,0,0,0], [1,1,1,1,1] ],
  'F': [ [1,1,1,1,1], [1,0,0,0,0], [1,0,0,0,0], [1,1,1,1,0], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0] ],
  'G': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,0], [1,0,1,1,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  'H': [ [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1] ],
  'I': [ [0,1,1,1,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,1,1,1,0] ],
  'J': [ [0,0,0,0,1], [0,0,0,0,1], [0,0,0,0,1], [0,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  'K': [ [1,0,0,0,1], [1,0,0,1,0], [1,0,1,0,0], [1,1,0,0,0], [1,0,1,0,0], [1,0,0,1,0], [1,0,0,0,1] ],
  'L': [ [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0], [1,1,1,1,1] ],
  'M': [ [1,0,0,0,1], [1,1,0,1,1], [1,0,1,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1] ],
  'N': [ [1,0,0,0,1], [1,1,0,0,1], [1,0,1,0,1], [1,0,0,1,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1] ],
  'O': [ [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  'P': [ [1,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,0], [1,0,0,0,0], [1,0,0,0,0], [1,0,0,0,0] ],
  'R': [ [1,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,1,1,1,0], [1,0,1,0,0], [1,0,0,1,0], [1,0,0,0,1] ],
  'S': [ [0,1,1,1,1], [1,0,0,0,0], [1,0,0,0,0], [0,1,1,1,0], [0,0,0,0,1], [0,0,0,0,1], [1,1,1,1,0] ],
  'T': [ [1,1,1,1,1], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0] ],
  'U': [ [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  'V': [ [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,0,1,0], [0,0,1,0,0] ],
  'W': [ [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,1,0,1], [1,0,1,0,1], [1,1,0,1,1], [1,0,0,0,1] ],
  'Z': [ [1,1,1,1,1], [0,0,0,0,1], [0,0,0,1,0], [0,0,1,0,0], [0,1,0,0,0], [1,0,0,0,0], [1,1,1,1,1] ],

  // Lowercase & Accented
  'a': [ [0,0,0,0,0], [0,0,0,0,0], [0,1,1,1,0], [0,0,0,0,1], [0,1,1,1,1], [1,0,0,0,1], [0,1,1,1,1] ],
  'á': [ [0,0,0,1,0], [0,0,1,0,0], [0,1,1,1,0], [0,0,0,0,1], [0,1,1,1,1], [1,0,0,0,1], [0,1,1,1,1] ],
  'e': [ [0,0,0,0,0], [0,0,0,0,0], [0,1,1,1,0], [1,0,0,0,1], [1,1,1,1,1], [1,0,0,0,0], [0,1,1,1,0] ],
  'h': [ [1,0,0,0,0], [1,0,0,0,0], [1,0,1,1,0], [1,1,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1] ],
  'i': [ [0,0,1,0,0], [0,0,0,0,0], [0,1,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,1,1,1,0] ],
  'í': [ [0,0,0,1,0], [0,0,1,0,0], [0,1,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,0], [0,1,1,1,0] ],
  'm': [ [0,0,0,0,0], [0,0,0,0,0], [1,1,0,1,0], [1,0,1,0,1], [1,0,1,0,1], [1,0,1,0,1], [1,0,1,0,1] ],
  'n': [ [0,0,0,0,0], [0,0,0,0,0], [1,0,1,1,0], [1,1,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1] ],
  'o': [ [0,0,0,0,0], [0,0,0,0,0], [0,1,1,1,0], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,1,1,0] ],
  't': [ [0,0,1,0,0], [0,0,1,0,0], [0,1,1,1,0], [0,0,1,0,0], [0,0,1,0,0], [0,0,1,0,1], [0,0,0,1,0] ],
  'v': [ [0,0,0,0,0], [0,0,0,0,0], [1,0,0,0,1], [1,0,0,0,1], [1,0,0,0,1], [0,1,0,1,0], [0,0,1,0,0] ],

  // Symbols & Punctuation
  ' ': [ [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0] ],
  ':': [ [0,0,0,0,0], [0,1,1,0,0], [0,1,1,0,0], [0,0,0,0,0], [0,1,1,0,0], [0,1,1,0,0], [0,0,0,0,0] ],
  '-': [ [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0], [1,1,1,1,1], [0,0,0,0,0], [0,0,0,0,0], [0,0,0,0,0] ]
};

const COLON_PATTERN = [
  [0, 0],
  [1, 1],
  [1, 1],
  [0, 0],
  [1, 1],
  [1, 1],
  [0, 0]
];

const EN_DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const EN_MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

// State
let currentMode = 'home';
let currentVolume = 0.70;
let isPlaying = true;
let hasRealMedia = false;
let currentProgressMs = 84000;
let currentDurationMs = 243000;
let lastProgressTimestamp = Date.now();
let volToastTimer = null;

// Stopwatch State
let swRunning = false;
let swSeconds = 0;
let swInterval = null;

// Steam Coverflow State
let cfIndex = 0;
let STEAM_GAMES = [
  { id: 'cs2', appId: '730', name: 'Counter-Strike 2', cover: 'assets/games/cs2.jpg', tag: 'Installed', installed: true, featured: true, launchUrl: 'steam://rungameid/730' },
  { id: 'ets2', appId: '227300', name: 'Euro Truck Simulator 2', cover: 'assets/games/ets2.jpg', tag: 'Installed', installed: true, launchUrl: 'steam://rungameid/227300' },
  { id: 'dirtrally', appId: '310560', name: 'DiRT Rally', cover: 'assets/games/dirtrally.jpg', tag: 'Installed', installed: true, launchUrl: 'steam://rungameid/310560' },
  { id: 'oblivity', appId: '1389990', name: 'Oblivity', cover: 'assets/games/oblivity.jpg', tag: 'Installed', installed: true, launchUrl: 'steam://rungameid/1389990' },
  { id: 'rocketleague', appId: 'rocketleague', name: 'Rocket League', cover: 'assets/games/rocketleague.jpg', tag: 'Epic Games', installed: true, launchUrl: 'com.epicgames.launcher://apps/9773aa1aa54f4f7b80e44bef04986cea:530145df28a24424923f5828cc9031a1:Sugar?action=launch' },
  { id: 'forza', appId: '2483190', name: 'Forza Horizon 6', cover: 'assets/games/forza.jpg', tag: 'Downloading', installed: false, launchUrl: 'steam://rungameid/2483190' }
];

// Fallback / Initial Queue data with high-res local and CDN covers
let currentQueue = [
  { title: "Ivory Tower", artist: "Matthew John", image: "assets/ost/track1.jpg" },
  { title: "Insomniac", artist: "Justus Bennetts", image: "assets/ost/track2.jpg" },
  { title: "Tomorrows", artist: "Peech.", image: "assets/ost/track3.jpg" },
  { title: "Take Control", artist: "Sven Karlsson", image: "assets/ost/track4.jpg" }
];

// ==========================================================================
// Lifecycle Initialization
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initDotBanners();
  initClocks();
  initModeNavigation();
  initVolumeControls();
  initSpotifyUI();
  initStopwatch();
  initSteamCoverflow();
  initDownloadsView();
  initAppLaunchers();
  initWallpaperModal();
  initSystemPills();
  listenToSystemMedia();
  initWinterMode();
  initLanguageSetup();
  initFocusMode();
  initCyberSFX();
  initAudioVisualizer();
  initGameSensorUI();
});

window.isGameSensorEcoActive = false;
function initGameSensorUI() {
  const pill = document.getElementById('gameSensorPill');
  const txt = document.getElementById('gameSensorText');
  const applyState = (gs) => {
    if (!gs) return;
    const gaming = !!gs.gaming;
    window.isGameSensorEcoActive = gaming;
    if (pill && txt) {
      if (gaming) {
        const name = gs.activeGame ? String(gs.activeGame).slice(0, 22) : 'Game';
        txt.textContent = `Eco Boost: ${name}`;
        pill.style.borderColor = 'rgba(34, 211, 238, 0.75)';
        pill.style.background = 'rgba(16, 185, 129, 0.16)';
        pill.style.color = '#6ee7b7';
      } else {
        txt.textContent = 'Sensor: Ready';
        pill.style.borderColor = 'rgba(0, 216, 255, 0.22)';
        pill.style.background = '';
        pill.style.color = '';
      }
    }
  };
  if (window.api && window.api.onGameSensorUpdate) {
    window.api.onGameSensorUpdate(applyState);
  }
  if (window.api && window.api.getGameSensorState) {
    window.api.getGameSensorState().then(applyState).catch(() => {});
  }
}

const ALL_APP_LANGUAGES = [
  { code: 'en', flag: '🇬🇧', native: 'English', en: 'English' },
  { code: 'cs', flag: '🇨🇿', native: 'Čeština', en: 'Czech' },
  { code: 'es', flag: '🇪🇸', native: 'Español', en: 'Spanish' },
  { code: 'de', flag: '🇩🇪', native: 'Deutsch', en: 'German' },
  { code: 'fr', flag: '🇫🇷', native: 'Français', en: 'French' },
  { code: 'it', flag: '🇮🇹', native: 'Italiano', en: 'Italian' },
  { code: 'pt', flag: '🇵🇹', native: 'Português', en: 'Portuguese' },
  { code: 'pl', flag: '🇵🇱', native: 'Polski', en: 'Polish' },
  { code: 'sk', flag: '🇸🇰', native: 'Slovenčina', en: 'Slovak' },
  { code: 'uk', flag: '🇺🇦', native: 'Українська', en: 'Ukrainian' },
  { code: 'ja', flag: '🇯🇵', native: '日本語', en: 'Japanese' },
  { code: 'ko', flag: '🇰🇷', native: '한국어', en: 'Korean' },
  { code: 'zh-CN', flag: '🇨🇳', native: '简体中文', en: 'Chinese (Simplified)' },
  { code: 'zh-TW', flag: '🇹🇼', native: '繁體中文', en: 'Chinese (Traditional)' },
  { code: 'nl', flag: '🇳🇱', native: 'Nederlands', en: 'Dutch' },
  { code: 'sv', flag: '🇸🇪', native: 'Svenska', en: 'Swedish' },
  { code: 'no', flag: '🇳🇴', native: 'Norsk', en: 'Norwegian' },
  { code: 'da', flag: '🇩🇰', native: 'Dansk', en: 'Danish' },
  { code: 'fi', flag: '🇫🇮', native: 'Suomi', en: 'Finnish' },
  { code: 'tr', flag: '🇹🇷', native: 'Türkçe', en: 'Turkish' },
  { code: 'ar', flag: '🇸🇦', native: 'العربية', en: 'Arabic' },
  { code: 'hi', flag: '🇮🇳', native: 'हिन्दी', en: 'Hindi' },
  { code: 'ru', flag: '🇷🇺', native: 'Русский', en: 'Russian' },
  { code: 'el', flag: '🇬🇷', native: 'Ελληνικά', en: 'Greek' },
  { code: 'ro', flag: '🇷🇴', native: 'Română', en: 'Romanian' },
  { code: 'hu', flag: '🇭🇺', native: 'Magyar', en: 'Hungarian' },
  { code: 'bg', flag: '🇧🇬', native: 'Български', en: 'Bulgarian' },
  { code: 'hr', flag: '🇭🇷', native: 'Hrvatski', en: 'Croatian' },
  { code: 'sr', flag: '🇷🇸', native: 'Српски', en: 'Serbian' },
  { code: 'sl', flag: '🇸🇮', native: 'Slovenščina', en: 'Slovenian' },
  { code: 'vi', flag: '🇻🇳', native: 'Tiếng Việt', en: 'Vietnamese' },
  { code: 'th', flag: '🇹🇭', native: 'ไทย', en: 'Thai' },
  { code: 'id', flag: '🇮🇩', native: 'Bahasa Indonesia', en: 'Indonesian' },
  { code: 'ms', flag: '🇲🇾', native: 'Bahasa Melayu', en: 'Malay' },
  { code: 'he', flag: '🇮🇱', native: 'עברית', en: 'Hebrew' },
  { code: 'ca', flag: '🇪🇸', native: 'Català', en: 'Catalan' },
  { code: 'lt', flag: '🇱🇹', native: 'Lietuvių', en: 'Lithuanian' },
  { code: 'lv', flag: '🇱🇻', native: 'Latviešu', en: 'Latvian' },
  { code: 'et', flag: '🇪🇪', native: 'Eesti', en: 'Estonian' },
  { code: 'ga', flag: '🇮🇪', native: 'Gaeilge', en: 'Irish' },
  { code: 'is', flag: '🇮🇸', native: 'Íslenska', en: 'Icelandic' },
  { code: 'fa', flag: '🇮🇷', native: 'فارسی', en: 'Persian' },
  { code: 'bn', flag: '🇧🇩', native: 'বাংলা', en: 'Bengali' },
  { code: 'ta', flag: '🇮🇳', native: 'தமிழ்', en: 'Tamil' },
  { code: 'te', flag: '🇮🇳', native: 'తెలుగు', en: 'Telugu' },
  { code: 'ur', flag: '🇵🇰', native: 'اردو', en: 'Urdu' },
  { code: 'sw', flag: '🇰🇪', native: 'Kiswahili', en: 'Swahili' },
  { code: 'tl', flag: '🇵🇭', native: 'Filipino', en: 'Filipino' },
  { code: 'af', flag: '🇿🇦', native: 'Afrikaans', en: 'Afrikaans' },
  { code: 'sq', flag: '🇦🇱', native: 'Shqip', en: 'Albanian' },
  { code: 'ka', flag: '🇬🇪', native: 'ქართული', en: 'Georgian' },
  { code: 'hy', flag: '🇦🇲', native: 'Հայերեն', en: 'Armenian' },
  { code: 'kk', flag: '🇰🇿', native: 'Қазақша', en: 'Kazakh' },
  { code: 'az', flag: '🇦🇿', native: 'Azərbaycanca', en: 'Azerbaijani' }
];
window.ALL_APP_LANGUAGES = ALL_APP_LANGUAGES;

const I18N_SKIP_EXACT = new Set([
  'Steam', 'Spotify', 'Comet', 'Clipchamp', 'Antigravity', 'Discord',
  'Clear Dark Desktop', 'OLED', 'FPS', 'CPU', 'RAM', 'GPU', 'MB/s', 'KB/s'
]);

function shouldTranslateString(str) {
  if (!str) return false;
  const trimmed = str.trim();
  if (trimmed.length < 2) return false;
  if (I18N_SKIP_EXACT.has(trimmed)) return false;
  if (/^[\d\s:.,/%°+\-–—|·•✕✓✗⚡❄️🎄🧊🎮📥⏱️🌐🌍]+$/.test(trimmed)) return false;
  if (!/\p{L}/u.test(trimmed)) return false;
  return true;
}

function collectTranslatableTargets() {
  const targets = [];
  const skipSelector = '#languageSetupModal, .dot-text-banner, #clockTime, #clockDate, #focusCountdownDisplay, #focusBreakdownDisplay, #mediaTitle, #mediaArtist, #wslText, #wslCoordsText, #wslModeTag, #wslIcon, #wmmTeleXmasVal, #wmmTeleFlakesVal, #wmmTeleDepthVal, #wmmTeleFpsVal, .ws-val, script, style, svg';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest(skipSelector)) continue;
    if (node._cdOrigText === undefined) {
      node._cdOrigText = node.nodeValue;
    }
    const orig = node._cdOrigText;
    if (shouldTranslateString(orig)) {
      const trimmed = orig.trim();
      const lead = orig.slice(0, orig.indexOf(trimmed));
      const trail = orig.slice(orig.indexOf(trimmed) + trimmed.length);
      targets.push({ type: 'text', node, key: trimmed, lead, trail });
    }
  }

  document.querySelectorAll('input[placeholder], [title]').forEach(el => {
    if (el.closest('#languageSetupModal')) return;
    if (el.hasAttribute('placeholder')) {
      if (el._cdOrigPlaceholder === undefined) el._cdOrigPlaceholder = el.getAttribute('placeholder') || '';
      const p = el._cdOrigPlaceholder.trim();
      if (shouldTranslateString(p)) targets.push({ type: 'attr', el, attr: 'placeholder', key: p });
    }
    if (el.hasAttribute('title')) {
      if (el._cdOrigTitle === undefined) el._cdOrigTitle = el.getAttribute('title') || '';
      const t = el._cdOrigTitle.trim();
      if (shouldTranslateString(t)) targets.push({ type: 'attr', el, attr: 'title', key: t });
    }
  });
  return targets;
}

window.openLanguageSetup = (allowClose = true) => {
  const modal = document.getElementById('languageSetupModal');
  const closeBtn = document.getElementById('btnCloseLangModal');
  const statusEl = document.getElementById('langSetupStatus');
  if (statusEl) statusEl.textContent = '';
  if (closeBtn) closeBtn.style.display = allowClose ? 'block' : 'none';
  if (modal) modal.style.display = 'flex';
};

async function applyAppLanguage(lang) {
  const langCode = lang || 'en';
  const isEn = (langCode === 'en');
  try { localStorage.setItem('clear_dark_app_lang', langCode); } catch {}
  document.documentElement.lang = langCode;

  const langObj = ALL_APP_LANGUAGES.find(l => l.code === langCode);
  const langLabelEl = document.getElementById('wsCurrentLangLabel');
  if (langLabelEl && langObj) {
    langLabelEl.textContent = `${langObj.flag} ${langObj.native}`;
  }
  const wmmLangLabelEl = document.getElementById('wmmCurrentLangLabel');
  if (wmmLangLabelEl && langObj) {
    wmmLangLabelEl.textContent = `${langObj.flag} ${langObj.native}`;
  }

  const labelMap = isEn ? {
    snow: 'Winter / Snow',
    rain: 'Rain',
    overcast: 'Overcast / Fog',
    partlyCloudy: 'Partly Cloudy',
    clearDay: 'Clear Day',
    clearNight: 'Clear Night',
    overcastNight: 'Overcast Night'
  } : {
    snow: 'Zima / Sníh',
    rain: 'Déšť',
    overcast: 'Zataženo / Mlha',
    partlyCloudy: 'Polozataženo',
    clearDay: 'Světlo / Jasno',
    clearNight: 'Jasná noc',
    overcastNight: 'Zatažená noc'
  };
  Object.assign(weatherModeLabels, labelMap);

  const modeTag = document.getElementById('wslModeTag');
  if (modeTag) {
    modeTag.textContent = (isEn ? 'Mode: ' : 'Režim: ') + (weatherModeLabels[currentWeatherMode] || currentWeatherMode);
  }

  const chipNames = {
    snow: isEn ? 'Snow' : 'Sněžení',
    rain: isEn ? 'Rain' : 'Déšť',
    overcast: isEn ? 'Overcast' : 'Zataženo',
    partlyCloudy: isEn ? 'Partly Cloudy' : 'Polozataženo',
    clearDay: isEn ? 'Clear Day' : 'Světlo / Jasno',
    clearNight: isEn ? 'Clear Night' : 'Jasná noc',
    overcastNight: isEn ? 'Overcast Night' : 'Zatažená noc'
  };
  document.querySelectorAll('.ws-weather-chip').forEach(ch => {
    const m = ch.getAttribute('data-weather-mode');
    const nameEl = ch.querySelector('.chip-name');
    if (nameEl && chipNames[m]) nameEl.textContent = chipNames[m];
  });

  const setBtnText = (id, csText, enText) => {
    const el = document.getElementById(id);
    if (el) {
      const span = el.querySelector('span:last-child');
      if (span) span.textContent = isEn ? enText : csText;
    }
  };
  setBtnText('btnOpenWinterSettings', 'Nastavení', 'Settings');
  setBtnText('btnWallpaper', 'Tapeta', 'Wallpaper');

  // Auto-translate full DOM via local cache + internet API (skip API translation when already native CS/EN unless missing)
  const targets = collectTranslatableTargets();
  if (langCode === 'cs') {
    targets.forEach(t => {
      if (t.type === 'text') t.node.nodeValue = `${t.lead}${t.key}${t.trail}`;
      else if (t.type === 'attr') t.el.setAttribute(t.attr, t.key);
    });
    return;
  }
  let dict = {};
  try {
    const lsRaw = localStorage.getItem(`clear_dark_i18n_${langCode}`);
    if (lsRaw) dict = JSON.parse(lsRaw) || {};
  } catch {}

  if (window.api && window.api.loadI18nCache) {
    try {
      const diskDict = await window.api.loadI18nCache(langCode);
      if (diskDict && typeof diskDict === 'object') {
        dict = { ...diskDict, ...dict };
      }
    } catch {}
  }

  const missing = Array.from(new Set(targets.map(t => t.key).filter(k => !dict[k])));
  if (missing.length > 0 && window.api && window.api.translateTexts) {
    try {
      const updated = await window.api.translateTexts(langCode, missing);
      if (updated && typeof updated === 'object') {
        dict = { ...dict, ...updated };
      }
    } catch {}
  }

  try {
    localStorage.setItem(`clear_dark_i18n_${langCode}`, JSON.stringify(dict));
  } catch {}
  if (window.api && window.api.saveI18nCache) {
    try { window.api.saveI18nCache(langCode, dict); } catch {}
  }

  targets.forEach(t => {
    const translated = dict[t.key];
    if (!translated) return;
    if (t.type === 'text') {
      t.node.nodeValue = `${t.lead}${translated}${t.trail}`;
    } else if (t.type === 'attr') {
      t.el.setAttribute(t.attr, translated);
    }
  });
}
window.applyAppLanguage = applyAppLanguage;

function initLanguageSetup() {
  const modal = document.getElementById('languageSetupModal');
  const grid = document.getElementById('langGridContainer');
  const searchInput = document.getElementById('langSearchInput');
  const closeBtn = document.getElementById('btnCloseLangModal');
  const statusEl = document.getElementById('langSetupStatus');

  let savedLang = null;
  try { savedLang = localStorage.getItem('clear_dark_app_lang'); } catch {}

  const renderLanguageGrid = (filter = '') => {
    if (!grid) return;
    const q = filter.trim().toLowerCase();
    const activeLang = (() => { try { return localStorage.getItem('clear_dark_app_lang'); } catch { return null; } })();
    const filtered = ALL_APP_LANGUAGES.filter(l =>
      !q || l.native.toLowerCase().includes(q) || l.en.toLowerCase().includes(q) || l.code.toLowerCase().includes(q)
    );
    grid.innerHTML = '';
    filtered.forEach(l => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = activeLang === l.code;
      btn.style.cssText = `cursor:pointer; display:flex; align-items:center; gap:10px; padding:11px 12px; border-radius:13px; background:${isSelected ? 'rgba(0,215,255,0.18)' : 'rgba(20,30,48,0.88)'}; border:1px solid ${isSelected ? 'rgba(0,215,255,0.85)' : 'rgba(255,255,255,0.10)'}; color:#ffffff; text-align:left; transition:all 0.16s;`;
      btn.innerHTML = `<span style="font-size:20px; line-height:1;">${l.flag}</span><span style="min-width:0;"><div style="font-size:13px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${l.native}</div><div style="font-size:10.5px; color:#8fa8c8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${l.en}</div></span>`;
      btn.addEventListener('mouseenter', () => { btn.style.borderColor = 'rgba(0,215,255,0.85)'; btn.style.transform = 'translateY(-1px)'; });
      btn.addEventListener('mouseleave', () => { btn.style.borderColor = isSelected ? 'rgba(0,215,255,0.85)' : 'rgba(255,255,255,0.10)'; btn.style.transform = 'none'; });
      btn.addEventListener('click', async () => {
        if (statusEl) statusEl.textContent = `Translating interface to ${l.native} (${l.en}) & saving offline...`;
        await applyAppLanguage(l.code);
        if (window.api && window.api.completeFirstRunSetup) {
          try { await window.api.completeFirstRunSetup(l.code); } catch {}
        }
        renderLanguageGrid(searchInput ? searchInput.value : '');
        if (statusEl) statusEl.textContent = `✓ Saved ${l.native}`;
        setTimeout(() => {
          if (modal) modal.style.display = 'none';
          if (statusEl) statusEl.textContent = '';
        }, 350);
      });
      grid.appendChild(btn);
    });
  };

  if (searchInput) {
    searchInput.addEventListener('mousedown', () => {
      if (window.api && window.api.focusDesktopInput) window.api.focusDesktopInput();
      setTimeout(() => searchInput.focus(), 35);
    });
    searchInput.addEventListener('input', () => renderLanguageGrid(searchInput.value));
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (modal) modal.style.display = 'none';
    });
  }

  renderLanguageGrid('');

  if (savedLang && ALL_APP_LANGUAGES.some(l => l.code === savedLang)) {
    applyAppLanguage(savedLang);
  } else if (modal) {
    if (closeBtn) closeBtn.style.display = 'none';
    modal.style.display = 'flex';
  }
}

// ==========================================================================
// 1. Multi-Mode Navigation
// ==========================================================================
function switchMode(targetMode) {
  if (window.isFocusModeActive && (targetMode === 'steam' || targetMode === 'downloads')) {
    if (window.sfx && typeof window.sfx.playError === 'function') window.sfx.playError();
    return;
  }
  if (targetMode !== currentMode && window.sfx) {
    window.sfx.playWhoosh();
  }

  const views = {
    home: document.getElementById('viewHome'),
    steam: document.getElementById('viewSteam'),
    downloads: document.getElementById('viewDownloads'),
    focus: document.getElementById('viewFocus')
  };

  // Remove active from all views
  Object.values(views).forEach(v => {
    if (v) v.classList.remove('active');
  });

  const newView = views[targetMode];
  if (newView) {
    newView.classList.add('active');
    currentMode = targetMode;
    console.log('[Mode] Switched to:', targetMode);
    if (typeof updateWindowLedges === 'function') {
      setTimeout(() => updateWindowLedges(), 80);
    }
  }
}

function initModeNavigation() {
  // Branch Nav Buttons on Home
  const branchBtns = document.querySelectorAll('.branch-nav-btn[data-target]');
  branchBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target === 'winterSettings') {
        if (typeof window.openWinterSettings === 'function') {
          window.openWinterSettings();
        }
      } else if (target) {
        switchMode(target);
      }
    });
  });

  // Active Download card on Home can jump to Stahování
  const btnGoDl = document.getElementById('btnCardGoDownloads');
  if (btnGoDl) {
    btnGoDl.addEventListener('click', () => switchMode('downloads'));
  }

  // Back buttons on all sub-views
  const backBtns = document.querySelectorAll('.back-pill-btn[data-back]');
  backBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchMode('home');
    });
  });

  // Global ESC key to return home
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentMode !== 'home') {
      switchMode('home');
    }
  });
}

// ==========================================================================
// 2. LED Dot Matrix Banner & Character Renderer
// ==========================================================================
function renderDotBanner(containerId, text) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const matrix = FONT_7x5[char] || FONT_7x5[char.toUpperCase()] || FONT_7x5[' '];

    const charDiv = document.createElement('div');
    charDiv.className = 'dot-char';

    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        const dot = document.createElement('div');
        dot.className = 'b-dot';
        if (matrix[r] && matrix[r][c] === 1) {
          dot.classList.add('active');
        }
        charDiv.appendChild(dot);
      }
    }
    container.appendChild(charDiv);
  }
}

function initDotBanners() {
  renderDotBanner('bannerSteam', 'Steam');
  renderDotBanner('bannerDownloads', 'Downloads');
  renderDotBanner('bannerFocus', 'Focus');
}

// ==========================================================================
// 3. Dot Clocks (Home, Steam, Downloads)
// ==========================================================================
function buildClockDOM(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div class="dot-digit" data-digit="h1"></div>
    <div class="dot-digit" data-digit="h2"></div>
    <div class="dot-colon"></div>
    <div class="dot-digit" data-digit="m1"></div>
    <div class="dot-digit" data-digit="m2"></div>
  `;

  // Create dots for digits
  container.querySelectorAll('.dot-digit').forEach(digitEl => {
    for (let i = 0; i < 35; i++) {
      const d = document.createElement('div');
      d.className = 'dot';
      digitEl.appendChild(d);
    }
  });

  // Create colon
  const colonEl = container.querySelector('.dot-colon');
  if (colonEl) {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 2; c++) {
        const d = document.createElement('div');
        d.className = 'dot colon-dot';
        if (COLON_PATTERN[r][c] === 1) d.classList.add('active');
        colonEl.appendChild(d);
      }
    }
  }
}

function renderClockDigits(containerId, hStr, mStr) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const digits = [hStr[0], hStr[1], mStr[0], mStr[1]];
  const digitEls = container.querySelectorAll('.dot-digit');

  digitEls.forEach((el, idx) => {
    const char = digits[idx];
    const matrix = FONT_7x5[char] || FONT_7x5['0'];
    const dots = el.querySelectorAll('.dot');
    let dIdx = 0;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (dots[dIdx]) {
          dots[dIdx].classList.toggle('active', matrix[r][c] === 1);
        }
        dIdx++;
      }
    }
  });
}

function initClocks() {
  buildClockDOM('homeDotClock');
  buildClockDOM('steamDotClock');
  buildClockDOM('dlDotClock');

  function tick() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');

    renderClockDigits('homeDotClock', h, m);
    renderClockDigits('steamDotClock', h, m);
    renderClockDigits('dlDotClock', h, m);

    // Update English date on Home
    const dayName = EN_DAYS[now.getDay()];
    const dayNum = now.getDate();
    const monthName = EN_MONTHS[now.getMonth()];
    const dateEl = document.getElementById('homeDateText');
    if (dateEl) {
      dateEl.textContent = `${dayName}, ${monthName} ${dayNum}`;
    }
  }

  tick();
  setInterval(tick, 1000);
}

// ==========================================================================
// 4. Stopwatch (AI Coding)
// ==========================================================================
function initStopwatch() {
  buildClockDOM('swClock');

  function renderSw() {
    const m = String(Math.floor(swSeconds / 60)).padStart(2, '0');
    const s = String(swSeconds % 60).padStart(2, '0');
    renderClockDigits('swClock', m, s);
  }
  renderSw();

  const btnPlay = document.getElementById('btnSwPlayPause');
  const btnReset = document.getElementById('btnSwReset');

  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      swRunning = !swRunning;
      if (swRunning) {
        btnPlay.textContent = '⏸';
        swInterval = setInterval(() => {
          swSeconds++;
          renderSw();
        }, 1000);
      } else {
        btnPlay.textContent = '▶';
        clearInterval(swInterval);
      }
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      swRunning = false;
      clearInterval(swInterval);
      if (btnPlay) btnPlay.textContent = '▶';
      swSeconds = 0;
      renderSw();
    });
  }
}

// ==========================================================================
// 5. Volume Controls (Minus, Plus & 10 Dots)
// ==========================================================================
function initVolumeControls() {
  const dotsContainer = document.getElementById('homeVolDots');
  const volText = document.getElementById('homeVolText');
  const btnMinus = document.getElementById('btnHomeVolDown');
  const btnPlus = document.getElementById('btnHomeVolUp');
  const badge = document.getElementById('volumeBadge');

  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
      const dot = document.createElement('div');
      dot.className = 'vol-dot';
      dot.dataset.level = i / 10;
      dot.addEventListener('click', () => setVolume(i / 10));
      dotsContainer.appendChild(dot);
    }
  }

  function updateVolUI() {
    const pct = Math.round(currentVolume * 100);
    if (volText) volText.textContent = `${pct}%`;

    const activeCount = Math.round(currentVolume * 10);
    const dots = document.querySelectorAll('#homeVolDots .vol-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx < activeCount);
    });

    if (badge) {
      const icon = pct === 0 ? '🔇' : (pct < 40 ? '🔉' : '🔊');
      badge.textContent = `${icon} ${pct}%`;
      badge.classList.add('visible');
      clearTimeout(volToastTimer);
      volToastTimer = setTimeout(() => badge.classList.remove('visible'), 1200);
    }
  }

  async function setVolume(val) {
    currentVolume = Math.min(1, Math.max(0, val));
    updateVolUI();
    if (window.sfx) window.sfx.playTick(Math.round(currentVolume * 300) - 150);
    if (window.api) {
      await window.api.mediaControl('volume', { volume: currentVolume });
    }
  }

  if (btnMinus) {
    btnMinus.addEventListener('click', () => setVolume(currentVolume - 0.1));
  }
  if (btnPlus) {
    btnPlus.addEventListener('click', () => setVolume(currentVolume + 0.1));
  }

  // Mouse wheel over volume card
  const volCard = document.getElementById('homeVolCard');
  if (volCard) {
    volCard.addEventListener('wheel', (e) => {
      e.preventDefault();
      setVolume(currentVolume + (e.deltaY < 0 ? 0.05 : -0.05));
    });
  }

  updateVolUI();
}

// ==========================================================================
// 6. Spotify Integration & UI Rendering
// ==========================================================================
function normalizeCoverUrl(url) {
  if (!url) return '';
  if (url.startsWith('spotify:image:')) {
    return 'https://i.scdn.co/image/' + url.replace('spotify:image:', '');
  }
  return url;
}

function formatTime(ms) {
  if (!ms || isNaN(ms) || ms < 0) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

function renderQueueListUI(tracks) {
  const container = document.getElementById('homeQueueList');
  if (!container || !Array.isArray(tracks) || tracks.length === 0) return;

  const toShow = tracks.slice(0, 4);
  container.innerHTML = toShow.map(t => {
    const imgUrl = normalizeCoverUrl(t.image);
    return `
      <div class="sp-queue-item" data-uri="${t.uri || ''}">
        <div class="sp-queue-play-btn">▶</div>
        ${imgUrl 
          ? `<img class="sp-queue-thumb" src="${imgUrl}" alt="Cover" />` 
          : `<div class="sp-queue-thumb" style="background:#1a2333;"></div>`}
        <div class="sp-queue-meta">
          <div class="sp-queue-title">${escapeHtml(t.title)}</div>
          <div class="sp-queue-artist">${escapeHtml(t.artist)}</div>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.sp-queue-item').forEach(item => {
    item.addEventListener('click', () => {
      const uri = item.dataset.uri;
      if (uri && window.api) {
        window.api.mediaControl('playUri', { uri });
      }
    });
  });
}

function updateSpotifyDisplay(data) {
  if (!data) return;

  const title = data.title || "Midnight City";
  const artist = data.artist || "M83";
  const coverUrl = normalizeCoverUrl(data.image) || "https://i.scdn.co/image/ab67616d00001e029e29fcb2a0b61b2b11bf7332";

  // Home Screen Turntable & Captions
  const discImg = document.getElementById('homeDiscImg');
  const discArtist = document.getElementById('homeDiscArtist');
  const discTitle = document.getElementById('homeDiscTitle');
  const trackName = document.getElementById('homeTrackName');
  const artistName = document.getElementById('homeArtistName');
  const trackTime = document.getElementById('homeTrackTime');
  const disc = document.getElementById('homeTurntableDisc');

  if (discImg && coverUrl) discImg.src = coverUrl;
  if (discArtist) discArtist.textContent = artist;
  if (discTitle) discTitle.textContent = title;
  if (trackName) trackName.textContent = title;
  if (artistName) artistName.textContent = artist;

  if (typeof data.progress === 'number' && typeof data.duration === 'number') {
    currentProgressMs = data.progress;
    currentDurationMs = data.duration;
    if (trackTime) {
      trackTime.textContent = `${formatTime(currentProgressMs)} / ${formatTime(currentDurationMs)}`;
    }
  }

  const isPaused = data.isPaused !== undefined ? data.isPaused : false;
  isPlaying = !isPaused;
  updatePlaybackControlIcons();

  if (disc) {
    disc.classList.toggle('paused', isPaused);
  }

  // AI Coding Screen Music Timeline
  const aiHeroImg = document.getElementById('aiHeroDiscImg');
  const aiHeroArtist = document.getElementById('aiHeroArtist');
  const aiHeroTitle = document.getElementById('aiHeroTitle');

  if (aiHeroImg && coverUrl) aiHeroImg.src = coverUrl;
  if (aiHeroArtist) aiHeroArtist.textContent = artist;
  if (aiHeroTitle) aiHeroTitle.textContent = title;

  // Queue updates
  if (Array.isArray(data.nextTracks) && data.nextTracks.length > 0) {
    currentQueue = data.nextTracks;
    renderQueueListUI(currentQueue);
  }
}

function updatePlaybackControlIcons() {
  const spPlayPath = document.getElementById('spPlayPath');
  const btnSpPlay = document.getElementById('btnSpPlay');
  const discPlaySvg = document.getElementById('discPlayIcon');
  const homeTurntableDisc = document.getElementById('homeTurntableDisc');
  const homeSpStatusText = document.getElementById('homeSpStatusText');

  if (isPlaying) {
    if (spPlayPath) spPlayPath.setAttribute('d', 'M6 19h4V5H6v14zm8-14v14h4V5h-4z'); // Pause bars
    if (btnSpPlay) btnSpPlay.setAttribute('title', 'Pause (❚❚)');
    if (discPlaySvg) discPlaySvg.innerHTML = '<rect x="6" y="5" width="4" height="14" fill="#1ed760"></rect><rect x="14" y="5" width="4" height="14" fill="#1ed760"></rect>';
    if (homeTurntableDisc) homeTurntableDisc.classList.remove('paused');
    if (homeSpStatusText) homeSpStatusText.textContent = 'Playing on PC';
  } else {
    if (spPlayPath) spPlayPath.setAttribute('d', 'M8 5v14l11-7z'); // Play triangle
    if (btnSpPlay) btnSpPlay.setAttribute('title', 'Play (▶)');
    if (discPlaySvg) discPlaySvg.innerHTML = '<polygon points="6 4 19 12 6 20 6 4" fill="#1ed760"></polygon>';
    if (homeTurntableDisc) homeTurntableDisc.classList.add('paused');
    if (homeSpStatusText) homeSpStatusText.textContent = 'Paused';
  }
}

function initSpotifyUI() {
  renderQueueListUI(currentQueue);
  updatePlaybackControlIcons();

  // 1. Click on turntable disc toggles play / pause immediately (User Request)
  const turntableWrap = document.getElementById('btnHomeTurntableWrap') || document.getElementById('homeTurntableDisc');
  if (turntableWrap) {
    turntableWrap.addEventListener('click', async (e) => {
      e.stopPropagation();
      isPlaying = !isPlaying;
      updatePlaybackControlIcons();
      if (window.api) {
        await window.api.mediaControl('playPause');
      }
    });

    // Double click opens Spotify desktop app
    turntableWrap.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (window.api) window.api.launchApp('spotify');
    });
  }

  // 2. Click on AI Hero Disc in AI Coding screen also toggles play/pause
  const aiHeroDisc = document.getElementById('aiHeroDisc');
  if (aiHeroDisc) {
    aiHeroDisc.style.cursor = 'pointer';
    aiHeroDisc.setAttribute('title', 'Click to play / pause');
    aiHeroDisc.addEventListener('click', async (e) => {
      e.stopPropagation();
      isPlaying = !isPlaying;
      updatePlaybackControlIcons();
      if (window.api) {
        await window.api.mediaControl('playPause');
      }
    });
  }

  // 3. Skip and Playback Controls (Prev, Play/Pause, Next)
  const btnSpPrev = document.getElementById('btnSpPrev');
  const btnSpPlay = document.getElementById('btnSpPlay');
  const btnSpNext = document.getElementById('btnSpNext');

  if (btnSpPrev) {
    btnSpPrev.addEventListener('click', async (e) => {
      e.stopPropagation();
      btnSpPrev.style.transform = 'scale(0.88)';
      setTimeout(() => btnSpPrev.style.transform = '', 150);
      if (window.sfx) window.sfx.playTick(-60);
      if (window.api) await window.api.mediaControl('previousTrack');
    });
  }

  if (btnSpPlay) {
    btnSpPlay.addEventListener('click', async (e) => {
      e.stopPropagation();
      isPlaying = !isPlaying;
      updatePlaybackControlIcons();
      if (window.sfx) window.sfx.playChirp(isPlaying ? 850 : 1250, isPlaying ? 1350 : 550, 0.07);
      if (window.api) await window.api.mediaControl('playPause');
    });
  }

  if (btnSpNext) {
    btnSpNext.addEventListener('click', async (e) => {
      e.stopPropagation();
      btnSpNext.style.transform = 'scale(0.88)';
      setTimeout(() => btnSpNext.style.transform = '', 150);
      if (window.sfx) window.sfx.playTick(60);
      if (window.api) await window.api.mediaControl('nextTrack');
    });
  }

  // Continuous progress glide timer
  setInterval(() => {
    if (isPlaying && currentDurationMs > 0) {
      const now = Date.now();
      const delta = now - lastProgressTimestamp;
      lastProgressTimestamp = now;
      currentProgressMs = Math.min(currentDurationMs, currentProgressMs + delta);
      const timeEl = document.getElementById('homeTrackTime');
      if (timeEl) {
        timeEl.textContent = `${formatTime(currentProgressMs)} / ${formatTime(currentDurationMs)}`;
      }
    } else {
      lastProgressTimestamp = Date.now();
    }
  }, 500);
}

function listenToSystemMedia() {
  if (!window.api) return;

  window.api.onMediaUpdate((data) => {
    if (data && data.hasMedia && data.title) {
      hasRealMedia = true;
      isPlaying = !data.isPaused;
      updateSpotifyDisplay(data);
    }
  });

  // Query state immediately on start
  if (window.api.getMediaInfo) {
    window.api.getMediaInfo().then(data => {
      if (data && data.hasMedia) {
        updateSpotifyDisplay(data);
      }
    });
  }
}

// ==========================================================================
// 7. Steam 3D Coverflow Games Carousel (Smooth 3D Transitions & Infinite Loop)
// ==========================================================================
let updateCoverflowPositionsFn = null;

function renderCoverflowDOM() {
  const track = document.getElementById('cfTrack');
  if (!track) return;

  const N = STEAM_GAMES.length;
  if (cfIndex >= N) cfIndex = 0;

  // 1. Create DOM elements
  track.innerHTML = STEAM_GAMES.map((g, idx) => `
    <div class="cf-card ${g.installed ? 'installed-card' : ''}" 
         data-id="${g.id}" 
         data-idx="${idx}"
         title="${g.name} ${g.installed ? '(Installed on PC - Click to play)' : '(Click to install)'}">
      <img class="cf-poster" src="${g.cover}" alt="${g.name}" onerror="this.onerror=null; this.src='assets/games/default_game.jpg'" />
      <div class="cf-card-glare"></div>
      <div class="cf-card-badge ${g.installed ? 'badge-installed' : ''}">${g.tag || (g.installed ? 'Installed' : 'Steam')}</div>
      <div class="cf-card-overlay">
        <span class="cf-play-icon">${g.installed ? '▶' : '⬇'}</span>
        <span class="cf-card-title">${g.name}</span>
      </div>
    </div>
  `).join('');

  const cardEls = Array.from(track.querySelectorAll('.cf-card'));

  function updateCoverflowPositions() {
    cardEls.forEach((card, idx) => {
      let diff = idx - cfIndex;
      // Shortest cyclic distance for seamless wrap-around navigation
      while (diff > N / 2) diff -= N;
      while (diff < -N / 2) diff += N;

      const isCenter = diff === 0;
      const absDiff = Math.abs(diff);

      if (isCenter) {
        card.classList.add('featured-card');
        card.style.transform = 'translate3d(0px, 0px, 110px) rotateY(0deg) scale(1.26)';
        card.style.zIndex = '60';
        card.style.opacity = '1';
        card.style.filter = 'brightness(1.15) drop-shadow(0 20px 35px rgba(255, 153, 51, 0.45))';
        card.style.pointerEvents = 'auto';
        card.setAttribute('title', `${STEAM_GAMES[idx].name} (Click to launch)`);
      } else if (diff > 0) {
        card.classList.remove('featured-card');
        const xOffset = diff * 92 + 55;
        const zOffset = -absDiff * 42;
        const yRot = -32;
        const scale = Math.max(0.68, 0.95 - absDiff * 0.08);
        const opacity = absDiff > 4 ? 0 : Math.max(0.2, 1 - absDiff * 0.2);
        card.style.transform = `translate3d(${xOffset}px, 0px, ${zOffset}px) rotateY(${yRot}deg) scale(${scale})`;
        card.style.zIndex = `${50 - absDiff}`;
        card.style.opacity = opacity;
        card.style.filter = `brightness(${Math.max(0.35, 0.85 - absDiff * 0.15)})`;
        card.style.pointerEvents = absDiff > 4 ? 'none' : 'auto';
        card.setAttribute('title', `${STEAM_GAMES[idx].name} (Select)`);
      } else {
        card.classList.remove('featured-card');
        const xOffset = diff * 92 - 55;
        const zOffset = -absDiff * 42;
        const yRot = 32;
        const scale = Math.max(0.68, 0.95 - absDiff * 0.08);
        const opacity = absDiff > 4 ? 0 : Math.max(0.2, 1 - absDiff * 0.2);
        card.style.transform = `translate3d(${xOffset}px, 0px, ${zOffset}px) rotateY(${yRot}deg) scale(${scale})`;
        card.style.zIndex = `${50 - absDiff}`;
        card.style.opacity = opacity;
        card.style.filter = `brightness(${Math.max(0.35, 0.85 - absDiff * 0.15)})`;
        card.style.pointerEvents = absDiff > 4 ? 'none' : 'auto';
        card.setAttribute('title', `${STEAM_GAMES[idx].name} (Select)`);
      }
    });
  }

  updateCoverflowPositionsFn = updateCoverflowPositions;

  // Card click: center if side card, launch game if already center hero
  cardEls.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (cfIndex === idx) {
        const game = STEAM_GAMES[idx];
        if (window.api && game) {
          if (game.launchUrl) {
            window.api.launchApp(game.launchUrl);
          } else if (game.appId) {
            if (game.installed) {
              window.api.launchApp(`steam://rungameid/${game.appId}`);
            } else {
              window.api.installGame(game.appId);
            }
          } else {
            window.api.launchApp(game.id);
          }
        }
      } else {
        cfIndex = idx;
        if (window.sfx) window.sfx.playTick(50);
        updateCoverflowPositions();
      }
    });
  });

  updateCoverflowPositions();
}

async function syncInstalledGamesWithCoverflow() {
  if (!window.api || !window.api.getInstalledGames) return;
  try {
    const pcGames = await window.api.getInstalledGames();
    if (Array.isArray(pcGames) && pcGames.length > 0) {
      const list = [];
      pcGames.forEach(pcg => {
        list.push({
          id: pcg.id || pcg.appId,
          appId: pcg.appId,
          name: pcg.name,
          cover: pcg.cover || 'assets/games/default_game.jpg',
          tag: 'Installed',
          installed: true,
          launchUrl: pcg.launchUrl
        });
      });

      // Include Forza Horizon 6 if downloading or already present
      const hasForza = list.some(g => String(g.appId) === '2483190');
      if (!hasForza) {
        list.push({
          id: 'forza',
          appId: '2483190',
          name: 'Forza Horizon 6',
          cover: 'assets/games/forza.jpg',
          tag: 'Downloading',
          installed: false,
          launchUrl: 'steam://rungameid/2483190'
        });
      }

      STEAM_GAMES = list;
      renderCoverflowDOM();
    }
  } catch (err) {
    console.warn('Error syncing installed games:', err);
  }
}
window.syncInstalledGamesWithCoverflow = syncInstalledGamesWithCoverflow;

function initSteamCoverflow() {
  const track = document.getElementById('cfTrack');
  const btnPrev = document.getElementById('cfPrev');
  const btnNext = document.getElementById('cfNext');
  if (!track) return;

  renderCoverflowDOM();
  syncInstalledGamesWithCoverflow();

  // Infinite cyclic buttons ("at to jde jeste dal")
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      const N = STEAM_GAMES.length;
      cfIndex = (cfIndex - 1 + N) % N;
      if (window.sfx) window.sfx.playTick(-40);
      if (updateCoverflowPositionsFn) updateCoverflowPositionsFn();
    });
  }
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      const N = STEAM_GAMES.length;
      cfIndex = (cfIndex + 1) % N;
      if (window.sfx) window.sfx.playTick(40);
      if (updateCoverflowPositionsFn) updateCoverflowPositionsFn();
    });
  }

  // Smooth wheel horizontal navigation
  track.addEventListener('wheel', (e) => {
    e.preventDefault();
    const N = STEAM_GAMES.length;
    if (e.deltaY > 0 || e.deltaX > 0) {
      cfIndex = (cfIndex + 1) % N;
      if (window.sfx) window.sfx.playTick(20);
      if (updateCoverflowPositionsFn) updateCoverflowPositionsFn();
    } else if (e.deltaY < 0 || e.deltaX < 0) {
      cfIndex = (cfIndex - 1 + N) % N;
      if (window.sfx) window.sfx.playTick(-20);
      if (updateCoverflowPositionsFn) updateCoverflowPositionsFn();
    }
  }, { passive: false });

  // OST Stack clicks
  const ostRows = document.querySelectorAll('.ost-disc-row[data-game]');
  ostRows.forEach(row => {
    row.addEventListener('click', () => {
      if (window.api) window.api.launchApp('spotify');
    });
  });
}

// ==========================================================================
// 8. Stahování (Downloads View) - Uninstalled Games in Steam Library
// ==========================================================================
let dlLibOffset = 0;
let activeInstallingGame = null;

const UNINSTALLED_STEAM_GAMES = [
  { id: '244210', name: 'Assetto Corsa', cover: 'assets/games/assettocorsa.jpg' },
  { id: '49520', name: 'Borderlands 2', cover: 'assets/games/borderlands2.jpg' },
  { id: '648800', name: 'Raft', cover: 'assets/games/raft.jpg' },
  { id: '945360', name: 'Among Us', cover: 'assets/games/amongus.jpg' },
  { id: '518790', name: 'theHunter: CotW', cover: 'assets/games/thehunter.jpg' },
  { id: '322170', name: 'Geometry Dash', cover: 'assets/games/geometrydash.jpg' },
  { id: '431240', name: 'Golf With Friends', cover: 'assets/games/golfwithyourfriends.jpg' },
  { id: '1407200', name: 'World of Tanks', cover: 'assets/games/worldoftanks.jpg' },
  { id: '552990', name: 'World of Warships', cover: 'assets/games/worldofwarships.jpg' },
  { id: '1568590', name: 'Goose Goose Duck', cover: 'assets/games/goosegooseduck.jpg' },
  { id: '2386720', name: 'STRAFTAT', cover: 'assets/games/straftat.jpg' },
  { id: '2475460', name: 'SOS OPS!', cover: 'assets/games/sosops.jpg' },
  { id: '397900', name: 'Business Tour', cover: 'assets/games/businesstour.jpg' },
  { id: '2483190', name: 'Forza Horizon 6', cover: 'assets/games/forza.jpg' }
];

// ==========================================================================
// 8. Downloads View (Stahování) - Restored Visuals & Steam PC Synchronization
// ==========================================================================


function initDownloadsView() {
  const discsContainer = document.getElementById('dlDiscsCarousel');
  const btnPrev = document.getElementById('dlLibPrev');
  const btnNext = document.getElementById('dlLibNext');

  function renderLibraryCarousel() {
    if (!discsContainer) return;
    const visibleCount = 7;
    const items = [];
    for (let i = 0; i < visibleCount; i++) {
      const idx = (dlLibOffset + i) % UNINSTALLED_STEAM_GAMES.length;
      items.push(UNINSTALLED_STEAM_GAMES[idx]);
    }

    discsContainer.innerHTML = items.map((g, pos) => {
      const isCenter = pos === 3;
      const isInstalling = activeInstallingGame && activeInstallingGame.id === g.id;
      return `
        <div class="dl-disc ${isCenter ? 'featured-disc' : ''} ${isInstalling ? 'dl-installing-active' : ''}" 
             data-id="${g.id}" 
             title="${g.name} (Click to download in Steam)">
          <img class="dl-disc-img" src="${g.cover}" alt="${g.name}" onerror="this.onerror=null; this.src='assets/games/default_game.jpg'" />
          ${isCenter ? `
            <div class="dl-featured-meta">
              <span class="dl-feat-artist">STEAM</span>
              <span class="dl-feat-sub">${g.name}</span>
            </div>
          ` : `
            <div class="dl-disc-overlay">
              <span class="dl-disc-name">${g.name}</span>
            </div>
          `}
        </div>
      `;
    }).join('');

    discsContainer.querySelectorAll('.dl-disc').forEach(disc => {
      disc.addEventListener('click', () => {
        const appId = disc.dataset.id;
        const game = UNINSTALLED_STEAM_GAMES.find(g => g.id === appId) || { name: 'Steam Hra', id: appId };
        console.log('[Steam Download Initiated]:', game.name, appId);

        // 1. Send install command to Steam
        if (window.api) {
          if (window.api.installGame) {
            window.api.installGame(appId);
          } else if (window.api.launchApp) {
            window.api.launchApp(`steam://install/${appId}`);
          }
        }

        // 2. Set active installing game for immediate real-time feedback
        activeInstallingGame = {
          id: appId,
          name: game.name,
          cover: game.cover,
          timestamp: Date.now()
        };

        // 3. Update active classes on discs
        discsContainer.querySelectorAll('.dl-disc').forEach(d => d.classList.remove('dl-installing-active'));
        disc.classList.add('dl-installing-active');

        // 4. Update UI immediately
        updateDownloadStatusUI();
      });
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      dlLibOffset = (dlLibOffset - 1 + UNINSTALLED_STEAM_GAMES.length) % UNINSTALLED_STEAM_GAMES.length;
      renderLibraryCarousel();
    });
  }
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      dlLibOffset = (dlLibOffset + 1) % UNINSTALLED_STEAM_GAMES.length;
      renderLibraryCarousel();
    });
  }

  renderLibraryCarousel();
  updateDownloadStatusUI();
  setInterval(updateDownloadStatusUI, 1000);
}

// Dynamic Steam Download Detection & UI Synchronization
async function updateDownloadStatusUI() {
  let status = { isDownloading: false };
  if (window.api && window.api.getDownloadStatus) {
    try {
      status = await window.api.getDownloadStatus();
    } catch {}
  }

  const btnCardGoDownloads = document.getElementById('btnCardGoDownloads');
  const header = document.getElementById('homeDlHeader');
  const thumb = document.getElementById('homeDlThumb');
  const title = document.getElementById('homeDlTitle');
  const subtitle = document.getElementById('homeDlSubtitle');
  const track = document.getElementById('homeDlTrack');
  const fill = document.getElementById('homeDlFill');
  const pct = document.getElementById('homeDlPct');

  const ledRow = document.getElementById('dlLedDotsRow');
  const dlFullPct = document.getElementById('dlFullPct');
  const dlFullSpeed = document.getElementById('dlFullSpeed');
  const dlRemainTime = document.getElementById('dlRemainTime');
  const dlEtaClock = document.getElementById('dlEtaClock');
  const dlEtaSub = document.getElementById('dlEtaSub');

  const isInstallingRecent = activeInstallingGame && (Date.now() - activeInstallingGame.timestamp < 120000);

  if (status && status.isDownloading) {
    if (btnCardGoDownloads) btnCardGoDownloads.style.display = 'block';

    const curGameName = status.name || 'Steam Game';
    const curAppId = status.appId;
    const realProgress = typeof status.progress === 'number' ? status.progress : 0;
    const realSpeed = status.speedSimple || status.speed || '0.0 MB/s';
    const realRemain = status.remainTimeRaw || status.remainTime || (status.isSuspended ? 'Paused' : '14m 23s');
    const realEta = status.eta || (status.isSuspended ? 'Paused' : '17:43');
    const realEtaSub = status.etaSub || (status.dlFormatted ? `${status.dlFormatted}` : curGameName);

    if (header) header.textContent = status.isSuspended ? 'DOWNLOAD PAUSED' : 'ACTIVE DOWNLOAD';
    if (thumb) {
      thumb.className = 'active-dl-thumb';
      const coverPath = (activeInstallingGame && activeInstallingGame.id === curAppId && activeInstallingGame.cover)
        ? activeInstallingGame.cover
        : (curAppId === '2483190' ? 'assets/games/forza.jpg' : (curAppId === '730' ? 'assets/games/cs2.jpg' : (curAppId ? `assets/games/${curAppId}.jpg` : 'assets/games/default_game.jpg')));
      thumb.innerHTML = `<img src="${coverPath}" alt="Cover" onerror="this.onerror=null; this.src='assets/games/default_game.jpg'" />`;
    }
    if (title) title.textContent = curGameName;
    if (subtitle) {
      subtitle.textContent = status.dlFormatted 
        ? `${status.dlFormatted} • ${realSpeed}` 
        : `Downloading from Steam • ${realSpeed}`;
    }
    if (track) track.style.display = 'block';
    if (fill) fill.style.width = `${realProgress}%`;
    if (pct) {
      pct.style.display = 'block';
      pct.textContent = `${realProgress} %`;
    }

    if (dlFullPct) dlFullPct.textContent = `${realProgress} %`;
    if (dlFullSpeed) dlFullSpeed.textContent = realSpeed;
    if (dlRemainTime) dlRemainTime.textContent = realRemain;
    if (dlEtaClock) dlEtaClock.textContent = realEta;
    if (dlEtaSub) dlEtaSub.textContent = realEtaSub;

    if (ledRow) {
      ledRow.innerHTML = '';
      const totalDots = 36;
      const activeDots = Math.round(totalDots * (realProgress / 100));
      for (let i = 0; i < totalDots; i++) {
        const dot = document.createElement('div');
        dot.className = 'dl-led-dot' + (i < activeDots ? ' active' : '');
        ledRow.appendChild(dot);
      }
    }
  } else if (isInstallingRecent) {
    if (btnCardGoDownloads) btnCardGoDownloads.style.display = 'block';

    const curGameName = activeInstallingGame.name;

    if (header) header.textContent = 'DOWNLOAD STARTED';
    if (thumb) {
      thumb.className = 'active-dl-thumb';
      thumb.innerHTML = `<img src="${activeInstallingGame.cover || 'assets/games/default_game.jpg'}" alt="Cover" onerror="this.onerror=null; this.src='assets/games/default_game.jpg'" />`;
    }
    if (title) title.textContent = curGameName;
    if (subtitle) subtitle.textContent = 'Connecting to Steam servers...';
    if (track) track.style.display = 'block';
    if (fill) fill.style.width = '10%';
    if (pct) {
      pct.style.display = 'block';
      pct.textContent = '10 %';
    }

    if (dlFullPct) dlFullPct.textContent = '10 %';
    if (dlFullSpeed) dlFullSpeed.textContent = 'Connecting...';
    if (dlRemainTime) dlRemainTime.textContent = 'Preparing...';
    if (dlEtaClock) dlEtaClock.textContent = 'Queued';
    if (dlEtaSub) dlEtaSub.textContent = curGameName;

    if (ledRow) {
      ledRow.innerHTML = '';
      const totalDots = 36;
      for (let i = 0; i < totalDots; i++) {
        const dot = document.createElement('div');
        dot.className = 'dl-led-dot' + (i < 4 ? ' active' : '');
        ledRow.appendChild(dot);
      }
    }
  } else {
    // IDLE
    if (btnCardGoDownloads) btnCardGoDownloads.style.display = 'none';

    if (dlFullPct) dlFullPct.textContent = '100 %';
    if (dlFullSpeed) dlFullSpeed.textContent = '0.0 MB/s';
    if (dlRemainTime) dlRemainTime.textContent = 'All downloaded';
    if (dlEtaClock) dlEtaClock.textContent = 'Up to date';
    if (dlEtaSub) dlEtaSub.textContent = 'Library is up to date';

    if (ledRow) {
      ledRow.innerHTML = '';
      const totalDots = 36;
      for (let i = 0; i < totalDots; i++) {
        const dot = document.createElement('div');
        dot.className = 'dl-led-dot active';
        ledRow.appendChild(dot);
      }
    }
  }
}

// ==========================================================================
// 9. App Launchers & Utility Buttons
// ==========================================================================

function initAppLaunchers() {
  const btnAntigravity = document.getElementById('btnLaunchAntigravity');
  if (btnAntigravity) {
    btnAntigravity.addEventListener('click', () => {
      if (window.api) window.api.launchApp('antigravity');
    });
  }

  const btnNotepad = document.getElementById('btnLaunchNotepad');
  if (btnNotepad) {
    btnNotepad.addEventListener('click', () => {
      if (window.api) window.api.launchApp('notepad');
    });
  }
}

function initSystemPills() {
  const btnToggleIcons = document.getElementById('btnToggleIcons');
  const btnWallpaper = document.getElementById('btnWallpaper');
  const btnMinimize = document.getElementById('btnMinimize');
  const btnClose = document.getElementById('btnClose');

  if (btnToggleIcons) {
    btnToggleIcons.addEventListener('click', () => {
      if (window.api) window.api.toggleDesktopIcons();
    });
  }

  if (btnWallpaper) {
    btnWallpaper.addEventListener('click', () => {
      if (window.openWallpaperModal) {
        window.openWallpaperModal();
      }
    });
  }

  if (btnMinimize) {
    btnMinimize.addEventListener('click', () => {
      if (window.api) window.api.minimizeWindow();
    });
  }

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      if (window.api) window.api.closeApp();
    });
  }
}

// ==========================================================================
// 10. Wallpaper Selection Modal & Custom Desktop Background Engine
// ==========================================================================
const WALLPAPER_PRESETS = [
  { id: 'default_cyber', name: 'Default Cyber Dark', thumb: 'assets/wallpaper.png', type: 'preset', bg: 'assets/wallpaper.png' },
  { id: 'pure_oled', name: 'Clean OLED Minimal', thumb: 'assets/ost/midnight_city.jpg', type: 'color', bg: '#040508' },
  { id: 'cyberpunk_neon', name: 'Cyberpunk 2077 Night', thumb: 'assets/games/cyberpunk.jpg', type: 'preset', bg: 'assets/games/cyberpunk.jpg' },
  { id: 'forza_horizon', name: 'Forza Horizon Speed', thumb: 'assets/games/forza.jpg', type: 'preset', bg: 'assets/games/forza.jpg' },
  { id: 'cs2_glow', name: 'Counter-Strike Glow', thumb: 'assets/games/cs2.jpg', type: 'preset', bg: 'assets/games/cs2.jpg' }
];

let customWallpapers = [];
let activeWallpaperId = 'default_cyber';

function initWallpaperModal() {
  const modalBackdrop = document.getElementById('wallpaperModalBackdrop');
  const btnClose = document.getElementById('btnCloseWallpaperModal');
  const dropZone = document.getElementById('wpDropZone');
  const fileInput = document.getElementById('wpFileInput');
  const btnBrowse = document.getElementById('btnBrowseWallpaper');
  const btnReset = document.getElementById('btnResetWallpaper');
  const statusMsg = document.getElementById('wpStatusMessage');

  // Load custom wallpapers from localStorage
  try {
    const savedCustom = localStorage.getItem('clear_dark_custom_wallpapers');
    if (savedCustom) {
      customWallpapers = JSON.parse(savedCustom);
    }
  } catch (e) {
    console.warn('Error loading custom wallpapers:', e);
  }

  try {
    const savedActive = localStorage.getItem('clear_dark_active_wallpaper');
    if (savedActive) {
      activeWallpaperId = savedActive;
    }
  } catch (e) {}

  // Apply saved wallpaper on startup
  applySavedWallpaper();

  // Expose global open/close functions
  window.openWallpaperModal = () => {
    if (modalBackdrop) {
      modalBackdrop.style.display = 'flex';
      renderWallpaperGrid();
      if (statusMsg) statusMsg.textContent = 'Click any wallpaper to apply it instantly.';
    }
  };

  window.closeWallpaperModal = () => {
    if (modalBackdrop) {
      modalBackdrop.style.display = 'none';
    }
  };

  if (btnClose) {
    btnClose.addEventListener('click', () => closeWallpaperModal());
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeWallpaperModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && modalBackdrop.style.display !== 'none') {
      closeWallpaperModal();
    }
  });

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      selectWallpaper('default_cyber');
      if (statusMsg) statusMsg.textContent = 'Default dark OLED style applied.';
    });
  }

  // File Browsing (Native Electron dialog or fallback HTML file input)
  if (btnBrowse) {
    btnBrowse.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (window.api && window.api.openWallpaperDialog) {
        const res = await window.api.openWallpaperDialog();
        if (res && res.success && res.dataUrl) {
          handleNewWallpaperData(res.fileName || 'Custom Image', res.dataUrl);
        }
      } else if (fileInput) {
        fileInput.click();
      }
    });
  }

  if (dropZone) {
    dropZone.addEventListener('click', () => {
      if (btnBrowse) btnBrowse.click();
    });

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (loadEv) => {
            handleNewWallpaperData(file.name, loadEv.target.result);
          };
          reader.readAsDataURL(file);
        } else if (statusMsg) {
          statusMsg.textContent = 'Selected file is not a valid image (PNG, JPG, WebP).';
        }
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const reader = new FileReader();
        reader.onload = (loadEv) => {
          handleNewWallpaperData(file.name, loadEv.target.result);
        };
        reader.readAsDataURL(file);
      }
    });
  }

  function handleNewWallpaperData(name, dataUrl) {
    const newId = 'custom_' + Date.now();
    const cleanName = name.replace(/\.[^/.]+$/, '');
    const newWp = {
      id: newId,
      name: cleanName,
      thumb: dataUrl,
      type: 'custom',
      bg: dataUrl,
      date: Date.now()
    };
    customWallpapers.unshift(newWp);

    // Keep up to 12 custom wallpapers in storage
    if (customWallpapers.length > 12) {
      customWallpapers = customWallpapers.slice(0, 12);
    }

    try {
      localStorage.setItem('clear_dark_custom_wallpapers', JSON.stringify(customWallpapers));
    } catch (err) {
      console.warn('Could not persist custom wallpaper in localStorage:', err);
    }

    selectWallpaper(newId);
    if (statusMsg) statusMsg.textContent = `Image "${cleanName}" was set as desktop wallpaper.`;

    // Also update Windows system desktop wallpaper
    if (window.api && window.api.saveAndSetWallpaper) {
      window.api.saveAndSetWallpaper(dataUrl);
    }
  }

  function renderWallpaperGrid() {
    const grid = document.getElementById('wpTilesGrid');
    if (!grid) return;

    const allItems = [...customWallpapers, ...WALLPAPER_PRESETS];

    grid.innerHTML = allItems.map(item => {
      const isActive = item.id === activeWallpaperId;
      const isCustom = item.type === 'custom';
      return `
        <div class="wp-tile-card ${isActive ? 'active' : ''}" data-id="${item.id}" title="${escapeHtml(item.name)}">
          <img class="wp-tile-thumb" src="${item.thumb}" alt="${escapeHtml(item.name)}" onerror="this.src='assets/wallpaper.png'" />
          <div class="wp-tile-meta">
            <span class="wp-tile-name">${escapeHtml(item.name)}</span>
            <span class="wp-active-badge">✓ Aktivní</span>
            ${isCustom ? `<button class="wp-tile-del-btn" data-del="${item.id}" title="Smazat tuto tapetu">✕</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.wp-tile-card').forEach(tile => {
      tile.addEventListener('click', (e) => {
        if (e.target.closest('.wp-tile-del-btn')) return;
        const id = tile.dataset.id;
        selectWallpaper(id);
      });
    });

    grid.querySelectorAll('.wp-tile-del-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const delId = btn.dataset.del;
        customWallpapers = customWallpapers.filter(w => w.id !== delId);
        try {
          localStorage.setItem('clear_dark_custom_wallpapers', JSON.stringify(customWallpapers));
        } catch (err) {}
        if (activeWallpaperId === delId) {
          selectWallpaper('default_cyber');
        } else {
          renderWallpaperGrid();
        }
      });
    });
  }

  function selectWallpaper(id) {
    activeWallpaperId = id;
    try {
      localStorage.setItem('clear_dark_active_wallpaper', id);
    } catch (e) {}

    applySavedWallpaper();
    renderWallpaperGrid();
  }

  function applySavedWallpaper() {
    const bgLayer = document.getElementById('bgWallpaperLayer');
    const overlay = document.getElementById('bgWallpaperOverlay');
    if (!bgLayer) return;

    const allItems = [...customWallpapers, ...WALLPAPER_PRESETS];
    const item = allItems.find(w => w.id === activeWallpaperId) || WALLPAPER_PRESETS[0];

    if (!item || item.id === 'default_cyber') {
      bgLayer.style.backgroundImage = 'none';
      bgLayer.style.backgroundColor = 'transparent';
      bgLayer.classList.remove('has-wallpaper');
      if (overlay) overlay.classList.remove('has-wallpaper');
      return;
    }

    if (item.type === 'color') {
      bgLayer.style.backgroundImage = 'none';
      bgLayer.style.backgroundColor = item.bg;
      bgLayer.classList.add('has-wallpaper');
      if (overlay) overlay.classList.remove('has-wallpaper');
    } else {
      bgLayer.style.backgroundImage = `url('${item.bg}')`;
      bgLayer.style.backgroundColor = 'transparent';
      bgLayer.classList.add('has-wallpaper');
      if (overlay) overlay.classList.add('has-wallpaper');
    }
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==========================================================================
// 11. Winter Mode, Falling Snow, Ground Accumulation & Dot Snowflakes
// ==========================================================================
const SNOWFLAKE_9x9 = [
  [0, 0, 0, 1, 0, 1, 0, 0, 0],
  [0, 1, 0, 0, 1, 0, 0, 1, 0],
  [0, 0, 1, 0, 1, 0, 1, 0, 0],
  [1, 0, 0, 1, 1, 1, 0, 0, 1],
  [0, 1, 1, 1, 1, 1, 1, 1, 0],
  [1, 0, 0, 1, 1, 1, 0, 0, 1],
  [0, 0, 1, 0, 1, 0, 1, 0, 0],
  [0, 1, 0, 0, 1, 0, 0, 1, 0],
  [0, 0, 0, 1, 0, 1, 0, 0, 0]
];

// Complete 9x9 Dot-Matrix weather icon maps flanking the clock
const WEATHER_DOTS_9x9 = {
  snow: SNOWFLAKE_9x9,
  rain: [
    [0, 0, 1, 1, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 0, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 0, 0, 1, 0, 0, 1, 0],
    [1, 0, 0, 1, 0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0]
  ],
  clearDay: [
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [0, 0, 0, 1, 1, 1, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
    [1, 0, 1, 1, 1, 1, 1, 0, 1],
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 1, 0, 0, 0],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0]
  ],
  clearNight: [
    [0, 0, 0, 1, 1, 0, 0, 1, 0],
    [0, 0, 1, 1, 0, 0, 1, 1, 1],
    [0, 1, 1, 0, 0, 0, 0, 1, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0, 0]
  ],
  overcast: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0]
  ],
  partlyCloudy: [
    [1, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 0, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0]
  ],
  overcastNight: [
    [0, 0, 1, 1, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 1, 1, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0]
  ]
};

function renderWeatherDotGrid(container, mode) {
  if (!container) return;
  const patternKey = mode || currentWeatherMode || 'snow';
  const grid = WEATHER_DOTS_9x9[patternKey] || WEATHER_DOTS_9x9.snow;
  container.innerHTML = '';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const dot = document.createElement('div');
      dot.className = 'sf-dot' + (grid[r][c] ? ' on' : '');
      container.appendChild(dot);
    }
  }

  if (patternKey === 'snow') {
    container.classList.remove('weather-pulse');
  } else {
    container.classList.add('weather-pulse');
  }
}

function updateWeatherDotIcons() {
  const sfLeft = document.getElementById('winterSnowflakeLeft');
  const sfRight = document.getElementById('winterSnowflakeRight');
  if (sfLeft) {
    renderWeatherDotGrid(sfLeft, currentWeatherMode);
    sfLeft.classList.add('active');
  }
  if (sfRight) {
    renderWeatherDotGrid(sfRight, currentWeatherMode);
    sfRight.classList.add('active');
  }
}

let isWinterMode = false;
let snowAnimId = null;
let snowParticles = [];

// ==========================================================================
// DYNAMIC WEATHER SYSTEM & ATMOSPHERIC ENGINES (REÁLNÉ POČASÍ VENKU)
// ==========================================================================
let currentWeatherMode = 'snow'; // 'snow', 'rain', 'overcast', 'partlyCloudy', 'clearDay', 'clearNight', 'overcastNight'
let isAutoWeatherEnabled = true;
const weatherModeLabels = {
  snow: 'Zima / Sníh',
  rain: 'Déšť',
  overcast: 'Zataženo / Mlha',
  partlyCloudy: 'Polozataženo',
  clearDay: 'Světlo / Jasno',
  clearNight: 'Jasná noc',
  overcastNight: 'Zatažená noc'
};

// Weather Particle Systems
const rainParticles = [];
const rainSplashes = [];
const fogClouds = [];
const partlyClouds = [];
const breezeMotes = [];
const sunSparkles = [];
const nightStars = [];
let activeMeteor = null;
let lastMeteorSpawnTime = 0;

function initWeatherEngines(w, h) {
  if (rainParticles.length === 0) {
    for (let i = 0; i < 280; i++) {
      rainParticles.push({
        x: Math.random() * (w + 250) - 100,
        y: Math.random() * h,
        len: 16 + Math.random() * 22,
        speed: 21 + Math.random() * 11,
        speedX: 2.6 + Math.random() * 1.6,
        alpha: 0.55 + Math.random() * 0.40,
        thickness: 1.5 + Math.random() * 1.2
      });
    }
  }

  if (fogClouds.length === 0) {
    for (let i = 0; i < 10; i++) {
      fogClouds.push({
        x: Math.random() * w,
        y: 80 + (i * 90) % Math.max(200, h - 220),
        rx: 240 + Math.random() * 140,
        ry: 110 + Math.random() * 60,
        speedX: 0.2 + Math.random() * 0.25,
        alpha: 0.08 + Math.random() * 0.06,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.008 + Math.random() * 0.012
      });
    }
  }

  if (partlyClouds.length === 0) {
    for (let i = 0; i < 5; i++) {
      partlyClouds.push({
        x: (w / 5) * i + Math.random() * 80,
        y: 60 + Math.random() * 160,
        scale: 0.8 + Math.random() * 0.6,
        speedX: 0.28 + Math.random() * 0.2,
        alpha: 0.18 + Math.random() * 0.14
      });
    }
    for (let i = 0; i < 35; i++) {
      breezeMotes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + Math.random() * 1.8,
        speedX: 0.6 + Math.random() * 1.0,
        speedY: (Math.random() - 0.5) * 0.4,
        alpha: 0.25 + Math.random() * 0.35,
        swing: Math.random() * Math.PI * 2
      });
    }
  }

  if (sunSparkles.length === 0) {
    for (let i = 0; i < 45; i++) {
      sunSparkles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.2,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: -0.4 - Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.02 + Math.random() * 0.03,
        isStar: Math.random() < 0.25
      });
    }
  }

  if (nightStars.length === 0) {
    for (let i = 0; i < 140; i++) {
      nightStars.push({
        x: Math.random() * w,
        y: Math.random() * (h - TASKBAR_HEIGHT - 30),
        r: 0.7 + Math.random() * 1.6,
        baseAlpha: 0.35 + Math.random() * 0.55,
        twinkleSpeed: 0.02 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() < 0.2 ? '#ffeaa7' : (Math.random() < 0.4 ? '#a6f0ff' : '#ffffff')
      });
    }
  }
}

function drawRainEngine(ctx, w, h, groundBaseY, stepMultiplier) {
  initWeatherEngines(w, h);

  // 1. Draw Dense, Luminous Falling Rain Streaks
  for (let p of rainParticles) {
    p.x += p.speedX * stepMultiplier;
    p.y += p.speed * stepMultiplier;

    if (p.y >= groundBaseY) {
      if (rainSplashes.length < 90) {
        rainSplashes.push({
          type: 'ripple',
          x: p.x,
          y: groundBaseY + (Math.random() - 0.5) * 5,
          r: 1.0,
          maxR: 5 + Math.random() * 8,
          alpha: 0.90
        });
        rainSplashes.push({
          type: 'splash',
          x: p.x,
          y: groundBaseY,
          vx: (Math.random() - 0.5) * 3.2,
          vy: -1.4 - Math.random() * 2.5,
          r: 1.1,
          alpha: 0.85
        });
      }
      p.y = -20;
      p.x = Math.random() * (w + 250) - 100;
    }

    if (p.x > w + 120) p.x = -50;

    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    const endX = p.x + p.speedX * 1.8;
    const endY = p.y + p.len;
    ctx.lineTo(endX, endY);

    const rainGrad = ctx.createLinearGradient(p.x, p.y, endX, endY);
    rainGrad.addColorStop(0, `rgba(160, 225, 255, ${(p.alpha * 0.25).toFixed(2)})`);
    rainGrad.addColorStop(0.7, `rgba(205, 242, 255, ${(p.alpha * 0.85).toFixed(2)})`);
    rainGrad.addColorStop(1, `rgba(255, 255, 255, ${p.alpha.toFixed(2)})`);

    ctx.strokeStyle = rainGrad;
    ctx.lineWidth = p.thickness;
    ctx.stroke();
  }

  // 2. Draw Splashes and Ripples on Ground
  for (let i = rainSplashes.length - 1; i >= 0; i--) {
    const sp = rainSplashes[i];
    if (sp.type === 'ripple') {
      sp.r += (sp.maxR - sp.r) * 0.28;
      sp.alpha -= 0.045;
      if (sp.alpha <= 0) {
        rainSplashes.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.38, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(190, 235, 255, ${sp.alpha.toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (sp.type === 'splash') {
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.25;
      sp.alpha -= 0.04;
      if (sp.alpha <= 0 || sp.y > groundBaseY + 8) {
        rainSplashes.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 248, 255, ${sp.alpha.toFixed(2)})`;
      ctx.fill();
    }
  }

  // 3. Wet Ground Puddle Reflection Sheen
  const sheenGrad = ctx.createLinearGradient(0, groundBaseY - 4, 0, groundBaseY + 8);
  sheenGrad.addColorStop(0, 'rgba(0, 240, 255, 0.25)');
  sheenGrad.addColorStop(0.5, 'rgba(120, 220, 255, 0.12)');
  sheenGrad.addColorStop(1, 'rgba(0, 150, 255, 0.02)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, groundBaseY - 4, w, 12);
}

function drawOvercastEngine(ctx, w, h, groundBaseY, stepMultiplier) {
  initWeatherEngines(w, h);

  // Floating layered cumulus clouds across sky
  const now = performance.now();
  for (let i = 0; i < 5; i++) {
    const cloudSpeed = 0.22 + (i % 3) * 0.12;
    const cloudX = ((now * 0.02 * cloudSpeed + i * (w / 5)) % (w + 350)) - 150;
    const cloudY = 70 + (i * 45) % 160;
    const scale = 0.85 + (i % 3) * 0.25;

    ctx.save();
    ctx.fillStyle = 'rgba(160, 185, 215, 0.16)';
    ctx.beginPath();
    const r = 52 * scale;
    ctx.arc(cloudX, cloudY, r, 0, Math.PI * 2);
    ctx.arc(cloudX + 44 * scale, cloudY - 18 * scale, r * 1.2, 0, Math.PI * 2);
    ctx.arc(cloudX + 96 * scale, cloudY - 6 * scale, r * 1.05, 0, Math.PI * 2);
    ctx.arc(cloudX + 140 * scale, cloudY + 4 * scale, r * 0.85, 0, Math.PI * 2);
    ctx.arc(cloudX + 68 * scale, cloudY + 16 * scale, r * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let f of fogClouds) {
    f.x += f.speedX * stepMultiplier;
    f.pulse += f.pulseSpeed * stepMultiplier;
    if (f.x - f.rx > w) f.x = -f.rx;

    const curAlpha = f.alpha * (0.8 + 0.2 * Math.sin(f.pulse));
    const grad = ctx.createRadialGradient(f.x, f.y, f.rx * 0.12, f.x, f.y, f.rx);
    grad.addColorStop(0, `rgba(180, 208, 232, ${curAlpha.toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(165, 195, 222, ${(curAlpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(150, 180, 210, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = grad;
    ctx.arc(f.x, f.y, f.rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tint = ctx.createLinearGradient(0, 0, 0, h);
  tint.addColorStop(0, 'rgba(160, 190, 220, 0.05)');
  tint.addColorStop(1, 'rgba(130, 160, 190, 0.08)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, w, h);
}

function drawPartlyCloudyEngine(ctx, w, h, groundBaseY, stepMultiplier) {
  initWeatherEngines(w, h);

  const now = performance.now();
  const rayPulse = 0.5 + 0.5 * Math.sin(now * 0.001);
  const rayOriginX = w * 0.28;
  const rayOriginY = -40;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const angle = 0.55 + i * 0.22 + Math.sin(now * 0.0006 + i) * 0.05;
    const rayLength = h * 0.85;
    const targetX = rayOriginX + Math.cos(angle) * rayLength;
    const targetY = rayOriginY + Math.sin(angle) * rayLength;

    const rayGrad = ctx.createLinearGradient(rayOriginX, rayOriginY, targetX, targetY);
    const alpha = (0.05 + 0.035 * rayPulse) * (1 - i * 0.15);
    rayGrad.addColorStop(0, `rgba(255, 248, 210, ${alpha.toFixed(3)})`);
    rayGrad.addColorStop(0.6, `rgba(255, 235, 180, ${(alpha * 0.5).toFixed(3)})`);
    rayGrad.addColorStop(1, 'rgba(255, 220, 160, 0)');

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rayOriginX, rayOriginY);
    ctx.lineTo(targetX - 70, targetY);
    ctx.lineTo(targetX + 70, targetY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  for (let c of partlyClouds) {
    c.x += c.speedX * stepMultiplier;
    if (c.x - 250 * c.scale > w) c.x = -250 * c.scale;

    ctx.save();
    ctx.fillStyle = `rgba(215, 232, 255, ${c.alpha.toFixed(2)})`;
    ctx.beginPath();
    const r = 45 * c.scale;
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.arc(c.x + 38 * c.scale, c.y - 12 * c.scale, r * 1.15, 0, Math.PI * 2);
    ctx.arc(c.x + 80 * c.scale, c.y, r * 0.95, 0, Math.PI * 2);
    ctx.arc(c.x + 40 * c.scale, c.y + 10 * c.scale, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let m of breezeMotes) {
    m.swing += 0.02 * stepMultiplier;
    m.x += (m.speedX + Math.sin(m.swing) * 0.4) * stepMultiplier;
    m.y += m.speedY * stepMultiplier;
    if (m.x > w + 20) m.x = -20;
    if (m.y < 0) m.y = h;
    if (m.y > h) m.y = 0;

    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(240, 248, 255, ${m.alpha.toFixed(2)})`;
    ctx.fill();
  }
}

function drawClearDayEngine(ctx, w, h, groundBaseY, stepMultiplier) {
  initWeatherEngines(w, h);

  const sunX = w * 0.86;
  const sunY = 90;
  const now = performance.now();
  const sunGlow = 0.88 + 0.12 * Math.sin(now * 0.0015);

  const sunGrad = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 380);
  sunGrad.addColorStop(0, `rgba(255, 245, 205, ${(0.65 * sunGlow).toFixed(2)})`);
  sunGrad.addColorStop(0.25, `rgba(255, 220, 140, ${(0.35 * sunGlow).toFixed(2)})`);
  sunGrad.addColorStop(0.65, `rgba(255, 195, 90, ${(0.12 * sunGlow).toFixed(2)})`);
  sunGrad.addColorStop(1, 'rgba(255, 180, 60, 0)');

  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 380, 0, Math.PI * 2);
  ctx.fill();

  const flareGrad = ctx.createLinearGradient(sunX - 350, sunY, sunX + 350, sunY);
  flareGrad.addColorStop(0, 'rgba(255, 240, 200, 0)');
  flareGrad.addColorStop(0.5, `rgba(255, 245, 220, ${(0.55 * sunGlow).toFixed(2)})`);
  flareGrad.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = flareGrad;
  ctx.fillRect(sunX - 350, sunY - 4, 700, 8);

  for (let s of sunSparkles) {
    s.phase += s.phaseSpeed * stepMultiplier;
    s.x += s.speedX * stepMultiplier;
    s.y += s.speedY * stepMultiplier;

    if (s.y < -20) {
      s.y = h + 10;
      s.x = Math.random() * w;
    }
    if (s.x < 0) s.x = w;
    if (s.x > w) s.x = 0;

    const alpha = (0.35 + 0.45 * Math.sin(s.phase));
    if (alpha <= 0) continue;

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 235, 175, ${alpha.toFixed(2)})`;
    ctx.fill();

    if (s.isStar && alpha > 0.45) {
      const glintLen = s.r * 2.8;
      ctx.beginPath();
      ctx.moveTo(s.x - glintLen, s.y);
      ctx.lineTo(s.x + glintLen, s.y);
      ctx.moveTo(s.x, s.y - glintLen);
      ctx.lineTo(s.x, s.y + glintLen);
      ctx.strokeStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  }
}

function drawAuroraBorealis(ctx, w, h, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const ribbons = [
    { baseHeight: 170, speed: 0.0005, colorMid: 'rgba(0, 255, 175, ', colorTop: 'rgba(180, 70, 255, ', curtainH: 150 },
    { baseHeight: 215, speed: 0.0008, colorMid: 'rgba(0, 230, 240, ', colorTop: 'rgba(120, 60, 255, ', curtainH: 130 },
    { baseHeight: 140, speed: 0.0003, colorMid: 'rgba(50, 255, 140, ', colorTop: 'rgba(0, 240, 255, ', curtainH: 110 }
  ];

  const step = 8;
  for (let rib of ribbons) {
    for (let x = 0; x <= w; x += step) {
      const t = time * rib.speed;
      const wave1 = Math.sin(x * 0.0022 + t) * 45;
      const wave2 = Math.sin(x * 0.0055 - t * 1.4) * 25;
      const wave3 = Math.cos(x * 0.0012 + t * 0.7) * 20;
      const baseY = rib.baseHeight + wave1 + wave2 + wave3;
      const curH = rib.curtainH + Math.sin(x * 0.008 + t * 2) * 35;

      const rayAlpha = (0.055 + 0.045 * Math.sin(x * 0.015 + t * 3));
      if (rayAlpha <= 0) continue;

      const grad = ctx.createLinearGradient(x, baseY - curH, x, baseY);
      grad.addColorStop(0, rib.colorTop + '0)');
      grad.addColorStop(0.35, rib.colorTop + `${(rayAlpha * 0.85).toFixed(3)})`);
      grad.addColorStop(0.7, rib.colorMid + `${(rayAlpha * 1.4).toFixed(3)})`);
      grad.addColorStop(1, rib.colorMid + '0)');

      ctx.fillStyle = grad;
      ctx.fillRect(x, baseY - curH, step + 1, curH);
    }
  }
  ctx.restore();
}

function drawClearNightEngine(ctx, w, h, groundBaseY, stepMultiplier) {
  initWeatherEngines(w, h);

  const now = performance.now();

  // 0. GORGEOUS AURORA BOREALIS (POLÁRNÍ ZÁŘE) IN BACKGROUND
  drawAuroraBorealis(ctx, w, h, now);

  const moonX = 140;
  const moonY = 90;
  const moonGrad = ctx.createRadialGradient(moonX, moonY, 15, moonX, moonY, 260);
  moonGrad.addColorStop(0, 'rgba(180, 225, 255, 0.20)');
  moonGrad.addColorStop(0.4, 'rgba(120, 180, 245, 0.08)');
  moonGrad.addColorStop(1, 'rgba(90, 140, 220, 0)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 260, 0, Math.PI * 2);
  ctx.fill();

  for (let star of nightStars) {
    star.phase += star.twinkleSpeed * stepMultiplier;
    const alpha = star.baseAlpha * (0.6 + 0.4 * Math.sin(star.phase));

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = star.color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }

  if (!activeMeteor && now - lastMeteorSpawnTime > 4500 + Math.random() * 4000) {
    lastMeteorSpawnTime = now;
    activeMeteor = {
      x: Math.random() * (w * 0.65),
      y: 30 + Math.random() * (h * 0.35),
      vx: 13 + Math.random() * 6,
      vy: 6 + Math.random() * 4,
      len: 110 + Math.random() * 50,
      alpha: 1.0,
      decay: 0.022
    };
  }

  if (activeMeteor) {
    activeMeteor.x += activeMeteor.vx * stepMultiplier;
    activeMeteor.y += activeMeteor.vy * stepMultiplier;
    activeMeteor.alpha -= activeMeteor.decay * stepMultiplier;

    if (activeMeteor.alpha <= 0 || activeMeteor.x > w + 100 || activeMeteor.y > h) {
      activeMeteor = null;
    } else {
      const tailX = activeMeteor.x - (activeMeteor.vx / Math.hypot(activeMeteor.vx, activeMeteor.vy)) * activeMeteor.len;
      const tailY = activeMeteor.y - (activeMeteor.vy / Math.hypot(activeMeteor.vx, activeMeteor.vy)) * activeMeteor.len;

      const meteorGrad = ctx.createLinearGradient(tailX, tailY, activeMeteor.x, activeMeteor.y);
      meteorGrad.addColorStop(0, 'rgba(160, 220, 255, 0)');
      meteorGrad.addColorStop(0.7, `rgba(180, 235, 255, ${(activeMeteor.alpha * 0.8).toFixed(2)})`);
      meteorGrad.addColorStop(1, `rgba(255, 255, 255, ${activeMeteor.alpha.toFixed(2)})`);

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(activeMeteor.x, activeMeteor.y);
      ctx.strokeStyle = meteorGrad;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(activeMeteor.x, activeMeteor.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${activeMeteor.alpha.toFixed(2)})`;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

// ==========================================================================
// OVERCAST NIGHT ENGINE — Zatažená noc: měsíc s mráčkem, hvězdy prosvítají
// ==========================================================================
function drawOvercastNightEngine(ctx, w, h, groundBaseY, stepMultiplier) {
  initWeatherEngines(w, h);
  const now = performance.now();

  // 1. FAINT STARS — hvězdy prosvítají skrze mraky (ztlumené)
  for (let star of nightStars) {
    star.phase += star.twinkleSpeed * stepMultiplier;
    // Stars are dimmed by cloud cover — only ~25-40% opacity vs clear night
    const rawAlpha = star.baseAlpha * (0.6 + 0.4 * Math.sin(star.phase));
    const alpha = rawAlpha * 0.3; // heavily dimmed through clouds

    if (alpha < 0.04) continue;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r * 0.85, 0, Math.PI * 2);
    ctx.fillStyle = star.color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }

  // 2. MOON with cloud wisp partially covering it
  const moonX = 160;
  const moonY = 100;
  const moonPulse = 0.92 + 0.08 * Math.sin(now * 0.001);

  // Moon glow halo (diffused by clouds — larger, dimmer)
  const moonHaloGrad = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 320);
  moonHaloGrad.addColorStop(0, `rgba(180, 215, 255, ${(0.14 * moonPulse).toFixed(3)})`);
  moonHaloGrad.addColorStop(0.3, `rgba(140, 185, 230, ${(0.08 * moonPulse).toFixed(3)})`);
  moonHaloGrad.addColorStop(0.7, `rgba(100, 150, 210, ${(0.03 * moonPulse).toFixed(3)})`);
  moonHaloGrad.addColorStop(1, 'rgba(80, 120, 180, 0)');
  ctx.fillStyle = moonHaloGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 320, 0, Math.PI * 2);
  ctx.fill();

  // Moon disc — slightly visible through thin cloud
  const moonDiscGrad = ctx.createRadialGradient(moonX - 5, moonY - 3, 2, moonX, moonY, 28);
  moonDiscGrad.addColorStop(0, `rgba(230, 240, 255, ${(0.55 * moonPulse).toFixed(3)})`);
  moonDiscGrad.addColorStop(0.6, `rgba(200, 220, 245, ${(0.40 * moonPulse).toFixed(3)})`);
  moonDiscGrad.addColorStop(1, `rgba(170, 200, 235, ${(0.15 * moonPulse).toFixed(3)})`);
  ctx.fillStyle = moonDiscGrad;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
  ctx.fill();

  // Cloud wisp partially over moon (animated drift)
  const cloudDriftX = Math.sin(now * 0.0003) * 25;
  const cloudDriftY = Math.cos(now * 0.0005) * 8;
  ctx.save();
  ctx.fillStyle = 'rgba(90, 110, 140, 0.45)';
  ctx.beginPath();
  ctx.arc(moonX + 18 + cloudDriftX, moonY - 4 + cloudDriftY, 22, 0, Math.PI * 2);
  ctx.arc(moonX + 38 + cloudDriftX, moonY + 6 + cloudDriftY, 18, 0, Math.PI * 2);
  ctx.arc(moonX + 5 + cloudDriftX, moonY + 10 + cloudDriftY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. FLOATING OVERCAST CLOUDS — dark, moody, drifting
  for (let i = 0; i < 6; i++) {
    const cloudSpeed = 0.15 + (i % 3) * 0.1;
    const cloudCX = ((now * 0.018 * cloudSpeed + i * (w / 6)) % (w + 400)) - 180;
    const cloudCY = 50 + (i * 55) % 200;
    const scale = 0.9 + (i % 3) * 0.3;

    ctx.save();
    ctx.fillStyle = `rgba(50, 65, 90, ${(0.12 + (i % 2) * 0.04).toFixed(2)})`;
    ctx.beginPath();
    const r = 55 * scale;
    ctx.arc(cloudCX, cloudCY, r, 0, Math.PI * 2);
    ctx.arc(cloudCX + 48 * scale, cloudCY - 15 * scale, r * 1.2, 0, Math.PI * 2);
    ctx.arc(cloudCX + 100 * scale, cloudCY - 4 * scale, r * 1.05, 0, Math.PI * 2);
    ctx.arc(cloudCX + 145 * scale, cloudCY + 6 * scale, r * 0.85, 0, Math.PI * 2);
    ctx.arc(cloudCX + 72 * scale, cloudCY + 18 * scale, r * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. FOG LAYER — slow drifting fog clouds (reuse fogClouds array)
  for (let f of fogClouds) {
    f.x += f.speedX * 0.6 * stepMultiplier;
    f.pulse += f.pulseSpeed * stepMultiplier;
    if (f.x - f.rx > w) f.x = -f.rx;

    const curAlpha = f.alpha * 0.65 * (0.8 + 0.2 * Math.sin(f.pulse));
    const grad = ctx.createRadialGradient(f.x, f.y, f.rx * 0.1, f.x, f.y, f.rx);
    grad.addColorStop(0, `rgba(60, 80, 110, ${curAlpha.toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(50, 70, 100, ${(curAlpha * 0.5).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(40, 60, 90, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = grad;
    ctx.arc(f.x, f.y, f.rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Subtle ambient night tint overlay
  const tint = ctx.createLinearGradient(0, 0, 0, h);
  tint.addColorStop(0, 'rgba(30, 45, 75, 0.06)');
  tint.addColorStop(0.5, 'rgba(25, 40, 65, 0.04)');
  tint.addColorStop(1, 'rgba(20, 35, 55, 0.08)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, w, h);
}

function switchWeatherMode(mode, fromIpc = false) {
  if (!mode) return;
  if (currentWeatherMode === mode && !fromIpc) {
    const canvas = document.getElementById('winterSnowCanvas');
    if (canvas && !canvas.classList.contains('active')) canvas.classList.add('active');
    updateWeatherDotIcons();
    return;
  }
  currentWeatherMode = mode;
  try { localStorage.setItem('clear_dark_weather_mode', mode); } catch {}
  updateWeatherDotIcons();

  const chips = document.querySelectorAll('.ws-weather-chip');
  chips.forEach(ch => {
    if (ch.getAttribute('data-weather-mode') === mode) {
      ch.classList.add('active');
    } else {
      ch.classList.remove('active');
    }
  });

  const modeTag = document.getElementById('wslModeTag');
  if (modeTag) {
    modeTag.textContent = 'Režim: ' + (weatherModeLabels[mode] || mode);
  }

  const canvas = document.getElementById('winterSnowCanvas');
  if (canvas && !canvas.classList.contains('active')) {
    canvas.classList.add('active');
  }
  if (typeof window.startSnowAnimation === 'function') {
    window.startSnowAnimation();
  }

  if (!fromIpc && window.api && window.api.setWeatherMode) {
    window.api.setWeatherMode(mode);
  }
}
window.switchWeatherMode = switchWeatherMode;
window.currentWeatherMode = currentWeatherMode;
window.rainParticles = rainParticles;
window.rainSplashes = rainSplashes;
Object.defineProperty(window, 'currentWeatherMode', { get: () => currentWeatherMode, set: v => switchWeatherMode(v) });


function requestExactLocation() {
  const coordsLabel = document.getElementById('wslCoordsText');
  if (coordsLabel) coordsLabel.textContent = 'Zaměřuji přesnou polohu...';

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        };
        console.log('[Geolocation] Acquired exact coordinates:', coords);
        if (coordsLabel) {
          coordsLabel.textContent = `${coords.lat.toFixed(2)}°, ${coords.lon.toFixed(2)}° (GPS ověřeno)`;
        }
        if (window.api && window.api.sendUserLocation) {
          window.api.sendUserLocation(coords);
        }
      },
      (err) => {
        console.warn('[Geolocation] Browser GPS failed, falling back to IP detection:', err.message);
        if (coordsLabel) coordsLabel.textContent = 'Automatická detekce (IP)';
        if (window.api && window.api.refreshWeather) window.api.refreshWeather();
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  } else {
    if (window.api && window.api.refreshWeather) window.api.refreshWeather();
  }
}
window.requestExactLocation = requestExactLocation;

function updateLiveWeatherDisplay(payload) {
  if (!payload) return;
  const iconEl = document.getElementById('wslIcon');
  const textEl = document.getElementById('wslText');
  const modeTag = document.getElementById('wslModeTag');
  const coordsLabel = document.getElementById('wslCoordsText');

  if (iconEl && payload.icon) iconEl.textContent = payload.icon;
  if (textEl) {
    textEl.textContent = `${payload.city || 'Ostrava'} • ${payload.temp || ''} • ${payload.desc || ''}`;
  }
  if (coordsLabel && payload.coords) {
    coordsLabel.textContent = `${payload.coords.lat.toFixed(2)}°, ${payload.coords.lon.toFixed(2)}° (${payload.city})`;
  } else if (coordsLabel && payload.city) {
    coordsLabel.textContent = `${payload.city} (Automatická detekce)`;
  }
  if (payload.weatherMode && isAutoWeatherEnabled) {
    switchWeatherMode(payload.weatherMode, true);
  } else if (modeTag) {
    modeTag.textContent = 'Režim: ' + (weatherModeLabels[currentWeatherMode] || currentWeatherMode);
  }
  updateWeatherDotIcons();
}

let snowPuffs = [];
let snowSplashes = [];
let groundSnow = null;
let groundCols = 0;
let globalWindDrift = 0.0;
const COL_WIDTH = 4;
const TASKBAR_HEIGHT = 48; // Windows 11 taskbar height in px

// Enhanced impact splatter / splash ("rozplesknutí") upon snowflake or snowball landing
function spawnSnowSplatter(x, y, radius = 2.0, vy = 2.0) {
  if (snowSplashes.length > 70) return;
  // 1. Expanding impact ring / splash crown
  snowSplashes.push({
    type: 'ring',
    x,
    y,
    r: 1.2,
    maxR: Math.min(8.5, 2.5 + radius * 1.8),
    alpha: 0.92,
    decay: 0.08
  });

  // 2. Micro crystalline spray droplets
  const sprayCount = isFpsFree ? 2 : Math.floor(3 + Math.random() * 3);
  for (let k = 0; k < sprayCount; k++) {
    const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.8;
    const spd = 1.0 + Math.random() * 2.2;
    snowSplashes.push({
      type: 'droplet',
      x,
      y: y - 0.5,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      r: 0.7 + Math.random() * 0.7,
      alpha: 0.95,
      decay: 0.05
    });
  }

  // 3. Delicate powder mist puff
  if (!isFpsFree && Math.random() < 0.35) {
    snowSplashes.push({
      type: 'mist',
      x: x + (Math.random() - 0.5) * 3,
      y: y - 1.5,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -0.3 - Math.random() * 0.5,
      r: 1.8 + Math.random() * 2.2,
      alpha: 0.6,
      decay: 0.035
    });
  }
}

function spawnSnowballExplosion(x, y, radius = 8) {
  if (snowSplashes.length > 60) return;
  snowSplashes.push({
    type: 'ring',
    x,
    y,
    r: 2.0,
    maxR: Math.min(24.0, radius * 2.5),
    alpha: 0.95,
    decay: 0.05
  });
  const count = isFpsFree ? 6 : 14;
  for (let k = 0; k < count; k++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 1.5 + Math.random() * 4.5;
    snowSplashes.push({
      type: 'droplet',
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 1.2,
      r: 1.0 + Math.random() * 1.5,
      alpha: 0.98,
      decay: 0.035
    });
  }
}

// Organic non-flat craggy snow height limits per user request
function getMaxGroundSnow(c) {
  const wave1 = Math.sin(c * 0.038) * 12.0;
  const wave2 = Math.sin(c * 0.095 + 1.2) * 6.5;
  const wave3 = Math.cos(c * 0.22 + 2.4) * 3.8;
  return 48.0 + wave1 + wave2 + wave3;
}

function getMaxLedgeSnow(c, cols) {
  const rel = c / Math.max(1, cols - 1);
  const dome = Math.sin(rel * Math.PI);
  const drift1 = Math.sin(rel * Math.PI * 2.1 + 0.4) * 2.4;
  const drift2 = Math.cos(rel * Math.PI * 4.2) * 1.2;
  return Math.max(4.5, 16.0 * dome + drift1 * dome + drift2 * dome + 3.5);
}

let mouseX = -9999;
let mouseY = -9999;
let prevMouseX = -9999;
let prevMouseY = -9999;
let mouseVx = 0;
let mouseVy = 0;
let lastMouseMoveTime = performance.now();
let isRightMouseDown = false;
let isLeftDraggingSnowball = false;
let activeRollingBall = null;
let placedSnowballs = [];
let placedSnowmen = [];
let fallingSnowballs = [];
let activeDissolvingMounds = [];
let guiSnowSplats = [];

function createGuiSnowSplat(x, y, radius) {
  const clampedRadius = Math.max(14, Math.min(65, radius));

  // 1. Organic deformed polygon contour (20 smooth perturbed vertices)
  const vertexCount = 20;
  const contour = [];
  for (let i = 0; i < vertexCount; i++) {
    const angle = (i / vertexCount) * Math.PI * 2;
    // Harmonic organic lobes (no jagged spoke lines)
    const noise = Math.sin(angle * 3) * 0.16 + Math.cos(angle * 5) * 0.10 + (Math.random() - 0.5) * 0.18;
    const r = clampedRadius * (0.85 + noise);
    contour.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r
    });
  }

  // 2. Realistic melting drips trickling down glass/UI
  const dripCount = Math.floor(3 + Math.random() * 4);
  const drips = [];
  for (let i = 0; i < dripCount; i++) {
    const dripAngle = Math.PI * 0.22 + Math.random() * Math.PI * 0.56; // bottom half
    const startDist = clampedRadius * (0.65 + Math.random() * 0.35);
    drips.push({
      ox: Math.cos(dripAngle) * startDist,
      oy: Math.sin(dripAngle) * startDist,
      length: 3 + Math.random() * 6,
      maxLength: clampedRadius * (0.8 + Math.random() * 1.3),
      width: 2.2 + Math.random() * 2.6,
      speed: 0.18 + Math.random() * 0.32
    });
  }

  // 3. Detached independent slush flecks / droplets (NO CONNECTING LINES!)
  const fleckCount = Math.floor(11 + Math.random() * 8);
  const flecks = [];
  for (let i = 0; i < fleckCount; i++) {
    const fAngle = Math.random() * Math.PI * 2;
    const fDist = clampedRadius * (1.15 + Math.random() * 0.85);
    flecks.push({
      x: Math.cos(fAngle) * fDist,
      y: Math.sin(fAngle) * fDist,
      r: 1.2 + Math.random() * 2.6,
      driftY: 0,
      driftSpeed: 0.06 + Math.random() * 0.16
    });
  }

  guiSnowSplats.push({
    x,
    y,
    radius: clampedRadius,
    contour,
    drips,
    flecks,
    opacity: 1.0,
    age: 0,
    maxAge: 270 // ~4.5 seconds at 60fps
  });

  // Spawn powder puffs on impact
  for (let k = 0; k < 14; k++) {
    snowPuffs.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      radius: 1.8 + Math.random() * 3.5,
      alpha: 1.0,
      decay: 0.045
    });
  }
}

// Dynamic Winter settings
let currentFlakeCount = 210;
let currentShovelRadius = 75;
let isFpsFree = false;
let isIciclesEnabled = false;
let isEdgeFrostEnabled = false;
try {
  const savedFlakes = localStorage.getItem('clear_dark_snow_count');
  if (savedFlakes) currentFlakeCount = Math.max(50, Math.min(600, parseInt(savedFlakes, 10) || 210));
  const savedShovel = localStorage.getItem('clear_dark_shovel_radius');
  if (savedShovel) currentShovelRadius = Math.max(20, Math.min(220, parseInt(savedShovel, 10) || 75));
  isFpsFree = localStorage.getItem('clear_dark_fps_free') === 'true';
  const savedIcicles = localStorage.getItem('clear_dark_icicles_enabled');
  if (savedIcicles !== null) isIciclesEnabled = (savedIcicles === 'true');
  const savedFrost = localStorage.getItem('clear_dark_edge_frost_enabled');
  if (savedFrost !== null) isEdgeFrostEnabled = (savedFrost === 'true');
} catch {}

Object.defineProperty(window, 'isIciclesEnabled', {
  get: () => isIciclesEnabled,
  set: (v) => {
    isIciclesEnabled = !!v;
    try { localStorage.setItem('clear_dark_icicles_enabled', String(isIciclesEnabled)); } catch {}
  }
});

// Dynamic window ledges (non-fullscreen open windows & desktop UI cards)
let activeWindowLedges = [];
let lastExternalLedges = [];
const ledgeSnowStore = new Map();
const ledgeStateTracker = new Map();
let fallingSnowClusters = [];

// Detect all desktop glass cards and UI details (Volume, Spotify, Mode buttons, Carousel, etc.)
function getDesktopUiLedges() {
  const selectors = [
    // Home screen cards
    '#homeVolCard',
    '#homeSpotifyCard',
    '#btnCardGoDownloads',
    '#christmasCountdownBadge',
    // Desktop Style panel container card
    '.branch-menu-card',
    // Downloads: ONLY stat boxes (EXCLUDING discs and game banners!)
    '.dl-stat-box'
  ];
  const list = [];
  const processed = new Set();
  
  for (const sel of selectors) {
    const els = document.querySelectorAll(sel);
    els.forEach((el, idx) => {
      if (!el || processed.has(el)) return;
      processed.add(el);
      
      const view = el.closest('.screen-view');
      if (view && !view.classList.contains('active')) return;

      const cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;

      // STRICT EXCLUSION: Never allow games, discs, or Spotify internal elements to become ledges
      if (
        el.closest('.cf-track') || 
        el.closest('#viewSteam') || 
        el.closest('#dlDiscsCarousel') || 
        el.closest('.dl-library-carousel-section') || 
        el.closest('.sp-turntable-container') ||
        el.closest('.sp-queue-section') ||
        el.classList.contains('cf-card') || 
        el.classList.contains('dl-disc') || 
        el.classList.contains('sp-turntable-disc')
      ) {
        return;
      }
      
      const rect = el.getBoundingClientRect();
      if (rect.width > 24 && rect.height > 15 && rect.top > 0 && rect.top < window.innerHeight - 40 && rect.left < window.innerWidth && rect.right > 0) {
        // Unique deterministic ID for every UI element (Eliminates key collision between Volume and Spotify!)
        const uniqueId = el.id ? `ui_${el.id}` : `ui_${el.className.split(' ')[0]}_${idx}`;
        list.push({
          x: Math.round(rect.left),
          y: Math.round(rect.top),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
          id: uniqueId,
          isDesktopUi: true
        });
      }
    });
  }
  return list;
}

function updateWindowLedges(externalLedges = null) {
  if (externalLedges !== null && Array.isArray(externalLedges)) {
    lastExternalLedges = externalLedges;
  }
  // Desktop UI cards only for mainWindow wallpaper canvas (external windows are rendered on the foreground overlay)
  const allLedges = [...getDesktopUiLedges()];
  const currentKeys = new Set();

  activeWindowLedges = allLedges.map((l, lIdx) => {
    const cols = Math.ceil(l.w / COL_WIDTH);
    // 100% UNIQUE DETERMINISTIC KEY FOR EVERY WINDOW & UI LEDGE
    const key = l.id 
      ? l.id 
      : (l.title ? `win_${l.title}_${Math.round(l.x / 10)}_${Math.round(l.y / 10)}` : `win_${lIdx}_${Math.round(l.x / 10)}_${Math.round(l.y / 10)}`);
    currentKeys.add(key);

    let snow = ledgeSnowStore.get(key);
    if (!snow || snow.length !== cols) {
      const oldSnow = snow;
      snow = new Float32Array(cols);
      if (oldSnow) {
        for (let i = 0; i < Math.min(oldSnow.length, cols); i++) {
          snow[i] = oldSnow[i];
        }
      } else {
        // Immediate authentic organic snow mantle for newly opened windows and desktop cards!
        for (let i = 0; i < cols; i++) {
          const rel = i / Math.max(1, cols - 1);
          const dome = Math.sin(rel * Math.PI);
          const drift1 = Math.sin(rel * Math.PI * 2.1 + 0.4) * 2.2;
          const drift2 = Math.cos(rel * Math.PI * 4.2) * 1.1;
          snow[i] = Math.max(0.2, (8.5 * dome + drift1 * dome + drift2 * dome + 1.8 * dome));
        }
      }
      ledgeSnowStore.set(key, snow);
    }

    // Check window movement relative to previous state
    const prev = ledgeStateTracker.get(key);
    let vx = 0;
    let vy = 0;
    if (prev) {
      const dx = l.x - prev.x;
      const dy = l.y - prev.y;
      const dist = Math.hypot(dx, dy);
      vx = dx;
      vy = dy;

      if (dist > 16 && !l.isDesktopUi) {
        // Window moved vigorously: shed a small percentage of snow chunks
        const speedFactor = Math.min(1.0, (dist - 16) / 25);
        const shakeLoss = Math.min(0.18, speedFactor * 0.08);

        for (let c = 0; c < cols; c++) {
          if (snow[c] > 1.2) {
            const loss = snow[c] * shakeLoss;
            snow[c] -= loss;

            if (Math.random() < 0.35) {
              fallingSnowClusters.push({
                x: prev.x + c * COL_WIDTH + (Math.random() - 0.5) * COL_WIDTH,
                y: prev.y + Math.random() * 6,
                vx: -dx * 0.18 + (Math.random() - 0.5) * 2.4,
                vy: -dy * 0.10 + Math.random() * 2.0 + 1.2,
                mass: loss,
                radius: Math.min(4.8, 1.6 + Math.sqrt(loss) * 1.3),
                opacity: 0.95
              });
            }
          }
        }
      }
    }

    ledgeStateTracker.set(key, { x: l.x, y: l.y, w: l.w, h: l.h, cols });

    return {
      x: l.x,
      y: l.y,
      w: l.w,
      h: l.h,
      title: l.title,
      cols,
      snow,
      isDesktopUi: !!l.isDesktopUi,
      vx,
      vy
    };
  });

  // Windows that disappeared / closed / minimized:
  // ALL SNOW ON THE CLOSED OR MINIMIZED WINDOW FALLS IN A SPECTACULAR AVALANCHE!
  for (let [oldKey, oldState] of ledgeStateTracker.entries()) {
    if (!currentKeys.has(oldKey)) {
      const oldSnow = ledgeSnowStore.get(oldKey);
      if (oldSnow && oldState) {
        for (let c = 0; c < oldState.cols; c++) {
          const snowAmt = oldSnow[c];
          if (snowAmt > 0.2) {
            // Spawn falling snow chunks across the full width of the closed window!
            fallingSnowClusters.push({
              x: oldState.x + c * COL_WIDTH + (Math.random() - 0.5) * COL_WIDTH,
              y: oldState.y + 4 + Math.random() * 6,
              vx: (Math.random() - 0.5) * 3.2,
              vy: 1.8 + Math.random() * 3.2,
              mass: snowAmt,
              radius: Math.min(5.2, 1.8 + Math.sqrt(snowAmt) * 1.3),
              opacity: 0.98
            });

            // Powder puffs for dramatic snow cloud effect
            if (Math.random() < 0.28) {
              snowPuffs.push({
                x: oldState.x + c * COL_WIDTH,
                y: oldState.y + 4,
                vx: (Math.random() - 0.5) * 4,
                vy: 0.8 + Math.random() * 2.2,
                radius: 1.5 + Math.random() * 2.5,
                alpha: 0.9,
                decay: 0.04
              });
            }
          }
        }
        ledgeSnowStore.delete(oldKey);
      }
      ledgeStateTracker.delete(oldKey);
    }
  }
}
window.updateWindowLedges = updateWindowLedges;
window.activeWindowLedges = activeWindowLedges;
window.ledgeSnowStore = ledgeSnowStore;
window.ledgeStateTracker = ledgeStateTracker;
window.fallingSnowClusters = fallingSnowClusters;
Object.defineProperty(window, 'activeWindowLedges', { get: () => activeWindowLedges });

function renderSnowflakeGrid(container) {
  renderWeatherDotGrid(container, currentWeatherMode);
}

function initWinterSettingsModal() {
  const modal = document.getElementById('winterSettingsModal');
  const btnClose = document.getElementById('btnWinterSettingsClose');
  const sliderIntensity = document.getElementById('wsIntensitySlider');
  const valIntensity = document.getElementById('wsIntensityVal');
  const sliderShovel = document.getElementById('wsShovelSlider');
  const valShovel = document.getElementById('wsShovelVal');
  const toggleFpsFree = document.getElementById('wsFpsFreeToggle');
  const badgeFpsFree = document.getElementById('wsFpsBadge');
  const toggleIcicles = document.getElementById('wsIciclesToggle');
  const badgeIcicles = document.getElementById('wsIciclesBadge');
  const toggleIciclesXmas = document.getElementById('xmasIciclesModalToggle');
  const toggleEdgeFrost = document.getElementById('wsEdgeFrostToggle');
  const badgeEdgeFrost = document.getElementById('wsEdgeFrostBadge');
  const toggleEdgeFrostXmas = document.getElementById('xmasEdgeFrostToggle');
  const btnTopSettings = document.getElementById('btnOpenWinterSettings');
  const navBtnSettings = document.getElementById('navBtnWinterSettings');

  if (!modal) return;

  const btnLangFromSettings = document.getElementById('btnOpenLanguageFromSettings');
  if (btnLangFromSettings) {
    btnLangFromSettings.addEventListener('click', () => {
      modal.style.display = 'none';
      if (typeof window.openLanguageSetup === 'function') window.openLanguageSetup(true);
    });
  }
  const wmmLangBtn = document.getElementById('wmmBtnOpenLanguage');
  if (wmmLangBtn) {
    wmmLangBtn.addEventListener('click', () => {
      modal.style.display = 'none';
      if (typeof window.openLanguageSetup === 'function') window.openLanguageSetup(true);
    });
  }

  function updateFpsFreeUI() {
    if (toggleFpsFree) toggleFpsFree.checked = isFpsFree;
    if (badgeFpsFree) {
      if (isFpsFree) {
        badgeFpsFree.textContent = '30 FPS / SAVING';
        badgeFpsFree.classList.add('active');
      } else {
        badgeFpsFree.textContent = 'OFF';
        badgeFpsFree.classList.remove('active');
      }
    }
  }

  function updateIciclesUI() {
    if (toggleIcicles) toggleIcicles.checked = isIciclesEnabled;
    if (toggleIciclesXmas) toggleIciclesXmas.checked = isIciclesEnabled;
    if (badgeIcicles) {
      badgeIcicles.textContent = isIciclesEnabled ? 'ON' : 'OFF';
      if (isIciclesEnabled) badgeIcicles.classList.add('active');
      else badgeIcicles.classList.remove('active');
    }
  }

  function updateEdgeFrostUI() {
    if (toggleEdgeFrost) toggleEdgeFrost.checked = isEdgeFrostEnabled;
    if (toggleEdgeFrostXmas) toggleEdgeFrostXmas.checked = isEdgeFrostEnabled;
    if (badgeEdgeFrost) {
      badgeEdgeFrost.textContent = isEdgeFrostEnabled ? 'ON' : 'OFF';
      if (isEdgeFrostEnabled) badgeEdgeFrost.classList.add('active');
      else badgeEdgeFrost.classList.remove('active');
    }
    const frostCanvas = document.getElementById('winterFrostCanvas');
    if (frostCanvas) {
      if (isWinterMode && isEdgeFrostEnabled) {
        frostCanvas.classList.add('active');
      } else {
        frostCanvas.classList.remove('active');
      }
    }
  }

  updateFpsFreeUI();
  updateIciclesUI();
  updateEdgeFrostUI();

  if (toggleEdgeFrost) {
    toggleEdgeFrost.addEventListener('change', (e) => {
      isEdgeFrostEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_edge_frost_enabled', String(isEdgeFrostEnabled)); } catch {}
      if (window.api && window.api.setEdgeFrostEnabled) {
        window.api.setEdgeFrostEnabled(isEdgeFrostEnabled);
      }
      updateEdgeFrostUI();
      if (typeof window.renderEdgeFrostImmediate === 'function') window.renderEdgeFrostImmediate();
    });
  }

  if (toggleEdgeFrostXmas) {
    toggleEdgeFrostXmas.addEventListener('change', (e) => {
      isEdgeFrostEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_edge_frost_enabled', String(isEdgeFrostEnabled)); } catch {}
      if (window.api && window.api.setEdgeFrostEnabled) {
        window.api.setEdgeFrostEnabled(isEdgeFrostEnabled);
      }
      updateEdgeFrostUI();
      if (typeof window.renderEdgeFrostImmediate === 'function') window.renderEdgeFrostImmediate();
    });
  }

  if (toggleIcicles) {
    toggleIcicles.addEventListener('change', (e) => {
      isIciclesEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_icicles_enabled', String(isIciclesEnabled)); } catch {}
      if (window.api && window.api.setIciclesEnabled) {
        window.api.setIciclesEnabled(isIciclesEnabled);
      }
      updateIciclesUI();
    });
  }

  if (toggleIciclesXmas) {
    toggleIciclesXmas.addEventListener('change', (e) => {
      isIciclesEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_icicles_enabled', String(isIciclesEnabled)); } catch {}
      if (window.api && window.api.setIciclesEnabled) {
        window.api.setIciclesEnabled(isIciclesEnabled);
      }
      updateIciclesUI();
    });
  }

  if (toggleFpsFree) {
    toggleFpsFree.addEventListener('change', (e) => {
      isFpsFree = !!e.target.checked;
      try { localStorage.setItem('clear_dark_fps_free', String(isFpsFree)); } catch {}
      updateFpsFreeUI();
    });
  }

  if (sliderIntensity) {
    sliderIntensity.value = currentFlakeCount;
    if (valIntensity) valIntensity.textContent = `${currentFlakeCount} flakes`;
    sliderIntensity.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      currentFlakeCount = val;
      if (valIntensity) valIntensity.textContent = `${val} flakes`;
      try { localStorage.setItem('clear_dark_snow_count', String(val)); } catch {}
      applySnowFlakesCount(val);
    });
  }

  if (sliderShovel) {
    sliderShovel.value = currentShovelRadius;
    if (valShovel) valShovel.textContent = `${currentShovelRadius} px`;
    sliderShovel.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      currentShovelRadius = val;
      if (valShovel) valShovel.textContent = `${val} px`;
      try { localStorage.setItem('clear_dark_shovel_radius', String(val)); } catch {}
    });
  }

  // Weather System settings bindings
  const toggleAutoWeather = document.getElementById('wsAutoWeatherToggle');
  const badgeAutoWeather = document.getElementById('wsAutoWeatherBadge');
  const weatherChips = document.querySelectorAll('.ws-weather-chip');

  function updateAutoWeatherUI(active) {
    isAutoWeatherEnabled = !!active;
    if (toggleAutoWeather) toggleAutoWeather.checked = isAutoWeatherEnabled;
    if (badgeAutoWeather) {
      badgeAutoWeather.textContent = isAutoWeatherEnabled ? 'AUTO ON' : 'MANUAL';
      if (isAutoWeatherEnabled) badgeAutoWeather.classList.add('active');
      else badgeAutoWeather.classList.remove('active');
    }
  }

  if (toggleAutoWeather) {
    toggleAutoWeather.addEventListener('change', (e) => {
      isAutoWeatherEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_auto_weather', String(isAutoWeatherEnabled)); } catch {}
      if (window.api && window.api.setAutoWeatherEnabled) {
        window.api.setAutoWeatherEnabled(isAutoWeatherEnabled);
      }
      updateAutoWeatherUI(isAutoWeatherEnabled);
    });
  }

  weatherChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const mode = chip.getAttribute('data-weather-mode');
      if (mode) {
        switchWeatherMode(mode, false);
      }
    });
  });

  if (window.api) {
    if (window.api.onWeatherMode) {
      window.api.onWeatherMode((mode) => {
        switchWeatherMode(mode, true);
      });
    }
    if (window.api.onWeatherUpdate) {
      window.api.onWeatherUpdate((payload) => {
        updateLiveWeatherDisplay(payload);
      });
    }
    if (window.api.onAutoWeatherState) {
      window.api.onAutoWeatherState((active) => {
        updateAutoWeatherUI(active);
      });
    }
    if (window.api.getWeatherMode) {
      window.api.getWeatherMode().then((mode) => {
        if (mode) switchWeatherMode(mode, true);
      });
    }
    if (window.api.getAutoWeatherEnabled) {
      window.api.getAutoWeatherEnabled().then((active) => {
        if (active !== undefined) updateAutoWeatherUI(active);
      });
    }
  }

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  window.openWinterSettings = () => {
    if (sliderIntensity) {
      sliderIntensity.value = currentFlakeCount;
      if (valIntensity) valIntensity.textContent = `${currentFlakeCount} flakes`;
    }
    if (sliderShovel) {
      sliderShovel.value = currentShovelRadius;
      if (valShovel) valShovel.textContent = `${currentShovelRadius} px`;
    }
    updateFpsFreeUI();
    updateIciclesUI();
    modal.style.display = 'flex';
  };

  function openSettingsToWeatherTab() {
    window.openWinterMainMenu();
    setTimeout(() => {
      const weatherTabBtn = document.getElementById('wmmTabBtnWeather');
      if (weatherTabBtn) weatherTabBtn.click();
    }, 20);
  }
  window.openSettingsToWeatherTab = openSettingsToWeatherTab;

  if (btnTopSettings) {
    btnTopSettings.addEventListener('click', (e) => {
      e.stopPropagation();
      openSettingsToWeatherTab();
    });
  }

  if (navBtnSettings) {
    navBtnSettings.addEventListener('click', (e) => {
      e.stopPropagation();
      openSettingsToWeatherTab();
    });
  }

  const btnGeo = document.getElementById('btnRequestExactGeo');
  if (btnGeo) {
    btnGeo.addEventListener('click', (e) => {
      e.preventDefault();
      requestExactLocation();
    });
  }

  // Request exact user coordinates on startup
  setTimeout(requestExactLocation, 800);
}

function initWinterMainMenu() {
  const modal = document.getElementById('winterMainMenuModal');
  const btnTrigger = document.getElementById('btnOpenWinterMainMenu');
  const btnClose = document.getElementById('btnWinterMainMenuClose');
  const btnBottomClose = document.getElementById('btnWinterMainMenuBottomClose');

  if (!modal) return;

  const btnLangFromSettings = document.getElementById('btnOpenLanguageFromSettings');
  if (btnLangFromSettings) {
    btnLangFromSettings.addEventListener('click', () => {
      modal.style.display = 'none';
      if (typeof window.openLanguageSetup === 'function') window.openLanguageSetup(true);
    });
  }
  const wmmLangBtn = document.getElementById('wmmBtnOpenLanguage');
  if (wmmLangBtn) {
    wmmLangBtn.addEventListener('click', () => {
      modal.style.display = 'none';
      if (typeof window.openLanguageSetup === 'function') window.openLanguageSetup(true);
    });
  }

  // Sound helper
  const playSfx = (fn) => {
    if (window.sfx && typeof window.sfx[fn] === 'function') {
      window.sfx[fn]();
    }
  };

  // Open / Close handlers
  const openMenu = () => {
    modal.style.display = 'flex';
    syncTelemetry();
    syncUIWithState();
    playSfx('playCrystalChime');
  };

  const closeMenu = () => {
    modal.style.display = 'none';
    playSfx('playTick');
  };

  window.openWinterMainMenu = openMenu;
  window.closeWinterMainMenu = closeMenu;

  // Make default winter settings open this grand main menu
  window.openWinterSettings = openMenu;

  if (btnTrigger) {
    btnTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      openMenu();
    });
  }

  if (btnClose) {
    btnClose.addEventListener('click', closeMenu);
  }
  if (btnBottomClose) {
    btnBottomClose.addEventListener('click', closeMenu);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeMenu();
  });

  // Global keyboard shortcuts (Alt+W, Ctrl+W, Escape)
  window.addEventListener('keydown', (e) => {
    if ((e.altKey && (e.key === 'w' || e.key === 'W')) || 
        (e.ctrlKey && e.altKey && (e.key === 'w' || e.key === 'W'))) {
      e.preventDefault();
      if (modal.style.display === 'flex') closeMenu();
      else openMenu();
    } else if (e.key === 'Escape' && modal.style.display === 'flex') {
      closeMenu();
    }
  });

  // Tab switching
  const tabButtons = modal.querySelectorAll('.wmm-tab-btn');
  const tabContents = modal.querySelectorAll('.wmm-tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetContent = document.getElementById(`wmmTab${targetTab.charAt(0).toUpperCase() + targetTab.slice(1)}`);
      if (targetContent) targetContent.classList.add('active');
      playSfx('playTick');
    });
  });

  // Telemetry Sync
  function syncTelemetry() {
    const teleXmas = document.getElementById('wmmTeleXmasVal');
    const teleFlakes = document.getElementById('wmmTeleFlakesVal');
    const teleDepth = document.getElementById('wmmTeleDepthVal');
    const teleFps = document.getElementById('wmmTeleFpsVal');
    const subStatus = document.getElementById('wmtSubStatus');

    // Xmas countdown
    const now = new Date();
    const currentYear = now.getFullYear();
    let target = new Date(currentYear, 11, 24, 17, 0, 0); // 24. prosince 17:00
    if (now > target) target = new Date(currentYear + 1, 11, 24, 17, 0, 0);
    const diffMs = target - now;
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);

    const xmasText = `${days} DNÍ • ${hours}H`;
    if (teleXmas) teleXmas.textContent = xmasText;
    if (subStatus) subStatus.textContent = `🎄 ${days} DNÍ DO VÁNOC`;

    if (teleFlakes) teleFlakes.textContent = `${currentFlakeCount} ks`;
    if (teleDepth) {
      let maxDepth = 0;
      if (groundSnow && groundCols > 0) {
        for (let i = 0; i < groundCols; i++) {
          if (groundSnow[i] > maxDepth) maxDepth = groundSnow[i];
        }
      }
      teleDepth.textContent = `${Math.round(maxDepth)} px`;
    }
    if (teleFps) {
      teleFps.textContent = isFpsFree ? '30 FPS / ŠETŘENÍ' : '60 FPS MAX';
      if (isFpsFree) teleFps.style.color = '#ffaa00';
      else teleFps.style.color = '#7ff4a9';
    }
  }

  setInterval(syncTelemetry, 3000);

  // Sync UI controls with current runtime state
  function syncUIWithState() {
    // Intensity
    const sliderIntensity = document.getElementById('wmmIntensitySlider');
    const valIntensity = document.getElementById('wmmIntensityVal');
    if (sliderIntensity) sliderIntensity.value = currentFlakeCount;
    if (valIntensity) valIntensity.textContent = `${currentFlakeCount} vloček`;

    // Presets active class
    modal.querySelectorAll('.wmm-preset-chip[data-flakes]').forEach(chip => {
      const val = parseInt(chip.getAttribute('data-flakes'), 10);
      chip.classList.toggle('active', Math.abs(val - currentFlakeCount) < 25);
    });

    // Wind chips
    modal.querySelectorAll('.wind-chip').forEach(chip => {
      const w = parseFloat(chip.getAttribute('data-wind'));
      chip.classList.toggle('active', Math.abs(w - globalWindDrift) < 0.2);
    });
    const valWind = document.getElementById('wmmWindVal');
    if (valWind) {
      if (globalWindDrift < -0.5) valWind.textContent = 'ZÁPADNÍ (VLEVO)';
      else if (globalWindDrift > 0.5) valWind.textContent = 'VÝCHODNÍ (VPRAVO)';
      else valWind.textContent = 'BEZVĚTŘÍ';
    }

    // Shovel
    const sliderShovel = document.getElementById('wmmShovelSlider');
    const valShovel = document.getElementById('wmmShovelVal');
    if (sliderShovel) sliderShovel.value = currentShovelRadius;
    if (valShovel) valShovel.textContent = `${currentShovelRadius} px`;

    // Icicles
    const toggleIcicles = document.getElementById('wmmIciclesToggle');
    const badgeIcicles = document.getElementById('wmmIciclesBadge');
    if (toggleIcicles) toggleIcicles.checked = isIciclesEnabled;
    if (badgeIcicles) {
      badgeIcicles.textContent = isIciclesEnabled ? 'ON' : 'OFF';
      badgeIcicles.classList.toggle('active', isIciclesEnabled);
    }

    // Edge Frost
    const toggleEdgeFrost = document.getElementById('wmmEdgeFrostToggle');
    const badgeEdgeFrost = document.getElementById('wmmEdgeFrostBadge');
    if (toggleEdgeFrost) toggleEdgeFrost.checked = isEdgeFrostEnabled;
    if (badgeEdgeFrost) {
      badgeEdgeFrost.textContent = isEdgeFrostEnabled ? 'ON' : 'OFF';
      badgeEdgeFrost.classList.toggle('active', isEdgeFrostEnabled);
    }

    // Xmas countdown
    const toggleXmas = document.getElementById('wmmXmasToggle');
    const badgeXmas = document.getElementById('wmmXmasBadge');
    let xmasOn = true;
    try { xmasOn = localStorage.getItem('clear_dark_xmas_countdown') !== 'false'; } catch {}
    if (toggleXmas) toggleXmas.checked = xmasOn;
    if (badgeXmas) {
      badgeXmas.textContent = xmasOn ? 'ON' : 'OFF';
      badgeXmas.classList.toggle('active', xmasOn);
    }

    // FPS Free
    const toggleFps = document.getElementById('wmmFpsFreeToggle');
    const badgeFps = document.getElementById('wmmFpsFreeBadge');
    if (toggleFps) toggleFps.checked = isFpsFree;
    if (badgeFps) {
      badgeFps.textContent = isFpsFree ? '30 FPS' : 'OFF';
      badgeFps.classList.toggle('active', isFpsFree);
    }

    // SFX
    const toggleSfx = document.getElementById('wmmSfxToggle');
    const badgeSfx = document.getElementById('wmmSfxBadge');
    const sfxEnabled = window.sfx ? window.sfx.enabled : true;
    if (toggleSfx) toggleSfx.checked = sfxEnabled;
    if (badgeSfx) {
      badgeSfx.textContent = sfxEnabled ? 'ON' : 'OFF';
      badgeSfx.classList.toggle('active', sfxEnabled);
    }
  }

  // --- ACTIONS (Tab 1) ---
  
  // 1. Snow plow
  const btnPlow = document.getElementById('wmmBtnDispatchPlow');
  if (btnPlow) {
    btnPlow.addEventListener('click', () => {
      if (typeof window.dispatchSnowPlow === 'function') {
        window.dispatchSnowPlow();
        playSfx('playWhoosh');
        closeMenu();
      }
    });
  }

  // 2. Snowball Cannon / Thrower
  const btnSnowball = document.getElementById('wmmBtnSnowballMode');
  if (btnSnowball) {
    btnSnowball.addEventListener('click', () => {
      // Launch 3 snowball volleys immediately
      const w = window.innerWidth;
      for (let k = 0; k < 3; k++) {
        setTimeout(() => {
          const targetX = Math.round(w * 0.25 + Math.random() * (w * 0.5));
          if (Array.isArray(window.fallingSnowballs)) {
            window.fallingSnowballs.push({
              x: targetX + (Math.random() - 0.5) * 60,
              y: -20,
              vx: (Math.random() - 0.5) * 3,
              vy: 7.5 + Math.random() * 3.5,
              radius: 14 + Math.random() * 8,
              rollAngle: 0
            });
          }
          playSfx('playWhoosh');
        }, k * 180);
      }
      closeMenu();
      if (typeof showWinterToast === 'function') {
        showWinterToast('🎯 Sněhové koule vypáleny na plochu!');
      }
    });
  }

  // 3. Instant Frost Sweep
  const btnSweep = document.getElementById('wmmBtnClearSnowSweep');
  if (btnSweep) {
    btnSweep.addEventListener('click', () => {
      const groundBaseY = window.innerHeight - TASKBAR_HEIGHT;
      if (groundSnow && groundCols > 0) {
        for (let i = 0; i < groundCols; i++) {
          if (groundSnow[i] > 1) {
            spawnSnowSplatter(i * COL_WIDTH, groundBaseY - groundSnow[i], 3.0, -3.5);
          }
          groundSnow[i] = 0;
        }
      }
      if (Array.isArray(activeWindowLedges)) {
        for (let ledge of activeWindowLedges) {
          if (ledge.snow) {
            for (let c = 0; c < ledge.cols; c++) ledge.snow[c] = 0;
          }
        }
      }
      playSfx('playWhoosh');
      playSfx('playSnowShatter');
      if (typeof showWinterToast === 'function') {
        showWinterToast('🧹 Veškerý napadaný sníh byl vymeten!');
      }
      syncTelemetry();
    });
  }

  // 4. Blizzard Rush
  const btnBlizzard = document.getElementById('wmmBtnBlizzardRush');
  if (btnBlizzard) {
    btnBlizzard.addEventListener('click', () => {
      playSfx('playBlizzardHowl');
      const prevCount = currentFlakeCount;
      const prevWind = globalWindDrift;

      // Burst of flakes & wind
      applySnowFlakesCount(750);
      globalWindDrift = 3.2;
      closeMenu();

      if (typeof showWinterToast === 'function') {
        showWinterToast('🌪️ Polární vánice dorazila!');
      }

      setTimeout(() => {
        applySnowFlakesCount(prevCount);
        globalWindDrift = prevWind;
        syncUIWithState();
      }, 6500);
    });
  }

  // 5. Drop Random Gift
  const btnGift = document.getElementById('wmmBtnDropRandomGift');
  if (btnGift) {
    btnGift.addEventListener('click', () => {
      const types = ['red', 'green', 'cyan', 'gold'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      if (typeof window.addDesktopGift === 'function') {
        window.addDesktopGift(chosen);
      }
      playSfx('playSnowmanChime');
      closeMenu();
    });
  }

  // 6. Quick Toggle Fairy Lights
  const btnLightsQuick = document.getElementById('wmmBtnToggleLightsQuick');
  if (btnLightsQuick) {
    btnLightsQuick.addEventListener('click', () => {
      let active = true;
      try { active = localStorage.getItem('clear_dark_xmas_lights') !== 'false'; } catch {}
      active = !active;
      if (typeof window.setFairyLightsActive === 'function') {
        window.setFairyLightsActive(active);
      }
      const lightsToggle = document.getElementById('wmmLightsMasterToggle');
      if (lightsToggle) lightsToggle.checked = active;
      const status = document.getElementById('wmmLightsStatusBadge');
      if (status) {
        status.textContent = active ? 'ON' : 'OFF';
        status.classList.toggle('active', active);
      }
      playSfx('playTick');
    });
  }

  // --- PHYSICS CONTROLS (Tab 2) ---

  // Intensity slider
  const sliderIntensity = document.getElementById('wmmIntensitySlider');
  const valIntensity = document.getElementById('wmmIntensityVal');
  if (sliderIntensity) {
    sliderIntensity.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      currentFlakeCount = val;
      if (valIntensity) valIntensity.textContent = `${val} vloček`;
      try { localStorage.setItem('clear_dark_snow_count', String(val)); } catch {}
      applySnowFlakesCount(val);
      syncTelemetry();

      // Mirror to old modal slider if present
      const oldSlider = document.getElementById('wsIntensitySlider');
      if (oldSlider) oldSlider.value = val;
      const oldVal = document.getElementById('wsIntensityVal');
      if (oldVal) oldVal.textContent = `${val} flakes`;
    });
  }

  // Intensity Presets
  modal.querySelectorAll('.wmm-preset-chip[data-flakes]').forEach(chip => {
    chip.addEventListener('click', () => {
      const val = parseInt(chip.getAttribute('data-flakes'), 10);
      currentFlakeCount = val;
      if (sliderIntensity) sliderIntensity.value = val;
      if (valIntensity) valIntensity.textContent = `${val} vloček`;
      try { localStorage.setItem('clear_dark_snow_count', String(val)); } catch {}
      applySnowFlakesCount(val);
      syncTelemetry();
      syncUIWithState();
      playSfx('playTick');
    });
  });

  // Wind Drift
  modal.querySelectorAll('.wind-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const w = parseFloat(chip.getAttribute('data-wind'));
      globalWindDrift = w;
      syncUIWithState();
      playSfx('playTick');
    });
  });

  // Shovel Slider
  const sliderShovel = document.getElementById('wmmShovelSlider');
  const valShovel = document.getElementById('wmmShovelVal');
  if (sliderShovel) {
    sliderShovel.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      currentShovelRadius = val;
      if (valShovel) valShovel.textContent = `${val} px`;
      try { localStorage.setItem('clear_dark_shovel_radius', String(val)); } catch {}
      
      const oldShovel = document.getElementById('wsShovelSlider');
      if (oldShovel) oldShovel.value = val;
      const oldVal = document.getElementById('wsShovelVal');
      if (oldVal) oldVal.textContent = `${val} px`;
    });
  }

  // 3D Icicles Toggle
  const toggleIcicles = document.getElementById('wmmIciclesToggle');
  if (toggleIcicles) {
    toggleIcicles.addEventListener('change', (e) => {
      isIciclesEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_icicles_enabled', String(isIciclesEnabled)); } catch {}
      if (window.api && window.api.setIciclesEnabled) {
        window.api.setIciclesEnabled(isIciclesEnabled);
      }
      syncUIWithState();
      playSfx('playTick');
    });
  }

  // Edge Frost Toggle
  const toggleEdgeFrost = document.getElementById('wmmEdgeFrostToggle');
  if (toggleEdgeFrost) {
    toggleEdgeFrost.addEventListener('change', (e) => {
      isEdgeFrostEnabled = !!e.target.checked;
      try { localStorage.setItem('clear_dark_edge_frost_enabled', String(isEdgeFrostEnabled)); } catch {}
      if (window.api && window.api.setEdgeFrostEnabled) {
        window.api.setEdgeFrostEnabled(isEdgeFrostEnabled);
      }
      syncUIWithState();
      if (typeof window.renderEdgeFrostImmediate === 'function') window.renderEdgeFrostImmediate();
      playSfx('playTick');
    });
  }

  // --- DECORATIONS CONTROLS (Tab 3) ---

  // Fairy Lights Master Toggle
  const toggleLights = document.getElementById('wmmLightsMasterToggle');
  if (toggleLights) {
    toggleLights.addEventListener('change', (e) => {
      const val = !!e.target.checked;
      if (typeof window.setFairyLightsActive === 'function') {
        window.setFairyLightsActive(val);
      }
      const status = document.getElementById('wmmLightsStatusBadge');
      if (status) {
        status.textContent = val ? 'ON' : 'OFF';
        status.classList.toggle('active', val);
      }
      playSfx('playTick');
    });
  }

  // Light Styles
  modal.querySelectorAll('.light-style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.querySelectorAll('.light-style-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const style = btn.getAttribute('data-style');
      if (typeof window.setFairyLightsStyle === 'function') {
        window.setFairyLightsStyle(style);
      }
      playSfx('playTick');
    });
  });

  // Lights stretch/hang buttons
  const btnLightsWide = document.getElementById('wmmBtnLightsWide');
  if (btnLightsWide) {
    btnLightsWide.addEventListener('click', () => {
      if (typeof window.resetFairyLightsWide === 'function') window.resetFairyLightsWide();
      playSfx('playTick');
    });
  }
  const btnLightsCards = document.getElementById('wmmBtnLightsCards');
  if (btnLightsCards) {
    btnLightsCards.addEventListener('click', () => {
      if (typeof window.resetFairyLightsCards === 'function') window.resetFairyLightsCards();
      playSfx('playTick');
    });
  }

  // Gifts Spawner chips
  modal.querySelectorAll('.gift-chip[data-gift]').forEach(chip => {
    chip.addEventListener('click', () => {
      const type = chip.getAttribute('data-gift');
      if (typeof window.addDesktopGift === 'function') {
        window.addDesktopGift(type);
      }
      playSfx('playSnowmanChime');
    });
  });

  const btnClearAllGifts = document.getElementById('wmmBtnClearAllGifts');
  if (btnClearAllGifts) {
    btnClearAllGifts.addEventListener('click', () => {
      if (typeof window.clearDesktopGifts === 'function') {
        window.clearDesktopGifts();
      }
      playSfx('playWhoosh');
    });
  }

  // Christmas Countdown Toggle
  const toggleXmas = document.getElementById('wmmXmasToggle');
  if (toggleXmas) {
    toggleXmas.addEventListener('change', (e) => {
      const val = !!e.target.checked;
      try { localStorage.setItem('clear_dark_xmas_countdown', String(val)); } catch {}
      const badge = document.getElementById('christmasCountdownBadge');
      if (badge) badge.style.display = val ? 'flex' : 'none';
      syncUIWithState();
      playSfx('playTick');
    });
  }

  // --- PERFORMANCE & SFX (Tab 4) ---

  // FPS Free toggle
  const toggleFps = document.getElementById('wmmFpsFreeToggle');
  if (toggleFps) {
    toggleFps.addEventListener('change', (e) => {
      isFpsFree = !!e.target.checked;
      try { localStorage.setItem('clear_dark_fps_free', String(isFpsFree)); } catch {}
      syncUIWithState();
      syncTelemetry();
      playSfx('playTick');
    });
  }

  // SFX toggle
  const toggleSfx = document.getElementById('wmmSfxToggle');
  if (toggleSfx) {
    toggleSfx.addEventListener('change', (e) => {
      const val = !!e.target.checked;
      if (window.sfx) {
        window.sfx.enabled = val;
        try { localStorage.setItem('clear_dark_sfx_enabled', String(val)); } catch {}
      }
      syncUIWithState();
      if (val) playSfx('playCrystalChime');
    });
  }

  // SFX Test buttons
  const btnTestChime = document.getElementById('wmmBtnTestSfxChime');
  if (btnTestChime) {
    btnTestChime.addEventListener('click', () => playSfx('playCrystalChime'));
  }
  const btnTestWhoosh = document.getElementById('wmmBtnTestSfxWhoosh');
  if (btnTestWhoosh) {
    btnTestWhoosh.addEventListener('click', () => playSfx('playBlizzardHowl'));
  }

  // Reset all to defaults
  const btnResetAll = document.getElementById('wmmBtnResetAll');
  if (btnResetAll) {
    btnResetAll.addEventListener('click', () => {
      currentFlakeCount = 220;
      globalWindDrift = 0.0;
      currentShovelRadius = 75;
      isFpsFree = false;
      isIciclesEnabled = false;
      isEdgeFrostEnabled = false;

      try {
        localStorage.setItem('clear_dark_snow_count', '220');
        localStorage.setItem('clear_dark_shovel_radius', '75');
        localStorage.setItem('clear_dark_fps_free', 'false');
        localStorage.setItem('clear_dark_icicles_enabled', 'false');
        localStorage.setItem('clear_dark_edge_frost_enabled', 'false');
      } catch {}

      applySnowFlakesCount(220);
      if (typeof window.resetFairyLightsWide === 'function') window.resetFairyLightsWide();
      if (typeof window.setFairyLightsStyle === 'function') window.setFairyLightsStyle('classic');
      syncUIWithState();
      syncTelemetry();
      playSfx('playCrystalChime');
      if (typeof showWinterToast === 'function') {
        showWinterToast('↺ Výchozí zimní nastavení obnoveno!');
      }
    });
  }

  syncTelemetry();
  syncUIWithState();
}

function applySnowFlakesCount(targetCount) {
  if (!snowParticles) return;
  const current = snowParticles.length;
  if (targetCount > current) {
    const diff = targetCount - current;
    for (let i = 0; i < diff; i++) {
      snowParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * (window.innerHeight - TASKBAR_HEIGHT),
        radius: 1.3 + Math.random() * 2.8,
        speedY: 1.1 + Math.random() * 2.2,
        speedX: (Math.random() - 0.5) * 0.7,
        opacity: 0.45 + Math.random() * 0.5,
        swing: Math.random() * Math.PI * 2,
        swingSpeed: 0.018 + Math.random() * 0.025
      });
    }
  } else if (targetCount < current) {
    snowParticles.splice(targetCount, current - targetCount);
  }
}

/* ==========================================================================
   CHRISTMAS COUNTDOWN (ODPOČET DO 24. PROSINCE - KOUSEK NAD HODINAMA)
   ========================================================================== */
let isChristmasCountdownEnabled = true;

function initChristmasCountdown() {
  const badge = document.getElementById('christmasCountdownBadge');
  const txt = document.getElementById('xmasCountdownText');
  const toggleWinter = document.getElementById('wsXmasToggle');
  const toggleModal = document.getElementById('xmasCountdownModalToggle');
  const badgeVal = document.getElementById('wsXmasBadge');

  try {
    const saved = localStorage.getItem('clear_dark_xmas_countdown');
    if (saved !== null) isChristmasCountdownEnabled = (saved === 'true');
  } catch {}

  function updateCountdownUI() {
    if (toggleWinter) toggleWinter.checked = isChristmasCountdownEnabled;
    if (toggleModal) toggleModal.checked = isChristmasCountdownEnabled;
    if (badgeVal) {
      badgeVal.textContent = isChristmasCountdownEnabled ? 'ON' : 'OFF';
      if (isChristmasCountdownEnabled) badgeVal.classList.add('active');
      else badgeVal.classList.remove('active');
    }
    if (badge) {
      badge.style.display = (isWinterMode && isChristmasCountdownEnabled) ? 'inline-flex' : 'none';
    }
  }

  function handleToggle(checked) {
    isChristmasCountdownEnabled = !!checked;
    try { localStorage.setItem('clear_dark_xmas_countdown', String(isChristmasCountdownEnabled)); } catch {}
    updateCountdownUI();
  }

  if (toggleWinter) toggleWinter.addEventListener('change', (e) => handleToggle(e.target.checked));
  if (toggleModal) toggleModal.addEventListener('change', (e) => handleToggle(e.target.checked));

  function tick() {
    if (!txt) return;
    const now = new Date();
    let year = now.getFullYear();
    // Dec 24 at 18:00 (Christmas Eve celebration / Štědrý večer)
    let target = new Date(year, 11, 24, 18, 0, 0);
    if (now > target) {
      target = new Date(year + 1, 11, 24, 18, 0, 0);
    }
    const diff = target.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    const pad = (n) => String(n).padStart(2, '0');
    txt.textContent = `${days} DAYS • ${pad(hours)}:${pad(mins)}:${pad(secs)} TO CHRISTMAS`;
  }

  tick();
  setInterval(tick, 1000);
  window.updateChristmasCountdown = updateCountdownUI;
  updateCountdownUI();
}

/* ==========================================================================
   CHRISTMAS WORKSHOP, FAIRY LIGHTS & RESIZABLE GIFTS
   ========================================================================== */
function initChristmasDecorations() {
  const modal = document.getElementById('christmasDecorModal');
  const btnClose = document.getElementById('btnChristmasDecorClose');
  const btnTrigger = document.getElementById('btnOpenChristmasDecor');

  window.openChristmasDecorModal = () => {
    if (modal) modal.style.display = 'flex';
  };

  if (btnTrigger) {
    btnTrigger.addEventListener('click', () => {
      window.openChristmasDecorModal();
    });
  }

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      if (modal) modal.style.display = 'none';
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.style.display = 'none';
    });
  }

  // --- FAIRY STRING LIGHTS (SVĚTÝLKA) ---
  const lightsLayer = document.getElementById('christmasLightsLayer');
  const cordPath = document.getElementById('xmasLightCordPath');
  const bulbsGroup = document.getElementById('xmasLightBulbsGroup');
  const handleLeft = document.getElementById('xmasLightHandleLeft');
  const handleRight = document.getElementById('xmasLightHandleRight');
  const lightsToggle = document.getElementById('xmasLightsToggle');
  const btnResetWide = document.getElementById('btnResetLightsWide');
  const btnResetCards = document.getElementById('btnResetLightsCards');

  let areLightsActive = true;
  try {
    const savedLights = localStorage.getItem('clear_dark_xmas_lights');
    if (savedLights !== null) areLightsActive = (savedLights === 'true');
  } catch {}

  let posLeft = { x: 100, y: 130 };
  let posRight = { x: Math.max(300, window.innerWidth - 100), y: 130 };

  try {
    const savedPos = localStorage.getItem('clear_dark_xmas_lights_pos');
    if (savedPos) {
      const p = JSON.parse(savedPos);
      if (p.left && p.right) {
        posLeft = { x: Math.min(window.innerWidth - 40, p.left.x), y: Math.min(window.innerHeight - 40, p.left.y) };
        posRight = { x: Math.min(window.innerWidth - 40, p.right.x), y: Math.min(window.innerHeight - 40, p.right.y) };
      }
    }
  } catch {}

  const BULB_COLORS = [
    { fill: '#ff334b', glow: '#ff0033' },
    { fill: '#ffd700', glow: '#ffbb00' },
    { fill: '#00f0ff', glow: '#00aaff' },
    { fill: '#10b981', glow: '#059669' },
    { fill: '#a855f7', glow: '#9333ea' },
    { fill: '#ff7700', glow: '#ff5500' }
  ];
  let currentBulbColors = BULB_COLORS;

  function renderFairyLights() {
    if (!lightsLayer || !cordPath || !bulbsGroup || !handleLeft || !handleRight) return;
    if (!areLightsActive || !isWinterMode) {
      lightsLayer.style.display = 'none';
      return;
    }
    lightsLayer.style.display = 'block';

    handleLeft.style.left = `${posLeft.x}px`;
    handleLeft.style.top = `${posLeft.y}px`;
    handleRight.style.left = `${posRight.x}px`;
    handleRight.style.top = `${posRight.y}px`;

    const midX = (posLeft.x + posRight.x) * 0.5;
    const dist = Math.hypot(posRight.x - posLeft.x, posRight.y - posLeft.y);
    const sag = Math.max(36, dist * 0.12);
    const ctrlY = Math.max(posLeft.y, posRight.y) + sag;

    cordPath.setAttribute('d', `M ${posLeft.x},${posLeft.y} Q ${midX},${ctrlY} ${posRight.x},${posRight.y}`);

    bulbsGroup.innerHTML = '';
    const bulbCount = 26;
    for (let i = 1; i < bulbCount; i++) {
      const t = i / bulbCount;
      const bx = (1 - t) * (1 - t) * posLeft.x + 2 * (1 - t) * t * midX + t * t * posRight.x;
      const by = (1 - t) * (1 - t) * posLeft.y + 2 * (1 - t) * t * ctrlY + t * t * posRight.y;

      const col = currentBulbColors[i % currentBulbColors.length];
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${bx}, ${by})`);

      // Socket
      const socket = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      socket.setAttribute('x', '-3');
      socket.setAttribute('y', '0');
      socket.setAttribute('width', '6');
      socket.setAttribute('height', '5');
      socket.setAttribute('fill', '#15251c');
      socket.setAttribute('rx', '1');

      // Bulb
      const bulb = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      bulb.setAttribute('d', 'M -4,5 Q -5,11 0,16 Q 5,11 4,5 Z');
      bulb.setAttribute('fill', col.fill);
      bulb.setAttribute('filter', `drop-shadow(0 0 6px ${col.glow})`);
      bulb.style.animation = `xmasTwinkle ${1.6 + (i % 5) * 0.4}s infinite ease-in-out ${(i * 0.18) % 1.5}s alternate`;

      g.appendChild(socket);
      g.appendChild(bulb);
      bulbsGroup.appendChild(g);
    }
  }

  function makeHandleDraggable(handleEl, getPos, setPos) {
    let isDragging = false;
    handleEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      isDragging = true;
      handleEl.setPointerCapture(e.pointerId);
    });
    handleEl.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const nx = Math.max(20, Math.min(window.innerWidth - 20, e.clientX));
      const ny = Math.max(20, Math.min(window.innerHeight - 30, e.clientY));
      setPos({ x: nx, y: ny });
      renderFairyLights();
    });
    const stopDrag = (e) => {
      if (isDragging) {
        isDragging = false;
        try {
          handleEl.releasePointerCapture(e.pointerId);
          localStorage.setItem('clear_dark_xmas_lights_pos', JSON.stringify({ left: posLeft, right: posRight }));
        } catch {}
      }
    };
    handleEl.addEventListener('pointerup', stopDrag);
    handleEl.addEventListener('pointercancel', stopDrag);
  }

  makeHandleDraggable(handleLeft, () => posLeft, (p) => { posLeft = p; });
  makeHandleDraggable(handleRight, () => posRight, (p) => { posRight = p; });

  if (lightsToggle) {
    lightsToggle.checked = areLightsActive;
    lightsToggle.addEventListener('change', (e) => {
      areLightsActive = !!e.target.checked;
      try { localStorage.setItem('clear_dark_xmas_lights', String(areLightsActive)); } catch {}
      renderFairyLights();
    });
  }

  if (btnResetWide) {
    btnResetWide.addEventListener('click', () => {
      posLeft = { x: 80, y: 130 };
      posRight = { x: window.innerWidth - 80, y: 130 };
      try { localStorage.setItem('clear_dark_xmas_lights_pos', JSON.stringify({ left: posLeft, right: posRight })); } catch {}
      renderFairyLights();
    });
  }

  if (btnResetCards) {
    btnResetCards.addEventListener('click', () => {
      posLeft = { x: 48, y: 160 };
      posRight = { x: 380, y: 160 };
      try { localStorage.setItem('clear_dark_xmas_lights_pos', JSON.stringify({ left: posLeft, right: posRight })); } catch {}
      renderFairyLights();
    });
  }

  window.renderFairyLights = renderFairyLights;

  window.setFairyLightsActive = (active) => {
    areLightsActive = !!active;
    try { localStorage.setItem('clear_dark_xmas_lights', String(areLightsActive)); } catch {}
    if (lightsToggle) lightsToggle.checked = areLightsActive;
    renderFairyLights();
  };

  window.setFairyLightsStyle = (style) => {
    if (style === 'cyan') {
      currentBulbColors = [
        { fill: '#00f0ff', glow: '#00c3ff' },
        { fill: '#7ff4a9', glow: '#00ff88' },
        { fill: '#38bdf8', glow: '#0284c7' },
        { fill: '#ffffff', glow: '#00e1ff' }
      ];
    } else if (style === 'amber') {
      currentBulbColors = [
        { fill: '#ffd700', glow: '#ffb700' },
        { fill: '#ff8800', glow: '#ff5500' },
        { fill: '#ffbb33', glow: '#ffaa00' },
        { fill: '#fff2a8', glow: '#ffd000' }
      ];
    } else if (style === 'ice') {
      currentBulbColors = [
        { fill: '#e0f7ff', glow: '#00f0ff' },
        { fill: '#bbf2f6', glow: '#38d9f5' },
        { fill: '#ffffff', glow: '#ffffff' },
        { fill: '#80e5ff', glow: '#00bfff' }
      ];
    } else {
      currentBulbColors = BULB_COLORS;
    }
    renderFairyLights();
  };

  window.resetFairyLightsWide = () => {
    if (btnResetWide) btnResetWide.click();
  };
  window.resetFairyLightsCards = () => {
    if (btnResetCards) btnResetCards.click();
  };
  renderFairyLights();
  window.addEventListener('resize', renderFairyLights);

  // --- RESIZABLE CHRISTMAS GIFTS (DÁRKY) ---
  const giftsContainer = document.getElementById('christmasGiftsLayer');
  let desktopGifts = [];

  try {
    const saved = localStorage.getItem('clear_dark_christmas_gifts');
    if (saved) desktopGifts = JSON.parse(saved);
  } catch {}

  function saveGifts() {
    try { localStorage.setItem('clear_dark_christmas_gifts', JSON.stringify(desktopGifts)); } catch {}
  }

  function renderGifts() {
    if (!giftsContainer) return;
    giftsContainer.innerHTML = '';
    if (!isWinterMode) return;

    desktopGifts.forEach((gift) => {
      const el = document.createElement('div');
      el.className = `christmas-gift-item gift-type-${gift.type}`;
      el.style.left = `${gift.x}px`;
      el.style.top = `${gift.y}px`;
      el.style.width = `${gift.size}px`;
      el.style.height = `${gift.size}px`;

      el.innerHTML = `
        <div class="gift-actions-bar">
          <button class="gift-act-btn" data-act="grow" title="Zvětšit dárek (+20%)">+</button>
          <button class="gift-act-btn" data-act="shrink" title="Zmenšit dárek (-20%)">-</button>
          <button class="gift-act-btn del" data-act="del" title="Odstranit dárek">✕</button>
        </div>
        <div class="gift-box-wrapper">
          <div class="gift-box-bow">🎀</div>
          <div class="gift-box-body">
            <div class="ribbon-v"></div>
            <div class="ribbon-h"></div>
          </div>
        </div>
        <div class="gift-resize-handle" title="Drag to resize">⤡</div>
      `;

      // Handle Buttons: grow, shrink, delete
      el.addEventListener('click', (ev) => {
        const btn = ev.target.closest('.gift-act-btn');
        if (!btn) return;
        ev.stopPropagation();
        const act = btn.getAttribute('data-act');
        if (act === 'grow') {
          gift.size = Math.min(260, Math.round(gift.size * 1.2));
          el.style.width = `${gift.size}px`;
          el.style.height = `${gift.size}px`;
          saveGifts();
        } else if (act === 'shrink') {
          gift.size = Math.max(45, Math.round(gift.size * 0.8));
          el.style.width = `${gift.size}px`;
          el.style.height = `${gift.size}px`;
          saveGifts();
        } else if (act === 'del') {
          desktopGifts = desktopGifts.filter((g) => g.id !== gift.id);
          saveGifts();
          renderGifts();
        }
      });

      // Drag to move
      let isDragging = false;
      let startX = 0, startY = 0;
      let initX = 0, initY = 0;

      el.addEventListener('pointerdown', (ev) => {
        if (ev.target.closest('.gift-actions-bar') || ev.target.closest('.gift-resize-handle')) return;
        isDragging = true;
        startX = ev.clientX;
        startY = ev.clientY;
        initX = gift.x;
        initY = gift.y;
        el.setPointerCapture(ev.pointerId);
      });

      el.addEventListener('pointermove', (ev) => {
        if (!isDragging) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        gift.x = Math.max(10, Math.min(window.innerWidth - gift.size - 10, initX + dx));
        gift.y = Math.max(10, Math.min(window.innerHeight - gift.size - 10, initY + dy));
        el.style.left = `${gift.x}px`;
        el.style.top = `${gift.y}px`;
      });

      const stopDrag = (ev) => {
        if (isDragging) {
          isDragging = false;
          try { el.releasePointerCapture(ev.pointerId); } catch {}
          saveGifts();
        }
      };
      el.addEventListener('pointerup', stopDrag);
      el.addEventListener('pointercancel', stopDrag);

      // Drag resize handle at corner
      const resizeHandle = el.querySelector('.gift-resize-handle');
      if (resizeHandle) {
        let isResizing = false;
        let rStartX = 0, rStartSize = 0;

        resizeHandle.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
          isResizing = true;
          rStartX = ev.clientX;
          rStartSize = gift.size;
          resizeHandle.setPointerCapture(ev.pointerId);
        });

        resizeHandle.addEventListener('pointermove', (ev) => {
          if (!isResizing) return;
          const diff = ev.clientX - rStartX;
          const newSize = Math.max(45, Math.min(260, rStartSize + diff));
          gift.size = newSize;
          el.style.width = `${newSize}px`;
          el.style.height = `${newSize}px`;
        });

        const stopResize = (ev) => {
          if (isResizing) {
            isResizing = false;
            try { resizeHandle.releasePointerCapture(ev.pointerId); } catch {}
            saveGifts();
          }
        };
        resizeHandle.addEventListener('pointerup', stopResize);
        resizeHandle.addEventListener('pointercancel', stopResize);
      }

      giftsContainer.appendChild(el);
    });
  }

  // Add Gift buttons
  document.querySelectorAll('.xmas-chip-btn.gift-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-gift-type');
      if (!type) return;
      const newGift = {
        id: `gift_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        type,
        x: Math.round(window.innerWidth * 0.45 + (Math.random() - 0.5) * 200),
        y: Math.round(window.innerHeight - TASKBAR_HEIGHT - 90 - Math.random() * 80),
        size: 85
      };
      desktopGifts.push(newGift);
      saveGifts();
      renderGifts();
    });
  });

  const btnClearGifts = document.getElementById('btnClearGifts');
  if (btnClearGifts) {
    btnClearGifts.addEventListener('click', () => {
      desktopGifts = [];
      saveGifts();
      renderGifts();
    });
  }

  window.addDesktopGift = (type = 'red') => {
    const newGift = {
      id: `gift_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type,
      x: Math.round(window.innerWidth * 0.45 + (Math.random() - 0.5) * 220),
      y: Math.round(window.innerHeight - TASKBAR_HEIGHT - 90 - Math.random() * 80),
      size: 85
    };
    desktopGifts.push(newGift);
    saveGifts();
    renderGifts();
    if (window.sfx) window.sfx.playSnowmanChime();
  };

  window.clearDesktopGifts = () => {
    desktopGifts = [];
    saveGifts();
    renderGifts();
    if (window.sfx) window.sfx.playWhoosh();
  };

  renderGifts();
}

/* ==========================================================================
   SNOW PLOW TRUCK (ODHRNOVAČ SNĚHU CO VYJEDE A ODHRNE VŠECHEN SNÍH)
   ========================================================================== */
function initSnowPlow() {
  const btnPlow = document.getElementById('btnDispatchSnowPlow');
  const vehicle = document.getElementById('snowPlowVehicle');
  let isPlowing = false;

  function playPlowSound() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(75, audioCtx.currentTime + 1.2);
      osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 3.5);

      gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 0.3);
      gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 3.0);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 4.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 4.2);
    } catch {}
  }

  window.dispatchSnowPlow = () => {
    if (isPlowing || !vehicle) return;
    isPlowing = true;

    // Close any open modals
    const xmasModal = document.getElementById('christmasDecorModal');
    if (xmasModal) xmasModal.style.display = 'none';

    vehicle.style.display = 'block';
    let currentX = -320;
    vehicle.style.left = `${currentX}px`;

    playPlowSound();

    function step() {
      currentX += 13.5;
      vehicle.style.left = `${currentX}px`;

      // Blade position
      const bladeX = currentX + 245;
      if (groundSnow && bladeX >= 0 && bladeX <= window.innerWidth) {
        const c = Math.floor(bladeX / COL_WIDTH);
        for (let offset = -2; offset <= 2; offset++) {
          const targetCol = c + offset;
          if (targetCol >= 0 && targetCol < groundCols) {
            groundSnow[targetCol] = 0;
          }
        }
        // Plume spray shooting up and to the right
        if (Math.random() < 0.85) {
          spawnSnowSplatter(bladeX, window.innerHeight - TASKBAR_HEIGHT - 6, 5.0, -4.5);
          if (typeof snowPuffs !== 'undefined') {
            for (let k = 0; k < 3; k++) {
              snowPuffs.push({
                x: bladeX + (Math.random() - 0.5) * 12,
                y: window.innerHeight - TASKBAR_HEIGHT - 8,
                vx: 4.5 + Math.random() * 5.5,
                vy: -3.5 - Math.random() * 4.5,
                radius: 1.8 + Math.random() * 2.5,
                opacity: 0.95,
                life: 0.85,
                decay: 0.035
              });
            }
          }
        }
      }

      if (currentX < window.innerWidth + 320) {
        requestAnimationFrame(step);
      } else {
        vehicle.style.display = 'none';
        isPlowing = false;
        // All ground snow 100% clean
        if (groundSnow) {
          for (let i = 0; i < groundCols; i++) groundSnow[i] = 0;
        }
        if (typeof showWinterToast === 'function') {
          showWinterToast('🚜 SNOW PLOW: ALL SNOW CLEARED!');
        }
      }
    }

    requestAnimationFrame(step);
  };

  if (btnPlow) {
    btnPlow.addEventListener('click', () => {
      window.dispatchSnowPlow();
    });
  }
}

let snowAudioCtx = null;
function playSnowSplatAudio() {
  try {
    if (!snowAudioCtx) {
      snowAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (snowAudioCtx.state === 'suspended') {
      snowAudioCtx.resume();
    }
    const t = snowAudioCtx.currentTime;
    const dur = 0.085;
    const buf = snowAudioCtx.createBuffer(1, Math.floor(snowAudioCtx.sampleRate * dur), snowAudioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (snowAudioCtx.sampleRate * 0.022));
    }
    const src = snowAudioCtx.createBufferSource();
    src.buffer = buf;

    const bq = snowAudioCtx.createBiquadFilter();
    bq.type = 'lowpass';
    bq.frequency.setValueAtTime(850, t);
    bq.frequency.exponentialRampToValueAtTime(260, t + dur);

    const gain = snowAudioCtx.createGain();
    gain.gain.setValueAtTime(0.38, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + dur);

    src.connect(bq);
    bq.connect(gain);
    gain.connect(snowAudioCtx.destination);
    src.start(t);

    const osc = snowAudioCtx.createOscillator();
    const oscG = snowAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + dur);
    oscG.gain.setValueAtTime(0.40, t);
    oscG.gain.exponentialRampToValueAtTime(0.01, t + dur);
    osc.connect(oscG);
    oscG.connect(snowAudioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch {}
}

let frostDust = [];
let offscreenFrostCanvas = null;
let lastFrostScratchTime = performance.now();

function initEdgeFrost() {
  const canvas = document.getElementById('winterFrostCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resizeFrost() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    generateOffscreenFrost();
    if (isWinterMode && isEdgeFrostEnabled) {
      renderFrostBuffer();
    }
  }

  function generateOffscreenFrost() {
    offscreenFrostCanvas = document.createElement('canvas');
    offscreenFrostCanvas.width = canvas.width;
    offscreenFrostCanvas.height = canvas.height;
    const fctx = offscreenFrostCanvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // 1. Soft radial vignette in all 4 corners
    const corners = [
      { x: 0, y: 0, rad: 290 },
      { x: w, y: 0, rad: 290 },
      { x: 0, y: h, rad: 290 },
      { x: w, y: h, rad: 290 }
    ];

    for (const c of corners) {
      const grad = fctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.rad);
      grad.addColorStop(0, 'rgba(235, 248, 255, 0.88)');
      grad.addColorStop(0.35, 'rgba(205, 238, 255, 0.58)');
      grad.addColorStop(0.70, 'rgba(170, 222, 255, 0.22)');
      grad.addColorStop(1.0, 'rgba(140, 210, 255, 0.0)');
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.arc(c.x, c.y, c.rad, 0, Math.PI * 2);
      fctx.fill();
    }

    // 2. Peripheral side rim vignette
    const topGrad = fctx.createLinearGradient(0, 0, 0, 48);
    topGrad.addColorStop(0, 'rgba(215, 242, 255, 0.45)');
    topGrad.addColorStop(1, 'rgba(180, 225, 255, 0.0)');
    fctx.fillStyle = topGrad;
    fctx.fillRect(0, 0, w, 48);

    const bottomGrad = fctx.createLinearGradient(0, h, 0, h - 48);
    bottomGrad.addColorStop(0, 'rgba(215, 242, 255, 0.45)');
    bottomGrad.addColorStop(1, 'rgba(180, 225, 255, 0.0)');
    fctx.fillStyle = bottomGrad;
    fctx.fillRect(0, h - 48, w, 48);

    const leftGrad = fctx.createLinearGradient(0, 0, 48, 0);
    leftGrad.addColorStop(0, 'rgba(215, 242, 255, 0.45)');
    leftGrad.addColorStop(1, 'rgba(180, 225, 255, 0.0)');
    fctx.fillStyle = leftGrad;
    fctx.fillRect(0, 0, 48, h);

    const rightGrad = fctx.createLinearGradient(w, 0, w - 48, 0);
    rightGrad.addColorStop(0, 'rgba(215, 242, 255, 0.45)');
    rightGrad.addColorStop(1, 'rgba(180, 225, 255, 0.0)');
    fctx.fillStyle = rightGrad;
    fctx.fillRect(w - 48, 0, 48, h);

    // 3. Delicate crystalline fractal frost needles
    fctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    fctx.lineWidth = 1.2;
    fctx.shadowColor = 'rgba(180, 235, 255, 0.7)';
    fctx.shadowBlur = 3;

    function branch(x, y, ang, len, depth) {
      if (depth <= 0 || len < 5) return;
      const x2 = x + Math.cos(ang) * len;
      const y2 = y + Math.sin(ang) * len;
      fctx.beginPath();
      fctx.moveTo(x, y);
      fctx.lineTo(x2, y2);
      fctx.stroke();

      const subL = len * 0.62;
      branch(x2, y2, ang + 0.48, subL, depth - 1);
      branch(x2, y2, ang - 0.48, subL, depth - 1);
      branch(x2, y2, ang + (Math.random() - 0.5) * 0.2, subL * 0.8, depth - 1);
    }

    for (let a = 0.15; a <= 1.45; a += 0.22) {
      branch(0, 0, a, 55 + Math.sin(a * 5) * 20, 4);
    }
    for (let a = Math.PI - 0.15; a >= Math.PI * 0.5 + 0.15; a -= 0.22) {
      branch(w, 0, a, 55 + Math.cos(a * 5) * 20, 4);
    }
    for (let a = -0.15; a >= -1.45; a -= 0.22) {
      branch(0, h, a, 55 + Math.sin(a * 5) * 20, 4);
    }
    for (let a = -Math.PI + 0.15; a <= -Math.PI * 0.5 - 0.15; a += 0.22) {
      branch(w, h, a, 55 + Math.cos(a * 5) * 20, 4);
    }
  }

  function renderFrostBuffer() {
    if (!offscreenFrostCanvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(offscreenFrostCanvas, 0, 0);
  }

  window.renderEdgeFrostImmediate = () => {
    if (isWinterMode && isEdgeFrostEnabled) {
      canvas.classList.add('active');
      renderFrostBuffer();
    } else {
      canvas.classList.remove('active');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  window.scratchEdgeFrost = (mx, my) => {
    if (!isWinterMode || !isEdgeFrostEnabled || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;

    const isNearCorner = (mx < 200 && my < 200) || (mx > w - 200 && my < 200) ||
                         (mx < 200 && my > h - 200) || (mx > w - 200 && my > h - 200);
    const isNearEdge = mx < 55 || mx > w - 55 || my < 55 || my > h - 55;

    if (!isNearCorner && !isNearEdge) return;

    lastFrostScratchTime = performance.now();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const rad = 48;
    const g = ctx.createRadialGradient(mx, my, 0, mx, my, rad);
    g.addColorStop(0, 'rgba(0, 0, 0, 1.0)');
    g.addColorStop(0.65, 'rgba(0, 0, 0, 0.75)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (frostDust.length < 50 && Math.random() < 0.6) {
      for (let k = 0; k < 2; k++) {
        frostDust.push({
          x: mx + (Math.random() - 0.5) * 16,
          y: my + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 2.5,
          vy: Math.random() * 2.2 + 0.8,
          radius: 0.8 + Math.random() * 1.2,
          opacity: 0.95
        });
      }
    }
  };

  resizeFrost();
  window.addEventListener('resize', resizeFrost);

  setInterval(() => {
    if (!isWinterMode || !isEdgeFrostEnabled || !offscreenFrostCanvas) return;
    const now = performance.now();
    if (now - lastFrostScratchTime > 3500) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.035;
      ctx.drawImage(offscreenFrostCanvas, 0, 0);
      ctx.restore();
    }
  }, 1000);
}

function initWinterMode() {
  const sfLeft = document.getElementById('winterSnowflakeLeft');
  const sfRight = document.getElementById('winterSnowflakeRight');
  if (sfLeft) renderSnowflakeGrid(sfLeft);
  if (sfRight) renderSnowflakeGrid(sfRight);

  initWinterSettingsModal();
  initWinterMainMenu();
  initSnowCanvas();
  initSecretWinterButton();
  initChristmasCountdown();
  initChristmasDecorations();
  initSnowPlow();
  initEdgeFrost();

  // Listen to background games/app monitor from main process
  if (window.api && window.api.onInstalledGamesUpdate) {
    window.api.onInstalledGamesUpdate((newList) => {
      console.log('[App] Dynamic game installation detected:', newList);
      syncInstalledGamesWithCoverflow();
    });
  }
  if (window.api && window.api.onEdgeFrostState) {
    window.api.onEdgeFrostState((active) => {
      isEdgeFrostEnabled = !!active;
      if (typeof window.renderEdgeFrostImmediate === 'function') window.renderEdgeFrostImmediate();
    });
  }
  setInterval(syncInstalledGamesWithCoverflow, 3500);

  // Periodic refresh of desktop UI ledges & open window positions (every 200ms, or 600ms in FPS Free)
  let ledgePollTick = 0;
  setInterval(async () => {
    if (isWinterMode || (currentWeatherMode === 'snow')) {
      if (isFpsFree && (++ledgePollTick % 3 !== 0)) return;
      if (window.api && window.api.getWindowLedges) {
        try {
          const ext = await window.api.getWindowLedges();
          if (Array.isArray(ext)) {
            updateWindowLedges(ext);
            return;
          }
        } catch {}
      }
      updateWindowLedges();
    }
  }, 200);

  // Listen to background open application window ledges push events
  if (window.api && window.api.onWindowLedgesUpdate) {
    window.api.onWindowLedgesUpdate((ledges) => {
      updateWindowLedges(ledges);
    });
  }
  if (window.api && window.api.getWindowLedges) {
    window.api.getWindowLedges().then((ledges) => {
      if (Array.isArray(ledges)) updateWindowLedges(ledges);
    });
  }
  if (window.api && window.api.onWinterMode) {
    window.api.onWinterMode((active) => {
      setWinterMode(active, false);
    });
  }

  // Restore saved state from localStorage (defaults to true if null so user sees snow/winter right away)
  try {
    const saved = localStorage.getItem('clear_dark_winter_mode');
    if (saved === 'true' || saved === null) {
      setWinterMode(true, false);
    }
  } catch {}
  if (window.api && window.api.setIciclesEnabled) {
    window.api.setIciclesEnabled(isIciclesEnabled);
  }
}

// ==========================================================================
// Winter Snow Physics Simulation & Smooth Dune Rendering
// ==========================================================================
function simulateSnowPhysics() {
  const groundBaseY = window.innerHeight - TASKBAR_HEIGHT;

  // 1. Natural angle of repose and horizontal diffusion for GROUND SNOW
  if (groundSnow && groundCols > 2) {
    const MAX_SLOPE = 1.7; // Maximum height difference between adjacent columns
    const SLIDE_RATE = 0.32; // Rate at which steep slopes slide down
    
    // Left-to-right pass
    for (let c = 0; c < groundCols - 1; c++) {
      const diff = groundSnow[c] - groundSnow[c + 1];
      if (diff > MAX_SLOPE) {
        const excess = (diff - MAX_SLOPE) * SLIDE_RATE;
        groundSnow[c] -= excess;
        groundSnow[c + 1] += excess;
      } else if (-diff > MAX_SLOPE) {
        const excess = (-diff - MAX_SLOPE) * SLIDE_RATE;
        groundSnow[c] += excess;
        groundSnow[c + 1] -= excess;
      }
    }
    
    // Right-to-left pass for symmetrical settling
    for (let c = groundCols - 1; c > 0; c--) {
      const diff = groundSnow[c] - groundSnow[c - 1];
      if (diff > MAX_SLOPE) {
        const excess = (diff - MAX_SLOPE) * SLIDE_RATE;
        groundSnow[c] -= excess;
        groundSnow[c - 1] += excess;
      } else if (-diff > MAX_SLOPE) {
        const excess = (-diff - MAX_SLOPE) * SLIDE_RATE;
        groundSnow[c] += excess;
        groundSnow[c - 1] -= excess;
      }
    }

    // Micro-diffusion to prevent sharp sawtooth artifacts and form rolling dunes
    for (let c = 1; c < groundCols - 1; c++) {
      const avg = (groundSnow[c - 1] + groundSnow[c + 1]) * 0.5;
      groundSnow[c] += (avg - groundSnow[c]) * 0.16;
    }
  }

  // 2. Physics & Spill-over for active WINDOW LEDGES
  for (let ledge of activeWindowLedges) {
    if (!ledge.snow || ledge.cols < 2) continue;
    const snow = ledge.snow;
    const cols = ledge.cols;
    const MAX_SLOPE = 1.35;
    const SLIDE_RATE = 0.28;

    // A. Angle of repose relaxation across window ledge
    for (let c = 0; c < cols - 1; c++) {
      const diff = snow[c] - snow[c + 1];
      if (diff > MAX_SLOPE) {
        const excess = (diff - MAX_SLOPE) * SLIDE_RATE;
        snow[c] -= excess;
        snow[c + 1] += excess;
      } else if (-diff > MAX_SLOPE) {
        const excess = (-diff - MAX_SLOPE) * SLIDE_RATE;
        snow[c] += excess;
        snow[c + 1] -= excess;
      }
    }
    for (let c = cols - 1; c > 0; c--) {
      const diff = snow[c] - snow[c - 1];
      if (diff > MAX_SLOPE) {
        const excess = (diff - MAX_SLOPE) * SLIDE_RATE;
        snow[c] -= excess;
        snow[c - 1] += excess;
      } else if (-diff > MAX_SLOPE) {
        const excess = (-diff - MAX_SLOPE) * SLIDE_RATE;
        snow[c] += excess;
        snow[c - 1] -= excess;
      }
    }

    // Smoothing pass
    for (let c = 1; c < cols - 1; c++) {
      const avg = (snow[c - 1] + snow[c + 1]) * 0.5;
      snow[c] += (avg - snow[c]) * 0.10;
    }

    // B. Push excess snow above geometric profile capacity toward nearest outer edge
    for (let c = 1; c < cols - 1; c++) {
      const maxL = getMaxLedgeSnow(c, cols);
      if (snow[c] > maxL) {
        const excess = snow[c] - maxL;
        snow[c] = maxL;
        const edgeIdx = (c < cols * 0.5) ? 0 : (cols - 1);
        snow[edgeIdx] += excess * 0.85;
      }
    }

    // C. SPILL-OVER OFF WINDOW & GUI EDGES ONLY when snow exceeds full geometric edge capacity
    const leftEdgeCap = getMaxLedgeSnow(0, cols);
    if (snow[0] > leftEdgeCap) {
      const spill = Math.min(2.2, snow[0] - leftEdgeCap);
      snow[0] = leftEdgeCap + (snow[0] - leftEdgeCap - spill) * 0.3;
      if (fallingSnowClusters.length < 150) {
        fallingSnowClusters.push({
          x: ledge.x - 2,
          y: ledge.y + 2,
          vx: -0.6 - Math.random() * 1.1,
          vy: 0.6 + Math.random() * 1.1,
          mass: spill,
          radius: Math.min(3.8, 1.5 + Math.sqrt(spill) * 1.2),
          opacity: 0.95
        });
      }
    }
    const rightEdgeCap = getMaxLedgeSnow(cols - 1, cols);
    if (snow[cols - 1] > rightEdgeCap) {
      const spill = Math.min(2.2, snow[cols - 1] - rightEdgeCap);
      snow[cols - 1] = rightEdgeCap + (snow[cols - 1] - rightEdgeCap - spill) * 0.3;
      if (fallingSnowClusters.length < 150) {
        fallingSnowClusters.push({
          x: ledge.x + ledge.w + 2,
          y: ledge.y + 2,
          vx: 0.6 + Math.random() * 1.1,
          vy: 0.6 + Math.random() * 1.1,
          mass: spill,
          radius: Math.min(3.8, 1.5 + Math.sqrt(spill) * 1.2),
          opacity: 0.95
        });
      }
    }
  }

  // 3. Update & Simulate FALLING SNOW CLUSTERS (Gravitational falling chunks)
  for (let i = fallingSnowClusters.length - 1; i >= 0; i--) {
    const cl = fallingSnowClusters[i];
    cl.vy += 0.22; // gravity
    cl.vx *= 0.985; // air resistance
    cl.x += cl.vx;
    cl.y += cl.vy;

    // Check collision with any window ledge below
    let landed = false;
    for (let ledge of activeWindowLedges) {
      if (!ledge.snow) continue;
      if (cl.x >= ledge.x && cl.x <= ledge.x + ledge.w) {
        const lCol = Math.floor((cl.x - ledge.x) / COL_WIDTH);
        if (lCol >= 0 && lCol < ledge.cols) {
          const ledgeSurfaceY = ledge.y - ledge.snow[lCol];
          if (cl.y >= ledgeSurfaceY && cl.y <= ledge.y + 16 && cl.vy > 0) {
            const maxL = getMaxLedgeSnow(lCol, ledge.cols);
            ledge.snow[lCol] = Math.min(maxL, ledge.snow[lCol] + cl.mass * 1.1);
            if (lCol > 0) ledge.snow[lCol - 1] = Math.min(getMaxLedgeSnow(lCol - 1, ledge.cols), ledge.snow[lCol - 1] + cl.mass * 0.4);
            if (lCol < ledge.cols - 1) ledge.snow[lCol + 1] = Math.min(getMaxLedgeSnow(lCol + 1, ledge.cols), ledge.snow[lCol + 1] + cl.mass * 0.4);
            landed = true;
            if (snowPuffs.length < 60) {
              snowPuffs.push({
                x: cl.x,
                y: ledgeSurfaceY,
                vx: (Math.random() - 0.5) * 2.5,
                vy: -1.0 - Math.random() * 1.5,
                radius: 1.2 + Math.random() * 1.2,
                opacity: 0.8,
                life: 0.6,
                decay: 0.05
              });
            }
            break;
          }
        }
      }
    }

    // Check collision with ground taskbar
    if (!landed) {
      const gCol = Math.floor(cl.x / COL_WIDTH);
      const groundSurfaceY = (groundSnow && gCol >= 0 && gCol < groundCols) 
        ? (groundBaseY - groundSnow[gCol]) 
        : groundBaseY;

      if (cl.y >= groundSurfaceY && cl.vy > 0) {
        if (groundSnow && gCol >= 0 && gCol < groundCols) {
          const maxG = getMaxGroundSnow(gCol);
          groundSnow[gCol] = Math.min(maxG, groundSnow[gCol] + cl.mass * 1.1);
          if (gCol > 0) groundSnow[gCol - 1] = Math.min(getMaxGroundSnow(gCol - 1), groundSnow[gCol - 1] + cl.mass * 0.4);
          if (gCol < groundCols - 1) groundSnow[gCol + 1] = Math.min(getMaxGroundSnow(gCol + 1), groundSnow[gCol + 1] + cl.mass * 0.4);
        }
        landed = true;
        if (snowPuffs.length < 60) {
          snowPuffs.push({
            x: cl.x,
            y: groundSurfaceY,
            vx: (Math.random() - 0.5) * 2.5,
            vy: -1.0 - Math.random() * 1.5,
            radius: 1.2 + Math.random() * 1.2,
            opacity: 0.8,
            life: 0.6,
            decay: 0.05
          });
        }
      }
    }

    if (landed || cl.y > window.innerHeight + 20 || cl.x < -50 || cl.x > window.innerWidth + 50) {
      fallingSnowClusters.splice(i, 1);
    }
  }

  // 4. Update & Simulate FALLING / THROWN SNOWBALLS (Koule padají / letí, plesknou o GUI nebo se rozplácnou)
  for (let bIdx = fallingSnowballs.length - 1; bIdx >= 0; bIdx--) {
    const fb = fallingSnowballs[bIdx];
    fb.vy += 0.42; // real gravity
    fb.vx *= 0.985;
    fb.x += fb.vx;
    fb.y += fb.vy;
    fb.rollAngle += fb.vx * 0.05;

    let splatted = false;

    // Check collision with another placed snowball (stacking opportunity if falling gently)
    if (!fb.isThrown) {
      for (let other of placedSnowballs) {
        const xDist = Math.abs(other.x - fb.x);
        if (xDist <= (other.radius + fb.radius) * 0.75) {
          if (fb.y + fb.radius >= other.y - other.radius && fb.y < other.y && fb.vy > 0) {
            if (fb.vy < 8.5) {
              // Gentle landing on top of snowball -> stacks!
              placedSnowballs.push({
                x: other.x,
                y: other.y - other.radius - fb.radius + 3,
                radius: fb.radius,
                rollAngle: fb.rollAngle
              });
              checkSnowmanFormation();
              splatted = true;
              break;
            }
          }
        }
      }
    }

    if (splatted) {
      fallingSnowballs.splice(bIdx, 1);
      continue;
    }

    // Check collision with window ledges or desktop UI cards (Volume, Spotify, AI apps, Styl plochy, Discs)
    for (let ledge of activeWindowLedges) {
      if (fb.x + fb.radius >= ledge.x && fb.x - fb.radius <= ledge.x + ledge.w) {
        const lCol = Math.floor((fb.x - ledge.x) / COL_WIDTH);
        if (lCol >= 0 && lCol < ledge.cols) {
          const ledgeSurfaceY = ledge.y - (ledge.snow ? ledge.snow[lCol] : 0);
          const hitTop = (fb.y + fb.radius >= ledgeSurfaceY && fb.y - fb.radius <= ledge.y + 16 && fb.vy > 0);
          const hitCardBody = (fb.isThrown && fb.y + fb.radius >= ledge.y && fb.y - fb.radius <= ledge.y + Math.max(35, ledge.h));

          if (hitTop || hitCardBody) {
            playSnowSplatAudio();
            // IF THROWN OR HITS GUI: Create GUI Snow Splat ("pleskanec ktery se zachvilku smyje")!
            createGuiSnowSplat(fb.x, fb.y, fb.radius);

            // Also deposit snow mound onto ledge if hit near top
            if (hitTop && ledge.snow) {
              const splatPower = Math.min(26, Math.pow(fb.radius / 9, 2) * 5.0);
              const splatRadiusCols = Math.ceil(fb.radius / COL_WIDTH) + 3;
              for (let c = Math.max(0, lCol - splatRadiusCols); c <= Math.min(ledge.cols - 1, lCol + splatRadiusCols); c++) {
                const dist = Math.abs((c - lCol) * COL_WIDTH);
                if (dist <= fb.radius * 1.5) {
                  const factor = 1 - dist / (fb.radius * 1.5);
                  ledge.snow[c] = Math.min(getMaxLedgeSnow(c, ledge.cols), ledge.snow[c] + splatPower * factor);
                }
              }
            }
            splatted = true;
            break;
          }
        }
      }
    }

    // Check collision with external application windows (Steam, Discord, Task Manager, Antigravity)
    if (!splatted && fb.isThrown && Array.isArray(lastExternalLedges)) {
      for (let extWin of lastExternalLedges) {
        if (extWin.isMax) continue;
        if (fb.x >= extWin.x && fb.x <= extWin.x + extWin.w &&
            fb.y >= extWin.y && fb.y <= extWin.y + extWin.h) {
          playSnowSplatAudio();
          // Relay splat to foreground overlay window so it renders on the application glass!
          if (window.api && window.api.sendSnowSplat) {
            window.api.sendSnowSplat({
              winKey: extWin.id || extWin.title,
              winTitle: extWin.title,
              relX: fb.x - extWin.x,
              relY: fb.y - extWin.y,
              radius: fb.radius * 1.4
            });
          }
          createGuiSnowSplat(fb.x, fb.y, fb.radius);
          splatted = true;
          break;
        }
      }
    }

    if (splatted) {
      fallingSnowballs.splice(bIdx, 1);
      continue;
    }

    // Check collision with ground taskbar
    const gCol = Math.floor(fb.x / COL_WIDTH);
    const groundSurfaceY = (groundSnow && gCol >= 0 && gCol < groundCols) 
      ? (groundBaseY - groundSnow[gCol]) 
      : groundBaseY;

    if (fb.y + fb.radius >= groundSurfaceY && fb.vy > 0) {
      if (fb.isThrown || fb.vy > 5.5) playSnowSplatAudio();
      // ROZPLÁCNUTÍ NA HROMADU SNĚHU PODLE VELIKOSTI KOULE!
      const splatPower = Math.min(48, Math.pow(fb.radius / 8, 2) * 5.5);
      const splatRadiusCols = Math.ceil(fb.radius / COL_WIDTH) + 4;
      if (groundSnow && gCol >= 0 && gCol < groundCols) {
        for (let c = Math.max(0, gCol - splatRadiusCols); c <= Math.min(groundCols - 1, gCol + splatRadiusCols); c++) {
          const dist = Math.abs((c - gCol) * COL_WIDTH);
          if (dist <= fb.radius * 1.6) {
            const factor = 1 - dist / (fb.radius * 1.6);
            groundSnow[c] = Math.min(getMaxGroundSnow(c), groundSnow[c] + splatPower * factor);
          }
        }
        // Mound will gradually dissolve & disperse into surrounding snow ("rozplyne se")
        activeDissolvingMounds.push({
          col: gCol,
          radiusCols: splatRadiusCols + 5,
          remainingFrames: 220
        });
      }
      // Snow powder puffs
      for (let k = 0; k < 12; k++) {
        snowPuffs.push({
          x: fb.x,
          y: groundSurfaceY,
          vx: (Math.random() - 0.5) * 4,
          vy: -1.5 - Math.random() * 2.5,
          radius: 1.5 + Math.random() * 2.5,
          alpha: 1.0,
          decay: 0.05
        });
      }
      splatted = true;
    }

    if (splatted || fb.y > window.innerHeight + 100 || fb.x < -100 || fb.x > window.innerWidth + 100) {
      fallingSnowballs.splice(bIdx, 1);
    }
  }

  // 5. Dissolve active snowball mounds gradually into surrounding terrain ("postupně se rozplyne")
  for (let mIdx = activeDissolvingMounds.length - 1; mIdx >= 0; mIdx--) {
    const mound = activeDissolvingMounds[mIdx];
    mound.remainingFrames--;
    if (mound.remainingFrames <= 0) {
      activeDissolvingMounds.splice(mIdx, 1);
      continue;
    }
    if (groundSnow) {
      const startC = Math.max(1, mound.col - mound.radiusCols);
      const endC = Math.min(groundCols - 2, mound.col + mound.radiusCols);
      for (let c = startC; c <= endC; c++) {
        const avg = (groundSnow[c - 1] + groundSnow[c + 1]) * 0.5;
        if (groundSnow[c] > avg + 0.25) {
          const melt = (groundSnow[c] - avg) * 0.045;
          groundSnow[c] -= melt;
          groundSnow[c - 1] += melt * 0.49;
          groundSnow[c + 1] += melt * 0.49;
        }
      }
    }
  }
}

// Dynamic falling icicle water drips
const icicleWaterDrips = [];

// Draw smooth, organic curved snowbank with depth gradient and crest line for ground taskbar
function drawSmoothSnowBank(ctx, basePathY, snowArray, cols, startX, width, maxHeight, isLedge = false) {
  if (!snowArray || cols < 2) return;

  let maxH = 0;
  for (let c = 0; c < cols; c++) {
    if (snowArray[c] > maxH) maxH = snowArray[c];
  }
  if (maxH < 0.4) return;

  ctx.save();

  const STEP = 3;

  // 1. Fill polygon with smooth quadratic midpoint curves
  ctx.beginPath();
  ctx.moveTo(startX, basePathY);

  const startY = basePathY - snowArray[0];
  ctx.lineTo(startX, startY);

  for (let c = 0; c <= cols - STEP; c += STEP) {
    const nextC = Math.min(cols - 1, c + STEP);
    const x1 = startX + c * COL_WIDTH;
    const y1 = basePathY - snowArray[c];
    const x2 = startX + nextC * COL_WIDTH;
    const y2 = basePathY - snowArray[nextC];
    const xc = (x1 + x2) * 0.5;
    const yc = (y1 + y2) * 0.5;
    ctx.quadraticCurveTo(x1, y1, xc, yc);
  }

  const endX = startX + (cols - 1) * COL_WIDTH;
  const endY = basePathY - snowArray[cols - 1];
  ctx.lineTo(endX, endY);
  ctx.lineTo(startX + width, basePathY);
  ctx.closePath();

  // Multi-stop photorealistic snow gradient
  const grad = ctx.createLinearGradient(0, basePathY - maxHeight, 0, basePathY);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.2, 'rgba(248, 253, 255, 0.98)');
  grad.addColorStop(0.55, 'rgba(222, 244, 255, 0.94)');
  grad.addColorStop(0.85, 'rgba(195, 230, 252, 0.92)');
  grad.addColorStop(1, 'rgba(165, 215, 245, 0.90)');

  ctx.fillStyle = grad;
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(140, 225, 255, 0.6)';
    ctx.shadowBlur = 7;
  } else {
    ctx.shadowBlur = 0;
  }
  ctx.fill();

  // 2. Glistening bright top powder crest line
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  for (let c = 0; c <= cols - STEP; c += STEP) {
    const nextC = Math.min(cols - 1, c + STEP);
    const x1 = startX + c * COL_WIDTH;
    const y1 = basePathY - snowArray[c];
    const x2 = startX + nextC * COL_WIDTH;
    const y2 = basePathY - snowArray[nextC];
    const xc = (x1 + x2) * 0.5;
    const yc = (y1 + y2) * 0.5;
    ctx.quadraticCurveTo(x1, y1, xc, yc);
  }
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 1.6;
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(215, 250, 255, 0.95)';
    ctx.shadowBlur = 4;
  } else {
    ctx.shadowBlur = 0;
  }
  ctx.stroke();

  // 3. Delicate crystalline sparkles on dunes
  ctx.fillStyle = '#ffffff';
  if (!isFpsFree) {
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 6;
  } else {
    ctx.shadowBlur = 0;
  }
  const sparkleStep = isFpsFree ? 12 : 6;
  for (let c = 2; c < cols - 2; c += sparkleStep) {
    if (snowArray[c] > 4.5) {
      const sx = startX + c * COL_WIDTH;
      const sy = basePathY - snowArray[c] + 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }


  }

  ctx.restore();
}

// Draw smooth, organic snow on GUI cards & open windows with frosted glass blending and natural 3D icicles
function drawSmoothLedgeSnow(ctx, ledge) {
  const snow = ledge.snow;
  const cols = ledge.cols;
  const startX = ledge.x;
  const basePathY = ledge.y;
  const width = ledge.w;
  if (!snow || cols < 2) return;

  let maxH = 0;
  for (let c = 0; c < cols; c++) {
    if (snow[c] > maxH) maxH = snow[c];
  }
  if (maxH < 0.4) return;

  const STEP = 2;

  // Exact rounded corner geometry (22px for cards, 12px for Windows 11 apps)
  const cornerRadiusPx = ledge.isDesktopUi ? 22 : 12;
  const marginPx = Math.min(18, Math.max(8, width * 0.06));

  // Precompute top crest Y and underside droop Y for every column
  const topYArr = new Float32Array(cols);
  const droopYArr = new Float32Array(cols);

  for (let c = 0; c < cols; c++) {
    const px = c * COL_WIDTH;

    // Smoothstep edge feathering envelope (Cubic Hermite: 3u^2 - 2u^3)
    const uLeft = Math.min(1.0, Math.max(0.0, px / marginPx));
    const taperLeft = uLeft * uLeft * (3 - 2 * uLeft);

    const uRight = Math.min(1.0, Math.max(0.0, (width - px) / marginPx));
    const taperRight = uRight * uRight * (3 - 2 * uRight);

    const taper = taperLeft * taperRight;

    // Soft corner curvature conformity (gentle rounded corner)
    let cornerCurve = 0;
    if (px < cornerRadiusPx) {
      const dX = (cornerRadiusPx - px) / cornerRadiusPx;
      cornerCurve = (dX * dX) * (ledge.isDesktopUi ? 5.0 : 3.5);
    } else if (px > width - cornerRadiusPx) {
      const dX = (px - (width - cornerRadiusPx)) / cornerRadiusPx;
      cornerCurve = (dX * dX) * (ledge.isDesktopUi ? 5.0 : 3.5);
    }

    const s = snow[c] * taper;

    // Organic gentle pillowy sag on underside
    const sagWave = (Math.sin(px * 0.016 + startX * 0.05) * 1.5 + Math.cos(px * 0.034) * 0.8) * taper;
    const sag = Math.max(0.0, (1.6 + Math.min(3.2, s * 0.25) + sagWave) * taper);

    topYArr[c] = basePathY + cornerCurve - s;
    droopYArr[c] = basePathY + cornerCurve + sag;
  }

  ctx.save();

  const x0 = startX;
  const y0 = topYArr[0]; // Exactly equal to droopYArr[0] at c = 0
  const lastX = startX + (cols - 1) * COL_WIDTH;
  const lastY = topYArr[cols - 1]; // Exactly equal to droopYArr[cols - 1] at c = cols - 1

  // 1. Frosted Glaze Bleed into GUI & Application Surface
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let c = 0; c < cols - 1; c += STEP) {
    const nextC = Math.min(cols - 1, c + STEP);
    const x1 = startX + c * COL_WIDTH;
    const y1 = droopYArr[c];
    const x2 = startX + nextC * COL_WIDTH;
    const y2 = droopYArr[nextC];
    ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
  }
  ctx.lineTo(lastX, lastY);

  for (let c = cols - 1; c > 0; c -= STEP) {
    const prevC = Math.max(0, c - STEP);
    const px = c * COL_WIDTH;
    const uL = Math.min(1.0, px / marginPx);
    const uR = Math.min(1.0, (width - px) / marginPx);
    const frostTaper = uL * uR;
    const frostSag = (5.0 + Math.min(10.0, snow[c] * 0.45) + Math.sin(px * 0.04) * 1.8) * frostTaper;

    const x1 = startX + c * COL_WIDTH;
    const y1 = droopYArr[c] + frostSag;
    const x2 = startX + prevC * COL_WIDTH;
    const prevPx = prevC * COL_WIDTH;
    const prevFrostTaper = Math.min(1.0, prevPx / marginPx) * Math.min(1.0, (width - prevPx) / marginPx);
    const prevFrostSag = (5.0 + Math.min(10.0, snow[prevC] * 0.45) + Math.sin(prevPx * 0.04) * 1.8) * prevFrostTaper;
    const y2 = droopYArr[prevC] + prevFrostSag;
    ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
  }
  ctx.closePath();

  const frostGrad = ctx.createLinearGradient(0, basePathY, 0, basePathY + 24);
  frostGrad.addColorStop(0, 'rgba(230, 246, 255, 0.40)');
  frostGrad.addColorStop(0.35, 'rgba(195, 235, 255, 0.22)');
  frostGrad.addColorStop(0.70, 'rgba(160, 225, 255, 0.08)');
  frostGrad.addColorStop(1.0, 'rgba(130, 210, 255, 0.0)');
  ctx.fillStyle = frostGrad;
  ctx.fill();

  // Subtle frosted condensation dots on the glass card below the snow
  if (!isFpsFree) {
    ctx.fillStyle = 'rgba(220, 245, 255, 0.38)';
    for (let c = 5; c < cols - 5; c += 7) {
      if (snow[c] > 2.5) {
        const dotX = startX + c * COL_WIDTH + Math.sin(c * 1.3) * 3;
        const dotY = droopYArr[c] + 3.0 + Math.abs(Math.sin(c * 2.1)) * 8;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 0.7 + Math.abs(Math.sin(c * 0.9)) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 2. Main Snow Mound Solid Body (Smooth Tapered Envelope - zero flat edges!)
  ctx.beginPath();
  ctx.moveTo(x0, y0);

  // Forward path: Top snow crest
  for (let c = 0; c < cols - 1; c += STEP) {
    const nextC = Math.min(cols - 1, c + STEP);
    const x1 = startX + c * COL_WIDTH;
    const y1 = topYArr[c];
    const x2 = startX + nextC * COL_WIDTH;
    const y2 = topYArr[nextC];
    ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
  }
  ctx.lineTo(lastX, lastY);

  // Backward path: Organic drooping underside
  for (let c = cols - 1; c > 0; c -= STEP) {
    const prevC = Math.max(0, c - STEP);
    const x1 = startX + c * COL_WIDTH;
    const y1 = droopYArr[c];
    const x2 = startX + prevC * COL_WIDTH;
    const y2 = droopYArr[prevC];
    ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
  }
  ctx.closePath();

  const snowGrad = ctx.createLinearGradient(0, basePathY - maxH, 0, basePathY + 14);
  snowGrad.addColorStop(0, '#ffffff');
  snowGrad.addColorStop(0.25, 'rgba(248, 253, 255, 0.98)');
  snowGrad.addColorStop(0.65, 'rgba(218, 242, 255, 0.95)');
  snowGrad.addColorStop(0.88, 'rgba(182, 226, 250, 0.88)');
  snowGrad.addColorStop(1.0, 'rgba(150, 210, 245, 0.72)');

  ctx.fillStyle = snowGrad;
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(135, 220, 255, 0.65)';
    ctx.shadowBlur = 6;
  } else {
    ctx.shadowBlur = 0;
  }
  ctx.fill();

  // 3. Bright Top Powder Crest Line
  ctx.beginPath();
  let inStroke = false;
  for (let c = 0; c < cols - 1; c += STEP) {
    if (snow[c] > 0.6) {
      const nextC = Math.min(cols - 1, c + STEP);
      const x1 = startX + c * COL_WIDTH;
      const y1 = topYArr[c];
      const x2 = startX + nextC * COL_WIDTH;
      const y2 = topYArr[nextC];
      if (!inStroke) {
        ctx.moveTo(x1, y1);
        inStroke = true;
      }
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
    } else {
      inStroke = false;
    }
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 1.6;
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(215, 250, 255, 0.95)';
    ctx.shadowBlur = 4;
  }
  ctx.stroke();

  // 4. Delicate Sparkles
  ctx.fillStyle = '#ffffff';
  if (!isFpsFree) {
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 6;
  }
  const sparkleStep = isFpsFree ? 12 : 6;
  for (let c = 4; c < cols - 4; c += sparkleStep) {
    if (snow[c] > 3.0) {
      const sx = startX + c * COL_WIDTH;
      const sy = topYArr[c] + 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. GORGEOUS 3D CRYSTALLINE ICICLES (BOTH ON DESKTOP CARDS AND WINDOWS!)
  if (!isIciclesEnabled) {
    ctx.restore();
    return;
  }
  const clusterInterval = ledge.isDesktopUi ? 48 : 56;
  const clusterCount = Math.max(2, Math.floor((width - 36) / clusterInterval));

  for (let k = 0; k < clusterCount; k++) {
    const clusterFrac = (k + 0.5 + Math.sin(startX * 1.8 + k * 4.2) * 0.22) / clusterCount;
    const clusterX = startX + Math.round(18 + clusterFrac * (width - 36));

    // Avoid thin edges and right-side window buttons
    const minIcicleX = startX + Math.max(34, marginPx * 0.85);
    const maxIcicleX = ledge.isDesktopUi ? (startX + width - Math.max(34, marginPx * 0.85)) : (startX + width - 115);
    if (clusterX < minIcicleX || clusterX > maxIcicleX) continue;

    const colP = Math.floor((clusterX - startX) / COL_WIDTH);
    const localSnowP = (colP >= 0 && colP < cols) ? snow[colP] : 0;
    if (localSnowP < 0.7) continue;

    const hasCompanion = Math.sin(startX * 2.3 + k * 7.1) > -0.25;
    const companionSide = Math.sin(startX * 3.7 + k * 1.9) > 0 ? 1 : -1;

    const icicles = [{ x: clusterX, isPrimary: true, snowAmt: localSnowP }];
    if (hasCompanion) {
      const compX = clusterX + companionSide * (5 + Math.abs(Math.sin(k * 3.3)) * 2);
      const colC = Math.floor((compX - startX) / COL_WIDTH);
      const localSnowC = (colC >= 0 && colC < cols) ? snow[colC] : 0;
      if (localSnowC >= 0.6 && compX > minIcicleX && compX < maxIcicleX) {
        icicles.push({ x: compX, isPrimary: false, snowAmt: localSnowC });
      }
    }

    for (let ic of icicles) {
      const ix = ic.x;
      const col = Math.floor((ix - startX) / COL_WIDTH);
      const topY = droopYArr[col] - 0.5;

      let targetLen;
      let baseW;
      if (ic.isPrimary) {
        const lengthSeed = Math.abs(Math.sin(startX * 1.3 + k * 5.7));
        targetLen = Math.min(22, 6.0 + ic.snowAmt * 1.25 + lengthSeed * 7.5);
        baseW = Math.max(3.2, Math.min(6.8, 2.6 + ic.snowAmt * 0.32));
      } else {
        targetLen = Math.min(9.5, 3.2 + ic.snowAmt * 0.55 + Math.abs(Math.sin(k * 9.1)) * 3.0);
        baseW = Math.max(2.2, Math.min(4.4, 1.8 + ic.snowAmt * 0.22));
      }

      const tilt = Math.sin(startX * 0.7 + k * 2.1) * 0.9;
      const tipX = ix + tilt;
      const tipY = topY + targetLen;

      // Draw conical icicle body with organic taper
      ctx.beginPath();
      ctx.moveTo(ix - baseW * 0.5, topY);
      ctx.quadraticCurveTo(ix - baseW * 0.22, topY + targetLen * 0.55, tipX, tipY);
      ctx.quadraticCurveTo(ix + baseW * 0.22, topY + targetLen * 0.55, ix + baseW * 0.5, topY);
      ctx.closePath();

      // Translucent crystalline 3D gradient
      const iceGrad = ctx.createLinearGradient(ix, topY, tipX, tipY);
      iceGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      iceGrad.addColorStop(0.22, 'rgba(235, 250, 255, 0.88)');
      iceGrad.addColorStop(0.62, 'rgba(185, 238, 255, 0.68)');
      iceGrad.addColorStop(0.88, 'rgba(145, 222, 255, 0.45)');
      iceGrad.addColorStop(1.0, 'rgba(120, 212, 255, 0.24)');

      ctx.fillStyle = iceGrad;
      if (!isFpsFree) {
        ctx.shadowColor = 'rgba(110, 225, 255, 0.55)';
        ctx.shadowBlur = 4;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();

      // Specular highlight line along light-facing side
      ctx.beginPath();
      ctx.moveTo(ix - baseW * 0.25, topY + 0.8);
      ctx.quadraticCurveTo(ix - baseW * 0.1, topY + targetLen * 0.5, tipX - 0.3, tipY - 1.2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 0.9;
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Droplet bead at tip
      if (targetLen > 6.5) {
        ctx.beginPath();
        ctx.arc(tipX, tipY + 0.5, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(242, 252, 255, 0.95)';
        ctx.fill();

        if (Math.random() < 0.008 && icicleWaterDrips.length < 30) {
          icicleWaterDrips.push({
            x: tipX,
            y: tipY + 1.2,
            vy: 1.3 + Math.random() * 0.6,
            radius: 0.9 + Math.random() * 0.4,
            alpha: 0.85,
            life: 1.0,
            decay: 0.02
          });
        }
      }
    }
  }

  ctx.restore();
}

function initSnowCanvas() {
  const canvas = document.getElementById('winterSnowCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    groundCols = Math.ceil(canvas.width / COL_WIDTH);
    const old = groundSnow;
    groundSnow = new Float32Array(groundCols);
    if (old) {
      for (let i = 0; i < Math.min(old.length, groundCols); i++) {
        groundSnow[i] = old[i];
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);

  // Initialize organic snow particles based on currentFlakeCount
  snowParticles = [];
  const COUNT = currentFlakeCount;
  for (let i = 0; i < COUNT; i++) {
    snowParticles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * (window.innerHeight - TASKBAR_HEIGHT),
      radius: 1.3 + Math.random() * 2.8,
      speedY: 1.1 + Math.random() * 2.2,
      speedX: (Math.random() - 0.5) * 0.7,
      opacity: 0.45 + Math.random() * 0.5,
      swing: Math.random() * Math.PI * 2,
      swingSpeed: 0.018 + Math.random() * 0.025
    });
  }
  try {
    Object.defineProperty(window, 'snowParticles', { get: () => snowParticles, configurable: true });
    Object.defineProperty(window, 'groundSnow', { get: () => groundSnow, configurable: true });
  } catch {}

  function isSnowInteractiveActive() {
    const nonSnowModes = ['rain', 'overcast', 'partlyCloudy', 'clearDay', 'clearNight', 'overcastNight'];
    if (nonSnowModes.includes(currentWeatherMode)) return false;
    return isWinterMode || currentWeatherMode === 'snow';
  }

  // Prevent default context menu on desktop when snow is active (enables rolling snowballs)
  window.addEventListener('contextmenu', (e) => {
    if (isSnowInteractiveActive()) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      e.preventDefault();
    }
  });

  // Mouse DOWN: Left click destroys snowballs/snowmen or scoops snowball from bottom; Right click starts rolling snowball
  window.addEventListener('mousedown', (e) => {
    // LEFT CLICK: Always allow destroying existing snowmen/snowballs first (even near bottom snow bank or if weather changed)
    if (e.button === 0) {
      if (handleLeftClickDestroy(e.clientX, e.clientY)) {
        return;
      }
      if (!isSnowInteractiveActive()) return;

      if (e.clientX >= window.innerWidth - 170 && e.clientY >= window.innerHeight - 80) {
        if (typeof openChristmasDecorModal === 'function') {
          openChristmasDecorModal();
          return;
        }
      }

      // Check if clicking near bottom snow bank to scoop and throw a snowball
      const groundBaseY = canvas.height - TASKBAR_HEIGHT;
      const isTargetIgnored = e.target && e.target.closest && (e.target.closest('.system-bar') || e.target.closest('.wallpaper-modal-backdrop') || e.target.closest('.wallpaper-modal-card') || e.target.closest('.winter-settings-backdrop') || e.target.closest('.card-btn'));
      if (!isTargetIgnored && e.clientY >= groundBaseY - 65) {
        isLeftDraggingSnowball = true;
        activeRollingBall = {
          x: e.clientX,
          y: e.clientY,
          radius: 14,
          rollAngle: 0,
          distanceRolled: 0,
          isGrounded: false
        };
        return;
      }
      return;
    }

    if (!isSnowInteractiveActive()) return;

    // RIGHT CLICK: Start rolling a snowball!
    if (e.button === 2) {
      if (e.target && e.target.closest && (e.target.closest('.system-bar') || e.target.closest('.wallpaper-modal-backdrop') || e.target.closest('.wallpaper-modal-card') || e.target.closest('.winter-settings-backdrop'))) return;
      e.preventDefault();
      isRightMouseDown = true;

      const groundBaseY = canvas.height - TASKBAR_HEIGHT;
      const col = Math.max(0, Math.min(groundCols - 1, Math.floor(e.clientX / COL_WIDTH)));
      const groundSurfaceY = (groundSnow && col >= 0 && col < groundCols) ? (groundBaseY - groundSnow[col]) : groundBaseY;
      const initRadius = 12;

      // Check if initiated near ground
      const isNearGround = e.clientY >= groundSurfaceY - initRadius - 45;

      activeRollingBall = {
        x: e.clientX,
        y: isNearGround ? (groundSurfaceY - initRadius) : e.clientY,
        radius: initRadius,
        rollAngle: 0,
        distanceRolled: 0,
        isGrounded: isNearGround
      };
    }
  });

  // Mouse UP: Release right-click or left-drag to drop/place/throw the rolled snowball!
  window.addEventListener('mouseup', (e) => {
    if (!isSnowInteractiveActive()) return;
    if (e.button === 0 && isLeftDraggingSnowball && activeRollingBall) {
      isLeftDraggingSnowball = false;
      finalizeRollingBall(activeRollingBall, mouseVx, mouseVy);
      activeRollingBall = null;
      return;
    }
    if (e.button === 2 && isRightMouseDown && activeRollingBall) {
      isRightMouseDown = false;
      e.preventDefault();
      finalizeRollingBall(activeRollingBall, mouseVx, mouseVy);
      activeRollingBall = null;
    }
  });

  // Mouse MOVE: Rolling snowball growth, edge frost scratching & ground snow shoveling
  window.addEventListener('mousemove', (e) => {
    prevMouseX = mouseX;
    prevMouseY = mouseY;
    mouseX = e.clientX;
    mouseY = e.clientY;

    const now = performance.now();
    const dt = Math.max(8, now - lastMouseMoveTime);
    const curVx = ((mouseX - prevMouseX) / dt) * 16.6;
    const curVy = ((mouseY - prevMouseY) / dt) * 16.6;
    mouseVx = mouseVx * 0.35 + curVx * 0.65;
    mouseVy = mouseVy * 0.35 + curVy * 0.65;
    lastMouseMoveTime = now;

    if (!isSnowInteractiveActive()) return;

    if (typeof window.scratchEdgeFrost === 'function') {
      window.scratchEdgeFrost(mouseX, mouseY);
    }

    if (isLeftDraggingSnowball && activeRollingBall) {
      activeRollingBall.x = mouseX;
      activeRollingBall.y = mouseY;
    }

    const groundBaseY = canvas.height - TASKBAR_HEIGHT;

    // A. Rolling snowball physics: Grounded Rolling (NO levitation) vs Lifted (NO growth!)
    if (isRightMouseDown && activeRollingBall) {
      const dx = mouseX - prevMouseX;
      const dy = mouseY - prevMouseY;
      const moveDist = Math.hypot(dx, dy);

      const col = Math.max(0, Math.min(groundCols - 1, Math.floor(mouseX / COL_WIDTH)));
      const groundSurfaceY = (groundSnow && col >= 0 && col < groundCols) ? (groundBaseY - groundSnow[col]) : groundBaseY;
      const groundYTarget = groundSurfaceY - activeRollingBall.radius;

      // Dynamic grounding check:
      // If grounded, lifting occurs when user moves mouse noticeably above ground level
      if (activeRollingBall.isGrounded) {
        if (mouseY < groundYTarget - 45) {
          activeRollingBall.isGrounded = false; // LIFTED INTO AIR!
        }
      } else {
        // If in air, grounding occurs when bringing cursor back down to ground surface
        if (mouseY >= groundYTarget - 18) {
          activeRollingBall.isGrounded = true; // TOUCHED GROUND AGAIN!
        }
      }

      if (activeRollingBall.isGrounded) {
        // ANCHOR FIRMLY ON THE GROUND: bottom of ball touches snow surface, expands naturally upwards!
        activeRollingBall.x = mouseX;
        activeRollingBall.y = groundYTarget;

        if (moveDist > 0.5) {
          activeRollingBall.distanceRolled += moveDist;
          activeRollingBall.rollAngle += dx * 0.08;

          // Absorb ground snow while rolling on ground
          if (groundSnow && col >= 0 && col < groundCols && groundSnow[col] > 0.4) {
            const absorbed = Math.min(groundSnow[col], 2.2);
            groundSnow[col] -= absorbed;
            // Grow radius ONLY while rolling on ground!
            activeRollingBall.radius = Math.min(56, activeRollingBall.radius + absorbed * 0.40);
          }
        }
      } else {
        // LIFTED IN MID-AIR: follows cursor, STRICTLY NO GROWTH ("když ji pak zvednu ať už se nezvětšuje")!
        activeRollingBall.x = mouseX;
        activeRollingBall.y = mouseY;
        // ZERO snow absorption or radius change in mid-air!
      }
    }

    // B. Normal shoveling & crumbling away snow when moving cursor along taskbar and UI cards
    if (!isRightMouseDown && groundSnow) {
      const shovelRadius = currentShovelRadius || 75;
      if (mouseY >= groundBaseY - 85 && mouseY <= groundBaseY + TASKBAR_HEIGHT + 20) {
        const centerCol = Math.floor(mouseX / COL_WIDTH);
        const colRange = Math.ceil(shovelRadius / COL_WIDTH);
        const startCol = Math.max(0, centerCol - colRange);
        const endCol = Math.min(groundCols - 1, centerCol + colRange);

        let shoveledAny = false;
        for (let c = startCol; c <= endCol; c++) {
          const dist = Math.abs(c * COL_WIDTH - mouseX);
          if (dist <= shovelRadius) {
            const power = (1 - dist / shovelRadius) * 6.5;
            if (groundSnow[c] > 0) {
              shoveledAny = true;
              groundSnow[c] = Math.max(0, groundSnow[c] - power);
            }
          }
        }

        if (shoveledAny && snowPuffs.length < 50) {
          for (let k = 0; k < 3; k++) {
            snowPuffs.push({
              x: mouseX + (Math.random() - 0.5) * 24,
              y: groundBaseY - 5 + (Math.random() - 0.5) * 10,
              vx: (Math.random() - 0.5) * 5 + (mouseX - prevMouseX) * 0.3,
              vy: -2.0 - Math.random() * 4.0,
              radius: 1.2 + Math.random() * 2.0,
              opacity: 0.9,
              life: 0.9,
              decay: 0.04
            });
          }
        }
      }

      // Shovel all window titlebars AND desktop UI cards (Hlasitost, Spotify, lišty, tlačítka - sníh se drolí a padá!)
      for (let ledge of activeWindowLedges) {
        if (!ledge.snow) continue;
        if (mouseY >= ledge.y - shovelRadius * 0.7 && mouseY <= ledge.y + 25 && mouseX >= ledge.x - 20 && mouseX <= ledge.x + ledge.w + 20) {
          const centerLCol = Math.floor((mouseX - ledge.x) / COL_WIDTH);
          const colRange = Math.ceil(shovelRadius / COL_WIDTH);
          const startCol = Math.max(0, centerLCol - colRange);
          const endCol = Math.min(ledge.cols - 1, centerLCol + colRange);

          let shoveledLedge = false;
          for (let c = startCol; c <= endCol; c++) {
            const dist = Math.abs((ledge.x + c * COL_WIDTH) - mouseX);
            if (dist <= shovelRadius) {
              const power = (1 - dist / shovelRadius) * 6.5;
              if (ledge.snow[c] > 0) {
                shoveledLedge = true;
                ledge.snow[c] = Math.max(0, ledge.snow[c] - power);
              }
            }
          }
          if (shoveledLedge && snowPuffs.length < 55) {
            // Sníh se drolí z detailů a padá dolů!
            for (let k = 0; k < 3; k++) {
              snowPuffs.push({
                x: mouseX + (Math.random() - 0.5) * 20,
                y: ledge.y - 4 + (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 4 + (mouseX - prevMouseX) * 0.25,
                vy: -1.5 - Math.random() * 3.5,
                radius: 1.2 + Math.random() * 2.0,
                opacity: 0.9,
                life: 0.85,
                decay: 0.045
              });
            }
            if (Math.random() < 0.35 && fallingSnowClusters.length < 80) {
              fallingSnowClusters.push({
                x: mouseX + (Math.random() - 0.5) * 15,
                y: ledge.y + 2,
                vx: (Math.random() - 0.5) * 2,
                vy: 0.8 + Math.random() * 1.5,
                mass: 1.6,
                radius: 2.2,
                opacity: 0.95
              });
            }
          }
        }
      }
    }

    // Push away falling flakes near cursor anywhere on screen
    for (let p of snowParticles) {
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 55) {
        const force = (1 - dist / 55) * 3.8;
        p.x += (dx / (dist || 1)) * force;
        p.y += (dy / (dist || 1)) * force;
      }
    }
  });

  let lastSnowFrameTime = 0;
  let snowSimTick = 0;

  function animate(now) {
    if (window.isGameSensorEcoActive) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setTimeout(() => { snowAnimId = requestAnimationFrame(animate); }, 1000);
      return;
    }
    const isAnyWeatherActive = isAutoWeatherEnabled || (currentWeatherMode && currentWeatherMode !== 'none');
    if (!isWinterMode && !isAnyWeatherActive) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      snowAnimId = null;
      return;
    }

    // FPS Free: Throttle canvas redraws to ~30 FPS on high refresh monitors (144Hz/240Hz)
    if (isFpsFree) {
      if (now && now - lastSnowFrameTime < 32.5) {
        snowAnimId = requestAnimationFrame(animate);
        return;
      }
      lastSnowFrameTime = now || performance.now();
    }
    snowSimTick++;

    try {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const groundBaseY = h - TASKBAR_HEIGHT; // Top edge of Windows taskbar
      const stepMultiplier = isFpsFree ? 2.0 : 1.0;

      // Atmospheric Weather Engines branching
      if (currentWeatherMode === 'rain') {
        drawRainEngine(ctx, w, h, groundBaseY, stepMultiplier);
        return;
      } else if (currentWeatherMode === 'overcast') {
        drawOvercastEngine(ctx, w, h, groundBaseY, stepMultiplier);
        return;
      } else if (currentWeatherMode === 'partlyCloudy') {
        drawPartlyCloudyEngine(ctx, w, h, groundBaseY, stepMultiplier);
        return;
      } else if (currentWeatherMode === 'clearDay') {
        drawClearDayEngine(ctx, w, h, groundBaseY, stepMultiplier);
        return;
      } else if (currentWeatherMode === 'clearNight') {
        drawClearNightEngine(ctx, w, h, groundBaseY, stepMultiplier);
        return;
      } else if (currentWeatherMode === 'overcastNight') {
        drawOvercastNightEngine(ctx, w, h, groundBaseY, stepMultiplier);
        return;
      }

    // Default 'snow' mode follows below:
    // 1. Update and draw falling flakes (capped at 140 in FPS Free mode)
    const flakeLimit = isFpsFree ? Math.min(snowParticles.length, 140) : snowParticles.length;
    for (let i = 0; i < flakeLimit; i++) {
      let p = snowParticles[i];
      p.swing += p.swingSpeed * stepMultiplier;
      p.x += (p.speedX + globalWindDrift + Math.sin(p.swing) * 0.65) * stepMultiplier;
      p.y += p.speedY * stepMultiplier;

      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const col = Math.floor(p.x / COL_WIDTH);
      const groundY = (col >= 0 && col < groundCols) ? (groundBaseY - groundSnow[col]) : groundBaseY;

      // Check if flake lands on any desktop card titlebar (75% land on GUI, 25% pass over for depth)
      let landedOnLedge = false;
      const isLedgeLandingFlake = (i % 4 !== 0);
      if (isLedgeLandingFlake) {
        for (let ledge of activeWindowLedges) {
          if (p.x >= ledge.x && p.x <= ledge.x + ledge.w) {
            const lCol = Math.floor((p.x - ledge.x) / COL_WIDTH);
            if (lCol >= 0 && lCol < ledge.cols && ledge.snow) {
              const ledgeY = ledge.y - ledge.snow[lCol];
              if (p.y >= ledgeY - 4 && p.y <= ledge.y + 16) {
                const maxL = getMaxLedgeSnow(lCol, ledge.cols);
                const nextVal = ledge.snow[lCol] + 2.1;
                if (nextVal > maxL) {
                  ledge.snow[lCol] = maxL;
                  const edgeIdx = (lCol < ledge.cols * 0.5) ? 0 : (ledge.cols - 1);
                  ledge.snow[edgeIdx] += (nextVal - maxL);
                } else {
                  ledge.snow[lCol] = nextVal;
                }
                if (lCol > 0) ledge.snow[lCol - 1] = Math.min(getMaxLedgeSnow(lCol - 1, ledge.cols), ledge.snow[lCol - 1] + 1.0);
                if (lCol < ledge.cols - 1) ledge.snow[lCol + 1] = Math.min(getMaxLedgeSnow(lCol + 1, ledge.cols), ledge.snow[lCol + 1] + 1.0);
                spawnSnowSplatter(p.x, ledgeY, p.radius, p.speedY);
                p.y = -10;
                p.x = Math.random() * w;
                landedOnLedge = true;
                break;
              }
            }
          }
        }
      }

      if (!landedOnLedge) {
        // Faster snow accumulation upon landing on bottom taskbar!
        if (p.y >= groundY) {
          if (col >= 0 && col < groundCols) {
            const maxG = getMaxGroundSnow(col);
            groundSnow[col] = Math.min(maxG, groundSnow[col] + 3.2);
            if (col > 0) groundSnow[col - 1] = Math.min(getMaxGroundSnow(col - 1), groundSnow[col - 1] + 1.4);
            if (col < groundCols - 1) groundSnow[col + 1] = Math.min(getMaxGroundSnow(col + 1), groundSnow[col + 1] + 1.4);
          }
          spawnSnowSplatter(p.x, groundY, p.radius, p.speedY);
          // Respawn flake at top
          p.y = -10;
          p.x = Math.random() * w;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(230, 248, 255, ${p.opacity})`;
      if (!isFpsFree && p.radius > 2) {
        ctx.shadowColor = 'rgba(140, 230, 255, 0.75)';
        ctx.shadowBlur = 5;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    }



    // 2. Physical snow simulation & avalanche spill-overs (run every 3 frames in FPS Free mode)
    if (!isFpsFree || (snowSimTick % 3 === 0)) {
      simulateSnowPhysics();
    }

    // 2a. Draw smooth organic accumulated ground snowbank (taskbar)
    drawSmoothSnowBank(ctx, groundBaseY, groundSnow, groundCols, 0, w, 75, false);

    // 2b. Draw smooth organic accumulated snow on all active open window ledges with frosted blending & 3D icicles
    for (let ledge of activeWindowLedges) {
      if (ledge.snow) {
        drawSmoothLedgeSnow(ctx, ledge);
      }
    }

    // 2b-2. Update and draw falling icicle water drips
    for (let i = icicleWaterDrips.length - 1; i >= 0; i--) {
      const dr = icicleWaterDrips[i];
      dr.y += dr.vy;
      dr.vy += 0.16; // gravity
      dr.life -= dr.decay;
      if (dr.life <= 0 || dr.y > groundBaseY) {
        icicleWaterDrips.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(dr.x, dr.y, dr.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(215, 245, 255, ${dr.alpha * dr.life})`;
      if (!isFpsFree) {
        ctx.shadowColor = 'rgba(140, 225, 255, 0.6)';
        ctx.shadowBlur = 3;
      }
      ctx.fill();
    }



    // 2c. Draw falling physical snow chunks (from avalanches, spill-overs, and moving windows)
    for (let cl of fallingSnowClusters) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        cl.x - cl.radius * 0.3, cl.y - cl.radius * 0.3, cl.radius * 0.1,
        cl.x, cl.y, cl.radius
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, 'rgba(240, 252, 255, 0.98)');
      grad.addColorStop(1, 'rgba(180, 225, 250, 0.88)');

      ctx.fillStyle = grad;
      if (!isFpsFree) {
        ctx.shadowColor = 'rgba(150, 230, 255, 0.8)';
        ctx.shadowBlur = 5;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.arc(cl.x, cl.y, cl.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Draw Placed Snowballs
    for (let ball of placedSnowballs) {
      drawSnowball(ctx, ball.x, ball.y, ball.radius, ball.rollAngle);
    }

    // 3b. Draw Falling Snowballs (falling through the air with real gravity)
    for (let fb of fallingSnowballs) {
      drawSnowball(ctx, fb.x, fb.y, fb.radius, fb.rollAngle);
    }

    // 4. Draw Active Rolling Snowball (currently held with right mouse button)
    if (activeRollingBall) {
      drawSnowball(ctx, activeRollingBall.x, activeRollingBall.y, activeRollingBall.radius, activeRollingBall.rollAngle);
    }

    // 5. Draw Snowmen (formed from 3 stacked snowballs)
    for (let sm of placedSnowmen) {
      drawSnowman(ctx, sm);
    }

    // 5b. Draw GUI Snow Splats (Realistický organický pleskanec sněhu na skle/kartách)
    for (let sIdx = guiSnowSplats.length - 1; sIdx >= 0; sIdx--) {
      const sp = guiSnowSplats[sIdx];
      sp.age++;

      // Advance drips downwards
      for (let drip of sp.drips) {
        if (drip.length < drip.maxLength) {
          drip.length += drip.speed;
        }
      }
      // Drift flecks slightly down
      for (let fl of sp.flecks) {
        fl.driftY += fl.driftSpeed;
      }

      // Smooth wash / melt fade-out in last 100 frames
      if (sp.age > sp.maxAge - 100) {
        sp.opacity = Math.max(0, (sp.maxAge - sp.age) / 100);
      }

      if (sp.age >= sp.maxAge || sp.opacity <= 0) {
        guiSnowSplats.splice(sIdx, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = sp.opacity;
      ctx.translate(sp.x, sp.y);

      // 1. Draw Organic Core Blotch using Quadratic Curves through midpoints (NO straight spoke lines!)
      const pts = sp.contour;
      if (pts && pts.length > 2) {
        ctx.beginPath();
        const p0 = pts[0];
        const pLast = pts[pts.length - 1];
        ctx.moveTo((p0.x + pLast.x) / 2, (p0.y + pLast.y) / 2);
        for (let i = 0; i < pts.length; i++) {
          const pCurr = pts[i];
          const pNext = pts[(i + 1) % pts.length];
          ctx.quadraticCurveTo(pCurr.x, pCurr.y, (pCurr.x + pNext.x) / 2, (pCurr.y + pNext.y) / 2);
        }
        ctx.closePath();

        // Slushy frost gradient
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, sp.radius);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.55, 'rgba(240, 248, 255, 0.92)');
        grad.addColorStop(0.82, 'rgba(215, 238, 255, 0.65)');
        grad.addColorStop(1, 'rgba(190, 225, 255, 0.12)');

        ctx.fillStyle = grad;
        if (!isFpsFree) {
          ctx.shadowColor = 'rgba(200, 235, 255, 0.6)';
          ctx.shadowBlur = 8;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }

      // 2. Draw Melting Drips (vertikální stékající kapky sněhové břečky dolů)
      for (let drip of sp.drips) {
        const tipX = drip.ox;
        const tipY = drip.oy + drip.length;

        ctx.beginPath();
        ctx.fillStyle = 'rgba(245, 250, 255, 0.88)';
        if (!isFpsFree) {
          ctx.shadowColor = 'rgba(180, 220, 255, 0.4)';
          ctx.shadowBlur = 4;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.moveTo(drip.ox - drip.width * 0.5, drip.oy);
        ctx.lineTo(drip.ox + drip.width * 0.5, drip.oy);
        ctx.quadraticCurveTo(tipX + drip.width * 0.6, tipY, tipX, tipY + drip.width * 0.8);
        ctx.quadraticCurveTo(tipX - drip.width * 0.6, tipY, drip.ox - drip.width * 0.5, drip.oy);
        ctx.closePath();
        ctx.fill();

        // Droplet bulb at tip
        ctx.beginPath();
        ctx.arc(tipX, tipY + drip.width * 0.6, drip.width * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Draw Independent Detached Slush Flecks (NO connecting spoke lines!)
      for (let fl of sp.flecks) {
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        if (!isFpsFree) {
          ctx.shadowColor = 'rgba(210, 240, 255, 0.5)';
          ctx.shadowBlur = 3;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.arc(fl.x, fl.y + fl.driftY, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 6. Draw flying snow puffs / particles
    for (let i = snowPuffs.length - 1; i >= 0; i--) {
      const pf = snowPuffs[i];
      pf.x += pf.vx;
      pf.y += pf.vy;
      pf.vy += 0.18; // gravity
      pf.life -= pf.decay;

      if (pf.life <= 0 || pf.y > h) {
        snowPuffs.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(pf.x, pf.y, pf.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 252, 255, ${pf.life * pf.opacity})`;
      if (!isFpsFree) {
        ctx.shadowColor = 'rgba(160, 240, 255, 0.9)';
        ctx.shadowBlur = 4;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    }

    // 6b. Draw sparkling frost dust from scratching edge frost
    for (let i = frostDust.length - 1; i >= 0; i--) {
      const fd = frostDust[i];
      fd.x += fd.vx;
      fd.y += fd.vy;
      fd.vy += 0.08;
      fd.opacity -= 0.018;

      if (fd.opacity <= 0 || fd.y > h) {
        frostDust.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(fd.x, fd.y, fd.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225, 248, 255, ${Math.max(0, fd.opacity).toFixed(2)})`;
      ctx.fill();
    }

    // 7. Draw tactile impact splatters / splashes ("rozplesknutí")
    for (let i = snowSplashes.length - 1; i >= 0; i--) {
      const sp = snowSplashes[i];
      sp.alpha -= sp.decay;
      if (sp.alpha <= 0) {
        snowSplashes.splice(i, 1);
        continue;
      }

      if (sp.type === 'ring') {
        sp.r += (sp.maxR - sp.r) * 0.35;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.45, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(235, 250, 255, ${sp.alpha})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      } else if (sp.type === 'droplet') {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.16; // gravity
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 252, 255, ${sp.alpha})`;
        if (!isFpsFree) {
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = 3;
        }
        ctx.fill();
      } else if (sp.type === 'mist') {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.r += 0.14;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 245, 255, ${sp.alpha * 0.45})`;
        ctx.fill();
      }
    }
  } catch (err) {
    console.error('[Main Animation Frame Error]', err);
  } finally {
    snowAnimId = requestAnimationFrame(animate);
  }
}

  window.startSnowAnimation = () => {
    if (!snowAnimId) {
      snowAnimId = requestAnimationFrame(animate);
    }
  };
}

// Draw a single 3D shaded glowing snowball
function drawSnowball(ctx, x, y, radius, rollAngle = 0) {
  ctx.save();
  const grad = ctx.createRadialGradient(
    x - radius * 0.35, y - radius * 0.35, radius * 0.1,
    x, y, radius
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, 'rgba(242, 252, 255, 0.98)');
  grad.addColorStop(0.75, 'rgba(205, 238, 255, 0.95)');
  grad.addColorStop(1, 'rgba(165, 215, 245, 0.90)');

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(130, 220, 255, 0.75)';
    ctx.shadowBlur = 8;
  } else {
    ctx.shadowBlur = 0;
  }
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

// Draw a complete Gorgeous 3D OLED Snowman (Contact shadows, cozy scarf, cute blush, 3D carrot, top hat with snow)
function drawSnowman(ctx, sm) {
  const x = sm.x;
  const by = sm.bottomY;
  const my = sm.midY;
  const hy = sm.headY;

  // 1. Soft Ambient Contact Shadow on Ground/Ledge
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, by + sm.rBottom - 2, sm.rBottom * 0.95, sm.rBottom * 0.28, 0, 0, Math.PI * 2);
  const groundShadowGrad = ctx.createRadialGradient(x, by + sm.rBottom - 2, 2, x, by + sm.rBottom - 2, sm.rBottom * 0.95);
  groundShadowGrad.addColorStop(0, 'rgba(8, 16, 28, 0.55)');
  groundShadowGrad.addColorStop(0.65, 'rgba(15, 30, 48, 0.28)');
  groundShadowGrad.addColorStop(1, 'rgba(15, 30, 48, 0)');
  ctx.fillStyle = groundShadowGrad;
  ctx.fill();
  ctx.restore();

  // 2. Natural Woody Twig Arms (behind body)
  ctx.save();
  ctx.strokeStyle = '#6d431d';
  ctx.lineWidth = Math.max(2, sm.rMiddle * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Left Arm with secondary twig fingers
  ctx.beginPath();
  ctx.moveTo(x - sm.rMiddle * 0.65, my - 2);
  ctx.lineTo(x - sm.rMiddle - 22, my - 16);
  ctx.lineTo(x - sm.rMiddle - 32, my - 13);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - sm.rMiddle - 20, my - 15);
  ctx.lineTo(x - sm.rMiddle - 28, my - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - sm.rMiddle - 24, my - 18);
  ctx.lineTo(x - sm.rMiddle - 34, my - 22);
  ctx.stroke();

  // Right Arm with secondary twig fingers (raised slightly in wave)
  ctx.beginPath();
  ctx.moveTo(x + sm.rMiddle * 0.65, my - 2);
  ctx.lineTo(x + sm.rMiddle + 22, my - 18);
  ctx.lineTo(x + sm.rMiddle + 34, my - 24);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + sm.rMiddle + 20, my - 17);
  ctx.lineTo(x + sm.rMiddle + 26, my - 29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + sm.rMiddle + 24, my - 19);
  ctx.lineTo(x + sm.rMiddle + 35, my - 15);
  ctx.stroke();
  ctx.restore();

  // 3. Draw the 3 Snow Balls (bottom to top) with Ambient Occlusion Shadows
  drawSnowball(ctx, x, by, sm.rBottom);

  // Occlusion shadow between bottom and middle
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, my + sm.rMiddle - 1, sm.rMiddle * 0.72, sm.rMiddle * 0.22, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(125, 185, 225, 0.38)';
  ctx.fill();
  ctx.restore();

  drawSnowball(ctx, x, my, sm.rMiddle);

  // Occlusion shadow between middle and head
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, hy + sm.rHead - 1, sm.rHead * 0.68, sm.rHead * 0.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(125, 185, 225, 0.38)';
  ctx.fill();
  ctx.restore();

  drawSnowball(ctx, x, hy, sm.rHead);

  // 4. Cozy Striped Winter Scarf around Neck
  const neckY = hy + sm.rHead * 0.68;
  const scarfW = sm.rHead * 1.05;
  const scarfH = sm.rHead * 0.38;

  ctx.save();
  // Main wrap around neck
  ctx.beginPath();
  ctx.ellipse(x, neckY, scarfW, scarfH, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d92638'; // Cozy Crimson Red
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(217, 38, 56, 0.45)';
    ctx.shadowBlur = 6;
  }
  ctx.fill();

  // Diagonal gold stripes on scarf wrap
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#f8cb43';
  ctx.lineWidth = 4;
  for (let sx = x - scarfW - 10; sx <= x + scarfW + 10; sx += 12) {
    ctx.beginPath();
    ctx.moveTo(sx, neckY - scarfH - 2);
    ctx.lineTo(sx + 10, neckY + scarfH + 2);
    ctx.stroke();
  }
  ctx.restore();

  // Scarf knot on the side
  const knotX = x + sm.rHead * 0.42;
  const knotY = neckY + 2;
  ctx.beginPath();
  ctx.arc(knotX, knotY, sm.rHead * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#b81d2d';
  ctx.fill();

  // Dangling scarf tail fluttering over chest
  const tailW = sm.rHead * 0.28;
  const tailH = sm.rMiddle * 0.95;
  ctx.beginPath();
  ctx.moveTo(knotX - tailW * 0.5, knotY);
  ctx.quadraticCurveTo(knotX - tailW * 0.2, knotY + tailH * 0.5, knotX - tailW * 0.3, knotY + tailH);
  ctx.lineTo(knotX + tailW * 0.7, knotY + tailH - 2);
  ctx.quadraticCurveTo(knotX + tailW * 0.6, knotY + tailH * 0.5, knotX + tailW * 0.5, knotY);
  ctx.closePath();
  ctx.fillStyle = '#d92638';
  ctx.fill();

  // Gold stripes on tail
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#f8cb43';
  ctx.lineWidth = 3.5;
  for (let sy = knotY + 6; sy < knotY + tailH; sy += 10) {
    ctx.beginPath();
    ctx.moveTo(knotX - 20, sy);
    ctx.lineTo(knotX + 25, sy - 2);
    ctx.stroke();
  }
  ctx.restore();

  // Fringed ends at bottom of scarf tail
  ctx.strokeStyle = '#f8cb43';
  ctx.lineWidth = 1.6;
  for (let fx = -4; fx <= 6; fx += 2.2) {
    ctx.beginPath();
    ctx.moveTo(knotX + fx, knotY + tailH - 2);
    ctx.lineTo(knotX + fx + (fx > 0 ? 1.5 : -1.5), knotY + tailH + 4.5);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Cute Blushing Cheeks
  ctx.save();
  const cheekOffset = sm.rHead * 0.48;
  const cheekY = hy + 3;
  const cheekR = sm.rHead * 0.24;

  const leftBlush = ctx.createRadialGradient(x - cheekOffset, cheekY, 1, x - cheekOffset, cheekY, cheekR);
  leftBlush.addColorStop(0, 'rgba(255, 115, 145, 0.45)');
  leftBlush.addColorStop(1, 'rgba(255, 115, 145, 0)');
  ctx.fillStyle = leftBlush;
  ctx.beginPath();
  ctx.arc(x - cheekOffset, cheekY, cheekR, 0, Math.PI * 2);
  ctx.fill();

  const rightBlush = ctx.createRadialGradient(x + cheekOffset, cheekY, 1, x + cheekOffset, cheekY, cheekR);
  rightBlush.addColorStop(0, 'rgba(255, 115, 145, 0.45)');
  rightBlush.addColorStop(1, 'rgba(255, 115, 145, 0)');
  ctx.fillStyle = rightBlush;
  ctx.beginPath();
  ctx.arc(x + cheekOffset, cheekY, cheekR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6. 3D Shaded Coal Buttons on Torso
  const btnOffsets = [-sm.rMiddle * 0.35, sm.rMiddle * 0.05, sm.rMiddle * 0.45];
  for (let dy of btnOffsets) {
    ctx.save();
    const bx = x - 2;
    const byBtn = my + dy;
    const bGrad = ctx.createRadialGradient(bx - 0.9, byBtn - 0.9, 0.5, bx, byBtn, 3.2);
    bGrad.addColorStop(0, '#424e64');
    bGrad.addColorStop(0.45, '#1e2430');
    bGrad.addColorStop(1, '#0b0f16');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(bx, byBtn, 3.0, 0, Math.PI * 2);
    ctx.fill();

    // Specular dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(bx - 0.8, byBtn - 0.8, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Face: Expressive Coal Eyes with Specular Sparkle
  const eyeOffset = sm.rHead * 0.32;
  const eyeY = hy - sm.rHead * 0.12;
  const eyeRadius = Math.max(2.2, sm.rHead * 0.12);

  for (let side of [-1, 1]) {
    const ex = x + side * eyeOffset;
    ctx.save();
    const eyeGrad = ctx.createRadialGradient(ex - 0.8, eyeY - 0.8, 0.4, ex, eyeY, eyeRadius);
    eyeGrad.addColorStop(0, '#3f4b5f');
    eyeGrad.addColorStop(0.5, '#19202c');
    eyeGrad.addColorStop(1, '#070a10');
    ctx.fillStyle = eyeGrad;
    ctx.beginPath();
    ctx.arc(ex, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Primary highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - eyeRadius * 0.35, eyeY - eyeRadius * 0.35, eyeRadius * 0.38, 0, Math.PI * 2);
    ctx.fill();

    // Secondary soft catchlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(ex + eyeRadius * 0.28, eyeY + eyeRadius * 0.28, eyeRadius * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. 3D Shaded Ribbed Carrot Nose
  ctx.save();
  const carrotBaseX = x;
  const carrotBaseY = hy + 2;
  const carrotLen = sm.rHead * 0.95 + 8;
  const carrotTipX = carrotBaseX + carrotLen;
  const carrotTipY = carrotBaseY + 2.5;

  ctx.beginPath();
  ctx.moveTo(carrotBaseX, carrotBaseY - 3.2);
  ctx.quadraticCurveTo(carrotBaseX + carrotLen * 0.4, carrotBaseY - 1, carrotTipX, carrotTipY);
  ctx.quadraticCurveTo(carrotBaseX + carrotLen * 0.4, carrotBaseY + 4, carrotBaseX, carrotBaseY + 3.8);
  ctx.closePath();

  const carrotGrad = ctx.createLinearGradient(carrotBaseX, carrotBaseY - 3, carrotBaseX, carrotBaseY + 4);
  carrotGrad.addColorStop(0, '#ffa238');
  carrotGrad.addColorStop(0.35, '#ff6e00');
  carrotGrad.addColorStop(1, '#c94200');
  ctx.fillStyle = carrotGrad;
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(255, 110, 0, 0.55)';
    ctx.shadowBlur = 6;
  }
  ctx.fill();

  // Subtle rib lines on carrot
  ctx.strokeStyle = 'rgba(180, 50, 0, 0.55)';
  ctx.lineWidth = 1.2;
  for (let rFrac of [0.25, 0.5, 0.75]) {
    const rx = carrotBaseX + carrotLen * rFrac;
    const ry = carrotBaseY + (carrotTipY - carrotBaseY) * rFrac;
    const rh = 3.2 * (1 - rFrac * 0.7);
    ctx.beginPath();
    ctx.moveTo(rx, ry - rh);
    ctx.lineTo(rx, ry + rh);
    ctx.stroke();
  }

  // Bright reflection crest on top edge of carrot
  ctx.strokeStyle = 'rgba(255, 225, 170, 0.85)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(carrotBaseX + 2, carrotBaseY - 1.8);
  ctx.lineTo(carrotBaseX + carrotLen * 0.7, carrotBaseY + 0.4);
  ctx.stroke();
  ctx.restore();

  // 9. Charming Coal Smile
  ctx.save();
  const smilePoints = [
    [-eyeOffset * 0.85, hy + sm.rHead * 0.38],
    [-eyeOffset * 0.45, hy + sm.rHead * 0.48],
    [0, hy + sm.rHead * 0.52],
    [eyeOffset * 0.45, hy + sm.rHead * 0.48],
    [eyeOffset * 0.85, hy + sm.rHead * 0.38]
  ];
  for (let pt of smilePoints) {
    const px = x + pt[0];
    const py = pt[1];
    const sGrad = ctx.createRadialGradient(px - 0.4, py - 0.4, 0.3, px, py, 1.6);
    sGrad.addColorStop(0, '#424e64');
    sGrad.addColorStop(1, '#0e131d');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.arc(px, py, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 10. Cyber Top Hat with 3D Depth, Cyan Silk Ribbon & Snow Dusting
  ctx.save();
  const hatBrimY = hy - sm.rHead + 3;
  const brimW = sm.rHead * 1.55;
  const brimH = 4.2;

  // Brim Drop Shadow onto forehead
  ctx.beginPath();
  ctx.ellipse(x, hatBrimY + 2, brimW * 0.9, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8, 16, 28, 0.45)';
  ctx.fill();

  // Hat Brim
  ctx.beginPath();
  ctx.ellipse(x, hatBrimY, brimW, brimH, 0, 0, Math.PI * 2);
  const brimGrad = ctx.createLinearGradient(x - brimW, hatBrimY, x + brimW, hatBrimY);
  brimGrad.addColorStop(0, '#101522');
  brimGrad.addColorStop(0.5, '#20293d');
  brimGrad.addColorStop(1, '#0c101a');
  ctx.fillStyle = brimGrad;
  ctx.fill();
  ctx.strokeStyle = '#2b364e';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Hat Crown Cylinder
  const crownW = sm.rHead * 1.12;
  const crownH = sm.rHead * 1.05;
  const crownLeft = x - crownW / 2;
  const crownTop = hatBrimY - crownH;

  const crownGrad = ctx.createLinearGradient(crownLeft, 0, crownLeft + crownW, 0);
  crownGrad.addColorStop(0, '#121826');
  crownGrad.addColorStop(0.35, '#26324a');
  crownGrad.addColorStop(0.85, '#172032');
  crownGrad.addColorStop(1, '#0b0f17');
  ctx.fillStyle = crownGrad;
  ctx.fillRect(crownLeft, crownTop, crownW, crownH);

  // Top Oval of Hat Crown
  ctx.beginPath();
  ctx.ellipse(x, crownTop, crownW / 2, 3.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#222d42';
  ctx.fill();

  // Cyber Cyan Glowing Silk Ribbon
  const ribbonH = 5.5;
  const ribbonY = hatBrimY - ribbonH - 0.5;
  ctx.fillStyle = '#00f0ff';
  if (!isFpsFree) {
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 9;
  }
  ctx.fillRect(crownLeft, ribbonY, crownW, ribbonH);

  // Gold buckle in center of ribbon
  ctx.fillStyle = '#ffcc00';
  ctx.shadowColor = '#ffaa00';
  ctx.shadowBlur = 4;
  ctx.fillRect(x - 3.5, ribbonY - 1, 7, ribbonH + 2);
  ctx.fillStyle = '#101522';
  ctx.shadowBlur = 0;
  ctx.fillRect(x - 1.5, ribbonY + 0.5, 3, ribbonH - 1);

  // Snow dusting on top of hat brim
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  if (!isFpsFree) {
    ctx.shadowColor = 'rgba(160, 230, 255, 0.75)';
    ctx.shadowBlur = 4;
  }
  ctx.beginPath();
  ctx.ellipse(x - crownW * 0.45, hatBrimY - 1.2, 5, 2, -0.15, 0, Math.PI * 2);
  ctx.ellipse(x + crownW * 0.45, hatBrimY - 1.2, 5, 2, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Snow patch on top of crown
  ctx.beginPath();
  ctx.ellipse(x - 2, crownTop - 1, crownW * 0.38, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Finalize a rolled snowball: drops into dynamic falling/thrown state or stacks onto existing ball
function finalizeRollingBall(ball, vx = 0, vy = 0) {
  const groundBaseY = window.innerHeight - TASKBAR_HEIGHT;
  const speed = Math.hypot(vx, vy);

  // If user threw with velocity ("když se s tou koulí rozmáchnu")
  if (speed > 4.5) {
    fallingSnowballs.push({
      x: ball.x,
      y: ball.y,
      radius: ball.radius,
      rollAngle: ball.rollAngle || 0,
      vx: Math.max(-26, Math.min(26, vx * 0.95)),
      vy: Math.max(-22, Math.min(26, vy * 0.95)),
      isThrown: true,
      birthTime: performance.now()
    });
    return;
  }

  // Check if placed directly on top of an existing ball
  let targetUnderBall = null;
  for (let other of placedSnowballs) {
    const xDist = Math.abs(other.x - ball.x);
    if (xDist <= (other.radius + ball.radius) * 0.75 && ball.y <= other.y) {
      if (!targetUnderBall || other.y < targetUnderBall.y) {
        targetUnderBall = other;
      }
    }
  }

  // If directly touching another ball (within 24px): stack onto it!
  if (targetUnderBall && Math.abs(ball.y - (targetUnderBall.y - targetUnderBall.radius - ball.radius)) < 24) {
    ball.x = targetUnderBall.x;
    ball.y = targetUnderBall.y - targetUnderBall.radius - ball.radius + 3;
    placedSnowballs.push(ball);
    checkSnowmanFormation();
    return;
  }

  // Check if placed gently directly touching ground (within 18px)
  const gCol = Math.max(0, Math.min(groundCols - 1, Math.floor(ball.x / COL_WIDTH)));
  const groundSurfaceY = (groundSnow && gCol >= 0 && gCol < groundCols) ? (groundBaseY - groundSnow[gCol]) : groundBaseY;
  if (Math.abs(ball.y - (groundSurfaceY - ball.radius)) < 18) {
    ball.y = groundSurfaceY - ball.radius;
    placedSnowballs.push(ball);
    checkSnowmanFormation();
    return;
  }

  // Released gently in mid-air: falls with natural gravity
  fallingSnowballs.push({
    x: ball.x,
    y: ball.y,
    radius: ball.radius,
    rollAngle: ball.rollAngle || 0,
    vy: Math.max(1.2, vy * 0.5 + 1.2),
    vx: Math.max(-4, Math.min(4, vx * 0.5)),
    isThrown: false,
    birthTime: performance.now()
  });
}

// Check if 3 snowballs are stacked on top of each other -> Morph into Snowman!
function checkSnowmanFormation() {
  if (placedSnowballs.length < 3) return;

  for (let i = 0; i < placedSnowballs.length; i++) {
    const b1 = placedSnowballs[i];
    for (let j = 0; j < placedSnowballs.length; j++) {
      if (i === j) continue;
      const b2 = placedSnowballs[j];

      // Is b2 directly on top of b1?
      const isB2OnB1 = Math.abs(b1.x - b2.x) <= (b1.radius + b2.radius) * 0.7 &&
                       b2.y < b1.y && (b1.y - b2.y) <= (b1.radius + b2.radius) * 1.3 &&
                       (b1.y - b2.y) >= (b1.radius + b2.radius) * 0.5;

      if (isB2OnB1) {
        for (let k = 0; k < placedSnowballs.length; k++) {
          if (k === i || k === j) continue;
          const b3 = placedSnowballs[k];

          // Is b3 directly on top of b2?
          const isB3OnB2 = Math.abs(b2.x - b3.x) <= (b2.radius + b3.radius) * 0.7 &&
                           b3.y < b2.y && (b2.y - b3.y) <= (b2.radius + b3.radius) * 1.3 &&
                           (b2.y - b3.y) >= (b2.radius + b3.radius) * 0.5;

          if (isB3OnB2) {
            // Found a 3-stack!
            const stack = [b1, b2, b3].sort((a, b) => b.y - a.y);
            const bottom = stack[0];
            const middle = stack[1];
            const top = stack[2];

            // Remove the 3 balls from placedSnowballs
            placedSnowballs = placedSnowballs.filter(b => b !== bottom && b !== middle && b !== top);

            // Create Snowman!
            const snowman = {
              x: Math.round((bottom.x + middle.x + top.x) / 3),
              bottomY: bottom.y,
              rBottom: Math.max(30, bottom.radius),
              rMiddle: Math.max(22, Math.min(middle.radius, bottom.radius * 0.85)),
              rHead: Math.max(15, Math.min(top.radius, middle.radius * 0.8)),
              id: Date.now() + Math.random()
            };

            snowman.midY = snowman.bottomY - snowman.rBottom - snowman.rMiddle + 4;
            snowman.headY = snowman.midY - snowman.rMiddle - snowman.rHead + 3;

            placedSnowmen.push(snowman);
            displayWinterToast('⛄ SNOWMAN CREATED! (Left-click to break)');
            return;
          }
        }
      }
    }
  }
}

// Left click destroys snowball or snowman (returns true if something was destroyed)
function handleLeftClickDestroy(clickX, clickY) {
  // 1. Check Snowmen first
  for (let i = placedSnowmen.length - 1; i >= 0; i--) {
    const sm = placedSnowmen[i];
    const topLimit = sm.headY - sm.rHead - 28; // including hat
    const bottomLimit = sm.bottomY + sm.rBottom + 8;
    const maxRadius = Math.max(sm.rBottom, sm.rMiddle, sm.rHead) + 16;

    if (Math.abs(clickX - sm.x) <= maxRadius && clickY >= topLimit && clickY <= bottomLimit) {
      placedSnowmen.splice(i, 1);
      for (let k = 0; k < 14 && snowPuffs.length < 70; k++) {
        snowPuffs.push({
          x: sm.x + (Math.random() - 0.5) * maxRadius,
          y: sm.midY + (Math.random() - 0.5) * 35,
          vx: (Math.random() - 0.5) * 6,
          vy: -1.5 - Math.random() * 4,
          radius: 1.5 + Math.random() * 2.5,
          opacity: 0.95,
          life: 1.0,
          decay: 0.04
        });
      }
      return true;
    }
  }

  // 2. Check standalone Snowballs
  for (let i = placedSnowballs.length - 1; i >= 0; i--) {
    const b = placedSnowballs[i];
    const dist = Math.hypot(clickX - b.x, clickY - b.y);
    if (dist <= b.radius + 10) {
      placedSnowballs.splice(i, 1);
      return true;
    }
  }
  return false;
}

function setWinterMode(active, showToast = true) {
  isWinterMode = !!active;
  window.isWinterMode = isWinterMode;
  if (window.api && window.api.setWinterMode) {
    window.api.setWinterMode(isWinterMode);
  }
  window.placedSnowballs = placedSnowballs;
  window.placedSnowmen = placedSnowmen;
  try {
    localStorage.setItem('clear_dark_winter_mode', isWinterMode ? 'true' : 'false');
  } catch {}

  const canvas = document.getElementById('winterSnowCanvas');
  const sfLeft = document.getElementById('winterSnowflakeLeft');
  const sfRight = document.getElementById('winterSnowflakeRight');
  const badge = document.getElementById('winterBadge');

  if (isWinterMode) {
    if (canvas) canvas.classList.add('active');
    if (sfLeft) {
      renderSnowflakeGrid(sfLeft);
      sfLeft.classList.add('active');
    }
    if (sfRight) {
      renderSnowflakeGrid(sfRight);
      sfRight.classList.add('active');
    }
    if (badge) badge.style.display = 'inline-block';
    if (window.updateChristmasCountdown) window.updateChristmasCountdown();
    if (window.renderFairyLights) window.renderFairyLights();
    if (window.startSnowAnimation) window.startSnowAnimation();
    if (window.renderEdgeFrostImmediate) window.renderEdgeFrostImmediate();
    if (showToast) displayWinterToast('❄ WINTER MODE ACTIVATED');
  } else {
    const isAnyWeatherActive = isAutoWeatherEnabled || (currentWeatherMode && currentWeatherMode !== 'none');
    if (isAnyWeatherActive) {
      if (canvas) canvas.classList.add('active');
      updateWeatherDotIcons();
      if (window.startSnowAnimation) window.startSnowAnimation();
    } else {
      if (canvas) canvas.classList.remove('active');
      if (sfLeft) sfLeft.classList.remove('active');
      if (sfRight) sfRight.classList.remove('active');
    }
    if (badge) badge.style.display = 'none';
    if (window.updateChristmasCountdown) window.updateChristmasCountdown();
    if (window.renderFairyLights) window.renderFairyLights();
    if (window.renderEdgeFrostImmediate) window.renderEdgeFrostImmediate();
    if (showToast) displayWinterToast('☀️ NORMAL MODE (Clean OLED Style)');
  }
}
window.setWinterMode = setWinterMode;
window.toggleWinterMode = () => setWinterMode(!isWinterMode, true);
window.finalizeRollingBall = finalizeRollingBall;
window.checkSnowmanFormation = checkSnowmanFormation;
window.handleLeftClickDestroy = handleLeftClickDestroy;
Object.defineProperty(window, 'placedSnowballs', { get: () => placedSnowballs, set: v => placedSnowballs = v });
Object.defineProperty(window, 'placedSnowmen', { get: () => placedSnowmen, set: v => placedSnowmen = v });
Object.defineProperty(window, 'isWinterMode', { get: () => isWinterMode, set: v => isWinterMode = v });

function displayWinterToast(msg) {
  // Popups disabled per user request: "a oddleej ty popup zpravy a taky at to nedava ty popupy"
  return;
}

function initSecretWinterButton() {
  const btn = document.getElementById('btnToggleIcons');
  const glyph = document.getElementById('iconToggleGlyph');
  if (!btn) return;

  // 1. Direct click on the 4-squares icon glyph triggers Winter Mode
  if (glyph) {
    glyph.addEventListener('click', (e) => {
      e.stopPropagation();
      setWinterMode(!isWinterMode, true);
    });
  }

  // 2. Right-click on the button triggers Winter Mode
  btn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWinterMode(!isWinterMode, true);
  });

  // 3. Double-click on the Ikony button opens Winter Settings Menu!
  btn.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    if (!isWinterMode) setWinterMode(true, true);
    if (window.openWinterSettings) window.openWinterSettings();
  });
}

// ==========================================================================
// 8. Cyber SFX Sound Synthesis Engine (Web Audio API - Zero External Dependencies)
// ==========================================================================
class CyberSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.enabled = true;
    this.lastRollSoundTime = 0;

    try {
      const saved = localStorage.getItem('clear_dark_sfx_enabled');
      if (saved !== null) {
        this.enabled = saved === 'true';
      }
    } catch {}
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      this.ctx = new AudioContextClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.26, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem('clear_dark_sfx_enabled', this.enabled ? 'true' : 'false');
    } catch {}
    if (this.enabled) {
      this.playChirp(880, 1400, 0.08, 'sine');
    }
    return this.enabled;
  }

  // 1. Tactile Holographic Tick (Coverflow navigation, card select)
  playTick(pitchOffset = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = Math.max(200, 950 + pitchOffset);
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.022);

    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.028);
  }

  // 2. View / Screen Transition Whoosh (Sci-fi sweep)
  playWhoosh() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.0, t);
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(220, t + 0.13);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.20, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    whiteNoise.start(t);
    whiteNoise.stop(t + 0.14);
  }

  // 3. Snowball Rolling Crunch (Textured muffled friction while dragging)
  playSnowRoll() {
    if (!this.enabled) return;
    const now = Date.now();
    if (now - this.lastRollSoundTime < 60) return;
    this.lastRollSoundTime = now;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.04);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.7;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450 + Math.random() * 150, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.10, t);
    gain.gain.exponentialRampToValueAtTime(0.005, t + 0.038);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(t);
    noise.stop(t + 0.04);
  }

  // 4. Snowball / Snowman Shatter (Crisp ice crack + glass/crystal shatter)
  playSnowShatter() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;

    // High frequency ice crackle
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.9;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, t);
    filter.frequency.linearRampToValueAtTime(700, t + 0.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(t);
    noise.stop(t + 0.22);

    // Resonant crystal ping
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2600, t);
    ping.frequency.exponentialRampToValueAtTime(1200, t + 0.18);

    pingGain.gain.setValueAtTime(0.18, t);
    pingGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    ping.connect(pingGain);
    pingGain.connect(this.masterGain);

    ping.start(t);
    ping.stop(t + 0.18);
  }

  // 5. Snowman Created Cyber Arpeggio (4-note triumphant chime)
  playSnowmanChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const startTime = ctx.currentTime;

    freqs.forEach((freq, idx) => {
      const noteTime = startTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0.18, noteTime);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(noteTime);
      osc.stop(noteTime + 0.36);
    });
  }

  // 6. Crystal Ice Chime (Winter Menu open & sparkle)
  playCrystalChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [1046.50, 1318.51, 1567.98, 2093.00]; // C6, E6, G6, C7
    const startTime = ctx.currentTime;
    freqs.forEach((freq, idx) => {
      const noteTime = startTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);
      gain.gain.setValueAtTime(0.14, noteTime);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.38);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(noteTime);
      osc.stop(noteTime + 0.40);
    });
  }

  // 7. Blizzard Howl & Polar Rush
  playBlizzardHowl() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dur = 1.4;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.8;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.5, t);
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.linearRampToValueAtTime(800, t + 0.5);
    filter.frequency.linearRampToValueAtTime(220, t + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(t);
    noise.stop(t + dur);
  }

  // 6. Generic Cyber Chirp (used for buttons, toggles, modes)
  playChirp(startFreq = 880, endFreq = 1320, duration = 0.08, type = 'sine') {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + duration);
  }

  // 7. Subtle UI Hover Pip
  playHover() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1050, t);
    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.012);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.014);
  }
}

const sfx = new CyberSoundEngine();
window.sfx = sfx;

function initCyberSFX() {
  const btn = document.getElementById('btnToggleSfx');
  const label = document.getElementById('sfxLabel');
  const waves = document.getElementById('sfxWavesPath');

  function updateBtnUI() {
    if (!btn) return;
    const isMuted = !sfx.enabled;
    btn.classList.toggle('sfx-muted', isMuted);
    if (label) label.textContent = isMuted ? 'MUTE' : 'SFX';
    if (waves) waves.style.display = isMuted ? 'none' : 'block';
    btn.title = isMuted ? 'Cyber SFX Audio (Muted - Click to enable)' : 'Cyber SFX Audio (Active - Click to mute)';
  }

  if (btn) {
    updateBtnUI();
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const enabled = sfx.toggle();
      updateBtnUI();
      displayWinterToast(enabled ? '🔊 CYBER SFX AUDIO ACTIVATED' : '🔇 CYBER SFX MUTED');
    });
  }

  // Delegated hover sound feedback on interactive elements
  document.addEventListener('mouseover', (e) => {
    if (e.target && e.target.closest && (
      e.target.closest('.sys-btn') ||
      e.target.closest('.branch-nav-btn') ||
      e.target.closest('.back-pill-btn') ||
      e.target.closest('.cf-card') ||
      e.target.closest('.sp-ctrl-btn') ||
      e.target.closest('.vol-btn') ||
      e.target.closest('.sp-queue-item') ||
      e.target.closest('.wp-thumb-card')
    )) {
      if (window.sfx) window.sfx.playHover();
    }
  }, { passive: true });
}

// ==========================================================================
// 9. Panoramic Cyber Audio Visualizer & Mini Spectrum Equalizer
// ==========================================================================
function initAudioVisualizer() {
  const canvas = document.getElementById('audioVisualizerCanvas');
  const miniContainer = document.getElementById('spMiniVisualizer');

  const MINI_BARS_COUNT = 18;
  const BARS_COUNT = 64;

  // 1. Build Mini OLED bars inside Spotify card
  if (miniContainer) {
    miniContainer.innerHTML = '';
    for (let i = 0; i < MINI_BARS_COUNT; i++) {
      const bar = document.createElement('div');
      bar.className = 'sp-mini-bar';
      miniContainer.appendChild(bar);
    }
  }

  const miniBars = miniContainer ? miniContainer.querySelectorAll('.sp-mini-bar') : [];
  if (!miniBars.length && !canvas) return;

  const ctx = canvas ? canvas.getContext('2d') : null;
  let width = 0;
  let height = 0;

  function resize() {
    if (!canvas) return;
    width = canvas.width = window.innerWidth;
    height = canvas.height = 96;
  }
  if (canvas) {
    resize();
    window.addEventListener('resize', resize);
  }

  // Audio spectrum smoothing state
  const currentFrequencies = new Float32Array(BARS_COUNT);
  const peakFrequencies = new Float32Array(BARS_COUNT);
  const peakDecay = new Float32Array(BARS_COUNT);

  // Visualizer particles
  const visualizerParticles = [];

  // Analyser buffer for real Web Audio / SFX
  const analyserData = new Uint8Array(64);

  function animate() {
    requestAnimationFrame(animate);

    // Read real Web Audio data if available
    let hasRealAudio = false;
    if (window.sfx && window.sfx.analyser) {
      window.sfx.analyser.getByteFrequencyData(analyserData);
      for (let i = 0; i < 64; i++) {
        if (analyserData[i] > 10) {
          hasRealAudio = true;
          break;
        }
      }
    }

    const nowSec = performance.now() * 0.001;
    const isAudioActive = isPlaying || hasRealAudio;

    // 128 BPM pulse rhythm
    const beatPhase = (nowSec * (128 / 60)) * Math.PI * 2;
    const kick = Math.pow(Math.max(0, Math.sin(beatPhase)), 6);
    const snare = Math.pow(Math.max(0, Math.sin(beatPhase + Math.PI)), 7);
    const hihat = Math.pow(Math.max(0, Math.sin(beatPhase * 2)), 4);

    // Update frequencies
    for (let i = 0; i < BARS_COUNT; i++) {
      let targetVal = 0;

      if (isAudioActive) {
        // Multi-frequency procedural profile
        const normIdx = i / BARS_COUNT; // 0 (low) to 1 (high)
        let baseEnergy = 0;

        if (normIdx < 0.25) {
          // Sub-bass & Bass
          baseEnergy = kick * 0.95 + Math.sin(nowSec * 5 + i * 0.3) * 0.3 + 0.35;
        } else if (normIdx < 0.65) {
          // Mid-range melodies & vocals
          baseEnergy = snare * 0.75 + Math.sin(nowSec * 7.5 + i * 0.4) * 0.4 + 0.3;
        } else {
          // High frequencies / Shimmer
          baseEnergy = hihat * 0.85 + Math.cos(nowSec * 11 - i * 0.5) * 0.3 + 0.25;
        }

        // Add real SFX analyser boost if present
        if (hasRealAudio) {
          const fftVal = (analyserData[i % analyserData.length] || 0) / 255;
          baseEnergy = Math.max(baseEnergy, fftVal * 1.3);
        }

        // Harmonic shimmer modulation
        const waveMod = Math.sin(nowSec * 3 + i * 0.22) * 0.2;
        targetVal = Math.min(1.0, Math.max(0.04, baseEnergy + waveMod));
      } else {
        // Decaying resting pulse when paused
        targetVal = 0.02 + Math.sin(nowSec * 2 + i * 0.15) * 0.015;
      }

      // Smooth interpolation (attack vs release)
      if (targetVal > currentFrequencies[i]) {
        currentFrequencies[i] += (targetVal - currentFrequencies[i]) * 0.38; // fast attack
      } else {
        currentFrequencies[i] += (targetVal - currentFrequencies[i]) * 0.14; // smooth decay
      }

      // Peaks tracking with gravity drop
      if (currentFrequencies[i] >= peakFrequencies[i]) {
        peakFrequencies[i] = currentFrequencies[i];
        peakDecay[i] = 0;
      } else {
        peakDecay[i] += 0.0018;
        peakFrequencies[i] = Math.max(0, peakFrequencies[i] - peakDecay[i]);
      }
    }

    // 2. Update Mini OLED bars inside Spotify card
    if (miniBars.length > 0) {
      for (let m = 0; m < miniBars.length; m++) {
        const mappedIdx = Math.floor((m / miniBars.length) * (BARS_COUNT * 0.75));
        const val = currentFrequencies[mappedIdx] || 0;
        const barH = isAudioActive ? Math.max(3, val * 19 + 2) : 2.5;
        miniBars[m].style.height = `${barH}px`;
        miniBars[m].classList.toggle('peaking', val > 0.78);
      }
    }

    // 3. Clear and draw panoramic canvas if present
    if (ctx) {
      ctx.clearRect(0, 0, width, height);

      // Spawn audio spark particles on heavy kick hits
      if (isAudioActive && kick > 0.82 && visualizerParticles.length < 40) {
        for (let k = 0; k < 2; k++) {
          const randBar = Math.floor(Math.random() * BARS_COUNT);
          const barX = (randBar / BARS_COUNT) * width;
          const barH = currentFrequencies[randBar] * (height - 18);
          visualizerParticles.push({
            x: barX + (Math.random() - 0.5) * 20,
            y: height - barH - 4,
            vx: (Math.random() - 0.5) * 2.5,
            vy: -1.2 - Math.random() * 2.5,
            radius: 1.0 + Math.random() * 1.8,
            alpha: 1.0,
            color: Math.random() > 0.5 ? '#1db954' : '#00f0ff'
          });
        }
      }

      // Draw panoramic 64 equalizer bars
      const barWidth = (width / BARS_COUNT) * 0.62;
      const step = width / BARS_COUNT;

      for (let i = 0; i < BARS_COUNT; i++) {
        const val = currentFrequencies[i];
        const barH = Math.max(3, val * (height - 20));
        const x = i * step + (step - barWidth) / 2;
        const y = height - barH;

        // Vertical neon gradient
        const grad = ctx.createLinearGradient(0, height, 0, y);
        grad.addColorStop(0, 'rgba(29, 185, 84, 0.15)');
        grad.addColorStop(0.4, 'rgba(29, 185, 84, 0.75)');
        grad.addColorStop(0.85, 'rgba(0, 240, 255, 0.90)');
        grad.addColorStop(1, '#ffffff');

        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(0, 240, 255, 0.55)';
        ctx.shadowBlur = val > 0.5 ? 8 : 2;

        // Draw rounded top bar
        ctx.beginPath();
        const r = Math.min(barWidth / 2, 3);
        ctx.moveTo(x, height);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + barWidth - r, y);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
        ctx.lineTo(x + barWidth, height);
        ctx.closePath();
        ctx.fill();

        // Draw peak dot cap
        const peakVal = peakFrequencies[i];
        const peakY = height - Math.max(4, peakVal * (height - 20)) - 3;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(x + barWidth / 2, peakY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw glowing crest spline wave across the screen
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height - currentFrequencies[0] * (height - 20));

      for (let i = 0; i < BARS_COUNT - 1; i++) {
        const x1 = i * step + step / 2;
        const y1 = height - currentFrequencies[i] * (height - 20);
        const x2 = (i + 1) * step + step / 2;
        const y2 = height - currentFrequencies[i + 1] * (height - 20);
        const xc = (x1 + x2) / 2;
        const yc = (y1 + y2) / 2;
        ctx.quadraticCurveTo(x1, y1, xc, yc);
      }

      ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 9;
      ctx.stroke();
      ctx.restore();

      // Draw visualizer spark particles
      for (let pIdx = visualizerParticles.length - 1; pIdx >= 0; pIdx--) {
        const pt = visualizerParticles[pIdx];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= 0.035;

        if (pt.alpha <= 0 || pt.y < 0) {
          visualizerParticles.splice(pIdx, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = pt.alpha;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  requestAnimationFrame(animate);
}


// ==========================================================================
// FOCUS MODE CONTROLLER (Tab, Countdown, Blocker & Desktop Cyber-Zen Theme)
// ==========================================================================
window.isFocusModeActive = false;

function initFocusMode() {
  const inputH = document.getElementById('focusInputHours');
  const inputM = document.getElementById('focusInputMinutes');
  const inputS = document.getElementById('focusInputSeconds');
  const presetBtns = document.querySelectorAll('.focus-preset-btn');
  const alwaysShowToggle = document.getElementById('focusAlwaysShowToggle');
  const btnToggleLock = document.getElementById('btnFocusToggleLock');
  const ctaIcon = document.getElementById('focusCtaIcon');
  const ctaText = document.getElementById('focusCtaText');
  const statusPill = document.getElementById('focusHubStatusPill');
  const countdownDisplay = document.getElementById('focusCountdownDisplay');
  const breakdownDisplay = document.getElementById('focusBreakdownDisplay');
  const ringCircle = document.getElementById('focusRingCircle');
  const homeBadge = document.getElementById('homeFocusBadge');
  const homeBadgeText = document.getElementById('homeFocusBadgeText');

  const CIRCUMFERENCE = 2 * Math.PI * 100; // 628.32
  let configuredTotalSec = 1500;

  const appChips = document.querySelectorAll('#focusAllowedAppsGrid .focus-app-chip');
  let allowedApps = ['comet', 'clipchamp', 'antigravity'];
  try {
    const savedApps = JSON.parse(localStorage.getItem('clear_dark_focus_allowed_apps') || 'null');
    if (Array.isArray(savedApps) && savedApps.length > 0) {
      allowedApps = savedApps;
      if (!localStorage.getItem('clear_dark_focus_ag_migrated')) {
        if (!allowedApps.includes('antigravity')) allowedApps.push('antigravity');
        localStorage.setItem('clear_dark_focus_allowed_apps', JSON.stringify(allowedApps));
        localStorage.setItem('clear_dark_focus_ag_migrated', '1');
      }
    } else {
      localStorage.setItem('clear_dark_focus_ag_migrated', '1');
    }
  } catch {}

  function syncAppChipsUI() {
    appChips.forEach(chip => {
      const k = chip.getAttribute('data-app-key');
      chip.classList.toggle('active', allowedApps.includes(k));
    });
    if (window.api && window.api.setFocusAllowedApps) {
      window.api.setFocusAllowedApps(allowedApps);
    }
  }
  syncAppChipsUI();

  appChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const k = chip.getAttribute('data-app-key');
      if (!k) return;
      if (allowedApps.includes(k)) {
        allowedApps = allowedApps.filter(x => x !== k);
      } else {
        allowedApps = [...allowedApps, k];
      }
      try { localStorage.setItem('clear_dark_focus_allowed_apps', JSON.stringify(allowedApps)); } catch {}
      syncAppChipsUI();
    });
  });

  function formatHMS(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = n => String(n).padStart(2, '0');
    return {
      hms: `${pad(h)}:${pad(m)}:${pad(s)}`,
      breakdown: `${h}h ${m}m ${s}s`
    };
  }

  function syncInputsFromSeconds(totalSec) {
    configuredTotalSec = Math.max(5, Math.min(43200, totalSec));
    const h = Math.floor(configuredTotalSec / 3600);
    const m = Math.floor((configuredTotalSec % 3600) / 60);
    const s = configuredTotalSec % 60;
    if (inputH) inputH.value = h;
    if (inputM) inputM.value = m;
    if (inputS) inputS.value = s;
    if (!window.isFocusModeActive) {
      const f = formatHMS(configuredTotalSec);
      if (countdownDisplay) countdownDisplay.textContent = f.hms;
      if (breakdownDisplay) breakdownDisplay.textContent = f.breakdown;
      if (ringCircle) ringCircle.style.strokeDashoffset = '0';
    }
  }

  function readSecondsFromInputs() {
    const h = Math.max(0, Math.min(12, parseInt(inputH?.value || '0', 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(inputM?.value || '0', 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(inputS?.value || '0', 10) || 0));
    return Math.max(5, h * 3600 + m * 60 + s);
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (window.isFocusModeActive) return;
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const sec = parseInt(btn.getAttribute('data-sec') || '1500', 10);
      syncInputsFromInputsOrPreset(sec);
    });
  });

  function syncInputsFromInputsOrPreset(sec) {
    syncInputsFromSeconds(sec);
  }

  [inputH, inputM, inputS].forEach(inp => {
    if (!inp) return;
    inp.addEventListener('mousedown', () => {
      if (window.isFocusModeActive) return;
      if (window.api && window.api.focusDesktopInput) {
        window.api.focusDesktopInput();
      }
      setTimeout(() => {
        inp.focus();
        inp.select();
      }, 35);
    });
    inp.addEventListener('focus', () => {
      if (!window.isFocusModeActive) inp.select();
    });
    inp.addEventListener('input', () => {
      if (window.isFocusModeActive) return;
      presetBtns.forEach(b => b.classList.remove('active'));
      configuredTotalSec = readSecondsFromInputs();
      const f = formatHMS(configuredTotalSec);
      if (countdownDisplay) countdownDisplay.textContent = f.hms;
      if (breakdownDisplay) breakdownDisplay.textContent = f.breakdown;
    });
    inp.addEventListener('blur', () => {
      if (!window.isFocusModeActive) syncInputsFromSeconds(readSecondsFromInputs());
    });
  });

  // Restore saved alwaysShow preference
  try {
    const savedAlways = localStorage.getItem('clear_dark_focus_always_show');
    if (alwaysShowToggle && savedAlways === 'true') {
      alwaysShowToggle.checked = true;
    }
  } catch {}

  if (alwaysShowToggle) {
    alwaysShowToggle.addEventListener('change', (e) => {
      const val = !!e.target.checked;
      try { localStorage.setItem('clear_dark_focus_always_show', String(val)); } catch {}
      if (window.api && window.api.setFocusAlwaysShow) {
        window.api.setFocusAlwaysShow(val);
      }
    });
  }

  function applyFocusUI(state) {
    if (!state) return;
    const active = !!state.active;
    window.isFocusModeActive = active;
    document.body.classList.toggle('focus-mode-active', active);

    if (active) {
      const f = formatHMS(state.remainingSec || 0);
      if (countdownDisplay) countdownDisplay.textContent = f.hms;
      if (breakdownDisplay) breakdownDisplay.textContent = `${f.breakdown} zbývá`;
      if (statusPill) statusPill.textContent = 'LOCK ACTIVE';
      if (ctaIcon) ctaIcon.textContent = '🔓';
      if (ctaText) ctaText.textContent = 'UNLOCK FOCUS';
      if (btnToggleLock) btnToggleLock.classList.add('locked');
      if (homeBadge) homeBadge.style.display = 'inline-flex';
      if (homeBadgeText) homeBadgeText.textContent = `FOCUS LOCK • ${f.hms}`;

      if (ringCircle) {
        const total = Math.max(1, state.totalSec || 1);
        const ratio = Math.max(0, Math.min(1, (state.remainingSec || 0) / total));
        ringCircle.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));
      }
    } else {
      const f = formatHMS(configuredTotalSec);
      if (countdownDisplay) countdownDisplay.textContent = f.hms;
      if (breakdownDisplay) breakdownDisplay.textContent = f.breakdown;
      if (statusPill) statusPill.textContent = 'READY TO LOCK';
      if (ctaIcon) ctaIcon.textContent = '🔒';
      if (ctaText) ctaText.textContent = 'LOCK & START FOCUS';
      if (btnToggleLock) btnToggleLock.classList.remove('locked');
      if (homeBadge) homeBadge.style.display = 'none';
      if (ringCircle) ringCircle.style.strokeDashoffset = '0';
    }
  }

  if (btnToggleLock) {
    btnToggleLock.addEventListener('click', async () => {
      if (!window.api) return;
      if (window.isFocusModeActive) {
        const res = await window.api.stopFocusMode();
        applyFocusUI(res);
      } else {
        const sec = readSecondsFromInputs();
        const alwaysShowPill = !!(alwaysShowToggle && alwaysShowToggle.checked);
        const res = await window.api.startFocusMode({ durationSec: sec, alwaysShowPill, allowedApps });
        applyFocusUI(res);
      }
    });
  }

  if (window.api) {
    if (window.api.onFocusState) {
      window.api.onFocusState((state) => applyFocusUI(state));
    }
    if (window.api.getFocusState) {
      window.api.getFocusState().then(applyFocusUI);
    }
  }

  syncInputsFromSeconds(1500);
}
