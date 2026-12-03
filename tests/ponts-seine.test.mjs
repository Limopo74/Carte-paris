// v697 (mes choix « tout conseillé, désactivable dans Réglages » du 3 déc.) : Où suis-je ? sur un bateau, « Sur la Seine »
// et les deux ponts ; js/ponts.js, data/seine.json (robot « Contour de la Seine »), Réglages → Autres réglages → Ponts sur la Seine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PONTS, OTHER_CROSSINGS, onAxis, bridgesAround, readSeineShape, depthInWater, seineWhere, nearestBridgeM } from '../js/ponts.js';
import { loadState, saveState, readSettings, exportJSON, cleanSettings, KEY } from '../js/store.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const wf = readFileSync(new URL('../.github/workflows/maj-seine.yml', import.meta.url), 'utf8');
const memStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const M = 111195; const K = Math.cos((48.85 * Math.PI) / 180);
const dist = (a, b) => Math.hypot((a[0] - b[0]) * M, (a[1] - b[1]) * M * K);

test('les ponts : 33, dans Paris, de 40 à 350 m, noms avec leur article, sans doublon', () => {
  assert.equal(PONTS.length, 33);
  assert.equal(new Set(PONTS.map((p) => p.n)).size, 33);
  for (const p of PONTS) {
    assert.match(p.n, /^(le |la )/, p.n);
    for (const [la, lo] of [p.a, p.b]) assert.ok(la > 48.82 && la < 48.87 && lo > 2.26 && lo < 2.40, p.n);
    const L = dist(p.a, p.b);
    assert.ok(L >= 35 && L <= 360, `${p.n} : ${Math.round(L)} m`);
    assert.ok(p.a[0] >= p.b[0], `${p.n} : a au nord`);
  }
  assert.equal(OTHER_CROSSINGS.length, 4, 'périphérique ×2, métro, RER : jamais cités');
});

test('l\'ordre : de l\'aval vers l\'amont ; les ponts des bras du bon côté des îles', () => {
  const main = PONTS.filter((p) => p.arm === '').map((p) => onAxis(p.lat, p.lng).s);
  for (let i = 1; i < main.length; i++) assert.ok(main[i] > main[i - 1], PONTS.filter((p) => p.arm === '')[i].n);
  for (const p of PONTS.filter((x) => x.arm === 'n' || x.arm === 's')) {
    const a = onAxis(p.lat, p.lng);
    assert.equal(a.side > 0 ? 'n' : 's', p.arm, p.n);
  }
});

test('entre deux ponts : grand bras, bras nord, bras sud ; rien avant le premier ni après le dernier', () => {
  assert.deepEqual(bridgesAround(48.86385, 2.31205), ['le pont des Invalides', 'le pont Alexandre-III']);
  assert.deepEqual(bridgesAround(48.85660, 2.34780), ['le pont au Change', 'le pont Notre-Dame'], 'bras nord de la Cité');
  assert.deepEqual(bridgesAround(48.85390, 2.34590), ['le pont Saint-Michel', 'le Petit-Pont'], 'bras sud de la Cité');
  assert.deepEqual(bridgesAround(48.85030, 2.35700), ['le pont de la Tournelle', 'le pont de Sully'], 'bras sud de Saint-Louis');
  assert.deepEqual(bridgesAround(48.85180, 2.35900), ['le pont Marie', 'le pont de Sully'], 'bras nord de Saint-Louis');
  assert.deepEqual(bridgesAround(48.85800, 2.33960), ['le pont des Arts', 'le pont Neuf']);
  assert.deepEqual(bridgesAround(48.83050, 2.38400), ['le pont de Tolbiac', 'le pont National']);
  assert.equal(bridgesAround(48.8360, 2.2650), null, 'en aval du Garigliano');
  assert.equal(bridgesAround(48.8250, 2.3920), null, 'en amont du pont National');
  assert.ok(!PONTS.filter((p) => p.arm === 'x').some((p) => JSON.stringify(bridgesAround(48.8527, 2.3528)).includes(p.n)), 'le pont Saint-Louis jamais cité');
});

// Une « Seine » d'essai : un rectangle de 200 m de large entre le pont des Invalides et le pont de la Concorde
const box = (s, w, n, e) => [[s, w], [s, e], [n, e], [n, w]];
const SHAPE = readSeineShape({ updated: '2026-12-03', zones: [[box(48.8628, 2.3080, 48.8646, 2.3220)]] });

test('le contour : lu, et « dans l\'eau » mesure la distance au bord', () => {
  assert.ok(SHAPE);
  assert.equal(readSeineShape(null), null);
  assert.equal(readSeineShape({ zones: [] }), null);
  assert.equal(readSeineShape({ zones: [[[[1, 2], [3, 4]]]] }), null, 'anneau de moins de 3 points');
  const d = depthInWater(SHAPE, 48.8637, 2.3120);
  assert.ok(d > 90 && d < 110, `milieu : ${d}`);
  assert.equal(depthInWater(SHAPE, 48.8660, 2.3120), -1, 'hors de l\'eau');
  assert.equal(depthInWater(null, 48.8637, 2.3120), -1);
});

test('Sur la Seine : seulement quand le cercle de précision tient sur l\'eau, loin des ponts', () => {
  const at = (lat, lng, acc) => ({ lat, lng, acc });
  assert.deepEqual(seineWhere(SHAPE, at(48.8637, 2.31205, 12)), { title: 'Sur la Seine', sub: 'Entre le pont des Invalides et le pont Alexandre-III' });
  assert.equal(seineWhere(SHAPE, at(48.8637, 2.31205, 120)), null, 'GPS trop imprécis : l\'adresse');
  assert.equal(seineWhere(SHAPE, at(48.86455, 2.31205, 5)), null, 'au bord, sur le quai : l\'adresse');
  assert.equal(seineWhere(SHAPE, at(48.8637, 2.31366, 12)), null, 'sur le pont Alexandre-III (ou dessous) : l\'adresse');
  assert.equal(seineWhere(SHAPE, at(48.8660, 2.31205, 5)), null, 'sur la rive');
  assert.equal(seineWhere(null, at(48.8637, 2.31205, 12)), null, 'pas de contour (robot pas encore passé)');
  assert.equal(seineWhere(SHAPE, at(48.8637, 2.31205, undefined)), null, 'précision inconnue');
  assert.ok(nearestBridgeM(48.8637, 2.31366) === 0);
});

test('réglage : allumé au départ (et pour une ancienne sauvegarde), éteint gardé, dans la sauvegarde', () => {
  const st = memStorage();
  assert.equal(loadState(st).seineBridges, true);
  st.setItem(KEY, JSON.stringify({ points: [] }));
  assert.equal(loadState(st).seineBridges, true, 'ancienne sauvegarde');
  saveState(st, { ...loadState(st), seineBridges: false });
  const s = loadState(st);
  assert.equal(s.seineBridges, false);
  assert.equal(readSettings(JSON.parse(exportJSON(s))).seineBridges, false);
  assert.equal(cleanSettings({}).seineBridges, true);
});

test('Autres réglages : l\'interrupteur sous « Ajouter à l\'agenda », avant le groupe Appli ; dans la recherche', () => {
  const page = app.slice(app.indexOf("if (section === 'autres') {"), app.indexOf("), { name: 'settings:autres'"));
  const g = page.indexOf("onOff('agendaBtn'");
  const s = page.indexOf("onOff('seineBridges', 'waves', 'Ponts sur la Seine'");
  const h = page.indexOf("'Appli')");
  assert.ok(g > 0 && s > g && h > s);
  assert.match(app, /\['waves', 'Ponts sur la Seine', RA,/);
});

test('Où suis-je ? : sur l\'eau, rien n\'est demandé à l\'IGN ; éteint, l\'adresse comme avant', () => {
  const w = app.slice(app.indexOf('async function openWhereAmI() {'), app.indexOf('function openSilentAlert('));
  const a = w.indexOf("const water = state.seineBridges !== false ? seineWhere(await loadSeineShape(), at) : null;");
  const r = w.indexOf('return;\n  }\n  try {\n    const r = await reverseInfo(');
  assert.ok(a > 0 && r > a, 'le retour avant l\'appel à l\'IGN');
  assert.match(w, /privacy\.textContent = 'Sur la Seine, ta position ne part pas à l\\'IGN/);
});

test('fichiers : js/ponts.js gardé hors ligne ; data/seine.json pas dans la liste (il n\'existe qu\'après le robot) ; le robot', () => {
  assert.match(sw, /'js\/ponts\.js'/);
  assert.doesNotMatch(sw, /data\/seine\.json/);
  assert.match(wf, /workflow_dispatch/);
  assert.match(wf, /BDTOPO_V3:surface_hydrographique/);
  assert.match(wf, /python3 -I tools\/maj-seine\.py \/tmp\/seine\.geojson/);
});

// ---- v699 (mes choix 1C, 2A, 3A, 4A, 5A du 3 déc.) : fiche d'un pont, filtre Ponts, « Maintenant » sur un pont ----
import { bridgeTitle, bridgeKind, bridgeVoie, bridgeAt } from '../js/ponts.js';
import { voieOrigin } from '../js/voies.js';
import { parseMerimee } from '../js/explore.js';
import { FILTER_ORDER, FILTER_KEYS } from '../js/store.js';

test('noms : sans article, avec majuscule ; Pont ou Passerelle', () => {
  assert.equal(bridgeTitle(PONTS.find((p) => p.n === 'le pont Neuf')), 'Pont Neuf');
  assert.equal(bridgeTitle(PONTS.find((p) => p.n === 'le Petit-Pont')), 'Petit-Pont');
  assert.equal(bridgeTitle(PONTS.find((p) => p.n === 'la passerelle Debilly')), 'Passerelle Debilly');
  assert.equal(bridgeKind(PONTS.find((p) => p.n === 'la passerelle Debilly')), 'Passerelle');
  assert.equal(bridgeKind(PONTS.find((p) => p.n === 'le pont Neuf')), 'Pont');
  for (const p of PONTS) assert.ok(p.w && !/^(le|la) /.test(p.w), `${p.n} : article Wikipédia`);
});

test('origine du nom (Ville de Paris) : 32 ponts sur 33 (pas le pont National)', () => {
  const voies = JSON.parse(readFileSync(new URL('../data/voies.json', import.meta.url), 'utf8'));
  const sans = PONTS.filter((p) => !voieOrigin(voies, bridgeVoie(p))).map((p) => p.n);
  assert.deepEqual(sans, ['le pont National']);
  assert.match(voieOrigin(voies, bridgeVoie(PONTS.find((p) => p.n === 'le pont Alexandre-III'))), /^Alexandre III \(1845-1894\), tsar de Russie\./);
});

test('protection : chaque référence « PA… » existe dans data/merimee.json ; « ACR… » dans data/acr.json', () => {
  const mm = parseMerimee(JSON.parse(readFileSync(new URL('../data/merimee.json', import.meta.url), 'utf8')));
  const acr = JSON.parse(readFileSync(new URL('../data/acr.json', import.meta.url), 'utf8'));
  const refs = PONTS.filter((p) => p.m);
  assert.equal(refs.length, 11);
  for (const p of refs) {
    if (p.m.startsWith('PA')) assert.ok(mm.items.get(p.m), `${p.n} : ${p.m}`);
    else assert.ok((acr.items ?? []).some((x) => x.r === p.m), `${p.n} : ${p.m}`);
  }
});

test('sur un pont : sur le tablier avec un GPS précis ; pas au bord de l\'eau, pas avec un GPS imprécis', () => {
  assert.equal(bridgeAt(48.86366, 2.31366, 8)?.n, 'le pont Alexandre-III');
  assert.equal(bridgeAt(48.86366, 2.31366, 60), null, 'GPS à 60 m');
  assert.equal(bridgeAt(48.86385, 2.31205, 8), null, 'sur l\'eau, entre deux ponts');
  assert.equal(bridgeAt(48.86366, 2.31366, undefined), null);
});

test('Filtres : « Ponts » sous Rues d\'intérêt, éteint au départ, gardé, compté ; dans Organiser les filtres', () => {
  assert.equal(FILTER_ORDER.indexOf('ponts'), FILTER_ORDER.indexOf('rues') + 1);
  assert.ok(FILTER_KEYS.includes('ponts'));
  const st = memStorage();
  assert.equal(loadState(st).showPonts, false);
  saveState(st, { ...loadState(st), showPonts: true });
  assert.equal(loadState(st).showPonts, true);
  assert.match(app, /ponts: \(\) => \(!keep\('ponts', state\.showPonts\) \? null : sw\(Boolean\(state\.showPonts\), 'bridge', 'Ponts',/);
  assert.match(app, /ponts: \['bridge', 'Ponts'\],/);
  assert.match(app, /state\.showRues, state\.showPonts, dmrOn/);
});

test('« Maintenant » : la fiche du pont après « Tu es déjà passée ici », avant « C\'est le moment » ; éteinte avec Ponts sur la Seine', () => {
  const now = app.slice(app.indexOf('function updateNow('), app.indexOf('function updateNow(') + 9000);
  const mem = now.indexOf("buzzNow(`passe:");
  const br = now.indexOf("const br = nowHidden || state.seineBridges === false || !pos ? null : bridgeAt(pos.lat, pos.lng, pos.acc);");
  const mo = now.indexOf("// « C'est le moment »");
  assert.ok(mem > 0 && br > mem && mo > br);
  assert.match(now, /el\('span', \{ class: 'now-kicker' \}, 'Ici'\)/);
  assert.match(now, /onclick = \(\) => openBridge\(br\)/);
});

test('la fiche : openSpot avec Y aller, protection, origine du nom, Wikipédia et Fiche Culture, sans photo', () => {
  const f = app.slice(app.indexOf('async function openBridge('), app.indexOf('async function openBridge(') + 3500);
  assert.match(f, /openSpot\(\{ icon: 'bridge', title, kicker,/);
  assert.match(f, /wikiPage\(p\.w\)/);
  assert.match(f, /merimeeUrl\(p\.m\)/);
  assert.doesNotMatch(f, /photo/i, 'CHARTE § 7 bis : pas de photo pour un monument');
});

test('v702 : un appui sur un pont ouvre sa fiche, de près comme de loin (avant : de loin, il zoomait)', () => {
  const d = app.slice(app.indexOf('function drawPontLayer()'), app.indexOf('function setPontLayer('));
  assert.match(d, /\.on\('click', orTrace\(\(\) => openBridge\(p\)\)\)/);
  assert.doesNotMatch(d, /setView/);
  assert.doesNotMatch(d, /touche pour zoomer/);
});
