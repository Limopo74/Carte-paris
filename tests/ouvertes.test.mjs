// v598 (mon choix 10 A du 1er déc.) : l'œil d'une sortie déjà ouverte ; sur ce téléphone seulement, oubliée quand elle est finie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openedKey, markOpened, isOpened, cleanOpened, readOpened, OPENED_KEY } from '../js/ouvertes.js';

const now = new Date(2026, 11, 1, 12).getTime();
const day = 86400000;

test('par l\'identifiant de l\'agenda, sinon titre et position', () => {
  assert.equal(openedKey({ id: '12345', title: 'X' }), 'id:12345');
  assert.equal(openedKey({ title: 'Jazz au square', lat: 48.88123, lng: 2.33456 }), 't:jazz au square|48.8812,2.3346');
  assert.equal(openedKey({ title: '' }), '');
});

test('gardée jusqu\'à la fin de la sortie, puis oubliée', () => {
  const e = { id: '7', end: new Date(now + 3 * day) };
  let m = markOpened({}, e, now);
  assert.equal(isOpened(m, e), true);
  assert.equal(isOpened(cleanOpened(m, now + 2 * day), e), true);
  assert.equal(isOpened(cleanOpened(m, now + 4 * day), e), false);
  m = markOpened({}, { id: '8' }, now); // sans date de fin : 60 jours
  assert.equal(isOpened(cleanOpened(m, now + 59 * day), { id: '8' }), true);
  assert.equal(isOpened(cleanOpened(m, now + 61 * day), { id: '8' }), false);
});

test('un fichier abîmé ne casse rien ; jamais dans la sauvegarde', () => {
  const st = { getItem: () => '{abîmé' };
  assert.deepEqual(readOpened(st, now), {});
  assert.deepEqual(cleanOpened({ a: 'x', b: now + day, c: -1 }, now), { b: now + day });
  assert.equal(readFileSync(new URL('../js/store.js', import.meta.url), 'utf8').includes(OPENED_KEY), false);
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes("'js/ouvertes.js'"));
});

test('marquée à chaque ouverture de sa page ; l\'œil dans Ce week-end et les listes de Sorties', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const i = app.indexOf('function openEventPage(');
  assert.match(app.slice(i, i + 300), /openedMap = markOpened\(openedMap, e\); writeOpened\(storage, openedMap\);/);
  assert.match(app, /sortieCard\(\{ love: evLiked\(e\), opened: isOpened\(openedMap, e\),/);
  assert.match(app, /isOpened\(openedMap, e\)(, markArr\(arrOfPoint\(e\), e\.zip\))?\), \/\/ v564/);
});
