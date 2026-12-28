const CACHE_NAME = 'aow3d-studio-v1';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-512.png',
  './assets/commanders/cmd_engineer.png',
  './assets/commanders/cmd_warlord.png',
  './assets/commanders/cmd_tactician.png',
  './assets/textures/tex_armor_plate.png',
  './assets/textures/tex_castle_stone.png',
  './assets/textures/tex_cobble_road.png',
  './assets/textures/tex_cyber_hull.png',
  './assets/textures/tex_meadow_ground.png',
  './assets/textures/tex_wood_timber.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          APP_SHELL_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isCacheableRequest(request) {
  if (request.method !== 'GET') return false;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  return url.origin === self.location.origin;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!isCacheableRequest(request)) return;

  // Cache-first with network fallback & runtime caching for app shell, JS/CSS, audio & textures
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) {
        // Keep navigation HTML fresh in background when online without blocking instant startup
        if (request.mode === 'navigate') {
          event.waitUntil(
            fetch(request)
              .then((fresh) => {
                if (fresh && fresh.ok && fresh.status === 200) {
                  return cache.put(request, fresh.clone());
                }
                return undefined;
              })
              .catch(() => undefined)
          );
        }
        return cached;
      }

      try {
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.ok && networkResponse.status === 200) {
          cache.put(request, networkResponse.clone()).catch(() => undefined);
        }
        return networkResponse;
      } catch {
        if (request.mode === 'navigate') {
          const fallback = (await cache.match('./index.html')) || (await cache.match('./'));
          if (fallback) return fallback;
        }
        return new Response('Offline — asset unavailable in cache', {
          status: 503,
          statusText: 'Service Unavailable',
        });
      }
    })
  );
});
