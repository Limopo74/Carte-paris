// v691 (mon choix 2A du 3 déc. 2026) : un plan des rues gardé sans altitudes avant que le robot les ajoute se retélécharge une fois.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planOutdated, PLAN_ALT_SINCE } from '../js/rues.js';

const OLD = 40 * 864e5;
const avant = Date.UTC(2026, 10, 19); // gardé le 19 nov., sans altitudes
const apres = PLAN_ALT_SINCE + 3600e3;
const maintenant = Date.UTC(2026, 11, 3, 12);

test('plan gardé avant le 3 déc., sans altitudes : à refaire, même de moins de 40 jours', () => {
  assert.equal(planOutdated({ alt: null }, avant, maintenant, OLD), true);
});
test('plan gardé avant, avec altitudes et récent : rien à refaire', () => {
  assert.equal(planOutdated({ alt: [1] }, avant, maintenant, OLD), false);
});
test('plan gardé après, sans altitudes (fichier en ligne sans elles) : pas de téléchargement à chaque ouverture', () => {
  assert.equal(planOutdated({ alt: null }, apres, maintenant, OLD), false);
});
test('plan de plus de 40 jours : à refaire, comme avant', () => {
  assert.equal(planOutdated({ alt: [1] }, apres, apres + OLD + 1, OLD), true);
});
test('pas de plan : rien (Mes parcours propose le téléchargement)', () => {
  assert.equal(planOutdated(null, 0, maintenant, OLD), false);
});
test('loadStreets passe par planOutdated et redessine le coin', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /planOutdated\(streets, streetsAt, Date\.now\(\), RUES_OLD\)/);
  assert.match(app, /streetsRefresh = downloadStreets\(\)\.then\(\(\) => \{ if \(streets\?\.alt\) drawCoin\(\); \}\)/);
  assert.match(app, /if \(!streetsRefresh && planOutdated/); // un seul téléchargement à la fois
});
