# Domoticz Palettes

*[Version française](README.fr.md)*

Colour palettes for the [Domoticz](https://www.domoticz.com) web interface **and its charts**, chosen per device,
plus a corner-rounding slider. 24 well-known palettes from code editors and popular applications.

![Palette menu (Dracula)](screenshots/dracula-menu.png)

- **One click**: a **Palette** entry is added to the navigation bar. Pick a palette and the page reloads with it.
  « Domoticz original » brings everything back.
- **Per device**: the choice is stored in the browser (`localStorage`). Your PC can use Dracula, the kitchen
  tablet Solarized Light and the TV the original look. Nothing is written to Domoticz, no restart, no database
  change.
- **Charts follow**: temperature stays “yellow”, setpoint “green”, humidity “blue”… with the palette's own yellow,
  green and blue. Transparency, zones and gradients are kept; heatmaps are left untouched.
- **Corner rounding**: a slider at the bottom of the menu multiplies every corner radius by 0 (square corners) to
  3, with live preview. Circles and pills stay round.
- **9 languages**: English, Français, Deutsch, Italiano, Español, Nederlands (Vlaams), Português, Polski,
  Українська — follows the Domoticz UI language, English otherwise.
- **Readable**: every palette is tested for text contrast (WCAG AA, ≥ 4.5:1 on backgrounds, widgets and dialogs).

## Palettes

| Family | Palettes |
|---|---|
| Dark editors | Dracula, One Dark (Atom), Monokai, Nord, Gruvbox Dark, Tokyo Night, Catppuccin Mocha, VS Code Dark+, Solarized Dark, Notepad++ Obsidian |
| Light editors | Solarized Light, VS Code Light+, GitHub Light, Catppuccin Latte, Gruvbox Light, Notepad++ (default) |
| Applications | Windows 11 (dark), macOS (dark), Material You (Android), GitHub Dark, Spotify, Discord |
| High readability | High contrast (black, white text, yellow accents), Okabe-Ito (colour-blind safe, Okabe & Ito 2008) |

Colours come from each project's official palette (source quoted in the code). When a palette lacks a hue
(no cyan in Notepad++, for instance), it is completed in the same spirit and marked so. The application palettes
are *inspired by* the colours of those products; they are not affiliated with or endorsed by their owners.

## Screenshots

| | Dashboard | Chart |
|---|---|---|
| Domoticz original | ![](screenshots/origine-accueil.png) | ![](screenshots/origine-courbe.png) |
| Dracula | ![](screenshots/dracula-accueil.png) | ![](screenshots/dracula-courbe.png) |
| Nord | ![](screenshots/nord-accueil.png) | ![](screenshots/nord-courbe.png) |
| Solarized Light | ![](screenshots/solarized-light-accueil.png) | ![](screenshots/solarized-light-courbe.png) |
| Catppuccin Latte | ![](screenshots/catppuccin-latte-accueil.png) | ![](screenshots/catppuccin-latte-courbe.png) |
| High contrast | ![](screenshots/contraste-accueil.png) | ![](screenshots/contraste-courbe.png) |
| Okabe-Ito | ![](screenshots/okabe-ito-accueil.png) | ![](screenshots/okabe-ito-courbe.png) |

Corner rounding ×3 (Dracula) and ×0 (Tokyo Night):

| ×3 | ×0 |
|---|---|
| ![](screenshots/dracula-accueil-arrondi3.png) | ![](screenshots/tokyo-night-accueil-arrondi0.png) |

Settings page, GitHub Light: ![](screenshots/github-light-reglages.png)

## Install

Requirements: Domoticz with the current web UI (tested with **2026.4**, build 18556, theme `default`). On the
Domoticz machine:

```
git clone https://github.com/Potatof/domoticz-palettes.git
cd domoticz-palettes
./install.sh                          # finds ~/domoticz/www, /home/pi/domoticz/www, /opt/domoticz/www…
./install.sh --www /path/to/domoticz/www --theme default    # explicit folder / one theme only
```

Then reload the Domoticz page with **Ctrl+F5**. The script appends the block to `www/styles/<theme>/custom.js`
(all themes by default), replacing a previous version; running it again is harmless.

- **Docker**: run it against the mapped `www` folder, or copy `palettes-ui.js` to the end of
  `styles/<theme>/custom.js` yourself (keep its first and last lines: they mark the block).
- **After a Domoticz update**: the update restores the original `custom.js`. Run `./install.sh` again.
- **Uninstall**: `./install.sh --remove`. Your palette choice stays in each browser's storage but has no effect.

## How it works

- The Domoticz UI is built on ~70 CSS variables (`--dz-*`). The block computes them from the palette's 15 colours
  (background, secondary background, surface, border, text, muted text, accent, red, orange, yellow, green, cyan,
  blue, purple, magenta), plus a few rules for colours Domoticz hard-codes for its dark blue theme (navigation bar,
  tabs, section titles, chart zoom buttons, log).
- Charts: `Highcharts.setOptions` for background, text and grid; series creation is intercepted and each colour is
  replaced by the palette colour **of the same hue** (greys → text or muted text).
- Corner rounding: Domoticz has no global setting (≈ 520 `border-radius` declarations). The block reads the
  Domoticz style sheets once loaded and adds one style sheet that restates each radius multiplied, with the same
  selector.

Known limits: device icons (images) and custom pages with their own styles keep their colours.

## Add or tweak a palette

1. Add an entry to `PALETTES` at the top of `palettes-ui.js`: `id`, `nom` (name), `famille`
   (`sombres`, `clairs`, `apps`, `lisibilite`), `sombre` (dark?), `source`, and the 15 colours
   `bg bg2 surface border fg muted accent red orange yellow green cyan blue purple magenta`.
2. `node tests/palettes-ui-test.js`: valid colours, text contrast, dark/light consistency, translations.
3. Screenshots without installing anything (the block is injected in the test browser only):

   ```
   python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install firefox
   .venv/bin/python tests/captures.py --url http://domoticz:8080 /tmp/shots my-palette origine \
       --pages accueil,courbe,menu --courbe <temperature sensor idx> --langue en --anonymise
   ```
   `--anonymise` replaces device names, GPS coordinates and sunrise/sunset times (screenshots meant for sharing).

Translations: one entry per language in `TEXTES`; the test checks that every language has every key.

Code comments are in French (the author's language); this README and the UI are multilingual. Pull requests
welcome.

## License

[MIT](LICENSE) © 2026 Potatof. Palette colours belong to their respective projects (Dracula, Nord, Catppuccin,
Solarized, Gruvbox, Tokyo Night, One Dark, Monokai, VS Code, Notepad++, GitHub Primer: all published under open
licences) and are used here as colour values only.
