const CACHE = 'santoszx-shell-v2';
const ROOT = new URL('./', self.location.href).href;

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const request = event.request;
  const isDocument = request.mode === 'navigate' || request.destination === 'document';
  const networkRequest = isDocument ? new Request(request, {cache: 'no-store'}) : request;
  event.respondWith(
    fetch(networkRequest).then(response => {
      if (response && response.ok && new URL(request.url).origin === self.location.origin) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match(ROOT)))
  );
});
