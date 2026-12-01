// v593 (mon choix 27 A du 1er déc.) : mes 5 dernières recherches, montrées sous le champ vide de la loupe et de « Nom ou adresse ».
// Gardées sur ce téléphone seulement (localStorage), sans ma position ; ni dans la sauvegarde ni chez un proche.

export const RECENT_KEY = 'carte-paris.recherches';
export const RECENT_MAX = 5;

const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Ce qui est gardé : des textes de 3 à 80 signes, sans doublon (accents et majuscules confondus), 5 au plus. */
export function cleanRecent(raw) {
  const out = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    if (typeof x !== 'string') continue;
    const q = x.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (q.length < 3 || out.some((y) => fold(y) === fold(q))) continue;
    out.push(q);
    if (out.length >= RECENT_MAX) break;
  }
  return out;
}

/** Une recherche refaite remonte en tête, sans doublon ; la plus ancienne part au-delà de 5. */
export function addRecent(list, q) {
  const t = String(q ?? '').replace(/\s+/g, ' ').trim();
  if (t.length < 3) return cleanRecent(list);
  return cleanRecent([t, ...cleanRecent(list).filter((x) => fold(x) !== fold(t))]);
}

export function readRecent(storage) {
  try { return cleanRecent(JSON.parse(storage.getItem(RECENT_KEY) || '[]')); } catch { return []; }
}
export function writeRecent(storage, list) {
  try { if (list.length) storage.setItem(RECENT_KEY, JSON.stringify(cleanRecent(list))); else storage.removeItem(RECENT_KEY); } catch { /* rien */ }
}
