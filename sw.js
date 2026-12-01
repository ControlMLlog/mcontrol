/* Guarda o sistema no computador para abrir mesmo sem internet.
   Sempre tenta pegar a versão nova primeiro; se não der em 4 s, usa a guardada. */
const CACHE = 'meli-control-v2.0';
const ARQS = ['./', './index.html', './fb.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // banco de dados e login não passam por aqui
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const rede = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
    const guardado = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    if (!guardado) return rede;
    rede.catch(() => {});
    return Promise.race([rede.catch(() => guardado), new Promise(r => setTimeout(() => r(guardado), 4000))]);
  })());
});
