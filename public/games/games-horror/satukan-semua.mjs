/* Membangun ulang seluruh 14 bundel HTML satu-berkas untuk HP:  node satukan-semua.mjs */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const games = [
  'malam-ketujuh',
  'pos-ronda',
  'kampung-kosong',
  'langsir',
  'ruang-pantau',
  'sumur-tua',
  'foto-arwah',
  'pabrik-gula',
  'dalang-terakhir',
  'grup-keluarga',
  'sketsa',
  'sketsa-versi-1',
  'raga',
  'jamuan'
];

let ok = 0;
for (const g of games) {
  const dir = path.join(root, g);
  const script = path.join(dir, 'satukan.mjs');
  if (!fs.existsSync(script)) {
    console.error(`[GAGAL] ${g}: satukan.mjs tidak ditemukan`);
    process.exitCode = 1;
    continue;
  }
  const out = execFileSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' }).trim();
  console.log(`[OK] ${g.padEnd(16)} -> ${out}`);
  ok++;
}
console.log(`\nSelesai: ${ok}/${games.length} bundel satu-berkas diperbarui.`);
