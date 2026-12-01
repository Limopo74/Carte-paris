// v623 (mes choix A, puis 1A 2A 3A du 1er déc. 2026) : « À la une » dans Ce week-end, d'après le champ `weight` de l'agenda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseEvents, EVENT_FIELDS } from '../js/events.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const row = (weight) => ({ title: 'Lumières d\'hiver', lat_lon: { lat: 48.8566, lon: 2.3522 }, address_name: 'Parvis de l\'Hôtel de Ville', date_start: '2026-11-20T10:00:00+01:00', date_end: '2027-01-05T20:00:00+01:00', weight });

test('Le champ weight est demandé ; seul le niveau 4 (sur 4) met une sortie à la une (3A)', () => {
  assert.match(EVENT_FIELDS, /(^|,)weight(,|$)/);
  assert.equal(parseEvents([row(4)])[0].une, true);
  for (const w of [3, 2, 1, null, '4', undefined]) assert.equal(parseEvents([row(w)])[0].une, false, String(w));
});

test('La tuile À la une : en tête de Ce week-end, sous De saison, au-dessus de Gratuit (1A) ; seulement s\'il y en a', () => {
  const pick = app.slice(app.indexOf('function weekendPick('), app.indexOf('function wkMeBtn('));
  const gratuit = pick.indexOf("groups.unshift({ id: 'gratuit'");
  const une = pick.indexOf("groups.unshift({ id: 'une', name: 'À la une', icon: 'newspaper'");
  const saison = pick.indexOf('groups.unshift({ ...season');
  assert.ok(gratuit > 0 && une > gratuit && saison > une, 'unshift : Gratuit, puis À la une, puis De saison → De saison, À la une, Gratuit');
  assert.match(pick, /const une = kept\.filter\(\(x\) => x\.e\.une\);\n  if \(une\.length\)/);
});

test('La page dit d\'où vient le choix, sans puces ; pas dans Sorties (2A)', () => {
  assert.match(app, /Les sorties que la Ville met en avant dans son agenda « Que faire à Paris »\. Ce n\\'est pas un classement des plus vues\./);
  assert.match(app, /id === 'gratuit' \|\| id === 'saison' \|\| id === 'une' \? \[\] : subThemes/);
  const ev = app.slice(app.indexOf('async function openEvents('), app.indexOf('const EV_ROUND'));
  assert.doesNotMatch(ev, /'À la une'/);
});
