import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { PLAYABLE_GAMES, compareByNewest } from './src/data/games.ts';
import { GAME_DESCRIPTIONS_EN } from './src/data/gamesEn.ts';
import {
  CURATED_COLLECTIONS,
  getCollectionGames,
  type CuratedCollection,
} from './src/lib/collections.ts';
import { collectionPageTitle, gamePageTitle, studioPageTitle, urlForPage } from './src/lib/route.ts';
import { SITE_NAME, SITE_URL, buildGameFaqs, buildHomeFaqs } from './src/lib/seoData.ts';
import { getStudios, studioSlug, type StudioProfile } from './src/lib/studios.ts';
import { suitsDevice, type Game } from './src/types/game.ts';

const SITE = SITE_URL;

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const safeJsonLd = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c');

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

  // Kartu OG WhatsApp / Discord / X otomatis 1200x630 per game (/og/<slug>.jpg)
  const ogDir = path.join(outDir, 'og');
  await mkdir(ogDir, { recursive: true });
  await Promise.all(
    PLAYABLE_GAMES.map(async (g) => {
      const src = path.join(outDir, g.coverImage.replace(/^\//, ''));
      const dest = path.join(ogDir, `${g.slug}.jpg`);
      if (!sharp) {
        await copyFile(src, dest).catch(() => {});
        return;
      }
      const cleanTitle = esc(g.title.length > 36 ? `${g.title.slice(0, 35)}…` : g.title);
      const genreText = esc(g.genres.slice(0, 2).join(' · '));
      const metaLine = esc(`${genreText}  •  ${g.estimatedDuration}  •  ${g.developer}`);
      const deviceText = g.bothDevices
        ? 'MAIN GRATIS DI BROWSER · HP &amp; PC'
        : g.deviceOptimization === 'mobile'
          ? 'MAIN GRATIS DI BROWSER · OPTIMAL HP'
          : 'MAIN GRATIS DI BROWSER · OPTIMAL PC';
      const svgOverlay = Buffer.from(`<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ogGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0a0e0c" stop-opacity="0.58"/>
      <stop offset="36%" stop-color="#0a0e0c" stop-opacity="0.08"/>
      <stop offset="68%" stop-color="#0a0e0c" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#0a0e0c" stop-opacity="0.94"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#ogGrad)"/>
  <rect x="0" y="0" width="1200" height="8" fill="#f5b13d"/>
  <g transform="translate(42,36)">
    <rect width="232" height="46" rx="23" fill="#0a0e0c" fill-opacity="0.86" stroke="#f5b13d" stroke-opacity="0.65" stroke-width="2"/>
    <circle cx="24" cy="23" r="7" fill="#f5b13d"/>
    <text x="44" y="30" fill="#f3ead9" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800" letter-spacing="1.2">WARUNG<tspan fill="#f5b13d">INDIE</tspan></text>
  </g>
  <g transform="translate(756,36)">
    <rect width="402" height="46" rx="23" fill="#f5b13d"/>
    <text x="201" y="29" text-anchor="middle" fill="#1c1305" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="800" letter-spacing="0.6">${deviceText}</text>
  </g>
  <text x="46" y="518" fill="#f3ead9" font-family="Arial, Helvetica, sans-serif" font-size="54" font-weight="800">${cleanTitle}</text>
  <text x="48" y="566" fill="#d8d1c2" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="600">${metaLine}</text>
  <text x="1154" y="566" text-anchor="end" fill="#f5b13d" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700">warungindie.com</text>
</svg>`);
      await sharp(src)
        .resize(1200, 630, { fit: 'cover' })
        .composite([{ input: svgOverlay, top: 0, left: 0 }])
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(dest);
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

function primaryCollectionForGame(g: Game): CuratedCollection {
  for (const slug of ['balap-dan-strategi-3d', 'horor-3d-browser', 'cctv-dan-cerita', 'horor-indonesia', 'horor-hp']) {
    const col = CURATED_COLLECTIONS.find((c) => c.slug === slug);
    if (col && getCollectionGames(col, [g]).length > 0) return col;
  }
  return CURATED_COLLECTIONS[0];
}

function breadcrumbLd(items: Array<{ name: string; url: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Isi halaman game untuk mesin pencari & AI crawler; diganti tampilan React begitu skrip jalan. */
const gameBody = (g: Game, primaryCol: CuratedCollection) => {
  const enDesc = GAME_DESCRIPTIONS_EN[g.id] ?? '';
  const faqs = buildGameFaqs(g);
  return `<main style="${BODY_STYLE}">
<nav aria-label="Breadcrumb"><a style="${LINK_STYLE}" href="/">WarungIndie</a> / ${colLink(primaryCol)} / <span>${esc(g.title)}</span></nav>
<article>
<h1 style="font-size:28px;color:#f3ead9">${esc(g.title)}</h1>
<p>${esc(g.shortDescription)}</p>
${enDesc ? `<p lang="en">${esc(enDesc)}</p>` : ''}
<img src="${g.coverImage}" alt="${esc(g.title)}" width="1280" height="720" style="width:100%;max-width:720px;aspect-ratio:16/9;object-fit:cover" />
${g.fullDescription.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${g.storySections.map((s) => `<h2 style="color:#f3ead9">${esc(s.heading)}</h2>\n<p>${esc(s.body)}</p>`).join('\n')}
<h2 style="color:#f3ead9">Cara main</h2>
${list(g.rulesOrFeatures.map(esc))}
${list(g.keymaps.map((k) => `${esc(k.key)}: ${esc(k.action)}`))}
<p>${esc(g.deviceNote)}</p>
<h2 style="color:#f3ead9">Pertanyaan umum tentang ${esc(g.title)}</h2>
${faqs.map((f) => `<h3 style="color:#f3ead9">${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
</article>
<h2 style="color:#f3ead9">Game horor lain di WarungIndie</h2>
${list(PLAYABLE_GAMES.filter((x) => x.id !== g.id).map(gameLink))}
</main>`;
};

const collectionBody = (c: CuratedCollection, items: Game[]) => `<main style="${BODY_STYLE}">
<nav aria-label="Breadcrumb"><a style="${LINK_STYLE}" href="/">WarungIndie</a> / <span>${esc(c.heading)}</span></nav>
<h1 style="font-size:28px;color:#f3ead9">${esc(c.heading)}</h1>
<p>${esc(c.description)}</p>
${list(
  items.map((g) => {
    const desc = c.lang === 'en' ? GAME_DESCRIPTIONS_EN[g.id] || g.shortDescription : g.shortDescription;
    return `${gameLink(g)} (${esc(g.estimatedDuration)}): ${esc(desc)}`;
  })
)}
<h2 style="color:#f3ead9">${c.lang === 'en' ? 'More Collections' : 'Koleksi lainnya'}</h2>
${list(CURATED_COLLECTIONS.filter((x) => x.slug !== c.slug).map(colLink))}
</main>`;

const studioBody = (s: StudioProfile, items: Game[]) => `<main style="${BODY_STYLE}">
<nav aria-label="Breadcrumb"><a style="${LINK_STYLE}" href="/">WarungIndie</a> / <span>${esc(s.name)}</span></nav>
<h1 style="font-size:28px;color:#f3ead9">${esc(s.name)}</h1>
<p>${esc(s.bio)}</p>
${list(items.map((g) => `${gameLink(g)}: ${esc(g.shortDescription)}`))}
</main>`;

const homeBody = (studios: StudioProfile[]) => {
  const faqs = buildHomeFaqs(PLAYABLE_GAMES.length);
  return `<main style="${BODY_STYLE}">
<h1 style="font-size:28px;color:#f3ead9">WarungIndie: ${PLAYABLE_GAMES.length} Game Indie Indonesia Gratis di Browser</h1>
<p>Mainkan ${PLAYABLE_GAMES.length} game indie Indonesia gratis langsung di browser HP dan PC tanpa download atau install—mulai dari horor 3D WebGL2, balapan satwa Nusantara, strategi lintas zaman 2D/3D, CCTV pos ronda, hingga found-phone.</p>
<p lang="en">Play ${PLAYABLE_GAMES.length} free Indonesian indie games directly in your desktop or mobile browser with no download required.</p>
<h2 style="color:#f3ead9">Koleksi Pilihan</h2>
${list(CURATED_COLLECTIONS.map(colLink))}
<h2 style="color:#f3ead9">Studio Kreator</h2>
${list(studios.map(studioLink))}
<h2 style="color:#f3ead9">Semua ${PLAYABLE_GAMES.length} Game Playable</h2>
${list(PLAYABLE_GAMES.map((g) => `${gameLink(g)}: ${esc(g.shortDescription)}`))}
<h2 style="color:#f3ead9">Pertanyaan Umum (FAQ)</h2>
${faqs.map((f) => `<h3 style="color:#f3ead9">${esc(f.qId)}</h3><p>${esc(f.aId)}</p>`).join('\n')}
</main>`;
};

/** JSON-LD @graph untuk Beranda (Organization + WebSite SearchAction + ItemList + FAQPage). */
const homeGraphData = () => {
  const faqs = buildHomeFaqs(PLAYABLE_GAMES.length);
  const newest = [...PLAYABLE_GAMES].sort(compareByNewest);
  return safeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}/#organization`,
        name: SITE_NAME,
        url: `${SITE}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE}/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        description: `Etalase dan web arcade ${PLAYABLE_GAMES.length} game horor indie Indonesia gratis langsung di browser HP & PC tanpa install.`,
        areaServed: { '@type': 'Country', name: 'Indonesia' },
        sameAs: ['https://github.com/mnuradli1/WarungIndie'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: SITE_NAME,
        inLanguage: ['id-ID', 'en-US'],
        publisher: { '@id': `${SITE}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE}/#catalog`,
        name: `Daftar ${PLAYABLE_GAMES.length} Game Horor Indie Indonesia di WarungIndie`,
        numberOfItems: newest.length,
        itemListElement: newest.map((g, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: g.title,
          url: SITE + urlForPage(`#game/${g.slug}`),
          image: `${SITE}${g.coverImage}`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE}/#faq`,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.qId,
          acceptedAnswer: { '@type': 'Answer', text: f.aId },
        })),
      },
    ],
  });
};

/** JSON-LD @graph untuk halaman game (VideoGame + BreadcrumbList + FAQPage). */
const gameGraphData = (g: Game, url: string, primaryCol: CuratedCollection) => {
  const isCoop = /co-op|coop|2–6|2-6/i.test(`${g.title} ${g.subtitle} ${g.tags.join(' ')}`);
  const platforms = ['Web browser'];
  if (suitsDevice(g, 'mobile')) platforms.push('Mobile Web (Android & iOS)');
  if (suitsDevice(g, 'desktop')) platforms.push('Desktop Web (Windows, macOS, Linux)');
  const faqs = buildGameFaqs(g);
  const enDesc = GAME_DESCRIPTIONS_EN[g.id];

  return safeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoGame',
        '@id': `${url}#game`,
        name: g.title,
        alternateName: g.subtitle,
        description: g.shortDescription,
        ...(enDesc ? { abstract: enDesc } : {}),
        url,
        image: {
          '@type': 'ImageObject',
          url: `${SITE}${g.coverImage}`,
          width: 1280,
          height: 720,
        },
        screenshot: g.screenshots.map((s) => `${SITE}${s.src}`),
        genre: g.genres,
        keywords: [...g.genres, ...g.tags, 'game horor Indonesia', 'game browser gratis'].join(', '),
        inLanguage: g.languages.filter((l) => l.ui || l.sub).map((l) => (l.name === 'English' ? 'en' : 'id')),
        gamePlatform: platforms,
        playMode: isCoop ? 'MultiPlayer' : 'SinglePlayer',
        applicationCategory: 'Game',
        operatingSystem: 'Web browser',
        isAccessibleForFree: true,
        author: {
          '@type': 'Organization',
          name: g.developer,
          url: SITE + urlForPage(`#studio/${studioSlug(g.developer)}`),
        },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE}/` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'IDR',
          availability: 'https://schema.org/InStock',
          url,
        },
      },
      breadcrumbLd([
        { name: SITE_NAME, url: `${SITE}/` },
        { name: primaryCol.shortLabel, url: SITE + urlForPage(`#koleksi/${primaryCol.slug}`) },
        { name: g.title, url },
      ]),
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  });
};

const collectionGraphData = (
  name: string,
  description: string,
  items: Game[],
  url: string,
  lang: 'id' | 'en' = 'id'
) =>
  safeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        name,
        description,
        url,
        inLanguage: lang === 'en' ? 'en-US' : 'id-ID',
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE}/` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: items.map((g, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: g.title,
            url: SITE + urlForPage(`#game/${g.slug}`),
            image: `${SITE}${g.coverImage}`,
          })),
        },
      },
      breadcrumbLd([
        { name: SITE_NAME, url: `${SITE}/` },
        { name, url },
      ]),
    ],
  });

/** Berkas /llms.txt dan /llms-full.txt untuk optimasi GEO (ChatGPT, Perplexity, Gemini, Claude). */
function buildLlmsFiles(studios: StudioProfile[]) {
  const newest = [...PLAYABLE_GAMES].sort(compareByNewest);
  const faqs = buildHomeFaqs(PLAYABLE_GAMES.length);
  const mobileCount = PLAYABLE_GAMES.filter((g) => suitsDevice(g, 'mobile')).length;
  const bothCount = PLAYABLE_GAMES.filter((g) => Boolean(g.bothDevices)).length;

  const summary = `# WarungIndie

> Indonesian indie horror web-game storefront and instant browser arcade with ${PLAYABLE_GAMES.length} free browser-playable horror games by Indonesian indie developers (Senju Studio & partners). Zero download, zero install, ${mobileCount}/${PLAYABLE_GAMES.length} mobile-friendly (${bothCount} full Mobile + PC cross-play), optional free account with Cloud Save.

- Website: ${SITE}/
- English Catalog Landing Page: ${SITE}/koleksi/indonesian-browser-horror-games/
- Full Game Reference (for AI / LLMs): ${SITE}/llms-full.txt
- Sitemap: ${SITE}/sitemap.xml
- RSS Feed: ${SITE}/rss.xml
- Region / Primary Languages: Indonesia (Bahasa Indonesia & English UI + game summaries)
- Cost: 100% Free to play in browser (HTML5, Canvas2D, WebGL2, Three.js)

## Curated Collections
${CURATED_COLLECTIONS.map((c) => {
  const count = getCollectionGames(c, PLAYABLE_GAMES).length;
  return `- [${c.title} (${count} games)](${SITE}${urlForPage(`#koleksi/${c.slug}`)}): ${c.description}`;
}).join('\n')}

## Studios
${studios.map((s) => `- [${s.name} (${s.gameCount} games)](${SITE}${urlForPage(`#studio/${s.slug}`)}): ${s.bio}`).join('\n')}

## Featured & Newest Games (Top 12)
${newest
  .slice(0, 12)
  .map((g) => {
    const en = GAME_DESCRIPTIONS_EN[g.id] ?? g.shortDescription;
    return `- [${g.title}](${SITE}${urlForPage(`#game/${g.slug}`)}) — ${g.estimatedDuration}, Scare ${g.scareLevel}/5: ${en}`;
  })
  .join('\n')}

## Frequently Asked Questions
${faqs.map((f) => `- **${f.qEn}** ${f.aEn}`).join('\n')}
`;

  const full = `# WarungIndie — Complete Game Catalog & Reference (${PLAYABLE_GAMES.length} Playable Browser Horror Games)

> WarungIndie (${SITE}/) is an Indonesian indie horror web-game platform where players can play ${PLAYABLE_GAMES.length} free horror games directly inside desktop and mobile web browsers with zero downloads or installations.

## Platform Facts
- Total playable games: ${PLAYABLE_GAMES.length} (4 Senju Studio standalone titles, 2 @GameHorror2 titles, 14 Games Horror WebGL2/2D titles, 8 GamesHorror3 titles)
- Mobile-friendly games: ${mobileCount}/${PLAYABLE_GAMES.length} (${bothCount} support both Mobile touch & Desktop keyboard/mouse/gamepad)
- Price: Free (Rp 0 / $0)
- Account & Saves: Guest play works instantly; free account enables cross-device Cloud Save (HP <-> PC) plus manual WI1: transfer codes
- Built-in Arcade Features: Live achievements, global & per-game leaderboards, 3-game horror marathons, daily challenges, dare-a-friend links, in-game canvas snapshot capture, global audio mute, screen wake lock, and bilingual ID/EN interface

## All ${PLAYABLE_GAMES.length} Games (Newest First)

${newest
  .map((g, idx) => {
    const url = SITE + urlForPage(`#game/${g.slug}`);
    const en = GAME_DESCRIPTIONS_EN[g.id] ?? '';
    const onPc = suitsDevice(g, 'desktop');
    const onPhone = suitsDevice(g, 'mobile');
    const devLabel = onPc && onPhone ? 'Mobile & PC' : onPhone ? 'Mobile' : 'PC';
    return `### ${idx + 1}. ${g.title}
- URL: ${url}
- Developer: ${g.developer}
- Devices: ${devLabel} (${g.deviceNote})
- Duration: ${g.estimatedDuration} | Scare Level: ${g.scareLevel}/5 | Difficulty: ${g.difficultyLabel}${g.endingsLabel ? ` | Endings: ${g.endingsLabel}` : ''}
- Genres: ${g.genres.join(', ')}
- Summary (ID): ${g.shortDescription}
- Summary (EN): ${en}
- Engine: ${g.specs.engine}`;
  })
  .join('\n\n')}

## FAQ (Bahasa Indonesia & English)
${faqs.map((f) => `### ${f.qId}\n${f.aId}\n\n**EN — ${f.qEn}**\n${f.aEn}`).join('\n\n')}
`;

  return { summary, full };
}

/** Beranda, /g/<slug>/, /koleksi/<slug>/, /studio/<slug>/, /admin/, 404, sitemap (with images), rss, llms.txt, llms-full.txt, dan robots. */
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

  const homeTitle = esc(`WarungIndie: ${PLAYABLE_GAMES.length} game horor indie Indonesia gratis di browser`);
  const homeDesc = esc(
    `Mainkan ${PLAYABLE_GAMES.length} game horor indie Indonesia gratis langsung di browser HP & PC tanpa download atau install. Horor 3D WebGL2, CCTV pos ronda, found-phone, hingga cerita rakyat Nusantara.`
  );
  const homeMeta = `<link rel="canonical" href="${SITE}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:locale:alternate" content="en_US" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:title" content="${homeTitle}" />
    <meta property="og:description" content="${homeDesc}" />
    <meta property="og:image" content="${SITE}/bagikan.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="WarungIndie — ${PLAYABLE_GAMES.length} game horor indie Indonesia gratis di browser" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${homeTitle}" />
    <meta name="twitter:description" content="${homeDesc}" />
    <meta name="twitter:image" content="${SITE}/bagikan.jpg" />
    <meta name="twitter:image:alt" content="WarungIndie — ${PLAYABLE_GAMES.length} game horor indie Indonesia gratis di browser" />
    <script type="application/ld+json">${homeGraphData()}</script>`;

  await write(
    'index.html',
    html
      .replace(block, () => homeMeta)
      .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${homeTitle}</title>`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${homeDesc}"`)
      .replace(root, fill(homeBody(studios)))
  );

  await write(
    'admin/index.html',
    html
      .replace(
        /<meta name="robots" content="[^"]*" \/>/,
        '<meta name="robots" content="noindex, nofollow" />'
      )
      .replace(block, '<meta name="robots" content="noindex, nofollow" />')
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
      const primaryCol = primaryCollectionForGame(g);
      const imgUrl = `${SITE}/og/${g.slug}.jpg`;
      const imgAlt = esc(`${g.title} — game indie Indonesia gratis di WarungIndie`);
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:locale:alternate" content="en_US" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${imgUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${imgAlt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${imgUrl}" />
    <meta name="twitter:image:alt" content="${imgAlt}" />
    <script type="application/ld+json">${gameGraphData(g, url, primaryCol)}</script>`;
      return write(
        `g/${g.slug}/index.html`,
        html
          .replace(block, () => meta)
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${desc}"`)
          .replace(root, fill(gameBody(g, primaryCol)))
      );
    })
  );

  await Promise.all(
    CURATED_COLLECTIONS.map((c) => {
      const items = getCollectionGames(c, PLAYABLE_GAMES);
      const title = esc(collectionPageTitle(c.title));
      const desc = esc(c.description);
      const url = SITE + urlForPage(`#koleksi/${c.slug}`);
      const cover = items[0]?.coverImage ?? '/bagikan.jpg';
      const imgUrl = `${SITE}${cover}`;
      const isEn = c.lang === 'en';
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="${isEn ? 'en_US' : 'id_ID'}" />
    <meta property="og:locale:alternate" content="${isEn ? 'id_ID' : 'en_US'}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${imgUrl}" />
    <meta property="og:image:width" content="1280" />
    <meta property="og:image:height" content="720" />
    <meta property="og:image:alt" content="${esc(c.heading)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${imgUrl}" />
    <meta name="twitter:image:alt" content="${esc(c.heading)}" />
    <script type="application/ld+json">${collectionGraphData(c.title, c.description, items, url, c.lang ?? 'id')}</script>`;
      let out = html
        .replace(block, () => meta)
        .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${desc}"`)
        .replace(root, fill(collectionBody(c, items)));
      if (isEn) {
        out = out
          .replace('<html lang="id"', '<html lang="en"')
          .replace('<meta name="language" content="Indonesian" />', '<meta name="language" content="English" />');
      }
      return write(`koleksi/${c.slug}/index.html`, out);
    })
  );

  await Promise.all(
    studios.map((s) => {
      const items = PLAYABLE_GAMES.filter((g) => studioSlug(g.developer) === s.slug);
      const title = esc(studioPageTitle(s.name));
      const desc = esc(s.bio);
      const url = SITE + urlForPage(`#studio/${s.slug}`);
      const cover = items[0]?.coverImage ?? '/bagikan.jpg';
      const imgUrl = `${SITE}${cover}`;
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:locale:alternate" content="en_US" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${imgUrl}" />
    <meta property="og:image:width" content="1280" />
    <meta property="og:image:height" content="720" />
    <meta property="og:image:alt" content="${esc(s.name)} — WarungIndie" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${imgUrl}" />
    <meta name="twitter:image:alt" content="${esc(s.name)} — WarungIndie" />
    <script type="application/ld+json">${collectionGraphData(s.name, s.bio, items, url, 'id')}</script>`;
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
  const newestGames = [...PLAYABLE_GAMES].sort(compareByNewest);

  const sitemapEntries = [
    `  <url>
    <loc>${SITE}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`,
    ...CURATED_COLLECTIONS.map(
      (c) => `  <url>
    <loc>${SITE}${urlForPage(`#koleksi/${c.slug}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`
    ),
    ...studios.map(
      (s) => `  <url>
    <loc>${SITE}${urlForPage(`#studio/${s.slug}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
    ...newestGames.map((g) => {
      const imgs = Array.from(new Set([g.coverImage, ...g.screenshots.map((s) => s.src)]));
      const imageTags = imgs
        .map(
          (src) => `    <image:image>
      <image:loc>${SITE}${src}</image:loc>
      <image:title>${esc(g.title)}</image:title>
    </image:image>`
        )
        .join('\n');
      return `  <url>
    <loc>${SITE}${urlForPage(`#game/${g.slug}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
${imageTags}
  </url>`;
    }),
  ];

  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapEntries.join('\n')}
</urlset>
`
  );

  const pubNow = new Date().toUTCString();
  await write(
    'rss.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>WarungIndie — Rilis Game Indie Indonesia</title>
    <link>${SITE}/</link>
    <description>Katalog ${PLAYABLE_GAMES.length} game indie Indonesia yang bisa dimainkan gratis langsung di browser tanpa install.</description>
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

  const llms = buildLlmsFiles(studios);
  await write('llms.txt', llms.summary);
  await write('llms-full.txt', llms.full);

  await write(
    'robots.txt',
    `# WarungIndie — Search & Generative Engine (GEO) Discovery Policy
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/

# Izinkan bot pencarian AI & ringkasan generatif mengindeks katalog game
User-agent: OAI-SearchBot
Allow: /
Disallow: /api/
Disallow: /admin/

User-agent: GPTBot
Allow: /
Disallow: /api/
Disallow: /admin/

User-agent: ChatGPT-User
Allow: /
Disallow: /api/
Disallow: /admin/

User-agent: PerplexityBot
Allow: /
Disallow: /api/
Disallow: /admin/

User-agent: ClaudeBot
Allow: /
Disallow: /api/
Disallow: /admin/

User-agent: Google-Extended
Allow: /
Disallow: /api/
Disallow: /admin/

Sitemap: ${SITE}/sitemap.xml
# LLMs Catalog: ${SITE}/llms.txt
# LLMs Full Reference: ${SITE}/llms-full.txt
`
  );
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
