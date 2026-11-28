import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { santeComparison, santeGroups } from '../js/sante-paris.js';

const data = JSON.parse(readFileSync(new URL('../data/sante-paris.json', import.meta.url), 'utf8'));
const districts = Object.entries(data.arrs);
const quarters = districts.flatMap(([, district]) => Object.entries(district.quarters));
const sum = (values) => [...values].reduce((a, b) => a + b, 0);
const codes = data.groups.flatMap((group) => Object.keys(group.types));

test('les données de santé couvrent les 20 arrondissements et 80 quartiers', () => {
  assert.equal(districts.length, 20);
  assert.equal(quarters.length, 80);
  assert.equal(new Set(quarters.map(([id]) => id)).size, 80);
  assert.deepEqual([...codes].sort(), Object.keys(data.paris).sort());
  for (const [, district] of districts) {
    assert.equal(Object.keys(district.quarters).length, 4);
    for (const code of codes) {
      const located = sum(Object.values(district.quarters).map((q) => q.counts[code] ?? 0));
      assert.ok(located <= (district.counts[code] ?? 0));
    }
  }
  for (const code of codes) {
    assert.equal(sum(districts.map(([, d]) => d.counts[code] ?? 0)), data.paris[code]);
    assert.equal(sum(quarters.map(([, q]) => q.counts[code] ?? 0)), data.parisQuarters[code] ?? 0);
  }
  assert.equal(sum(Object.values(data.paris)) - sum(Object.values(data.parisQuarters)), sum(Object.values(data.excluded)));
});

test('les moyennes utilisent les seules entrées comparables et affichent les petits chiffres', () => {
  assert.equal(santeComparison(0, 1, 80), '0 · en dessous de la moyenne (0,01)');
  assert.equal(santeComparison(1, 80, 80), '1 · au niveau de la moyenne (1)');
  assert.match(santeComparison(2, 80, 80), /au-dessus/);
  const labs = (groups) => groups.flatMap((g) => g.items).find((g) => /prises de sang/.test(g.name));
  assert.match(labs(santeGroups(data, 9)).comparison, /\(8,3\)$/);
  assert.match(labs(santeGroups(data, 9, '33')).comparison, /\(2,08\)$/);
  assert.deepEqual(santeGroups(data, 9, '1'), []);
});

test('le bloc Santé est propre à la fiche et ses données sont disponibles dans le cache PWA', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(app, /arrDelinqBlock\(n\),\s+arrSanteBlock\(n\),\s+foot/);
  assert.equal([...app.matchAll(/arrSanteBlock\(/g)].length, 2);
  assert.match(worker, /'js\/sante-paris\.js'/);
  assert.match(worker, /'data\/sante-paris\.json'/);
});
