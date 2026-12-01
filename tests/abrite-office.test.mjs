// v595 (mon choix 3 A du 1er déc.) : « Abrité d'office » par catégorie ; un nouveau lieu a « Abrité de la pluie » déjà coché.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { coveredDefault, cleanCategories, addCategory, updateCategory } from '../js/store.js';

test('pas touché : selon le nom (Musées, Spectacles, Cinémas, Librairies), accents et majuscules confondus', () => {
  assert.equal(coveredDefault({ name: 'Musées' }), true);
  assert.equal(coveredDefault({ name: 'cinemas' }), true);
  assert.equal(coveredDefault({ name: 'Librairies' }), true);
  assert.equal(coveredDefault({ name: 'Restos' }), false);
  assert.equal(coveredDefault({ name: 'Parcs et jardins' }), false);
});

test('choisi : l\'interrupteur de la catégorie l\'emporte, et « non » se distingue de « rien choisi »', () => {
  assert.equal(coveredDefault({ name: 'Musées', covered: false }), false);
  assert.equal(coveredDefault({ name: 'Cafés', covered: true }), true);
  const [a, b] = cleanCategories([{ id: 'a', name: 'Cafés', color: '#d9480f', icon: '☕', covered: true }, { id: 'b', name: 'Musées', color: '#7b2cbf', icon: '🏛️' }]);
  assert.equal(a.covered, true);
  assert.equal('covered' in b, false);
});

test('enregistré par Modifier la catégorie, seulement s\'il a été touché', () => {
  const base = { categories: cleanCategories([{ id: 'resto', name: 'Restos', color: '#d9480f', icon: '🍽️' }]), points: [] };
  let st = addCategory(base, { name: 'Cafés', color: '#9c6644', icon: '☕', covered: true });
  const id = st.categories.at(-1).id;
  assert.equal(st.categories.at(-1).covered, true);
  st = updateCategory(st, id, { name: 'Cafés', color: '#9c6644', icon: '☕', covered: false });
  assert.equal(st.categories.find((c) => c.id === id).covered, false);
  st = addCategory(st, { name: 'Musées', color: '#7b2cbf', icon: '🏛️' });
  assert.equal('covered' in st.categories.at(-1), false);
});

test('le formulaire : nouveau lieu seulement, suit la catégorie tant que je n\'y ai pas touché', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /let coveredSet = Boolean\(existing\) \|\| typeof v\.covered === 'boolean';/);
  assert.match(app, /const syncCovered = \(\) => \{ if \(coveredSet\) return;/);
  assert.match(app, /photoCat \? null : coveredSw,/);
});
