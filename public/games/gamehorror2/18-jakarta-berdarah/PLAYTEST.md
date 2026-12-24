# Jakarta Berdarah 4.1 · Hasil playtest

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

## Mengulang tes utama

Jalankan `node tests/playtest.cjs` dari folder game dengan Chrome dan `playwright-core` yang bisa ditemukan Node. Tambahkan `--solo` untuk mencoba jalur serum. Tes ini mencakup kampanye dan pengukuran render. Uji skenario terpisah di atas dijalankan saat pengembangan. Pemain hanya perlu membuka [HTML portabel](portable/Jakarta-Berdarah.html).
