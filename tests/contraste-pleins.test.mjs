// v660 (audit du 2 déc. 2026, « Tout conseillé ») : le rond SOS et les boutons pleins du style Pop
// étaient illisibles, parce qu'une règle plus forte remettait la couleur du texte
// (SOS en sombre : 2,4:1 ; SOS en Pop : 2,9:1 ; « Mettre à jour l'appli » en Pop : 2,2:1).
// Mesuré dans le navigateur avec axe ; ce test garde les sélecteurs qui corrigent la cascade.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('Mode sombre : la couleur des boutons de la carte ne touche pas le rond SOS', () => {
  const rule = css.split('\n').find((l) => l.startsWith(':root[data-theme="dark"] .map-btn') && l.includes('color: var(--fam)'));
  assert.ok(rule, 'règle des boutons de la carte en sombre introuvable');
  const sel = rule.slice(0, rule.indexOf('{'));
  for (const part of sel.split(',')) assert.match(part, /:not\(\.sos-btn\)/, `« ${part.trim()} » colore aussi le rond SOS`);
});

test('Pop : le texte du rond SOS garde --on-danger, avec un sélecteur aussi fort que la règle Pop des boutons', () => {
  assert.match(css, /:root\[data-look="pop"\] \.map-tools \.map-btn\.sos-btn:not\(:disabled\):not\(\.sos-sheet \.sheet-head \.icon-btn\) \{ background-color: var\(--danger\); color: var\(--on-danger\); \}/);
});

test('Pop : un bouton plein (solid, outil allumé) garde un texte clair dans les barres et les pages', () => {
  assert.match(css, /:root\[data-look="pop"\] :is\(\.top, \.map-tools, \.bottom, \.sheet, \.peek-card, \.now-card\) :is\(\.btn\.solid, \.tool\.on\):not\(\.primary\):not\(:disabled\):not\(\.sos-sheet \.sheet-head \.icon-btn\)[^{]*\{ color: var\(--on-strong\); \}/);
});
