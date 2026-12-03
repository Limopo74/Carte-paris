// v651 (ma demande du 1er déc. 2026) : le jour et la date tout en haut de la page Météo et air.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { typo } from '../js/typo.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const page = app.slice(app.indexOf('function openWeather('), app.indexOf('wxBadge.addEventListener(\'click\', () => openWeather())'));

test('la date est la première ligne de la page, avant « Les distances partent de » et le groupe Ici', () => {
  const date = page.indexOf('wx-today');
  assert.ok(date > 0, 'la ligne wx-today existe');
  assert.ok(date < page.indexOf("...group('Les distances partent de'"), 'avant le choix du départ des distances');
  assert.ok(date < page.indexOf('group(\'Ici\''), 'avant le groupe Ici');
});

test('jour de la semaine avec majuscule, « 1er », mois et année en toutes lettres', () => {
  const todayLong = new Function(`return ${app.match(/const todayLong = ([^\n]+);\n/)[1]}`)();
  assert.equal(typo(todayLong(new Date(2026, 11, 1, 12))), 'Mardi 1er décembre 2026');
  assert.equal(todayLong(new Date(2026, 8, 30, 12)), 'Mercredi 30 septembre 2026');
});
