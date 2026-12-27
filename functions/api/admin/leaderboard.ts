import {
  cleanStr,
  isAdmin,
  json,
  needLogin,
  readBody,
  serverError,
  type D1Database,
  type EventContext,
} from '../../_lib/server';

let scoresReady = false;

async function ensureScores(db: D1Database) {
  if (scoresReady) return;
  await db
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
    .run();
  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_scores_game ON game_scores(game_id, achievements_count DESC, playtime_seconds DESC)`
    )
    .run();
  scoresReady = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureScores(db);

    const url = new URL(context.request.url);
    const gameId = cleanStr(url.searchParams.get('gameId'), 80);

    const scoresQuery = gameId
      ? db
          .prepare(
            `SELECT
              id,
              game_id AS gameId,
              player_name AS playerName,
              playtime_seconds AS playtimeSeconds,
              achievements_count AS achievementsCount,
              created_at AS createdAt
             FROM game_scores
             WHERE game_id = ?
             ORDER BY created_at DESC
             LIMIT 250`
          )
          .bind(gameId)
          .all<Record<string, unknown>>()
      : db
          .prepare(
            `SELECT
              id,
              game_id AS gameId,
              player_name AS playerName,
              playtime_seconds AS playtimeSeconds,
              achievements_count AS achievementsCount,
              created_at AS createdAt
             FROM game_scores
             ORDER BY created_at DESC
             LIMIT 250`
          )
          .all<Record<string, unknown>>();

    const [totalsRow, scoresRes, leadersRes] = await Promise.all([
      db
        .prepare(
          `SELECT
            COUNT(*) AS totalScores,
            COUNT(DISTINCT LOWER(player_name)) AS uniquePlayers
           FROM game_scores`
        )
        .first<{ totalScores: number; uniquePlayers: number }>(),

      scoresQuery,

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
           LIMIT 20`
        )
        .all<Record<string, unknown>>(),
    ]);

    const scores = (scoresRes.results || []).map((r) => ({
      id: Number(r.id),
      gameId: String(r.gameId),
      playerName: String(r.playerName),
      playtimeSeconds: Number(r.playtimeSeconds ?? 0),
      achievementsCount: Number(r.achievementsCount ?? 0),
      createdAt: Number(r.createdAt ?? 0),
    }));

    const globalLeaders = (leadersRes.results || []).map((r) => ({
      playerName: String(r.playerName),
      gamesCount: Number(r.gamesCount ?? 0),
      totalAchievements: Number(r.totalAchievements ?? 0),
      totalPlaytimeSeconds: Number(r.totalPlaytimeSeconds ?? 0),
    }));

    return json({
      ok: true,
      totalScores: Number(totalsRow?.totalScores ?? 0),
      uniquePlayers: Number(totalsRow?.uniquePlayers ?? 0),
      scores,
      globalLeaders,
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestDelete(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureScores(db);

    const body = await readBody(context.request);

    if (body.clearAll === true) {
      const gameId = cleanStr(body.gameId, 80);
      if (!gameId) {
        return json({ ok: false, error: 'gameId wajib diisi untuk menghapus semua skor.' }, 400);
      }
      await db.prepare(`DELETE FROM game_scores WHERE game_id = ?`).bind(gameId).run();
      return json({ ok: true });
    }

    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return json({ ok: false, error: 'ID skor tidak valid.' }, 400);
    }

    await db.prepare(`DELETE FROM game_scores WHERE id = ?`).bind(id).run();
    return json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
