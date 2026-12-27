import { ensureEvents, json, serverError, type EventContext } from '../_lib/server';

/** Angka publik per game selama 7 hari + jumlah pemain aktif 10 menit terakhir. Statistik lengkap hanya di dasbor. */
export async function onRequestGet(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    await ensureEvents(db);
    const now = Date.now();
    const [res, onlineRow] = await Promise.all([
      db
        .prepare(
          `SELECT game_id AS gameId,
             SUM(CASE WHEN event_type = 'view_game' THEN 1 ELSE 0 END) AS views,
             SUM(CASE WHEN event_type = 'play_web' THEN 1 ELSE 0 END) AS plays,
             SUM(CASE WHEN event_type = 'playtime' THEN value_num ELSE 0 END) AS playtimeSeconds
           FROM analytics_events WHERE ts >= ? AND game_id != '' GROUP BY game_id LIMIT 100`
        )
        .bind(now - 7 * 86400_000)
        .all(),
      db
        .prepare(`SELECT COUNT(DISTINCT visitor_id) AS n FROM analytics_events WHERE ts >= ?`)
        .bind(now - 10 * 60_000)
        .first<{ n: number }>(),
    ]);
    return json({
      ok: true,
      onlineNow: Number(onlineRow?.n ?? 0),
      games: res.results,
    });
  } catch (err) {
    return serverError(err);
  }
}
