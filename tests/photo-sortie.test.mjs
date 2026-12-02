// v279 (mon choix B du 20 nov.) : la photo de l'agenda en tête d'une sortie est un bandeau, comme en tête d'un passage
// ou d'un jardin : « Y aller » et ses boutons restent visibles à l'ouverture.
// v675 (mes choix du 2 déc.) : sortie 140 px (118 en Grand, 84 en Très grand) ; passage et jardin 110 px (84, 60), pour que
// la rangée Boussole · Métro reste visible à 360 × 740 ; le cadre « Prendre une photo » garde la hauteur de la photo et sa légende.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('Photo d\'une sortie : bandeau de 140 px (118, 84), plus de 16:9', () => {
  assert.match(css, /\.ev-photo img \{[^}]*height: 140px;/);
  assert.doesNotMatch(css, /\.ev-photo img \{[^}]*aspect-ratio/);
  assert.match(css, /:root:is\(\[data-text="grand"\]\) \.ev-photo img \{ height: 84px; \}/); // v679 (mon choix A) : avant 118
  assert.match(css, /:root:is\(\[data-text="tresgrand"\]\) \.ev-photo img \{ height: 84px; \}/);
});

test('Photo d\'un passage ou d\'un jardin : 110 px (84, 60), cadre « Prendre une photo » de la même hauteur', () => {
  assert.match(css, /\.spot-photo button \{ height: 110px; \}/);
  assert.match(css, /:root:is\(\[data-text="grand"\]\) \.spot-photo button \{ height: 84px; \}/);
  assert.match(css, /:root:is\(\[data-text="tresgrand"\]\) \.spot-photo button \{ height: 60px; \}/);
  assert.match(css, /\.photo-snap \{[^}]*height: calc\(114px \+ 1\.25 \* var\(--t13\)\)/);
  assert.match(css, /:root:is\(\[data-text="grand"\]\) \.photo-snap \{ height: calc\(88px/);
  assert.match(css, /:root:is\(\[data-text="tresgrand"\]\) \.photo-snap \{ height: calc\(64px/);
});

test('v677 : sur un écran haut, Grand (dès 800 px) et Très grand (dès 860 px) gardent la photo de 140 px', () => {
  assert.match(css, /@media \(min-height: 800px\) \{ :root:is\(\[data-text="grand"\]\) \.ev-photo img \{ height: 140px; \} \}/);
  assert.match(css, /@media \(min-height: 860px\) \{ :root:is\(\[data-text="tresgrand"\]\) \.ev-photo img \{ height: 140px; \} \}/);
});
