// Офлайн-кеш. Спочатку мережа (щоб оновлення приходили одразу),
// якщо інтернету немає або він дуже повільний — збережена копія.
const C = 'trening-v3';
const FILES = ['./', 'index.html', 'anatomy.js', 'exercises.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    const timeout = new Promise(res => setTimeout(res, 3000));
    try {
      const r = await Promise.race([net, timeout]);
      if (r) return r;
    } catch (err) { /* офлайн */ }
    const hit = await c.match(e.request, { ignoreSearch: true });
    return hit || net;
  })());
});
