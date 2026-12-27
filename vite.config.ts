import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { PLAYABLE_GAMES, compareByNewest } from './src/data/games.ts';
import { CURATED_COLLECTIONS, matchCatalogFilter, type CuratedCollection } from './src/lib/collections.ts';
import { collectionPageTitle, gamePageTitle, studioPageTitle, urlForPage } from './src/lib/route.ts';
import { getStudios, studioSlug, type StudioProfile } from './src/lib/studios.ts';
import type { Game } from './src/types/game.ts';

const SITE = 'https://warungindie.com';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Sampul & screenshot WebP (/art/kecil, /art/webp, /screenshots/webp) dipakai src/lib/thumb.ts. */
async function makeThumbs(outDir: string) {
  const art = path.join(outDir, 'art');
  const small = path.join(art, 'kecil');
  const artWebp = path.join(art, 'webp');
  const shots = path.join(outDir, 'screenshots');
  const shotsWebp = path.join(shots, 'webp');
  await mkdir(small, { recursive: true });
  await mkdir(artWebp, { recursive: true });
  await mkdir(shotsWebp, { recursive: true });
  const sharp = await import('sharp').then(
    (m) => m.default,
    () => null
  );
  if (!sharp) console.warn('[sampul] sharp belum terpasang (npm install); memakai gambar asli.');
  const covers = (await readdir(art)).filter((f) => f.endsWith('.jpg'));
  await Promise.all(
    covers.flatMap((f) => {
      const src = path.join(art, f);
      const name = f.replace(/\.jpg$/, '.webp');
      return [
        sharp
          ? sharp(src).resize({ width: 560 }).webp({ quality: 74 }).toFile(path.join(small, name))
          : copyFile(src, path.join(small, name)),
        sharp
          ? sharp(src).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(artWebp, name))
          : copyFile(src, path.join(artWebp, name)),
      ];
    })
  );
  const shotFiles = await readdir(shots).then(
    (list) => list.filter((f) => f.endsWith('.jpg')),
    () => []
  );
  await Promise.all(
    shotFiles.map((f) => {
      const src = path.join(shots, f);
      const dest = path.join(shotsWebp, f.replace(/\.jpg$/, '.webp'));
      return sharp
        ? sharp(src).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest)
        : copyFile(src, dest);
    })
  );
}

const BODY_STYLE = 'max-width:1140px;margin:0 auto;padding:24px 16px;line-height:1.6;color:#d8d1c2';
const LINK_STYLE = 'color:#f5b13d';

const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

const gameLink = (g: Game) => `<a style="${LINK_STYLE}" href="${urlForPage(`#game/${g.slug}`)}">${esc(g.title)}</a>`;
const colLink = (c: CuratedCollection) =>
  `<a style="${LINK_STYLE}" href="${urlForPage(`#koleksi/${c.slug}`)}">${esc(c.heading)}</a>`;
const studioLink = (s: StudioProfile) =>
  `<a style="${LINK_STYLE}" href="${urlForPage(`#studio/${s.slug}`)}">${esc(s.name)}</a>`;

/** Isi halaman game untuk mesin pencari; diganti tampilan React begitu skrip jalan. */
const gameBody = (g: Game) => `<div style="${BODY_STYLE}">
<p><a style="${LINK_STYLE}" href="/">WarungIndie</a></p>
<h1 style="font-size:26px;color:#f3ead9">${esc(g.title)}</h1>
<p>${esc(g.shortDescription)}</p>
<img src="${g.coverImage}" alt="${esc(g.title)}" style="width:100%;max-width:720px;aspect-ratio:16/9;object-fit:cover" />
${g.fullDescription.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${g.storySections.map((s) => `<h2 style="color:#f3ead9">${esc(s.heading)}</h2>\n<p>${esc(s.body)}</p>`).join('\n')}
<h2 style="color:#f3ead9">Cara main</h2>
${list(g.rulesOrFeatures.map(esc))}
${list(g.keymaps.map((k) => `${esc(k.key)}: ${esc(k.action)}`))}
<p>${esc(g.deviceNote)}</p>
<h2 style="color:#f3ead9">Game lain</h2>
${list(PLAYABLE_GAMES.filter((x) => x.id !== g.id).map(gameLink))}
</div>`;

const collectionBody = (c: CuratedCollection, items: Game[]) => `<div style="${BODY_STYLE}">
<p><a style="${LINK_STYLE}" href="/">WarungIndie</a></p>
<h1 style="font-size:26px;color:#f3ead9">${esc(c.heading)}</h1>
<p>${esc(c.description)}</p>
${list(items.map((g) => `${gameLink(g)}: ${esc(g.shortDescription)}`))}
<h2 style="color:#f3ead9">Koleksi lainnya</h2>
${list(CURATED_COLLECTIONS.filter((x) => x.slug !== c.slug).map(colLink))}
</div>`;

const studioBody = (s: StudioProfile, items: Game[]) => `<div style="${BODY_STYLE}">
<p><a style="${LINK_STYLE}" href="/">WarungIndie</a></p>
<h1 style="font-size:26px;color:#f3ead9">${esc(s.name)}</h1>
<p>${esc(s.bio)}</p>
${list(items.map((g) => `${gameLink(g)}: ${esc(g.shortDescription)}`))}
</div>`;

const homeBody = (studios: StudioProfile[]) => `<div style="${BODY_STYLE}">
<h1 style="font-size:26px;color:#f3ead9">WarungIndie: game horor indie Indonesia</h1>
<p>Mainkan langsung di browser, gratis dan tanpa install.</p>
<h2 style="color:#f3ead9">Koleksi</h2>
${list(CURATED_COLLECTIONS.map(colLink))}
<h2 style="color:#f3ead9">Studio</h2>
${list(studios.map(studioLink))}
<h2 style="color:#f3ead9">Semua game</h2>
${list(PLAYABLE_GAMES.map((g) => `${gameLink(g)}: ${esc(g.shortDescription)}`))}
</div>`;

/** Data terstruktur schema.org. Hanya fakta yang ada di games.ts, tanpa rating. */
const gameData = (g: Game, url: string) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: g.title,
    description: g.shortDescription,
    url,
    image: `${SITE}${g.coverImage}`,
    genre: g.genres,
    inLanguage: ['id', 'en'],
    gamePlatform: 'Web browser',
    applicationCategory: 'Game',
    operatingSystem: 'Web browser',
    publisher: { '@type': 'Organization', name: 'WarungIndie', url: `${SITE}/` },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR', availability: 'https://schema.org/InStock' },
  }).replace(/</g, '\\u003c');

const collectionData = (name: string, description: string, items: Game[], url: string) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    inLanguage: 'id',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((g, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: g.title,
        url: SITE + urlForPage(`#game/${g.slug}`),
      })),
    },
  }).replace(/</g, '\\u003c');

/** Beranda, /g/<slug>/, /koleksi/<slug>/, /studio/<slug>/, /admin/, 404, sitemap, rss, dan robots. */
async function makePages(outDir: string) {
  const html = await readFile(path.join(outDir, 'index.html'), 'utf8');
  const block = /<!-- pratinjau:[\s\S]*?<!-- \/pratinjau -->/;
  const root = '<div id="root"></div>';
  if (!block.test(html) || !html.includes(root)) {
    throw new Error('Blok pratinjau atau <div id="root"> tidak ada di index.html');
  }
  const write = async (file: string, text: string) => {
    const dest = path.join(outDir, file);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, text);
  };
  const fill = (body: string) => () => `<div id="root">${body}</div>`;
  const studios = getStudios(PLAYABLE_GAMES);

  await write('index.html', html.replace(root, fill(homeBody(studios))));
  await write(
    'admin/index.html',
    html
      .replace(block, '<meta name="robots" content="noindex" />')
      .replace(/<title>[\s\S]*?<\/title>/, '<title>Dasbor: WarungIndie</title>')
  );
  await write(
    '404.html',
    `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>Halaman tidak ada: WarungIndie</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  </head>
  <body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:8px;padding:24px;text-align:center;background:#0f1512;color:#d8d1c2;font-family:'Averia Sans Libre',Arial,sans-serif">
    <h1 style="margin:0;font-size:26px;color:#f3ead9">Halaman ini tidak ada</h1>
    <p style="margin:0">Mungkin gamenya sudah dipindah atau disembunyikan.</p>
    <p><a style="${LINK_STYLE}" href="/">Lihat semua game</a></p>
  </body>
</html>
`
  );

  await Promise.all(
    PLAYABLE_GAMES.map((g) => {
      const title = esc(gamePageTitle(g));
      const desc = esc(g.shortDescription);
      const url = SITE + urlForPage(`#game/${g.slug}`);
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="WarungIndie" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${SITE}${g.coverImage}" />
    <meta property="og:image:width" content="1280" />
    <meta property="og:image:height" content="720" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${gameData(g, url)}</script>`;
      return write(
        `g/${g.slug}/index.html`,
        html
          .replace(block, () => meta)
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${desc}"`)
          .replace(root, fill(gameBody(g)))
      );
    })
  );

  await Promise.all(
    CURATED_COLLECTIONS.map((c) => {
      const items = PLAYABLE_GAMES.filter((g) => matchCatalogFilter(c.filter, g));
      const title = esc(collectionPageTitle(c.title));
      const desc = esc(c.description);
      const url = SITE + urlForPage(`#koleksi/${c.slug}`);
      const cover = items[0]?.coverImage ?? '/bagikan.jpg';
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="WarungIndie" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${SITE}${cover}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${collectionData(c.title, c.description, items, url)}</script>`;
      return write(
        `koleksi/${c.slug}/index.html`,
        html
          .replace(block, () => meta)
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${desc}"`)
          .replace(root, fill(collectionBody(c, items)))
      );
    })
  );

  await Promise.all(
    studios.map((s) => {
      const items = PLAYABLE_GAMES.filter((g) => studioSlug(g.developer) === s.slug);
      const title = esc(studioPageTitle(s.name));
      const desc = esc(s.bio);
      const url = SITE + urlForPage(`#studio/${s.slug}`);
      const cover = items[0]?.coverImage ?? '/bagikan.jpg';
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="WarungIndie" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${SITE}${cover}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${collectionData(s.name, s.bio, items, url)}</script>`;
      return write(
        `studio/${s.slug}/index.html`,
        html
          .replace(block, () => meta)
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${desc}"`)
          .replace(root, fill(studioBody(s, items)))
      );
    })
  );

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `${SITE}/`,
    ...CURATED_COLLECTIONS.map((c) => SITE + urlForPage(`#koleksi/${c.slug}`)),
    ...studios.map((s) => SITE + urlForPage(`#studio/${s.slug}`)),
    ...PLAYABLE_GAMES.map((g) => SITE + urlForPage(`#game/${g.slug}`)),
  ];
  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
  );

  const newestGames = [...PLAYABLE_GAMES].sort(compareByNewest);
  const pubNow = new Date().toUTCString();
  await write(
    'rss.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>WarungIndie — Rilis Game Horor Indie Indonesia</title>
    <link>${SITE}/</link>
    <description>Katalog game horor indie Indonesia yang bisa dimainkan gratis langsung di browser tanpa install.</description>
    <language>id</language>
    <lastBuildDate>${pubNow}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${newestGames
  .map((g) => {
    const link = SITE + urlForPage(`#game/${g.slug}`);
    return `    <item>
      <title>${esc(g.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${esc(g.shortDescription)}</description>
      <category>${esc(g.genres.join(', '))}</category>
      <enclosure url="${SITE}${g.coverImage}" type="image/jpeg" length="0" />
    </item>`;
  })
  .join('\n')}
  </channel>
</rss>
`
  );

  await write('robots.txt', `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
}

function sitePages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'warungindie-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      await makeThumbs(outDir);
      await makePages(outDir);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sitePages()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)/ },
            { name: 'vendor-icons', test: /node_modules[\\/]lucide-react/ },
            { name: 'games-catalog', test: /src[\\/]data[\\/]games/ },
          ],
        },
      },
    },
  },
});
