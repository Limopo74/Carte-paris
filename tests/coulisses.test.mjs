// v707 (mon choix 5A du 3 déc. 2026) : « Les coulisses de… » est une visite, pas une expo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isExpo } from '../js/art.js';
import { genreOf } from '../js/events.js';

test('vrais titres de l\'agenda : Balades et visites', () => {
  const unesco = { title: 'Les coulisses de l’UNESCO', tags: 'Art contemporain;Histoire;Loisirs' };
  assert.equal(isExpo(unesco), false);
  assert.equal(genreOf(unesco, { expo: isExpo(unesco) }), 'balade');
  assert.equal(genreOf({ title: 'Les coulisses du stade Roland-Garros', tags: 'Histoire;Loisirs;Sport' }), 'balade');
});
