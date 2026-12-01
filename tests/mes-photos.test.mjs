// v621 (mon choix 28 A du 28 nov., maquette validée le 1er déc.) : Réglages → Autres réglages → Mes photos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { photoItems, withoutPhoto, PHOTO_KINDS } from '../js/mes-photos.js';

const P = (o) => ({ id: o.id, name: o.id, lat: 48.88, lng: 2.34, cat: 'resto', created: 1, ...o });

test('chaque photo une fois, rangée par rubrique ; jamais les photos des lieux d\'un proche', () => {
  const pts = [
    P({ id: 'a', photos: ['p1', 'p2'], created: 10 }),
    P({ id: 'b', pass: true, photos: ['p3'], created: 30 }),
    P({ id: 'c', passages: [{ at: 20, photo: 'p4' }, { at: 25, photo: 'p5', pass: true }, { at: 26, text: 'sans photo' }] }),
    P({ id: 'd', owner: 'Léa', photos: ['p9'] }),
    P({ id: 'e', photos: ['p1'] }), // la même photo ailleurs : comptée une fois
  ];
  const items = photoItems(pts, [{ name: 'Le Petit Bain', id: 's1xxxx', at: 40, photos: ['s1xxxx', 's2xxxx'] }], [{ id: 'o1', name: 'Concert', at: 50, photo: 'j1' }]);
  assert.deepEqual(items.map((x) => [x.id, x.kind]), [['j1', 'sortie'], ['s1xxxx', 'salle'], ['s2xxxx', 'salle'], ['p3', 'vu'], ['p5', 'vu'], ['p4', 'note'], ['p1', 'lieu'], ['p2', 'lieu']]);
  assert.deepEqual(PHOTO_KINDS.map(([, l]) => l), ['Lieux', 'Vu en passant', 'Salles', 'Notes', 'Sorties']);
});

test('sans photo : mes lieux et mes rues, du plus proche ; ni les Vu en passant, ni les disparus, ni ceux d\'un proche', () => {
  const here = { lat: 48.88, lng: 2.34 };
  const pts = [
    P({ id: 'loin', lat: 48.89 }), P({ id: 'pres', lat: 48.8801 }), P({ id: 'photo', photos: ['x'] }), P({ id: 'note', passages: [{ at: 1, photo: 'y' }] }),
    P({ id: 'vu', pass: true }), P({ id: 'parti', gone: true }), P({ id: 'proche', owner: 'Léa' }),
    P({ id: 'rue', lat: 48.95, line: [[48.8805, 2.339], [48.8805, 2.341]] }), // la rue passe à 55 m, son point est loin
  ];
  assert.deepEqual(withoutPhoto(pts, here).map((x) => x.p.id), ['pres', 'rue', 'loin']);
  assert.deepEqual(withoutPhoto(pts, null).map((x) => x.p.id), ['loin', 'pres', 'rue'], 'sans position : par nom, sans distance');
  assert.equal(withoutPhoto(pts, null)[0].d, null);
});

test('câblé : dans le groupe Lieux et photos d\'Autres réglages (1er déc.) ; Vu en passant ouvre la page qui existe ; Vider demande confirmation', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /row\('camera', 'Vu en passant', [^\n]*\n\s+row\('book-image', 'Mes photos',[^\n]*\n\s+row\('map-pinned', 'À mettre à jour sur place'/);
  assert.match(app, /k === 'vu' \? openSeenPhotos\(again\)/);
  assert.match(app, /'Oui, vider'/);
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /'js\/mes-photos\.js'/);
});

test('v640 : un lieu dont toutes les photos sont introuvables compte comme sans photo', () => {
  const pts = [{ id: 'perdu', name: 'Perdu', lat: 48.87, lng: 2.34, photos: ['x'] }, { id: 'moitie', name: 'Moitié', lat: 48.87, lng: 2.34, photos: ['x', 'y'] },
    { id: 'imp', name: 'Impression', lat: 48.87, lng: 2.34, passages: [{ at: 1, photo: 'z' }] }];
  const have = new Set(['y']);
  assert.deepEqual(withoutPhoto(pts, null, have).map((x) => x.p.id), ['imp', 'perdu']);
  assert.deepEqual(withoutPhoto(pts, null).map((x) => x.p.id), [], 'sans la liste du téléphone : comme avant');
});
