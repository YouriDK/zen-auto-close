const $ = (id) => document.getElementById(id);
const t = (key) => browser.i18n.getMessage(key);

async function render() {
  const { armed, inactivityHours: stored } = await browser.storage.local.get(["armed", "inactivityHours"]);
  $("state").textContent = armed ? t("stateActive") : t("statePaused");
  $("toggle").textContent = armed ? t("btnPause") : t("btnActivate");
  $("delay").value = String(inactivityHours(stored, devInstall));
}

$("toggle").addEventListener("click", async () => {
  const { armed } = await browser.storage.local.get("armed");
  await browser.storage.local.set({ armed: !armed });
  render();
});

$("delay").addEventListener("change", async () => {
  await browser.storage.local.set({ inactivityHours: Number($("delay").value) });
  render();
});

let devInstall = false;

async function start() {
  document.documentElement.lang = browser.i18n.getUILanguage();
  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n);
  }
  devInstall = await isDevInstall();
  if (devInstall) {
    const option = document.createElement("option");
    option.value = String(TEST_INACTIVITY_HOURS);
    option.textContent = t("delayTest");
    $("delay").prepend(option);
  }
  render();
}
start();
