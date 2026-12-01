// Noms des quartiers (ma demande du 1er déc. 2026, claude/idee-quartiers.md) : 34 quartiers connus écrits sur la carte,
// au zoom 14 seulement, et seulement sur la Photo aérienne. Les autres fonds (OpenStreetMap, Plan IGN, CARTO) écrivent
// déjà ces noms : on ne les écrit pas deux fois (mon choix B : Photo aérienne seule).
// Un nom, pas de contour : un quartier usuel n'a pas de limite officielle. La position est le cœur du quartier, approximatif.
// Positions : OpenStreetMap (objet cité dans `osm`), comparées à Wikidata (élément cité dans `q`), lues le 1er déc. 2026.
// Rien n'est envoyé : la liste est dans l'appli.

/** Seul zoom où les noms se montrent : entre les numéros d'arrondissement (de loin) et les rues (de près). */
export const QUARTIER_ZOOM = 14;
/** Le seul fond de carte sans noms de quartier. */
export const QUARTIER_STYLES = ['photo'];

/** Les 34 quartiers. Quand deux noms se touchent à l'écran, le premier de la liste reste. */
export const QUARTIERS = [
  { name: 'Le Marais', lat: 48.86038, lng: 2.36074, osm: 'relation 15537328', q: 'Q749573' },
  { name: 'Montmartre', lat: 48.88671, lng: 2.34157, osm: 'node 1863664714', q: 'Q186115' },
  { name: 'Quartier latin', lat: 48.8486, lng: 2.34252, osm: 'node 2038017580', q: 'Q321621' },
  { name: 'Saint-Germain-des-Prés', lat: 48.85443, lng: 2.33371, osm: 'relation 2188547', q: 'Q604717' },
  { name: 'Île de la Cité', lat: 48.85471, lng: 2.34748, osm: 'way 55693529', q: 'Q190063' },
  { name: 'Île Saint-Louis', lat: 48.8516, lng: 2.35676, osm: 'way 55285318', q: 'Q211034' },
  { name: 'Les Halles', lat: 48.86237, lng: 2.34531, osm: 'relation 2172737', q: 'Q60245376' },
  { name: 'Bastille', lat: 48.85357, lng: 2.36997, osm: 'node 2141212990', q: 'Q1865480' },
  { name: 'Belleville', lat: 48.87173, lng: 2.38509, osm: 'relation 2195117', q: 'Q815949' },
  { name: 'Champs-Élysées', lat: 48.87083, lng: 2.30349, osm: 'relation 2188686', q: 'Q3413229' },
  { name: 'Montparnasse', lat: 48.84348, lng: 2.3283, osm: 'node 1863664715', q: 'Q211604' },
  { name: 'Pigalle', lat: 48.88218, lng: 2.33709, osm: 'node 1863666222', q: 'Q576507' },
  { name: 'Opéra', lat: 48.87075, lng: 2.33245, osm: 'node 2142316639', q: 'Q1392037' },
  { name: 'Canal Saint-Martin', lat: 48.86896, lng: 2.36717, osm: 'relation 1164565', q: 'Q60292406' },
  { name: 'République', lat: 48.868, lng: 2.36352, osm: 'node 2142322000', q: 'Q175055' },
  { name: 'Ménilmontant', lat: 48.86861, lng: 2.38982, osm: 'node 2147641769', q: 'Q2701404' },
  { name: 'Oberkampf', lat: 48.8654, lng: 2.37633, osm: 'way 50557198', q: 'Q2373366' }, // milieu de la rue (Wikidata) : l'objet OSM n'en est qu'un bout
  { name: 'Trocadéro', lat: 48.86208, lng: 2.28854, osm: 'way 51259547', q: 'Q1759903' },
  { name: 'Invalides', lat: 48.85837, lng: 2.31289, osm: 'relation 2188593', q: 'Q3413242' },
  { name: 'Buttes-Chaumont', lat: 48.87956, lng: 2.3821, osm: 'way 173204460', q: 'Q532113' },
  { name: 'Butte-aux-Cailles', lat: 48.82771, lng: 2.34968, osm: 'node 252815182', q: 'Q1018039' },
  { name: 'Batignolles', lat: 48.88636, lng: 2.32146, osm: 'relation 2191337', q: 'Q575565' },
  { name: 'Faubourg Saint-Antoine', lat: 48.85072, lng: 2.37853, osm: 'node 5434803821', q: 'Q3067308' },
  { name: 'Grands Boulevards', lat: 48.87144, lng: 2.3435, osm: 'node 256897079', q: 'Q1543053' },
  { name: 'Sentier', lat: 48.86817, lng: 2.34862, osm: 'node 2140595430', q: 'Q3478657' },
  { name: 'Passy', lat: 48.8575, lng: 2.28098, osm: 'node 2142401571', q: 'Q1241308' },
  { name: 'Auteuil', lat: 48.84772, lng: 2.26674, osm: 'relation 2191090', q: 'Q784536' },
  { name: 'Bercy', lat: 48.8368, lng: 2.38085, osm: 'relation 2171718', q: 'Q773318' },
  { name: 'Nation', lat: 48.84837, lng: 2.39587, osm: 'way 703150476', q: 'Q1573359' },
  { name: 'La Villette', lat: 48.89049, lng: 2.38007, osm: 'relation 2195026', q: 'Q532352' },
  { name: "Goutte-d'Or", lat: 48.88712, lng: 2.35341, osm: 'relation 2195145', q: 'Q591741' }, // cœur du quartier (Wikidata) : le centre du quartier administratif tombe vers la Chapelle
  { name: 'Plaine Monceau', lat: 48.88262, lng: 2.3048, osm: 'relation 2191324', q: 'Q1763599' }, // milieu des deux sources (930 m d'écart)
  { name: 'Quartier asiatique', lat: 48.82329, lng: 2.36424, osm: 'node 2141222510', q: null }, // Triangle de Choisy ; pas d'élément Wikidata situé
  { name: 'Beaugrenelle', lat: 48.84698, lng: 2.28528, osm: 'relation 6439151', q: 'Q1867640' }, // position Wikidata trop ronde (48,85 ; 2,3) : OSM seul
];

/** Les noms se montrent-ils ? (zoom 14, Photo aérienne, réglage allumé) */
export const quartiersOn = (zoom, style, on = true) => on !== false && Math.round(zoom) === QUARTIER_ZOOM && QUARTIER_STYLES.includes(style);

const touches = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);

/**
 * Quels noms montrer : rects[i] = rectangle du nom i (dans l'ordre de QUARTIERS), obstacles = boutons, gouttes, numéros.
 * Un nom qui touche un obstacle ou un nom déjà gardé est caché. Renvoie les indices gardés.
 */
export function placeQuartiers(rects, obstacles) {
  const kept = [];
  rects.forEach((r, i) => {
    if (!r || obstacles.some((o) => touches(r, o)) || kept.some((k) => touches(r, rects[k]))) return;
    kept.push(i);
  });
  return kept;
}
