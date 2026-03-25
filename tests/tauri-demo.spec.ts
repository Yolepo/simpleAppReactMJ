import { test, expect, type Page } from "@playwright/test";

// ── Helpers ───────────────────────────────────────────────────────────────────

function defaultMocks(): Record<string, unknown> {
  return {
    get_ubuntu_version: "Ubuntu — 22.04 LTS (id: 22.04)",
    start_monitor: null,
    stop_monitor: null,
    start_scanner: null,
    stop_scanner: null,
  };
}

/** Injecte window.__playwrightIPC__ avant le chargement de la page. */
async function injectIPC(page: Page, mocks: Record<string, unknown>) {
  await page.addInitScript((m) => {
    window.__playwrightIPC__ = (cmd) => m[cmd] ?? null;
  }, mocks);
}

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Nom d'utilisateur").fill("test");
  await page.getByLabel("Mot de passe").fill("test");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("**/app/**");
}

/** Navigation client-side via le navbar (préserve l'état d'auth React). */
async function goToTauriDemo(page: Page) {
  await page.getByRole("link", { name: "Tauri Demo" }).click();
  await page.waitForURL("**/app/tauri-demo");
}

// ── Tests Tauri Demo ──────────────────────────────────────────────────────────

test.describe("TauriDemoPage", () => {
  test.beforeEach(async ({ page }) => {
    await injectIPC(page, defaultMocks());
    await login(page);
    await goToTauriDemo(page);
  });

  test("affiche la version Ubuntu au chargement", async ({ page }) => {
    await expect(
      page.getByText("Ubuntu — 22.04 LTS (id: 22.04)"),
    ).toBeVisible();
  });

  test("le bouton Rafraîchir recharge la version Ubuntu", async ({ page }) => {
    await page.getByRole("button", { name: "Rafraîchir" }).click();
    await expect(
      page.getByText("Ubuntu — 22.04 LTS (id: 22.04)"),
    ).toBeVisible();
  });

  test("affiche une erreur si la commande échoue", async ({ page }) => {
    // On est déjà sur la page — on surcharge le mock via evaluate
    await page.evaluate(() => {
      window.__playwrightIPC__ = (cmd) => {
        if (cmd === "get_ubuntu_version")
          throw new Error("Impossible de lire /etc/os-release");
        return null;
      };
    });

    await page.getByRole("button", { name: "Rafraîchir" }).click();

    // String(e) donne "Error: Impossible de lire /etc/os-release"
    await expect(
      page.getByText("Impossible de lire /etc/os-release"),
    ).toBeVisible();
  });

  test("le scanner est désactivé si aucun scanner n'est détecté", async ({
    page,
  }) => {
    const btn = page.getByRole("button", { name: "Démarrer le scanner" });
    await expect(btn).toBeDisabled();
    await expect(page.getByText("Aucun scanner détecté")).toBeVisible();
  });
});
