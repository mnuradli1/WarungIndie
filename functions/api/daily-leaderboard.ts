import {
  cleanStr,
  countHit,
  isLimited,
  json,
  readBody,
  serverError,
  type D1Database,
  type EventContext,
} from '../_lib/server';

const VALID_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

let ready = false;

async function ensureDailyTable(db: D1Database) {
  if (ready) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS aow2d_daily_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date_key TEXT NOT NULL,
        player_name TEXT NOT NULL,
        player_name_lower TEXT NOT NULL,
        score INTEGER NOT NULL DEFAULT 0,
        stars INTEGER NOT NULL DEFAULT 1,
        commander TEXT NOT NULL DEFAULT 'iron_bastion',
        time_sec INTEGER NOT NULL DEFAULT 120,
        updated_at INTEGER NOT NULL,
        UNIQUE(date_key, player_name_lower)
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_aow2d_daily_rank ON aow2d_daily_scores(date_key, score DESC, time_sec ASC)`
    )
    .run();
  ready = true;
}

async function fetchTop10(db: D1Database, dateKey: string) {
  const res = await db
    .prepare(
      `SELECT player_name AS name, score, stars, commander, time_sec AS timeSec, updated_at AS updatedAt
       FROM aow2d_daily_scores
       WHERE date_key = ?
       ORDER BY score DESC, time_sec ASC, updated_at ASC
       LIMIT 10`
    )
    .bind(dateKey)
    .all<Record<string, unknown>>();
  return (res.results || []).map((r) => ({
    name: String(r.name),
    score: Number(r.score || 0),
    stars: Number(r.stars || 1),
    commander: String(r.commander || 'iron_bastion'),
    timeSec: Number(r.timeSec || 120),
    updatedAt: Number(r.updatedAt || 0),
  }));
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    await ensureDailyTable(db);
    const url = new URL(context.request.url);
    const dateKey = (url.searchParams.get('date') || '').trim();
    if (!VALID_DATE_RE.test(dateKey)) {
      return json({ error: 'Invalid date' }, 400);
    }
    const entries = await fetchTop10(db, dateKey);
    return json({ dateKey, entries });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestPost(context: EventContext) {
  try {
    if (await isLimited(context, 'daily_lb', 20, 60)) {
      return json({ error: 'Too many submissions. Try again soon.' }, 429);
    }
    const db = context.env.ANALYTICS_DB;
    await ensureDailyTable(db);
    const body = await readBody(context.request);

    const dateKey = String(body.dateKey || '').trim();
    if (!VALID_DATE_RE.test(dateKey)) {
      return json({ error: 'Invalid dateKey' }, 400);
    }

    const name =
      cleanStr(String(body.name || 'WARLORD').replace(/[^\w\s-]/g, ''), 16) || 'WARLORD';
    const nameLower = name.toLowerCase();
    const score = Math.max(0, Math.min(35000, Math.round(Number(body.score) || 0)));
    const stars = Math.max(1, Math.min(3, Math.round(Number(body.stars) || 1)));
    const commander = cleanStr(body.commander, 24) || 'iron_bastion';
    const timeSec = Math.max(10, Math.min(3600, Math.round(Number(body.timeSec) || 120)));
    const now = Date.now();

    await countHit(context, 'daily_lb');

    await db
      .prepare(
        `INSERT INTO aow2d_daily_scores (date_key, player_name, player_name_lower, score, stars, commander, time_sec, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(date_key, player_name_lower) DO UPDATE SET
           player_name = CASE WHEN excluded.score > aow2d_daily_scores.score THEN excluded.player_name ELSE aow2d_daily_scores.player_name END,
           score = MAX(aow2d_daily_scores.score, excluded.score),
           stars = CASE WHEN excluded.score > aow2d_daily_scores.score THEN excluded.stars ELSE aow2d_daily_scores.stars END,
           commander = CASE WHEN excluded.score > aow2d_daily_scores.score THEN excluded.commander ELSE aow2d_daily_scores.commander END,
           time_sec = CASE WHEN excluded.score > aow2d_daily_scores.score THEN excluded.time_sec ELSE aow2d_daily_scores.time_sec END,
           updated_at = CASE WHEN excluded.score > aow2d_daily_scores.score THEN excluded.updated_at ELSE aow2d_daily_scores.updated_at END`
      )
      .bind(dateKey, name, nameLower, score, stars, commander, timeSec, now)
      .run();

    const entries = await fetchTop10(db, dateKey);
    return json({ dateKey, entries });
  } catch (err) {
    return serverError(err);
  }
}
