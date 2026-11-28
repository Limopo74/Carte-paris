// v544 (mon choix A du 27 nov.) : ⋯ Plus et Filtres disent la même chose de la même façon.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FILTER_KEYS, cleanFilterKeys, loadState, saveState, exportJSON, readSettings } from '../js/store.js';

import { cleanFilterLayout } from '../js/filter-layout.js';

const src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));

test('Les treize calques sont accessibles dans Filtres et personnalisables', () => {
  const layout = cleanFilterLayout();
  const layers = layout.order.slice(1).flatMap((id) => layout.groups[id]);
  assert.equal(layers.length, 13);
  assert.equal(new Set(layers).size, layers.length);
  for (const key of layers) assert.ok(FILTER_KEYS.includes(key), key);
  assert.match(src, /layout\.order\.flatMap/);
  assert.deepEqual(cleanFilterKeys(['dansmarue']), ['dansmarue']);
});

test('Une disposition libre survit au stockage et à la sauvegarde, avec tous les nouveaux filtres', () => {
  const layout = cleanFilterLayout({ order: ['food', 'service-faux', 'food', 'places'], groups: { places: ['ttb'], food: ['ttb', 'coffee'] }, hidden: ['walk', 'foo'] });
  assert.deepEqual(layout.order.slice(0, 2), ['food', 'places']);
  assert.ok(layout.groups.places.includes('ttb'));
  assert.deepEqual(layout.groups.food, ['coffee']);
  assert.deepEqual(layout.hidden, ['walk']);
  assert.deepEqual(cleanFilterLayout(layout), layout);
  assert.deepEqual(layout.order.flatMap((k) => layout.groups[k]).sort(), [...FILTER_KEYS].sort());
  const st = { getItem: () => st.value ?? null, setItem: (_key, value) => { st.value = value; } };
  saveState(st, { ...loadState(st), filterLayout: layout, hiddenFilters: ['hide', 'ttb'] });
  const saved = loadState(st);
  assert.deepEqual(saved.filterLayout, layout);
  const restored = readSettings(JSON.parse(exportJSON(saved)));
  assert.deepEqual(restored.filterLayout, layout);
  assert.deepEqual(restored.hiddenFilters, ['hide', 'ttb']);
});

test('La barre du haut et le menu Catégories sont dédiés aux lieux', () => {
  const more = part('function openChipsMore(', 'function renderChips(');
  assert.match(more, /x\.cat && where\(x\.key\) === 'more'/);
  assert.match(more, /ico\('shapes'\), ' Catégories'/);
  const chips = part('function chipItems(', 'function openChipsMore(');
  assert.match(chips, /state\.categories\.map/);
  assert.doesNotMatch(chips, /Coffee shops|Zones inondables|Signalements Dans ma rue/);
});
