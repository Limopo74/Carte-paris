// v617 (correction du 1er déc.) : les lignes à deux branches. Un trajet direct n'existe pas d'une branche à l'autre
// (Porte d'Italie → Villejuif, Brochant → Guy Môquet, Javel → Boulainvilliers). Le reste de la ligne est commun.
// Noms tels qu'ils sont dans data/stations.json. Sources, vérifiées le 1er déc. 2026 :
// - ligne 7 : transilien.com (SNCF), « Après Maison Blanche, la ligne se sépare en deux branches » ;
// - ligne 13 : transilien.com et la RATP (bifurcation à La Fourche) ;
// - RER C : transilien.com et sncf-connect.com (séparation à Champ de Mars – Tour Eiffel, Bir-Hakeim dans le fichier) :
//   au nord-ouest par Avenue du Président Kennedy, Boulainvilliers (La Muette), Avenue Foch (Porte Dauphine), Neuilly – Porte Maillot,
//   Pereire, Porte de Clichy, Saint-Ouen ; au sud-ouest par Javel.
export const BRANCHES = {
  7: [
    ["Porte d'Italie", 'Porte de Choisy', "Porte d'Ivry", 'Pierre et Marie Curie', "Mairie d'Ivry"],
    ['Le Kremlin—Bicêtre', 'Villejuif—Léo Lagrange', 'Villejuif—Paul Vaillant-Couturier', 'Villejuif—Louis Aragon'],
  ],
  13: [
    ['Brochant', 'Porte de Clichy', 'Mairie de Clichy', 'Gabriel Péri', 'Les Agnettes', 'Les Courtilles'],
    ['Guy Môquet', 'Porte de Saint-Ouen', 'Garibaldi', 'Mairie de Saint-Ouen', 'Carrefour Pleyel', 'Saint-Denis—Porte de Paris', 'Basilique de Saint-Denis', 'Saint-Denis—Université'],
  ],
  'RER C': [
    ['La Muette', 'Porte Dauphine', 'Porte Maillot', 'Pereire', 'Porte de Clichy', 'Saint-Ouen'],
    ['Javel—André Citroën'],
  ],
};

const branchOf = (line, s) => (BRANCHES[line] ?? []).findIndex((b) => b.includes(s?.n));

/** Faux seulement quand les deux stations sont sur deux branches différentes de la même ligne. */
export function rideOK(line, a, b) {
  const x = branchOf(String(line), a);
  const y = branchOf(String(line), b);
  return x < 0 || y < 0 || x === y;
}
