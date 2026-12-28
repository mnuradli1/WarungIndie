const CACHE_NAME = 'archipelago-wild-v1';
const CORE_PRECACHE = ['/manifest.json', '/icon-512.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .catch(() => {})
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle same-origin GET requests
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const { pathname } = url;

  // NEVER cache API endpoints or WebSocket upgrade routes
  if (
    pathname === '/api' ||
    pathname.startsWith('/api/') ||
    pathname === '/ws' ||
    pathname.startsWith('/ws/') ||
    request.headers.get('upgrade') === 'websocket'
  ) {
    return;
  }

  // Let partial byte-range streaming requests (e.g. HTMLAudio streaming) bypass Cache API cleanly
  if (request.headers.has('range')) {
    return;
  }

  // Cache-first for /audio/*, static hashed /assets/*, manifest, and icon
  const isStaticAsset =
    pathname.startsWith('/audio/') ||
    pathname.startsWith('/assets/') ||
    pathname === '/icon-512.svg' ||
    pathname === '/manifest.json';

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first for HTML documents / SPA navigations
  const accept = request.headers.get('accept') || '';
  const isHtmlRequest =
    request.mode === 'navigate' ||
    accept.includes('text/html') ||
    pathname === '/' ||
    pathname.endsWith('.html');

  if (isHtmlRequest) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('/'))
        )
    );
  }
});
