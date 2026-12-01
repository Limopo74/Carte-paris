// v470 (mes choix 1A 2A 3A du 25 nov., « uniquement visuel et comparatif ») : vols enregistrés de l'arrondissement à côté de Paris, dans Où suis-je ?.
// v612 (mon choix 12 A du 28 nov., maquette validée) : Sécurité, 4 indicateurs, une règle Paris au milieu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { cleanDelinq, compareWords, delinqRows, scalePos, DELINQ_KEYS } from '../js/delinquance.js';

const data = JSON.parse(readFileSync(new URL('../data/delinquance.json', import.meta.url), 'utf8'));
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

test('le fichier : 20 arrondissements, taux = nombre / population × 1 000, Paris d\'après sa propre ligne', () => {
  const d = cleanDelinq(data);
  assert.equal(d.year, 2025);
  assert.equal(Object.keys(d.arr).length, 20);
  for (const a of data.arr) for (const [k, n] of [['vv', 'nv'], ['vs', 'ns'], ['sx', 'nx'], ['vp', 'np']]) assert.ok(Math.abs(a[k] - (a[n] / a.pop) * 1000) < 0.01, `${a.n} ${k}`);
  assert.ok(Math.abs(d.paris.vv - 3.4547) < 0.001); // SSMSI, ligne 75056 : 7 268 / 2 103 778
  assert.ok(Math.abs(d.paris.vs - 45.1207) < 0.001); // 94 924
  assert.ok(Math.abs(d.paris.sx - 3.0041) < 0.001); // 6 320 (vérifié le 1er déc. 2026)
  assert.ok(Math.abs(d.paris.vp - 5.2738) < 0.001); // 11 095
  assert.deepEqual(DELINQ_KEYS.map(([k]) => k), ['sx', 'vp', 'vv', 'vs']);
  // 1er et 20e relevés à la main dans l'API le 1er déc. : 202 et 469 pour 15 114 habitants ; 386 et 789 pour 185 140
  assert.deepEqual([data.arr[0].nx, data.arr[0].np, data.arr[0].pop], [202, 469, 15114]);
  assert.deepEqual([data.arr[19].nx, data.arr[19].np, data.arr[19].pop], [386, 789, 185140]);
});

test('les mots comparent seulement à Paris, jamais de classement ni de « dangereux »', () => {
  assert.equal(compareWords(6.11, 3.45), '1,8 fois plus que Paris');
  assert.equal(compareWords(1.46, 3.45), '2,4 fois moins que Paris');
  assert.equal(compareWords(3.6, 3.45), 'Comme la moyenne de Paris');
  assert.equal(compareWords(311.6, 45.1), '6,9 fois plus que Paris');
  const r1 = delinqRows(cleanDelinq(data), 1);
  assert.deepEqual(r1.map((x) => x.words), ['4,4 fois plus que Paris', '5,9 fois plus que Paris', '5,9 fois plus que Paris', '6,9 fois plus que Paris']); // la maquette validée
  assert.deepEqual(delinqRows(cleanDelinq(data), 20).map((x) => x.words), ['1,4 fois moins que Paris', '1,2 fois moins que Paris', '1,8 fois moins que Paris', '2,2 fois moins que Paris']);
  assert.ok(r1.every((x) => x.pos === 100)); // au-delà de 4 fois plus, le rond reste au bord
  assert.match(r1[0].aria, /pour 1 000 habitants ici/);
  assert.deepEqual(delinqRows(cleanDelinq(data), 0), []);
  assert.equal(scalePos(3, 3), 50); assert.equal(scalePos(12, 3), 100); assert.equal(scalePos(0.75, 3), 0); assert.equal(scalePos(6, 3), 75);
  // un fichier d'avant la v612 (sans violences) : seulement les deux vols, pas de ligne inventée
  const old = { ...data, paris: { vv: 3.45, vs: 45.12 }, arr: data.arr.map(({ n, vv, vs }) => ({ n, vv, vs })) };
  assert.deepEqual(delinqRows(cleanDelinq(old), 9).map((x) => x.key), ['vv', 'vs']);
  assert.ok(!/dangereu|sûr|craindre/i.test(readFileSync(new URL('../js/delinquance.js', import.meta.url), 'utf8')));
});

test('Où suis-je ? : le bloc sous les boutons (rien ne bouge), arrondissement trouvé sur le téléphone, source et réserve dans l\'Aide', () => {
  assert.match(app, /secoursRow\(\),\n(?:.*\n){0,6}?\s+delinq,\n\s+quarter,/);
  assert.match(app, /showDelinq\(arrOfPoint\(at\)\);/);
  assert.match(app, /fetch\('data\/delinquance\.json'\)/);
  assert.match(app, /ils paraissent plus hauts\. Rien ne dit ce qui se passe dans une rue\./);
  assert.match(app, /Source : SSMSI, ministère de l'Intérieur, faits enregistrés en/);
  assert.match(app, /`Sécurité · \$\{arrName\(a\)\}`/);
});

const hasPython = spawnSync('python3', ['-V']).status === 0;
test('robot : la réponse de l\'API donne le même fichier ; un arrondissement non publié = rien d\'écrit', { skip: !hasPython }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'dq-'));
  const row = (code, ind, nombre, pop, diff = 'diff') => ({ CODGEO_2026: code, annee: 2025, indicateur: ind, nombre, est_diffuse: diff, insee_pop: pop });
  const IND = [['Vols violents sans arme', 'nv'], ['Vols sans violence contre des personnes', 'ns'], ['Violences sexuelles', 'nx'], ['Violences physiques hors cadre familial', 'np']];
  const arr = data.arr.flatMap((a) => IND.map(([ind, n]) => row(`751${String(a.n).padStart(2, '0')}`, ind, a[n], a.pop)));
  const paris = IND.map(([ind, n]) => row('75056', ind, data.paris[n], 2103778));
  writeFileSync(join(dir, 'a.json'), JSON.stringify({ data: arr })); writeFileSync(join(dir, 'p.json'), JSON.stringify({ data: paris }));
  const out = join(dir, 'out.json');
  const r = spawnSync('python3', ['-I', 'tools/maj-delinquance.py', join(dir, 'a.json'), join(dir, 'p.json'), '2026-11-25', out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(readFileSync(out, 'utf8'));
  assert.deepEqual({ ...j, updated: '' }, { ...data, updated: '' });
  arr[3].est_diffuse = 'ndiff'; arr[3].nombre = null;
  writeFileSync(join(dir, 'a.json'), JSON.stringify({ data: arr }));
  const out2 = join(dir, 'out2.json');
  assert.notEqual(spawnSync('python3', ['-I', 'tools/maj-delinquance.py', join(dir, 'a.json'), join(dir, 'p.json'), '2026-11-25', out2]).status, 0);
  assert.equal(existsSync(out2), false);
});
