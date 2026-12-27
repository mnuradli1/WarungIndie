import { json, serverError, type EventContext } from '../../_lib/server';
import { clearUserCookie, ensureAuthTables, revokeCurrentSession } from '../../_lib/auth';

export async function onRequestPost(context: EventContext) {
  try {
    const db = context.env.ANALYTICS_DB;
    await ensureAuthTables(db);
    await revokeCurrentSession(context.request, db);
    return json({ ok: true }, 200, { 'Set-Cookie': clearUserCookie(context.request) });
  } catch (err) {
    return serverError(err);
  }
}
