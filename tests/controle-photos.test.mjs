// v635 (mon choix A du 1er déc.) : contrôle des photos en lecture seule, en bas de Mes photos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const body = (name) => { const i = app.indexOf(name); return app.slice(i, app.indexOf('\n}\n', i)); };

test('le contrôle compte sans rien effacer ni déplacer', () => {
  const c = body('async function photoCheck(') + body('function photoCheckLine(');
  assert.match(c, /photoKeys\(\)/);
  assert.match(c, /cleanDocs\(state\.docs\)/, 'les PDF de Mes documents ne comptent pas');
  assert.match(c, /cleanPhotoTrash\(state\.photoTrash\)/, 'la corbeille entière compte comme rattachée');
  assert.match(c, /type\.startsWith\('image\/'\)/);
  assert.doesNotMatch(c, /deletePhoto|putPhoto|persist\(|state\.\w+ =/);
});

test('la ligne est en bas de l\'onglet Mes photos', () => {
  assert.match(body('function openMyPhotos('), /trash\.length \? trashRow\(trash\) : null,\n      photoCheckLine\(\),/);
});

test('v637 : Mes photos ne compte et ne montre que les photos présentes sur le téléphone', () => {
  const m = body('async function openMyPhotos(');
  assert.match(m, /const here = await photoKeys\(\)\.then\(\(k\) => new Set\(k\), \(\) => null\);/);
  assert.match(m, /photoItems\(state\.points, venuePhotos, cleanOutings\(state\.outings\)\)\.filter\(\(x\) => !here \|\| here\.has\(x\.id\)\)/);
});

test('v642 : la limite de 12 photos ne compte que les photos présentes sur le téléphone', () => {
  assert.match(app, /const photoCountOf = \(p\) => \(p\?\.photos \?\? \[\]\)\.filter\(\(id\) => !photosHere \|\| photosHere\.has\(id\)\)\.length;/);
  assert.match(app, /async function putPhoto\(id, blob\) \{ await putPhotoRaw\(id, blob\); photosHere\?\.add\(id\); \}/);
  assert.match(app, /async function deletePhotoFile\(id\) \{ await deletePhotoRaw\(id\); photosHere\?\.delete\(id\); \}/);
  assert.doesNotMatch(app, /photos\?\.length \?\? 0\) [<>]=? MAX_PHOTOS/, 'plus aucune limite qui compte les références');
});
