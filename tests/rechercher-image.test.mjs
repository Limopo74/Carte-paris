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

test('le bouton est sous la photo en grand, et absent sans moyen de joindre un fichier', () => {
  assert.match(app, /const capMain = \(\) => fill\(cap, text\(\), lensBtn\(ids\[i\]\),/);
  assert.match(app, /function lensBtn\(id\) \{\n  if \(!canSendImage\) return null;/);
});

test('v670 : la photo part directement à Lens (le menu de partage ne proposait pas Lens), seule, sur mon appui', () => {
  assert.match(app, /const LENS_UPLOAD = 'https:\/\/lens\.google\.com\/v3\/upload\?hl=fr';/);
  assert.match(app, /el\('input', \{ type: 'file', name: 'encoded_image' \}\)/, 'le champ attendu par Lens');
  assert.match(app, /el\('form', \{ action: LENS_UPLOAD, method: 'post', enctype: 'multipart\/form-data', target: '_blank', hidden: true \}, input\)/, 'la photo seule, rien d\'autre');
  assert.doesNotMatch(app, /navigator\.share\(\{ files: \[file\] \}\)/, 'plus de menu de partage pour ce bouton');
});

test('l\'aide et la confidentialité disent que Google reçoit la photo', () => {
  assert.match(app, /« Rechercher cette image » \(photo en grand\) envoie la photo à Google Lens, seulement quand tu le touches, sans sa position/);
  assert.match(app, /« Rechercher cette image » ouvre Google Lens dans le navigateur/);
});

test('v688 : la règle de sécurité de la page laisse partir la photo vers Lens (form-action), et rien d\'autre', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const fa = html.match(/form-action ([^;"]*)/)?.[1]?.trim().split(/\s+/) ?? [];
  assert.ok(fa.includes(new URL(app.match(/const LENS_UPLOAD = '([^']+)'/)[1]).origin), 'sinon Chrome bloque l\'envoi sans rien dire');
  assert.deepEqual(fa, ['https://lens.google.com', 'https://www.google.com']);
});
