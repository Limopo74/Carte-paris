// v596 (mon choix 17 A du 1er déc.) : les nouvelles photos Vu en passant en 1920 px ; les autres restent en 1280.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEEN_SIDE, MAX_SIDE, fitSize } from '../js/photos.js';

test('1920 px pour Vu en passant, 1280 pour le reste', () => {
  assert.equal(SEEN_SIDE, 1920);
  assert.equal(MAX_SIDE, 1280);
  assert.deepEqual(fitSize(4000, 3000, SEEN_SIDE), { w: 1920, h: 1440 });
  assert.deepEqual(fitSize(1500, 1000, SEEN_SIDE), { w: 1500, h: 1000 }, 'une petite photo n\'est pas agrandie');
});

test('les trois chemins d\'une photo Vu en passant, et seulement eux', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const uses = app.match(/compressImage\(f, (?:isPass\(p\) \? )?SEEN_SIDE/g) ?? [];
  assert.equal(uses.length, 3, 'prise avec l\'appli, depuis la galerie, ajoutée à sa fiche');
  assert.match(app, /compressImage\(f, isPass\(p\) \? SEEN_SIDE : undefined\)/);
  assert.match(app, /compressImage\(f, VENUE_PHOTO_SIDE\)/, 'les salles gardent leur taille');
});
