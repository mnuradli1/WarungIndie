/* WarungIndie Host Service Worker — lightweight PWA installability & immutable asset cache.
 * IMPORTANT: NEVER intercepts navigate requests or HTML documents so Cloudflare Pages
 * 308 Pretty URL redirects (e.g. /games/.../index.html -> /games/.../) are always handled
 * natively by the browser and NEVER trigger ERR_FAILED inside game iframes. */
const CACHE_NAME = 'warungindie-host-v4';

const IMMUTABLE_PATH_RE =
  /^\/(assets\/|art\/(kecil|webp)\/|screenshots\/webp\/|games\/senjustudio\/[^/]+\/assets\/[^/]+\.(?:js|css)$)/;

const LEGACY_GAME_CACHE_RE = /^(kalang-17-v|aow3d-|aow2d-|archipelago-|stn-)/i;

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
            .filter(
              (k) =>
                (k.startsWith('warungindie-host-') && k !== CACHE_NAME) ||
                LEGACY_GAME_CACHE_RE.test(k)
            )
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

  // Never intercept page or iframe navigations / HTML documents (prevents 308 redirect ERR_FAILED)
  if (request.mode === 'navigate') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.html') || url.pathname.endsWith('/')) return;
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
  }
});
