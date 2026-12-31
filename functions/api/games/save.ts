import { json, readBody, serverError, type EventContext } from '../../_lib/server';
import { getAuthenticatedUser } from '../../_lib/auth';
import {
  ensureGameTrackingTables,
  MAX_GAME_SAVE_BYTES,
  sanitizeGameSlug,
} from '../../_lib/gameTracking';

export async function onRequestGet(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) {
      return json({ ok: false, authenticated: false, error: 'Perlu login akun WarungIndie.' }, 401);
    }

    const slug = sanitizeGameSlug(new URL(context.request.url).searchParams.get('slug'));
    if (!slug) {
      return json({ ok: false, error: 'Parameter slug game tidak valid.' }, 400);
    }

    const db = context.env.ANALYTICS_DB;
    await ensureGameTrackingTables(db);

    const row = await db
      .prepare(
        `SELECT save_json AS saveJson, updated_at AS updatedAt
         FROM game_cloud_saves
         WHERE user_id = ? AND game_slug = ?
         LIMIT 1`
      )
      .bind(user.id, slug)
      .first<{ saveJson: string; updatedAt: number }>();

    if (!row) {
      return json({ ok: true, slug, save: null, updatedAt: null });
    }

    let parsed: unknown = null;
    try {
      parsed = JSON.parse(row.saveJson);
    } catch {
      parsed = null;
    }

    return json({
      ok: true,
      slug,
      save: parsed,
      updatedAt: Number(row.updatedAt || 0) || null,
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) {
      return json({ ok: false, authenticated: false, error: 'Perlu login akun WarungIndie.' }, 401);
    }

    const body = await readBody(context.request);
    const slug = sanitizeGameSlug(body.slug ?? body.gameSlug);
    if (!slug) {
      return json({ ok: false, error: 'Slug game tidak valid.' }, 400);
    }

    const save = body.save;
    if (!save || typeof save !== 'object' || Array.isArray(save)) {
      return json({ ok: false, error: 'Data progres tidak valid.' }, 400);
    }

    const serialized = JSON.stringify(save);
    const byteSize = new TextEncoder().encode(serialized).byteLength;
    if (byteSize > MAX_GAME_SAVE_BYTES) {
      return json(
        { ok: false, error: `Ukuran data melebihi batas ${MAX_GAME_SAVE_BYTES} byte.` },
        413
      );
    }

    const db = context.env.ANALYTICS_DB;
    await ensureGameTrackingTables(db);
    const now = Date.now();

    await db
      .prepare(
        `INSERT INTO game_cloud_saves (user_id, game_slug, save_json, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, game_slug)
         DO UPDATE SET save_json = excluded.save_json, updated_at = excluded.updated_at`
      )
      .bind(user.id, slug, serialized, now)
      .run();

    return json({ ok: true, slug, updatedAt: now });
  } catch (err) {
    return serverError(err);
  }
}
