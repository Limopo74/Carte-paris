// v663 (mes choix « tout conseillé » du 2 déc. 2026) : ordre conseillé des boutons de la carte,
// Zones inondables dans Filtres, Mon Paris hors de la colonne.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAP_TOOLS, FRESH_TOOLS, normalizeTools, loadState } from '../js/store.js';
import { TIPS } from '../js/astuces.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const mem = (v) => { let x = v; return { getItem: () => x, setItem: (_k, val) => { x = val; } }; };
// Ma disposition de la v661 (celle de ma capture du 2 déc.)
const V661 = { mapTools: ['sorties', 'planning', 'home', 'vu', 'locate', 'myparis', 'metro', 'paris', 'notes', 'velib', 'pratique', 'crise', 'crue', 'gares', 'circuits'], hiddenTools: ['circuits'], moreTools: ['myparis', 'metro', 'paris', 'notes', 'velib', 'pratique', 'crise', 'crue', 'gares'] };

test('ordre conseillé : le rare en haut, la rue près du pouce, Ma position en bas', () => {
  assert.deepEqual(MAP_TOOLS, ['crise', 'notes', 'circuits', 'paris', 'sorties', 'planning', 'gares', 'velib', 'pratique', 'metro', 'home', 'vu', 'locate']);
  assert.deepEqual(normalizeTools(undefined), MAP_TOOLS, 'sans liste gardée, Vu en passant ne remonte pas en tête');
  assert.deepEqual(FRESH_TOOLS.mapTools, MAP_TOOLS);
});

test('chez moi : la colonne ne bouge pas, seul ⋯ Plus change d\'ordre', () => {
  const st = loadState(mem(JSON.stringify({ points: [], layoutV: 4, ...V661 })));
  const col = (s) => s.mapTools.filter((t) => !s.moreTools.includes(t) && !s.hiddenTools.includes(t));
  const before = col(st);
  assert.deepEqual(before, ['sorties', 'planning', 'home', 'vu', 'locate']);
  const after = { ...st, mapTools: [...MAP_TOOLS] };
  assert.deepEqual(col(after), before, 'les boutons de la colonne ne changent pas de place');
  assert.deepEqual(after.mapTools.filter((t) => st.moreTools.includes(t)), ['crise', 'notes', 'paris', 'gares', 'velib', 'pratique', 'metro']);
});

test('Réglages → Boutons de la carte : « Ranger dans l\'ordre conseillé », avec Annuler, seulement quand l\'ordre diffère', () => {
  assert.match(app, /normalizeTools\(state\.mapTools\)\.join\(\) === MAP_TOOLS\.join\(\) \? null : el\('button'/);
  assert.match(app, /'Ranger dans l\\'ordre conseillé'/);
  assert.match(app, /'Le plus utile en bas, près du pouce ; rien ne change de groupe'/);
  assert.match(app, /state\.mapTools = \[\.\.\.MAP_TOOLS\]; persist\(\); applyToolOrder\(\); openSettings\('outils'\);/);
  assert.match(app, /label: 'Annuler', fn: \(\) => \{ state\.mapTools = before;/);
  assert.match(app, /\*\*Ranger dans l\\'ordre conseillé\*\*/, 'dans l\'Aide');
});

test('astuces : Zones inondables montre la ligne de Filtres, Mon Paris celle d\'Autour de moi', () => {
  const crue = TIPS.find((t) => t.id === 'crue');
  assert.deepEqual(crue.go, { open: 'filters', find: 'Zones inondables', row: 'crue' });
  assert.deepEqual(TIPS.find((t) => t.id === 'myparis').go, { open: 'near', find: 'Mon Paris' });
  assert.ok(!TIPS.some((t) => t.go.tool === 'crue' || t.go.tool === 'myparis'));
  assert.match(app, /else if \(g\.open === 'filters'\) openFilters\(\);/);
  assert.match(app, /if \(g\.row\) return !\(state\.hiddenFilters \?\? \[\]\)\.includes\(g\.row\);/);
});
