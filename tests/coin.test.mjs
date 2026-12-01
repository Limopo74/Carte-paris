// v645 : Chiffres du coin (largeur de l'écran et retour chez moi, en minutes à pied).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { widthMinutes, homeMinutes, centerMinutes, coinParts, cleanCoinParts, COIN_DEFAULT, COIN_WIDTH_ZOOM, COIN_ALT_ZOOM } from '../js/coin.js';
import { setWalkSpeed, walkMinutes, distanceM } from '../js/geo.js';
import { loadState, saveState, exportJSON, readSettings } from '../js/store.js';

const NOW = Date.UTC(2026, 11, 1, 12);
const HOME = { lat: 48.8818, lng: 2.3337, label: '16 rue Chaptal' };
const fix = (lat, lng, extra = {}) => ({ lat, lng, acc: 20, time: NOW - 60000, ...extra });
const C = { lat: 48.8566, lng: 2.3522 };

test('largeur de l\'écran : seulement de près, comptée comme partout (×1,3, Mon pas)', () => {
  setWalkSpeed(5);
  assert.equal(COIN_WIDTH_ZOOM, 15);
  assert.equal(widthMinutes(14, C, 2.34, 2.36), null);
  const w = widthMinutes(16, C, 2.348, 2.356); // environ 590 m
  assert.equal(w, walkMinutes(distanceM({ lat: C.lat, lng: 2.348 }, { lat: C.lat, lng: 2.356 })));
  assert.ok(w >= 8 && w <= 11, String(w));
  setWalkSpeed(3);
  assert.ok(widthMinutes(16, C, 2.348, 2.356) > w);
  setWalkSpeed(5);
  assert.equal(widthMinutes(16, C, 2.36, 2.34), null);
  assert.equal(widthMinutes(16, null, 2.34, 2.36), null);
});

test('retour chez moi : rien sans position récente et précise, rien chez moi, rien au-delà de 3 h', () => {
  setWalkSpeed(5);
  const loin = fix(48.8462, 2.3464); // vers le Panthéon, environ 4 km
  const m = homeMinutes(loin, HOME, NOW);
  assert.equal(m, walkMinutes(distanceM(loin, HOME)));
  assert.equal(homeMinutes(loin, null, NOW), null);
  assert.equal(homeMinutes(null, HOME, NOW), null);
  assert.equal(homeMinutes(fix(48.8462, 2.3464, { time: NOW - 11 * 60000 }), HOME, NOW), null); // vieille
  assert.equal(homeMinutes(fix(48.8462, 2.3464, { acc: 400 }), HOME, NOW), null); // imprécise
  assert.equal(homeMinutes(fix(48.8462, 2.3464, { acc: undefined }), HOME, NOW), null);
  assert.equal(homeMinutes(fix(48.8820, 2.3340), HOME, NOW), null); // chez moi
  assert.equal(homeMinutes(fix(45.76, 4.84), HOME, NOW), null); // Lyon : plus de 3 h
});

test('le coin : éteint = rien ; un signe par sens, toujours le même ; une phrase à l\'appui', () => {
  setWalkSpeed(5);
  const base = { zoom: 16, center: C, west: 2.348, east: 2.356, fix: fix(48.8462, 2.3464), home: HOME, now: NOW, parts: { ...COIN_DEFAULT, z: true, c: false } };
  assert.deepEqual(coinParts({ ...base, on: false }), []);
  const p = coinParts({ ...base, on: true });
  assert.deepEqual(p.map((x) => x.icon), [null, 'move-horizontal', 'house']);
  assert.equal(p[0].text, 'z16');
  assert.equal(p[0].say, 'Niveau de zoom de la carte : 16');
  assert.match(p[1].say, /^Largeur de l'écran : \d+ min à pied$/);
  assert.match(p[2].say, /^Chez toi : (\d+ min|\d+ h( \d\d)?) à pied$/);
  assert.deepEqual(coinParts({ ...base, on: true, zoom: 12 }).map((x) => x.icon), [null, 'house']);
  assert.deepEqual(coinParts({ ...base, on: true, zoom: 12, fix: null }).map((x) => x.text), ['z12']); // v653 : le zoom toujours, même sans position
  assert.equal(coinParts({ ...base, on: true, zoom: 15.6 })[0].text, 'z16'); // pendant un zoom au doigt continu
});

test('réglage : éteint au départ, gardé, dans la sauvegarde et les réglages envoyés', () => {
  const mem = new Map();
  const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  assert.equal(loadState(st).cornerNums, false);
  assert.ok(saveState(st, { ...loadState(st), cornerNums: true }));
  const back = loadState(st);
  assert.equal(back.cornerNums, true);
  assert.equal(readSettings(JSON.parse(exportJSON(back))).cornerNums, true);
});

test('interrupteur sous Noms de mes lieux, fichier gardé hors ligne, signe à un seul sens', () => {
  const app = readFileSync('js/app.js', 'utf8');
  const coinRow = app.indexOf("row('move-horizontal', 'Chiffres du coin', coinSub()"); // v656 : une ligne qui ouvre sa page
  assert.ok(coinRow > app.indexOf("onOff('names'"));
  assert.ok(coinRow < app.indexOf("el('h3', { class: 'ring-title menu-group' }, 'Déplacements')"));
  assert.ok(app.indexOf("if (section === 'coin')") > 0);
  assert.match(readFileSync('sw.js', 'utf8'), /'js\/coin\.js'/);
  assert.equal((app.match(/'move-horizontal'/g) ?? []).length, 3); // ligne, Largeur, recherche des réglages (v656 ; l'interrupteur général a « power »)
  assert.doesNotMatch(readFileSync('js/coin.js', 'utf8'), /'sofa'/); // le canapé veut dire « les distances partent de chez moi » (CHARTE)
});

test('v648 : l\'altitude, de plus près (zoom 16), seulement quand Météo et air la connaît', () => {
  setWalkSpeed(5);
  const base = { on: true, center: C, west: 2.348, east: 2.356, fix: fix(48.8462, 2.3464), home: HOME, now: NOW, parts: { ...COIN_DEFAULT, z: true, c: false } };
  assert.equal(COIN_ALT_ZOOM, 16);
  assert.deepEqual(coinParts({ ...base, zoom: 16, alt: 60 }).map((x) => x.icon), [null, 'move-horizontal', 'move-vertical', 'house']);
  const a = coinParts({ ...base, zoom: 16, alt: 60 })[2];
  assert.equal(a.text, '60 m');
  assert.equal(a.say, 'Altitude du sol ici : environ 60 m');
  assert.deepEqual(coinParts({ ...base, zoom: 15, alt: 60 }).map((x) => x.icon), [null, 'move-horizontal', 'house']);
  assert.deepEqual(coinParts({ ...base, zoom: 17, alt: null }).map((x) => x.icon), [null, 'move-horizontal', 'house']);
  const app = readFileSync('js/app.js', 'utf8');
  assert.match(app, /alt = altNow\(\)/); // la même altitude que Météo et air (altHere : 10 min, 25 m, arrondie à 5 m)
  assert.equal((app.match(/'mountain'/g) ?? []).length >= 1, true); // la montagne reste aux points de vue
  assert.doesNotMatch(readFileSync('js/coin.js', 'utf8'), /'mountain'/);
});

test('v656 : un interrupteur par chiffre ; le zoom éteint au départ', () => {
  assert.deepEqual(cleanCoinParts(null), { z: false, w: true, c: true, a: true, h: true });
  assert.deepEqual(cleanCoinParts({ z: true, w: false, x: 1, h: 'oui' }), { z: true, w: false, c: true, a: true, h: true });
  setWalkSpeed(5);
  const base = { on: true, zoom: 16, center: C, west: 2.348, east: 2.356, fix: fix(48.8462, 2.3464), home: HOME, alt: 60, now: NOW };
  assert.deepEqual(coinParts(base).map((x) => x.icon), ['move-horizontal', 'circle-dot', 'move-vertical', 'house']); // départ : sans le zoom
  assert.deepEqual(coinParts({ ...base, parts: { w: false, c: false, a: false, h: false, z: false } }), []);
  assert.deepEqual(coinParts({ ...base, parts: { h: false, a: false } }).map((x) => x.icon), ['move-horizontal', 'circle-dot']);
  const mem = new Map();
  const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  assert.deepEqual(loadState(st).coinParts, COIN_DEFAULT);
  assert.ok(saveState(st, { ...loadState(st), coinParts: { ...COIN_DEFAULT, z: true, h: false } }));
  assert.equal(loadState(st).coinParts.z, true);
  assert.equal(readSettings(JSON.parse(exportJSON(loadState(st)))).coinParts.h, false);
});

test('v656 : jusqu\'au centre de l\'écran, seulement carte déplacée et position sûre', () => {
  setWalkSpeed(5);
  const me = fix(48.8566, 2.3522);
  assert.equal(centerMinutes(me, { lat: 48.8566, lng: 2.3532 }, NOW), null); // 73 m : sur moi
  const far = { lat: 48.8606, lng: 2.3376 }; // vers le Louvre, environ 1,15 km
  assert.equal(centerMinutes(me, far, NOW), walkMinutes(distanceM(me, far)));
  assert.equal(centerMinutes({ ...me, acc: 400 }, far, NOW), null);
  assert.equal(centerMinutes({ ...me, time: NOW - 11 * 60000 }, far, NOW), null);
  assert.equal(centerMinutes(me, { lat: 45.76, lng: 4.84 }, NOW), null); // Lyon : plus de 3 h
  const p = coinParts({ on: true, zoom: 14, center: far, west: 0, east: 1, fix: me, home: null, now: NOW });
  assert.deepEqual(p.map((x) => x.icon), ['circle-dot']);
  assert.match(p[0].say, /^Jusqu'au rond au centre de l'écran : \d+ min à pied$/);
  const app = readFileSync('js/app.js', 'utf8');
  assert.match(app, /coinCenter\.hidden = !parts\.some\(\(x\) => x\.icon === 'circle-dot'\)/); // le rond n'existe qu'avec son chiffre
  assert.equal((app.match(/'circle-dot'/g) ?? []).length >= 2, true);
  assert.doesNotMatch(readFileSync('js/coin.js', 'utf8'), /crosshair/); // le viseur reste à « Déplacer un lieu »
});

test('v659 : en faisant glisser la carte, la position est redemandée sans jamais poser de question', () => {
  const app = readFileSync('js/app.js', 'utf8');
  assert.match(app, /map\.on\('dragend', coinRefreshFix\)/);
  const f = app.slice(app.indexOf('function coinRefreshFix'), app.indexOf("map.on('dragend', coinRefreshFix)"));
  assert.match(f, /r\.state === 'granted'/); // seulement si la position est déjà autorisée
  assert.match(f, /cleanCoinParts\(state\.coinParts\)\.c/); // seulement ◎ allumé
  assert.match(f, /COIN_REFRESH_GAP/); // pas plus d'une fois toutes les 30 s
  assert.doesNotMatch(f, /fetch\(/); // rien n'est envoyé
});
