# WarungIndie (`warungindie.com`)

**WarungIndie** adalah platform etalase, direktori game visual, dan toko game indie Indonesia bergaya **Steam** yang dilengkapi **Instant Web Arcade ("Main di Tempat")** sehingga pemain bisa langsung memainkan game versi browser tanpa download.

## Fitur Utama

- **UI Bergaya Steam + Pembeda WarungIndie**:
  - Global Header (`#171a21`), Store Blue Sub-Nav, Left Category Sidebar, Featured & Recommended Carousel dengan 2×2 hover preview, rak Penawaran Khusus, serta **Tabbed Game List dengan Right Hover Preview Panel**.
  - Pembeda utama **Main di Tempat (Web)** yang memungkinkan game HTML5 berjalan instan langsung di halaman toko maupun di dalam **Web Arcade Overlay** (gaya Steam Shift+Tab Overlay).
- **6 Game Live dari Sesi `@GameHorror2` (*Antologi Malam 02:00*)**:
  1. **Kamar 07: Ketindihan** — Hybrid Found-Phone OS + Sleep Paralysis
  2. **Kosan 02:00: Meteran Mati** — 2D Shadow Raycasting Top-Down Survival
  3. **HP Hilang: Kamar No. 7** — Simulated Mobile OS Meta-Horror
  4. **Shift Malam: CCTV Pos Ronda** — Analog 6-Cam 12 FPS Surveillance
  5. **Gang Buntu 02:00** — 2.5D Software Raycaster Anomaly Loop + Anomaly Codex
  6. **Ketindihan 02:30** — Ultra-Minimalist Binaural Sleep Paralysis + Hard Mode
- **3 Game Live dari `GamesHorror3`** (`public/games/gameshorror3/`):
  1. **Kandang 13** — Stealth 3D melawan raptor di fasilitas bawah tanah
  2. **Jangan Bergerak** — T-Rex yang hanya melihat gerakan
  3. **Kiriman** — Jaga rumah bersama rekaman penjaga sebelumnya (4 akhir cerita)
- **WarungIndie Bridge SDK (`public/games/warungindie-bridge.js`)**:
  - Live Telemetry (`Jam`, `Panik`, `Token PLN`, `Daya CCTV`, `Lokasi Gang`, `BPM`), 24+ Steam Achievement otomatis dengan popup notifikasi, pengatur Gamma layar, Mode Gelap Total, Marathon Mode (`Ep. Berikutnya`), serta intersepsi tombol keluar kembali ke WarungIndie.
- **Pustaka (Steam Client Library), Wishlist, Keranjang & Simulasi Checkout IDR**.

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
