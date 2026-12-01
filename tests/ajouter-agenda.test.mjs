// v610 (mes choix 2C, 1B, 2A, 3A, 4A du 1er déc.) : « Ajouter à l'agenda » dans Prévoir, et son interrupteur dans Réglages → Autres réglages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { agendaLink } from '../js/planning.js';
import { loadState, saveState, readSettings, exportJSON, cleanSettings, SETTINGS_OWN, KEY } from '../js/store.js';

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const memStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const params = (u) => new URL(u).searchParams;

test('heure précise : début et fin égaux (aucune durée inventée), lieu, adresse, avec qui, heure de Paris', () => {
  const u = agendaLink({ at: new Date(2026, 11, 3, 15, 30).getTime(), with: 'Léa' }, { name: 'Musée Carnavalet', address: '23 rue de Sévigné, 75003 Paris', lat: 48.857, lng: 2.362 });
  assert.ok(u.startsWith('https://calendar.google.com/calendar/render?'));
  const q = params(u);
  assert.equal(q.get('action'), 'TEMPLATE');
  assert.equal(q.get('text'), 'Musée Carnavalet');
  assert.equal(q.get('dates'), '20261203T153000/20261203T153000');
  assert.equal(q.get('ctz'), 'Europe/Paris');
  assert.equal(q.get('location'), '23 rue de Sévigné, 75003 Paris');
  assert.equal(q.get('details'), 'Avec Léa');
});

test('un moment : la journée entière, le moment dans le titre ; sans adresse : la position', () => {
  const q = params(agendaLink({ at: new Date(2026, 11, 31, 19).getTime(), part: 'soir' }, { name: 'Louvre', lat: 48.86, lng: 2.3376 }));
  assert.equal(q.get('text'), 'Louvre · Soir');
  assert.equal(q.get('dates'), '20261231/20270101');
  assert.equal(q.get('location'), '48.86000,2.33760');
  assert.equal(q.get('details'), null);
});

test('une sortie de l\'agenda : la salle puis l\'adresse', () => {
  const q = params(agendaLink({ at: new Date(2026, 11, 5, 20, 0).getTime() }, { name: 'Concert de jazz', place: 'Square Montholon', address: 'rue Pierre-Semard', lat: 48.88, lng: 2.34, plan: true }));
  assert.equal(q.get('location'), 'Square Montholon, rue Pierre-Semard');
});

test('rien pour la liste du jour (sans heure), une sortie sans date ou sans nom', () => {
  assert.equal(agendaLink({ at: new Date(2026, 11, 3, 12).getTime(), list: 1 }, { name: 'x' }), '');
  assert.equal(agendaLink({}, { name: 'x' }), '');
  assert.equal(agendaLink({ at: Date.now() }, {}), '');
});

test('réglage : allumé au départ (et pour une ancienne sauvegarde), éteint gardé, dans la sauvegarde, pas dans « Envoyer mes réglages »', () => {
  const st = memStorage();
  assert.equal(loadState(st).agendaBtn, true);
  st.setItem(KEY, JSON.stringify({ points: [] }));
  assert.equal(loadState(st).agendaBtn, true, 'ancienne sauvegarde');
  saveState(st, { ...loadState(st), agendaBtn: false });
  const s = loadState(st);
  assert.equal(s.agendaBtn, false);
  assert.equal(readSettings(JSON.parse(exportJSON(s))).agendaBtn, false);
  assert.equal(cleanSettings({}).agendaBtn, true);
  assert.ok(SETTINGS_OWN.includes('agendaBtn'), '4A : chacun garde le sien');
});

test('Prévoir : le bouton, sous « Retirer de Mon planning », seulement pour une sortie enregistrée avec un jour, et si le réglage est allumé', () => {
  const plan = app.slice(app.indexOf('function openPlan('), app.indexOf('function openPlanPick('));
  const a = plan.indexOf("'Retirer de Mon planning')");
  const b = plan.indexOf("'Ajouter à l\\'agenda')");
  assert.ok(a > 0 && b > a);
  assert.match(plan, /old && stored && !isDayList\(old\) && state\.agendaBtn !== false \? el\('a', \{ class: 'btn c-add', href: agendaLink\(old, p\), target: '_blank', rel: 'noopener' \}/);
});

test('Autres réglages : l\'interrupteur sous Boussole, avant le groupe Appli ; dans la recherche et dans Confidentialité', () => {
  const page = app.slice(app.indexOf("if (section === 'autres') {"), app.indexOf("), { name: 'settings:autres'"));
  const c = page.indexOf("onOff('compassOn'");
  const g = page.indexOf("onOff('agendaBtn', 'calendar-plus', 'Ajouter à l\\'agenda'");
  const h = page.indexOf("'Appli')");
  assert.ok(c > 0 && g > c && h > g);
  assert.match(app, /\['calendar-plus', 'Ajouter à l\\'agenda', RA,/);
  assert.match(app, /« Ajouter à l\\'agenda » \(Google Agenda\) reçoit le nom du lieu/);
});
