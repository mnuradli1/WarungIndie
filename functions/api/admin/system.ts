import { ensureAuthTables } from '../../_lib/auth';
import {
  ensureEvents,
  ensureReviews,
  isAdmin,
  json,
  needLogin,
  readBody,
  serverError,
  type D1Database,
  type EventContext,
} from '../../_lib/server';

const HEARTBEAT_RETENTION_MS = 14 * 86400_000;
const RATE_RETENTION_MS = 3600_000;

let systemTablesReady = false;

async function ensureAllSystemTables(db: D1Database) {
  await Promise.all([ensureEvents(db), ensureAuthTables(db), ensureReviews(db)]);
  if (systemTablesReady) return;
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
    db
      .prepare(`CREATE TABLE IF NOT EXISTS rate_events (bucket TEXT NOT NULL, ts INTEGER NOT NULL)`)
      .run(),
  ]);
  systemTablesReady = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureAllSystemTables(db);

    const now = Date.now();
    const heartbeatCutoff = now - HEARTBEAT_RETENTION_MS;

    const [
      eventsCount,
      usersCount,
      sessionsCount,
      savesCount,
      reviewsCount,
      reactionsCount,
      scoresCount,
      submissionsCount,
      bugsCount,
      expiredSessionsRow,
      oldHeartbeatsRow,
      rateBucketsRow,
      eventBoundsRow,
    ] = await Promise.all([
      db.prepare(`SELECT COUNT(*) AS n FROM analytics_events`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM users`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM user_sessions`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM user_saves`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM game_reviews`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM game_reactions`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM game_scores`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM partner_submissions`).first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM bug_reports`).first<{ n: number }>(),
      db
        .prepare(`SELECT COUNT(*) AS n FROM user_sessions WHERE expires_at <= ?`)
        .bind(now)
        .first<{ n: number }>(),
      db
        .prepare(
          `SELECT COUNT(*) AS n FROM analytics_events WHERE event_type = 'heartbeat' AND ts < ?`
        )
        .bind(heartbeatCutoff)
        .first<{ n: number }>(),
      db.prepare(`SELECT COUNT(*) AS n FROM rate_events`).first<{ n: number }>(),
      db
        .prepare(`SELECT MIN(ts) AS oldest, MAX(ts) AS newest FROM analytics_events`)
        .first<{ oldest: number | null; newest: number | null }>(),
    ]);

    const tables = [
      { name: 'analytics_events', label: 'Catatan analitik', rows: Number(eventsCount?.n ?? 0) },
      { name: 'users', label: 'Akun pemain', rows: Number(usersCount?.n ?? 0) },
      { name: 'user_sessions', label: 'Sesi login', rows: Number(sessionsCount?.n ?? 0) },
      { name: 'user_saves', label: 'Simpanan cloud', rows: Number(savesCount?.n ?? 0) },
      { name: 'game_reviews', label: 'Komentar & ulasan', rows: Number(reviewsCount?.n ?? 0) },
      { name: 'game_reactions', label: 'Reaksi game', rows: Number(reactionsCount?.n ?? 0) },
      { name: 'game_scores', label: 'Skor papan peringkat', rows: Number(scoresCount?.n ?? 0) },
      { name: 'partner_submissions', label: 'Kiriman game mitra', rows: Number(submissionsCount?.n ?? 0) },
      { name: 'bug_reports', label: 'Laporan bug', rows: Number(bugsCount?.n ?? 0) },
    ];

    const oldestEventTs =
      eventBoundsRow?.oldest !== null && eventBoundsRow?.oldest !== undefined
        ? Number(eventBoundsRow.oldest)
        : null;
    const newestEventTs =
      eventBoundsRow?.newest !== null && eventBoundsRow?.newest !== undefined
        ? Number(eventBoundsRow.newest)
        : null;

    return json({
      ok: true,
      generatedAt: now,
      dbOk: true,
      tables,
      expiredSessions: Number(expiredSessionsRow?.n ?? 0),
      oldHeartbeats: Number(oldHeartbeatsRow?.n ?? 0),
      rateBuckets: Number(rateBucketsRow?.n ?? 0),
      oldestEventTs,
      newestEventTs,
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureAllSystemTables(db);

    const body = await readBody(context.request);
    const now = Date.now();

    if (body.action === 'prune_expired_sessions') {
      const [sessionsRes, rateRes] = await Promise.all([
        db.prepare(`DELETE FROM user_sessions WHERE expires_at <= ?`).bind(now).run(),
        db.prepare(`DELETE FROM rate_events WHERE ts < ?`).bind(now - RATE_RETENTION_MS).run(),
      ]);
      const deleted = Number(sessionsRes.meta?.changes ?? 0) + Number(rateRes.meta?.changes ?? 0);
      return json({ ok: true, deleted });
    }

    if (body.action === 'prune_old_heartbeats') {
      const res = await db
        .prepare(`DELETE FROM analytics_events WHERE event_type = 'heartbeat' AND ts < ?`)
        .bind(now - HEARTBEAT_RETENTION_MS)
        .run();
      const deleted = Number(res.meta?.changes ?? 0);
      return json({ ok: true, deleted });
    }

    return json({ ok: false, error: 'Aksi pemeliharaan tidak dikenal.' }, 400);
  } catch (err) {
    return serverError(err);
  }
}
