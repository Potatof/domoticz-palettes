#!/usr/bin/env python3
"""Screenshots of Domoticz with a palette, WITHOUT installing anything on the server.

Firefox (Playwright) opens the Domoticz UI; the request for styles/<theme>/custom.js is intercepted and
palettes-ui.js is appended to it in the test browser only.

  python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install firefox
  .venv/bin/python tests/captures.py --url http://domoticz:8080 FOLDER dracula nord original \\
      [--pages dashboard,chart] [--chart IDX] [--rounding 2] [--language en] [--anonymize]

palette: an id from PALETTES in palettes-ui.js, or « original » (no palette). --anonymize replaces device names,
GPS coordinates and sunrise/sunset times (screenshots meant for sharing: check them anyway before publishing).
--language forces the UI language in the test browser. Proxy: HTTP_PROXY is used when set (credentials included).
"""
import argparse
import os
import re
import sys
import urllib.parse

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
BLOCK = os.path.join(HERE, "..", "palettes-ui.js")
# block markers (French words, kept for compatibility with existing installations)
START = "/* >>> PALETTES UI (début)"
END = "/* <<< PALETTES UI (fin) */"
NAMES = ["Living room", "Kitchen", "Bedroom", "Office", "Bathroom", "Garden", "Garage", "Hallway", "Porch", "Attic",
         "Cellar", "Terrace", "Heat pump", "Boiler", "Solar panels", "Power meter", "Water meter", "Gas meter",
         "Weather station", "Rain gauge", "Wind", "Doorbell", "Front door", "Lamp", "TV", "Radio", "Fan", "Heater"]
ANONYMIZE = """(names) => {
  const seen = new Map(); let i = 0;
  const name = (t) => { t = t.trim(); if (!seen.has(t)) seen.set(t, names[i++ % names.length]); return seen.get(t); };
  // device names (widgets) and log page titles
  document.querySelectorAll('#name, .item-name, td#name, .widget-name').forEach(e => {
    if (e.children.length === 0 && e.textContent.trim()) e.textContent = name(e.textContent);
  });
  document.querySelectorAll('h1, h2').forEach(e => {
    const m = /^(Log|Journal)\\s*:\\s*(.+)$/.exec(e.textContent.trim());
    if (m) e.textContent = m[1] + ': ' + name(m[2]);
  });
  // GPS coordinates (Settings → Location) and any field that looks like a latitude/longitude
  document.querySelectorAll('input').forEach(e => {
    if (/lat|lon/i.test(e.id + e.name) || /^-?\\d{1,3}\\.\\d{3,}$/.test(e.value)) e.value = '0.00000';
  });
  document.querySelectorAll('*').forEach(e => {
    if (e.children.length === 0 && /-?\\d{1,3}\\.\\d{4,}\\s*[,;]\\s*-?\\d{1,3}\\.\\d{4,}/.test(e.textContent))
      e.textContent = '0.0000, 0.0000';
  });
  // sunrise and sunset times (together with the date they locate the house within a few tens of km)
  document.querySelectorAll('#jsTbSunRise, #jsTbSunSet').forEach(e => { e.textContent = '--:--'; });
  document.querySelectorAll('*').forEach(e => {
    if (e.textContent.length < 120 && /sun ?(rise|set)|lever|coucher|aube|crépuscule/i.test(e.textContent)) {
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeValue = n.nodeValue.replace(/\\d{1,2}:\\d{2}/g, '--:--');
    }
  });
}"""


def proxy():
    raw = os.environ.get("HTTP_PROXY") or os.environ.get("http_proxy")
    if not raw:
        return None
    u = urllib.parse.urlsplit(raw)
    p = {"server": "http://%s:%s" % (u.hostname, u.port)}
    if u.username:
        p.update(username=urllib.parse.unquote(u.username), password=urllib.parse.unquote(u.password or ""))
    return p


def close_dialogs(pg):
    """Closes the « Tips & Tricks » dialog shown to a new browser profile."""
    for b in pg.locator(".modal-footer button").all():
        try:
            if b.is_visible():
                b.click()
                pg.wait_for_timeout(500)
        except Exception:
            pass


def main():
    a = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    a.add_argument("folder")
    a.add_argument("palettes", nargs="*", default=["dracula"])
    a.add_argument("--url", default="http://localhost:8080")
    a.add_argument("--pages", default="dashboard,chart,settings,menu")
    a.add_argument("--chart", default="", help="idx of a temperature sensor, for the « chart » page")
    a.add_argument("--width", type=int, default=1400)
    a.add_argument("--height", type=int, default=900)
    a.add_argument("--rounding", type=float, default=None, help="corner rounding factor, 0 to 3")
    a.add_argument("--language", default="")
    a.add_argument("--browser", default="firefox", choices=("firefox", "chromium"))
    a.add_argument("--anonymize", action="store_true")
    o = a.parse_args()
    pages = {"dashboard": "#/Dashboard", "switches": "#/LightSwitches", "temperature": "#/Temperature",
             "weather": "#/Weather", "utility": "#/Utility", "settings": "#/Setup", "menu": "#/Dashboard",
             "chart": "#/Devices/%s/Log" % o.chart}
    os.makedirs(o.folder, exist_ok=True)
    block = open(BLOCK, encoding="utf-8").read()
    errors_total = 0

    with sync_playwright() as pw:
        px = proxy()
        if px and o.browser == "chromium":
            px["bypass"] = "<-loopback>"      # otherwise private addresses skip the proxy
        browser = getattr(pw, o.browser).launch(proxy=px)
        for palette in o.palettes:
            ctx = browser.new_context(viewport={"width": o.width, "height": o.height})
            init = "localStorage.removeItem('dzPalette');" if palette == "original" else \
                "localStorage.setItem('dzPalette', %r);" % palette
            if o.rounding is not None:
                init += "localStorage.setItem('dzArrondi', '%g');" % o.rounding
            ctx.add_init_script("try{%s}catch(e){}" % init)

            def custom_js(route):
                r = route.fetch()
                text = re.sub(re.escape(START) + r".*?" + re.escape(END), "", r.text(), flags=re.S)
                route.fulfill(response=r, body=text.rstrip() + "\n\n" + block)
            ctx.route(re.compile(r".*/styles/[^/]+/custom\.js.*"), custom_js)
            pg = ctx.new_page()
            errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            for name in o.pages.split(","):
                if name == "chart" and not o.chart:
                    print("page « chart » skipped: --chart IDX missing", file=sys.stderr)
                    continue
                pg.goto(o.url.rstrip("/") + "/" + pages[name], wait_until="networkidle", timeout=60000)
                pg.wait_for_timeout(2500)
                if o.language:     # language forced in this browser only
                    pg.evaluate("""(l) => { if (window.SetLanguage) { SetLanguage(l); }
                        const inj = window.angular && angular.element(document.body).injector();
                        if (inj) { inj.get('$rootScope').config.language = l; inj.get('$route').reload(); } }""",
                                o.language)
                    pg.wait_for_timeout(2500)
                    # static texts outside the route (navigation bar since 2026.4 build 18706): translate again
                    pg.evaluate("""() => { if (window.$ && $.t) document.querySelectorAll('[data-i18n]').forEach(e => {
                        if (e.children.length === 0) e.textContent = $.t(e.getAttribute('data-i18n')); }); }""")
                close_dialogs(pg)
                if o.anonymize:
                    pg.evaluate(ANONYMIZE, NAMES)
                if name == "menu":
                    if not pg.evaluate("document.getElementById('palettes-ui-bouton').offsetParent !== null"):
                        pg.click("li[has-permission=Admin] > a")      # Setup menu
                    pg.click("#palettes-ui-bouton a")
                    pg.wait_for_timeout(500)
                suffix = "" if o.rounding is None else "-rounding%g" % o.rounding
                f = os.path.join(o.folder, "%s-%s%s.png" % (palette, name, suffix))
                if o.anonymize:    # again: Domoticz refreshes some fields (sunrise/sunset) every few seconds
                    pg.evaluate(ANONYMIZE, NAMES)
                pg.screenshot(path=f)
                print(f)
            if errors:
                errors_total += len(errors)
                print("JS ERRORS (%s): %s" % (palette, " | ".join(errors[:5])), file=sys.stderr)
            ctx.close()
        browser.close()
    return 1 if errors_total else 0


if __name__ == "__main__":
    sys.exit(main())
