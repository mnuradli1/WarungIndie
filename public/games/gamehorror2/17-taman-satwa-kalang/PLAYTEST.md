# Catatan playtest Kalang

## The Zoo Remembers

Pengujian otomatis di Chrome desktop melalui Playwright. Edisi portabel dibuka sebagai file lokal. Chrome mengizinkan SwiftShader. Angka FPS di perangkat fisik belum diukur.

| Skenario | Hasil |
| --- | --- |
| Ekspedisi di desktop | Rute enam habitat, kartu Karantina dan gerbang selatan selesai dengan input gerak dan interaksi tanpa teleport. Bot mengetahui solusi puzzle. |
| Chrome 1366 × 768, uji terarah | 15 puzzle, 15 foto, radio, Depo, Pompa, Saluran 18 dan tujuh pilihan akhir berhasil. Sesudah muat ulang, 15 habitat, 15 foto, kartu dan enam relai tetap tersimpan. |
| Emulasi HP 390 × 844 dan 844 × 390 | Stik dan bidikan bersamaan, jeda, pengaturan, tas, peta, penglihatan malam, akuarium, jip, Operator dan akhir ketujuh berhasil. |
| Emulasi tablet 1024 × 768 | Rangkaian sentuh yang sama berhasil. Semua 19 elemen audio utama siap, tanpa permintaan sumber daya eksternal. |

Uji terarah mengatur posisi dan sebagian prasyarat misi lewat skrip untuk memeriksa tiap cabang. Uji Operator menggunakan tombol Aksi dan UV di ketiga cincin. Uji ini belum mengukur kesulitan perjalanan antarcincin atau menyelesaikan tujuh putaran penuh. Pengujian sentuh memakai emulasi Chrome di PC. Performa GPU, suhu, audio dan pembukaan file di Android atau iOS fisik masih perlu diverifikasi.

---

## Arsip pengujian versi sebelumnya

### Jalur utama

Dua putaran Ekspedisi di Chrome memakai input keyboard otomatis untuk berjalan, berlari, membidik, menyalakan UV, dan berinteraksi. Tombol puzzle ditekan sesuai solusi. Pemain mengikuti rute Reptil → Rusa → Buaya → Harimau → Aviari → Gajah → Karantina → gerbang selatan. Tidak ada teleport atau pemberian progres pada dua putaran ini. Hasil keduanya **Kau keluar** dengan enam kandang dan nol kematian. Waktu permainan 1 menit 23 detik tidak memasukkan waktu di panel. Penguji otomatis membaca posisi ancaman dan mengetahui solusi puzzle, sehingga waktu tersebut tidak mewakili pengalaman pemain baru.

Uji terpisah memakai penempatan pemain dan kontrol kondisi adegan untuk memeriksa 15 puzzle, foto 15 mutan, enam pilihan akhir, pemulihan progres, serangan fatal, Coba Lagi dan indikator tekanan. Pengujian cabang ini tidak merupakan enam putaran penuh.

## Tampilan sentuh dan beban gambar

Chrome dengan viewport 390 × 844, skala perangkat 2, kanvas internal 436 × 945, GPU Intel UHD Graphics 770. Grafik default. Pengambilan sampel menggunakan requestAnimationFrame setelah pemanasan. Perbandingan mencakup adegan normal tanpa lapisan jumpscare.

| Sudut uji | Panggilan gambar sebelum → sesudah | Segitiga sebelum → sesudah | FPS sebelum → sesudah |
| --- | --- | --- | --- |
| Titik awal Ekspedisi | 106 → 95 | 68.610 → 54.732 | 60 → 60 |
| Reptil, x −5, z 46, sudut −0,75 rad | 104 → 98 | 64.550 → 59.722 | 60 → 60 |

Angka geometri berasal dari renderer.info.render untuk satu frame, tanpa menghitung semua biaya bayangan atau komposisi layar. Jendela sampel singkat, 26 interval awal dan 60 interval akhir. Penurunan jumlah segitiga tidak berarti kenaikan FPS yang sama. Belum diuji pada HP fisik, GPU seluler, suhu tinggi atau sesi panjang dengan baterai.

Uji sentuh mencakup gerak stik ke luar batas untuk berlari, geser dengan jari kedua, melepas kedua jari, membuka jeda sambil menahan stik, mengaktifkan Grafis hemat, dan lanjut bermain. Serangan UV dekat diuji terpisah. Waktu isi ulang turun ke enam detik. Kematian di kandang Reptil memunculkan wajah penyerang dan Coba Lagi mengembalikan pemain ke permainan.

## Perubahan yang paling terasa

- Busur di sekitar bidikan menunjukkan arah ancaman. Warna titik menunjukkan kesiapan dan jangkauan UV.
- Mutan bereaksi terhadap UV, bergerak mengitari terminal, dan beristirahat di lokasi isolasi. Rahang, langkah, sayap, kepala, dan ekor mengikuti kondisi serangan.
- Beberapa pintu keluar memicu penampakan yang bisa dilawan dengan UV atau dihindari.
- Indikator kamera dan tekanan air sudah memakai tata letak terpisah dari stik.
- Jarak pandang detail, jumlah kabut, resolusi internal, dan pembaruan antarmuka diatur untuk menekan beban per frame.

