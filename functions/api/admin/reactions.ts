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

const MAX_REACTION_COUNT = 999_999;

let reactionsReady = false;

async function ensureReactions(db: D1Database) {
  if (reactionsReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS game_reactions (
        game_id TEXT PRIMARY KEY,
        likes INTEGER NOT NULL DEFAULT 0,
        scares INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      )`
    )
    .run();
  reactionsReady = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureReactions(db);

    const [totalsRow, rowsRes] = await Promise.all([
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
            game_id AS gameId,
            likes,
            scares,
            updated_at AS updatedAt
           FROM game_reactions
           ORDER BY (likes + scares) DESC, updated_at DESC
           LIMIT 250`
        )
        .all<Record<string, unknown>>(),
    ]);

    const rows = (rowsRes.results || []).map((r) => ({
      gameId: String(r.gameId),
      likes: Number(r.likes ?? 0),
      scares: Number(r.scares ?? 0),
      updatedAt: Number(r.updatedAt ?? 0),
    }));

    return json({
      ok: true,
      totalLikes: Number(totalsRow?.totalLikes ?? 0),
      totalScares: Number(totalsRow?.totalScares ?? 0),
      rows,
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPatch(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureReactions(db);

    const body = await readBody(context.request);
    const gameId = cleanStr(body.gameId, 80);
    if (!gameId) {
      return json({ ok: false, error: 'gameId wajib diisi.' }, 400);
    }

    const rawLikes = Number(body.likes);
    const rawScares = Number(body.scares);
    if (!Number.isFinite(rawLikes) || !Number.isFinite(rawScares)) {
      return json({ ok: false, error: 'Nilai suka dan serem harus berupa angka.' }, 400);
    }

    const likes = Math.max(0, Math.min(MAX_REACTION_COUNT, Math.round(rawLikes)));
    const scares = Math.max(0, Math.min(MAX_REACTION_COUNT, Math.round(rawScares)));
    const now = Date.now();

    await db
      .prepare(
        `INSERT INTO game_reactions (game_id, likes, scares, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(game_id) DO UPDATE SET
           likes = excluded.likes,
           scares = excluded.scares,
           updated_at = excluded.updated_at`
      )
      .bind(gameId, likes, scares, now)
      .run();

    return json({ ok: true, gameId, likes, scares });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestDelete(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureReactions(db);

    const body = await readBody(context.request);
    const gameId = cleanStr(body.gameId, 80);
    if (!gameId) {
      return json({ ok: false, error: 'gameId wajib diisi.' }, 400);
    }

    await db.prepare(`DELETE FROM game_reactions WHERE game_id = ?`).bind(gameId).run();
    return json({ ok: true, gameId });
  } catch (err) {
    return serverError(err);
  }
}
