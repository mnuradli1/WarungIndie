import { ensureEvents, isAdmin, needLogin } from '../_lib/server';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  ANALYTICS_DB: D1Database;
  ADMIN_PASSWORD?: string;
}

interface CfProperties {
  country?: string;
  city?: string;
}

interface EventContext {
  request: Request & { cf?: CfProperties };
  env: Env;
}

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

const ALLOWED_EVENTS = new Set([
  'pageview',
  'view_game',
  'play_web',
  'click_external',
  'playtime',
  'add_cart',
  'checkout',
  'heartbeat',
]);

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

function getWibDay(tsMs: number): string {
  // WIB = UTC+7
  const wib = new Date(tsMs + 7 * 3600 * 1000);
  return wib.toISOString().slice(0, 10);
}

function cleanStr(val: unknown, max = 100): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context: EventContext) {
  try {
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureEvents(db);

    const body = (await context.request.json().catch(() => ({}))) as Record<string, unknown>;
    const eventType = cleanStr(body.eventType, 32);
    if (!ALLOWED_EVENTS.has(eventType)) {
      return json({ ok: false, error: 'Invalid eventType' }, 400);
    }

    const now = Date.now();
    const day = getWibDay(now);
    const visitorId = cleanStr(body.visitorId, 64) || 'anon';
    const page = cleanStr(body.page, 80);
    const gameId = cleanStr(body.gameId, 64);
    const device = body.device === 'mobile' ? 'mobile' : 'desktop';
    const referrer = cleanStr(body.referrer, 80) || 'Direct';
    const valueNum = Number.isFinite(Number(body.valueNum))
      ? Math.max(0, Math.min(86400, Math.round(Number(body.valueNum))))
      : 0;

    const cf = context.request.cf || {};
    const country = cleanStr(cf.country, 8) || 'ID';
    const city = cleanStr(cf.city, 64) || '';

    await db
      .prepare(
        `INSERT INTO analytics_events
         (ts, day, visitor_id, event_type, page, game_id, device, country, city, referrer, value_num)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(now, day, visitorId, eventType, page, gameId, device, country, city, referrer, valueNum)
      .run();

    return json({ ok: true, ts: now, country, city });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}

/** Ringkasan lengkap, hanya untuk dasbor pengelola. */
export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureEvents(db);

    const url = new URL(context.request.url);
    const range = url.searchParams.get('range') || '7d';
    const now = Date.now();
    const today = getWibDay(now);
    const fiveMinAgo = now - 5 * 60 * 1000;

    let minTs = 0;
    let daysWindow = 7;
    if (range === '7d') {
      minTs = now - 7 * 86400 * 1000;
      daysWindow = 7;
    } else if (range === '30d') {
      minTs = now - 30 * 86400 * 1000;
      daysWindow = 30;
    } else {
      minTs = 0;
      daysWindow = 14;
    }

    const [
      onlineRes,
      summaryRes,
      todayRes,
      dailyRes,
      topGamesRes,
      devicesRes,
      locationsRes,
      referrersRes,
      recentRes,
    ] = await Promise.all([
      db
        .prepare(`SELECT COUNT(DISTINCT visitor_id) AS cnt FROM analytics_events WHERE ts >= ?`)
        .bind(fiveMinAgo)
        .first<{ cnt: number }>(),

      db
        .prepare(
          `SELECT
            SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS totalPageviews,
            COUNT(DISTINCT visitor_id) AS uniqueVisitors,
            SUM(CASE WHEN event_type = 'play_web' THEN 1 ELSE 0 END) AS totalWebPlays,
            SUM(CASE WHEN event_type = 'click_external' THEN 1 ELSE 0 END) AS totalExternalClicks,
            SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS totalPlaytimeSeconds,
            SUM(CASE WHEN event_type = 'add_cart' THEN 1 ELSE 0 END) AS totalCartAdds,
            SUM(CASE WHEN event_type = 'checkout' THEN 1 ELSE 0 END) AS totalCheckouts
           FROM analytics_events
           WHERE ts >= ?`
        )
        .bind(minTs)
        .first<Record<string, number>>(),

      db
        .prepare(
          `SELECT
            SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS todayViews,
            COUNT(DISTINCT visitor_id) AS todayVisitors,
            SUM(CASE WHEN event_type = 'play_web' THEN 1 ELSE 0 END) AS todayPlays
           FROM analytics_events
           WHERE day = ?`
        )
        .bind(today)
        .first<Record<string, number>>(),

      db
        .prepare(
          `SELECT
            day,
            SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS views,
            COUNT(DISTINCT visitor_id) AS visitors,
            SUM(CASE WHEN event_type IN ('play_web', 'click_external') THEN 1 ELSE 0 END) AS plays
           FROM analytics_events
           WHERE ts >= ?
           GROUP BY day
           ORDER BY day ASC`
        )
        .bind(now - daysWindow * 86400 * 1000)
        .all<{ day: string; views: number; visitors: number; plays: number }>(),

      db
        .prepare(
          `SELECT
            game_id AS gameId,
            SUM(CASE WHEN event_type = 'view_game' THEN 1 ELSE 0 END) AS views,
            SUM(CASE WHEN event_type = 'play_web' THEN 1 ELSE 0 END) AS webPlays,
            SUM(CASE WHEN event_type = 'click_external' THEN 1 ELSE 0 END) AS externalClicks,
            SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS playtimeSeconds,
            SUM(CASE WHEN event_type = 'checkout' THEN 1 ELSE 0 END) AS checkouts
           FROM analytics_events
           WHERE ts >= ? AND game_id != ''
           GROUP BY game_id
           ORDER BY (webPlays * 3 + externalClicks * 3 + views) DESC
           LIMIT 25`
        )
        .bind(minTs)
        .all<{
          gameId: string;
          views: number;
          webPlays: number;
          externalClicks: number;
          playtimeSeconds: number;
          checkouts: number;
        }>(),

      db
        .prepare(
          `SELECT device, COUNT(DISTINCT visitor_id) AS count
           FROM analytics_events
           WHERE ts >= ?
           GROUP BY device`
        )
        .bind(minTs)
        .all<{ device: string; count: number }>(),

      db
        .prepare(
          `SELECT country, city, COUNT(DISTINCT visitor_id) AS count
           FROM analytics_events
           WHERE ts >= ?
           GROUP BY country, city
           ORDER BY count DESC
           LIMIT 10`
        )
        .bind(minTs)
        .all<{ country: string; city: string; count: number }>(),

      db
        .prepare(
          `SELECT referrer, COUNT(*) AS count
           FROM analytics_events
           WHERE ts >= ? AND event_type = 'pageview'
           GROUP BY referrer
           ORDER BY count DESC
           LIMIT 8`
        )
        .bind(minTs)
        .all<{ referrer: string; count: number }>(),

      db
        .prepare(
          `SELECT id, ts, event_type AS eventType, page, game_id AS gameId, device, country, city, referrer, value_num AS valueNum
           FROM analytics_events
           WHERE event_type != 'heartbeat'
           ORDER BY id DESC
           LIMIT 25`
        )
        .all<{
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
        }>(),
    ]);

    return json({
      ok: true,
      source: 'cloudflare-d1',
      range,
      generatedAt: now,
      today,
      summary: {
        onlineNow: Number(onlineRes?.cnt ?? 0),
        totalPageviews: Number(summaryRes?.totalPageviews ?? 0),
        uniqueVisitors: Number(summaryRes?.uniqueVisitors ?? 0),
        todayViews: Number(todayRes?.todayViews ?? 0),
        todayVisitors: Number(todayRes?.todayVisitors ?? 0),
        todayPlays: Number(todayRes?.todayPlays ?? 0),
        totalWebPlays: Number(summaryRes?.totalWebPlays ?? 0),
        totalExternalClicks: Number(summaryRes?.totalExternalClicks ?? 0),
        totalPlaytimeSeconds: Number(summaryRes?.totalPlaytimeSeconds ?? 0),
        totalCartAdds: Number(summaryRes?.totalCartAdds ?? 0),
        totalCheckouts: Number(summaryRes?.totalCheckouts ?? 0),
      },
      daily: dailyRes.results || [],
      topGames: topGamesRes.results || [],
      devices: devicesRes.results || [],
      locations: locationsRes.results || [],
      referrers: referrersRes.results || [],
      recentEvents: recentRes.results || [],
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
