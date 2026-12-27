/* Menggabungkan semua skrip ke satu berkas supaya mudah dimainkan luring di HP:  node satukan.mjs  ->  dalang-terakhir-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const d = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(d, f), 'utf8');
let n = 0;
const h = baca('index.html')
  .replace(/\s*<!-- seo:start -->[\s\S]*?<!-- seo:end -->\s*/g, '\n')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
  n++;
  return '<script>\n' + baca(f).replace(/<\/script/gi, '<\\/script') + '\n</script>';
});
if (/<script src=/.test(h)) throw new Error('masih ada skrip luar');
if (/https?:\/\//i.test(h)) throw new Error('terdeteksi tautan luar');
fs.writeFileSync(path.join(d, 'dalang-terakhir-hp.html'), h, 'utf8');
console.log(`${n} skrip digabung -> dalang-terakhir-hp.html (${(h.length / 1024).toFixed(1)} KB)`);
