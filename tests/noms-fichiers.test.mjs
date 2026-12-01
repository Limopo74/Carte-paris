// v592 (mon choix 25 A du 1er déc.) : tous les fichiers commencent pareil, puis ce que c'est, puis la date 2026-11-28
// (rangée dans l'ordre dans Téléchargements), puis le compte. Le zip de Mes Vu en passant aussi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { exportFileName, settingsFileName, friendFileName, ttbFileName, seenFileName, fileDay } from '../js/store.js';

test('le zip de Mes Vu en passant a le même début que les autres', () => {
  assert.equal(seenFileName(new Date(2026, 10, 28), 37), 'Ma carte de Paris - Vu en passant - 2026-11-28 (37 photos).zip');
  assert.equal(seenFileName(new Date(2026, 10, 28), 1), 'Ma carte de Paris - Vu en passant - 2026-11-28 (1 photo).zip');
});

test('rangés par nom, les fichiers se suivent du plus ancien au plus récent', () => {
  const days = [new Date(2026, 11, 1, 9, 5), new Date(2026, 10, 28, 14, 5), new Date(2027, 0, 3, 8, 0), new Date(2026, 10, 9, 22, 30)];
  for (const make of [(d) => exportFileName(d, 3), (d) => settingsFileName(d, ''), (d) => friendFileName(d, 'Marie', 2), (d) => ttbFileName(d, '', 2), (d) => seenFileName(d, 4)]) {
    const byName = days.map((d) => ({ d, n: make(d) })).sort((a, b) => (a.n < b.n ? -1 : 1)).map((x) => x.d.getTime());
    assert.deepEqual(byName, [...days].sort((a, b) => a - b).map((d) => d.getTime()));
    assert.ok(days.every((d) => make(d).startsWith('Ma carte de Paris - ')));
  }
});

test('la date seule ou avec l\'heure', () => {
  assert.equal(fileDay(new Date(2026, 0, 5, 7, 3)), '2026-01-05');
  assert.equal(fileDay(new Date(2026, 0, 5, 7, 3), true), '2026-01-05 07h03');
});
