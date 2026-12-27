import {
  cleanStr,
  countHit,
  isAdmin,
  isLimited,
  json,
  needLogin,
  readBody,
  serverError,
  type D1Database,
  type EventContext,
} from '../_lib/server';

let ready = false;

async function ensureReports(db: D1Database) {
  if (ready) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS bug_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL,
        message TEXT NOT NULL,
        device TEXT NOT NULL DEFAULT 'desktop',
        viewport TEXT NOT NULL DEFAULT '',
        user_agent TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        created_at INTEGER NOT NULL
      )`
    )
    .run();
  ready = true;
}

export async function onRequestGet(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env.ANALYTICS_DB;
    await ensureReports(db);
    const res = await db
      .prepare(
        `SELECT id, game_id AS gameId, message, device, viewport, user_agent AS userAgent,
                status, created_at AS createdAt
         FROM bug_reports
         ORDER BY created_at DESC
         LIMIT 60`
      )
      .all<Record<string, unknown>>();

    const reports = (res.results || []).map((r) => ({
      id: Number(r.id),
      gameId: String(r.gameId),
      message: String(r.message),
      device: String(r.device || 'desktop'),
      viewport: String(r.viewport || ''),
      userAgent: String(r.userAgent || ''),
      status: r.status === 'resolved' ? 'resolved' : 'open',
      createdAt: Number(r.createdAt || 0),
    }));
    return json({ ok: true, reports });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    if (await isLimited(context, 'bug_report', 5, 30)) {
      return json({ ok: false, error: 'Terlalu banyak laporan. Coba lagi nanti.' }, 429);
    }
    const db = context.env.ANALYTICS_DB;
    await ensureReports(db);

    const body = await readBody(context.request);
    if (cleanStr(body.website, 80)) {
      return json({ ok: true, id: 0 });
    }

    const gameId = cleanStr(body.gameId, 80);
    const message = cleanStr(body.message, 500);
    const device = body.device === 'mobile' ? 'mobile' : 'desktop';
    const viewport = cleanStr(body.viewport, 40);
    const userAgent = cleanStr(context.request.headers.get('User-Agent') || body.userAgent, 260);

    if (!gameId || message.length < 4) {
      return json({ ok: false, error: 'Jelaskan kendala minimal 4 huruf.' }, 400);
    }

    await countHit(context, 'bug_report');
    const now = Date.now();
    const res = await db
      .prepare(
        `INSERT INTO bug_reports (game_id, message, device, viewport, user_agent, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'open', ?)`
      )
      .bind(gameId, message, device, viewport, userAgent, now)
      .run();

    return json({ ok: true, id: Number(res.meta?.last_row_id || now) });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPatch(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env.ANALYTICS_DB;
    await ensureReports(db);
    const body = await readBody(context.request);
    const id = Number(body.id);
    const status = body.status === 'resolved' ? 'resolved' : 'open';
    if (!Number.isFinite(id) || id <= 0) return json({ ok: false, error: 'Invalid id' }, 400);
    await db.prepare(`UPDATE bug_reports SET status = ? WHERE id = ?`).bind(status, id).run();
    return json({ ok: true, id, status });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestDelete(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env.ANALYTICS_DB;
    await ensureReports(db);
    const body = await readBody(context.request);
    const id = Number(body.id);
    if (!Number.isFinite(id) || id <= 0) return json({ ok: false, error: 'Invalid id' }, 400);
    await db.prepare(`DELETE FROM bug_reports WHERE id = ?`).bind(id).run();
    return json({ ok: true, id });
  } catch (err) {
    return serverError(err);
  }
}
