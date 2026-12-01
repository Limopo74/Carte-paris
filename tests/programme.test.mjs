// v611 (mon choix 11 A du 28 nov.) : « Au programme » sur tous mes lieux (nom + 150 m) et mes rues d'intérêt (nom de rue + 50 m).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { programmeFor, streetName, PLACE_M, STREET_M } from '../js/programme.js';

const lieu = { name: 'Le Hasard Ludique', lat: 48.8961, lng: 2.3283 };
const ev = (o) => ({ title: 'Concert', place: 'Le Hasard Ludique', address: '128 avenue de Saint-Ouen 75018 Paris', lat: 48.8962, lng: 2.3284, ...o });

test('un lieu : le même nom ET à moins de 150 m, jamais l\'un sans l\'autre', () => {
  assert.equal(PLACE_M, 150);
  assert.equal(programmeFor(lieu, [ev()]).length, 1);
  assert.equal(programmeFor(lieu, [ev({ place: 'La Recyclerie' })]).length, 0, 'voisin d\'un autre nom');
  assert.equal(programmeFor(lieu, [ev({ lat: 48.86, lng: 2.35 })]).length, 0, 'même nom, loin');
  assert.equal(programmeFor(lieu, [ev({ place: 'LE HASARD LUDIQUE' })]).length, 1, 'majuscules');
  assert.equal(programmeFor(lieu, [ev({ place: 'Le Hasard Ludique - grande salle' })]).length, 1, 'nom long qui contient le mien');
});

test('un nom court doit être exactement le même ; un mot entier seulement', () => {
  const bar = { name: 'Le Bar', lat: 48.85, lng: 2.35 };
  assert.equal(programmeFor(bar, [ev({ place: 'Le Bar à vin', lat: 48.85, lng: 2.35 })]).length, 0);
  assert.equal(programmeFor(bar, [ev({ place: 'Le Bar', lat: 48.85, lng: 2.35 })]).length, 1);
  const louvre = { name: 'Musée du Louvre', lat: 48.8606, lng: 2.3376 };
  assert.equal(programmeFor(louvre, [ev({ place: 'Musée du Louvres annexe', lat: 48.8606, lng: 2.3376 })]).length, 0);
});

test('une rue : son nom dans l\'adresse ET à moins de 50 m du tracé', () => {
  assert.equal(STREET_M, 50);
  const rue = { name: 'Rue des Martyrs (le haut)', lat: 48.879, lng: 2.3395, line: [[48.8775, 2.3393], [48.8830, 2.3397]] };
  assert.equal(streetName(rue.name), 'rue des martyrs');
  const e = ev({ place: 'Librairie', address: '12 rue des Martyrs 75009 Paris', lat: 48.8790, lng: 2.3396 });
  assert.equal(programmeFor(rue, [e]).length, 1);
  assert.equal(programmeFor(rue, [{ ...e, address: '3 rue Lamartine 75009 Paris' }]).length, 0, 'tout près, autre rue');
  assert.equal(programmeFor(rue, [{ ...e, lat: 48.8790, lng: 2.3450 }]).length, 0, 'même nom de rue, trop loin du tracé');
  assert.equal(programmeFor(rue, [{ ...e, address: '12 rue des Martyrs de la Résistance' }]).length, 1, 'le nom est là (le tracé tranche)');
});

test('sans doublon de titre, ceux qui finissent le plus tôt d\'abord ; données abîmées : rien', () => {
  const a = ev({ title: 'B', end: 30 }); const b = ev({ title: 'A', end: 10 }); const c = ev({ title: 'B', end: 5 });
  assert.deepEqual(programmeFor(lieu, [a, b, c]).map((x) => x.title), ['A', 'B']);
  assert.deepEqual(programmeFor(lieu, null), []);
  assert.deepEqual(programmeFor({ name: 'X' }, [ev()]), []);
  assert.deepEqual(programmeFor(lieu, [null, { title: 'sans position', place: 'Le Hasard Ludique' }]), []);
});

test('câblé : seulement l\'agenda déjà téléchargé aujourd\'hui, rien n\'est téléchargé par la fiche', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const fn = app.slice(app.indexOf('function programmeRow('), app.indexOf('async function openProgramme('));
  assert.match(fn, /programmeFor\(p, items\)/);
  assert.match(fn, /weekCache\?\.day === today/);
  assert.doesNotMatch(fn, /weekEvents\(|todayEvents\(|fetch\(|net\(/);
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /'js\/programme\.js'/);
});
