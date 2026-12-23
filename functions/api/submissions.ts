import { isAdmin, needLogin } from '../_lib/server';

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
  ADMIN_PASSWORD?: string;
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
      `CREATE TABLE IF NOT EXISTS partner_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        studio TEXT NOT NULL,
        contact_email TEXT NOT NULL DEFAULT '',
        distribution_mode TEXT NOT NULL,
        device_optimization TEXT NOT NULL DEFAULT 'desktop',
        external_url TEXT NOT NULL DEFAULT '',
        enable_onsite_buy INTEGER NOT NULL DEFAULT 1,
        pitch TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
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
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureTable(db);

    const res = await db
      .prepare(
        `SELECT id, title, studio, contact_email AS contactEmail, distribution_mode AS distributionMode,
                device_optimization AS deviceOptimization, external_url AS externalUrl,
                enable_onsite_buy AS enableOnSiteBuy, pitch, status, created_at AS createdAt
         FROM partner_submissions
         ORDER BY created_at DESC
         LIMIT 50`
      )
      .all<Record<string, unknown>>();

    const submissions = (res.results || []).map((r) => ({
      id: Number(r.id),
      title: String(r.title),
      studio: String(r.studio),
      contactEmail: String(r.contactEmail || ''),
      distributionMode: String(r.distributionMode || 'external'),
      deviceOptimization: String(r.deviceOptimization || 'desktop'),
      externalUrl: String(r.externalUrl || ''),
      enableOnSiteBuy: Number(r.enableOnSiteBuy) === 1,
      pitch: String(r.pitch || ''),
      status: String(r.status || 'pending'),
      createdAt: Number(r.createdAt || Date.now()),
    }));

    return json({ ok: true, source: 'cloudflare-d1', submissions });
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
    const title = cleanStr(body.title, 120);
    const studio = cleanStr(body.studio, 100) || 'Indie Partner';
    const contactEmail = cleanStr(body.contactEmail, 120);
    const distributionMode = ['external', 'web', 'desktop'].includes(String(body.distributionMode))
      ? String(body.distributionMode)
      : 'external';
    const deviceOptimization = body.deviceOptimization === 'mobile' ? 'mobile' : 'desktop';
    const externalUrl = cleanStr(body.externalUrl, 300);
    const enableOnSiteBuy = body.enableOnSiteBuy === false ? 0 : 1;
    const pitch = cleanStr(body.pitch, 600);

    if (!title) {
      return json({ ok: false, error: 'Judul game wajib diisi' }, 400);
    }

    const now = Date.now();
    const res = await db
      .prepare(
        `INSERT INTO partner_submissions
         (title, studio, contact_email, distribution_mode, device_optimization, external_url, enable_onsite_buy, pitch, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
      )
      .bind(
        title,
        studio,
        contactEmail,
        distributionMode,
        deviceOptimization,
        externalUrl,
        enableOnSiteBuy,
        pitch,
        now
      )
      .run();

    const id = Number(res.meta?.last_row_id || now);

    return json({
      ok: true,
      source: 'cloudflare-d1',
      submission: {
        id,
        title,
        studio,
        contactEmail,
        distributionMode,
        deviceOptimization,
        externalUrl,
        enableOnSiteBuy: enableOnSiteBuy === 1,
        pitch,
        status: 'pending',
        createdAt: now,
      },
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}

export async function onRequestPatch(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500);
    await ensureTable(db);

    const body = (await context.request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = Number(body.id);
    const status = ['pending', 'reviewed', 'approved'].includes(String(body.status))
      ? String(body.status)
      : 'reviewed';

    if (!Number.isFinite(id) || id <= 0) {
      return json({ ok: false, error: 'Invalid id' }, 400);
    }

    await db.prepare(`UPDATE partner_submissions SET status = ? WHERE id = ?`).bind(status, id).run();
    return json({ ok: true, id, status });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
}
