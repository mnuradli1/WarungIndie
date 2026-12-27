/* Menggabungkan semua skrip (termasuk Three.js dan suara.js) ke satu berkas luring untuk HP:
   node satukan.mjs  ->  jamuan-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(dir, f), 'utf8');

let n = 0;
const hasil = baca('index.html').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
  n++;
  const isi = baca(f).replace(/<\/script/gi, '<\\/script');
  return '<script>\n' + isi + '\n</script>';
});

if (/<script\s+src=/i.test(hasil)) throw new Error('Masih ada skrip luar yang belum digabung');
const keluar = path.join(dir, 'jamuan-hp.html');
fs.writeFileSync(keluar, hasil);
console.log(n + ' skrip digabung ke jamuan-hp.html (' + (hasil.length / 1e6).toFixed(2) + ' MB)');
