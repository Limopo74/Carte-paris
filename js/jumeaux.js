// v619 (ma demande du 1er déc. : « Peux-tu m'enlever les doublons ? ») : la même sortie publiée deux fois dans l'agenda de la Ville,
// sous deux titres (« Concert Nous Sommes le Vent par l'harmonie… » et « Nous sommes le vent, un concert… », même théâtre, même heure).
// Les doublons exacts (même titre au même endroit) étaient déjà retirés (js/events.js, js/weekend.js).
// Deux sorties sont jumelles seulement si tout est vrai : à moins de 150 m, le même jour, à moins de 30 min d'écart (ou toutes
// deux sans heure), et au moins deux vrais mots communs dans le titre, hors nom de la salle et mots génériques. Dans le doute, les deux restent.

const NEAR_M = 150;
const GAP_MS = 30 * 60_000; // à 1 h près, deux séances qui se suivent (MPAA, 15 h et 16 h) auraient été fondues en une
// Mots trop courants pour dire que deux titres parlent de la même chose
const VIDES = new Set(('avec pour dans des les une aux sur par son ses leur leurs autour entre chez vers sans sous plus tout tous toute toutes '
  + 'concert concerts spectacle spectacles exposition expo expos atelier ateliers rencontre rencontres visite visites paris parisien parisienne '
  + 'festival soiree soirees live edition saison programme decouvrez gratuit gratuite theatre salle eglise musee galerie '
  + 'jour samedi dimanche decembre janvier novembre noel fete fetes')
  .split(' '));

const plain = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = (s) => plain(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !VIDES.has(w));

/** Les vrais mots d'un titre, sans ceux du nom de la salle. */
export function titleWords(title, place = '') {
  const room = new Set(words(place));
  return new Set(words(title).filter((w) => !room.has(w)));
}

function metres(a, b) {
  const k = Math.PI / 180;
  const x = (b.lng - a.lng) * k * Math.cos(((a.lat + b.lat) / 2) * k);
  const y = (b.lat - a.lat) * k;
  return Math.hypot(x, y) * 6_371_000;
}

/** Deux créneaux du même jour : tous deux sans heure, ou à moins de 30 min d'écart. */
const sameTime = (s, t) => (s == null && t == null) || (s != null && t != null && Math.abs(+s - +t) <= GAP_MS);

/**
 * Jumelles ? `a`, `b` : { title, place, lat, lng, starts: { jour: Date | null } } (un jour par clé).
 */
export function twins(a, b) {
  if (!Number.isFinite(a?.lat) || !Number.isFinite(b?.lat) || metres(a, b) > NEAR_M) return false;
  const days = Object.keys(a.starts ?? {}).filter((d) => d in (b.starts ?? {}));
  if (!days.length || !days.some((d) => sameTime(a.starts[d], b.starts[d]))) return false;
  const wa = titleWords(a.title, a.place);
  const wb = titleWords(b.title, [b.place, a.place].join(' '));
  let common = 0;
  for (const w of wa) if (wb.has(w) && ++common >= 2) return true;
  return false;
}

/**
 * Retire les jumelles d'une liste, en gardant la première qui a une photo (sinon la première) ; l'ordre est gardé.
 * `view(x)` donne { title, place, lat, lng, starts, cover } pour un élément. Renvoie la liste sans les jumelles.
 */
export function dropTwins(list, view) {
  const keep = [];
  const shown = [];
  for (const x of list ?? []) {
    const v = view(x);
    const i = shown.findIndex((s) => twins(s, v));
    if (i < 0) { keep.push(x); shown.push(v); continue; }
    if (!shown[i].cover && v.cover) { keep[i] = x; shown[i] = v; } // la jumelle avec une photo remplace l'autre, à sa place
  }
  return keep;
}
