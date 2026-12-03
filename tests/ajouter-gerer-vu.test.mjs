// v690 (ma demande du 3 déc. 2026) : dans + Ajouter, une roue à droite de « Vu en passant » ouvre Réglages → Vu en passant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const add = app.slice(app.indexOf('function openAddChoice()'), app.indexOf("{ name: 'add', again: openAddChoice }"));

test('Ajouter : la roue est à droite de « Vu en passant », sur la même ligne, et ouvre Réglages → Vu en passant', () => {
  const vu = add.indexOf("ico('camera'), 'Vu en passant')");
  const roue = add.indexOf("'aria-label': 'Gérer Vu en passant'");
  assert.ok(vu > 0 && roue > vu, 'la roue vient après le bouton');
  assert.ok(add.indexOf("class: 'add-vu'") < vu, 'les deux dans la même ligne');
  assert.match(add.slice(roue, roue + 300), /onclick: \(\) => openSettings\('vu', back\) \}, ico\('settings'\)\)/);
  assert.ok(add.indexOf("'help tip'") > roue, 'le texte d\'aide reste sous la ligne');
});

test('la roue fait 56 px de côté, la plaque prend le reste', () => {
  assert.match(css, /\.add-vu \{ display: flex; gap: 8px; \}/);
  assert.match(css, /\.add-vu > \.add-vu-gerer \{ flex: none; width: var\(--h-l\);/);
});
