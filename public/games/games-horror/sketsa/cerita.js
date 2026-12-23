'use strict';
/* Seluruh naskah. Kunci pada UCAP dipakai juga sebagai nama rekaman suara. */
const Cerita = (() => {
  const UCAP = {}; // id -> teks
  const daftar = (awal, o) => { for (const k in o) UCAP[awal + k] = o[k]; };

  /* ---------- orang kantor ---------- */
  const STAF = {
    darmo: { n: 'Pak Darmo', w: { kepala: 2, rambut: 0, mata: 4, hidung: 3, mulut: 0, telinga: 5, tanda: 3 }, baju: 'polisi', kulit: 1 },
    yanto: { n: 'Yanto', w: { kepala: 0, rambut: 0, mata: 2, hidung: 5, mulut: 1, telinga: 0, tanda: 0 }, baju: 'polisi', kulit: 0 },
    tini: { n: 'Bu Tini', w: { kepala: 1, rambut: 6, mata: 0, hidung: 0, mulut: 1, telinga: 1, tanda: 5 }, baju: 'tini', kulit: 0 }
  };
  daftar('d_', {
    p0: 'Kamu juru gambar yang baru? Duduk.', p1: 'Tustel kantor rusak. Untuk berkas pegawai, gambar saja wajahmu sendiri.', p2: 'Yang mirip. Nanti ada yang perlu mengenalimu.', p3: 'Mirip sekali.', p4: 'Juru gambar yang dulu juga pandai.',
    h1: 'Saksinya sudah di ruanganmu. Jangan dibuat menunggu.', h2: 'Jembatan putus. Kamu tidur di sini sampai airnya turun.', h3: 'Satu hari, satu wajah. Begitu cara kerjanya.', h4: 'Yanto mau bicara denganmu. Dia pucat.', h5: 'Hari terakhir. Setelah ini, berkasnya lengkap.',
    ok: 'Bagus. Tempel di papan.', kurang: 'Kurang mirip. Tidak apa-apa. Nanti kita cari orang yang cocok dengan gambarnya.', syarat: 'Lima dari tujuh sudah cukup buat saya. Sisanya nanti juga ketemu.', e0: 'Kerjamu bagus. Kamu boleh pulang.', e1: 'Juru gambar yang baru sudah datang. Kamu duduk di sana saja. Ceritakan wajahnya.', e2: 'Siapa? Di sini tidak pernah ada yang namanya begitu.', salah: 'Kita tangkap yang paling mirip. Selalu ada yang mirip.', akhir: 'Besok kursinya kosong lagi. Saya pasang lowongan.'
  });
  daftar('y_', {
    h1: 'Mas juru gambar, ya? Saya Yanto. Kalau malam, jangan ke ruang arsip. Dingin.', h2: 'Gambarmu bagus, Mas. Orangnya langsung ketemu. Maksud saya, sandalnya.', h2b: 'Pak Slamet dibawa tadi subuh, Mas. Mukanya mirip gambarmu.', h3: 'Mas, sketsa di papan itu. Kemarin matanya melihat ke kiri, kan?', h5: 'Saya temani di dalam, Mas. Biar tidak sendirian.',
    tolong: 'Mas? Mas, ini saya. Pintunya nggak bisa dibuka.', tolong2: 'Mas, kenapa kertasnya ada muka saya?', tolong3: 'Mas... tolong dihapus, Mas.', kode: 'Nanti malam saya ikut jaga, Mas. Saya ketuk dua kali. Kalau tiga, jangan dibuka.', e1: 'Mas? Mas di mana? Saya cuma lihat bajunya.', e2: 'Siapa, Mas? Ruangan itu dari dulu kosong.', asli: 'Ini saya, Mas. Ini, pensil dari gudang. Yang di dinding sana sudah saya hapus.'
  });
  daftar('t_', {
    h1: 'Kopinya di meja, Nak. Yang dulu-dulu juga suka kopi saya.', h2: 'Semalam kamu jalan-jalan, Nak? Dindingnya penuh coretan pensil. Sudah Ibu lap.', h3: 'Dulu ada juru gambar perempuan. Cantik. Senyumnya lebar sekali.', h4: 'Kertasmu cepat habis, ya. Yang dulu juga begitu, kalau sudah hari keempat.', h5: 'Wajahmu kelihatan lain pagi ini, Nak. Seperti belum selesai.', g1: 'Satu buat kamu. Satu lagi... kebiasaan saja.', g2: 'Namanya Warsih. Ibu baru ingat pagi ini.', e1: 'Hati-hati di jalan, Nak. Gelasnya biar Ibu yang cuci.'
  });
  /* tiruan: diucapkan sosok itu dengan suara orang yang kamu kenal */
  daftar('m_', { y0: 'Mas? Mas di dalam?', y1: 'Mas, buka pintunya. Ini Yanto.', y2: 'Goresannya di sebelah sini, Mas.', t0: 'Nak, kopinya sudah dingin.', t1: 'Kok gelap-gelapan, Nak?', d0: 'Keluar. Itu perintah.', d1: 'Gambarmu belum selesai.', s0: 'Gambar aku lagi.', s1: 'Pinjam matamu.', s2: 'Kurang mirip.', s3: 'Siapa namaku?', s4: 'Diam. Aku sedang menggambar.', s5: 'Jangan sebut itu.', s6: 'Itu bukan namaku lagi.', k0: 'Duduk.', k1: 'Matanya begini?', k2: 'Hidungnya begini?', k3: 'Mulutnya begini?', k4: 'Telinganya begini?', k5: 'Terima kasih.', k6: 'Bohong.', k7: 'Sekarang kita mirip.', k8: 'Jangan gemetar. Nanti meleset.' });
  const TIRUAN = [['y0', 'y1', 't0'], ['y0', 'y2', 't0', 't1', 'd0'], ['y1', 't1', 'd0', 'd1', 's0'], ['y1', 'y2', 'd1', 's1', 's2'], ['s0', 's1', 's2', 's3', 'd1', 'y1']];

  /* ---------- lima kasus ---------- */
  const KASUS = [
    { id: 1, n: 'Bu Marni', k: 'pemilik warung', baju: 'saksi1', kulit: 0, muka: { kepala: 1, rambut: 6, mata: 2, hidung: 0, mulut: 4, telinga: 1, tanda: 0 }, sabar: 8,
      w: { kepala: 4, rambut: 4, mata: 3, hidung: 4, mulut: 4, telinga: 2, tanda: 5 },
      i: ['Suami saya membuka pintu warung, jam dua malam. Katanya ada yang mengetuk.', 'Saya lihat orangnya dari balik gorden. Cuma wajahnya. Badannya tidak kelihatan.', 'Paginya suami saya tidak ada. Sandalnya masih di dalam.'],
      p: { kepala: ['Kurus sekali, Mas. Pipinya masuk ke dalam.', 'Seperti orang sakit lama. Tirus.'], rambut: ['Depannya sudah habis. Sisanya cuma di samping.', 'Dahinya licin, kena lampu. Botak.'], mata: ['Matanya jauh di dalam. Gelap sekelilingnya.', 'Cekung. Seperti lubang yang ada isinya.'], hidung: ['Hidungnya panjang, turun sampai dekat bibir.', 'Ujungnya menunduk. Panjang sekali.'], mulut: ['Ujung mulutnya jatuh, dua-duanya.', 'Turun. Seperti orang yang kecewa sama saya.'], telinga: ['Telinganya biasa, tapi bawahnya menjuntai.', 'Cupingnya panjang, seperti ditarik bertahun-tahun.'], tanda: ['Orangnya tua. Garis di mukanya banyak.', 'Keriput. Dahinya berlipat-lipat.'] },
      b: ['Iya. Itu.', 'Jangan dekat-dekat, Mas. Itu dia.', 'Saya tidak mau lihat lagi.'], s: ['Bukan. Bukan begitu.', 'Bukan yang itu, Mas.', 'Rasanya lain.'], t: 'Kenapa dia seperti melihat saya?' },
    { id: 2, n: 'Pak Karso', k: 'penjaga pintu air', baju: 'saksi2', kulit: 3, uban: true, muka: { kepala: 4, rambut: 0, mata: 3, hidung: 3, mulut: 0, telinga: 5, tanda: 5 }, sabar: 7,
      w: { kepala: 2, rambut: 1, mata: 0, hidung: 2, mulut: 2, telinga: 4, tanda: 2 },
      i: ['Empat puluh tahun saya jaga pintu air. Baru kali ini ada orang menempel di dindingnya.', 'Tipis, Nak. Waktu dia menoleh, baru kelihatan mukanya.', 'Anak buah saya turun mau menolong. Tinggal sepatunya.'],
      p: { kepala: ['Rahangnya kotak, seperti peti.', 'Lebar dari atas sampai bawah. Persegi.'], rambut: ['Rambutnya rapi. Basah, disisir ke samping.', 'Belahannya lurus sekali. Klimis.'], mata: ['Matanya cuma segaris. Saya tidak tahu dia melihat saya atau tidak.', 'Sipit, hampir menutup.'], hidung: ['Hidungnya pernah patah. Tidak kembali lurus.', 'Belok di tengah. Bengkok.'], mulut: ['Mulutnya naik sebelah. Sebelahnya diam.', 'Miring, seperti ditarik benang.'], telinga: ['Telinganya yang satu tidak utuh.', 'Sobek. Seperti pinggir kertas.'], tanda: ['Ada jahitan turun lewat matanya.', 'Bekas luka, dari alis sampai pipi.'] },
      b: ['Astaga. Itu.', 'Itu orangnya, Nak.', 'Balik kertasnya. Tolong dibalik.'], s: ['Bukan, Nak.', 'Saya tua, tapi tidak pikun. Bukan itu.', 'Kurang pas.'], t: 'Dulu ada juru gambar di sini. Mukanya... ah, sudahlah.' },
    { id: 3, n: 'Lilis', k: 'penjaga wartel', baju: 'saksi3', kulit: 2, muka: { kepala: 0, rambut: 7, mata: 1, hidung: 1, mulut: 1, telinga: 1, tanda: 4 }, sabar: 7,
      w: { kepala: 3, rambut: 5, mata: 1, hidung: 1, mulut: 3, telinga: 1, tanda: 1 },
      i: ['Dia masuk ke bilik nomor tiga. Tidak menekan angka, tapi ada yang mengangkat.', 'Suaranya suara perempuan. Lalu suara ibu saya. Ibu saya sudah meninggal.', 'Saya intip lewat kaca. Dia sedang tersenyum ke saya. Dari tadi.'],
      p: { kepala: ['Dagunya runcing. Kacanya sampai tergores.', 'Mukanya mengecil ke bawah. Lancip.'], rambut: ['Rambutnya panjang, seperti tirai yang dibuka dua.', 'Belah tengah. Lurus ke bawah.'], mata: ['Matanya tidak pernah berkedip. Putihnya kelihatan semua.', 'Bulat. Melotot.'], hidung: ['Hidungnya tipis. Embun napasnya cuma satu titik.', 'Kecil, lurus. Mancung.'], mulut: ['Mulutnya terlalu lebar, Kak. Giginya bisa dihitung.', 'Dia senyum. Sampai ke pipi.'], telinga: ['Telinganya hampir tidak ada.', 'Kecil sekali, seperti telinga bayi.'], tanda: ['Ada titik hitam di pipinya.', 'Tahi lalat. Cuma satu.'] },
      b: ['Iya. Iya, itu.', 'Jangan dihadapkan ke saya, Kak.', 'Dia dengar kita.'], s: ['Bukan, Kak.', 'Nggak. Bukan begitu.', 'Suaranya nggak cocok sama yang itu.'], t: 'Kalau telepon di sini bunyi nanti malam, itu bukan saya.' },
    { id: 4, n: 'Yanto', k: 'petugas piket', baju: 'polisi', kulit: 0, muka: STAF.yanto.w, sabar: 6,
      w: { kepala: 5, rambut: 2, mata: 5, hidung: 0, mulut: 5, telinga: 0, tanda: 3 },
      i: ['Mas, jangan bilang Pak Darmo. Saksinya saya sendiri.', 'Semalam saya lihat dia keluar dari ruang gambar. Dari mejamu, Mas.', 'Tipis. Dia lewat bawah pintu.'],
      p: { kepala: ['Bawahnya berat. Pipinya turun ke rahang.', 'Lebarnya di bawah, bukan di atas.'], rambut: ['Gondrong, lepek, menutup sebagian muka.', 'Panjang dan basah. Seperti habis tenggelam.'], mata: ['Matanya terlalu jauh satu sama lain. Seperti ikan.', 'Berjauhan. Hampir ke pelipis.'], hidung: ['Hidungnya hampir rata.', 'Pesek. Nggak ada batangnya.'], mulut: ['Mulutnya nganga terus. Giginya tinggal beberapa.', 'Terbuka. Seperti mau bilang sesuatu.'], telinga: ['Telinganya biasa, Mas. Kecil, kayaknya.', 'Maaf, saya bohong. Telinganya caplang. Saya kenal telinga itu.'], tanda: ['Kumisan, Mas.', 'Kumisnya tebal, menutup bibir atas.'] },
      b: ['Iya, Mas. Itu.', 'Jangan digambar terlalu bagus, Mas.', 'Saya kenal muka ini.'], s: ['Bukan, Mas.', 'Nggak begitu.', 'Lain, Mas.'], t: 'Namanya Hendra. Empat tahun lalu dia duduk di kursimu.' },
    { id: 5, n: 'Mbah Sumi', k: 'tunanetra', baju: 'saksi5', kulit: 3, uban: true, buta: true, muka: { kepala: 4, rambut: 6, mata: 0, hidung: 0, mulut: 0, telinga: 2, tanda: 5 }, sabar: 7, w: null,
      i: ['Saya tidak bisa melihat, Nak. Tapi saya sudah memegang wajahnya.', 'Dia berdiri di samping tempat tidur saya. Diam saja. Jadi saya raba.', 'Dingin seperti kertas. Gambarlah pelan-pelan. Tangan saya ingat semuanya.'],
      b: ['Ya. Begitu.', 'Tangan saya ingat yang itu.', 'Jangan berhenti, Nak.'], s: ['Bukan.', 'Bukan itu yang saya raba.', 'Lain, Nak.'], t: 'Boleh saya pegang wajahmu?', t2: 'Oh. Ternyata kamu.' }
  ];
  /* saksi kelima meraba wajahmu sendiri: satu kalimat untuk setiap kemungkinan */
  const RABA = {
    kepala: ['Wajahnya lonjong. Telapak saya turun lama sekali.', 'Bulat. Penuh di kedua tangan saya.', 'Rahangnya bersudut. Kotak.', 'Dagunya runcing, masuk ke lekuk telapak saya.', 'Pipinya cekung. Jari saya jatuh ke dalam.', 'Berat di bawah. Rahangnya lebih lebar dari dahinya.'],
    rambut: ['Rambutnya pendek, menusuk jari.', 'Licin, disisir ke samping.', 'Panjang dan lepek, menempel di pipinya.', 'Keriting. Cincin saya sempat tersangkut.', 'Dahinya luas. Rambutnya tinggal di samping.', 'Panjang, terbelah persis di tengah.', 'Rambutnya digulung di atas.', 'Poninya rata, menutup dahi.'],
    mata: ['Kelopaknya hampir rapat. Sipit.', 'Matanya terbuka lebar. Tidak berkedip waktu saya sentuh.', 'Ujung matanya turun. Sedih.', 'Matanya cekung, ada kantung di bawahnya.', 'Dua matanya rapat ke hidung.', 'Matanya berjauhan. Jari saya harus melebar.'],
    hidung: ['Hidungnya rata dan lebar.', 'Batang hidungnya tipis dan lurus.', 'Ada tulang yang bengkok di tengahnya.', 'Ujung hidungnya bulat, besar.', 'Hidungnya panjang, hampir sampai bibir.', 'Hidungnya mendongak. Lubangnya menghadap saya.'],
    mulut: ['Bibirnya tipis, terkatup.', 'Bibirnya tebal.', 'Mulutnya naik di satu sisi saja.', 'Lebar sekali. Dia sedang tersenyum.', 'Kedua ujung mulutnya turun.', 'Mulutnya terbuka. Giginya jarang.'],
    telinga: ['Telinganya mekar ke samping.', 'Telinganya kecil, menempel ke kepala.', 'Cuping telinganya panjang menjuntai.', 'Ujung atas telinganya runcing.', 'Telinganya sobek sebelah.', 'Telinganya lebar, sepanjang telapak saya.'],
    tanda: ['Selebihnya halus. Tidak ada tanda apa-apa.', 'Ada tahi lalat di pipinya.', 'Ada bekas luka panjang di dekat matanya.', 'Ada kumisnya.', 'Dia memakai kacamata.', 'Kulitnya berkerut, banyak lipatan.']
  };
  for (const c of KASUS) { const a = 'w' + c.id + '_'; c.i.forEach((t, i) => UCAP[a + 'i' + i] = t); c.b.forEach((t, i) => UCAP[a + 'b' + i] = t); c.s.forEach((t, i) => UCAP[a + 's' + i] = t); UCAP[a + 't'] = c.t; if (c.t2) UCAP[a + 't2'] = c.t2; if (c.p) for (const k in c.p) c.p[k].forEach((t, i) => UCAP[a + k + i] = t); }
  for (const k in RABA) RABA[k].forEach((t, i) => UCAP['w5_' + k + i] = t);

  /* ---------- berkas pegawai: wajah yang kamu gambar siang tadi ternyata pernah duduk di kursimu ---------- */
  const BERKAS = [
    { n: 'Sastro', th: '1971', w: 0, t: 'Tustelnya rusak, jadi kugambar mukaku sendiri. Kata temanku di piket, mirip. Gambarnya ia simpan. Ia tidak bilang untuk apa. Itu hari kelima.' },
    { n: 'Wiryo', th: '1979', w: 1, t: 'Pada hari kelima kugambar orang lain. Yang diambilnya istriku. Besoknya tidak ada yang ingat aku pernah menikah. Setahun kemudian ia datang lagi, untukku.' },
    { n: 'Ratna', th: '1985', w: 2, t: 'Ia tidak pernah punya wajah. Ia cuma punya yang kita beri. Aku baru mengerti setelah semua kertasku terisi. Seharusnya kertas terakhir kubiarkan kosong.' },
    { n: 'Hendra', th: '1990', w: 3, t: 'Yang tua itu kupanggil Sastro, dan pensilnya berhenti. Kupanggil sekali lagi, ia menangis. Kalau kertas kelima kosong, ia memakai wajah kami bergantian. Tulis nama kami di lembarnya. Namaku sendiri belum sempat kucoba.' }
  ];

  /* ---------- kartu dan koran ---------- */
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], KE = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'], TGL = [14, 15, 16, 17, 18];
  const KORBAN = ['Pak Slamet, penyapu pasar', 'Bu Yati, penjual jamu', 'Mas Agus, kernet bus', 'Pak Broto, guru yang sudah pensiun'];
  const INDRA_T = { mata: ['Ia punya mata.', 'Ia melihat cahaya lampumu. Matikan dengan F.'], telinga: ['Ia punya telinga.', 'Ia mendengar langkahmu. Jongkok dengan C, jangan berlari.'], hidung: ['Ia punya hidung.', 'Ia mengikuti bau grafitmu. Cuci di bak atau wastafel.'], mulut: ['Ia punya mulut.', 'Ia memanggil dengan suara orang yang kamu kenal. Saat dipanggil, jangan bergerak.'] };
  const HAPUS_T = { mata: 'Besok paginya, saksimu datang tanpa mata. Kulitnya rata, seperti memang tidak pernah ada.', telinga: 'Besok paginya, saksimu datang tanpa telinga. Ia tidak menoleh waktu kamu memanggil.', hidung: 'Besok paginya, saksimu datang tanpa hidung. Ia bernapas lewat mulut, pendek-pendek.', mulut: 'Besok paginya, saksimu datang tanpa mulut. Ia sudah membawa pensil sendiri.' };
  const AKHIR = {
    potret: { j: 'Potret Diri', t: ['Kamu menggambarnya dengan baik. Semua orang bilang mirip.', 'Pagi harinya, juru gambar itu keluar dari ruangan, menyapa Yanto, dan pulang naik bus pertama. Hujan sudah berhenti.', 'Dari papan, kamu melihat punggungnya sampai hilang. Kamu tidak bisa menoleh. Kamu tidak digambar sampai leher.'], k: 'Ia memakai wajahmu.' },
    pulang: { j: 'Empat Nama', t: ['Sastro. Wiryo. Ratna. Hendra.', 'Satu per satu, kertas di papan menjadi kosong. Bukan terhapus. Selesai.', 'Kamu keluar lewat pintu depan. Di belakangmu tidak ada bunyi pensil. Kertas kelima masih putih, dan kamu biarkan tertinggal di meja, dengan satu kalimat di sudutnya: jangan digambar.'], k: 'Tidak ada wajah yang tertinggal.' },
    kosong: { j: 'Kertas Kosong', t: ['Kamu bertahan sampai pagi. Ia pergi tanpa membawa apa-apa.', 'Bu Tini menaruh kopi di mejamu, lalu bertanya kapan juru gambar yang baru datang.', 'Kamu ke kamar mandi dan menyalakan lampu. Cerminnya baik-baik saja. Dinding di belakangmu terlihat jelas.'], k: 'Kamu selamat. Wajahmu tidak.' },
    lain: { j: 'Orang Lain', t: ['Pagi harinya, tidak ada yang mencari {n}.', 'Kamu bertanya kepada semua orang di kantor. Mereka menatapmu dengan sopan. Tidak pernah ada yang bernama {n} di sini.', 'Di mejamu ada selembar kertas baru. Pensilnya sudah diraut. Kamu tidak ingat merautnya.'], k: 'Kamu menukarnya dengan {n}.' },
    belum: { j: 'Belum Lahir', t: ['Tidak ada orang yang punya wajah seperti yang kamu gambar. Ia menunggu semalaman, lalu pergi mencari.', 'Dua puluh enam tahun kemudian, seorang pelamar duduk di depan mejamu. Ia melamar jadi juru gambar.', 'Kamu tidak perlu melihat pas fotonya. Kamu yang menggambarnya.'], k: 'Kamu memberinya pekerjaan.' },
    habis: { j: 'Tanpa Wajah', t: ['Ia sudah mengambil semuanya. Mata, telinga, hidung, mulut.', 'Pagi harinya, Yanto menemukan seseorang duduk di mejamu. Rapi. Diam. Kulit wajahnya rata.', 'Di papan, sosok itu sudah lengkap.'], k: 'Tidak ada yang tersisa untuk digambar.' }
  };
  function koran(G) { // halaman depan mengikuti hasil gambarmu
    const h = G.hari, k = G.kasus[h - 2]; if (!k) return null; const c = KASUS[h - 2]; const ok = k.ok;
    const j = ok ? ['Sandal ditemukan di halaman warung', 'Penjaga pintu air menghilang dari dinasnya', 'Bilik nomor tiga dikunci untuk umum', 'Petugas piket melihat bayangan'][h - 2] : KORBAN[h - 2].split(',')[0] + ' ditangkap';
    const i = ok ? 'Sketsa dari Pos Penyidik disebut sangat mirip. Petugas mendatangi alamat pemilik wajah itu. Rumahnya kosong, dan menurut tetangga sudah kosong bertahun-tahun.' : KORBAN[h - 2] + ', dibawa petugas subuh tadi karena wajahnya mirip dengan sketsa. Keluarganya mengatakan ia tidak pernah keluar malam. Sampai berita ini diturunkan, ia belum menjawab satu pertanyaan pun.';
    return `<h3>Kabar Wanakerta</h3><p class="tg">${HARI[h - 1]}, ${TGL[h - 1]} November 1994</p><h4>${j}</h4><p>${i}</p>` + (G.hapus ? `<h4>Warga mengeluhkan kulit yang rata</h4><p>${{ mata: 'Seorang warga terbangun tanpa mata. Dokter jaga tidak menemukan luka.', telinga: 'Seorang warga terbangun tanpa telinga. Dokter jaga tidak menemukan luka.', hidung: 'Seorang warga terbangun tanpa hidung. Dokter jaga tidak menemukan luka.', mulut: 'Seorang warga terbangun tanpa mulut. Ia menulis keluhannya sendiri.' }[G.hapus]}</p>` : h === 5 ? '<h4>Hujan berhenti</h4><p>Jembatan bisa dilewati lagi mulai besok pagi. Warga diminta tetap tidak membuka pintu untuk orang yang tidak dikenal.</p>' : `<h4>Hujan hari ke-${10 + h}</h4><p>Jembatan ${h > 1 ? 'belum bisa dilewati' : 'mulai tergenang'}. Warga diminta tidak membuka pintu untuk orang yang tidak dikenal.</p>`);
  }
  return { UCAP, STAF, KASUS, RABA, BERKAS, HARI, KE, TGL, KORBAN, INDRA_T, HAPUS_T, AKHIR, TIRUAN, koran };
})();
if (typeof module !== 'undefined') module.exports = Cerita;
