// v613 (mon choix 8A du 1er déc. 2026, repris des V569 et V586) : Sorties → Départ → « Tout Paris, sans distance ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const body = (name) => {
  const start = app.search(new RegExp(`^(async )?function ${name}\\(`, 'm'));
  assert.ok(start >= 0, `${name} existe`);
  const next = app.slice(start + 10).search(/^(async )?function /m);
  return app.slice(start, next < 0 ? undefined : start + 10 + next);
};

test('Le menu Distances depuis… de Sorties a « Tout Paris, sans distance » en tête, les autres lignes l\'éteignent', () => {
  const b = body('openEventsFrom');
  const paris = b.indexOf("'Tout Paris, sans distance'");
  const centre = b.indexOf("'Le centre de la carte'");
  assert.ok(paris > 0 && centre > paris, 'en tête');
  assert.match(b, /const go = \(start\) => \{ evAllParis = false;/);
  assert.match(b, /evAllParis = false; eventsFromMe\(again\)/);
  assert.match(b, /evAllParis = false; pickEventsArea\(again\)/);
});

test('Tout Paris : pas de position demandée, seulement Paris, aucune distance, rangé par heure', () => {
  const b = body('openEvents');
  assert.match(b, /if \(start\) \{ evAllParis = false;/, 'un départ donné remet les distances');
  assert.match(b, /const P = evAllParis;[^\n]*\n  if \(!P\) \{\n    await freshEvFrom\(\);/);
  assert.match(b, /const evM = P \? Infinity : tune\('eventsM'\)/);
  assert.match(b, /const inParis = \(x\) => !P \|\| !arrData \|\| Boolean\(arrOfPoint\(x\)\)/);
  assert.match(b, /\.map\(\(e\) => \(P \? \{ \.\.\.e, d: null \} : e\)\)\.sort\(\(a, b\) => \(P \? byStart\(a, b\) : 0\)\)/);
  assert.match(b, /\(a\.slotStart \?\? Infinity\) - \(b\.slotStart \?\? Infinity\)/, 'sans heure : à la fin');
  assert.match(b, /const mkAll = P \? \[\] :/, 'pas de marchés (ils se rangent par distance)');
  assert.match(b, /from: P \? null : o \}/, 'le bandeau de la carte sans distance');
  assert.match(b, /' Tout Paris, par heure, sans distance'/);
});

test('Tout Paris : Navigo par arrondissement, puis par nom ; Mes salles sans distance', () => {
  const b = body('openEvents');
  assert.match(b, /\.sort\(\(a, b\) => \(a\.arr \|\| 99\) - \(b\.arr \|\| 99\) \|\| a\.name\.localeCompare\(b\.name, 'fr'\)\)/);
  assert.match(b, /a \? `\$\{arrOrd\(a\)\} arrondissement` : 'Hors de Paris'/);
  assert.match(body('venueBox'), /const o = evAllParis \? null : evFrom;/);
});
