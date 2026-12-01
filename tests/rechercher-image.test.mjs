// v624 (mon choix 10A du 1er déc.) : « Rechercher cette image » sous la photo en grand, par le menu de partage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imageSearchFile } from '../js/photos.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('seule une vraie image rangée devient un fichier à partager', () => {
  const f = imageSearchFile(new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' }));
  assert.equal(f.name, 'photo-ma-carte-de-paris.jpg');
  assert.equal(f.type, 'image/jpeg');
  assert.equal(imageSearchFile(new Blob(['%PDF'], { type: 'application/pdf' })), null, 'un PDF rangé avec les photos ne part pas');
  assert.equal(imageSearchFile(new Blob([], { type: 'image/jpeg' })), null, 'un fichier vide ne part pas');
  assert.equal(imageSearchFile(null), null);
});

test('le bouton est sous la photo en grand, et absent sans partage de fichiers', () => {
  assert.match(app, /const capMain = \(\) => fill\(cap, text\(\), lensBtn\(ids\[i\]\),/);
  assert.match(app, /function lensBtn\(id\) \{\n  if \(!canShareImage\) return null;/);
  assert.match(app, /navigator\.share\(\{ files: \[file\] \}\)/, 'la photo seule, sans lien ni texte');
});

test('l\'aide et la confidentialité disent que Google reçoit la photo si je choisis Lens', () => {
  assert.match(app, /« Rechercher cette image » \(photo en grand\) passe la photo au menu de partage/);
  assert.match(app, /« Rechercher cette image » ouvre le menu de partage du téléphone : choisis Lens/);
});
