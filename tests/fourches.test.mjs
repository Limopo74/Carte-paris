// v617 (correction du 1er déc.) : lignes à deux branches (7, 13, RER C) ; jamais un trajet direct d'une branche à l'autre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BRANCHES, rideOK } from '../js/fourches.js';
import { metroPlan } from '../js/metroplan.js';

const stations = JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url), 'utf8')).stations;
const at = (n) => stations.find((s) => s.n === n);

test('chaque station des branches existe dans le fichier, sur cette ligne', () => {
  for (const [line, branches] of Object.entries(BRANCHES)) {
    for (const n of branches.flat()) {
      const s = at(n);
      assert.ok(s, n);
      const lines = line.startsWith('RER ') ? (s.rer ?? []).map((x) => `RER ${x}`) : (s.l ?? []).map(String);
      assert.ok(lines.includes(line), `${n} n'est pas sur ${line}`);
    }
  }
});

test('même branche ou tronc commun : oui ; deux branches : non', () => {
  assert.equal(rideOK('7', at('Tolbiac'), at("Mairie d'Ivry")), true);
  assert.equal(rideOK('7', at("Porte d'Italie"), at('Villejuif—Louis Aragon')), false);
  assert.equal(rideOK('13', at('Brochant'), at('Guy Môquet')), false);
  assert.equal(rideOK('RER C', at('Javel—André Citroën'), at('La Muette')), false);
  assert.equal(rideOK('RER C', at('Javel—André Citroën'), at('Bir-Hakeim')), true);
  assert.equal(rideOK('4', at('Brochant'), at('Guy Môquet')), true); // ligne sans branches
});

test('le calcul « Quel métro » ne propose plus un direct d\'une branche à l\'autre', () => {
  for (const [x, y] of [["Mairie d'Ivry", 'Villejuif—Louis Aragon'], ['Les Courtilles', 'Saint-Denis—Université']]) {
    const p = metroPlan(stations, at(x), at(y), 1, at(x));
    if (p.type === 'direct') assert.ok(rideOK(p.line, p.start, p.end), `${x} → ${y}`);
    if (p.type === 'transfer') assert.ok(rideOK(p.line1, p.start, p.via) && rideOK(p.line2, p.via, p.end), `${x} → ${y}`);
  }
});
