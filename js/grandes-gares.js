/* Grandes gares (1er déc. 2026, mes choix « Tout conseillé ») : ⋯ Plus → « Grandes gares », les 7 gares de grandes lignes,
   toujours dans le même ordre (par nom), chacune avec « Y aller » (Google Maps, comme partout).
   Sources, relues le 1er déc. 2026 :
   - adresse et villes desservies : la page de chaque gare sur sncf-connect.com (Gares et destinations) ; Bercy : son nom
     officiel « Paris Bercy Bourgogne - Pays d'Auvergne » (villes citées : Dijon, Nevers, Clermont-Ferrand) ;
   - position : l'adresse dans la base des adresses de l'IGN (data.geopf.fr, géocodage) ; la place du 11-Novembre-1918
     (gare de l'Est) n'y a pas de numéro : point « Gare de l'Est, gare voyageurs » de l'IGN (index des lieux) ;
   - lignes de métro et de RER : data/stations.json (IDFM), par le nom de la station sous la gare (`st`).
   tests/grandes-gares.test.mjs vérifie que chaque point tombe à moins de 400 m de sa station. */

export const GRANDES_GARES = [
  { id: 'austerlitz', name: 'Gare d\'Austerlitz', st: 'Gare d\'Austerlitz', to: 'Orléans, Limoges, Toulouse', address: '7 bis boulevard de l\'Hôpital, 75013 Paris', lat: 48.84201, lng: 2.363671 },
  { id: 'bercy', name: 'Gare de Bercy', st: 'Bercy', to: 'Bourgogne, Auvergne', address: '48 bis boulevard de Bercy, 75012 Paris', lat: 48.839656, lng: 2.382352 },
  { id: 'est', name: 'Gare de l\'Est', st: 'Gare de l\'Est', to: 'Reims, Strasbourg, Allemagne', address: 'place du 11-Novembre-1918, 75010 Paris', lat: 48.87685, lng: 2.359365 },
  { id: 'lyon', name: 'Gare de Lyon', st: 'Gare de Lyon', to: 'Lyon, Annecy, Suisse, Italie', address: '4 place Louis-Armand, 75012 Paris', lat: 48.844814, lng: 2.373069 },
  { id: 'montparnasse', name: 'Gare Montparnasse', st: 'Montparnasse—Bienvenüe', to: 'Rennes, Brest, Bordeaux', address: '17 boulevard de Vaugirard, 75015 Paris', lat: 48.841444, lng: 2.319081 },
  { id: 'nord', name: 'Gare du Nord', st: 'Gare du Nord', to: 'Lille, Londres, Bruxelles', address: '112 rue de Maubeuge, 75010 Paris', lat: 48.883131, lng: 2.355185 },
  { id: 'saint-lazare', name: 'Gare Saint-Lazare', st: 'Saint-Lazare', to: 'Rouen, Caen, Le Havre', address: '13 rue d\'Amsterdam, 75008 Paris', lat: 48.876642, lng: 2.3268 },
];

/** Date du relevé des villes et des adresses (écrite sous la liste). */
export const GRANDES_GARES_RELEVE = '1er déc. 2026';

/** La station de métro sous la gare, dans la liste d'IDFM (null si elle n'y est plus : pas de lignes affichées plutôt que des fausses). */
export const gareStation = (stations, g) => (Array.isArray(stations) ? stations.find((s) => s.n === g.st && s.m === 'M') ?? null : null);
