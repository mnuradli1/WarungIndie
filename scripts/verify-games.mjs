import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLAYABLE_GAMES } from '../src/data/games.ts';
import { GAME_DESCRIPTIONS_EN } from '../src/data/gamesEn.ts';
import { CURATED_COLLECTIONS } from '../src/lib/collections.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const pub = path.join(root, 'public');
const dist = path.join(root, 'dist');

const errors = [];
const warnings = [];

const checkFile = (rel, minBytes, label) => {
  const full = path.join(pub, rel.replace(/^\//, ''));
  if (!fs.existsSync(full)) {
    errors.push(`Berkas tidak ditemukan (${label}): ${rel}`);
    return null;
  }
  const size = fs.statSync(full).size;
  if (size < minBytes) {
    errors.push(`Berkas terlalu kecil (${size} B < ${minBytes} B) (${label}): ${rel}`);
  }
  return full;
};

const bridgePath = path.join(pub, 'games', 'warungindie-bridge.js');
const bridgeSrc = fs.existsSync(bridgePath) ? fs.readFileSync(bridgePath, 'utf8') : '';
if (!bridgeSrc) errors.push('public/games/warungindie-bridge.js tidak ditemukan!');

const seenIds = new Set();
const seenSlugs = new Set();

for (const g of PLAYABLE_GAMES) {
  if (seenIds.has(g.id)) errors.push(`Duplikat game id: ${g.id}`);
  seenIds.add(g.id);
  if (seenSlugs.has(g.slug)) errors.push(`Duplikat game slug: ${g.slug}`);
  seenSlugs.add(g.slug);

  if (!GAME_DESCRIPTIONS_EN[g.id]) {
    errors.push(`Deskripsi EN belum ada untuk: ${g.id}`);
  }

  checkFile(g.coverImage, 5_000, `cover:${g.id}`);

  if (!g.screenshots || g.screenshots.length === 0) {
    warnings.push(`Tidak ada screenshot untuk: ${g.id}`);
  } else {
    for (const s of g.screenshots) {
      checkFile(s.src, 15_000, `shot:${g.id}`);
    }
  }

  if (g.playUrl) {
    const htmlFull = checkFile(g.playUrl, 500, `playUrl:${g.id}`);
    if (htmlFull) {
      const html = fs.readFileSync(htmlFull, 'utf8');
      if (!html.includes('warungindie-bridge.js')) {
        errors.push(`Tag warungindie-bridge.js tidak ada di ${g.playUrl}`);
      }
      const nestedSw = path.join(path.dirname(htmlFull), 'sw.js');
      const swContent = fs.existsSync(nestedSw) ? fs.readFileSync(nestedSw, 'utf8') : '';
      const isSafeBinaryAssetSw =
        g.id === 'age-of-war-chronicles' &&
        swContent.includes('aow3d-assets-') &&
        swContent.includes('BINARY_ASSET_RE') &&
        swContent.includes('path.endsWith(\'/\')');
      if (/navigator\.serviceWorker\s*\.register\(/.test(html) && !isSafeBinaryAssetSw) {
        errors.push(`Registrasi nested Service Worker masih aktif di ${g.playUrl} (memicu bug 308 ERR_FAILED di iframe Cloudflare Pages)`);
      }
      if (g.playUrl.includes('/senjustudio/') && swContent) {
        const isSafeCleanupSw =
          swContent.includes('WarungIndie Cleanup SW') &&
          swContent.includes('self.registration.unregister()') &&
          !/addEventListener\(\s*['"]fetch['"]/.test(swContent);
        if (!isSafeCleanupSw && !isSafeBinaryAssetSw) {
          errors.push(`Nested sw.js tidak aman di ${path.dirname(g.playUrl)} (harus berupa cleanup SW tanpa fetch handler)`);
        }
      }
    }
    if (!bridgeSrc.includes(`id: '${g.id}'`)) {
      errors.push(`Game id '${g.id}' belum terdaftar di GAME_MAP warungindie-bridge.js`);
    }
  }
}

if (fs.existsSync(dist)) {
  const mustExistDist = [
    'index.html',
    '404.html',
    'sitemap.xml',
    'rss.xml',
    'robots.txt',
    'llms.txt',
    'llms-full.txt',
    'manifest.webmanifest',
  ];
  for (const rel of mustExistDist) {
    if (!fs.existsSync(path.join(dist, rel))) {
      errors.push(`Output build tidak ditemukan: dist/${rel}`);
    }
  }
  const verifyJsonLd = (htmlPath, label) => {
    const html = fs.readFileSync(htmlPath, 'utf8');
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
      errors.push(`JSON-LD tidak ditemukan di ${label}`);
      return;
    }
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`JSON-LD rusak di ${label}: ${e.message}`);
    }
  };
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    verifyJsonLd(path.join(dist, 'index.html'), 'dist/index.html');
  }
  if (fs.existsSync(path.join(dist, 'sitemap.xml'))) {
    const sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
    const imgTags = (sm.match(/<image:image>/g) || []).length;
    if (imgTags < PLAYABLE_GAMES.length) {
      errors.push(`Image sitemap hanya memiliki ${imgTags} <image:image> (harus >= ${PLAYABLE_GAMES.length})`);
    }
  }
  for (const g of PLAYABLE_GAMES) {
    const page = path.join(dist, 'g', g.slug, 'index.html');
    if (!fs.existsSync(page)) errors.push(`Halaman prerender tidak ada: dist/g/${g.slug}/index.html`);
    else verifyJsonLd(page, `dist/g/${g.slug}/index.html`);
    const webpCover = path.join(dist, 'art', 'webp', path.basename(g.coverImage).replace(/\.jpg$/, '.webp'));
    if (!fs.existsSync(webpCover)) errors.push(`Sampul WebP tidak ada: ${webpCover}`);
  }
  for (const c of CURATED_COLLECTIONS) {
    const colPage = path.join(dist, 'koleksi', c.slug, 'index.html');
    if (!fs.existsSync(colPage)) errors.push(`Halaman koleksi tidak ada: dist/koleksi/${c.slug}/index.html`);
    else verifyJsonLd(colPage, `dist/koleksi/${c.slug}/index.html`);
  }
} else {
  warnings.push('Folder dist/ belum ada (lewati cek output build). Jalankan vite build terlebih dahulu.');
}

console.log(`Verifikasi WarungIndie: ${PLAYABLE_GAMES.length} game diperiksa.`);
if (warnings.length > 0) {
  console.warn(`Peringatan (${warnings.length}):`);
  for (const w of warnings) console.warn(`  - ${w}`);
}
if (errors.length > 0) {
  console.error(`Gagal (${errors.length} masalah):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`Semua ${PLAYABLE_GAMES.length} game, aset, terjemahan EN, bridge, dan output build valid!`);
