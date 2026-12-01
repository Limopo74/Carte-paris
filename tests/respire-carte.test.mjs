// v657 (mon choix A du 2 déc.) : la page Rues sans voitures dessine tous ses secteurs sur la carte ; ils partent avec elle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const page = app.slice(app.indexOf('async function openRespire('), app.indexOf('async function openRespire(') + 6000);

test('les secteurs de la liste sont dessinés sur un calque à part, jamais touchable', () => {
  assert.match(app, /const respireListLayer = L\.layerGroup\(\)\.addTo\(map\);/);
  const draw = app.slice(app.indexOf('function drawRespireList('), app.indexOf('function drawRespireList(') + 400);
  assert.match(draw, /respireListLayer\.clearLayers\(\)/, 'un nouveau dessin efface l\'ancien (page redessinée)');
  assert.match(draw, /interactive: false/);
  assert.match(page, /drawRespireList\(wk \? wk\.flatMap/, 'jours de Ce week-end, sinon aujourd\'hui, sinon le prochain jour');
});

test('ils partent quand la page se ferme, et la carte ne bouge pas seule', () => {
  assert.match(page, /onClose: \(\) => respireListLayer\.clearLayers\(\)/);
  const draw = app.slice(app.indexOf('function drawRespireList('), app.indexOf('function drawRespireList(') + 400);
  assert.doesNotMatch(draw, /fitBounds|setView|flyTo|panTo/);
});
