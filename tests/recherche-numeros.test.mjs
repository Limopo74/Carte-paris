// v604 (mes choix 21 A, 22 A, 23 A+C du 1er déc.) : Nom ou adresse : numéros, « Y aller », fenêtre à moitié, ronds pleins qui pulsent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const charte = readFileSync(new URL('../CHARTE.md', import.meta.url), 'utf8');

test('chaque résultat : son numéro (montre son rond), la ligne (l\'ajoute, comme avant), « Y aller » (Google Maps)', () => {
  assert.match(app, /class: 'res-num', 'aria-label': `Montrer le résultat \$\{num\} sur la carte`, onclick: \(\) => showOnMap\(num\)/);
  assert.match(app, /el\('a', \{ class: 'go', href: mapsUrl\(pt, distanceM\(startHere\(\) \?\? map\.getCenter\(\), pt\)\), target: '_blank', rel: 'noopener', 'aria-label': `Y aller : \$\{title\}` \}, 'Y aller'\)/);
  assert.equal((app.match(/row\(\+\+num, /g) ?? []).length, 2, 'lieux et adresses, numérotés à la suite');
  assert.ok(charte.includes('v604, mon choix 21 A du 1er déc.'), 'exception écrite dans la charte');
});

test('Voir sur la carte : la fenêtre descend à moitié (la liste reste), un rond touché entoure sa ligne', () => {
  assert.match(app, /setSheetMini\(false\); userSize = 'mid'; setSheetSize\('mid'\);/);
  assert.match(app, /tipRing\(out\.querySelector\(`\[data-res="\$\{num\}"\]`\)\)/);
  assert.equal(app.includes('function showSearchPeek('), false, 'l\'ancien bandeau « Touche ici pour l\'ajouter » est retiré');
  assert.match(app, /onClose: \(\) => \{ ctrl\?\.abort\(\); searchLayer\.clearLayers\(\); \}/, 'les ronds partent avec la fenêtre');
});

test('ronds pleins terre cuite, chiffre blanc ; pulsation 3 fois (2 s), rien si « Réduire les animations »', () => {
  assert.match(app, /<span class="num-pin pulse">\$\{x\.num\}<\/span>/);
  assert.match(css, /\.num-pin\.pulse \{ animation: num-pulse \.66s ease-out 3; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.num-pin\.pulse \{ animation: none; \} \}/);
  assert.match(css, /\.num-pin \{[^}]*background: var\(--disc\); color: var\(--on-strong\)/);
});
