import type { Game } from '../types/game';
import { suitsDevice } from '../types/game';
import type { DeviceClass } from './device';
import type { UiLang } from './i18n';

export interface DevicePreflight {
  ready: boolean;
  webgl2: boolean;
  webgl1: boolean;
  webAudio: boolean;
  deviceMatched: boolean;
  summary: string;
  badges: string[];
}

let cachedCaps: { webgl2: boolean; webgl1: boolean; webAudio: boolean } | null = null;

function probeBrowserCaps() {
  if (cachedCaps) return cachedCaps;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { webgl2: true, webgl1: true, webAudio: true };
  }
  let webgl2 = false;
  let webgl1 = false;
  try {
    const c = document.createElement('canvas');
    webgl2 = Boolean(c.getContext('webgl2'));
    webgl1 = webgl2 || Boolean(c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch {
    // ignore
  }
  const webAudio = Boolean(
    window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext
  );
  cachedCaps = { webgl2, webgl1, webAudio };
  return cachedCaps;
}

/** Cek kesiapan perangkat secara instan (WebGL2, Audio, & kecocokan HP/Tablet/PC) ala Steam Deck Verified. */
export function checkGameCompatibility(game: Game, device: DeviceClass, lang: UiLang): DevicePreflight {
  const caps = probeBrowserCaps();
  const needsWebgl = /webgl|three|3d/i.test([game.specs.engine, ...game.genres].join(' '));
  const needsWebgl2 = /webgl\s*2/i.test(game.specs.engine);
  const deviceMatched = suitsDevice(game, device === 'desktop' ? 'desktop' : 'mobile');
  const gpuOk = needsWebgl2 ? caps.webgl2 : needsWebgl ? caps.webgl1 : true;
  const ready = gpuOk && deviceMatched;

  const badges: string[] = [];
  if (needsWebgl) {
    badges.push(caps.webgl2 ? 'WebGL2 ✓' : caps.webgl1 ? 'WebGL ✓' : 'WebGL !');
  } else {
    badges.push('HTML5 ✓');
  }
  if (caps.webAudio) badges.push(lang === 'en' ? '3D Audio ✓' : 'Audio ✓');
  badges.push(lang === 'en' ? 'Zero Install' : 'Tanpa Install');

  let summary: string;
  if (!gpuOk) {
    summary =
      lang === 'en'
        ? 'Browser WebGL acceleration is limited — may run slower on this device'
        : 'Akselerasi WebGL browser terbatas — coba aktifkan akselerasi grafis atau pakai versi ringan';
  } else if (!deviceMatched) {
    summary =
      lang === 'en'
        ? 'Playable here, best experienced on PC with keyboard & mouse'
        : 'Bisa dicoba di sini, paling nyaman di PC dengan keyboard & mouse';
  } else if (device === 'tablet') {
    summary =
      lang === 'en'
        ? 'Verified for Tablet · Instant play right on this page'
        : 'Siap di Tablet kamu · Main instan tanpa download';
  } else if (device === 'mobile') {
    summary =
      lang === 'en'
        ? 'Verified for Mobile · Touch controls & fullscreen ready'
        : 'Siap di HP kamu · Kontrol sentuh & layar penuh siap';
  } else {
    summary =
      lang === 'en'
        ? 'Verified for PC · Keyboard, mouse & inline stage ready'
        : 'Siap di PC kamu · Keyboard, mouse & panggung inline siap';
  }

  return {
    ready,
    webgl2: caps.webgl2,
    webgl1: caps.webgl1,
    webAudio: caps.webAudio,
    deviceMatched,
    summary,
    badges,
  };
}

/** Hitung sentimen ulasan ala Steam ("Sangat Positif", "Positif", "Campuran", dll.). */
export function computeReviewSentiment(
  reviews: Array<{ recommended: boolean | null }> | null | undefined,
  reactions: { likes: number; scares: number },
  lang: UiLang
): {
  label: string;
  percent: number | null;
  totalVotes: number;
  tone: 'positive' | 'mixed' | 'negative' | 'neutral';
} {
  const list = reviews ?? [];
  const recYes = list.filter((r) => r.recommended === true).length;
  const recNo = list.filter((r) => r.recommended === false).length;
  const totalReviewVotes = recYes + recNo;

  if (totalReviewVotes >= 2) {
    const pct = Math.round((recYes / totalReviewVotes) * 100);
    if (pct >= 85) {
      return {
        label: lang === 'en' ? 'Very Positive' : 'Sangat Positif',
        percent: pct,
        totalVotes: totalReviewVotes,
        tone: 'positive',
      };
    }
    if (pct >= 70) {
      return {
        label: lang === 'en' ? 'Mostly Positive' : 'Positif',
        percent: pct,
        totalVotes: totalReviewVotes,
        tone: 'positive',
      };
    }
    if (pct >= 45) {
      return {
        label: lang === 'en' ? 'Mixed' : 'Beragam',
        percent: pct,
        totalVotes: totalReviewVotes,
        tone: 'mixed',
      };
    }
    return {
      label: lang === 'en' ? 'Mostly Negative' : 'Kurang Disukai',
      percent: pct,
      totalVotes: totalReviewVotes,
      tone: 'negative',
    };
  }

  const totalCommunity = recYes + reactions.likes + reactions.scares;
  if (totalCommunity > 0) {
    return {
      label: lang === 'en' ? 'Positive Community Buzz' : 'Respons Positif',
      percent: 100,
      totalVotes: totalCommunity,
      tone: 'positive',
    };
  }

  return {
    label: lang === 'en' ? 'Fresh Release' : 'Rilis Baru',
    percent: null,
    totalVotes: 0,
    tone: 'neutral',
  };
}
