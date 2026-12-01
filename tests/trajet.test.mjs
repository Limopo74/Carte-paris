// v610 (mes choix 1 A et 2 B du 28 nov.) : la ligne de métro depuis ma station sur la fiche d'un lieu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { metroFrom, metroFromText, FORKED } from '../js/trajet.js';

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

test('les lignes 7 et 13 (deux branches) ne servent jamais', () => {
  assert.deepEqual(FORKED, ['7', '13']);
  for (const [a, b] of [['Jourdain', 'Opéra'], ['Jourdain', 'Pigalle'], ['Hôtel de Ville', 'Opéra']]) {
    const r = metroFrom(stations, at(a), at(b));
    const used = r ? (r.direct ?? [r.first, r.then]) : [];
    assert.ok(!used.some((l) => FORKED.includes(l)), `${a} → ${b} : ${JSON.stringify(r)}`);
  }
  // une station qui n'a que la 13 : on ne dit rien plutôt qu'une branche peut-être fausse
  const only13 = stations.find((s) => Array.isArray(s.l) && s.l.length === 1 && s.l[0] === '13');
  if (only13) assert.equal(metroFrom(stations, at('Jourdain'), only13), null);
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
