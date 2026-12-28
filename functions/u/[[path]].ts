interface AssetsBinding {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface ProfilePageContext {
  request: Request;
  env?: {
    ASSETS?: AssetsBinding;
  };
  params?: {
    path?: string | string[];
  };
  next: () => Promise<Response>;
}

const escHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function extractUsername(pathname: string, pathParam?: string | string[]): string {
  let raw = '';
  if (Array.isArray(pathParam) && typeof pathParam[0] === 'string' && pathParam[0]) {
    raw = pathParam[0];
  } else if (typeof pathParam === 'string' && pathParam) {
    raw = pathParam.split('/')[0] ?? '';
  } else {
    const match = pathname.match(/^\/u\/([^/]+)/);
    raw = match?.[1] ?? '';
  }

  if (!raw) return '';
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return '';
  }

  const cleaned = decoded.trim();
  if (!/^[a-zA-Z0-9._-]{3,24}$/.test(cleaned) || cleaned.includes('..')) {
    return '';
  }
  return cleaned;
}

async function fetchSpaIndex(context: ProfilePageContext, origin: string): Promise<Response> {
  const assets = context.env?.ASSETS;
  if (assets) {
    const rootRes = await assets.fetch(
      new Request(new URL('/', origin).toString(), {
        method: 'GET',
        headers: { Accept: 'text/html' },
      })
    );
    if (rootRes.ok) return rootRes;

    const indexRes = await assets.fetch(
      new Request(new URL('/index.html', origin).toString(), {
        method: 'GET',
        headers: { Accept: 'text/html' },
      })
    );
    if (indexRes.ok) return indexRes;
  }
  return context.next();
}

/**
 * Menyajikan SPA WarungIndie dengan HTTP 200 untuk tautan profil publik /u/<username>/
 * sekaligus menulis ulang <title> dan Open Graph agar pratinjau tautan langsung menampilkan @username.
 */
export async function onRequestGet(context: ProfilePageContext): Promise<Response> {
  const url = new URL(context.request.url);
  const res = await fetchSpaIndex(context, url.origin);
  const contentType = res.headers.get('content-type') || '';

  if (!res.ok || !contentType.includes('text/html')) {
    return res;
  }

  const username = extractUsername(url.pathname, context.params?.path);
  const titleText = username ? `Profil @${username} | WarungIndie` : 'Profil Pemain | WarungIndie';
  const descText = username
    ? `Lihat etalase pencapaian, game favorit, rekor papan skor, dan riwayat main @${username} di WarungIndie. Tantang rekornya langsung gratis di browser!`
    : 'Jelajahi profil pemain, etalase pencapaian, dan rekor papan skor game indie Indonesia gratis di browser di WarungIndie.';

  const canonicalUrl = username
    ? `https://warungindie.com/u/${encodeURIComponent(username.toLowerCase())}/`
    : 'https://warungindie.com/';

  const safeTitle = escHtml(titleText);
  const safeDesc = escHtml(descText);
  const safeUrl = escHtml(canonicalUrl);

  const html = await res.text();
  const rewritten = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeDesc}"`
    )
    .replace(
      /(<link\s+rel="canonical"\s+href=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeUrl}"`
    )
    .replace(
      /(<meta\s+property="og:url"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeUrl}"`
    )
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeTitle}"`
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeDesc}"`
    )
    .replace(
      /(<meta\s+name="twitter:title"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeTitle}"`
    )
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[^"]*"/i,
      (_, prefix) => `${prefix}${safeDesc}"`
    );

  const headers = new Headers(res.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.delete('content-length');

  return new Response(rewritten, {
    status: 200,
    headers,
  });
}
