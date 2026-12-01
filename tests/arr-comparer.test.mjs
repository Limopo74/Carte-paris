// v635 (mes choix « tout conseillé » du 1er déc.) : « Comparer avec les voisins » en bas de « Mes lieux du … ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sharedBorders, neighbourArrs, keepRow } from '../js/comparer.js';

const arr = JSON.parse(readFileSync(new URL('../data/arrondissements.json', import.meta.url), 'utf8'));
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('voisins : 3 arrondissements qui touchent, la plus longue limite commune d\'abord', () => {
  assert.deepEqual(neighbourArrs(9, arr), [18, 8, 2]);
  assert.deepEqual(neighbourArrs(13, arr), [12, 14, 5]); // le 13e n'a que 3 voisins
  for (let n = 1; n <= 20; n++) {
    const v = neighbourArrs(n, arr);
    assert.equal(v.length, 3, `${n}e : 3 voisins`);
    assert.ok(!v.includes(n));
    const b = sharedBorders(n, arr);
    for (const m of v) assert.ok(b.get(m) >= 100, `${n}e et ${m}e se touchent vraiment`);
  }
});

test('voisins : le 1er et le 9e ne se touchent pas (un coin seulement), le 17e et le 9e non plus', () => {
  assert.ok(!neighbourArrs(1, arr, 20).includes(9));
  assert.ok(!neighbourArrs(17, arr, 20).includes(9));
});

test('voisins : sans contours, aucune colonne', () => {
  assert.deepEqual(neighbourArrs(5, null), []);
  assert.deepEqual(neighbourArrs(5, { arr: [] }), []);
});

test('une ligne sans aucun chiffre ne s\'affiche pas ; un 0 est un chiffre', () => {
  assert.equal(keepRow([null, undefined, null]), false);
  assert.equal(keepRow([0, null]), true);
  assert.equal(keepRow([4.1, 6.1]), true);
});

test('le bloc est sous Santé, replié, et lu seulement à l\'ouverture', () => {
  const list = app.slice(app.indexOf('function openArrList('), app.indexOf('/* ---------- « Aussi dans le 9e »'));
  assert.ok(list.indexOf('arrSanteBlock(n)') < list.indexOf('arrCompareBlock(n)'));
  assert.ok(list.indexOf('arrCompareBlock(n)') < list.indexOf('foot('));
  const block = app.slice(app.indexOf('function arrCompareBlock('), app.indexOf('async function fillCompare('));
  assert.match(block, /el\('details'/);
  assert.match(block, /ontoggle: \(e\) => \{ if \(e\.currentTarget\.open\) fillCompare/);
});
