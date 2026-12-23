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
  source: 'cloudflare-d1' | 'local-preview';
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
const LOCAL_LOG_KEY = 'wi_analytics_local_events_v1';

interface LocalEvent {
  id: number;
  ts: number;
  day: string;
  visitorId: string;
  eventType: AnalyticsEventType;
  page: string;
  gameId: string;
  device: 'mobile' | 'desktop';
  country: string;
  city: string;
  referrer: string;
  valueNum: number;
}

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
    if (url.hostname.includes('t.co') || url.hostname.includes('x.com')) return 'X / Twitter';
    if (url.hostname.includes('youtube.')) return 'YouTube';
    return url.hostname;
  } catch {
    return 'Direct';
  }
}

function getWibDay(tsMs: number): string {
  const wib = new Date(tsMs + 7 * 3600 * 1000);
  return wib.toISOString().slice(0, 10);
}

function recordLocalEvent(ev: LocalEvent) {
  try {
    const raw = localStorage.getItem(LOCAL_LOG_KEY);
    const list: LocalEvent[] = raw ? JSON.parse(raw) : [];
    list.push(ev);
    const trimmed = list.slice(-300);
    localStorage.setItem(LOCAL_LOG_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
}

export function trackEvent(
  eventType: AnalyticsEventType,
  opts: { page?: string; gameId?: string; valueNum?: number } = {}
) {
  const now = Date.now();
  const payload = {
    visitorId: getVisitorId(),
    eventType,
    page: opts.page ?? (window.location.hash || '#store'),
    gameId: opts.gameId ?? '',
    device: detectDevice(),
    referrer: detectReferrer(),
    valueNum: opts.valueNum ?? 0,
  };

  recordLocalEvent({
    id: now,
    ts: now,
    day: getWibDay(now),
    country: 'ID',
    city: 'Lokal',
    ...payload,
  });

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

function buildLocalFallback(range: string): AnalyticsSummaryResponse {
  const now = Date.now();
  const today = getWibDay(now);
  let list: LocalEvent[] = [];
  try {
    const raw = localStorage.getItem(LOCAL_LOG_KEY);
    list = raw ? JSON.parse(raw) : [];
  } catch {
    list = [];
  }

  const minTs =
    range === '7d' ? now - 7 * 86400 * 1000 : range === '30d' ? now - 30 * 86400 * 1000 : 0;
  const scoped = list.filter((e) => e.ts >= minTs);
  const visitors = new Set(scoped.map((e) => e.visitorId));
  const todayScoped = scoped.filter((e) => e.day === today);
  const todayVisitors = new Set(todayScoped.map((e) => e.visitorId));

  const dailyMap = new Map<string, { day: string; views: number; visitors: Set<string>; plays: number }>();
  const gameMap = new Map<
    string,
    { gameId: string; views: number; webPlays: number; externalClicks: number; playtimeSeconds: number; checkouts: number }
  >();
  const refMap = new Map<string, number>();

  for (const e of scoped) {
    if (!dailyMap.has(e.day)) {
      dailyMap.set(e.day, { day: e.day, views: 0, visitors: new Set(), plays: 0 });
    }
    const d = dailyMap.get(e.day)!;
    d.visitors.add(e.visitorId);
    if (e.eventType === 'pageview') {
      d.views++;
      refMap.set(e.referrer, (refMap.get(e.referrer) || 0) + 1);
    }
    if (e.eventType === 'play_web' || e.eventType === 'click_external') d.plays++;

    if (e.gameId) {
      if (!gameMap.has(e.gameId)) {
        gameMap.set(e.gameId, {
          gameId: e.gameId,
          views: 0,
          webPlays: 0,
          externalClicks: 0,
          playtimeSeconds: 0,
          checkouts: 0,
        });
      }
      const g = gameMap.get(e.gameId)!;
      if (e.eventType === 'view_game') g.views++;
      if (e.eventType === 'play_web') g.webPlays++;
      if (e.eventType === 'click_external') g.externalClicks++;
      if (e.eventType === 'playtime') g.playtimeSeconds += e.valueNum;
      if (e.eventType === 'checkout') g.checkouts++;
    }
  }

  return {
    ok: true,
    source: 'local-preview',
    range,
    generatedAt: now,
    today,
    summary: {
      onlineNow: Math.max(1, visitors.size),
      totalPageviews: scoped.filter((e) => e.eventType === 'pageview').length,
      uniqueVisitors: Math.max(1, visitors.size),
      todayViews: todayScoped.filter((e) => e.eventType === 'pageview').length,
      todayVisitors: Math.max(1, todayVisitors.size),
      todayPlays: todayScoped.filter((e) => e.eventType === 'play_web').length,
      totalWebPlays: scoped.filter((e) => e.eventType === 'play_web').length,
      totalExternalClicks: scoped.filter((e) => e.eventType === 'click_external').length,
      totalPlaytimeSeconds: scoped
        .filter((e) => e.eventType === 'playtime')
        .reduce((s, e) => s + e.valueNum, 0),
      totalCartAdds: scoped.filter((e) => e.eventType === 'add_cart').length,
      totalCheckouts: scoped.filter((e) => e.eventType === 'checkout').length,
    },
    daily: Array.from(dailyMap.values()).map((d) => ({
      day: d.day,
      views: d.views,
      visitors: d.visitors.size,
      plays: d.plays,
    })),
    topGames: Array.from(gameMap.values()).sort(
      (a, b) => b.webPlays * 3 + b.views - (a.webPlays * 3 + a.views)
    ),
    devices: [{ device: detectDevice(), count: 1 }],
    locations: [{ country: 'ID', city: 'Sesi Lokal', count: 1 }],
    referrers: Array.from(refMap.entries()).map(([referrer, count]) => ({ referrer, count })),
    recentEvents: scoped
      .filter((e) => e.eventType !== 'heartbeat')
      .slice(-20)
      .reverse(),
  };
}

export async function fetchAnalyticsSummary(
  range: '7d' | '30d' | 'all' = '7d'
): Promise<AnalyticsSummaryResponse> {
  try {
    const res = await fetch(`/api/analytics?range=${range}`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as AnalyticsSummaryResponse;
      if (data && data.ok) return data;
    }
  } catch {
    // fallback to local preview
  }
  return buildLocalFallback(range);
}
