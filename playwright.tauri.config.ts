import { defineConfig, devices } from "@playwright/test";

/**
 * Config Playwright pour tester avec le backend Tauri (Rust) réel.
 *
 * Différence avec playwright.config.ts :
 *   - Lance `tauri dev` (Rust + Vite) au lieu de `vite` seul
 *   - Playwright se connecte au serveur Vite (localhost:5173) dans Chromium
 *   - Les commandes Rust sont réelles côté fenêtre Tauri native qui s'ouvre
 *
 * Limitation : Playwright tourne dans Chromium, pas dans le webview WebKitGTK
 * de Tauri. Les appels `invoke` dans les tests passent donc encore par
 * window.__playwrightIPC__ (mock). Pour tester vraiment à l'intérieur du
 * webview natif, voir : https://tauri.app/develop/tests/webdriver/
 *
 * Prérequis :
 *   - Rust + Cargo installés
 *   - `npm run tauri:build` réussi au moins une fois (pour les dépendances Cargo)
 *
 * Lancer : npx playwright test --config playwright.tauri.config.ts
 */
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.tauri.spec.ts",
  fullyParallel: false, // Tauri ne gère pas bien plusieurs instances en parallèle
  retries: 0,
  use: {
    baseURL: "http://localhost:5174",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // Port 5174 dédié pour éviter de réutiliser accidentellement le serveur
    // Vite de `npm test` (qui tourne sur 5173).
    // tauri.test.conf.json surcharge devUrl + beforeDevCommand pour ce port.
    command:
      "VITE_PLAYWRIGHT=true npx tauri dev --config src-tauri/tauri.test.conf.json",
    url: "http://localhost:5174",
    reuseExistingServer: true, // réutiliser si tauri:dev est déjà lancé manuellement
    timeout: 120_000, // Tauri compile le Rust au premier démarrage
  },
});
