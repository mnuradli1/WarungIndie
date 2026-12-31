/* WarungIndie Cleanup SW — evicts legacy nested game caches & unregisters itself. */
self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((k) => /^(aow3d-|aow2d-|archipelago-|stn-)/i.test(k))
            .map((k) => caches.delete(k))
        );
      } catch {}
      try {
        await self.registration.unregister();
      } catch {}
      try {
        const clients = await self.clients.matchAll({ type: 'window' });
        for (const c of clients) {
          c.navigate(c.url).catch(() => {});
        }
      } catch {}
    })()
  );
});
