// v613 (mes choix 1A et 2A du 1er déc. 2026) : la flèche de la boussole se cache là où elle se trompe souvent.
// En ville, le GPS est faussé par les immeubles (20 à 50 m) et le capteur par le métal : « pas d'information plutôt
// qu'une information fausse ». L'écran garde la distance, « Tu y es », la voix et Y aller ; « Afficher la flèche »
// la remet jusqu'à la fermeture de la boussole (3A). Tout se calcule sur le téléphone : rien n'est envoyé.
import { arrAt } from './explore.js';
import { distanceToJardin } from './jardins.js';

/** Au-delà de cette précision (mètres), la flèche se cache partout, même en campagne (2A). */
export const ARROW_GPS_MAX = 30;
/** Dans un des deux bois, ou à moins de cette distance (mètres) d'un de leurs morceaux : dégagé, la flèche reste.
 *  150 m couvre les allées et les routes entre les morceaux ; mesuré sur une grille des deux bois le 1er déc. (restent cachées :
 *  les hippodromes de Longchamp et de Vincennes, ouverts mais hors des morceaux boisés). */
export const ARROW_BOIS_M = 150;

/** Les morceaux des bois de Boulogne et de Vincennes dans data/jardins.json nettoyé (cleanJardins). */
export const boisOf = (jardins) => (Array.isArray(jardins) ? jardins : [])
  .filter((j) => j?.kind === 'b' && /^bois de (boulogne|vincennes)$/i.test(String(j.name ?? '').trim()));

/**
 * Pourquoi cacher la flèche : 'gps' (position à plus de 30 m près), 'ville' (dans un arrondissement, hors des bois),
 * ou null (la montrer). Sans position : null (l'écran dit déjà « Recherche de ta position… »).
 * `arr` : data/arrondissements.json ; `bois` : boisOf(…), vide tant que le fichier n'est pas lu (la flèche reste cachée).
 */
export function arrowDoubt(pos, arr, bois) {
  if (!pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lng)) return null;
  if (Number.isFinite(pos.acc) && pos.acc > ARROW_GPS_MAX) return 'gps';
  if (!arrAt(pos.lat, pos.lng, arr)) return null;
  if ((bois ?? []).some((j) => distanceToJardin(pos, j) <= ARROW_BOIS_M)) return null;
  return 'ville';
}

/** La phrase qui remplace la flèche. */
export function arrowDoubtText(why, acc) {
  if (why === 'gps') return `Position à ${Math.round(acc)} m près : la flèche se tromperait. Suis la distance ou Y aller.`;
  return 'En ville, la flèche se trompe souvent. Suis la distance ou Y aller.';
}
