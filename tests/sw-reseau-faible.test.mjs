// Réseau très faible (métro) : les en-têtes arrivent vite, le contenu au goutte-à-goutte. Le service worker doit
// rendre la copie gardée au bout de 3 s, et non attendre le fichier sans fin (l'appli restait en chargement).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function loadSw(fetchImpl, cached) {
  const listeners = {};
  const store = new Map();
  const cacheObj = { put: async (req, res) => { store.set(String(req.url ?? req), res); }, match: async () => undefined, keys: async () => [], addAll: async () => {}, delete: async () => true };
  const ctx = {
    self: { addEventListener: (t, f) => { listeners[t] = f; }, location: { origin: 'https://ex.test' }, skipWaiting: () => {}, clients: { claim: () => {} } },
    caches: { open: async () => cacheObj, match: async () => cached, keys: async () => [], delete: async () => true },
    fetch: fetchImpl, Response, URL, setTimeout, clearTimeout, Date, Promise, Number, String,
  };
  vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), ctx);
  return { listeners, store };
}
const event = (url) => {
  let answered;
  const p = new Promise((res) => { answered = res; });
  return { e: { request: { url, method: 'GET' }, respondWith: (x) => answered(x), waitUntil: () => {} }, answer: p };
};

test('contenu au goutte-à-goutte : la copie gardée au bout de 3 s', async () => {
  const cached = new Response('copie gardée');
  const never = () => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('début…')); } })); // ne finit jamais
  const { listeners } = loadSw(async () => never(), cached);
  const { e, answer } = event('https://ex.test/js/app.js');
  const t0 = Date.now();
  listeners.fetch(e);
  const res = await answer;
  assert.equal(res, cached);
  assert.ok(Date.now() - t0 < 4500);
});

test('réseau normal : le fichier du réseau, et sa copie rangée', async () => {
  const { listeners, store } = loadSw(async () => new Response('nouvelle version'), new Response('ancienne'));
  const { e, answer } = event('https://ex.test/js/app.js');
  listeners.fetch(e);
  const res = await answer;
  assert.equal(await res.text(), 'nouvelle version');
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(await store.get('https://ex.test/js/app.js').text(), 'nouvelle version');
});
