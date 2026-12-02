// v685 (ma demande du 2 déc. : « Il y a quoi dans 10 ») : avec « Tout voir », chaque sortie que mes choix cachent d'habitude
// porte « Masquée : <mot ou type> », dans Sorties et dans Ce week-end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hiddenWhy, passPick } from '../js/types-sorties.js';

const ev = (title, extra = {}) => ({ title, place: '', tags: '', lead: '', ...extra });

test('hiddenWhy : le mot écarté trouvé, tel que je l\'ai écrit', () => {
  const pick = { nots: ['Enfants', 'Crèches', 'Bébés'] };
  assert.equal(hiddenWhy(ev('Atelier pour les enfants'), 'atelier', pick), 'Enfants');
  assert.equal(hiddenWhy(ev('Lecture', { tags: 'Bébés lecteurs' }), 'atelier', pick), 'Bébés');
  assert.equal(hiddenWhy(ev('Concert de jazz'), 'musique', pick), null);
});

test('hiddenWhy : sinon le type décoché ; Autres sorties sans genre', () => {
  const pick = { types: ['expo', 'musique'], typesV: 2 };
  assert.equal(hiddenWhy(ev('Match'), 'sport', pick), 'Sport');
  assert.equal(hiddenWhy(ev('Quelque chose'), null, pick), 'Autres sorties');
  assert.equal(hiddenWhy(ev('Expo photo'), 'expo', pick), null);
});

test('hiddenWhy : mes thèmes et artistes gagnent, comme passPick', () => {
  const pick = { nots: ['enfants'], themes: ['jazz'] };
  assert.equal(hiddenWhy(ev('Jazz pour les enfants'), 'musique', pick), null);
  assert.equal(hiddenWhy(ev('David Hockney pour les enfants'), 'expo', { nots: ['enfants'] }, ['David Hockney']), null);
  assert.equal(hiddenWhy(ev('David Hockney pour les enfants'), 'expo', { nots: ['enfants'] }), 'enfants');
});

test('hiddenWhy dit null exactement quand passPick laisse passer', () => {
  const picks = [{ nots: ['enfants', 'yoga'] }, { types: ['expo'], typesV: 2 }, { types: ['musique'], nots: ['jazz'], typesV: 2 }, { nots: ['enfants'], themes: ['photo'] }, {}];
  const evs = [ev('Atelier enfants'), ev('Yoga au parc'), ev('Concert de jazz'), ev('Expo photo pour enfants'), ev('Brocante')];
  const genres = ['atelier', 'sport', 'musique', 'expo', 'chiner', null];
  for (const p of picks) for (const e of evs) for (const g of genres) assert.equal(hiddenWhy(e, g, p) === null, passPick(e, g, p), `${JSON.stringify(p)} ${e.title} ${g}`);
});

test('la liste de Sorties et Ce week-end posent l\'étiquette, seulement pendant « Tout voir »', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const hiddenTag = \(e\) => \{\n  if \(!pickPaused \|\| !pickOn\(state\.evPick\)\) return null;/);
  assert.match(app, /`Masquée : \$\{why\}`/);
  assert.match(app, /tags: \[hiddenTag\(e\), e\.free/); // eventRow : en tête des étiquettes
  assert.match(app, /hiddenTag\(e\) \? el\('span', \{ class: 'ev-tags' \}, hiddenTag\(e\)\) : null/); // Ce week-end
});
