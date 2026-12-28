/* WarungIndie Host Service Worker — lightweight PWA installability & immutable asset cache.
 * NEVER caches /api/*, /admin/*, or redirect responses (prevents ERR_FAILED in iframes). */
const CACHE_NAME = 'warungindie-host-v1';

const IMMUTABLE_PATH_RE =
  /^\/(assets\/|art\/(kecil|webp)\/|screenshots\/webp\/|games\/senjustudio\/[^/]+\/assets\/)/;

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('warungindie-host-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .catch(() => {})
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) return;
  if (request.headers.has('range')) return;

  // Immutable hashed bundles, WebP thumbnails, and Senju Studio 2D/3D hashed assets: Cache-First
  if (IMMUTABLE_PATH_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((res) => {
            if (res && res.ok && res.type === 'basic' && !res.redirected) {
              cache.put(request, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // Navigation requests: Network-First with graceful fallback to cached shell
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/'))
    );
  }
});
