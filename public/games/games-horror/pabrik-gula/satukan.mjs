/* Menggabungkan semua skrip ke satu berkas supaya mudah dimainkan luring di HP:
   node satukan.mjs  ->  pabrik-gula-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const d = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(d, f), 'utf8');
let n = 0;
const h = baca('index.html').replace(/<script\s+src="([^"]+)"><\/script>/g, (_, f) => {
  n++;
  return '<script>\n' + baca(f).replace(/<\/script/gi, '<\\/script') + '\n</script>';
});
if (/<script\s+src=/i.test(h)) throw new Error('masih ada skrip luar');
const out = path.join(d, 'pabrik-gula-hp.html');
fs.writeFileSync(out, h, 'utf8');
console.log(`${n} skrip digabung -> pabrik-gula-hp.html (${(h.length / 1024).toFixed(1)} KB)`);
