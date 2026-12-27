import { cleanStr, json, readBody, serverError, type EventContext } from '../../_lib/server';
import {
  getAuthenticatedUser,
  hashPassword,
  revokeOtherUserSessions,
  sanitizeEmoji,
  toPublicUser,
  validatePassword,
  verifyPassword,
} from '../../_lib/auth';

export async function onRequestPatch(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) return json({ ok: false, error: 'Silakan masuk terlebih dahulu.' }, 401);

    const body = await readBody(context.request);
    const db = context.env.ANALYTICS_DB;

    const nextName =
      typeof body.displayName === 'string' ? cleanStr(body.displayName, 32) : user.displayName;
    if (nextName.length < 2) {
      return json({ ok: false, error: 'Nama tampilan minimal 2 karakter.' }, 400);
    }

    const nextEmoji =
      body.avatarEmoji !== undefined ? sanitizeEmoji(body.avatarEmoji) : user.avatarEmoji;

    const wantsPasswordChange =
      typeof body.newPassword === 'string' && body.newPassword.length > 0;

    if (wantsPasswordChange) {
      const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
      const newPassword = String(body.newPassword);
      const pwErr = validatePassword(newPassword);
      if (pwErr) return json({ ok: false, error: pwErr }, 400);

      const row = await db
        .prepare(`SELECT password_hash AS passwordHash FROM users WHERE id = ? LIMIT 1`)
        .bind(user.id)
        .first<{ passwordHash: string }>();

      if (!row || !(await verifyPassword(currentPassword, row.passwordHash))) {
        return json({ ok: false, error: 'Kata sandi saat ini salah.' }, 400);
      }

      const nextHash = await hashPassword(newPassword);
      await db
        .prepare(`UPDATE users SET display_name = ?, avatar_emoji = ?, password_hash = ? WHERE id = ?`)
        .bind(nextName, nextEmoji, nextHash, user.id)
        .run();
      await revokeOtherUserSessions(context.request, db, user.id);
    } else {
      await db
        .prepare(`UPDATE users SET display_name = ?, avatar_emoji = ? WHERE id = ?`)
        .bind(nextName, nextEmoji, user.id)
        .run();
    }

    const updated = toPublicUser({
      ...user,
      displayName: nextName,
      avatarEmoji: nextEmoji,
    });

    return json({ ok: true, user: updated });
  } catch (err) {
    return serverError(err);
  }
}
