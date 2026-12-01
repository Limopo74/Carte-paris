// v611 (mon choix 11 A du 28 nov.) : « Au programme » sur la fiche de n'importe lequel de mes lieux et de mes rues d'intérêt.
// Seulement d'après l'agenda de la Ville déjà téléchargé dans la journée (rien n'est téléchargé à l'ouverture de la fiche, choix v519).
// Pas d'information plutôt qu'une information fausse : un rendez-vous n'est rattaché à mon lieu que par le nom ET la distance,
// jamais par l'un des deux seul (deux lieux du même nom ; deux salles voisines).
import { distanceM, nearestOnLine } from './geo.js';

export const PLACE_M = 150; // un lieu : même nom, à moins de 150 m
export const STREET_M = 50; // une rue : son nom dans l'adresse du rendez-vous, à moins de 50 m de son tracé
const SHORT = 8; // en dessous de 8 signes, le nom doit être exactement le même (« Café », « Le Bar » sont partout)

export const plainName = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[’`]/g, '\'').replace(/[^a-z0-9']+/g, ' ').trim();

/** Le nom de la rue sans ce que j'ai ajouté entre parenthèses ou après un tiret (« Rue des Martyrs (en haut) » → « rue des martyrs »). */
export const streetName = (name) => plainName(String(name ?? '').split(/\s[(–—-]|\s·\s|\(/)[0]);

function sameName(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  return s.length >= SHORT && ` ${l} `.includes(` ${s} `); // mot entier : « louvre » n'est pas dans « louvres »
}

/** Les rendez-vous de l'agenda chez ce lieu (ou dans cette rue), ceux qui finissent le plus tôt d'abord, sans doublon de titre. */
export function programmeFor(p, events) {
  if (!p || !Array.isArray(events) || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return [];
  let keep;
  if (Array.isArray(p.line) && p.line.length >= 2) {
    const street = streetName(p.name);
    if (street.length < 6) return [];
    keep = (e) => ` ${plainName(e.address)} `.includes(` ${street} `) && (nearestOnLine(p.line, e)?.d ?? Infinity) <= STREET_M;
  } else {
    const n = plainName(p.name);
    if (n.length < 4) return [];
    keep = (e) => sameName(plainName(e.place), n) && distanceM(p, e) <= PLACE_M;
  }
  const out = [];
  for (const e of events) {
    if (!e || !Number.isFinite(e.lat) || !Number.isFinite(e.lng) || !keep(e)) continue;
    if (!out.some((x) => x.title === e.title)) out.push(e);
  }
  return out.sort((a, b) => (a.end ?? Infinity) - (b.end ?? Infinity));
}
