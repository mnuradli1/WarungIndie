import { pageFromUrl } from './route';

export type AnalyticsEventType =
  | 'pageview'
  | 'view_game'
  | 'play_web'
  | 'click_external'
  | 'playtime'
  | 'add_cart'
  | 'checkout'
  | 'heartbeat';

export interface AnalyticsSummaryResponse {
  ok: boolean;
  range: string;
  generatedAt: number;
  today: string;
  summary: {
    onlineNow: number;
    totalPageviews: number;
    uniqueVisitors: number;
    todayViews: number;
    todayVisitors: number;
    todayPlays: number;
    totalWebPlays: number;
    totalExternalClicks: number;
    totalPlaytimeSeconds: number;
    totalCartAdds: number;
    totalCheckouts: number;
  };
  daily: Array<{ day: string; views: number; visitors: number; plays: number }>;
  topGames: Array<{
    gameId: string;
    views: number;
    webPlays: number;
    externalClicks: number;
    playtimeSeconds: number;
    checkouts: number;
  }>;
  devices: Array<{ device: string; count: number }>;
  locations: Array<{ country: string; city: string; count: number }>;
  referrers: Array<{ referrer: string; count: number }>;
  recentEvents: Array<{
    id: number;
    ts: number;
    eventType: string;
    page: string;
    gameId: string;
    device: string;
    country: string;
    city: string;
    referrer: string;
    valueNum: number;
  }>;
}

const VID_KEY = 'wi_analytics_vid_v1';

export function getVisitorId(): string {
  try {
    let vid = localStorage.getItem(VID_KEY);
    if (!vid) {
      vid =
        'wi_' +
        Math.random().toString(36).slice(2, 10) +
        '_' +
        Date.now().toString(36);
      localStorage.setItem(VID_KEY, vid);
    }
    return vid;
  } catch {
    return 'wi_anon';
  }
}

export function detectDevice(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua) || window.innerWidth < 768) {
    return 'mobile';
  }
  return 'desktop';
}

export function detectReferrer(): string {
  try {
    const ref = document.referrer;
    if (!ref) return 'Direct';
    const url = new URL(ref);
    if (url.hostname === window.location.hostname) return 'Internal';
    if (url.hostname.includes('google.')) return 'Google';
    if (url.hostname.includes('github.com')) return 'GitHub';
    if (url.hostname.includes('instagram.')) return 'Instagram';
    if (url.hostname.includes('tiktok.')) return 'TikTok';
    if (/^(t\.co|(.+\.)?(x|twitter)\.com)$/.test(url.hostname)) return 'X / Twitter';
    if (url.hostname.includes('youtube.')) return 'YouTube';
    return url.hostname;
  } catch {
    return 'Direct';
  }
}

export function trackEvent(
  eventType: AnalyticsEventType,
  opts: { page?: string; gameId?: string; valueNum?: number } = {}
) {
  const page = opts.page ?? pageFromUrl();
  // Kunjungan pengelola ke dasbor tidak ikut dihitung.
  if (page === '#analytics') return;
  const payload = {
    visitorId: getVisitorId(),
    eventType,
    page,
    gameId: opts.gameId ?? '',
    device: detectDevice(),
    referrer: detectReferrer(),
    valueNum: opts.valueNum ?? 0,
  };

  try {
    const body = JSON.stringify(payload);
    if (eventType === 'playtime' && navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics', new Blob([body], { type: 'application/json' }));
      return;
    }
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore network errors in local vite dev
  }
}

export interface PublicGameStat {
  gameId: string;
  views: number;
  plays: number;
  playtimeSeconds: number;
}

export interface PublicStatsSnapshot {
  games: PublicGameStat[];
  onlineNow: number;
}

/** Angka main per game selama 7 hari + pemain aktif 10 menit terakhir (publik). */
export async function fetchPublicStats(): Promise<PublicStatsSnapshot> {
  try {
    const res = await fetch('/api/stats');
    const data = (await res.json()) as {
      ok?: boolean;
      games?: PublicGameStat[];
      onlineNow?: number;
    };
    if (data.ok) {
      return {
        games: Array.isArray(data.games) ? data.games : [],
        onlineNow: Number(data.onlineNow ?? 0),
      };
    }
  } catch {
    // ignore offline
  }
  return { games: [], onlineNow: 0 };
}
