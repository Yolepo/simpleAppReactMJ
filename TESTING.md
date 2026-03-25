# Tests

## Deux niveaux de test

| Commande | Contexte | invoke() Tauri |
|---|---|---|
| `npm test` | Chromium → Vite (mock IPC) | Mock statique |
| `npm run test:tauri` | Chromium → Vite + Tauri dev | Mock (`__playwrightIPC__`) |
| `npm run test:tauri:ui` | Idem + UI Playwright interactive | Mock (`__playwrightIPC__`) |
| `npm run test:wdio` | Vrai webview WebKitGTK (Tauri) | Rust réel |

## Playwright (`npm test` / `npm run test:tauri`)

- Tourne dans **Chromium** (barre d'adresse visible)
- `test:tauri` lance aussi `tauri dev` (fenêtre native s'ouvre en parallèle)
- Les appels `invoke()` passent par un mock — pas de vrai backend Rust dans Chromium
- UI interactive : `npm run test:tauri:ui`

## WebdriverIO (`npm run test:wdio`)

- Tourne dans le **vrai webview Tauri** (WebKitGTK, wry)
- Les appels `invoke()` appellent directement le backend Rust — **aucun mock**
- Pas d'UI interactive (observer la fenêtre Tauri pendant l'exécution)
- Prérequis système (une seule fois) :
  ```bash
  sudo apt install webkit2gtk-driver
  cargo install tauri-driver
  cargo tauri build --debug
  ```

## Tester manuellement l'app Tauri

```bash
npm run tauri:dev
```
