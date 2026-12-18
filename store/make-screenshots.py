#!/usr/bin/env python3
"""Génère les visuels de la fiche (store/screenshots/*.png).

Rend le vrai popup de l'extension dans Chrome sans interface, avec une API
`browser` simulée.
Usage : python3 store/make-screenshots.py
"""
import json, pathlib, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "store" / "screenshots"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

SHOTS = [  # (fichier, langue, sombre, délai en heures, titre, points)
    ("1-clean-every-morning.png", "en", False, 12, "A clean browser every morning",
     ["Idle tabs close on their own", "Pinned tabs and Essentials always stay", "The tab you are using is never touched"]),
    ("2-pick-your-delay.png", "en", True, 24, "You choose how long tabs live",
     ["12 hours, 24 hours, 7 days or 30 days", "Clear rules, no surprises", "Pause it in one click"]),
    ("3-fr.png", "fr", False, 12, "Un navigateur propre chaque matin",
     ["Les onglets inactifs se ferment seuls", "Épinglés et Essentials restent toujours", "L'onglet que vous utilisez n'est jamais touché"]),
]

MOCK = """<script>
const MESSAGES = %(messages)s;
window.browser = {
  i18n: {
    getUILanguage: () => %(lang)s,
    getMessage(key, subs = []) {
      const entry = MESSAGES[key];
      if (!entry) return "";
      return entry.message.replace(/\\$(\\w+)\\$/g, (_, name) => {
        const content = entry.placeholders[name].content;
        return subs[Number(content.slice(1)) - 1];
      });
    },
  },
  storage: { local: { get: async () => ({ armed: true, inactivityHours: %(delay)d }), set: async () => {} } },
};
</script>"""

PAGE = """<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;height:100%%}
body{display:flex;align-items:center;gap:72px;padding:0 96px;box-sizing:border-box;
  background:linear-gradient(160deg,#4b50d6,#26296f);color:#fff;font-family:system-ui,-apple-system,sans-serif}
.text{flex:1}
.brand{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:600;opacity:.9}
.brand img{width:44px;height:44px;border-radius:11px;box-shadow:0 0 0 1px #fff3}
h1{font-size:54px;line-height:1.08;margin:28px 0 30px;font-weight:700;letter-spacing:-.02em;text-wrap:balance}
ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;font-size:23px}
li{display:flex;gap:14px;align-items:baseline}
li::before{content:"";flex:none;width:10px;height:10px;border-radius:50%%;background:#ffd66b;transform:translateY(-2px)}
.card{flex:none;border-radius:14px;overflow:hidden;box-shadow:0 30px 70px #0007,0 0 0 1px #fff2;background:%(cardbg)s}
iframe{display:block;border:0;width:368px;height:%(frame)dpx}
</style>
<div class="text"><div class="brand"><img src="%(icon)s" alt="">Zen Auto Close</div><h1>%(title)s</h1><ul>%(points)s</ul></div>
<div class="card"><iframe src="popup.html"></iframe></div>"""


def main():
    if not pathlib.Path(CHROME).exists():
        sys.exit("Google Chrome introuvable : " + CHROME)
    OUT.mkdir(parents=True, exist_ok=True)
    popup = (ROOT / "popup.html").read_text()
    for name, lang, dark, delay, title, points in SHOTS:
        with tempfile.TemporaryDirectory() as tmp:
            tmp = pathlib.Path(tmp)
            messages = json.loads((ROOT / "_locales" / lang / "messages.json").read_text())
            mock = MOCK % {"messages": json.dumps(messages), "lang": json.dumps(lang), "delay": delay}
            html = popup.replace('<script src="rules.js">', mock + '<script src="rules.js">')
            html = html.replace("@media (prefers-color-scheme: dark)", "@media all" if dark else "@media not all")
            (tmp / "popup.html").write_text(html)
            for script in ("rules.js", "popup.js"):
                (tmp / script).write_text((ROOT / script).read_text())
            (tmp / "icon.svg").write_text((ROOT / "icons" / "icon.svg").read_text())
            (tmp / "page.html").write_text(PAGE % {
                "title": title, "icon": "icon.svg", "frame": 418,
                "cardbg": "#1c1c1e" if dark else "#fff",
                "points": "".join(f"<li>{p}</li>" for p in points)})
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                            "--allow-file-access-from-files", f"--user-data-dir={tmp / 'profile'}",
                            "--window-size=1280,800", f"--screenshot={OUT / name}",
                            f"file://{tmp / 'page.html'}"],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=90)
            print("->", (OUT / name).relative_to(ROOT))


if __name__ == "__main__":
    main()
