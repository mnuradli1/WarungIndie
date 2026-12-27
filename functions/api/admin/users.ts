import { ensureAuthTables, sanitizeEmoji } from '../../_lib/auth';
import {
  cleanStr,
  isAdmin,
  json,
  needLogin,
  readBody,
  serverError,
  type EventContext,
} from '../../_lib/server';

const WIB_OFFSET_MS = 7 * 3600_000;
const DAY_MS = 86400_000;

export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureAuthTables(db);

    const url = new URL(context.request.url);
    const q = cleanStr(url.searchParams.get('q'), 100);
    const now = Date.now();
    const today = new Date(now + WIB_OFFSET_MS).toISOString().slice(0, 10);
    const wibTodayStart = Date.parse(`${today}T00:00:00.000Z`) - WIB_OFFSET_MS;
    const sevenDaysAgo = now - 7 * DAY_MS;

    const usersQuery = q
      ? (() => {
          const escaped = q.toLowerCase().replace(/[\\%_]/g, '\\$&');
          const pattern = `%${escaped}%`;
          return db
            .prepare(
              `SELECT
                u.id,
                u.username,
                u.email,
                u.display_name AS displayName,
                u.avatar_emoji AS avatarEmoji,
                u.created_at AS createdAt,
                u.last_login_at AS lastLoginAt,
                (SELECT COUNT(*) FROM user_sessions s WHERE s.user_id = u.id AND s.expires_at > ?) AS activeSessions,
                sv.updated_at AS cloudUpdatedAt,
                COALESCE(LENGTH(sv.payload), 0) AS saveBytes
               FROM users u
               LEFT JOIN user_saves sv ON sv.user_id = u.id
               WHERE LOWER(u.username) LIKE ? ESCAPE '\\'
                  OR LOWER(u.email) LIKE ? ESCAPE '\\'
                  OR LOWER(u.display_name) LIKE ? ESCAPE '\\'
               ORDER BY u.created_at DESC
               LIMIT 200`
            )
            .bind(now, pattern, pattern, pattern)
            .all<Record<string, unknown>>();
        })()
      : db
          .prepare(
            `SELECT
              u.id,
              u.username,
              u.email,
              u.display_name AS displayName,
              u.avatar_emoji AS avatarEmoji,
              u.created_at AS createdAt,
              u.last_login_at AS lastLoginAt,
              (SELECT COUNT(*) FROM user_sessions s WHERE s.user_id = u.id AND s.expires_at > ?) AS activeSessions,
              sv.updated_at AS cloudUpdatedAt,
              COALESCE(LENGTH(sv.payload), 0) AS saveBytes
             FROM users u
             LEFT JOIN user_saves sv ON sv.user_id = u.id
             ORDER BY u.created_at DESC
             LIMIT 200`
          )
          .bind(now)
          .all<Record<string, unknown>>();

    const [usersAgg, activeSessionsRow, cloudSaveRow, usersRes] = await Promise.all([
      db
        .prepare(
          `SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS newToday,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new7d
           FROM users`
        )
        .bind(wibTodayStart, sevenDaysAgo)
        .first<{ total: number; newToday: number; new7d: number }>(),

      db
        .prepare(`SELECT COUNT(*) AS cnt FROM user_sessions WHERE expires_at > ?`)
        .bind(now)
        .first<{ cnt: number }>(),

      db.prepare(`SELECT COUNT(*) AS cnt FROM user_saves`).first<{ cnt: number }>(),

      usersQuery,
    ]);

    const users = (usersRes.results || []).map((r) => ({
      id: Number(r.id),
      username: String(r.username),
      email: String(r.email),
      displayName: String(r.displayName ?? r.username),
      avatarEmoji: String(r.avatarEmoji ?? '🕯️'),
      createdAt: Number(r.createdAt ?? 0),
      lastLoginAt: Number(r.lastLoginAt ?? 0),
      activeSessions: Number(r.activeSessions ?? 0),
      cloudUpdatedAt:
        r.cloudUpdatedAt !== null && r.cloudUpdatedAt !== undefined
          ? Number(r.cloudUpdatedAt)
          : null,
      saveBytes: Number(r.saveBytes ?? 0),
    }));

    return json({
      ok: true,
      summary: {
        total: Number(usersAgg?.total ?? 0),
        newToday: Number(usersAgg?.newToday ?? 0),
        new7d: Number(usersAgg?.new7d ?? 0),
        activeSessions: Number(activeSessionsRow?.cnt ?? 0),
        withCloudSave: Number(cloudSaveRow?.cnt ?? 0),
      },
      users,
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
    await ensureAuthTables(db);

    const body = await readBody(context.request);
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return json({ ok: false, error: 'ID pengguna tidak valid.' }, 400);
    }

    const existing = await db
      .prepare(`SELECT id FROM users WHERE id = ? LIMIT 1`)
      .bind(id)
      .first<{ id: number }>();
    if (!existing) {
      return json({ ok: false, error: 'Pengguna tidak ditemukan.' }, 404);
    }

    if (body.action === 'revoke_sessions') {
      await db.prepare(`DELETE FROM user_sessions WHERE user_id = ?`).bind(id).run();
      return json({ ok: true });
    }

    if (body.action === 'clear_save') {
      await db.prepare(`DELETE FROM user_saves WHERE user_id = ?`).bind(id).run();
      return json({ ok: true });
    }

    if (body.action !== undefined) {
      return json({ ok: false, error: 'Aksi tidak dikenal.' }, 400);
    }

    const updates: string[] = [];
    const params: unknown[] = [];

    if (body.displayName !== undefined) {
      if (typeof body.displayName !== 'string') {
        return json({ ok: false, error: 'Nama tampilan tidak valid.' }, 400);
      }
      const trimmed = body.displayName.trim();
      if (trimmed.length < 2 || trimmed.length > 32) {
        return json({ ok: false, error: 'Nama tampilan harus 2–32 karakter.' }, 400);
      }
      updates.push('display_name = ?');
      params.push(trimmed);
    }

    if (body.avatarEmoji !== undefined) {
      updates.push('avatar_emoji = ?');
      params.push(sanitizeEmoji(body.avatarEmoji));
    }

    if (updates.length === 0) {
      return json({ ok: false, error: 'Tidak ada perubahan yang dikirim.' }, 400);
    }

    params.push(id);
    await db
      .prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`)
      .bind(...params)
      .run();

    return json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestDelete(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'Database belum terhubung.' }, 500);
    await ensureAuthTables(db);

    const body = await readBody(context.request);
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return json({ ok: false, error: 'ID pengguna tidak valid.' }, 400);
    }

    await db.prepare(`DELETE FROM user_sessions WHERE user_id = ?`).bind(id).run();
    await db.prepare(`DELETE FROM user_saves WHERE user_id = ?`).bind(id).run();
    await db.prepare(`DELETE FROM users WHERE id = ?`).bind(id).run();

    return json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
