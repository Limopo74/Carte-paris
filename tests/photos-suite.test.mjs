// v565 (ma demande du 28 nov. : « plusieurs photos à la suite pour un lieu ou une rue, pas une seule puis obligation de cliquer de nouveau sur Photo ») :
// après une photo (appareil ou galerie), on reste sur la page « Photo », les boutons à la même place, avec « N photos ajoutées » dessous.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const part = (a, b) => app.slice(app.indexOf(a), app.indexOf(b, app.indexOf(a)));
const quick = part('function quickPhoto(', 'function openPhotos(');
const gallery = part('function galleryPhoto(', 'function photoLarge(');
const page = part('function choosePhoto(', 'function quickPhoto(');

test('après la photo, l\'appareil photo et la galerie reviennent à la page Photo, pas à la fiche', () => {
  for (const [nom, f] of [['appareil', quick], ['galerie', gallery]]) {
    assert.ok(/if \(n\) \{[^}]*choosePhoto\(p, back, added \+ n\)/.test(f), `${nom} : retour à Photo avec le compte`);
    assert.ok(!/if \(n\)[^\n]*openDetail\(/.test(f), `${nom} : plus de retour direct à la fiche`);
  }
});

test('la page garde ses boutons à la même place et dit combien de photos sont ajoutées', () => {
  const g = page.indexOf("'Depuis ma galerie'"), c = page.indexOf("'Prendre une photo'"), l = page.indexOf('photoAddedLine(');
  assert.ok(g > 0 && c > g && l > c, 'la ligne du compte vient sous les deux boutons, elle ne les pousse pas');
  assert.ok(page.includes('quickPhoto(p, back, added)') && page.includes('galleryPhoto(p, back, added)'), 'le compte suit d\'une photo à l\'autre');
  assert.ok(page.includes("'← Fiche'"));
  assert.ok(page.includes('disabled: full'), 'à 6 photos, les boutons s\'éteignent');
  assert.ok(/added \? el\('p', \{ class: 'summary', role: 'status' \}[^\n]*\n\s*: el\('p', \{ class: 'help' \}/.test(page), 'le compte à la place de la ligne grise');
});

test('la ligne du compte', () => {
  const src = app.slice(app.indexOf('const photoAddedLine'), app.indexOf('\n', app.indexOf('const photoAddedLine')));
  const MAX_PHOTOS = 6;
  const f = new Function('MAX_PHOTOS', `${src.replace('const photoAddedLine =', 'return')}`)(MAX_PHOTOS);
  assert.equal(f(1, false), 'Photo ajoutée.');
  assert.equal(f(3, false), '3 photos ajoutées.');
  assert.equal(f(2, true), 'C\'est plein : 6 photos.');
});
