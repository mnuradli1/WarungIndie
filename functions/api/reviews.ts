import {
  REVIEW_COLUMNS,
  cleanStr,
  countHit,
  ensureReviews,
  isLimited,
  json,
  readBody,
  serverError,
  toReview,
  type EventContext,
} from '../_lib/server';

/** Komentar pemain untuk satu game. Yang disembunyikan pengelola tidak ikut. */
export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    await ensureReviews(db);
    const query = new URL(context.request.url).searchParams;
    const gameId = cleanStr(query.get('gameId'), 64);
    const limit = Math.min(100, Math.max(1, Math.trunc(Number(query.get('limit'))) || 100));
    const res = await db
      .prepare(
        `SELECT ${REVIEW_COLUMNS} FROM game_reviews
         WHERE hidden = 0 AND (? = '' OR game_id = ?)
         ORDER BY created_at DESC LIMIT ?`
      )
      .bind(gameId, gameId, limit)
      .all();
    return json({ ok: true, source: 'cloudflare-d1', reviews: res.results.map(toReview) });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    const body = await readBody(context.request);
    const gameId = cleanStr(body.gameId, 64);
    const author = cleanStr(body.author, 40) || 'PemainWarung';
    const content = cleanStr(body.content, 1000);
    const recommended = body.recommended === true ? 1 : body.recommended === false ? 0 : -1;
    const playtimeMinutes = Math.max(0, Math.min(9999, Math.round(Number(body.playtimeMinutes) || 0)));

    // "website" adalah isian jebakan yang tidak terlihat oleh orang.
    if (!/^[a-z0-9-]+$/.test(gameId) || body.website) {
      return json({ ok: false, error: 'Komentar tidak bisa dikirim.' }, 400);
    }
    if (content.length < 3) {
      return json({ ok: false, error: 'Tulis komentar minimal 3 huruf.' }, 400);
    }
    if (/https?:\/\/|www\./i.test(`${author} ${content}`)) {
      return json({ ok: false, error: 'Tautan tidak bisa dikirim di komentar.' }, 400);
    }
    if (await isLimited(context, 'komentar', 5, 10)) {
      return json({ ok: false, error: 'Kamu sudah mengirim beberapa komentar. Coba lagi 10 menit lagi.' }, 429);
    }

    await ensureReviews(db);
    const now = Date.now();
    const res = await db
      .prepare(
        `INSERT INTO game_reviews (game_id, author, recommended, playtime_minutes, content, helpful_count, funny_count, created_at)
         VALUES (?, ?, ?, ?, ?, 0, 0, ?)`
      )
      .bind(gameId, author, recommended, playtimeMinutes, content, now)
      .run();
    await countHit(context, 'komentar');

    return json({
      ok: true,
      source: 'cloudflare-d1',
      review: toReview({
        id: res.meta?.last_row_id,
        gameId,
        author,
        recommended,
        playtimeMinutes,
        content,
        createdAt: now,
      }),
    });
  } catch (err) {
    return serverError(err);
  }
}

/** { dbId, vote } menambah suara "membantu" atau "lucu". */
export async function onRequestPatch(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    const body = await readBody(context.request);
    const dbId = Number(body.dbId);
    if (!Number.isInteger(dbId) || dbId <= 0) return json({ ok: false, error: 'Invalid dbId' }, 400);
    if (await isLimited(context, 'suara', 30, 10)) {
      return json({ ok: false, error: 'Terlalu banyak suara. Coba lagi nanti.' }, 429);
    }
    await ensureReviews(db);
    const col = body.vote === 'funny' ? 'funny_count' : 'helpful_count';
    await db.prepare(`UPDATE game_reviews SET ${col} = ${col} + 1 WHERE id = ? AND hidden = 0`).bind(dbId).run();
    await countHit(context, 'suara');
    const row = await db
      .prepare(`SELECT helpful_count AS helpfulCount, funny_count AS funnyCount FROM game_reviews WHERE id = ?`)
      .bind(dbId)
      .first<{ helpfulCount: number; funnyCount: number }>();
    return json({
      ok: true,
      dbId,
      helpfulCount: Number(row?.helpfulCount ?? 0),
      funnyCount: Number(row?.funnyCount ?? 0),
    });
  } catch (err) {
    return serverError(err);
  }
}
