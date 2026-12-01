// v599 (mon choix 19 A du 1er déc.) : « Ne m'intéresse pas » : la croix écarte une sortie ; « Écartées (N) » la remet.
// Dans ma sauvegarde (c'est un choix à moi), ajoutée à la restauration, jamais depuis le fichier d'un proche ni pour lui.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadState, saveState, exportJSON, mergeImport, exportForFriend } from '../js/store.js';
import { markOut, unmarkOut, isOut } from '../js/ouvertes.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const soon = new Date(Date.now() + 5 * 864e5);
const e1 = { id: '111', title: 'Stand-up', end: soon };
const e2 = { id: '222', title: 'Conférence', end: soon };

test('écarter, remettre', () => {
  let m = markOut({}, e1);
  assert.equal(isOut(m, e1), true);
  assert.equal(isOut(m, e2), false);
  m = unmarkOut(m, e1);
  assert.equal(isOut(m, e1), false);
});

test('gardées sur le téléphone, dans ma sauvegarde, ajoutées à la restauration', () => {
  const st = mem();
  const s = { ...loadState(st), evOut: markOut({}, e1) };
  saveState(st, s);
  assert.equal(isOut(loadState(st).evOut, e1), true);
  const file = exportJSON(s);
  assert.ok(JSON.parse(file).evOut);
  const other = { ...loadState(mem()), evOut: markOut({}, e2) };
  const back = mergeImport(other, file).state;
  assert.equal(isOut(back.evOut, e1), true);
  assert.equal(isOut(back.evOut, e2), true, 'rien n\'est retiré');
  assert.equal(isOut(mergeImport(loadState(mem()), file, 'Léa').state.evOut, e1), false, 'pas depuis le fichier d\'un proche');
  assert.equal(JSON.stringify(exportForFriend(s)).includes('evOut'), false, 'jamais pour un proche');
});

test('Ce week-end les met à part ; Sorties ne les montre pas ; elles ne comptent pas comme « masquées par tes types »', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const outs = all\.filter\(\(x\) => isOut\(state\.evOut, x\.e\)\);/);
  assert.match(app, /const near3 = near3(all|twins)\.filter\(\(e\) => !isOut\(state\.evOut, e\) &&/); // v619 : sans les jumelles
  assert.match(app, /!near3\.includes\(e\) && !isOut\(state\.evOut, e\)\)\.length/);
  assert.match(app, /el\('span', \{ class: 'wk-out-box' \}, evOutBtn\(e, again\)\)/);
});
