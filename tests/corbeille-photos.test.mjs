// v627 (mes choix 9 B, 9 bis B et 9 ter A du 1er déc.) : 12 photos par lieu ; une photo supprimée d'un lieu va à la corbeille 30 jours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_PHOTOS, PHOTO_TRASH_AGE, cleanPhotoTrash } from '../js/photos.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const fn = (name) => app.slice(app.indexOf(`function ${name}(`), app.indexOf('\n}\n', app.indexOf(`function ${name}(`)) + 2);

test('12 photos par lieu, 30 jours de corbeille', () => {
  assert.equal(MAX_PHOTOS, 12);
  assert.equal(PHOTO_TRASH_AGE, 30 * 86400000);
});

test('supprimer une photo d\'un lieu la met à la corbeille, sans effacer le fichier', () => {
  const t = fn('trashPhoto');
  assert.match(t, /kind: 'point', owner: p\.id, name: p\.name, index: Math\.max\(0, index\), at: Date\.now\(\)/);
  assert.doesNotMatch(t, /deletePhoto/, 'le fichier reste dans le téléphone');
  assert.equal(cleanPhotoTrash([{ key: 'a1b2-c3', id: 'x-1', kind: 'point', owner: 'p1', name: 'Lieu', index: 2, at: Date.now() }]).length, 1, 'l\'entrée créée est bien lue');
  const v = fn('viewLieuPhotos');
  assert.match(v, /toTrash: true, del: \(k, id\) => \{[^\n]*\n    trashPhoto\(p, id\);/); // v634 : par l'identifiant de la photo affichée
  assert.match(fn('askDeletePhoto'), /trashPhoto\(p, id\);/);
});

test('remettre : à sa place, jamais au-delà de 12 photos, jamais dans un lieu disparu', () => {
  const r = fn('restoreTrashPhoto');
  assert.match(r, /n'est plus dans tes lieux/);
  assert.match(r, /photoCountOf\(p\) >= MAX_PHOTOS/); // v642 : seules les photos présentes comptent
  assert.match(r, /photos\.splice\(Math\.min\(entry\.index, photos\.length\), 0, entry\.id\)/);
});

test('au bout de 30 jours, la photo est effacée à l\'ouverture, sauf si un autre endroit s\'en sert', () => {
  const g = fn('purgePhotoTrash');
  assert.match(g, /Date\.now\(\) - x\.at < PHOTO_TRASH_AGE/);
  assert.match(g, /const used = backupPhotoIds\(venuePhotos, keep\);/);
  assert.match(app, /setTimeout\(\(\) => purgePhotoTrash\(\)\.catch\(\(\) => \{\}\), 5000\);/);
});

test('Vu en passant reste un effacement direct, avec sa question à lui', () => {
  assert.match(app, /viewerSet\.toTrash \? TRASH_ASK : 'Supprimer cette photo \? C\\'est définitif : elle est effacée du téléphone\.'/);
});
