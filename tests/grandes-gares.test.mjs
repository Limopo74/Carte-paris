// v655 (1er déc. 2026, mes choix « Tout conseillé ») : ⋯ Plus → Grandes gares.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRANDES_GARES, gareStation } from '../js/grandes-gares.js';
import { distanceM, mapsUrl, mapsUrlByName } from '../js/geo.js';
import { MAP_TOOLS, DEFAULT_MORE, NEW_IN_MORE, FRESH_TOOLS } from '../js/store.js';

const stations = JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url))).stations;
const arr = JSON.parse(readFileSync(new URL('../data/arrondissements.json', import.meta.url)));
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('les 7 gares, toujours dans le même ordre (par nom), sans doublon', () => {
  assert.deepEqual(GRANDES_GARES.map((g) => g.id), ['austerlitz', 'bercy', 'est', 'lyon', 'montparnasse', 'nord', 'saint-lazare']);
  for (const g of GRANDES_GARES) {
    assert.ok(g.to && g.to.length <= 28, `${g.name} : villes sur une ligne courte (${g.to.length} signes)`);
    assert.match(g.address, /, 750\d\d Paris$/);
  }
});

test('chaque point tombe à moins de 400 m de la station de métro sous la gare (deux sources : IGN et IDFM)', () => {
  for (const g of GRANDES_GARES) {
    const st = gareStation(stations, g);
    assert.ok(st, `${g.name} : station ${g.st} dans data/stations.json`);
    const d = distanceM(g, st);
    assert.ok(d < 400, `${g.name} : ${Math.round(d)} m de ${st.n}`);
  }
});

test('chaque point est dans l\'arrondissement de son adresse', () => {
  const inRing = (pt, ring) => { let ins = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi) ins = !ins; } return ins; };
  for (const g of GRANDES_GARES) {
    const n = Number(g.address.match(/750(\d\d)/)[1]);
    const a = arr.arr.find((x) => x.n === n);
    assert.ok(a, `arrondissement ${n} dans data/arrondissements.json`);
    assert.ok(a.rings.some((r) => inRing(g, r)), `${g.name} dans le ${n}e`);
  }
});

test('une station disparue de la liste : pas de lignes (rien plutôt que faux)', () => {
  assert.equal(gareStation([], GRANDES_GARES[0]), null);
  assert.equal(gareStation(null, GRANDES_GARES[0]), null);
});

test('sans position connue, « Y aller » part en transports', () => {
  assert.match(mapsUrl(GRANDES_GARES[3], Infinity), /travelmode=transit/);
  assert.match(app, /href: mapsUrlByName\(g\.name, d \?\? Infinity\)/, 'v698 : vers le nom de la gare, Google choisit l\'entrée');
});

test('le bouton arrive dans ⋯ Plus, jamais sur la carte tout seul', () => {
  assert.deepEqual(MAP_TOOLS.slice(MAP_TOOLS.indexOf('gares'), MAP_TOOLS.indexOf('gares') + 2), ['gares', 'velib']); // v663 : ordre conseillé, avec ce qui sert à aller quelque part
  assert.ok(DEFAULT_MORE.includes('gares') && NEW_IN_MORE.includes('gares') && FRESH_TOOLS.moreTools.includes('gares'));
  assert.match(app, /gares: \{ el: 'btnGares', icon: 'train-front'/);
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /id="btnGares"/);
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /'js\/grandes-gares\.js'/);
});

test('la page ne demande pas le GPS et ne part jamais de Chez moi', () => {
  const f = app.slice(app.indexOf('function openGrandesGares'), app.indexOf("{ name: 'grandes-gares' }"));
  assert.match(f, /const from = nearHere\(\);/);
  assert.doesNotMatch(f, /getFix|waitToast|startHere|atHome/);
});

test('v698 (mon choix B du 3 déc.) : « Y aller » d\'une grande gare vise son nom, pas l\'adresse officielle (côté ou arrière)', () => {
  const u = mapsUrlByName('Gare Montparnasse', Infinity);
  assert.equal(u, 'https://www.google.com/maps/dir/?api=1&destination=Gare%20Montparnasse%2C%20Paris&travelmode=transit');
  assert.match(mapsUrlByName('Gare du Nord', 300), /travelmode=walking/);
  assert.ok(!/48\.|2\.3/.test(u), 'aucune position dans le lien');
  assert.ok(!/Y aller : \$\{g\.name\}, \$\{g\.address\}/.test(app), 'TalkBack ne lit plus une adresse où l\'on n\'arrive pas');
});
