/* global REVISION, SHELL_FILES */
const scope = new URL(self.registration.scope);
const cachePrefix = 'observatorio-shell:' + scope.pathname + ':';
const cacheName = cachePrefix + REVISION;
const assetRoot = new URL('assets/', scope).href;
const index = new URL('index.html', scope).href;
const resources = new Set(SHELL_FILES.map((file) => new URL(file, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const previous = (await caches.keys()).filter((key) => key.startsWith(cachePrefix) && key !== cacheName);
    let missing = [...resources];
    for (const name of previous) {
      const earlier = await caches.open(name);
      const remaining = [];
      for (const url of missing) {
        const hit = url.startsWith(assetRoot) && await earlier.match(url);
        if (hit && hit.ok) await cache.put(url, hit);
        else remaining.push(url);
      }
      missing = remaining;
    }
    await cache.addAll(missing.map((url) => new Request(url, { cache: url.startsWith(assetRoot) ? 'default' : 'reload', redirect: 'error' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const obsolete = (await caches.keys()).filter((key) => key.startsWith(cachePrefix) && key !== cacheName);
    await Promise.all(obsolete.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'observatorio:activate') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== scope.origin) return;
  const url = new URL(request.url);
  const rootNavigation = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === new URL(index).pathname);
  const key = rootNavigation ? index : request.url;
  if (!resources.has(key)) return;
  event.respondWith(caches.open(cacheName).then((cache) => cache.match(key)).then((cached) => cached ?? fetch(request)));
});
