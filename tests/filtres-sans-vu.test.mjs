// v364 (mon choix A du 21 nov.) : plus d'interrupteur « Vu en passant » dans Filtres ; « Mes listes » explique à quoi sert une liste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const filters = app.slice(app.indexOf('function openFilters'), app.indexOf('function openFilterChoice'));

test('Filtres : plus de ligne Vu en passant, ni dans Filtres affichés', () => {
  assert.doesNotMatch(filters, /keep\('seen'/);
  assert.doesNotMatch(filters, /Tes photos prises en marchant/);
  assert.doesNotMatch(app, /filt\.seen/);
  assert.doesNotMatch(app, /\['seen', 'camera', 'Vu en passant'\]/);
});

test('Filtres : « Mes listes » a un bouton Nouvelle liste qui revient à Filtres, plus de chemin à lire', () => {
  assert.match(filters, /« Pour fêter » ou « Avec des enfants »/);
  assert.doesNotMatch(filters, /crée-les dans Réglages/);
  assert.match(filters, /openListPlaces\(r\.id, '', null, named\('Filtres', openFilters\)\)/);
  assert.doesNotMatch(filters, /Choisis d\\'abord tes lignes \(Réglages/);
});

test('Filtres : les couches d\'abord, l\'arrondissement, puis mes lieux tout en bas (avant : mon choix B ; v626 : en rubriques ; v627 : Mes lieux tout en bas, ma demande du 1er déc.)', async () => {
  const { FILTER_ORDER } = await import('../js/store.js');
  const at = (k) => FILTER_ORDER.indexOf(k);
  assert.ok(at('g:transports') === 0 && at('g:transports') < at('g:sorties') && at('g:sorties') < at('g:services') && at('g:services') < at('g:arr') && at('arr') < at('g:lieux') && at('open') > at('g:lieux') && at('people') === FILTER_ORDER.length - 1, 'ordre des rubriques ; v627 : Mes lieux tout en bas');
  const choice = app.slice(app.indexOf('const FILTER_ROWS'), app.indexOf('/** Ajoute ou retire une catégorie'));
  assert.ok(choice.indexOf(' arr: [') > choice.indexOf(' jardins: ['), 'Organiser les filtres suit le même ordre');
});
