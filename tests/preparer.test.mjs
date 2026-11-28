// v536 (mes choix 1A 2A du 26 nov., maquette « Préparer ») : une page qui réunit ce qui se règle une fois, dans Mode crise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const icons = readFileSync(new URL('../js/icons.js', import.meta.url), 'utf8');
const page = app.slice(app.indexOf('function openPrepare('), app.indexOf('function openPrepPoints('));

test('Préparer : 8 lignes dans l\'ordre, 4 groupes, chacune ouvre sa page et y revient', () => {
  const order = ["'Pour rentrer'", "'Chez moi'", "'Ma station Maison'", "'Pour prévenir'", "'Proches à prévenir'", "'Points de rendez-vous'", "'Pour tenir'", 'kitRow(toPrepare)', 'offlineRow(', "'Mes documents'", "'Pour ne rien perdre'", "'Sauvegarde'", 'foot(backBtn(prepareParent))'];
  for (let i = 1; i < order.length; i++) assert.ok(page.indexOf(order[i - 1]) < page.indexOf(order[i]) && page.indexOf(order[i - 1]) > 0, `${order[i - 1]} avant ${order[i]}`);
  assert.match(app, /const PREP_TOTAL = 8;/);
  assert.match(page, /openAlertContacts\(toPrepare\)/);
  assert.match(page, /openDocs\(toPrepare\)/);
  assert.match(page, /openSettings\('sauvegarde', toPrepare\)/);
  assert.match(app, /backBtn\(prepBack \?\? named\('Réglages'/, 'Chez moi ramène à Préparer');
  assert.match(app, /foot\(prepBack \? backBtn\(prepBack\)/, 'Mes stations ramène à Préparer');
});

test('Mode crise : Préparer reste accessible sans activer une crise', () => {
  const my = app.slice(app.indexOf('async function openMyParis('), app.indexOf('const toMyParis ='));
  assert.doesNotMatch(my, /openPrepare\(/);
  const crisis = app.slice(app.indexOf('function openCrisis('), app.indexOf('function crisisBlock('));
  assert.match(crisis, /onclick: \(\) => openPrepare\(named\('Mode crise', self\)\)/);
  assert.match(crisis, /'Préparer'\)[^\n]*prepSub\(\)/);
  assert.doesNotMatch(my, /kitRow\(|offlineRow\(/);
  assert.match(icons, /"clipboard-list":/);
  assert.match(app, /\{clipboard-list\} \*\*Préparer\*\* : dans Mode crise/, 'Aide');
  // remise à zéro du retour : sinon Chez moi ouvert depuis Réglages dirait « ← Préparer »
  assert.match(app.slice(app.indexOf('function closeSheet('), app.indexOf('function closeSheet(') + 200), /prepBack = null/);
  assert.match(app.slice(app.indexOf('function openSettings('), app.indexOf('function openSettings(') + 200), /prepBack = null/);
});
