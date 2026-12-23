interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<{ success: boolean; meta?: { last_row_id?: number } }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  ANALYTICS_DB: D1Database;
}

interface EventContext {
  request: Request;
  env: Env;
}

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

function cleanStr(val: unknown, max = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

async function ensureTable(db: D1Database) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS game_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL,
        author TEXT NOT NULL,
        recommended INTEGER NOT NULL DEFAULT 1,
        playtime_minutes INTEGER NOT NULL DEFAULT 0,
        content TEXT NOT NULL,
        helpful_count INTEGER NOT NULL DEFAULT 0,
        funny_count INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`
    )
    .run();
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureTable(db);

    const url = new URL(context.request.url);
    const gameId = cleanStr(url.searchParams.get('gameId'), 64);

    const stmt = gameId
      ? db
          .prepare(
            `SELECT id, game_id AS gameId, author, recommended, playtime_minutes AS playtimeMinutes,
                    content, helpful_count AS helpfulCount, funny_count AS funnyCount, created_at AS createdAt
             FROM game_reviews
             WHERE game_id = ?
             ORDER BY created_at DESC
             LIMIT 100`
          )
          .bind(gameId)
      : db.prepare(
          `SELECT id, game_id AS gameId, author, recommended, playtime_minutes AS playtimeMinutes,
                  content, helpful_count AS helpfulCount, funny_count AS funnyCount, created_at AS createdAt
           FROM game_reviews
           ORDER BY created_at DESC
           LIMIT 100`
        );

    const res = await stmt.all<Record<string, unknown>>();
    const reviews = (res.results || []).map((r) => ({
      id: `d1-${r.id}`,
      dbId: Number(r.id),
      gameId: String(r.gameId),
      author: String(r.author),
      recommended: Number(r.recommended) === 1,
      playtimeMinutes: Number(r.playtimeMinutes || 0),
      content: String(r.content),
      helpfulCount: Number(r.helpfulCount || 0),
      funnyCount: Number(r.funnyCount || 0),
      createdAt: Number(r.createdAt || Date.now()),
    }));

    return json({ ok: true, source: 'cloudflare-d1', reviews });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureTable(db);

    const body = (await context.request.json().catch(() => ({}))) as Record<string, unknown>;
    const gameId = cleanStr(body.gameId, 64);
    const author = cleanStr(body.author, 40) || 'PemainWarung';
    const content = cleanStr(body.content, 1000);
    const recommended = body.recommended === false ? 0 : 1;
    const playtimeMinutes = Math.max(0, Math.min(9999, Math.round(Number(body.playtimeMinutes) || 0)));

    if (!gameId || content.length < 3) {
      return json({ ok: false, error: 'gameId dan ulasan minimal 3 karakter wajib diisi' }, 400);
    }

    const now = Date.now();
    const res = await db
      .prepare(
        `INSERT INTO game_reviews (game_id, author, recommended, playtime_minutes, content, helpful_count, funny_count, created_at)
         VALUES (?, ?, ?, ?, ?, 0, 0, ?)`
      )
      .bind(gameId, author, recommended, playtimeMinutes, content, now)
      .run();

    const dbId = Number(res.meta?.last_row_id || now);

    return json({
      ok: true,
      source: 'cloudflare-d1',
      review: {
        id: `d1-${dbId}`,
        dbId,
        gameId,
        author,
        recommended: recommended === 1,
        playtimeMinutes,
        content,
        helpfulCount: 0,
        funnyCount: 0,
        createdAt: now,
      },
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}

export async function onRequestPatch(context: EventContext) {
  try {
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureTable(db);

    const body = (await context.request.json().catch(() => ({}))) as Record<string, unknown>;
    const dbId = Number(body.dbId);
    const vote = body.vote === 'funny' ? 'funny' : 'helpful';

    if (!Number.isFinite(dbId) || dbId <= 0) {
      return json({ ok: false, error: 'Invalid dbId' }, 400);
    }

    const col = vote === 'funny' ? 'funny_count' : 'helpful_count';
    await db.prepare(`UPDATE game_reviews SET ${col} = ${col} + 1 WHERE id = ?`).bind(dbId).run();
    const updated = await db
      .prepare(`SELECT helpful_count AS helpfulCount, funny_count AS funnyCount FROM game_reviews WHERE id = ?`)
      .bind(dbId)
      .first<{ helpfulCount: number; funnyCount: number }>();

    return json({
      ok: true,
      dbId,
      helpfulCount: Number(updated?.helpfulCount ?? 0),
      funnyCount: Number(updated?.funnyCount ?? 0),
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
