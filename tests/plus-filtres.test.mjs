// v544 (mon choix A du 27 nov.) : ⋯ Plus et Filtres disent la même chose de la même façon.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FILTER_KEYS, cleanFilterKeys } from '../js/store.js';

const src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));

test('Les treize calques sont accessibles dans Filtres et personnalisables', () => {
  const filters = part('function openFilters(', 'function openListPlaces(');
  const choice = part('function openFilterChoice(', 'function toggleCat(');
  const keys = [...filters.matchAll(/layer\('([a-z]+)'/g)].map((m) => m[1]);
  assert.equal(keys.length, 13);
  assert.equal(new Set(keys).size, keys.length);
  for (const key of keys) {
    assert.ok(FILTER_KEYS.includes(key), key);
    assert.ok(choice.includes(`['${key}',`), key);
  }
  assert.match(filters, /keep\(key, on\) \? sw/);
  assert.deepEqual(cleanFilterKeys(['dansmarue']), ['dansmarue']);
});

test('La barre du haut et le menu Catégories sont dédiés aux lieux', () => {
  const more = part('function openChipsMore(', 'function renderChips(');
  assert.match(more, /x\.cat && where\(x\.key\) === 'more'/);
  assert.match(more, /ico\('shapes'\), ' Catégories'/);
  const chips = part('function chipItems(', 'function openChipsMore(');
  assert.match(chips, /state\.categories\.map/);
  assert.doesNotMatch(chips, /Coffee shops|Zones inondables|Signalements Dans ma rue/);
});
