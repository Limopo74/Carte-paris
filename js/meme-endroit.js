// v671 (mes choix du 2 déc. : 1A 2B 3A 4A 5A 6A) : plusieurs photos prises en passant au même endroit (la vitrine de Noël, année après année).
// Après la photo, l'appli propose de la mettre « avec » une photo déjà prise à moins de 30 m ; je peux dire « Photo à part ».
// Les photos d'un même endroit partagent `spot`. Chacune garde son point, sa date et sa catégorie (une date par point : les réunir
// dans un seul point perdrait celle des autres). Sur la carte, seule la plus récente est dessinée, avec leur nombre ; sur sa fiche,
// les autres en petit sous « Déjà photographié ici ». Tout se calcule sur le téléphone, rien ne part.
import { distanceM } from './geo.js';
import { isPass } from './passage.js';

/** Distance en dessous de laquelle une photo d'avant est proposée (2B : le GPS se trompe souvent de 10 à 30 m dans les rues). */
export const SPOT_M = 30;

const SPOT_RE = /^[\w-]{1,64}$/;
export const cleanSpot = (x) => (typeof x === 'string' && SPOT_RE.test(x) ? x : '');

/** Une de mes photos prises en passant (pas celle d'un proche, au moins une photo). */
export const isSeenPhoto = (p) => Boolean(p) && isPass(p) && !p.owner && (p.photos?.length ?? 0) > 0;

/** La date d'une photo : sa prise de vue (galerie) sinon son ajout ; 0 = inconnue (rangée en dernier). */
export const spotTime = (p) => (p.shot > 0 ? p.shot : p.shot === 0 ? 0 : p.created ?? 0);

/** La photo prise en passant la plus proche de `at`, à moins de SPOT_M, autre que `exceptId` ; null sinon. Avec sa distance. */
export function nearestSeen(points, at, exceptId = null) {
  if (!at || !Number.isFinite(at.lat) || !Number.isFinite(at.lng)) return null;
  let best = null;
  for (const p of points) {
    if (p.id === exceptId || !isSeenPhoto(p)) continue;
    const m = distanceM(at, p);
    if (m > SPOT_M || (best && m >= best.m)) continue;
    // v726 (mon choix 1A du 4 déc.) : « Avec elle » seulement si la nouvelle photo est à moins de 30 m de toutes celles de l'endroit,
    // pas de proche en proche (une photo tous les 25 m reliait toute une rue)
    const s = cleanSpot(p.spot);
    if (s && points.some((q) => q.spot === s && q.id !== exceptId && isSeenPhoto(q) && distanceM(at, q) > SPOT_M)) continue;
    best = { p, m };
  }
  return best;
}

/** Les photos du même endroit que `p` (elle comprise), de la plus récente à la plus ancienne. */
export function spotMembers(points, p) {
  const s = cleanSpot(p?.spot);
  if (!s) return p ? [p] : [];
  return points.filter((q) => q.spot === s && isSeenPhoto(q)).sort((a, b) => spotTime(b) - spotTime(a));
}

/** Les autres photos du même endroit que `p`, de la plus récente à la plus ancienne. */
export const spotOthers = (points, p) => spotMembers(points, p).filter((q) => q.id !== p.id);

/** Relier la nouvelle photo `np` à `near` : elles prennent le même `spot` (celui de `near` s'il en a un, sinon son id). */
export function joinSpot(np, near) {
  const s = cleanSpot(near.spot) || near.id;
  near.spot = s;
  np.spot = s;
  return s;
}

/** Pour la carte : { hide, count }. `hide` = les photos d'un endroit qui ne sont pas la plus récente (pas dessinées) ;
 *  `count` = id de la photo dessinée → nombre de photos qu'elle représente (2 et plus). Une photo disparue ou recouverte reste seule.
 *  v724 : `points` = ce que la carte dessine (filtres compris) : une photo cachée par un filtre n'emporte plus celles de l'endroit.
 *  Seules les photos à moins de SPOT_M de la photo dessinée se cachent derrière elle : « Avec elle » de proche en proche
 *  (une photo tous les 25 m le long d'une rue) avait relié tout un trajet sous un seul rond. */
export function spotMap(points) {
  const groups = new Map();
  for (const p of points) {
    const s = cleanSpot(p.spot);
    if (!s || !isSeenPhoto(p) || p.gone) continue;
    if (!groups.has(s)) groups.set(s, []);
    groups.get(s).push(p);
  }
  const hide = new Set();
  const count = new Map();
  for (const list of groups.values()) {
    list.sort((a, b) => spotTime(b) - spotTime(a));
    let rest = list;
    while (rest.length > 1) {
      const [top, ...others] = rest;
      const near = others.filter((q) => distanceM(top, q) <= SPOT_M);
      if (near.length) { count.set(top.id, near.length + 1); for (const q of near) hide.add(q.id); }
      rest = others.filter((q) => !hide.has(q.id));
    }
  }
  return { hide, count };
}

/** Le titre de la rubrique de la fiche : « Déjà photographié ici » si les autres sont toutes plus anciennes, sinon « Au même endroit ». */
export const spotTitle = (p, others) => (others.every((q) => spotTime(q) <= spotTime(p)) ? 'Déjà photographié ici' : 'Au même endroit');

/** L'année d'une photo, pour sa vignette ; '' si la date est inconnue. */
export const spotYear = (p) => (spotTime(p) > 0 ? String(new Date(spotTime(p)).getFullYear()) : '');
