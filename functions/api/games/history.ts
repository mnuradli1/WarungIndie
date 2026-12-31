import { json, serverError, type EventContext } from '../../_lib/server';
import { getAuthenticatedUser } from '../../_lib/auth';
import { ensureGameTrackingTables } from '../../_lib/gameTracking';

export async function onRequestGet(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) {
      return json({ ok: false, authenticated: false, error: 'Perlu login akun WarungIndie.' }, 401);
    }

    const db = context.env.ANALYTICS_DB;
    await ensureGameTrackingTables(db);

    const [recentRes, summaryRes] = await Promise.all([
      db
        .prepare(
          `SELECT id, game_slug AS gameSlug, mode, era_index AS eraIndex,
                  victory, duration_sec AS durationSec, score, kills,
                  difficulty, played_at AS playedAt
           FROM game_play_events
           WHERE user_id = ?
           ORDER BY played_at DESC
           LIMIT 25`
        )
        .bind(user.id)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          `SELECT game_slug AS gameSlug,
                  COUNT(*) AS totalPlays,
                  SUM(victory) AS wins,
                  MAX(score) AS bestScore,
                  SUM(duration_sec) AS totalDurationSec,
                  MAX(played_at) AS lastPlayedAt
           FROM game_play_events
           WHERE user_id = ?
           GROUP BY game_slug
           ORDER BY lastPlayedAt DESC`
        )
        .bind(user.id)
        .all<Record<string, unknown>>(),
    ]);

    const recent = recentRes.results.map((r) => ({
      id: Number(r.id),
      gameSlug: String(r.gameSlug),
      mode: String(r.mode || 'standard'),
      eraIndex: Number(r.eraIndex || 0),
      victory: Number(r.victory || 0) === 1,
      durationSec: Number(r.durationSec || 0),
      score: Number(r.score || 0),
      kills: Number(r.kills || 0),
      difficulty: String(r.difficulty || 'normal'),
      playedAt: Number(r.playedAt || 0),
    }));

    const summary = summaryRes.results.map((r) => ({
      gameSlug: String(r.gameSlug),
      totalPlays: Number(r.totalPlays || 0),
      wins: Number(r.wins || 0),
      bestScore: Number(r.bestScore || 0),
      totalDurationSec: Number(r.totalDurationSec || 0),
      lastPlayedAt: Number(r.lastPlayedAt || 0),
    }));

    return json({ ok: true, recent, summary });
  } catch (err) {
    return serverError(err);
  }
}
