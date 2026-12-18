const $ = (id) => document.getElementById(id);

function formatIdle(ms) {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? `${hours} h` : `${Math.floor(hours / 24)} j`;
}

function fill(list, rows) {
  list.textContent = "";
  if (!rows.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Aucun";
    list.append(li);
    return;
  }
  for (const { tab, verdict } of rows) {
    const li = document.createElement("li");
    const title = document.createElement("span");
    title.className = "title";
    title.textContent = tab.title || tab.url || "(sans titre)";
    title.title = tab.url || "";
    const note = document.createElement("span");
    note.className = "note";
    note.textContent = verdict.spared
      ? `épargné : ${verdict.spared}`
      : tab.discarded && verdict.kind === "pinned"
        ? "déjà déchargé"
        : formatIdle(verdict.idleMs);
    li.append(title, note);
    list.append(li);
  }
}

async function render() {
  const { armed } = await browser.storage.local.get("armed");
  $("state").textContent = armed ? "Nettoyage actif" : "Nettoyage en pause";
  $("toggle").textContent = armed ? "Mettre en pause" : "Activer";
  $("hint").textContent = `Seuil d'inactivité : ${INACTIVITY_HOURS} h. Nettoyage à l'ouverture de Zen, au changement d'espace et une fois par heure.`;

  const now = Date.now();
  const rows = (await browser.tabs.query({})).map((tab) => ({ tab, verdict: classify(tab, now) }));
  const ordinary = rows.filter((row) => row.verdict.kind === "ordinary");
  const pinned = rows.filter((row) => row.verdict.kind === "pinned");

  $("h-ordinary").textContent = `Seront fermés (${ordinary.length})`;
  $("h-pinned").textContent = `Seulement déchargés, jamais fermés (${pinned.length})`;
  fill($("ordinary"), ordinary);
  fill($("pinned"), pinned);
}

$("toggle").addEventListener("click", async () => {
  const { armed } = await browser.storage.local.get("armed");
  await browser.storage.local.set({ armed: !armed });
  render();
});

render();
