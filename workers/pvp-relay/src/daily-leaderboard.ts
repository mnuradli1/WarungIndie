/**
 * Cloudflare Worker Handler for Age of War: Chronicles Leaderboards:
 * - Daily War Top-10 (`?date=YYYY-MM-DD`, KV key `daily:YYYY-MM-DD`)
 * - Global Boss Rush Speedruns (`?board=boss_rush`, KV key `global:boss_rush`)
 * - Global Endless Survival (`?board=endless`, KV key `global:endless`)
 * Mount at `/api/daily-leaderboard` on warungindie.com with KV namespace binding `DAILY_LB_KV`.
 */
export interface DailyLeaderboardEnv {
  DAILY_LB_KV: KVNamespace;
}

interface DailyScoreEntry {
  name: string;
  score: number;
  stars: number;
  commander: string;
  timeSec: number;
  updatedAt: number;
}

type GlobalBoardKind = 'boss_rush' | 'endless';

interface GlobalBoardEntry {
  name: string;
  commander: string;
  difficulty: string;
  timeSec: number;
  wave?: number;
  stars?: number;
  updatedAt: number;
}

const VALID_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function parseEntries<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function isGlobalBoard(val: string | null): val is GlobalBoardKind {
  return val === 'boss_rush' || val === 'endless';
}

function difficultyRank(diff: string): number {
  const d = diff.toLowerCase();
  if (d === 'insane') return 3;
  if (d === 'hard') return 2;
  if (d === 'normal') return 1;
  return 0;
}

function compareGlobalEntries(board: GlobalBoardKind, a: GlobalBoardEntry, b: GlobalBoardEntry): number {
  if (board === 'boss_rush') {
    const dDiff = difficultyRank(b.difficulty) - difficultyRank(a.difficulty);
    if (dDiff !== 0) return dDiff;
    return a.timeSec - b.timeSec;
  }
  const wDiff = (b.wave ?? 0) - (a.wave ?? 0);
  if (wDiff !== 0) return wDiff;
  return b.timeSec - a.timeSec;
}

function isBetterGlobalRun(board: GlobalBoardKind, candidate: GlobalBoardEntry, existing: GlobalBoardEntry): boolean {
  return compareGlobalEntries(board, candidate, existing) < 0;
}

export async function handleDailyLeaderboardRequest(
  request: Request,
  env: DailyLeaderboardEnv
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);

  if (url.pathname === '/api/daily-leaderboard/health') {
    return json({ ok: true, service: 'warungindie-pvp', game: 'age-of-war-2d', kvBound: Boolean(env.DAILY_LB_KV) });
  }

  if (request.method === 'GET') {
    const board = url.searchParams.get('board');
    if (board !== null) {
      if (!isGlobalBoard(board)) return json({ error: 'Invalid board' }, 400);
      const entries = parseEntries<GlobalBoardEntry>(await env.DAILY_LB_KV.get(`global:${board}`));
      entries.sort((a, b) => compareGlobalEntries(board, a, b));
      return json({ board, entries: entries.slice(0, 10) });
    }

    const dateKey = url.searchParams.get('date') || '';
    if (!VALID_DATE_RE.test(dateKey)) return json({ error: 'Invalid date' }, 400);
    const entries = parseEntries<DailyScoreEntry>(await env.DAILY_LB_KV.get(`daily:${dateKey}`));
    return json({ dateKey, entries });
  }

  if (request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return json({ error: 'Invalid JSON' }, 400);
    }

    // Global Speedrun / Endless Board POST
    if (body.board !== undefined) {
      const board = String(body.board || '');
      if (!isGlobalBoard(board)) return json({ error: 'Invalid board' }, 400);

      const name =
        String(body.name || 'WARLORD')
          .replace(/[^\w\s-]/g, '')
          .trim()
          .slice(0, 16) || 'WARLORD';
      const commander = String(body.commander || 'iron_bastion').slice(0, 24);
      const rawDiff = String(body.difficulty || 'normal').toLowerCase();
      const difficulty = rawDiff === 'insane' || rawDiff === 'hard' || rawDiff === 'normal' ? rawDiff : 'normal';
      const timeSec = Math.max(10, Math.min(7200, Math.round(Number(body.timeSec) || 120)));
      const wave =
        board === 'endless' ? Math.max(1, Math.min(999, Math.round(Number(body.wave) || 1))) : undefined;
      const stars =
        body.stars !== undefined ? Math.max(1, Math.min(3, Math.round(Number(body.stars) || 1))) : undefined;

      const candidate: GlobalBoardEntry = {
        name,
        commander,
        difficulty,
        timeSec,
        ...(wave !== undefined ? { wave } : {}),
        ...(stars !== undefined ? { stars } : {}),
        updatedAt: Date.now(),
      };

      const key = `global:${board}`;
      const entries = parseEntries<GlobalBoardEntry>(await env.DAILY_LB_KV.get(key));

      const existingIdx = entries.findIndex((e) => e.name.toLowerCase() === name.toLowerCase());
      if (existingIdx >= 0) {
        if (isBetterGlobalRun(board, candidate, entries[existingIdx])) {
          entries[existingIdx] = candidate;
        }
      } else {
        entries.push(candidate);
      }

      entries.sort((a, b) => compareGlobalEntries(board, a, b));
      const top10 = entries.slice(0, 10);

      await env.DAILY_LB_KV.put(key, JSON.stringify(top10));
      console.log(JSON.stringify({ event: 'global_lb_submit', board, difficulty, timeSec, wave, count: top10.length }));
      return json({ board, entries: top10 });
    }

    // Legacy Daily War Board POST (100% backward compatible)
    const dateKey = String(body.dateKey || '');
    if (!VALID_DATE_RE.test(dateKey)) return json({ error: 'Invalid dateKey' }, 400);

    const name =
      String(body.name || 'WARLORD')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .slice(0, 16) || 'WARLORD';
    const score = Math.max(0, Math.min(35000, Math.round(Number(body.score) || 0)));
    const stars = Math.max(1, Math.min(3, Math.round(Number(body.stars) || 1)));
    const commander = String(body.commander || 'iron_bastion').slice(0, 24);
    const timeSec = Math.max(10, Math.min(3600, Math.round(Number(body.timeSec) || 120)));

    const key = `daily:${dateKey}`;
    const entries = parseEntries<DailyScoreEntry>(await env.DAILY_LB_KV.get(key));

    const existing = entries.find((e) => e.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (score > existing.score) {
        existing.score = score;
        existing.stars = stars;
        existing.commander = commander;
        existing.timeSec = timeSec;
        existing.updatedAt = Date.now();
      }
    } else {
      entries.push({ name, score, stars, commander, timeSec, updatedAt: Date.now() });
    }

    entries.sort((a, b) => b.score - a.score || a.timeSec - b.timeSec);
    const top10 = entries.slice(0, 10);

    // Auto-expire daily keys after 14 days to keep KV clean
    await env.DAILY_LB_KV.put(key, JSON.stringify(top10), { expirationTtl: 14 * 86400 });
    console.log(JSON.stringify({ event: 'daily_lb_submit', dateKey, score, count: top10.length }));
    return json({ dateKey, entries: top10 });
  }

  return json({ error: 'Method not allowed' }, 405);
}
