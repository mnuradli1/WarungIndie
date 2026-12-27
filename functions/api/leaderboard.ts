import {
  cleanStr,
  countHit,
  isLimited,
  json,
  readBody,
  serverError,
  type D1Database,
  type EventContext,
} from '../_lib/server';

let ready = false;

async function ensureScores(db: D1Database) {
  if (ready) return;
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
    .prepare(`CREATE INDEX IF NOT EXISTS idx_scores_game ON game_scores(game_id, achievements_count DESC, playtime_seconds DESC)`)
    .run();
  ready = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    await ensureScores(db);
    const url = new URL(context.request.url);
    if (url.searchParams.get('global') === '1') {
      const res = await db
        .prepare(
          `SELECT MAX(player_name) AS playerName,
                  COUNT(DISTINCT game_id) AS gamesCount,
                  SUM(achievements_count) AS totalAchievements,
                  SUM(playtime_seconds) AS totalPlaytimeSeconds
           FROM game_scores
           GROUP BY LOWER(player_name)
           ORDER BY totalAchievements DESC, totalPlaytimeSeconds DESC, gamesCount DESC
           LIMIT 10`
        )
        .all<Record<string, unknown>>();
      const leaders = (res.results || []).map((r) => ({
        playerName: String(r.playerName),
        gamesCount: Number(r.gamesCount || 0),
        totalAchievements: Number(r.totalAchievements || 0),
        totalPlaytimeSeconds: Number(r.totalPlaytimeSeconds || 0),
      }));
      return json({ ok: true, leaders });
    }
    const gameId = cleanStr(url.searchParams.get('gameId'), 80);
    if (!gameId) {
      return json({ ok: false, error: 'gameId wajib diisi' }, 400);
    }
    const res = await db
      .prepare(
        `SELECT id, game_id AS gameId, player_name AS playerName,
                playtime_seconds AS playtimeSeconds,
                achievements_count AS achievementsCount,
                created_at AS createdAt
         FROM game_scores
         WHERE game_id = ?
         ORDER BY achievements_count DESC, playtime_seconds DESC, created_at ASC
         LIMIT 5`
      )
      .bind(gameId)
      .all<Record<string, unknown>>();

    const scores = (res.results || []).map((r) => ({
      id: Number(r.id),
      gameId: String(r.gameId),
      playerName: String(r.playerName),
      playtimeSeconds: Number(r.playtimeSeconds || 0),
      achievementsCount: Number(r.achievementsCount || 0),
      createdAt: Number(r.createdAt || 0),
    }));
    return json({ ok: true, scores });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    if (await isLimited(context, 'leaderboard', 15, 60)) {
      return json({ ok: false, error: 'Terlalu sering mencatat skor. Coba lagi nanti.' }, 429);
    }
    const db = context.env.ANALYTICS_DB;
    await ensureScores(db);

    const body = await readBody(context.request);
    if (cleanStr(body.website, 80)) {
      return json({ ok: true, scores: [] });
    }

    const gameId = cleanStr(body.gameId, 80);
    const playerName = cleanStr(body.playerName, 30) || 'Penjaga Malam';
    const playtimeSeconds = Math.max(60, Math.min(14400, Math.round(Number(body.playtimeSeconds) || 0)));
    const achievementsCount = Math.max(0, Math.min(50, Math.round(Number(body.achievementsCount) || 0)));

    if (!gameId) {
      return json({ ok: false, error: 'gameId tidak valid' }, 400);
    }

    await countHit(context, 'leaderboard');
    const now = Date.now();

    // Perbarui jika nama yang sama sudah ada dengan skor lebih rendah
    const existing = await db
      .prepare(
        `SELECT id, playtime_seconds AS playtimeSeconds, achievements_count AS achievementsCount
         FROM game_scores
         WHERE game_id = ? AND LOWER(player_name) = LOWER(?)
         LIMIT 1`
      )
      .bind(gameId, playerName)
      .first<{ id: number; playtimeSeconds: number; achievementsCount: number }>();

    if (existing) {
      const better =
        achievementsCount > Number(existing.achievementsCount) ||
        (achievementsCount === Number(existing.achievementsCount) &&
          playtimeSeconds > Number(existing.playtimeSeconds));
      if (better) {
        await db
          .prepare(
            `UPDATE game_scores SET player_name = ?, playtime_seconds = ?, achievements_count = ?, created_at = ? WHERE id = ?`
          )
          .bind(playerName, playtimeSeconds, achievementsCount, now, existing.id)
          .run();
      }
    } else {
      await db
        .prepare(
          `INSERT INTO game_scores (game_id, player_name, playtime_seconds, achievements_count, created_at)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(gameId, playerName, playtimeSeconds, achievementsCount, now)
        .run();
    }

    const res = await db
      .prepare(
        `SELECT id, game_id AS gameId, player_name AS playerName,
                playtime_seconds AS playtimeSeconds,
                achievements_count AS achievementsCount,
                created_at AS createdAt
         FROM game_scores
         WHERE game_id = ?
         ORDER BY achievements_count DESC, playtime_seconds DESC, created_at ASC
         LIMIT 5`
      )
      .bind(gameId)
      .all<Record<string, unknown>>();

    const scores = (res.results || []).map((r) => ({
      id: Number(r.id),
      gameId: String(r.gameId),
      playerName: String(r.playerName),
      playtimeSeconds: Number(r.playtimeSeconds || 0),
      achievementsCount: Number(r.achievementsCount || 0),
      createdAt: Number(r.createdAt || 0),
    }));

    return json({ ok: true, scores });
  } catch (err) {
    return serverError(err);
  }
}
