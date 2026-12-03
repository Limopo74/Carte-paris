/* v697 (mes choix « tout conseillé » du 3 déc., idée claude/idee-seine-bateau.md) : sur un bateau, Où suis-je ? dit
   « Sur la Seine » et entre quels ponts, au lieu de l'adresse du quai. Tout est calculé sur le téléphone.

   Les ponts : liste tenue à la main, relue le 3 déc. 2026. Position = milieu des tronçons « hors du sol » qui portent le nom
   du pont dans le plan des rues (OpenStreetMap, ODbL, data/rues.json du 3 déc.), comparée à la position Wikidata de chaque
   pont (écart de 2 à 78 m, toujours sur le pont : ils font 40 à 350 m). Quatre ponts n'ont pas de seconde source (ni chemin
   à pied dans le plan, ni réponse de Nominatim) : le pont amont et le pont aval du périphérique, le viaduc d'Austerlitz (métro)
   et le pont Rouelle (RER) ; ils sont laissés de côté (« pas d'information plutôt qu'une information fausse ») : entre deux
   ponts de la liste, la phrase reste vraie, elle saute seulement celui qui manque.
   `arm` : '' = sur tout le fleuve ; 'n' = bras nord des îles de la Cité et Saint-Louis ; 's' = bras sud (bras de la Monnaie,
   bras de la Tournelle) ; 'x' = entre les deux îles (pont Saint-Louis : un bateau n'y passe pas, jamais cité).
   Ordre : de l'aval (ouest) vers l'amont (est). À revoir avec la tâche du 1er septembre (un nouveau pont, un nom changé).

   Le contour de l'eau : data/seine.json, fait par le robot « Contour de la Seine » (tools/maj-seine.py, IGN BD TOPO,
   Licence Ouverte). Sans ce fichier, rien ne change dans Où suis-je ?. */

export const PONTS = [
  { n: 'le pont du Garigliano', a: [48.83985, 2.26722], b: [48.83880, 2.26954], arm: '', w: 'Pont du Garigliano' },
  { n: 'le pont Mirabeau', a: [48.84708, 2.27457], b: [48.84613, 2.27684], arm: '', w: 'Pont Mirabeau', m: 'PA00086659' },
  { n: 'le pont de Grenelle', a: [48.85097, 2.27900], b: [48.84958, 2.28122], arm: '', w: 'Pont de Grenelle' },
  { n: 'le pont de Bir-Hakeim', a: [48.85663, 2.28677], b: [48.85473, 2.28842], arm: '', w: 'Pont de Bir-Hakeim', m: 'PA00086658' },
  { n: 'le pont d\'Iéna', a: [48.86036, 2.29139], b: [48.85927, 2.29278], arm: '', w: 'Pont d\'Iéna', m: 'PA00088800' },
  { n: 'la passerelle Debilly', a: [48.86312, 2.29648], b: [48.86200, 2.29738], arm: '', w: 'Passerelle Debilly', m: 'PA00088794' },
  { n: 'le pont de l\'Alma', a: [48.86411, 2.30188], b: [48.86281, 2.30161], arm: '', w: 'Pont de l\'Alma' },
  { n: 'le pont des Invalides', a: [48.86424, 2.31025], b: [48.86290, 2.31031], arm: '', w: 'Pont des Invalides' },
  { n: 'le pont Alexandre-III', a: [48.86436, 2.31385], b: [48.86297, 2.31346], arm: '', w: 'Pont Alexandre-III', m: 'PA00088798' },
  { n: 'le pont de la Concorde', a: [48.86400, 2.32005], b: [48.86275, 2.31913], arm: '', w: 'Pont de la Concorde', m: 'PA00088799' },
  { n: 'la passerelle Léopold-Sédar-Senghor', a: [48.86237, 2.32510], b: [48.86122, 2.32428], arm: '', w: 'Passerelle Léopold-Sédar-Senghor', m: 'ACR0001546' },
  { n: 'le pont Royal', a: [48.86062, 2.33042], b: [48.85962, 2.32945], arm: '', w: 'Pont Royal (Paris)', m: 'PA00086000' },
  { n: 'le pont du Carrousel', a: [48.85992, 2.33336], b: [48.85876, 2.33245], arm: '', w: 'Pont du Carrousel' },
  { n: 'le pont des Arts', a: [48.85910, 2.33790], b: [48.85781, 2.33725], arm: '', w: 'Pont des Arts', m: 'PA00085998' },
  { n: 'le pont Neuf', a: [48.85838, 2.34238], b: [48.85622, 2.34055], arm: '', w: 'Pont Neuf', m: 'PA00085999' },
  { n: 'le pont au Change', a: [48.85712, 2.34714], b: [48.85624, 2.34660], arm: 'n', w: 'Pont au Change' },
  { n: 'le pont Saint-Michel', a: [48.85430, 2.34477], b: [48.85389, 2.34432], arm: 's', w: 'Pont Saint-Michel (Paris)' },
  { n: 'le pont Notre-Dame', a: [48.85665, 2.34883], b: [48.85571, 2.34838], arm: 'n', w: 'Pont Notre-Dame' },
  { n: 'le Petit-Pont', a: [48.85348, 2.34705], b: [48.85314, 2.34686], arm: 's', w: 'Petit pont Cardinal-Lustiger' },
  { n: 'le pont au Double', a: [48.85280, 2.34843], b: [48.85235, 2.34824], arm: 's', w: 'Pont au Double' },
  { n: 'le pont d\'Arcole', a: [48.85591, 2.35077], b: [48.85514, 2.35032], arm: 'n', w: 'Pont d\'Arcole' },
  { n: 'le pont de l\'Archevêché', a: [48.85180, 2.35172], b: [48.85123, 2.35136], arm: 's', w: 'Pont de l\'Archevêché' },
  { n: 'le pont Saint-Louis', a: [48.85287, 2.35323], b: [48.85267, 2.35231], arm: 'x', w: 'Pont Saint-Louis' },
  { n: 'le pont Louis-Philippe', a: [48.85422, 2.35479], b: [48.85347, 2.35406], arm: 'n', w: 'Pont Louis-Philippe' },
  { n: 'le pont de la Tournelle', a: [48.85108, 2.35587], b: [48.85016, 2.35504], arm: 's', w: 'Pont de la Tournelle' },
  { n: 'le pont Marie', a: [48.85323, 2.35772], b: [48.85244, 2.35706], arm: 'n', w: 'Pont Marie', m: 'PA00086474' },
  { n: 'le pont de Sully', a: [48.85077, 2.36128], b: [48.84947, 2.35697], arm: '', w: 'Pont de Sully' },
  { n: 'le pont d\'Austerlitz', a: [48.84549, 2.36714], b: [48.84437, 2.36517], arm: '', w: 'Pont d\'Austerlitz' },
  { n: 'le pont Charles-de-Gaulle', a: [48.84314, 2.37023], b: [48.84203, 2.36793], arm: '', w: 'Pont Charles-de-Gaulle (Paris)' },
  { n: 'le pont de Bercy', a: [48.83852, 2.37573], b: [48.83746, 2.37376], arm: '', w: 'Pont de Bercy' },
  { n: 'la passerelle Simone-de-Beauvoir', a: [48.83611, 2.37965], b: [48.83437, 2.37645], arm: '', w: 'Passerelle Simone-de-Beauvoir' },
  { n: 'le pont de Tolbiac', a: [48.83349, 2.38206], b: [48.83238, 2.38006], arm: '', w: 'Pont de Tolbiac' },
  { n: 'le pont National', a: [48.82852, 2.38836], b: [48.82729, 2.38540], arm: '', w: 'Pont National (Paris)' },
];

// `a` et `b` : les deux bouts du pont (a au nord), d'après le plan des rues ; le milieu sert à les ranger le long du fleuve.
for (const p of PONTS) { p.lat = (p.a[0] + p.b[0]) / 2; p.lng = (p.a[1] + p.b[1]) / 2; }

/* Les quatre traversées sans nom dans la liste (position Wikidata seule, rayon large) : elles ne sont jamais citées, elles
   servent seulement à ne pas dire « Sur la Seine » à qui est dessus (métro, RER, voiture). */
export const OTHER_CROSSINGS = [
  { n: 'pont amont du périphérique', lat: 48.826389, lng: 2.389167, r: 150 }, // Wikidata Q1196669
  { n: 'viaduc d\'Austerlitz (métro 5)', lat: 48.843611, lng: 2.367778, r: 120 }, // Q2271703
  { n: 'pont Rouelle (RER C)', lat: 48.85227, lng: 2.28306, r: 150 }, // Q2307584
  { n: 'pont aval du périphérique', lat: 48.835, lng: 2.263889, r: 150 }, // Q2073282
];
export const BRIDGE_HALF_M = 20; // moitié de la largeur d'un pont, trottoirs compris (le pont Alexandre-III fait 40 m)

// L'axe des îles (Cité puis Saint-Louis), d'ouest en est, entre le pont Neuf et le pont de Sully : il sépare les deux bras.
const ISLAND_AXIS = [[48.85560, 2.34500], [48.85420, 2.34950], [48.85250, 2.35270], [48.85150, 2.35600]];

const M = 111195; // mètres par degré de latitude
const LAT0 = 48.85;
const KX = M * Math.cos((LAT0 * Math.PI) / 180);
const xy = ([lat, lng]) => [lng * KX, lat * M];

// La ligne du milieu du fleuve, d'ouest en est : les ponts qui traversent tout le fleuve, et l'axe des îles.
const MAIN = PONTS.filter((p) => p.arm === '');
const iNeuf = MAIN.findIndex((p) => p.n === 'le pont Neuf');
export const AXIS = [...MAIN.slice(0, iNeuf + 1).map((p) => [p.lat, p.lng]), ...ISLAND_AXIS, ...MAIN.slice(iNeuf + 1).map((p) => [p.lat, p.lng])].map(xy);

/** Projection sur la ligne du milieu : `s` = mètres depuis le premier pont (aval), `side` > 0 = à gauche en remontant (nord), `d` = écart en mètres. */
export function onAxis(lat, lng, axis = AXIS) {
  const [px, py] = xy([lat, lng]);
  let best = null; let s0 = 0;
  for (let i = 0; i < axis.length - 1; i++) {
    const [ax, ay] = axis[i]; const [bx, by] = axis[i + 1];
    const dx = bx - ax; const dy = by - ay; const L = Math.hypot(dx, dy);
    const raw = ((px - ax) * dx + (py - ay) * dy) / (L * L); // avant le premier pont ou après le dernier : hors de la ligne, pas rabattu sur le bout
    const t = Math.max(i === 0 ? -Infinity : 0, Math.min(i === axis.length - 2 ? Infinity : 1, raw));
    const qx = ax + t * dx; const qy = ay + t * dy; const d = Math.hypot(px - qx, py - qy);
    if (!best || d < best.d) best = { d, s: s0 + t * L, side: Math.sign(dx * (py - ay) - dy * (px - ax)) };
    s0 += L;
  }
  return best;
}

const CH = PONTS.map((p) => ({ ...p, s: onAxis(p.lat, p.lng).s }));
const sOf = (n) => CH.find((p) => p.n === n).s;
const ISLANDS = [sOf('le pont Neuf'), sOf('le pont de Sully')];

/** Les deux ponts qui encadrent le point, ou null (avant le premier ou après le dernier de la liste). */
export function bridgesAround(lat, lng) {
  const a = onAxis(lat, lng);
  if (!a) return null;
  const inIslands = a.s > ISLANDS[0] && a.s < ISLANDS[1];
  const arm = inIslands ? (a.side > 0 ? 'n' : 's') : '';
  const list = CH.filter((p) => p.arm === '' || (inIslands && p.arm === arm)).sort((x, y) => x.s - y.s);
  let before = null; let after = null;
  for (const p of list) { if (p.s <= a.s) before = p; else if (!after) after = p; }
  return before && after ? [before.n, after.n] : null;
}

/* ---- Le contour de l'eau (data/seine.json : { zones: [[anneau extérieur, trous…]…] }, anneaux en [lat, lng]) ---- */

/** Lit data/seine.json ; null s'il est absent ou mal formé. */
export function readSeineShape(json) {
  const z = json?.zones;
  if (!Array.isArray(z) || !z.length) return null;
  const zones = z.filter((p) => Array.isArray(p) && p.length && p.every((r) => Array.isArray(r) && r.length >= 3)).map((p) => p.map((r) => r.map(xy)));
  return zones.length ? { zones, updated: String(json.updated ?? '') } : null;
}

function inRing(px, py, r) {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i]; const [xj, yj] = r[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function edgeDist(px, py, r) {
  let d = Infinity;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[j]; const [bx, by] = r[i]; const dx = bx - ax; const dy = by - ay; const L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
    d = Math.min(d, Math.hypot(px - ax - t * dx, py - ay - t * dy));
  }
  return d;
}

/** Combien de mètres le point est dans l'eau (distance au bord le plus proche) ; -1 s'il n'est pas sur l'eau. */
export function depthInWater(shape, lat, lng) {
  if (!shape) return -1;
  const [px, py] = xy([lat, lng]);
  for (const [outer, ...holes] of shape.zones) {
    if (!inRing(px, py, outer) || holes.some((h) => inRing(px, py, h))) continue;
    return Math.min(edgeDist(px, py, outer), ...holes.map((h) => edgeDist(px, py, h)));
  }
  return -1;
}

export const WATER_MIN_M = 10;

/* ---- v699 (mes choix 1C, 2A, 3A, 4A, 5A du 3 déc.) : la fiche d'un pont, le filtre Ponts, « Maintenant » sur un pont ----
   `w` : le titre de son article Wikipédia (sitelink frwiki de Wikidata, relevé le 3 déc. 2026) ; `m` : sa référence au
   ministère de la Culture (Wikidata P380 : Mérimée « PA… », lue dans data/merimee.json ; « ACR… » : Architecture contemporaine
   remarquable, lue dans data/acr.json). L'origine du nom : data/voies.json (Ville de Paris), sous le nom de la voie. */

/** « Pont Neuf », « Passerelle Debilly », « Petit-Pont » : le nom sans son article, avec sa majuscule. */
export const bridgeTitle = (p) => { const t = p.n.replace(/^(le|la) /, ''); return t.charAt(0).toUpperCase() + t.slice(1); };
/** « Pont » ou « Passerelle » (le surtitre de la fiche). */
export const bridgeKind = (p) => (/passerelle/i.test(p.n) ? 'Passerelle' : 'Pont');
/** Le nom de la voie dans data/voies.json (la Ville écrit deux ponts sous un nom plus long). */
const VOIE = { 'le pont de Grenelle': 'Pont de Grenelle - Cadets de Saumur', 'le Petit-Pont': 'Petit-Pont - Cardinal Lustiger' };
export const bridgeVoie = (p) => VOIE[p.n] ?? p.w.replace(/ \(Paris\)$/, '');

export const ON_BRIDGE_ACC_M = 30;
/** Le pont sous mes pieds (ou au-dessus du bateau) : le point à moins de 20 m de son tablier, GPS précis à 30 m ; sinon null. */
export function bridgeAt(lat, lng, acc) {
  if (!(acc >= 0) || acc > ON_BRIDGE_ACC_M) return null;
  const [px, py] = xy([lat, lng]);
  let best = null;
  for (const p of PONTS) {
    const [ax, ay] = xy(p.a); const [bx, by] = xy(p.b); const dx = bx - ax; const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(px - ax - t * dx, py - ay - t * dy);
    if (d <= BRIDGE_HALF_M && (!best || d < best.d)) best = { p, d };
  }
  return best?.p ?? null;
}

/** Distance en mètres du point au pont le plus proche (son tablier : le trait entre ses deux bouts, ou le cercle d'une traversée sans nom). */
export function nearestBridgeM(lat, lng) {
  const [px, py] = xy([lat, lng]);
  let d = Infinity;
  for (const p of PONTS) {
    const [ax, ay] = xy(p.a); const [bx, by] = xy(p.b); const dx = bx - ax; const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    d = Math.min(d, Math.hypot(px - ax - t * dx, py - ay - t * dy) - BRIDGE_HALF_M);
  }
  for (const o of OTHER_CROSSINGS) { const [ox, oy] = xy([o.lat, o.lng]); d = Math.min(d, Math.hypot(px - ox, py - oy) - o.r); }
  return Math.max(0, d);
}

/** Ce qu'Où suis-je ? affiche sur l'eau : null quand ce n'est pas sûr. Le cercle de précision du GPS doit tenir
    entièrement sur l'eau (et au moins 10 m du bord) et ne toucher aucun pont : un quai, une berge, un pont, le métro
    sur un viaduc ne disent jamais « Sur la Seine ». Sous un pont, en bateau, l'adresse revient le temps de passer. */
export function seineWhere(shape, at) {
  if (!shape || !at || !(at.acc >= 0)) return null;
  const need = Math.max(at.acc, WATER_MIN_M);
  const depth = depthInWater(shape, at.lat, at.lng);
  if (depth < need || nearestBridgeM(at.lat, at.lng) < need) return null;
  const b = bridgesAround(at.lat, at.lng);
  return { title: 'Sur la Seine', sub: b ? `Entre ${b[0]} et ${b[1]}` : '' };
}
