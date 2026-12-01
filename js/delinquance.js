/* v470 (mes choix 1A 2A 3A du 25 nov., « uniquement visuel et comparatif ») : les vols enregistrés dans l'arrondissement où je suis,
   comparés à la moyenne de Paris, dans Où suis-je ?. Source : SSMSI (ministère de l'Intérieur), base statistique communale de la
   délinquance enregistrée, arrondissements de Paris, une fois par an (data/delinquance.json, robot : tools/maj-delinquance.py).
   Aucune donnée publique n'existe à la rue : rien de plus fin que l'arrondissement ne s'affiche. Aucune position n'est envoyée. */

/** v612 (mon choix 12 A du 28 nov., maquette validée) : quatre indicateurs, dans l'ordre de l'écran (noms courts, noms du SSMSI en commentaire).
 *  Les violences sexuelles et les violences physiques hors cadre familial sont publiées pour les 20 arrondissements (2025).
 *  « Vols avec armes » reste écarté : il n'est pas publié pour plusieurs arrondissements (secret statistique). */
export const DELINQ_KEYS = [
  ['sx', 'Violences sexuelles', 'nx'], // Violences sexuelles
  ['vp', 'Coups et violences (hors famille)', 'np'], // Violences physiques hors cadre familial
  ['vv', 'Vols violents sans arme', 'nv'],
  ['vs', 'Vols sans violence (pickpockets…)', 'ns'], // Vols sans violence contre des personnes
];

const num = (x) => (Number.isFinite(x) && x >= 0 ? x : null);
/** Le taux pour 1 000 habitants, recalculé d'après le nombre et la population quand ils sont là (les taux du fichier sont arrondis). */
const rateOf = (o, k, n) => (Number.isFinite(o?.[n]) && o[n] >= 0 && o.pop > 0 ? (o[n] / o.pop) * 1000 : num(o?.[k]));

/** Le fichier relu : { source, updated, year, paris: { sx, vp, vv, vs }, arr: { 1: { … }, … } } ; null s'il manque ou est faux.
 *  Un indicateur absent du fichier (fichier d'avant la v612) ne s'affiche pas ; il en faut au moins un pour Paris. */
export function cleanDelinq(j) {
  if (!j || typeof j !== 'object' || !Number.isInteger(j.year) || !j.paris || !Array.isArray(j.arr)) return null;
  const paris = Object.fromEntries(DELINQ_KEYS.map(([k, , n]) => [k, rateOf(j.paris, k, n) || null]));
  if (!Object.values(paris).some(Boolean)) return null;
  const arr = {};
  for (const a of j.arr) {
    if (!a || !Number.isInteger(a.n) || a.n < 1 || a.n > 20) continue;
    arr[a.n] = Object.fromEntries(DELINQ_KEYS.map(([k, , n]) => [k, rateOf(a, k, n)]));
  }
  return { source: typeof j.source === 'string' ? j.source : '', updated: typeof j.updated === 'string' ? j.updated : '', year: j.year, paris, arr };
}

const one = (x) => (x >= 10 ? String(Math.round(x)) : x.toFixed(1).replace('.', ',').replace(/,0$/, ''));
/** « 1,8 fois plus que Paris », « 2 fois moins que Paris », « Comme la moyenne de Paris » (écart de moins de 15 %). */
export function compareWords(v, paris) {
  if (!(v >= 0) || !(paris > 0)) return '';
  const r = v / paris;
  if (r >= 1.15) return `${one(r)} fois plus que Paris`;
  if (r > 0 && r <= 1 / 1.15) return `${one(1 / r)} fois moins que Paris`;
  return r > 0 ? 'Comme la moyenne de Paris' : '';
}

/** Place du rond sur la règle, en % : Paris au milieu (50), 4 fois moins au bord gauche (0), 4 fois plus au bord droit (100) ; au-delà, au bord. */
export const SCALE_MAX = 4;
export function scalePos(v, paris) {
  if (!(v > 0) || !(paris > 0)) return v === 0 && paris > 0 ? 0 : null;
  return Math.round(50 + Math.max(-50, Math.min(50, (Math.log(v / paris) / Math.log(SCALE_MAX)) * 50)));
}

/** Les lignes à dessiner pour l'arrondissement `n` : mots en gros, place du rond sur la règle, texte lu. */
export function delinqRows(d, n) {
  const a = d?.arr?.[n];
  if (!a) return [];
  return DELINQ_KEYS.map(([k, label]) => {
    const v = a[k]; const p = d.paris[k];
    if (v == null || !p) return null;
    const words = compareWords(v, p);
    const pos = scalePos(v, p);
    if (!words || pos == null) return null;
    return { key: k, label, words, pos,
      aria: `${label} : ${words}. ${one(v)} pour 1 000 habitants ici, ${one(p)} pour Paris.` };
  }).filter(Boolean);
}
