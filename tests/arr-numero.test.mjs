// v608 (mon choix 7B du 1er déc. 2026, repris de la V574) : le numéro d'arrondissement ouvre « Mes lieux du … », avec les vols repliés en bas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const body = (name) => {
  const start = app.search(new RegExp(`^(async )?function ${name}\\(`, 'm'));
  assert.ok(start >= 0, `${name} existe`);
  const next = app.slice(start + 10).search(/^(async )?function /m);
  return app.slice(start, next < 0 ? undefined : start + 10 + next);
};

test('Le numéro est un bouton de 48 px qui ouvre la liste de l\'arrondissement, retour vers la carte', () => {
  const b = body('drawArrNums');
  assert.match(b, /el\('button', \{ type: 'button', class: 'arr-num', 'aria-label': `Mes lieux du \$\{arrOrd\(a\.n\)\}`/);
  assert.match(b, /pickArr\(a\.n, view === 'arrlist' \? undefined : named\('Carte', \(\) => closeSheet\(\)\)\)/);
  assert.match(css, /button\.arr-num \{ min-width: 48px; min-height: 48px;[^}]*pointer-events: auto;/);
  assert.match(css, /\.leaflet-arrNums-pane \{ pointer-events: none; \}/, 'les limites restent sans appui');
});

test('Le numéro ne compte pas comme un bouton qui cache les dessins des monuments', () => {
  const b = body('placeReperesNow');
  assert.match(b, /querySelectorAll\('button:not\(\.arr-num\), \.leaflet-marker-pane/);
  assert.match(b, /querySelectorAll\('button:not\(\.arr-num\)'\)/);
});

test('« Mes lieux du … » : Vols enregistrés replié tout en bas, lu à l\'ouverture', () => {
  const b = body('openArrList');
  assert.ok(b.indexOf('arrDelinqBlock(n)') > b.indexOf('arrMoreBlock(n, back)'), 'sous « Aussi dans le … »');
  const d = body('arrDelinqBlock');
  assert.match(d, /el\('details', \{ class: 'help-item sources arr-delinq', ontoggle:/);
  assert.match(d, /if \(e\.currentTarget\.open\) fillDelinq\(body, a, true\)/);
});
