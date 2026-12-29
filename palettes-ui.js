/* >>> PALETTES UI (début)
 *
 * Domoticz Palettes — https://github.com/Potatof/domoticz-palettes — MIT License, (c) 2026 Potatof
 *
 * Colour palettes for the Domoticz web UI and its charts (Highcharts), chosen per device. A « Palette » entry is
 * added to the navigation bar; the choice is kept in the browser (localStorage « dzPalette », « dzArrondi »):
 * nothing is written to Domoticz. A slider multiplies every corner radius by 0 (square) to 3.
 * Install: append this block to www/styles/<theme>/custom.js (install.sh does it). Languages: en fr de it es nl
 * pt pl uk (Domoticz UI language, English otherwise). Requires Domoticz 2026.2 or later (CSS-variable theming).
 *
 * UI: the Domoticz CSS variables --dz-* are computed from the palette's 15 colours, plus a few rules for colours
 * that Domoticz hard-codes. Charts: each series colour is replaced by the palette colour of the same hue
 * (transparency kept); heatmaps are left untouched.
 * Rounding: the border-radius declarations of the Domoticz style sheets are read at load time and restated,
 * multiplied by the chosen factor.
 * Start and end markers (first and last lines, French words included): do not change them, install.sh and existing
 * installations use them to find and replace this block.
 *
 * Provided "as is", without warranty of any kind; install and use at your own risk (see README and LICENSE).
 */
(function (racine) {
	'use strict';
	var CLE = 'dzPalette';

	/* Colours of each palette:
	 *   bg background, bg2 secondary background (navigation bar, dialogs), surface (widgets), border,
	 *   fg text, muted dimmed text, accent, then the hues red orange yellow green cyan blue purple magenta.
	 * Field names are French: nom = name, famille = family (sombres = dark editors, clairs = light editors,
	 * apps = applications, lisibilite = high readability), sombre = dark palette, suffixe / cle = translated parts
	 * of the name.
	 * « completed »: hue missing from the original palette, chosen in the same spirit. */
	var PALETTES = [
		// ── Dark editors ──
		{ id: 'dracula', nom: 'Dracula', famille: 'sombres', sombre: true,
		  source: 'draculatheme.com/spec',
		  c: { bg: '#282a36', bg2: '#21222c', surface: '#343746', border: '#44475a', fg: '#f8f8f2', muted: '#a0a8cd',
		       accent: '#bd93f9', red: '#ff5555', orange: '#ffb86c', yellow: '#f1fa8c', green: '#50fa7b',
		       cyan: '#8be9fd', blue: '#6272a4', purple: '#bd93f9', magenta: '#ff79c6' } },
		{ id: 'one-dark', nom: 'One Dark (Atom)', famille: 'sombres', sombre: true,
		  source: 'github.com/atom/atom, packages/one-dark-syntax',
		  c: { bg: '#282c34', bg2: '#21252b', surface: '#2c313a', border: '#3e4451', fg: '#abb2bf', muted: '#7f848e',
		       accent: '#61afef', red: '#e06c75', orange: '#d19a66', yellow: '#e5c07b', green: '#98c379',
		       cyan: '#56b6c2', blue: '#61afef', purple: '#c678dd', magenta: '#c678dd' } },
		{ id: 'monokai', nom: 'Monokai', famille: 'sombres', sombre: true,
		  source: 'monokai.nl (Wimer Hazenberg), Sublime Text',
		  c: { bg: '#272822', bg2: '#1e1f1c', surface: '#3e3d32', border: '#49483e', fg: '#f8f8f2', muted: '#a59f85',
		       accent: '#a6e22e', red: '#f92672', orange: '#fd971f', yellow: '#e6db74', green: '#a6e22e',
		       cyan: '#66d9ef', blue: '#66d9ef', purple: '#ae81ff', magenta: '#f92672' } },
		{ id: 'nord', nom: 'Nord', famille: 'sombres', sombre: true,
		  source: 'nordtheme.com/docs/colors-and-palettes',
		  c: { bg: '#2e3440', bg2: '#272c36', surface: '#3b4252', border: '#4c566a', fg: '#eceff4', muted: '#d8dee9',
		       accent: '#88c0d0', red: '#bf616a', orange: '#d08770', yellow: '#ebcb8b', green: '#a3be8c',
		       cyan: '#8fbcbb', blue: '#81a1c1', purple: '#b48ead', magenta: '#b48ead' } },
		{ id: 'gruvbox-dark', nom: 'Gruvbox Dark', famille: 'sombres', sombre: true,
		  source: 'github.com/morhetz/gruvbox',
		  c: { bg: '#282828', bg2: '#1d2021', surface: '#3c3836', border: '#504945', fg: '#ebdbb2', muted: '#a89984',
		       accent: '#fabd2f', red: '#fb4934', orange: '#fe8019', yellow: '#fabd2f', green: '#b8bb26',
		       cyan: '#8ec07c', blue: '#83a598', purple: '#d3869b', magenta: '#d3869b' } },
		{ id: 'tokyo-night', nom: 'Tokyo Night', famille: 'sombres', sombre: true,
		  source: 'github.com/folke/tokyonight.nvim (night)',
		  c: { bg: '#1a1b26', bg2: '#16161e', surface: '#292e42', border: '#3b4261', fg: '#c0caf5', muted: '#a9b1d6',
		       accent: '#7aa2f7', red: '#f7768e', orange: '#ff9e64', yellow: '#e0af68', green: '#9ece6a',
		       cyan: '#7dcfff', blue: '#7aa2f7', purple: '#bb9af7', magenta: '#ff007c' } },
		{ id: 'catppuccin-mocha', nom: 'Catppuccin Mocha', famille: 'sombres', sombre: true,
		  source: 'catppuccin.com/palette',
		  c: { bg: '#1e1e2e', bg2: '#181825', surface: '#313244', border: '#45475a', fg: '#cdd6f4', muted: '#a6adc8',
		       accent: '#cba6f7', red: '#f38ba8', orange: '#fab387', yellow: '#f9e2af', green: '#a6e3a1',
		       cyan: '#89dceb', blue: '#89b4fa', purple: '#cba6f7', magenta: '#f5c2e7' } },
		{ id: 'vscode-dark', nom: 'VS Code Dark+', famille: 'sombres', sombre: true,
		  source: 'github.com/microsoft/vscode, themes dark_plus + charts.* colours',
		  c: { bg: '#1e1e1e', bg2: '#181818', surface: '#252526', border: '#3c3c3c', fg: '#d4d4d4', muted: '#9d9d9d',
		       accent: '#007acc', red: '#f14c4c', orange: '#d18616', yellow: '#cca700', green: '#89d185',
		       cyan: '#4ec9b0', blue: '#3794ff', purple: '#b180d7', magenta: '#c586c0' } },
		{ id: 'solarized-dark', nom: 'Solarized Dark', famille: 'sombres', sombre: true,
		  source: 'ethanschoonover.com/solarized',
		  c: { bg: '#002b36', bg2: '#00212b', surface: '#073642', border: '#586e75', fg: '#93a1a1', muted: '#839496',
		       accent: '#268bd2', red: '#dc322f', orange: '#cb4b16', yellow: '#b58900', green: '#859900',
		       cyan: '#2aa198', blue: '#268bd2', purple: '#6c71c4', magenta: '#d33682' } },
		{ id: 'npp-obsidian', nom: 'Notepad++ Obsidian', famille: 'sombres', sombre: true,
		  source: 'Notepad++, themes/Obsidian.xml (red and cyan completed)',
		  c: { bg: '#293134', bg2: '#22282a', surface: '#2f393c', border: '#3f4b4e', fg: '#e0e2e4', muted: '#a0a9ad',
		       accent: '#678cb1', red: '#e3564b', orange: '#ec7600', yellow: '#ffcd22', green: '#93c763',
		       cyan: '#8cbbad', blue: '#678cb1', purple: '#a082bd', magenta: '#d39745' } },
		{ id: 'everforest-dark', nom: 'Everforest Dark', famille: 'sombres', sombre: true,
		  source: 'github.com/sainnhe/everforest (magenta = purple)',
		  c: { bg: '#2d353b', bg2: '#232a2e', surface: '#343f44', border: '#475258', fg: '#d3c6aa', muted: '#9da9a0',
		       accent: '#a7c080', red: '#e67e80', orange: '#e69875', yellow: '#dbbc7f', green: '#a7c080',
		       cyan: '#83c092', blue: '#7fbbb3', purple: '#d699b6', magenta: '#d699b6' } },
		{ id: 'kanagawa', nom: 'Kanagawa', famille: 'sombres', sombre: true,
		  source: 'github.com/rebelot/kanagawa.nvim (wave)',
		  c: { bg: '#1f1f28', bg2: '#16161d', surface: '#2a2a37', border: '#54546d', fg: '#dcd7ba', muted: '#c8c093',
		       accent: '#7e9cd8', red: '#e46876', orange: '#ffa066', yellow: '#e6c384', green: '#98bb6c',
		       cyan: '#7aa89f', blue: '#7e9cd8', purple: '#957fb8', magenta: '#d27e99' } },
		{ id: 'night-owl', nom: 'Night Owl', famille: 'sombres', sombre: true,
		  source: 'github.com/sdras/night-owl-vscode-theme',
		  c: { bg: '#011627', bg2: '#010e1a', surface: '#0b2942', border: '#1d3b53', fg: '#d6deeb', muted: '#8badc1',
		       accent: '#82aaff', red: '#ef5350', orange: '#f78c6c', yellow: '#ffcb8b', green: '#addb67',
		       cyan: '#7fdbca', blue: '#82aaff', purple: '#c792ea', magenta: '#ff5874' } },
		{ id: 'zenburn', nom: 'Zenburn', famille: 'sombres', sombre: true,
		  source: 'Zenburn (Jani Nurminen), purple completed',
		  c: { bg: '#3f3f3f', bg2: '#2b2b2b', surface: '#4f4f4f', border: '#5f5f5f', fg: '#dcdccc', muted: '#a6a68f',
		       accent: '#8cd0d3', red: '#cc9393', orange: '#dfaf8f', yellow: '#f0dfaf', green: '#7f9f7f',
		       cyan: '#93e0e3', blue: '#8cd0d3', purple: '#b09dc4', magenta: '#dc8cc3' } },
		{ id: 'monokai-pro', nom: 'Monokai Pro', famille: 'sombres', sombre: true,
		  source: 'monokai.pro (default filter)',
		  c: { bg: '#2d2a2e', bg2: '#221f22', surface: '#403e41', border: '#5b595c', fg: '#fcfcfa', muted: '#939293',
		       accent: '#ffd866', red: '#ff6188', orange: '#fc9867', yellow: '#ffd866', green: '#a9dc76',
		       cyan: '#78dce8', blue: '#78dce8', purple: '#ab9df2', magenta: '#ff6188' } },
		// ── Light editors ──
		{ id: 'solarized-light', nom: 'Solarized Light', famille: 'clairs', sombre: false,
		  source: 'ethanschoonover.com/solarized (secondary background lightened between base3 and base2 for readability)',
		  c: { bg: '#fdf6e3', bg2: '#f4eedb', surface: '#fffbef', border: '#d6cfb9', fg: '#586e75', muted: '#657b83',
		       accent: '#268bd2', red: '#dc322f', orange: '#cb4b16', yellow: '#b58900', green: '#859900',
		       cyan: '#2aa198', blue: '#268bd2', purple: '#6c71c4', magenta: '#d33682' } },
		{ id: 'vscode-light', nom: 'VS Code Light+', famille: 'clairs', sombre: false,
		  source: 'github.com/microsoft/vscode, themes light_plus + charts.* colours',
		  c: { bg: '#ffffff', bg2: '#f3f3f3', surface: '#f8f8f8', border: '#e5e5e5', fg: '#1f1f1f', muted: '#616161',
		       accent: '#007acc', red: '#e51400', orange: '#d18616', yellow: '#bf8803', green: '#388a34',
		       cyan: '#0598bc', blue: '#1a85ff', purple: '#652d90', magenta: '#bc05bc' } },
		{ id: 'github-light', nom: 'GitHub Light', famille: 'clairs', sombre: false,
		  source: 'primer.style (Primer, light)',
		  c: { bg: '#ffffff', bg2: '#f6f8fa', surface: '#f6f8fa', border: '#d0d7de', fg: '#1f2328', muted: '#59636e',
		       accent: '#0969da', red: '#cf222e', orange: '#bc4c00', yellow: '#9a6700', green: '#1a7f37',
		       cyan: '#1b7c83', blue: '#0969da', purple: '#8250df', magenta: '#bf3989' } },
		{ id: 'catppuccin-latte', nom: 'Catppuccin Latte', famille: 'clairs', sombre: false,
		  source: 'catppuccin.com/palette',
		  c: { bg: '#eff1f5', bg2: '#e6e9ef', surface: '#ffffff', border: '#ccd0da', fg: '#4c4f69', muted: '#5c5f77',
		       accent: '#8839ef', red: '#d20f39', orange: '#fe640b', yellow: '#df8e1d', green: '#40a02b',
		       cyan: '#04a5e5', blue: '#1e66f5', purple: '#8839ef', magenta: '#ea76cb' } },
		{ id: 'gruvbox-light', nom: 'Gruvbox Light', famille: 'clairs', sombre: false,
		  source: 'github.com/morhetz/gruvbox',
		  c: { bg: '#fbf1c7', bg2: '#ebdbb2', surface: '#f9f5d7', border: '#d5c4a1', fg: '#3c3836', muted: '#665c54',
		       accent: '#076678', red: '#9d0006', orange: '#af3a03', yellow: '#b57614', green: '#79740e',
		       cyan: '#427b58', blue: '#076678', purple: '#8f3f71', magenta: '#8f3f71' } },
		{ id: 'rose-pine-dawn', nom: 'Rosé Pine Dawn', famille: 'clairs', sombre: false,
		  source: 'rosepinetheme.com (green and magenta completed)',
		  c: { bg: '#faf4ed', bg2: '#f2e9e1', surface: '#fffaf3', border: '#dfdad9', fg: '#575279', muted: '#797593',
		       accent: '#286983', red: '#b4637a', orange: '#d7827e', yellow: '#ea9d34', green: '#618774',
		       cyan: '#56949f', blue: '#286983', purple: '#907aa9', magenta: '#b8609f' } },
		{ id: 'tokyo-night-day', nom: 'Tokyo Night Day', famille: 'clairs', sombre: false,
		  source: 'github.com/folke/tokyonight.nvim (day; text slightly darkened, secondary background lightened for readability)',
		  c: { bg: '#e1e2e7', bg2: '#dcdfe9', surface: '#e9e9ed', border: '#a8aecb', fg: '#3459b5', muted: '#6172b0',
		       accent: '#2e7de9', red: '#f52a65', orange: '#b15c00', yellow: '#8c6c3e', green: '#587539',
		       cyan: '#007197', blue: '#2e7de9', purple: '#7847bd', magenta: '#9854f1' } },
		{ id: 'kanagawa-lotus', nom: 'Kanagawa Lotus', famille: 'clairs', sombre: false,
		  source: 'github.com/rebelot/kanagawa.nvim (lotus)',
		  c: { bg: '#f2ecbc', bg2: '#e5ddb0', surface: '#f5f0cc', border: '#dcd5ac', fg: '#545464', muted: '#716e61',
		       accent: '#4d699b', red: '#c84053', orange: '#cc6d00', yellow: '#77713f', green: '#6f894e',
		       cyan: '#597b75', blue: '#4d699b', purple: '#624c83', magenta: '#b35b79' } },
		// ── Applications ──
		{ id: 'material-you', nom: 'Material You (Android)', famille: 'apps', sombre: false,
		  source: 'm3.material.io (baseline palette) + Material 700 colours',
		  c: { bg: '#fef7ff', bg2: '#f3edf7', surface: '#ffffff', border: '#cac4d0', fg: '#1d1b20', muted: '#49454f',
		       accent: '#6750a4', red: '#b3261e', orange: '#f57c00', yellow: '#f9a825', green: '#388e3c',
		       cyan: '#0097a7', blue: '#1976d2', purple: '#6750a4', magenta: '#c2185b' } },
		{ id: 'github-dark', nom: 'GitHub Dark', famille: 'apps', sombre: true,
		  source: 'primer.style (Primer, dark)',
		  c: { bg: '#0d1117', bg2: '#010409', surface: '#161b22', border: '#30363d', fg: '#e6edf3', muted: '#9198a1',
		       accent: '#2f81f7', red: '#f85149', orange: '#db6d28', yellow: '#d29922', green: '#3fb950',
		       cyan: '#39c5cf', blue: '#58a6ff', purple: '#a371f7', magenta: '#db61a2' } },
		{ id: 'spotify', nom: 'Spotify', famille: 'apps', sombre: true,
		  source: 'Spotify (brand green, app greys; other hues completed)',
		  c: { bg: '#121212', bg2: '#000000', surface: '#181818', border: '#2a2a2a', fg: '#ffffff', muted: '#b3b3b3',
		       accent: '#1ed760', red: '#f3727f', orange: '#ffa42b', yellow: '#f59b23', green: '#1ed760',
		       cyan: '#4cb3d4', blue: '#509bf5', purple: '#b49bc8', magenta: '#e91e63' } },
		{ id: 'discord', nom: 'Discord', famille: 'apps', sombre: true,
		  source: 'discord.com/branding + app colours (orange and cyan completed)',
		  c: { bg: '#313338', bg2: '#1e1f22', surface: '#2b2d31', border: '#3f4147', fg: '#dbdee1', muted: '#949ba4',
		       accent: '#5865f2', red: '#f23f43', orange: '#f0b232', yellow: '#fee75c', green: '#23a55a',
		       cyan: '#00a8fc', blue: '#5865f2', purple: '#9b84ee', magenta: '#eb459e' } },
		// ── High readability ──
		{ id: 'contraste', nom: '', cle: 'contraste', famille: 'lisibilite', sombre: true,
		  source: 'Windows « High contrast black » (white text, yellow links, cyan selection)',
		  c: { bg: '#000000', bg2: '#000000', surface: '#0a0a0a', border: '#ffffff', fg: '#ffffff', muted: '#e0e0e0',
		       accent: '#ffff00', red: '#ff5c5c', orange: '#ffa500', yellow: '#ffff00', green: '#3ff23f',
		       cyan: '#1aebff', blue: '#7fb2ff', purple: '#d68cff', magenta: '#ff66ff' } },
		{ id: 'okabe-ito', nom: 'Okabe-Ito', suffixe: 'daltonisme', famille: 'lisibilite', sombre: true,
		  source: 'Okabe & Ito, « Color Universal Design » (2008): 8 colours distinguishable by everyone; slate background chosen here',
		  c: { bg: '#1c2430', bg2: '#151b25', surface: '#253041', border: '#3a475c', fg: '#e8ecf2', muted: '#b4bdca',
		       accent: '#56b4e9', red: '#d55e00', orange: '#e69f00', yellow: '#f0e442', green: '#009e73',
		       cyan: '#56b4e9', blue: '#0072b2', purple: '#cc79a7', magenta: '#cc79a7' } }
	];

	// ───────────────────────── Languages ─────────────────────────
	// Domoticz UI language (Settings), else the browser's, else English. Flemish = nl. Keys are French words.
	var TEXTES = {
		en: { bouton: 'Palette', titre: 'Colour palette (this device)', origine: 'Domoticz original',
			sombres: 'Dark editors', clairs: 'Light editors', apps: 'Applications', lisibilite: 'High readability',
			arrondi: 'Corner rounding', carres: 'square', appareil: 'Choices stored on this device only (browser).',
			dblclic: 'Double-click: ×1 (original)', contraste: 'High contrast',
			daltonisme: 'colour-blind safe' },
		fr: { bouton: 'Palette', titre: 'Palette de couleurs (cet appareil)', origine: 'Domoticz d\'origine',
			sombres: 'Éditeurs sombres', clairs: 'Éditeurs clairs', apps: 'Applications', lisibilite: 'Haute lisibilité',
			arrondi: 'Arrondi des coins', carres: 'carrés', appareil: 'Choix propres à cet appareil (navigateur).',
			dblclic: 'Double-clic : ×1 (d\'origine)', contraste: 'Contraste élevé',
			daltonisme: 'daltonisme' },
		de: { bouton: 'Palette', titre: 'Farbpalette (dieses Gerät)', origine: 'Domoticz-Original',
			sombres: 'Dunkle Editoren', clairs: 'Helle Editoren', apps: 'Anwendungen', lisibilite: 'Hohe Lesbarkeit',
			arrondi: 'Eckenrundung', carres: 'eckig', appareil: 'Nur auf diesem Gerät gespeichert (Browser).',
			dblclic: 'Doppelklick: ×1 (Original)', contraste: 'Hoher Kontrast',
			daltonisme: 'farbenblind-sicher' },
		it: { bouton: 'Tavolozza', titre: 'Tavolozza colori (questo dispositivo)', origine: 'Domoticz originale',
			sombres: 'Editor scuri', clairs: 'Editor chiari', apps: 'Applicazioni', lisibilite: 'Alta leggibilità',
			arrondi: 'Arrotondamento angoli', carres: 'squadrati',
			appareil: 'Scelte salvate solo su questo dispositivo (browser).', dblclic: 'Doppio clic: ×1 (originale)',
			contraste: 'Contrasto elevato', daltonisme: 'per daltonici' },
		es: { bouton: 'Paleta', titre: 'Paleta de colores (este dispositivo)', origine: 'Domoticz original',
			sombres: 'Editores oscuros', clairs: 'Editores claros', apps: 'Aplicaciones', lisibilite: 'Alta legibilidad',
			arrondi: 'Redondeo de esquinas', carres: 'cuadradas',
			appareil: 'Elecciones guardadas solo en este dispositivo (navegador).', dblclic: 'Doble clic: ×1 (original)',
			contraste: 'Alto contraste', daltonisme: 'apto para daltónicos' },
		nl: { bouton: 'Palet', titre: 'Kleurenpalet (dit apparaat)', origine: 'Domoticz origineel',
			sombres: 'Donkere editors', clairs: 'Lichte editors', apps: 'Applicaties', lisibilite: 'Hoge leesbaarheid',
			arrondi: 'Afronding van hoeken', carres: 'vierkant',
			appareil: 'Keuzes alleen op dit apparaat bewaard (browser).', dblclic: 'Dubbelklik: ×1 (origineel)',
			contraste: 'Hoog contrast', daltonisme: 'kleurenblindvriendelijk' },
		pt: { bouton: 'Paleta', titre: 'Paleta de cores (este dispositivo)', origine: 'Domoticz original',
			sombres: 'Editores escuros', clairs: 'Editores claros', apps: 'Aplicações', lisibilite: 'Alta legibilidade',
			arrondi: 'Arredondamento dos cantos', carres: 'quadrados',
			appareil: 'Escolhas guardadas apenas neste dispositivo (navegador).', dblclic: 'Duplo clique: ×1 (original)',
			contraste: 'Alto contraste', daltonisme: 'para daltónicos' },
		pl: { bouton: 'Paleta', titre: 'Paleta kolorów (to urządzenie)', origine: 'Oryginalny Domoticz',
			sombres: 'Ciemne edytory', clairs: 'Jasne edytory', apps: 'Aplikacje', lisibilite: 'Wysoka czytelność',
			arrondi: 'Zaokrąglenie narożników', carres: 'kwadratowe',
			appareil: 'Wybór zapisany tylko na tym urządzeniu (przeglądarka).', dblclic: 'Dwuklik: ×1 (oryginał)',
			contraste: 'Wysoki kontrast', daltonisme: 'dla daltonistów' },
		uk: { bouton: 'Палітра', titre: 'Палітра кольорів (цей пристрій)', origine: 'Оригінальний Domoticz',
			sombres: 'Темні редактори', clairs: 'Світлі редактори', apps: 'Застосунки', lisibilite: 'Висока читабельність',
			arrondi: 'Заокруглення кутів', carres: 'квадратні',
			appareil: 'Вибір зберігається лише на цьому пристрої (браузер).', dblclic: 'Подвійний клік: ×1 (оригінал)',
			contraste: 'Висока контрастність', daltonisme: 'для дальтоніків' }
	};
	function langue() {
		var l = '';
		try { l = (racine.jQuery && racine.jQuery.i18n && racine.jQuery.i18n.lng && racine.jQuery.i18n.lng()) || ''; }
		catch (e) { /* i18n not ready yet */ }
		if (!l && typeof navigator !== 'undefined') { l = navigator.language || ''; }
		l = String(l).toLowerCase().slice(0, 2);
		return TEXTES[l] ? l : 'en';
	}
	function t(cle, l) { return TEXTES[l || langue()][cle]; }
	function nomPalette(p, l) {
		var n = p.cle ? t(p.cle, l) : p.nom;
		return p.suffixe ? n + ' (' + t(p.suffixe, l) + ')' : n;
	}

	// ───────────────────────── Colours ─────────────────────────
	var NOMMEES = {   // named colours used by Domoticz charts
		black: '#000000', white: '#ffffff', red: '#ff0000', lime: '#00ff00', limegreen: '#32cd32', green: '#008000',
		blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', darkorange: '#ff8c00', gold: '#ffd700',
		cyan: '#00ffff', aqua: '#00ffff', magenta: '#ff00ff', fuchsia: '#ff00ff', purple: '#800080', violet: '#ee82ee',
		navy: '#000080', teal: '#008080', olive: '#808000', maroon: '#800000', gray: '#808080', grey: '#808080',
		silver: '#c0c0c0', lightgray: '#d3d3d3', lightgrey: '#d3d3d3', darkgray: '#a9a9a9', darkgrey: '#a9a9a9',
		dodgerblue: '#1e90ff', deepskyblue: '#00bfff', lightblue: '#add8e6', skyblue: '#87ceeb', royalblue: '#4169e1',
		steelblue: '#4682b4', pink: '#ffc0cb', hotpink: '#ff69b4', brown: '#a52a2a', tomato: '#ff6347', coral: '#ff7f50',
		crimson: '#dc143c', firebrick: '#b22222', darkred: '#8b0000', darkgreen: '#006400', forestgreen: '#228b22',
		seagreen: '#2e8b57', lightgreen: '#90ee90', yellowgreen: '#9acd32', khaki: '#f0e68c', indigo: '#4b0082',
		orchid: '#da70d6', plum: '#dda0dd', turquoise: '#40e0d0', salmon: '#fa8072', chocolate: '#d2691e'
	};

	function lit(c) {      // CSS text → {r, g, b, a} or null (gradients, « none », variables…: not handled)
		if (typeof c !== 'string') { return null; }
		var s = c.trim().toLowerCase(), m;
		if (NOMMEES[s]) { s = NOMMEES[s]; }
		if ((m = /^#([0-9a-f]{3,8})$/.exec(s))) {
			var h = m[1];
			if (h.length === 3 || h.length === 4) { h = h.split('').map(function (x) { return x + x; }).join(''); }
			if (h.length !== 6 && h.length !== 8) { return null; }
			return { r: parseInt(h.substr(0, 2), 16), g: parseInt(h.substr(2, 2), 16), b: parseInt(h.substr(4, 2), 16),
				a: h.length === 8 ? parseInt(h.substr(6, 2), 16) / 255 : 1 };
		}
		if ((m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s))) {
			return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
		}
		if ((m = /^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s))) {
			var rgb = depuisHsl(+m[1], +m[2] / 100, +m[3] / 100);
			rgb.a = m[4] === undefined ? 1 : +m[4];
			return rgb;
		}
		return null;
	}
	function depuisHsl(h, s, l) {
		var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
		function t(x) {
			x = (x % 1 + 1) % 1;
			return x < 1 / 6 ? p + (q - p) * 6 * x : x < 0.5 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p;
		}
		return { r: Math.round(t(h / 360 + 1 / 3) * 255), g: Math.round(t(h / 360) * 255), b: Math.round(t(h / 360 - 1 / 3) * 255) };
	}
	function versHsl(c) {
		var r = c.r / 255, g = c.g / 255, b = c.b / 255;
		var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min, h = 0, s = 0;
		if (d) {
			s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
			h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
			h *= 60;
		}
		return { h: h, s: s, l: l };
	}
	function hex(c) {
		return '#' + [c.r, c.g, c.b].map(function (v) {
			return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2);
		}).join('');
	}
	function rgba(c, a) {
		c = typeof c === 'string' ? lit(c) : c;
		return a >= 1 ? hex(c) : 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (+a.toFixed(3)) + ')';
	}
	function mel(a, b, t) {      // mix of two colours: t = share of b
		a = lit(a); b = lit(b);
		return hex({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
	}
	function luminance(c) {
		c = typeof c === 'string' ? lit(c) : c;
		var v = [c.r, c.g, c.b].map(function (x) {
			x /= 255;
			return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
	}
	function contraste(a, b) {   // WCAG contrast ratio (1 to 21)
		var la = luminance(a), lb = luminance(b);
		return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
	}
	function lisibleSur(fond, p) {   // most readable text on a background: palette fg / bg, white or black
		var choix = [p.c.fg, p.c.bg, '#ffffff', '#000000'], meilleur = choix[0];
		choix.forEach(function (x) { if (contraste(x, fond) > contraste(meilleur, fond) + 0.5) { meilleur = x; } });
		return meilleur;
	}

	// Hue of a Domoticz colour → name of the hue in the palette
	function teinte(c, p) {
		var t = versHsl(c);
		if (t.s < 0.18 || t.l > 0.93 || t.l < 0.07) {          // grey, white, black
			if (p.sombre) { return t.l > 0.6 ? 'fg' : 'muted'; }
			return t.l < 0.35 ? 'fg' : 'muted';
		}
		var h = t.h;
		if (h < 15 || h >= 345) { return 'red'; }
		if (h < 40) { return 'orange'; }
		if (h < 70) { return 'yellow'; }
		if (h < 165) { return 'green'; }
		if (h < 190) { return 'cyan'; }
		if (h < 255) { return 'blue'; }
		if (h < 290) { return 'purple'; }
		return 'magenta';
	}
	function recolore(texte, p) {     // a CSS colour → the matching palette colour (same transparency)
		var c = lit(texte);
		if (!c) { return texte; }
		return rgba(p.c[teinte(c, p)], c.a);
	}
	var CLES_COULEUR = { color: 1, fillColor: 1, lineColor: 1, negativeColor: 1, negativeFillColor: 1, borderColor: 1,
		upColor: 1, minColor: 1, maxColor: 1 };
	function recoloreOptions(o, p, profondeur) {   // walks a series' options (zones, markers, gradients, points)
		if (!o || typeof o !== 'object' || profondeur > 6) { return o; }
		if (Array.isArray(o)) {
			for (var i = 0; i < o.length; i++) {
				if (o[i] && typeof o[i] === 'object') { recoloreOptions(o[i], p, profondeur + 1); }
			}
			return o;
		}
		Object.keys(o).forEach(function (k) {
			var v = o[k];
			if (CLES_COULEUR[k]) {
				if (typeof v === 'string') { o[k] = recolore(v, p); }
				else if (v && v.stops) {          // gradient { linearGradient, stops: [[0, colour], …] }
					v.stops = v.stops.map(function (s) { return [s[0], recolore(s[1], p)]; });
				}
			} else if (k === 'zones' || k === 'marker' || k === 'states' || k === 'hover' || k === 'data' ||
				k === 'dataLabels') {
				recoloreOptions(v, p, profondeur + 1);
			}
		});
		return o;
	}

	// ───────────────────────── UI variables ─────────────────────────
	function variables(p) {
		var c = p.c, s = p.sombre;
		var nom = mel(c.surface, c.blue, s ? 0.22 : 0.14);
		return {
			'--dz-accent-color': c.accent, '--dz-accent-red': c.red, '--dz-accent-text': lisibleSur(c.accent, p),
			'--dz-body-bg': c.bg, '--dz-body-bg-start': c.bg, '--dz-body-bg-end': s ? c.bg2 : mel(c.bg, c.bg2, 0.6),
			'--dz-body-text': c.fg,
			'--dz-widget-bg': c.surface, '--dz-widget-text': c.fg, '--dz-widget-shadow': 'none',
			'--dz-widget-name-bg': nom, '--dz-widget-name-border': mel(c.surface, c.blue, 0.55),
			'--dz-widget-name-text': lisibleSur(nom, p), '--dz-widget-status-text': c.fg,
			'--dz-widget-hover-name-bg': mel(c.surface, c.purple, s ? 0.3 : 0.18),
			'--dz-widget-hover-name-border': c.purple,
			'--dz-widget-amber': c.yellow,
			'--dz-status-normal': nom, '--dz-status-protected': mel(c.surface, c.purple, 0.35),
			'--dz-status-timeout': mel(c.surface, c.red, 0.55), '--dz-status-low-battery': mel(c.surface, c.yellow, 0.55),
			'--dz-status-disabled': c.muted,
			'--dz-status-evo-25': c.red, '--dz-status-evo-22': c.orange, '--dz-status-evo-19': c.yellow,
			'--dz-status-evo-16': c.green, '--dz-status-evo-min': c.blue,
			'--dz-input-bg': s ? c.bg2 : '#ffffff', '--dz-input-text': c.fg, '--dz-input-border': c.border,
			'--dz-modal-bg': s ? c.bg2 : c.bg, '--dz-modal-text': c.fg, '--dz-modal-header-bg': c.surface,
			'--dz-nav-bg': s ? c.bg2 : c.bg2,
			'--dz-btn-bg': c.surface, '--dz-btn-text': c.fg, '--dz-btn-border': c.border,
			'--dz-btn-hover-bg': mel(c.surface, c.fg, 0.12), '--dz-btn-shadow': 'none', '--dz-btn-text-shadow': 'none',
			'--dz-btn-primary-bg': c.accent, '--dz-btn-primary-text': lisibleSur(c.accent, p),
			'--dz-btn-warning-bg': c.orange, '--dz-btn-danger-bg': c.red, '--dz-btn-danger-bg-alpha': rgba(c.red, 0.85),
			'--dz-btn-info-bg': c.cyan, '--dz-btn-success-bg': c.green,
			'--dz-panel-bg': rgba(s ? c.bg2 : c.surface, s ? 0.6 : 0.85), '--dz-panel-bg-dark': rgba(c.bg2, 0.92),
			'--dz-panel-text': c.fg, '--dz-bar-track-bg': rgba(c.muted, 0.2),
			'--dz-table-odd-bg': mel(c.surface, c.accent, s ? 0.08 : 0.06), '--dz-table-odd-text': c.fg,
			'--dz-table-even-bg': c.surface, '--dz-table-even-text': c.fg,
			'--dz-icon-accent': c.blue, '--dz-icon-muted': c.muted, '--dz-icon-success': c.green, '--dz-icon-warn': c.orange,
			'--dz-icon-danger': c.red, '--dz-icon-star': c.yellow,
			'--dz-batt-empty': c.red, '--dz-batt-low': c.orange, '--dz-batt-ok': c.green,
			'--dz-dd-grid-line': rgba(c.fg, 0.08), '--dz-dd-skeleton-mid': mel(c.surface, c.fg, 0.06)
		};
	}
	// Buttons, menus and table headers that Domoticz paints with fixed blue pictures or gradients
	function boutons(p) {
		var c = p.c, fond = mel(c.surface, c.accent, p.sombre ? 0.24 : 0.16), survol = mel(c.surface, c.accent, p.sombre ? 0.42 : 0.32);
		var tete = mel(c.bg2, c.accent, p.sombre ? 0.2 : 0.16), eteint = mel(c.surface, c.muted, 0.15);
		function peint(sel, b, bord) {
			return sel + '{background:' + b + '!important;color:' + lisibleSur(b, p) + '!important;text-shadow:none!important' +
				(bord ? ';box-shadow:inset 0 0 0 1px ' + bord + '!important' : '') + '}\n';
		}
		function etats(sel, e) { return sel.split(',').map(function (x) { return x + e; }).join(','); }
		var simples = '.btnsmall,.btnstyle,.btnstyle3,.btnstylerev,.button-style a,.button-style2 a,' +
			'.btn:not(.active):not(.btn-selected):not(.btn-icon):not(.btn-link):not(.btn-primary):not(.btn-info):not(.btn-success):not(.btn-warning):not(.btn-danger):not(.btn-inverse)';
		var choisis = '.btnsmall-sel,.btnstyle-sel,.btnstyle3-sel,.button-style-sel a,.button-style2-sel a,.btn.btn-selected,.btn.btn-default.active';
		var pleins = [['primary', c.accent], ['info', c.cyan], ['success', c.green], ['warning', c.orange], ['danger', c.red]];
		var css = peint(simples, fond, mel(fond, c.accent, 0.45)) + peint(etats(simples, ':hover'), survol, c.accent) +
			peint(choisis, c.purple) + peint(etats(choisis, ':hover'), mel(c.purple, c.fg, 0.15)) +
			peint('.btnsmall-dis,.btnstyle3-dis,.btnstyle3:disabled', eteint) +
			'.btnsmall-dis,.btnstyle3-dis,.btnstyle3:disabled{opacity:0.6}\n';
		pleins.forEach(function (x) {
			css += peint('.btn.btn-' + x[0], x[1]) + peint('.btn.btn-' + x[0] + ':hover', mel(x[1], c.fg, 0.15));
		});
		[['info', c.cyan], ['success', c.green], ['warning', c.orange], ['important', c.red]].forEach(function (x) { css += peint('.label.label-' + x[0], x[1]); });
		// Setup, Custom and Other menus
		css += '.navbar .nav .dropdown-menu li a{color:' + c.fg + ';background:transparent}\n' +
			'.navbar .nav .dropdown-menu li a:hover,.navbar .nav .dropdown-menu li a:focus{color:' + c.fg + ';background:' + rgba(c.accent, 0.25) + '}\n' +
			'.navbar .nav .dropdown-menu .divider{background-color:' + c.border + '}\n' +
			'.navbar.navbar-inverse .nav li.open>a.dropdown-toggle,.navbar.navbar-inverse .nav>li:hover>a,' +
			'.navbar.navbar-inverse .nav>li>a:focus{color:' + c.fg + ';background:' + mel(c.bg2, c.accent, 0.25) + '}\n';
		// tables, dialog titles, pages
		var ui = ':not(.ui-slider-handle)';
		css += 'body .ui-dialog-titlebar,body .ui-widget-header' + ui + ':not(.ui-slider-range),body .ui-state-default' + ui +
			',body table.dataTable thead th.ui-state-default{background:' + tete + '!important;color:' + lisibleSur(tete, p) + '!important;border-color:' + c.border + '!important}\n' +
			'.dataTables_wrapper .dataTables_info,.dataTables_wrapper .dataTables_length,.dataTables_wrapper .dataTables_filter{color:' + lisibleSur(tete, p) + '}\n' +
			peint('body .dataTables_paginate .fg-button.ui-button', fond) + peint('body .dataTables_paginate .fg-button.ui-button:hover', survol) +
			peint('body .dataTables_paginate span .fg-button.ui-state-disabled', c.accent);
		if (!p.sombre) { css += 'table.dataTable thead .DataTables_sort_icon{filter:brightness(0);opacity:0.65}\n'; }      // light grey picture
		return css;
	}
	function feuille(p) {
		var v = variables(p), c = p.c;
		var css = ':root{' + Object.keys(v).map(function (k) { return k + ':' + v[k]; }).join(';') + '}\n';
		// What the variables do not cover
		css += 'body{color:' + c.fg + '}\n' +
			'.dataTables_length select,.dataTables_filter input{background-color:var(--dz-input-bg)!important;' +
			'color:var(--dz-input-text)!important}\n' +
			'.btn-success,.btn-info,.btn-warning,.btn-danger{text-shadow:none}\n' +
			'.btn-success{color:' + lisibleSur(c.green, p) + '!important}' +
			'.btn-info{color:' + lisibleSur(c.cyan, p) + '!important}' +
			'.btn-warning{color:' + lisibleSur(c.orange, p) + '!important}' +
			'.btn-danger{color:' + lisibleSur(c.red, p) + '!important}\n' +
			'#palettes-ui-menu{background:' + c.bg2 + ';color:' + c.fg + ';border:1px solid ' + c.border + '}\n';
		// Colours hard-coded by Domoticz for its dark blue background (css/style.css)
		var a = function (x) { return rgba(c.accent, x); }, actif = lisibleSur(mel(c.bg2, c.accent, 0.45), p);
		css += '.navbar.navbar-inverse,.navbar-inverse .navbar-inner{background:var(--dz-nav-bg);' +
				'border-bottom:1px solid ' + c.border + ';box-shadow:0 2px 12px ' + rgba('#000000', p.sombre ? 0.4 : 0.12) + '}\n' +
			'.navbar .brand h1,.navbar .brand h2,.navbar .brand{color:' + c.fg + '}\n' +
			'.navbar .nav li a{color:' + c.fg + ';background:' + a(0.1) + ';border-color:' + a(0.4) + ';text-shadow:none}\n' +
			'.navbar .nav li a:hover{color:' + c.fg + ';background:' + a(0.25) + ';border-color:' + c.accent +
				';box-shadow:none}\n' +
			'.navbar .nav .current_page_item>a,.navbar .nav .current_page_item>a:hover,' +
			'.navbar .nav .dropdown-menu .current_page_item>a{color:' + actif + '!important;background:' +
				mel(c.bg2, c.accent, 0.45) + '!important;border-color:' + c.accent + '!important;box-shadow:none!important;' +
				'text-shadow:none!important}\n' +
			'.navbar .nav .dropdown-menu{background:' + c.bg2 + ';border:1px solid ' + c.border + '}\n' +
			'h2,#tbSunGroup{color:' + c.muted + '}\n' +
			'.sub-tabs{border-bottom-color:' + c.border + '}\n' +
			'.sub-tabs>li>a,.sub-tabs>li>a:hover,.sub-tabs>li>a:focus{color:' + c.fg + ';background:' + a(0.12) +
				';border-color:' + a(0.4) + ';border-bottom-color:transparent;text-shadow:none}\n' +
			'.sub-tabs>.active>a,.sub-tabs>.active>a:hover,.sub-tabs>.active>a:focus,' +
			'#settingscontent .sub-tabs li.active a,#zwavesettingscontent .sub-tabs li.active a{color:' +
				lisibleSur(c.accent, p) + ';background:' + c.accent + ';border-color:' + c.accent +
				';box-shadow:none;text-shadow:none}\n' +
			'.sub-tabs>li>a.sub-tabs-apply{background:' + c.red + ';border-color:' + c.red + '}\n' +
			'.zoom-button{color:' + c.muted + '}.zoom-button-active{color:' + c.green + '}' +
			'.zoom-button-active-blue{color:' + c.blue + '}.zoom-button-active-orange{color:' + c.orange + '}\n' +
			'.lognorm,.log-line,.log-level-norm{color:' + c.fg + '}\n' +
			'a,.norm-link{color:' + (contraste(c.accent, c.bg) >= 3 ? c.accent : c.blue) + '}\n';
		css += boutons(p);
		return css;
	}

	// ───────────────────────── Charts (Highcharts) ─────────────────────────
	function optionsHighcharts(p) {
		var c = p.c, texte = { color: c.fg }, grille = rgba(c.fg, 0.1);
		return {
			colors: [c.blue, c.orange, c.green, c.red, c.purple, c.yellow, c.cyan, c.magenta],
			// solid background: it must follow the frame's rounding (8 px in Domoticz), or its square corners stick out
			chart: { backgroundColor: c.surface, plotBorderColor: c.border,
				borderRadius: Math.round(8 * facteurArrondi() * 100) / 100 },
			title: { style: texte }, subtitle: { style: { color: c.muted } },
			legend: { itemStyle: texte, itemHoverStyle: { color: c.accent }, itemHiddenStyle: { color: c.muted } },
			tooltip: { backgroundColor: rgba(c.bg2, 0.95), style: texte, borderColor: c.border },
			xAxis: { labels: { style: texte }, title: { style: texte }, gridLineColor: grille, lineColor: c.border,
				tickColor: c.border },
			yAxis: { labels: { style: texte }, title: { style: texte }, gridLineColor: grille, lineColor: c.border,
				tickColor: c.border },
			navigation: { buttonOptions: { symbolStroke: c.fg, theme: { fill: c.surface } } },
			credits: { style: { color: c.muted } },
			noData: { style: { color: c.muted } }
		};
	}
	function branche(H, p) {
		if (!H || !H.wrap || !H.Series) { return; }
		H.setOptions(optionsHighcharts(p));
		function estCarte(chart, o) {
			var t = (o && o.type) || (chart && chart.options && chart.options.chart && chart.options.chart.type);
			return t === 'heatmap';
		}
		H.wrap(H.Series.prototype, 'init', function (suite, chart, options) {
			if (!estCarte(chart, options)) { recoloreOptions(options, p, 0); }
			return suite.call(this, chart, options);
		});
		H.wrap(H.Series.prototype, 'update', function (suite, options) {
			if (options && !estCarte(this.chart, options)) { recoloreOptions(options, p, 0); }
			return suite.apply(this, Array.prototype.slice.call(arguments, 1));
		});
		H.wrap(H.Chart.prototype, 'init', function (suite, options) {   // background forced by a chart
			var args = Array.prototype.slice.call(arguments, 1);
			if (options && options.chart && options.chart.backgroundColor) { options.chart.backgroundColor = p.c.surface; }
			return suite.apply(this, args);
		});
	}

	// ───────────────────────── Corner rounding ─────────────────────────
	var CLE_ARRONDI = 'dzArrondi';
	// A border-radius value (« 4px », « 0 4px 4px 0 », « 6px / 3px », « .3125em ») × f, or null if it must stay
	// unchanged: circles (%), pills (≥ 50 px, ≥ 3 em), var(), calc(), keywords.
	function echelleRayon(valeur, f) {
		var v = String(valeur).trim();
		if (!v || /[%(]/.test(v)) { return null; }       // %, var(), calc()…; keywords fail further down
		var morceaux = v.split(/(\s+|\/)/), grand = false, ok = true;
		var res = morceaux.map(function (m) {
			if (/^(\s+|\/)$/.test(m) || m === '') { return m; }
			var x = /^(-?\d*\.?\d+)(px|em|rem)?$/.exec(m);
			if (!x) { ok = false; return m; }
			var n = parseFloat(x[1]), u = x[2] || 'px';
			if (n < 0) { return '0'; }                                   // negative (invalid) radii: 0
			if ((u === 'px' && n >= 50) || (u !== 'px' && n >= 3)) { grand = true; }
			return n === 0 ? '0' : (Math.round(n * f * 100) / 100) + u;
		}).join('');
		return ok && !grand ? res : null;
	}
	function facteurArrondi() {
		var f = NaN;
		try { f = parseFloat(racine.localStorage.getItem(CLE_ARRONDI)); } catch (e) { /* nothing */ }
		return isFinite(f) && f >= 0 && f <= 3 ? f : 1;
	}
	var reglesArrondi = null;
	function collecteArrondis() {     // every *radius declaration of the Domoticz style sheets (same origin)
		var out = [];
		function parcourt(regles, enveloppe) {
			for (var i = 0; i < regles.length; i++) {
				var rg = regles[i];
				if (rg.style && rg.selectorText) {
					var decl = [];
					for (var j = 0; j < rg.style.length; j++) {
						var nom = rg.style[j];
						if (/radius$/.test(nom) && nom.charAt(0) !== '-') {
							decl.push([nom, rg.style.getPropertyValue(nom), rg.style.getPropertyPriority(nom)]);
						}
					}
					// variables (--dz-widget-border-radius…): browsers do not always enumerate them
					var re = /(--[\w-]*radius)\s*:\s*([^;!]+)(!\s*important)?/g, m;
					while ((m = re.exec(rg.style.cssText))) { decl.push([m[1], m[2], m[3] ? 'important' : '']); }
					if (decl.length) { out.push({ sel: rg.selectorText, env: enveloppe, decl: decl }); }
				} else if (rg.styleSheet && rg.href !== undefined) {               // @import (variables.css)
					try { parcourt(rg.styleSheet.cssRules, enveloppe); } catch (e) { /* other origin */ }
				} else if (rg.cssRules && rg.conditionText !== undefined) {       // @media, @supports
					parcourt(rg.cssRules, (enveloppe || []).concat(
						[(rg.media ? '@media ' : '@supports ') + rg.conditionText]));
				}
			}
		}
		Array.prototype.forEach.call(document.styleSheets, function (f) {
			var n = f.ownerNode;
			if (n && (n.id === 'palettes-ui' || n.id === 'palettes-arrondi')) { return; }
			try { parcourt(f.cssRules, null); } catch (e) { /* style sheet from another origin: unreadable */ }
		});
		return out;
	}
	function feuilleArrondi(regles, f) {
		var css = ':root{--dz-border-radius:' + (Math.round(8 * f * 100) / 100) + 'px}\n';
		regles.forEach(function (rg) {
			var d = rg.decl.map(function (x) {
				var v = echelleRayon(x[1], f);
				return v === null ? '' : x[0] + ':' + v + (x[2] ? '!important' : '');
			}).filter(Boolean);
			if (!d.length) { return; }
			var bloc = rg.sel + '{' + d.join(';') + '}';
			(rg.env || []).slice().reverse().forEach(function (e) { bloc = e + '{' + bloc + '}'; });
			css += bloc + '\n';
		});
		return css;
	}
	function appliqueArrondi(f, relire) {
		if (typeof document === 'undefined' || !document.head) { return; }
		var st = document.getElementById('palettes-arrondi');
		if (f === 1 && !st) { return; }
		if (!st) { st = document.createElement('style'); st.id = 'palettes-arrondi'; }
		if (!reglesArrondi || relire) { reglesArrondi = collecteArrondis(); }
		st.textContent = f === 1 ? '' : feuilleArrondi(reglesArrondi, f);
		document.head.appendChild(st);                // always last, after the Domoticz style sheets
	}

	// ───────────────────────── Choice and selector ─────────────────────────
	function cherche(id) {
		for (var i = 0; i < PALETTES.length; i++) { if (PALETTES[i].id === id) { return PALETTES[i]; } }
		return null;
	}
	function choixActuel() {
		try { return cherche(racine.localStorage.getItem(CLE)); } catch (e) { return null; }
	}
	function choisit(id) {
		try {
			if (id) { racine.localStorage.setItem(CLE, id); } else { racine.localStorage.removeItem(CLE); }
		} catch (e) { /* browser without storage: nothing */ }
		racine.location.reload();   // charts and Highcharts options start from scratch
	}
	function pastilles(p) {
		return ['bg', 'surface', 'accent', 'red', 'yellow', 'green', 'blue'].map(function (k) {
			return '<span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:2px;' +
				'border:1px solid rgba(128,128,128,0.5);background:' + p.c[k] + '"></span>';
		}).join('');
	}
	// Drawn, not typed: old browsers show an empty box for the icon font and for some symbols
	var ICONE = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true" ' +
		'style="vertical-align:-3px"><path fill-rule="evenodd" d="M8 1a7 7 0 1 0 0 14c1.3 0 1.9-1 1.5-2.1-.5-1.3.2-2.4 1.7-2.4H13' +
		'c1.3 0 2-1 2-2.5A7 7 0 0 0 8 1zM3 8a1.2 1.2 0 1 1 2.4 0A1.2 1.2 0 1 1 3 8zM4.8 4.8a1.2 1.2 0 1 1 2.4 0' +
		'a1.2 1.2 0 1 1-2.4 0zM9 4.8a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1-2.4 0z"/></svg>';
	var COCHE = '<svg class="pui-coche" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" ' +
		'stroke-width="2" aria-hidden="true" style="vertical-align:-1px;margin-right:5px"><path d="M1.5 6.5L4.5 9.5L10.5 2.5"/></svg>';
	function nomActuel(actuel, l) { return actuel ? nomPalette(actuel, l) : t('origine', l); }
	function menu(actuel) {
		var div = document.createElement('div');
		div.id = 'palettes-ui-menu';
		div.style.cssText = 'position:fixed;top:48px;right:8px;z-index:3000;max-height:80vh;overflow-y:auto;' +
			'padding:8px 0;border-radius:6px;min-width:290px;font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,0.5);' +
			(actuel ? '' : 'background:#11213d;color:#fff;border:1px solid #283750;');
		var h = '', famille = null, l = langue();
		function entree(id, nom, apercu) {
			var coche = (actuel ? actuel.id : '') === id;
			return '<div class="pui-choix" data-id="' + id + '" style="padding:5px 14px;cursor:pointer;' +
				'display:flex;justify-content:space-between;align-items:center;gap:12px;' +
				(coche ? 'font-weight:bold;box-shadow:inset 4px 0 0 ' + (actuel ? actuel.c.accent : '#43a4d3') + ';' : '') +
				'"' + (coche ? ' aria-current="true"' : '') + '><span>' + (coche ? COCHE : '') + nom + '</span>' +
				'<span>' + apercu + '</span></div>';
		}
		// palette in use, always visible: the list is long and scrolls
		h += '<div id="pui-actuelle" style="position:sticky;top:-8px;z-index:1;margin-top:-8px;padding:10px 14px 8px;' +
			'font-weight:bold;border-bottom:1px solid rgba(128,128,128,0.35);background:inherit;">' +
			t('bouton', l) + ' : ' + nomActuel(actuel, l) + '</div>';
		h += entree('', t('origine', l), '');
		PALETTES.forEach(function (p) {
			if (p.famille !== famille) {
				famille = p.famille;
				h += '<div style="padding:8px 14px 2px;font-size:12px;opacity:0.65;text-transform:uppercase;">' +
					t(famille, l) + '</div>';
			}
			h += entree(p.id, nomPalette(p, l), pastilles(p));
		});
		var fa = facteurArrondi();
		h += '<div style="position:sticky;bottom:-8px;margin-top:8px;padding:10px 14px 8px;' +
			'border-top:1px solid rgba(128,128,128,0.35);background:inherit;">' +
			'<div style="display:flex;justify-content:space-between;"><span>' + t('arrondi', l) + '</span>' +
			'<span id="pui-arrondi-val" title="' + t('dblclic', l) + '" style="cursor:pointer;">×' +
			fa + '</span></div>' +
			'<input id="pui-arrondi" type="range" min="0" max="3" step="0.25" value="' + fa + '" ' +
			'style="width:100%;margin:6px 0 0;padding:0;height:auto;border:none;background:none;box-shadow:none;' +
			(actuel ? 'accent-color:' + actuel.c.accent + ';' : '') + '">' +
			'<div style="display:flex;justify-content:space-between;font-size:11px;opacity:0.6;">' +
			'<span>' + t('carres', l) + '</span><span>×1</span><span>×3</span></div>' +
			'<div style="padding-top:6px;font-size:11px;opacity:0.6;">' + t('appareil', l) + '</div></div>';
		div.innerHTML = h;
		var curseur = div.querySelector('#pui-arrondi'), valeur = div.querySelector('#pui-arrondi-val');
		function regle(f, garde) {
			valeur.textContent = '×' + f;
			appliqueArrondi(f);
			if (garde) {
				try {
					if (f === 1) { racine.localStorage.removeItem(CLE_ARRONDI); }
					else { racine.localStorage.setItem(CLE_ARRONDI, String(f)); }
				} catch (e) { /* nothing */ }
			}
		}
		curseur.addEventListener('input', function () { regle(parseFloat(curseur.value), false); });   // preview
		curseur.addEventListener('change', function () { regle(parseFloat(curseur.value), true); });
		valeur.addEventListener('dblclick', function () { curseur.value = 1; regle(1, true); });
		div.addEventListener('click', function (e) {
			var el = e.target.closest ? e.target.closest('.pui-choix') : null;
			if (el) { choisit(el.getAttribute('data-id')); }
		});
		div.addEventListener('mouseover', function (e) {
			var el = e.target.closest ? e.target.closest('.pui-choix') : null;
			Array.prototype.forEach.call(div.querySelectorAll('.pui-choix'), function (x) {
				x.style.background = x === el ? 'rgba(128,128,128,0.2)' : '';
			});
		});
		return div;
	}
	// Entry in the Setup menu, below Settings; for a user who is not an administrator, in the « Other » menu. In the bar
	// itself when Domoticz has neither. The menus are shown late (rights are read first), hence the repeated calls.
	function place(li, dernier) {
		function vu(e) { return e && racine.getComputedStyle(e).display !== 'none'; }
		var regl = document.getElementById('mSetup'), autre = document.getElementById('mLogout'), ou = null, avant = null;
		if (regl && vu(regl.parentNode.parentNode)) { ou = regl.parentNode; avant = regl.nextSibling; }
		else if (vu(autre) && autre.querySelector('#mProfile')) { avant = autre.querySelector('#mProfile'); ou = avant.parentNode; }
		else if (!regl || dernier) { ou = document.getElementById('appnavbar'); }
		if (!ou || li.parentNode === ou) { return; }
		var voisin = document.getElementById('icons-ui-bouton');
		if (voisin && voisin.parentNode === ou) { avant = voisin; }
		ou.insertBefore(li, avant);
		li.querySelector('span').className = ou.id === 'appnavbar' ? 'hidden-phone hidden-tablet' : '';
	}
	function ajouteBouton(actuel) {
		var barre = document.getElementById('appnavbar');
		if (!barre || document.getElementById('palettes-ui-bouton')) { return; }
		var li = document.createElement('li');
		li.id = 'palettes-ui-bouton';
		li.innerHTML = '<a class="lcursor">' + ICONE + ' <span class="hidden-phone hidden-tablet"></span></a>';
		var essais = 0;
		(function libelle() {     // the Domoticz language arrives with its configuration, after this block
			var l = langue();
			li.firstChild.title = t('titre', l) + ' : ' + nomActuel(actuel, l);
			li.querySelector('span').textContent = t('bouton', l);
			place(li, ++essais === 20);
			if (essais < 20 && !(li.parentNode && racine.jQuery && racine.jQuery.i18n && racine.jQuery.i18n.lng &&
				racine.jQuery.i18n.lng())) { setTimeout(libelle, 500); }
		})();
		li.addEventListener('click', function (e) {
			e.preventDefault();      // not stopped: Domoticz closes its own menu
			var ouvert = document.getElementById('palettes-ui-menu');
			if (ouvert) { ouvert.parentNode.removeChild(ouvert); return; }
			var m = document.body.appendChild(menu(actuel)), choix = m.querySelector('[aria-current]');
			if (choix) { m.scrollTop = choix.offsetTop - m.clientHeight / 2; }      // open the list on the palette in use
		});
		document.addEventListener('click', function (e) {
			var ouvert = document.getElementById('palettes-ui-menu');
			if (ouvert && !ouvert.contains(e.target) && !li.contains(e.target)) { ouvert.parentNode.removeChild(ouvert); }
		});
		racine.addEventListener('hashchange', function () { place(li, !li.parentNode); });      // after a login
	}

	// ───────────────────────── Start ─────────────────────────
	var api = { PALETTES: PALETTES, lit: lit, hex: hex, teinte: teinte, recolore: recolore,
		recoloreOptions: recoloreOptions, variables: variables, feuille: feuille, contraste: contraste,
		lisibleSur: lisibleSur, cherche: cherche, echelleRayon: echelleRayon, TEXTES: TEXTES, nomPalette: nomPalette };
	racine.dzPalettesUI = api;
	if (typeof document === 'undefined') { return; }          // tests under node

	var actuel = choixActuel();
	if (actuel) {
		var style = document.createElement('style');
		style.id = 'palettes-ui';
		style.textContent = feuille(actuel);
		(document.head || document.documentElement).appendChild(style);
		branche(racine.Highcharts, actuel);
		// widget update flash (jQuery UI « highlight », fixed colour #EEFFEE): palette green
		var $ = racine.jQuery;
		if ($ && $.fn && $.fn.effect) {
			var effet = $.fn.effect, eclair = mel(actuel.c.surface, actuel.c.green, actuel.sombre ? 0.35 : 0.25);
			$.fn.effect = function (nom, options) {
				if (nom === 'highlight' && options && typeof options === 'object') {
					arguments[1] = $.extend({}, options, { color: eclair });
				}
				return effet.apply(this, arguments);
			};
		}
		// the style sheet must come after the Domoticz ones loaded later (themes): move it to the end
		document.addEventListener('DOMContentLoaded', function () { document.head.appendChild(style); });
	}
	var arrondi = facteurArrondi();
	if (arrondi !== 1) {
		// style sheets placed before custom.js are already loaded; read everything again once the page has loaded
		document.addEventListener('DOMContentLoaded', function () { appliqueArrondi(arrondi); });
		racine.addEventListener('load', function () { appliqueArrondi(arrondi, true); });
	}
	function pose() { ajouteBouton(actuel); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', pose); } else { pose(); }
})(typeof window !== 'undefined' ? window : globalThis);
/* <<< PALETTES UI (fin) */
