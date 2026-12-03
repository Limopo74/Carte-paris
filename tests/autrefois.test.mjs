// v714 : « Ce coin, autrefois » (nom de la station, époque des immeubles) et le libellé des fontaines Wallace.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stationKey, stationNames, epoqueAt } from '../js/autrefois.js';
import { parseRecords } from '../js/pratique.js';

const names = JSON.parse(readFileSync(new URL('../data/stations-noms.json', import.meta.url)));
const voies = JSON.parse(readFileSync(new URL('../data/voies.json', import.meta.url)));
const stations = JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url))).stations;

test('la clé d\'une station réunit tirets, tirets longs et accents', () => {
  assert.equal(stationKey('Alma—Marceau'), stationKey('Alma - Marceau'));
  assert.equal(stationKey('Campo Formio'), stationKey('Campo-Formio'));
  assert.equal(stationKey('Falguière'), 'falguiere');
});

test('la phrase vient toujours de la Ville (voies.json), jamais inventée', () => {
  const q = stationNames(names, voies, 'Quai de la Rapée');
  assert.deepEqual(q, [{ voie: 'quai de la Rapée', orig: 'Ancien fief de la Rapée.' }]);
  const f = stationNames(names, voies, 'Falguière');
  assert.match(f[0].orig, /Falguière \(1831-1900\), sculpteur/);
  // deux voies au plus, celles de la Ville seulement
  assert.equal(stationNames(names, voies, 'Alma—Marceau').length >= 1, true);
  // une station hors Paris : la voie n'est pas dans le fichier de la Ville, rien
  assert.deepEqual(stationNames(names, voies, 'Bobigny - Pablo Picasso'), []);
  // pas de fichier, station inconnue : rien
  assert.deepEqual(stationNames(null, voies, 'Falguière'), []);
  assert.deepEqual(stationNames(names, voies, 'Gare inconnue'), []);
});

test('au moins 120 stations de Paris (noms de data/stations.json) ont une phrase de la Ville', () => {
  const n = new Set(stations.map((s) => s.n)).size;
  const ok = [...new Set(stations.map((s) => s.n))].filter((s) => stationNames(names, voies, s).length).length;
  assert.ok(ok >= 120, `${ok} sur ${n}`);
});

test('l\'époque des immeubles : seulement le carreau écrit par le robot', () => {
  const json = { grid: [48.8, 2.2, 0.00045, 0.00068], p: { 3: 'entre 1851 et 1914' }, c: {} };
  const lat = 48.8566, lng = 2.3522;
  json.c[`${Math.floor((lat - 48.8) / 0.00045)}_${Math.floor((lng - 2.2) / 0.00068)}`] = 3;
  assert.equal(epoqueAt(json, lat, lng), 'entre 1851 et 1914');
  assert.equal(epoqueAt(json, lat + 0.001, lng), ''); // carreau pas net : rien
  assert.equal(epoqueAt(null, lat, lng), '');
  assert.equal(epoqueAt(json, NaN, lng), '');
});

test('fontaines : « Fontaine Wallace » quand la Ville la classe ainsi, le modèle sinon', () => {
  const r = (type_objet, modele) => ({ geo_point_2d: { lat: 48.85, lon: 2.35 }, type_objet, modele, dispo: 'OUI' });
  const out = parseRecords([r('FONTNE_WALLACE', 'Caryatides'), r('FONTAINE_BOIS', 'Wallace Bois'), r('FONTAINE_ARCEAU', 'Fontaine Arceau')], 'fontaines');
  assert.deepEqual(out.map((f) => f.label), ['Fontaine Wallace', 'Wallace bois', 'Fontaine arceau']);
});

test('Paris en 1950-1965 : un fond IGN le temps de la session, dans Filtres, jamais dans les styles', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const AVANT_STYLE = \{[^\n]*ORTHOIMAGERY\.ORTHOPHOTOS\.1950-1965&FORMAT=image\/png[^\n]*native: 17 \}/);
  const styles = app.slice(app.indexOf('const STYLE_INFO = {'), app.indexOf('\n};', app.indexOf('const STYLE_INFO = {')));
  assert.ok(!styles.includes('1950'), 'pas dans la liste des styles');
  assert.match(app, /let avantOn = false;/); // jamais gardé : ni sur le téléphone, ni dans la sauvegarde
  assert.match(app, /avant: \(\) => \(!keep\('avant', avantOn\)/);
  assert.match(app, /const avantNote = \(\) => \(avantOn \? \{ text: 'Paris en 1950-1965 · Aujourd\\'hui', act: 'avant' \}/);
  assert.match(app, /n\?\.act === 'avant'\) setAvant\(false\)/);
  assert.ok(!readFileSync(new URL('../js/store.js', import.meta.url), 'utf8').includes('avantOn'));
});

test('v716 : une image de 1950-1965 ratée est redemandée 2 fois (le serveur de l\'IGN répond parfois « Layer unknown »)', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /if \(avantOn\) tiles\.on\('tileerror'[\s\S]{0,200}n >= 2/);
});
