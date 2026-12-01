// v598 (mon choix 10 A du 1er déc.) : les sorties dont j'ai déjà ouvert la page ; un petit œil sur leur photo, dans Ce week-end
// et dans les listes de Sorties. Gardé sur ce téléphone seulement (localStorage), hors sauvegarde ; une sortie finie est oubliée.

export const OPENED_KEY = 'carte-paris.sorties-ouvertes';
const DAY = 86400000;
const KEEP_NO_END = 60 * DAY; // une sortie sans date de fin est oubliée 60 jours après la dernière ouverture
const MAX = 2000;

/** La clé d'une sortie : l'identifiant de l'agenda, sinon son titre et sa position (arrondie à 10 m). */
export function openedKey(e) {
  if (!e) return '';
  if (e.id) return `id:${e.id}`;
  const t = String(e.title ?? '').trim().toLowerCase();
  return t && Number.isFinite(e.lat) && Number.isFinite(e.lng) ? `t:${t}|${e.lat.toFixed(4)},${e.lng.toFixed(4)}` : '';
}
const endOf = (e) => (e?.end instanceof Date && Number.isFinite(e.end.getTime()) ? e.end.getTime() : null);

/** { clé: heure jusqu'à laquelle la garder } ; ce qui est passé ou abîmé est retiré, 2000 au plus (les plus lointaines gardées). */
export function cleanOpened(raw, now = Date.now()) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const ok = Object.entries(raw).filter(([k, v]) => typeof k === 'string' && k.length <= 200 && Number.isFinite(v) && v > now);
  ok.sort((a, b) => b[1] - a[1]);
  for (const [k, v] of ok.slice(0, MAX)) out[k] = v;
  return out;
}
export function markOpened(map, e, now = Date.now()) {
  const k = openedKey(e);
  if (!k) return map;
  const until = Math.max(endOf(e) ?? 0, now + (endOf(e) ? DAY : KEEP_NO_END));
  return cleanOpened({ ...map, [k]: until }, now);
}
export const isOpened = (map, e) => Boolean(map && openedKey(e) && map[openedKey(e)]);

export function readOpened(storage, now = Date.now()) {
  try { return cleanOpened(JSON.parse(storage.getItem(OPENED_KEY) || '{}'), now); } catch { return {}; }
}
export function writeOpened(storage, map) {
  try { storage.setItem(OPENED_KEY, JSON.stringify(map)); } catch { /* facultatif */ }
}

/** v599 (mon choix 19 A du 1er déc.) : les sorties que j'ai écartées (« Ne m'intéresse pas »), même forme { clé: jusqu'à quand } ;
 *  elles vont dans ma sauvegarde (c'est un choix à moi), jamais chez un proche. */
export const cleanEvOut = cleanOpened;
export const markOut = markOpened;
export const isOut = isOpened;
export function unmarkOut(map, e) { const k = openedKey(e); if (!k || !map?.[k]) return map ?? {}; const { [k]: _gone, ...rest } = map; return rest; }

/** v600 (mon choix 24 A du 1er déc.) : une sortie rangée par moi dans une autre rubrique, pour toutes ses dates (même titre au même lieu).
 *  { clé: { g: rubrique, u: jusqu'à quand } } ; dans ma sauvegarde, jamais chez un proche. */
const fold = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const genreKey = (e) => (e?.title ? `${fold(e.title)}|${fold(e.place)}`.slice(0, 200) : '');
export function cleanEvGenre(raw, ids, now = Date.now()) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (typeof k !== 'string' || !k || k.length > 200 || !v || !ids.includes(v.g) || !Number.isFinite(v.u) || v.u <= now) continue;
    out[k] = { g: v.g, u: v.u };
    if (Object.keys(out).length >= MAX) break;
  }
  return out;
}
export function setGenre(map, e, g, now = Date.now()) {
  const k = genreKey(e);
  if (!k) return map ?? {};
  const end = e?.end instanceof Date && Number.isFinite(e.end.getTime()) ? e.end.getTime() : 0;
  return { ...(map ?? {}), [k]: { g, u: Math.max(end, now + 365 * DAY) } };
}
export function clearGenre(map, e) { const k = genreKey(e); if (!k || !map?.[k]) return map ?? {}; const { [k]: _gone, ...rest } = map; return rest; }
export const genreFix = (map, e) => map?.[genreKey(e)]?.g ?? null;
