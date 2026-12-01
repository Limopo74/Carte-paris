// v642 (mon choix A du 1er déc.) : « Rues sans voitures » dans Ce week-end, seulement les jours où un secteur est prévu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { respireDays, respireSectors, RESPIRE } from '../js/respire.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const ring = [[48.88, 2.34], [48.881, 2.34], [48.881, 2.341]];
const sectors = respireSectors({ secteurs: RESPIRE.map((r) => ({ nom: r.key, rings: [ring] })) });

test('un jour sans secteur prévu n\'est pas rendu (jamais « 0 secteur »)', () => {
  const days = [];
  for (let k = 0; k < 14; k++) days.push(new Date(2026, 11, 1 + k, 12));
  const per = respireDays(sectors, days);
  assert.ok(per.length > 0);
  assert.ok(per.every((x) => x.n > 0));
  assert.ok(per.every((x) => x.date.getDay() === 0 || x.date.getDay() === 6 || x.n > 0));
  assert.deepEqual(respireDays([], days), []);
});

test('la ligne est sous les rubriques, au-dessus de « Écartées », et n\'apparaît que les jours prévus', () => {
  const wk = app.slice(app.indexOf('function openWeekend(o, back'), app.indexOf('function openWeekendHelp'));
  assert.match(wk, /grid,\n\s+respBox,[^\n]*\n\s+outBox,/);
  assert.match(wk, /if \(useDays\.some\(\(d\) => respirePlanned\(d\.date\)\)\)/);
  assert.match(wk, /if \(!per\.length\) return;/);
  assert.match(wk, /`Prévu · \$\{sub\}`/);
  assert.match(wk, /openRespire\(named\('Ce week-end', again\), per\.map\(\(x\) => x\.date\)\)/);
});

test('la page montre les jours du week-end, chacun sous son titre, toujours « prévu »', () => {
  const pg = app.slice(app.indexOf('async function openRespire('), app.indexOf('/* ---------- Circuits de visite'));
  assert.match(pg, /const wk = dates \? respireDays\(sectors, dates\) : null;/);
  assert.match(pg, /Rien de prévu ce week-end\./);
  assert.match(pg, /Ce sont des prévisions/);
});
