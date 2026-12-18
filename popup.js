const $ = (id) => document.getElementById(id);
const t = (key) => browser.i18n.getMessage(key);

async function render() {
  const { armed, inactivityHours } = await browser.storage.local.get(["armed", "inactivityHours"]);
  $("state").textContent = armed ? t("stateActive") : t("statePaused");
  $("toggle").textContent = armed ? t("btnPause") : t("btnActivate");
  $("delay").value = String(inactivityMs(inactivityHours) / 3600000);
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

document.documentElement.lang = browser.i18n.getUILanguage();
for (const el of document.querySelectorAll("[data-i18n]")) {
  el.textContent = t(el.dataset.i18n);
}
render();
