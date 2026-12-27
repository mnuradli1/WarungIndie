/* Menggabungkan index.html dan semua skrip lokal ke satu berkas mandiri untuk HP:
   node satukan.mjs  ->  ruang-pantau-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(dir, f), 'utf8');

let n = 0;
const html = baca('index.html').replace(/<script src="([^"]+)"><\/script>/g, (s, f) => {
  n++;
  const src = baca(f).replace(/<\/script/gi, '<\\/script');
  return '<script>\n' + src + '\n</script>';
});

if (/<script\s+src=/i.test(html)) throw new Error('Masih ada tag <script src> yang belum digabung');
const outPath = path.join(dir, 'ruang-pantau-hp.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`${n} skrip digabung ke ruang-pantau-hp.html (${(html.length / 1024).toFixed(1)} KB)`);
