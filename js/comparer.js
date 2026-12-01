/* « Comparer avec les voisins » dans « Mes lieux du … » (v635, mes choix « tout conseillé » du 1er déc. 2026) :
   l'arrondissement choisi et 3 voisins, en colonnes ; les chiffres viennent des fichiers rangés dans l'appli. */

const M_LAT = 111320; // mètres par degré de latitude
/** Distance en mètres d'un point à un segment, en coordonnées [lng, lat] ramenées à plat autour de Paris. */
function toSegment(p, a, b, kx) {
  const ax = (a[0] - p[0]) * kx * M_LAT; const ay = (a[1] - p[1]) * M_LAT;
  const bx = (b[0] - p[0]) * kx * M_LAT; const by = (b[1] - p[1]) * M_LAT;
  const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
  return Math.hypot(ax + t * dx, ay + t * dy);
}

/** Longueur (m) de la limite de n qui longe chaque autre arrondissement : un point tous les 25 m le long du contour de n,
 *  compté pour le voisin dont la limite passe à moins de 40 m. Calculé sur le téléphone, une fois par arrondissement. */
export function sharedBorders(n, data, step = 25, near = 40) {
  const rings = new Map((data?.arr ?? []).map((a) => [a.n, a.rings?.[0]]).filter(([, r]) => Array.isArray(r) && r.length > 2));
  const ring = rings.get(n);
  if (!ring) return new Map();
  const kx = Math.cos((48.86 * Math.PI) / 180);
  const out = new Map();
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1]; const b = ring[i];
    const len = Math.hypot((b[0] - a[0]) * kx * M_LAT, (b[1] - a[1]) * M_LAT);
    const k = Math.max(1, Math.round(len / step));
    for (let j = 0; j < k; j++) {
      const p = [a[0] + ((b[0] - a[0]) * (j + 0.5)) / k, a[1] + ((b[1] - a[1]) * (j + 0.5)) / k];
      for (const [m, r] of rings) {
        if (m === n) continue;
        let d = Infinity;
        for (let q = 1; q < r.length && d >= near; q++) d = Math.min(d, toSegment(p, r[q - 1], r[q], kx));
        if (d < near) { out.set(m, (out.get(m) ?? 0) + len / k); break; }
      }
    }
  }
  return out;
}

const neighbourCache = new WeakMap(); // par fichier de contours lu, puis par arrondissement
/** Les k voisins de n : ceux qui le touchent (100 m de limite commune au moins), la plus longue limite commune d'abord (mon choix 2A du 1er déc.). */
export function neighbourArrs(n, data, k = 3) {
  if (!data || typeof data !== 'object') return [];
  if (!neighbourCache.has(data)) neighbourCache.set(data, new Map());
  const c = neighbourCache.get(data);
  if (!c.has(n)) c.set(n, [...sharedBorders(n, data)].filter(([, m]) => m >= 100).sort((x, y) => y[1] - x[1]).map(([m]) => m));
  return c.get(n).slice(0, k);
}

/** Une ligne s'affiche si au moins une colonne a un chiffre ; une colonne sans donnée reste vide (jamais un 0 inventé). */
export const keepRow = (values) => values.some((v) => Number.isFinite(v));
