const LEGACY_GAME_CACHE_RE = /^(kalang-17-v[0-9]|aow3d-|aow2d-|archipelago-|stn-)/i;

let cleanupPromise: Promise<void> | null = null;

/**
 * Membersihkan Service Worker bersarang di bawah /games/* (seperti aow3d-studio-v1
 * atau kalang-17-v9) yang menyimpan respons redirect 308 Cloudflare Pages sehingga
 * membuat iframe game gagal dimuat (ERR_FAILED) di browser pengunjung.
 * Dijalankan cepat setiap sesi sebelum iframe dimuat agar tidak ada SW game lama tersisa.
 */
export function ensureCleanGameServiceWorkers(): Promise<void> {
  if (cleanupPromise) return cleanupPromise;
  cleanupPromise = (async () => {
    try {
      if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

      const tasks: Array<Promise<unknown>> = [];

      if ('caches' in window) {
        tasks.push(
          window.caches
            .keys()
            .then((keys) =>
              Promise.all(
                keys
                  .filter((k) => LEGACY_GAME_CACHE_RE.test(k))
                  .map((k) => window.caches.delete(k).catch(() => false))
              )
            )
            .catch(() => {})
        );
      }

      tasks.push(
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) =>
            Promise.all(
              regs
                .filter((reg) => reg.scope.includes('/games/'))
                .map((reg) => reg.unregister().catch(() => false))
            )
          )
          .catch(() => {})
      );

      await Promise.all(tasks);
    } catch {
      // Never block game launch if SW API is unavailable
    }
  })();
  return cleanupPromise;
}

/**
 * Mengubah `/games/.../index.html` menjadi `/games/.../` supaya Cloudflare Pages
 * langsung mengembalikan HTTP 200 tanpa redirect 308 (menghindari bug ERR_FAILED
 * pada iframe ketika Service Worker lama masih aktif di browser pengunjung).
 */
export function toIframeUrl(playUrl?: string): string | undefined {
  if (!playUrl) return playUrl;
  return playUrl.replace(/\/index\.html([?#].*)?$/, '/$1');
}

/** Mendaftarkan Service Worker ringan milik host WarungIndie (PWA & cache aset immutable, tanpa mencegat navigasi). */
export function registerHostServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  const okProto =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
  if (!okProto) return;

  window.addEventListener(
    'load',
    () => {
      ensureCleanGameServiceWorkers()
        .catch(() => {})
        .finally(() => {
          navigator.serviceWorker
            .register('/sw.js', { scope: '/', updateViaCache: 'none' })
            .then((reg) => reg.update().catch(() => {}))
            .catch(() => {});
        });
    },
    { once: true }
  );
}
