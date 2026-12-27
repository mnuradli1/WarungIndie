import {
  countHit,
  isLimited,
  json,
  readBody,
  serverError,
  type EventContext,
} from '../../_lib/server';
import { getAuthenticatedUser, isValidCloudSavePayload } from '../../_lib/auth';

export async function onRequestGet(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) return json({ ok: false, error: 'Silakan masuk terlebih dahulu.' }, 401);

    const row = await context.env.ANALYTICS_DB.prepare(
      `SELECT payload, updated_at AS updatedAt FROM user_saves WHERE user_id = ? LIMIT 1`
    )
      .bind(user.id)
      .first<{ payload: string; updatedAt: number }>();

    return json({
      ok: true,
      payload: row?.payload ?? null,
      updatedAt: row ? Number(row.updatedAt) : null,
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPut(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) return json({ ok: false, error: 'Silakan masuk terlebih dahulu.' }, 401);

    if (await isLimited(context, 'cloud_sync', 90, 60)) {
      return json({ ok: false, error: 'Terlalu sering sinkronisasi. Coba sebentar lagi.' }, 429);
    }

    const body = await readBody(context.request);
    if (!isValidCloudSavePayload(body.payload)) {
      return json({ ok: false, error: 'Data progres tidak valid atau terlalu besar.' }, 400);
    }

    await countHit(context, 'cloud_sync');
    const now = Date.now();
    await context.env.ANALYTICS_DB.prepare(
      `INSERT OR REPLACE INTO user_saves (user_id, payload, updated_at) VALUES (?, ?, ?)`
    )
      .bind(user.id, body.payload, now)
      .run();

    return json({ ok: true, updatedAt: now });
  } catch (err) {
    return serverError(err);
  }
}
