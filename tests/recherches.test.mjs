// v593 (mon choix 27 A du 1er déc.) : mes 5 dernières recherches, sur le téléphone seulement, hors sauvegarde.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addRecent, cleanRecent, readRecent, writeRecent, RECENT_KEY, RECENT_MAX } from '../js/recherches.js';

test('la plus récente en tête, 5 au plus, sans doublon (accents et majuscules confondus)', () => {
  let l = [];
  for (const q of ['crêperie', 'Musée Rodin', 'boulangerie', 'Jazz', 'piscine', 'CREPERIE ', 'marché']) l = addRecent(l, q);
  assert.equal(RECENT_MAX, 5);
  assert.deepEqual(l, ['marché', 'CREPERIE', 'piscine', 'Jazz', 'boulangerie']);
});

test('moins de 3 signes : rien n\'est gardé ; un fichier abîmé ne casse rien', () => {
  assert.deepEqual(addRecent(['Rodin'], 'ab'), ['Rodin']);
  assert.deepEqual(cleanRecent([12, null, 'ok', 'Louvre', { q: 'x' }]), ['Louvre']);
  const mem = new Map();
  const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  mem.set(RECENT_KEY, '{abîmé');
  assert.deepEqual(readRecent(st), []);
  writeRecent(st, ['Orsay']);
  assert.deepEqual(readRecent(st), ['Orsay']);
  writeRecent(st, []);
  assert.equal(mem.has(RECENT_KEY), false);
});

test('jamais dans la sauvegarde ni chez un proche', () => {
  const store = readFileSync(new URL('../js/store.js', import.meta.url), 'utf8');
  assert.equal(store.includes('recherches'), false);
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes("'js/recherches.js'"));
});
