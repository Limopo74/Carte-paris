// v600 (mon choix 24 A du 1er déc.) : « Pas la bonne rubrique ? » : une sortie rangée par moi, pour toutes ses dates, partout.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setGenre, clearGenre, genreFix, genreKey, cleanEvGenre } from '../js/ouvertes.js';
import { loadState, saveState, exportJSON, mergeImport, exportForFriend } from '../js/store.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const e = { id: '1', title: 'Match d\'impro', place: 'Théâtre de la Ville', end: new Date(Date.now() + 3 * 864e5) };

test('toutes les dates : même titre au même lieu (accents et majuscules confondus), pas l\'identifiant', () => {
  const m = setGenre({}, e, 'scene');
  assert.equal(genreFix(m, { ...e, id: '2' }), 'scene');
  assert.equal(genreFix(m, { ...e, title: 'MATCH D\'IMPRO' }), 'scene');
  assert.equal(genreFix(m, { ...e, place: 'Bobino' }), null);
  assert.equal(genreFix(clearGenre(m, e), e), null);
  assert.equal(genreKey({ title: '' }), '');
});

test('seulement les 11 rubriques ; dans ma sauvegarde, jamais depuis ni pour un proche', () => {
  assert.deepEqual(cleanEvGenre({ a: { g: 'pirate', u: Date.now() + 1e6 } }, ['scene']), {});
  const st = mem();
  const s = { ...loadState(st), evGenre: setGenre({}, e, 'scene') };
  saveState(st, s);
  assert.equal(genreFix(loadState(st).evGenre, e), 'scene');
  const file = exportJSON(s);
  assert.equal(genreFix(mergeImport(loadState(mem()), file).state.evGenre, e), 'scene');
  assert.equal(genreFix(mergeImport(loadState(mem()), file, 'Léa').state.evGenre, e), null);
  assert.equal(JSON.stringify(exportForFriend(s)).includes('evGenre'), false);
});

test('partout : le genre passe par ma correction avant l\'agenda ; la ligne est tout en bas de la page de la sortie', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const genreOf = \(e, opt\) => genreFix\(state\.evGenre, e\) \?\? genreOfAgenda\(e, opt\);/);
  assert.match(app, /onclick: \(\) => openGenrePick\(e, again\) \}[\s\S]{0,600}back \? foot\(backBtn\(back\)\) : null,\n  \), \{ tall: true, name: 'sortie'/);
});
