import { type D1Database, type EventContext } from './server';

export const USER_COOKIE = 'wi_user';
const SESSION_SECONDS = 30 * 86400; // 30 hari
const PBKDF2_ITERATIONS = 100_000;
export const MAX_CLOUD_SAVE_BYTES = 250_000;

export const AVATAR_EMOJIS = [
  '🕯️',
  '🔦',
  '👻',
  '📻',
  '📹',
  '🦉',
  '🗝️',
  '🌙',
  '☕',
  '🎭',
  '🐈‍⬛',
  '📼',
] as const;

const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'root',
  'system',
  'warungindie',
  'mod',
  'moderator',
  'staff',
  'support',
  'api',
]);

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  displayName: string;
  avatarEmoji: string;
  createdAt: number;
}

let authTablesReady = false;

export async function ensureAuthTables(db: D1Database) {
  if (authTablesReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        username_lower TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        avatar_emoji TEXT NOT NULL DEFAULT '🕯️',
        created_at INTEGER NOT NULL,
        last_login_at INTEGER NOT NULL
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS user_sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )`
    )
    .run();
  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id)`)
    .run();
  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_user_sessions_exp ON user_sessions(expires_at)`)
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS user_saves (
        user_id INTEGER PRIMARY KEY,
        payload TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )`
    )
    .run();
  authTablesReady = true;
}

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string): Uint8Array => {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
};

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

async function pbkdf2Hex(password: string, salt: Uint8Array, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await pbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${derived}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 100_000) return false;
  if (!saltHex || saltHex.length !== 32 || !expectedHex || expectedHex.length !== 64) return false;
  try {
    const actual = await pbkdf2Hex(password, fromHex(saltHex), iterations);
    return sameText(actual, expectedHex);
  } catch {
    return false;
  }
}

export function validateUsername(raw: string): string | null {
  const u = raw.trim();
  if (!/^[a-zA-Z0-9._-]{3,24}$/.test(u)) {
    return 'Username harus 3–24 karakter (huruf, angka, titik, garis bawah, atau strip).';
  }
  if (RESERVED_USERNAMES.has(u.toLowerCase())) {
    return 'Username tersebut tidak dapat digunakan.';
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const e = raw.trim().toLowerCase();
  if (e.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) {
    return 'Format email tidak valid.';
  }
  return null;
}

export function validatePassword(raw: string): string | null {
  if (raw.length < 8) return 'Kata sandi minimal 8 karakter.';
  if (raw.length > 128) return 'Kata sandi terlalu panjang (maksimal 128 karakter).';
  return null;
}

export function sanitizeEmoji(raw: unknown): string {
  if (typeof raw === 'string' && (AVATAR_EMOJIS as readonly string[]).includes(raw)) {
    return raw;
  }
  return '🕯️';
}

export function toPublicUser(row: Record<string, unknown>): PublicUser {
  return {
    id: Number(row.id),
    username: String(row.username),
    email: String(row.email),
    displayName: String(row.displayName ?? row.display_name ?? row.username),
    avatarEmoji: String(row.avatarEmoji ?? row.avatar_emoji ?? '🕯️'),
    createdAt: Number(row.createdAt ?? row.created_at ?? 0),
  };
}

function makeUserCookie(request: Request, value: string, maxAge: number): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${USER_COOKIE}=${value}; Path=/api; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
}

export function clearUserCookie(request: Request): string {
  return makeUserCookie(request, '', 0);
}

export function readUserCookieToken(request: Request): string | null {
  const raw = (request.headers.get('Cookie') ?? '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${USER_COOKIE}=`));
  const token = raw?.slice(USER_COOKIE.length + 1).trim() ?? '';
  return token.length === 64 ? token : null;
}

export async function createUserSession(
  request: Request,
  db: D1Database,
  userId: number
): Promise<string> {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const expiresAt = now + SESSION_SECONDS * 1000;

  // Bersihkan sesi kedaluwarsa secara berkala
  await db.prepare(`DELETE FROM user_sessions WHERE expires_at < ?`).bind(now).run();
  await db
    .prepare(
      `INSERT INTO user_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`
    )
    .bind(tokenHash, userId, expiresAt, now)
    .run();

  return makeUserCookie(request, token, SESSION_SECONDS);
}

export async function revokeCurrentSession(request: Request, db: D1Database): Promise<void> {
  const token = readUserCookieToken(request);
  if (!token) return;
  const tokenHash = await sha256Hex(token);
  await db.prepare(`DELETE FROM user_sessions WHERE token_hash = ?`).bind(tokenHash).run();
}

export async function revokeOtherUserSessions(
  request: Request,
  db: D1Database,
  userId: number
): Promise<void> {
  const token = readUserCookieToken(request);
  if (!token) {
    await db.prepare(`DELETE FROM user_sessions WHERE user_id = ?`).bind(userId).run();
    return;
  }
  const tokenHash = await sha256Hex(token);
  await db
    .prepare(`DELETE FROM user_sessions WHERE user_id = ? AND token_hash != ?`)
    .bind(userId, tokenHash)
    .run();
}

export async function getAuthenticatedUser(context: EventContext): Promise<PublicUser | null> {
  const token = readUserCookieToken(context.request);
  if (!token) return null;
  const db = context.env.ANALYTICS_DB;
  await ensureAuthTables(db);
  const tokenHash = await sha256Hex(token);
  const row = await db
    .prepare(
      `SELECT u.id, u.username, u.email, u.display_name AS displayName,
              u.avatar_emoji AS avatarEmoji, u.created_at AS createdAt,
              s.expires_at AS expiresAt
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
       LIMIT 1`
    )
    .bind(tokenHash)
    .first<Record<string, unknown>>();

  if (!row) return null;
  if (Number(row.expiresAt || 0) <= Date.now()) {
    await db.prepare(`DELETE FROM user_sessions WHERE token_hash = ?`).bind(tokenHash).run();
    return null;
  }
  return toPublicUser(row);
}

export function isValidCloudSavePayload(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_CLOUD_SAVE_BYTES) {
    return false;
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Boolean(parsed && typeof parsed === 'object' && parsed.v === 1);
  } catch {
    return false;
  }
}
