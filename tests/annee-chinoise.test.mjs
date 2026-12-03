// v652 (mon choix B du 1er déc. 2026) : l'année chinoise sous la date, en haut de Météo et air.
// Dates : tables de l'observatoire de Hong Kong (T2026e.txt à T2035e.txt), lues le 1er déc. 2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOUVEL_AN, chineseYear, chineseYearText } from '../js/chinois.js';

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h);

test('les dix premiers jours de l\'observatoire de Hong Kong, et leur jour de la semaine', () => {
  const jours = ['mardi', 'samedi', 'mercredi', 'mardi', 'dimanche', 'jeudi', 'mercredi', 'lundi', 'dimanche', 'jeudi'];
  assert.deepEqual(NOUVEL_AN.map(([d]) => d), ['2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08']);
  NOUVEL_AN.forEach(([d], i) => { const [y, m, j] = d.split('-').map(Number); assert.equal(at(y, m, j).toLocaleDateString('fr-FR', { weekday: 'long' }), jours[i], d); });
  assert.deepEqual(NOUVEL_AN.map(([, a]) => a), ['Cheval', 'Chèvre', 'Singe', 'Coq', 'Chien', 'Cochon', 'Rat', 'Buffle', 'Tigre', 'Lapin']);
});

test('l\'année change le jour même, à minuit, pas le 1er janvier', () => {
  assert.equal(chineseYear(at(2026, 12, 1)).animal, 'Cheval');
  assert.equal(chineseYear(at(2027, 1, 1)).animal, 'Cheval');
  assert.equal(chineseYear(at(2027, 2, 5, 23)).animal, 'Cheval');
  assert.equal(chineseYear(at(2027, 2, 6, 0)).animal, 'Chèvre');
  assert.equal(chineseYear(at(2028, 1, 25, 23)).animal, 'Chèvre');
  assert.equal(chineseYear(at(2028, 1, 26, 0)).animal, 'Singe');
});

test('le texte : article et animal, sur une ligne', () => {
  assert.equal(chineseYearText(at(2026, 12, 1)), 'Année chinoise du Cheval');
  assert.equal(chineseYearText(at(2027, 3, 1)), 'Année chinoise de la Chèvre');
  assert.equal(chineseYearText(at(2033, 1, 1)), 'Année chinoise du Rat');
  assert.equal(chineseYearText(at(2029, 1, 1)), 'Année chinoise du Singe');
});

test('pas d\'information plutôt qu\'une information fausse : rien avant la table ni dans la dernière année, dont la fin est inconnue', () => {
  assert.equal(chineseYear(at(2026, 2, 16)), null);
  assert.equal(chineseYearText(at(2026, 1, 1)), '');
  assert.equal(chineseYear(at(2035, 2, 8)), null);
  assert.equal(chineseYearText(at(2040, 1, 1)), '');
  assert.equal(chineseYear(at(2035, 2, 7)).animal, 'Tigre');
  assert.equal(chineseYear(at(2026, 12, 1)).until.getDate(), 5, 'fin du Cheval : la veille du 6 février 2027');
});

test('dans la page Météo et air, sous la date ; source citée ; module dans le cache', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const page = app.slice(app.indexOf('function openWeather('), app.indexOf('wxBadge.addEventListener(\'click\', () => openWeather())'));
  assert.ok(page.indexOf('wx-today\'') < page.indexOf('wx-today-sub') && page.indexOf('wx-today-sub') < page.indexOf("...group('Les distances partent de'"));
  assert.match(page, /année chinoise : observatoire de Hong Kong/);
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /'js\/chinois\.js'/);
});
