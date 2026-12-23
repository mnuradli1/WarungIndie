import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { PLAYABLE_GAMES } from './src/data/games';

const SITE = 'https://warungindie.com';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Sampul kecil /art/kecil/<nama>.webp untuk kartu dan daftar (dipakai src/lib/thumb.ts). */
async function makeThumbs(outDir: string) {
  const art = path.join(outDir, 'art');
  const small = path.join(art, 'kecil');
  await mkdir(small, { recursive: true });
  const sharp = await import('sharp').then(
    (m) => m.default,
    () => null
  );
  if (!sharp) console.warn('[sampul] sharp belum terpasang (npm install); memakai gambar asli.');
  const covers = (await readdir(art)).filter((f) => f.endsWith('.jpg'));
  await Promise.all(
    covers.map((f) => {
      const src = path.join(art, f);
      const dest = path.join(small, f.replace(/\.jpg$/, '.webp'));
      return sharp
        ? sharp(src).resize({ width: 560 }).webp({ quality: 74 }).toFile(dest)
        : copyFile(src, dest);
    })
  );
}

/** Halaman /g/<slug>/ per game: isi sama dengan beranda, tetapi judul dan pratinjaunya milik game itu. */
async function makeSharePages(outDir: string) {
  const html = await readFile(path.join(outDir, 'index.html'), 'utf8');
  const block = /<!-- pratinjau:[\s\S]*?<!-- \/pratinjau -->/;
  if (!block.test(html)) throw new Error('Blok pratinjau tidak ada di index.html');
  await Promise.all(
    PLAYABLE_GAMES.map(async (g) => {
      const title = esc(`${g.title}: main gratis di WarungIndie`);
      const desc = esc(g.shortDescription);
      const url = `${SITE}/g/${g.slug}/`;
      const meta = `<link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="WarungIndie" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${SITE}${g.coverImage}" />
    <meta name="twitter:card" content="summary_large_image" />`;
      const page = html
        .replace(block, () => meta)
        .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, a) => `${a}${desc}"`);
      const dir = path.join(outDir, 'g', g.slug);
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, 'index.html'), page);
    })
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
      await makeSharePages(outDir);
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
  },
});
