interface PagesContext {
  request: Request;
  next: () => Promise<Response>;
}

const escHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function titleFromSlug(pathname: string): string {
  const m = pathname.match(/^\/g\/([^/]+)/);
  if (!m) return 'WarungIndie';
  return m[1]
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function cleanParam(val: string | null, max: number): string {
  if (!val) return '';
  return val.replace(/[\r\n<>"]/g, '').trim().slice(0, max);
}

/**
 * Menulis ulang tag <title> dan Open Graph saat tautan tantangan (?tantang=Nama&menit=12)
 * dibagikan ke WhatsApp, Discord, atau X agar kartu pratinjau langsung menyebut nama penantang.
 */
export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const challenger = cleanParam(url.searchParams.get('tantang'), 30);
  const minsRaw = Number(url.searchParams.get('menit'));
  const mins = Number.isFinite(minsRaw) ? Math.max(0, Math.min(240, Math.floor(minsRaw))) : 0;

  if (!challenger && !mins) {
    return context.next();
  }

  const res = await context.next();
  const contentType = res.headers.get('content-type') || '';
  if (!res.ok || !contentType.includes('text/html')) {
    return res;
  }

  const html = await res.text();
  const ogMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i);
  const rawTitle = ogMatch?.[1]?.split(':')[0]?.trim() || titleFromSlug(url.pathname);
  const who = challenger || 'Temanmu';

  const dareTitle = escHtml(
    mins > 0
      ? `${who} menantangmu bertahan ${mins} menit di ${rawTitle}! | WarungIndie`
      : `${who} menantangmu menamatkan ${rawTitle}! | WarungIndie`
  );

  const dareDesc = escHtml(
    mins > 0
      ? `Berani lebih lama dari ${who} (${mins} menit)? Terima tantangannya dan mainkan ${rawTitle} langsung gratis di browser tanpa install!`
      : `${who} menantang nyalimu di ${rawTitle}. Mainkan langsung gratis di browser tanpa install di WarungIndie!`
  );

  const safeUrl = escHtml(url.toString());

  const rewritten = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${dareTitle}</title>`)
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${dareTitle}"`
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${dareDesc}"`
    )
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${dareDesc}"`
    )
    .replace(
      /(<meta\s+property="og:url"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeUrl}"`
    );

  const headers = new Headers(res.headers);
  headers.set('Cache-Control', 'no-store');
  headers.delete('content-length');
  return new Response(rewritten, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}
