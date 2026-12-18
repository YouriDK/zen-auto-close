const ALARM = "sweep";
const SETTLE_MS = 1500;

let running = false;
let pending = null;

async function sweep() {
  if (running) return;
  running = true;
  try {
    const { armed, inactivityHours: stored } = await browser.storage.local.get(["armed", "inactivityHours"]);
    if (!armed) return;
    // Relu à chaque passage : un changement de délai s'applique sans rechargement.
    const thresholdMs = inactivityMs(stored, await isDevInstall());

    const now = Date.now();
    // Zen ne montre à une extension que les onglets de l'espace affiché :
    // chaque passage ne nettoie donc que cet espace.
    const tabs = await browser.tabs.query({});
    for (const tab of tabs) {
      const verdict = classify(tab, now, thresholdMs);
      if (!verdict.due) continue;
      try {
        if (verdict.kind === "pinned") {
          if (!tab.discarded) await browser.tabs.discard(tab.id);
        } else {
          await browser.tabs.remove(tab.id);
        }
      } catch (error) {
        console.warn("Zen Auto Close : onglet ignoré", tab.id, error);
      }
    }
  } finally {
    running = false;
  }
}

// Laisse à Zen le temps de finir un changement d'espace ou une restauration
// de session, et regroupe les déclenchements rapprochés en un seul passage.
function sweepSoon() {
  clearTimeout(pending);
  pending = setTimeout(sweep, SETTLE_MS);
}

// Filet de sécurité : un passage par heure. Après une veille du Mac,
// l'alarme en retard se déclenche au réveil.
browser.alarms.create(ALARM, { periodInMinutes: 60 });
browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) sweep();
});

// Les déclencheurs utiles au quotidien : ouverture de Zen, retour sur sa
// fenêtre, et changement d'onglet (un changement d'espace en provoque un).
browser.runtime.onStartup.addListener(sweepSoon);
browser.windows.onFocusChanged.addListener((windowId) => {
  if (windowId !== browser.windows.WINDOW_ID_NONE) sweepSoon();
});
browser.tabs.onActivated.addListener(sweepSoon);
