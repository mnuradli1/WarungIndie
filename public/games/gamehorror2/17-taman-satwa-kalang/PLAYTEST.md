# Catatan playtest Kalang

## Night pursuit and rendering

The compact build is 5,932,015 bytes. All 51 scripts parse. Web Audio decoded 22 local samples and the voice test decoded all 52 English clips. The tests below use Node with Playwright and CHROME_PATH set to Chrome.

- `node ../tests/kalang-pursuit.cjs console` exercises a charged line, collision with a moving hunter, quiet movement, simulated left trigger, controller feedback commands, sight reacquisition, both new badges, muted subtitles and the two-thumb listening gesture including cancellation. The 1280x720, 390x844, 844x390 and 1024x768 layouts use High, Low, Potato and Medium respectively. These are browser viewports. Device thermals and physical gamepad motors were not measured.
- `node ../tests/kalang-gauntlet.cjs console --offline` captures the menu, ticket, lane and watch in four layouts. Desktop also checks the pen, intersection and gate. See `../tests/kalang-qa/console`.
- `node ../tests/kalang-actors.cjs console-actors` checks three roaming hunter rigs, all 15 pens, blink animation, the depot rescue and the prologue. The memory, predator, field trial, audio and local iframe redirect tests also passed.
- `node ../tests/kalang-frame.cjs` measures browser animation intervals in the offline build, with a moving camera facing the Horned One in the rain. Chrome used Intel UHD 770 via ANGLE D3D11 at a 1280x720 viewport. One run averaged 48.8 FPS at Medium (1162x653), 47.8 at High (1280x720) and 58.9 at Low (832x468). The sample covers about 4.5 seconds per setting after warmup. These are scene-specific results, not a guaranteed minimum.

## Audio 360°

- Pengaturan diuji di Chrome dengan emulasi sentuh 390 × 844. Uji suara memulai geraman berputar. Kembali ke permainan saat tes berlangsung menghentikan demo dan memulihkan ambience. Jeda menghentikan sumber serta menangguhkan AudioContext.
- Pada sumber berjarak 2 m di kanan, RMS kanal kiri dan kanan sekitar 0,0068 dan 0,0123. Di kiri, sekitar 0,0116 dan 0,0066. Putaran 90° mengubah koordinat sumber dari kanan ke belakang. Uji ini memeriksa sinyal dan koordinat, bukan persepsi tiap pendengar.
- Sebelas sampel Web Audio berhasil didekode. Opsi stereo mengganti HRTF ke equalpower. Menonaktifkan Musik membisukan tema baru dan lama. Uji pada Chrome desktop mencakup 15 panel, tujuh akhir dan buka ulang offline.
- Belum ada uji dengar pada headphone atau speaker HP fisik.

## Taman interaktif dan tangan pemain

- Ekspedisi lewat input otomatis di Chrome desktop tanpa teleport mencapai akhir Kau keluar, dengan enam kandang, tiga luka, nol kematian dan nilai B. Uji terpisah dengan posisi terkontrol mengonfirmasi 15 puzzle, 15 foto, tujuh akhir dan muat ulang.
- Pada 390 × 844, tekan nama zona untuk memeriksa kompas misi. Uji tembak di gerbang Reptil mengurangi HP dari 100 ke 96 dan mengaktifkan isi ulang UV delapan detik. Pada ukuran 1024 × 768, membuka hidran mengisi stamina ke 100 dan mengembalikan UV. Kedua objek tetap terpakai setelah muat ulang.
- Periksa grafis melalui [POV HP](playtest/palm18.jpg), [kompas](playtest/dial18.jpg), [POV desktop](playtest/desk18.jpg), [habitat air](playtest/pond18.jpg) dan [hidran](playtest/spray18.jpg). Seluruh uji sentuh memakai emulasi Chrome.
- Pengujian satwa mencakup respons saat pemain sprint atau memakai UV, transformasi animasi, kunang-kunang malam dan penyembunyian model saat menu terbuka. Performa HP fisik belum diukur.

## Something Is Watching

- Ekspedisi di Chrome desktop dengan input otomatis dari gerbang masuk hingga keluar menghasilkan enam kandang, kartu, nol kematian, dua luka dan peringkat A. Bot sudah mengetahui solusi panel. Uji terpisah mencakup 15 puzzle, 15 foto, tujuh akhir dan muat ulang.
- Cerita mencakup sembilan bab dan 12 titik misi. Semua transisi diuji dengan penempatan pemain dan prasyarat yang diatur lewat skrip. Uji tambahan mencakup lima mode, pergantian slot, kegagalan Permadeath dan 32 model galeri.
- Uji terarah Sektor Timur mencakup sepuluh tugas pada 390 × 844 termasuk operasi dan teropong. Lintasan seluncuran diuji pada ukuran HP, tablet dan desktop. Uji makhluk mencakup delapan pertemuan, respons terhadap kebisingan dan gangguan antarpemburu.
- Emulasi Chrome sentuh 360 × 800 menghasilkan sudut pandang vertikal 94° di Normal dan 104° di Lebar. Minimal menyembunyikan senter. Tombol Luruskan mengembalikan kemiringan ke nol. Layar juga diputar ke 812 × 375. Pada 390 × 844 diuji tas, termal, CCTV, peta timur dan bahasa Inggris. Pada 1024 × 768 diuji multisentuh, jip, akuarium, Operator dan akhir ketujuh.
- Chrome pada localhost berhasil membuka ulang permainan melalui service worker saat konteks browser offline. Uji file portabel di tablet emulasi tidak mencatat permintaan eksternal.
- Belum ada pengukuran FPS, panas, konsumsi daya atau tes instalasi di perangkat Android dan iOS asli. Pengujian terarah tidak menunjukkan waktu tamat pemain baru.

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


## Suara Ratri · 24 Desember 2026

- Chrome dengan Playwright, profil sentuh 390 × 844. Edisi portabel berhasil mendekode 22 klip. Uji pembuka, lewati adegan, putar ulang pita 03, kembali bermain, dan pengaturan suara Ratri.
- Profil sentuh 1024 × 768. Dengan waktu permainan dipercepat ke detik kesembilan, update memicu peringatan di area aman. Dialog selesai, bisa diputar ulang di Catatan dan berhenti saat Hening aktif.
- Desktop 1366 × 768. Uji otomatis dengan posisi dan status misi disiapkan meliputi 15 kandang, Operator, tujuh akhir dan muat ulang. PWA di localhost berhasil masuk permainan setelah koneksi dimatikan dan halaman dimuat ulang.
- Seluruh klip diperiksa dengan mendengarkan hasil kompresi. Sebagian rekaman dipotong menjadi penggalan dialog karena pelafalan. Pengujian ini tidak mencakup perangkat fisik, Safari iOS atau penilaian arah suara dengan headphone.


## Dialog empat karakter · v7

Chrome Playwright membuka seluruh 30 pita pada 390 × 844 dan 1024 × 768 dengan akses arsip disiapkan. Nama, teks arsip, lebar kartu dan pemilihan klip saat replay diperiksa. Seluruh 45 audio bisa didekode. Build ringkas 4.885.043 byte lolos uji pembuka, lewati adegan, dialog nonaktif, 15 kandang, tujuh akhir dan muat ulang offline. Skenario otomatis menggunakan status permainan yang disiapkan, tanpa perangkat seluler fisik.

## Panduan misi · v8

- Chrome Playwright 390 × 844 dan 1024 × 768. Cerita dipilih dari menu baru, tujuan awal tampil 4 m, panel membuka peta, simpanan setelah mengambil karcis memulihkan tujuan pagar rusa. Simulasi berjalan memakai update dan penanda belokan mencapai pagar rusa dan bel, lalu membuka Malam 1.
- Pemeriksaan rute antarlokasi dengan kondisi misi disiapkan. Posisi tepat di pintu lab tertutup tidak memberikan jalur keluar. Setelah membuka lab, jalur ke pita 29 dan dari sana ke sekering barat ditemukan. Jalur Sektor 0 diuji dengan akses terbuka. Penanda mengikuti geometri dan tidak menjamin jalur bebas monster.
- Chrome desktop Ekspedisi dengan status disiapkan, 15 kandang dan tujuh akhir. Pemeriksaan terpisah atas bantuan teka-teki mencakup 750 kasus. PWA berhasil masuk Cerita sesudah muat ulang offline. Belum diuji pada perangkat fisik atau dalam satu permainan Cerita penuh tanpa bantuan.

## Kalang v9 · Radio 03

Edisi portabel 5.053.081 byte. Pengujian otomatis memakai Chrome dengan Playwright dan WebGL perangkat lunak. Sebagian uji memakai posisi dan progres yang ditentukan langsung.

- 390 × 844 dan 900 × 540. Panggilan Sari, bingkai foto dua sosok, pilihan yang benar, dua penyintas, epilog dan sinyal palsu. Nol program shader gagal dalam pemeriksaan adegan.
- Cermin menuju utara, tas setelah kematian, pemutaran lintasan, tukar E dan F, serta pemeriksaan isi simpanan lokal sebelum dan setelah latihan bab. Kartu mode foto dan lintasan diperiksa secara visual setelah perbaikan CSS.
- Prolog mulai dan lanjut dari simpanan, menuju pagar rusa dan bel. Pengujian jalur sekering barat memerlukan lab yang sudah terbuka. Titik tengah pintu tertutup sengaja tidak bisa dilewati.
- Pengujian komponen meliputi tujuh pos kamera dengan status akhir dan hadiah, 15 model satwa, tiga perilaku pura-pura mati dan pembatalan oleh UV. Chrome desktop melewati 15 teka-teki, Operator, tujuh akhir dan muat ulang. PWA berhasil mulai offline.
- Belum ada uji perangkat fisik, Safari, gamepad fisik, pengukuran daya, atau satu permainan penuh semua cabang tanpa bantuan. Pantulan air dan siluet cermin disimulasikan. Bekas kerusakan permukaan bersifat visual.
