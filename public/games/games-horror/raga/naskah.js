'use strict';
/* Semua teks cerita. Kalimat suara dipakai sebagai teks tampilan, dibagi per kalimat. */
const SUARA = {
  h1: 'Selamat sore. Ini dokter Halim, dari klinik tidur. Saya sudah baca ceritamu. Malam ini, kunci pintu depan, lalu sembunyikan kuncinya. Tapi ingat. Tubuhmu tahu semua yang kamu lihat. Kalau kamu tahu tempatnya, ia juga tahu.',
  h2: 'Dokter Halim lagi. Malam ini, pasang kamera. Saya ingin kamu melihat sendiri apa yang ia lakukan. Dan jauhkan pisau dapur. Jangan sampai ia memegangnya.',
  h3: 'Kamu sudah lihat rekamannya. Ia berdiri di sana, menggerakkan mulutnya. Jangan dibaca. Ia akan bilang apa saja supaya kamu berhenti. Malam ini, ikat dirimu di tempat tidur.',
  h4: 'Dua pasang kaki. Jadi, ia sudah membawa orang lain masuk. Dengarkan saya baik-baik. Malam ini, jangan tinggalkan apa pun untuknya. Kunci. Pisau. Kursi. Semuanya.',
  h5: 'Jadi, kamu sudah tahu. Tidak apa-apa. Malam ini kamu tidak perlu tidur. Duduk saja di depan pintu, dan temani saya bicara.',
  h6: 'Ini dokter Halim. Pintunya macet. Tolong, buka dari sisimu.', h7: 'Bangun. Sudah pagi. Buka matamu.', h8: 'Ia lelah. Sebelas tahun, lalu habis. Kamu juga begitu nanti.', h9: 'Buka matamu!',
  t1: 'Nak, semalam kamu berdiri di teras, ya? Jam dua lewat. Saya panggil-panggil, kok tidak menoleh.', t2: 'Semalam saya dengar orang bicara dari rumahmu. Tapi suaranya bukan dari depan. Dari belakang.', t2k: 'Lho, kuncinya kan sudah kamu ambil sendiri semalam. Kamu ketuk jendela saya. Kamu bilang terima kasih.',
  t3: 'Yang dulu tinggal di situ namanya Ratmi. Sebelas tahun. Orangnya rajin tidur. Katanya, kalau dia kurang tidur, nanti malam tidak kuat menahan.', t4: 'Dokter? Dokter yang mana, Nak? Telepon di rumah itu sudah mati sejak zaman Ratmi. Kabelnya saja putus.', t4b: 'Kata yang punya rumah, Ratmi pindah. Tapi sandalnya masih di gudang. Orang tidak bisa pulang tanpa sandal, Nak.',
  t5: 'Malam ini lampu teras saya nyalakan sampai pagi. Biar kamu tahu, ada orang di luar.', ts: 'Sini, saya simpankan.', tj: 'Iya, iya. Walaupun kamu sendiri yang minta, tidak saya kasih.', tt: 'Semalam kamu datang lagi. Kamu minta kuncinya, pelan-pelan, sampai menangis. Tidak saya kasih. Tapi, Nak, itu benar suaramu.',
  x1: 'Nak, ini Bu Tini. Kok gelap sekali di sini. Bukakan, ya.', x2: 'Nak, bangun, Nak! Ada api! Bangun!',
  r1: 'Merem, Nduk. Merem...', r2: 'Tidur. Jangan bangun.', r3: 'Tahan. Sebentar lagi pagi.', r4: 'Belum. Itu bukan pagi.', r5: 'Terima kasih, Nduk. Sekarang, aku mau tidur.', r6: 'Jangan melek!', r7: '(bersenandung)',
  g1: 'Jangan kunci aku. Dia di belakang pintu. Aku cuma mau menahannya.', g2: 'Kuncinya, Bu. Tolong. Sudah hampir jam dua.', g3: 'Tidur saja. Biar aku.', g4: 'Kita pulang.', g5: 'Halo? Ada orang di luar? Tolong. Pintunya terkunci.', g6: 'Kamu bangun, ya?', g7: 'Aku dengar napasmu.', g8: 'Ini aku. Ragamu. Buka matamu. Sebentar saja.', g9: 'Selamat pagi, Bu Tini! Iya, tidur saya nyenyak sekali.'
};
const NAMA = { h: 'Dokter Halim', t: 'Bu Tini', r: 'Suara perempuan', g: 'Suaramu', x: 'Bu Tini' };

const NASKAH = {
  buka: [['Raga', 'Sudah enam malam kamu tinggal di rumah kontrakan ini.\nSudah enam pagi kamu bangun di tempat yang bukan ranjangmu.', 6.5], ['', 'Kemarin telapak kakimu penuh debu, dan kukumu patah dua.', 4.6], ['', 'Di samping telepon ada stiker: KLINIK TIDUR, dr. Halim.\nSore ini kamu angkat gagangnya. Kamu belum sempat menekan nomor,\ndan sudah ada yang bilang halo.', 7.5]],
  sore: {
    1: ['Sore pertama', 'Ia menyuruhmu menutup telepon, menunggu,\nlalu mengangkatnya lagi waktu berdering.'], 2: ['Sore kedua', 'Kamu mengembalikan semuanya ke tempat semula.\nTidurmu semalam terasa seperti tidur orang lain.'],
    3: ['Sore ketiga', 'Kamu mengembalikan semuanya ke tempat semula.\nLubang bekas pisau di selot itu tidak bisa kamu kembalikan.'], 4: ['Sore keempat', 'Kamu menyapu tepungnya. Jejak yang kedua lebih susah hilang.'], 5: ['Sore terakhir', 'Teleponnya tidak tersambung ke mana-mana.\nKamu duduk di depannya sejak siang, dan kamu tahu ia akan berdering.']
  },
  tidur: { 1: 'Pukul sebelas malam. Kamu mematikan lampu.', 2: 'Pukul sebelas malam. Lampu merah kamera menyala.', 3: 'Pukul sebelas malam. Kakimu mulai kesemutan.', 4: 'Pukul sebelas malam. Tidak ada yang tersisa untuknya.', 5: 'Pukul sebelas malam. Kali ini kamu yang memintanya datang.' },
  /* disuruh: apa yang diminta suara di telepon */
  suruh: { 1: 'Kata dokter: kunci pintu depan, sembunyikan kuncinya', 2: 'Kata dokter: pasang kamera, jauhkan kunci dan pisau', 3: 'Kata dokter: ikat kakimu, jauhkan kunci dan pisau', 4: 'Kata dokter: kunci, pisau, kursi. Jauhkan semuanya', 5: 'Kamu memutuskan: bantu ragamu menahan pintu belakang' },
  mimpi: {
    1: { keluar: ['Kamu ingat sedikit. Tangan di gagang pintu depan. Bukan ketakutan yang kamu rasakan di tangan itu, tapi terburu-buru, seperti orang menggendong anak keluar dari rumah yang terbakar.', 'g4'], tetap: ['Kamu ingat sedikit. Dahi menempel di kayu pintu belakang. Dingin. Kamu mendengarkan sesuatu, lama sekali, dan sesuatu itu juga mendengarkanmu.', null] },
    2: ['Kamu putar ulang bagian bibirnya di kepalamu. Tiga kata pertama selalu sama. JANGAN. KUNCI. AKU.', null],
    3: ['Kamu ingat sedikit. Ada tangan di tangan kirimu. Kecil, kasar, dingin sekali. Setiap kali kamu hampir terbangun, jempolnya mengusap punggung tanganmu.', 'r1'],
    4: ['Sekarang kamu ingat kalimatnya sampai habis.', 'g1']
  },
  catatan: {
    r1: ['Kertas di balik kalender', 'Tahun kedua.\n\nAku tidak gila. Aku sudah tanya mantri, tanya ustaz, tanya ibu. Semua bilang orang tidur memang bisa jalan.\n\nTapi aku jalannya selalu ke pintu yang sama. Dan bangunnya selalu dengan tangan pegal.\n\nR.'],
    r2: ['Kertas di bawah bak cuci', 'Tahun ketujuh.\n\nIa cuma bisa memanggil orang yang bangun. Itu sebabnya ragaku menunggu aku tidur dulu.\n\nJadi aku belajar tidur yang rajin. Jam sebelas sudah merem. Kalau ada yang memanggil, aku pura-pura tidak dengar. Kalau ia pakai suara ibuku, aku gigit bantal.\n\nR.'],
    r3: ['Kertas di dalam kardus gudang', 'Tahun kesebelas.\n\nKunci dari sini. Pisau di selot. Kursi di gagang. Tiga-tiganya, baru aku bisa istirahat sebentar.\n\nTanganku sudah tidak kuat. Kalau aku habis, nanti ada orang baru di rumah ini. Kasihan. Dia pasti takut pada badannya sendiri.\n\nBiar aku temani dulu. Aku belum bisa pulang, sandalku tidak ketemu.\n\nRatmi']
  },
  akhir: {
    utuh: ['Utuh', 'Pukul lima lewat sedikit. Ayam. Bau nasi dari rumah sebelah.\n\nKamu bangun di depan pintu belakang, dengan dua tangan di kayunya, dan tidak merasa takut pada tangan itu. Ragamu menahan pintu sepanjang malam. Kamu menahan mata.\n\nMalam ini jam sebelas kamu akan tidur lagi. Kalian berdua.'],
    sebelas: ['Sebelas Tahun', 'Sandal itu sudah tidak ada di depan pintu.\nDi lantai teras hanya ada satu pasang jejak basah, melangkah keluar, tidak kembali.\n\nPintu belakang diam. Selama sebelas tahun ada yang menahannya dari sini, dan semalam ia menahannya sekali lagi, sampai habis, supaya tidak perlu ada yang meneruskan.\n\nKamu tidur siang itu. Di ranjangmu. Dan bangun di ranjangmu.'],
    keluar: ['Kita Pulang', 'Kamu bangun di kursi tunggu terminal, memakai sandal yang tertukar, dengan tiket di genggaman. Ragamu membelinya sendiri. Dua lembar, entah kenapa.\n\nSebulan kemudian Bu Tini menelepon. Rumah itu sudah ada yang mengontrak lagi. Orang muda. Katanya ia sering jalan sambil tidur.\n\nKamu tidak tahu harus bilang apa.'],
    terjaga: ['Terjaga', 'Kamu membuka mata karena ada yang memintanya baik-baik.\n\nSejak itu kamu tidak pernah bisa tidur lagi. Ragamu berdiri di depan pintu, menunggu kamu merem supaya ia bisa bekerja, dan kamu tidak bisa.\n\nSuara di telepon menemanimu setiap malam. Ia sabar sekali.'],
    kosong: ['Raga Kosong', 'Pagi itu orang serumah lengkap: tubuhmu berdiri di teras, menyapa tetangga, menyiram tanaman, tersenyum dengan mata terbuka lebar.\n\nKamu melihat semuanya lewat celah di bawah pintu belakang.\n\nKamu mengetuk. Kamu mengangkat telepon. Suatu hari nanti pasti ada yang mengangkat di ujung sana.'],
    bangsal: ['Bangsal', 'Tangan yang melepuh, kuku yang lepas, bahu yang memar. Bu Tini yang memanggil ambulans.\n\nDi rumah sakit pergelanganmu diikat ke ranjang besi, dan kamu tidur nyenyak setiap malam. Tidak ada yang berjalan.\n\nPada malam keempat, perawat bercerita: rumahmu dibobol orang. Pintu belakangnya terbuka. Dari dalam.']
  },
  arti: { utuh: 'Pintu ditahan sampai pagi, dan matamu tidak pernah terbuka.', sebelas: 'Kamu menemukan tiga surat Ratmi dan mengembalikan sandalnya.', keluar: 'Kamu meminta ragamu membawa kalian pergi.', terjaga: 'Kamu membuka mata saat dipanggil.', kosong: 'Pintu belakang tidak cukup kuat.', bangsal: 'Ragamu terluka tiga kali karena dihalangi.' },
  pesan: { maaf: ['"Maaf. Aku tidak akan menguncimu lagi."', 'Kamu menulisnya dengan huruf besar, supaya bisa dibaca orang yang merem.'], tahan: ['"Tahan pintunya. Aku akan tidur."', 'Kalimat paling aneh yang pernah kamu tulis untuk diri sendiri.'], keluar: ['"Bawa kita keluar dari sini."', 'Pintunya akan ditinggalkan. Kamu mencoba tidak memikirkan orang berikutnya.'] }
};
