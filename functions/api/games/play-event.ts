import { json, readBody, serverError, type EventContext } from '../../_lib/server';
import { getAuthenticatedUser } from '../../_lib/auth';
import {
  clampInt,
  ensureGameTrackingTables,
  sanitizeDifficulty,
  sanitizeGameSlug,
  sanitizeMode,
} from '../../_lib/gameTracking';

export async function onRequestPost(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) {
      return json({ ok: false, authenticated: false, error: 'Perlu login akun WarungIndie.' }, 401);
    }

    const body = await readBody(context.request);
    const slug = sanitizeGameSlug(body.slug ?? body.gameSlug);
    if (!slug) {
      return json({ ok: false, error: 'Slug game tidak valid.' }, 400);
    }

    const mode = sanitizeMode(body.mode);
    const eraIndex = clampInt(body.eraIndex, 0, 20);
    const victory = body.victory ? 1 : 0;
    const durationSec = clampInt(body.durationSec, 0, 86_400);
    const score = clampInt(body.score, 0, 1_000_000_000);
    const kills = clampInt(body.kills, 0, 1_000_000);
    const difficulty = sanitizeDifficulty(body.difficulty);
    const playedAt = Date.now();

    const db = context.env.ANALYTICS_DB;
    await ensureGameTrackingTables(db);

    await db
      .prepare(
        `INSERT INTO game_play_events
         (user_id, game_slug, mode, era_index, victory, duration_sec, score, kills, difficulty, played_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(user.id, slug, mode, eraIndex, victory, durationSec, score, kills, difficulty, playedAt)
      .run();

    return json({ ok: true, slug, playedAt });
  } catch (err) {
    return serverError(err);
  }
}
