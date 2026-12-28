import type { Game } from '../types/game';
import type { UiLang } from './i18n';

export type DeviceClass = 'mobile' | 'tablet' | 'desktop';
export type GameOrientation = 'portrait' | 'landscape' | 'any';

/** Memisahkan HP, Tablet (iPad / Android Tab), dan PC secara akurat agar UX tiap layar optimal. */
export function detectDeviceClass(): DeviceClass {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const hasTouch =
    (typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 0) ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  const isIPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1);
  const isAndroidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua);
  const isPhoneUA = /iPhone|iPod/i.test(ua) || (/Android/i.test(ua) && /Mobile/i.test(ua));

  // Gunakan lebar terkecil yang sah (CSS media query / clientWidth / visualViewport / innerWidth)
  // agar HP tidak pernah salah terbaca sebagai tablet saat layout viewport meluas atau posisi miring.
  const cssCompact = Boolean(window.matchMedia?.('(max-width: 767px)').matches);
  const docW = document.documentElement?.clientWidth || window.innerWidth;
  const vvW = window.visualViewport?.width || window.innerWidth;
  const effectiveW = Math.min(window.innerWidth, docW, vvW);
  const shortSide = Math.min(
    window.innerWidth,
    window.innerHeight,
    window.screen?.width || 9999,
    window.screen?.height || 9999
  );

  if (isPhoneUA) return 'mobile';
  if (cssCompact || effectiveW < 768) return 'mobile';
  if (hasTouch && !isIPad && !isAndroidTablet && shortSide < 540) return 'mobile';
  if (isIPad || isAndroidTablet) return 'tablet';
  if (hasTouch && effectiveW <= 1280) return 'tablet';
  return 'desktop';
}

export function isPortraitViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
}

const PORTRAIT_IDS = new Set([
  'masih-mengetik',
  'kamar-07-ketindihan',
  'hp-hilang-kamar-07',
  'ketindihan-0230',
  '8-detik',
  'genggam',
  'lingkaran-lilin-coop',
  'angkringan-0200',
  'cctv-pos-ronda',
  'kosan-meteran-mati',
  'shift-kamar-jenazah',
  'meja-jelangkung-lilin',
  'kereta-terakhir-06',
  'siaran-996fm-malam',
  'alas-roban-0100',
  'petak-umpet-boneka',
]);

/** Menentukan orientasi layar paling nyaman di HP/tablet untuk tiap game. */
export function preferredOrientation(game: Pick<Game, 'id' | 'preferredViewport' | 'specs' | 'genres' | 'tags'>): GameOrientation {
  if (game.preferredViewport === 'mobile' || PORTRAIT_IDS.has(game.id)) return 'portrait';
  const text = [game.specs.engine, ...game.genres, ...game.tags].join(' ');
  if (game.preferredViewport === 'desktop' || /3d|webgl|three|fps|2\.4:1|2\.5d/i.test(text)) {
    return 'landscape';
  }
  return 'any';
}

/** Label singkat ramah baca untuk kartu & detail game. */
export function orientationLabel(game: Game, device: DeviceClass, lang: UiLang): string {
  const orient = preferredOrientation(game);
  if (device === 'desktop') {
    if (game.bothDevices) return lang === 'en' ? 'PC & Mobile' : 'PC & HP';
    return game.deviceOptimization === 'mobile'
      ? lang === 'en'
        ? 'Mobile / Portrait'
        : 'HP / Tegak'
      : 'PC';
  }
  if (orient === 'portrait') return lang === 'en' ? 'Portrait' : 'HP Tegak';
  if (orient === 'landscape') return lang === 'en' ? 'Landscape' : 'Layar Miring';
  return lang === 'en' ? 'Touch Ready' : 'Siap Sentuh';
}

/** Ringkasan 1 baris kontrol inti sesuai perangkat agar pemain langsung paham sebelum frame 1. */
export function quickControlsHint(game: Game, device: DeviceClass, lang: UiLang): string {
  const orient = preferredOrientation(game);
  if (device === 'mobile' || device === 'tablet') {
    if (orient === 'portrait') {
      return lang === 'en'
        ? 'Tap screen directly to interact · Headphones recommended'
        : 'Ketuk langsung layar untuk interaksi · Disarankan pakai earphone';
    }
    return lang === 'en'
      ? 'Left thumb to move · Drag right to look · Tap right buttons to act'
      : 'Jempol kiri bergerak · Geser kanan menoleh · Ketuk tombol kanan untuk aksi';
  }
  if (game.keymaps.length > 0) {
    return game.keymaps
      .slice(0, 3)
      .map((k) => `${k.key}: ${k.action.split(/[.,(]/)[0].trim()}`)
      .join(' · ');
  }
  return game.deviceNote;
}

const prefetchedUrls = new Set<string>();

/** Prefetch HTML game saat kursor mengarah ke kartu atau halaman detail dibuka agar mulai instan. */
export function prefetchGameUrl(playUrl?: string) {
  if (typeof document === 'undefined' || !playUrl || prefetchedUrls.has(playUrl)) return;
  prefetchedUrls.add(playUrl);
  try {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = playUrl;
    link.as = 'document';
    document.head.appendChild(link);
  } catch {
    // ignore unsupported browsers
  }
}
