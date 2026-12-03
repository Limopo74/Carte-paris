// v700 (mon « Tout conseillé » du 3 déc. : confirmer, mais vérifier que rien ne complique) : « Demain » de Sorties, gardé le temps
// de la session (v676), repart à « Aujourd'hui » quand le jour change, l'appli restée en mémoire ; vérifié aussi au retour dans l'appli.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
test('le jour change : « Demain » repart à aujourd\'hui', () => {
  const f = app.slice(app.indexOf('function checkNewDay()'), app.indexOf('setInterval(() => { updateNow(true); drawWx();'));
  assert.match(f, /evTomorrow = false;/);
  assert.match(f, /nowHidden = false;/, 'la croix de « Maintenant » repart aussi, comme avant');
  assert.match(app, /setInterval\(\(\) => \{ updateNow\(true\); drawWx\(\); updatePlanningCount\(\); checkNewDay\(\); \}, 5 \* 60000\);/);
  assert.match(app, /visibilityState === 'visible'\) checkNewDay\(\);/, 'au retour dans l\'appli aussi');
});
