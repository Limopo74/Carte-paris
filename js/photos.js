// Photos des lieux : réduites sur le téléphone et rangées dans sa base locale (IndexedDB).
// Elles ne partent nulle part. Le réencodage efface les données EXIF, dont la position GPS.

const DB = 'carte-paris-photos';
const STORE = 'photos';
export const MAX_SIDE = 1280;
/** v596 (mon choix 17 A du 1er déc.) : les nouvelles photos Vu en passant gardent plus de détails (plaques, inscriptions) ; les autres restent à 1280. */
export const SEEN_SIDE = 1920;
export const MAX_PHOTOS = 12; // v627 (mon choix 9 bis B du 1er déc.) : 12 au lieu de 6

export const PHOTO_TRASH_AGE = 30 * 86400000;
const validTrashId = (id) => typeof id === 'string' && /^[\w-]{1,80}$/.test(id);

export function cleanPhotoTrash(value) {
  return (Array.isArray(value) ? value : []).filter((entry) => entry && validTrashId(entry.key) && validTrashId(entry.id)
    && ['point', 'venue', 'outing'].includes(entry.kind) && typeof entry.owner === 'string'
    && typeof entry.name === 'string' && Number.isSafeInteger(entry.index) && entry.index >= 0
    && Number.isFinite(entry.at));
}


let dbPromise = null;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in globalThis)) { reject(new Error('Ce téléphone ne permet pas de garder des photos dans l\'appli.')); return; }
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Stockage des photos indisponible.'));
    });
  }
  return dbPromise;
}

function tx(mode, fn) {
  return db().then((d) => new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error ?? new Error('Photo non enregistrée (stockage plein ?).'));
  }));
}

export const putPhoto = (id, blob) => tx('readwrite', (s) => s.put(blob, id));
export const getPhoto = (id) => tx('readonly', (s) => s.get(id));
/** v635 : les noms de tout ce qui est rangé dans la base (photos et PDF), pour le contrôle de Mes photos ; lecture seule. */
export const photoKeys = () => tx('readonly', (s) => s.getAllKeys());
/** « Rechercher cette image » (v624) : la photo rangée, prête pour le menu de partage du téléphone (Lens, etc.).
 *  Seules les images (JPEG, PNG, WebP) ; un PDF rangé avec les photos ou un fichier vide donne null. */
const SHARE_EXT = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']]);
export function imageSearchFile(blob) {
  const ext = SHARE_EXT.get(blob?.type);
  return ext && blob.size > 0 ? new File([blob], `photo-ma-carte-de-paris.${ext}`, { type: blob.type }) : null;
}
export const deletePhoto = (id) => tx('readwrite', (s) => s.delete(id));

/** Photos en grand (v201) : glissement de côté le plus court qui change de photo, en px. */
export const SWIPE_MIN = 48;
/** 1 = photo suivante (doigt vers la gauche), -1 = photo d'avant, 0 = rien (trop court, ou plutôt de haut en bas). */
export function swipeStep(dx, dy) {
  if (!(Math.abs(dx) >= SWIPE_MIN) || Math.abs(dx) < Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}
/** Rang de la photo après un pas : on s'arrête à la première et à la dernière, sans boucler. */
export const swipeIndex = (i, n, step) => Math.min(Math.max(i + step, 0), Math.max(n - 1, 0));
/** Repère affiché au-dessus de la photo : « 2 / 6 », rien pour une seule photo. */
export const photoCount = (i, n) => (n > 1 ? `${i + 1} / ${n}` : '');

/** Taille réduite en gardant les proportions (le plus grand côté à `max` px au plus). */
export function fitSize(w, h, max = MAX_SIDE) {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

/** Réduit et réencode une photo en JPEG (orientation respectée, EXIF effacé) ; `max` : côté le plus long (v327 : plus petit pour une salle). */
export async function compressImage(file, max = MAX_SIDE) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const { w, h } = fitSize(bmp.width, bmp.height, max);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Photo illisible.'))), 'image/jpeg', 0.8));
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/** Photo d'un fichier de sauvegarde → Blob. Décodée ici, sans fetch() : la CSP de l'appli (connect-src) refuse les
 * adresses data:, et les photos ne revenaient jamais à la restauration (corrigé en v121). */
export async function dataUrlToBlob(url) {
  const m = typeof url === 'string' ? /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url) : null;
  if (!m) return null;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: m[1] });
}
