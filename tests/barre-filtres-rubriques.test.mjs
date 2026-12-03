// v626 (mes choix 1A 2A 3A 4A 5A du 1er déc. 2026, reprise du choix 12 C : V575-V578 refaites) :
// barre du haut = Tout, Filtres, Favoris, catégories ; les couches dans Filtres, en rubriques ; Organiser les filtres ;
// Tout garde son geste (2A) ; pas de coffee shops (4A) ; pas d'infobulles (5A).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FILTER_ORDER, FILTER_GROUPS, FILTER_KEYS, cleanFilterOrder, filterOrderOf, moveFilter, cleanFilterGroupsHidden, loadState, saveState, readSettings, exportJSON, cleanSettings, KEY } from '../js/store.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const memStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('1A : les couches et Mes artistes quittent la barre et ⋯ Plus ; une couche allumée se compte sur Filtres', () => {
  const gone = app.match(/const BAR_GONE = new Set\(\[([^\]]+)\]\)/)[1].match(/'(\w+)'/g).map((x) => x.slice(1, -1));
  assert.deepEqual(gone.sort(), ['artistes', 'buslines', 'dansmarue', 'jardins', 'lines', 'passages', 'pratique', 'ttb', 'velib', 'velo']); // v708 : Dans la rue revient dans la barre
  assert.match(app, /return \(key\) => \(BAR_GONE\.has\(key\) \? 'filters' :/);
  assert.match(app, /const n = activeFilters\(\) \+ activeLayers\(\);/);
  assert.match(app, /where\(x\.key\) !== 'filters' && x\.active/);
  assert.match(app, /const items = chipItems\(\)\.filter\(\(x\) => !BAR_GONE\.has\(x\.key\)\);/, 'Barre du haut : seulement Favoris et les catégories');
});

test('3A : chaque ligne de Filtres a sa rubrique ; rubriques dans l\'ordre choisi ; pas de « Miam miam »', () => {
  assert.deepEqual(Object.values(FILTER_GROUPS), ['Transports et vélo', 'Sorties et promenades', 'Services', 'Arrondissement', 'Mes lieux']);
  assert.ok(FILTER_ORDER.indexOf('g:lieux') > FILTER_ORDER.indexOf('arr') && FILTER_ORDER.at(-1) === 'people' && FILTER_ORDER.indexOf('lists') > FILTER_ORDER.indexOf('g:lieux'), 'v627 : Mes lieux et les listes tout en bas');
  for (const k of FILTER_KEYS) assert.ok(FILTER_ORDER.includes(k), `${k} rangé`);
  assert.equal(FILTER_ORDER.filter((k) => !k.startsWith('g:')).length, FILTER_KEYS.length);
  assert.ok(!app.includes('Miam miam'));
  const order = (keys) => keys.map((k) => FILTER_ORDER.indexOf(k));
  const between = (a, b, keys) => order(keys).every((i) => i > FILTER_ORDER.indexOf(a) && i < FILTER_ORDER.indexOf(b));
  assert.ok(between('g:transports', 'g:sorties', ['lines', 'buslines', 'velib', 'velo']));
  assert.ok(between('g:sorties', 'g:services', ['markets', 'ttb', 'jardins', 'passages', 'rues']), 'TTB dans Sorties et promenades');
  assert.ok(between('g:services', 'g:arr', ['pratique', 'dansmarue']));
});

test('4A, 5A, 2A : ni coffee shops, ni infobulles, ni « Masquer mes lieux » ; Tout garde son geste', () => {
  // v632 : seul le nettoyage des anciennes données (OLD_COFFEE_KEYS) nomme encore les coffee shops
  const sansNettoyage = app.split('\n').filter((l) => !/OLD_COFFEE_KEYS|coffee shops importés par les V571|le téléphone, ni montrés ni sauvegardés/.test(l)).join('\n');
  assert.ok(!/coffee/i.test(sansNettoyage) && !sw.includes('infobulles') && !sw.includes('filter-layout'));
  assert.ok(!app.includes('Masquer mes lieux'));
  assert.match(app, /aria: allShown\(\) \? 'Tout : tes lieux sur la carte\. Touche pour les masquer'/);
});

test('La liste TTB a sa ligne sous TTB (avant : appui long sur le bouton du haut)', () => {
  const filters = app.slice(app.indexOf('function openFilters()'), app.indexOf('function openListPlaces'));
  assert.ok(filters.indexOf("'La liste TTB'") > filters.indexOf("'TTB', layerSub('ttb')"));
  assert.match(filters, /markets: \(\) => .*street\.act\(\)/, 'Dans la rue : le geste du bouton tente (message avec Parcourir)');
});

test('Organiser les filtres : ranger, changer de rubrique, rangement de départ', () => {
  assert.equal(cleanFilterOrder(FILTER_ORDER), null, 'le départ s\'enregistre null');
  assert.equal(cleanFilterOrder(['open', 'g:transports']), null, 'une ligne avant toute rubrique : refusé');
  let o = moveFilter(null, 'markets', -1); // passe le titre : quitte Sorties pour Transports
  assert.ok(o.indexOf('markets') < o.indexOf('g:sorties') && o.indexOf('markets') > o.indexOf('g:transports'));
  assert.equal(moveFilter(null, 'lines', -1), null, 'une ligne ne passe pas avant la première rubrique');
  o = moveFilter(o, 'g:services', -1); // la rubrique bouge avec ses lignes
  assert.ok(o.indexOf('g:services') < o.indexOf('g:sorties') && o.indexOf('dansmarue') < o.indexOf('g:sorties'));
  assert.deepEqual(moveFilter(null, 'g:transports', -1), null, 'la première rubrique ne monte pas');
  assert.deepEqual(moveFilter(null, 'g:lieux', 1), null, 'la dernière ne descend pas');
  const lost = cleanFilterOrder(['g:sorties', 'ttb', 'g:lieux']);
  assert.equal(lost.length, FILTER_ORDER.length, 'un jeton absent revient');
  assert.deepEqual(filterOrderOf(null), FILTER_ORDER);
  assert.deepEqual(cleanFilterGroupsHidden(['g:services', 'x', 'g:services']), ['g:services']);
  assert.match(app, /'Remettre le rangement de départ'[\s\S]{0,40}|label: 'Annuler', fn: \(\) => \{ state\.filterOrder = before\.o;/);
});

test('Le rangement suit le téléphone, la sauvegarde et les réglages de référence', () => {
  const st = memStorage();
  st.setItem(KEY, JSON.stringify({ points: [] }));
  const s = loadState(st);
  const order = moveFilter(null, 'ttb', -1);
  saveState(st, { ...s, filterOrder: order, filterGroupsHidden: ['g:services'] });
  const back = loadState(st);
  assert.deepEqual(back.filterOrder, order);
  assert.deepEqual(back.filterGroupsHidden, ['g:services']);
  const set = readSettings(JSON.parse(exportJSON(back)));
  assert.deepEqual(set.filterOrder, order);
  assert.deepEqual(cleanSettings({ hiddenFilters: [], filterOrder: order, filterGroupsHidden: ['g:arr'] }).filterGroupsHidden, ['g:arr']);
});

test('v628 : « Effacer les filtres » en haut de Filtres, seulement quand un filtre de mes lieux est allumé', () => {
  const filters = app.slice(app.indexOf('function openFilters()'), app.indexOf('function openListPlaces'));
  const top = filters.indexOf("'Effacer les filtres')"), body = filters.indexOf('...body,');
  assert.ok(top > 0 && top < body, 'avant les rubriques');
  assert.equal(filters.split("'Effacer les filtres'").length, 2, 'un seul bouton');
  assert.match(filters, /activeFilters\(\) \? el\('button'[\s\S]{0,300}'Effacer les filtres'\) : null/);
});
