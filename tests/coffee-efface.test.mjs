// v633 (mon choix 2 B du 1er déc.) : les coffee shops cachés des V571-V584 sont effacés du téléphone au démarrage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('les trois clés des V571-V584 sont effacées, et seulement elles', () => {
  assert.match(app, /const OLD_COFFEE_KEYS = \['carte-paris\.coffee-shops', 'carte-paris\.coffee-catalogue', 'carte-paris\.coffee-marks'\];/);
  assert.match(app, /for \(const k of OLD_COFFEE_KEYS\) \{ try \{ storage\.removeItem\(k\); \}/);
  assert.doesNotMatch(app, /removeItem\('carte-paris\.v1'\)/);
});
