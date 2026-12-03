// v692 (mes choix 1A 2A 3A 4A du 3 déc. 2026) : la page de la pastille s'appelle « Ici et maintenant » ; quatre cases en haut,
// les alertes dessous seulement quand elles existent, liens et réglages en bas ; l'année chinoise sur une ligne avec son dernier
// jour ; la pastille en cases, avec les rafales seulement par grand vent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { totals, RENAMED_USE } from '../js/journal.js';
import { chineseYear } from '../js/chinois.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const page = app.slice(app.indexOf('function openWeather('), app.indexOf("{ name: 'weather'"));
const draw = app.slice(app.indexOf('function drawWx() {'), app.indexOf('const AIR_ADVICE'));

test('le nom : Ici et maintenant, tous les jours (plus « Aujourd\'hui » le dimanche), et nulle part « Météo et air » à l\'écran', () => {
  assert.match(page, /openSheet\(\[ico\('thermometer-sun'\), ' Ici et maintenant'\]/);
  assert.ok(!page.includes("' Aujourd\\'hui'"));
  assert.match(page, /track\('Ici et maintenant'\)/);
  const code = app.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1'); // sans les commentaires
  const shown = [...code.matchAll(/'[^'\n]*Météo et air[^'\n]*'/g)].map((m) => m[0]).filter((x) => !x.includes('avant : Météo et air')); // sauf la ligne des Nouveautés
  assert.deepEqual(shown, [], 'plus aucun texte affiché « Météo et air »');
});

test('Ce que j\'utilise : les anciens comptes de « Météo et air » s\'ajoutent à « Ici et maintenant »', () => {
  assert.equal(RENAMED_USE['Météo et air'], 'Ici et maintenant');
  const t = totals([{ m: 0, air: {}, use: { 'Météo et air': 3 } }, { m: 0, air: {}, use: { 'Ici et maintenant': 2, Rentrer: 1 } }]);
  assert.deepEqual(t.use, [['Ici et maintenant', 5], ['Rentrer', 1]]);
});

test('l\'ordre de la page : date, année chinoise, cases, heure, alertes, Air (v697), départ des distances, Ici, Liens et réglages, sources', () => {
  const at = (s) => { const i = page.indexOf(s); assert.ok(i > 0, s); return i; };
  const order = ["class: 'where-big wx-today'", 'wx-today-sub', "class: 'stat-tiles wx-tiles'", "class: 'help wx-from'",
    'vigiText(vigi)', 'windy() ?', 'Il pleut : voir mes lieux abrités', "...group('Air'", "...group('Les distances partent de'", "...group('Ici'", "...group('Liens et réglages'", "class: 'help tip'"];
  for (let i = 1; i < order.length; i++) assert.ok(at(order[i - 1]) < at(order[i]), `${order[i - 1]} avant ${order[i]}`);
  const liens = page.slice(page.indexOf("...group('Liens et réglages'"));
  const rows = ["'Vigilance à Paris'", "'Crues de la Seine'", "'Saint du jour'", "'Clé Météo-France'", "'Ce que montre la pastille'"].map((s) => liens.indexOf(s));
  assert.deepEqual(rows, [...rows].sort((a, b) => a - b), 'les cinq lignes, dans l\'ordre de la maquette');
  assert.ok(!page.includes("class: 'btn c-disc'"), 'le saint du jour n\'est plus une plaque');
  assert.ok(!page.includes("...group('Vigilance Météo-France'") && !page.includes("...group('Seine'") && !page.includes("...group('Météo'"));
});

test('les cases : chacune seulement avec sa donnée ; le soleil toujours (calculé sur le téléphone)', () => {
  assert.match(page, /meteo \? tile\(''/);
  assert.match(page, /air \? tile\(''/);
  assert.match(page, /seine \? tile\(''/);
  assert.match(page, /tile\('', \[ico\('sunrise', \{ size: 22 \}\), sunText\(sunriseMin\(now\)\)\], \[`coucher \$\{sunText\(sunsetMin\(now\)\)\}`\]\)/);
  assert.match(page, /vigiKey\(\) && vigi && !vigiErr && vigi\.color >= 3 \? el\('p', \{ class: 'warn' \}, vigiText\(vigi\)\) : null/, 'vigilance orange ou rouge : en alerte, en haut');
});

test('l\'année chinoise : un tampon (v693, mon choix B), puis le dernier jour (la veille du nouvel an suivant)', () => {
  assert.match(page, /el\('span', \{ class: 'tag' \}, chineseYearText\(now\)\), el\('span', \{ class: 'help' \}, `jusqu'au \$\{cy\.until\.getDate\(\)\} \$\{cy\.until\.toLocaleDateString\('fr-FR', \{ month: 'long' \}\)\}`\)/);
  const cy = chineseYear(new Date(2026, 11, 3, 12));
  assert.equal(`${cy.until.getDate()} ${cy.until.toLocaleDateString('fr-FR', { month: 'long' })}`, '5 février');
});

test('la pastille : une case par élément, les rafales seulement par grand vent, TalkBack les lit', () => {
  assert.match(draw, /const gust = wxOn\('gust'\) && windy\(\) \? meteo\.gust : null;/);
  assert.match(draw, /gust != null \? cell\('', 'Rafales', 'wind-arrow-down', `\$\{gust\} km\/h`\) : null/);
  assert.match(draw, /aq \? cell\('', 'Air', null,/);
  assert.match(draw, /sun \? cell\('', sun\.kind === 'rise' \? 'Lever' : 'Coucher', sun\.kind === 'rise' \? 'sunrise' : 'sunset', sunText\(sun\.min\)\) : null/);
  assert.match(draw, /sn \? cell\('', 'Seine', 'waves',/);
  assert.match(readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), /\.wx-badge\.wx-tight \.wx-i \{ display: inline-flex;/, 'trop large : l\'icône remplace le petit mot');
  assert.match(draw, /gust != null \? `rafales à \$\{gust\} kilomètres heure` : ''/);
  assert.match(app, /sw\('gust', 'wind-arrow-down', 'Rafales', 'Seulement par grand vent'\)/);
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.wx-badge\.wx-tight \.wx-k \{ display: none; \}/);
  assert.match(css, /\.wx-badge\.wx-tighter \.wx-air-word \{ display: none; \}/);
});

test('v694 : « Les distances partent de », Ma position ou Chez moi ; sans adresse, Chez moi ouvre Réglages → Chez moi', () => {
  assert.match(page, /fromOpt\(!on, 'locate-fixed', 'Ma position', 'Là où tu es, d\\'après le téléphone', \(\) => setHomeOn\(false\)\)/);
  assert.match(page, /'Enregistre ton adresse'\)\),\n\s+el\('span', \{ class: 'menu-chev', 'aria-hidden': 'true' \}, ico\('chevron-right'\)\)/);
  assert.match(page, /onclick: \(\) => openHomeSettings\(\) \}/);
  assert.match(page, /onclick: sel \? null : onclick/, 'la ligne choisie ne refait rien (pas de message en double)');
  assert.ok(!page.includes("role: 'switch'"), 'plus d\'interrupteur');
});

test('v697 : le conseil pour l\'air en plus grand (taille du chapô)', () => {
  assert.match(page, /air \? el\('p', \{ class: 'wx-advice' \}, AIR_ADVICE\[air\.level\]\)/);
  assert.match(readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), /\.wx-page > \.wx-advice \{ font-size: var\(--t18\); font-weight: 600;/);
});
