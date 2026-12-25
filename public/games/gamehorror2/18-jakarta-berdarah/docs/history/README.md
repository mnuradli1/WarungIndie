# Jakarta Berdarah 6.2 — Suara Keempat

FPS horor pemain tunggal. Jakarta, pukul 02.17 WIB. Kamu Raka. Adikmu, Sari, terjebak bersama enam pasien di ambulans. Sambungan radio hampir putus. Ada satu cara untuk mengenali suara adikmu di antara siaran yang saling meniru. Dengarkan ketukannya.

## Mainkan

Buka **[Jakarta-Berdarah.html](../../portable/Jakarta-Berdarah.html)** di peramban modern dengan WebGL. Semua aset sudah ada di dalam file itu. Untuk versi sumber, buka [index.html](../../index.html) dan biarkan folder `vendor` serta `assets` berada di sebelahnya. Keduanya berjalan tanpa proses build.

Jika penampil file di ponsel memblokir JavaScript, buka lewat browser atau sajikan file sebagai halaman web statis. Untuk pratinjau di komputer, dari folder ini jalankan `python -m http.server 8080 --bind 127.0.0.1` dan buka [localhost](http://127.0.0.1:8080/). Gunakan alamat, file, dan browser yang sama untuk melanjutkan misi. Checkpoint, rekor, dan pengaturan memakai localStorage bila diizinkan oleh browser.

Mulai dengan volume rendah. Ada suara mengejutkan, adegan horor, dan kilatan cahaya. Jumpscare serta guncangan dan kilatan bisa diatur secara terpisah. Untuk perangkat yang kesulitan mempertahankan laju gambar, pilih **Grafis → Ringan**.

## Audio Indonesia · 6.2

| Edisi offline | Ukuran | Paket dialog dan efek |
| --- | ---: | --- |
| [Lengkap](../../portable/Jakarta-Berdarah.html) | 6,95 MB | 83 potongan suara dan 29 efek lokasi serta benda |
| [Ringan](../../portable/Jakarta-Berdarah-Ringan.html) | 4,82 MB | 42 potongan suara untuk sinematik, radio misi dan panel pemancar |

Kedua edisi memuat cerita, mode dan peta yang sama. Pilih satu file untuk meneruskan perjalanan. Browser dapat memisahkan penyimpanan checkpoint tiap alamat file.

- **Pengaturan → Volume dialog** mengubah volume suara secara terpisah. Setel ke nol untuk memakai teks saja. Di edisi lengkap, ada sakelar **Komentar saat bermain** dan **Efek lokasi dan benda**.
- **Log radio** di menu jeda atau tombol **J** memuat tombol putar ulang untuk transmisi yang punya rekaman. Saat suara karakter masuk, volume latar dan efek turun sementara.
- Sembilan peran memakai suara fiktif berbahasa Indonesia dari Sound. Dengarkan bagaimana siaran 93 FM meniru suara yang sudah dikenal. Sejumlah dialog hanya menyuarakan bagian dari teks. Baca teks lengkap untuk angka, alamat dan instruksi. Sebagian adegan serta percakapan opsional masih berupa teks saja.
- **Tanya tentang…** di Klinik Sudirman, IGD Cikini atau Klinik Harmoni membuka percakapan Raka dengan Bayu, dr. Mira atau Ratih. Di edisi lengkap, pertanyaan dan jawaban diputar berurutan. Gunakan tombol di sebelah nama untuk menghentikan atau memutar ulang. Menutup panel menghentikan percakapan.
- **Efek lokasi dan benda** di edisi lengkap menambah suara di sepuluh lokasi khusus, di jalan, dan di atap. Dengarkan langkah di rusun, tetesan air dan gonggongan di Gang Melati, serta bunyi kereta di loket. Suara genset mengikuti jarak dan arah pandang selama misi Bayu.
- Gerbang MRT, sakelar, tas, tangga, bel sekolah dan kaca pecah punya efek tersendiri. Kaca yang pecah di dekatmu terdengar berbeda dari kejauhan. Efek zombie memakai koleksi sebelumnya.

## Apa yang berubah di 6.0

[Sudut pandang pemain](../../tests/jalan-6.0.jpg) · [Pemburu di HP lanskap](../../tests/pemburu-6.0.jpg) · [Tas lapangan](../../tests/tas-6.0.jpg) · [Hasil pengujian](PLAYTEST.md)

**Coba jalur ini terlebih dahulu.** Buka Mode Cerita dan dengarkan panggilan Sari. Nyalakan pemancar Bundaran HI. Lalu buka **Jejak → Jelajah kota**, pilih minimarket, cari panel biru dan matikan alarm sebelum ke kasir. Periksa peti di tengah gedung. Dari **Tas → Pulihkan data**, putar arsip IGD dan tentukan apakah Raka menjawab panggilan.

### Mode Lain

| Mode | Tujuan |
| --- | --- |
| Horde | Bertahan dalam radius 28 meter. Kembali dalam 9 detik bila keluar. Gelombang ketiga dan kelipatannya membawa Pemburu. Rekor menyimpan gelombang terakhir yang dituntaskan. |
| Ekstraksi | Masuk ke tengah minimarket, rumah sakit dan peron MRT secara berurutan. Kembali ke titik awal dan jaga 10 detik. Batas waktu 9 menit. |
| Nightmare | Tuntaskan 11 misi dengan satu nyawa. Mulai dengan satu obat, cadangan peluru terbatas dan infeksi lebih cepat. |
| Jelajah bebas | Terbuka setelah menamatkan cerita. Semua senjata tersedia, rute bebas, tanpa batas waktu. |

Keempat mode ini berjalan terpisah dari checkpoint Mode Cerita. **Sulit** di Pengaturan adalah tingkat kesulitan kampanye dengan checkpoint.

### Bertahan hidup

- **I** membuka **Tas**. Maksimal delapan slot. Satu slot menampung tiga bahan atau dua barang sejenis. Geledah gedung, ambil persediaan dan tumbangkan musuh untuk menambah bahan. Komponen Laras Arus dihitung terpisah.
- **U** menyalakan senter. Rakit baterai, antivirus, molotov, ranjau atau umpan cadangan. Arahkan pandangan sebelum melempar molotov. Saat infeksi mencapai 100%, HP terus berkurang. Pakai antivirus atau cari pos kesehatan.
- Di toko biasa, buka Tas untuk membangun markas pemulihan dengan tiga bahan. Tingkatkan dengan empat bahan untuk mengatasi infeksi. Dekati pintu gulung tertutup untuk memasang barikade dengan satu bahan. Gunakan tombol interaksi untuk melepaskannya.
- **Z** untuk mengendap, **K** untuk menendang. Mengendap lalu hindar untuk meluncur. Dekati zombie dari belakang dengan senter mati atau lumpuhkan kakinya, lalu gunakan **G / Habisi** bila muncul. Di layar sentuh, buka **Tas** untuk gerak senyap, tendangan dan senter.
- Ganti senjata slot 7 di Tas antara pisau, golok, celurit, linggis dan bambu runcing. Pilih senjata api 1–5 untuk memasang peredam, optik atau magazen tambahan. DMR sudah punya optik.
- Perhatikan Pengintai saat mundur. Si Buta mendengar langkah dan tembakan. Peniru memakai suara radio sebagai umpan. Pemanjat mengejar di atap. Sarang melahirkan pelari, sedangkan Pemburu bisa kembali setelah kamu lolos.

### Jejak dan arsip

Sembilan tujuan baru mencakup minimarket, gang kampung, masjid, apartemen, MRT, rumah sakit, mal, SPBU dan sekolah. Gunakan interaksi di tangga atau eskalator untuk pindah lantai. Loket dan peron gelap menempati dua ruang terhubung. Perhatikan petunjuk di HUD saat masuk ke tujuan Jejak.

Setelah menggeledah 1, 3 dan 5 gedung berbeda, buka tiga arsip berurutan lewat Tas. Respons pertama tersimpan. Jika warga yang dikawal terancam terlalu lama, pilih menggunakan obat, mengorbankan 25 HP untuk melindunginya, atau meninggalkannya secara permanen.

## Mode Cerita

Pilih **Mode Cerita → Mulai Cerita**. Misi pertama dimulai di Sudirman. Ikuti panah kuning sekitar 62 meter ke Bundaran HI. Masuk ke lingkaran kuning dan bertahan selama 12 detik. Saat hitungan berhenti, dekati panel dua garis lalu tekan **G** atau ketuk **Sambung panel**. Kembali ke lingkaran sampai waktunya habis.

- **Tujuan aktif** ada di kiri atas. Nomor misi, lokasi, jarak dan instruksi berubah saat kamu mendekati sasaran, mengaktifkan pemancar, menghadapi bos atau menunggu evakuasi. Penanda di tengah layar bisa menunjukkan belokan terdekat. Jarak di kiri atas diukur langsung ke sasaran.
- **Tekan L** atau **ketuk tujuan** untuk menjeda aksi dan membaca alasan misi, langkah yang tersisa, peta dan riwayat misi. Tekan L lagi untuk melanjutkan. Menu jeda juga menyediakan **Tujuan cerita**.
- **Tiga babak** membagi 11 misi. *Suara Sari* dimulai di Sudirman. *Yang meniru kita* dimulai setelah pemancar Gambir aktif. *Dua ketuk* dimulai setelah jalan di Glodok terbuka. Layar pergantian babak memberimu waktu membaca tujuan baru.
- **Kuning** menandai cerita utama. **Toska** menandai tujuan pilihan dari **Jejak** atau peta. Untuk kembali, buka rincian misi dan pilih **Ikuti cerita**. Pengawalan yang belum selesai dibatalkan bila kamu mengganti rute. Misi penyintas yang sudah diterima tetap tercatat.
- **Lanjutkan Cerita** membuka ringkasan pada checkpoint terakhir dan menyorot kembali rute utama. Pilih kembali rute sampingan di Jejak bila ingin melanjutkannya.

## Posko 04 · 5.4

Dari ambulans, belok kiri ke bengkel di Sudirman. Dekati pintu gulung bertanda dua panah hijau. Tekan **G** atau ketuk **Buka pintu**. Di dekat tumpukan ban, cari tanda kuning Dini. Tenda Posko 04 berada di seberang jalan, di belakang titik awal.

- **Pintu gulung** bisa dibuka atau ditutup dari kedua sisi dalam setengah detik. Pintu tertutup menahan tembakan dan mengalihkan jalur zombie. Kosongkan ambang sebelum menutupnya. Tiap gedung juga punya dua akses tanpa penghalang.
- **Kaca bergaris** di sisi utara gedung dapat dipecah dengan tombol aksi, tembakan, tebasan atau ledakan dekat kaca. Pecahannya membuka jalan. Bunyi kaca menaikkan kebisingan dan bisa membangunkan zombie di dekatnya.
- **Tanda hijau di atas meja** menunjukkan barang yang bisa diambil. Ada dua bungkus makanan per warteg, kedai soto dan kedai kopi. Simpan maksimal dua. Saat stamina mencapai 15 atau kurang, satu bungkus otomatis memulihkan hingga 50 stamina dan 15 HP. Dua kotak di tiap apotek masing-masing memberi satu obat, hingga batas lima. Saat tas penuh barang tetap ada.
- **Jejak** atau **N** menunjukkan Dini di bengkel, Iwan di warteg dan Bu Yati di apotek. Ajak satu orang setiap kali. Warga akan berhenti bila didekati zombie, saat kamu naik ke atap atau bersembunyi, atau bila tertinggal lebih dari 13 meter. Dekati lagi dan bersihkan jalurnya. Mengganti rute lewat Jejak atau peta membatalkan pengawalan.
- **Di Posko 04**, masuk lingkaran hijau bersama warga. Singkirkan zombie di dekat mereka selama tiga detik. Tiap penyelamatan memberi satu komponen dan satu obat bila masih muat. Warga yang selamat tinggal di tenda dan pesannya tercatat di Log radio. Kumpulkan ketiganya untuk pesan keluarga terakhir.
- Checkpoint menyimpan pintu dan kaca yang berubah, isi tas, barang yang diambil dan warga yang sudah aman. Pengawalan yang belum tuntas dimulai lagi di tempat persembunyian warga saat memuat checkpoint. Seperti sebelumnya, pemain memulai ulang dengan HP penuh dan setidaknya dua obat.

## Hujan di Sudirman · 5.3

Dari ambulans, lihat ke kanan menjelang zebra cross. Di situ ada gerobak nasi goreng Bang Adi. Panci masih beruap, kursi sudah jatuh. Di seberang jalan ada motor pengantar dengan helm yang tertinggal. Gerobak dan motor menghalangi gerak. Panel BBM aktif tetap ditandai merah pada mobil dan bus.

- Perhatikan papan elektronik di simpang. Jamnya berjalan mulai pukul 02.17. Siaran berubah saat listrik padam dan evakuasi dimulai.
- Hujan memercik di aspal dan atap. Langkah meninggalkan riak. Tembakan, ledakan dan pendakian bisa mengusir kawanan burung di dekat atap.
- Balik arah dari ambulans untuk mencari warteg. Lihat catatan di dinding, lalu cari sambungannya di bengkel dan apotek. Delapan jenis ruko memiliki pesan warga dan papan layanan masing-masing. Catatan ini bisa dibaca langsung di dunia permainan tanpa tombol tambahan.
- Saat listrik padam, kipas di plafon berhenti. Opsi pengurangan kilatan juga menghentikan kipas dan kedipan lampu simpang serta menonaktifkan riak langkah.

Seluruh tambahan lingkungan versi ini dibuat dengan kode. Model gerobak, motor dan interior dipakai ulang. Tekstur papan toko dan rambu dibuat di satu kanvas berukuran 1280 × 1280 pada mode seluler atau 1792 × 1792 di desktop. Tidak ada unduhan tambahan.

[Sudirman](../../tests/sudirman-5.3.jpg) · [Gerobak](../../tests/gerobak-5.3.jpg) · [Catatan di warteg](../../tests/catatan-5.3.jpg)

## Jebakan BBM · 5.2

Di Sudirman, cari drum merah di dekat barikade pertama. Setelah melewatinya, perhatikan sedan yang melintang di seberang zebra cross. Ada satu drum lagi di dekat mobil. Mundur sebelum menembak.

- **Mobil dan bus** punya panel merah bertuliskan **BBM** di kedua sisi. Incar salah satunya. Alarm memancing zombie biasa selama 1,85 detik sebelum kendaraan meledak. Bangkai kendaraan tetap bisa dipakai sebagai pelindung. Ambulans dan kendaraan yang sudah terbakar tidak memiliki panel aktif.
- **Drum merah** ditandai kotak jingga di peta. Lempar radio dengan **T** atau tombol **Umpan** di dekat drum, tunggu kawanan berkumpul lalu tembak. Drum meledak nyaris seketika. Ledakan lain, termasuk dari Peledak dan Pelontar 40, juga bisa memicunya.
- **Jaga jarak** di luar radius ledakan 5,3 meter untuk drum dan 6,2 meter untuk kendaraan. Api di jalan masih melukai pemain dan zombie selama 4,6 sampai 5,6 detik. Kebisingan bisa memancing gelombang baru.
- **Tiga eliminasi** dari satu rangkaian ledakan BBM beserta apinya langsung memulihkan umpan. Jumlah eliminasi BBM muncul di akhir permainan. Jebakan yang sudah habis dicatat saat menyimpan checkpoint.

[Panel tangki di Sudirman](../../tests/tangki-5.2.jpg) · [Ledakan berantai](../../tests/ledakan-5.2.jpg)

Inspirasi taktik ini berasal dari [panduan Days Gone di PlayStation Blog](https://blog.playstation.com/2021/05/18/days-gone-is-available-on-pc-today-get-started-with-survival-tips/) tentang memancing kawanan dan [panduan Left 4 Dead 2 di Prima Games](https://primagames.com/eguides/left-4-dead-2-eguide/essentials/weapons-and-equipment/explosive-objects-carry-only) tentang api yang menutup jalur.

## Jakarta setelah evakuasi · 5.1

Di Sudirman, ambulans rusak tertinggal di dekat barikade. Jalan tengah dan tangga klinik di sebelah kanan tetap terbuka. Perhatikan jendela kantor, poster karantina, pepohonan dan langit dari atap. Asap dan percikan muncul di atas kendaraan yang terbakar. Opsi **Kurangi kilatan, guncangan & percikan** meniadakan sambaran kilat.

Ada 17 korban di sepanjang rute. Petugas, penumpang, tas dan dokumen yang tercecer ini menjadi bagian dari pemandangan. Peti hijau tetap menandai perbekalan yang bisa diambil. Hati-hati saat mendekati tubuh di dalam gedung, beberapa di antaranya masih bisa bangun.

[Tampilan awal di Sudirman](../../tests/sudirman-5.1.jpg) · [Pemandangan menuju Monas](../../tests/monas-5.1.jpg)

## Rute kabur di 5.0

- Lompat melewati barikade dengan **C**. Dekati tangga kuning di sebelah barat Klinik Sudirman, lalu tekan **C** atau **G** untuk naik. Coba menyeberang ke gudang. Pelari bisa menyusul lewat tangga. Jatuh ke jalan menimbulkan bunyi dan menguras stamina.
- Tiap gedung punya lemari hijau. Putus pandangan musuh atau lempar umpan, tekan **G** di depan lemari lalu intip lewat kisi-kisinya. Tekan **G** lagi sebelum napas habis. Kalau zombie melihatmu masuk, ia bisa mendobrak pintu. Lemari terkunci selama pertarungan bos dan saat menjaga genset.
- Perhatikan ketukan dan tanda garis di panel pemancar. Hitungan pertahanan terhenti ketika sambungan rusak. Ada mayat di dalam gedung yang bangun kalau kamu mendekat atau membuat suara keras.
- Bidikan sentuh sekarang manual secara bawaan. Bantuan bidik bisa diaktifkan di pengaturan. Hati-hati dengan pelontar jarak dekat di Normal, Sulit dan Nightmare.

## Petunjuk antarmuka dan pertempuran

- Berlian emas menandai tujuan. Bila jalur langsung tertutup, panah toska menunjukkan titik berikutnya yang bisa dicapai di rute. Jarak di bawahnya dihitung sampai titik tersebut. Merah menandai boss.
- Garis di bawah nama misi menunjukkan kemajuan pertahanan. Garis di bawah amunisi menandai waktu isi ulang. Persediaan punya batas sesuai bekal awal dan maksimal lima obat. Peti hijau tetap tersedia jika bekal sudah penuh.
- Serangan khusus boss punya indikator waktu di bawah bar nyawa. Saat jalur terjangan Induk memerah, geser ke samping. Kalau ia menabrak tembok, gunakan jeda untuk membalas. Peludah melontarkan asam ke posisi pemain saat ia membidik. Segera keluar dari lingkaran hijau.
- Tiga variasi jumpscare memakai model 3D yang sudah dimuat. Simulasi berhenti sebentar selama wajah memenuhi layar. Opsi kurangi gerakan menahan kamera di satu posisi. Matikan **Jumpscare** untuk meniadakan adegannya.
- [Catatan playtest dan beban render](PLAYTEST.md) memuat cara mengulang tes kampanye dan batas pengukuran.

## Gerakan dan pertarungan

Saat zombie menarik satu tangan ke belakang, bersiap menangkis atau hindari arah cakaran. Pelari menyerang lebih cepat. Musuh besar perlu waktu lebih lama untuk mengayun. Tembakan kuat ke lutut memperlambat zombie biasa secara permanen. Tembakan kepala menghasilkan reaksi yang lebih kuat. Bilah punya gerakan tusuk, sapuan, dan hantaman dari atas dengan jeda singkat saat mengenai sasaran.

Opsi **Kurangi kilatan, guncangan & percikan** mematikan percikan di layar dan jeda benturan. Luka dan partikel di dunia 3D tetap terlihat.

## Jejak kota

Untuk misi pilihan, pilih **Jejak** atau tekan **N**. Bayu ada di klinik sekitar 20 meter ke timur dari posisi awal. Ikuti panah toska, masuk lewat pintu bergaris toska dan tekan **G** di tengah bangunan atau ketuk tombol interaksi. Pilih **Cerita utama** di Jejak untuk kembali ke kampanye. Misi pilihan tetap tercatat walaupun rute diganti.

| Penyintas | Lokasi dan permintaan | Dampak |
| --- | --- | --- |
| Bayu | Klinik Sudirman. Nyalakan genset di toko listrik dan jaga sembilan detik. | Busur senyap saat menerima permintaan. Waktu isi ulang turun 24% setelah selesai. |
| dr. Mira | IGD Cikini. Sesudah mengambil serum, cari tas sampel yang dibawa Kondektur di simpang rel. | Obat memulihkan 75 HP. Saat tiga jalur merah muncul, geser ke celahnya. |
| Ratih | Klinik Harmoni. Sesudah menyalin arsip, buru Sang Penyiar di simpang barat. | Jeda umpan turun ke 12 detik. Putus gelombang ungu dengan melempar umpan atau jauhi pusatnya. |

Untuk memburu bos wilayah, terima permintaan penyintas dan ikuti rutenya lewat Jejak. Mereka kembali ke wilayah asal jika pemain menjauh lebih dari 44 meter. Setelah membantu warga, gelombang biasa berhenti muncul di sekitar tempat mereka berlindung selama tidak ada pertahanan aktif. Musuh yang sudah mengejar tetap bisa masuk.

Ada empat kemungkinan akhir. Keputusan di studio radio menutup misi penyintas. Untuk membuka pilihan tambahan, selesaikan ketiganya sebelum bersiaran. Jika memilih siaran ganda, Ratih mengalihkan kawanan sebentar pada detik kesembilan pertahanan terakhir. Log radio menyimpan petunjuk untuk loker kantor pos. Adegan pembuka dan penutup memakai kamera dalam game dan bisa dilewati.

## Misi utama

Peta fiktif berukuran 502 × 502 meter. Semua 140 blok gedung punya lantai dasar yang dapat dimasuki. Sebanyak 30 atap memiliki tangga dan ada 11 jembatan antargedung. Apartemen dan mal memiliki lantai tambahan. Lantai atas lainnya dan Monas berfungsi sebagai latar. Ketuk blok di peta lalu pilih namanya untuk memasang rute. Ruangan yang selesai diperiksa berubah gelap di peta. Peti medis hijau diambil otomatis ketika persediaan berkurang. Geledah peti investigasi di tiap lokasi untuk mendapat komponen satu kali. Rakit Laras Arus di peti setelah mengumpulkan tiga komponen. Sisanya bisa ditukar dengan amunisi. Ikuti garis kuning ke tujuan berikutnya.

1. Dari Sudirman, pertahankan pemancar **Bundaran HI** selama 12 detik. Saat listrik mati, sambungkan panel dua garis.
2. Masuk ke **IGD Cikini** dan ambil serum di tengah gedung.
3. Bertahan 16 detik di pemancar **Gambir**.
4. Tembak **Si Penjerit** di Pasar Baru saat ia menarik napas untuk mencegahnya memanggil kawanan.
5. Cari sekring di **Depot 17, Kemayoran**.
6. Bertahan di dekat server **Arsip Kota, Kota Tua** selama 10 detik untuk menyalin berkas.
7. Kalahkan **Si Jagal** di Glodok. Tinggalkan lingkaran merah sebelum hantamannya mendarat.
8. Pertahankan pemancar terakhir di **Harmoni** selama 20 detik. Dengarkan pesan Sari sebelum mencabut salah satu panel.
9. Masuki studio **Radio 93 FM, Tanah Abang** dan pilih balasan. Keputusan ini tersimpan di checkpoint dan menentukan akhir cerita.
10. Hindari terjangan **Induk Wabah** di Monas. Serang kepalanya setelah ia lewat.
11. Capai helikopter di utara Monas. Jika memandu ambulans, bertahan di lingkaran selama 15 detik.

Keluar dari zona pertahanan menjeda hitungan. Setiap tujuan selesai menyimpan checkpoint. Jika gugur, lanjutkan dari checkpoint terakhir dengan persediaan baru. **Mulai Misi** meminta konfirmasi sebelum mengganti progres yang tersimpan.

## Senjata

| Slot | Senjata | Kegunaan |
| --- | --- | --- |
| 1 | SS-2 | Tembakan otomatis untuk jarak sedang |
| 2 | Pompa 12 | Delapan proyektil per tembakan, efektif dari dekat |
| 3 | Pistol | Cadangan tak terbatas, tetap perlu isi ulang |
| 4 | SMG-9 | Rentetan cepat dengan magasin 42 butir |
| 5 | Rajawali DMR | Bidikan teleskopik dan tembakan yang menembus barisan |
| 6 | Pelontar 40 | Ledakan radius sekitar lima meter pada titik benturan atau batas jangkauan |
| 7 | Pisau taktis | Satu sasaran, cepat, tanpa biaya stamina |
| 8 | Pedang | Menyapu hingga enam musuh, 12 stamina |
| 9 | Kapak damkar | Memecah zirah, hingga dua sasaran, 19 stamina |
| 0 | Busur senyap | Satu anak panah per isi ulang tanpa menaikkan kebisingan |
| V | Laras Arus | Menyambar hingga lima sasaran berdekatan dan membuat zombie biasa terhuyung |

## Bertahan hidup

- Saat memakai senjata jarak dekat, tunggu zombie mengangkat tangan dan muncul lingkaran oranye di bidikan. Tangkis cakaran dari depan untuk membalas dan mengembalikan 28 stamina. Terjangan, asam dan ledakan tetap harus dihindari.
- Garis kuning di antara nyawa dan stamina menunjukkan kebisingan. Tembakan berturut-turut memancing satu gelombang tambahan. Pakai bilah untuk memberikan waktu agar kebisingan turun.
- Arahkan ke jalan kosong lalu gunakan **Umpan**. Radio mengulang dua ketukan selama lima detik. Zombie dengan jalur terbuka ke radio akan berbelok. Bos, zombie yang baru tertembak atau telanjur dekat, serta Peledak yang siap meletus akan terus menyerang. Jeda pemakaian 23 detik.
- **Peludah** (hijau kekuningan) menandai area serangan sebelum asam aktif. **Peledak** (jingga) bisa memicu ledakan berantai. **Lapis Baja** (ungu di radar) rentan terhadap serangan kepala dan kapak.

## Kendali

| Aksi | Komputer | Layar sentuh |
| --- | --- | --- |
| Jalan dan lari | WASD dan Shift | Stik kiri, dorong penuh untuk lari |
| Lihat sekitar | Mouse atau tombol panah | Usap sisi kanan |
| Tembak | Tahan klik kiri atau E | Tahan tombol bidik dan geser untuk membidik |
| Bidik | Klik kanan | Geser jari saat menembak |
| Lompat / naik tangga | C | Panah atas |
| Masuk atau keluar lemari / gunakan panel | G | Tombol interaksi |
| Balik badan | X | Ketuk dua kali di area kanan kosong |
| Ganti senjata | Q, roda mouse, 1–9, 0 atau V | Dua panah |
| Rincian misi | L | Ketuk tujuan di kiri atas |
| Jejak kota | N | Jejak |
| Periksa lokasi / bicara | G | Tombol interaksi di dalam gedung |
| Lewati adegan | Spasi, Enter atau Esc | Lewati |
| Buka arsenal | B | Ketuk nama senjata |
| Isi ulang | R | Panah melingkar |
| Serang jarak dekat | F atau tahan klik kiri dengan bilah | Pisau atau tahan serang dengan bilah |
| Tangkis dengan bilah | Klik kanan atau R | Perisai |
| Lempar radio | T | Umpan di dekat radar |
| Log radio | J | Jeda lalu Log radio |
| Hindar | Spasi sambil bergerak | Panah ganda |
| Obati | H | Tanda plus |
| Peta dan jeda | M dan P atau Esc | Tombol pojok kanan atas |

Pada layar sentuh, tahan tombol tembak saat memakai DMR untuk menggunakan teropong. Stamina perlu pulih setelah berlari atau menghindar. Ketika darah menipis, detak jantung menguat.

## Berkas pengembangan

- **atmosphere.js** menggambar langit, jendela dan efek kebakaran. **streetart.js** membuat satu atlas tekstur untuk pepohonan, poster dan detail permukaan. **aftermath.js** membentuk kendaraan serta model korban statis. Tangkapan layar di folder uji tidak dimuat oleh game.
- **fuel.js** mengatur panel tangki, drum, alarm, kerusakan, api dan ledakan berantai. Semua tekstur tambahannya digambar lewat Canvas. Efek suaranya memakai ulang klip lokal.
- **escape.js** mengatur ketinggian, atap, lemari, penyergapan dan panel pemancar.
- **story.js** berisi narasi dan instruksi tiap misi. **briefing.js** menggambar peta dan menampilkan progres. **arah.js** menggambar hingga empat panah jalan memakai satu tekstur Canvas kecil.
- **game.js**, **combat.js** dan **campaign.js** mengatur navigasi, misi, pertempuran, musuh, checkpoint dan input.
- **expedition.js** menangani penyintas, jejak, perburuan, inventaris dan loker. **survivors.js** membuat model warga, genset dan senjata hadiah. **streets.js** mengatur toko dan perabot bersama. **cinema.js** mengendalikan kamera dan adegan cerita.
- **runmode.js** mengatur tantangan. **survival.js** mengatur tas, senjata tangan, jebakan, modifikasi, markas dan infeksi. **memori.js** merender arsip dengan kamera 3D kecil dan menyimpan pilihan cerita.
- **sinema.js** menangani langit, cahaya, pantulan dan bayangan. **teror.js** mengatur enam varian dan ritme teror. **distrik.js** menambahkan tujuan dan interaksi khusus.
- **pintu.js** mengelola pintu, kaca, pecahan, persediaan dan tombol aksi. **warga.js** mengelola pengawalan dan Posko 04 dengan peta jarak yang juga dipakai oleh zombie.
- **kota.js** menangani gerobak, motor, papan, kipas, dan cerita di ruko. **hujan.js** menggerakkan hujan, dedaunan, bendera dan burung.
- **city.js** dan **districts.js** membangun kota, interior, cuaca, pencahayaan dan penyesuaian resolusi otomatis di HP.
- **infected.js** menghasilkan mesh, tulang, animasi langkah dan serangan zombie. Tiga tingkat detail berbagi tekstur yang sama. **anatomy.js** menggambar detail permukaan dan percikan lewat Canvas. Animasi kaki memakai jarak tempuh dan sudut sendi paha serta lutut. Di perangkat sentuh dan mode Ringan, maksimal empat model terdekat memakai detail penuh. **models.js** membuat senjata dan helikopter.
- **ui.js**, **style.css** dan **index.html** menangani menu, suara dan preferensi.
- **assets/audio.js**, **assets/effects.js** dan **assets/foley.js** memuat 21 klip Sound terkompresi untuk Web Audio. Rekaman mendapat penyesuaian volume, posisi stereo, efek pantulan dalam ruangan, dan pemotongan pada beberapa efek.
- **voice/bank.js** memuat potongan MP3 lokal dari Sound. Hanya klip terpicu yang didekode. **dialogue.js** mengelola filter, prioritas dialog dan cache hingga lima klip di perangkat sentuh atau sepuluh di desktop. Versi sumber memuat paket lengkap.
- Jalankan `node voice/build.cjs` untuk memperbarui [daftar dialog utama](../../voice/dialogue.json). Jaga kesesuaian ID dan teks di **dialogue.js** bila mengubah urutan dialog. Letakkan rekaman pengganti berizin untuk ID yang sudah ada di `voice/<id>.mp3` dan jalankan `node pack.cjs` untuk menghasilkan kedua file portabel. Jangan masukkan berkas sumber rekaman privat ke paket.
- **assets/materials.js** memuat tiga lembar tekstur WebP. [Catatan ilustrasi](../../ART.md) memuat prompt dan lokasi aset ImageGen. Game tidak mengunduh model 3D atau aset saat dimainkan.
- Three.js r160, Anton, Barlow Condensed, dan IBM Plex Mono disertakan lokal. Teks lisensi masing-masing berada di `vendor`.

Referensi desain meliputi pembahasan [Valve tentang ritme ancaman](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf) dan [catatan tim audio Techland](https://dyinglightgame.com/news/sounds-of-dying-light-audio-devblog/). Game ini mengatur gelombang berdasarkan kebisingan dan memisahkan bunyi ayunan, benturan dan tangkisan.

Untuk perluasan kota, [panduan Days Gone](https://www.playstation.com/en-dk/editorial/your-survival-guide-to-the-threat-filled-world-of-days-gone/) memberi inspirasi untuk mengurangi ancaman di sekitar tempat yang sudah dibantu. [Panduan Dying Light 2](https://outpost.dyinglightgame.com/img/events/12/DL2SH_The_Pilgrims_Handbook.pdf#page=13) membahas dampak pilihan pemain terhadap warga. Di Jakarta Berdarah, bantuan ketiga penyintas mengubah pilihan terakhir di studio.

Setelah mengubah sumber, jalankan `node pack.cjs` dari folder ini untuk memperbarui versi portabel. Hanya langkah pengemasan ulang ini yang memerlukan Node.js.
