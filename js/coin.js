// v645 (mes choix « tout conseillé » du 1er déc. 2026) : « Chiffres dans le coin », en bas à gauche de la carte (au-dessus du rond des fonds), éteint au départ.
// Chacun avec son signe, toujours le même :
//  - « z16 » : le niveau de zoom de la carte, à tous les zooms, en premier (v653, ma demande du 1er déc. : « mets le niveau de zoom
//    avec les chiffres ») ; écrit, sans icône (la loupe veut déjà dire « Zoome pour voir ») ;
//  - move-horizontal : la largeur de l'écran, en minutes à pied, de près seulement (zoom 15 et plus) ;
//  - move-vertical : l'altitude du sol là où je suis, de plus près (zoom 16 et plus ; v648, mon choix A du 1er déc.), celle de
//    Météo et air (v406 : plan des rues avec ses altitudes de l'IGN, position de moins de 10 min à 25 m près, arrondie à 5 m) ;
//  - house : le temps pour rentrer chez moi à pied depuis ma position (Réglages → Chez moi), à tous les zooms ;
//  - circle-dot : le temps à pied de ma position au centre de l'écran, marqué du même rond (v656, mes choix du 2 déc. :
//    « Radius ruler » d'OsmAnd), seulement quand la carte n'est plus sur moi.
// v656 (« permets de régler les chiffres dans Réglages ») : chaque chiffre a son interrupteur (Réglages → Autres réglages →
// Chiffres dans le coin) ; le zoom est éteint au départ (mon choix 2 B : c'est un chiffre de développeur).
// Minutes comptées comme partout dans l'appli : ligne droite × 1,3, à ma vitesse de marche (Mon pas).
// « Pas d'information plutôt qu'une information fausse » : rien sans position récente et précise, rien chez moi,
// rien au-delà de 3 h de marche. Tout se calcule sur le téléphone : ma position n'est envoyée nulle part.
import { distanceM, walkMinutes, durText } from './geo.js';
import { awayFromHome } from './chezmoi.js';

/** Les chiffres réglables, dans l'ordre du coin : zoom, largeur, centre, altitude, retour. */
export const COIN_KEYS = ['z', 'w', 'c', 'a', 'h'];
export const COIN_DEFAULT = Object.freeze({ z: false, w: true, c: true, a: true, h: true });
/** Les interrupteurs gardés : un booléen par chiffre ; ce qui manque ou est illisible prend la valeur de départ. */
export function cleanCoinParts(v) {
  const o = v && typeof v === 'object' ? v : {};
  return Object.fromEntries(COIN_KEYS.map((k) => [k, typeof o[k] === 'boolean' ? o[k] : COIN_DEFAULT[k]]));
}
/** v659 : en faisant glisser la carte, une position plus vieille que ça est redemandée au téléphone (◎ allumé), au plus toutes les 30 s. */
export const COIN_REFRESH_AGE = 60 * 1000;
export const COIN_REFRESH_GAP = 30 * 1000;
/** En deçà de cette distance (précision du GPS déduite), le centre de l'écran est « sur moi » : rien à dire. */
export const COIN_CENTER_MIN_M = 150;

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

/** Minutes à pied de ma position au centre de l'écran, ou null (position vieille ou imprécise, centre sur moi, plus de 3 h). */
export function centerMinutes(fix, center, now = Date.now()) {
  if (!center || !Number.isFinite(center.lat) || !Number.isFinite(center.lng)) return null;
  if (!fix || !Number.isFinite(fix.lat) || !Number.isFinite(fix.lng) || !Number.isFinite(fix.time)) return null;
  if (now - fix.time > COIN_FIX_MAX_AGE || now < fix.time - 60000) return null;
  if (!(fix.acc <= COIN_FIX_MAX_ACC)) return null;
  const d = distanceM(fix, center);
  if (d - fix.acc <= COIN_CENTER_MIN_M) return null;
  const min = walkMinutes(d);
  return min > COIN_HOME_MAX_MIN ? null : min;
}

/** Ce que montre le coin : liste de { icon, text, say } (0, 1 ou 2 morceaux) ; `say` : la phrase de l'appui. */
export function coinParts({ on, zoom, center, west, east, fix, home, alt = null, parts = COIN_DEFAULT, now = Date.now() }) {
  if (!on) return [];
  const P = cleanCoinParts(parts);
  const out = [];
  if (P.z && Number.isFinite(zoom)) { const z = Math.round(zoom); out.push({ icon: null, text: `z${z}`, say: `Niveau de zoom de la carte : ${z}` }); }
  const w = P.w ? widthMinutes(zoom, center, west, east) : null;
  if (w !== null) out.push({ icon: 'move-horizontal', text: durText(w), say: `Largeur de l'écran : ${durText(w)} à pied` });
  const c = P.c ? centerMinutes(fix, center, now) : null;
  if (c !== null) out.push({ icon: 'circle-dot', text: durText(c), say: `Jusqu'au rond au centre de l'écran : ${durText(c)} à pied` });
  if (P.a && zoom >= COIN_ALT_ZOOM && Number.isFinite(alt)) out.push({ icon: 'move-vertical', text: `${alt} m`, say: `Altitude du sol ici : environ ${alt} m` });
  const h = P.h ? homeMinutes(fix, home, now) : null;
  if (h !== null) out.push({ icon: 'house', text: durText(h), say: `Chez toi : ${durText(h)} à pied` });
  return out;
}
