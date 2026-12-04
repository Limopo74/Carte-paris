// v711 (mon choix A du 3 déc.) : « Aucun lieu ici · Voir les N » quand les lieux choisis sont hors de la carte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lieuxNote, lieuxCorners } from '../js/lieux-ici.js';

const montmartre = { s: 48.88, w: 2.33, n: 48.89, e: 2.35 };
const versailles = { s: 48.79, w: 2.10, n: 48.81, e: 2.15 };
const a = { id: 'a', lat: 48.885, lng: 2.34 };
const b = { id: 'b', lat: 48.853, lng: 2.349 };

test('rien sans choix, sans cadre ou sans lieu affiché', () => {
  assert.equal(lieuxNote([a, b], false, versailles), null, 'Tout : pas d\'étiquette');
  assert.equal(lieuxNote([a, b], true, null), null);
  assert.equal(lieuxNote([], true, versailles), null, 'aucun lieu : le message « Aucun lieu avec ces filtres » suffit');
  assert.equal(lieuxNote([{ id: 'x' }], true, versailles), null, 'un lieu sans position ne compte pas');
});

test('un seul lieu dans le cadre suffit à se taire', () => {
  assert.equal(lieuxNote([a, b], true, montmartre), null);
});

test('aucun lieu dans le cadre : le nombre exact de gouttes', () => {
  assert.deepEqual(lieuxNote([a, b], true, versailles), { text: 'Aucun lieu ici · Voir les 2', act: 'lieux' });
  assert.deepEqual(lieuxNote([a], true, versailles), { text: 'Aucun lieu ici · Voir le lieu', act: 'lieux' });
});

test('une rue d\'intérêt dont le tracé passe dans le cadre compte comme ici', () => {
  const rue = { id: 'r', lat: 48.87, lng: 2.34, line: [[48.87, 2.34], [48.885, 2.34]] };
  assert.equal(lieuxNote([rue], true, montmartre), null);
  assert.deepEqual(lieuxCorners([rue, { id: 'x' }]), [[48.87, 2.34], [48.87, 2.34], [48.885, 2.34]]);
});

test('branchée dans l\'appli : après « Lieux masqués », appui qui cadre, hors ligne, aide', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /act: 'showall' \} : null\) \?\? lieuxNoteNow\(\) \?\? arcadeNoteNow\(\)/);
  assert.match(app, /lieuxNote\(onMap\(\), !hideAll && \(filterCats\.size > 0 \|\| favOnly \|\| activeFilters\(\) > 0\), mapBox\(\)\)/);
  assert.match(app, /n\?\.act === 'lieux'\) \{ const c = lieuxCorners\(onMap\(\)\); if \(c\.length\) map\.fitBounds/);
  assert.match(app, /if \(layerNoteReady\) drawLayerNote\(\);/);
  assert.match(app, /'\*\*Tout\*\* : [^\n]*« Aucun lieu ici · Voir les N »/); // v722 : la ligne des Nouveautés est partie (10 au plus) ; l'aide de « Tout » l'explique toujours
  // la carte ne bouge pas à l'appui sur une catégorie : toggleCat ne déplace rien
  const toggle = app.slice(app.indexOf('function toggleCat('), app.indexOf('function emptyHint('));
  assert.doesNotMatch(toggle, /setView|fitBounds|panTo|flyTo/);
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes("'js/lieux-ici.js'"));
});
