// v602 (mes choix 4 B, 5 A, 6 A du 1er déc.) : « De saison » en tête de Ce week-end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEASONS, seasonTitle, seasonsAt, seasonGroup, cleanSeasons, seasonSettings } from '../js/saisons.js';
import { cleanSettings } from '../js/store.js';

const W = (id) => SEASONS.find((s) => s[0] === id)[3];
test('le titre nomme la fête : mot entier, accents et majuscules confondus (vrais titres de l\'agenda du 1er déc.)', () => {
  for (const t of ['Marché de Noël de la Défense', 'Casse-Noisette à 4 mains', 'La Bûche Festival au Supersonic - Jour 3', 'Saint Nicolas à Montmartre', 'Atelier décoration de sapin', 'Les racontines spéciales fêtes de fin d\'année', 'Réveillon 2027 au New Morning'])
    assert.equal(seasonTitle(t, W('noel')), true, t);
  for (const t of ['Nicolas Flamel. Alchimiste de papier', 'Les femmes célèbres du Père Lachaise', 'Noëlle Châtelet lit Duras', 'Concert à Notre-Dame'])
    assert.equal(seasonTitle(t, W('noel')), false, t);
  assert.equal(seasonTitle('Chasse aux œufs au parc', W('paques')), true);
  assert.equal(seasonTitle('Grand bal de la Fête de la musique', W('musique')), true);
});

test('les périodes : Noël du 1er déc. au 6 janv. (et après le jour de l\'an), Pâques autour de sa date', () => {
  const ids = (d) => seasonsAt([d]).map((s) => s[0]);
  assert.deepEqual(ids(new Date(2026, 11, 5)), ['noel']);
  assert.deepEqual(ids(new Date(2027, 0, 3)), ['noel']);
  assert.deepEqual(ids(new Date(2027, 0, 9)), []);
  assert.deepEqual(ids(new Date(2026, 10, 28)), []);
  assert.deepEqual(ids(new Date(2027, 2, 27)), ['paques'], 'Pâques 2027 : 28 mars');
  assert.deepEqual(ids(new Date(2027, 1, 13)), ['chinois', 'valentin']);
});

test('au moins N sorties, fête allumée ; sinon pas de rubrique', () => {
  const days = [new Date(2026, 11, 5), new Date(2026, 11, 6)];
  const it = (title) => ({ e: { title } });
  const items = [it('Marché de Noël'), it('Casse-Noisette'), it('Concert de jazz'), it('Atelier sapin')];
  assert.deepEqual(seasonGroup(items, days, null)?.items.length, 3);
  assert.equal(seasonGroup(items, days, null).name, 'Noël');
  assert.equal(seasonGroup(items, days, { min: 4 }), null);
  assert.equal(seasonGroup(items, days, { off: ['noel'] }), null);
  assert.equal(seasonGroup(items, [new Date(2026, 10, 21)], null), null, 'hors période');
});

test('réglages : rien de changé = null ; dans les réglages (sauvegarde, réglages de référence)', () => {
  assert.equal(cleanSeasons({ off: [], min: 3, show: 60 }), null);
  assert.deepEqual(cleanSeasons({ off: ['halloween', 'pirate'], min: 5, show: 25 }), { off: ['halloween'], min: 5 });
  assert.deepEqual(seasonSettings(null), { off: [], min: 3, show: 60 });
  assert.deepEqual(cleanSettings({ seasons: { min: 2 } }).seasons, { min: 2 });
  assert.equal(cleanSettings({}).seasons, null);
});

test('Ce week-end : tout en haut (sous « Musées gratuits » quand « Gratuit seulement » est allumé, v703), après les filtres (types, quartiers, écartées)', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const i = app.indexOf('function weekendPick(');
  const body = app.slice(i, app.indexOf('\n}\n', i));
  assert.ok(body.indexOf("groups.unshift({ id: 'une'") < body.indexOf('groups.unshift({ ...season') && body.indexOf('groups.unshift({ ...season') < body.indexOf("groups.unshift({ id: 'gratuit'"), 'unshift : À la une, De saison, puis Musées gratuits → Musées gratuits, De saison, À la une');
  assert.match(body, /seasonGroup\(kept, /);
});
