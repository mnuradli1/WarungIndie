/* Menggabungkan semua skrip ke satu berkas supaya mudah dibuka di HP:  node satukan.mjs  ->  sumur-tua-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const d = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(d, f), 'utf8');
let n = 0;
const h = baca('index.html')
  .replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Dibuat otomatis dari index.html dan berkas .js di folder ini. Ubah berkas aslinya, bukan yang ini. -->')
  .replace(/<script src="([^"]+)"><\/script>/g, (s, f) => {
    n++;
    return '<script>\n' + baca(f).replace(/<\/script/gi, '<\\/script') + '\n</script>';
  });
if (/<script src=/.test(h)) throw new Error('masih ada skrip luar');
fs.writeFileSync(path.join(d, 'sumur-tua-hp.html'), h);
console.log(n + ' skrip digabung -> sumur-tua-hp.html (' + (h.length / 1024).toFixed(1) + ' KB)');
