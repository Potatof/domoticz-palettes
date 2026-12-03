#!/usr/bin/env node
// Tests de palettes-ui.js (sans navigateur) : node tests/palettes-ui-test.js
'use strict';
const assert = require('assert');
const path = require('path');
require(path.join(__dirname, '..', 'palettes-ui.js'));
const P = globalThis.dzPalettesUI;

const CLES = ['bg', 'bg2', 'surface', 'border', 'fg', 'muted', 'accent',
	'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'magenta'];
let erreurs = 0, n = 0;
function cas(nom, f) {
	n++;
	try { f(); } catch (e) { erreurs++; console.log('ÉCHEC ' + nom + ' : ' + e.message); }
}

cas('24 palettes, identifiants uniques', () => {
	assert.strictEqual(P.PALETTES.length, 24);
	assert.strictEqual(new Set(P.PALETTES.map(p => p.id)).size, P.PALETTES.length);
});
P.PALETTES.forEach(p => {
	cas(p.id + ' : couleurs complètes et valides', () => {
		CLES.forEach(k => assert.ok(/^#[0-9a-f]{6}$/.test(p.c[k]), k + ' = ' + p.c[k]));
		assert.ok(P.nomPalette(p, 'en') && p.famille && p.source && typeof p.sombre === 'boolean');
	});
	cas(p.id + ' : texte lisible (WCAG AA ≥ 4,5) sur fond, widgets et fenêtres', () => {
		[['bg', p.c.bg], ['surface', p.c.surface], ['bg2', p.c.bg2]].forEach(([nom, fond]) => {
			const r = P.contraste(p.c.fg, fond);
			assert.ok(r >= 4.5, 'fg/' + nom + ' = ' + r.toFixed(2));
		});
		const v = P.variables(p);
		assert.ok(P.contraste(v['--dz-widget-name-text'], v['--dz-widget-name-bg']) >= 4.5, 'nom de widget');
		assert.ok(P.contraste(v['--dz-btn-primary-text'], v['--dz-btn-primary-bg']) >= 3, 'bouton principal');
	});
	cas(p.id + ' : texte atténué lisible (≥ 3) ', () => {
		const r = P.contraste(p.c.muted, p.c.surface);
		assert.ok(r >= 3, 'muted/surface = ' + r.toFixed(2));
	});
	cas(p.id + ' : sombre cohérent avec la luminosité du fond', () => {
		assert.strictEqual(p.sombre, P.contraste(p.c.bg, '#000000') < P.contraste(p.c.bg, '#ffffff'));
	});
});

const dracula = P.cherche('dracula'), solarL = P.cherche('solarized-light');
cas('couleurs des courbes de Domoticz → même teinte', () => {
	const t = c => P.teinte(P.lit(c), dracula);
	assert.strictEqual(t('yellow'), 'yellow');                 // température
	assert.strictEqual(t('limegreen'), 'green');               // consigne
	assert.strictEqual(t('blue'), 'blue');                     // humidité
	assert.strictEqual(t('red'), 'red');
	assert.strictEqual(t('rgba(255,127,39,0.8)'), 'orange');
	assert.strictEqual(t('rgba(164,75,148,1.0)'), 'magenta');
	assert.strictEqual(t('rgba(3,190,252,1.0)'), 'blue');
	assert.strictEqual(t('#2b908f'), 'cyan');
	assert.strictEqual(t('#CCCCCC'), 'fg');                    // gris clair sur fond sombre → texte
	assert.strictEqual(t('rgba(224,224,230,0.8)'), 'fg');
	assert.strictEqual(P.teinte(P.lit('#CCCCCC'), solarL), 'muted');   // sur fond clair → atténué, pas blanc
});
cas('transparence gardée, formats non couleur intacts', () => {
	assert.strictEqual(P.recolore('rgba(255,127,39,0.8)', dracula), 'rgba(255,184,108,0.8)');
	assert.strictEqual(P.recolore('yellow', dracula), '#f1fa8c');
	assert.strictEqual(P.recolore('hsl(30,60%,50%)', dracula), '#ffb86c');
	assert.strictEqual(P.recolore('none', dracula), 'none');
	assert.strictEqual(P.recolore('var(--x)', dracula), 'var(--x)');
});
cas('options de série : zones, dégradés, marqueurs, points', () => {
	const o = { color: 'yellow', fillColor: { linearGradient: {}, stops: [[0, 'red'], [1, 'rgba(255,0,0,0.1)']] },
		zones: [{ value: 0, color: 'blue' }], marker: { fillColor: 'limegreen' },
		data: [[1, 2], { y: 3, color: 'red' }], name: 'yellow' };
	P.recoloreOptions(o, dracula, 0);
	assert.strictEqual(o.color, '#f1fa8c');
	assert.deepStrictEqual(o.fillColor.stops, [[0, '#ff5555'], [1, 'rgba(255,85,85,0.1)']]);
	assert.strictEqual(o.zones[0].color, '#6272a4');
	assert.strictEqual(o.marker.fillColor, '#50fa7b');
	assert.strictEqual(o.data[1].color, '#ff5555');
	assert.strictEqual(o.name, 'yellow');                      // pas une couleur : intact
});
cas('feuille CSS : toutes les variables de Domoticz, sans valeur vide', () => {
	const css = P.feuille(dracula);
	['--dz-body-bg', '--dz-widget-bg', '--dz-nav-bg', '--dz-btn-primary-bg', '--dz-table-odd-bg', '--dz-modal-bg']
		.forEach(k => assert.ok(css.includes(k + ':'), k));
	assert.ok(!/:undefined|:NaN|:null/.test(css), 'valeur invalide');
});

cas('arrondi : facteur appliqué aux rayons, cercles et pastilles intacts', () => {
	const e = P.echelleRayon;
	assert.strictEqual(e('4px', 2), '8px');
	assert.strictEqual(e('4px', 0), '0px');
	assert.strictEqual(e('0 4px 4px 0', 1.5), '0 6px 6px 0');
	assert.strictEqual(e('6px / 3px', 3), '18px / 9px');
	assert.strictEqual(e('.3125em', 2), '0.63em');
	assert.strictEqual(e('-1px', 2), '0');
	assert.strictEqual(e('50%', 0), null);
	assert.strictEqual(e('50px', 2), null);
	assert.strictEqual(e('999px', 0), null);
	assert.strictEqual(e('var(--dz-border-radius, 8px)', 2), null);
	assert.strictEqual(e('inherit', 2), null);
	assert.strictEqual(e('', 2), null);
});

cas('traductions : 9 langues complètes, familles et noms traduits', () => {
	const langues = Object.keys(P.TEXTES);
	assert.deepStrictEqual(langues.sort(), ['de', 'en', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'uk']);
	const cles = Object.keys(P.TEXTES.en).sort();
	langues.forEach(l => {
		assert.deepStrictEqual(Object.keys(P.TEXTES[l]).sort(), cles, l);
		Object.values(P.TEXTES[l]).forEach(v => assert.ok(v && typeof v === 'string', l));
		P.PALETTES.forEach(p => {
			assert.ok(P.TEXTES[l][p.famille], l + ' famille ' + p.famille);
			assert.ok(!/undefined/.test(P.nomPalette(p, l)), l + ' ' + p.id);
		});
	});
	assert.strictEqual(P.nomPalette(P.cherche('contraste'), 'de'), 'Hoher Kontrast');
	assert.strictEqual(P.nomPalette(P.cherche('npp-default'), 'fr'), 'Notepad++ (défaut)');
});

console.log(n - erreurs + '/' + n + ' tests réussis');
process.exit(erreurs ? 1 : 0);
