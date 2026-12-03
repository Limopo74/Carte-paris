import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadState, saveState, KEY, CHIPS_V } from '../js/store.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const memStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('v708 : Dans la rue aujourd\'hui peut être dans la barre du haut', () => {
  const gone = app.match(/const BAR_GONE = new Set\(\[([^\]]+)\]\)/)[1];
  assert.doesNotMatch(gone, /'street'/);
  assert.ok(CHIPS_V >= 8);
});

test('v708 : une seule fois, Dans la rue quitte les masqués et ⋯ Plus ; ensuite mon choix est gardé', () => {
  const st = memStorage();
  st.setItem(KEY, JSON.stringify({ points: [], chipsV: 7, hiddenChips: ['street', 'lines'], moreChips: ['street', 'velib'] }));
  const s = loadState(st);
  assert.deepEqual(s.hiddenChips, ['lines']);
  assert.ok(!s.moreChips.includes('street'));
  assert.ok(s.moreChips.includes('velib'));
  saveState(st, { ...s, moreChips: [...s.moreChips, 'street'] });
  assert.ok(loadState(st).moreChips.includes('street'), 'rangé de nouveau sous Plus : ça reste');
});
