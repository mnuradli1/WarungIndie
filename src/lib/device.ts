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

const NIGHT_EN: Record<string, string> = {
  'kamar-07-ketindihan': 'Tap the wardrobe key. Drag to look around or lift the phone to read your messages.',
  'kosan-meteran-mati': 'Hold Maju to walk, tap Toleh to turn. When wet footsteps approach, turn off the torch and hold Sembunyi.',
  'hp-hilang-kamar-07': 'Read the lock-screen alerts before entering the PIN. Wipe the fog from each photo to uncover writing.',
  'cctv-pos-ronda': 'Tap any of the six camera feeds. When the glass rattles, switch to the window and hold the curtain shut.',
  'gang-buntu-0200': 'Hold Jalan to walk. If you hear footsteps behind you, stop, kill the light and hold your breath.',
  'ketindihan-0230': 'Tap Gerak Jari slowly. When pinned, hold Pejamkan and tap Atur Napas three times with your other thumb.',
  'gema-bunker-belanda': 'Move with the stick. Tap Tepuk to map the walls, then face a side passage before throwing a stone.',
  'sightjack-bangsal-13': 'Use the stick to move. Hold Sight-Jack for a quick look. The action button changes as you approach an object.',
  'shift-kamar-jenazah': 'Select a locker and open it. Find two clues in the same drawer, then check the wristband again before sealing it.',
  'meja-jelangkung-lilin': 'Tap Tanya to ask a question. Compare the reply with the shadow and the remaining slats before choosing a target.',
  'kereta-terakhir-06': 'Tap Intip Kaca to check the reflection. Mark each mismatch. Hold Menunduk when the lights go out.',
  'siaran-996fm-malam': 'Drag the tuner. Compare the call transcript with the waveform before tapping Terima On-Air.',
  'lingkaran-lilin-coop': 'Choose Solo or pass one device among 2–6 players. Hold the seal to read your role privately, then cover it before passing.',
  'alas-roban-0100': 'The car moves on its own. Hold Kiri or Kanan to steer, Rem to brake and Spion to check the back seat.',
  'angkringan-0200': 'Tap Intip Kolong and Cek Bayar first. For human customers, prepare the order and count back the change.',
  'petak-umpet-boneka': 'Tap a room name and collect the salt. Hold Sembunyi when the steps get close. Watch your remaining breath.',
};

/** Ringkasan 1 baris kontrol inti sesuai perangkat agar pemain langsung paham sebelum frame 1. */
export function quickControlsHint(game: Game, device: DeviceClass, lang: UiLang): string {
  if (NIGHT_EN[game.id] && (device !== 'desktop' || lang === 'en')) return lang === 'en' ? NIGHT_EN[game.id] : game.deviceNote;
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
  if (typeof document === 'undefined' || !playUrl) return;
  const href = playUrl.replace(/\/index\.html([?#].*)?$/, '/$1');
  if (prefetchedUrls.has(href)) return;
  prefetchedUrls.add(href);
  try {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    link.as = 'document';
    document.head.appendChild(link);
  } catch {
    // ignore unsupported browsers
  }
}
