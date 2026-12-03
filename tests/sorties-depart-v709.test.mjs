// v709 (ma demande du 3 déc.) : Sorties de la colonne ouvre toujours sur Tout Paris ; depuis Autour de moi, Sorties part de ma position.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const body = (name) => { const i = app.indexOf(`function ${name}(`); return app.slice(i, app.indexOf('\n}\n', i)); };

test('le bouton Sorties de la colonne ouvre sur Tout Paris, à chaque fois', () => {
  assert.match(app, /getElementById\('btnSorties'\)\.addEventListener\('click', \(\) => openEvents\('paris'\)\)/);
  assert.match(body('openEvents'), /if \(start === 'paris'\) \{ evAllParis = true; evFromColumn = true; \}/);
});

test('depuis Autour de moi (bouton Sorties et « Toutes les sorties »), Sorties part de ma position', () => {
  assert.equal((app.match(/openEvents\('me'\)/g) || []).length, 2);
  assert.doesNotMatch(app, /openEvents\('near'\)/);
  assert.match(body('openEvents'), /else if \(start === 'me'\) \{ evAllParis = false; evFromColumn = false; if \(!\(await evFromMe\(\)\)\) return; \}/);
});

test('ma position, même quand Autour de moi part de chez moi ; une station reste ; jamais une position de plus de 10 min', () => {
  const b = body('evFromMe');
  assert.match(b, /if \(origin\?\.kind === 'station'\) \{ evFrom = origin; return true; \}/);
  assert.match(b, /\(origin\?\.kind === 'gps' \|\| origin\?\.kind === 'last'\) && Date\.now\(\) - \(origin\.time \?\? 0\) < FRESH_MS/);
  assert.match(b, /const h = freshHere\(\);/);
  assert.match(b, /await locate\(\)/);
  assert.doesNotMatch(b, /setHomeOn/, 'Chez moi n\'est pas éteint');
  assert.match(b, /me: true/);
});

test('Chez moi allumé ne remplace pas la position demandée depuis Autour de moi (onglets, retour)', () => {
  assert.match(body('setEvFrom'), /homeOn\(\) && !evFrom\.me && \(evFrom\.kind === 'gps'/);
  assert.match(app, /evFrom = \{ \.\.\.h, kind: 'gps', me: evFrom\.me \}/);
});

test('Tout Paris ouvert par la colonne : pas de « ← Autour de moi »', () => {
  assert.match(body('openEvents'), /const backNear = \(\) => \(fromMap \|\| o\.via === 'now' \|\| \(P && evFromColumn\) \? null :/);
});
