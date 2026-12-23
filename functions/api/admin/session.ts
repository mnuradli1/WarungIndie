import {
  adminSecret,
  clearedCookie,
  countHit,
  isAdmin,
  isLimited,
  json,
  passwordMatches,
  readBody,
  serverError,
  sessionCookie,
  type EventContext,
} from '../../_lib/server';

export async function onRequestGet(context: EventContext) {
  return json({
    ok: true,
    loggedIn: await isAdmin(context),
    configured: Boolean(adminSecret(context.env)),
  });
}

export async function onRequestPost(context: EventContext) {
  try {
    const secret = adminSecret(context.env);
    if (!secret) return json({ ok: false, error: 'Password dasbor belum diatur.' }, 503);
    if (await isLimited(context, 'login', 5, 15)) {
      return json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' }, 429);
    }
    const { password } = await readBody(context.request);
    if (typeof password !== 'string' || !(await passwordMatches(secret, password))) {
      await countHit(context, 'login');
      return json({ ok: false, error: 'Password salah.' }, 401);
    }
    return json({ ok: true }, 200, { 'Set-Cookie': await sessionCookie(context.request, secret) });
  } catch (err) {
    return serverError(err);
  }
}

export async function onRequestDelete(context: EventContext) {
  return json({ ok: true }, 200, { 'Set-Cookie': clearedCookie(context.request) });
}
