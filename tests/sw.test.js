const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { ROOT } = require('./helpers');
const SCOPE = 'https://example.test/corrillo/';
function worker(fetcher) {
  const handlers = {}, deleted = [], entries = new Map(), state = { skipped: 0, claimed: 0, failPut: false, windows: [] };
  function cache(release) {
    if (!entries.has(release)) entries.set(release, new Map());
    const saved = entries.get(release);
    return {
      async match(key) { return saved.get(String(key))?.clone(); },
      async put(key, response) { if (state.failPut) throw new Error('quota'); saved.set(String(key), response); },
      async addAll() {},
    };
  }
  const context = {
    URL, Set, Response, Request, fetch: fetcher,
    caches: { open: async (name) => cache(name), keys: async () => [...entries.keys()],
      match: async (key, { cacheName }) => entries.get(cacheName)?.get(key)?.clone(),
      delete: async (name) => { deleted.push(name); return entries.delete(name); } },
    self: { registration: { scope: SCOPE }, addEventListener: (name, fn) => (handlers[name] = fn), skipWaiting: () => state.skipped++,
      clients: { claim: async () => state.claimed++, matchAll: async () => state.windows } },
  };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8') + '\nglobalThis.cacheVersion = VERSION;', context);
  cache('corrillo-v0'); cache('otra-app'); cache(context.cacheVersion);
  async function request(file, mode = 'cors', clientId = '') {
    let result;
    handlers.fetch({ request: { method: 'GET', url: new URL(file, SCOPE).href, mode }, clientId, respondWith: (promise) => (result = promise) });
    return result;
  }
  return { handlers, saved: entries.get(context.cacheVersion), deleted, state, request, cache };
}

test('un error HTTP conserva la copia buena y la devuelve', async () => {
  const w = worker(async () => new Response('error', { status: 503 }));
  w.saved.set(SCOPE + 'css/styles.css', new Response('css correcto'));
  const response = await w.request('css/styles.css?version=1');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'css correcto');
  assert.equal(await w.saved.get(SCOPE + 'css/styles.css').text(), 'css correcto');
});

test('sin copia, un script no se sustituye por otra publicación de la red', async () => {
  const w = worker(async () => new Response('error', { status: 503 }));
  assert.equal((await w.request('js/core/core.js')).type, 'error');
  assert.equal(w.saved.size, 0);
});

test('sin conexión se devuelve HTML solo para navegación, nunca para un script', async () => {
  const w = worker(async () => { throw new Error('offline'); });
  w.saved.set(SCOPE + 'index.html', new Response('<html>app</html>'));
  assert.equal(await (await w.request('./', 'navigate')).text(), '<html>app</html>');
  assert.equal((await w.request('js/core/core.js')).type, 'error');
  assert.equal(await w.request('https://otra.test/file.js'), undefined);
  assert.equal(await w.request('desconocido.html', 'navigate'), undefined);
});

test('un fallo al escribir la caché no impide usar una respuesta válida', async () => {
  const w = worker(async () => new Response('nuevo'));
  w.state.failPut = true;
  assert.equal(await (await w.request('img/precios/ps5.jpg')).text(), 'nuevo');
});

test('activar aplica la nueva versión y borra solo cachés de Corrillo que ya no se usan', async () => {
  const w = worker(async () => new Response('ok'));
  let task;
  w.handlers.install({ waitUntil: (promise) => (task = promise) }); await task;
  assert.equal(w.state.skipped, 1);
  w.handlers.activate({ waitUntil: (promise) => (task = promise) }); await task;
  assert.deepEqual(w.deleted, ['corrillo-v0']);
  assert.equal(w.state.claimed, 1);
});

test('las pestañas abiertas conservan sus archivos y las nuevas reciben la última versión', async () => {
  const w = worker(async () => new Response('ok'));
  w.state.windows = [{ id: 'partida', url: SCOPE }, { id: 'externa', url: 'https://example.test/otra-app/' }];
  await w.cache('corrillo-v0').put(SCOPE + 'js/core/core.js', new Response('anterior'));
  await w.cache('corrillo-v0').put(SCOPE + 'img/precios/retirada.jpg', new Response('foto anterior'));
  w.saved.set(SCOPE + 'index.html', new Response('portada nueva'));
  w.saved.set(SCOPE + 'js/core/core.js', new Response('actual'));
  let task;
  w.handlers.install({ waitUntil: (promise) => (task = promise) }); await task;
  w.handlers.activate({ waitUntil: (promise) => (task = promise) }); await task;
  assert.equal(w.state.skipped, 1);
  assert.ok(!w.deleted.includes('corrillo-v0'));
  assert.equal(await (await w.request('js/core/core.js', 'cors', 'partida')).text(), 'anterior');
  assert.equal(await (await w.request('img/precios/retirada.jpg', 'cors', 'partida')).text(), 'foto anterior');
  assert.equal(await (await w.request('js/core/core.js', 'cors', 'nueva')).text(), 'actual');
  assert.equal(await (await w.request('index.html', 'navigate', 'partida')).text(), 'portada nueva');
});
