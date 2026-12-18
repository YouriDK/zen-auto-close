// Règles partagées entre le nettoyage (background.js) et l'aperçu (popup.js).

// Comme Arc par défaut : un onglet non consulté depuis 12 h est nettoyé.
const INACTIVITY_HOURS = 12;
const INACTIVITY_MS = INACTIVITY_HOURS * 60 * 60 * 1000;

// Décide du sort d'un onglet. Un onglet épinglé (Essentials et dossiers de Zen
// compris) n'est jamais fermé : il est au plus déchargé de la mémoire.
function classify(tab, now) {
  const sharing = tab.sharingState || {};
  let spared = null;
  if (tab.active) spared = "affiché";
  else if (tab.audible) spared = "joue du son";
  else if (sharing.camera || sharing.microphone || sharing.screen) spared = "partage en cours";

  const idleMs = Math.max(0, now - (tab.lastAccessed || now));
  return {
    kind: tab.pinned ? "pinned" : "ordinary",
    spared,
    idleMs,
    due: !spared && idleMs >= INACTIVITY_MS,
  };
}
