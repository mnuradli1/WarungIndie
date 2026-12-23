/* JAMUAN - naskah: surat, petunjuk, dan akhir cerita. Semua tokoh, rumah, dan jamuannya karangan. */
'use strict';
const NASKAH = {
  surat: ['Kak,', 'Aku diundang makan di rumah besar di ujung jalan tanah. Aku sudah ajak Kakak, tapi Kakak bilang nanti saja. Katanya jamuannya cuma ada setahun sekali, tepat waktu matahari lurus di atas kepala dan semua bayangan hilang.', 'Kakak masih ingat waktu aku hilang di pasar? Kakak menemukan aku di bawah meja tukang jahit. Habis itu Kakak ikatkan gelang benang merah di tanganku, supaya gampang dicari. Gelangnya masih aku pakai.', 'Kalau aku lama, jangan marah. Tolong kasih makan Kapten, ayam kita yang galak itu.', 'Nyonya rumahnya baik. Hanya saja, dari tadi aku perhatikan, ada yang aneh dengan caranya menjamu. Nanti aku ceritakan di rumah.'],
  suratTtd: 'Nara', suratKaki: 'Surat ini datang setahun yang lalu. Hari ini matahari lurus lagi.', suratKakiLain: 'Surat ini kamu temukan terselip di bawah pintu. Hurufnya mirip tulisan Nara. Mirip sekali.',
  petunjuk: {
    bayang: { judul: 'Hari tanpa bayangan', teks: 'Siang ini tidak ada yang punya bayangan. Jadi tidak ada cara membedakan mana tamu yang masih hidup.' },
    kedip: { judul: 'Yang hidup berkedip', teks: 'Para tamu tidak berkedip. Yang matanya masih berkedip berarti masih hidup seperti aku.' },
    hitung: { judul: 'Empat puluh satu kursi', teks: 'Ia menghitung kursi terus-menerus. Jumlahnya empat puluh satu, dan tidak satu pun disiapkan untuk dirinya.' },
    duduk: { judul: 'Ia tidak pernah duduk', teks: 'Selama menjamu, Nyonya Rumah tidak pernah duduk. Belum pernah ada yang mempersilakannya.' },
    undang: { judul: 'Ajak semuanya', teks: 'Tuan rumah tidak boleh menolak kalau semua tamunya yang meminta. Semuanya, bersamaan.' },
  },
  ingatan: [
    { tanya: 'Waktu kamu hilang di pasar, aku menemukanmu…', benar: 'di bawah meja tukang jahit', salah: ['di belakang kios ikan', 'di atas truk sayur'], suara: 'r_malah', jawab: 'Padahal yang nangis malah Kakak.' },
    { tanya: 'Habis itu kuikatkan di tanganmu…', benar: 'gelang benang merah', salah: ['pita biru', 'jam tangan Ibu'], berkedip: true },
    { tanya: 'Dan yang belum dikasih makan di rumah…', benar: 'Kapten, ayam kita', salah: ['Manis, kucing kita', 'Bruno, anjing kita'], suara: 'r_galak', jawab: '…Masih galak?' },
  ],
  hidangan: [
    null,
    { no: 'Hidangan pertama', nama: 'Nasi', sub: 'Makanlah seperti yang lain makan.' },
    { no: 'Hidangan kedua', nama: 'Kuah', sub: 'Kalau mereka tertawa, ikut tertawa.' },
    { no: 'Hidangan ketiga', nama: 'Lauk Tertutup', sub: 'Tundukkan kepala waktu piringnya lewat.' },
    { no: 'Hidangan keempat', nama: 'Kain', sub: 'Berdiri. Menghadap kain. Jangan menoleh.' },
    { no: 'Hidangan kelima', nama: 'Cermin', sub: 'Tidak ada lagi yang memberi contoh.' },
    { no: 'Hidangan keenam', nama: 'Penutup', sub: 'Matahari mulai turun.' },
  ],
  akhir: {
    tinggal: { huruf: 'A', nama: 'Kursi Empat Puluh Satu', teks: ['Nara berjalan pulang sendirian. Ia menoleh satu kali, waktu mejanya sudah tidak kelihatan.', 'Di rumah, ia selalu menyiapkan dua piring. Setahun sekali, tepat tengah hari, salah satunya habis sendiri.'], isyarat: 'Duduk kembali, dan tetap di sana.' },
    nara: { huruf: 'B', nama: 'Tidak Punya Adik', teks: ['Kamu pulang sebelum gelap. Tidak ada yang bertanya di mana Nara, sebab tidak ada yang ingat kamu punya adik.', 'Lama-lama kamu juga lupa. Hanya saja, tiap kali menyapu, kamu menemukan potongan benang merah.'], isyarat: 'Tunjuk orang yang kamu cari.' },
    lain: { huruf: 'C', nama: 'Bukan Aku', khusus: { wirya: 'Wirya tidak melawan. Ia cuma minta dipindahkan ke kursi di sebelah istrinya. Nyonya mengizinkan.', tari: 'Tari bilang tidak ada yang menunggunya di rumah. Itu tidak benar. Lampu terasnya menyala terus sejak tahun lalu.', karsa: 'Mbah Karsa mengangguk. Dulu ia yang menyuruh orang lain menunggu. Nyonya menyuapinya tanpa memandangnya sedikit pun.' }, teks: ['{nama}', 'Setahun kemudian, sebuah undangan terselip di bawah pintumu. Namamu ditulis rapi. Kamu kenal tulisan tangannya.'], isyarat: 'Tunjuk orang lain yang masih hidup.' },
    tamu41: { huruf: 'D', nama: 'Tambah', teks: ['Nasinya enak. Kamu tidak ingat sejak kapan kamu makan di sini, dan kamu tidak ingin ingat.', 'Di ujung meja ada tamu baru. Ia hanya pura-pura menyuap. Kasihan. Kamu menoleh kepadanya, seperti yang lain.', 'Di pergelanganmu ada benang merah. Entah punya siapa.'], isyarat: 'Telan terlalu banyak.' },
    duduk: { huruf: 'E', nama: 'Silakan Duduk', teks: ['Ia duduk sampai sore. Tidak ada yang minta diambilkan apa-apa.', 'Kamu dan Nara pulang lewat jalan tanah. Bayangan kalian sampai lebih dulu.'], isyarat: 'Lakukan sesuatu yang belum pernah dilakukan tamu mana pun. Ajak semuanya.' },
    habis: { huruf: 'F', nama: 'Empat Puluh Dua', teks: ['Ia selesai menghitung dan tidak marah. Ia hanya mengambil satu kursi lagi dari dalam rumah.', 'Sekarang mejanya untuk empat puluh dua orang. Tempatmu tepat di sebelah Nara. Bukankah itu yang kamu mau?'], isyarat: 'Biarkan ia selesai menghitung.' },
  },
};
