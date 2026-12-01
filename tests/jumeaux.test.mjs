// v619 (ma demande du 1er déc. 2026 : « enlever les doublons ») : vrais cas de l'agenda de la Ville du week-end des 5 et 6 déc.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { twins, dropTwins, titleWords } from '../js/jumeaux.js';

const at = (iso) => new Date(iso);
const ev = (title, place, lat, lng, starts, cover = '') => ({ title, place, lat, lng, starts, cover });

test('La même sortie publiée deux fois sous deux titres (Théâtre Silvia Monfort, samedi 18 h) : jumelles', () => {
  const a = ev('Concert Nous Sommes le Vent par l\'harmonie de La Sirène et Hormê', 'Théâtre Sylvia Montfort', 48.8303029997415, 2.3018189716627, { sam: at('2026-12-05T18:00:00+01:00') }, 'a.jpg');
  const b = ev('Nous sommes le vent, un concert autour des compositions de Rozann Bézier au Théâtre Silvia Monfort', 'Théâtre Silvia Monfort', 48.830303, 2.301819, { sam: at('2026-12-05T18:00:00+01:00') }, 'b.jpg');
  assert.equal(twins(a, b), true);
  assert.equal(twins(b, a), true);
});

test('Dans le doute, les deux restent', () => {
  // MPAA : 15 h et 16 h, peut-être deux séances
  const a = ev('Concert Nous Sommes le Vent par l\'harmonie de La Sirène et Hormê', 'MPAA/Saint-Germain', 48.8521229796354, 2.33651896116163, { dim: at('2026-12-06T15:00:00+01:00') });
  const b = ev('Nous sommes le vent', 'MPAA/Saint-Germain - Maison des Pratiques Artistiques Amateurs', 48.852123, 2.336519, { dim: at('2026-12-06T16:00:00+01:00') });
  assert.equal(twins(a, b), false, 'une heure d\'écart');
  // Même église, même après-midi, un seul mot commun (Mendelssohn)
  const c = ev('Concert de musique classique : Mendelssohn et Berlioz', 'Église Saint-Philippe-du-Roule', 48.8730779890311, 2.31037798445223, { sam: at('2026-12-05T15:00:00+01:00') });
  const d = ev('MENDELSSOHN : Concerto pour Violon', 'église St Philippe du Roule', 48.8731926, 2.3104281, { sam: at('2026-12-05T15:30:00+01:00') });
  assert.equal(twins(c, d), false, 'un seul mot commun');
  // Le même titre dans deux églises : deux concerts
  const e = { ...c, lat: 48.875336995756, lng: 2.38935495838027, place: 'Église Saint-Jean-Baptiste de Belleville' };
  assert.equal(twins(c, e), false, 'trop loin');
  // Deux soirées d'un club : le nom du club ne compte pas
  const f = ev('Melissa Lesnie ‘Ella Wishes You a Swinging Christmas’, au 38Riv Jazz Club', '38Riv Jazz Club', 48.8556, 2.3561, { sam: at('2026-12-05T15:00:00+01:00') });
  const g = ev('Romain Vuillemin trio, Django afternoon au 38Riv Jazz Club', '38Riv Jazz Club', 48.8556, 2.3561, { sam: at('2026-12-05T15:00:00+01:00') });
  assert.equal(twins(f, g), false, 'seuls les mots du club sont communs');
  assert.deepEqual([...titleWords('Zoot « late » sessions au 38Riv Jazz Club', '38Riv Jazz Club')], ['zoot', 'late', 'sessions']);
  // Pas le même jour
  const h = { ...f, starts: { dim: at('2026-12-06T15:00:00+01:00') } };
  assert.equal(twins(f, h), false);
});

test('dropTwins garde l\'ordre et préfère la jumelle qui a une photo, à la place de l\'autre', () => {
  const sans = ev('Nous sommes le vent, un concert de Rozann Bézier', 'Théâtre Silvia Monfort', 48.830303, 2.301819, { sam: null });
  const autre = ev('Black Legends', 'Théâtre Le 13e Art', 48.83, 2.355, { sam: null });
  const avec = ev('Concert Nous Sommes le Vent', 'Théâtre Sylvia Montfort', 48.8303, 2.30182, { sam: null }, 'photo.jpg');
  const out = dropTwins([sans, autre, avec], (x) => x);
  assert.deepEqual(out.map((x) => x.title), ['Concert Nous Sommes le Vent', 'Black Legends']);
});

test('Branché dans Ce week-end et dans Sorties ; une photo ne sert pas deux fois ; gardé hors ligne', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(app, /for \(const g of groups\) g\.items = dropTwins\(g\.items,/, 'dans chaque rubrique, après le rangement');
  assert.match(app, /const near3twins = dropTwins\(near3all,/);
  assert.match(app, /const near3 = near3twins\.filter\(/);
  assert.match(app, /x\.e\.cover && !covers\.includes\(x\.e\.cover\)/, 'bannière : trois photos différentes');
  assert.match(app, /x\.e\.cover && !before\.has\(x\.e\.cover\)/, 'tuiles : pas la photo d\'une tuile d\'avant');
  assert.match(sw, /'js\/jumeaux\.js'/);
});
