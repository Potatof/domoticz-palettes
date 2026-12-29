# Domoticz Palettes

*[Version française](README.fr.md)*

> **Requires Domoticz 2026.2 or later** (tested with 2026.4, build 18751).
>
> Discussion: [Domoticz forum topic](https://forum.domoticz.com/viewtopic.php?t=45376) — questions, feedback and screenshots welcome.

Colour palettes for the [Domoticz](https://www.domoticz.com) web interface **and its charts**, chosen per device,
plus a corner-rounding slider. 29 well-known palettes from code editors and popular applications, chosen for
varied backgrounds (not only neutral greys) and softened text colours.

![Palette menu (Dracula)](screenshots/dracula-menu.png)

- **One click**: a **Palette** entry is added to the **Setup** menu (or **Other**, for users who are not administrators). Pick a palette and the page reloads with it. The palette in use is named at the top of the menu and ticked in the list.
  « Domoticz original » brings everything back.
- **Per device**: the choice is stored in the browser (`localStorage`). Your PC can use Dracula, the kitchen
  tablet Solarized Light and the TV the original look. Nothing is written to Domoticz, no restart, no database
  change.
- **Charts follow**: temperature stays “yellow”, setpoint “green”, humidity “blue”… with the palette's own yellow,
  green and blue. Transparency, zones and gradients are kept; heatmaps are left untouched.
- **Buttons, menus and table headers** follow the palette too, on every page.
- **Corner rounding**: a slider at the bottom of the menu multiplies every corner radius by 0 (square corners) to
  3, with live preview. Circles and pills stay round.
- **9 languages**: English, Français, Deutsch, Italiano, Español, Nederlands (Vlaams), Português, Polski,
  Українська — follows the Domoticz UI language, English otherwise.
- **Icons**: device pictures keep their colours; the companion add-on [Domoticz Icons](https://github.com/Potatof/domoticz-icons)
  redraws them in five styles, in the colours of the palette.
- **Readable**: every palette is tested for text contrast (WCAG AA, ≥ 4.5:1 on backgrounds, widgets and dialogs).

## Palettes

| Family | Palettes |
|---|---|
| Dark editors | Dracula, One Dark (Atom), Monokai, Nord, Gruvbox Dark, Tokyo Night, Catppuccin Mocha, VS Code Dark+, Solarized Dark, Notepad++ Obsidian, Everforest Dark, Kanagawa, Night Owl, Zenburn, Monokai Pro |
| Light editors | Solarized Light, VS Code Light+, GitHub Light, Catppuccin Latte, Gruvbox Light, Rosé Pine Dawn, Tokyo Night Day, Kanagawa Lotus |
| Applications | Material You (Android), GitHub Dark, Spotify, Discord |
| High readability | High contrast (black, white text, yellow accents), Okabe-Ito (colour-blind safe, Okabe & Ito 2008) |

Colours come from each project's official palette (source quoted in the code). When a palette lacks a hue
(no cyan in Notepad++ Obsidian, for instance), it is completed in the same spirit and marked so. The application palettes
are *inspired by* the colours of those products; they are not affiliated with or endorsed by their owners.

## Screenshots

| | Dashboard | Chart |
|---|---|---|
| Domoticz original | ![](screenshots/original-dashboard.png) | ![](screenshots/original-chart.png) |
| Dracula | ![](screenshots/dracula-dashboard.png) | ![](screenshots/dracula-chart.png) |
| Nord | ![](screenshots/nord-dashboard.png) | ![](screenshots/nord-chart.png) |
| Solarized Light | ![](screenshots/solarized-light-dashboard.png) | ![](screenshots/solarized-light-chart.png) |
| Catppuccin Latte | ![](screenshots/catppuccin-latte-dashboard.png) | ![](screenshots/catppuccin-latte-chart.png) |
| High contrast | ![](screenshots/contraste-dashboard.png) | ![](screenshots/contraste-chart.png) |
| Okabe-Ito | ![](screenshots/okabe-ito-dashboard.png) | ![](screenshots/okabe-ito-chart.png) |

Corner rounding ×3 (Dracula) and ×0 (Tokyo Night):

| ×3 | ×0 |
|---|---|
| ![](screenshots/dracula-dashboard-rounding3.png) | ![](screenshots/tokyo-night-dashboard-rounding0.png) |

Buttons, menus and table headers follow the palette too:

| Dracula | Solarized Light |
|---|---|
| ![](screenshots/dracula-switches.png) | ![](screenshots/solarized-light-switches.png) |

Settings page, GitHub Light: ![](screenshots/github-light-settings.png)

## Install

Requirements: **Domoticz 2026.2 or later**. That release introduced the CSS-variable theming (`www/css/variables.css`)
this add-on relies on; on older versions the interface would barely change, so `install.sh` refuses to install
there (`--force` to try anyway). Tested with **2026.4** (build 18751, theme `default`); 2026.2 and 2026.3 have the
same files and style rules but were not tried. On the Domoticz machine:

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

Known limits: device icons (images) and custom pages with their own styles keep their colours. For the icons, see the companion add-on
[Domoticz Icons](https://github.com/Potatof/domoticz-icons): one consistent icon set in five styles, which follows the palette in use.

## Add or tweak a palette

1. Add an entry to `PALETTES` at the top of `palettes-ui.js`: `id`, `nom` (name), `famille`
   (`sombres`, `clairs`, `apps`, `lisibilite`), `sombre` (dark?), `source`, and the 15 colours
   `bg bg2 surface border fg muted accent red orange yellow green cyan blue purple magenta`.
2. `node tests/palettes-ui-test.js`: valid colours, text contrast, dark/light consistency, translations.
3. Screenshots without installing anything (the block is injected in the test browser only):

   ```
   python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install firefox
   .venv/bin/python tests/captures.py --url http://domoticz:8080 /tmp/shots my-palette original \
       --pages dashboard,chart,menu --chart <temperature sensor idx> --language en --anonymize
   ```
   `--anonymize` replaces device names, GPS coordinates and sunrise/sunset times (screenshots meant for sharing:
   check them before publishing anyway).

Translations: one entry per language in `TEXTES`; the test checks that every language has every key.

Code comments are in English; some identifiers and data keys are French words (the author's language), they are
explained in the code. Pull requests welcome.

## Disclaimer

This project is provided **"as is"**, without warranty of any kind, express or implied, including but not limited to
fitness for a particular purpose. Installing and using it is **at your own risk**. The author shall not be held
liable for any damage, data loss, malfunction or downtime of your Domoticz installation, your home automation or
any connected equipment, whether direct or indirect, resulting from its installation, use or inability to use it.

- It only changes how the web interface looks, in your browser. It sends no command to devices and writes nothing to
  the Domoticz database, settings or scripts; the installer only edits `www/styles/<theme>/custom.js`.
- **Back up** your Domoticz installation (at least `custom.js`) before installing, as with any modification.
- It is an independent project, **not affiliated with or endorsed by** the Domoticz team, nor by the owners of the
  products whose colours inspired some palettes (Microsoft, Google, GitHub, Spotify, Discord…). All
  trademarks belong to their respective owners.
- Domoticz evolves: a future version may change its interface and break or alter this add-on. Requires
  Domoticz 2026.2 or later; tested with 2026.4 (builds 18706 and 18751) only. Support is best effort, through GitHub issues.

See also the [MIT License](LICENSE), which governs the use of this software.

## License

[MIT](LICENSE) © 2026 Potatof. Palette colours belong to their respective projects (Dracula, Nord, Catppuccin,
Solarized, Gruvbox, Tokyo Night, One Dark, Monokai, Monokai Pro, VS Code, Notepad++, GitHub Primer, Everforest,
Kanagawa, Night Owl, Zenburn, Rosé Pine) and are used here as colour values only.
