// v720 (ma demande du 4 déc. 2026) : 20 icônes de catégorie de plus, au bout de la liste (les anciennes ne bougent pas),
// chacune avec un dessin Lucide qui n'a aucun autre sens dans l'appli (un signe garde un seul sens).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { EMOJI_ICON, ICON_SVG } from '../js/icons.js';
import { ICONS } from '../js/store.js';

const NEW = { '🛒': 'shopping-cart', '🪑': 'armchair', '🔨': 'hammer', '🌿': 'sprout', '👓': 'glasses', '💍': 'gem', '🧺': 'washing-machine',
  '🛁': 'bath', '💻': 'laptop', '🧪': 'flask-conical', '📕': 'library', '🎓': 'graduation-cap', '💿': 'disc-3', '🔭': 'telescope',
  '🏺': 'amphora', '⛵': 'sailboat', '👶': 'baby', '🐈': 'cat', '🧩': 'puzzle', '🔑': 'key' };

test('20 nouvelles icônes, au bout de la liste, chacune dessinée', () => {
  assert.deepEqual(ICONS.slice(-20), Object.keys(NEW));
  assert.equal(ICONS.length, 73);
  for (const [e, n] of Object.entries(NEW)) {
    assert.equal(EMOJI_ICON[e], n, e);
    assert.ok(ICON_SVG[n], `${n} dessinée`);
  }
});

test('Les anciennes icônes gardent leur place', () => {
  assert.deepEqual(ICONS.slice(0, 3), ['🍽️', '☕', '🍷']);
  assert.equal(ICONS[52], '🐕');
});

test('Aucun des 20 dessins ne sert ailleurs dans l\'appli', () => {
  const js = readdirSync(new URL('../js/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'icons.js')
    .map((f) => readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8')).join('\n');
  for (const n of Object.values(NEW)) assert.ok(!new RegExp(`['"]${n}['"]`).test(js), `${n} déjà utilisé`);
});
