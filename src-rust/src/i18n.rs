use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

fn i18n_dir() -> PathBuf {
    let base = std::env::var("APPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("."));
    base.join("ClearDarkDesktop").join("i18n")
}

fn sanitize_lang(lang: &str) -> String {
    lang.chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
        .collect()
}

pub fn load_cache(lang: &str) -> HashMap<String, String> {
    let safe = sanitize_lang(lang);
    if safe.is_empty() {
        return HashMap::new();
    }
    let path = i18n_dir().join(format!("{}.json", safe));
    if let Ok(raw) = fs::read_to_string(path) {
        if let Ok(map) = serde_json::from_str::<HashMap<String, String>>(&raw) {
            return map;
        }
    }
    HashMap::new()
}

pub fn save_cache(lang: &str, dict: &HashMap<String, String>) -> bool {
    let safe = sanitize_lang(lang);
    if safe.is_empty() {
        return false;
    }
    let dir = i18n_dir();
    if fs::create_dir_all(&dir).is_err() {
        return false;
    }
    let path = dir.join(format!("{}.json", safe));
    if let Ok(json) = serde_json::to_string_pretty(dict) {
        return fs::write(path, json).is_ok();
    }
    false
}

pub fn translate_texts(target_lang: &str, texts: &[String]) -> HashMap<String, String> {
    let mut existing = load_cache(target_lang);
    let missing: Vec<String> = texts
        .iter()
        .filter(|t| !t.trim().is_empty() && !existing.contains_key(t.as_str()))
        .cloned()
        .collect();

    if missing.is_empty() {
        return existing;
    }

    let sep = "\n[[[CD_SEP_99]]]\n";
    let mut chunks: Vec<Vec<String>> = Vec::new();
    let mut cur: Vec<String> = Vec::new();
    let mut cur_len = 0usize;

    for t in missing {
        if cur.len() >= 18 || cur_len + t.len() > 1400 {
            if !cur.is_empty() {
                chunks.push(cur);
            }
            cur_len = t.len();
            cur = vec![t];
        } else {
            cur_len += t.len() + sep.len();
            cur.push(t);
        }
    }
    if !cur.is_empty() {
        chunks.push(cur);
    }

    for chunk in chunks {
        let joined = chunk.join(sep);
        let url = format!(
            "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl={}&dt=t&q={}",
            urlencoding::encode(target_lang),
            urlencoding::encode(&joined)
        );
        if let Ok(resp) = ureq::get(&url)
            .set("User-Agent", "Mozilla/5.0 ClearDarkDesktop/2.0")
            .timeout(std::time::Duration::from_secs(8))
            .call()
        {
            if let Ok(val) = resp.into_json::<serde_json::Value>() {
                if let Some(arr) = val[0].as_array() {
                    let full: String = arr
                        .iter()
                        .filter_map(|seg| seg[0].as_str())
                        .collect::<Vec<_>>()
                        .join("");
                    let parts: Vec<&str> = full.split("[[[CD_SEP_99]]]").collect();
                    if parts.len() == chunk.len() {
                        for (k, v) in chunk.iter().zip(parts.iter()) {
                            let tr = v.trim();
                            if !tr.is_empty() {
                                existing.insert(k.clone(), tr.to_string());
                            }
                        }
                        continue;
                    }
                }
            }
        }

        // Single-item fallback
        for item in chunk {
            let u = format!(
                "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl={}&dt=t&q={}",
                urlencoding::encode(target_lang),
                urlencoding::encode(&item)
            );
            if let Ok(resp) = ureq::get(&u).timeout(std::time::Duration::from_secs(5)).call() {
                if let Ok(val) = resp.into_json::<serde_json::Value>() {
                    if let Some(arr) = val[0].as_array() {
                        let out: String = arr.iter().filter_map(|s| s[0].as_str()).collect();
                        if !out.trim().is_empty() {
                            existing.insert(item, out.trim().to_string());
                        }
                    }
                }
            }
        }
    }

    save_cache(target_lang, &existing);
    existing
}
