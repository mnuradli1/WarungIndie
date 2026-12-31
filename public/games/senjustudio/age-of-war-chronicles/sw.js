// Age of War: Chronicles 3D — Scoped Binary Asset Service Worker (V40)
// Cache-First strictly for heavy immutable 3D GLBs, textures & audio under ./assets/.
// NEVER caches HTML, JS, CSS, /api/*, or WebSocket requests so releases deploy instantaneously.

const CACHE_NAME = 'aow3d-assets-v40';
const CACHE_PREFIX = 'aow3d-assets-';
const BINARY_ASSET_RE = /\/assets\/.+\.(glb|gltf|png|jpe?g|webp|mp3|ogg|wav)$/i;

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
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Never intercept WebSocket upgrades
  if (req.headers.get('upgrade')) return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // Strictly same-origin only
  if (url.origin !== self.location.origin) return;

  // Never cache API calls, HTML shells, JS chunks, or CSS bundles
  const path = url.pathname;
  if (
    path.includes('/api/') ||
    path.endsWith('/') ||
    /\.(html?|m?js|css|json)$/i.test(path)
  ) {
    return;
  }

  // Cache-First strictly for heavy binary assets under /assets/
  if (!BINARY_ASSET_RE.test(path)) return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(req, response.clone()).catch(() => {});
          }
          return response;
        });
      })
    )
  );
});
