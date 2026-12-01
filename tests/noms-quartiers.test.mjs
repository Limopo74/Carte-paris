// v646 : noms des quartiers sur la Photo aérienne, au zoom 14 (ma demande du 1er déc. 2026, mes choix A A A A puis B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { QUARTIERS, QUARTIER_ZOOM, quartiersOn, placeQuartiers } from '../js/quartiers.js';
import { arrAt } from '../js/explore.js';
import { loadState, saveState, readSettings, exportJSON } from '../js/store.js';

const data = JSON.parse(readFileSync(new URL('../data/arrondissements.json', import.meta.url), 'utf8'));
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

// Arrondissements où le cœur de chaque quartier peut tomber (deux ou trois quand il est à cheval).
const ARR = {
  'Le Marais': [3, 4], Montmartre: [18], 'Quartier latin': [5], 'Saint-Germain-des-Prés': [6], 'Île de la Cité': [1, 4], 'Île Saint-Louis': [4],
  'Les Halles': [1], Bastille: [4, 11, 12], Belleville: [10, 11, 19, 20], 'Champs-Élysées': [8], Montparnasse: [6, 14, 15], Pigalle: [9, 18],
  Opéra: [2, 9], 'Canal Saint-Martin': [10, 11], République: [3, 10, 11], Ménilmontant: [11, 20], Oberkampf: [11], Trocadéro: [16],
  Invalides: [7], 'Buttes-Chaumont': [19], 'Butte-aux-Cailles': [13], Batignolles: [17], 'Faubourg Saint-Antoine': [11, 12],
  'Grands Boulevards': [2, 9, 10], Sentier: [2], Passy: [16], Auteuil: [16], Bercy: [12], Nation: [11, 12], 'La Villette': [19],
  "Goutte-d'Or": [18], 'Plaine Monceau': [17], 'Quartier asiatique': [13], Beaugrenelle: [15],
};

test('34 quartiers, noms uniques, chacun avec sa source OpenStreetMap', () => {
  assert.equal(QUARTIERS.length, 34);
  assert.equal(new Set(QUARTIERS.map((q) => q.name)).size, 34);
  for (const q of QUARTIERS) {
    assert.match(q.osm, /^(node|way|relation) \d+$/, q.name);
    if (q.q !== null) assert.match(q.q, /^Q\d+$/, q.name);
  }
});

test('chaque position tombe dans un arrondissement du quartier', () => {
  for (const q of QUARTIERS) assert.ok(ARR[q.name]?.includes(arrAt(q.lat, q.lng, data)), `${q.name} : ${arrAt(q.lat, q.lng, data)}`);
});

test('seulement au zoom 14, sur la Photo aérienne, réglage allumé', () => {
  assert.equal(QUARTIER_ZOOM, 14);
  assert.equal(quartiersOn(14, 'photo'), true);
  assert.equal(quartiersOn(14.2, 'photo'), true);
  for (const z of [12, 13, 15, 16]) assert.equal(quartiersOn(z, 'photo'), false, `zoom ${z}`);
  for (const st of ['classic', 'eclairci', 'pastel', 'night', 'fr', 'hot', 'ign', 'clean', 'positron', 'darkmatter']) assert.equal(quartiersOn(14, st), false, st);
  assert.equal(quartiersOn(14, 'photo', false), false);
});

test('placeQuartiers : caché sous un bouton ou une goutte ; le premier de la liste gagne', () => {
  const a = { left: 0, top: 0, right: 90, bottom: 18 };
  const b = { left: 60, top: 10, right: 150, bottom: 28 }; // touche a
  const c = { left: 200, top: 0, right: 290, bottom: 18 };
  const bouton = { left: 210, top: 5, right: 258, bottom: 53 };
  assert.deepEqual(placeQuartiers([a, b, c], []), [0, 2]);
  assert.deepEqual(placeQuartiers([a, b, c], [bouton]), [0]);
});

test('réglage : allumé au départ, gardé, dans la sauvegarde et les réglages envoyés', () => {
  const mem = new Map();
  const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  assert.equal(loadState(st).showQuartiers, true);
  assert.ok(saveState(st, { ...loadState(st), showQuartiers: false }));
  const back = loadState(st);
  assert.equal(back.showQuartiers, false);
  assert.equal(readSettings(JSON.parse(exportJSON(back))).showQuartiers, false);
});

test('Autres réglages → Sur la carte : l\'interrupteur sous Noms de mes lieux ; Aide ; fichier gardé hors ligne', () => {
  const noms = app.indexOf("onOff('names', 'map-pin', 'Noms de mes lieux'");
  const q = app.indexOf("onOff('quartiers', 'letter-text', 'Noms des quartiers'");
  const next = app.indexOf("el('h3', { class: 'ring-title menu-group' }, 'Déplacements')");
  assert.ok(noms > 0 && q > noms && next > q, 'tout en bas de Sur la carte, sous Noms de mes lieux');
  assert.match(app, /\*\*Noms des quartiers\*\* : sur la Photo aérienne seulement/);
  assert.match(sw, /'js\/quartiers\.js'/);
});

test('v650 : au zoom 14 sur la Photo aérienne, les numéros d\'arrondissement s\'effacent, leurs limites restent', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /#map\.q-on \.arr-num \{ display: none; \}/);
  assert.doesNotMatch(css, /#map\.q-on[^{]*arr-limit/);
});
