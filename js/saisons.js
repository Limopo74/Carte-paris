// v602 (mes choix 4 B, 5 A et 6 A du 1er déc.) : la rubrique « De saison » en tête de Ce week-end (v703 : ses sorties ne sont pas répétées dans leur rubrique).
// Une fête n'est proposée que dans sa période ET quand le week-end compte assez de sorties dont le TITRE nomme la fête
// (mots vérifiés dans l'agenda de la Ville le 1er déc. 2026 pour Noël ; pas la description : presque toujours hors sujet).
// Aucune date n'est affichée : les périodes ne servent qu'à ne pas chercher une fête hors de son temps.
import { easter } from './holidays.js';

const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’`]/g, "'").replace(/\s+/g, ' ');
const md = (y, m, d) => new Date(y, m - 1, d);

/** [id, nom, icône, mots du titre, période (année) → [début, fin] inclus]. */
export const SEASONS = [
  ['noel', 'Noël', 'gift', ['noel', 'saint-nicolas', 'saint nicolas', 'casse-noisette', 'casse noisette', "fetes de fin d'annee", 'sapin', 'reveillon', 'buche'],
    (y) => [md(y, 12, 1), md(y + 1, 1, 6)]],
  ['halloween', 'Halloween', 'ghost', ['halloween'], (y) => [md(y, 10, 15), md(y, 11, 1)]],
  ['paques', 'Pâques', 'egg', ['paques', 'chasse aux oeufs'], (y) => { const e = easter(y); return [new Date(e.getFullYear(), e.getMonth(), e.getDate() - 14), new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1)]; }],
  ['chinois', 'Nouvel an chinois', 'lamp-ceiling', ['nouvel an chinois', 'nouvel an lunaire'], (y) => [md(y, 1, 20), md(y, 2, 28)]],
  ['valentin', 'Saint-Valentin', 'rose', ['saint-valentin', 'saint valentin'], (y) => [md(y, 2, 1), md(y, 2, 15)]],
  ['patrimoine', 'Journées du patrimoine', 'castle', ['journees du patrimoine', 'journees europeennes du patrimoine'], (y) => [md(y, 9, 10), md(y, 9, 25)]],
  ['musique', 'Fête de la musique', 'party-popper', ['fete de la musique'], (y) => [md(y, 6, 14), md(y, 6, 22)]],
];
export const SEASON_IDS = SEASONS.map(([id]) => id);

/** Le titre nomme-t-il la fête ? Le mot entier (« noël », pas « Noëlle »), accents et majuscules confondus. */
export function seasonTitle(title, words) {
  const t = ` ${fold(title)} `;
  return words.some((w) => new RegExp(`(^|[^a-z0-9])${fold(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(t));
}

/** Les fêtes dont la période touche un de ces jours (Date), dans l'ordre de SEASONS. Noël passe le 1er janvier. */
export function seasonsAt(days) {
  return SEASONS.filter(([, , , , win]) => days.some((d) => {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return [d.getFullYear() - 1, d.getFullYear()].some((y) => { const [a, b] = win(y); return day >= a && day <= b; });
  }));
}

/** Réglages (Réglages → Autres réglages → Sorties → De saison) : fêtes éteintes, au moins `min` sorties, en montrer `show`.
 *  Rien de changé : null (rien n'est écrit). */
export const SEASON_MIN = 3;
export const SEASON_SHOW = 60;
export function cleanSeasons(o) {
  if (!o || typeof o !== 'object') return null;
  const off = Array.isArray(o.off) ? SEASON_IDS.filter((id) => o.off.includes(id)) : [];
  const min = Number.isInteger(o.min) && o.min >= 1 && o.min <= 20 ? o.min : SEASON_MIN;
  const show = Number.isInteger(o.show) && o.show >= 10 && o.show <= 200 && o.show % 10 === 0 ? o.show : SEASON_SHOW;
  return off.length || min !== SEASON_MIN || show !== SEASON_SHOW ? { ...(off.length ? { off } : {}), ...(min !== SEASON_MIN ? { min } : {}), ...(show !== SEASON_SHOW ? { show } : {}) } : null;
}
export const seasonSettings = (o) => ({ off: [], min: SEASON_MIN, show: SEASON_SHOW, ...(cleanSeasons(o) ?? {}) });

/** La rubrique de saison du week-end : la première fête allumée, dans sa période, qui a au moins `min` sorties ; sinon null. */
export function seasonGroup(items, days, settings) {
  const s = seasonSettings(settings);
  for (const [id, name, icon, words] of seasonsAt(days)) {
    if (s.off.includes(id)) continue;
    const mine = items.filter((x) => seasonTitle(x.e?.title, words));
    if (mine.length >= s.min) return { id: 'saison', season: id, name, icon, items: mine };
  }
  return null;
}
