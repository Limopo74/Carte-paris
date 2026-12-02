// v669 (mon choix A du 2 déc.) : « Je ne veux pas » coupe aux virgules ; une expression reste entière.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splitNots, notHit } from '../js/types-sorties.js';

const ev = (title) => ({ title, place: '', tags: '', lead: '' });

test('« enfants, conférence, yoga » donne trois mots ; « remise en forme » un seul', () => {
  assert.deepEqual(splitNots('enfants, conférence, yoga'), ['enfants', 'conférence', 'yoga']);
  assert.deepEqual(splitNots('remise en forme'), ['remise en forme']);
  assert.deepEqual(splitNots('remise en forme ; yoga'), ['remise en forme', 'yoga']);
  assert.deepEqual(splitNots(' , ,'), []);
  assert.deepEqual(splitNots('yoga, Yoga'), ['yoga']);
});

test('chaque mot coupé masque sa sortie ; l\'expression entière masque la sienne', () => {
  const pick = { nots: splitNots('enfants, remise en forme') };
  assert.equal(notHit(ev('Atelier pour enfants'), pick), true);
  assert.equal(notHit(ev('Cours de remise en forme'), pick), true);
  assert.equal(notHit(ev('Remise à neuf du square'), pick), false);
});

test('le champ de Types de sorties passe par splitNots', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const v = splitNots\(notInput\.value\)/);
  assert.match(app, /d\.nots = cleanThemes\(\[\.\.\.d\.nots, \.\.\.v\]\)/);
});
