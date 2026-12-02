// v673 (mes choix 2A 3A 4A du 2 déc., claude/idee-telephone.md) : le numéro de téléphone d'un lieu.
// Un champ tout en bas de Modifier (toutes les catégories), visible sur la fiche sous l'adresse avec un rond qui appelle ;
// celui d'OpenStreetMap seulement proposé dans le formulaire. Il passe par clean (sauvegarde), mergeImport,
// mergeFriend (un proche, comme l'adresse) et le lien d'un lieu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mergeFriend, mergeImport, exportForFriend, SEND_DEFAULT, loadState } from '../js/store.js';
import { placeTel, telShow } from '../js/alerte.js';
import { placeLink, readPlaceLink } from '../js/explore.js';
import { osmTel, parsePlaces } from '../js/annuaire.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const cats = [{ id: 'sante', name: 'Santé', color: '#aa3300', icon: '🩺' }];
const now = Date.now();
const lieu = (o = {}) => ({ id: 'a', name: 'Cabinet du Dr Martin', lat: 48.88, lng: 2.33, cat: 'sante', note: '', created: now, ...o });
const lui = (p) => ({ me: 'Paul', categories: cats, lists: [], points: [p] });
const envoi = (p, sel = SEND_DEFAULT) => JSON.parse(JSON.stringify(exportForFriend(lui(p), sel)));
const choix = { lieux: true, notes: true, passages: false, photos: false, cats: null, artists: new Set(), venues: new Set(), plans: new Set() };
const vide = () => ({ me: 'Marie', categories: cats, lists: [], points: [], plans: [], artists: [], venues: [] });

test('un numéro de lieu : 10 chiffres en France, « + » et indicatif ailleurs ; sinon refusé', () => {
  assert.equal(placeTel('01 42 34 56 78'), '0142345678');
  assert.equal(placeTel('01.42.34.56.78'), '0142345678');
  assert.equal(placeTel('+33 1 42 34 56 78'), '+33142345678');
  assert.equal(placeTel('01 42 34 56 7'), '', '9 chiffres : refusé, pas gardé faux');
  assert.equal(placeTel('01 42 34 56 78 9'), '');
  assert.equal(placeTel('3237'), '');
  assert.equal(placeTel(''), '');
  assert.equal(placeTel(undefined), '');
});

test('il se lit groupé par deux ; « +33 » redevient « 0 »', () => {
  assert.equal(telShow('0142345678'), '01 42 34 56 78');
  assert.equal(telShow('+33142345678'), '01 42 34 56 78');
  assert.equal(telShow('+442079460000'), '+442079460000');
  assert.equal(telShow('abc'), '');
});

test('la sauvegarde garde le numéro, et pas un numéro faux', () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  mem.set('carte-paris.v1', JSON.stringify({ categories: cats, points: [lieu({ tel: '01 42 34 56 78' }), lieu({ id: 'b', name: 'Square', tel: '12' })] }));
  const st = loadState(storage);
  assert.equal(st.points.find((p) => p.id === 'a').tel, '0142345678');
  assert.equal('tel' in st.points.find((p) => p.id === 'b'), false);
});

test('une sauvegarde remise rapporte le numéro', () => {
  const fichier = JSON.stringify({ app: 'carte-paris', categories: cats, points: [lieu({ tel: '0142345678' })] });
  const r = mergeImport({ categories: cats, lists: [], points: [] }, fichier);
  assert.equal((r.state ?? r).points[0].tel, '0142345678');
});

test('un proche : le numéro part avec le lieu (même sans les commentaires), puis suit sa nouvelle version', () => {
  const sansNotes = envoi(lieu({ tel: '0142345678' }), { ...SEND_DEFAULT, notes: false });
  assert.equal(sansNotes.points[0].tel, '0142345678');
  const r1 = mergeFriend(vide(), envoi(lieu({ tel: '0142345678' })), 'Paul', choix);
  assert.equal(r1.state.points[0].tel, '0142345678');
  const r2 = mergeFriend(r1.state, envoi(lieu({ tel: '0611223344' })), 'Paul', choix);
  assert.equal(r2.updated, 1);
  assert.equal(r2.state.points[0].tel, '0611223344');
  const r3 = mergeFriend(r2.state, envoi(lieu()), 'Paul', choix);
  assert.equal('tel' in r3.state.points[0], false, 'effacé chez lui : effacé ici');
});

test('le lien d\'un lieu emporte le numéro ; un numéro abîmé n\'arrive pas', () => {
  const r = readPlaceLink(placeLink('https://x/', lieu({ tel: '0142345678' })).split('#')[1]);
  assert.equal(r.tel, '0142345678');
  const sans = readPlaceLink(placeLink('https://x/', lieu()).split('#')[1]);
  assert.equal(sans.tel, '');
  assert.match(app, /hoursAt: r\.hoursAt \?\? null, tel: r\.tel,/, 'le formulaire d\'un lien reçu le reprend');
});

test('OpenStreetMap : phone, sinon contact:phone, le premier de plusieurs ; seulement proposé dans le formulaire', () => {
  assert.equal(osmTel({ phone: '+33 1 42 34 56 78' }), '+33142345678');
  assert.equal(osmTel({ 'contact:phone': '01 42 34 56 78' }), '0142345678');
  assert.equal(osmTel({ phone: '+33 1 42 34 56 78;+33 6 11 22 33 44' }), '+33142345678');
  assert.equal(osmTel({ phone: '12' }), '');
  assert.equal(osmTel(null), '');
  const out = parsePlaces([{ name: 'Le Bistrot', lat: '48.88', lon: '2.33', category: 'amenity', type: 'restaurant', address: {}, extratags: { phone: '01 42 34 56 78' } }]);
  assert.equal(out[0].tel, '0142345678');
  assert.match(app, /hours: r\.hours, tel: r\.tel, telOsm: Boolean\(r\.tel\),/);
  assert.match(app, /draft\.telOsm && draft\.tel \? el\('p', \{ class: 'help' \}, 'Trouvé sur OpenStreetMap : vérifie-le, ou efface-le\.'\)/);
});

test('Modifier : le champ tout en bas, dans toutes les catégories ; un numéro incomplet n\'est pas enregistré', () => {
  assert.match(app, /keepPhoto\(cafe \|\| shop\) \? servesBox : null,[^\n]*\n\s*keepPhoto\(Boolean\(telIn\.value\)\) \? telBox : null,[^\n]*\n\s*\];/);
  assert.match(app, /'Téléphone \(facultatif\)', telIn/);
  assert.match(app, /if \(telIn\.value\.trim\(\) && !tel\) \{ err\.textContent = /);
  assert.match(app, /if \(tel\) existing\.tel = tel; else delete existing\.tel;/);
  assert.match(app, /if \(tel\) np\.tel = tel;/);
  assert.equal((app.match(/tel: telIn\.value, lists: \[\.\.\.lists\]/g) ?? []).length, 2, 'Nouvelle catégorie et Ajuster gardent le numéro tapé');
});

test('la fiche : sous l\'adresse, un grand bouton qui porte le numéro et appelle (« Appeler », jamais « Urgences »), sans Copier', () => {
  const i = app.indexOf("copyBtn(() => p.address, 'l\\'adresse', 'Adresse copiée')) : null,");
  const j = app.indexOf("telShow(p.tel) ? el('a', { class: 'btn tel-btn'");
  assert.ok(i > 0 && j > i && j - i < 300, 'juste sous l\'adresse');
  assert.match(app, /href: `tel:\$\{placeTel\(p\.tel\)\}`, 'aria-label': `Appeler \$\{p\.name\}, \$\{telShow\(p\.tel\)\}`/);
  assert.match(app, /el\('span', \{ class: 'tel-say', 'aria-hidden': 'true' \}, 'Appeler'\)/);
  assert.doesNotMatch(app, /'le numéro', 'Numéro copié'/, 'pas de Copier pour le numéro (mon choix 2A)');
  assert.doesNotMatch(app, /tel-btn[^\n]*Urgences/);
});

test('nouveau lieu : le numéro d\'OpenStreetMap est signalé sous le nom (il est tout en bas)', () => {
  assert.match(app, /'Nom', name\),\n\s*!existing && draft\.telOsm && draft\.tel \? el\('p', \{ class: 'help' \}, 'Numéro trouvé : à vérifier en bas\.'\)/);
});
