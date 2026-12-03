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

test('le bouton est sous la photo en grand, et absent sans copie d\'image possible', () => {
  assert.match(app, /const capMain = \(\) => fill\(cap, text\(\), lensBtn\(ids\[i\]\),/);
  assert.match(app, /function lensBtn\(id\) \{\n  if \(!canCopyImage\) return null;/);
});

test('v710 : Google refusait l\'envoi direct (403) ; la photo est copiée en PNG, puis Lens s\'ouvre par un simple lien', () => {
  assert.match(app, /const LENS_URL = 'https:\/\/lens\.google\.com\/';/);
  assert.match(app, /new ClipboardItem\(\{ 'image\/png': png \}\)/, 'Chrome ne copie que le PNG');
  assert.match(app, /window\.open\(LENS_URL, '_blank', 'noopener'\)/);
  assert.doesNotMatch(app, /LENS_UPLOAD|encoded_image/, 'plus d\'envoi de formulaire à Google');
  // la copie passe avant l'ouverture : un échec de copie n'ouvre pas Lens pour rien
  const f = app.slice(app.indexOf('function lensBtn('), app.indexOf('function showViewerPhoto('));
  assert.ok(f.indexOf('clipboard.write') < f.indexOf('window.open'));
  assert.match(f, /catch \{ toast\(.*, true\); return; \}/);
});

test('l\'aide et la confidentialité disent que Google ne reçoit la photo que si on la colle', () => {
  assert.match(app, /« Rechercher cette image » \(photo en grand\) copie la photo et ouvre Google Lens : Google ne la reçoit que si tu l\\'y colles, sans sa position/);
  assert.match(app, /« Rechercher cette image » copie la photo et ouvre Google Lens : appuie longuement/);
});

test('v710 : la règle de sécurité de la page n\'autorise plus aucun envoi de formulaire', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /form-action 'none'/);
});
