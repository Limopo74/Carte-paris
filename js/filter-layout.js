export const FILTER_GROUPS = [
  ['places', 'Mes lieux', ['open', 'top', 'covered', 'hide', 'lists', 'people', 'arr', 'clear']],
  ['transport', 'Transports et vélo', ['lines', 'buslines', 'velib', 'velo']],
  ['walk', 'Sorties et promenades', ['markets', 'jardins', 'passages', 'rues']],
  ['services', 'Services et informations urbaines', ['pratique', 'dansmarue', 'ppri']],
  ['food', 'Miam miam', ['ttb', 'coffee']],
];

export const FILTER_KEYS = FILTER_GROUPS.flatMap(([, , keys]) => keys);

export function cleanFilterLayout(value) {
  const groups = {};
  const seen = new Set();
  for (const [id] of FILTER_GROUPS) {
    const keys = value?.groups?.[id];
    groups[id] = Array.isArray(keys) ? keys.filter((key) => {
      if (!FILTER_KEYS.includes(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    }) : [];
  }
  for (const [id, , keys] of FILTER_GROUPS) {
    groups[id].push(...keys.filter((key) => !seen.has(key)));
  }
  const ids = Object.keys(groups);
  const order = Array.isArray(value?.order) ? value.order.filter((id) => ids.includes(id)) : [];
  const hidden = Array.isArray(value?.hidden) ? value.hidden : [];
  return { order: [...new Set([...order, ...ids])], groups, hidden: ids.filter((id) => hidden.includes(id)) };
}
