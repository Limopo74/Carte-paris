// v322 (mon choix 1a du 20 nov.) : les réglages qu'on fait une fois sont rangés dans « Autres réglages » ;
// tout texte qui cite leur chemin passe par « Autres réglages ».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

const OTHERS = ['Mes lignes de bus', 'Mots tout prêts', 'Favoris', 'Vu en passant', 'À l\\\'ouverture, la carte montre', 'Distances et durées', 'Mon pas',
  'Alertes et bandeau', 'Numéros des arrondissements', 'Organiser les filtres', 'Fiche d\\\'un lieu', 'J\\\'ai un passe Navigo',
  'Écrire au masculin', 'Mise à jour et confidentialité', 'Ce que j\\\'utilise', 'Période de test', 'Mes remarques', 'Essayer le premier lancement',
  'Préparer le démarrage d\\\'un proche']; // v322 : la ligne de la v321 d'une autre conversation, rangée aussi
const MAIN = ['Aide de l\\\'appli', 'Sauvegarde', 'Restaurer ou importer', 'Mon Paris', 'Mes stations', 'Catégories et listes', 'Chez moi', 'TTB',
  'Apparence', 'Taille du texte', /* 1A (25 nov.) : à la place de Mode sombre */ 'Barre du haut', 'Boutons de la carte', 'Autres réglages'];

// 1A (28 nov.) : « J'ai un passe Navigo » passe dans la page Sorties d'Autres réglages : il compte comme rangé dans Autres réglages
const autresPage = app.slice(app.indexOf("if (section === 'autres') {"), app.indexOf("), { name: 'settings:autres'"))
  + app.slice(app.indexOf("if (section === 'sorties') {"), app.indexOf("name: 'settings:sorties'"));
const mainPage = app.slice(app.indexOf("openSheet([ico('settings'), ' Réglages'"), app.indexOf("), { name: 'settings', again: () => openSettings(), tall: true });"));

test('Autres réglages : les 20 lignes y sont, et plus sur Réglages', () => {
  assert.ok(autresPage.length > 1000 && mainPage.length > 1000);
  const key = (t) => (t === 'Numéros des arrondissements' ? 'arrNumsSwitch' : `'${t}'`); // interrupteur construit plus haut
  for (const t of OTHERS) {
    assert.ok(autresPage.includes(key(t)), `${t} dans Autres réglages`);
    assert.ok(!mainPage.includes(key(t)), `${t} plus sur Réglages`);
  }
  for (const t of MAIN) assert.ok(mainPage.includes(`'${t}'`), `${t} reste sur Réglages`);
  assert.ok(autresPage.includes("'← Réglages'"), 'retour vers Réglages');
});

test('Aucun texte ne cite un chemin qui saute « Autres réglages »', () => {
  const titles = OTHERS.map((t) => t.replace(/\\\\'/g, "\\'"));
  const alt = titles.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const bad = new RegExp(`(Réglages|\\{settings\\})(,| →) (\\{[a-z0-9-]+\\} |« )?(La carte → |Ce qui s\\\\'affiche → |Appli → |Lieux et photos → |Sur la carte → |Déplacements → |Écrans → )?(${alt}|tout en bas)`);
  const lines = [...app.split('\n'), ...readme.split('\n')].filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l));
  const wrong = lines.filter((l) => bad.test(l.replace(/\s*\/\/.*$/, '')));
  assert.deepEqual(wrong.map((l) => l.trim().slice(0, 120)), []);
});

test('Les pages rangées ramènent à Autres réglages', () => {
  assert.match(app, /const OTHER_SECTIONS = \['vu', 'distances', 'pas', 'alertes', 'fiche', 'appli', 'ouverture', 'pastille', 'astuces', 'sorties', 'coin'\];/); // v661 : Chiffres du coin ; 2A (1er déc.) : Style de la carte ramène à Apparence ; 1A (28 nov.) : Sorties ; v512 : Astuces au démarrage ; v479 : Pastille météo ; 1A (25 nov.) : Style de l'appli passe dans Apparence, qui ramène à Réglages
  assert.match(app, /inOthers \? '← Autres réglages' : '← Réglages'/);
  for (const f of ['function openFavStyle', 'function openUsage', 'async function openMyBusLines', 'function openWordSeries', 'function openPrepList']) {
    const i = app.indexOf(f);
    const body = app.slice(i, app.indexOf('\n}\n', i));
    assert.ok(/toOthers\(\)|openSettings\('autres'\)/.test(body), f);
    assert.ok(!/named\('Réglages', \(\) => openSettings\(\)\)/.test(body), `${f} : plus de retour direct à Réglages`);
  }
});

// Rangement du 1er déc. (mes choix 1A 2A 4A 5A) : aucun nom de groupe en double entre Réglages et Autres réglages ;
// Style de la carte dans Réglages → Apparence, et rien ne cite plus son ancien chemin.
const groups = (page) => [...page.matchAll(/class: 'ring-title menu-group' \}, '((?:[^'\\\\]|\\\\.)*)'/g)].map((m) => m[1]);
test('Réglages et Autres réglages : aucun nom de groupe en double', () => {
  const a = groups(mainPage); const b = groups(autresPage);
  assert.ok(a.length >= 3 && b.length >= 5, `${a} / ${b}`);
  assert.deepEqual(a.filter((g) => b.includes(g)), []);
});
test('Style de la carte : dans Apparence, plus dans Autres réglages', () => {
  const look = app.slice(app.indexOf("if (section === 'apparence') {"), app.indexOf("name: 'settings:apparence'"));
  assert.ok(look.includes("'Style de la carte'"));
  assert.ok(!autresPage.includes("'Style de la carte'"));
  assert.ok(!/Autres réglages → Style de la carte/.test(app + readme));
});
