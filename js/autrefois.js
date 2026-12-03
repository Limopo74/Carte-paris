// v714 (mes choix 3A et 7A du 3 déc. 2026, claude/idee-connaitre-paris.md) : « Ce coin, autrefois », tout en bas d'Où suis-je ?.
// Deux fichiers du robot, lus sur le téléphone ; rien n'est envoyé. Chaque ligne ne s'affiche que si sa source est sûre.
// - data/stations-noms.json : la voie qui a donné son nom à la station (Wikidata) ; la phrase est toujours celle de la Ville
//   (data/voies.json) : sans origine connue de la voie, rien.
// - data/epoques.json : la période de construction des immeubles autour (Apur), seulement là où une période fait 60 % au moins
//   des bâtiments datés d'environ 75 m autour (tools/maj-epoques.py). Jamais l'époque d'un immeuble pris seul.
import { voieOrigin } from './voies.js';
import { distanceM } from './geo.js';

/** La même clé que tools/maj-stations-noms.py : sans accents, minuscules, tirets et tirets longs réunis en espaces. */
export const stationKey = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[’`´]/g, '\'').replace(/[\s\-‐‑–—]+/g, ' ').trim();

/** Les voies (deux au plus) qui ont donné son nom à la station, avec l'origine écrite par la Ville : [{ voie, orig }]. */
export function stationNames(namesJson, voiesJson, station) {
  const list = namesJson?.s?.[stationKey(station)];
  if (!Array.isArray(list)) return [];
  return list.map((voie) => ({ voie: String(voie), orig: voieOrigin(voiesJson, voie) })).filter((x) => x.orig).slice(0, 2);
}

/** Les mots de la période des immeubles autour de ce point (« entre 1851 et 1914 »), ou '' (pas net, pas de fichier, hors Paris). */
export function epoqueAt(json, lat, lng) {
  const g = json?.grid;
  if (!Array.isArray(g) || g.length !== 4 || !json.c || !json.p || !Number.isFinite(lat) || !Number.isFinite(lng)) return '';
  const [lat0, lng0, dlat, dlng] = g;
  const k = `${Math.floor((lat - lat0) / dlat)}_${Math.floor((lng - lng0) / dlng)}`;
  const c = json.c[k];
  const words = c == null ? '' : json.p[String(c)];
  return typeof words === 'string' ? words : '';
}

/* v717 (mes choix 3A du 3 déc. 2026 : robot, toutes les crues) : le repère de crue le plus proche, à 150 m au plus.
 * data/reperes-crue.json (plateforme nationale des repères de crues) : r = [[lat, lng, année, nature, description]].
 * Jamais la hauteur de l'eau. Les autres crues marquées au même endroit (même description, à 20 m) sont réunies. */
const dM = (a1, g1, a2, g2) => distanceM({ lat: a1, lng: g1 }, { lat: a2, lng: g2 });
export function crueNear(json, lat, lng, maxM = 150) {
  const list = json?.r;
  if (!Array.isArray(list) || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  let best = null;
  for (const e of list) {
    if (!Array.isArray(e) || !Number.isFinite(e[0]) || !Number.isFinite(e[1]) || !Number.isInteger(e[2]) || typeof e[4] !== 'string' || !e[4]) continue;
    const d = dM(lat, lng, e[0], e[1]);
    if (d <= maxM && (!best || d < best.d)) best = { e, d };
  }
  if (!best) return null;
  const [la, lo, , nature, desc] = best.e;
  const years = [...new Set(list.filter((e) => Array.isArray(e) && e[4] === desc && dM(la, lo, e[0], e[1]) <= 20).map((e) => e[2]))].sort((a, b) => a - b);
  return { years, nature: years.length === 1 && typeof nature === 'string' ? nature : '', desc, d: best.d };
}

/** La phrase : « Plaque de la crue de 1910, à 80 m : quai aux Fleurs… » ; plusieurs crues : « Repères des crues de 1910 et 1955… ». */
export function crueText(c) {
  if (!c?.years?.length) return '';
  const ys = c.years.length === 1 ? String(c.years[0]) : `${c.years.slice(0, -1).join(', ')} et ${c.years.at(-1)}`;
  const what = c.years.length > 1 ? `Repères des crues de ${ys}` : `${c.nature || 'Repère'} de la crue de ${ys}`;
  const where = c.d < 20 ? 'à moins de 20 m' : `à ${Math.round(c.d / 10) * 10} m`;
  return `${what}, ${where} : ${c.desc}.`;
}
