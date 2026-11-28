import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { santeComparison, santeGroups, santePopulationComparison } from '../js/sante-paris.js';

const data = JSON.parse(readFileSync(new URL('../data/sante-paris.json', import.meta.url), 'utf8'));
const population = JSON.parse(readFileSync(new URL('../data/sante-population.json', import.meta.url), 'utf8'));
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
  const example = {
    groups: [{ label: 'Examens', types: { D302: 'Laboratoires' } }],
    paris: { D302: 166 }, parisQuarters: { D302: 165 },
    arrs: { 9: { counts: { D302: 13 }, quarters: { 33: { counts: { D302: 1 } } } } },
  };
  assert.equal(santeGroups(example, 9)[0].items[0].comparison, '13 · au-dessus de la moyenne (8,3)');
  assert.equal(santeGroups(example, 9, '33')[0].items[0].comparison, '1 · en dessous de la moyenne (2,06)');
  assert.deepEqual(santeGroups(example, 9, '1'), []);
});

test('le bloc Santé est propre à la fiche et ses données sont disponibles dans le cache PWA', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(app, /arrDelinqBlock\(n\),\s+arrSanteBlock\(n\),\s+foot/);
  assert.equal([...app.matchAll(/arrSanteBlock\(/g)].length, 2);
  assert.match(worker, /'js\/sante-paris\.js'/);
  assert.match(worker, /'data\/sante-paris\.json'/);
  assert.match(worker, /'data\/sante-population\.json'/);
});


test('les populations municipales des 20 arrondissements donnent le total de Paris', () => {
  assert.ok(Number.isInteger(population.year));
  assert.deepEqual(Object.keys(population.arrs), Object.keys(data.arrs));
  for (const count of Object.values(population.arrs)) assert.ok(Number.isInteger(count) && count > 0);
  assert.equal(sum(Object.values(population.arrs)), population.paris);
});

test('l’arrondissement et le quartier se rapportent à la population municipale de l’arrondissement', () => {
  assert.equal(santePopulationComparison(20, 20, 250, 100_000, 2_000_000),
    '20 · 2 pour 10 000 hab. · Paris 1,25');
  assert.equal(santePopulationComparison(5, 20, 250, 100_000, 2_000_000, true),
    '5 · 0,5 pour 10 000 hab. · Arrondissement 2 · Paris 1,25');
  assert.match(santePopulationComparison(0, 0, 1, 100_000, 2_000_000), /0 pour 10 000 hab\. · Paris < 0,01$/);
  const groups = santeGroups(data, 9, '33', population);
  assert.ok(groups.length > 0 && groups.every((g) => /Arrondissement .+ · Paris/.test(g.comparison)));
  assert.match(groups[0].items[0].comparison, /pour 10 000 hab\./);
});
