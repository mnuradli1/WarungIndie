const CLEANUP_FLAG = 'wi_sw_fix_kalang_v10';
const LEGACY_KALANG_CACHE = /^kalang-17-v[0-9]$/;

let cleanupPromise: Promise<void> | null = null;

/**
 * Membersihkan Service Worker lama Taman Satwa Kalang (kalang-17-v9) yang
 * menyimpan respons redirect 308 Cloudflare Pages sehingga membuat iframe gagal
 * dimuat (ERR_FAILED) pada kunjungan kedua.
 */
export function ensureCleanGameServiceWorkers(): Promise<void> {
  if (cleanupPromise) return cleanupPromise;
  cleanupPromise = (async () => {
    try {
      if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

      let alreadyCleaned = false;
      try {
        alreadyCleaned = window.localStorage.getItem(CLEANUP_FLAG) === '1';
      } catch {
        // private mode / storage blocked
      }

      let hasLegacyCache = false;
      if ('caches' in window) {
        const keys = await window.caches.keys();
        for (const k of keys) {
          if (LEGACY_KALANG_CACHE.test(k)) {
            hasLegacyCache = true;
            await window.caches.delete(k).catch(() => {});
          }
        }
      }

      if (!alreadyCleaned || hasLegacyCache) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          regs
            .filter((reg) => reg.scope.includes('/games/'))
            .map((reg) => reg.unregister().catch(() => false))
        );
        try {
          window.localStorage.setItem(CLEANUP_FLAG, '1');
        } catch {
          // ignore
        }
      }
    } catch {
      // Never block game launch if SW API is unavailable
    }
  })();
  return cleanupPromise;
}

/** Mendaftarkan Service Worker ringan milik host WarungIndie (untuk PWA installable & cache aset hashed). */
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
          navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
        });
    },
    { once: true }
  );
}
