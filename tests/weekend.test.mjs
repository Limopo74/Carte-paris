// v546 (mes choix 1B 2C 3A 4A 5A du 28 nov. 2026) : « Ce week-end » dans Sorties.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weekendDays, weekendShort, mergeWeekend, weekendGroups, weekendWhen, WEEKEND_RUBRIQUES } from '../js/weekend.js';

test('jours du week-end : la semaine, le samedi, le dimanche (mon choix 4A)', () => {
  const mer = weekendDays(new Date(2026, 10, 25, 9)); // mercredi 25 nov.
  assert.deepEqual(mer.map((d) => [d.key, d.label]), [['sam', 'Samedi 28'], ['dim', 'Dimanche 29']]);
  const sam = weekendDays(new Date(2026, 10, 28, 6, 30)); // samedi 28 : aujourd'hui et demain
  assert.deepEqual(sam.map((d) => [d.key, d.date.getDate()]), [['sam', 28], ['dim', 29]]);
  const dim = weekendDays(new Date(2026, 10, 29, 20)); // dimanche : aujourd'hui seulement
  assert.deepEqual(dim.map((d) => [d.key, d.date.getDate()]), [['dim', 29]]);
  assert.equal(weekendShort(mer), 'sam. 28 · dim. 29');
  const ven = weekendDays(new Date(2026, 4, 29, 23)); // vendredi 29 mai : samedi 30, dimanche 31
  assert.deepEqual(ven.map((d) => d.label), ['Samedi 30', 'Dimanche 31']);
  assert.equal(weekendDays(new Date(2026, 9, 30, 12))[1].label, 'Dimanche 1er', 'le 1er du mois');
});

const ev = (title, d, slotStart = null) => ({ title, lat: 48.86, lng: 2.35, d, slotStart });
test('une sortie des deux jours n\'apparaît qu\'une fois, les plus proches d\'abord', () => {
  const m = mergeWeekend([{ key: 'sam', items: [ev('Concert', 900, new Date(2026, 10, 28, 20)), ev('Expo', 300)] },
    { key: 'dim', items: [ev('Expo', 300), ev('Bal', 100, new Date(2026, 10, 29, 15, 30))] }]);
  assert.deepEqual(m.map((x) => [x.e.title, x.days.join('+')]), [['Bal', 'dim'], ['Expo', 'sam+dim'], ['Concert', 'sam']]);
  assert.equal(weekendWhen(m[0]), 'Dim. 15 h 30');
  assert.equal(weekendWhen(m[1]), 'Sam. et dim.');
  assert.equal(weekendWhen(m[1], 'sam'), 'Aujourd\'hui et demain');
  assert.equal(weekendWhen(m[2]), 'Sam. 20 h');
  assert.equal(weekendWhen(m[2], 'sam'), 'Aujourd\'hui 20 h');
  assert.equal(weekendWhen({ days: ['sam'], slot: { sam: new Date(2026, 10, 28, 0, 0) } }), 'Sam.', 'créneau à 0 h : journée entière, pas d\'heure');
});

test('rubriques : ordre fixe, vides masquées, genre inconnu dans « Autres sorties » (mon choix 3A)', () => {
  const m = mergeWeekend([{ key: 'sam', items: [ev('A', 1), ev('B', 2), ev('C', 3), ev('D', 4)] }]);
  const genre = { A: 'musique', B: null, C: 'expo', D: 'marche' }; // « marche » n'est pas une rubrique du week-end : Autres
  const g = weekendGroups(m, (e) => genre[e.title]);
  assert.deepEqual(g.map((x) => [x.id, x.items.map((i) => i.e.title).join('')]), [['expo', 'C'], ['musique', 'A'], ['autre', 'BD']]);
  assert.equal(WEEKEND_RUBRIQUES.length, 11); // v564 : Sport
  assert.equal(WEEKEND_RUBRIQUES.at(-1)[0], 'autre', 'Autres sorties en dernier');
});

test('l\'écran : bannière en tête de Sorties, point de départ en icône, © sur chaque grande photo', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /openSheet\(\[\.\.\.title, helpBtn, gear\]\.filter\(Boolean\), el\('div', \{ class: 'stack ev-page' \},\n    sortiesIntro\(\),[^\n]*\n    weekendHero\(/, 'la bannière avant les onglets (mon choix 1B ; v560 : sous « Sorties en 3 choses », la première fois)');
  const ev = app.slice(app.indexOf('async function openEvents('), app.indexOf('const EV_ROUND'));
  assert.equal(/class: 'ev-from'/.test(ev), false, 'plus de grand bouton « Centre de la carte » en haut de Sorties');
  assert.match(ev, /const fromBtn = evFromBtn\(P \? 'paris' : o, null\);/, // v613 : Tout Paris
    'le point de départ en icône, sans passer l\'appui comme « again » (défaut d\'avant : « again is not a function »)');
  assert.match(app, /function evFromBtn\(o, again\) \{[\s\S]{0,600}class: 'btn ev-fromicon', onclick: \(\) => openEventsFrom\(again\)/, 'la même icône partout dans Sorties (« Oui » du 28 nov.)');
  assert.equal(/onclick: openEventsFrom[,}]/.test(app), false, 'jamais l\'appui passé à openEventsFrom');
  assert.match(app, /class: 'wk-credit'/, 'le © de chaque photo (mon choix 5A)');
});

test('v548 (mon choix A du 28 nov.) : « Voir sur la carte » dans chaque rubrique, un rond par sortie', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const rub = app.slice(app.indexOf('function openWeekendRubrique('), app.indexOf('async function openEvents('));
  assert.match(rub, /class: 'btn c-disc ev-mapbtn wk-mapbtn', onclick: \(\) => showPeek\(peek\)/);
  assert.match(rub, /items: shown\.map\(/, 'seulement les sorties de la liste');
  assert.match(rub, /tapRounds\(nearLayer, peek\.items/, 'les ronds, comme dans Sorties');
});

test('v550 : une grande photo de Ce week-end est un décor (alt vide), le titre est lu en premier', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const f = app.slice(app.indexOf('function weekendPhoto('), app.indexOf('function creditBtn('));
  assert.match(f, /el\('img', \{ src: e\.cover, alt: '',/);
  assert.doesNotMatch(f, /coverAlt/);
});

// v555 (mes choix 8A à 12A du 28 nov.) : tout Paris, sans distance
import { areaText, weekendOrder } from '../js/weekend.js';
test('11A : l\'arrondissement d\'après le code postal ; hors Paris la ville ; rien sinon', () => {
  assert.equal(areaText({ zip: '75015' }), '15e');
  assert.equal(areaText({ zip: '75001' }), '1er');
  assert.equal(areaText({ zip: '75020' }), '20e');
  assert.equal(areaText({ zip: '75116' }), '16e');
  assert.equal(areaText({ zip: '75021' }), '');
  assert.equal(areaText({ zip: '93200', city: 'Saint-Denis' }), 'Saint-Denis');
  assert.equal(areaText({ zip: '', city: 'Paris' }), '');
  assert.equal(areaText({}), '');
});
test('9A : expos qui ferment ce week-end, puis par heure, puis les autres expos ; mes thèmes d\'abord ; avec le viseur, par distance', () => {
  const lastDay = new Date(2026, 10, 29, 23, 59);
  const ex = (title, end) => ({ e: { title, end, expo: true }, d: null, slot: {} });
  const ev = (title, h) => ({ e: { title }, d: null, slot: { sam: new Date(2026, 10, 28, h) } });
  const items = [ex('Expo longue', new Date(2027, 0, 10)), ev('Concert 20 h', 20), ex('Expo dernier jour', new Date(2026, 10, 29, 18)), ev('Atelier 10 h', 10), ex('Expo décembre', new Date(2026, 11, 5))];
  const out = weekendOrder(items, { lastDay, expo: (e) => e.expo === true });
  assert.deepEqual(out.map((x) => x.e.title), ['Expo dernier jour', 'Atelier 10 h', 'Concert 20 h', 'Expo décembre', 'Expo longue']);
  const loved = weekendOrder(items, { lastDay, expo: (e) => e.expo === true, liked: (e) => e.title === 'Expo longue' });
  assert.equal(loved[0].e.title, 'Expo longue');
  const near = weekendOrder([{ e: { title: 'Loin' }, d: 900, slot: {} }, { e: { title: 'Près' }, d: 100, slot: {} }], { lastDay });
  assert.deepEqual(near.map((x) => x.e.title), ['Près', 'Loin']);
});

test('v563 (G2 A, G3 A) puis v703 (1A) : « Gratuit seulement » allumé, la tuile Musées gratuits en tête, musées exceptionnels puis ceux de la Ville repliés, « sous condition » dit', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /if \(wkFree\) groups\.unshift\(\{ id: 'gratuit', name: 'Musées gratuits', icon: 'landmark', items: \[\], museums, days \}\)/);
  assert.match(app, /const kept = wkFree \? kept0\.filter\(\(x\) => x\.e\.free\) : kept0;/);
  assert.match(app, /formSwitch\('Gratuit seulement'/);
  assert.match(app, /freeToday\(d\.date\)\.filter\(\(f\) => f\.rule !== 'always'\)/);
  assert.match(app, /el\('details', \{ class: 'wk-always' \}, el\('summary', \{\}, el\('span', \{\}, `Musées de la Ville, toujours gratuits \(\$\{always\.length\}\)`\), ico\('chevron-down'\)\)/);
  assert.match(app, /e\.freeSure === false \? 'Gratuit sous condition' : 'Gratuit'/);
  assert.doesNotMatch(app.slice(app.indexOf('function wkFreeMuseums'), app.indexOf('function wkFreeMuseums') + 1500), /stateTag|spotHours/, 'pas d\'« Ouvert » de maintenant pour un autre jour');
});

// v564 (mes choix C, C2 A, C3 A du 28 nov.) : Sport, sous-thèmes, étiquettes sur les photos
import { subTags, subThemes, hasSub } from '../js/weekend.js';
import { genreOf } from '../js/events.js';
test('Sport a sa rubrique ; « Enfants;Sport » reste En famille', () => {
  assert.equal(genreOf({ title: 'Cours de boxe', tags: 'Sport' }), 'sport');
  assert.equal(genreOf({ title: 'Yoga', tags: 'Santé;Sport' }), 'sport');
  assert.equal(genreOf({ title: 'Multisport', tags: 'Enfants;Sport' }), 'famille');
  assert.ok(WEEKEND_RUBRIQUES.some(([id]) => id === 'sport'));
});
test('sous-thèmes : tirés des étiquettes, sans le nom de la rubrique ni « Loisirs » ; puces au-delà de 40, 3 au moins', () => {
  assert.deepEqual(subTags({ tags: 'Expo;Photo;Histoire' }, 'expo'), ['Photo', 'Histoire']);
  assert.deepEqual(subTags({ tags: 'Loisirs;Enfants' }, 'famille'), []);
  assert.deepEqual(subTags({ tags: 'Danse;Spectacle musical;Théâtre' }, 'scene'), ['Danse', 'Spectacle musical', 'Théâtre']);
  const mk = (tags) => ({ e: { tags } });
  const items = [...Array(30)].map(() => mk('Expo;Photo')).concat([...Array(9)].map(() => mk('Art contemporain;Expo')), [mk('Expo;Nature'), mk('Expo;Nature'), mk('Expo')]);
  const s = subThemes(items, 'expo');
  assert.deepEqual(s.map((c) => [c.tag, c.n]), [['Photo', 30], ['Art contemporain', 9]]); // Nature : 2 seulement
  assert.deepEqual(subThemes(items.slice(0, 40), 'expo'), [], '40 ou moins : pas de puces');
  assert.equal(hasSub({ tags: 'Expo;Nature' }, 'expo', null, s), true, 'Nature va dans « Autres »');
  assert.equal(hasSub({ tags: 'Expo;Photo' }, 'expo', 'Photo', s), true);
});
test('étiquettes sur la photo : le premier sous-thème et « Dernier jour », 2 au plus', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /tags\.slice\(0, 2\)\.map\(\(t\) => el\('span', \{ class: 'wk-mark' \}, t\)\)/);
  assert.match(app, /photoTags\(\{ booking: e\.booking, lastDay: isExpo\(e\) && e\.end instanceof Date && e\.end\.getTime\(\) <= lastDayOf\(days\), sub: subTags\(e, genre\)\[0\] \}\)/);
});
test('v594 : « Sur réservation » d\'abord (obligatoire seulement), puis « Dernier jour », puis le sous-thème, 2 au plus', async () => {
  const { photoTags } = await import('../js/weekend.js');
  assert.deepEqual(photoTags({ booking: 'required', lastDay: true, sub: 'Photo' }), ['Sur réservation', 'Dernier jour']);
  assert.deepEqual(photoTags({ booking: 'required', sub: 'Photo' }), ['Sur réservation', 'Photo']);
  assert.deepEqual(photoTags({ booking: 'advised', lastDay: true, sub: 'Photo' }), ['Dernier jour', 'Photo']);
  assert.deepEqual(photoTags({ booking: 'none', sub: 'Jazz' }), ['Jazz']);
  assert.deepEqual(photoTags({ booking: '' }), []);
});

// v703 (mon choix 1A du 3 déc.) : une sortie ne va que dans une tuile (vrais cas de l'agenda du 5-6 déc. 2026)
import { oneTileEach } from '../js/weekend.js';
test('une seule tuile par sortie : De saison, puis À la une, puis sa rubrique', () => {
  const mk = (title, tags, une = false) => ({ e: { title, tags, une } });
  const popup = mk('Ne manquez pas le pop-up de Noël à la Galerie des Ateliers de Paris', 'Balade urbaine;Gourmand;Loisirs', true);
  const sport = mk('Paris sport dimanches : Remise en forme au Parc André Citroën', 'Santé;Sport', true);
  const expo = mk('Exposition « Kerry James Marshall. The Histories »', 'Expo;Peinture');
  const concert = mk('Les 4 Saisons de Vivaldi, Ave Maria et Célèbres Adagios', 'Concert');
  const g = (e) => (e.tags.includes('Expo') ? 'expo' : e.tags.includes('Concert') ? 'musique' : e.tags.includes('Sport') ? 'sport' : null);
  const r = oneTileEach([popup, sport, expo, concert], { seasonItems: [popup], une: (x) => x.e.une, genre: g });
  assert.deepEqual(r.une, [sport]);
  const placed = [popup, ...r.une, ...r.groups.flatMap((x) => x.items)];
  assert.equal(placed.length, 4, 'chaque sortie une fois');
  assert.equal(new Set(placed).size, 4);
  assert.ok(!r.groups.some((x) => x.items.includes(popup) || x.items.includes(sport)));
  assert.deepEqual(r.groups.map((x) => x.id), ['expo', 'musique']);
});
