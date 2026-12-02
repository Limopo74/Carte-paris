// v676 (mes choix A, 1A, 2A du 2 déc. 2026) : « Aujourd'hui | Demain » dans Sorties (Tout et Gratuit) ; « Trouver une sortie » quitte Mon planning.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const events = app.slice(app.indexOf('async function openEvents('), app.indexOf('async function openEvents(') + 40000);

test('« Aujourd\'hui | Demain » : sous les onglets, seulement dans Tout et Gratuit (1A), un mode qui dit son état', () => {
  assert.match(events, /const dayOn = mode === 'all' \|\| mode === 'free';/);
  assert.match(events, /dayOn \? el\('div', \{ class: 'ev-dayline' \},[^\n]*\n\s*el\('div', \{ class: 'seg ev-dayseg', role: 'group', 'aria-label': 'Quel jour' \}/); // v686 : dans sa ligne, avec « Carte » au bout
  assert.ok(events.indexOf('seg, // les onglets') < events.indexOf("class: 'seg ev-dayseg'"), 'sous les onglets');
  assert.ok(events.indexOf("class: 'seg ev-dayseg'") < events.indexOf("class: `ev-findline"), 'au-dessus de Chercher');
  assert.match(events, /'aria-pressed': String\(evTomorrow === t\)/);
});

test('Demain : l\'agenda du jour suivant, seulement les créneaux publiés (2A), mes types, mes écartées, Dehors / À l\'abri', () => {
  assert.match(events, /tmrAll = await eventsOfDay\(tmrDate\)\.catch\(\(\) => null\);/);
  assert.match(events, /const tmrKept = tmrTwins\.filter\(\(e\) => !isOut\(state\.evOut, e\) && evOk\(e\)\);/);
  assert.match(events, /passWhere\(e\.indoor, whereOn\)/);
  assert.match(events, /evTypesNote\(\(\) => openEvents\(\), T \? tmrHidden : hiddenN\)/, 'la ligne des types compte les masquées de demain');
  assert.match(events, /'Réessayer'\)\]/, 'agenda en panne : Réessayer, les onglets restent');
});

test('Mon planning : plus de « Trouver une sortie » ; l\'aide le dit', () => {
  const plan = app.slice(app.indexOf('function openPlanning('), app.indexOf('/* ---------- Liste du jour (v201)'));
  assert.ok(!plan.includes('Trouver une sortie\''));
  assert.ok(!app.includes('function openDayEvents('));
  assert.ok(app.includes('**Demain** : dans Sorties, onglets Tout et Gratuit'));
});
