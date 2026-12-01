// v629 (mon choix A du 1er déc., « photo principale seule ») : « En tête » sous une photo d'un de mes lieux en grand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('« En tête » à côté de Supprimer, éteint sur la première photo', () => {
  assert.match(app, /viewerSet\.lead \? el\('button', \{ type: 'button', class: 'btn', disabled: i === 0,/);
  assert.match(app, /ico\('arrow-up-to-line'\), 'En tête'\)/);
});

test('la photo passe en premier sans toucher au fichier ; la visionneuse reste ouverte sur elle', () => {
  const v = app.slice(app.indexOf('function viewLieuPhotos('), app.indexOf('\n}\n', app.indexOf('function viewLieuPhotos(')));
  assert.match(v, /p\.photos = \[id, \.\.\.\(p\.photos \?\? \[\]\)\.filter\(\(x\) => x !== id\)\]; persist\(\);/);
  assert.match(v, /viewerSet\.i = 0; showViewerPhoto\(url\);/);
  assert.doesNotMatch(v.slice(v.indexOf('lead:')), /putPhoto|deletePhoto|rotate/, 'pas de « Tourner », rien de réécrit');
});
