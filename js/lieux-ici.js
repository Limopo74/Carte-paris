// v711 (mon choix A du 3 déc.) : une catégorie, Favoris ou un filtre choisi alors que la carte montre un autre endroit :
// aucune de mes gouttes affichées n'est dans le cadre. L'étiquette sous la barre du haut le dit ; un appui place la carte
// sur ces lieux. La carte ne bouge jamais toute seule (règle des filtres). Tout se calcule sur le téléphone.
import { lineInBox } from './rues-calque.js';

const inBox = (p, box) => p.lat >= box.s && p.lat <= box.n && p.lng >= box.w && p.lng <= box.e;
const placed = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng);

/**
 * L'étiquette « Aucun lieu ici · Voir les N » : un choix est fait (`chosen`), des lieux sont affichés, aucun dans le cadre
 * { s, w, n, e }. Une goutte cachée sous la barre ou la feuille compte comme « ici » : l'étiquette ne dit jamais « aucun » à tort.
 * Sans lieu affiché, rien : le message « Aucun lieu avec ces filtres » le dit déjà. N : les gouttes que l'appui montrera.
 */
export function lieuxNote(points, chosen, box) {
  if (!chosen || !box) return null;
  const pts = (points ?? []).filter(placed);
  if (!pts.length || pts.some((p) => inBox(p, box) || lineInBox(p.line, box))) return null;
  return { text: pts.length === 1 ? 'Aucun lieu ici · Voir le lieu' : `Aucun lieu ici · Voir les ${pts.length}`, act: 'lieux' };
}

/** Les coins à cadrer pour montrer ces lieux : chaque goutte, et le tracé d'une rue d'intérêt. */
export function lieuxCorners(points) {
  return (points ?? []).filter(placed).flatMap((p) => [[p.lat, p.lng], ...(Array.isArray(p.line) ? p.line : [])]);
}
