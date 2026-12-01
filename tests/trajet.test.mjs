// v610 (mes choix 1 A et 2 B du 28 nov.) : la ligne de métro depuis ma station sur la fiche d'un lieu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { metroFrom, metroFromText } from '../js/trajet.js';

const stations = JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url), 'utf8')).stations;
const at = (n) => stations.find((s) => s.n === n);

test('ligne directe : Jourdain → Hôtel de Ville par la 11', () => {
  const r = metroFrom(stations, at('Jourdain'), at('Hôtel de Ville'));
  assert.deepEqual(r, { direct: ['11'] });
  assert.equal(metroFromText(r, 'Maison'), 'Depuis Maison : ligne 11');
});

test('un changement : Jourdain → Opéra, 11 puis 3 à République', () => {
  const r = metroFrom(stations, at('Jourdain'), at('Opéra'));
  assert.deepEqual(r, { first: '11', then: '3', via: 'République' });
  assert.equal(metroFromText(r, 'Maison'), 'Depuis Maison : 11 puis 3 (République)');
});

test('v617 : les lignes 7 et 13 servent, jamais d\'une branche à l\'autre', () => {
  assert.deepEqual(metroFrom(stations, at('Tolbiac'), at("Mairie d'Ivry")), { direct: ['7'] }); // tronc commun puis branche
  assert.deepEqual(metroFrom(stations, at('Brochant'), at('Invalides')), { direct: ['13'] });
  // d'une branche à l'autre : on change à la bifurcation, jamais « ligne 7 » tout court
  assert.deepEqual(metroFrom(stations, at("Porte d'Italie"), at('Villejuif—Louis Aragon')), { first: '7', then: '7', via: 'Maison Blanche' });
  assert.deepEqual(metroFrom(stations, at('Brochant'), at('Guy Môquet')), { first: '13', then: '13', via: 'La Fourche' });
});

test('même station, station inconnue ou pas de libellé : rien ou « ta station »', () => {
  assert.equal(metroFrom(stations, at('Jourdain'), at('Jourdain')), null);
  assert.equal(metroFrom(stations, null, at('Opéra')), null);
  assert.equal(metroFrom(stations, at('Jourdain'), undefined), null);
  assert.equal(metroFromText(null, 'Maison'), '');
  assert.equal(metroFromText({ direct: ['11'] }, ''), 'Depuis ta station : ligne 11');
});

test('câblé dans la fiche et gardé hors ligne', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(app, /from: fromMyStation\(st\)/);
  assert.match(app, /fiche-from/);
  assert.match(sw, /'js\/trajet\.js'/);
});
