'use strict';
/* Lakon karangan “Jaka Wening Mencari Nyala”. Bukan bagian dari pakem mana pun.
   Tanda dalam kurung kurawal: ketukan 1-8, ! bila bukan dari kitab, arah, lalu kata yang disorot.
   > maju, < mundur, ^ mengangkat atau menengadah, v menunduk, * dodogan (ketukan pada kotak wayang) */
const TOKOH = { jaka: { n: 'Jaka Wening', tabu: 'v', p: 'Jaka Wening tidak pernah menunduk kepada siapa pun.' }, lirih: { n: 'Rara Lirih', tabu: '<', p: 'Rara Lirih tidak pernah mundur.' }, murka: { n: 'Prabu Kala Murka', tabu: '^', p: 'Prabu Kala Murka tidak pernah menengadah. Ia takut langit.' }, garing: { n: 'Ki Garing', tabu: '', p: 'Ki Garing boleh apa saja, asal lucu.' } };
const BABAK = [
  { n: 'Pathet Nem', w: 'pukul sembilan malam', bpm: 74, bal: [[0, 2, 1, 2, 0, 2, 1, 4], [3, 2, 1, 2, 3, 1, 2, 0]] },
  { n: 'Pathet Sanga', w: 'tengah malam', bpm: 82, bal: [[4, 1, 4, 0, 4, 1, 2, 1], [3, 0, 3, 1, 2, 1, 0, 4]] },
  { n: 'Pathet Manyura', w: 'menjelang subuh', bpm: 90, bal: [[1, 2, 1, 0, 1, 2, 3, 2], [4, 3, 2, 1, 3, 2, 0, 1]] }
];
const LAKON = [
  { b: 0, j: 'Dukuh Tanpa Api', main: 'jaka', lawan: 'lirih', sisi: ['garing', 'lirih', 'jaka', 'garing'], liar: 0, l: [
    'Malam turun di Karang Asat. Jaka Wening {6>melangkah} keluar.',
    'Ia {3^menengadah}, mencari asap dapur, lalu {7<surut}.',
    'Semua tungku padam. Ia {4>mendekati} rumah Rara Lirih.',
    '“Kakang, api kita dicuri.” Jaka Wening {6<tersentak}.',
    'Ia {2^mengangkat} tangan, dan {6^bersumpah} kepada malam.',
    '“Akan kubawa pulang.” Ia {3>maju} selangkah, {6>selangkah} lagi.',
    'Rara Lirih menahan lengannya. Ia {4<mundur}, lalu {7>berangkat}.',
    'Kotak wayang berbunyi {4*dhog}, dan {8*dhog}.'] },
  { b: 0, j: 'Alas Tanpa Suara', main: 'jaka', lawan: null, sisi: ['garing', 'murka', 'lirih', 'garing'], liar: 1, l: [
    'Hutan itu tidak punya suara. Jaka Wening {5>masuk}.',
    'Ia {2>menyibak} dahan, {4>menyibak} lagi, {7<tertahan} akar.',
    'Ada yang mengikuti langkahnya. Ia {4<berbalik}, {7>maju} lagi.',
    'Ia {3^mendongak}. Di dahan banyak yang duduk, dan diam.',
    '“Siapa di sana?” Ia {4^mengangkat} obor yang tidak {7<menyala}.',
    'Tidak ada jawaban. Ia {3>melangkah}, {5>melangkah}, {7>melangkah}.',
    'Langkahnya terdengar {3*satu}, {5*dua}, {7*tiga}.',
    'Langkah keempat bukan miliknya. Ia {4>berlari}, {7>berlari}.'] },
  { b: 0, j: 'Ki Garing Mencari Singkong', main: 'garing', lawan: 'jaka', sisi: ['lirih', 'murka', 'jaka', 'lirih'], liar: 2, l: [
    'Ki Garing {3>muncul} dari semak, {6vmembungkuk} mencari singkong.',
    '“Kang Wening, perutku bunyi!” {4*Dhog}. {6*Dhog}.',
    'Ia {2vmencabut} satu, {4vmencabut} dua, {7<terjengkang}.',
    '“Ini singkong kok punya jari?” Ia {5<melompat} ke belakang.',
    'Jaka Wening diam. Ki Garing {4>mengintip}, {7vmenunduk} lagi.',
    'Yang di dalam tanah {3*mengetuk}, {5*mengetuk}, {7*mengetuk}.',
    '“Permisi, Mbah.” Ki Garing {4vmenimbun}, lalu {7<undur} diri.',
    'Penonton tertawa. Ki Garing belum {6^melucu}.'] },
  { b: 1, j: 'Gerbang Kala Murka', main: 'murka', lawan: 'jaka', sisi: ['garing', 'lirih', 'garing', 'lirih'], liar: 2, l: [
    'Gerbang terbuka. Prabu Kala Murka {4>keluar}, bumi {7*bergetar}.',
    '“Siapa minta api?” Ia {3>maju}, {6>maju} lagi.',
    'Ia {4vmembungkuk} mengendus. {7!^menatap kalian}',
    '“Apimu kusimpan di perutku.” Ia {3<mundur}, {6*menepuk} perut.',
    'Di dalamnya ada suara orang {4*mengetuk}, {6*mengetuk}.',
    'Ia {3>menerkam}, Jaka mengelak. {6!vtutup lampunya}',
    'Ia {2>mengejar}, {4>mengejar}, {7<terengah}.',
    '“Kembalilah jika lakonmu {4vtamat}.” {7!<berhenti}'] },
  { b: 1, j: 'Gara-gara', main: 'garing', lawan: 'lirih', sisi: ['jaka', 'murka', 'murka', 'jaka'], liar: 2, l: [
    'Tengah malam. Ki Garing {3>masuk}, {6vmemberi hormat}.',
    '“Rara, kenapa penonton kita {4^duduknya} tinggi {7^sekali}?”',
    'Penonton tertawa. Ia {4*mengetuk}, {6*mengetuk}, {8*mengetuk}.',
    '“Yang di pojok itu {4>siapa}?” {7!^panggil namanya}',
    'Tidak ada yang tertawa. Ki Garing {4<bergeser}, {7<bergeser}.',
    '“Kalian sudah {3*makan}? Sudah {5*minum}? Sudah {7*dikubur}?”',
    'Penonton tertawa lama sekali. {4!<turunkan tanganmu} {7*Dhog}.',
    'Ki Garing {4vmenunduk}. Ia ingin {7>pulang}.'] },
  { b: 1, j: 'Rara Lirih Menyusul', main: 'lirih', lawan: 'murka', sisi: ['garing', 'jaka', 'garing', 'jaka'], liar: 3, l: [
    'Rara Lirih {3>berjalan} sendiri, {7>mengikuti} bau asap.',
    'Ia {3vmemungut} selendang Jaka. {6!^lihat siapa di belakangmu}',
    'Gerbang tertutup. Ia {3*mengetuk}, {5*mengetuk}.',
    'Dari dalam ada yang {4*membalas}. {7!>buka kelirnya}',
    '“Kembalikan Kakangku.” Ia {3>maju}, {5>maju}, {7>maju}.',
    'Kala Murka tertawa. Rara Lirih {4^mengangkat} tangan.',
    '{3!vtidurlah} Ia {6^menatap} langit untuk mereka.',
    'Lampu di dalam perut raksasa {3*berdetak}, {5*berdetak}, {7*berdetak}.'] },
  { b: 2, j: 'Perang Dua Bayangan', main: 'jaka', lawan: 'murka', sisi: ['lirih', 'garing', 'lirih', 'garing'], liar: 3, l: [
    'Jaka Wening {2>menerjang}, {4>menerjang}, {7<terpental}.',
    'Ia bangkit, {3^menghunus} keris. {6!vmenyembah} raksasa.',
    'Kala Murka memukul. Ia {3<mengelak}, {5<mengelak}, {7>membalas}.',
    '“Kau tidak punya api.” {3!vIa berlutut}. Ia {6>maju}.',
    '{2*Dhog}, {3*dhog}, {5*dhog}, {6*dhog}. Tangan mereka beradu.',
    'Ia {2^melompat}, {4>menusuk}, {7<mundur}.',
    'Perut raksasa retak. {3!vIa menunduk hormat}. Ia {6^mengangkat} keris.',
    'Dari retakan itu keluar {4*tangan}, {6*tangan}, {8*tangan}.'] },
  { b: 2, j: 'Adegan yang Tidak Ada di Kitab', main: 'lirih', lawan: 'jaka', sisi: ['murka', 'garing', 'murka', 'lirih'], liar: 4, l: [
    'Tidak ada yang menulis bagian ini. Rara Lirih {5>berjalan}.',
    'Ia {3>melewati} bangku penonton. Semuanya {6^menengok}.',
    'Bangku mereka basah oleh tanah. {3!<Ia mundur}. Ia {6>terus}.',
    '“Kami sudah lama duduk.” Ia {4vberlutut} di samping mereka.',
    '“Dulu dalangnya berhenti.” {3!<Pergilah}. Ia {6>mendekat}.',
    '“Kami belum tahu akhirnya.” Ia {3^mengangkat} pelita, {6^lebih tinggi}.',
    '{2!<Mundur}, {4!<mundur}. Ia {7>tidak pergi}.',
    'Ia {3*mengetuk} bangku kosong, {5*mengetuk}, {7*mengetuk}.'] },
  { b: 2, j: 'Tancep Kayon', main: 'jaka', lawan: 'murka', sisi: ['lirih', 'garing', 'garing', 'lirih'], liar: 2, l: [
    'Kala Murka rebah. Jaka Wening {4>berdiri} di atas {7^perutnya}.',
    'Di dalam sana semua api Karang Asat {4^menyala}. {7!vBersujudlah}',
    'Ia {3>mengulurkan} tangan, {5>mengulurkan} lagi. {7*Dhog}.',
    'Penonton {3*mengetuk}, {4*mengetuk}, {6*mengetuk}, {7*mengetuk}.',
    'Kitab di pangkuanmu berhenti di sini. Halaman terakhirnya {6^sobek}.'] }
];
/* baris lain untuk malam berikutnya. Angka 1 di belakang: memakai pantangan tambahan malam itu */
const LAIN = {
  '3:2': [['Ia {4vmembungkuk} mengendus. {6!>mendekati kalian}', 0]],
  '3:5': [['Ia {3>menerkam}, Jaka mengelak. {6!*ketuk dari sana}', 0]],
  '3:7': [['“Kembalilah jika lakonmu {4vtamat}.” {7!vtidurlah di sini}', 0]],
  '4:3': [['“Yang di pojok itu {4>siapa}?” {7!>duduk di sebelahnya}', 0]],
  '4:6': [['Penonton tertawa lama sekali. {4!^angkat wajahmu} {7*Dhog}.', 0]],
  '5:1': [['Ia {3vmemungut} selendang Jaka. {6!<menoleh sekarang}', 0]],
  '5:3': [['Dari dalam ada yang {4*membalas}. {7!*ketuk sekali lagi}', 0]],
  '5:6': [['{3!<pulanglah} Ia {6^menatap} langit untuk mereka.', 0]],
  '6:1': [['Ia bangkit, {3^menghunus} keris. {7!vmenciumnya} dengan takzim.', 0], ['Ia bangkit, {3^menghunus} keris. {6!<membuangnya} ke tanah.', 1]],
  '6:3': [['“Kau tidak punya api.” {4!<Ia surut}. Ia {6>maju}.', 1]],
  '6:6': [['Perut raksasa retak. {3!vIa bersimpuh}. Ia {6^mengangkat} keris.', 0], ['Perut raksasa retak. {4!<Ia berpaling}. Ia {6^mengangkat} keris.', 1]],
  '7:2': [['Bangku mereka basah oleh tanah. {4!<Ia surut}. Ia {6>terus}.', 0], ['Bangku mereka basah oleh tanah. {3!vIa tiarap}. Ia {6>terus}.', 1]],
  '7:4': [['“Dulu dalangnya berhenti.” {3!vSembunyilah}. Ia {6>mendekat}.', 1]],
  '7:6': [['{3!vTunduk}, {5!vtunduk}. Ia {7>tidak pergi}.', 1]],
  '8:1': [['Di dalam sana semua api Karang Asat {4^menyala}. {7!vPejamkan matamu}', 0]]
};
/* pantangan tambahan: arah, sisa bagi dua ketukannya, dan bunyinya di kartu */
const TAMBAH = { 6: ['<', 0, 'Malam ini ia juga tidak mundur pada ketukan genap.'], 7: ['v', 1, 'Malam ini ia juga tidak merunduk pada ketukan ganjil.'] };
/* halaman yang ditulis belakangan. Dua baris pertama menyuruh menikam; sisanya kosong */
const KITAB = ['Di bawah sobekan itu ada tulisan baru. Jaka Wening {4>menikam}.', 'Tintanya masih basah. Ia {3>menikam}. Ia {6>menikam}.', 'Kitabnya kosong. Ratusan orang menahan napas.', 'Nyala itu masih di tangan Jaka Wening.', 'Nyala itu mulai mengecil.'];
/* tiga sobekan catatan guru, didapat dari adegan yang dimainkan bersih */
const LEMBAR = ['Catatan Ki Lengkara, sobekan pertama: “Empat puluh tahun lalu tanah Watu Ireng longsor saat lakon ini dimainkan. Dalangnya lari. Mereka tidak.”', 'Sobekan kedua: “Mereka datang setiap tahun. Bukan mau dalangnya. Mereka mau tahu akhirnya.”', 'Sobekan ketiga: “Dalang yang lari itu aku. Halaman terakhir kuubah sendiri karena malu. Jangan menikam. Berikan nyalanya kepada mereka, lalu pamit.”'];
const AKHIR = {
  pulang: ['Penonton Pulang', 'Jaka Wening tidak menghunus kerisnya. Ia mengambil nyala itu dan mengulurkannya ke arah penonton.\n\nDi balik kelir, satu per satu pelita kecil menyala. Lalu bergerak menjauh, menuruni bukit, ke arah makam lama.\n\nDi bangku paling belakang Ki Lengkara duduk memegang pelitanya sendiri. Ia mengangguk kepadamu, lalu menyusul mereka. Pelitanya padam paling akhir.\n\nLakon ini sudah tamat.'],
  tancep: ['Tancep Kayon', 'Kala Murka mati. Gamelan ditutup dengan gong.\n\nPenonton diam sebentar, lalu pulang tanpa bertepuk tangan. Di bangku mereka tertinggal tanah basah dan karcis tahun depan.\n\nMalam ini kamu selamat. Lakonnya belum.'],
  pengganti: ['Dalang Pengganti', 'Kayon kamu tancapkan, tetapi tanganmu tidak mau turun.\n\nKi Lengkara bangun dari tikar, membersihkan bajunya, dan pulang tanpa menoleh.\n\nTahun depan, di malam yang sama, tanganmu mulai lagi dari adegan pertama.'],
  robek: ['Kelir Robek', 'Kain itu robek dari bawah, sepanjang satu kuku.\n\nPenonton tidak pernah ingin melihat bayangan. Mereka ingin melihat siapa yang menggerakkannya.'],
  padam: ['Blencong Padam', 'Tanpa lampu tidak ada bayangan.\n\nTanpa bayangan, tidak ada lagi yang memisahkan kamu dari mereka. Di gelap itu gamelan tetap bermain, padahal penabuhnya sudah pulang sejak tengah malam.'],
  digerakkan: ['Digerakkan', 'Ada gapit di punggungmu. Ada tuding di kedua pergelangan tanganmu.\n\nDi sisi lain kelir, kerumunan itu mendesah kagum. Belum pernah mereka melihat wayang yang begini hidup.'],
  senyap: ['Senyap', 'Kamu berhenti.\n\nGong terakhir habis gemanya. Di balik kelir terdengar ratusan orang berdiri bersamaan.\n\nEmpat puluh tahun lalu mereka ditinggal di tengah lakon. Kali ini mereka tidak menunggu.']
};
const AKHIR_URUT = ['pulang', 'tancep', 'pengganti', 'robek', 'padam', 'digerakkan', 'senyap'];
const AKHIR_ISYARAT = {
  pulang: 'Kumpulkan sobekan catatan gurumu dari adegan yang bersih, lalu tolak halaman terakhir.',
  tancep: 'Tamatkan lakon mengikuti halaman terakhir dengan tangan tetap bersih.',
  pengganti: 'Selesaikan lakon saat genggaman mereka sudah terlalu banyak di tanganmu.',
  robek: 'Biarkan penonton di balik kelir terlalu gelisah hingga kain tidak kuat lagi.',
  padam: 'Biarkan minyak blencong habis di tengah malam.',
  digerakkan: 'Biarkan bayangan liar dan kata mereka merebut seluruh tanganmu.',
  senyap: 'Berhenti menabuh di tengah lakon, atau turuti bisikan gurumu dari tikar.'
};
const urai = s => { const ev = [], pot = []; let k = 0; s.replace(/\{(\d)(!?)([<>^v*])([^}]*)\}/g, (m, b, f, d, w, i) => { if (i > k) pot.push(s.slice(k, i)); const e = { b: +b, d, w, f: !!f, st: 0 }; ev.push(e); pot.push(e); k = i + m.length; }); if (k < s.length) pot.push(s.slice(k)); return { ev, pot }; };
/* pemeriksa naskah untuk pengujian: perintah asli tidak boleh melanggar pantangan tokohnya */
const periksa = () => LAKON.flatMap((a, i) => a.l.flatMap((s0, j) => [[s0, 0], ...(LAIN[i + ':' + j] || [])].flatMap(([s, x]) => { const t = TOKOH[a.main].tabu, m = TAMBAH[i], ev = urai(s).ev, kena = e => m && e.d === m[0] && e.b % 2 === m[1]; return ev.filter((e, k) => !e.f && (e.d === t || kena(e)) || e.f && a.b === 2 && !(x ? kena(e) : e.d === t) || k && ev[k - 1].b >= e.b).map(e => `${i}:${j} ${e.w}`); })));
/* bisikan semu adaptif, suluk ingatan lintas sesi, arsip lintas gim, mutator tantangan, dan kutukan harian */
const SEMU_KATA = ['lihat ke belakang', 'jangan berhenti', 'ikut kami', 'turunkan gapit', 'padamkan saja', 'sebut namamu'];
const BISIK_ADAPTIF = {
  streak: [
    'napas dingin menyapu tengkukmu dari balik kelir',
    'ada yang ikut berbisik mengikuti ketukanmu',
    'seseorang di balik kain menirukan helaan napasmu'
  ],
  ragu: [
    'tanganmu sedikit gemetar; bangku depan bergeser maju',
    'mereka mendengar jeda di ketukanmu',
    'bisikan dari balik kain menertawakan ragumu'
  ]
};
const SULUK_MEMORI = {
  quit: j => `Kamu kembali. Malam lalu kamu meninggalkan kelir di tengah “${j}”, dan mereka tetap duduk sampai pagi.`,
  pulang: 'Pelita-pelita di bukit Watu Ireng pernah kauantar pulang. Namun malam ini asap kemenyan kembali naik di belakang kelir.',
  pengganti: 'Telapak tanganmu masih menyimpan bekas gapit dari malam kemarin. Gamelan mengenal caramu menabuh.',
  digerakkan: 'Tanganmu pernah lepas sekali di pendopo ini. Malam ini mereka menunggu apakah engkau kembali lengah.',
  umum: n => `Sudah ${n} kali malam di Watu Ireng tamat, tetapi penonton di balik kelir selalu datang lebih awal darimu.`
};
const SELIPAN_LINTAS = {
  keduanya: 'Selipan arsip lain: Bau kemenyan di pendopo ini serupa dengan tikar jamuan dan goresan arang di kertas sketsa lama — semuanya menyimpan bayangan yang tak mau pulang dari kelir.',
  jamuan: 'Selipan arsip lain: Di lipatan kitab terselip catatan tentang sebuah jamuan panjang — tentang tamu-tamu yang membawa bayangan yang tak mau pulang dari kelir.',
  sketsa: 'Selipan arsip lain: Di tepi halaman ada goresan arang tipis yang bukan tulisan Ki Lengkara — wajah yang sama, bayangan yang tak mau pulang dari kelir.'
};
const KUTUK_HARIAN = [
  { id: 'minyak', n: 'Blencong Haus', p: 'Minyak blencong menguap lebih cepat sepanjang malam.' },
  { id: 'kelam', n: 'Asap Tebal', p: 'Cahaya blencong lebih redup dan bayangan liar lebih sigap.' },
  { id: 'cepat', n: 'Irama Memburu', p: 'Ketukan gamelan berpacu sedikit lebih cepat.' },
  { id: 'liar', n: 'Tepi Gelisah', p: 'Bayangan dari tepi kelir datang lebih rapat dan tergesa.' }
];
const MUT_INFO = {
  mutMinyak: ['Minyak Cepat Habis', 'Minyak blencong berkurang 45% lebih cepat dan isi ulang lebih hemat.'],
  mutKelam: ['Kelir Kelam', 'Cahaya blencong lebih redup, bayangan liar lebih cepat, dan kata palsu tidak diberi tanda merah.'],
  mutSatu: ['Satu Pantangan Gugur', 'Sekali mengikuti kata palsu atau melepaskan tanganmu, lakon langsung berakhir.']
};
