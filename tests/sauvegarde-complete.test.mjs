// Choix 29 A du 28 nov. (garder la règle actuelle, vérification aller-retour) : tout ce que le téléphone garde dans
// carte-paris.v1 part dans ma sauvegarde et en revient, sauf une liste écrite ici de ce qui reste sur le téléphone, exprès.
// Ajouter un réglage ou une donnée sans l'ajouter à la sauvegarde fait échouer ce test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../js/store.js';

const src = readFileSync(new URL('../js/store.js', import.meta.url), 'utf8');
const body = (name) => { const i = src.indexOf(`export function ${name}(`); return src.slice(i, src.indexOf('\n}\n', i)); };

// Sur le téléphone seulement, exprès : dates de sauvegarde, prénom (il part comme « owner »), pas du jour, dernier « Vu en passant »,
// disposition d'avant (annuler), numéro de disposition, « Je suis chez moi » allumé (il s'éteint seul quand je pars).
const PHONE_ONLY = ['lastExport', 'backup', 'me', 'walk', 'seenLast', 'layoutBefore', 'layoutV', 'homeOn'];

test('chaque donnée gardée sur le téléphone part dans la sauvegarde (ou est dans la liste « téléphone seulement »)', () => {
  const mem = new Map();
  const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const state = S.loadState(st);
  S.saveState(st, state);
  const saved = Object.keys(JSON.parse([...mem.values()][0]));
  const ex = JSON.parse(S.exportJSON({ ...state, me: 'X' }));
  const always = new Set([...Object.keys(ex), ...Object.keys(ex.settings)]);
  const exportSrc = body('exportJSON');
  const importSrc = body('mergeImport');
  const missing = saved.filter((k) => !always.has(k) && !PHONE_ONLY.includes(k)
    && !(exportSrc.includes(`state.${k})`) && importSrc.includes(`obj.${k}`))); // seulement quand il y en a : écrit à l'aller ET relu au retour
  assert.deepEqual(missing, [], `pas dans la sauvegarde : ${missing.join(', ')}`);
});

test('les réglages du fichier reviennent sur ma propre sauvegarde (pas chez un proche)', () => {
  assert.match(body('mergeImport'), /const settings = owner \? null : readSettings\(obj\);/);
});
