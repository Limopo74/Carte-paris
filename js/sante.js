/* Santé dans la fiche d'arrondissement (v626, mes choix 13 C et 13 bis A du 1er déc. 2026).
   Données : Base permanente des équipements de l'Insee (data/sante-paris.json) et population municipale de l'Insee
   (data/sante-population.json), mises à jour par le robot « Santé dans les arrondissements » (tools/maj-sante.py).
   Arrondissement : nombre, taux pour 10 000 habitants, comparaison avec Paris. Quartier : le nombre seul, car l'Insee ne
   publie pas la population d'un quartier (règle « pas d'information plutôt qu'une information fausse »). */
import { compareWords } from './delinquance.js';

export const SANTE_SOURCE = 'https://www.insee.fr/fr/statistiques/8217525';
export const POPULATION_SOURCE = 'https://catalogue-donnees.insee.fr/fr/catalogue/recherche/DS_POPULATIONS_REFERENCE';
/** En dessous de ce nombre dans l'arrondissement, pas de comparaison avec Paris : 1 ou 2 lieux dans un petit arrondissement
 *  donneraient « 6 fois plus que Paris », vrai mais trompeur. Le nombre et le taux restent. */
export const COMPARE_MIN = 5;

const isCounts = (o) => o && typeof o === 'object' && Object.values(o).every((n) => Number.isInteger(n) && n >= 0);

/** Données lues : tout ou rien. Population absente ou fausse : null (les taux ne s'affichent pas, les nombres restent). */
export function cleanSante(d, pop) {
  if (!d || !Number.isInteger(d.year) || !Array.isArray(d.groups) || !isCounts(d.paris) || !d.arrs) return null;
  for (let n = 1; n <= 20; n++) {
    const a = d.arrs[n];
    if (!a || !isCounts(a.counts) || !a.quarters || Object.values(a.quarters).some((q) => typeof q?.name !== 'string' || !isCounts(q.counts))) return null;
  }
  let p = null;
  if (pop && Number.isInteger(pop.year) && pop.paris > 0 && pop.arrs) {
    const arrs = {};
    for (let n = 1; n <= 20; n++) arrs[n] = pop.arrs[n];
    const sum = Object.values(arrs).reduce((s, v) => s + (Number.isInteger(v) && v > 0 ? v : NaN), 0);
    if (sum === pop.paris) p = { year: pop.year, paris: pop.paris, arrs };
  }
  const excluded = Object.values(d.excluded ?? {}).reduce((s, v) => s + (Number.isInteger(v) && v > 0 ? v : 0), 0);
  return { year: d.year, source: typeof d.source === 'string' && d.source.startsWith('https://www.insee.fr/') ? d.source : SANTE_SOURCE,
    groups: d.groups.filter((g) => typeof g?.label === 'string' && g.types && typeof g.types === 'object'), paris: d.paris, arrs: d.arrs, excluded, pop: p };
}

const dec = (x) => (x >= 10 ? String(Math.round(x)) : x.toFixed(1).replace('.', ',').replace(/,0$/, ''));
/** « 3,2 pour 10 000 habitants » */
export const rateText = (count, residents) => `${dec(count * 10000 / residents)} pour 10 000 habitants`;

/** La ligne grise sous un nombre : arrondissement, le taux et la comparaison ; quartier, rien. */
function sub(s, arr, count, parisCount, quarter) {
  if (quarter || !s.pop) return '';
  const rate = rateText(count, s.pop.arrs[arr]);
  if (count < COMPARE_MIN) return rate;
  const words = compareWords(count / s.pop.arrs[arr], parisCount / s.pop.paris);
  return words ? `${rate} · ${words}` : rate;
}

/** Les rubriques d'un arrondissement ou d'un de ses quartiers : nombre, ligne grise, et les types présents (les absents ne sont pas listés). */
export function santeRows(s, arr, quarter = '') {
  const a = s?.arrs?.[arr];
  const area = quarter ? a?.quarters?.[quarter] : a;
  if (!area) return [];
  return s.groups.map((g) => {
    const codes = Object.keys(g.types);
    const count = codes.reduce((n, c) => n + (area.counts[c] ?? 0), 0);
    const paris = codes.reduce((n, c) => n + (s.paris[c] ?? 0), 0);
    const items = codes.filter((c) => (area.counts[c] ?? 0) > 0)
      .map((c) => ({ name: g.types[c], count: area.counts[c], sub: sub(s, arr, area.counts[c], s.paris[c] ?? 0, quarter) }))
      .sort((x, y) => y.count - x.count);
    return { label: g.label, count, sub: sub(s, arr, count, paris, quarter), items };
  }).filter((g) => g.count > 0);
}
