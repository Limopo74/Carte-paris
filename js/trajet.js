// v610 (mes choix 1 A et 2 B du 28 nov.) : sur la fiche d'un lieu, la ligne de métro depuis ma station (la 1re de « Mes stations »)
// jusqu'à la station la plus proche du lieu : directe, ou avec un changement au plus, sans durée. Calculé sur le téléphone
// d'après data/stations.json (lignes de chaque station), sans envoyer ma position.
// Pas d'information plutôt qu'une information fausse : v617, les lignes 7 et 13 servent, mais jamais d'une branche à l'autre
// (js/fourches.js) ; le RER ne sert pas. Rien quand on ne sait pas.
import { distanceM } from './geo.js';
import { rideOK } from './fourches.js';

const metroLines = (s) => (Array.isArray(s?.l) ? s.l.map(String) : []);
const common = (a, b) => metroLines(a).filter((x) => metroLines(b).includes(x) && rideOK(x, a, b));
const sameStation = (a, b) => a && b && (a === b || (a.n === b.n && distanceM(a, b) < 400));

/** { direct: ['11', …] } ou { first, then, via } (le changement qui fait le moins de chemin à vol d'oiseau), ou null. */
export function metroFrom(stations, home, dest) {
  if (!home || !dest || sameStation(home, dest) || !metroLines(home).length || !metroLines(dest).length) return null;
  const direct = common(home, dest);
  if (direct.length) return { direct };
  let best = null;
  for (const c of stations) {
    if (sameStation(c, home) || sameStation(c, dest)) continue;
    const a = common(home, c);
    const b = common(c, dest);
    if (!a.length || !b.length) continue;
    const score = distanceM(home, c) + distanceM(c, dest);
    if (!best || score < best.score) best = { score, first: a[0], then: b[0], via: c.n };
  }
  return best ? { first: best.first, then: best.then, via: best.via } : null;
}

/** La petite ligne de la fiche : « Depuis Maison : ligne 11 » ou « Depuis Maison : 11 puis 4 (Châtelet) ». */
export function metroFromText(r, label) {
  if (!r) return '';
  const who = String(label ?? '').trim() || 'ta station';
  return r.direct ? `Depuis ${who} : ligne ${r.direct.join(' ou ')}` : `Depuis ${who} : ${r.first} puis ${r.then} (${r.via})`;
}
