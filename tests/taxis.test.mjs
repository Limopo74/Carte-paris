// v689 (mes choix du 3 déc. 2026) : la station de taxis la plus proche, en bas d'Autour de moi et de Rentrer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRecords, taxisNear, exportUrl, DATASETS } from '../js/pratique.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const rec = (nom, adresse, statut, lat, lon, extra = {}) => ({ nom, adresse, statut, geo_point_2d: { lat, lon }, ...extra });

test('Taxis : le fichier de la Ville, sans numéro de borne ni nombre de places', () => {
  assert.equal(DATASETS.taxis, 'bornes-dappel-taxi');
  const url = exportUrl('taxis');
  assert.match(url, /bornes-dappel-taxi\/exports\/json\?select=/);
  assert.doesNotMatch(url, /no_appel|emplacements/);
  const [x] = parseRecords([rec('Châtelet', 'Place du Châtelet', 'en service', 48.857, 2.347, { no_appel: '0142332099', emplacements: 9 })], 'taxis');
  assert.equal(x.label, 'Châtelet');
  assert.ok(!JSON.stringify(x).includes('0142332099'), 'pas de numéro');
  assert.ok(!('places' in x) && !('emplacements' in x));
});

test('Taxis : un statut inconnu n\'est pas proposé ; « station provisoire » l\'est, marquée', () => {
  const list = parseRecords([
    rec('Alsace', "21 RUE D'ALSACE", 'en service', 48.8774, 2.3579),
    rec('Provisoire', '1 RUE X', 'station provisoire', 48.8775, 2.358),
    rec('Neutralisée', '2 RUE Y', 'neutralisée', 48.8774, 2.3578),
    rec('Sans statut', '3 RUE Z', '', 48.8774, 2.3578),
  ], 'taxis');
  assert.deepEqual(list.map((t) => t.label), ['Alsace', 'Provisoire']);
  assert.equal(list[0].detail, "21 rue d'Alsace");
  assert.equal(list[1].provisional, true);
});

test('Taxis : les 2 plus proches, et rien au-delà de la distance donnée (rien loin de Paris)', () => {
  const list = parseRecords([
    rec('A', '1 RUE A', 'en service', 48.8774, 2.3579),
    rec('B', '1 RUE B', 'en service', 48.878, 2.359),
    rec('C', '1 RUE C', 'en service', 48.879, 2.36),
  ], 'taxis');
  const here = { lat: 48.8773, lng: 2.3578 };
  assert.deepEqual(taxisNear(list, here, 1500).map((x) => x.item.label), ['A', 'B']);
  assert.deepEqual(taxisNear(list, { lat: 45.76, lng: 4.83 }, 1500), []); // Lyon
  assert.deepEqual(taxisNear(null, here, 1500), []);
});

test('Taxis : tout en bas d\'Autour de moi (sous les métros) et de Rentrer (sous Google Maps)', () => {
  const near = app.indexOf('body.push(...taxiBlock(origin, maxRing));');
  assert.ok(near > app.indexOf("const metros = origin.kind === 'station' ? [] : nearestStations("), 'sous les métros');
  assert.ok(near < app.indexOf("openSheet([ico('map-pinned'), ' ', ...withGear(nearTitle()"), 'dans la page');
  const home = app.indexOf('...taxiBlock(from, 1500)');
  assert.ok(home > app.indexOf("'Google Maps'),", app.indexOf('async function openHomePlan(')), 'sous Google Maps');
  assert.ok(home < app.indexOf('{ name: `home:${home.id ?? home.label}`'), 'dans Rentrer');
});

test('Taxis : la ligne dit qu\'un taxi n\'attend pas toujours, Y aller sans ma position, aucun numéro à appeler', () => {
  const f = app.slice(app.indexOf('function taxiBlock('), app.indexOf('async function nearTaxisLoad()'));
  assert.match(f, /Un taxi n\\'y attend pas toujours\./);
  assert.match(f, /mapsUrl\(x, d\)/);
  assert.doesNotMatch(f, /tel:/);
  assert.match(f, /taxisNear\(pratique\.taxis, from, max, 2\)/);
});
