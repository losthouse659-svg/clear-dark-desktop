use serde::Serialize;
use std::collections::HashSet;
use sysinfo::{ProcessesToUpdate, System};

#[derive(Serialize, Clone, Debug, Default)]
#[serde(rename_all = "camelCase")]
pub struct GameSensorState {
    pub gaming: bool,
    pub active_game: Option<String>,
    pub running_games: Vec<String>,
    pub fullscreen: bool,
    pub eco_boost: bool,
    pub cpu_percent: u32,
    pub ram_percent: u32,
}

const KNOWN_GAMES: &[(&str, &str)] = &[
    ("cs2.exe", "Counter-Strike 2"),
    ("csgo.exe", "CS:GO"),
    ("forzahorizon5.exe", "Forza Horizon 5"),
    ("forzahorizon4.exe", "Forza Horizon 4"),
    ("rocketleague.exe", "Rocket League"),
    ("eurotrucks2.exe", "Euro Truck Simulator 2"),
    ("dirtrally.exe", "DiRT Rally"),
    ("dirtrally2.exe", "DiRT Rally 2.0"),
    ("cyberpunk2077.exe", "Cyberpunk 2077"),
    ("witcher3.exe", "The Witcher 3"),
    ("gta5.exe", "Grand Theft Auto V"),
    ("gtav.exe", "Grand Theft Auto V"),
    ("playgtav.exe", "Grand Theft Auto V"),
    ("valorant.exe", "VALORANT"),
    ("valorant-win64-shipping.exe", "VALORANT"),
    ("leagueclient.exe", "League of Legends"),
    ("minecraft.windows.exe", "Minecraft"),
    ("javaw.exe", "Minecraft (Java)"),
    ("robloxplayerbeta.exe", "Roblox"),
    ("fortniteclient-win64-shipping.exe", "Fortnite"),
    ("r5apex.exe", "Apex Legends"),
    ("tslgame.exe", "PUBG"),
    ("worldoftanks.exe", "World of Tanks"),
    ("worldofwarships.exe", "World of Warships"),
    ("borderlands2.exe", "Borderlands 2"),
    ("thehuntercotw_f.exe", "theHunter: Call of the Wild"),
    ("acs.exe", "Assetto Corsa"),
    ("oblivity.exe", "Oblivity"),
    ("geometrydash.exe", "Geometry Dash"),
    ("raft.exe", "Raft"),
    ("among us.exe", "Among Us"),
    ("eldenring.exe", "ELDEN RING"),
    ("bg3.exe", "Baldur's Gate 3"),
    ("bg3_dx11.exe", "Baldur's Gate 3"),
    ("helldivers2.exe", "HELLDIVERS 2"),
    ("palworld-win64-shipping.exe", "Palworld"),
    ("rustclient.exe", "Rust"),
    ("escapefromtarkov.exe", "Escape from Tarkov"),
    ("cod.exe", "Call of Duty"),
    ("overwatch.exe", "Overwatch 2"),
];

pub struct GameSensor {
    sys: System,
}

impl GameSensor {
    pub fn new() -> Self {
        let mut sys = System::new();
        sys.refresh_cpu_usage();
        sys.refresh_memory();
        sys.refresh_processes(ProcessesToUpdate::All, true);
        Self { sys }
    }

    pub fn scan(&mut self, fullscreen_title: Option<String>) -> GameSensorState {
        self.sys.refresh_cpu_usage();
        self.sys.refresh_memory();
        self.sys.refresh_processes(ProcessesToUpdate::All, true);

        let mut running_games = Vec::new();
        let mut seen = HashSet::new();

        for (_pid, proc_info) in self.sys.processes() {
            let name = proc_info.name().to_string_lossy().to_lowercase();
            for &(exe, pretty) in KNOWN_GAMES {
                if name == exe && seen.insert(pretty) {
                    running_games.push(pretty.to_string());
                }
            }
        }

        let is_fs = fullscreen_title.is_some();
        let active_game = running_games
            .first()
            .cloned()
            .or(fullscreen_title);
        let gaming = active_game.is_some();

        let total_mem = self.sys.total_memory().max(1);
        let used_mem = self.sys.used_memory();
        let ram_percent = ((used_mem as f64 / total_mem as f64) * 100.0).round() as u32;
        let cpu_percent = self.sys.global_cpu_usage().round() as u32;

        GameSensorState {
            gaming,
            active_game,
            running_games,
            fullscreen: is_fs,
            eco_boost: gaming,
            cpu_percent,
            ram_percent,
        }
    }

    pub fn kill_blocked_processes(&mut self, blocked_exes: &HashSet<String>) -> Vec<String> {
        if blocked_exes.is_empty() {
            return Vec::new();
        }
        self.sys.refresh_processes(ProcessesToUpdate::All, true);
        let mut killed = Vec::new();
        for (_pid, proc_info) in self.sys.processes() {
            let name = proc_info.name().to_string_lossy().to_lowercase();
            if blocked_exes.contains(&name) {
                if proc_info.kill() {
                    killed.push(name);
                }
            }
        }
        killed
    }

    pub fn is_process_running(&self, exe_lower: &str) -> bool {
        self.sys
            .processes()
            .values()
            .any(|p| p.name().to_string_lossy().to_lowercase() == exe_lower)
    }
}
