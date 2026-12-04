// v671 (mes choix 1A 2B 3A 4A 5A 6A du 2 déc.) : photos prises en passant au même endroit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPOT_M, nearestSeen, spotMembers, spotOthers, joinSpot, spotMap, spotTitle, spotYear, spotTime, isSeenPhoto } from '../js/meme-endroit.js';
import { cleanPoint } from '../js/store.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const Y = (y, m = 11, d = 24) => new Date(y, m, d, 12).getTime();
const ph = (id, lat, lng, extra = {}) => ({ id, name: id, cat: 'moments', pass: true, photos: [`p-${id}`], lat, lng, created: Y(2026), ...extra });
const BASE = { lat: 48.8738, lng: 2.3320 }; // un point de Paris
const north = (m) => ({ lat: BASE.lat + m / 111_195, lng: BASE.lng }); // m mètres au nord

test('30 m (mon choix 2B)', () => assert.equal(SPOT_M, 30));

test('la photo la plus proche à moins de 30 m, jamais un lieu, une photo d\'un proche ou un point sans photo', () => {
  const pts = [
    ph('loin', north(45).lat, BASE.lng),
    ph('pres', north(20).lat, BASE.lng),
    ph('tres', north(8).lat, BASE.lng),
    { id: 'resto', name: 'Resto', cat: 'restos', photos: ['x'], lat: BASE.lat, lng: BASE.lng }, // un de mes lieux, pas une photo prise en passant
    ph('proche', BASE.lat, BASE.lng, { owner: 'Léa' }),
    ph('vide', BASE.lat, BASE.lng, { photos: [] }),
  ];
  const r = nearestSeen(pts, BASE);
  assert.equal(r.p.id, 'tres');
  assert.ok(Math.abs(r.m - 8) < 0.5);
  assert.equal(nearestSeen(pts, BASE, 'tres').p.id, 'pres', 'la photo elle-même est écartée');
  assert.equal(nearestSeen([ph('loin', north(45).lat, BASE.lng)], BASE), null);
  assert.equal(nearestSeen(pts, null), null);
  assert.ok(isSeenPhoto({ cat: 'vu', photos: ['a'] }), 'une ancienne note Vu en passant sans la marque pass');
});

test('relier : la nouvelle prend le spot de l\'ancienne, ou son id', () => {
  const a = ph('a', BASE.lat, BASE.lng); const b = ph('b', BASE.lat, BASE.lng); const c = ph('c', BASE.lat, BASE.lng);
  assert.equal(joinSpot(b, a), 'a'); assert.equal(a.spot, 'a'); assert.equal(b.spot, 'a');
  joinSpot(c, b); assert.equal(c.spot, 'a', 'une troisième rejoint le même endroit');
});

test('membres, autres, de la plus récente à la plus ancienne ; titre de la rubrique', () => {
  const pts = [ph('n24', 0, 0, { spot: 's', created: Y(2024) }), ph('n26', 0, 0, { spot: 's', created: Y(2026) }), ph('n25', 0, 0, { spot: 's', shot: Y(2025) }), ph('autre', 0, 0, { spot: 't' })];
  assert.deepEqual(spotMembers(pts, pts[0]).map((p) => p.id), ['n26', 'n25', 'n24']);
  assert.deepEqual(spotOthers(pts, pts[1]).map((p) => p.id), ['n25', 'n24']);
  assert.equal(spotTitle(pts[1], spotOthers(pts, pts[1])), 'Déjà photographié ici');
  assert.equal(spotTitle(pts[0], spotOthers(pts, pts[0])), 'Au même endroit', 'une plus récente existe');
  assert.deepEqual(spotOthers(pts, ph('seule', 0, 0)), []);
  assert.equal(spotYear(pts[2]), '2025', 'la date de prise de vue passe avant la date d\'ajout');
  assert.equal(spotYear(ph('x', 0, 0, { shot: 0 })), '', 'date inconnue');
  assert.equal(spotTime(ph('x', 0, 0, { shot: 0 })), 0);
});

test('carte : la plus récente seule, avec le nombre ; une disparue reste à part', () => {
  const pts = [ph('n24', 0, 0, { spot: 's', created: Y(2024) }), ph('n26', 0, 0, { spot: 's', created: Y(2026) }), ph('n25', 0, 0, { spot: 's', created: Y(2025) }),
    ph('g', 0, 0, { spot: 's', created: Y(2027), gone: 1 }), ph('solo', 0, 0, { spot: 'u' })];
  const { hide, count } = spotMap(pts);
  assert.deepEqual([...hide].sort(), ['n24', 'n25']);
  assert.equal(count.get('n26'), 3);
  assert.equal(count.has('solo'), false, 'seule à son endroit : pas de nombre');
});

test('v724 : une photo filtrée n\'emporte plus celles de l\'endroit', () => {
  const pts = [ph('vue', BASE.lat, BASE.lng, { cat: 'vues', spot: 's', created: Y(2025) }), ph('moment', BASE.lat, BASE.lng, { spot: 's', created: Y(2026) })];
  const seul = spotMap(pts.filter((p) => p.cat === 'vues')); // filtre « Vues » : la plus récente (Moments) n'est pas dessinée
  assert.equal(seul.hide.size, 0, 'la photo Vues reste dessinée');
  assert.equal(seul.count.size, 0);
});

test('v724 : des photos reliées de proche en proche le long d\'une rue restent des ronds à part', () => {
  const pts = [0, 25, 50, 75, 100].map((m, i) => ph(`r${m}`, north(m).lat, BASE.lng, { spot: 's', created: Y(2026, 11, 1 + i) }));
  const { hide, count } = spotMap(pts);
  // la plus récente (100 m) cache celle de 75 m ; puis 50 m cache 25 m ; 0 m reste seule
  assert.deepEqual([...hide].sort(), ['r25', 'r75']);
  assert.equal(count.get('r100'), 2);
  assert.equal(count.get('r50'), 2);
  assert.equal(count.has('r0'), false);
});

test('v726 (1A) : « Avec elle » seulement à moins de 30 m de toutes les photos de l\'endroit', () => {
  const pts = [ph('a', north(0).lat, BASE.lng, { spot: 's' }), ph('b', north(25).lat, BASE.lng, { spot: 's' })];
  assert.equal(nearestSeen(pts, north(50)), null, 'à 25 m de b mais 50 m de a : pas de proposition');
  assert.equal(nearestSeen(pts, north(16)).p.id, 'b', 'à moins de 30 m des deux');
  const loin = [...pts, ph('c', north(48).lat, BASE.lng)];
  assert.equal(nearestSeen(loin, north(50)).p.id, 'c', 'une photo seule à côté reste proposée');
});

test('v726 (2A) : « Photo sur la carte » éteint, le nombre sur la goutte', () => {
  assert.match(app, /spots\.count\.has\(p\.id\) \? `<span class="pin-n" aria-hidden="true">/);
  assert.match(readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), /\.pin-n \{/);
});

test('le spot est gardé à l\'enregistrement, seulement pour une photo prise en passant', () => {
  assert.equal(cleanPoint({ id: 'a', name: 'a', cat: 'moments', pass: true, lat: 1, lng: 2, spot: 'abc' }).spot, 'abc');
  assert.equal(cleanPoint({ id: 'a', name: 'a', cat: 'vu', lat: 1, lng: 2, spot: 'abc' }).spot, 'abc');
  assert.equal(cleanPoint({ id: 'a', name: 'a', cat: 'restos', lat: 1, lng: 2, spot: 'abc' }).spot, undefined);
  assert.equal(cleanPoint({ id: 'a', name: 'a', cat: 'vu', lat: 1, lng: 2, spot: '<b>' }).spot, undefined);
});

test('l\'appli : question après la photo, carte, fiche, Mettre à part, années, aide et cache', () => {
  assert.match(app, /near = nearestSeen\(state\.points, r\); drawNear\(\);/);
  assert.match(app, /const joinNow = \(\) => joinSet \?\? !street\(\);/, '« Avec elle » d\'office, « Photo à part » d\'office en Street art (mon choix A)');
  assert.match(app, /'Avec elle'\), *\n? *el\('button'/);
  assert.match(app, /'Photo à part'/);
  assert.match(app, /const drawn = onMap\(\);\n  const spots = spotMap\(drawn\);/, 'v724 : sur ce que la carte dessine');
  assert.match(app, /drawn\.filter\(\(p\) => !spots\.hide\.has\(p\.id\)\)/);
  assert.match(app, /<span class="seen-n">/);
  assert.match(app, /\.\.\.spotSection\(p, spotOth,/);
  assert.match(app, /row\('unlink', 'Mettre à part'/);
  assert.match(app, /el\('h3', \{ class: 'seen-year' \}/);
  assert.match(app, /\*\*Au même endroit\*\*/);
  assert.match(sw, /'js\/meme-endroit\.js'/);
});
