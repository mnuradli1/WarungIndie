/* Menggabungkan semua skrip lokal ke satu berkas HTML agar mudah dibuka offline di HP:
   node satukan.mjs  ->  kampung-kosong-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(dir, f), 'utf8');

let n = 0;
const html = baca('index.html').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
  n++;
  return '<script>\n' + baca(f).replace(/<\/script/gi, '<\\/script') + '\n</script>';
});

if (/<script\s+src=/i.test(html)) throw new Error('Masih ada tag <script src> yang belum digabung');
const keluar = path.join(dir, 'kampung-kosong-hp.html');
fs.writeFileSync(keluar, html, 'utf8');
console.log(`${n} skrip digabung -> ${path.basename(keluar)} (${(html.length / 1024).toFixed(1)} KB)`);
