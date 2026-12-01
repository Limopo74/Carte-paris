// v601 (mes choix 8 A et 9 A du 1er déc.) : mes quartiers (arrondissements, communes de l'agenda), seulement dans Ce week-end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanAreas, areaOf, passArea, cleanEvPick, mergeEvPick } from '../js/types-sorties.js';

test('ce qui se garde : 1 à 20 et des noms de communes, sans « Paris », sans doublon', () => {
  assert.deepEqual(cleanAreas(['11', '20', '0', '21', 'Clichy', 'clichy', 'Paris 05', '75011', 'Saint-Ouen-sur-Seine']), ['11', '20', 'Clichy', 'Saint-Ouen-sur-Seine']);
  assert.equal('areas' in cleanEvPick({}), false, 'rien choisi : rien d\'écrit');
  assert.deepEqual(cleanEvPick({ areas: ['9'] }).areas, ['9']);
});

test('la zone : l\'arrondissement d\'après la position, sinon la commune hors de Paris ; inconnue, jamais cachée', () => {
  assert.equal(areaOf(11, 'Paris'), '11');
  assert.equal(areaOf(null, 'Clichy'), 'Clichy');
  assert.equal(areaOf(null, 'Paris'), '');
  assert.equal(passArea('11', ['11', '20']), true);
  assert.equal(passArea('9', ['11', '20']), false);
  assert.equal(passArea('clichy', ['Clichy']), true);
  assert.equal(passArea('', ['11']), true, 'zone inconnue : gardée');
  assert.equal(passArea('9', []), true, 'aucun quartier : tout');
});

test('depuis ma sauvegarde : ceux du téléphone s\'il en a, sinon ceux du fichier', () => {
  assert.deepEqual(mergeEvPick({ areas: ['11'] }, { areas: ['9'] }).areas, ['11']);
  assert.deepEqual(mergeEvPick({}, { areas: ['9'] }).areas, ['9']);
});

test('seulement Ce week-end : Sorties ne les lit pas', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const merged = areaPaused \? merged0 : merged0\.filter\(\(x\) => passArea\(wkZone\(x\.e\), areas\)\);/);
  assert.equal((app.match(/passArea\(/g) ?? []).length, 1, 'un seul endroit : weekendPick');
});
