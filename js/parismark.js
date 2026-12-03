// v713 (mon choix B du 3 déc. 2026) : sur la photo d'une sortie de Ce week-end, une silhouette transparente de Paris
// avec l'arrondissement de la sortie en plein. Les contours sont ceux de data/arrondissements.json (Paris Data), déjà
// dans l'appli ; l'arrondissement se calcule sur le téléphone d'après la position de la sortie (le même que « 10e »
// écrit sous la photo). Hors de Paris, ou contours pas encore lus : pas de silhouette (pas d'information plutôt qu'une fausse).

const K = Math.cos((48.86 * Math.PI) / 180); // un degré de longitude, à la latitude de Paris
const W = 100; // largeur du viewBox ; la hauteur suit la forme de Paris

const shapes = new WeakMap(); // un calcul par fichier de contours

/** Les 20 tracés SVG (viewBox 0 0 100 h), calculés une fois par fichier ; null si le fichier n'est pas lisible. */
export function parisShapes(data) {
  const arr = Array.isArray(data?.arr) ? data.arr.filter((a) => Number.isInteger(a?.n) && Array.isArray(a.rings) && a.rings.length) : [];
  if (arr.length !== 20) return null;
  if (shapes.has(data)) return shapes.get(data);
  const pts = arr.flatMap((a) => a.rings.flat()).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (!pts.length) return null;
  const lo0 = Math.min(...pts.map((p) => p[0])); const lo1 = Math.max(...pts.map((p) => p[0]));
  const la0 = Math.min(...pts.map((p) => p[1])); const la1 = Math.max(...pts.map((p) => p[1]));
  const s = W / ((lo1 - lo0) * K);
  const h = Math.round((la1 - la0) * s * 10) / 10;
  const r1 = (v) => Math.round(v * 10) / 10;
  const paths = arr.map((a) => ({
    n: a.n,
    d: a.rings.map((ring) => `M${ring.map((p) => `${r1((p[0] - lo0) * K * s)},${r1((la1 - p[1]) * s)}`).join('L')}Z`).join(''),
  }));
  const out = { w: W, h, paths };
  shapes.set(data, out);
  return out;
}

/** La silhouette pour l'arrondissement n (1 à 20) : { w, h, paths: [{ d, on }] } ; null hors de Paris ou sans contours. */
export function parisMark(data, n) {
  if (!Number.isInteger(n) || n < 1 || n > 20) return null;
  const sh = parisShapes(data);
  if (!sh || !sh.paths.some((p) => p.n === n)) return null;
  return { w: sh.w, h: sh.h, paths: sh.paths.map((p) => ({ d: p.d, on: p.n === n })) };
}

/** L'arrondissement à dessiner : celui de la position, seulement s'il est d'accord avec le code postal de l'agenda quand il y en a un
 *  (le « 9e » écrit sous la photo vient du code postal) ; sinon null : deux arrondissements différents, on ne montre rien. */
export function markArr(posArr, zip) {
  if (!Number.isInteger(posArr)) return null;
  const m = /^75(?:0(0[1-9]|1\d|20)|116)$/.exec(String(zip ?? '').trim());
  if (!m) return String(zip ?? '').trim() ? null : posArr; // un code postal hors de Paris : rien ; pas de code : la position
  return (m[1] ? Number(m[1]) : 16) === posArr ? posArr : null;
}
