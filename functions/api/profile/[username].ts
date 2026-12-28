import {
  REVIEW_COLUMNS,
  ensureReviews,
  json,
  serverError,
  toReview,
  type D1Database,
  type EventContext,
} from '../../_lib/server';
import { ensureAuthTables } from '../../_lib/auth';

interface ProfileContext extends EventContext {
  params?: {
    username?: string | string[];
  };
}

interface PublicPlayedGame {
  gameId: string;
  playtimeSeconds: number;
  lastPlayedAt?: string;
}

interface ParsedShowcase {
  pinnedGames: string[];
  unlockedAchievementIds: string[];
  unlockedAchievements: Record<string, string>;
  unlockedAchievementsCount: number;
  recentGames: PublicPlayedGame[];
  totalPlaytimeSeconds: number;
  playedCount: number;
  streakCurrent: number;
  streakBest: number;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

let scoresReady = false;

async function ensureScores(db: D1Database) {
  if (scoresReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS game_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL,
        player_name TEXT NOT NULL,
        playtime_seconds INTEGER NOT NULL DEFAULT 0,
        achievements_count INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_scores_game ON game_scores(game_id, achievements_count DESC, playtime_seconds DESC)`
    )
    .run();
  scoresReady = true;
}

function parseJsonObject(val: unknown): Record<string, unknown> | null {
  if (!val) return null;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val) as unknown;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  if (typeof val === 'object' && !Array.isArray(val)) {
    return val as Record<string, unknown>;
  }
  return null;
}

function getWibDayKey(now = Date.now()): string {
  return new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
}

function daysBetween(dayA: string, dayB: string): number {
  const a = Date.parse(`${dayA}T00:00:00Z`);
  const b = Date.parse(`${dayB}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86400_000);
}

function emptyShowcase(): ParsedShowcase {
  return {
    pinnedGames: [],
    unlockedAchievementIds: [],
    unlockedAchievements: {},
    unlockedAchievementsCount: 0,
    recentGames: [],
    totalPlaytimeSeconds: 0,
    playedCount: 0,
    streakCurrent: 0,
    streakBest: 0,
  };
}

/**
 * Mengurai bundel Cloud Save secara aman di server dan hanya mengekstrak data etalase publik.
 * Data sensitif atau simpanan lokal game mentah tidak pernah dikembalikan.
 */
function parsePublicShowcase(rawPayload: string | null | undefined): ParsedShowcase {
  const bundle = parseJsonObject(rawPayload);
  if (!bundle) return emptyShowcase();

  const store = parseJsonObject(bundle.store);
  const streak = parseJsonObject(bundle.streak);

  // 1. Pinned favorite games (maks 6)
  const pinnedSet = new Set<string>();
  if (Array.isArray(store?.pinnedGames)) {
    for (const item of store.pinnedGames) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().slice(0, 80);
      if (clean && !pinnedSet.has(clean)) {
        pinnedSet.add(clean);
        if (pinnedSet.size >= 6) break;
      }
    }
  }
  const pinnedGames = Array.from(pinnedSet);

  // 2. Unlocked achievements (total count + maks 200 ID & timestamp terbaru)
  const achEntries: Array<[string, string]> = [];
  const rawAch = parseJsonObject(store?.unlockedAchievements);
  if (rawAch) {
    for (const [key, val] of Object.entries(rawAch)) {
      const id = key.trim().slice(0, 80);
      if (!id) continue;
      const ts = typeof val === 'string' ? val.trim().slice(0, 40) : '';
      achEntries.push([id, ts]);
    }
  }
  const unlockedAchievementsCount = achEntries.length;
  achEntries.sort((a, b) => b[1].localeCompare(a[1]));
  const cappedAch = achEntries.slice(0, 200);
  const unlockedAchievementIds = cappedAch.map(([id]) => id);
  const unlockedAchievements: Record<string, string> = {};
  for (const [id, ts] of cappedAch) {
    unlockedAchievements[id] = ts;
  }

  // 3. Played games (playtimeSeconds > 0 atau memiliki lastPlayedAt), urut playtime DESC, maks 24
  const playedMap = new Map<string, PublicPlayedGame>();
  const rawLibrary = parseJsonObject(store?.library);
  if (rawLibrary) {
    for (const [key, rawEntry] of Object.entries(rawLibrary)) {
      const entry = parseJsonObject(rawEntry);
      if (!entry) continue;
      const gameId =
        typeof entry.gameId === 'string' && entry.gameId.trim()
          ? entry.gameId.trim().slice(0, 80)
          : key.trim().slice(0, 80);
      if (!gameId) continue;

      const secsNum = Number(entry.playtimeSeconds);
      const playtimeSeconds = Number.isFinite(secsNum) ? Math.max(0, Math.round(secsNum)) : 0;
      const lastPlayedAt =
        typeof entry.lastPlayedAt === 'string' && entry.lastPlayedAt.trim()
          ? entry.lastPlayedAt.trim().slice(0, 40)
          : undefined;

      if (playtimeSeconds <= 0 && !lastPlayedAt) continue;

      const existing = playedMap.get(gameId);
      if (!existing || playtimeSeconds > existing.playtimeSeconds) {
        playedMap.set(gameId, lastPlayedAt ? { gameId, playtimeSeconds, lastPlayedAt } : { gameId, playtimeSeconds });
      }
    }
  }

  const allPlayed = Array.from(playedMap.values());
  const playedCount = allPlayed.length;
  const totalPlaytimeSeconds = allPlayed.reduce((sum, g) => sum + g.playtimeSeconds, 0);
  allPlayed.sort((a, b) => {
    if (b.playtimeSeconds !== a.playtimeSeconds) return b.playtimeSeconds - a.playtimeSeconds;
    return (b.lastPlayedAt ?? '').localeCompare(a.lastPlayedAt ?? '');
  });
  const recentGames = allPlayed.slice(0, 24);

  // 4. Streak harian
  const rawCurrent = Number(streak?.current);
  const rawBest = Number(streak?.best);
  const safeCurrent = Number.isFinite(rawCurrent) ? Math.max(0, Math.floor(rawCurrent)) : 0;
  const safeBest = Number.isFinite(rawBest) ? Math.max(0, Math.floor(rawBest)) : 0;
  const lastDay = typeof streak?.lastCompletedDay === 'string' ? streak.lastCompletedDay.trim() : '';

  let streakCurrent = safeCurrent;
  if (/^\d{4}-\d{2}-\d{2}$/.test(lastDay)) {
    const gap = daysBetween(lastDay, getWibDayKey());
    streakCurrent = gap <= 1 ? safeCurrent : 0;
  }
  const streakBest = Math.max(safeBest, streakCurrent);

  return {
    pinnedGames,
    unlockedAchievementIds,
    unlockedAchievements,
    unlockedAchievementsCount,
    recentGames,
    totalPlaytimeSeconds,
    playedCount,
    streakCurrent,
    streakBest,
  };
}

function extractRawUsername(context: ProfileContext): string {
  const param = context.params?.username;
  if (typeof param === 'string' && param.length > 0) return param;
  if (Array.isArray(param) && typeof param[0] === 'string' && param[0].length > 0) return param[0];
  const url = new URL(context.request.url);
  const match = url.pathname.match(/^\/api\/profile\/([^/]+)\/?$/);
  return match?.[1] ?? '';
}

export function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      ...CORS_HEADERS,
      'Access-Control-Max-Age': '86400',
    },
  });
}

export async function onRequestGet(context: ProfileContext) {
  try {
    const rawParam = extractRawUsername(context);
    let decoded = rawParam;
    try {
      decoded = decodeURIComponent(rawParam);
    } catch {
      return json({ ok: false, error: 'Profil tidak ditemukan.' }, 404, CORS_HEADERS);
    }

    const usernameLower = decoded.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,24}$/.test(usernameLower) || usernameLower.includes('..')) {
      return json({ ok: false, error: 'Profil tidak ditemukan.' }, 404, CORS_HEADERS);
    }

    const db = context.env.ANALYTICS_DB;
    await Promise.all([ensureAuthTables(db), ensureReviews(db), ensureScores(db)]);

    // Hanya ambil kolom publik yang aman — JANGAN pernah pilih email, password_hash, atau token sesi.
    const userRow = await db
      .prepare(
        `SELECT id, username, display_name AS displayName, avatar_emoji AS avatarEmoji, created_at AS createdAt
         FROM users
         WHERE username_lower = ?
         LIMIT 1`
      )
      .bind(usernameLower)
      .first<{
        id: number;
        username: string;
        displayName: string;
        avatarEmoji: string;
        createdAt: number;
      }>();

    if (!userRow) {
      return json({ ok: false, error: 'Profil tidak ditemukan.' }, 404, CORS_HEADERS);
    }

    const userId = Number(userRow.id);
    const username = String(userRow.username);
    const displayName = String(userRow.displayName || username);
    const avatarEmoji = String(userRow.avatarEmoji || '🕯️');
    const createdAt = Number(userRow.createdAt || 0);

    const [saveRow, scoresRes, reviewsRes] = await Promise.all([
      db
        .prepare(`SELECT payload, updated_at AS updatedAt FROM user_saves WHERE user_id = ? LIMIT 1`)
        .bind(userId)
        .first<{ payload: string; updatedAt: number }>(),
      db
        .prepare(
          `SELECT id, game_id AS gameId, player_name AS playerName,
                  playtime_seconds AS playtimeSeconds,
                  achievements_count AS achievementsCount,
                  created_at AS createdAt
           FROM game_scores
           WHERE LOWER(player_name) = LOWER(?) OR LOWER(player_name) = ?
           ORDER BY achievements_count DESC, playtime_seconds DESC, created_at DESC
           LIMIT 10`
        )
        .bind(displayName, usernameLower)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          `SELECT ${REVIEW_COLUMNS}
           FROM game_reviews
           WHERE hidden = 0 AND (LOWER(author) = LOWER(?) OR LOWER(author) = ?)
           ORDER BY created_at DESC
           LIMIT 6`
        )
        .bind(displayName, usernameLower)
        .all<Record<string, unknown>>(),
    ]);

    const showcase = parsePublicShowcase(saveRow?.payload);
    const cloudUpdatedAt = saveRow?.updatedAt ? Number(saveRow.updatedAt) : null;

    const topScores = (scoresRes.results || []).map((r) => ({
      id: Number(r.id),
      gameId: String(r.gameId),
      playerName: String(r.playerName),
      playtimeSeconds: Number(r.playtimeSeconds || 0),
      achievementsCount: Number(r.achievementsCount || 0),
      createdAt: Number(r.createdAt || 0),
    }));

    const recentReviews = (reviewsRes.results || []).map(toReview);

    return json(
      {
        ok: true,
        profile: {
          username,
          displayName,
          avatarEmoji,
          createdAt,
          cloudUpdatedAt,
          stats: {
            playedCount: showcase.playedCount,
            totalPlaytimeSeconds: showcase.totalPlaytimeSeconds,
            unlockedAchievementsCount: showcase.unlockedAchievementsCount,
            streakCurrent: showcase.streakCurrent,
            streakBest: showcase.streakBest,
          },
          pinnedGames: showcase.pinnedGames,
          unlockedAchievementIds: showcase.unlockedAchievementIds,
          unlockedAchievements: showcase.unlockedAchievements,
          recentGames: showcase.recentGames,
          topScores,
          recentReviews,
        },
      },
      200,
      CORS_HEADERS
    );
  } catch (err) {
    return serverError(err);
  }
}
