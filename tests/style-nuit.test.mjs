// v628 (mon choix 11A du 1er déc., repris de la V580) : un style pour la nuit, choisi à part ; la carte s'assombrit la nuit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanNightLook, LOOKS, loadState, saveState, cleanSettings, exportJSON, exportSettingsJSON, readSettingsFile } from '../js/store.js';

const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2] }));
const block = (sel) => Object.fromEntries([...(rules.find((r) => r.sel === sel)?.body ?? '').matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (v) => (/^#[0-9A-Fa-f]{6}$/.test(v ?? '') ? v : null);
// Comme dans la page : jetons communs, puis ceux du style le jour, puis ceux de la nuit (le dernier gagne)
const NIGHT = Object.fromEntries(['papier', 'verre', 'pop'].map((k) => [k, { ...block(':root'), ...block(':root[data-theme="dark"]'), ...(k === 'papier' ? {} : block(`:root[data-look="${k}"]`)), ...block(`:root[data-look="${k}"][data-theme="dark"]`) }]));

test('la nuit : Signalétique au départ, les quatre styles au choix, une valeur inconnue redevient Signalétique', () => {
  for (const v of LOOKS) assert.equal(cleanNightLook(v), v);
  for (const v of [undefined, null, '', 'nuit', 3]) assert.equal(cleanNightLook(v), 'signal');
  const mem = new Map(); const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(loadState(storage).nightLook, 'signal');
  saveState(storage, { ...loadState(storage), nightLook: 'verre' });
  assert.equal(loadState(storage).nightLook, 'verre', 'gardé après un rechargement');
});

test('la nuit suit la sauvegarde, mes réglages de référence et le fichier de réglages', () => {
  const st = { ...loadState({ getItem: () => null, setItem() {} }), nightLook: 'pop' };
  assert.equal(cleanSettings(st).nightLook, 'pop');
  assert.equal(JSON.parse(exportJSON(st)).settings.nightLook, 'pop');
  assert.equal(readSettingsFile(exportSettingsJSON(st)).settings.nightLook, 'pop');
  assert.equal(cleanSettings({ nightLook: 'x' }).nightLook, 'signal');
});

test('chaque style de nuit : textes lisibles sur ses fonds (4,5:1), étoiles et champs (3:1), plaques lisibles', () => {
  const bad = [];
  for (const [name, t] of Object.entries(NIGHT)) {
    for (const fond of ['--bg', '--surface', '--soft'].map((k) => hex(t[k])).filter(Boolean)) {
      for (const k of ['--ink', '--muted', '--disc', '--add', '--metro', '--danger', '--fav', '--info']) if (ratio(t[k], fond) < 4.5) bad.push(`${name} ${k} sur ${fond}`);
      for (const k of ['--fav-icon', '--field']) if (ratio(t[k], fond) < 3) bad.push(`${name} ${k} sur ${fond}`);
    }
    for (const fond of ['--info-bg', '--add-bg', '--fav-bg']) if (ratio(t['--ink'], t[fond]) < 4.5) bad.push(`${name} encre sur ${fond}`);
    for (const k of ['--strong', '--guide']) if (ratio(t['--on-strong'], t[k]) < 4.5) bad.push(`${name} texte de plaque sur ${k}`);
    if (ratio(t['--on-danger'], t['--danger']) < 4.5) bad.push(`${name} SOS`);
  }
  // Verre la nuit : le texte sombre de la plaque se lit sur les deux couleurs du dégradé
  for (const c of NIGHT.verre['--plaque-img'].match(/#[0-9A-Fa-f]{6}/g)) if (ratio(NIGHT.verre['--on-strong'], c) < 4.5) bad.push(`verre plaque ${c}`);
  assert.deepEqual(bad, []);
});

test('les formes de Signalétique (pilules, filets jaunes) ne valent que pour lui ; la nuit ne change aucune taille', () => {
  assert.ok(rules.some((r) => r.sel.startsWith(':root[data-look="signal"] :is(.btn, .chip')), 'pilules de Signalétique');
  assert.ok(!rules.some((r) => /^:root\[data-theme="dark"\] :is\(\.btn, \.chip/.test(r.sel)), 'plus de pilules pour tout le sombre');
  for (const r of rules) if (/\]\[data-theme="dark"\]$/.test(r.sel)) assert.ok(!/(^|;)\s*(min-height|height|width|font-size)\s*:/.test(r.body), r.sel);
});

test('l\'appli : le point du coin et la page Apparence règlent la nuit ; la carte s\'assombrit la nuit, la photo aérienne aussi', () => {
  assert.match(app, /if \(isDark\(\)\) state\.nightLook = k; else state\.look = k;/);
  const page = app.slice(app.indexOf("if (section === 'apparence') {"), app.indexOf("if (section === 'vu') {"));
  assert.match(page, /role: 'radiogroup', 'aria-label': 'La nuit' \}, LOOKS\.map/);
  assert.match(page, /chooseNight\(k\)/);
  assert.match(css, /:root\[data-theme="dark"\] #map:not\(\[data-style="darkmatter"\]\):not\(\[data-style="photo"\]\) \.leaflet-tile-pane \{ filter: invert\(1\)/);
  assert.match(css, /:root\[data-theme="dark"\] #map\[data-style="photo"\] \.leaflet-tile-pane \{ filter: brightness\(\.65\); \}/);
});
