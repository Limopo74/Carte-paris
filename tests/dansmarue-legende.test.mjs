// v699 (texte faux relevé le 2 déc., corrigé seule ; mon « Tout conseillé » du 3 déc.) : les signalements Dans ma rue ne viennent
// pas que des habitants : les agents de propreté de la Ville en font aussi (environ 11 000 sur 12 mois, d'après la source).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
test('Dans ma rue : la légende et l\'aide ne disent plus « par les habitants » seuls', () => {
  assert.ok(!/signalés par les habitants dans l'appli de la Ville/.test(app));
  assert.ok(!/abandonnés faits par les habitants/.test(app));
  assert.match(app, /par des habitants et par ses agents/);
});
