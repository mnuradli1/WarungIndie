/* Menggabungkan semua skrip dan paket rekaman suara ke satu berkas offline untuk HP:
   node satukan.mjs  ->  sketsa-hp.html */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const d = path.dirname(fileURLToPath(import.meta.url));
const baca = f => fs.readFileSync(path.join(d, f), 'utf8');
const aman = s => s.replace(/<\/script/gi, '<\\/script');

let n = 0;
let h = baca('index.html');

const dirSuara = path.join(d, 'suara');
let ns = 0, blokSuara = '';
if (fs.existsSync(dirSuara)) {
  const berkas = fs.readdirSync(dirSuara).filter(f => f.endsWith('.js')).sort();
  if (berkas.length) {
    const bagian = ['window.SUARA_PAKET=window.SUARA_PAKET||{};'];
    for (const f of berkas) {
      const nama = f.slice(0, -3);
      bagian.push('window.SUARA_PAKET[' + JSON.stringify(nama) + ']=function(){\n' + aman(fs.readFileSync(path.join(dirSuara, f), 'utf8')) + '\n};');
      ns++;
    }
    blokSuara = '<script>\n' + bagian.join('\n') + '\n</script>\n';
  }
}

let pasangSuara = false;
h = h.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
  n++;
  const pre = !pasangSuara && blokSuara ? (pasangSuara = true, blokSuara) : '';
  return pre + '<script>\n' + aman(baca(f)) + '\n</script>';
});

if (/<script\s+src=/i.test(h)) throw new Error('masih ada skrip luar');
const keluar = path.join(d, 'sketsa-hp.html');
fs.writeFileSync(keluar, h);
console.log(`${n} skrip + ${ns} paket suara digabung -> sketsa-hp.html (${(h.length / 1e6).toFixed(2)} MB)`);
