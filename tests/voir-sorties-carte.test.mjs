// v604 (construite en v598 ; mes choix 1C, 2A et 3A du 1er déc.) : « Voir sur la carte » dans Mon planning et Mon journal ; la page d'une sortie prévue marque son lieu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plannedOnMap, journalOnMap } from '../js/planning.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const now = new Date(2026, 11, 1, 15, 0);
const at = (d, h = 20) => new Date(2026, 11, d, h).getTime();

test('Mon planning sur la carte : les sorties à venir, la plus proche dans le temps d\'abord, une fois chacune', () => {
  const list = [
    { id: 'b', name: 'Concert', lat: 48.86, lng: 2.35, plan: true, ticket: { at: at(5) } },
    { id: 'a', name: 'Expo', lat: 48.85, lng: 2.34, plan: true, ticket: { at: at(1, 9) } }, // ce matin : encore aujourd'hui
    { id: 'x', name: 'Passée', lat: 48.85, lng: 2.34, plan: true, ticket: { at: new Date(2026, 10, 29, 10).getTime() } },
    { id: 'c', name: 'Mon resto', lat: 48.87, lng: 2.36, ticket: { at: at(3) } },
    { id: 'c', name: 'Mon resto (double)', lat: 48.87, lng: 2.36, ticket: { at: at(3) } },
    { id: 'd', name: 'Sans date', lat: 48.87, lng: 2.36 },
  ];
  assert.deepEqual(plannedOnMap(list, now).map((p) => p.id), ['a', 'c', 'b']);
  assert.deepEqual(plannedOnMap([], now), []);
});

test('Mon journal sur la carte : un rond par lieu, sans les notes du jour (pas de position)', () => {
  const o = { id: 'o1', name: 'Expo Monet', lat: 48.86, lng: 2.31 };
  const p = { id: 'p1', name: 'Café', lat: 48.85, lng: 2.35 };
  const items = [
    { o, at: at(1) },
    { p, at: at(1) },
    { n: { day: '2026-11-30', text: 'Une adresse' }, at: new Date(2026, 10, 30, 20).getTime() },
    { p, at: at(1) - 3 * 864e5 }, // second passage au même lieu
  ];
  const r = journalOnMap(items);
  assert.deepEqual(r.map((x) => `${x.kind}:${x.place.id}`), ['outing:o1', 'place:p1']);
  assert.equal(r[1].at, at(1), 'le passage le plus récent');
});

test('Les deux pages ont « Voir sur la carte » sous leurs anciens boutons ; la sortie prévue marque son lieu', () => {
  const planning = app.slice(app.indexOf('lateWeekBlock(back), // v519'), app.indexOf("name: 'planning', again"));
  assert.match(planning, /lateWeekBlock\(back\)[^\n]*\n\s*planningMapBtn\(\)/);
  const journal = app.slice(app.indexOf('function openJournal('), app.indexOf('function openOuting('));
  assert.match(journal, /journalMapBtn\(all, again\),[^\n]*\n\s*foot\(backBtn\(back\)\)/);
  const spot = app.slice(app.indexOf('function openPlanSpot('), app.indexOf('function openPlanSpot(') + 1500);
  assert.match(spot, /key: `sortieprevue:\$\{x\.id\}`, mark: true/);
});
