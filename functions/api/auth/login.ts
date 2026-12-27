import {
  cleanStr,
  countHit,
  isLimited,
  json,
  readBody,
  serverError,
  type EventContext,
} from '../../_lib/server';
import {
  createUserSession,
  ensureAuthTables,
  toPublicUser,
  verifyPassword,
} from '../../_lib/auth';

export async function onRequestPost(context: EventContext) {
  try {
    if (await isLimited(context, 'user_login', 15, 15)) {
      return json(
        { ok: false, error: 'Terlalu banyak percobaan masuk. Coba lagi 15 menit lagi.' },
        429
      );
    }

    const body = await readBody(context.request);
    const identifier = cleanStr(body.identifier, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      return json({ ok: false, error: 'Isi username/email dan kata sandi.' }, 400);
    }

    const db = context.env.ANALYTICS_DB;
    await ensureAuthTables(db);

    const row = await db
      .prepare(
        `SELECT id, username, email, display_name AS displayName,
                password_hash AS passwordHash, avatar_emoji AS avatarEmoji, created_at AS createdAt
         FROM users
         WHERE email = ? OR username_lower = ?
         LIMIT 1`
      )
      .bind(identifier, identifier)
      .first<Record<string, unknown>>();

    const valid = row ? await verifyPassword(password, String(row.passwordHash || '')) : false;
    if (!row || !valid) {
      await countHit(context, 'user_login');
      return json({ ok: false, error: 'Username/email atau kata sandi salah.' }, 401);
    }

    const userId = Number(row.id);
    await db
      .prepare(`UPDATE users SET last_login_at = ? WHERE id = ?`)
      .bind(Date.now(), userId)
      .run();

    const saveRow = await db
      .prepare(`SELECT payload, updated_at AS updatedAt FROM user_saves WHERE user_id = ? LIMIT 1`)
      .bind(userId)
      .first<{ payload: string; updatedAt: number }>();

    const cookie = await createUserSession(context.request, db, userId);

    return json(
      {
        ok: true,
        user: toPublicUser(row),
        cloudSave: saveRow?.payload ?? null,
        cloudUpdatedAt: saveRow?.updatedAt ?? null,
      },
      200,
      { 'Set-Cookie': cookie }
    );
  } catch (err) {
    return serverError(err);
  }
}
