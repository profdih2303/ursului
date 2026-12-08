const PREFIX = 'ursului-';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;

// Kein skipWaiting: ein Update greift erst nach komplettem Schliessen der App,
// sonst verschwinden Dateien, die die offene Version noch braucht.
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = e.request.mode === 'navigate'
      ? await cache.match('./', { ignoreVary: true })
      : await cache.match(e.request, { ignoreSearch: true, ignoreVary: true });
    return hit || fetch(e.request);
  })());
});
