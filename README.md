# WarungIndie (`warungindie.com`)

**WarungIndie** adalah situs game indie Indonesia yang langsung dimainkan di browser, gratis dan tanpa install.

## Fitur Utama

- **Beranda sederhana**: satu game unggulan (`FEATURED_GAME_ID` di `src/data/games.ts`), lalu daftar semua game dengan pencarian dan 4 filter (Semua, Cocok di HP, Main singkat, Lebih gampang), dan komentar terbaru.
- **Tampilan** bertema warung tenda malam. Semua warna dan huruf ada di bagian `@theme` di `src/index.css`. Logo ada di `src/components/Logo.tsx` dan `public/favicon.svg`.
- **Suasana**: tombol suara hujan dan jangkrik (`src/lib/ambience.ts`), mati sampai ditekan dan diam selama game terbuka.
- **Setelah main** minimal 30 detik, muncul ajakan berkomentar dan dua saran game (`src/components/AfterPlay.tsx`).
- **Pustaka dan Wishlist** tersimpan di browser pemain. Tidak ada keranjang atau pembayaran.
- Game tanpa `playUrl` di `src/data/games.ts` otomatis disembunyikan sampai versi browsernya ada.
- Game di `HIDDEN_GAME_IDS` (`src/data/games.ts`) disembunyikan. Saat ini kosong, jadi semua game tampil.
- **Komentar** pemain ada di tiap halaman game dan langsung tampil. Jempol suka/kurang suka opsional. Tautan ditolak, dan satu alamat internet dibatasi 5 komentar per 10 menit. Isian ulasan di `games.ts` tidak ditampilkan.
- **Tautan bagikan** `/g/<slug>/` punya judul dan gambar pratinjau per game. Halaman ini dan sampul kecil `/art/kecil/*.webp` dibuat otomatis saat build (`vite.config.ts`). Simpan sampul baru di bawah 300 KB supaya pratinjau WhatsApp muncul.
- **Dasbor** pengelola ada di `/admin/` (tidak ada di menu): statistik, sembunyikan atau hapus komentar, dan kiriman game. Passwordnya rahasia Cloudflare bernama `ADMIN_PASSWORD`, minimal 12 karakter. Tanpa itu dasbor terkunci. Mengganti password mengeluarkan semua sesi:
  `npx wrangler pages secret put ADMIN_PASSWORD --project-name=warungindie`
- **Mesin pencari:** isi halaman `/g/<slug>/`, `sitemap.xml`, `robots.txt`, dan `404.html` dibuat saat build dari `games.ts`. Game yang disembunyikan tidak ikut.
- **Menjalankan dengan server dan database lokal:** salin `.dev.vars.example` menjadi `.dev.vars`, lalu `npm run dev:full` dan buka http://localhost:8788. `npm run dev` biasa tidak punya komentar dan dasbor.
- **6 Game Live dari Sesi `@GameHorror2` (*Antologi Malam 02:00*)**:
  1. **Kamar 07: Ketindihan** — Hybrid Found-Phone OS + Sleep Paralysis
  2. **Kosan 02:00: Meteran Mati** — 2D Shadow Raycasting Top-Down Survival
  3. **HP Hilang: Kamar No. 7** — Simulated Mobile OS Meta-Horror
  4. **Shift Malam: CCTV Pos Ronda** — Analog 6-Cam 12 FPS Surveillance
  5. **Gang Buntu 02:00** — 2.5D Software Raycaster Anomaly Loop + Anomaly Codex
  6. **Ketindihan 02:30** — Ultra-Minimalist Binaural Sleep Paralysis + Hard Mode
- **8 Game Live dari `GamesHorror3`** (`public/games/gameshorror3/`):
  1. **Kandang 13** — Stealth 3D melawan raptor di fasilitas bawah tanah
  2. **Jangan Bergerak** — T-Rex yang hanya melihat gerakan
  3. **Kiriman** — Jaga rumah bersama rekaman penjaga sebelumnya (4 akhir cerita)
  4. **Air Hitam** — Bertahan dari Spinosaurus di bendungan yang kebanjiran
  5. **Jangan Padam** — Kawanan Troodon yang takut cahaya di tambang tua
  6. **Hitung** — Horor analog menghitung orang di kaset keluarga (6 akhir cerita)
  7. **Genggam** — Genggam tangan adikmu di rumah yang gelap (3 akhir cerita)
  8. **8 Detik** — Jaga Bapak lewat kamera yang gambarnya terlambat 8 detik (5 akhir cerita)
- **WarungIndie Bridge SDK (`public/games/warungindie-bridge.js`)**:
  - Live Telemetry (`Jam`, `Panik`, `Token PLN`, `Daya CCTV`, `Lokasi Gang`, `BPM`), 24+ pencapaian otomatis dengan popup notifikasi, pengatur Gamma layar, serta intersepsi tombol keluar kembali ke WarungIndie.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi (Siap Deploy ke `warungindie.com`)

```bash
npm run build
```

> **Sinkronisasi `GamesHorror3`**: salinannya beku dan **tidak** ikut `npm run build`. Setelah sebuah game selesai dan diuji, tambahkan ke `GH3_GAMES` di `scripts/sync-games.mjs`, lalu jalankan `npm run sync-gh3`.

> **Sinkronisasi Game `@GameHorror2`**: Jika folder sibling `../GameHorror2` ada di mesin lokal, perintah `npm run sync-games` (dan `npm run build`) akan otomatis menyalin build terbaru sekaligus menyuntikkan WarungIndie Bridge SDK. Jika folder sibling tidak ada (seperti saat deploy di Vercel / Cloudflare Pages / Netlify), build tetap berjalan normal menggunakan salinan game di `public/games/gamehorror2/`.
