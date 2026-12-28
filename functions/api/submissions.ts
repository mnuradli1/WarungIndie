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

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

let tableReady = false;

async function ensureTable(db: D1Database) {
  if (tableReady) return;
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
        support_url TEXT NOT NULL DEFAULT '',
        cover_url TEXT NOT NULL DEFAULT '',
        genre TEXT NOT NULL DEFAULT 'Indie',
        price_label TEXT NOT NULL DEFAULT 'Gratis',
        enable_onsite_buy INTEGER NOT NULL DEFAULT 1,
        pitch TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL
      )`
    )
    .run();
  const cols = await db.prepare(`PRAGMA table_info(partner_submissions)`).all<{ name: string }>();
  const existingCols = new Set((cols.results || []).map((c) => c.name));
  const migrations: Array<[string, string]> = [
    ['support_url', `ALTER TABLE partner_submissions ADD COLUMN support_url TEXT NOT NULL DEFAULT ''`],
    ['cover_url', `ALTER TABLE partner_submissions ADD COLUMN cover_url TEXT NOT NULL DEFAULT ''`],
    ['genre', `ALTER TABLE partner_submissions ADD COLUMN genre TEXT NOT NULL DEFAULT 'Indie'`],
    ['price_label', `ALTER TABLE partner_submissions ADD COLUMN price_label TEXT NOT NULL DEFAULT 'Gratis'`],
  ];
  for (const [colName, sql] of migrations) {
    if (!existingCols.has(colName)) {
      await db
        .prepare(sql)
        .run()
        .catch((err) => {
          if (!/duplicate column/i.test(String(err))) throw err;
        });
    }
  }
  tableReady = true;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500, CORS_HEADERS);
    await ensureTable(db);

    const url = new URL(context.request.url);
    if (url.searchParams.get('public') === '1') {
      const res = await db
        .prepare(
          `SELECT id, title, studio, distribution_mode AS distributionMode,
                  device_optimization AS deviceOptimization, external_url AS externalUrl,
                  support_url AS supportUrl, cover_url AS coverUrl,
                  genre, price_label AS priceLabel, pitch, created_at AS createdAt
           FROM partner_submissions
           WHERE status = 'approved'
           ORDER BY created_at DESC
           LIMIT 24`
        )
        .all<Record<string, unknown>>();

      const submissions = (res.results || []).map((r) => ({
        id: Number(r.id),
        title: String(r.title),
        studio: String(r.studio),
        distributionMode: String(r.distributionMode || 'external'),
        deviceOptimization: String(r.deviceOptimization || 'desktop'),
        externalUrl: String(r.externalUrl || ''),
        supportUrl: String(r.supportUrl || ''),
        coverUrl: String(r.coverUrl || ''),
        genre: String(r.genre || 'Indie'),
        priceLabel: String(r.priceLabel || 'Gratis'),
        pitch: String(r.pitch || ''),
        createdAt: Number(r.createdAt || Date.now()),
      }));
      return json({ ok: true, submissions }, 200, CORS_HEADERS);
    }

    if (!(await isAdmin(context))) return needLogin();

    const res = await db
      .prepare(
        `SELECT id, title, studio, contact_email AS contactEmail, distribution_mode AS distributionMode,
                device_optimization AS deviceOptimization, external_url AS externalUrl,
                support_url AS supportUrl, cover_url AS coverUrl,
                genre, price_label AS priceLabel, enable_onsite_buy AS enableOnSiteBuy, pitch, status,
                created_at AS createdAt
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
      supportUrl: String(r.supportUrl || ''),
      coverUrl: String(r.coverUrl || ''),
      genre: String(r.genre || 'Indie'),
      priceLabel: String(r.priceLabel || 'Gratis'),
      enableOnSiteBuy: Number(r.enableOnSiteBuy) === 1,
      pitch: String(r.pitch || ''),
      status: String(r.status || 'pending'),
      createdAt: Number(r.createdAt || Date.now()),
    }));

    return json({ ok: true, source: 'cloudflare-d1', submissions }, 200, CORS_HEADERS);
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500, CORS_HEADERS);

    const body = await readBody(context.request);
    // Honeypot: bot mengisi field tersembunyi -> pura-pura berhasil tanpa menyimpan ke D1.
    if (cleanStr(body.website, 100)) {
      return json({ ok: true, submission: { id: 0 } }, 200, CORS_HEADERS);
    }

    if (await isLimited(context, 'submission', 5, 60)) {
      return json(
        { ok: false, error: 'Terlalu banyak kiriman dari jaringan ini. Coba lagi dalam 1 jam.' },
        429,
        CORS_HEADERS
      );
    }

    await ensureTable(db);

    const title = cleanStr(body.title, 120);
    const studio = cleanStr(body.studio, 100) || 'Indie Partner';
    const contactEmail = cleanStr(body.contactEmail, 120);
    const distributionMode = ['external', 'web', 'desktop'].includes(String(body.distributionMode))
      ? String(body.distributionMode)
      : 'external';
    const deviceOptimization = body.deviceOptimization === 'mobile' ? 'mobile' : 'desktop';
    const externalUrl = cleanStr(body.externalUrl, 300);
    const supportUrl = cleanStr(body.supportUrl, 300);
    const coverUrl = cleanStr(body.coverUrl, 320);
    const genre = cleanStr(body.genre, 40) || 'Indie';
    const priceLabel = cleanStr(body.priceLabel, 40) || 'Gratis';
    const enableOnSiteBuy = body.enableOnSiteBuy === false ? 0 : 1;
    const pitch = cleanStr(body.pitch, 600);

    if (!title) {
      return json({ ok: false, error: 'Judul game wajib diisi' }, 400, CORS_HEADERS);
    }
    if (externalUrl && !/^https?:\/\//i.test(externalUrl)) {
      return json({ ok: false, error: 'URL game harus diawali https:// atau http://' }, 400, CORS_HEADERS);
    }
    if (supportUrl && !/^https?:\/\//i.test(supportUrl)) {
      return json({ ok: false, error: 'URL dukungan harus diawali https:// atau http://' }, 400, CORS_HEADERS);
    }
    if (coverUrl && !/^https?:\/\//i.test(coverUrl)) {
      return json({ ok: false, error: 'URL gambar cover harus diawali https:// atau http://' }, 400, CORS_HEADERS);
    }

    await countHit(context, 'submission');
    const now = Date.now();
    const res = await db
      .prepare(
        `INSERT INTO partner_submissions
         (title, studio, contact_email, distribution_mode, device_optimization, external_url, support_url, cover_url, genre, price_label, enable_onsite_buy, pitch, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
      )
      .bind(
        title,
        studio,
        contactEmail,
        distributionMode,
        deviceOptimization,
        externalUrl,
        supportUrl,
        coverUrl,
        genre,
        priceLabel,
        enableOnSiteBuy,
        pitch,
        now
      )
      .run();

    const id = Number(res.meta?.last_row_id || now);

    return json(
      {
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
          supportUrl,
          coverUrl,
          genre,
          priceLabel,
          enableOnSiteBuy: enableOnSiteBuy === 1,
          pitch,
          status: 'pending',
          createdAt: now,
        },
      },
      200,
      CORS_HEADERS
    );
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPatch(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500, CORS_HEADERS);
    await ensureTable(db);

    const body = await readBody(context.request);
    const id = Number(body.id);
    const status = ['pending', 'reviewed', 'approved'].includes(String(body.status))
      ? String(body.status)
      : 'reviewed';

    if (!Number.isFinite(id) || id <= 0) {
      return json({ ok: false, error: 'Invalid id' }, 400, CORS_HEADERS);
    }

    await db.prepare(`UPDATE partner_submissions SET status = ? WHERE id = ?`).bind(status, id).run();
    return json({ ok: true, id, status }, 200, CORS_HEADERS);
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestDelete(context: EventContext) {
  try {
    if (!(await isAdmin(context))) return needLogin();
    const db = context.env?.ANALYTICS_DB;
    if (!db) return json({ ok: false, error: 'ANALYTICS_DB not bound' }, 500, CORS_HEADERS);
    await ensureTable(db);

    const body = await readBody(context.request);
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return json({ ok: false, error: 'Invalid id' }, 400, CORS_HEADERS);
    }

    await db.prepare(`DELETE FROM partner_submissions WHERE id = ?`).bind(id).run();
    return json({ ok: true, id }, 200, CORS_HEADERS);
  } catch (err) {
    return serverError(err);
  }
}
