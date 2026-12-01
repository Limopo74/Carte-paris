// v613 (mes choix 1A, 2A, 3A du 1er déc. 2026) : la flèche de la boussole se cache en ville (hors des bois) et quand la
// position est connue à plus de 30 m près ; « Afficher la flèche » la remet jusqu'à la fermeture. Calculé sur le téléphone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arrowDoubt, arrowDoubtText, boisOf, ARROW_GPS_MAX } from '../js/fleche.js';
import { cleanJardins } from '../js/jardins.js';

const arr = JSON.parse(readFileSync(new URL('../data/arrondissements.json', import.meta.url), 'utf8'));
const bois = boisOf(cleanJardins(JSON.parse(readFileSync(new URL('../data/jardins.json', import.meta.url), 'utf8'))));
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('Les deux bois sont lus dans data/jardins.json, sans le reste', () => {
  assert.ok(bois.length > 20, `${bois.length} morceaux`);
  assert.ok(bois.every((j) => /^Bois de (Boulogne|Vincennes)$/i.test(j.name)));
  assert.ok(bois.some((j) => /boulogne/i.test(j.name)) && bois.some((j) => /vincennes/i.test(j.name)));
});

test('En ville, la flèche se cache ; hors de Paris et dans les bois, elle reste', () => {
  const at = (lat, lng, acc = 8) => arrowDoubt({ lat, lng, acc }, arr, bois);
  assert.equal(at(48.8818, 2.3337), 'ville', 'rue Chaptal, 9e');
  assert.equal(at(48.8566, 2.3522), 'ville', 'Hôtel de Ville');
  assert.equal(at(48.8606, 2.3376), 'ville', 'Louvre');
  assert.equal(at(48.8650, 2.2470), null, 'au milieu du bois de Boulogne');
  assert.equal(at(48.8330, 2.4380), null, 'au milieu du bois de Vincennes');
  assert.equal(at(46.2044, 6.1432), null, 'loin de Paris');
  assert.equal(at(48.9000, 2.2000), null, 'banlieue (hors des arrondissements : la règle ne la voit pas)');
});

test('Position imprécise : cachée partout, même en campagne (2A, 30 m)', () => {
  assert.equal(ARROW_GPS_MAX, 30);
  assert.equal(arrowDoubt({ lat: 46.2, lng: 6.14, acc: 31 }, arr, bois), 'gps');
  assert.equal(arrowDoubt({ lat: 46.2, lng: 6.14, acc: 30 }, arr, bois), null);
  assert.equal(arrowDoubt({ lat: 48.865, lng: 2.247, acc: 45 }, arr, bois), 'gps', 'dans le bois aussi');
  assert.equal(arrowDoubt({ lat: 48.86, lng: 2.33 }, arr, bois), 'ville', 'précision inconnue : la zone décide');
});

test('Sans position ni contours, rien de caché ; bois pas encore lus : cachée en ville', () => {
  assert.equal(arrowDoubt(null, arr, bois), null);
  assert.equal(arrowDoubt({ lat: 48.86, lng: 2.33, acc: 5 }, null, bois), null);
  assert.equal(arrowDoubt({ lat: 48.865, lng: 2.247, acc: 5 }, arr, []), 'ville');
});

test('Les phrases tiennent en une ou deux lignes et ne mentent pas', () => {
  assert.match(arrowDoubtText('ville'), /^En ville, la flèche se trompe souvent/);
  assert.equal(arrowDoubtText('gps', 47.6), 'Position à 48 m près : la flèche se tromperait. Suis la distance ou Y aller.');
});

test('L\'écran : la place de la flèche garde sa hauteur, un bouton « Afficher la flèche », la voix sans direction', () => {
  assert.match(html, /<div class="compass-doubt" hidden><p class="compass-doubt-text"><\/p><button type="button" class="compass-show">Afficher la flèche<\/button><\/div>/);
  assert.match(css, /\.compass-doubt \{[^}]*height: 220px; margin: 18px 0;/, 'même hauteur que la flèche (220 + 18 + 18)');
  const fn = app.slice(app.indexOf('function openCompass('), app.indexOf('function closeCompass('));
  assert.ok(!/arrow\.hidden =/.test(fn) && fn.includes("arrow.toggleAttribute('hidden', true)"), 'la flèche (SVG) se cache par l\'attribut');
  assert.match(fn, /talk\(d, heading == null \|\| doubt \? null :/, 'flèche cachée : pas de « à droite »');
  assert.match(fn, /forceArrow = true; if \(step && guide\) guide\.arrow = true;/, 'gardée jusqu\'à la fin de la balade');
  assert.match(fn, /let forceArrow = !!\(step && guide\?\.arrow\);/, 'oubliée à la fermeture (3A)');
  assert.ok(fn.indexOf('judge();') > 0 && !/const onOrient[\s\S]*judge\(\)[\s\S]*const evt/.test(fn), 'calculé par position, pas à chaque mouvement du capteur');
});
