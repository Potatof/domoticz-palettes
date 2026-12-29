#!/usr/bin/env python3
"""Buttons, menus and table headers under every palette, on a real Domoticz (read only: every command is blocked).
The local palettes-ui.js replaces the installed one, except with --installed.
Usage: python buttons.py URL FOLDER [--installed]      (HTTP_PROXY is honoured)"""
import os, pathlib, re, sys
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright
URL, D, INSTALLED = sys.argv[1].rstrip("/"), pathlib.Path(sys.argv[2]), "--installed" in sys.argv
BLOCK = (pathlib.Path(__file__).resolve().parents[1] / "palettes-ui.js").read_text()
D.mkdir(parents=True, exist_ok=True)
PAGES = ("LightSwitches", "Devices", "Hardware", "Setup", "Users", "Log")
SHOTS = ("dracula", "solarized-light", "nord", "github-light")
CHECK = r"""()=>{
 const P=dzPalettesUI, st=document.getElementById('palettes-ui'), n=t=>(t.match(/[\d.]+/g)||[]).map(Number), hex=a=>'#'+a.slice(0,3).map(v=>('0'+Math.round(v).toString(16)).slice(-2)).join('');
 const els=[...document.querySelectorAll('.label-info,.btn:not(.btn-icon):not(.btn-link),.btnsmall,.btnsmall-sel,.btnstyle,.btnstyle3,.btnstyle3-sel,.btnstylerev,#appnavbar>li>a,.dropdown-menu li a,.dataTables_wrapper thead th,.fg-toolbar,.dataTables_paginate .fg-button,.sub-tabs a')]
   .filter(e=>e.offsetParent&&e.offsetWidth>8&&e.innerText.trim()&&!e.closest('#palettes-ui-menu')&&!/log-filter/.test(e.className)), seen={}, bad={};
 function back(e){let l=[];for(;e;e=e.parentElement){const c=n(getComputedStyle(e).backgroundColor),a=c.length>3?c[3]:1;if(a>0){l.push([c,a]);if(a===1)break}}let r=[255,255,255];l.reverse().forEach(([c,a])=>{r=r.map((v,i)=>v*(1-a)+c[i]*a)});return r}
 P.PALETTES.forEach(p=>{st.textContent=P.feuille(p);els.forEach(e=>{const c=getComputedStyle(e),t=n(c.color),b=back(e),k=P.contraste(hex(t),hex(b)),nom=e.tagName+'.'+String(e.className).replace(/ng-\S+/g,'').trim().split(/\s+/).join('.')+(e.closest('.dropdown-menu')?' (menu)':'');
   seen[nom]=1; if(/url\(|gradient/.test(c.backgroundImage)) bad[nom+' : picture']=c.backgroundImage.slice(0,60); if(k<3) bad[nom+' : contrast']=[p.id,k.toFixed(1),hex(t),hex(b)].join(' ');});
   document.querySelectorAll('.btn-default.active,.btn-selected').forEach(e=>{const f=[...e.parentElement.children].find(x=>x!==e&&/btn/.test(x.className)&&!/active|btn-selected/.test(x.className));if(f&&e.offsetParent&&P.contraste(hex(back(e)),hex(back(f)))<1.3) bad['selected button not visible']=p.id});
   const l=document.querySelector('.label-info');if(l&&hex(n(getComputedStyle(l).backgroundColor))!==p.c.cyan.toLowerCase()) bad['label']=p.id;
   const s=document.querySelector('thead .DataTables_sort_icon');if(s&&!p.sombre&&getComputedStyle(s).filter==='none') bad['sort arrow']=p.id});
 return {n:els.length,kinds:Object.keys(seen).length,bad:bad,palettes:P.PALETTES.length}}"""
failures = 0
with sync_playwright() as pw:
    o = {}
    if os.environ.get("HTTP_PROXY"):
        u = urlsplit(os.environ["HTTP_PROXY"])
        o["proxy"] = {"server": f"http://{u.hostname}:{u.port}", "username": unquote(u.username or ""), "password": unquote(u.password or ""), "bypass": "<-loopback>"}
    nav = pw.chromium.launch(**o); pg = nav.new_context(viewport={"width": 1280, "height": 800}, locale="fr-FR", reduced_motion="reduce").new_page()
    pg.route("**/*", lambda r: r.abort() if r.request.method != "GET" or "switchlight" in r.request.url or "fonts.g" in r.request.url else r.continue_())
    def js(r):
        x = r.fetch(); r.fulfill(response=x, body=re.sub(r"/\* >>> PALETTES UI .*?<<< PALETTES UI \(fin\) \*/", "", x.text(), flags=re.S) + "\n" + BLOCK)
    if not INSTALLED: pg.route("**/custom.js*", js)
    pg.add_init_script("localStorage.setItem('dzPalette','dracula')")
    for page in PAGES:
        pg.goto(f"{URL}/#/{page}", wait_until="domcontentloaded"); pg.wait_for_timeout(2200)
        pg.add_style_tag(content="*{transition:none!important}")
        pg.evaluate("document.querySelectorAll('.modal,.modal-backdrop').forEach(e=>e.remove())")
        for menu in (".clcustommenu > a", "li[has-permission=Admin] > a"):
            pg.click(menu); pg.wait_for_timeout(150); r = pg.evaluate(CHECK); failures += bool(r["bad"])
            print("  FAILED" if r["bad"] else "  ok    ", page, menu, r["n"], "items,", r["palettes"], "palettes", r["bad"] or "")
            if "custommenu" in menu and page in ("LightSwitches", "Devices", "Setup", "Hardware"):
                for p in SHOTS:
                    pg.evaluate("p=>{document.getElementById('palettes-ui').textContent=dzPalettesUI.feuille(dzPalettesUI.PALETTES.find(x=>x.id===p)||dzPalettesUI.PALETTES[0])}", p); pg.screenshot(path=str(D / f"{page}-{p}.png"))
            pg.mouse.click(5, 790)
    nav.close()
print("ALL GOOD" if not failures else f"{failures} FAILED"); sys.exit(bool(failures))
