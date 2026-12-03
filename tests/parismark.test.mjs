// v713 (mon choix B du 3 déc. 2026) : silhouette transparente de Paris sur la photo d'une sortie de Ce week-end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parisMark, parisShapes, markArr } from '../js/parismark.js';
import { arrAt } from '../js/explore.js';

const arr = JSON.parse(readFileSync(new URL('../data/arrondissements.json', import.meta.url), 'utf8'));
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

test('20 tracés, un seul en plein : celui de l\'arrondissement demandé', () => {
  for (let n = 1; n <= 20; n++) {
    const m = parisMark(arr, n);
    assert.ok(m, `silhouette du ${n}`);
    assert.equal(m.paths.length, 20);
    assert.equal(m.paths.filter((p) => p.on).length, 1);
    assert.ok(m.paths.every((p) => /^M[\d.,LMZ-]+$/.test(p.d)), 'tracés SVG simples');
  }
});

test('Gare de l\'Est (marché de Noël alsacien) : le 10e en plein, comme « 10e » écrit sous la photo', () => {
  const n = arrAt(48.8766, 2.3594, arr);
  assert.equal(n, 10);
  const m = parisMark(arr, n);
  const on = parisMark(arr, 10).paths.find((p) => p.on).d;
  assert.equal(m.paths.find((p) => p.on).d, on);
  assert.notEqual(parisMark(arr, 1).paths.find((p) => p.on).d, on);
});

test('le code postal écrit sous la photo et la position doivent dire le même arrondissement', () => {
  assert.equal(markArr(10, '75010'), 10);
  assert.equal(markArr(16, '75116'), 16);
  assert.equal(markArr(1, '75001'), 1);
  assert.equal(markArr(10, '75009'), null, '« 9e » écrit dessous, 10e d\'après la position : rien');
  assert.equal(markArr(10, ''), 10, 'pas de code postal : la position');
  assert.equal(markArr(10, undefined), 10);
  assert.equal(markArr(10, '78100'), null, 'code hors de Paris');
  assert.equal(markArr(null, '75010'), null, 'position hors de Paris');
});

test('pas d\'information plutôt qu\'une fausse : rien hors de Paris, sans contours ou avec un fichier abîmé', () => {
  assert.equal(parisMark(arr, null), null); // hors de Paris : arrOfPoint rend null
  assert.equal(parisMark(arr, 0), null);
  assert.equal(parisMark(arr, 21), null);
  assert.equal(parisMark(arr, 7.5), null);
  assert.equal(parisMark(null, 10), null); // contours pas encore lus
  assert.equal(parisMark({ arr: arr.arr.slice(0, 19) }, 10), null); // un arrondissement manquant
  assert.equal(parisMark({ arr: 'x' }, 10), null);
});

test('la forme tient dans le viewBox, plus large que haute (Paris avec les deux bois)', () => {
  const sh = parisShapes(arr);
  assert.equal(sh.w, 100);
  assert.ok(sh.h > 40 && sh.h < 65, `hauteur ${sh.h}`);
  for (const p of sh.paths) for (const [x, y] of p.d.replace(/[MZ]/g, ' ').split(/[L ]+/).filter(Boolean).map((c) => c.split(',').map(Number))) {
    assert.ok(x >= -0.1 && x <= 100.1 && y >= -0.1 && y <= sh.h + 0.1, `point ${x},${y}`);
  }
  assert.equal(parisShapes(arr), sh, 'calculé une fois');
});

test('branchée sur les photos des rubriques de Ce week-end seulement, d\'après la position de la sortie', () => {
  assert.match(app, /isOpened\(openedMap, e\), markArr\(arrOfPoint\(e\), e\.zip\)\)/);
  assert.equal((app.match(/parisSvg\(/g) ?? []).length, 2, 'définie et appelée une fois');
  const wp = app.slice(app.indexOf('function weekendPhoto('), app.indexOf('function creditBtn('));
  assert.match(wp, /box\.append\(img, \.\.\.\[marks\(\), eye\(\), parisSvg\(arr\)\]/, 'seulement quand la photo existe');
  assert.doesNotMatch(wp.slice(wp.indexOf('const none'), wp.indexOf('if (!e?.cover)')), /parisSvg/, 'pas sur la case sans photo');
  assert.match(app, /setAttribute\('aria-hidden', 'true'\)/);
});

test('l\'œil reste à sa place, la silhouette passe à sa droite ; le fichier est gardé hors ligne', () => {
  assert.match(css, /\.wk-photo \.ev-eye ~ \.wk-paris \{ left: 46px; \}/);
  assert.match(css, /\.wk-paris path\.on \{ fill: var\(--on-photo\); fill-opacity: 1; \}/);
  assert.match(sw, /'js\/parismark\.js'/);
});
