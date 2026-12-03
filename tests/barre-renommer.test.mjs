// v718 (mon choix 1A du 3 déc.) : dans Réglages → Barre du haut, le nom d'une catégorie se touche, comme dans Boutons de la carte ;
// il ouvre Modifier la catégorie (un seul nom partout), et Enregistrer, Annuler ou Supprimer y ramène.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const barre = app.slice(app.indexOf("if (section === 'barre') {"), app.indexOf("name: 'settings:barre'"));

test('Barre du haut (v718) : le nom d\'une catégorie est un bouton crayon qui ouvre Modifier la catégorie', () => {
  assert.match(barre, /x\.cat \? el\('button', \{ type: 'button', class: 'tool-rename'/);
  assert.match(barre, /openCategory\(x\.cat, \{ back: \(\) => openSettings\('barre'\), done: \(\) => openSettings\('barre'\) \}\)/);
  assert.match(barre, /ico\('pencil'\)/);
});

test('Barre du haut (v718) : les boutons de l\'appli (Tout, Filtres…) ne se renomment pas', () => {
  assert.match(barre, /: el\('span', \{ class: 'cat-name' \}, x\.name\)/);
});

test('Barre du haut (v718) : la page le dit', () => {
  assert.ok(barre.includes('Touche le nom d\\\'une catégorie pour le changer.'));
});

// v719 (mon choix 2A du 3 déc.) : une roue au bout du titre de ⋯ Plus ouvre Barre du haut ; son retour ramène à Plus ; le bouton du bas reste
test('⋯ Plus (v719) : la roue du titre ouvre Barre du haut, le bouton du bas reste', () => {
  const plus = app.slice(app.indexOf('function openChipsMore() {'), app.indexOf("name: 'chips-more'"));
  assert.match(plus, /openSheet\(\[ico\('ellipsis'\), \.\.\.withGear\(' Plus', settingsGear\('barre', 'Régler la barre du haut', named\('Plus', openChipsMore\)\)\)\]/);
  assert.ok(plus.includes('Choisir ce qui va dans Plus'));
});
