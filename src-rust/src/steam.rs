use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use windows::core::PCWSTR;
use windows::Win32::System::Registry::{RegCloseKey, RegOpenKeyExW, RegQueryValueExW, HKEY_CURRENT_USER, KEY_READ};

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct InstalledGame {
    pub appid: String,
    pub name: String,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DownloadStatus {
    pub active: bool,
    pub game: Option<String>,
    pub progress: u32,
    pub speed: String,
}

fn read_steam_path() -> Option<PathBuf> {
    unsafe {
        let subkey: Vec<u16> = "Software\\Valve\\Steam\0".encode_utf16().collect();
        let mut hkey = windows::Win32::System::Registry::HKEY::default();
        if RegOpenKeyExW(HKEY_CURRENT_USER, PCWSTR(subkey.as_ptr()), 0, KEY_READ, &mut hkey).is_err() {
            return None;
        }
        let val_name: Vec<u16> = "SteamPath\0".encode_utf16().collect();
        let mut buf = [0u16; 512];
        let mut byte_len = (buf.len() * 2) as u32;
        let ok = RegQueryValueExW(
            hkey,
            PCWSTR(val_name.as_ptr()),
            None,
            None,
            Some(buf.as_mut_ptr() as *mut u8),
            Some(&mut byte_len),
        )
        .is_ok();
        let _ = RegCloseKey(hkey);
        if ok && byte_len >= 2 {
            let u16_len = (byte_len as usize / 2).saturating_sub(1);
            let s = String::from_utf16_lossy(&buf[..u16_len]);
            return Some(PathBuf::from(s));
        }
    }
    let fallback = PathBuf::from(r"C:\Program Files (x86)\Steam");
    if fallback.exists() {
        Some(fallback)
    } else {
        None
    }
}

fn get_steam_libraries() -> Vec<PathBuf> {
    let mut libs = Vec::new();
    let Some(steam_dir) = read_steam_path() else {
        return libs;
    };
    let main_apps = steam_dir.join("steamapps");
    if main_apps.exists() {
        libs.push(main_apps.clone());
    }
    let vdf = main_apps.join("libraryfolders.vdf");
    if let Ok(content) = fs::read_to_string(vdf) {
        for line in content.lines() {
            let trimmed = line.trim();
            if trimmed.starts_with("\"path\"") {
                let parts: Vec<&str> = trimmed.split('"').collect();
                if parts.len() >= 4 {
                    let p = PathBuf::from(parts[3].replace("\\\\", "\\")).join("steamapps");
                    if p.exists() && !libs.contains(&p) {
                        libs.push(p);
                    }
                }
            }
        }
    }
    libs
}

fn extract_acf_val(content: &str, key: &str) -> Option<String> {
    let needle = format!("\"{}\"", key);
    for line in content.lines() {
        let t = line.trim();
        if t.starts_with(&needle) {
            let parts: Vec<&str> = t.split('"').collect();
            if parts.len() >= 4 {
                return Some(parts[3].to_string());
            }
        }
    }
    None
}

pub fn get_installed_games() -> Vec<InstalledGame> {
    let mut games = Vec::new();
    for lib in get_steam_libraries() {
        if let Ok(entries) = fs::read_dir(&lib) {
            for entry in entries.flatten() {
                let p = entry.path();
                if let Some(fname) = p.file_name().and_then(|n| n.to_str()) {
                    if fname.starts_with("appmanifest_") && fname.ends_with(".acf") {
                        if let Ok(content) = fs::read_to_string(&p) {
                            let appid = extract_acf_val(&content, "appid").unwrap_or_default();
                            let name = extract_acf_val(&content, "name").unwrap_or_default();
                            if !appid.is_empty() && !name.is_empty() && !name.contains("Steamworks Common") {
                                games.push(InstalledGame { appid, name });
                            }
                        }
                    }
                }
            }
        }
    }
    games
}

pub fn get_download_status() -> DownloadStatus {
    for lib in get_steam_libraries() {
        if let Ok(entries) = fs::read_dir(&lib) {
            for entry in entries.flatten() {
                let p: PathBuf = entry.path();
                if let Some(fname) = p.file_name().and_then(|n| n.to_str()) {
                    if fname.starts_with("appmanifest_") && fname.ends_with(".acf") {
                        if let Ok(content) = fs::read_to_string(&p) {
                            let state: u64 = extract_acf_val(&content, "StateFlags")
                                .and_then(|v| v.parse().ok())
                                .unwrap_or(4);
                            if state != 4 && (state & 1026) != 0 {
                                let name = extract_acf_val(&content, "name");
                                let dl: f64 = extract_acf_val(&content, "BytesDownloaded")
                                    .and_then(|v| v.parse().ok())
                                    .unwrap_or(0.0);
                                let tot: f64 = extract_acf_val(&content, "BytesToDownload")
                                    .and_then(|v| v.parse::<f64>().ok())
                                    .unwrap_or(1.0_f64)
                                    .max(1.0);
                                let pct = ((dl / tot) * 100.0).round().clamp(0.0, 100.0) as u32;
                                return DownloadStatus {
                                    active: true,
                                    game: name,
                                    progress: pct,
                                    speed: "Downloading".to_string(),
                                };
                            }
                        }
                    }
                }
            }
        }
    }
    DownloadStatus {
        active: false,
        game: None,
        progress: 0,
        speed: "0 MB/s".to_string(),
    }
}
