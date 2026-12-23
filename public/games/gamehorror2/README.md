# ANTOLOGI MALAM 02:00 — 12 Game Horor Web Mobile-First (Pure Code)

Koleksi **12 game horor web lokal Indonesia** yang dirancang khusus **Mobile-First (Portrait 9:16)** dengan **100% Pure Code** (HTML5, CSS3, Vanilla JS, 2D Canvas, dan Procedural Web Audio API) — tanpa framework, tanpa CDN, tanpa aset gambar/MP3 berat, dan tanpa WebGL sehingga mulus **60 FPS bahkan di HP kentang**.

## Daftar 12 Game

Buka `index.html` di root untuk masuk ke **Hub Antologi** (lengkap dengan filter kategori, pelacak progres otomatis 0/12 dari `localStorage`, dan toggle audio *Suasana Malam*), atau jalankan masing-masing subfolder secara langsung:

| # | Folder | Judul & Subgenre | Mekanik Utama |
| :-: | :--- | :--- | :--- |
| **01** | `01-kamar-07-ketindihan/` | **KAMAR 07: KETINDIHAN** *(Hybrid Found-Phone + Bedroom)* | 3 thread chat misteri Laras, pantangan dinamis, panggilan palsu, Mode Kamar 2D gelap (Flash HP & tahan *Pejamkan Mata*), 3 tier ending. |
| **02** | `02-kosan-meteran-mati/` | **KOSAN 02:00: METERAN MATI** *(Top-Down Raycast)* | 2D shadow raycasting senter HP ala *Darkwood*, token listrik PLN (`tit... tit...`), bisikan jendela Kuntilanak, 3 catatan lore, & Mode Malam Kedua. |
| **03** | `03-hp-hilang-kamar-07/` | **HP HILANG: KAMAR NO. 7** *(5-App Found-Phone OS)* | Lockscreen PIN (`0207`), Pesan bercabang, Galeri foto embun usap jari, Catatan rahasia Raka, Rekaman Suara, 2 Panggilan Palsu, Kamera Flash, & 3 ending. |
| **04** | `04-cctv-pos-ronda/` | **SHIFT MALAM: CCTV POS RONDA** *(Analog 6-Cam CCTV)* | 6 kamera CCTV analog 12 FPS (Gerbang, Pohon Pisang, Sumur Tua, Lorong, Kursi Goyang, Belakang Pos), cerita Radio HT, Jendela Pos & Mode Kliwon. |
| **05** | `05-gang-buntu-0200/` | **GANG BUNTU 02:00** *(2.5D Software Raycaster)* | Pure-code 2.5D First-Person DDA Raycaster tanpa WebGL! 15 anomali gang malam lokal (termasuk gerobak bakso tengah malam), *Balik 180°*, & Arsip Codex. |
| **06** | `06-ketindihan-0230/` | **KETINDIHAN 02:30** *(Audio-First Sleep Paralysis)* | 4 zona lirikan mata kamar nenek, jam dinding melambat & berhenti, derit per kasur, audio binaural, 2 ending Subuh, & Mode Malam Jumat. |
| **07** | `07-gema-bunker-belanda/` | **GEMA: BUNKER BELANDA** *(100% Dark Lidar/Sonar)* | Gelap total! Tap-to-Sonar 1400 titik *point-cloud* untuk cari 3 kunci bunker sambil mengecoh makhluk buta pemburu suara memakai umpan batu & tiarap. |
| **08** | `08-sightjack-bangsal-13/` | **SIGHT-JACK: BANGSAL 13** *(Hospital Stealth + Monster POV)* | Lantai 13 RSUD tua: pulihkan 3 sekring Lift Darurat sambil menahan *Sight-Jack* untuk membajak pandangan 2.5D real-time mata Suster Tanpa Wajah. |
| **09** | `09-shift-kamar-jenazah/` | **SHIFT KAMAR JENAZAH** *(Mortuary Deduction Sim)* | Cek suhu/label, kain kafan, & kamper di 3 meja jenazah RS Melati sambil waspada *peripheral horror* untuk menyegel jenazah yang "berisi" sebelum 04:00. |
| **10** | `10-meja-jelangkung-lilin/` | **MEJA JELANGKUNG: TARUHAN LILIN** *(Tabletop Ritual)* | Ritual taruhan nyawa bergantian ala *Buckshot Roulette* dengan 4 item taktis lokal (*Kemenyan, Garam Kasar, Cermin Retak, Mantra Lilin*) & Mode Kliwon. |
| **11** | `11-kereta-terakhir-06/` | **KERETA TERAKHIR: GERBONG 06** *(Ghost Train Reflections)* | 6 gerbong KA Malam: cek refleksi penumpang di kaca jendela (10 anomali), menunduk saat blackout terowongan, & tarik rem darurat di Lokomotif. |
| **12** | `12-siaran-996fm-malam/` | **SIARAN 99.6 FM: PEMANCAR MALAM** *(Analog FM Broadcast)* | Putar dial FM analog dengan osiloskop live, saring 14 penelepon manusia vs entitas gaib, blokir siaran sinden pembajak, & jaga jendela studio hutan. |

## Arsitektur Shared Pure-Code Engine (`shared/`)

Seluruh 12 game ditenagai oleh 3 engine *pure code* super ringan (~48 KB total, tanpa dependensi eksternal):
- `shared/horror-fx.js` — Tekstur grunge prosedural (*plaster, wood, fabric, tile, rust*), Bayer 4×4 dithering, film grain + VHS/PS1/Bodycam/Chiaroscuro post-pass, *Dark Adaptation*, animasi hantu patah-patah 6–7 FPS, renderer **Chiaroscuro Ghost**, *Peripheral Ghost*, dan jumpscare sinematik multi-frame.
- `shared/horror-audio-pro.js` — **HRTF 3D Binaural**, 7 preset **ConvolverNode Room Reverb** sintetis (`kosan, hospital, bunker, morgue, train, forest_booth, alley`), **3-Formant Human Vocal Horror** (bisikan dekat, tawa Kuntilanak, tangisan jauh, erangan, jeritan), *Vacuum Silence*, *False Acoustic Cues*, dan *Infrasound* 34–38 Hz.
- `shared/horror-mic.js` — Sensor **Mikrofon HP Opt-In** (aktif di 8 game stealth/hening: `01, 02, 05, 06, 07, 08, 11, 12`) dengan auto-kalibrasi kebisingan ruangan & fallback aman.
- `shared/horror-gyro.js` — Sensor **Gyroscope Look Opt-In** (`DeviceOrientationEvent`, iOS `requestPermission` safe, auto-center) untuk game sudut pandang ruang (`01, 05, 06`).
- `shared/horror-share.js` — Generator **Kartu Sertifikat Nyali PNG 9:16** (*Polaroid/CCTV*, Web Share API + fallback unduh, branded `WarungIndie.com` + `postMessage` iframe-ready) di layar Victory/Game Over seluruh 12 game.
- `shared/hub-epilogue.js` — Sistem **15 Medali Nyali Antologi** dan **Epilog Meta-Horror Rahasia "Pintu 00:00 — Arsip Terakhir"** di Hub utama.

## Cara Menjalankan

1. **Buka langsung tanpa server:** Klik ganda `index.html` di browser (PC atau HP). Semua file memakai classic `<script defer>` tanpa ketergantungan build/server.
2. **Main dari HP di jaringan Wi-Fi lokal:**
   ```bash
   npx --yes serve -l 8080 .
   ```
   Lalu buka `http://<IP-lokal-PC>:8080` di browser HP. **Gunakan earphone dan matikan lampu kamar untuk pengalaman maksimal.**
