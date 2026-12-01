// v626 (mes choix 13 C et 13 bis A du 1er déc.) : Santé dans « Mes lieux du … ». Aussi lancé par le robot avant de publier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanSante, santeRows, rateText, COMPARE_MIN } from '../js/sante.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const D = read('sante-paris.json');
const POP = read('sante-population.json');
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('les données de l\'appli sont complètes et cohérentes', () => {
  const s = cleanSante(D, POP);
  assert.ok(s, 'données lues');
  assert.ok(s.pop, 'la population des 20 arrondissements fait bien le total de Paris');
  for (let n = 1; n <= 20; n++) {
    assert.equal(Object.keys(D.arrs[n].quarters).length, 4, `4 quartiers dans le ${n}e`);
    for (const [code, v] of Object.entries(D.arrs[n].counts)) {
      const q = Object.values(D.arrs[n].quarters).reduce((t, x) => t + (x.counts[code] ?? 0), 0);
      assert.ok(q <= v, `un quartier ne dépasse jamais son arrondissement (${n}e, ${code})`);
    }
  }
  for (const code of Object.keys(D.paris)) {
    const sum = Object.values(D.arrs).reduce((t, a) => t + (a.counts[code] ?? 0), 0);
    assert.equal(sum, D.paris[code], `Paris = somme des arrondissements pour ${code}`);
  }
});

test('vérifiés à la main dans l\'API Melodi de l\'Insee le 1er déc. 2026 (BPE 2025, population 2023)', () => {
  if (D.year !== 2025) return; // le robot a publié un millésime plus récent
  assert.equal(D.paris.D265, 2722, 'médecins généralistes à Paris');
  assert.equal(D.arrs[1].counts.D265, 41, 'médecins généralistes dans le 1er');
  if (POP.year === 2023) assert.equal(POP.paris, 2103778);
});

test('arrondissement : taux et comparaison ; quartier : le nombre seul', () => {
  const s = cleanSante(D, POP);
  const g = santeRows(s, 11).find((x) => x.label.startsWith('Médecins'));
  assert.match(g.sub, /pour 10 000 habitants/);
  const q = santeRows(s, 11, Object.keys(D.arrs[11].quarters)[0]);
  assert.ok(q.length && q.every((x) => x.sub === '' && x.items.every((i) => i.sub === '')), 'aucun taux pour un quartier');
  assert.equal(rateText(3, 30000), '1 pour 10 000 habitants');
  const few = santeRows(s, 1).flatMap((x) => x.items).filter((i) => i.count < COMPARE_MIN);
  assert.ok(few.length && few.every((i) => !/Paris/.test(i.sub)), 'pas de comparaison avec Paris sous 5 lieux');
  assert.ok(santeRows(s, 11).every((x) => x.items.every((i) => i.count > 0)), 'les types absents ne sont pas listés');
});

test('population fausse : pas de taux, les nombres restent ; données abîmées : rien', () => {
  const s = cleanSante(D, { ...POP, paris: POP.paris + 1 });
  assert.equal(s.pop, null);
  assert.ok(santeRows(s, 11).every((x) => x.sub === ''));
  assert.equal(cleanSante({ ...D, arrs: { ...D.arrs, 5: null } }, POP), null);
});

test('le bloc est en bas de « Mes lieux du … », sous Sécurité, avec des puces et sans menu déroulant', () => {
  assert.match(app, /arrDelinqBlock\(n\),\n    arrSanteBlock\(n\),/);
  const f = app.slice(app.indexOf('async function fillSante'), app.indexOf('async function fillDelinq'));
  assert.match(f, /class: 'chip'/);
  assert.doesNotMatch(f, /<select|'select'/);
});
