// v714 (mes choix 3A et 7A du 3 déc. 2026, claude/idee-connaitre-paris.md) : « Ce coin, autrefois », tout en bas d'Où suis-je ?.
// Deux fichiers du robot, lus sur le téléphone ; rien n'est envoyé. Chaque ligne ne s'affiche que si sa source est sûre.
// - data/stations-noms.json : la voie qui a donné son nom à la station (Wikidata) ; la phrase est toujours celle de la Ville
//   (data/voies.json) : sans origine connue de la voie, rien.
// - data/epoques.json : la période de construction des immeubles autour (Apur), seulement là où une période fait 60 % au moins
//   des bâtiments datés d'environ 75 m autour (tools/maj-epoques.py). Jamais l'époque d'un immeuble pris seul.
import { voieOrigin } from './voies.js';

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
