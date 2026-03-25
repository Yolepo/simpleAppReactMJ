use std::collections::HashSet;
use std::fs;
use std::io::Read;
use std::sync::{mpsc, Mutex};
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter, State};

#[tauri::command]
fn get_ubuntu_version() -> Result<String, String> {
  let content = fs::read_to_string("/etc/os-release")
    .map_err(|e| format!("Impossible de lire /etc/os-release: {e}"))?;

  let mut name: Option<String> = None;
  let mut version: Option<String> = None;
  let mut version_id: Option<String> = None;

  for line in content.lines() {
    let line = line.trim();
    if line.is_empty() || line.starts_with('#') {
      continue;
    }

    let Some((k, v)) = line.split_once('=') else { continue };
    let v = v.trim().trim_matches('"').to_string();

    match k {
      "NAME" => name = Some(v),
      "VERSION" => version = Some(v),
      "VERSION_ID" => version_id = Some(v),
      _ => {}
    }
  }

  let name = name.unwrap_or_else(|| "Linux".to_string());
  let version = version.unwrap_or_else(|| "Version inconnue".to_string());

  Ok(match version_id {
    Some(id) => format!("{name} — {version} (id: {id})"),
    None => format!("{name} — {version}"),
  })
}

// ── Scanner QR code ───────────────────────────────────────────────────────────

struct ScannerState {
  /// Canal d'arrêt du thread de surveillance (présence/absence du scanner)
  monitor_tx: Option<mpsc::Sender<()>>,
  /// Canal d'arrêt du thread de lecture des données
  reader_tx: Option<mpsc::Sender<()>>,
}

/// Démarre la surveillance des ports série USB (ttyACM* / ttyUSB*).
/// Poll toutes les 500ms et émet :
///   - "scanner-connected"    payload: port (String)
///   - "scanner-disconnected" payload: port (String)
#[tauri::command]
fn start_monitor(
  app_handle: AppHandle,
  state: State<'_, Mutex<ScannerState>>,
) -> Result<(), String> {
  let mut s = state.lock().unwrap();

  if let Some(tx) = s.monitor_tx.take() {
    let _ = tx.send(());
  }

  let (stop_tx, stop_rx) = mpsc::channel::<()>();
  s.monitor_tx = Some(stop_tx);

  thread::spawn(move || {
    let mut known: HashSet<String> = HashSet::new();

    loop {
      if stop_rx.try_recv().is_ok() {
        break;
      }

      let current: HashSet<String> = serialport::available_ports()
        .unwrap_or_default()
        .into_iter()
        .map(|p| p.port_name)
        .filter(|n| n.contains("ttyACM") || n.contains("ttyUSB"))
        .collect();

      for port in current.difference(&known) {
        let _ = app_handle.emit("scanner-connected", port.clone());
      }
      for port in known.difference(&current) {
        let _ = app_handle.emit("scanner-disconnected", port.clone());
      }

      known = current;
      thread::sleep(Duration::from_millis(500));
    }
  });

  Ok(())
}

#[tauri::command]
fn stop_monitor(state: State<'_, Mutex<ScannerState>>) -> Result<(), String> {
  let mut s = state.lock().unwrap();
  if let Some(tx) = s.monitor_tx.take() {
    let _ = tx.send(());
  }
  Ok(())
}

/// Démarre la lecture des données sur le port donné.
/// Émet "scanner-data" (String) pour chaque code scanné.
#[tauri::command]
fn start_scanner(
  port: String,
  baud_rate: Option<u32>,
  app_handle: AppHandle,
  state: State<'_, Mutex<ScannerState>>,
) -> Result<(), String> {
  let mut s = state.lock().unwrap();

  if let Some(tx) = s.reader_tx.take() {
    let _ = tx.send(());
  }

  let baud = baud_rate.unwrap_or(9600);
  let serial_port = serialport::new(&port, baud)
    .timeout(Duration::from_millis(100))
    .open()
    .map_err(|e| format!("Impossible d'ouvrir le port {port}: {e}"))?;

  let (stop_tx, stop_rx) = mpsc::channel::<()>();
  s.reader_tx = Some(stop_tx);

  thread::spawn(move || {
    let mut port = serial_port;
    let mut buf = [0u8; 256];
    let mut line_buf = String::new();

    loop {
      if stop_rx.try_recv().is_ok() {
        break;
      }

      match port.read(&mut buf) {
        Ok(n) if n > 0 => {
          for ch in String::from_utf8_lossy(&buf[..n]).chars() {
            if ch == '\n' || ch == '\r' {
              let s = line_buf.trim().to_string();
              if !s.is_empty() {
                let _ = app_handle.emit("scanner-data", s);
              }
              line_buf.clear();
            } else {
              line_buf.push(ch);
            }
          }
        }
        Err(ref e) if e.kind() == std::io::ErrorKind::TimedOut => {
          let s = line_buf.trim().to_string();
          if !s.is_empty() {
            let _ = app_handle.emit("scanner-data", s);
            line_buf.clear();
          }
        }
        Err(_) => break, // déconnexion physique
        _ => {}
      }
    }
  });

  Ok(())
}

#[tauri::command]
fn stop_scanner(state: State<'_, Mutex<ScannerState>>) -> Result<(), String> {
  let mut s = state.lock().unwrap();
  if let Some(tx) = s.reader_tx.take() {
    let _ = tx.send(());
  }
  Ok(())
}

// ── Bootstrap ────────────────────────────────────────────────────────────────

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .manage(Mutex::new(ScannerState {
      monitor_tx: None,
      reader_tx: None,
    }))
    .invoke_handler(tauri::generate_handler![
      get_ubuntu_version,
      start_monitor,
      stop_monitor,
      start_scanner,
      stop_scanner,
    ])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
