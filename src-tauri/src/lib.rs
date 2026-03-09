use std::fs;

// ... existing code ...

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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![get_ubuntu_version])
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