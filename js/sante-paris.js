export const SANTE_INSEE = 'https://www.insee.fr/fr/statistiques/8217525';
export const SANTE_POPULATION = 'https://catalogue-donnees.insee.fr/fr/catalogue/recherche/DS_POPULATIONS_REFERENCE';
export const SANTE_QUARTIERS = 'https://opendata.paris.fr/explore/dataset/quartier_paris/';

const integer = new Intl.NumberFormat('fr-FR');
const decimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const PER_HABITANTS = 10_000;

function formatRate(count, residents) {
  const rate = count * PER_HABITANTS / residents;
  return rate > 0 && rate < 0.01 ? '< 0,01' : decimal.format(rate);
}

export function santePopulationComparison(count, districtCount, parisCount, districtPopulation, parisPopulation, quartier = false) {
  const main = `${integer.format(count)} · ${formatRate(count, districtPopulation)} pour 10 000 hab.`;
  const paris = `Paris ${formatRate(parisCount, parisPopulation)}`;
  return quartier ? `${main} · Arrondissement ${formatRate(districtCount, districtPopulation)} · ${paris}` : `${main} · ${paris}`;
}

export function santeComparison(count, total, zones) {
  const diff = count * zones - total;
  const relation = diff > 0 ? 'au-dessus' : diff < 0 ? 'en dessous' : 'au niveau';
  return `${integer.format(count)} · ${relation} de la moyenne (${decimal.format(total / zones)})`;
}

export function santeGroups(data, arr, quarter = '', population = null) {
  const district = data.arrs[arr];
  const area = quarter ? district?.quarters[quarter] : district;
  if (!area) return [];
  const total = quarter ? data.parisQuarters : data.paris;
  const zones = quarter ? 80 : 20;
  const districtPopulation = population?.arrs?.[arr];
  const parisPopulation = population?.paris;
  const compare = (count, districtCount, parisCount, inZones) => districtPopulation > 0 && parisPopulation > 0
    ? santePopulationComparison(count, districtCount, parisCount, districtPopulation, parisPopulation, Boolean(quarter))
    : santeComparison(count, inZones, zones);
  return data.groups.map(({ label, types }) => {
    const rows = Object.entries(types).map(([code, name]) => ({
      name, count: area.counts[code] ?? 0, inZones: total[code] ?? 0,
      districtCount: district.counts[code] ?? 0, parisCount: data.paris[code] ?? 0,
    }));
    const sum = (key) => rows.reduce((n, row) => n + row[key], 0);
    return {
      label,
      comparison: compare(sum('count'), sum('districtCount'), sum('parisCount'), sum('inZones')),
      items: rows.map(({ name, count, districtCount, parisCount, inZones }) => ({
        name, comparison: compare(count, districtCount, parisCount, inZones),
      })),
    };
  });
}
