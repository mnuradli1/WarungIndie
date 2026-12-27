/* Menggabungkan semua skrip ke satu berkas supaya mudah dikirim ke HP:  node satukan.mjs  ->  masih-mengetik-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const d = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(d, f), 'utf8');
let n = 0;
const h = baca('index.html').replace(/<script src="([^"]+)"><\/script>/g, (s, f) => {
  n++;
  return '<script>\n' + baca(f).replace(/<\/script/gi, '<\\/script') + '\n</script>';
});
if (/<script src=/.test(h)) throw new Error('masih ada skrip luar');
fs.writeFileSync(path.join(d, 'masih-mengetik-hp.html'), h, 'utf8');
console.log(n + ' skrip digabung -> masih-mengetik-hp.html (' + (h.length / 1024).toFixed(1) + ' KB)');
