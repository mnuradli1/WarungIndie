import { ensureEvents, json, serverError, type EventContext } from '../_lib/server';

/** Angka publik per game selama 7 hari, untuk halaman game. Statistik lengkap hanya di dasbor. */
export async function onRequestGet(context: EventContext) {
  try {
    await ensureEvents(context.env.ANALYTICS_DB);
    const res = await context.env.ANALYTICS_DB.prepare(
      `SELECT game_id AS gameId,
         SUM(CASE WHEN event_type = 'view_game' THEN 1 ELSE 0 END) AS views,
         SUM(CASE WHEN event_type = 'play_web' THEN 1 ELSE 0 END) AS plays,
         SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS playtimeSeconds
       FROM analytics_events WHERE ts >= ? AND game_id != '' GROUP BY game_id LIMIT 100`
    )
      .bind(Date.now() - 7 * 86400_000)
      .all();
    return json({ ok: true, games: res.results });
  } catch (err) {
    return serverError(err);
  }
}
