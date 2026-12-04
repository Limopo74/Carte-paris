// v724 (mon choix D du 4 déc. 2026) : Ce week-end, les jours en billets et « Filtres » sur une rangée ; départ, gratuit, types et quartiers dans Filtres.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const body = (name) => { const i = app.indexOf(`function ${name}(`); return app.slice(i, app.indexOf('\n}\n', i)); };

test('le haut de Ce week-end : billets et Filtres, puis une ligne d\'état ; plus de segments, de viseur ni d\'interrupteur', () => {
  const b = body('openWeekend');
  assert.match(b, /weekendTickets\(days, again, el\('button', \{ type: 'button', class: 'wk-filt c-disc'/);
  assert.match(b, /\[wkScope\(\), wkFree \? 'Gratuit seulement' : null\]/, 'Gratuit seulement allumé se lit sans ouvrir Filtres');
  assert.doesNotMatch(b, /weekendDayChips|wkMeBtn|formSwitch/);
});
test('jamais les deux jours éteints ; un seul jour (dimanche) : un billet qui n\'est pas un bouton', () => {
  const b = body('weekendTickets');
  assert.match(b, /if \(weekendDay === 'both'\) weekendDay = other;/);
  assert.match(b, /else if \(weekendDay === k\) \{ toast\('Il faut au moins un jour/);
  assert.match(b, /days\.length < 2\s*\? days\.map\(\(d\) => el\('div', \{ class: 'wk-ticket only' \}/);
  assert.match(b, /ico\(on\(d\.key\) \? 'circle-check-full' : 'circle'/, 'état par l\'icône vide ou pleine (charte)');
});
test('Filtres réunit départ, Gratuit seulement, types, quartiers, et ramène à Ce week-end', () => {
  const b = body('openWeekendFilters');
  for (const t of ['Distances depuis…', "formSwitch('Gratuit seulement'", 'Types de sorties', 'Mes quartiers', "named('Ce week-end'"]) assert.ok(b.includes(t), t);
  assert.match(app, /const wkFiltCount = \(\) => \[wkMe, wkFree, pickOn\(state\.evPick\), \(cleanEvPick\(state\.evPick\)\.areas \?\? \[\]\)\.length\]/);
});
