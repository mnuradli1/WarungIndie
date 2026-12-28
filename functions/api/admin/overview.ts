import { ensureAuthTables } from '../../_lib/auth';
import {
  ensureEvents,
  ensureReviews,
  isAdmin,
  json,
  needLogin,
  serverError,
  type D1Database,
  type EventContext,
} from '../../_lib/server';

const WIB_OFFSET_MS = 7 * 3600_000;
const DAY_MS = 86400_000;

let extraTablesReady = false;

async function ensureAllOverviewTables(db: D1Database) {
  await Promise.all([ensureEvents(db), ensureAuthTables(db), ensureReviews(db)]);
  if (extraTablesReady) return;
  await Promise.all([
    db
      .prepare(
        `CREATE TABLE IF NOT EXISTS game_reactions (
          game_id TEXT PRIMARY KEY,
          likes INTEGER NOT NULL DEFAULT 0,
          scares INTEGER NOT NULL DEFAULT 0,
          updated_at INTEGER NOT NULL
        )`
      )
      .run(),
    db
      .prepare(
        `CREATE TABLE IF NOT EXISTS game_scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          game_id TEXT NOT NULL,
          player_name TEXT NOT NULL,
          playtime_seconds INTEGER NOT NULL DEFAULT 0,
          achievements_count INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL
        )`
      )
      .run(),
    db
      .prepare(
        `CREATE TABLE IF NOT EXISTS partner_submissions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          studio TEXT NOT NULL,
          contact_email TEXT NOT NULL DEFAULT '',
          distribution_mode TEXT NOT NULL,
          device_optimization TEXT NOT NULL DEFAULT 'desktop',
          external_url TEXT NOT NULL DEFAULT '',
          enable_onsite_buy INTEGER NOT NULL DEFAULT 1,
          pitch TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'pending',
          created_at INTEGER NOT NULL
        )`
      )
      .run(),
    db
      .prepare(
        `CREATE TABLE IF NOT EXISTS bug_reports (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          game_id TEXT NOT NULL,
          message TEXT NOT NULL,
          device TEXT NOT NULL DEFAULT 'desktop',
          viewport TEXT NOT NULL DEFAULT '',
          user_agent TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'open',
          created_at INTEGER NOT NULL
        )`
      )
      .run(),
  ]);
  extraTablesReady = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureAllOverviewTables(db);

    const now = Date.now();
    const today = new Date(now + WIB_OFFSET_MS).toISOString().slice(0, 10);
    const wibTodayStart = Date.parse(`${today}T00:00:00.000Z`) - WIB_OFFSET_MS;
    const sevenDaysAgo = now - 7 * DAY_MS;
    const thirtyDaysAgo = now - 30 * DAY_MS;
    const fiveMinAgo = now - 5 * 60_000;

    const dayKeys: string[] = [];
    for (let i = 6; i >= 0; i--) {
      dayKeys.push(new Date(now + WIB_OFFSET_MS - i * DAY_MS).toISOString().slice(0, 10));
    }
    const dailySignupsStart = Date.parse(`${dayKeys[0]}T00:00:00.000Z`) - WIB_OFFSET_MS;

    const [
      usersAgg,
      activeSessionsRow,
      cloudSaveRow,
      dailySignupsRes,
      onlineRow,
      todayAnalyticsRow,
      allTimeAnalyticsRow,
      reviewsAgg,
      reactionsAgg,
      scoresAgg,
      submissionsRow,
      bugsRow,
      topGamesRes,
      topPlayersRes,
      deviceBreakdownRes,
      retentionFunnelRes,
      partnerClicksRow,
    ] = await Promise.all([
      db
        .prepare(
          `SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS newToday,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new7d
           FROM users`
        )
        .bind(wibTodayStart, sevenDaysAgo)
        .first<{ total: number; newToday: number; new7d: number }>(),

      db
        .prepare(`SELECT COUNT(*) AS cnt FROM user_sessions WHERE expires_at > ?`)
        .bind(now)
        .first<{ cnt: number }>(),

      db.prepare(`SELECT COUNT(*) AS cnt FROM user_saves`).first<{ cnt: number }>(),

      db
        .prepare(
          `SELECT
            strftime('%Y-%m-%d', (created_at + 25200000) / 1000, 'unixepoch') AS day,
            COUNT(*) AS count
           FROM users
           WHERE created_at >= ?
           GROUP BY day
           ORDER BY day ASC`
        )
        .bind(dailySignupsStart)
        .all<{ day: string; count: number }>(),

      db
        .prepare(`SELECT COUNT(DISTINCT visitor_id) AS cnt FROM analytics_events WHERE ts >= ?`)
        .bind(fiveMinAgo)
        .first<{ cnt: number }>(),

      db
        .prepare(
          `SELECT
            SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS todayViews,
            COUNT(DISTINCT visitor_id) AS todayVisitors,
            SUM(CASE WHEN event_type IN ('play_web', 'click_external') THEN 1 ELSE 0 END) AS todayPlays
           FROM analytics_events
           WHERE day = ?`
        )
        .bind(today)
        .first<{ todayViews: number; todayVisitors: number; todayPlays: number }>(),

      db
        .prepare(
          `SELECT
            SUM(CASE WHEN event_type IN ('play_web', 'click_external') THEN 1 ELSE 0 END) AS totalPlaysAllTime,
            COUNT(DISTINCT visitor_id) AS totalVisitorsAllTime,
            SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS totalPlaytimeSeconds
           FROM analytics_events`
        )
        .first<{
          totalPlaysAllTime: number;
          totalVisitorsAllTime: number;
          totalPlaytimeSeconds: number;
        }>(),

      db
        .prepare(
          `SELECT
            COUNT(*) AS totalComments,
            SUM(CASE WHEN hidden = 1 THEN 1 ELSE 0 END) AS hiddenComments
           FROM game_reviews`
        )
        .first<{ totalComments: number; hiddenComments: number }>(),

      db
        .prepare(
          `SELECT
            SUM(likes) AS totalLikes,
            SUM(scares) AS totalScares
           FROM game_reactions`
        )
        .first<{ totalLikes: number; totalScares: number }>(),

      db
        .prepare(
          `SELECT
            COUNT(*) AS totalScores,
            COUNT(DISTINCT LOWER(player_name)) AS uniqueScorers
           FROM game_scores`
        )
        .first<{ totalScores: number; uniqueScorers: number }>(),

      db
        .prepare(`SELECT COUNT(*) AS cnt FROM partner_submissions WHERE status = 'pending'`)
        .first<{ cnt: number }>(),

      db
        .prepare(`SELECT COUNT(*) AS cnt FROM bug_reports WHERE status = 'open'`)
        .first<{ cnt: number }>(),

      db
        .prepare(
          `SELECT
            game_id AS gameId,
            SUM(CASE WHEN event_type IN ('play_web', 'click_external') THEN 1 ELSE 0 END) AS plays,
            SUM(CASE WHEN event_type = 'view_game' THEN 1 ELSE 0 END) AS views,
            SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS playtimeSeconds
           FROM analytics_events
           WHERE ts >= ? AND game_id != ''
           GROUP BY game_id
           ORDER BY (plays * 3 + views) DESC, playtimeSeconds DESC
           LIMIT 5`
        )
        .bind(sevenDaysAgo)
        .all<{ gameId: string; plays: number; views: number; playtimeSeconds: number }>(),

      db
        .prepare(
          `SELECT
            MAX(player_name) AS playerName,
            COUNT(DISTINCT game_id) AS gamesCount,
            SUM(achievements_count) AS totalAchievements,
            SUM(playtime_seconds) AS totalPlaytimeSeconds
           FROM game_scores
           GROUP BY LOWER(player_name)
           ORDER BY totalAchievements DESC, totalPlaytimeSeconds DESC, gamesCount DESC
           LIMIT 5`
        )
        .all<{
          playerName: string;
          gamesCount: number;
          totalAchievements: number;
          totalPlaytimeSeconds: number;
        }>(),

      db
        .prepare(
          `SELECT
            COALESCE(NULLIF(LOWER(TRIM(COALESCE(device, ''))), ''), 'desktop') AS device,
            COUNT(*) AS events,
            COUNT(DISTINCT visitor_id) AS visitors,
            SUM(CASE WHEN event_type IN ('play_web', 'click_external') THEN 1 ELSE 0 END) AS plays
           FROM analytics_events
           WHERE ts >= ?
           GROUP BY COALESCE(NULLIF(LOWER(TRIM(COALESCE(device, ''))), ''), 'desktop')
           ORDER BY visitors DESC, plays DESC`
        )
        .bind(thirtyDaysAgo)
        .all<{
          device: string;
          events: number;
          visitors: number;
          plays: number;
        }>(),

      db
        .prepare(
          `SELECT
            g.game_id AS gameId,
            g.views AS views,
            g.plays AS plays,
            g.playtimeSeconds AS playtimeSeconds,
            COALESCE(r.engagedVisitors1m, 0) AS engagedVisitors1m,
            COALESCE(r.deepVisitors5m, 0) AS deepVisitors5m,
            g.mobilePlays AS mobilePlays,
            g.desktopPlays AS desktopPlays
           FROM (
             SELECT
               game_id,
               SUM(CASE WHEN event_type = 'view_game' THEN 1 ELSE 0 END) AS views,
               SUM(CASE WHEN event_type IN ('play_web', 'click_external') THEN 1 ELSE 0 END) AS plays,
               SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS playtimeSeconds,
               SUM(CASE WHEN event_type IN ('play_web', 'click_external') AND LOWER(TRIM(COALESCE(device, ''))) = 'mobile' THEN 1 ELSE 0 END) AS mobilePlays,
               SUM(CASE WHEN event_type IN ('play_web', 'click_external') AND LOWER(TRIM(COALESCE(device, ''))) != 'mobile' THEN 1 ELSE 0 END) AS desktopPlays
             FROM analytics_events
             WHERE ts >= ? AND game_id != ''
             GROUP BY game_id
           ) g
           LEFT JOIN (
             SELECT
               pv.game_id AS game_id,
               SUM(CASE WHEN pv.sec >= 60 THEN 1 ELSE 0 END) AS engagedVisitors1m,
               SUM(CASE WHEN pv.sec >= 300 THEN 1 ELSE 0 END) AS deepVisitors5m
             FROM (
               SELECT game_id, visitor_id, SUM(value_num) AS sec
               FROM analytics_events
               WHERE ts >= ? AND event_type = 'playtime' AND game_id != ''
               GROUP BY game_id, visitor_id
             ) pv
             GROUP BY pv.game_id
           ) r ON r.game_id = g.game_id
           ORDER BY (g.plays * 3 + g.views) DESC, g.playtimeSeconds DESC
           LIMIT 12`
        )
        .bind(thirtyDaysAgo, thirtyDaysAgo)
        .all<{
          gameId: string;
          views: number;
          plays: number;
          playtimeSeconds: number;
          engagedVisitors1m: number;
          deepVisitors5m: number;
          mobilePlays: number;
          desktopPlays: number;
        }>(),

      db
        .prepare(
          `SELECT COUNT(*) AS cnt
           FROM analytics_events
           WHERE ts >= ? AND event_type = 'click_external' AND game_id LIKE 'partner-%'`
        )
        .bind(thirtyDaysAgo)
        .first<{ cnt: number }>(),
    ]);

    const signupMap = new Map<string, number>();
    for (const row of dailySignupsRes.results || []) {
      if (row.day) signupMap.set(String(row.day), Number(row.count ?? 0));
    }
    const dailySignups = dayKeys.map((day) => ({ day, count: signupMap.get(day) ?? 0 }));

    const topGames7d = (topGamesRes.results || []).map((r) => ({
      gameId: String(r.gameId),
      plays: Number(r.plays ?? 0),
      views: Number(r.views ?? 0),
      playtimeSeconds: Number(r.playtimeSeconds ?? 0),
    }));

    const topPlayers = (topPlayersRes.results || []).map((r) => ({
      playerName: String(r.playerName),
      gamesCount: Number(r.gamesCount ?? 0),
      totalAchievements: Number(r.totalAchievements ?? 0),
      totalPlaytimeSeconds: Number(r.totalPlaytimeSeconds ?? 0),
    }));

    const deviceBreakdown30d = (deviceBreakdownRes.results || []).map((r) => ({
      device: String(r.device || 'desktop'),
      events: Number(r.events ?? 0),
      visitors: Number(r.visitors ?? 0),
      plays: Number(r.plays ?? 0),
    }));

    const retentionFunnel30d = (retentionFunnelRes.results || []).map((r) => ({
      gameId: String(r.gameId),
      views: Number(r.views ?? 0),
      plays: Number(r.plays ?? 0),
      playtimeSeconds: Number(r.playtimeSeconds ?? 0),
      engagedVisitors1m: Number(r.engagedVisitors1m ?? 0),
      deepVisitors5m: Number(r.deepVisitors5m ?? 0),
      mobilePlays: Number(r.mobilePlays ?? 0),
      desktopPlays: Number(r.desktopPlays ?? 0),
    }));

    const partnerClicks30d = Number(partnerClicksRow?.cnt ?? 0);

    return json({
      ok: true,
      generatedAt: now,
      today,
      users: {
        total: Number(usersAgg?.total ?? 0),
        newToday: Number(usersAgg?.newToday ?? 0),
        new7d: Number(usersAgg?.new7d ?? 0),
        activeSessions: Number(activeSessionsRow?.cnt ?? 0),
        withCloudSave: Number(cloudSaveRow?.cnt ?? 0),
        dailySignups,
      },
      analytics: {
        onlineNow: Number(onlineRow?.cnt ?? 0),
        todayViews: Number(todayAnalyticsRow?.todayViews ?? 0),
        todayVisitors: Number(todayAnalyticsRow?.todayVisitors ?? 0),
        todayPlays: Number(todayAnalyticsRow?.todayPlays ?? 0),
        totalPlaysAllTime: Number(allTimeAnalyticsRow?.totalPlaysAllTime ?? 0),
        totalVisitorsAllTime: Number(allTimeAnalyticsRow?.totalVisitorsAllTime ?? 0),
        totalPlaytimeSeconds: Number(allTimeAnalyticsRow?.totalPlaytimeSeconds ?? 0),
      },
      community: {
        totalComments: Number(reviewsAgg?.totalComments ?? 0),
        hiddenComments: Number(reviewsAgg?.hiddenComments ?? 0),
        totalLikes: Number(reactionsAgg?.totalLikes ?? 0),
        totalScares: Number(reactionsAgg?.totalScares ?? 0),
        totalScores: Number(scoresAgg?.totalScores ?? 0),
        uniqueScorers: Number(scoresAgg?.uniqueScorers ?? 0),
      },
      queues: {
        pendingSubmissions: Number(submissionsRow?.cnt ?? 0),
        openBugReports: Number(bugsRow?.cnt ?? 0),
      },
      topGames7d,
      topPlayers,
      deviceBreakdown30d,
      retentionFunnel30d,
      partnerClicks30d,
    });
  } catch (err) {
    return serverError(err);
  }
}
