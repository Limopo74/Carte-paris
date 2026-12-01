// v645 (mes choix « tout conseillé » du 1er déc. 2026) : « Chiffres dans le coin », en bas à gauche de la carte (au-dessus du rond des fonds), éteint au départ.
// Chacun avec son signe, toujours le même :
//  - « z16 » : le niveau de zoom de la carte, à tous les zooms, en premier (v653, ma demande du 1er déc. : « mets le niveau de zoom
//    avec les chiffres ») ; écrit, sans icône (la loupe veut déjà dire « Zoome pour voir ») ;
//  - move-horizontal : la largeur de l'écran, en minutes à pied, de près seulement (zoom 15 et plus) ;
//  - move-vertical : l'altitude du sol là où je suis, de plus près (zoom 16 et plus ; v648, mon choix A du 1er déc.), celle de
//    Météo et air (v406 : plan des rues avec ses altitudes de l'IGN, position de moins de 10 min à 25 m près, arrondie à 5 m) ;
//  - house : le temps pour rentrer chez moi à pied depuis ma position (Réglages → Chez moi), à tous les zooms.
// Minutes comptées comme partout dans l'appli : ligne droite × 1,3, à ma vitesse de marche (Mon pas).
// « Pas d'information plutôt qu'une information fausse » : rien sans position récente et précise, rien chez moi,
// rien au-delà de 3 h de marche. Tout se calcule sur le téléphone : ma position n'est envoyée nulle part.
import { distanceM, walkMinutes, durText } from './geo.js';
import { awayFromHome } from './chezmoi.js';

/** La largeur de l'écran s'affiche à partir de ce zoom (quartier, rue). */
export const COIN_WIDTH_ZOOM = 15;
/** L'altitude s'affiche à partir de ce zoom (la rue). */
export const COIN_ALT_ZOOM = 16;
/** Une position plus vieille que ça ne sert plus (comme l'altitude de Météo et air, v406). */
export const COIN_FIX_MAX_AGE = 10 * 60 * 1000;
/** Une position moins précise que ça ne sert pas. */
export const COIN_FIX_MAX_ACC = 150;
/** Au-delà de 3 h de marche, rentrer à pied ne veut plus rien dire (comme « à 385 km » de walkLabel). */
export const COIN_HOME_MAX_MIN = 180;

/** Minutes à pied pour traverser l'écran (bords ouest et est à la latitude du centre), ou null de loin. */
export function widthMinutes(zoom, center, west, east) {
  if (!(zoom >= COIN_WIDTH_ZOOM) || !center || !Number.isFinite(center.lat) || !Number.isFinite(west) || !Number.isFinite(east) || east <= west) return null;
  return walkMinutes(distanceM({ lat: center.lat, lng: west }, { lat: center.lat, lng: east }));
}

/** Minutes à pied jusqu'à chez moi depuis ma position, ou null (pas d'adresse, position vieille ou imprécise, déjà chez moi, trop loin). */
export function homeMinutes(fix, home, now = Date.now()) {
  if (!home || !fix || !Number.isFinite(fix.lat) || !Number.isFinite(fix.lng) || !Number.isFinite(fix.time)) return null;
  if (now - fix.time > COIN_FIX_MAX_AGE || now < fix.time - 60000) return null;
  if (!(fix.acc <= COIN_FIX_MAX_ACC)) return null;
  if (!awayFromHome(fix, home)) return null; // chez moi ou presque : rien à dire
  const min = walkMinutes(distanceM(fix, home));
  return min > COIN_HOME_MAX_MIN ? null : min;
}

/** Ce que montre le coin : liste de { icon, text, say } (0, 1 ou 2 morceaux) ; `say` : la phrase de l'appui. */
export function coinParts({ on, zoom, center, west, east, fix, home, alt = null, now = Date.now() }) {
  if (!on) return [];
  const out = [];
  if (Number.isFinite(zoom)) { const z = Math.round(zoom); out.push({ icon: null, text: `z${z}`, say: `Niveau de zoom de la carte : ${z}` }); }
  const w = widthMinutes(zoom, center, west, east);
  if (w !== null) out.push({ icon: 'move-horizontal', text: durText(w), say: `Largeur de l'écran : ${durText(w)} à pied` });
  if (zoom >= COIN_ALT_ZOOM && Number.isFinite(alt)) out.push({ icon: 'move-vertical', text: `${alt} m`, say: `Altitude du sol ici : environ ${alt} m` });
  const h = homeMinutes(fix, home, now);
  if (h !== null) out.push({ icon: 'house', text: durText(h), say: `Chez toi : ${durText(h)} à pied` });
  return out;
}
