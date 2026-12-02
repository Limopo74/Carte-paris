// v687 : la ligne « Visité le … · ajouté le … » ne redit pas la même date.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const src = app.slice(app.indexOf('function ageLine(p)'), app.indexOf('/* ---------- Déplacer un lieu'));
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const formatDate = (t) => { const d = new Date(t); return `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`; };
const DID_DEFAULT = 'Visité';
const ageLine = new Function('formatDate', 'DID_DEFAULT', 'didName', 'catOf', `${src}; return ageLine;`)(
  formatDate, DID_DEFAULT, () => DID_DEFAULT, (c) => c);

const matin = new Date(2026, 10, 21, 9).getTime();
const soir = new Date(2026, 10, 21, 20).getTime();

test('visité le jour de l\'ajout : une seule date', () => {
  assert.equal(ageLine({ done: true, created: matin, visited: soir }), 'Visité le 21 novembre 2026');
});

test('visité un autre jour : les deux dates restent', () => {
  const plusTard = new Date(2026, 10, 25, 12).getTime();
  assert.equal(ageLine({ done: true, created: matin, visited: plusTard }), 'Visité le 25 novembre 2026 · ajouté le 21 novembre 2026');
});

test('date de visite non notée : la date d\'ajout reste', () => {
  assert.equal(ageLine({ done: true, created: matin }), 'Visité (date non notée) · ajouté le 21 novembre 2026');
});
