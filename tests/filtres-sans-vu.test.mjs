// v364 (mon choix A du 21 nov.) : plus d'interrupteur « Vu en passant » dans Filtres ; « Mes listes » explique à quoi sert une liste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const filters = app.slice(app.indexOf('function filterControls'), app.indexOf('function openFilterChoice'));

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

test('Filtres : Arrondissement avec les lieux, calques ensuite', () => {
  const layout = readFileSync(new URL('../js/filter-layout.js', import.meta.url), 'utf8');
  assert.match(layout, /\['places', 'Mes lieux', \[[^\]]*'arr'/);
  assert.match(filters, /layout\.order\.flatMap/);
});
