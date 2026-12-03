// v609 (mes choix 14 A et 15 A du 1er déc.) : « Sorties autour de moi », une ligne sous la grille d'Autour de moi ; le bouton Sorties ne change pas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('la ligne vient juste après la grille des 8 boutons, qui ne changent pas', () => {
  const i = app.indexOf("tool('map', 'Mon Paris', () => openMyParis('near'), null, 'c-disc'),\n  ));");
  const j = app.indexOf("class: 'menu near-ev'");
  assert.ok(i > 0 && j > i && j - i < 700);
  assert.ok(app.indexOf("if (origin.kind === 'station') body.push(stationGoRow());") < j, 'après la ligne de la station, qui ne bouge pas');
  assert.match(app, /tool\('calendar-days', 'Sorties', \(\) => openEvents\('me'\), null, 'c-disc'\),/, 'Sorties ouvre toujours toute la page (v709 : depuis ma position)');
});
test('aujourd\'hui, de la plus proche à la plus loin, mes types et mes écartées ; Voir sur la carte, Toutes les sorties', () => {
  const i = app.indexOf('async function openNearEvents(');
  const body = app.slice(i, app.indexOf('\n}\n', i));
  assert.match(body, /nearbyEvents\(todayOnly\(eventsCache\?\.items \?\? \[\], new Date\(\), isExpo\), o, evM\)\.filter\(\(e\) => !isOut\(state\.evOut, e\)\)/);
  assert.match(body, /all\.filter\(\(e\) => evOk\(e\)\)/);
  assert.match(body, /showPeek\(peek\)/);
  assert.match(body, /onclick: \(\) => openEvents\('me'\) \}, ico\('calendar-days'\), 'Toutes les sorties'\)/);
});
