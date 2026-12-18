const $ = (id) => document.getElementById(id);
const t = (key, ...subs) => browser.i18n.getMessage(key, subs.map(String));

function formatIdle(ms) {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return t("timeNow");
  if (minutes < 60) return t("timeMinutes", minutes);
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? t("timeHours", hours) : t("timeDays", Math.floor(hours / 24));
}

const SPARED_KEYS = { active: "sparedActive", audible: "sparedAudible", sharing: "sparedSharing" };

// Texte de chaque ligne : ce qui arrivera réellement à cet onglet maintenant.
function describe(tab, verdict, thresholdMs) {
  if (verdict.spared) return t(SPARED_KEYS[verdict.spared]);
  const pinned = verdict.kind === "pinned";
  if (pinned && tab.discarded) return t("alreadyUnloaded");
  const idle = formatIdle(verdict.idleMs);
  if (!verdict.due) return t("idleWaiting", idle, formatIdle(thresholdMs));
  return t(pinned ? "idleWillUnload" : "idleWillClose", idle);
}

function fill(list, rows, thresholdMs) {
  list.textContent = "";
  if (!rows.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = t("none");
    list.append(li);
    return;
  }
  for (const { tab, verdict } of rows) {
    const li = document.createElement("li");
    const title = document.createElement("span");
    title.className = "title";
    title.textContent = tab.title || tab.url || t("untitled");
    title.title = tab.url || "";
    const note = document.createElement("span");
    note.className = "note";
    note.textContent = describe(tab, verdict, thresholdMs);
    li.append(title, note);
    list.append(li);
  }
}

async function render() {
  const { armed, inactivityHours } = await browser.storage.local.get(["armed", "inactivityHours"]);
  const thresholdMs = inactivityMs(inactivityHours);
  $("state").textContent = armed ? t("stateActive") : t("statePaused");
  $("toggle").textContent = armed ? t("btnPause") : t("btnActivate");
  $("delay").value = String(thresholdMs / 3600000);

  const now = Date.now();
  const rows = (await browser.tabs.query({})).map((tab) => ({ tab, verdict: classify(tab, now, thresholdMs) }));
  const ordinary = rows.filter((row) => row.verdict.kind === "ordinary");
  const pinned = rows.filter((row) => row.verdict.kind === "pinned");

  $("h-ordinary").textContent = t("headingOrdinary", ordinary.length);
  $("h-pinned").textContent = t("headingPinned", pinned.length);
  fill($("ordinary"), ordinary, thresholdMs);
  fill($("pinned"), pinned, thresholdMs);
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
