// v621 (mon choix 28 A du 28 nov., maquette validée le 1er déc.) : Réglages → Autres réglages → Mes photos.
// Toutes les photos rangées sur le téléphone, d'où qu'elles viennent, et mes lieux sans photo. Rien ne part : tout est lu sur le téléphone.
import { isPass } from './passage.js';
import { venuePhotoIds } from './venue-photos.js';
import { distanceM, nearestOnLine } from './geo.js';

/** Les rubriques des puces, dans l'ordre. « Sorties » (photos de Mon journal) ne s'affiche que s'il y en a. */
export const PHOTO_KINDS = [['lieu', 'Lieux'], ['vu', 'Vu en passant'], ['salle', 'Salles'], ['note', 'Notes'], ['sortie', 'Sorties']];

/** Chaque photo une seule fois : { id, kind, name, pid?, venue?, outing?, at }, les plus récentes d'abord (date inconnue à la fin). */
export function photoItems(points = [], venues = [], outings = []) {
  const seen = new Set();
  const out = [];
  const add = (x) => { if (x.id && !seen.has(x.id)) { seen.add(x.id); out.push(x); } };
  for (const p of points ?? []) {
    if (!p || p.owner) continue; // les lieux d'un proche : ses photos restent les siennes
    const pass = isPass(p);
    for (const id of p.photos ?? []) add({ id, kind: pass ? 'vu' : 'lieu', name: p.name ?? '', pid: p.id, at: p.shot > 0 ? p.shot : p.created ?? 0 });
    for (const x of p.passages ?? []) if (x?.photo) add({ id: x.photo, kind: x.pass ? 'vu' : 'note', name: p.name ?? '', pid: p.id, at: x.at ?? 0 });
  }
  for (const v of venues ?? []) for (const id of venuePhotoIds(v)) add({ id, kind: 'salle', name: v.name, venue: v.name, at: v.at ?? 0 });
  for (const o of outings ?? []) if (o?.photo) add({ id: o.photo, kind: 'sortie', name: o.name ?? '', outing: o.id, at: o.at ?? 0 });
  return out.sort((a, b) => (b.at || 0) - (a.at || 0));
}

/** Mes lieux et mes rues d'intérêt sans aucune photo, du plus proche (un lieu disparu ou d'un proche n'y est pas). */
/** v640 : `have` (facultatif) = les photos présentes sur le téléphone ; une photo absente ne compte pas comme une photo. */
export function withoutPhoto(points = [], here = null, have = null) {
  const ok = (id) => Boolean(id) && (!have || have.has(id));
  const d = (p) => {
    if (!here) return null;
    const on = Array.isArray(p.line) ? nearestOnLine(p.line, here) : null;
    return on ? on.d : distanceM(here, p);
  };
  return (points ?? [])
    .filter((p) => p && !p.owner && !p.gone && !isPass(p) && !(p.photos ?? []).some(ok) && !(p.passages ?? []).some((x) => ok(x?.photo)))
    .map((p) => ({ p, d: d(p) }))
    .sort((a, b) => (a.d ?? Infinity) - (b.d ?? Infinity) || String(a.p.name).localeCompare(String(b.p.name), 'fr'));
}
