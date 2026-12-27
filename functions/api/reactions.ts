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

async function ensureReactions(db: D1Database) {
  if (ready) return;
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
  ready = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    await ensureReactions(db);
    const url = new URL(context.request.url);
    const gameId = cleanStr(url.searchParams.get('gameId'), 80);

    if (gameId) {
      const row = await db
        .prepare(`SELECT likes, scares FROM game_reactions WHERE game_id = ?`)
        .bind(gameId)
        .first<{ likes: number; scares: number }>();
      return json({
        ok: true,
        gameId,
        likes: Number(row?.likes ?? 0),
        scares: Number(row?.scares ?? 0),
      });
    }

    const res = await db
      .prepare(`SELECT game_id AS gameId, likes, scares FROM game_reactions LIMIT 200`)
      .all<{ gameId: string; likes: number; scares: number }>();
    const map: Record<string, { likes: number; scares: number }> = {};
    for (const r of res.results || []) {
      map[String(r.gameId)] = { likes: Number(r.likes ?? 0), scares: Number(r.scares ?? 0) };
    }
    return json({ ok: true, reactions: map });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    if (await isLimited(context, 'reaction', 40, 10)) {
      return json({ ok: false, error: 'Terlalu cepat. Coba lagi sebentar.' }, 429);
    }
    const db = context.env.ANALYTICS_DB;
    await ensureReactions(db);

    const body = await readBody(context.request);
    const gameId = cleanStr(body.gameId, 80);
    const kind = body.kind === 'scare' ? 'scare' : body.kind === 'like' ? 'like' : null;
    const delta = body.undo === true ? -1 : 1;

    if (!gameId || !kind) {
      return json({ ok: false, error: 'Permintaan tidak valid' }, 400);
    }

    await countHit(context, 'reaction');
    const now = Date.now();
    const likeInc = kind === 'like' ? delta : 0;
    const scareInc = kind === 'scare' ? delta : 0;

    await db
      .prepare(
        `INSERT INTO game_reactions (game_id, likes, scares, updated_at)
         VALUES (?, MAX(0, ?), MAX(0, ?), ?)
         ON CONFLICT(game_id) DO UPDATE SET
           likes = MAX(0, likes + ?),
           scares = MAX(0, scares + ?),
           updated_at = ?`
      )
      .bind(gameId, likeInc, scareInc, now, likeInc, scareInc, now)
      .run();

    const row = await db
      .prepare(`SELECT likes, scares FROM game_reactions WHERE game_id = ?`)
      .bind(gameId)
      .first<{ likes: number; scares: number }>();

    return json({
      ok: true,
      gameId,
      likes: Number(row?.likes ?? 0),
      scares: Number(row?.scares ?? 0),
    });
  } catch (err) {
    return serverError(err);
  }
}
