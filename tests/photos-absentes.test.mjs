// v634 : une photo d'un lieu absente du téléphone ne laisse plus un cadre vide ni « Photo introuvable » quand d'autres sont là.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const body = (name) => { const i = app.indexOf(name); return app.slice(i, app.indexOf('\n}\n', i)); };

test('la fiche montre la première photo présente et compte les absentes à part', () => {
  const w = body('function photoWide(');
  assert.match(w, /readablePhotos\(photos\)/);
  assert.match(w, /photoUrl\(photos\[ok\[0\]\]\)/);
  assert.match(w, /plural\(lost, 'introuvable', 'introuvables'\)/);
  assert.match(w, /btn\.hidden = true/, 'aucune photo présente : pas de cadre vide');
  assert.doesNotMatch(w, /photoUrl\(photos\[0\]\)/);
});

test('la photo en grand saute les absentes et rend la position de départ aux appelants', () => {
  const v = body('async function viewPhoto(');
  assert.match(v, /const keep = await readablePhotos\(ids\);/);
  assert.match(v, /orig: keep/);
  assert.match(app, /const at = viewerSet\.orig\?\.\[k\] \?\? k; const id = viewerSet\.ids\[k\];/);
});

test('Supprimer après « En tête » met à la corbeille la photo affichée (par son identifiant)', () => {
  const v = body('function viewLieuPhotos(');
  assert.match(v, /del: \(k, id\) => \{[^}]*trashPhoto\(p, id\);/);
  assert.doesNotMatch(v, /trashPhoto\(p, ids\[k\]\)/);
});

test('v643 : page Photos d\'un lieu, une photo introuvable est une case grise « Introuvable », la croix reste', () => {
  const o = body('function openPhotos(');
  assert.match(o, /else \{ open\.disabled = true;[^\n]*fill\(open, el\('span', \{ class: 'photo-lost' \}, 'Introuvable'\)\); \}/);
  assert.match(o, /class: 'photo-del'/);
});
