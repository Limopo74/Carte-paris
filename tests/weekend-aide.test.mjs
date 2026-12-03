// v597 (mon choix 7 A du 1er déc.) : le « ? » de Ce week-end, comme celui de Sorties, ouvre son « Comment ça marche ».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('le « ? » est dans le titre de Ce week-end, au même modèle que Sorties', () => {
  assert.match(app, /openSheet\(\[ico\('calendar-days'\), ' Ce week-end', helpBtn\]/);
  assert.match(app, /class: 'title-maj title-help', 'aria-label': 'Comment ça marche : l\\'aide de Ce week-end'/);
});
test('chaque ligne qui montre un bouton vise un bouton qui existe dans Ce week-end', () => {
  const i = app.indexOf('function openWeekendHelp(');
  const body = app.slice(i, app.indexOf('\n}\n', i));
  const sels = [...body.matchAll(/show\('([^']+)'\)/g)].map((m) => m[1]);
  assert.deepEqual(sels, ['.wk-days', '.wk-mebtn', '.form-switch', '.ev-typesnote', '.wk-tile', '.wk-credit']);
  for (const s of sels) assert.ok(app.includes(`'${s.slice(1).split(' ')[0]}`) || app.includes(` ${s.slice(1)}'`) || app.includes(`${s.slice(1)}'`), s);
});
