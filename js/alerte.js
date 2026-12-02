/* « Alerter en silence » (v482, mes choix 1A 2A 3A du 25 nov. 2026 ; claude/idee-alerter-silence.md, idee-mode-crise.md 16 bis).
   Rien n'est envoyé par l'appli : les liens `sms:` ouvrent l'appli SMS du téléphone avec le message écrit ; c'est moi qui touche Envoyer.
   Le 114 reçoit les SMS de qui ne peut pas parler à voix haute (service-public.gouv.fr / justice.fr, « Comment contacter la police
   ou la gendarmerie en cas d'urgence ? », mise à jour le 10 avril 2026). */

export const ALERT_MAX = 2;

/** v673 : le numéro d'un lieu (claude/idee-telephone.md) : comme `cleanTel`, mais un numéro français qui commence par 0
 *  doit avoir 10 chiffres (« 01 42 34 56 7 » est refusé, pas gardé faux). '' sinon. */
export function placeTel(t) {
  const c = cleanTel(t);
  return c && (!c.startsWith('0') || c.length === 10) ? c : '';
}

/** v673 : le numéro à lire : « 01 42 34 56 78 » (un « +33 » redevient « 0 ») ; un numéro étranger reste tel quel. */
export function telShow(t) {
  const c = placeTel(t);
  const fr = /^\+33(\d{9})$/.exec(c);
  const n = fr ? `0${fr[1]}` : c;
  return /^0\d{9}$/.test(n) ? n.replace(/(\d{2})(?=\d)/g, '$1 ') : n;
}

/** Un numéro tapé par moi : chiffres, un « + » au début ; entre 8 et 15 chiffres (sinon refusé). */
export function cleanTel(t) {
  if (typeof t !== 'string') return '';
  const s = t.trim();
  const plus = s.startsWith('+');
  const digits = s.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? `${plus ? '+' : ''}${digits}` : '';
}

/** Mes proches à prévenir : { name, tel }, 2 au plus ; sur le téléphone et dans ma sauvegarde, jamais chez un proche. */
export function cleanAlertContacts(a) {
  if (!Array.isArray(a)) return [];
  const out = [];
  for (const c of a) {
    const tel = cleanTel(c?.tel);
    if (!tel || out.some((x) => x.tel === tel)) continue;
    const name = typeof c.name === 'string' ? c.name.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20) : '';
    out.push({ name, tel });
    if (out.length >= ALERT_MAX) break;
  }
  return out;
}

const coordsText = (at) => `${at.lat.toFixed(5)}, ${at.lng.toFixed(5)}`;
const where = (at, addr) => `${addr ? `${addr}. ` : ''}GPS : ${coordsText(at)}${Number.isFinite(at.acc) ? ` (à ${Math.round(at.acc)} m près)` : ''}.`;

/** Le message prêt pour le 114 : je ne peux pas parler, où je suis ; j'ajoute ce qui se passe. */
export function sms114Text(at, addr = '') {
  return `Je ne peux pas parler. Je suis : ${where(at, addr)} Ce qui se passe : `;
}

/** Le message prêt pour un proche. */
export function smsProcheText(at, addr = '') {
  return `Je suis à l'abri, je ne peux pas parler. Je suis : ${where(at, addr)} https://www.google.com/maps/search/?api=1&query=${at.lat.toFixed(5)},${at.lng.toFixed(5)}`;
}

/* v592 (mes choix 1A et 2A du 1er déc., repris de la V580-V583) : dans Secours, mes proches. Une position ne part dans un SMS
   que si elle a moins de 2 minutes (au-delà, je peux avoir bougé : pas d'information plutôt qu'une information fausse). */
export const SOS_FRESH_MS = 2 * 60_000;

/** Ma position si elle a moins de 2 minutes et des coordonnées lisibles, sinon null. */
export function sosRecentPosition(at, now = Date.now()) {
  const age = now - at?.time;
  return age >= 0 && age < SOS_FRESH_MS && Number.isFinite(at.lat) && Math.abs(at.lat) <= 90 && Number.isFinite(at.lng) && Math.abs(at.lng) <= 180 ? at : null;
}

const positionLink = (at) => `https://www.google.com/maps/search/?api=1&query=${at.lat.toFixed(5)},${at.lng.toFixed(5)}`;

/** « Ma position à … » : le lien seul (mon choix 2A), ou '' sans position de moins de 2 minutes. */
export function smsSosPositionText(at, now = Date.now()) {
  const pos = sosRecentPosition(at, now);
  return pos ? positionLink(pos) : '';
}

/** Le SMS à un proche depuis Secours : demande d'aide, et où je suis seulement avec une position de moins de 2 minutes. */
export function smsSosContactText(at, addr = '', now = Date.now()) {
  const help = 'J\'ai besoin d\'aide. Peux-tu me rappeler ?';
  const pos = sosRecentPosition(at, now);
  return pos ? `${help} Je suis : ${where(pos, addr)} ${positionLink(pos)}` : help;
}

/** Lien qui ouvre l'appli SMS (Android) avec le numéro et le message. */
export const smsHref = (tel, text) => `sms:${tel}?body=${encodeURIComponent(text)}`;

/* v485 (mon choix C du 25 nov.) : SMS au 31177, le numéro d'alerte de la RATP et de la SNCF en Île-de-France (agression, harcèlement,
   danger dans les transports ; ratp.fr « Comment signaler une agression ou un comportement déplacé ? », iledefrance-mobilites.fr).
   Aucune heure d'ouverture écrite : Île-de-France Mobilités et Transilien ne disent pas la même chose. */
export const TRANSPORT_SMS = '31177';
/** v540 (mon oui du 26 nov.) : le même service par téléphone, gratuit (iledefrance-mobilites.fr, « 3117 : le numéro d'alerte »). */
export const TRANSPORT_TEL = '3117';
/** Le message prêt : je ne peux pas parler ; la ligne et la station, je les écris (ma position seule ne dit pas dans quel train je suis). */
export const sms31177Text = (station = '') => (station
  ? `Je ne peux pas parler. Station la plus proche : ${station}. Ligne : … Ce qui se passe : `
  : 'Je ne peux pas parler. Ligne : … Station ou direction : … Ce qui se passe : ');

/* v556 (mes choix 1A 2A du 28 nov.) : la station dans le SMS au 31177, seulement si elle est sûre : position de moins de 2 min,
   précise à 100 m, station à moins de 300 m. Sinon rien (sous terre, le GPS se trompe ; la ligne reste toujours à écrire). */
export const STATION_FRESH_MS = 120000;
export const STATION_ACC_M = 100;
export const STATION_NEAR_M = 300;
export function sureStation(at, near, now = Date.now()) {
  if (!at || !Number.isFinite(at.time) || now - at.time > STATION_FRESH_MS) return '';
  if (!Number.isFinite(at.acc) || at.acc > STATION_ACC_M) return '';
  if (!near?.station?.n || !(near.d <= STATION_NEAR_M)) return '';
  return near.station.n;
}

/** v485 : « Je rentre », avec l'heure d'arrivée arrondie aux 5 minutes du dessus, seulement si elle a un sens (90 min à pied au plus). */
export const JE_RENTRE_MAX_MIN = 90;
export function arrivalText(minutes, now = new Date()) {
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > JE_RENTRE_MAX_MIN) return '';
  const t = new Date(now.getTime() + minutes * 60000);
  const m = Math.ceil(t.getMinutes() / 5) * 5;
  t.setMinutes(m, 0, 0); // 60 passe à l'heure suivante
  return `${t.getHours()} h ${String(t.getMinutes()).padStart(2, '0')}`;
}
export function jeRentreText(minutes, now = new Date()) {
  const at = arrivalText(minutes, now);
  return at ? `Je rentre à pied, j'arrive vers ${at}.` : 'Je rentre.';
}
