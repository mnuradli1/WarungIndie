import { cleanStr, type D1Database } from './server';

export const MAX_GAME_SAVE_BYTES = 32_768;

let trackingTablesReady = false;

export async function ensureGameTrackingTables(db: D1Database): Promise<void> {
  if (trackingTablesReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS game_cloud_saves (
        user_id INTEGER NOT NULL,
        game_slug TEXT NOT NULL,
        save_json TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, game_slug)
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS game_play_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        game_slug TEXT NOT NULL,
        mode TEXT NOT NULL,
        era_index INTEGER NOT NULL DEFAULT 0,
        victory INTEGER NOT NULL DEFAULT 0,
        duration_sec INTEGER NOT NULL DEFAULT 0,
        score INTEGER NOT NULL DEFAULT 0,
        kills INTEGER NOT NULL DEFAULT 0,
        difficulty TEXT NOT NULL DEFAULT 'normal',
        played_at INTEGER NOT NULL
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_game_play_events_user_time
       ON game_play_events(user_id, played_at DESC)`
    )
    .run();
  trackingTablesReady = true;
}

export function sanitizeGameSlug(raw: unknown): string {
  const s = cleanStr(raw, 64).toLowerCase();
  return /^[a-z0-9-]{2,64}$/.test(s) ? s : '';
}

export function sanitizeMode(raw: unknown): string {
  const s = cleanStr(raw, 32).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return s || 'standard';
}

export function sanitizeDifficulty(raw: unknown): string {
  const s = cleanStr(raw, 24).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return s || 'normal';
}

export function clampInt(raw: unknown, min: number, max: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
