// v592 (mes choix 1A et 2A du 1er déc. 2026, repris de la V580-V583) : mes proches dans Secours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sosRecentPosition, smsSosPositionText, smsSosContactText, SOS_FRESH_MS } from '../js/alerte.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const body = (name) => {
  const start = app.search(new RegExp(`^(async )?function ${name}\\(`, 'm'));
  assert.ok(start >= 0, `${name} existe`);
  const next = app.slice(start + 10).search(/^(async )?function /m);
  return app.slice(start, next < 0 ? undefined : start + 10 + next);
};
const now = 1_800_000_000_000;
const at = { lat: 48.8812, lng: 2.3361, acc: 15, time: now - 30_000 };

test('Position de moins de 2 minutes seulement', () => {
  assert.equal(SOS_FRESH_MS, 120_000);
  assert.equal(sosRecentPosition(at, now), at);
  assert.equal(sosRecentPosition({ ...at, time: now - 120_000 }, now), null, '2 min pile : trop vieille');
  assert.equal(sosRecentPosition({ ...at, time: now + 5_000 }, now), null, 'date dans le futur');
  assert.equal(sosRecentPosition({ ...at, lat: NaN }, now), null);
  assert.equal(sosRecentPosition(null, now), null);
});

test('« Ma position à … » : le lien seul (2A), rien sans position fraîche', () => {
  assert.equal(smsSosPositionText(at, now), 'https://www.google.com/maps/search/?api=1&query=48.88120,2.33610');
  assert.equal(smsSosPositionText({ ...at, time: now - 5 * 60_000 }, now), '');
});

test('SMS à un proche : la demande d\'aide, et où je suis seulement avec une position fraîche', () => {
  const help = 'J\'ai besoin d\'aide. Peux-tu me rappeler ?';
  const t = smsSosContactText(at, '62 Rue des Martyrs 75009 Paris', now);
  assert.ok(t.startsWith(`${help} Je suis : 62 Rue des Martyrs 75009 Paris. GPS : 48.88120, 2.33610 (à 15 m près).`));
  assert.ok(t.endsWith('query=48.88120,2.33610'));
  assert.equal(smsSosContactText({ ...at, time: now - 3 * 60_000 }, 'Ancienne adresse', now), help, 'ni adresse ni lien périmés');
  assert.equal(smsSosContactText(null), help);
});

test('Secours : la rubrique des proches vient sous l\'adresse, rien ne bouge au-dessus', () => {
  const b = body('openSos');
  const tools = b.indexOf('sms31177),');
  const where = b.indexOf('    where,', tools);
  const section = b.indexOf('Proches à prévenir\'), sharePosition', tools);
  assert.ok(tools > 0 && where > tools && section > where, 'boutons, puis adresse, puis proches');
  assert.match(b, /contacts\.length \? el\('section'/, 'pas de rubrique sans proche');
  assert.match(b, /`tel:\$\{c\.tel\}`/);
});

test('Secours : la position s\'écrit dans le lien au moment de l\'appui, puis le lien redevient sans position', () => {
  const b = body('openSos');
  assert.match(b, /smsSosPositionText\(freshHere\(\)\)/);
  assert.match(b, /requestAnimationFrame\(\(\) => button\.setAttribute\('href', '#'\)\)/);
  assert.match(b, /smsSosContactText\(fix, fix === at \? addrText : ''\)/);
  assert.match(b, /requestAnimationFrame\(\(\) => button\.setAttribute\('href', plain\)\)/);
  assert.doesNotMatch(b, /location\.href|window\.open/, 'rien n\'est envoyé par le code');
  assert.match(css, /\.sos-share-position \{ white-space: normal; \}/);
});

test('Secours : « Ma position à … » est la plaque pleine, la seule de l\'écran (v637)', () => {
  const b = body('openSos');
  assert.match(b, /class: 'btn big primary sos-share-position'/);
  assert.equal((b.match(/\bprimary\b|\bsolid\b/g) || []).length, 1, 'une seule plaque pleine dans Secours');
});
