# Jakarta Berdarah 6.2 · Percakapan dan lokasi

24 Desember 2026. Pengujian Chrome offline dengan profil terpisah. Edisi lengkap menambah enam rekaman dialog dan 17 efek. Total durasi unik dalam `voice/bank.js` sekitar 6 menit 42 detik, di luar 21 klip lama di `assets`.

| Hasil `node tests/suara.cjs` | Klip berhasil didekode | Pemeriksaan lulus | Batas cache |
| --- | ---: | ---: | ---: |
| Lengkap · desktop | 112 | 42 | 10 |
| Ringan · simulasi HP | 42 | 17 | 5 |
| Sumber · simulasi HP | 112 | 42 | 5 |

- Percakapan diuji untuk tiga tokoh, termasuk peralihan otomatis ke jawaban, pemilihan langsung jawaban, penghentian serta kontrol yang disembunyikan pada versi Ringan.
- Tes memeriksa pemilihan suara di sepuluh lokasi, putaran mesin genset, transisi ke atap, peredaman di lemari dan efek cadangan saat efek lokasi dimatikan.
- Hasil rekaman keluaran Web Audio untuk tiga percakapan diperiksa sampai akhir. Pelafalan sesekali kurang alami, terutama pada pertanyaan tentang Dimas. Teks memuat rincian tambahan yang tidak disuarakan.
- Panel percakapan Ratih diperiksa di 390 × 844 dan 844 × 390. Setelah tombol dipindah ke baris nama, tombol Kembali terlihat tanpa menggulir pada kedua ukuran.
- Uji regresi `node tests/escape.cjs` lulus pada 1366 × 768, 390 × 844, 844 × 390, 1024 × 768 dan 768 × 1024. Masing-masing mencakup 40 pemeriksaan malam serta skenario bahan bakar, toko dan cerita. Pengujian ini memakai kondisi terkendali di browser. Perangkat fisik dan permainan manual dari awal sampai tamat belum diuji untuk edisi ini.

# Jakarta Berdarah 6.1 · Audio Indonesia

24 Desember 2026. Pengujian browser menggunakan Chrome dengan jaringan dinonaktifkan dan profil terpisah. Tidak ada pengukuran perangkat fisik.

| Uji audio | Klip baru berhasil didekode | Pemeriksaan | Batas cache |
| --- | ---: | ---: | ---: |
| Lengkap · desktop | 89 | 17 | 10 |
| Ringan · simulasi HP | 42 | 14 | 5 |
| Sumber · simulasi HP | 89 | 17 | 5 |

Jalankan `node tests/suara.cjs` dengan Chrome dan `playwright-core`. Pengujian memeriksa awal sinematik, perpindahan ke misi pertama, pemutaran ulang transmisi, pembatalan dialog lama, siaran palsu dengan rekaman yang sama, batas cache, tombol suara, kontrol volume dan penghentian saat jeda. Pemeriksaan tambahan edisi lengkap mencakup rekaman warga, tugas sampingan dan suasana MRT.

Rekaman campuran dari browser pada pembukaan diperiksa sampai panggilan pertama Sari di Sudirman. Pemeriksaan klip menunjukkan variasi pelafalan. Beberapa sulih suara dipersingkat untuk mempertahankan bagian yang jelas. Teks layar tetap lengkap. Dialog terakhir Raka di jalur dua kanal masih berupa teks. Waktu audio gabungan mencakup semua cabang dan efek, sekitar 4 menit 51 detik sebelum pemakaian ulang klip di berbagai adegan.

Uji regresi `node tests/escape.cjs` pada edisi lengkap lulus untuk lima profil layar, termasuk 40 pemeriksaan di `tests/malam.cjs` per profil. Skenario memakai kondisi terkendali. Belum ada playthrough manual penuh edisi ini.

# Jakarta Berdarah 6.0 · Suara Keempat

24 Desember 2026. Versi portabel berukuran 3.830.412 byte, bertambah 121.586 byte dari 5.5. Tangkapan layar pengujian terpisah dari HTML.

[Sudut pandang pemain](../../tests/jalan-6.0.jpg) · [Pemburu di HP lanskap](../../tests/pemburu-6.0.jpg) · [Tas lapangan](../../tests/tas-6.0.jpg)

### Hasil pengujian

- Chrome offline dengan SwiftShader menuntaskan `node tests/escape.cjs` pada kelima profil. Untuk mengulang, gunakan Node.js dengan `playwright-core` dan Chrome di lingkungan pengujian. Tidak ada dependensi Playwright saat bermain.
- Selain pemeriksaan rute, 11 misi, toko, warga dan BBM, [tests/malam.cjs](../../tests/malam.cjs) menjalankan 40 pemeriksaan tambahan per profil. Termasuk kapasitas tas, crafting, senjata, barikade, markas, serangan senyap, animasi, infeksi, nasib warga, ketiga rekaman 3D, syarat akhir keempat, pemuatan ulang dan isolasi checkpoint. Skenario terpisah memeriksa satu gelombang Horde, pengambilan tiga sampel dan ekstraksi, kematian di Nightmare dan akses senjata saat menjelajah.
- Uji kontrol tambahan melalui halaman sumber pada desktop dan HP lanskap membuka Mode Cerita, melewati pembukaan, mengaktifkan gerak senyap dan membuka Tas. Bantuan bidik mati. Pada HTML portabel, menu Ekstraksi dapat dibuka lewat Mode Lain di desktop serta HP tegak dan lanskap.
- Adegan tetap di bawah memakai 18 zombie. Setiap profil mencatat jumlah panggilan gambar yang sama dengan versi 5.5. Jumlah segitiga sedikit berubah menurut pose. Angka ini mengukur kerumitan satu gambar. FPS, panas dan konsumsi baterai perangkat fisik belum diukur. Pengujian memakai adegan dan status terkontrol, tanpa sesi manual utuh dari awal sampai tamat di versi 6.0.

| Profil | Panggilan gambar | Segitiga |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 128 | 97.605 |
| HP 390 × 844 | 100 | 65.565 |
| HP 844 × 390 | 113 | 70.727 |
| Tablet 1024 × 768 | 111 | 70.681 |
| Tablet 768 × 1024 | 109 | 70.649 |

# Jakarta Berdarah 5.5 · Mode Cerita

24 Desember 2026. Lima profil layar di Chrome dengan SwiftShader dan jaringan dinonaktifkan lulus `node tests/escape.cjs`. Termasuk pengujian BBM, lingkungan, warga, dan 35 pemeriksaan per profil di `tests/story.cjs`. Uji memakai posisi tetap tanpa bot kampanye atau bantuan bidik. Belum mencakup permainan utuh sampai tamat atau pengukuran FPS perangkat fisik.

- [Pembukaan](../../tests/misi-5.5.jpg) dan [panah jalan](../../tests/panah-5.5.jpg) diuji dari menu. Semua sebelas tujuan cerita dapat dicapai dari lokasi awal tiap misi. Pencarian jalur untuk Dini, Iwan dan Bu Yati kini mencapai posisi di dalam jarak interaksi meski sel terdekat dengan warga terhalang perabot.
- Diperiksa peralihan Jejak dan cerita, hitungan pertahanan di dalam dan di luar zona, jeda saat listrik mati, pemulihan panel dan sasaran [tiga garis di Harmoni](../../tests/tujuan-5.5.jpg). Termasuk pengambilan barang, peringatan ketiga bos, kembali ke konsol, jalur siaran ganda, evakuasi dan pergantian babak.
- Uji antarmuka tambahan memakai HTML portabel di desktop dan HP tegak serta versi sumber di HP lanskap. Membuka rincian dengan L atau sentuhan, memasuki [babak kedua](../../tests/babak-5.5.jpg), memilih Jejak Dini lalu kembali ke cerita, serta melanjutkan checkpoint yang sama di Pasar Baru.

| Profil, adegan 18 zombie di titik awal | Panggilan gambar 5.4 → 5.5 | Segitiga 5.4 → 5.5 |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 127 → 128 | 96.913 → 96.921 |
| HP 390 × 844 | 99 → 100 | 65.213 → 65.201 |
| HP 844 × 390 | 112 → 113 | 70.355 → 70.363 |
| Tablet 1024 × 768 | 110 → 111 | 70.309 → 70.317 |
| Tablet 768 × 1024 | 108 → 109 | 70.277 → 70.285 |

Versi portabel bertambah dari 3.677.548 ke 3.708.826 byte (+0,85%). Panah jalan memakai satu panggilan gambar saat aktif. Jumlah segitiga adegan juga dipengaruhi fase kedipan lampu simpang.

# Jakarta Berdarah 5.4 · Posko 04

24 Desember 2026. Chrome dengan WebGL SwiftShader, tanpa jaringan. Lima profil layar lulus pengujian HTML portabel lewat `node tests/escape.cjs`, termasuk skenario BBM dan 32 pemeriksaan interaksi baru per profil di `tests/shops.cjs`. Tes terpisah membuka pintu dengan G pada versi portabel desktop dan ketukan pada versi sumber HP lanskap. Kedua versi berhasil memilih rute Dini di Jejak.

- Semua 140 gedung masih terjangkau. Uji di bengkel memeriksa tabrakan, garis tembak, pembaruan rute saat pintu dibuka dan ditutup, serta pembatalan saat pemain atau zombie di ambang pintu.
- Diuji pecahnya kaca karena peluru, tebasan, ledakan dan aksi jarak dekat. Peluru yang mengenai zombie di depan kaca berhenti pada zombie. Pecahan hilang sesudah efek selesai.
- Diuji pengambilan sekali saja di [warteg](../../tests/warteg-5.4.jpg) dan [apotek](../../tests/apotek-5.4.jpg), tas penuh, pemakaian bekal, checkpoint, permainan baru dan kompatibilitas data lama.
- [Dini](../../tests/dini-5.4.jpg) mengikuti pemain dari bengkel melalui pintu terbuka ke [Posko 04](../../tests/posko-5.4.jpg) dengan posisi pemain ditetapkan per segmen. Diuji berhenti saat terancam atau tertinggal, syarat tiga detik di posko, hadiah dan status setelah memuat ulang. Untuk Iwan dan Bu Yati, uji rekrutmen dan penyelesaian memakai posisi tetap di toko dan posko. Belum menguji seluruh rute mereka atau menamatkan kampanye pada versi ini.

| Profil, adegan 18 zombie di titik awal | Panggilan gambar 5.3 → 5.4 | Segitiga 5.3 → 5.4 |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 124 → 127 | 96.889 → 96.913 |
| HP 390 × 844 | 96 → 99 | 65.181 → 65.213 |
| HP 844 × 390 | 109 → 112 | 70.307 → 70.355 |
| Tablet 1024 × 768 | 107 → 110 | 70.297 → 70.309 |
| Tablet 768 × 1024 | 105 → 108 | 70.265 → 70.277 |

Ukuran HTML portabel naik dari 3.649.673 ke 3.677.548 byte (+0,76%). Angka render mewakili satu arah pandang. Belum mengukur FPS di HP atau tablet fisik.

# Jakarta Berdarah 5.3 · Hujan di Sudirman

24 Desember 2026. Chrome dengan WebGL SwiftShader di desktop, jaringan dinonaktifkan. Lima profil layar lulus `node tests/escape.cjs`, termasuk `tests/fuel.cjs`. Pengujian memakai skenario tetap dan input dasar, tanpa bot kampanye atau bantuan bidik. Belum mencakup satu perjalanan penuh atau pengukuran FPS pada perangkat fisik.

- Dicek 52 gerobak dan 59 motor dengan area tabrakan, objek jauh disembunyikan, serta 140 gedung yang tetap terjangkau. Uji lemari, tangga, jembatan, relay dan BBM juga lulus.
- Dicek pula perubahan jam dan siaran, kipas yang berhenti saat listrik padam, riak hujan di luar dan di dalam bangunan, pemicu burung terbang, serta reset efek saat memulai ulang. Semua 63 gambar papan dan catatan muat dalam satu kanvas.
- Tangkapan permainan dari [Sudirman di HP lanskap](../../tests/sudirman-5.3.jpg), [gerobak nasi goreng](../../tests/gerobak-5.3.jpg) dan [catatan warteg](../../tests/catatan-5.3.jpg).

| Profil, adegan 18 zombie di titik awal | Panggilan gambar 5.2 → 5.3 | Segitiga 5.2 → 5.3 |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 122 → 124 | 94.491 → 96.889 |
| HP 390 × 844 | 82 → 96 | 60.541 → 65.181 |
| HP 844 × 390 | 102 → 109 | 68.369 → 70.307 |
| Tablet 1024 × 768 | 96 → 107 | 68.287 → 70.297 |
| Tablet 768 × 1024 | 91 → 105 | 67.759 → 70.265 |

File portabel bertambah dari 3.616.888 menjadi 3.649.673 byte (+0,91%). Angka gambar di atas menunjukkan biaya detail tambahan pada satu sudut pandang. Efek lampu yang berkedip dapat sedikit mengubah hitungan antarbabak.

### Waktu membuka permainan

Median dari tiga pemuatan per versi dan profil. HTML 5.2 dan 5.3 dijalankan bergantian di Chrome yang sama. Pengukur dimulai sesudah `artReady`, tepat sebelum `startGame(null, true)`, dan berhenti saat fungsi selesai mengirim perintah render adegan pembuka. Pengukuran tidak menyertakan waktu mengunduh, membaca HTML, menunggu di menu atau menunggu GPU selesai menampilkan gambar.

| Profil | Pembuatan kota 5.2 → 5.3 | Mulai hingga perintah render pertama 5.2 → 5.3 |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 770 → 548 ms | 2.335 → 1.991 ms |
| HP 844 × 390 | 546 → 456 ms | 1.797 → 1.687 ms |

Rentang waktu total 5.3 adalah 1.936–3.019 ms di desktop dan 1.650–1.843 ms di HP lanskap. Sampel kecil dan WebGL perangkat lunak membatasi kesimpulan tentang kecepatan di perangkat lain.

# Jakarta Berdarah 5.2 · Jebakan BBM

Chrome desktop, HTML portabel offline dengan WebGL SwiftShader. Pada 24 Desember 2026, kelima profil lulus uji sebelumnya dan 23 pemeriksaan BBM per profil. Jalankan `node tests/escape.cjs` untuk menyertakan `tests/fuel.cjs`. Tes BBM menempatkan pemain dan musuh pada posisi tetap lalu menjalankan fungsi tembakan dan simulasi bahaya. Tidak memakai bot kampanye atau bantuan bidik. Pengujian tahap ini tidak mencakup perjalanan penuh sampai akhir cerita.

- Peta berisi 145 kendaraan dengan dua panel per kendaraan dan 37 drum. Tembakan biasa ke kaca atau pintu di luar panel tidak memicu alarm. Zombie yang menghalangi bidikan menerima tembakan dan menutupi petunjuk target.
- Skenario di [zebra cross Sudirman](../../tests/tangki-5.2.jpg) menguji satu alarm setelah dua tembakan, reaksi zombie, tiga eliminasi, pemulihan umpan, [ledakan yang memicu drum](../../tests/ledakan-5.2.jpg), peningkatan kebisingan, kerusakan api, berakhirnya api, dan tabrakan sesudah ledakan.
- Diuji pula efek pelindung dan ketinggian, ledakan dari Peledak serta area ledakan lain, kapasitas efek visual, opsi pengurangan kilatan, permainan baru, dan pemulihan data checkpoint. Pengujian keadaan simpan memakai salinan JSON di tab terisolasi.

| Profil, adegan 18 zombie di titik awal | Panggilan gambar 5.1 → 5.2 | Segitiga 5.1 → 5.2 |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 115 → 122 | 91.933 → 94.491 |
| HP 390 × 844 | 75 → 82 | 58.659 → 60.541 |
| HP 844 × 390 | 95 → 102 | 66.487 → 68.369 |
| Tablet 1024 × 768 | 89 → 96 | 66.405 → 68.287 |
| Tablet 768 × 1024 | 84 → 91 | 65.877 → 67.759 |

Tabel mengukur satu bingkai sebelum ledakan. Efek saat ledakan diperiksa secara visual dan lewat batas kapasitas objek. HP dan tablet memakai emulasi. Belum ada pengukuran FPS, konsumsi daya atau panas di perangkat fisik. HTML portabel bertambah 21.437 byte menjadi 3.616.888 byte.

---

# Jakarta Berdarah 5.1 · Pengujian visual

HTML portabel offline, Chrome desktop dengan WebGL SwiftShader, 24 Desember 2026. Pemeriksaan menggunakan adegan terpisah. Pada tahap ini tidak ada pengulangan kampanye. Layar HP dan tablet diemulasikan, sehingga hasil ini belum mengukur FPS, penggunaan daya atau panas di perangkat fisik.

Jalankan `node tests/escape.cjs` dengan Chrome dan `playwright-core`. Lima profil lulus uji tata letak, input lompat, jalur gedung, tangga, jembatan, lemari, dan panel. Uji baru memeriksa titik sepanjang tubuh 17 korban terhadap geometri penghalang, ruang gerak di samping ambulans, pemuatan atlas dan langit, batas kapasitas efek api dan penonaktifan kilat. Pemeriksaan visual mencakup [awal permainan](../../tests/sudirman-5.1.jpg), [jalan menuju Monas](../../tests/monas-5.1.jpg), atap klinik, bus, sedan dan kendaraan terbakar.

| Profil dengan 18 zombie | Panggilan gambar 5.0 → 5.1 | Segitiga 5.0 → 5.1 |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 94 → 115 | 96.079 → 91.933 |
| HP 390 × 844 | 58 → 75 | 60.667 → 58.659 |
| HP 844 × 390 | 75 → 95 | 68.199 → 66.487 |
| Tablet 1024 × 768 | 71 → 89 | 68.127 → 66.405 |
| Tablet 768 × 1024 | 66 → 84 | 67.599 → 65.877 |

Satu bingkai diukur di titik awal dengan posisi musuh yang sama seperti sebelumnya. Marka jalan berulang, bidang trotoar dan pemilahan objek di luar kamera mengurangi jumlah segitiga. Model dan tekstur tambahan meningkatkan jumlah panggilan gambar. Angka ini saja belum cukup untuk menyimpulkan perubahan FPS. Paket HTML naik 39.204 byte menjadi 3.595.451 byte. Tangkapan layar tersimpan terpisah dari game.

---

# Jakarta Berdarah 5.0 · Hasil playtest

## Permainan manual · 24 Desember 2026

Di Chrome desktop, saya menentukan gerakan, bidikan dan waktu serangan dari tangkapan layar lalu mengirim input keyboard dan mouse satu per satu lewat Playwright. Jam simulasi dijeda di antara rangkaian input. Tanpa bot rute atau bantuan bidik. Cara ini bisa menguji keputusan pemain dan keterbacaan, tetapi memberi waktu berpikir ekstra. Tes manual berhenti sesudah checkpoint HI ketika tujuan beralih ke RS Cikini. Belum ada hasil tamat manual untuk 5.0.

- Sebelum perubahan, sprint lurus sudah cukup untuk mencapai HI dengan 90 HP dan satu kill. Berdiri sambil menyapu dengan pedang dan menembak pelontar dari dekat terlalu menguntungkan.
- Sesudah perubahan, saya mencoba tangga klinik, menyeberangi jembatan dan melihat Pelari memanjat. Di klinik saya melempar umpan, masuk lemari, mengintip Bayu dan menunggu sampai napas habis.
- Pada percobaan pertahanan berikutnya saya berganti antara Pompa 12 dan pedang, melompati pembatas, menyambung panel dan menggunakan obat sebelum menuju RS Cikini. Setelah sesi itu batas ledakan jarak dekat dan beberapa detail HUD disesuaikan.

## Uji komponen dan beban grafis 5.0

Jalankan `node tests/escape.cjs` dengan Chrome dan `playwright-core` yang dikenali Node. Tes terpisah ini membuka HTML portabel secara offline, memeriksa input lompat, pengaturan bidik manual dan tata letak, lalu menggunakan skenario statis. Tidak ada navigasi atau pembidikan otomatis. Kelima profil lulus. Titik tengah 140 gedung terhubung lewat peta navigasi. Posisi 140 lemari, 30 tangga, 11 titik tengah jembatan dan lokasi panel lolos uji tabrakan. Diuji juga panel salah dan benar di Harmoni, napas habis, serta saksi yang mendobrak pintu.

Adegan uji berisi 18 zombie empat meter di depan pemain. Penghitung Three.js mencakup dunia dan senjata. Angka di bawah mencatat beban geometri satu bingkai di Chrome SwiftShader. HP dan tablet memakai emulasi layar dan input sentuh. FPS, respons sentuhan, panas dan daya di perangkat fisik belum diukur.

| Profil | Panggilan gambar | Segitiga |
| --- | ---: | ---: |
| Desktop 1366 × 768 | 94 | 96.079 |
| HP 390 × 844 | 58 | 60.667 |
| HP 844 × 390 | 75 | 68.199 |
| Tablet 1024 × 768 | 71 | 68.127 |
| Tablet 768 × 1024 | 66 | 67.599 |

HTML portabel berukuran 3.556.247 byte, bertambah 24.633 byte dari 4.1. Belum ada klip sulih suara narasi di paket ini.

---

# Arsip 4.1 · Pengujian sebelum penambahan panel, atap dan lemari

Angka penyelesaian kampanye di bawah hanya berlaku untuk versi 4.1. Skrip lama tidak dijalankan untuk 5.0.

Pengujian pada 24 Desember 2026 menggunakan HTML portabel offline di Chrome desktop, Playwright dan WebGL SwiftShader. Profil HP dan tablet memakai emulasi ukuran viewport dan input sentuh. Hasil ini mengukur pekerjaan renderer. FPS, suhu, konsumsi baterai dan performa Safari di perangkat fisik belum diukur.

## Kampanye utama

Bot mengikuti rute peta dari Sudirman sampai evakuasi dan memilih jalur ambulans. Ia memakai kontrol gerak internal, berlari, membidik kepala, memilih SS-2, Pompa 12 atau Rajawali, memakai obat dan menghindar. Nyawa, amunisi, tabrakan dan kemunculan musuh memakai aturan permainan. Bot tidak melompati misi atau memindahkan karakter secara instan. Pengujian mempercepat simulasi dengan langkah 24 milidetik, merender momen tertentu dan mematikan pemutaran efek selama simulasi cepat. Waktu di bawah adalah waktu simulasi dengan bidikan otomatis, sehingga tidak memperkirakan lama bermain manusia.

| Profil | Tahap | Jumpscare | Waktu | Hasil |
| --- | ---: | ---: | ---: | --- |
| Desktop 1366 × 768 | 11/11 | 5 | 4 menit 51 detik | Lolos dari Jakarta |
| HP 390 × 844 | 11/11 | 5 | 4 menit 49 detik | Lolos dari Jakarta |
| HP 844 × 390 | 11/11 | 5 | 4 menit 49 detik | Lolos dari Jakarta |
| Tablet 1024 × 768 | 11/11 | 5 | 4 menit 49 detik | Lolos dari Jakarta |
| Tablet 768 × 1024 | 11/11 | 5 | 4 menit 49 detik | Lolos dari Jakarta |

Pengulangan tambahan di desktop menamatkan mode Santai dan Mimpi buruk lewat jalur ambulans, serta Normal lewat jalur serum. Rotasi layar selama permainan juga diuji dari HP potret ke lanskap dan kembali, lalu ke dua orientasi tablet. Kamera dan kontrol menyesuaikan diri setelah perubahan ukuran tanpa keluar dari sesi.

## Beban grafis saat dikerumuni

Di titik awal, kamera menghadap ke utara dan 18 zombie berada empat meter di depan kamera, dalam enam posisi menyamping dengan tiga model per posisi. Ini sengaja memberi beban tinggi pada geometri jarak dekat. Pengukuran memakai penghitung Three.js untuk dunia dan senjata sekaligus. Kedua versi memakai jarak tampil peti yang sama seperti saat berjalan. Pengaturan grafis mengikuti bawaan setiap profil.

| Profil | Draw call 4.0 → 4.1 | Segitiga 4.0 → 4.1 | Penurunan segitiga |
| --- | ---: | ---: | ---: |
| Desktop 1366 × 768 | 110 → 93 | 168.986 → 92.871 | 45,0% |
| HP potret | 70 → 59 | 70.018 → 59.619 | 14,9% |
| HP lanskap | 92 → 75 | 78.214 → 66.897 | 14,5% |
| Tablet lanskap | 88 → 71 | 78.142 → 66.825 | 14,5% |
| Tablet potret | 84 → 67 | 77.868 → 66.551 | 14,5% |

Bayangan kontak memakai satu panggilan gambar bersama. Model di luar kamera melewati perhitungan pose. Detail tertinggi diprioritaskan bagi ancaman terdekat. Ujung kuku, rambut dan duri menggunakan lebih sedikit segitiga. Saat beban tinggi berlanjut, perangkat sentuh menurunkan resolusi gambar 3D dan jumlah model detail penuh. Antarmuka tetap memakai resolusi layar.

HTML portabel turun dari 3.789.208 menjadi 3.531.614 byte. Jumpscare kini memakai rig, tekstur, pencahayaan dan kamera 3D. Ilustrasi jumpscare lama dikeluarkan dari paket. Sampul, atlas tekstur, font, Three.js dan klip audio lokal yang sudah ada tetap disertakan.

## Uji terpisah

- **Input browser** — gerak sambil menembak dengan dua sentuhan, lepas kedua kontrol, buka arsenal, pilih pelontar, tembak dan buka peta di empat profil sentuh. Di desktop diuji gerak, klik tembak, ganti ke pisau, tangkis, peta dan jeda.
- **Model** — 11 jenis karakter terinfeksi pada tiga tingkat detail. Diperiksa matriks tulang, indeks kulit, langkah, ancang-ancang, ayunan, respons luka dan pemakaian ulang model setelah mati.
- **Combat** — pisau, pedang, kapak, zirah, tangkisan, ledakan berantai, asam, umpan, gelombang karena kebisingan, batas bekal dan benturan boss. Tiga adegan jumpscare dicek untuk posisi kamera yang valid, simulasi yang berhenti sementara, perlindungan pemain dan opsi penonaktifan.
- **Cerita** — uji skenario terpisah memakai penempatan langsung di lokasi untuk memeriksa NPC, genset, pembuatan senjata, dua boss wilayah, loker, penyimpanan checkpoint, siaran ganda, bantuan Ratih dan akhir ketiga. Peta jarak menunjukkan titik tengah 140 gedung terhubung ke rute awal. Interior belum semuanya ditinjau satu per satu secara visual.

## Mengulang tes utama pada salinan versi 4.1

Jalankan `node tests/playtest.cjs` dari folder game dengan Chrome dan `playwright-core` yang bisa ditemukan Node. Tambahkan `--solo` untuk mencoba jalur serum. Tes ini mencakup kampanye dan pengukuran render. Uji skenario terpisah di atas dijalankan saat pengembangan. Pemain hanya perlu membuka [HTML portabel](../../portable/Jakarta-Berdarah.html).
