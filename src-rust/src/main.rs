#![windows_subsystem = "windows"]

mod game_sensor;
mod i18n;
mod steam;
mod weather;
mod win32;

use game_sensor::{GameSensor, GameSensorState};
use serde_json::{json, Value};
use std::borrow::Cow;
use std::collections::{HashMap, HashSet};
use std::fs;
use std::io::{Read, Write};
use std::net::TcpListener;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tao::dpi::{LogicalPosition, LogicalSize};
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy};
use tao::platform::windows::{WindowBuilderExtWindows, WindowExtWindows};
use tao::window::{Window, WindowBuilder};
use tray_icon::menu::{Menu, MenuEvent, MenuItem};
use tray_icon::{Icon, TrayIconBuilder};
use wry::{http::Response, WebView, WebViewBuilder};

#[derive(Debug, Clone)]
enum UserEvent {
    EmitMain { channel: String, payload: Value },
    EmitOverlay { channel: String, payload: Value },
    EmitPill { channel: String, payload: Value },
    EvalMain { js: String },
    FocusShowPill { show: bool, expanded: bool },
    PinDesktop,
    QuitApp,
}

struct SharedState {
    app_root: PathBuf,
    main_hwnd: isize,
    overlay_hwnd: isize,
    pill_hwnd: isize,
    winter_mode: bool,
    icicles_enabled: bool,
    edge_frost_enabled: bool,
    auto_weather_enabled: bool,
    weather_mode: String,
    user_coords: Option<weather::Coords>,
    latest_weather: Option<weather::WeatherPayload>,
    latest_spotify: Option<Value>,
    pending_spotify_cmds: Vec<Value>,
    game_sensor_state: GameSensorState,
    focus_active: bool,
    focus_end_ms: u64,
    focus_total_sec: u64,
    focus_always_show: bool,
    focus_allowed_keys: HashSet<String>,
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn find_app_root() -> PathBuf {
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            if dir.join("src").join("index.html").exists() {
                return dir.to_path_buf();
            }
            if let Some(p1) = dir.parent() {
                if p1.join("src").join("index.html").exists() {
                    return p1.to_path_buf();
                }
                if let Some(p2) = p1.parent() {
                    if p2.join("src").join("index.html").exists() {
                        return p2.to_path_buf();
                    }
                    if let Some(p3) = p2.parent() {
                        if p3.join("src").join("index.html").exists() {
                            return p3.to_path_buf();
                        }
                    }
                }
            }
        }
    }
    if let Ok(cwd) = std::env::current_dir() {
        if cwd.join("src").join("index.html").exists() {
            return cwd;
        }
        if let Some(p) = cwd.parent() {
            if p.join("src").join("index.html").exists() {
                return p.to_path_buf();
            }
        }
    }
    PathBuf::from(".")
}

fn mime_for_path(p: &Path) -> &'static str {
    match p.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase().as_str() {
        "html" => "text/html; charset=utf-8",
        "js" => "application/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "svg" => "image/svg+xml",
        "ico" => "image/x-icon",
        "mp3" => "audio/mpeg",
        "wav" => "audio/wav",
        _ => "application/octet-stream",
    }
}

fn serve_cd_protocol(app_root: &Path, uri: &str) -> Response<Cow<'static, [u8]>> {
    let clean = uri
        .trim_start_matches("cd://localhost")
        .trim_start_matches("http://cd.localhost")
        .split('?')
        .next()
        .unwrap_or("/src/index.html");
    let rel = clean.trim_start_matches('/');
    let rel = if rel.is_empty() { "src/index.html" } else { rel };
    let decoded = urlencoding::decode(rel).unwrap_or_else(|_| rel.into());
    let mut full = app_root.join(decoded.as_ref());
    if !full.exists() {
        full = app_root.join("src").join(decoded.as_ref());
    }
    if let Ok(bytes) = fs::read(&full) {
        Response::builder()
            .status(200)
            .header("Content-Type", mime_for_path(&full))
            .header("Access-Control-Allow-Origin", "*")
            .body(Cow::Owned(bytes))
            .unwrap()
    } else {
        Response::builder()
            .status(404)
            .body(Cow::Borrowed(b"Not Found" as &[u8]))
            .unwrap()
    }
}

const BRIDGE_INIT_SCRIPT: &str = r#"
(() => {
  if (window.api) return;
  const listeners = new Map();
  const pending = new Map();
  let nextId = 1;

  window.__cdResolve = (id, ok, result) => {
    const p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    if (ok) p.resolve(result);
    else p.reject(new Error(String(result || 'IPC error')));
  };

  window.__cdEmit = (channel, data) => {
    const cbs = listeners.get(channel);
    if (!cbs) return;
    cbs.forEach(cb => {
      try { cb(data); } catch (e) { console.error(e); }
    });
  };

  function invoke(method, args = {}) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      window.ipc.postMessage(JSON.stringify({ id, method, args }));
    });
  }

  function send(method, args = {}) {
    window.ipc.postMessage(JSON.stringify({ id: 0, method, args }));
  }

  function on(channel, cb) {
    if (!listeners.has(channel)) listeners.set(channel, []);
    listeners.get(channel).push(cb);
  }

  window.api = {
    launchApp: (appName) => invoke('launch-app', { appName }),
    installGame: (appId) => invoke('launch-app', { appName: 'steam://install/' + appId }),
    mediaControl: (action, extra) => invoke('media-control', { action, extra: extra || {} }),
    getMediaInfo: () => invoke('get-media-info'),
    toggleDesktopIcons: () => invoke('toggle-desktop-icons'),
    minimizeWindow: () => invoke('minimize-window'),
    toggleWindowMode: () => invoke('toggle-window-mode'),
    closeApp: () => invoke('close-app'),
    setWallpaper: () => invoke('set-wallpaper'),
    openWallpaperDialog: () => invoke('open-wallpaper-dialog'),
    saveAndSetWallpaper: (dataUrl) => invoke('save-and-set-wallpaper', { dataUrl }),
    getDownloadStatus: () => invoke('get-download-status'),
    getInstalledGames: () => invoke('get-installed-games'),
    getWindowLedges: () => invoke('get-window-ledges'),
    getGameSensorState: () => invoke('get-game-sensor-state'),
    onMediaUpdate: (cb) => on('media-update', cb),
    onSystemStats: (cb) => on('system-stats', cb),
    onRunningApps: (cb) => on('running-apps', cb),
    onWeatherUpdate: (cb) => on('weather-update', cb),
    onInstalledGamesUpdate: (cb) => on('installed-games-update', cb),
    onWindowLedgesUpdate: (cb) => on('window-ledges-update', cb),
    onOverlayCursorPos: (cb) => on('overlay-cursor-pos', cb),
    onGameSensorUpdate: (cb) => on('game-sensor-update', cb),
    setWinterMode: (active) => send('winter-mode-state', { active }),
    onWinterMode: (cb) => on('winter-mode-state', cb),
    setIciclesEnabled: (active) => send('icicles-state', { active }),
    onIciclesState: (cb) => on('icicles-state', cb),
    getIciclesEnabled: () => invoke('get-icicles-enabled'),
    setEdgeFrostEnabled: (active) => send('edge-frost-state', { active }),
    onEdgeFrostState: (cb) => on('edge-frost-state', cb),
    getEdgeFrostEnabled: () => invoke('get-edge-frost-enabled'),
    sendSnowSplat: (data) => send('snow-splat-relay', { data }),
    onSnowSplat: (cb) => on('snow-splat', cb),
    onThermalState: (cb) => on('thermal-state', cb),
    setWeatherMode: (mode) => send('weather-mode-change', { mode }),
    onWeatherMode: (cb) => on('weather-mode-change', cb),
    getWeatherMode: () => invoke('get-weather-mode'),
    setAutoWeatherEnabled: (active) => send('auto-weather-state', { active }),
    onAutoWeatherState: (cb) => on('auto-weather-state', cb),
    getAutoWeatherEnabled: () => invoke('get-auto-weather-enabled'),
    sendUserLocation: (coords) => send('update-user-location', { coords }),
    refreshWeather: () => send('refresh-weather'),
    startFocusMode: (opts) => invoke('focus-start', opts || {}),
    stopFocusMode: () => invoke('focus-stop'),
    getFocusState: () => invoke('focus-get-state'),
    setFocusAlwaysShow: (val) => send('focus-set-always-show', { val }),
    setFocusAllowedApps: (apps) => send('focus-set-allowed', { apps }),
    onFocusState: (cb) => on('focus-state-update', cb),
    onFocusBlockedNotice: (cb) => on('focus-blocked-notice', cb),
    setFocusPillExpanded: (expanded) => send('focus-pill-expanded', { expanded }),
    focusDesktopInput: () => send('focus-desktop-input'),
    completeFirstRunSetup: (lang) => invoke('complete-first-run-setup', { lang }),
    translateTexts: (targetLang, texts) => invoke('translate-texts', { targetLang, texts }),
    loadI18nCache: (lang) => invoke('load-i18n-cache', { lang }),
    saveI18nCache: (lang, dict) => invoke('save-i18n-cache', { lang, dict })
  };
})();
"#;

fn emit_focus_state(state: &Arc<Mutex<SharedState>>, proxy: &EventLoopProxy<UserEvent>) {
    let payload = {
        let s = state.lock().unwrap();
        let rem = if s.focus_active {
            let now = now_ms();
            if s.focus_end_ms > now {
                (s.focus_end_ms - now + 999) / 1000
            } else {
                0
            }
        } else {
            0
        };
        json!({
            "active": s.focus_active,
            "remainingSec": rem,
            "totalSec": s.focus_total_sec,
            "alwaysShow": s.focus_always_show
        })
    };
    let _ = proxy.send_event(UserEvent::EmitMain {
        channel: "focus-state-update".into(),
        payload: payload.clone(),
    });
    let _ = proxy.send_event(UserEvent::EmitPill {
        channel: "focus-state-update".into(),
        payload,
    });
}

fn blocked_exes_for_keys(allowed: &HashSet<String>) -> HashSet<String> {
    let mut blocked = HashSet::new();
    let cats: &[(&str, &[&str])] = &[
        ("antigravity", &["antigravity.exe"]),
        ("discord", &["discord.exe"]),
        ("spotify", &["spotify.exe"]),
        ("browsers", &["chrome.exe", "msedge.exe", "firefox.exe", "opera.exe", "opera_gx.exe", "brave.exe", "vivaldi.exe"]),
        ("games", &[
            "steam.exe", "steamwebhelper.exe", "epicgameslauncher.exe", "epicwebhelper.exe",
            "riotclientservices.exe", "valorant.exe", "valorant-win64-shipping.exe", "leagueclient.exe",
            "battle.net.exe", "eadesktop.exe", "ubisoftconnect.exe",
            "cs2.exe", "csgo.exe", "forzahorizon5.exe", "forzahorizon4.exe", "rocketleague.exe",
            "eurotrucks2.exe", "dirtrally.exe", "dirtrally2.exe", "cyberpunk2077.exe", "witcher3.exe",
            "gta5.exe", "gtav.exe", "playgtav.exe", "minecraft.windows.exe", "minecraftlauncher.exe",
            "robloxplayerbeta.exe", "robloxstudiobeta.exe", "among us.exe", "raft.exe",
            "borderlands2.exe", "thehuntercotw_f.exe", "acs.exe", "oblivity.exe", "geometrydash.exe",
            "worldoftanks.exe", "worldofwarships.exe", "fortniteclient-win64-shipping.exe",
            "r5apex.exe", "tslgame.exe", "eldenring.exe", "helldivers2.exe"
        ]),
    ];
    for &(cat, exes) in cats {
        if !allowed.contains(cat) {
            for &e in exes {
                blocked.insert(e.to_string());
            }
        }
    }
    blocked.insert("telegram.exe".to_string());
    blocked.insert("whatsapp.exe".to_string());
    blocked
}

fn handle_ipc_message(
    raw: &str,
    state: Arc<Mutex<SharedState>>,
    proxy: EventLoopProxy<UserEvent>,
) {
    let Ok(msg) = serde_json::from_str::<Value>(raw) else { return; };
    let id = msg["id"].as_u64().unwrap_or(0);
    let method = msg["method"].as_str().unwrap_or("").to_string();
    let args = msg["args"].clone();

    std::thread::spawn(move || {
        let res: Value = match method.as_str() {
            "launch-app" => {
                let app_name = args["appName"].as_str().unwrap_or("");
                if !app_name.is_empty() {
                    win32::open_shell(app_name);
                    json!({ "success": true, "app": app_name })
                } else {
                    json!({ "success": false })
                }
            }
            "media-control" => {
                let action = args["action"].as_str().unwrap_or("");
                win32::send_media_key(action);
                {
                    let mut s = state.lock().unwrap();
                    s.pending_spotify_cmds.push(json!({ "action": action }));
                }
                json!({ "success": true, "action": action })
            }
            "get-media-info" => {
                let s = state.lock().unwrap();
                s.latest_spotify.clone().unwrap_or_else(|| json!({ "hasMedia": false }))
            }
            "toggle-desktop-icons" => {
                win32::toggle_desktop_icons();
                json!({ "success": true })
            }
            "minimize-window" | "toggle-window-mode" => json!({ "success": true }),
            "close-app" => {
                let _ = proxy.send_event(UserEvent::QuitApp);
                json!({ "success": true })
            }
            "get-download-status" => serde_json::to_value(steam::get_download_status()).unwrap_or(json!({})),
            "get-installed-games" => serde_json::to_value(steam::get_installed_games()).unwrap_or(json!([])),
            "get-window-ledges" => serde_json::to_value(win32::get_window_ledges()).unwrap_or(json!([])),
            "get-game-sensor-state" => {
                let s = state.lock().unwrap();
                serde_json::to_value(&s.game_sensor_state).unwrap_or(json!({}))
            }
            "open-wallpaper-dialog" => {
                if let Some(path) = rfd::FileDialog::new()
                    .add_filter("Images", &["png", "jpg", "jpeg", "webp", "bmp"])
                    .pick_file()
                {
                    if let Ok(bytes) = fs::read(&path) {
                        use std::fmt::Write;
                        let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("png").to_lowercase();
                        let mime = if ext == "png" { "image/png" } else if ext == "webp" { "image/webp" } else { "image/jpeg" };
                        let b64 = base64_encode(&bytes);
                        let mut data_url = String::with_capacity(b64.len() + 32);
                        let _ = write!(&mut data_url, "data:{};base64,{}", mime, b64);
                        json!({
                            "success": true,
                            "filePath": path.to_string_lossy(),
                            "fileName": path.file_name().and_then(|n| n.to_str()).unwrap_or("wallpaper"),
                            "dataUrl": data_url
                        })
                    } else {
                        json!({ "success": false })
                    }
                } else {
                    json!({ "success": false, "canceled": true })
                }
            }
            "set-wallpaper" => {
                let wp = {
                    let s = state.lock().unwrap();
                    s.app_root.join("assets").join("wallpaper.png")
                };
                let ok = win32::set_wallpaper(&wp);
                json!({ "success": ok })
            }
            "save-and-set-wallpaper" => {
                if let Some(data_url) = args["dataUrl"].as_str() {
                    if let Some((_, b64)) = data_url.split_once("base64,") {
                        if let Some(bytes) = base64_decode(b64) {
                            let wp = {
                                let s = state.lock().unwrap();
                                s.app_root.join("assets").join("custom_wallpaper.png")
                            };
                            if fs::write(&wp, bytes).is_ok() {
                                let ok = win32::set_wallpaper(&wp);
                                json!({ "success": ok })
                            } else {
                                json!({ "success": false })
                            }
                        } else {
                            json!({ "success": false })
                        }
                    } else {
                        json!({ "success": false })
                    }
                } else {
                    json!({ "success": false })
                }
            }
            "winter-mode-state" => {
                let active = args["active"].as_bool().unwrap_or(false);
                state.lock().unwrap().winter_mode = active;
                let _ = proxy.send_event(UserEvent::EmitOverlay {
                    channel: "winter-mode-state".into(),
                    payload: json!(active),
                });
                Value::Null
            }
            "icicles-state" => {
                let active = args["active"].as_bool().unwrap_or(true);
                state.lock().unwrap().icicles_enabled = active;
                let _ = proxy.send_event(UserEvent::EmitOverlay {
                    channel: "icicles-state".into(),
                    payload: json!(active),
                });
                Value::Null
            }
            "get-icicles-enabled" => json!(state.lock().unwrap().icicles_enabled),
            "edge-frost-state" => {
                let active = args["active"].as_bool().unwrap_or(true);
                state.lock().unwrap().edge_frost_enabled = active;
                let _ = proxy.send_event(UserEvent::EmitMain {
                    channel: "edge-frost-state".into(),
                    payload: json!(active),
                });
                Value::Null
            }
            "get-edge-frost-enabled" => json!(state.lock().unwrap().edge_frost_enabled),
            "snow-splat-relay" => {
                let _ = proxy.send_event(UserEvent::EmitOverlay {
                    channel: "snow-splat".into(),
                    payload: args["data"].clone(),
                });
                Value::Null
            }
            "weather-mode-change" => {
                let mode = args["mode"].as_str().unwrap_or("snow").to_string();
                state.lock().unwrap().weather_mode = mode.clone();
                let _ = proxy.send_event(UserEvent::EmitOverlay {
                    channel: "weather-mode-change".into(),
                    payload: json!(mode),
                });
                Value::Null
            }
            "get-weather-mode" => json!(state.lock().unwrap().weather_mode),
            "auto-weather-state" => {
                let active = args["active"].as_bool().unwrap_or(true);
                state.lock().unwrap().auto_weather_enabled = active;
                Value::Null
            }
            "get-auto-weather-enabled" => json!(state.lock().unwrap().auto_weather_enabled),
            "update-user-location" => {
                if let (Some(lat), Some(lon)) = (args["coords"]["lat"].as_f64(), args["coords"]["lon"].as_f64()) {
                    let city = args["coords"]["city"].as_str().map(|s| s.to_string());
                    let coords = weather::Coords { lat, lon, city };
                    {
                        state.lock().unwrap().user_coords = Some(coords.clone());
                    }
                    if let Some(w) = weather::fetch_weather(Some(coords), state.lock().unwrap().auto_weather_enabled) {
                        state.lock().unwrap().latest_weather = Some(w.clone());
                        let _ = proxy.send_event(UserEvent::EmitMain {
                            channel: "weather-update".into(),
                            payload: serde_json::to_value(&w).unwrap_or(Value::Null),
                        });
                    }
                }
                Value::Null
            }
            "refresh-weather" => {
                {
                    state.lock().unwrap().user_coords = None;
                }
                let is_auto = state.lock().unwrap().auto_weather_enabled;
                if let Some(w) = weather::fetch_weather(None, is_auto) {
                    let mut s = state.lock().unwrap();
                    s.user_coords = w.coords.clone();
                    s.latest_weather = Some(w.clone());
                    let _ = proxy.send_event(UserEvent::EmitMain {
                        channel: "weather-update".into(),
                        payload: serde_json::to_value(&w).unwrap_or(Value::Null),
                    });
                }
                Value::Null
            }
            "focus-start" => {
                let total_sec = args["totalSec"].as_u64().unwrap_or(1500).clamp(5, 43200);
                let always_show = args["alwaysShow"].as_bool().unwrap_or(false);
                {
                    let mut s = state.lock().unwrap();
                    s.focus_active = true;
                    s.focus_total_sec = total_sec;
                    s.focus_end_ms = now_ms() + total_sec * 1000;
                    s.focus_always_show = always_show;
                }
                win32::open_shell("ms-clipchamp:");
                let _ = proxy.send_event(UserEvent::FocusShowPill { show: true, expanded: always_show });
                emit_focus_state(&state, &proxy);
                json!({ "success": true })
            }
            "focus-stop" => {
                {
                    let mut s = state.lock().unwrap();
                    s.focus_active = false;
                    s.focus_end_ms = 0;
                }
                let _ = proxy.send_event(UserEvent::FocusShowPill { show: false, expanded: false });
                emit_focus_state(&state, &proxy);
                json!({ "success": true })
            }
            "focus-get-state" => {
                let s = state.lock().unwrap();
                let rem = if s.focus_active {
                    let now = now_ms();
                    if s.focus_end_ms > now { (s.focus_end_ms - now + 999) / 1000 } else { 0 }
                } else { 0 };
                json!({
                    "active": s.focus_active,
                    "remainingSec": rem,
                    "totalSec": s.focus_total_sec,
                    "alwaysShow": s.focus_always_show
                })
            }
            "focus-set-always-show" => {
                let val = args["val"].as_bool().unwrap_or(false);
                state.lock().unwrap().focus_always_show = val;
                emit_focus_state(&state, &proxy);
                Value::Null
            }
            "focus-set-allowed" => {
                if let Some(arr) = args["apps"].as_array() {
                    let mut set = HashSet::new();
                    for item in arr {
                        if let Some(k) = item.as_str() {
                            set.insert(k.to_string());
                        }
                    }
                    state.lock().unwrap().focus_allowed_keys = set;
                }
                Value::Null
            }
            "focus-pill-expanded" => {
                let expanded = args["expanded"].as_bool().unwrap_or(false);
                let _ = proxy.send_event(UserEvent::FocusShowPill { show: true, expanded });
                Value::Null
            }
            "focus-desktop-input" => {
                let hwnd = state.lock().unwrap().main_hwnd;
                win32::focus_desktop_input(hwnd);
                Value::Null
            }
            "complete-first-run-setup" => {
                if let Ok(exe) = std::env::current_exe() {
                    win32::register_autostart(&exe);
                }
                let hwnd = state.lock().unwrap().main_hwnd;
                win32::pin_to_desktop(hwnd, false);
                json!({ "success": true, "autoStart": true, "alwaysBackground": true })
            }
            "translate-texts" => {
                let lang = args["targetLang"].as_str().unwrap_or("en");
                let texts: Vec<String> = args["texts"]
                    .as_array()
                    .map(|a| a.iter().filter_map(|v| v.as_str().map(|s| s.to_string())).collect())
                    .unwrap_or_default();
                serde_json::to_value(i18n::translate_texts(lang, &texts)).unwrap_or(json!({}))
            }
            "load-i18n-cache" => {
                let lang = args["lang"].as_str().unwrap_or("en");
                serde_json::to_value(i18n::load_cache(lang)).unwrap_or(json!({}))
            }
            "save-i18n-cache" => {
                let lang = args["lang"].as_str().unwrap_or("en");
                let dict: HashMap<String, String> = serde_json::from_value(args["dict"].clone()).unwrap_or_default();
                json!(i18n::save_cache(lang, &dict))
            }
            _ => json!({ "error": "Unknown IPC method" }),
        };

        if id > 0 {
            let js = format!(
                "window.__cdResolve && window.__cdResolve({}, true, {});",
                id,
                serde_json::to_string(&res).unwrap_or_else(|_| "null".into())
            );
            let _ = proxy.send_event(UserEvent::EvalMain { js });
        }
    });
}

fn base64_encode(input: &[u8]) -> String {
    const TABLE: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity((input.len() + 2) / 3 * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 63) as usize] as char);
        out.push(TABLE[((n >> 12) & 63) as usize] as char);
        out.push(if chunk.len() > 1 { TABLE[((n >> 6) & 63) as usize] as char } else { '=' });
        out.push(if chunk.len() > 2 { TABLE[(n & 63) as usize] as char } else { '=' });
    }
    out
}

fn base64_decode(input: &str) -> Option<Vec<u8>> {
    fn val(c: u8) -> Option<u32> {
        match c {
            b'A'..=b'Z' => Some((c - b'A') as u32),
            b'a'..=b'z' => Some((c - b'a' + 26) as u32),
            b'0'..=b'9' => Some((c - b'0' + 52) as u32),
            b'+' => Some(62),
            b'/' => Some(63),
            _ => None,
        }
    }
    let clean: Vec<u8> = input.bytes().filter(|b| !b.is_ascii_whitespace()).collect();
    let mut out = Vec::with_capacity(clean.len() * 3 / 4);
    for chunk in clean.chunks(4) {
        if chunk.len() < 4 { break; }
        let a = val(chunk[0])?;
        let b = val(chunk[1])?;
        let c = if chunk[2] != b'=' { val(chunk[2])? } else { 0 };
        let d = if chunk[3] != b'=' { val(chunk[3])? } else { 0 };
        let n = (a << 18) | (b << 12) | (c << 6) | d;
        out.push(((n >> 16) & 0xFF) as u8);
        if chunk[2] != b'=' { out.push(((n >> 8) & 0xFF) as u8); }
        if chunk[3] != b'=' { out.push((n & 0xFF) as u8); }
    }
    Some(out)
}

fn start_spotify_http_bridge(state: Arc<Mutex<SharedState>>, proxy: EventLoopProxy<UserEvent>) {
    std::thread::spawn(move || {
        let Ok(listener) = TcpListener::bind("127.0.0.1:45789") else { return; };
        for mut stream in listener.incoming().flatten() {
            let mut buf = [0u8; 65536];
            let n = stream.read(&mut buf).unwrap_or(0);
            if n == 0 { continue; }
            let req = String::from_utf8_lossy(&buf[..n]);
            let first_line = req.lines().next().unwrap_or("");
            if first_line.starts_with("POST /spotify-state") {
                if let Some((_, body)) = req.split_once("\r\n\r\n") {
                    if let Ok(data) = serde_json::from_str::<Value>(body.trim_end_matches('\0')) {
                        state.lock().unwrap().latest_spotify = Some(data.clone());
                        let _ = proxy.send_event(UserEvent::EmitMain {
                            channel: "media-update".into(),
                            payload: data,
                        });
                    }
                }
                let _ = stream.write_all(b"HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\nContent-Type: application/json\r\n\r\n{\"status\":\"ok\"}");
            } else if first_line.starts_with("GET /spotify-command") {
                let cmd = {
                    let mut s = state.lock().unwrap();
                    if s.pending_spotify_cmds.is_empty() {
                        "{}".to_string()
                    } else {
                        serde_json::to_string(&s.pending_spotify_cmds.remove(0)).unwrap_or_else(|_| "{}".into())
                    }
                };
                let resp = format!("HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\nContent-Type: application/json\r\n\r\n{}", cmd);
                let _ = stream.write_all(resp.as_bytes());
            } else if first_line.starts_with("GET /game-sensor") {
                let gs = serde_json::to_string(&state.lock().unwrap().game_sensor_state).unwrap_or_else(|_| "{}".into());
                let resp = format!("HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\nContent-Type: application/json\r\n\r\n{}", gs);
                let _ = stream.write_all(resp.as_bytes());
            } else {
                let _ = stream.write_all(b"HTTP/1.1 204 No Content\r\nAccess-Control-Allow-Origin: *\r\n\r\n");
            }
        }
    });
}

fn start_background_loops(state: Arc<Mutex<SharedState>>, proxy: EventLoopProxy<UserEvent>) {
    // 1. Game Sensor + System Stats + Focus Blocker + Watchdog (every 1.5s)
    let st1 = state.clone();
    let px1 = proxy.clone();
    std::thread::spawn(move || {
        let mut sensor = GameSensor::new();
        let mut tick = 0u64;
        let mut last_gaming = false;
        let mut last_game_name: Option<String> = None;

        loop {
            std::thread::sleep(Duration::from_millis(1500));
            tick += 1;

            let fs_title = win32::get_foreground_fullscreen_title();
            let gs = sensor.scan(fs_title);

            let (focus_active, focus_end, allowed, main_hwnd, is_auto_weather) = {
                let mut s = st1.lock().unwrap();
                s.game_sensor_state = gs.clone();
                (s.focus_active, s.focus_end_ms, s.focus_allowed_keys.clone(), s.main_hwnd, s.auto_weather_enabled)
            };

            // Emit Game Sensor & System Stats
            if gs.gaming != last_gaming || gs.active_game != last_game_name || tick % 2 == 0 {
                last_gaming = gs.gaming;
                last_game_name = gs.active_game.clone();
                let _ = px1.send_event(UserEvent::EmitMain {
                    channel: "game-sensor-update".into(),
                    payload: serde_json::to_value(&gs).unwrap_or(Value::Null),
                });
                let _ = px1.send_event(UserEvent::EmitOverlay {
                    channel: "game-sensor-update".into(),
                    payload: serde_json::to_value(&gs).unwrap_or(Value::Null),
                });
            }

            let _ = px1.send_event(UserEvent::EmitMain {
                channel: "system-stats".into(),
                payload: json!({
                    "cpu": gs.cpu_percent,
                    "ram": gs.ram_percent,
                    "gaming": gs.gaming,
                    "activeGame": gs.active_game
                }),
            });

            // Running apps status
            let _ = px1.send_event(UserEvent::EmitMain {
                channel: "running-apps".into(),
                payload: json!({
                    "discord": sensor.is_process_running("discord.exe"),
                    "spotify": sensor.is_process_running("spotify.exe"),
                    "steam": sensor.is_process_running("steam.exe"),
                    "antigravity": sensor.is_process_running("antigravity.exe")
                }),
            });

            // Focus Mode countdown & process blocker
            if focus_active {
                if now_ms() >= focus_end {
                    st1.lock().unwrap().focus_active = false;
                    let _ = px1.send_event(UserEvent::FocusShowPill { show: false, expanded: false });
                } else {
                    let blocked = blocked_exes_for_keys(&allowed);
                    let killed = sensor.kill_blocked_processes(&blocked);
                    for k in killed {
                        let _ = px1.send_event(UserEvent::EmitMain {
                            channel: "focus-blocked-notice".into(),
                            payload: json!(k),
                        });
                    }
                }
                emit_focus_state(&st1, &px1);
            }

            // Watchdog: keep pinned to WorkerW (every ~15s)
            if tick % 10 == 0 && main_hwnd != 0 {
                win32::pin_to_desktop(main_hwnd, true);
            }

            // Refresh weather every 10 minutes
            if tick % 400 == 1 {
                rlog("Fetching weather...");
                let coords = st1.lock().unwrap().user_coords.clone();
                if let Some(w) = weather::fetch_weather(coords, is_auto_weather) {
                    rlog(&format!("Weather fetched: {}", w.city));
                    let mut s = st1.lock().unwrap();
                    s.user_coords = w.coords.clone();
                    s.latest_weather = Some(w.clone());
                    let _ = px1.send_event(UserEvent::EmitMain {
                        channel: "weather-update".into(),
                        payload: serde_json::to_value(&w).unwrap_or(Value::Null),
                    });
                }
            }
        }
    });

    // 2. Lightweight Overlay Cursor & Ledges Loop (120ms when not gaming, 1000ms when gaming)
    let st2 = state.clone();
    let px2 = proxy.clone();
    std::thread::spawn(move || {
        let mut tick = 0u64;
        loop {
            let gaming = st2.lock().unwrap().game_sensor_state.gaming;
            std::thread::sleep(Duration::from_millis(if gaming { 1000 } else { 120 }));
            tick += 1;
            if !gaming {
                let (cx, cy) = win32::get_cursor_pos();
                let _ = px2.send_event(UserEvent::EmitOverlay {
                    channel: "overlay-cursor-pos".into(),
                    payload: json!({ "x": cx, "y": cy }),
                });
                if tick % 8 == 0 {
                    let ledges = win32::get_window_ledges();
                    let _ = px2.send_event(UserEvent::EmitOverlay {
                        channel: "window-ledges-update".into(),
                        payload: serde_json::to_value(&ledges).unwrap_or(Value::Null),
                    });
                }
            }
        }
    });
}

fn load_tray_icon(app_root: &Path) -> Option<Icon> {
    let ico = app_root.join("assets").join("icon.ico");
    if let Ok(icon) = Icon::from_path(&ico, Some((32, 32))) {
        return Some(icon);
    }
    let rgba = vec![0x00u8, 0xD8, 0xFF, 0xFF].repeat(16 * 16);
    Icon::from_rgba(rgba, 16, 16).ok()
}

fn rlog(msg: &str) {
    let p = std::env::temp_dir().join("cdd_rust.log");
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(p) {
        let _ = writeln!(f, "[{}] {}", now_ms(), msg);
    }
}

fn main() {
    std::panic::set_hook(Box::new(|info| {
        rlog(&format!("PANIC: {}", info));
    }));
    rlog("Starting Clear Dark Desktop (Rust)");
    let app_root = find_app_root();
    rlog(&format!("app_root = {:?}", app_root));
    let (sw, sh) = win32::screen_size();

    let state = Arc::new(Mutex::new(SharedState {
        app_root: app_root.clone(),
        main_hwnd: 0,
        overlay_hwnd: 0,
        pill_hwnd: 0,
        winter_mode: true,
        icicles_enabled: false,
        edge_frost_enabled: false,
        auto_weather_enabled: true,
        weather_mode: "snow".to_string(),
        user_coords: None,
        latest_weather: None,
        latest_spotify: None,
        pending_spotify_cmds: Vec::new(),
        game_sensor_state: GameSensorState::default(),
        focus_active: false,
        focus_end_ms: 0,
        focus_total_sec: 1500,
        focus_always_show: false,
        focus_allowed_keys: ["comet", "clipchamp", "antigravity"].iter().map(|s| s.to_string()).collect(),
    }));

    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();

    // Tray Menu
    let tray_menu = Menu::new();
    let item_pin = MenuItem::new("Připnout na plochu (WorkerW)", true, None);
    let item_icons = MenuItem::new("Skrýt / Zobrazit ikony na ploše", true, None);
    let item_quit = MenuItem::new("Ukončit", true, None);
    let _ = tray_menu.append(&item_pin);
    let _ = tray_menu.append(&item_icons);
    let _ = tray_menu.append(&item_quit);
    let id_pin = item_pin.id().clone();
    let id_icons = item_icons.id().clone();
    let id_quit = item_quit.id().clone();

    let _tray = load_tray_icon(&app_root).and_then(|icon| {
        TrayIconBuilder::new()
            .with_menu(Box::new(tray_menu))
            .with_tooltip("Clear Dark Desktop (Rust)")
            .with_icon(icon)
            .build()
            .ok()
    });

    // 1. Main Desktop Window
    let main_window = WindowBuilder::new()
        .with_title("Clear Dark Desktop")
        .with_decorations(false)
        .with_position(LogicalPosition::new(0, 0))
        .with_inner_size(LogicalSize::new(sw, sh))
        .with_skip_taskbar(true)
        .with_resizable(false)
        .build(&event_loop)
        .expect("Failed to create main window");

    let main_hwnd = main_window.hwnd() as isize;
    state.lock().unwrap().main_hwnd = main_hwnd;
    rlog(&format!("main_hwnd = 0x{:X}", main_hwnd));

    let root_main = app_root.clone();
    let st_main = state.clone();
    let px_main = proxy.clone();
    let main_webview: WebView = WebViewBuilder::new()
        .with_custom_protocol("cd".into(), move |_id, req| serve_cd_protocol(&root_main, &req.uri().to_string()))
        .with_initialization_script(BRIDGE_INIT_SCRIPT)
        .with_ipc_handler(move |req| {
            handle_ipc_message(req.body(), st_main.clone(), px_main.clone());
        })
        .with_url("http://cd.localhost/src/index.html")
        .build(&main_window)
        .expect("Failed to create main WebView");
    rlog("main_webview created");

    let px_pin = proxy.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(350));
        let _ = px_pin.send_event(UserEvent::PinDesktop);
    });

    // 2. Focus Pill Floating Window (hidden until Focus Mode active)
    let pill_window: Window = WindowBuilder::new()
        .with_title("Clear Dark Focus Pill")
        .with_decorations(false)
        .with_transparent(true)
        .with_always_on_top(true)
        .with_skip_taskbar(true)
        .with_visible(false)
        .with_inner_size(LogicalSize::new(260, 48))
        .with_position(LogicalPosition::new((sw - 260) / 2, 12))
        .build(&event_loop)
        .expect("Failed to create focus pill window");

    let pill_hwnd = pill_window.hwnd() as isize;
    state.lock().unwrap().pill_hwnd = pill_hwnd;

    let root_pill = app_root.clone();
    let st_pill = state.clone();
    let px_pill = proxy.clone();
    let pill_webview: WebView = WebViewBuilder::new()
        .with_custom_protocol("cd".into(), move |_id, req| serve_cd_protocol(&root_pill, &req.uri().to_string()))
        .with_transparent(true)
        .with_initialization_script(BRIDGE_INIT_SCRIPT)
        .with_ipc_handler(move |req| {
            handle_ipc_message(req.body(), st_pill.clone(), px_pill.clone());
        })
        .with_url("http://cd.localhost/src/focus-pill.html")
        .build(&pill_window)
        .expect("Failed to create pill WebView");

    start_spotify_http_bridge(state.clone(), proxy.clone());
    start_background_loops(state.clone(), proxy.clone());

    let menu_rx = MenuEvent::receiver();

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;

        while let Ok(ev) = menu_rx.try_recv() {
            if ev.id == id_pin {
                win32::pin_to_desktop(main_hwnd, false);
            } else if ev.id == id_icons {
                win32::toggle_desktop_icons();
            } else if ev.id == id_quit {
                *control_flow = ControlFlow::Exit;
            }
        }

        match event {
            Event::UserEvent(ue) => match ue {
                UserEvent::EmitMain { channel, payload } => {
                    let js = format!(
                        "window.__cdEmit && window.__cdEmit({}, {});",
                        serde_json::to_string(&channel).unwrap_or_default(),
                        serde_json::to_string(&payload).unwrap_or_else(|_| "null".into())
                    );
                    let _ = main_webview.evaluate_script(&js);
                }
                UserEvent::EmitOverlay { .. } => {}
                UserEvent::EmitPill { channel, payload } => {
                    let js = format!(
                        "window.__cdEmit && window.__cdEmit({}, {});",
                        serde_json::to_string(&channel).unwrap_or_default(),
                        serde_json::to_string(&payload).unwrap_or_else(|_| "null".into())
                    );
                    let _ = pill_webview.evaluate_script(&js);
                }
                UserEvent::EvalMain { js } => {
                    let _ = main_webview.evaluate_script(&js);
                }
                UserEvent::FocusShowPill { show, expanded } => {
                    pill_window.set_visible(show);
                    if show {
                        let w = if expanded { 320 } else { 240 };
                        let h = if expanded { 96 } else { 44 };
                        pill_window.set_inner_size(LogicalSize::new(w, h));
                        pill_window.set_outer_position(LogicalPosition::new((sw - w) / 2, 12));
                        pill_window.set_always_on_top(true);
                    }
                }
                UserEvent::PinDesktop => {
                    rlog("Pinning main_hwnd to WorkerW");
                    win32::pin_to_desktop(main_hwnd, false);
                }
                UserEvent::QuitApp => {
                    *control_flow = ControlFlow::Exit;
                }
            },
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                rlog("CloseRequested received!");
                *control_flow = ControlFlow::Exit;
            }
            _ => {}
        }
    });
}
