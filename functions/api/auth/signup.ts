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
  hashPassword,
  isValidCloudSavePayload,
  sanitizeEmoji,
  toPublicUser,
  validateEmail,
  validatePassword,
  validateUsername,
} from '../../_lib/auth';

export async function onRequestPost(context: EventContext) {
  try {
    if (await isLimited(context, 'user_signup', 8, 60)) {
      return json(
        { ok: false, error: 'Terlalu banyak pendaftaran dari koneksi ini. Coba lagi nanti.' },
        429
      );
    }

    const body = await readBody(context.request);
    // Honeypot anti-bot
    if (cleanStr(body.website, 80)) {
      return json({ ok: false, error: 'Permintaan tidak valid.' }, 400);
    }

    const username = cleanStr(body.username, 24);
    const email = cleanStr(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const displayName = cleanStr(body.displayName, 32) || username;
    const avatarEmoji = sanitizeEmoji(body.avatarEmoji);

    const userErr = validateUsername(username);
    if (userErr) return json({ ok: false, error: userErr }, 400);
    const emailErr = validateEmail(email);
    if (emailErr) return json({ ok: false, error: emailErr }, 400);
    const pwErr = validatePassword(password);
    if (pwErr) return json({ ok: false, error: pwErr }, 400);

    const db = context.env.ANALYTICS_DB;
    await ensureAuthTables(db);

    const existingUser = await db
      .prepare(`SELECT id, username_lower AS ul, email FROM users WHERE username_lower = ? OR email = ? LIMIT 1`)
      .bind(username.toLowerCase(), email)
      .first<{ id: number; ul: string; email: string }>();

    if (existingUser) {
      const msg =
        existingUser.ul === username.toLowerCase()
          ? 'Username sudah dipakai pemain lain.'
          : 'Email ini sudah terdaftar. Silakan masuk.';
      return json({ ok: false, error: msg }, 409);
    }

    await countHit(context, 'user_signup');

    const passwordHash = await hashPassword(password);
    const now = Date.now();
    const inserted = await db
      .prepare(
        `INSERT INTO users (username, username_lower, email, display_name, password_hash, avatar_emoji, created_at, last_login_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(username, username.toLowerCase(), email, displayName, passwordHash, avatarEmoji, now, now)
      .run();

    const userId = Number(inserted.meta?.last_row_id ?? 0);
    if (!userId) {
      return json({ ok: false, error: 'Gagal membuat akun. Coba lagi.' }, 500);
    }

    let cloudUpdatedAt: number | null = null;
    if (isValidCloudSavePayload(body.initialSave)) {
      await db
        .prepare(`INSERT OR REPLACE INTO user_saves (user_id, payload, updated_at) VALUES (?, ?, ?)`)
        .bind(userId, body.initialSave, now)
        .run();
      cloudUpdatedAt = now;
    }

    const cookie = await createUserSession(context.request, db, userId);
    const user = toPublicUser({
      id: userId,
      username,
      email,
      displayName,
      avatarEmoji,
      createdAt: now,
    });

    return json({ ok: true, user, cloudUpdatedAt }, 201, { 'Set-Cookie': cookie });
  } catch (err) {
    if (/UNIQUE constraint failed/i.test(String(err))) {
      return json({ ok: false, error: 'Username atau email sudah terdaftar.' }, 409);
    }
    return serverError(err);
  }
}
