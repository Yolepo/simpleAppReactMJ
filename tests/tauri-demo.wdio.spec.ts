/**
 * Tests Tauri Demo — WebdriverIO dans le vrai webview WebKitGTK.
 *
 * invoke() appelle le vrai backend Rust, aucun mock.
 * Nécessite :
 *   - sudo apt install webkit2gtk-driver
 *   - cargo install tauri-driver
 *   - cargo tauri build --debug  (binaire : src-tauri/target/debug/reactformandco)
 *
 * Lancer : npm run test:wdio
 */

// ── Helpers ───────────────────────────────────────────────────────────────────

async function login() {
  // Le webview Tauri ouvre "/" → React Router redirige vers "/login"
  await $('input[autocomplete="username"]').waitForDisplayed({ timeout: 10_000 });

  await $('input[autocomplete="username"]').setValue("test");
  await $('input[autocomplete="current-password"]').setValue("test");

  const loginBtn = await $('button=Se connecter');
  await loginBtn.click();

  await browser.waitUntil(
    async () => (await browser.getUrl()).includes("/app/"),
    { timeout: 10_000, timeoutMsg: "Navigation vers /app/ attendue après login" },
  );
}

async function goToTauriDemo() {
  const link = await $('a=Tauri Demo');
  await link.waitForDisplayed({ timeout: 5_000 });
  await link.click();

  await browser.waitUntil(
    async () => (await browser.getUrl()).includes("/app/tauri-demo"),
    { timeout: 8_000, timeoutMsg: "Navigation vers /app/tauri-demo attendue" },
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("TauriDemoPage (WebKitGTK natif — sans mock)", () => {
  before(async () => {
    await login();
    await goToTauriDemo();
  });

  it("la page Tauri Demo se charge correctement", async () => {
    const heading = await $("h6=Tauri Demo");
    await heading.waitForDisplayed({ timeout: 5_000 });
    expect(await heading.isDisplayed()).toBe(true);
  });

  it("affiche la version système réelle au chargement", async () => {
    // Typography variant="body1" → <p> contenant <strong>Système :</strong> + valeur
    const label = await $("p*=Système :");
    await label.waitForDisplayed({ timeout: 10_000 });
    const text = await label.getText();
    expect(text).toContain("Système :");
    // La vraie valeur vient de /etc/os-release — non vide et non mockée
    expect(text.length).toBeGreaterThan("Système :".length + 2);
  });

  it("le bouton Rafraîchir fonctionne", async () => {
    const btn = await $("button=Rafraîchir");
    await btn.waitForDisplayed({ timeout: 5_000 });
    await btn.click();
    // Après le clic, la version système doit toujours être affichée
    const label = await $("p*=Système :");
    await label.waitForDisplayed({ timeout: 10_000 });
    expect(await label.isDisplayed()).toBe(true);
  });

  it("le scanner est désactivé sans appareil branché", async () => {
    const scannerBtn = await $("button=Démarrer le scanner");
    await scannerBtn.waitForDisplayed({ timeout: 5_000 });
    expect(await scannerBtn.isEnabled()).toBe(false);
  });

  it("affiche le chip Aucun scanner détecté", async () => {
    // MUI Chip : le texte est dans <span class="MuiChip-label">
    const chip = await $(".MuiChip-label=Aucun scanner détecté");
    await chip.waitForDisplayed({ timeout: 5_000 });
    expect(await chip.isDisplayed()).toBe(true);
  });
});
