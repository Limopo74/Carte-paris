// Contrôle des écrans de « Ma carte de Paris » : axe (contraste compris), cibles de moins de 44 px,
// erreurs JavaScript, et une capture par écran (fiche entière, défilée).
// Lancement : voir tools/README.md. Ne fait pas partie de `npm test` (il faut un navigateur).
//
//   node tools/controle-ecrans.mjs                     → 360 et 412 px, clair et sombre, tous les écrans
//   ECRANS=fiche,sorties THEMES=dark node tools/controle-ecrans.mjs
//   URL=http://localhost:8765/ SORTIE=captures node tools/controle-ecrans.mjs
//
// Rien ne part sur Internet : les fonds de carte et les services sont coupés, l'agenda de Sorties est simulé.
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');
const URL_APPLI = process.env.URL || 'http://localhost:8765/';
// v660 : en passage complet, 13 écrans échouent encore après d'autres écrans (prevoirgratuit, fichephoto…, impression, ficheoeuvre, fichedisparue,
// artiste, mesurefin, velibstation, pratlieu). Cause pas trouvée : ni les lieux, ni la dernière vue, ni le localStorage. Ils passent dans un navigateur
// neuf, par petits groupes : ECRANS=prevoirgratuit,mesurefin,velibstation,pratlieu puis ECRANS=fichephoto,impression,fichephotogrand puis
// ECRANS=fichephotochoix,fichephotosuite,fichephotopleine (celui-ci était périmé : 12 photos depuis la v627, corrigé) puis ECRANS=ficheoeuvre,fichedisparue,artiste.
const SORTIE = process.env.SORTIE || 'captures';
const LARGEURS = (process.env.LARGEURS || '360x740,412x860').split(',').map((s) => s.split('x').map(Number));
const THEMES = (process.env.THEMES || 'light,dark').split(',');
mkdirSync(SORTIE, { recursive: true });

const now = Date.now();
const lieu = (id, name, lat, lng, extra = {}) => ({ id, name, lat, lng, address: '16 rue Chaptal, 75009 Paris', hours: 'Mo-Su 09:00-23:00', hoursAt: now - 864e5 * 400, created: now - 864e5 * 10, ...extra }); // v200 : horaires de plus d'un an
const LIEUX = [
  lieu('a', 'Musée de la Vie romantique', 48.8818, 2.3337, { fav: true, stars: 4, note: 'Le jardin et son salon de thé, au calme.', ticket: { at: now + 3 * 3600e3 },
    passages: [{ at: now - 20 * 864e5, text: 'La glycine en fleur dans la cour', stars: 5 }, { at: now - 60 * 864e5 }, { at: now - 200 * 864e5, text: 'Salon de thé fermé' }], moments: ['printemps', 'matin'] }),
  lieu('b', 'Café des Deux Moulins', 48.8848, 2.3335, { ticket: { at: new Date(now - 864e5).setHours(9, 0, 0, 0), part: 'matin', with: 'Léa' } }), // hier : « Tu y es allé ? »
  lieu('c', 'Square d\'Anvers', 48.8829, 2.3446, { done: true, covered: true }),
  lieu('d', 'Librairie Les Abbesses', 48.8845, 2.3380, { ticket: { at: now + 3 * 864e5 } }),
  lieu('e', 'Marché Saint-Quentin', 48.8774, 2.3567, { ticket: { at: new Date(now + 864e5).setHours(14, 0, 0, 0), part: 'aprem' } }),
  // v161 : deux œuvres du même artiste, dont une disparue
  lieu('f', 'Mosaïque jaune rue des Martyrs', 48.8792, 2.3398, { cat: 'culture', artist: 'Invader', hours: '', passages: [{ at: now - 3 * 864e5, text: 'Toujours là, un peu abîmée' }] }),
  lieu('g', 'Mosaïque bleue rue Condorcet', 48.8796, 2.3440, { cat: 'culture', artist: 'Invader', hours: '', gone: now - 864e5 }),
];
// Une sortie de l'agenda prévue (v153) : dans Mon planning, pas sur la carte
const PLANS = [{ id: 'ev1', name: 'Concert de jazz au square', lat: 48.8800, lng: 2.3360, place: 'Square Montholon', url: 'https://quefaire.paris.fr/', ticket: { at: new Date(now + 2 * 864e5).setHours(20, 30, 0, 0) } },
  // v158 : une expo de l'agenda prévue hier, pour « Tu y es allé ? »
  { id: 'ev2', name: 'Exposition photo : Paris la nuit', lat: 48.8810, lng: 2.3290, place: 'Galerie du 9e', until: now + 40 * 864e5, ticket: { at: new Date(now - 864e5).setHours(15, 0, 0, 0), part: 'aprem' } }]; // v199 : expo encore à l'affiche
// v158 : mon carnet de sorties (Mon journal) et mes artistes
const OUTINGS = [{ id: 'o1', at: now - 10 * 864e5, name: 'Hockney 25', lat: 48.8766, lng: 2.2633, place: 'Fondation Louis Vuitton', text: 'Les arbres en grand format, salle 5', stars: 5 }];
// v205 : une Note du jour d'il y a 4 jours (Mon journal)
const NOTES = [{ day: (() => { const d = new Date(now - 4 * 864e5); const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; })(), at: now - 4 * 864e5, text: 'Expo Hockney : y retourner avant janvier' }];
const ARTISTS = ['Paris la nuit', 'David Hockney', 'Niki de Saint Phalle', 'Claude Monet']; // v231 : Claude Monet a des musées (data/musees.json)
const VENUES = ['Paris 9e']; // v166 : Mes salles (le lieu des sorties simulées)
// v158 : œuvres dans la rue (OpenStreetMap simulé)
const ART_RUE = { elements: [
  { type: 'node', id: 1, lat: 48.8818, lon: 2.3370, tags: { tourism: 'artwork', artwork_type: 'statue', name: 'Statue de test', artist_name: 'Niki de Saint Phalle', start_date: '1983' } },
  { type: 'node', id: 2, lat: 48.8803, lon: 2.3349, tags: { tourism: 'artwork', artwork_type: 'sculpture', name: 'Sculpture de test au long nom pour vérifier les retours à la ligne', artist_name: 'Artiste inconnu' } },
] };
const iso = (t) => new Date(t).toISOString();
// Créneau au format de l'agenda (v140) : heure de Paris écrite telle quelle, avec un faux fuseau
const wall = (t) => { const d = new Date(t); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00+02:00`; };
const mkAgenda = (now) => [ // v676 : le même agenda, demain (Sorties → Demain)
  ['Concert de jazz au square', 48.8800, 2.3360, 'Concerts -> Jazz'], ['Exposition photo : Paris la nuit', 48.8810, 2.3290, 'Expositions -> Photographie'],
  ['Brocante de la rue des Martyrs', 48.8790, 2.3390, 'Brocante'], ['Atelier dessin en famille', 48.8770, 2.3320, 'Enfants'],
  ['Balade commentée Pigalle', 48.8820, 2.3370, 'Balade urbaine'],
].map(([title, lat, lon, tags], i) => ({ id: String(101 + i), title, lat_lon: { lat, lon }, /* v556 : l'identifiant de l'agenda (sorties nouvelles) ; v676 : ce commentaire cachait date_start, date_end et occurrences */ date_start: iso(now - 3600e3), date_end: iso(now + (2 + i) * 3600e3), occurrences: `${wall(now - 3600e3)}_${wall(now + (2 + i) * 3600e3)}`, date_description: 'Le mardi 17 novembre 2026<br />de 14h00 à 18h00<br />',
  address_name: 'Paris 9e', address_street: 'rue des Martyrs', address_zipcode: '75009', address_city: 'Paris', price_type: i % 2 ? 'gratuit' : 'payant', event_indoor: i % 2, cover_url: `https://cdn.paris.fr/qfapv4/2026/11/17/huge-test${i}.jpg`, cover_credit: 'Photo de test', cover_alt: title, qfap_tags: tags, url: 'https://quefaire.paris.fr/',
  // v164 : réserver et s'informer (une sortie sur deux, réservation obligatoire)
  ...(i % 2 ? {} : { access_type: 'obligatoire', access_link: 'https://philharmoniedeparis.fr/fr/activite/test', access_link_text: 'Infos et réservations', contact_url: 'https://www.orchestrehelios.com/', contact_organisation_name: 'Orchestre de test au nom un peu long' }) }));
const AGENDA = mkAgenda(now);
const AGENDA_DEMAIN = mkAgenda(now + 864e5);
const demainIso = (() => { const d = new Date(now + 864e5); const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; })();

// Monuments : réponse Wikidata simulée (un musée, un immeuble protégé en façade seulement).
const WIKIDATA = { results: { bindings: [
  ['Q1', 'Hôtel Scheffer-Renan', 'Point(2.3337 48.8818)', 'PA00088936'], ['Q2', 'Immeuble', 'Point(2.3350 48.8805)', 'PA00085808'],
].map(([id, label, coord, ref]) => ({ item: { value: `http://www.wikidata.org/entity/${id}` }, itemLabel: { value: label }, coord: { value: coord }, merimee: { value: ref } })) } };
// Vélib' (v150) : 6 stations autour du point de test, dont une à 0 vélo et une muette depuis 3 h
// (+ 120 stations loin, côté Bastille : l'appli n'accepte la liste de Paris Data qu'au-delà de 100 stations)
const VELIB = [[48.8815, 2.3365, 7, 12, 0], [48.8822, 2.3348, 0, 20, 0], [48.8806, 2.3378, 15, 3, 0], [48.8830, 2.3372, 3, 9, 3 * 3600e3], [48.8800, 2.3340, 22, 1, 0], [48.8839, 2.3355, 5, 30, 0], ...Array.from({ length: 120 }, (_, i) => [48.85 + (i % 12) * 0.001, 2.37 + Math.floor(i / 12) * 0.001, 4, 4, 0])]
  .map(([lat, lon, b, d, late], i) => ({ stationcode: String(9000 + i), name: `Station de test ${i + 1}`, numbikesavailable: b, mechanical: Math.ceil(b / 2), ebike: Math.floor(b / 2), numdocksavailable: d, is_renting: 'OUI', is_returning: 'OUI', duedate: iso(now - 60e3 - late), coordonnees_geo: { lat, lon } }));
const FONTAINES = [[48.8816, 2.3352, 'BORNE_FONTAINE', 'Wallace'], [48.8826, 2.3375, 'BORNE_FONTAINE', 'Arceau']].map(([lat, lon, type_objet, modele]) => ({ geo_point_2d: { lat, lon }, type_objet, modele, voie: 'RUE DES MARTYRS', commune: 'PARIS 9EME ARRDT', dispo: 'OUI' }));
const SANISETTES = [[48.8809, 2.3358, '24 h / 24'], [48.8834, 2.3341, '06 h - 22 h']].map(([lat, lon, horaire]) => ({ geo_point_2d: { lat, lon }, type: 'SANISETTE', adresse: 'rue de Douai', horaire, acces_pmr: 'Oui', statut: 'Ouvert' }));
const feuille = (p) => p.locator('#sheet');
// v184 : Ajouter → Nom ou adresse → Voir sur la carte ; réponses simulées d'OpenStreetMap (3 lieux) et de l'IGN (aucune)
const RECHERCHE = [[48.8722, 2.3330, 'Boulevard Haussmann', '36'], [48.8660, 2.3445, 'Rue Réaumur', '90'], [48.8798, 2.3554, 'Rue du Faubourg Saint-Denis', '150']]
  .map(([lat, lon, road, hn], i) => ({ place_id: i, lat: String(lat), lon: String(lon), name: 'Supérette test', category: 'shop', type: 'supermarket', address: { house_number: hn, road, postcode: '75009', city: 'Paris', 'ISO3166-2-lvl6': 'FR-75C' }, ...(i === 0 ? { extratags: { phone: '+33 1 23 45 67 89' } } : {}) })); // v673 : un numéro fictif dans OpenStreetMap
const chercher = async (p) => { await p.locator('#btnAdd').click(); await p.waitForTimeout(300); await feuille(p).locator('button', { hasText: 'nom ou une adresse' }).click(); await feuille(p).locator('input[type=search]').fill('supérette'); await feuille(p).locator('button', { hasText: /^Chercher$/ }).click(); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).waitFor(); };
// Dézoomer la carte à la molette, au centre de l'écran (aucun crochet de test dans l'appli)
const dezoome = async (p, fois) => { const v = p.viewportSize(); await p.mouse.move(v.width / 2, v.height / 3); for (let i = 0; i < fois; i++) { await p.mouse.wheel(0, 240); await p.waitForTimeout(350); } await p.waitForTimeout(400); };
/** Réglages, puis la ligne voulue ; si elle n'y est pas, Autres réglages d'abord (v322 : beaucoup de pages y sont rangées). */
async function reglage(p, texte) {
  await p.locator('#btnSettings').click(); await p.waitForTimeout(200);
  const ligne = () => feuille(p).locator('.menu-row', { hasText: texte }).first();
  if (!(await ligne().count())) { await feuille(p).locator('.menu-row', { hasText: 'Autres réglages' }).first().click(); await p.waitForTimeout(200); }
  await ligne().click();
}
const ECRANS = {
  carte: async () => {},
  fichestation: async (p) => { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('carte-paris.v1')); s.myStations = [{ id: 'ms1', station: 'Jourdain', label: 'Maison' }]; localStorage.setItem('carte-paris.v1', JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(800); await ECRANS.fiche(p); }, // v610 : « Depuis Maison : … » dans la case Métro
  ficheprogramme: async (p) => { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('carte-paris.v1')); const q = s.points[0]; if (!s.points.some((x) => x.id === 'rue-martyrs')) /* v660 : une seule fois (« programme » rappelle cet écran ; deux lieux de même identifiant cassaient la suite) */ s.points.push({ ...q, id: 'rue-martyrs', name: 'Rue des Martyrs', address: 'rue des Martyrs, 75009 Paris', lat: 48.8800, lng: 2.3395, line: [[48.8775, 2.3393], [48.8830, 2.3397]], hours: null, note: '' }); localStorage.setItem('carte-paris.v1', JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(800); await p.locator('#btnSorties').click(); await p.waitForTimeout(1500); await p.locator('#sheetClose').click(); await p.waitForTimeout(300); await p.locator('.leaflet-marker-icon[aria-label^="Rue des Martyrs"]').first().click(); await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-row', { hasText: 'Au programme' }).scrollIntoViewIfNeeded(); }, // v611 : « Au programme » d'une rue d'intérêt, agenda du jour déjà lu par Sorties
  programme: async (p) => { await ECRANS.ficheprogramme(p); await feuille(p).locator('.fiche-row', { hasText: 'Au programme' }).first().click({ timeout: 5000 }); await p.waitForTimeout(600); },
  // v673 : un numéro noté (sous l'adresse, avec le rond qui appelle et Copier) ; puis le champ tout en bas de Modifier
  fichetel: async (p) => { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('carte-paris.v1')); s.points.find((x) => x.id === 'a').tel = '0123456789' /* numéro fictif */; localStorage.setItem('carte-paris.v1', JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(800); await ECRANS.fiche(p); },
  modifiertel: async (p) => { await ECRANS.fichetel(p); await feuille(p).locator('.fiche-row', { hasText: 'Modifier' }).click(); await p.waitForTimeout(400); await feuille(p).locator('label', { hasText: 'Téléphone' }).scrollIntoViewIfNeeded(); },
  fiche: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); },
  autour: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); },
  autoursorties: async (p) => { await ECRANS.autour(p); await feuille(p).locator('.near-ev button').click(); await p.waitForTimeout(1500); }, // v609
  sorties: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); },
  chercher: async (p) => { await p.locator('#btnSearch').click(); await feuille(p).locator('input').first().fill('Mus'); await p.waitForTimeout(600); },
  nouveau: async (p) => { await p.locator('#btnAdd').click(); },
  reglages: async (p) => { await p.locator('#btnSettings').click(); },
  autresreglages: async (p) => { await p.locator('#btnSettings').click(); await p.waitForTimeout(200); await feuille(p).locator('.menu-row', { hasText: 'Autres réglages' }).first().click(); await p.waitForTimeout(300); },
  reglagessorties: async (p) => { await ECRANS.autresreglages(p); await feuille(p).locator('.menu-row').filter({ has: p.locator('.menu-title', { hasText: /^Sorties$/ }) }).click(); await p.waitForTimeout(300); }, // 1A (28 nov.)
  application: async (p) => { await reglage(p, 'Mise à jour et confidentialité'); },
  // rangement des Réglages (1er déc.) : les pages dont le titre ou la place a changé
  apparence: async (p) => { await reglage(p, 'Apparence'); await p.waitForTimeout(300); },
  stylecarte: async (p) => { await ECRANS.apparence(p); const r = feuille(p).locator('.menu-row', { hasText: 'Style de la carte' }); if (await r.count()) await r.first().click(); else { await p.locator('#sheetClose').click(); await reglage(p, 'Style de la carte'); } await p.waitForTimeout(300); },
  ouverture: async (p) => { await reglage(p, 'À l\'ouverture, la carte montre'); await p.waitForTimeout(300); },
  prepproches: async (p) => { await reglage(p, 'Préparer le démarrage d\'un proche'); await p.waitForTimeout(300); },
  averifier: async (p) => { await reglage(p, 'À mettre à jour sur place'); await p.waitForTimeout(600); },
  navigo: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.tabs-line button', { hasText: 'Navigo' }).click(); await p.waitForTimeout(800); },
  expos: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.tabs-line button', { hasText: 'Expos' }).click(); await p.waitForTimeout(800); },
  grandslieux: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.tabs-line button', { hasText: 'Expos' }).click(); await p.waitForTimeout(600); await feuille(p).locator('.menu-row', { hasText: 'Grands lieux' }).click(); await p.waitForTimeout(1500); await feuille(p).locator('details.week-arr summary').first().click(); await p.waitForTimeout(300); },
  sortie: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.ev:not(.feat) .ev-main').first().click(); await p.waitForTimeout(800); },
  dehors: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.chip', { hasText: 'Dehors' }).click(); await p.waitForTimeout(800); },
  gratuit: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.tabs-line button', { hasText: 'Gratuit' }).click(); await p.waitForTimeout(800); },
  navigolieu: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.tabs-line button', { hasText: 'Navigo' }).click(); await p.waitForTimeout(800); await feuille(p).locator('.ev-main').first().click(); await p.waitForTimeout(400); },
  donnees: async (p) => { await reglage(p, 'Mise à jour et confidentialité'); await feuille(p).locator('button', { hasText: 'Données de l' }).click(); await p.waitForTimeout(400); },
  donneelignes: async (p) => { await reglage(p, 'Mise à jour et confidentialité'); await feuille(p).locator('button', { hasText: 'Données de l' }).click(); await feuille(p).locator('.menu-row', { hasText: 'Lignes et gares' }).click(); await p.waitForTimeout(400); },
  monuments: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await feuille(p).locator('button', { hasText: 'Monuments' }).first().click(); await p.waitForSelector('#sheet .items'); await p.waitForTimeout(400); },
  planning: async (p) => { await p.locator('#btnPlanning').click(); await p.waitForTimeout(400); },
  planningcarte: async (p) => { await ECRANS.planning(p); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); }, // v604
  sortieprevue: async (p) => { await ECRANS.planning(p); await feuille(p).locator('.item-main', { hasText: 'Concert de jazz' }).click(); await p.waitForTimeout(600); }, // v604 : son lieu marqué sur la carte
  journalcarte: async (p) => { await ECRANS.journal(p); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); }, // v604
  planningmanque: async (p) => { await p.locator('#btnPlanning').click(); await p.waitForTimeout(400); await feuille(p).locator('button[aria-label^="Non, pas allée à Exposition"]').click(); await p.waitForSelector('#sheet button:has-text("Un autre jour")'); await p.waitForTimeout(300); },
  prevoirgratuit: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('carte-paris.v1')); s.points[0].lat = 48.8600; s.points[0].lng = 2.3266; localStorage.setItem('carte-paris.v1', JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(800); if (await p.locator('#sheet:not([hidden])').count()) await p.locator('#sheetClose').click(); await p.evaluate(() => document.querySelector('.leaflet-marker-icon')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.btn.c-disc', { hasText: /Prévoir|Prévu/ }).click(); await p.waitForTimeout(300); },
  // v201 : liste du jour (Mon planning → Aujourd'hui). La liste est posée le temps de l'écran, puis le stockage est remis : les écrans suivants ne la voient pas.
  jour: async (p) => { await avecListe(p, ['d', 'c', 'f']); await p.locator('#btnPlanning').click(); await p.waitForSelector('#sheet .go-bar'); },
  jourlieux: async (p) => { await ECRANS.jour(p); await feuille(p).locator('button', { hasText: 'Ajouter des lieux' }).click(); await p.waitForSelector('#sheet input[type="search"]'); },
  jourordre: async (p) => { await ECRANS.jour(p); await feuille(p).locator('button', { hasText: 'Modifier la liste' }).click(); await p.waitForSelector('#sheet .btn.move'); },
  prevoirjour: async (p) => { await ECRANS.prevoir(p); await feuille(p).locator('.seg button', { hasText: 'Aujourd\'hui' }).click(); await p.waitForTimeout(300); },
  ouverttard: async (p) => { await ECRANS.expos(p); await feuille(p).locator('.menu-row', { hasText: 'Ouvert tard' }).click(); await p.waitForTimeout(400); await feuille(p).locator('details.week-arr summary').first().click(); await p.waitForTimeout(300); },
  artistemusees: async (p) => { await ECRANS.artistes(p); await feuille(p).locator('.item-main', { hasText: 'Claude Monet' }).click(); await p.waitForSelector('#sheet .ring-title'); await p.waitForTimeout(400); }, // v231
  artistemusee: async (p) => { await ECRANS.artistemusees(p); await feuille(p).locator('.ev-main', { hasText: 'Orsay' }).click(); await p.waitForTimeout(500); }, // v231
  artistes: async (p) => { await ECRANS.expos(p); await feuille(p).locator('.menu-row', { hasText: 'Mes artistes' }).click(); await p.waitForTimeout(1500); },
  donneevelo: async (p) => { await ECRANS.donnees(p); await feuille(p).locator('.menu-row', { hasText: 'Pistes à vélo' }).click(); await p.waitForTimeout(600); }, // v259 : fichier pas encore là avant le premier passage du robot
  donneegaleries: async (p) => { await ECRANS.donnees(p); await feuille(p).locator('.menu-row', { hasText: 'Galeries d' }).click(); await p.waitForTimeout(600); }, // v170 : liste encore vide
  artrue: async (p) => { await ECRANS.expos(p); await feuille(p).locator('.menu-row', { hasText: 'Art dans la rue' }).click(); await p.waitForTimeout(1200); },
  oeuvre: async (p) => { await ECRANS.artrue(p); await feuille(p).locator('.ev-main').first().click(); await p.waitForTimeout(400); },
  // v205 : Note du jour (⋯ Plus → Note du jour), la page remplie, et la note rouverte depuis Mon journal
  notesplus: async (p) => { await p.locator('#btnMore').click(); await p.waitForTimeout(300); },
  grandesgares: async (p) => { await p.locator('#btnMore').click(); await p.waitForTimeout(300); await p.locator('#morePanel button', { hasText: 'Grandes gares' }).click(); await p.waitForTimeout(400); }, // v655
  grandesgaresici: async (p) => { await p.locator('#btnLocate').click(); await p.waitForTimeout(2500); await ECRANS.grandesgares(p); }, // v655 : avec ma position (distances)
  notedujour: async (p) => { await p.locator('#btnMore').click(); await p.waitForTimeout(300); await p.locator('#morePanel button', { hasText: 'Note du jour' }).click(); await p.waitForTimeout(400); await feuille(p).locator('textarea').fill('Librairie conseillée rue des Martyrs, côté pair.\nRevenir au square d\'Anvers au printemps.'); },
  journalnote: async (p) => { await ECRANS.journal(p); await feuille(p).locator('.item-main', { hasText: 'Hockney : y retourner' }).click(); await p.waitForTimeout(400); },
  sortiefaite: async (p) => { await ECRANS.journal(p); await feuille(p).locator('.item-main', { hasText: 'Hockney 25' }).click(); await p.waitForTimeout(400); }, // v208 : « Hockney » seul trouvait aussi la Note du jour de test (v206)
  chercherplaques: async (p) => { await p.locator('#btnSearch').click(); await feuille(p).locator('input').first().fill('colette'); await p.waitForSelector('#sheet .ring-title:has-text("Plaques")'); await p.waitForTimeout(400); },
  chercherpartout: async (p) => { await p.locator('#btnSearch').click(); await feuille(p).locator('input').first().fill('test'); await p.waitForTimeout(1500); await feuille(p).locator('button', { hasText: 'agenda de la semaine' }).click(); await p.waitForTimeout(1200); },
  sortieprevoir: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.ev:not(.feat) .ev-main').first().click(); await p.waitForTimeout(600); await feuille(p).locator('.row3 .btn', { hasText: /Prévoir|Prévu/ }).click(); await p.waitForTimeout(300); },
  sortiesdemain: async (p) => { await p.locator('#btnSorties').click(); await p.waitForTimeout(1200); await feuille(p).locator('.ev-dayseg button', { hasText: 'Demain' }).click(); await p.waitForTimeout(1500); }, // v676 : remplace joursortie (Trouver une sortie)
  sortieprevue: async (p) => { await p.locator('#btnPlanning').click(); await p.waitForTimeout(400); await feuille(p).locator('.item-main', { hasText: 'Concert de jazz' }).click(); await p.waitForTimeout(300); },
  partagerlieu: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-row', { hasText: 'Partager' }).click(); await p.waitForTimeout(300); },
  modifier: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-row', { hasText: 'Modifier' }).click(); await p.waitForTimeout(300); await feuille(p).locator('.legend', { hasText: 'Le bon moment' }).scrollIntoViewIfNeeded(); },
  recherchelieux: async (p) => { await chercher(p); },
  nouveautel: async (p) => { await chercher(p); await feuille(p).locator('.results .res-main').first().click(); await p.waitForTimeout(500); await feuille(p).locator('label', { hasText: 'Téléphone' }).scrollIntoViewIfNeeded(); }, // v673 : le numéro d'OpenStreetMap proposé, « Plus de détails » ouvert
  // v248 : un résultat enregistré ramène à la liste, marqué « Sur ta carte » ; sur la carte, il n'a plus de rond
  recherchesuite: async (p) => { await chercher(p); await feuille(p).locator('.results .res-main').first().click(); await p.waitForTimeout(300); await feuille(p).locator('button', { hasText: /^Enregistrer$/ }).click(); await feuille(p).locator('.results .tag', { hasText: 'Sur ta carte' }).waitFor(); await p.waitForTimeout(300); },
  // v604 : « Voir sur la carte » : la fenêtre à moitié, la liste reste ; un rond numéroté touché entoure sa ligne
  recherchesuitecarte: async (p) => { await chercher(p); await feuille(p).locator('.results .res-main').first().click(); await p.waitForTimeout(300); await feuille(p).locator('button', { hasText: /^Enregistrer$/ }).click(); await feuille(p).locator('.results .tag', { hasText: 'Sur ta carte' }).waitFor(); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); },
  recherchecarte: async (p) => { await chercher(p); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); await p.locator('.leaflet-marker-icon[aria-label^="Résultat 2"]').first().dispatchEvent('click'); await p.waitForTimeout(400); },
  vuenpassant: async (p) => { await p.locator('#btnAdd').click(); await p.waitForTimeout(300); const fc = p.waitForEvent('filechooser'); await feuille(p).locator('button', { hasText: /^\s*Vu en passant\s*$/ }).click(); /* pas « Mes Vu en passant » (v312) */ await (await fc).setFiles('icons/icon-512.png'); await p.waitForTimeout(1500); },
  // v168 : circuits de visite
  circuits: async (p) => { await p.evaluate(() => document.getElementById('btnCircuits').click()); await p.waitForSelector('#sheet .ev-list'); await p.waitForTimeout(300); },
  circuit: async (p) => { await ECRANS.circuits(p); await feuille(p).locator('.ev-main', { hasText: 'Montmartre' }).click(); await p.waitForTimeout(400); },
  circuitetape: async (p) => { await ECRANS.circuit(p); await feuille(p).locator('.item-main', { hasText: 'Bateau-Lavoir' }).click(); await p.waitForTimeout(300); },
  circuitcarte: async (p) => { await ECRANS.circuit(p); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); },
  circuitfait: async (p) => { await ECRANS.circuit(p); await feuille(p).locator('button', { hasText: 'Je l\'ai fait' }).click(); await p.waitForTimeout(400); },
  // v171 : deux circuits de plus (court et long)
  circuitscourt: async (p) => { await ECRANS.circuits(p); await feuille(p).locator('button', { hasText: 'Moins de 45 min' }).click(); await p.waitForTimeout(400); },
  circuitcoulee: async (p) => { await ECRANS.circuits(p); await feuille(p).locator('.ev-main', { hasText: 'Coulée verte' }).click(); await p.waitForTimeout(400); },
  // v173 : tracés sans aller-retour (la Petite Alsace vue depuis la rue Daviel)
  circuitbuttecarte: async (p) => { await ECRANS.circuits(p); await feuille(p).locator('.ev-main', { hasText: 'Butte-aux-Cailles' }).click(); await p.waitForTimeout(400); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); },
  circuitcouleecarte: async (p) => { await ECRANS.circuitcoulee(p); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); },
  // v172 : un souci sur un circuit (signaler, problèmes notés, masquer) — Canal seulement pour masquer : les autres écrans en ont besoin
  circuitsignaler: async (p) => { await ECRANS.circuit(p); await feuille(p).locator('.fiche-row', { hasText: 'Signaler un problème sur le chemin' }).click(); await p.waitForTimeout(300); await feuille(p).locator('.chip', { hasText: 'Escalier' }).click(); await feuille(p).locator('textarea').fill('Escalier raide après le Bateau-Lavoir'); },
  circuitnotes: async (p) => { await ECRANS.circuitsignaler(p); await feuille(p).locator('button', { hasText: 'Noter le problème' }).click(); await p.waitForTimeout(400); await feuille(p).locator('.fiche-row', { hasText: 'problème noté' }).click(); await p.waitForTimeout(300); },
  etapesignaler: async (p) => { await ECRANS.circuitetape(p); await feuille(p).locator('button', { hasText: 'Signaler un problème' }).click(); await p.waitForTimeout(300); },
  circuitmasque: async (p) => { await ECRANS.circuits(p); await feuille(p).locator('.ev-main', { hasText: 'canal' }).click(); await p.waitForTimeout(300); await feuille(p).locator('.fiche-row', { hasText: 'Masquer ce circuit' }).click(); await p.waitForTimeout(400); await feuille(p).locator('.fiche-row', { hasText: 'masqué' }).click(); await p.waitForTimeout(300); },
  // v168 : passages couverts
  circuitpassages: async (p) => { await ECRANS.circuits(p); await feuille(p).locator('.ev-main', { hasText: 'passages couverts' }).click(); await p.waitForTimeout(400); await feuille(p).locator('h3', { hasText: 'Autres passages' }).scrollIntoViewIfNeeded(); },
  passagecouvert: async (p) => { await ECRANS.circuitpassages(p); await feuille(p).locator('.item-main', { hasText: 'Choiseul' }).click(); await p.waitForTimeout(300); },
  // v237 : le passage est dans mes lieux, avec une photo : « Ma fiche » à la place d'« Ajouter », ma photo sous « Source »
  // v379 : un de mes lieux avec deux photos ; la fiche, puis la photo touchée (en grand), puis (v424) le choix de Photo
  fichephoto: async (p) => { await avecLieu(p, { id: 'fp', name: 'Cour de test', cat: 'culture', lat: 48.8818, lng: 2.3360, photos: ['ph-fp1', 'ph-fp2'] }); await p.locator('.leaflet-marker-icon[aria-label^="Cour de test"]').click(); await p.waitForTimeout(500); await feuille(p).locator('.fiche-photo button').scrollIntoViewIfNeeded(); },
  impression: async (p) => { await avecLieu(p, { id: 'imp', name: 'Bonito udon', cat: 'resto', lat: 48.8818, lng: 2.3360 }); await p.locator('.leaflet-marker-icon[aria-label^="Bonito udon"]').click(); await p.waitForTimeout(500); await feuille(p).locator('button', { hasText: 'Impression' }).first().click(); await p.waitForTimeout(400); }, // v404 : le titre du champ vaut pour toutes les catégories
  fichephotogrand: async (p) => { await ECRANS.fichephoto(p); await feuille(p).locator('.fiche-photo button').click(); await p.waitForTimeout(600); },
  // v424 : « Depuis ma galerie » a quitté Rangement ; le bouton Photo de la fiche ouvre « Ajouter une photo » (galerie ou appareil photo)
  fichephotochoix: async (p) => { await ECRANS.fichephoto(p); await feuille(p).locator('.row3 button', { hasText: 'Photo' }).click(); await p.waitForTimeout(400); },
  // v565 : deux photos prises à la suite : on reste sur la page Photo, « 2 photos ajoutées » sous les boutons ; puis jusqu'à 6 (boutons éteints)
  fichephotosuite: async (p) => { await ECRANS.fichephotochoix(p);
    for (let i = 0; i < 2; i++) { const [fc] = await Promise.all([p.waitForEvent('filechooser'), feuille(p).getByRole('button', { name: 'Prendre une photo' }).click()]); await fc.setFiles('icons/icon-512.png'); await feuille(p).getByRole('status').filter({ hasText: `${i + 1 > 1 ? i + 1 + ' photos ajoutées' : 'Photo ajoutée'}` }).waitFor(); } await p.waitForTimeout(300); },
  fichephotopleine: async (p) => { await ECRANS.fichephotosuite(p);
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), feuille(p).getByRole('button', { name: 'Depuis ma galerie' }).click()]); await fc.setFiles(Array.from({ length: 8 }, (_, i) => (i % 2 ? 'icons/icon-192.png' : 'icons/icon-512.png'))); /* v660 : 12 photos par lieu depuis la v627 (2 + 2 + 8) */ await feuille(p).getByRole('status').filter({ hasText: 'plein' }).waitFor(); await p.waitForTimeout(300); },
  fonds: async (p) => { await p.locator('#btnStyle').click(); await p.waitForTimeout(400); }, // v382 : le petit rond des fonds de carte
  passagemien: async (p) => { await avecLieu(p, { id: 'pc', name: 'Passage Choiseul', lat: 48.86807, lng: 2.33556, covered: true, photos: ['ph-pc'] }); await ECRANS.passagecouvert(p); if (await feuille(p).locator('.fiche-photo').isVisible()) await feuille(p).locator('.fiche-photo').scrollIntoViewIfNeeded(); /* v682 : masquée en Grand sur un écran bas */ await p.waitForTimeout(300); },
  passagemienphoto: async (p) => { await ECRANS.passagemien(p); const ph = feuille(p).locator('.fiche-photo button'); if (await ph.isVisible()) await ph.click(); /* v682 : photo masquée en Grand sur un écran bas */ await p.waitForTimeout(500); },
  // v237 : une photo prise sur un lieu déjà là sous un autre nom : « La photo ici » (« Y ajouter la photo » avant la v297) au lieu de la perdre
  passagedoublon: async (p) => { await avecLieu(p, { id: 'pd', name: 'Galeries de Choiseul', lat: 48.86807, lng: 2.33556 }); await ECRANS.passagecouvert(p);
    await feuille(p).locator('button', { hasText: 'Ajouter' }).click(); await p.waitForTimeout(300);
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), feuille(p).getByRole('button', { name: 'Prendre une photo' }).click()]); await fc.setFiles('icons/icon-512.png'); await p.waitForTimeout(300);
    await p.locator('button', { hasText: 'Enregistrer' }).last().click(); await p.waitForTimeout(400); },
  passagedoublonfait: async (p) => { await ECRANS.passagedoublon(p); await feuille(p).locator('button', { hasText: 'La photo ici' }).click(); await p.waitForSelector('#sheet .fiche-photo'); await p.waitForTimeout(400); },
  // v238 : « Prendre une photo » sur la page d'un passage : le passage s'ajoute seul à mes lieux (Culture), la page montre « Ma fiche » et la photo
  passagephotofait: async (p) => { await ECRANS.passagecouvert(p);
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), feuille(p).locator('button', { hasText: 'Prendre une photo' }).click()]); await fc.setFiles('icons/icon-512.png');
    await p.waitForSelector('#sheet .fiche-photo'); await p.waitForTimeout(400); },
  // v238 : un autre de mes lieux au même endroit (renommé) : le formulaire s'ouvre avec la photo
  passagephotodoublon: async (p) => { await avecLieu(p, { id: 'pd2', name: 'Galeries de Choiseul', lat: 48.86807, lng: 2.33556 }); await ECRANS.passagecouvert(p);
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), feuille(p).locator('button', { hasText: 'Prendre une photo' }).click()]); await fc.setFiles('icons/icon-512.png'); await p.waitForTimeout(500); },
  passagecarte: async (p) => { await ECRANS.passagecouvert(p); await feuille(p).locator('button', { hasText: 'Voir sur la carte' }).click(); await p.waitForTimeout(600); },
  // v161 : street art
  ficheoeuvre: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Mosaïque jaune"]').dispatchEvent('click'); await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-row', { hasText: 'Disparue ou recouverte' }).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); },
  fichedisparue: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Mosaïque bleue"]').dispatchEvent('click'); await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-row', { hasText: 'de nouveau là' }).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); },
  artiste: async (p) => { await ECRANS.ficheoeuvre(p); await feuille(p).locator('.fiche-row', { hasText: 'Invader' }).click(); await p.waitForSelector('#sheet .ring-title'); await p.waitForTimeout(300); },
  // v162 : l'adresse dans Modifier, le nom de « Déjà visité » dans la catégorie
  modifieradresse: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-row', { hasText: 'Modifier' }).click(); await p.waitForTimeout(300); },
  // v241 : Réglages → Catégories et listes, la ligne « Aide » ouverte (exemples de listes)
  categoriesaide: async (p) => { await reglage(p, 'Catégories et listes'); await p.waitForTimeout(300); await feuille(p).locator('details.page-help summary').click(); await p.waitForTimeout(200); await feuille(p).locator('details.page-help').scrollIntoViewIfNeeded(); },
  categorie: async (p) => { await reglage(p, 'Catégories et listes'); await p.waitForTimeout(300); await feuille(p).locator('button', { hasText: 'Culture' }).first().click(); await p.waitForTimeout(300); await feuille(p).locator('label', { hasText: 'Déjà visité' }).scrollIntoViewIfNeeded(); },
  nouvellecategorie: async (p) => { await reglage(p, 'Catégories et listes'); await p.waitForTimeout(300); await feuille(p).locator('button', { hasText: 'Nouvelle catégorie' }).first().click(); await p.waitForTimeout(400); }, // v599 : les toutes prêtes et les icônes
  // v166 : feuille réduite, Mes salles
  sortiescarte: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-mapbtn').click(); await p.waitForSelector('.peek-card.deck'); await p.waitForTimeout(400); }, // v219 : le bandeau dit « Sorties · 9e » et l'heure
  sortiesphotos: async (p) => { await p.evaluate(() => { const k = 'carte-paris.v1'; const s = JSON.parse(localStorage.getItem(k)); s.evThumbs = true; localStorage.setItem(k, JSON.stringify(s)); }); await ECRANS.sorties(p); }, // v370, v560 : Photos dans Sorties allumé (l'image du titre est devenue le « ? »)
  sortiesdepuis: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-fromicon').first().click(); await p.waitForTimeout(400); }, // « Distances depuis… » : la ligne choisie se voit (28 nov.)
  sortiesquartier: async (p) => { await ECRANS.sortiesdepuis(p); await feuille(p).locator('.menu-row', { hasText: 'Un autre quartier' }).click(); await p.locator('.peek-card .now-open').click(); await p.waitForTimeout(1200); await feuille(p).locator('.ev-fromicon').first().click(); await p.waitForTimeout(400); }, // v552 : le quartier choisi à la croix encadré
  weekend: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.wk-hero').click(); await p.waitForTimeout(1200); }, // v546
  weekendrespire: async (p) => { await ECRANS.weekend(p); await feuille(p).locator('.wk-respire').click({ timeout: 8000 }); await p.waitForTimeout(800); }, // v642 : Rues sans voitures depuis Ce week-end
  weekendfiltres: async (p) => { await ECRANS.weekend(p); await feuille(p).locator('.wk-filt').click(); await p.waitForTimeout(500); }, // v724 (D)
  weekendgratuit2: async (p) => { await ECRANS.weekendfiltres(p); await feuille(p).locator('.form-switch').click(); await p.waitForTimeout(300); await feuille(p).locator('.sheet-foot button').first().click(); await p.waitForTimeout(1200); }, // v724 : Gratuit allumé, le chiffre sur Filtres
  weekenddim: async (p) => { await ECRANS.weekend(p); await feuille(p).locator('.wk-ticket').first().click(); await p.waitForTimeout(1200); }, // v724 : samedi éteint
  weekendaide: async (p) => { await ECRANS.weekend(p); await p.locator('#sheet .title-help').click(); await p.waitForTimeout(500); }, // v597
  weekendrub: async (p) => { await ECRANS.weekend(p); await feuille(p).locator('.wk-tile').first().click(); await p.waitForTimeout(1200); },
  sortiestypes: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-typesbtn').click(); await p.waitForTimeout(400); }, // v554 : la page Types de sorties
  sortiesfiltre: async (p) => { await ECRANS.sortiestypes(p); for (const t of ['scene', 'famille', 'cine', 'balade', 'chiner', 'fete', 'atelier', 'autre']) await feuille(p).locator(`[data-type="${t}"]`).click();
    await feuille(p).locator('.ev-themeadd input').first().fill('jazz'); await feuille(p).locator('.ev-themeadd .btn').first().click(); /* v660 : deux champs (thème à ajouter, thème à écarter) ; le premier ajoute */ await p.waitForTimeout(300);
    await feuille(p).locator('.sheet-foot .btn.c-add, .btn.c-add.solid').last().click(); await p.waitForTimeout(1000); }, // v554 : Expos et Concerts, et le thème jazz
  weekendviseur: async (p) => { await ECRANS.weekenddepart(p); await feuille(p).locator('.menu-row', { hasText: 'Ma position' }).click(); await p.waitForTimeout(1500); }, // v560 : « Ma position » dans Distances depuis…
  nouvelles: async (p) => { await p.evaluate(() => localStorage.setItem('carte-paris.nouvelles', JSON.stringify({ at: Date.now() - 3 * 864e5, seen: ['101', '102'], fresh: [], since: null }))); await ECRANS.sorties(p); await p.waitForTimeout(800); }, // v556 : 3 nouvelles depuis 3 jours
  nouvelleslist: async (p) => { await ECRANS.nouvelles(p); await feuille(p).locator('.news-btn').click(); await p.waitForTimeout(800); },
  sortiesintro: async (p) => { await p.evaluate(() => localStorage.removeItem('carte-paris.sorties-3-choses')); await ECRANS.sorties(p); }, // v560 (C)
  sortiesaide: async (p) => { await ECRANS.sorties(p); await p.locator('#sheetTitle .title-help').click(); await p.waitForTimeout(400); }, // v560 (B)
  sortiesmontre: async (p) => { await ECRANS.sortiesaide(p); await feuille(p).locator('.help-pic').nth(2).click(); await p.waitForTimeout(900); }, // v560 : « Types » entouré
  weekenddepart: async (p) => { await ECRANS.weekendrub(p); await feuille(p).locator('.wk-mebtn').click(); await p.waitForTimeout(400); }, // v560 (2A)
  sortiesnot: async (p) => { await ECRANS.sortiestypes(p); const i = feuille(p).locator('.ev-themeadd input').last(); await i.fill('brocante'); await feuille(p).locator('.ev-themeadd .btn').last().click(); await p.waitForTimeout(300);
    await feuille(p).locator('.btn.c-add.solid').last().click(); await p.waitForTimeout(1000); }, // v561 : « brocante » écarté
  sortiestoutvoir: async (p) => { await ECRANS.sortiesnot(p); await feuille(p).locator('.ev-typesnote .btn').click(); await p.waitForTimeout(800); }, // v561 (E4 A)
  weekendgratuit: async (p) => { await ECRANS.weekend(p); await feuille(p).locator('.wk-tile').first().click(); await p.waitForTimeout(1200); }, // v563 : la tuile Gratuit, la première
  weekendoeil: async (p) => { await ECRANS.weekendexpos(p); await feuille(p).locator('.wk-main').first().click(); await p.waitForTimeout(800); await feuille(p).locator('.sheet-foot button').first().click(); await p.waitForTimeout(1200); }, // v598 : l'œil après un aller-retour
  sortiesoeil: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-main').first().click(); await p.waitForTimeout(800); await feuille(p).locator('.sheet-foot button').first().click(); await p.waitForTimeout(1200); }, // v598
  weekendecart: async (p) => { await ECRANS.weekendexpos(p); await feuille(p).locator('.wk-out').first().click(); await p.waitForTimeout(500); await feuille(p).locator('.sheet-foot button').first().click(); await p.waitForTimeout(1200); }, // v599 : après une croix, Ce week-end et « Écartées (1) »
  weekendecartees: async (p) => { await ECRANS.weekendecart(p); await p.waitForTimeout(6500); await feuille(p).locator('.wk-outrow').click({ timeout: 8000 }); await p.waitForTimeout(1200); }, // v599 (après le message)
  sortierubrique: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-main').first().click(); await p.waitForTimeout(800); await feuille(p).locator('.fiche-row', { hasText: 'Pas la bonne rubrique' }).click(); await p.waitForTimeout(500); }, // v600
  sortierangee: async (p) => { await ECRANS.sortierubrique(p); await feuille(p).locator('.chip', { hasText: 'Sport' }).click(); await p.waitForTimeout(800); await feuille(p).locator('.fiche-row', { hasText: 'Rangée par toi' }).scrollIntoViewIfNeeded(); }, // v600
  typesquartiers: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-typesbtn').click(); await p.waitForTimeout(600); await feuille(p).locator('.wk-areas .chip', { hasText: /^11e$/ }).click(); await p.waitForTimeout(300); await feuille(p).locator('.wk-areas').scrollIntoViewIfNeeded(); }, // v601
  weekendquartiers: async (p) => { await ECRANS.typesquartiers(p); await feuille(p).locator('.sheet-foot button', { hasText: 'Enregistrer' }).click(); await p.waitForTimeout(1200); await feuille(p).locator('.wk-hero').click(); await p.waitForTimeout(1500); }, // v601
  reglagessaison: async (p) => { await ECRANS.sorties(p); await p.locator('#sheet .title-maj:not(.title-help)').last().click(); await p.waitForTimeout(600); await feuille(p).locator('button', { hasText: 'De saison' }).first().click(); await p.waitForTimeout(600); }, // v602
  weekendexpos: async (p) => { await ECRANS.weekend(p); await feuille(p).locator('.wk-tile', { hasText: 'Expos' }).click(); await p.waitForTimeout(1200); }, // v564 : une rubrique (Gratuit est désormais la première tuile)
  sortiesmini: async (p) => { await ECRANS.sorties(p); await p.locator('#sheetMin').click(); await p.waitForTimeout(300); },
  // v212 : Sorties → Chercher une sortie (agenda simulé), puis Expos → Chercher une expo
  chercher: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-findrow').click(); await feuille(p).locator('input[type=search]').fill('jazz'); await feuille(p).locator('.ring-title').waitFor(); await p.waitForTimeout(300); },
  chercherexpo: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.tabs-line button', { hasText: 'Expos' }).click(); await p.waitForTimeout(900); await feuille(p).locator('.ev-findrow', { hasText: 'Chercher une expo' }).click(); await feuille(p).locator('input[type=search]').fill('photo'); await feuille(p).locator('.ring-title').waitFor(); await p.waitForTimeout(300); },
  salles: async (p) => { await ECRANS.sorties(p); await feuille(p).locator('.ev-more, .fiche-row', { hasText: 'Mes salles' }).first().click(); await p.waitForSelector('#sheet .ring-title'); await p.waitForTimeout(300); },
  // v167 : le lieu d'une sortie gardé en favori d'un appui (la page se redessine, le message propose Modifier et Annuler)
  // (puis « Annuler » dans le message : le lieu ajouté ne doit pas gêner les écrans suivants, qui partagent le même stockage)
  sortiefavori: async (p) => { await ECRANS.sortie(p); await feuille(p).locator('button', { hasText: 'en favori' }).first().click(); await p.waitForTimeout(500); await p.locator('#toast .toast-act', { hasText: 'Annuler' }).click(); await p.waitForTimeout(300); },
  // v168 : un jour gratuit à venir, puis un de ses lieux (heures de ce jour-là, Prévoir ce …)
  gratuitjour: async (p) => { await ECRANS.gratuit(p); const b = feuille(p).locator('.item-main', { hasText: /^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/i }).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await p.waitForSelector('#sheet .ev-list'); await p.waitForTimeout(300); },
  gratuitlieu: async (p) => { await ECRANS.gratuitjour(p); await feuille(p).locator('.ev-main').first().click(); await p.waitForTimeout(400); },
  gratuitprevoir: async (p) => { await ECRANS.gratuitlieu(p); await feuille(p).locator('button', { hasText: /^\s*Prévoir ce/ }).click(); await p.waitForTimeout(400); },
  // v172 : « Vouliez-vous dire » sous le champ Artiste (Invader est déjà dans mes lieux)
  artisteaide: async (p) => { await ECRANS.vuenstreet(p); await feuille(p).locator('input[list="artist-names"]').fill('Invadr'); await p.waitForTimeout(500); },
  vuenstreet: async (p) => { await ECRANS.vuenpassant(p); await feuille(p).locator('.seg button', { hasText: 'Street art' }).click(); await p.waitForTimeout(300); },
  passage: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('button', { hasText: 'Impression' }).click(); await p.waitForTimeout(300); },
  fichepassages: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-sec', { hasText: /impressions/i }).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); },
  curiosites: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await feuille(p).locator('button', { hasText: 'Curiosités' }).first().click(); await p.waitForSelector('#sheet .ring-title'); await p.waitForTimeout(400); },
  plaque: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await feuille(p).locator('button', { hasText: 'Curiosités' }).first().click(); await p.waitForSelector('#sheet .ring-title'); await feuille(p).locator('.item-main').first().click(); await p.waitForSelector('#sheet .plaque-text'); await p.waitForTimeout(300); },
  plaques: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await feuille(p).locator('button', { hasText: 'Curiosités' }).first().click(); await p.waitForSelector('#sheet .ring-title'); await feuille(p).locator('button', { hasText: 'Toutes les plaques' }).click(); await p.waitForTimeout(400); },
  donneeplaques: async (p) => { await reglage(p, 'Mise à jour et confidentialité'); await feuille(p).locator('button', { hasText: 'Données de l' }).click(); await feuille(p).locator('.menu-row', { hasText: 'Plaques commémoratives' }).first().click(); await p.waitForTimeout(600); },
  journal: async (p) => { await p.evaluate(() => document.getElementById('btnMyParis').click()); /* le bouton peut être rangé dans ⋯ Plus */ await p.waitForTimeout(600); await feuille(p).locator('button', { hasText: /^\s*Liste\s*$/ }).click(); await p.waitForTimeout(400); }, // v426, v445 : Mon journal en calendrier, sa liste par « Liste »
  /* v244 : la page Horaires d'un lieu (fiche → Pratique → Horaires), puis avec « Fermé à midi » allumé */
  horaires: async (p) => { await ECRANS.fiche(p); await feuille(p).locator('.fiche-row', { hasText: /^\s*Horaires/ }).click(); await p.waitForSelector('#sheet .seg.days'); },
  horairesmidi: async (p) => { await ECRANS.horaires(p); await feuille(p).locator('[role="switch"]', { hasText: 'Fermé à midi' }).click(); await p.waitForTimeout(200); },
  prevoir: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.btn.c-disc', { hasText: /Prévoir|Prévu/ }).click(); await p.waitForTimeout(300); },
  prevoirautre: async (p) => { await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').click() /* toujours le même lieu : un écran d'avant peut avoir ajouté une goutte */; await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.btn.c-disc', { hasText: /Prévoir|Prévu/ }).click(); await feuille(p).locator('.seg button', { hasText: 'Autre jour' }).click(); await feuille(p).locator('.seg button', { hasText: 'Heure précise' }).click(); await p.waitForTimeout(300); },
  securite: async (p) => { await ECRANS.ousuisje(p); await feuille(p).locator('.delinq .dq-row').first().scrollIntoViewIfNeeded(); }, // v612 : Sécurité · 9e (maquette validée)
  securite1: async (p) => { await p.context().setGeolocation({ latitude: 48.8606, longitude: 2.3410 }); try { await ECRANS.securite(p); } finally { await p.context().setGeolocation({ latitude: 48.8812, longitude: 2.3361 }); } }, // 1er : tout au bord droit
  securite20: async (p) => { await p.context().setGeolocation({ latitude: 48.8640, longitude: 2.3980 }); try { await ECRANS.securite(p); } finally { await p.context().setGeolocation({ latitude: 48.8812, longitude: 2.3361 }); } }, // 20e : moins que Paris
  ousuisje: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await p.locator('#sheet .tool', { hasText: 'Où suis' }).click(); await p.waitForSelector('#sheet .where-big'); await p.waitForTimeout(900); },
  memeauteur: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await feuille(p).locator('button', { hasText: 'Monuments' }).first().click(); await p.waitForSelector('#sheet .items'); await p.locator('#sheet button', { hasText: 'Du même auteur' }).first().click(); await p.waitForSelector('#sheet .items .item-main'); await p.waitForTimeout(300); },
  respire: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await p.locator('#sheet .tool', { hasText: 'Itinéraire' }).click(); await p.locator('#sheet button', { hasText: 'Rues sans voitures' }).click(); await p.waitForSelector('#sheet .items .plan-time'); await p.waitForTimeout(300); },
  itineraire: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await p.locator('#sheet .tool', { hasText: 'Itinéraire' }).click(); await p.waitForTimeout(300); }, // v253 : la page Itinéraire
  respirecarte: async (p) => { await p.locator('#btnNear').click(); await p.waitForTimeout(900); await p.locator('#sheet .tool', { hasText: 'Itinéraire' }).click(); await p.locator('#sheet button', { hasText: 'Rues sans voitures' }).click(); await p.locator('#sheet .items .item-main').first().click(); await p.waitForSelector('.respire-zone'); await p.waitForTimeout(400); },
  // v211 : page Métro d'un lieu. « metroplan » : tout près, à pied. « metrosans » : aucun métro trouvé (position simulée loin de toute station, relue après un rechargement, puis remise).
  metroplan: async (p) => { await ECRANS.fiche(p); await feuille(p).locator('button.c-metro', { hasText: 'Métro' }).first().click(); await p.waitForSelector('#sheet .plan'); await p.waitForTimeout(400); },
  metrosans: async (p) => {
    await p.context().setGeolocation({ latitude: 48.8014, longitude: 2.1301 });
    try {
      await p.goto(URL_APPLI); await p.waitForTimeout(600);
      if (await p.locator('#sheet:not([hidden])').count()) await p.locator('#sheetClose').click();
      await p.locator('.leaflet-marker-icon[aria-label^="Musée de la Vie romantique"]').dispatchEvent('click'); await p.waitForSelector('#sheet .go-bar');
      await feuille(p).locator('button.c-metro', { hasText: 'Métro' }).first().click();
      await p.waitForSelector('#sheet .summary:has-text("Pas de trajet simple en métro")');
    } finally { await p.context().setGeolocation({ latitude: 48.8812, longitude: 2.3361 }); }
  },
  station: async (p) => { await p.locator('#btnMetro').click(); await p.waitForSelector('#sheet .stack'); await p.waitForTimeout(400); },
  mesphotos: async (p) => { await reglage(p, 'Mes photos'); await p.waitForTimeout(800); }, // v621
  mesphotosplein: async (p) => { await p.evaluate(async () => { // v621 : 4 photos de test rangées comme les vraies (IndexedDB), sur deux lieux
    const cv = Object.assign(document.createElement('canvas'), { width: 400, height: 300 }); const g = cv.getContext('2d');
    const blob = async (c) => { g.fillStyle = c; g.fillRect(0, 0, 400, 300); return new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.8)); };
    const db = await new Promise((ok, ko) => { const r = indexedDB.open('carte-paris-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = ko; });
    const ids = ['test-ph-1', 'test-ph-2', 'test-ph-3', 'test-ph-4']; const cols = ['#b8a48f', '#a9b4a0', '#9fa9b6', '#c9bfae'];
    for (let i = 0; i < 4; i++) { const b = await blob(cols[i]); await new Promise((ok) => { const t = db.transaction('photos', 'readwrite'); t.objectStore('photos').put(b, ids[i]); t.oncomplete = ok; }); }
    const st = JSON.parse(localStorage.getItem('carte-paris.v1')); st.points[0].photos = ids.slice(0, 3); st.points[1].photos = [ids[3]]; localStorage.setItem('carte-paris.v1', JSON.stringify(st)); });
    await p.reload(); await p.waitForTimeout(800); await reglage(p, 'Mes photos'); await p.waitForTimeout(1200); },
  sansphoto: async (p) => { await reglage(p, 'Mes photos'); await p.waitForTimeout(400); await feuille(p).locator('.tabs-line button', { hasText: 'Sans photo' }).click(); await p.waitForTimeout(400); },
  sauvegarde: async (p) => { await reglage(p, 'Sauvegarde'); await p.waitForTimeout(300); },
  sauvegardecles: async (p) => { await p.evaluate(() => { localStorage.setItem('carte-paris.carto', 'a'.repeat(32)); localStorage.setItem('carte-paris.meteofrance', 'b'.repeat(40)); }); await p.reload(); await p.waitForTimeout(800); await ECRANS.sauvegarde(p); await feuille(p).locator('label', { hasText: 'Avec ma clé Météo-France' }).scrollIntoViewIfNeeded(); }, // v620 : les deux cases de clés (clés factices)
  envoyerproche: async (p) => { await ECRANS.sauvegarde(p); await feuille(p).locator('button', { hasText: 'Envoyer à un proche' }).click(); await p.waitForTimeout(300); }, // v180
  restaurer: async (p) => { await reglage(p, 'Restaurer ou importer'); await p.waitForTimeout(300); },
  aide: async (p) => { await reglage(p, 'Aide'); await feuille(p).locator('.help-item summary').first().click(); }, // v258 : la première rubrique est la Prise en main
  boutons: async (p) => { await reglage(p, 'Boutons de la carte'); await p.waitForTimeout(300); },
  texte: async (p) => { await reglage(p, 'Taille du texte'); await p.waitForTimeout(300); },
  pas: async (p) => { await reglage(p, 'Mon pas'); await p.waitForTimeout(300); },
  // v505 : mon allure réglée (un appui sur +), la Boucle à courir (plan des rues téléchargé depuis l'appli servie), et un parcours gardé avec sa durée en courant
  pasallure: async (p) => { await ECRANS.pas(p); await feuille(p).locator('button[data-step="run:-1"]').click(); await p.waitForTimeout(300); },
  boucle: async (p) => {
    await ECRANS.itineraire(p); await feuille(p).locator('.menu-row', { hasText: 'Boucle à courir' }).click(); await p.waitForTimeout(300);
    const get = feuille(p).locator('button', { hasText: 'Télécharger le plan des rues' });
    if (await get.count()) await get.click();
    await p.waitForSelector('#sheet .summary, #sheet .empty', { timeout: 30000 }); await p.waitForTimeout(800);
  },
  // v507 : Chez moi enregistré (rue de Douai, près du point de test) et « Partir de chez moi » allumé depuis la page de la boucle
  bouclechezmoi: async (p) => {
    await p.evaluate(() => { const k = 'carte-paris.v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o.home = { lat: 48.8830, lng: 2.3330, label: '10 rue de Douai' }; o.homeOn = false; localStorage.setItem(k, JSON.stringify(o)); });
    await p.reload(); await p.waitForTimeout(600); if (await p.locator('#sheet:not([hidden])').count()) await p.locator('#sheetClose').click();
    await ECRANS.boucle(p); await feuille(p).locator('.menu-row[role="switch"]', { hasText: 'Partir de chez moi' }).click();
    await p.waitForSelector('#sheet .summary, #sheet .empty', { timeout: 30000 }); await p.waitForTimeout(800);
  },
  // v507 : « Annuler » du message remet ma position, la page de la boucle le dit
  bouclechezmoiannule: async (p) => { await ECRANS.bouclechezmoi(p); await p.locator('#toast button, .toast button', { hasText: 'Annuler' }).first().click(); await p.waitForSelector('#sheet .summary, #sheet .empty', { timeout: 30000 }); await p.waitForTimeout(800); },
  boucleallure: async (p) => { await ECRANS.pasallure(p); await p.locator('#sheetClose').click(); await p.waitForTimeout(300); await ECRANS.boucle(p); },
  boucleparcours: async (p) => {
    await ECRANS.boucleallure(p); await feuille(p).locator('button', { hasText: 'Dans Mes parcours' }).click(); await p.waitForTimeout(300);
    await p.locator('#sheetClose').click(); await p.waitForTimeout(300); await ECRANS.itineraire(p); await feuille(p).locator('.menu-row', { hasText: 'Mes parcours' }).click(); await p.waitForTimeout(600);
    await feuille(p).locator('.item-main', { hasText: 'Boucle de 5 km' }).first().click(); await p.waitForTimeout(600);
  },
  // v320 : Mesurer mon pas. Position simulée précise (départ possible), puis 800 m plus au nord après 12 min 40 s (horloge simulée).
  mesure: async (p) => { await ECRANS.pas(p); await feuille(p).locator('button[data-measure="normal"]').click(); await p.waitForSelector('#sheet button:has-text("Partir"):not([disabled])'); await p.waitForTimeout(200); },
  mesuremarche: async (p) => { await p.clock.install(); await ECRANS.mesure(p); await feuille(p).locator('button', { hasText: 'Partir' }).click(); await p.clock.runFor(312e3); await p.context().setGeolocation({ latitude: 48.8812 + 450 / 1.3 / 111195, longitude: 2.3361, accuracy: 8 }); await p.waitForTimeout(400); },
  mesurefin: async (p) => { await ECRANS.mesuremarche(p); await p.clock.runFor(448e3); await p.context().setGeolocation({ latitude: 48.8812 + 1005 / 1.3 / 111195, longitude: 2.3361, accuracy: 8 }); await p.waitForSelector('#sheet .mesure-res'); await p.context().setGeolocation({ latitude: 48.8812, longitude: 2.3361 }); await p.waitForTimeout(200); },
  // v214 : les trois pages de réglages souples, et Cercles rangé dans Distances et durées
  alertes: async (p) => { await reglage(p, 'Alertes et bandeau'); await p.waitForTimeout(300); },
  fichelignes: async (p) => { await reglage(p, 'Fiche d\'un lieu'); await p.waitForTimeout(300); },
  // v240 : Réglages → Favoris (étoile ou cœur)
  favstyle: async (p) => { await reglage(p, 'Favoris'); await p.waitForTimeout(300); },
  distances: async (p) => { await reglage(p, 'Distances et durées'); await p.waitForTimeout(300); },
  cercles: async (p) => { await reglage(p, 'Distances et durées'); await feuille(p).locator('.menu-row', { hasText: 'Cercles' }).click(); await p.waitForTimeout(300); },
  essentiel: async (p) => { await ECRANS.boutons(p); await feuille(p).locator('.menu-row', { hasText: 'L\'essentiel' }).click(); await p.waitForTimeout(300); },
  nombouton: async (p) => { await ECRANS.boutons(p); await feuille(p).locator('.tool-rename').nth(1).click(); await p.waitForTimeout(300); },
  nomscarte: async (p) => { // v139 : « Noms à côté des boutons » allumé, avec un nom choisi
    await p.evaluate(() => { const k = 'carte-paris.v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o.toolLabels = true; o.toolNames = { home: 'Chez moi', pratique: 'Eau et toilettes' }; o.moreTools = ['velib']; localStorage.setItem(k, JSON.stringify(o)); });
    await p.goto(URL_APPLI); await p.waitForTimeout(700);
  },
  velibcarte: async (p) => { await p.evaluate(() => document.getElementById('btnVelib').click()); /* le bouton peut être rangé dans ⋯ Plus */ await p.waitForSelector('#sheet .items'); await feuille(p).locator('button', { hasText: 'Toutes les stations sur la carte' }).click(); await p.waitForTimeout(600); },
  velibloin: async (p) => { await ECRANS.velibcarte(p); await dezoome(p, 4); },
  velibstation: async (p) => { await ECRANS.velibcarte(p); await p.locator('.vb-pin').first().click(); await p.waitForSelector('#sheet .go-bar'); },
  pratcarte: async (p) => { await p.evaluate(() => document.getElementById('btnPratique').click()); await p.waitForSelector('#sheet .items'); const allumer = feuille(p).locator('button', { hasText: 'Toutes les fontaines' }); if (await allumer.count()) await allumer.click(); else await p.locator('#sheetClose').click(); /* calque gardé allumé par l'écran d'avant */ await p.waitForTimeout(600); if (await p.locator('#layerNote:not([hidden])').count()) await p.locator('#layerNote').click(); await p.waitForTimeout(700); },
  pratlieu: async (p) => { await ECRANS.pratcarte(p); await p.locator('.pr-pin.lite').first().dispatchEvent('click'); await p.waitForSelector('#sheet .go-bar'); },
  filtrearr: async (p) => { await p.locator('.chip.filters').click(); await p.waitForTimeout(300); await feuille(p).locator('.arr-pick').scrollIntoViewIfNeeded(); }, // v182
  filtrearrcarte: async (p) => { await ECRANS.filtrearr(p); await feuille(p).locator('.arr-pick .arr', { hasText: /^9e/ }).click(); await p.waitForTimeout(700); }, // v202 : la liste « Mes lieux du 9e » sous la carte
  arrlistereduite: async (p) => { await ECRANS.filtrearrcarte(p); await p.locator('#sheetMin').click(); await p.waitForTimeout(300); }, // v202
  arrlistevide: async (p) => { // v202 : un appui sur la carte, dans un arrondissement voisin sans lieu de test (le 2e)
    await ECRANS.filtrearrcarte(p);
    const at = await p.evaluate(() => { for (const e of document.querySelectorAll('.arr-num')) { if (parseInt(e.textContent, 10) === 2) { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; } } return null; });
    if (!at) throw new Error('numéro du 2e pas trouvé sur la carte');
    await p.mouse.click(at.x + 16, at.y + 12); await p.waitForTimeout(600);
    await feuille(p).getByText('Aucun de tes lieux dans cet arrondissement').waitFor({ timeout: 3000 });
  },
  filtrescalques: async (p) => { await p.locator('.chip.filters').click(); await p.waitForTimeout(300); await feuille(p).locator('.menu-group', { hasText: 'Transports et vélo' }).scrollIntoViewIfNeeded(); }, // v660 : depuis la v627, les couches sont dans Filtres, en rubriques (FILTER_GROUPS)
  mesbus: async (p) => { await reglage(p, 'Mes lignes de bus'); await p.waitForTimeout(1500); await feuille(p).locator('input[type="search"]').fill('38'); await p.waitForTimeout(300); }, // v228
  chercherartiste: async (p) => { await p.locator('#btnSearch').click(); await feuille(p).locator('input').first().fill('monet'); await p.waitForTimeout(800); }, // v373 : Mes artistes dans la loupe
  chercherbus: async (p) => { await p.locator('#btnSearch').click(); await feuille(p).locator('input').first().fill('38'); await p.waitForSelector('#sheet .bus-name'); }, // v234
  plushaut: async (p) => { // v660 : depuis la v626, ⋯ Plus n'apparaît que si un bouton y est rangé ; on y range Favoris le temps de l'écran
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('carte-paris.v1')); s.moreChips = ['fav']; localStorage.setItem('carte-paris.v1', JSON.stringify(s)); }); await p.goto(URL_APPLI); await p.waitForTimeout(700);
    await p.locator('.chip.more-chip').click(); await p.waitForTimeout(300);
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('carte-paris.v1')); delete s.moreChips; localStorage.setItem('carte-paris.v1', JSON.stringify(s)); }); // le prochain écran repart de la barre d'avant
  },
  // v719 : la roue du titre de ⋯ Plus ouvre Barre du haut ; « ← Plus » y ramène
  plusroue: async (p) => {
    const titre = async (t) => { await p.waitForTimeout(250); const s = await p.locator('#sheetTitle').textContent(); if (!s.includes(t)) throw new Error(`titre « ${s.trim()} », attendu « ${t} »`); };
    await ECRANS.plushaut(p); await p.locator('#sheetTitle [aria-label="Régler la barre du haut"]').click(); await titre('Barre du haut');
    await feuille(p).locator('button', { hasText: '← Plus' }).last().click(); await titre('Plus');
    const h = await p.locator('#sheetTitle').evaluate((e) => e.getBoundingClientRect().height); if (h > 60) throw new Error(`titre sur deux lignes (${h} px)`);
  },
  barrehaut: async (p) => { await reglage(p, 'Barre du haut'); await p.waitForTimeout(300); },
  // v718 : le nom d'une catégorie touché dans Barre du haut ouvre Modifier la catégorie ; Annuler puis Enregistrer y ramènent, le nouveau nom affiché
  barremodif: async (p) => { await ECRANS.barrehaut(p); await feuille(p).locator('[data-cat-edit]').first().click(); await feuille(p).locator('input[type=text]').first().waitFor(); },
  barrerenomme: async (p) => {
    const titre = async (t) => { await p.waitForTimeout(250); const s = await p.locator('#sheetTitle').textContent(); if (!s.includes(t)) throw new Error(`titre « ${s.trim()} », attendu « ${t} »`); };
    await ECRANS.barremodif(p);
    await feuille(p).locator('button', { hasText: /^Annuler$/ }).click(); await titre('Barre du haut');
    await feuille(p).locator('[data-cat-edit]').first().click(); await feuille(p).locator('input[type=text]').first().fill('Mes restos');
    await feuille(p).locator('button', { hasText: /^Enregistrer$/ }).click(); await titre('Barre du haut');
    if (!(await feuille(p).locator('[data-cat-edit]', { hasText: 'Mes restos' }).count())) throw new Error('nouveau nom absent de Barre du haut');
    if (!(await p.locator('#chips button', { hasText: 'Mes restos' }).count())) throw new Error('nouveau nom absent de la barre');
  },
  // v519 : un grand lieu dans mes lieux ; le bas de sa fiche (« Au programme », dernière ligne de Pratique), puis la page ouverte (ouvert par la loupe)
  fichegrandlieu: async (p) => { await avecLieu(p, { id: 'gp', name: 'Grand Palais', cat: 'culture', lat: 48.8660, lng: 2.3126, address: 'Avenue Winston-Churchill, 8e (entrée Clemenceau)' }); await p.locator('#btnSearch').click(); await feuille(p).locator('input').first().fill('grand palais'); await p.waitForTimeout(800); await feuille(p).locator('button, .item-main').filter({ hasText: 'Grand Palais' }).first().click(); await p.waitForSelector('#sheet .go-bar'); await feuille(p).locator('.fiche-toc').last().scrollIntoViewIfNeeded(); await p.waitForTimeout(300); },
  fichegrandlieuprog: async (p) => { await ECRANS.fichegrandlieu(p); await feuille(p).locator('.fiche-row', { hasText: 'Au programme' }).click(); await p.waitForTimeout(1200); },
  vide: async (p) => { await p.evaluate(() => localStorage.removeItem('carte-paris.v1')); await p.goto(URL_APPLI); await p.waitForTimeout(700); }, // en dernier : efface les lieux de ce contexte
};
// v237 : un lieu de plus (et sa photo, dessinée ici, rangée dans la base des photos) le temps d'un écran ; le fichier d'état est remis ensuite.
async function avecLieu(p, pt) {
  const avant = await p.evaluate(async (pt) => {
    const k = 'carte-paris.v1'; const brut = localStorage.getItem(k); const o = JSON.parse(brut);
    o.points.push({ address: '', hours: '', created: Date.now() - 864e5 * 5, ...pt });
    localStorage.setItem(k, JSON.stringify(o));
    for (const id of pt.photos ?? []) {
      const c = document.createElement('canvas'); c.width = 960; c.height = 720; const g = c.getContext('2d');
      const sky = g.createLinearGradient(0, 0, 0, 720); sky.addColorStop(0, '#e9e4d6'); sky.addColorStop(1, '#8a6b4e'); g.fillStyle = sky; g.fillRect(0, 0, 960, 720);
      g.strokeStyle = '#3b2f25'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(480, 120); g.lineTo(i * 120, 0); g.stroke(); }
      g.fillStyle = '#5b4636'; g.fillRect(0, 200, 300, 520); g.fillRect(660, 200, 300, 520); g.fillStyle = '#f3d27a'; for (let y = 260; y < 640; y += 110) { g.fillRect(40, y, 200, 70); g.fillRect(720, y, 200, 70); }
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
      await new Promise((res, rej) => { const q = indexedDB.open('carte-paris-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('photos'); q.onsuccess = () => { const t = q.result.transaction('photos', 'readwrite'); t.objectStore('photos').put(blob, id); t.oncomplete = () => { q.result.close(); res(); }; t.onerror = rej; }; q.onerror = rej; });
    }
    return brut;
  }, pt);
  await p.reload(); await p.waitForTimeout(600);
  if (await p.locator('#sheet:not([hidden])').count()) await p.locator('#sheetClose').click();
  await p.evaluate((brut) => localStorage.setItem('carte-paris.v1', brut), avant);
}
async function avecListe(p, ids) {
  const avant = await p.evaluate((liste) => {
    const k = 'carte-paris.v1'; const brut = localStorage.getItem(k); const o = JSON.parse(brut);
    const d = new Date(); const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
    liste.forEach((id, i) => { const pt = o.points.find((x) => x.id === id); if (pt) pt.ticket = { at, list: i + 1 }; });
    localStorage.setItem(k, JSON.stringify(o)); return brut;
  }, ids);
  await p.reload(); await p.waitForTimeout(600);
  if (await p.locator('#sheet:not([hidden])').count()) await p.locator('#sheetClose').click();
  await p.evaluate((brut) => localStorage.setItem('carte-paris.v1', brut), avant);
}
const choisis = (process.env.ECRANS || Object.keys(ECRANS).join(',')).split(',');

const b = await chromium.launch({ env: { ...process.env, LANG: 'fr_FR.UTF-8', LANGUAGE: 'fr' } }); // v208 : navigateur en français (heures 23:35, dates 19/11/2026)
const lignes = []; let defauts = 0;
for (const [vw, vh] of LARGEURS) for (const theme of THEMES) {
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2, geolocation: { latitude: 48.8812, longitude: 2.3361 }, permissions: ['geolocation'], locale: 'fr-FR', timezoneId: 'Europe/Paris', /* v208 : champs date et heure comme sur un téléphone en français (23:35, pas 11:35 PM) */ colorScheme: theme, serviceWorkers: 'block', bypassCSP: true });
  const page = await ctx.newPage(); const erreurs = []; page.on('pageerror', (e) => erreurs.push(e.message));
  await page.route(/opendata\.paris\.fr/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify((new URL(r.request().url()).searchParams.get('where') ?? '').includes(`date_start <= "${demainIso}`) ? AGENDA_DEMAIN : AGENDA) })); // v676 : l'agenda de demain
  await page.route(/cdn\.paris\.fr/, (r) => r.fulfill({ status: 200, contentType: 'image/png', path: 'icons/icon-512.png' })); // photo de sortie simulée
  await page.route(/tile|cartocdn|openstreetmap|open-meteo|wikidata|overpass|nominatim|geopf|wikipedia|velib|smoove/, (r) => r.abort());
  await page.route(/velib-disponibilite/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(VELIB) }));
  await page.route(/fontaines-a-boire/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FONTAINES) }));
  await page.route(/sanisettesparis/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(SANISETTES) }));
  // v197 : deux secteurs « Paris Respire » près des lieux de test (contour réel de Trudaine ; « Martyrs » = le même, décalé)
  { const T = [[48.88184, 2.33991], [48.8827, 2.34443], [48.88178, 2.34479], [48.88203, 2.34628], [48.88193, 2.34649], [48.88047, 2.34629], [48.87883, 2.34527], [48.87996, 2.34036], [48.88032, 2.34055], [48.88177, 2.33986]];
    await page.route(/data\/respire\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'Paris Data', updated: '2026-11-18', secteurs: [{ nom: 'Trudaine', rings: [T] }, { nom: 'Martyrs', rings: [T.map(([la, ln]) => [la - 0.0035, ln - 0.004])] }] }) })); }
  await page.route(/data\/oeuvres\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'OpenStreetMap', updated: '2026-11-18', ...ART_RUE }) })); // v170 : liste rangée dans l'appli
  await page.route(/nominatim\.openstreetmap\.org/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(RECHERCHE) })); // v184
  await page.route(/data\.geopf\.fr\/geocodage/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ features: [] }) }));
  // v198 : « Où suis-je ? » — adresse simulée (IGN) et origine du nom de la rue (vraie phrase du jeu de la Ville)
  await page.route(/data\.geopf\.fr\/geocodage\/reverse/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ features: [{ geometry: { coordinates: [2.3361, 48.8812] }, properties: { label: '62 Rue des Archives 75003 Paris', type: 'housenumber', citycode: '75103', street: 'Rue des Archives' } }] }) }));
  await page.route(/data\/voies\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'Paris Data', updated: '2026-11-18', voies: { 'rue des archives': 'Cette voie longe les bâtiments des Archives nationales.' } }) }));
  // v198 : auteur des monuments simulé (l'immeuble PA00085808 de test, et deux autres édifices du même auteur)
  await page.route(/data\/architectes\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'Mérimée', updated: '2026-11-18', items: [
    { r: 'PA00085808', t: 'Immeuble', a: ['Guimard Hector (architecte)'], d: '1898', lat: 48.8805, lng: 2.335 },
    { r: 'PA00086001', t: 'Castel Béranger', a: ['Guimard Hector (architecte)'], d: '1895, 1898', lat: 48.8527, lng: 2.2742 },
    { r: 'PA00086002', t: 'Synagogue de la rue Pavée', a: ['Guimard Hector (architecte)'], d: '1913', lat: 48.8554, lng: 2.3601 }] }) }));
  // v200 : une gare de RER et un arrêt de tram près des lieux de test (exemples ; les vrais arrivent avec le robot)
  await page.route(/data\/gares\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'IDFM', updated: '2026-11-18', stations: [{ n: 'Gare du Nord', m: 'R', l: ['B', 'D'], lat: 48.8809, lng: 2.3553 }, { n: 'Porte de la Chapelle', m: 'T', l: ['3b'], lat: 48.8977, lng: 2.3592 }] }) }));
  // v199 : la vraie sortie du métro Blanche (référentiel IDFM, lu le 18 nov. 2026)
  await page.route(/data\/acces\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'IDFM', updated: '2026-11-18', items: [{ n: 'bd de Clichy', s: '1', lat: 48.88367, lng: 2.33288 }] }) }));
  // v245 : Monuments — deux immeubles protégés par la Ville et un édifice labellisé près du point de test (exemples : les vrais arrivent avec le robot)
  await page.route(/data\/patrimoine\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'Ville de Paris', updated: '2026-11-19', items: [
    { n: '09-0001', a: '10 rue de test', t: 'Maison d\'exemple du XVIIIe siècle. Façade en pierre de taille composée de trois travées et de quatre étages carrés sur rez-de-chaussée, appuis de fenêtre en fer forgé Louis XV au premier étage. Porte cochère cintrée.', p: [[48.8815, 2.3365]] },
    { n: '09-0002', a: '12 rue de test', t: 'Immeuble court d\'exemple.', p: [[48.8809, 2.3358], [48.8808, 2.3357]] }] }) }));
  await page.route(/data\/acr\.json/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'ministère de la Culture', updated: '2026-11-19', items: [
    { r: 'ACR0009999', t: 'Édifice d\'exemple', a: ['Exemple Jean (architecte)'], d: '1975', l: '2019', lat: 48.8820, lng: 2.3370 }] }) }));
  await page.route(/query\.wikidata\.org/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(WIKIDATA) })); // la dernière route enregistrée gagne
  // v660 : avant le code de l'appli, remet l'état de départ demandé par la boucle des écrans (une seule fois par écran)
  await page.addInitScript(() => { try { const b = sessionStorage.getItem('controle-base'); if (b) { sessionStorage.removeItem('controle-base'); for (const k of Object.keys(localStorage)) if (!['carte-paris.sorties-3-choses', 'carte-paris.premier-lancement', 'carte-paris.nouvelles'].includes(k)) localStorage.removeItem(k); localStorage.setItem('carte-paris.v1', b); } } catch { /* page sans stockage */ } });
  await page.goto(URL_APPLI);
  // TEXTE=grand ou tresgrand (v144) : contrôle avec la taille du texte choisie ; LOOK=verre (v452) : avec le style Verre (le sombre est toujours Signalétique)
  await page.evaluate(() => localStorage.setItem('carte-paris.sorties-3-choses', '1')); // v560 : « Sorties en 3 choses » déjà vue (écran sortiesintro à part)
  await page.evaluate(([pts, plans, textSize, outings, artists, venues, notes, look]) => localStorage.setItem('carte-paris.v1', JSON.stringify({ points: pts, plans, outings, artists, venues, notes, layoutV: 3, lastExport: Date.now(), textSize, look })), [LIEUX, PLANS, process.env.TEXTE || 'normal', OUTINGS, ARTISTS, VENUES, NOTES, process.env.LOOK || 'papier']);
  for (const nom of choisis) {
    await page.setViewportSize({ width: vw, height: vh });
    await page.evaluate(() => sessionStorage.clear()); // un écran d'avant peut avoir masqué mes lieux ou posé un filtre pour la session (v427)
    // v660 : chaque écran repart des lieux de test ; avant, les lieux ajoutés par les écrans précédents s'accumulaient (lieu déplacé, doublons, dernière position)
    // et une vingtaine d'écrans ne trouvaient plus leur goutte. Posé par le script d'ouverture (plus bas) : l'appli réécrit son état en quittant la page.
    if (nom !== 'vide') await page.evaluate((base) => sessionStorage.setItem('controle-base', base), JSON.stringify({ points: LIEUX, plans: PLANS, outings: OUTINGS, artists: ARTISTS, venues: VENUES, notes: NOTES, layoutV: 3, lastExport: Date.now(), textSize: process.env.TEXTE || 'normal', look: process.env.LOOK || 'papier' }));
    await page.goto(URL_APPLI); await page.waitForTimeout(600);
    if (await page.locator('#sheet:not([hidden])').count()) await page.locator('#sheetClose').click();
    try { await ECRANS[nom](page); } catch (e) { lignes.push(`${vw} ${theme} ${nom} : ouverture impossible (${e.message.split('\n')[0]})`); defauts++; continue; }
    await page.waitForTimeout(400);
    await page.addScriptTag({ path: AXE });
    const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations
      .map((v) => `${v.id} : ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    const petits = await page.evaluate(() => [...document.querySelectorAll('#sheet button, #sheet a, #sheet summary, .map-btn, .chip, .big-btn')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.height < 44 || r.width < 44) && getComputedStyle(e).visibility !== 'hidden'; })
      .map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 25)));
    // Débordements : la page ne doit jamais défiler de côté ; un élément ne doit pas sortir de la feuille ;
    // les textes coupés (« … ») sont listés pour relecture, sans compter comme défaut.
    const deborde = await page.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`page large de ${document.documentElement.scrollWidth} px`);
      const sh = document.querySelector('#sheet:not([hidden])');
      if (sh) {
        const R = sh.getBoundingClientRect();
        for (const e of sh.querySelectorAll('*')) {
          const r = e.getBoundingClientRect();
          const inScroll = (x) => { for (let q = x.parentElement; q && q !== sh; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX)) return true; return false; }; // une rangée qui défile de côté (puces) n'est pas un débordement
          if (r.width && (r.right > R.right + 1 || r.left < R.left - 1) && getComputedStyle(e).position !== 'absolute' && !inScroll(e)) out.push(`${e.tagName.toLowerCase()}.${[...e.classList].join('.')} sort de ${Math.round(Math.max(r.right - R.right, R.left - r.left))} px`);
        }
      }
      // v144 : hors de la feuille aussi (barre du bas, colonne) — un bouton qui sort de l'écran, ou dont le texte dépasse
      const scrolls = (x) => { for (let q = x.parentElement; q; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowX)) return true; return false; };
      for (const b of document.querySelectorAll('button, a.go, a.btn')) {
        if (b.closest('[hidden]') || b.closest('.leaflet-container') || !b.getClientRects().length || b.classList.contains('map-btn')) continue; // la pastille d'un bouton de la colonne dépasse exprès
        const r = b.getBoundingClientRect();
        if (!scrolls(b) && (r.right > innerWidth + 1 || r.left < -1)) out.push(`${b.tagName.toLowerCase()}#${b.id || [...b.classList].join('.')} sort de l'écran`);
        // v297 : la pastille de sauvegarde de Réglages dépasse exprès (avec le contour de 2 px, le contrôle la prenait pour un texte trop large)
        if (b.scrollWidth > b.clientWidth + 2 && b.clientWidth > 20 && !b.querySelector('.set-dot')) out.push(`texte trop large dans ${b.tagName.toLowerCase()}${b.id ? `#${b.id}` : `.${[...b.classList].join('.')}`} « ${b.textContent.trim().slice(0, 20)} »`);
      }
      return [...new Set(out)].slice(0, 6);
    });
    const coupes = await page.evaluate(() => [...document.querySelectorAll('#sheet:not([hidden]) *')]
      .filter((e) => e.children.length === 0 && !e.closest('.sr-only') && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 2 && getComputedStyle(e).overflow !== 'visible')
      .map((e) => e.textContent.trim().slice(0, 30)).slice(0, 8));
    const horsFeuille = await page.evaluate(() => [...document.querySelectorAll('button, a[href], summary')]
      .filter((e) => !e.closest('#sheet') && !e.closest('.leaflet-control-attribution') && !e.closest('[hidden]'))
      .filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width && r.height && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.top < innerHeight && (r.height < 44 || r.width < 44); })
      .map((e) => (e.getAttribute('aria-label') || e.title || e.textContent).trim().slice(0, 25)));
    if (axe.length || petits.length || deborde.length) defauts++;
    // STYLES=dossier : relevé des styles calculés de chaque élément (vérifie qu'un nettoyage du CSS ne change rien à l'écran)
    if (process.env.STYLES) {
      const st = await page.evaluate(() => { const skip = /^(width|height|inline-size|block-size|min-|max-|perspective-origin|transform-origin|d$|r$|cx|cy|x$|y$)/; const out = [];
        for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); const o = {}; for (const k of cs) if (!skip.test(k)) o[k] = cs.getPropertyValue(k);
          out.push([e.tagName + '.' + [...e.classList].join('.'), o]); }
        return out; });
      writeFileSync(`${process.env.STYLES}/${nom}-${vw}-${theme}.json`, JSON.stringify(st));
    }
    // v238 : VUE=1 : aussi ce qu'on voit vraiment sur le téléphone, sans faire défiler (…-vue.png), et où tombe « Y aller »
    if (process.env.VUE) {
      await page.evaluate(() => document.querySelector('#sheetBody')?.scrollTo(0, 0)); await page.waitForTimeout(200);
      await page.screenshot({ path: `${SORTIE}/${nom}-${vw}-${theme}-vue.png` });
      const y = await page.evaluate(() => { const g = document.querySelector('#sheet .go-bar'); return g ? Math.round(g.getBoundingClientRect().bottom) : null; });
      lignes.push(`${vw} ${theme} ${nom} : bas de « Y aller » à ${y} px sur ${vh}`);
    }
    // MAQUETTE=fichier.js : une fonction maq(nom) qui retouche l'écran avant la capture (maquettes sur la vraie appli)
    if (process.env.MAQUETTE) { await page.evaluate(`(async () => { ${(await import('node:fs')).readFileSync(process.env.MAQUETTE, 'utf8')}
 return maq(${JSON.stringify(nom)}); })()`); await page.waitForTimeout(300); }
    // capture : la feuille entière, défilée, si elle est ouverte ; sinon l'écran
    if (await page.locator('#sheet:not([hidden])').count()) {
      await page.setViewportSize({ width: vw, height: 2400 });
      await page.evaluate(() => { const s = document.querySelector('#sheet'); s.style.maxHeight = 'none'; s.style.top = '0'; s.style.bottom = 'auto';
        document.querySelector('#sheetBody').style.overflow = 'visible'; document.querySelectorAll('.sheet-foot').forEach((f) => { f.style.position = 'static'; }); });
      await page.waitForTimeout(250);
      await feuille(page).screenshot({ path: `${SORTIE}/${nom}-${vw}-${theme}.png` });
    } else await page.screenshot({ path: `${SORTIE}/${nom}-${vw}-${theme}.png` });
    lignes.push(`${vw} ${theme} ${nom} : axe ${axe.length ? axe.join(' ; ') : 'OK'} · moins de 44 px : ${petits.length ? petits.join(', ') : 'aucun'}${deborde.length ? ` · DÉBORDE : ${deborde.join(', ')}` : ''}${coupes.length ? ` · coupés : ${coupes.join(' | ')}` : ''}${horsFeuille.length ? ` · hors feuille < 44 px : ${[...new Set(horsFeuille)].join(', ')}` : ''}`);
  }
  if (erreurs.length) { lignes.push(`ERREURS JS ${vw} ${theme} : ${erreurs.join(' | ')}`); defauts++; }
  await ctx.close();
}
await b.close();
console.log(lignes.join('\n'));
console.log(defauts ? `\n${defauts} défaut(s). Captures dans ${SORTIE}/` : `\nAucun défaut. Captures dans ${SORTIE}/`);
process.exitCode = defauts ? 1 : 0;
