import {
  REVIEW_COLUMNS,
  ensureReviews,
  isAdmin,
  json,
  needLogin,
  readBody,
  serverError,
  toReview,
  type EventContext,
} from '../../_lib/server';

/** Semua komentar, termasuk yang disembunyikan. */
export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env.ANALYTICS_DB;
    await ensureReviews(db);
    const res = await db
      .prepare(`SELECT ${REVIEW_COLUMNS} FROM game_reviews ORDER BY created_at DESC LIMIT 200`)
      .all();
    return json({
      ok: true,
      comments: res.results.map((r) => ({ ...toReview(r), hidden: Number(r.hidden) === 1 })),
    });
  } catch (err) {
    return serverError(err);
  }
}

/** { dbId, hidden } menyembunyikan atau menampilkan lagi satu komentar. */
export async function onRequestPatch(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env.ANALYTICS_DB;
    await ensureReviews(db);
    const body = await readBody(context.request);
    const dbId = Number(body.dbId);
    if (!Number.isInteger(dbId) || dbId <= 0 || typeof body.hidden !== 'boolean') {
      return json({ ok: false, error: 'dbId atau hidden tidak sah' }, 400);
    }
    const res = await db
      .prepare(`UPDATE game_reviews SET hidden = ? WHERE id = ?`)
      .bind(body.hidden ? 1 : 0, dbId)
      .run();
    if (!res.meta?.changes) return json({ ok: false, error: 'Komentar tidak ditemukan' }, 404);
    return json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}

/** { dbId } menghapus satu komentar selamanya. */
export async function onRequestDelete(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env.ANALYTICS_DB;
    await ensureReviews(db);
    const dbId = Number((await readBody(context.request)).dbId);
    if (!Number.isInteger(dbId) || dbId <= 0) {
      return json({ ok: false, error: 'dbId tidak sah' }, 400);
    }
    await db.prepare(`DELETE FROM game_reviews WHERE id = ?`).bind(dbId).run();
    return json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
