// Mon planning : jours proposés, moments de la journée, texte d'une sortie prévue, sorties passées à confirmer.
// Fonctions sans interface, testées dans tests/planning.test.mjs.

import { durText } from './geo.js';
/** Moments de la journée : l'heure de début sert au tri, la fin à savoir quand le moment est passé. */
export const PARTS = {
  matin: { label: 'Matin', from: 9, to: 12, today: 'ce matin', day: 'matin', when: 'le matin' },
  midi: { label: 'Midi', from: 12, to: 14, today: 'ce midi', day: 'midi', when: 'à midi' },
  aprem: { label: 'Après-midi', from: 14, to: 18, today: 'cet après-midi', day: 'après-midi', when: 'l\'après-midi' },
  soir: { label: 'Soir', from: 19, to: 23, today: 'ce soir', day: 'soir', when: 'le soir' },
};
export const isPart = (k) => Object.hasOwn(PARTS, k);

/* ---------- Liste du jour (v201) : les lieux notés pour aujourd'hui, sans heure ni moment, dans mon ordre ----------
   Un billet { at, list } : `at` = ce jour-là à midi (seul le jour compte), `list` = le rang (1 = le prochain lieu).
   Le lendemain, ce qui n'a pas été fait s'efface sans question ; « Fait » = Déjà visité. */
export const DAY_MAX = 8;
export const isDayList = (t) => Number.isFinite(t?.at) && !isPart(t.part) && Number.isInteger(t.list) && t.list >= 1;
/** Le billet d'un lieu de la liste du jour, au rang donné. */
export const dayTicket = (rank, now = new Date(), who = '') => ({ at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime(), list: rank, ...(who ? { with: who } : {}) });
/** Les lieux de la liste d'aujourd'hui, dans mon ordre. */
export function dayList(points, now = new Date()) {
  return points.filter((p) => isDayList(p.ticket) && daysFrom(p.ticket.at, now) === 0).sort((a, b) => a.ticket.list - b.ticket.list);
}
/** Les lieux d'une liste d'un jour passé : leur billet s'efface sans question (les lieux restent sur la carte). */
export const staleDayList = (points, now = new Date()) => points.filter((p) => isDayList(p.ticket) && daysFrom(p.ticket.at, now) < 0);
/** Donne les rangs 1, 2, 3… dans l'ordre de la liste. */
export function rankDayList(list) {
  list.forEach((p, i) => { p.ticket = { ...p.ticket, list: i + 1 }; });
  return list;
}
/** La liste avec ce lieu monté (−1) ou descendu (+1) d'un cran ; la même si le mouvement est impossible. */
export function moveInList(list, id, delta) {
  const i = list.findIndex((p) => p.id === id);
  const k = i + delta;
  const out = [...list];
  if (i < 0 || k < 0 || k >= out.length) return out;
  [out[i], out[k]] = [out[k], out[i]];
  return out;
}

const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
/** Nombre de jours entre aujourd'hui et la date (0 = aujourd'hui, 1 = demain, −1 = hier). */
export const daysFrom = (at, now = new Date()) => Math.round((dayStart(new Date(at)) - dayStart(now)) / 864e5);

/** Le jour à midi pile, sans souci de changement d'heure. */
const noon = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);

/** Jours proposés en puces : aujourd'hui, demain, puis le samedi et le dimanche qui viennent (s'ils ne sont pas déjà l'un des deux). */
export function dayChoices(now = new Date()) {
  const out = [{ key: 'j0', label: 'Aujourd\'hui', date: noon(now) }];
  const d1 = noon(now); d1.setDate(d1.getDate() + 1);
  out.push({ key: 'j1', label: 'Demain', date: d1 });
  for (const wd of [6, 0]) {
    const d = noon(now);
    d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7));
    if (daysFrom(d, now) >= 2) out.push({ key: `j${daysFrom(d, now)}`, label: `${wd === 6 ? 'Samedi' : 'Dimanche'} ${d.getDate()}`, date: d });
  }
  return out;
}

/** v543 (mon choix A du 27 nov.) : sous « Autre jour » de Prévoir, les 7 jours suivants, par leur nom (pas de grille de chiffres) :
    à partir d'après-demain, sans ceux que « Quel jour ? » montre déjà (Samedi, Dimanche). Le mois est écrit quand il change. */
export function nextDays(now = new Date(), n = 7) {
  const shown = new Set(dayChoices(now).map((d) => d.key));
  const out = [];
  for (let k = 2; out.length < n; k++) {
    if (shown.has(`j${k}`)) continue;
    const d = noon(now); d.setDate(d.getDate() + k);
    const wd = d.toLocaleDateString('fr-FR', { weekday: 'long' });
    const day = d.getDate() === 1 ? '1er' : String(d.getDate());
    const month = d.getMonth() === now.getMonth() ? '' : ` ${d.toLocaleDateString('fr-FR', { month: 'short' })}`;
    out.push({ key: `j${k}`, label: `${wd[0].toUpperCase()}${wd.slice(1)} ${day}${month}`, date: d });
  }
  return out;
}

/** Le moment de la sortie (Date) : le jour donné, à l'heure de début du moment, ou à l'heure précise. */
export function planAt(day, part, hh = 0, mm = 0) {
  return isPart(part)
    ? new Date(day.getFullYear(), day.getMonth(), day.getDate(), PARTS[part].from).getTime()
    : new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh, mm).getTime();
}

const hm = (d) => `${d.getHours()}h${d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : ''}`;

/** « aujourd'hui à 15h », « ce soir », « demain matin », « samedi 21 nov. après-midi ». */
export function planText(t, now = new Date()) {
  if (!Number.isFinite(t?.at)) return '';
  const d = new Date(t.at);
  const k = daysFrom(t.at, now);
  const part = isPart(t.part) ? PARTS[t.part] : null;
  if (part && k === 0) return part.today;
  const day = k === 0 ? 'aujourd\'hui' : k === 1 ? 'demain' : k === -1 ? 'hier' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
  if (isDayList(t)) return day; // liste du jour : le jour seul, jamais une heure inventée
  return part ? `${day} ${part.day}` : `${day} à ${hm(d)}`;
}

/** v297 : texte court du bouton « Prévu… » de la fiche, sur une ligne à 360 px (ton choix du 20 nov.) :
 *  « 15h », « dès 19h » (un moment du jour), « ce jour » (liste du jour), « demain », « dim. 22 ». Le reste (heure d'un autre jour, avec qui) est dans Prévoir et Mon planning. */
export function planShort(t, now = new Date()) {
  if (!Number.isFinite(t?.at)) return '';
  const d = new Date(t.at);
  const k = daysFrom(t.at, now);
  if (k === 0) return isPart(t.part) ? `dès ${PARTS[t.part].from}h` : isDayList(t) ? 'ce jour' : hm(d);
  if (k === 1) return 'demain';
  if (k === -1) return 'hier';
  return `${d.toLocaleDateString('fr-FR', { weekday: 'short' })} ${d.getDate()}`;
}

/** Ce qui s'écrit dans la colonne de l'heure de Mon planning : « 15h » ou « Soir ». */
export const planClock = (t) => (isPart(t?.part) ? PARTS[t.part].label : isDayList(t) ? '' : hm(new Date(t.at)));

/** Fin de la sortie pour « Maintenant » : 30 min après l'heure précise, ou la fin du moment choisi. */
export function planEnd(t) {
  if (isDayList(t)) { const d = new Date(t.at); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); } // liste du jour : jusqu'à minuit
  if (!isPart(t?.part)) return t.at + 30 * 60000;
  const d = new Date(t.at);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), PARTS[t.part].to).getTime();
}

/** Heures à vérifier pour savoir si le lieu est fermé : l'heure précise, ou chaque demi-heure du moment. */
export function planTimes(t) {
  if (!isPart(t?.part)) return [new Date(t.at)];
  const out = [];
  for (let x = t.at; x < planEnd(t); x += 30 * 60000) out.push(new Date(x));
  return out;
}

/** Sorties d'avant aujourd'hui (`days` jours au plus : 30 au départ, réglable depuis la v214), à confirmer : « Tu y es allée ? ». Les plus récentes d'abord. */
export function pastPlans(points, now = new Date(), days = 30) {
  const today = dayStart(now).getTime();
  return points.filter((p) => !p.owner && !p.by && Number.isFinite(p.ticket?.at) && !isDayList(p.ticket) && p.ticket.at < today && p.ticket.at >= today - days * 864e5)
    .sort((a, b) => b.ticket.at - a.ticket.at);
}

/** Une sortie prévue lisible, ou null : { at, with?, part? } ; ou un lieu de la liste du jour : { at, with?, list }. */
export function cleanPlan(t) {
  if (!Number.isFinite(t?.at)) return null;
  return {
    at: t.at,
    ...(typeof t.with === 'string' && t.with.trim() ? { with: t.with.trim().slice(0, 40) } : {}),
    ...(isPart(t.part) ? { part: t.part } : isDayList(t) ? { list: Math.min(t.list, 99) } : {}),
  };
}

/**
 * Sorties de l'agenda prévues (v153) : gardées à part de mes lieux, sans goutte sur la carte.
 * Forme : { id, name, lat, lng, plan: true, ticket, address?, place?, url? }. Effacées `keepDays` jours après le jour prévu
 * (30 au départ ; v214 : autant que le réglage « Tu y es allée ? », jamais moins de 30)
 * (avant la v158 : dès le lendemain) ; « Tu y es allée ? » les retire avant.
 */
export function cleanPlans(list, now = Date.now(), keepDays = 30) {
  const d = new Date(now);
  // v158 : gardées 30 jours après le jour prévu, le temps de répondre à « Tu y es allée ? » (comme mes lieux)
  const t0 = new Date(d.getFullYear(), d.getMonth(), d.getDate() - Math.max(30, Number.isFinite(keepDays) ? keepDays : 30)).getTime();
  const seen = new Set();
  return (Array.isArray(list) ? list : []).map((x) => {
    const ticket = cleanPlan(x?.ticket);
    const lat = Number(x?.lat);
    const lng = Number(x?.lng);
    const name = typeof x?.name === 'string' ? x.name.trim().slice(0, 120) : '';
    if (!ticket || ticket.at < t0 || !name || !(lat > 48 && lat < 49.5) || !(lng > 1.4 && lng < 3.6)) return null;
    if (typeof x.id !== 'string' || !/^[\w-]{1,64}$/.test(x.id) || seen.has(x.id)) return null;
    seen.add(x.id);
    return {
      id: x.id, name, lat, lng, plan: true, ticket,
      ...(typeof x.address === 'string' && x.address.trim() ? { address: x.address.trim().slice(0, 200) } : {}),
      ...(typeof x.place === 'string' && x.place.trim() ? { place: x.place.trim().slice(0, 120) } : {}),
      ...(typeof x.url === 'string' && /^https:\/\/[^\s"<>]+$/.test(x.url) ? { url: x.url.slice(0, 500) } : {}),
      ...(typeof x.by === 'string' && x.by.trim() ? { by: x.by.trim().slice(0, 30) } : {}), // v181 : prévue par un proche (son fichier)
      ...(Number.isFinite(x.until) && x.until > 0 ? { until: x.until } : {}), // v199 : fin d'une expo de l'agenda
      ...(x.missed === true ? { missed: true } : {}), // v199 : « Non » à « Tu y es allée ? », encore à l'affiche
      ...(x.free === true ? { free: true } : {}), // v521 : une visite gratuite prévue (Gratuit → un jour), pas une sortie de l'agenda
      ...(x.late === true ? { late: true } : {}), // v519 : une nocturne prévue (Grands lieux), pas une sortie de l'agenda
    };
  }).filter(Boolean).slice(0, 200);
}

/** La sortie de l'agenda déjà prévue pour cet événement (même titre, même endroit), ou null. */
export const planOfEvent = (plans, e, now = new Date()) => (plans ?? []).find((x) => x.name === String(e?.title ?? '').trim().slice(0, 120)
  && Math.abs(x.lat - e.lat) < 1e-5 && Math.abs(x.lng - e.lng) < 1e-5 && x.ticket?.at >= dayStart(now).getTime()) ?? null;

/**
 * Mon carnet de sorties (v158) : les sorties de l'agenda où je suis allé (« Tu y es allée ? » → Oui), avec ce que j'en retiens.
 * Forme : { id, at, name, lat, lng, place?, url?, text?, stars?, photo? }, la plus récente d'abord ; 500 au plus.
 */
export function cleanOutings(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).map((x) => {
    const lat = Number(x?.lat);
    const lng = Number(x?.lng);
    const name = typeof x?.name === 'string' ? x.name.trim().slice(0, 120) : '';
    if (!Number.isFinite(x?.at) || !name || !(lat > 48 && lat < 49.5) || !(lng > 1.4 && lng < 3.6)) return null;
    if (typeof x.id !== 'string' || !/^[\w-]{1,64}$/.test(x.id) || seen.has(x.id)) return null;
    seen.add(x.id);
    return {
      id: x.id, at: x.at, name, lat, lng,
      ...(typeof x.place === 'string' && x.place.trim() ? { place: x.place.trim().slice(0, 120) } : {}),
      ...(typeof x.url === 'string' && /^https:\/\/[^\s"<>]+$/.test(x.url) ? { url: x.url.slice(0, 500) } : {}),
      ...(typeof x.text === 'string' && x.text.trim() ? { text: x.text.trim().slice(0, 200) } : {}),
      ...(Number.isInteger(x.stars) && x.stars >= 1 && x.stars <= 5 ? { stars: x.stars } : {}),
      ...(typeof x.photo === 'string' && /^[\w-]{1,64}$/.test(x.photo) ? { photo: x.photo } : {}),
    };
  }).filter(Boolean).sort((a, b) => b.at - a.at).slice(0, 500);
}

/** Une sortie de l'agenda prévue devient une ligne du carnet (le jour prévu, sans le moment ni la compagnie). */
export const outingOf = (plan) => cleanOutings([{ id: plan.id, at: plan.ticket.at, name: plan.name, lat: plan.lat, lng: plan.lng, place: plan.place, url: plan.url }])[0] ?? null;

/* ---------- v479 (mes choix 1A 2A 3A 4A du 25 nov.) : la marche entre les lieux de la liste du jour ----------
   Un bout : { m, min, exact } : `exact` = chemin par les rues (plan des rues sur le téléphone) ; sinon une estimation
   (ligne droite × détours), dite « ≈ » et sans distance (la ligne droite n'est pas la distance à marcher). */
const minLabel = durText; // v498 : le même format partout (js/geo.js)
/** La petite ligne d'un lieu : « 8 min du n° 1 » (par les rues), « ≈ 8 min du n° 1 » (estimation) ; '' sans bout lisible.
 *  Minutes seules : avec la distance et la catégorie, la ligne passait sur deux lignes à 360 px (mesuré le 25 nov.) ; la distance est dans le total. */
export function legText(leg, rank) {
  if (!leg || !Number.isFinite(leg.min) || leg.min < 1 || !Number.isInteger(rank) || rank < 1) return '';
  return `${leg.exact ? '' : '≈ '}${minLabel(leg.min)} du n° ${rank}`;
}
/** Le total, sous la liste : « Du n° 1 au n° 3 : 1,4 km · 18 min à pied » ; « ≈ 18 min » dès qu'un bout est estimé ; '' sans 2 lieux. */
export function dayWalkText(legs, dist) {
  if (!Array.isArray(legs) || !legs.length || legs.some((l) => !Number.isFinite(l?.min))) return '';
  const min = legs.reduce((s, l) => s + l.min, 0);
  const exact = legs.every((l) => l.exact && Number.isFinite(l.m));
  const head = `Du n° 1 au n° ${legs.length + 1} : `;
  return exact ? `${head}${dist(legs.reduce((s, l) => s + l.m, 0))} · ${minLabel(min)} à pied` : `${head}≈ ${minLabel(min)} à pied`;
}

/* ---------- v604 (mes choix 1C et 2A du 1er déc.) : « Voir sur la carte » dans Mon planning et Mon journal ----------
   Rien de permanent : les ronds le temps de regarder (le geste de Sorties) ; la carte ne change jamais seule. */
const onMap = (x) => Number.isFinite(x?.lat) && Number.isFinite(x?.lng);
/** Distance approchée en mètres (assez juste à l'échelle d'une rue). */
const nearM = (a, b) => Math.hypot((a.lat - b.lat) * 111320, (a.lng - b.lng) * 111320 * Math.cos(a.lat * Math.PI / 180));
/** Mes sorties à venir (sorties de l'agenda et mes lieux prévus, liste du jour comprise), la plus proche dans le temps d'abord ; une fois chacune. */
export function plannedOnMap(list, now = new Date()) {
  const t0 = dayStart(now).getTime();
  const seen = new Set();
  return (Array.isArray(list) ? list : []).filter((p) => onMap(p) && Number.isFinite(p.ticket?.at) && p.ticket.at >= t0 && !seen.has(p.id) && seen.add(p.id))
    .sort((a, b) => a.ticket.at - b.ticket.at);
}
/** Les lieux de Mon journal : sorties de l'agenda faites (`o`) et lieux où j'ai noté un passage (`p`), un rond par endroit,
 *  au jour le plus récent ; les notes du jour n'ont pas de position. `items` : les lignes de Mon journal, les plus récentes d'abord. */
export function journalOnMap(items) {
  const seen = new Set();
  const out = [];
  for (const x of Array.isArray(items) ? items : []) {
    const place = x?.o ?? x?.p;
    if (!onMap(place)) continue;
    const key = `${x.o ? 'o' : 'p'}:${place.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    // v612 (mon choix A du 1er déc.) : deux lieux au même endroit (deux expos à Orsay) faisaient deux ronds l'un sur l'autre ;
    // un seul rond par endroit (à moins de 25 m), celui du jour le plus récent
    if (out.some((y) => nearM(y.place, place) < 25)) continue;
    out.push({ kind: x.o ? 'outing' : 'place', place, at: x.at });
  }
  return out;
}

/* v610 (mon choix 2C du 1er déc.) : « Ajouter à l'agenda » dans Prévoir, une sortie déjà enregistrée. Lien de Google Agenda prérempli
   (render?action=TEMPLATE), ouvert seulement après mon appui. Rien d'inventé : une heure précise donne un début et une fin égaux (pas de durée
   inventée) ; un moment (matin, soir…) donne la journée entière, le moment écrit dans le titre ; la liste du jour (sans heure) : pas de lien. */
const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
const ymdhm = (d) => `${ymd(d)}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
export function agendaLink(t, place = {}) {
  if (!Number.isFinite(t?.at) || isDayList(t) || !place?.name) return '';
  const d = new Date(t.at);
  const part = isPart(t.part) ? PARTS[t.part] : null;
  let dates;
  if (part) { const e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12); dates = `${ymd(d)}/${ymd(e)}`; } else dates = `${ymdhm(d)}/${ymdhm(d)}`;
  const where = [place.place && place.place !== place.name ? place.place : '', place.address ?? ''].filter(Boolean).join(', ')
    || (Number.isFinite(place.lat) && Number.isFinite(place.lng) ? `${place.lat.toFixed(5)},${place.lng.toFixed(5)}` : '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: part ? `${place.name} · ${part.label}` : place.name, dates, ctz: 'Europe/Paris' });
  if (where) q.set('location', where);
  if (t.with) q.set('details', `Avec ${t.with}`);
  return `https://calendar.google.com/calendar/render?${q}`;
}
