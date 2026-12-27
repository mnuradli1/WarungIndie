/* Membangun folder dist/ siap deploy ke warungindie.com (Cloudflare Pages / Netlify / hosting statis).
   Pemakaian:
     node build-dist.mjs
     BASE_URL=https://warungindie.com/horor node build-dist.mjs
     CF_ANALYTICS_TOKEN=xxxx ANALYTICS_URL=https://warungindie.com/api/stat node build-dist.mjs
   Fitur:
     - Menyinkronkan SEO, OpenGraph, Twitter Card, dan favicon ke index.html sumber (kecuali --dist-only)
     - Mengekstrak audio base64 (Raga, Jamuan, Sketsa, Sketsa Klasik) ke biner .mp3 streaming agar loading awal jauh lebih cepat
     - Menyisipkan warung.js (navigasi balik, kartu hasil bagikan PNG/teks, telemetri drop-off lokal, PWA)
     - Menambahkan cache-busting ?v=<sha256> pada setiap <script src>, plus _headers, sw.js, robots.txt, sitemap.xml */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const BASE_URL = (process.env.BASE_URL || 'https://warungindie.com').replace(/\/+$/, '');
const CF_TOKEN = (process.env.CF_ANALYTICS_TOKEN || '').trim();
const BEACON_URL = (process.env.ANALYTICS_URL || '').trim();
const SYNC_SRC = !process.argv.includes('--dist-only');
const TODAY = new Date().toISOString().slice(0, 10);

const ROOT_META = {
  title: 'Arsip Empat Belas Malam — Antologi Gim Horor Web Indonesia | WarungIndie',
  desc: 'Kumpulan 14 gim horor psikologis dan cerita rakyat Indonesia yang bisa dimainkan langsung di peramban desktop dan HP. Audio 3D, WebGL2, dan Three.js — gratis di WarungIndie.',
  og: 'og/antologi.png',
  theme: '#090807'
};

const TEMPEL_META = {
  title: 'Tempel Suara — Rekam Suara Kustom untuk Malam Ketujuh & Pos Ronda | WarungIndie',
  desc: 'Alat lokal di peramban untuk merekam atau menempelkan suara kustom (rekaman.js) ke dalam gim horor Malam Ketujuh dan Pos Ronda tanpa mengirim data ke server.',
  og: 'og/antologi.png',
  theme: '#14110d'
};

const GAMES = [
  {
    dir: 'sketsa',
    title: 'Sketsa — Gim Horor Juru Gambar Wajah | WarungIndie',
    desc: 'Kamu juru gambar wajah di kantor polisi tahun 1994. Indra apa pun yang kamu gambar benar di siang hari akan dimiliki sosok itu malam nanti. WebGL2, suara penuh, 6 akhir.',
    og: 'og/sketsa.png',
    theme: '#0d0c0a',
    audioMode: 'sketsa'
  },
  {
    dir: 'raga',
    title: 'Raga — Gim Horor Simulasi Tidur Berjalan & VHS | WarungIndie',
    desc: 'Setiap malam tubuhmu berjalan sendiri. Kunci rumahmu dari dirimu sendiri, lalu putar kaset VHS paginya—padahal ia tahu semua yang kamu tahu. WebGL2, suara penuh, 6 akhir.',
    og: 'og/raga.png',
    theme: '#080a0c',
    audioMode: 'raga'
  },
  {
    dir: 'jamuan',
    title: 'Jamuan — Gim Horor Siang Bolong 3D | WarungIndie',
    desc: 'Empat puluh tamu makan siang bersama di halaman terang benderang. Kamu satu-satunya yang masih hidup. Tirukan mereka, jangan sampai kepala menoleh. Three.js 3D, 6 akhir.',
    og: 'og/jamuan.png',
    theme: '#1d1812',
    audioMode: 'jamuan'
  },
  {
    dir: 'malam-ketujuh',
    title: 'Malam Ketujuh — Gim Horor Lorong Pamali | WarungIndie',
    desc: 'Jaga rumah Nenek hingga malam ketujuh. Kenali 26 kejanggalan, patuhi kertas pamali, dan dengarkan suara di balik lemari. WebGL2 bayangan dinamis, 4 akhir, mode harian.',
    og: 'og/malam-ketujuh.png',
    theme: '#050403'
  },
  {
    dir: 'pos-ronda',
    title: 'Pos Ronda — Gim Horor Jaga Portal Kampung | WarungIndie',
    desc: 'Cocokkan setiap pejalan malam dengan buku warga, pompa petromaks, dan sorot sosok yang merayap dari kebun bambu hingga pukul tiga. WebGL2 hujan & langit, 4 akhir.',
    og: 'og/pos-ronda.png',
    theme: '#04070a'
  },
  {
    dir: 'foto-arwah',
    title: 'Foto Arwah — Gim Horor Kamera Studio Tua | WarungIndie',
    desc: 'Gunakan kamera tua di Studio Sinar Baka untuk melihat yang tak kasatmata. Tunggu dengung kapasitor kilat dan bidik tepat saat arwah mendekat. WebGL2, album Polaroid, 4 akhir.',
    og: 'og/foto-arwah.png',
    theme: '#090707'
  },
  {
    dir: 'pabrik-gula',
    title: 'Musim Giling — Gim Horor Pabrik Gula Shift Malam | WarungIndie',
    desc: 'Selesaikan tugas shift malam di pabrik gula tua tahun 1997 sambil menghindari Mandor yang menguntit lewat bunyi langkah, peluit, dan lentera. WebGL2 uap & bayangan, 4 akhir.',
    og: 'og/pabrik-gula.png',
    theme: '#0c0806'
  },
  {
    dir: 'ruang-pantau',
    title: 'Ruang Pantau — Gim Horor CCTV Bangsal Tua | WarungIndie',
    desc: 'Pantau kejanggalan di delapan kamera CCTV, jaga panel listrik agar tidak padam, dan dengarkan ketukan di pintu ruang jagamu sendiri. Shader WebGL2 CRT & IR, 4 akhir.',
    og: 'og/ruang-pantau.png',
    theme: '#070a0a'
  },
  {
    dir: 'sumur-tua',
    title: 'Sumur Tua — Gim Horor Eksplorasi Bawah Tanah | WarungIndie',
    desc: 'Turun menelusuri empat lapis lorong batu basah dengan lentera minyak dan tali. Ingat pesan Bapak: yang tidak punya bayangan tidak ada di sana. WebGL2 bayangan diegetik, 4 akhir.',
    og: 'og/sumur-tua.png',
    theme: '#060a0b'
  },
  {
    dir: 'kampung-kosong',
    title: 'Kampung Kosong — Gim Horor Aturan Pandangan | WarungIndie',
    desc: 'Cari benda di kampung malam yang ditinggalkan. Satu sosok berhenti saat kamu tatap; yang lain justru berbahaya bila terus kamu lihat. WebGL2 malam bulan & pelita, 4 akhir.',
    og: 'og/kampung-kosong.png',
    theme: '#070a0e'
  },
  {
    dir: 'langsir',
    title: 'Langsir — Gim Horor Navigasi Akustik Terowongan | WarungIndie',
    desc: 'Jalankan Lori Baja L-7 menembus terowongan gelap tanpa pandangan penuh. Percayai gema rel, ketukan dinding baja, dan instrumen fosfor. Audio 3D & WebGL2, 4 akhir.',
    og: 'og/langsir.png',
    theme: '#070909'
  },
  {
    dir: 'grup-keluarga',
    title: 'Masih Mengetik — Gim Horor Obrolan Grup Keluarga | WarungIndie',
    desc: 'Bencana di luar pintu, pesan masuk silih berganti pukul 03.33 di grup keluarga. Kenali siapa yang masih asli lewat cara mengetik, foto, dan pesan suara. 7 akhir.',
    og: 'og/grup-keluarga.png',
    theme: '#090e10'
  },
  {
    dir: 'dalang-terakhir',
    title: 'Dalang Terakhir — Gim Horor Irama Wayang Kulit | WarungIndie',
    desc: 'Mainkan lakon di balik kelir sambil mematuhi pantangan tokoh. Jaga nyala minyak blencong sebelum bayangan mulai menggerakkan tanganmu. Irama gamelan, kalibrasi ketukan, 7 akhir.',
    og: 'og/dalang-terakhir.png',
    theme: '#0e0a07'
  },
  {
    dir: 'sketsa-versi-1',
    title: 'Sketsa (Edisi Klasik) — Gim Horor Ringan Tanpa WebGL | WarungIndie',
    desc: 'Edisi klasik Sketsa berbasis Canvas2D murni tanpa WebGL untuk ponsel lama dan peramban ringan, lengkap dengan seluruh paket suara dan penyimpanan terpisah. 6 akhir.',
    og: 'og/sketsa-versi-1.png',
    theme: '#0c0b09',
    audioMode: 'sketsa'
  }
];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function seoBlock({ title, desc, og, theme, relPrefix, pagePath, isRoot }) {
  const url = pagePath ? `${BASE_URL}/${pagePath}` : `${BASE_URL}/`;
  const imgUrl = `${BASE_URL}/${og}`;
  const lines = [
    '<!-- seo:start -->',
    `<meta name="description" content="${esc(desc)}">`,
    `<meta name="theme-color" content="${esc(theme)}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<link rel="icon" type="image/svg+xml" href="${relPrefix}favicon.svg">`,
    `<link rel="icon" type="image/png" sizes="32x32" href="${relPrefix}favicon.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="${relPrefix}apple-touch-icon.png">`,
    ...(isRoot ? [`<link rel="manifest" href="${relPrefix}manifest.webmanifest">`] : []),
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="id_ID">',
    '<meta property="og:site_name" content="WarungIndie">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(imgUrl)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${esc(imgUrl)}">`,
    '<!-- seo:end -->'
  ];
  return lines.join('\n');
}

function injectSEO(html, block) {
  let out = html.replace(/\s*<!-- seo:start -->[\s\S]*?<!-- seo:end -->\s*/g, '\n');
  out = out.replace(/<meta\s+name=["']theme-color["'][^>]*>\s*/gi, '');
  out = out.replace(/<link\s+rel=["']icon["']\s+href=["']data:,["']\s*\/?>\s*/gi, '');
  if (/<\/title>/i.test(out)) return out.replace(/<\/title>/i, `</title>\n${block}\n`);
  return out.replace(/<\/head>/i, `${block}\n</head>`);
}

function fileHash(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').slice(0, 8);
}

function bustScripts(html, dirPath) {
  return html.replace(/<script(\s+[^>]*?)src=(["'])([^"'?]+)(?:\?[^"']*)?\2/gi, (full, pre, q, src) => {
    if (/^https?:\/\//i.test(src)) return full;
    const abs = path.resolve(dirPath, src);
    if (!fs.existsSync(abs)) throw new Error(`Skrip tidak ditemukan: ${src} di ${dirPath}`);
    const h = fileHash(abs);
    return `<script${pre}src=${q}${src}?v=${h}${q}`;
  });
}

function injectDistExtras(html, warungRel, warungHash) {
  let extra = '';
  if (warungRel && !html.includes('warung.js')) {
    extra += `<script src="${warungRel}?v=${warungHash}" defer></script>\n`;
  }
  if (CF_TOKEN) {
    extra += `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${esc(CF_TOKEN)}"}'></script>\n`;
  }
  if (!extra) return html;
  return html.replace(/<\/body>/i, `${extra}</body>`);
}

function copyDirClean(srcDir, dstDir, skipRel = new Set(), prefix = '') {
  fs.mkdirSync(dstDir, { recursive: true });
  let count = 0, bytes = 0;
  for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const name = ent.name;
    if (name.startsWith('.')) continue;
    const rel = prefix ? `${prefix}/${name}` : name;
    const src = path.join(srcDir, name);
    const dst = path.join(dstDir, name);
    if (skipRel.has(rel)) continue;
    if (ent.isDirectory()) {
      const sub = copyDirClean(src, dst, skipRel, rel);
      count += sub.count;
      bytes += sub.bytes;
    } else {
      if (/\.mjs$/i.test(name)) continue;
      if (/-hp\.html$/i.test(name) || /satu-berkas\.html$/i.test(name)) continue;
      if (name === 'index.html') continue;
      fs.copyFileSync(src, dst);
      count++;
      bytes += fs.statSync(dst).size;
    }
  }
  return { count, bytes };
}

/* Ekstrak audio base64 ke biner .mp3 untuk dist/ (hemat ~25–33% bandwidth & zero blocking parse) */
function extractBinaryAudio(mode, srcDir, dstDir) {
  let files = 0, bytes = 0, clips = 0;
  const binDir = path.join(dstDir, 'suara_bin');
  fs.mkdirSync(binDir, { recursive: true });

  if (mode === 'raga') {
    const code = fs.readFileSync(path.join(srcDir, 'rekaman.js'), 'utf8') + '\n;({ REKAMAN_D, REKAMAN })';
    const { REKAMAN_D, REKAMAN } = vm.runInContext(code, vm.createContext({ window: {} }));
    for (const [k, b64] of Object.entries(REKAMAN)) {
      const raw = Buffer.from(b64.includes(',') ? b64.split(',').pop() : b64, 'base64');
      const out = path.join(binDir, k + '.mp3');
      fs.writeFileSync(out, raw);
      files++; bytes += raw.length; clips++;
    }
    const stub = `/* Metadata rekaman biner MP3 untuk dist/ */\nwindow.REKAMAN_D = ${JSON.stringify(REKAMAN_D)};\nwindow.REKAMAN_URL = './suara_bin/';\n`;
    const stubPath = path.join(dstDir, 'rekaman.js');
    fs.writeFileSync(stubPath, stub);
    files++; bytes += Buffer.byteLength(stub);
  } else if (mode === 'jamuan') {
    const code = fs.readFileSync(path.join(srcDir, 'suara.js'), 'utf8') + '\n;SUARA';
    const SUARA = vm.runInContext(code, vm.createContext({ window: {} }));
    const keys = Object.keys(SUARA);
    for (const k of keys) {
      const b64 = SUARA[k];
      const raw = Buffer.from(b64.includes(',') ? b64.split(',').pop() : b64, 'base64');
      const out = path.join(binDir, k + '.mp3');
      fs.writeFileSync(out, raw);
      files++; bytes += raw.length; clips++;
    }
    const stub = `/* Metadata suara biner MP3 untuk dist/ */\nwindow.SUARA_LIST = ${JSON.stringify(keys)};\nwindow.SUARA_URL = './suara_bin/';\n`;
    const stubPath = path.join(dstDir, 'suara.js');
    fs.writeFileSync(stubPath, stub);
    files++; bytes += Buffer.byteLength(stub);
  } else if (mode === 'sketsa') {
    const suaraSrc = path.join(srcDir, 'suara');
    const suaraDst = path.join(dstDir, 'suara');
    fs.mkdirSync(suaraDst, { recursive: true });
    for (const f of fs.readdirSync(suaraSrc)) {
      if (!/\.js$/i.test(f)) continue;
      const code = fs.readFileSync(path.join(suaraSrc, f), 'utf8') + '\n;window.REKAM';
      const ctx = vm.createContext({ window: { REKAM: {} } });
      const map = vm.runInContext(code, ctx);
      const manifest = {};
      for (const [id, b64] of Object.entries(map)) {
        const raw = Buffer.from(b64.includes(',') ? b64.split(',').pop() : b64, 'base64');
        const out = path.join(binDir, id + '.mp3');
        fs.writeFileSync(out, raw);
        manifest[id] = 'suara_bin/' + id + '.mp3';
        files++; bytes += raw.length; clips++;
      }
      const stub = `Object.assign(window.REKAM_BIN=window.REKAM_BIN||{},${JSON.stringify(manifest)});\n`;
      fs.writeFileSync(path.join(suaraDst, f), stub);
      files++; bytes += Buffer.byteLength(stub);
    }
  }
  return { files, bytes, clips };
}

function makeDistRootIndex(srcHtml) {
  let out = srcHtml;
  out = out.replace(
    /\.actions\{\s*display:grid;grid-template-columns:1fr auto;gap:8px;/,
    '.actions{\n  display:grid;grid-template-columns:1fr;gap:8px;'
  );
  out = out.replace(
    /<a class="btn hp" href="\$\{g\.hp\}"[^>]*>Versi HP · \$\{g\.hpSize\}<\/a>\s*/g,
    ''
  );
  out = out.replace(
    /<li>Tombol <strong>Versi HP<\/strong> memuat seluruh skrip dalam satu berkas HTML agar mudah dikirim dan dibuka di ponsel\.<\/li>/,
    '<li>Otomatis menyesuaikan layar desktop, tablet, dan ponsel (potret maupun mendatar) dengan kontrol sentuh serta WakeLock.</li>'
  );
  return out;
}

// 1. Recreate clean dist/
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.mkdirSync(path.join(DIST, 'og'), { recursive: true });

let totalFiles = 0, totalBytes = 0, totalMp3 = 0;

// 2. Copy root assets: icons, OG images, warung.js, sw.js
for (const asset of ['favicon.svg', 'favicon.png', 'apple-touch-icon.png', 'sw.js']) {
  const src = path.join(ROOT, asset);
  if (!fs.existsSync(src)) throw new Error(`Aset wajib tidak ditemukan: ${asset}`);
  const dst = path.join(DIST, asset);
  fs.copyFileSync(src, dst);
  totalFiles++;
  totalBytes += fs.statSync(dst).size;
}
// Write warung.js (optionally injecting WARUNG_BEACON)
let warungCode = fs.readFileSync(path.join(ROOT, 'warung.js'), 'utf8');
if (BEACON_URL) {
  warungCode = `window.WARUNG_BEACON = ${JSON.stringify(BEACON_URL)};\n` + warungCode;
}
const distWarungPath = path.join(DIST, 'warung.js');
fs.writeFileSync(distWarungPath, warungCode);
const warungHash = fileHash(distWarungPath);
totalFiles++;
totalBytes += Buffer.byteLength(warungCode);

for (const ogFile of fs.readdirSync(path.join(ROOT, 'og'))) {
  if (!/\.png$/i.test(ogFile)) continue;
  const src = path.join(ROOT, 'og', ogFile);
  const dst = path.join(DIST, 'og', ogFile);
  fs.copyFileSync(src, dst);
  totalFiles++;
  totalBytes += fs.statSync(dst).size;
}

// 3. Write manifest.webmanifest (root + dist)
const manifest = JSON.stringify({
  name: 'Arsip Empat Belas Malam — WarungIndie',
  short_name: 'Arsip Horor',
  description: ROOT_META.desc,
  lang: 'id',
  start_url: './',
  display: 'standalone',
  background_color: '#090807',
  theme_color: '#090807',
  icons: [
    { src: './favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: './apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    { src: './og/icon-512.png', sizes: '512x512', type: 'image/png' }
  ]
}, null, 2) + '\n';
fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), manifest);
if (SYNC_SRC) fs.writeFileSync(path.join(ROOT, 'manifest.webmanifest'), manifest);
totalFiles++;
totalBytes += Buffer.byteLength(manifest);

// 4. Process root index.html & tempel-suara.html
const rootBlock = seoBlock({ ...ROOT_META, relPrefix: './', pagePath: '', isRoot: true });
const rootSrcHtml = injectSEO(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), rootBlock);
if (SYNC_SRC) fs.writeFileSync(path.join(ROOT, 'index.html'), rootSrcHtml);
let rootDistHtml = makeDistRootIndex(rootSrcHtml);
rootDistHtml = bustScripts(rootDistHtml, DIST);
rootDistHtml = injectDistExtras(rootDistHtml, '', warungHash);
fs.writeFileSync(path.join(DIST, 'index.html'), rootDistHtml);
totalFiles++;
totalBytes += Buffer.byteLength(rootDistHtml);

const tempelBlock = seoBlock({ ...TEMPEL_META, relPrefix: './', pagePath: 'tempel-suara.html', isRoot: false });
const tempelHtml = injectSEO(fs.readFileSync(path.join(ROOT, 'tempel-suara.html'), 'utf8'), tempelBlock);
if (SYNC_SRC) fs.writeFileSync(path.join(ROOT, 'tempel-suara.html'), tempelHtml);
fs.writeFileSync(path.join(DIST, 'tempel-suara.html'), injectDistExtras(tempelHtml, '', warungHash));
totalFiles++;
totalBytes += Buffer.byteLength(tempelHtml);

// 5. Process all 14 games
for (const g of GAMES) {
  const srcDir = path.join(ROOT, g.dir);
  const dstDir = path.join(DIST, g.dir);
  const skip = new Set();
  if (g.audioMode === 'raga') skip.add('rekaman.js');
  if (g.audioMode === 'jamuan') skip.add('suara.js');
  if (g.audioMode === 'sketsa') skip.add('suara');

  const copied = copyDirClean(srcDir, dstDir, skip);
  totalFiles += copied.count;
  totalBytes += copied.bytes;

  if (g.audioMode) {
    const ext = extractBinaryAudio(g.audioMode, srcDir, dstDir);
    totalFiles += ext.files;
    totalBytes += ext.bytes;
    totalMp3 += ext.clips;
  }

  const block = seoBlock({ ...g, relPrefix: '../', pagePath: `${g.dir}/`, isRoot: false });
  const rawHtml = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
  const seoHtml = injectSEO(rawHtml, block);
  if (SYNC_SRC) fs.writeFileSync(path.join(srcDir, 'index.html'), seoHtml);

  let distHtml = bustScripts(seoHtml, dstDir);
  distHtml = injectDistExtras(distHtml, '../warung.js', warungHash);
  fs.writeFileSync(path.join(dstDir, 'index.html'), distHtml);
  totalFiles++;
  totalBytes += Buffer.byteLength(distHtml);
}

// 6. Write production _headers, robots.txt, and sitemap.xml
const headersTxt = `# Header keamanan & cache untuk warungindie.com (Cloudflare Pages / Netlify)
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), geolocation=(), microphone=(self)

/
  Cache-Control: public, max-age=300, must-revalidate

/*.html
  Cache-Control: public, max-age=300, must-revalidate

/*/*.html
  Cache-Control: public, max-age=300, must-revalidate

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate

/warung.js
  Cache-Control: public, max-age=31536000, immutable

/manifest.webmanifest
  Content-Type: application/manifest+json; charset=utf-8
  Cache-Control: public, max-age=86400

/*/*.js
  Cache-Control: public, max-age=31536000, immutable

/*/suara/*.js
  Cache-Control: public, max-age=86400, must-revalidate

/*/suara_bin/*.mp3
  Content-Type: audio/mpeg
  Cache-Control: public, max-age=31536000, immutable

/*/lib/*.js
  Cache-Control: public, max-age=31536000, immutable

/og/*
  Cache-Control: public, max-age=2592000, immutable

/favicon.*
  Cache-Control: public, max-age=2592000, immutable

/apple-touch-icon.png
  Cache-Control: public, max-age=2592000, immutable
`;
fs.writeFileSync(path.join(DIST, '_headers'), headersTxt);
totalFiles++;
totalBytes += Buffer.byteLength(headersTxt);

const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}/sitemap.xml\n`;
fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt);
totalFiles++;
totalBytes += Buffer.byteLength(robotsTxt);

const urls = [
  { loc: `${BASE_URL}/`, prio: '1.0' },
  ...GAMES.map(g => ({ loc: `${BASE_URL}/${g.dir}/`, prio: ['sketsa', 'raga', 'jamuan'].includes(g.dir) ? '0.9' : '0.8' })),
  { loc: `${BASE_URL}/tempel-suara.html`, prio: '0.5' }
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <priority>${u.prio}</priority>\n  </url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml);
totalFiles++;
totalBytes += Buffer.byteLength(sitemapXml);

console.log(`Build dist/ selesai untuk ${BASE_URL}`);
console.log(`- Gim diproses   : ${GAMES.length}/14`);
console.log(`- Klip MP3 biner : ${totalMp3} berkas (streaming hemat kuota)`);
console.log(`- Total berkas   : ${totalFiles}`);
console.log(`- Ukuran dist/   : ${(totalBytes / 1048576).toFixed(2)} MB`);
console.log(`- Sinkron sumber : ${SYNC_SRC ? 'ya' : 'tidak (--dist-only)'}`);
