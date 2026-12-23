# WarungIndie (`warungindie.com`)

**WarungIndie** adalah situs game indie Indonesia yang langsung dimainkan di browser, gratis dan tanpa install.

## Fitur Utama

- **Beranda sederhana**: satu game unggulan (`FEATURED_GAME_ID` di `src/data/games.ts`), lalu daftar semua game dengan pencarian dan 3 filter (Semua, Cocok di HP, Cocok di PC).
- **Pustaka dan Wishlist** tersimpan di browser pemain. Tidak ada keranjang atau pembayaran.
- Game tanpa `playUrl` di `src/data/games.ts` otomatis disembunyikan sampai versi browsernya ada.
- Game di `HIDDEN_GAME_IDS` (`src/data/games.ts`) disembunyikan sementara. Saat ini berisi 16 game dari GameHorror2 dan Masih Mengetik. Hapus id-nya untuk menampilkannya lagi.
- **Ulasan** hanya dari pemain (database D1). Isian ulasan di `games.ts` tidak ditampilkan.
- **Tautan bagikan** `/g/<slug>/` punya judul dan gambar pratinjau per game. Halaman ini dan sampul kecil `/art/kecil/*.webp` dibuat otomatis saat build (`vite.config.ts`). Simpan sampul baru di bawah 300 KB supaya pratinjau WhatsApp muncul.
- Halaman analitik tidak ada di menu, alamatnya `#analytics`.
- **6 Game Live dari Sesi `@GameHorror2` (*Antologi Malam 02:00*)**:
  1. **Kamar 07: Ketindihan** — Hybrid Found-Phone OS + Sleep Paralysis
  2. **Kosan 02:00: Meteran Mati** — 2D Shadow Raycasting Top-Down Survival
  3. **HP Hilang: Kamar No. 7** — Simulated Mobile OS Meta-Horror
  4. **Shift Malam: CCTV Pos Ronda** — Analog 6-Cam 12 FPS Surveillance
  5. **Gang Buntu 02:00** — 2.5D Software Raycaster Anomaly Loop + Anomaly Codex
  6. **Ketindihan 02:30** — Ultra-Minimalist Binaural Sleep Paralysis + Hard Mode
- **7 Game Live dari `GamesHorror3`** (`public/games/gameshorror3/`):
  1. **Kandang 13** — Stealth 3D melawan raptor di fasilitas bawah tanah
  2. **Jangan Bergerak** — T-Rex yang hanya melihat gerakan
  3. **Kiriman** — Jaga rumah bersama rekaman penjaga sebelumnya (4 akhir cerita)
  4. **Air Hitam** — Bertahan dari Spinosaurus di bendungan yang kebanjiran
  5. **Jangan Padam** — Kawanan Troodon yang takut cahaya di tambang tua
  6. **Hitung** — Horor analog menghitung orang di kaset keluarga (6 akhir cerita)
  7. **Genggam** — Genggam tangan adikmu di rumah yang gelap (3 akhir cerita)
- **WarungIndie Bridge SDK (`public/games/warungindie-bridge.js`)**:
  - Live Telemetry (`Jam`, `Panik`, `Token PLN`, `Daya CCTV`, `Lokasi Gang`, `BPM`), 24+ Steam Achievement otomatis dengan popup notifikasi, pengatur Gamma layar, Mode Gelap Total, Marathon Mode (`Ep. Berikutnya`), serta intersepsi tombol keluar kembali ke WarungIndie.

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
