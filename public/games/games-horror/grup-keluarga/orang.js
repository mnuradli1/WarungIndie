'use strict';
/* Isi cerita: anggota grup, catatan Ibu, kebiasaan menulis, dan semua kalimat. Semua tokoh karangan. */
const tarik = (s, n) => s.replace(/([A-Za-z])([.?!]*)$/, (m, a, b) => a.repeat(n || 4) + b);
const ORG = {
  raka: { n: 'Raka', ap: 'kakakmu', w: '#2f6f8f', f: 118, note: 'Anak sulungku. Tidak pernah pakai huruf besar, tidak pernah pakai titik. Bekas luka di dagunya karena jatuh dari pohon jambu.',
    gaya: s => s.toLowerCase().replace(/[.!]/g, ''), tanya: 'Kamu dulu jatuh dari pohon apa?', jwb: 'pohon jambu lah. dagu gua masih ada bekasnya.', slh: 'Jatuh… dari pohon. Pohon yang tinggi.', kunci: 'jambu',
    tiba: ['Gua sudah di depan.', 'Bukain dong, hujannya gila.'], foto: 'Nih muka gua.', vn: 'woi, udah di teras nih, dingin banget, bukain', vh: 'Jaket basah semua, tapi ya sudah.', masuk: 'Akhirnya. Gua di ruang tamu, ngeringin baju.', lama: ['Lu tidur apa gimana?', 'Gua lihat ada orang di ujung jalan. Cepetan.'], hilang: 'Kok gua dikeluarin sih. Nara? Ada orang di belakang gu' },
  wiwik: { n: 'Tante Wiwik', ap: 'adik Ibu', w: '#a8406a', f: 232, note: 'Adikku. HURUF BESAR SEMUA kalau menulis, dari dulu begitu. Kucing kesayangannya bernama Bolang.',
    gaya: s => s.toUpperCase(), tanya: 'Nama kucing Tante siapa?', jwb: 'Bolang! Aduh, tadi lupa Tante titipkan ke tetangga.', slh: 'Kucing Tante… ya kucing Tante. Bukakan dulu.', kunci: 'Bolang',
    tiba: ['Nara, Tante sudah sampai.', 'Tante di teras. Bukakan ya sayang.'], foto: 'Ini Tante, biar kamu percaya.', vn: 'nara sayang, ini tante, bukakan pintunya, tante kedinginan', vh: 'Payung Tante hilang diterbangkan angin.', masuk: 'Alhamdulillah sudah di dalam. Tante rebus air dulu.', lama: ['Kok belum dibuka?', 'Nara, lampu teras kamu kedip-kedip terus.'], hilang: 'Lho kenapa Tante dikeluarkan? Nara, ini siapa yang pegang tangan Tan' },
  darto: { n: 'Om Darto', ap: 'suami Tante Wiwik', w: '#8a6a2a', f: 92, note: 'Suami Wiwik. Menulis pakai dua titik terus.. seperti ini.. Tidak bisa makan ikan, langsung gatal.',
    gaya: s => s.replace(/[.!]/g, '..').replace(/,/g, '..').toLowerCase(), tanya: 'Om tidak bisa makan apa?', jwb: 'Ikan. Kenapa, kamu masak ikan? Jangan ya.', slh: 'Om bisa makan apa saja. Apa saja yang ada di rumah.', kunci: 'ikan',
    tiba: ['Om sudah di depan rumah.', 'Tolong bukakan pintunya, kaki Om pegal.'], foto: 'Ini Om, sudah di teras.', vn: 'nara, ini om, sudah di teras, tolong bukakan', vh: 'Mobil Om tinggal di bawah, jalannya longsor.', masuk: 'Om sudah di dalam. Om jaga ruang tamu ya.', lama: ['Om masih di sini lho.', 'Jangkriknya kok tiba-tiba diam semua.'], hilang: 'Nara, Om kok dikeluarkan. Ini kok ada yang manggil Om dari keb' },
  sisi: { n: 'Sisi', ap: 'sepupumu, 9 tahun', w: '#c9761e', f: 330, note: 'Anak Wiwik. Kalau menulis, huruf paling akhir selalu ditarik panjanggg. Bonekanya bernama Pak Kumis.',
    gaya: s => tarik(s.replace(/[.!]/g, '').toLowerCase()), tanya: 'Nama boneka kamu siapa?', jwb: 'Pak Kumis! Dia basah, kasihan.', slh: 'Boneka aku namanya Kak Nara.', kunci: 'Pak Kumis',
    tiba: ['Kak Nara aku sudah sampai', 'Bukain dong kak aku takut di luar'], foto: 'Ini aku', vn: 'kak nara, ini sisi, bukain pintunya, aku takut', vh: 'Aku duluan lari, papa masih kunci mobil', masuk: 'Aku sudah di dalam kak, aku di sofa', lama: ['Kak cepetan', 'Kak ada tante-tante duduk di ayunan'], hilang: 'Kakak kok aku dikeluarin. Kak, tantenya turun dari ayun' },
  mbah: { n: 'Mbah Uti', ap: 'ibunya Ibu', w: '#5d7a4a', f: 196, note: 'Ibuku. Tidak bisa mengetik sama sekali, hanya kirim pesan suara. Memanggilmu “Ngger”.',
    gaya: s => s, tanya: 'Mbah biasanya memanggil aku apa?', jwb: 'Ngger. Lha apa to, kok tanya begitu.', slh: 'Memanggilmu… Nara. Nara. Nara. Nara.', kunci: 'Ngger',
    tiba: ['Ngger, Mbah sudah di depan pintu.', 'Mbah diantar tukang ojek. Bukakan ya.'], foto: '', vn: 'ngger, ini mbah, wis neng ngarep lawang, bukakno', vh: 'Pelan-pelan saja, Mbah tunggu.', masuk: 'Mbah sudah duduk. Kamu jangan turun, kakimu masih sakit.', lama: ['Ngger, kok sepi sekali.', 'Ngger, di pohon itu kok ada orang jongkok.'], hilang: 'Ngger? Ngger, iki sopo sing nggandeng tangan Mb' },
  bapak: { n: 'Bapak', ap: 'bapakmu', w: '#3d4a6b', f: 100, note: 'Suamiku. Setiap pesan ditandatangani seperti surat. Dulu melamarku di terminal bus, hujan-hujan.',
    gaya: s => s + '\n— Bapak', tanya: 'Bapak melamar Ibu di mana?', jwb: 'Di terminal bus. Hujan. Ibumu tertawa.', slh: 'Di rumah ini. Di kamar tempat kamu sekarang.', kunci: 'terminal bus',
    tiba: ['Nara, Bapak sudah di depan pintu.', 'Tolong bukakan. Bapak capek menyetir.'], foto: 'Ini Bapak.', vn: 'nara, ini bapak, tolong bukakan pintunya', vh: 'Jalan ternyata sudah dibuka.', masuk: 'Bapak sudah di dalam.', lama: ['Kenapa lama sekali, Nara.', 'Kamu tidak percaya bapakmu sendiri?'], hilang: '' },
  ibu: { n: 'Ibu', ap: 'meninggal 40 hari lalu', w: '#b9b2a4', f: 215, note: 'Kartu nomor ini masih ada di laci kamar Ibu. Bapak yang membayar pulsanya setiap bulan.', gaya: s => s },
  asing: { n: 'Nomor tidak dikenal', ap: 'tidak ada di kontak', w: '#4a4a52', f: 60, note: '', gaya: s => s },
  aku: { n: 'Kamu', ap: '', w: '#2c2f55', f: 170, note: '', gaya: s => s }
};
const HIDUP = ['raka', 'wiwik', 'darto', 'sisi', 'mbah'];
const tulis = (id, s, ok = true) => ok ? ORG[id].gaya(s) : s;

/* petunjuk Ibu: huruf patah-patah. Yang rapi bukan Ibu. */
const BISIK = { teks: ['tu li san nya', 'ba ca la gi'], foto: ['fo to nya', 'li hat fo to'], suara: ['de ngar kan', 'su a ra nya'], telepon: ['ta nya di a', 'te le pon'], peta: ['pe ta', 'li hat pe ta'], pintu: ['li hat pin tu', 'ka me ra'], asli: ['bu ka kan', 'i tu a nak ki ta', 'ka si han di a'] };

const PEMBUKA = [
  [.6, 'wiwik', 'Nara sayang, sudah makan?'], [2.6, 'aku?', null],
  [2.2, 'raka', 'Tenang, gua bawa martabak.'], [2, 'darto', 'Jalan di Lereng Sewu longsor. Kita semua muter lewat jembatan.'],
  [2.6, 'sisi', 'Kak Nara sendirian ya di rumah'], [2.2, 'bapak', 'Listrik di sana mati sejak sore. Hemat bateraimu, Nara. Kakimu jangan dipakai jalan dulu.'],
  [2.6, 'mbah', '@ngger, mbah mau ikut empat puluh harinya ibumu, tunggu mbah ya'],
  [2.8, 'raka', 'Gua ketemu foto lebaran kemarin.'], [1.4, 'raka', '#keluarga'], [3.4, 'wiwik', 'Ya Allah, kakakku cantik sekali.'],
  [3, 'ibu~', 5.5], [1.5, 'sisi', 'Kok nomor bude lagi ngetik'], [3, 'raka', 'Hah.'], [2.4, 'bapak', 'Mungkin jaringan. Nomornya memang masih Bapak bayar.'],
  [2, 'ibu~', 4], [1.6, 'darto', 'Itu lihat, ngetik lagi.'], [2.6, 'bapak!', null]
];
const PIN = [
  '1. Pintu hanya boleh dibuka dari ponsel Nara.\n2. Kenali betul sebelum membuka. Satu saja yang salah, itu bukan dia.\n3. Kalau tangga berderit, matikan layar dan diam.\n4. Kalau nomor Ibu menelepon, angkat. Ibumu tidak pernah menelepon tanpa sebab.',
  '1. Pintu hanya boleh dibuka dari ponsel Nara.\n2. Kenali betul sebelum membuka. Satu saja yang salah, itu bukan dia.\n3. Kalau tangga berderit, matikan layar dan diam.\n4. Jangan angkat telepon dari nomor Ibu.',
  '1. Pintu harus dibuka.\n2. Jangan bertanya terlalu banyak.\n3. Kalau tangga berderit, nyalakan layar supaya kelihatan.\n4. Jangan percaya nomor Ibu.\n5. Keluarkan nomor Ibu.'
];
const PETUNJUK = { teks: 'cara menulisnya bukan kebiasaannya', foto: 'ada yang salah di fotonya', suara: 'ada yang salah di pesan suaranya', telepon: 'jawabannya di telepon salah', peta: 'titiknya di peta tidak di rumah', pintu: 'sosoknya di kamera pintu salah' };
const AKHIR = {
  utuh: ['Semua Sudah di Dalam', 'Pukul empat Bapak yang asli sampai, membawa tikar basah dan martabak dingin. Lima orang tertidur di ruang tamu.\n\nDi grup, satu pesan masuk. Kali ini hurufnya tidak patah.\n\n“Sudah lengkap. Ibu pamit dulu ya, Nak.”\n\nIbu keluar dari grup.'],
  kursi: ['Kursi Kosong', 'Bapak yang asli sampai menjelang subuh. Ia menghitung orang di ruang tamu, lalu menghitung sekali lagi.\n\nTidak ada yang bertanya kepadamu. Nama yang hilang masih ada di riwayat obrolan, dengan kalimat terakhir yang terpotong.\n\nIbu masih mengetik. Mungkin untuk memanggil mereka pulang.'],
  ibu: ['Nomor Tidak Aktif', 'Kamu mengeluarkan Ibu dari grup.\n\nTitik yang tadi berdiri di depan rumah, menghadap ke luar, hilang dari peta.\n\nBaru sekarang kamu paham ia sedang menjaga pintu.\n\n“Bapak” menjadikan dirinya admin. Kunci pintu terbuka sendiri.'],
  keluar: ['Kamu Keluar dari Grup', 'Kamu keluar, mematikan ponsel, dan menunggu pagi. Tidak ada yang naik ke kamarmu.\n\nPaginya kamu dimasukkan kembali. Obrolan tidak pernah berhenti. Ada ratusan pesan darimu sepanjang malam, ramah sekali, dan semua orang sudah kamu persilakan masuk.'],
  kamar: ['Terlihat', 'Pukul 03.40 akunmu mengirim satu pesan ke grup.\n\n“Sudah aman. Aku yang bukakan pintunya. Masuk semua ya.”\n\nTulisannya persis seperti tulisanmu.'],
  baterai: ['0%', 'Layar padam. Kamar gelap, hanya hujan.\n\nKamu menunggu matamu terbiasa. Di kaca hitam ponsel ada wajahmu, dan di sebelahnya satu wajah lagi yang juga sedang menunggu layar menyala.'],
  sendiri: ['Grup Ini Tinggal Kamu', 'Satu per satu kamu keluarkan, atau kamu biarkan di luar.\n\nAnggota: 1.\n\nDi teras ada lima pasang sandal basah. Grupmu sepi, sampai tulisan kecil itu muncul lagi di atas: “Kamu sedang mengetik…”']
};
/* semua selamat, tetapi peniru sempat dibukakan pintu */
const KURSI2 = 'Bapak yang asli sampai menjelang subuh. Ia menghitung orang di ruang tamu. Lima, lengkap.\n\nTetapi ada satu kursi lagi yang ditarik dari meja. Dudukannya basah, dan jejaknya menuju dapur. Tidak ada jejak yang keluar.\n\nKamu yang membukakan pintu untuknya. Ibu masih mengetik.';
