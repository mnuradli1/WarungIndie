import { json, serverError, type EventContext } from '../../_lib/server';
import { getAuthenticatedUser } from '../../_lib/auth';

export async function onRequestGet(context: EventContext) {
  try {
    const user = await getAuthenticatedUser(context);
    if (!user) {
      return json({ ok: true, user: null, cloudUpdatedAt: null });
    }
    const saveRow = await context.env.ANALYTICS_DB.prepare(
      `SELECT updated_at AS updatedAt FROM user_saves WHERE user_id = ? LIMIT 1`
    )
      .bind(user.id)
      .first<{ updatedAt: number }>();

    return json({
      ok: true,
      user,
      cloudUpdatedAt: saveRow ? Number(saveRow.updatedAt) : null,
    });
  } catch (err) {
    return serverError(err);
  }
}
