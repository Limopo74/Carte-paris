// v686 (mon choix B2 du 2 déc. : haut de Sorties plus épuré) : « Carte » au bout de « Aujourd'hui | Demain », la ligne des outils
// sans cadres, « N masquées » en premier dans la ligne des types, le titre « Ce week-end » sur les photos (en Normal).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const events = app.slice(app.indexOf('async function openEvents('), app.indexOf('\n}\n', app.indexOf('async function openEvents(')));

test('« Carte » au bout de la ligne du jour (Tout, Gratuit), « Voir sur la carte » ailleurs, un seul bouton', () => {
  assert.match(events, /dayOn \? 'Carte' : 'Voir sur la carte'/);
  assert.match(events, /'aria-label': 'Voir sur la carte'/); // TalkBack lit toujours la même chose
  assert.match(events, /FIND_LABEL\[mode\] \? mapBtn : null\) : null,/); // dans la ligne du jour
  assert.match(events, /FIND_LABEL\[mode\] && !dayOn \? mapBtn : null/); // sinon à sa place d'avant
});

test('la ligne des types dit d\'abord le nombre de masquées', () => {
  assert.match(app, /const t = hidden \? `\$\{plural\(hidden, 'masquée', 'masquées'\)\} · \$\{pickText\(state\.evPick\)\}` : pickText\(state\.evPick\);/);
});

test('la bannière prend la classe has-pics seulement quand une photo est chargée, la perd si toutes échouent', () => {
  assert.match(app, /img\.addEventListener\('load', \(\) => btn\.classList\.add\('has-pics'\), \{ once: true \}\)/);
  assert.match(app, /if \(!pics\.querySelector\('img'\)\) btn\.classList\.remove\('has-pics'\)/);
  assert.match(css, /:root:not\(:is\(\[data-text="grand"\], \[data-text="tresgrand"\]\)\) \.wk-hero\.has-pics \.wk-band \{ position: absolute;/); // en Normal seulement
  assert.match(css, /--scrim: rgba\(0, 0, 0, \.85\);/);
});

test('les outils sans cadres dans les quatre styles : Verre et Pop ne les reprennent pas', () => {
  assert.match(css, /\)\) \.ev-findline\.ev-words \{ gap: 0; border-block: 1px solid var\(--line\); \}/); // en Normal seulement
  assert.match(css, /:root\[data-look="verre"\][^{]*:not\(:root:not\(:is\(\[data-text=\"grand\"\], \[data-text=\"tresgrand\"\]\)\) \.ev-words \*\) \{/);
  assert.match(css, /:root\[data-look="pop"\] :is\(\.top, \.map-tools, \.bottom, \.sheet, \.peek-card, \.now-card\) :is\(\.btn[^{]*:not\(:root:not\(:is\(\[data-text=\"grand\"\], \[data-text=\"tresgrand\"\]\)\) \.ev-words \*\) \{/);
  assert.match(css, /\.ev-typesnote \{ display: flex; align-items: center; gap: 8px; padding: 0; border: 0; background: transparent; \}/);
});
