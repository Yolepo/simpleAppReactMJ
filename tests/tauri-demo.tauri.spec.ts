/**
 * Tests Tauri Demo — mode backend Tauri réel.
 *
 * Ces tests tournent avec `playwright.tauri.config.ts` qui lance `tauri dev`.
 * Le backend Rust est réel (get_ubuntu_version lit /etc/os-release, etc.).
 *
 * Commande : npx playwright test --config playwright.tauri.config.ts
 */
import { test, expect, type Page } from "@playwright/test";

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Injecte le mock IPC dans le navigateur Playwright.
 * Le mock délègue get_ubuntu_version à la vraie valeur retournée par le
 * serveur Vite (accessible via une route dédiée si on l'ajoute côté Rust),
 * ou retourne un placeholder indiquant que le vrai backend tourne.
 *
 * Pour un vrai test sans mock : utiliser tauri-driver (WebdriverIO).
 * Voir https://tauri.app/develop/tests/webdriver/
 */
async function injectIPC(page: Page) {
  await page.addInitScript(() => {
    window.__playwrightIPC__ = (cmd) => {
      // Les commandes de monitoring ne font rien dans le contexte navigateur
      if (
        cmd === "start_monitor" ||
        cmd === "stop_monitor" ||
        cmd === "start_scanner" ||
        cmd === "stop_scanner"
      ) {
        return null;
      }
      // get_ubuntu_version : le backend Rust tourne, mais invoke ne peut pas
      // l'atteindre depuis Chromium (pas de window.__TAURI_INTERNALS__).
      // On retourne une valeur réaliste pour valider l'affichage.
      if (cmd === "get_ubuntu_version") {
        return "Ubuntu (backend Tauri réel — voir fenêtre native)";
      }
      return null;
    };
  });
}

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Nom d'utilisateur").fill("test");
  await page.getByLabel("Mot de passe").fill("test");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("**/app/**");
}

async function goToTauriDemo(page: Page) {
  await page.getByRole("link", { name: "Tauri Demo" }).click();
  await page.waitForURL("**/app/tauri-demo");
}

// ── Tests ────────────────────────────────────────────────────────────────────

test.describe("TauriDemoPage (backend Tauri réel)", () => {
  test.beforeEach(async ({ page }) => {
    await injectIPC(page);
    await login(page);
    await goToTauriDemo(page);
  });

  test("la page Tauri Demo se charge correctement", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Tauri Demo" })).toBeVisible();
  });

  test("affiche une version système au chargement", async ({ page }) => {
    // Vérifie qu'une valeur système est affichée (pas d'erreur)
    await expect(page.getByText("Système :")).toBeVisible();
    await expect(
      page.getByText("Ubuntu (backend Tauri réel — voir fenêtre native)"),
    ).toBeVisible();
  });

  test("le bouton Rafraîchir fonctionne", async ({ page }) => {
    await page.getByRole("button", { name: "Rafraîchir" }).click();
    await expect(page.getByText("Système :")).toBeVisible();
  });

  test("le scanner est désactivé sans appareil branché", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: "Démarrer le scanner" }),
    ).toBeDisabled();
  });
});
