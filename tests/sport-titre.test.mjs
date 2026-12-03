// v706 (mon choix 4A du 3 déc. 2026) : le titre l'emporte sur l'étiquette Sport quand il dit clairement autre chose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genreOf } from '../js/events.js';

test('vrai cas du 6 déc. : une rencontre-dédicace étiquetée Sport va dans Ateliers et rencontres', () => {
  assert.equal(genreOf({ title: 'Rencontre-dédicace avec Julien Poupart, autour de son livre photos « Trajectoire(s) »', tags: 'Littérature;Photo;Sport' }), 'atelier');
});
test('le sport reste du sport (vrais titres de l\'agenda)', () => {
  for (const title of ['Cours de boxe', 'Saucony 10 km de la tour Eiffel', 'Reprise séances de Hatha Yoga et vinyasa', 'Paris sport proximité : initiation multisports au gymnase Cour des Lions',
    'Sport seniors en plein air : Gym douce et marche sportive par le KIOSQUE SPORTIF', 'Hello Paris Rétro: dancehall, reggae, zouk et konpa', 'Le Téléthon 2026 au gymnase Saint-Germain']) {
    assert.equal(genreOf({ title, tags: 'Sport' }), 'sport', title);
  }
});
