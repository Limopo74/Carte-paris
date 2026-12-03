// v598 (mon choix 4A du 1er déc. 2026, repris de la V586) : Météo et air dit pour quel endroit et à quelle heure.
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

test('La prévision garde son endroit (centre de Paris ou ma position) et son heure', () => {
  const b = body('checkMeteo');
  assert.match(b, /meteoFrom = \{ paris: !at \|\| \(at\.lat === PARIS\[0\] && at\.lng === PARIS\[1\]\), time: meteoAt \}/);
  assert.match(b, /if \(view === 'weather'\) openWeather\(true\)/, 'la page ouverte suit');
  assert.match(app, /setTimeout\(\(\) => checkMeteo\(here \?\? \{ lat: PARIS\[0\], lng: PARIS\[1\] \}\), 1500\)/, 'au démarrage sans position : le centre de Paris');
});

test('Ici et maintenant : la ligne sous les cases, seulement avec une prévision', () => {
  const b = body('openWeather');
  const temp = b.indexOf("'pas de pluie'");
  const line = b.indexOf("meteo && meteoFrom ? el('p', { class: 'help wx-from' }");
  const sun = b.indexOf("ico('sunrise', { size: 22 })");
  assert.ok(temp > 0 && sun > temp && line > sun, 'v692 : les cases (température, soleil), puis la ligne');
  assert.match(b, /'Pour le centre de Paris' : 'Pour ta position'\}, à \$\{clockText\(/);
});
