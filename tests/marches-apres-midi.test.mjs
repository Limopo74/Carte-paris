// v677 : Sorties et « Maintenant » prenaient les 3 marchés les plus proches, puis retiraient ceux déjà finis (ou pas du bon type) :
// l'après-midi, les marchés du matin finis cachaient les marchés couverts encore ouverts. Un marché aux puces suit « Puces et brocantes ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nearestMarkets, whenToday, COVERED_MARKETS } from '../js/markets.js';

const matin = (name, lat, lng) => ({ name, lat, lng, days: Array(7).fill(true), hours: { week: ['7h', '13h30'], sat: ['7h', '13h30'], sun: ['7h', '13h30'] }, products: 'Alimentaire', place: '' });
const centre = { lat: 48.857, lng: 2.352 };
const quinzeH = new Date(2026, 11, 2, 15); // mercredi 2 déc. 2026, 15 h

test('marchés : les 3 plus proches parmi ceux qui conviennent, pas parmi tous', () => {
  const list = [matin('Matin 1', 48.8575, 2.3525), matin('Matin 2', 48.858, 2.35), matin('Matin 3', 48.856, 2.354), ...COVERED_MARKETS];
  const open = (m) => whenToday(m, quinzeH).when !== 'done';
  const got = nearestMarkets(list, centre, quinzeH, 3, open);
  assert.equal(got.length, 3);
  assert.ok(got.every((m) => m.covered), got.map((m) => m.name).join(', '));
  assert.deepEqual(nearestMarkets(list, centre, quinzeH, 3).map((m) => m.name), ['Matin 1', 'Matin 2', 'Matin 3']); // sans filtre : inchangé
});

test('Sorties et Maintenant filtrent avant de garder les plus proches ; un marché aux puces suit « Puces et brocantes »', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /nearestMarkets\(await loadMarkets\(\), o, new Date\(\), 3, \(m\) => [^\n]*marketOk\(m\)[^\n]*marketWhen\(m\)\.when !== 'done'\)/);
  assert.match(app, /nearestMarkets\(markets, pos, new Date\(\), 1, \(m\) => m\.d <= 800 && marketOpenNow\(m\)\)/);
  assert.match(app, /const marketOk = \(m\) => [^\n]*t\.includes\(isFleaMarket\(m\) \? 'chiner' : 'autre'\)/);
});

test('v679 : « Marchés compris » sous Autres sorties ; un marché fini pour aujourd\'hui le dit, en rouge, sur une ligne', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(app, /id === 'autre' \? el\('span', \{ class: 'menu-sub' \}, 'Marchés compris'\)/);
  assert.match(app, /const done = today && hrs && whenToday\(m\)\.when === 'done'/);
  assert.match(app, /class: 'done-today' \}, `Fini aujourd'hui à \$\{hrs\.split\('–'\)\.pop\(\)\}`/);
  assert.match(css, /\.summary \.done-today \{ color: var\(--danger\)/);
});
