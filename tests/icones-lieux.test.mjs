// v605 (construite en v599 ; mes choix 4A et 5A du 1er déc.) : 12 icônes de lieux qui ne parlent pas de nourriture ; la piscine sans les vagues (Zones inondables) ;
// les catégories toutes prêtes montrent l'icône dessinée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EMOJI_ICON, ICON_SVG } from '../js/icons.js';
import { ICONS } from '../js/store.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('12 nouvelles icônes de lieux, chacune avec son dessin ; la piscine n\'a plus les vagues (Zones inondables)', () => {
  for (const e of ['🏋️', '🏆', '🎮', '🗂️', '🩺', '✉️', '💶', '🛏️', '💼', '🏰', '🎡', '🐕']) {
    assert.ok(ICONS.includes(e), `${e} proposée`);
    assert.ok(ICON_SVG[EMOJI_ICON[e]], `${e} dessinée`);
  }
  assert.equal(EMOJI_ICON['🏊'], 'waves-ladder');
  assert.ok(ICON_SVG['waves-ladder']);
  const food = ['🍽️', '☕', '🍷', '🍺', '🍸', '🥐', '🍰', '🍦', '🍕', '🍜', '🍣', '🥗', '🧀', '🍫'];
  assert.ok(ICONS.filter((e) => food.includes(e)).length / ICONS.length < 0.3);
});

test('Les catégories toutes prêtes montrent l\'icône dessinée, pas l\'emoji', () => {
  assert.match(app, /class: 'cat-ico', 'aria-hidden': 'true' \}, glyph\(pr\.icon, \{ filled: true \}\)\)/);
});
