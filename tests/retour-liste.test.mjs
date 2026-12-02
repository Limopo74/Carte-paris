// v660 : revenir d'une sortie à sa liste (rubriques de Ce week-end, onglets de Sorties) garde l'endroit où l'on était.
// Ces listes se remplissent un instant après l'ouverture : la hauteur de lecture doit être remise quand la liste arrive,
// et pas seulement à l'ouverture (elle retombait en haut). Essai complet dans la vraie appli : script Playwright à part (v660).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const open = app.slice(app.indexOf('function openSheet('), app.indexOf('function closeSheetThen('));

test('retour à la liste : openSheet garde la hauteur voulue tant que la page se remplit', () => {
  assert.match(open, /sheetBody\.scrollTop = scroll;\s*\n\s*scrollBack = scroll > 0/);
});

test('retour à la liste : la hauteur est remise quand le contenu arrive, un doigt posé l\'annule', () => {
  assert.match(app, /new MutationObserver\(\(\) => \{ if \(!sheet\.hidden\) \{ gatherTips\(\); keepScrollBack\(\); \} \}\)/);
  assert.match(app, /for \(const t of \['pointerdown', 'wheel', 'keydown'\]\) sheet\.addEventListener\(t, \(\) => \{ scrollBack = null; \}/);
  const keep = app.slice(app.indexOf('function keepScrollBack('), app.indexOf('function keepScrollBack(') + 600);
  assert.match(keep, /shownKey !== scrollBack\.key/, 'un autre écran ne doit pas être défilé');
  assert.match(keep, /now > scrollBack\.until/, 'la remise s\'arrête au bout d\'un moment');
});

// v661 : une page ouverte depuis Autres réglages y revient (« ← Autres réglages »), à la même hauteur ;
// Chiffres du coin (`coin`) n'était pas dans OTHER_SECTIONS : son retour menait à Réglages, en haut.
test('retour : chaque page ouverte depuis Autres réglages revient à Autres réglages', () => {
  const others = JSON.parse(app.match(/const OTHER_SECTIONS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  const start = app.indexOf("if (section === 'autres') {");
  const end = app.indexOf("name: 'settings:autres'", start);
  const opened = [...new Set([...app.slice(start, end).matchAll(/openSettings\('([a-z]+)'/g)].map((m) => m[1]))].filter((s) => s !== 'autres');
  assert.ok(opened.length >= 10, `${opened.length} pages seulement`);
  assert.deepEqual(opened.filter((s) => !others.includes(s)), [], 'section absente de OTHER_SECTIONS');
});

// v661 : une page de Réglages sans nom repartait en haut à chaque choix (À l'ouverture).
test('retour : À l\'ouverture a son nom (un choix la redessine à la même hauteur)', () => {
  const i = app.indexOf("openSheet([ico('locate'), ' À l\\'ouverture']");
  const call = app.slice(i, app.indexOf('return;', i));
  assert.match(call, /name: 'settings:ouverture'/);
});
