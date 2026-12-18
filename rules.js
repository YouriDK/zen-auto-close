// Règles partagées entre le nettoyage (background.js) et l'aperçu (popup.js).

// Comme Arc par défaut : un onglet non consulté depuis 12 h est nettoyé.
const DEFAULT_INACTIVITY_HOURS = 12;
const INACTIVITY_CHOICES = [12, 24, 168, 720];

// Délai de test (5 minutes), proposé uniquement quand l'extension est chargée
// à la main depuis about:debugging. Une installation signée l'ignore.
const TEST_INACTIVITY_HOURS = 5 / 60;

async function isDevInstall() {
  try {
    return (await browser.management.getSelf()).installType === "development";
  } catch (error) {
    return false;
  }
}

// Convertit la valeur stockée (storage.local, clé inactivityHours) en
// millisecondes. Toute valeur absente ou inattendue retombe sur 12 h.
function inactivityHours(stored, allowTest) {
  if (allowTest && stored === TEST_INACTIVITY_HOURS) return stored;
  return INACTIVITY_CHOICES.includes(stored) ? stored : DEFAULT_INACTIVITY_HOURS;
}

function inactivityMs(stored, allowTest) {
  return inactivityHours(stored, allowTest) * 60 * 60 * 1000;
}

// Décide du sort d'un onglet. Un onglet épinglé (Essentials et dossiers de Zen
// compris) n'est jamais fermé : il est au plus déchargé de la mémoire.
// `spared` est un code ("active", "audible", "sharing"), traduit par le popup.
function classify(tab, now, thresholdMs) {
  const sharing = tab.sharingState || {};
  let spared = null;
  if (tab.active) spared = "active";
  else if (tab.audible) spared = "audible";
  else if (sharing.camera || sharing.microphone || sharing.screen) spared = "sharing";

  const idleMs = Math.max(0, now - (tab.lastAccessed || now));
  return {
    kind: tab.pinned ? "pinned" : "ordinary",
    spared,
    idleMs,
    due: !spared && idleMs >= thresholdMs,
  };
}
