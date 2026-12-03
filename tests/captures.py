#!/usr/bin/env python3
"""Captures d'écran de Domoticz avec une palette, SANS rien installer sur le serveur.

Firefox (Playwright) ouvre l'interface ; la requête de styles/<thème>/custom.js est interceptée et palettes-ui.js
y est ajouté dans le navigateur de test seulement. Screenshots without installing anything on the server.

  python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install firefox
  .venv/bin/python tests/captures.py --url http://domoticz:8080 DOSSIER dracula nord origine \\
      [--pages accueil,courbe] [--courbe IDX] [--arrondi 2] [--langue en] [--anonymise]

palette : identifiant (voir PALETTES dans palettes-ui.js) ou « origine ». --anonymise remplace les noms des
appareils par des noms génériques (captures à publier). --langue force la langue de l'interface pendant la capture.
Proxy : HTTP_PROXY est utilisé s'il est défini (identifiants compris).
"""
import argparse
import os
import re
import sys
import urllib.parse

from playwright.sync_api import sync_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
BLOC = os.path.join(ICI, "..", "palettes-ui.js")
DEBUT = "/* >>> PALETTES UI (début)"
FIN = "/* <<< PALETTES UI (fin) */"
NOMS = ["Living room", "Kitchen", "Bedroom", "Office", "Bathroom", "Garden", "Garage", "Hallway", "Porch", "Attic",
        "Cellar", "Terrace", "Heat pump", "Boiler", "Solar panels", "Power meter", "Water meter", "Gas meter",
        "Weather station", "Rain gauge", "Wind", "Doorbell", "Front door", "Lamp", "TV", "Radio", "Fan", "Heater"]
ANONYMISE = """(noms) => {
  const vus = new Map(); let i = 0;
  const nom = (t) => { t = t.trim(); if (!vus.has(t)) vus.set(t, noms[i++ % noms.length]); return vus.get(t); };
  document.querySelectorAll('#name, .item-name, td#name, .widget-name').forEach(e => {
    if (e.children.length === 0 && e.textContent.trim()) e.textContent = nom(e.textContent);
  });
  document.querySelectorAll('h1, h2').forEach(e => {
    const m = /^(Log|Journal)\\s*:\\s*(.+)$/.exec(e.textContent.trim());
    if (m) e.textContent = m[1] + ': ' + nom(m[2]);
  });
  // coordonnées GPS (Paramètres → Localisation) et tout champ qui ressemble à une latitude/longitude
  document.querySelectorAll('input').forEach(e => {
    if (/lat|lon/i.test(e.id + e.name) || /^-?\d{1,3}\.\d{3,}$/.test(e.value)) e.value = '0.00000';
  });
  document.querySelectorAll('*').forEach(e => {
    if (e.children.length === 0 && /-?\d{1,3}\.\d{4,}\s*[,;]\s*-?\d{1,3}\.\d{4,}/.test(e.textContent)) e.textContent = '0.0000, 0.0000';
  });
  // lever et coucher du soleil (situent la maison à quelques dizaines de km près)
  document.querySelectorAll('#jsTbSunRise, #jsTbSunSet').forEach(e => { e.textContent = '--:--'; });
  document.querySelectorAll('*').forEach(e => {
    if (e.textContent.length < 120 && /sun ?(rise|set)|lever|coucher|aube|crépuscule/i.test(e.textContent)) {
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeValue = n.nodeValue.replace(/\d{1,2}:\d{2}/g, '--:--');
    }
  });
  document.querySelectorAll('.highcharts-title').forEach(e => { e.style.visibility = 'visible'; });
}"""


def proxy():
    brut = os.environ.get("HTTP_PROXY") or os.environ.get("http_proxy")
    if not brut:
        return None
    u = urllib.parse.urlsplit(brut)
    p = {"server": "http://%s:%s" % (u.hostname, u.port)}
    if u.username:
        p.update(username=urllib.parse.unquote(u.username), password=urllib.parse.unquote(u.password or ""))
    return p


def ferme_fenetres(pg):
    for b in pg.locator(".modal-footer button").all():
        try:
            if b.is_visible():
                b.click()
                pg.wait_for_timeout(500)
        except Exception:
            pass


def main():
    a = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    a.add_argument("dossier")
    a.add_argument("palettes", nargs="*", default=["dracula"])
    a.add_argument("--url", default="http://localhost:8080")
    a.add_argument("--pages", default="accueil,courbe,reglages,menu")
    a.add_argument("--courbe", default="", help="idx d'un capteur de température pour la page « courbe »")
    a.add_argument("--largeur", type=int, default=1400)
    a.add_argument("--hauteur", type=int, default=900)
    a.add_argument("--arrondi", type=float, default=None)
    a.add_argument("--langue", default="")
    a.add_argument("--anonymise", action="store_true")
    o = a.parse_args()
    pages = {"accueil": "#/Dashboard", "interrupteurs": "#/LightSwitches", "temperature": "#/Temperature",
             "meteo": "#/Weather", "mesures": "#/Utility", "reglages": "#/Setup", "menu": "#/Dashboard",
             "courbe": "#/Devices/%s/Log" % o.courbe}
    os.makedirs(o.dossier, exist_ok=True)
    bloc = open(BLOC, encoding="utf-8").read()
    erreurs_total = 0

    with sync_playwright() as pw:
        nav = pw.firefox.launch(proxy=proxy())
        for palette in o.palettes:
            ctx = nav.new_context(viewport={"width": o.largeur, "height": o.hauteur})
            init = "localStorage.removeItem('dzPalette');" if palette == "origine" else \
                "localStorage.setItem('dzPalette', %r);" % palette
            if o.arrondi is not None:
                init += "localStorage.setItem('dzArrondi', '%g');" % o.arrondi
            ctx.add_init_script("try{%s}catch(e){}" % init)

            def custom_js(route):
                r = route.fetch()
                texte = re.sub(re.escape(DEBUT) + r".*?" + re.escape(FIN), "", r.text(), flags=re.S)
                route.fulfill(response=r, body=texte.rstrip() + "\n\n" + bloc)
            ctx.route(re.compile(r".*/styles/[^/]+/custom\.js.*"), custom_js)
            pg = ctx.new_page()
            erreurs = []
            pg.on("pageerror", lambda e: erreurs.append(str(e)))
            for nom in o.pages.split(","):
                if nom == "courbe" and not o.courbe:
                    print("page « courbe » ignorée : --courbe IDX manquant", file=sys.stderr)
                    continue
                pg.goto(o.url.rstrip("/") + "/" + pages[nom], wait_until="networkidle", timeout=60000)
                pg.wait_for_timeout(2500)
                if o.langue:     # langue forcée dans ce navigateur seulement
                    pg.evaluate("""(l) => { if (window.SetLanguage) { SetLanguage(l); }
                        const inj = window.angular && angular.element(document.body).injector();
                        if (inj) { inj.get('$rootScope').config.language = l; inj.get('$route').reload(); } }""",
                                o.langue)
                    pg.wait_for_timeout(2500)
                ferme_fenetres(pg)
                if o.anonymise:
                    pg.evaluate(ANONYMISE, NOMS)
                if nom == "menu":
                    pg.click("#palettes-ui-bouton a")
                    pg.wait_for_timeout(500)
                suffixe = "" if o.arrondi is None else "-arrondi%g" % o.arrondi
                f = os.path.join(o.dossier, "%s-%s%s.png" % (palette, nom, suffixe))
                pg.screenshot(path=f)
                print(f)
            if erreurs:
                erreurs_total += len(erreurs)
                print("ERREURS JS (%s) : %s" % (palette, " | ".join(erreurs[:5])), file=sys.stderr)
            ctx.close()
        nav.close()
    return 1 if erreurs_total else 0


if __name__ == "__main__":
    sys.exit(main())
