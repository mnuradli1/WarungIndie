# Antologi Malam 02:00

## Memilih kesulitan

Pilih tingkat permainan di antologi atau ubah sebelum memulai satu judul. Antologi menyimpan pilihan terakhir di peramban. Perubahan di dalam satu game hanya berlaku untuk halaman itu. **Normal** memakai aturan awal. **Sulit / Hard** mengaktifkan tantangan khas tiap judul. **Mimpi buruk** tetap tersedia. Saat mengikuti Ronda, aturan harian mengunci pilihan ini.

**Mudah / Easy** mempertahankan teka-teki dan pilihan cerita. Keringanannya mengikuti dunia permainan.

| Judul | Bantuan utama |
|---|---|
| 01 Kamar 07 | Lebih banyak waktu menjawab telepon dan merespons gangguan |
| 02 Meteran Mati | Pemakaian listrik lebih hemat |
| 03 HP Hilang | Peringatan lebih panjang sebelum sosok mendekat |
| 04 CCTV | Rekaman bertahan lebih lama |
| 05 Gang Buntu | Lebih banyak waktu untuk menoleh |
| 06 Ketindihan | Tekanan berkurang dan waktu menjahit bertambah |
| 07 Gema | Gema lebih awet, jangkauan tepuk lebih jauh |
| 08 Bangsal 13 | Waktu triase bertambah dan cahaya lebih luas |
| 09 Kamar Jenazah | Kamper lebih cepat siap dan gedoran lebih mudah ditangani |
| 10 Meja Jelangkung | Tiga bekal untuk pemain dan bekal lawan berkurang |
| 11 Gerbong 06 | Waktu memeriksa karcis dan catatan bertambah |
| 12 Siaran 99.6 | Pengacak lebih cepat siap dan waktu menyetel sinyal bertambah |
| 13 Lingkaran Lilin | Api lebih stabil dan diskusi lebih lama |
| 14 Alas Roban | Bensin awal lebih banyak dan waktu reaksi lebih panjang |
| 15 Angkringan | Tamu lebih sabar dan satu porsi air ekstra |
| 16 Petak Umpet | Boneka lebih lambat dan waktu untuk melepaskan diri lebih lama |

Untuk menguji menu dan memulai 16 judul di tiga ukuran layar, jalankan `node tests/levels.cjs` dengan Chrome dan `playwright-core`. Pengujian ini memeriksa perubahan mode, lalu memulai Mudah di HP, Normal di tablet, dan Sulit di desktop.

## Suara tambahan per judul

Buka **Suara, kenyamanan & mode luring**, pilih judul dan peran, lalu tekan **Coba dialog**. Ada tiga rekaman tambahan per judul. Suara penunggu, pesan suara, dan peringatan saksi atau petugas bergantian sesuai sesi. Ketiga pilihan dialog utama lama masih tersedia untuk Bangsal 13, CCTV Pos Ronda, dan Petak Umpet.

Setiap game memuat satu paket `shared/audio/castN.js`. Ke-48 dialog tambahan memakai 48 suara pustaka berbeda melalui ElevenLabs Eleven v4 dengan bahasa Indonesia. Arahan akting dan tag ekspresi disesuaikan per kalimat. Teks layar hanya memuat ucapan karakter. Rekaman untuk game memakai MP3 mono 24 kHz dan mengikuti pengaturan Dialog. Suara tambahan menunggu jeda di luar adegan penting. Satu klip hanya diputar sekali per sesi, dengan jeda minimal 31 detik antarklip tambahan. Sesi singkat bisa berakhir sebelum semua suara terdengar. Di sesi berikutnya, suara tambahan pertama berbeda dari yang terakhir diputar bila penyimpanan tersedia. Suara utama lama dan balasan penyelamatan tetap tersedia.

Lihat [naskah dan arahan peran](voiceover/eleven-v4.tsv) dan [pemetaan suara](voiceover/cast-v4.tsv). Urutan dalam setiap judul menentukan nomor slot 1–3. Untuk mengemas ulang berkas WAV yang sudah ditinjau, gunakan nama seperti `01-1.wav` lalu jalankan `node voiceover/pack.cjs folder-wav folder-keluaran-baru`. Paket berisi 16 berkas cast dan indeks nama `speakers.js` untuk hub. Setelah menyalin paket ke `shared/audio`, jalankan `node tests/build-offline.cjs` dan uji lagi. Game tidak memerlukan koneksi ElevenLabs saat dimainkan.

## Ronda malam

Di hub, buka **Ronda malam · Tantangan dan galeri**. Satu judul dipilih menurut tanggal lokal. Aturannya bergilir antara jurnal senyap, sulit, dan mimpi buruk. Satu kesempatan terpakai begitu permainan dimulai. Memuat ulang atau mengulang permainan tidak menambah kesempatan. Pilihan biasa di hub selalu terbuka.

Temui penampakan atau capai layar hasil untuk membuka potret. Pilih kisah, baca aturan tatapannya, lalu jawab tiga kali berturut-turut untuk mendapat segel. Ada empat pola tantangan. Nasib saksi ikut menentukan apa yang muncul setelah segel terakhir. Waktu tercepat dihitung dari mulai sampai layar hasil, termasuk jeda. Pilih stopwatch di pengaturan untuk menampilkannya saat bermain.

Pengaturan juga menyediakan getaran opsional pada peramban yang mendukung, redaman guncangan dan kilatan, serta arah audio yang lebih sempit untuk speaker HP. Ketuk atau tekan tombol untuk melewati prolog. Preferensi pengurangan gerak menonaktifkan prolog.

Saat membuka ulang game, riwayat ancaman, saksi, jurnal dan statistik berasal dari penyimpanan lokal. **Buka lagi** mengembalikan judul dan pilihan mode dari sesi terakhir. Pemulihan posisi persis bergantung pada sistem simpan masing-masing game. Di Angkringan, simpanan pergantian tamu mencakup kas dan bon. Di Petak Umpet, jejak gerak digunakan sebagai bagian dari permainan berikutnya.

Musik latar adaptif, empat kelompok langkah dan dua rekaman percakapan baru dibuat dengan Sound. Rekaman disunting menjadi 16 respons dalam delapan pasangan lintas cerita. Setelah pilihan saksi di Director’s Cut, balasan pos ronda atau saluran gelap diputar saat adegan mengizinkan. Musik mereda saat dialog. Satu game memuat hanya satu pasangan respons di samping suara sebelumnya.

## Director’s Cut dan Buku investigasi

Tamatkan satu judul, lalu aktifkan **Director’s Cut** di hub untuk membuka bab tambahan judul itu. **Main lagi +** bisa diaktifkan terpisah atau bersamaan. Saat menguji langsung, tambahkan `?cut=1` pada alamat game.

Buka **Buku investigasi** di hub. Tiap kisah menyumbang satu bukti setelah kamu menemukan dua catatan jurnal, menentukan nasib saksi, atau menamatkan kisah. Pilih dua bukti yang berkaitan. Setelah delapan pasangan terbukti, tentukan siapa yang membaca halaman terakhir. Kamu bisa menyimpan dugaan sendiri per judul.

Nasib saksi tersimpan saat keputusan diambil, termasuk bila permainan berakhir dengan kekalahan. Jika saksi hilang, buka ulang kisah pasangannya untuk melihat dampaknya. Menyelamatkan saksi saat bermain ulang meredakan gangguan itu. Buku tetap mencatat riwayatnya. Beberapa musuh juga mengingat kebiasaanmu.

Gunakan profil peramban dan alamat situs yang sama untuk semua judul. Data disimpan di `localStorage` dan akan hilang bila data situs dihapus. Untuk bermain luring, buka dari HTTPS atau localhost dan tunggu unduhan selesai.

[Mainkan di hub](index.html) atau pilih satu dari 16 game di bawah. Semua game memakai HTML, CSS, JavaScript, Canvas dan Web Audio. Kode menggambar sampul, lokasi, wajah penampakan dan pintu epilog tanpa berkas gambar. Lihat `shared/cover-art.js`, `shared/horror-artisanal.js` dan `game.js` di tiap judul.

Tujuh latar suara mencakup hujan, kos, kereta, mobil, rumah sakit, pendopo dan bunker. Sebelas efek benda dan cuaca mengiringi interaksi pemain. Rekaman dari Sound tersimpan di `shared/audio/` sebagai data MP3 di dalam JavaScript agar game bisa dibuka langsung dari perangkat. Tiap game memuat satu latar dan mendekode efek yang dipakainya. `shared/soundscape.js` mengatur volume sesuai ancaman dan kondisi pemain.

Mulai dengan volume rendah. Permainan berisi suara mendadak dan kilatan cahaya. Preferensi sistem untuk mengurangi gerakan meredam beberapa efek kamera dan kejutan. Mikrofon dan giroskop bersifat opsional di 14 game, kecuali 03 dan 04.

## Mode cerita dan pengaturan

**Empat sisi kaset** di hub merangkai 16 game menjadi empat cerita. Pilih satu sisi, buka bab yang disarankan, lalu kembali ke hub setelah menang. Kemenangan lama ikut dihitung. Setiap sisi menyediakan dua pilihan akhir yang dapat dibaca kembali. Benda dari game yang tamat ikut ke judul pasangannya setelah kembali ke hub dan meredakan gangguan latar selama sekitar 12 detik. Ancaman utama tetap berjalan.

**Suara, kenyamanan & mode luring** mengatur volume suasana, musik menu dan efek kejut bersama. Mode ringan mengurangi gerakan jumpscare, frekuensi gangguan dan beberapa kilatan. Efek lain di dalam masing-masing game masih bisa berkedip. Mode tangan kiri menukar letak kelompok tombol aksi. Gamepad standar mendukung navigasi dasar, tekan dan tahan. Teka-teki berbasis geser dan bidik masih memerlukan sentuhan atau mouse.

Untuk mode luring, buka hub melalui HTTPS atau localhost, pilih **Simpan 16 game** dan tunggu konfirmasi. Saat pengembangan lokal jalankan `python -m http.server 8080 --bind 127.0.0.1` dari akar proyek lalu buka [hub lokal](http://127.0.0.1:8080/). Kembali ke alamat yang sama saat jaringan mati. Progres disimpan per asal situs di peramban. Setelah mengubah berkas distribusi, jalankan `node tests/build-offline.cjs` untuk memperbarui daftar berkas dan versi cache. Tutup tab versi lama untuk mengaktifkan pembaruan. Ikon aplikasi digambar oleh `tests/draw-icon.cjs`.

Di Angkringan, progres tersimpan setelah pergantian pembeli. Untuk menyambung setelah menutup halaman, buka mode dan kesulitan yang sama, lalu pilih **Lanjut jaga**. Mulai baru, kalah atau menang menghapus simpanan sementara di mode tersebut.

## Audio

Suara gelas dan ketukan kayu dari Sound dipotong menjadi dua efek terpisah di `15-angkringan-0200/cue.js` dan `16-petak-umpet-boneka/cue.js`.

**Dialog bahasa Indonesia.** Di hub, buka **Suara, kenyamanan & mode luring**. Pilih salah satu dari tiga contoh dan tekan **Coba dialog** sambil mengatur volume Dialog. Nilai nol mematikan dialog tanpa mematikan bunyi bahaya. Teks narasi bisa dinonaktifkan secara terpisah. Mode arsip senyap juga menyembunyikan teks ini.

Setiap game memuat satu berkas `shared/audio/vo*.js`. Dua belas potongan suara Sound disunting sesuai jeda dan dinormalkan, lalu disimpan sebagai MP3 mono 24 kHz. Naskah teks mengikuti potongan yang terdengar. Volume latar turun selama dialog. Kondisi tertangkap, akhir permainan, mute dan tab tersembunyi menghentikan dialog.

| Judul | Sumber suara |
| --- | --- |
| 01, 03, 08, 12 | Bisikan atau panggilan minta tolong |
| 04, 07, 09, 14 | Peringatan dari petugas atau pengendara |
| 10, 11, 13, 16 | Suara penunggu, termasuk tamu tak terdaftar saat pemeriksaan daftar di 13 |
| 02, 05, 06, 15 | Pesan Ibu melalui teks. Setelah delapan detik aktif, atau dua belas detik jika membawa titipan, terdengar transmisi dari 04, 11, 16 dan 14 berturut-turut. |

Jalankan `node tests/voices.cjs` untuk pemeriksaan jalur audio di tiga ukuran Chrome. Untuk menguji ulang judul tertentu, tambahkan nomor game setelah nama skrip. `node tests/offline.cjs` memeriksa pemutaran contoh dan dekode seluruh dialog setelah jaringan diputus.

Enam rekaman tambahan di `shared/audio/presence.js` memberi tanda ketika ancaman mendekat. Setiap judul memakai satu bunyi lokasi dan satu tarikan napas. Jeda antarbunyi mencegah pemutaran berulang saat tingkat ketegangan naik turun. Saat pemain tertangkap, `data-encounter` di halaman game memilih adegan dan kombinasi efek suara khusus judul tersebut. Misalnya, kamera pengawas kehilangan sinyal, sedangkan boneka bergerak dengan bunyi sendi porselen.

Tombol **Suasana** dan **Musik** di hub mengaktifkan rekaman halaman kos dan tema instrumental secara terpisah. Keduanya berhenti selama epilog agar arah ketukan terdengar. Audio menu dimuat saat diminta. Rekaman derit pintu diputar melalui sistem audio spasial saat muncul isyarat `creak`. Salinan efek ada di `shared/knocks.js` untuk pemutaran lokal.

## Cara menjalankan

Buka `index.html` langsung untuk bermain tanpa proses build. Untuk progres lintas game yang konsisten, jalankan `python -m http.server 8080 --bind 127.0.0.1` dari folder proyek lalu buka [hub lokal](http://127.0.0.1:8080/). Gunakan alamat yang sama setiap kali bermain karena progres tersimpan di localStorage browser. Akses sensor dari HP bergantung pada izin dan konteks aman seperti HTTPS.

## Kesulitan dan arsip

Setelah menang, centang **Main lagi +** di hub. Kartu bertanda NG+ membuka pola baru, sementara game yang belum tamat tetap memakai jalur awal. Tingkat kesulitan dan NG+ dapat dipilih terpisah. Selesaikan semua 16 judul untuk membuka **Asal Mula 02:00**, penyelidikan kaset terakhir Laras dengan tiga akhir. Semua bukti tersedia dalam teks dan tombol **Dengarkan kaset** memutar rekaman sesuai permintaan.

Gunakan **FPS otomatis** untuk menyesuaikan target antara 30 dan 60, **Hemat** untuk menargetkan 30 atau **Halus** untuk 60. Mode hemat menyederhanakan perhitungan cahaya sambil mempertahankan resolusi objek dan tulisan. Perangkat dan browser menentukan laju sebenarnya.

Enam tahap ketegangan mengatur jeda, tekanan, serta kesempatan munculnya gangguan. Ada 40 variasi dari delapan kelompok efek bersama, termasuk sepuluh variasi langka. Variasi terakhir mendapat peluang 1% tiap pemilihan. Tiap judul menambahkan reaksi lokal sesuai kondisi permainan. Gangguan tambahan beristirahat setelah jumpscare. Rekaman latar dan arah petunjuk utama tetap diprioritaskan.

Pilih **Normal**, **Sulit** atau **Mimpi buruk** di hub sebelum membuka kartu. Normal membiarkan pengaturan lokal tersedia. Dua tingkat lainnya mengunci pilihan selama sesi. Dampaknya berbeda di tiap tempat. Misalnya, bangun palsu mendapat lapisan tambahan di 06 dan pemburu di 16 lebih cepat mematahkan ganjal.

**Arsip** menyimpan 20 potongan cerita per game. Setiap pasangan terdiri dari temuan awal dan lanjutannya. Lima dari sepuluh pasangan per judul lebih jarang muncul. Temukan sedikitnya dua potongan di masing-masing judul yang berpasangan untuk membuka satu dari delapan kaitan. Kalau teks mengganggu saat bermain, aktifkan pengumpulan senyap di Arsip.

## Daftar game dan perubahan

| No. | Game | Mekanik dan petunjuk |
| --- | --- | --- |
| 01 | [KAMAR 07: KETINDIHAN](01-kamar-07-ketindihan/index.html) | Rina menelepon dua kali. Yang satu masih pakai nomor lama. Cek pesan di grup kos sebelum mengangkatnya. |
| 02 | [KOSAN 02:00: METERAN MATI](02-kosan-meteran-mati/index.html) | Isi token di ujung lorong. Geser jemuran untuk menghalangi pengejar. Kalau langkahnya berhenti, jangan buru-buru keluar. |
| 03 | [HP HILANG: KAMAR NO. 7](03-hp-hilang-kamar-07/index.html) | Cek jam foto, riwayat lokasi, dan draf surel Laras. Ada dua perangkat yang masih masuk ke akunnya. Mana yang harus diputus? |
| 04 | [SHIFT MALAM: CCTV POS RONDA](04-cctv-pos-ronda/index.html) | Warga melapor ada sosok putih. Periksa plang dan jejak di enam kamera. Jangan sampai laporanmu menyebut pos sendiri. |
| 05 | [GANG BUNTU 02:00](05-gang-buntu-0200/index.html) | Tetangga menyuruhmu mampir. Matikan senter untuk membaca nomor asli rumahnya sebelum mengetuk. |
| 06 | [KETINDIHAN 02:30](06-ketindihan-0230/index.html) | Nenek bilang, kalau sudah bangun, tengok jam dan foto di dinding. Kok di foto itu matamu masih merem? |
| 07 | [GEMA: BUNKER BELANDA](07-gema-bunker-belanda/index.html) | Dengarkan pantulan di pelat besi. Pompa bisa membuka jalur ke sumur tua, tapi suaranya terdengar sampai ke ruang jaga. |
| 08 | [SIGHT-JACK: BANGSAL 13](08-sightjack-bangsal-13/index.html) | Intip lewat mata pemburu. Pilih tirai atau troli linen untuk bersembunyi. Ada yang ingat tempatmu tadi. |
| 09 | [SHIFT KAMAR JENAZAH](09-shift-kamar-jenazah/index.html) | Periksa label dan bekas luka sebelum menyegel loker. Di berkas Danu, seseorang mencoret satu nama. |
| 10 | [MEJA JELANGKUNG: TARUHAN LILIN](10-meja-jelangkung-lilin/index.html) | Hitung bilah dan perhatikan bayangan lawan. Kalau yakin dia menggertak, tantang. Kalau keliru, satu lilinmu padam. |
| 11 | [KERETA TERAKHIR: GERBONG 06](11-kereta-terakhir-06/index.html) | Baca manifes dan temukan barang titipan dua penumpang. Gerbong bagasi masih tertahan di tahun 1998. |
| 12 | [SIARAN 99.6 FM: PEMANCAR MALAM](12-siaran-996fm-malam/index.html) | Pandu warga lewat tiga persimpangan. Jangan pakai jalan yang sama dua kali. Ada yang ikut dengar siaranmu. |
| 13 | [LINGKARAN LILIN (2–6 PEMAIN)](13-lingkaran-lilin-coop/index.html) | Oper HP, uji alibi teman, dan periksa sumbu sebelum malam berikutnya. Siapa yang tadi kebagian jaga lilin? |
| 14 | [ALAS ROBAN 01:00](14-alas-roban-0100/index.html) | Ban mulai kempis. Lampu kiri mati. Di depan ada tempat singgah, tapi mobil di belakang makin dekat. |
| 15 | [ANGKRINGAN 02:00](15-angkringan-0200/index.html) | Racik pesanan, jaga garam dari tangan di pagar, lalu hitung kembalian. Pelanggan tadi balik lagi. Katanya, yang ngikut dia juga mau pesan. |
| 16 | [PETAK UMPET BONEKA](16-petak-umpet-boneka/index.html) | Ganjal pintu untuk memaksa boneka memutar. Kalau benang di mesin jahit Ibu sudah lepas, coba periksa TV ruang tamu. |

## Pintu 00:00

Tamatkan tiga judul berbeda atau gunakan kode empat digit dari Kamar 07. Petunjuk arah ketukan tersedia lewat suara spasial dan teks. Pemain dapat mengulang atau melewati pola. Setelah tiga judul tamat, periksa barang bukti di balik pintu. Kenali barang yang salah alamat untuk menemukan akhir keempat. Memasukkan PIN saja hanya membuka tiga jalur awal. Hub menyimpan tiap akhir epilog dan menampilkan 19 medali. Tombol **Main Acak** memprioritaskan game yang belum tamat dalam kategori aktif.

## Lima putaran tinjauan

[Perbandingan desain](BENCHMARK.md) memuat tiga acuan per game. Catatan audit, perubahan, pemeriksaan tampilan dan uji ulang tersedia untuk [01–05](tests/review-01-05.md), [06–10](tests/review-06-10.md), [11–14](tests/review-11-14.md) dan [15–16](tests/review-15-16.md). Catatan tersebut membocorkan beberapa penyelesaian.

Tiga hal yang diperiksa lintas judul meliputi

1. **Alur permainan.** Periksa aturan kalah dan menang, risiko tindakan, sensor, serta kemampuan pemain membedakan ancaman asli dari pengecoh. Perbaiki kondisi yang menghalangi ending dan kontrol yang tidak merespons.
2. **Suasana dan petunjuk.** Tambahkan petunjuk visual dan cerita yang terkait dengan tindakan pemain. Ubah gerakan sosok saat kejutan, kurangi kedipan berulang dan perbaiki pemulihan volume setelah suasana mendadak hening.
3. **Pengujian ulang.** Cek layar sempit, tombol suara, pembacaan sensor, kartu hasil, progres hub dan cabang epilog. Perbarui katalog [WarungIndie](warungindie-catalog.json).

## Uji regresi

[Laporan playtest dari awal hingga tamat](tests/PLAYTEST.md) mencatat jalur kemenangan, kegagalan, dan biaya render layar kecil. Ada bocoran ending dan detail ancaman.

Game tidak memerlukan paket npm. Untuk menjalankan [uji browser](tests/browser.cjs) dari direktori proyek, gunakan Node.js, Chrome dan Playwright Core.

```sh
npm install --no-save --package-lock=false playwright-core
node tests/browser.cjs 320 568
node tests/browser.cjs 390 844
node tests/audio.cjs
node tests/early.cjs
node tests/middle.cjs
node tests/late.cjs
node tests/counter-house.cjs
node tests/early-expansion.cjs
node tests/middle-expansion.cjs
node tests/late-expansion.cjs
node tests/journal.cjs
```

Uji memakai profil browser terpisah, aliran mikrofon senyap dan event orientasi simulasi. Uji membuka semua game, mencoba tombol mute, serta memeriksa render sampul, filter, PIN, empat akhir epilog dan 19 medali dengan data progres buatan. Uji audio memeriksa pemuatan latar dan efek, penurunan volume otomatis serta pemulihan suara sesudah mute. Gunakan `node tests/browser.cjs --hub` untuk menguji hub saja.

Skrip per kelompok menyetel kondisi awal pada salinan game di browser, lalu memeriksa aksi, konsekuensi dan reset. Uji arsip mempercepat waktu penemuan catatan dan memeriksa kaitan antarkisah. Uji ini tidak mencakup seluruh variasi permainan atau kualitas sensor pada perangkat fisik.
