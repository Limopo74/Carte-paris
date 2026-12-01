// L'année du calendrier chinois, pour la page Météo et air (ma demande du 1er déc. 2026, choix B).
// Rien n'est calculé : le premier jour de chaque année vient des tables de l'observatoire de Hong Kong
// (« Gregorian-Lunar Calendar Conversion Table », https://www.hko.gov.hk/en/gts/time/conversion.htm, fichiers T2026e.txt
// à T2035e.txt), lues le 1er déc. 2026 ; chaque jour de la semaine de la table a été recontrôlé.
// Pas d'information plutôt qu'une information fausse : hors de la table, rien ne s'affiche.
// À prolonger avant le 8 février 2035 (dernière date connue) avec les tables suivantes.

/** [premier jour de l'année (date du calendrier, heure du téléphone), animal, article]. */
export const NOUVEL_AN = [
  ['2026-02-17', 'Cheval', 'du'],
  ['2027-02-06', 'Chèvre', 'de la'],
  ['2028-01-26', 'Singe', 'du'],
  ['2029-02-13', 'Coq', 'du'],
  ['2030-02-03', 'Chien', 'du'],
  ['2031-01-23', 'Cochon', 'du'],
  ['2032-02-11', 'Rat', 'du'],
  ['2033-01-31', 'Buffle', 'du'],
  ['2034-02-19', 'Tigre', 'du'],
  ['2035-02-08', 'Lapin', 'du'],
];

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const veille = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d - 1, 12); };

/** { animal, article, until } pour le jour de `now`, ou null si on ne connaît pas la fin de l'année en cours. */
export function chineseYear(now = new Date()) {
  const k = dayKey(now);
  for (let i = 0; i < NOUVEL_AN.length - 1; i++) {
    const [start, animal, article] = NOUVEL_AN[i];
    if (k >= start && k < NOUVEL_AN[i + 1][0]) return { animal, article, until: veille(NOUVEL_AN[i + 1][0]) };
  }
  return null;
}

/** « Année chinoise du Cheval », ou '' hors de la table. Sans la date de fin : elle passait sur deux lignes à 360 px. */
export function chineseYearText(now = new Date()) {
  const y = chineseYear(now);
  return y ? `Année chinoise ${y.article} ${y.animal}` : '';
}
