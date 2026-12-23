export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<{ success: boolean; meta?: { last_row_id?: number; changes?: number } }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Env {
  ANALYTICS_DB: D1Database;
  /** Rahasia di Cloudflare Pages; di komputer sendiri diisi lewat .dev.vars. */
  ADMIN_PASSWORD?: string;
}

export interface EventContext {
  request: Request;
  env: Env;
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

export function cleanStr(val: unknown, max = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hmac(secret: string, text: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}

/** Membandingkan tanpa membocorkan posisi karakter yang berbeda lewat waktu jawab. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/* ---------- Login pengelola ---------- */

const COOKIE = 'wi_admin';
const SESSION_SECONDS = 7 * 86400;
const MIN_PASSWORD = 12;

/** Tanpa password yang cukup panjang, dasbor tetap terkunci. */
export function adminSecret(env: Env): string | null {
  const pw = env.ADMIN_PASSWORD ?? '';
  return pw.length >= MIN_PASSWORD ? pw : null;
}

export async function passwordMatches(secret: string, input: string): Promise<boolean> {
  return sameText(await hmac(secret, `pw:${input}`), await hmac(secret, `pw:${secret}`));
}

const cookie = (request: Request, value: string, maxAge: number) =>
  `${COOKIE}=${value}; Path=/api; Max-Age=${maxAge}; HttpOnly; SameSite=Strict` +
  (new URL(request.url).protocol === 'https:' ? '; Secure' : '');

export async function sessionCookie(request: Request, secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return cookie(request, `${exp}.${await hmac(secret, `sesi:${exp}`)}`, SESSION_SECONDS);
}

export const clearedCookie = (request: Request) => cookie(request, '', 0);

export async function isAdmin({ request, env }: EventContext): Promise<boolean> {
  const secret = adminSecret(env);
  if (!secret) return false;
  const raw = (request.headers.get('Cookie') ?? '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`));
  const [exp, sig] = (raw?.slice(COOKIE.length + 1) ?? '').split('.');
  if (!exp || !sig || !(Number(exp) > Date.now() / 1000)) return false;
  return sameText(sig, await hmac(secret, `sesi:${exp}`));
}

export const needLogin = () => json({ ok: false, error: 'Perlu login pengelola' }, 401);

/* ---------- Pembatas kiriman ---------- */

/** Alamat IP hanya disimpan sebagai hash dan dihapus setelah satu jam. */
async function ipKey(request: Request, env: Env, bucket: string): Promise<string> {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'lokal';
  return `${bucket}:${await hmac(env.ADMIN_PASSWORD || 'warungindie', ip)}`;
}

async function ensureRateTable(db: D1Database) {
  await db
    .prepare(`CREATE TABLE IF NOT EXISTS rate_events (bucket TEXT NOT NULL, ts INTEGER NOT NULL)`)
    .run();
}

export async function isLimited(
  { request, env }: EventContext,
  bucket: string,
  max: number,
  windowMinutes: number
): Promise<boolean> {
  const db = env.ANALYTICS_DB;
  await ensureRateTable(db);
  const row = await db
    .prepare(`SELECT COUNT(*) AS n FROM rate_events WHERE bucket = ? AND ts > ?`)
    .bind(await ipKey(request, env, bucket), Date.now() - windowMinutes * 60_000)
    .first<{ n: number }>();
  return Number(row?.n ?? 0) >= max;
}

export async function countHit({ request, env }: EventContext, bucket: string) {
  const db = env.ANALYTICS_DB;
  await ensureRateTable(db);
  await db.prepare(`DELETE FROM rate_events WHERE ts < ?`).bind(Date.now() - 3600_000).run();
  await db
    .prepare(`INSERT INTO rate_events (bucket, ts) VALUES (?, ?)`)
    .bind(await ipKey(request, env, bucket), Date.now())
    .run();
}

/* ---------- Catatan kunjungan ---------- */

let eventsReady = false;

export async function ensureEvents(db: D1Database) {
  if (eventsReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS analytics_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts INTEGER NOT NULL,
        day TEXT NOT NULL,
        visitor_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        page TEXT DEFAULT '',
        game_id TEXT DEFAULT '',
        device TEXT DEFAULT 'desktop',
        country TEXT DEFAULT 'ID',
        city TEXT DEFAULT '',
        referrer TEXT DEFAULT 'Direct',
        value_num INTEGER DEFAULT 0
      )`
    )
    .run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_events_ts ON analytics_events(ts)`).run();
  eventsReady = true;
}

/* ---------- Komentar pemain ---------- */

let reviewsReady = false;

export async function ensureReviews(db: D1Database) {
  if (reviewsReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS game_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL,
        author TEXT NOT NULL,
        recommended INTEGER NOT NULL DEFAULT 1,
        playtime_minutes INTEGER NOT NULL DEFAULT 0,
        content TEXT NOT NULL,
        helpful_count INTEGER NOT NULL DEFAULT 0,
        funny_count INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`
    )
    .run();
  const cols = await db.prepare(`PRAGMA table_info(game_reviews)`).all<{ name: string }>();
  if (!cols.results.some((c) => c.name === 'hidden')) {
    await db
      .prepare(`ALTER TABLE game_reviews ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0`)
      .run()
      .catch((err) => {
        // Permintaan lain bisa menambahkannya lebih dulu.
        if (!/duplicate column/i.test(String(err))) throw err;
      });
  }
  reviewsReady = true;
}

/** recommended: 1 = ya, 0 = tidak, -1 = komentar tanpa penilaian. */
export const REVIEW_COLUMNS = `id, game_id AS gameId, author, recommended, playtime_minutes AS playtimeMinutes,
  content, helpful_count AS helpfulCount, funny_count AS funnyCount, created_at AS createdAt, hidden`;

export function toReview(r: Record<string, unknown>) {
  const rec = Number(r.recommended);
  return {
    id: `d1-${r.id}`,
    dbId: Number(r.id),
    gameId: String(r.gameId),
    author: String(r.author),
    recommended: rec === -1 ? null : rec === 1,
    playtimeMinutes: Number(r.playtimeMinutes || 0),
    content: String(r.content),
    helpfulCount: Number(r.helpfulCount || 0),
    funnyCount: Number(r.funnyCount || 0),
    createdAt: Number(r.createdAt || 0),
  };
}

export function serverError(err: unknown) {
  console.error(err);
  return json({ ok: false, error: 'Server sedang bermasalah. Coba lagi sebentar.' }, 500);
}
