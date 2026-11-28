export const SANTE_INSEE = 'https://www.insee.fr/fr/statistiques/8217525';
export const SANTE_QUARTIERS = 'https://opendata.paris.fr/explore/dataset/quartier_paris/';

const integer = new Intl.NumberFormat('fr-FR');
const decimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

export function santeComparison(count, total, zones) {
  const diff = count * zones - total;
  const relation = diff > 0 ? 'au-dessus' : diff < 0 ? 'en dessous' : 'au niveau';
  return `${integer.format(count)} · ${relation} de la moyenne (${decimal.format(total / zones)})`;
}

export function santeGroups(data, arr, quarter = '') {
  const district = data.arrs[arr];
  const area = quarter ? district?.quarters[quarter] : district;
  if (!area) return [];
  const total = quarter ? data.parisQuarters : data.paris;
  const zones = quarter ? 80 : 20;
  return data.groups.map(({ label, types }) => {
    const rows = Object.entries(types).map(([code, name]) => ({
      name, count: area.counts[code] ?? 0, total: total[code] ?? 0,
    }));
    return {
      label,
      comparison: santeComparison(rows.reduce((n, row) => n + row.count, 0), rows.reduce((n, row) => n + row.total, 0), zones),
      items: rows.map(({ name, count, total }) => ({ name, comparison: santeComparison(count, total, zones) })),
    };
  });
}
