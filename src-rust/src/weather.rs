use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Coords {
    pub lat: f64,
    pub lon: f64,
    pub city: Option<String>,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct WeatherPayload {
    pub city: String,
    pub temp: String,
    pub desc: String,
    pub raw_desc: String,
    pub icon: String,
    pub weather_mode: String,
    pub is_auto: bool,
    pub coords: Option<Coords>,
}

fn wmo_to_desc(code: i64) -> &'static str {
    match code {
        0 => "Clear",
        1 | 2 => "Partly cloudy",
        3 => "Overcast",
        45 | 48 => "Fog",
        51..=57 => "Drizzle",
        61..=67 | 80..=82 => "Rain",
        71..=77 | 85 | 86 => "Snow",
        95..=99 => "Thunderstorm",
        _ => "Partly cloudy",
    }
}

fn get_icon(desc: &str) -> &'static str {
    let d = desc.to_lowercase();
    if d.contains("snow") || d.contains("ice") || d.contains("blizzard") {
        "❄️"
    } else if d.contains("thunder") {
        "⛈️"
    } else if d.contains("rain") || d.contains("drizzle") {
        "🌧️"
    } else if d.contains("fog") {
        "🌫️"
    } else if d.contains("overcast") {
        "☁️"
    } else if d.contains("partly") {
        "⛅"
    } else {
        "☀️"
    }
}

fn resolve_mode(desc: &str, temp_c: f64, is_day: i64) -> &'static str {
    let d = desc.to_lowercase();
    let is_night = is_day == 0;
    if d.contains("snow") || (temp_c <= 0.0 && (d.contains("rain") || d.contains("drizzle"))) {
        return "snow";
    }
    if d.contains("rain") || d.contains("drizzle") || d.contains("thunder") {
        return "rain";
    }
    if d.contains("overcast") || d.contains("fog") {
        return if is_night { "overcastNight" } else { "overcast" };
    }
    if d.contains("partly") {
        return if is_night { "overcastNight" } else { "partlyCloudy" };
    }
    if is_night {
        "clearNight"
    } else {
        "clearDay"
    }
}

pub fn detect_ip_location() -> Option<Coords> {
    if let Ok(resp) = ureq::get("http://ip-api.com/json/?fields=status,city,lat,lon")
        .timeout(std::time::Duration::from_secs(4))
        .call()
    {
        if let Ok(val) = resp.into_json::<serde_json::Value>() {
            if val["status"].as_str() == Some("success") {
                if let (Some(lat), Some(lon)) = (val["lat"].as_f64(), val["lon"].as_f64()) {
                    return Some(Coords {
                        lat,
                        lon,
                        city: val["city"].as_str().map(|s| s.to_string()),
                    });
                }
            }
        }
    }
    if let Ok(resp) = ureq::get("https://ipwho.is/")
        .timeout(std::time::Duration::from_secs(4))
        .call()
    {
        if let Ok(val) = resp.into_json::<serde_json::Value>() {
            if val["success"].as_bool() == Some(true) {
                if let (Some(lat), Some(lon)) = (val["latitude"].as_f64(), val["longitude"].as_f64()) {
                    return Some(Coords {
                        lat,
                        lon,
                        city: val["city"].as_str().map(|s| s.to_string()),
                    });
                }
            }
        }
    }
    None
}

pub fn fetch_weather(coords_opt: Option<Coords>, is_auto: bool) -> Option<WeatherPayload> {
    let coords = coords_opt.or_else(detect_ip_location).unwrap_or(Coords {
        lat: 50.0755,
        lon: 14.4378,
        city: Some("Prague".to_string()),
    });

    let url = format!(
        "https://api.open-meteo.com/v1/forecast?latitude={:.4}&longitude={:.4}&current=temperature_2m,weather_code,is_day",
        coords.lat, coords.lon
    );
    let resp = ureq::get(&url)
        .timeout(std::time::Duration::from_secs(5))
        .call()
        .ok()?;
    let val: serde_json::Value = resp.into_json().ok()?;
    let cur = &val["current"];
    let temp_c = cur["temperature_2m"].as_f64()?;
    let code = cur["weather_code"].as_i64().unwrap_or(2);
    let is_day = cur["is_day"].as_i64().unwrap_or(1);

    let raw_desc = wmo_to_desc(code).to_string();
    let mode = resolve_mode(&raw_desc, temp_c, is_day).to_string();
    let city = coords.city.clone().unwrap_or_else(|| "Detected Location".to_string());

    Some(WeatherPayload {
        city,
        temp: format!("{}°C", temp_c.round() as i64),
        desc: raw_desc.clone(),
        raw_desc: raw_desc.clone(),
        icon: get_icon(&raw_desc).to_string(),
        weather_mode: mode,
        is_auto,
        coords: Some(coords),
    })
}
