/* Two observations make one thread. Keep the order stable for saved journals. */
(function () {
'use strict';
const id=Number(document.currentScript.dataset.title);
// Keep the mobile path free of the side scenery, including its download.
if(id>=1&&id<=16&&document.currentScript.src){
 const wide=matchMedia('(min-width: 680px) and (min-height: 440px)');
 const src=new URL('room-sides.js',document.currentScript.src);
 function loadSides(){
   if(!wide.matches)return;
   wide.removeEventListener('change',loadSides);
   const script=document.createElement('script');
   script.src=src;script.dataset.room=id;document.head.append(script);
 }
 wide.addEventListener('change',loadSides);
 loadSides();
}
const chapters=[
['Kamar 07','Catatan Laras',[
'Bu Ratna bilang sprei ini baru.|Ada bekas setrika berbentuk telapak di bagian bawah.',
'Anak 06 nitip jemuran.|Kok semua bajunya ada namaku?',
'Tadi aku taruh gelas di kanan kasur.|Ada bekas bibir di sisi yang retak. Aku minum pakai sedotan.',
'Kata Rina, tiap malam aku geser lemari.|Baru kelihatan. Ada roda kecil di sisi tembok.',
'Aku bisa dengar penyiar dari bantal.|Dia nyebut namaku. Aku belum sempat telepon.',
'Lampu kamar mandi nyorot dari kolong.|Bayangan kaki itu menghadap keluar sejak sore.',
'Di gagang pintu tergantung rantang ibu.|Di lapis paling bawah ada kunci kamar 06.',
'Ada yang nulis “jangan tidur” di kaca.|Hurufnya tegak kalau dibaca dari luar.',
'Tadi anak kos sebelah minta rambutku sehelai.|Katanya boneka adiknya tinggal kurang bulu mata.',
'Notif grup kos masuk lagi.|“Ras, jangan ketuk kamar kami satu-satu, ya.”'
]],
['Meteran Mati','Buku iuran',[
'Kamar 04 bayar pakai uang receh.|Semua koinnya hangat. Seperti baru digenggam.',
'Token terakhir dibeli jam dua lewat tujuh.|Di struk tertulis pemakaian untuk dua rumah.',
'Tukang listrik nyuruh cari kabel yang bau gosong.|Kabelnya masuk ke lubang kunci.',
'Dua penghuni minta lorong tetap terang.|Tanda tangannya sama, cuma beda tangan.',
'Ada selotip di atas angka tujuh.|Di baliknya tertulis “kosong sejak November”.',
'Kipas pos ronda ikut mati.|Kameranya masih merekam dari dalam panel.',
'Di antara sekring ada gigi susu.|Bungkusnya bon wedang jahe kurang seribu.',
'Petugas bilang jangan sentuh tutup besi.|Seseorang membalas ketukan obeng dari dalam.',
'Penghuni baru tanya biaya listrik loteng.|Gedung ini cuma satu lantai.',
'Jalur 05 mengalirkan arus balik.|Ujung kabelnya terikat ke nisan di belakang kos.'
]],
['HP Hilang','Pesan tersimpan',[
'Rina • “rak, shareloc dong.”|Raka • “udah. titik satu lagi itu siapa?”',
'Draf • Bu, aku pulang naik kereta.|Draf diubah tahun 1998. Akun dibuat tahun 2005.',
'Raka • “kuota aku abis, jangan vc.”|Panggilan video berlangsung sejak kemarin.',
'Pesan suara dari Laras, panjangnya nol detik.|Transkrip otomatis • “Geser dikit, aku di belakangmu.”',
'Sari • “kamu salah kirim foto.”|Sari • “itu kamar aku. kamu motret dari mana?”',
'Album keluarga dibagikan dengan satu akun.|Anggota baru memakai nomor kamar sebagai nama.',
'Riwayat ojek berhenti di angkringan.|Catatan pengemudi • “Penumpang masih di motor.”',
'Sandi cadangan dikirim ke perangkat lama.|Perangkat lama terdeteksi di loker 05.',
'Kontak Ibu menghapus pesan untuk semua orang.|Pratinjau • “Kalau Raka pulang, jangan dipeluk dulu.”',
'Kalender • Hari ini ulang tahun Laras.|Pengingat kedua • Hari ini tepat tujuh hari Laras.'
]],
['CCTV Pos Ronda','Log piket',[
'00.16 • Gerbang dibuka untuk sedan hitam.|Mobil keluar mundur. Sopir tetap menatap kamera.',
'00.31 • Warga melapor kehilangan sandal.|Rekaman menunjukkan sandalnya berjalan ke sumur.',
'00.48 • Pohon beringin dipangkas kemarin.|Bayangan dahan masih mengenai atap pos.',
'01.03 • Jam pos disamakan dengan jam masjid.|Jam pada rekaman maju satu pemakaman.',
'01.22 • Kurir menitipkan paket kamar 07.|Pada kolom penerima tertulis nama petugas besok.',
'01.39 • Ada penumpang di jok belakang sedan.|Saat melintas kedua kali, wajahnya menempel di kaca depan.',
'02.00 • Lampu lorong kos padam.|Dari balik panel ada yang menyorot pos dengan senter.',
'02.07 • Perempuan minta diputar rekaman semalam.|Ia menunjuk bagian yang belum direkam.',
'02.18 • Anak berbaju garis bermain di jalan.|Ibunya mencari di layar lain, tiga tahun sebelumnya.',
'03.12 • Buku tamu ditemukan di kursi kosong.|Petugas yang menulis laporan ini sudah tanda tangan keluar.'
]],
['Gang Buntu','Coretan di tembok',[
'“Kalau ketemu warung hijau, belok.”|Cat barunya masih basah. Di bawahnya hijau juga.',
'Anak gang bilang ada jalan tembus di belakang musala.|Di sana cuma ada pintu dengan lubang intip di luar.',
'Orang jual bakso muter dari tadi.|Rodanya diam. Yang geser rumah-rumahnya.',
'Di selokan ada bunga melati satu baris.|Bunganya hanyut melawan air.',
'Dari rumah pojok ada yang manggil, “Le, sini.”|Itu suara Bapak sebelum kena stroke.',
'Ada panah kapur di aspal.|Ujungnya menunjuk ke telapak sepatuku.',
'Di tembok ada iklan kos putri.|Nomor teleponnya sama dengan nomor orang hilang.',
'Kucing belang tadi lompat pagar.|Dari balik pagar kedengaran suara orang mendarat.',
'Ada palang kereta di ujung gang.|Begitu palang naik, semua rumah pindah ke sisi kiri.',
'Pak RT sudah tanda tangan surat pindahku.|Alamat baru cuma tertulis “di belakang kamu”.'
]],
['Ketindihan','Jahitan Nenek',[
'Nenek bilang kalau mimpi, coba hitung jari.|Dari tadi ada yang ikut menghitung dari bawah dipan.',
'Bantal kapuk ini bau daun pandan.|Dulu Nenek menyelipkan pandan di kain kafan.',
'Aku hafal suara sandal Nenek.|Yang satu diseret. Malam ini dua-duanya diseret.',
'Jam tua itu selalu lambat tujuh menit.|Jarum panjangnya ikut bergerak saat aku menelan.',
'Di foto Nenek sedang menyisir rambutku.|Di cermin foto itu, yang duduk Nenek sendiri.',
'Tirai terbuka selebar jari.|Ada mata di tiap celah anyaman.',
'Ibu menyuruhku bangun untuk sahur.|Terakhir dengar kalimat itu, rumah ini belum dijual.',
'Di kasur ada cekungan sebesar kepala.|Cekungannya pindah ke tengah dadaku.',
'Di pergelangan ada sisa benang merah.|Nenek berbisik, “Bukan ini yang Ibu jahit buatmu, Ningsih.”',
'Aku ingat persis kapan tadi tertidur.|Yang nggak aku ingat, sejak kapan aku melihat diriku dari plafon.'
]],
['Bunker Belanda','Jurnal regu ukur',[
'Patok utara tertanam di beton.|Kepala patok masih meneteskan air laut.',
'Hasil ukur lorong timur berbeda enam meter.|Selisihnya sama dengan panjang ruang yang dicor.',
'Telepon A menerima panggilan lokal.|Petugas menyebut nomor induk ayah saya.',
'Ventilasi mengarah ke gang permukiman.|Ada aroma kuah bakso saat angin berhenti.',
'Peta lama menandai sumur resapan.|Dari dasar sumur terdengar pengumuman stasiun.',
'Pintu air ditutup dari sisi kering.|Bekas telapak basah berada di sisi itu juga.',
'Gema kedua terlambat setengah detik.|Pada uji ketiga, gema mendahului tepukan.',
'Ditemukan daftar pekerja tahun 1942.|Baris terakhir dibiarkan kosong untuk regu ukur.',
'Saluran cadangan tersambung ke rumah sakit.|Perawat meminta kami mengembalikan ranjang tiga belas.',
'Kami mengikat tali ukur ke sabuk masing-masing.|Saat ditarik, ujung tali lain terikat ke sabuk saya sendiri.'
]],
['Bangsal 13','Serah terima jaga',[
'Pasien di ujung meminta air hangat.|Gelasnya kosong sebelum baki diturunkan.',
'Sif malam kurang satu perawat.|Di kaca lift terlihat kelebihan satu.',
'Bel ranjang 13 menyala tanpa henti.|Kabel bel ditemukan tergulung di gudang.',
'Kunci tangga darurat sudah dikembalikan.|Ada kapur putih pada gerigi kunci.',
'Petugas teknik melaporkan sekring hilang.|Satu pasien menggenggamnya saat diperiksa.',
'Pasien tanpa gelang mengaku bernama Laras.|Ia meminta ponselnya dikirim ke kos.',
'Dari ruang linen terdengar hitungan mundur.|Penghitungan berhenti saat pintu dibuka.',
'Kursi roda bergerak di lantai miring.|Catatan teknisi menyebut kemiringan sebaliknya.',
'Telepon masuk dari bawah gedung.|Penelepon menyebut kami rumah sakit lapangan.',
'Kolom saksi telah terisi.|Saya mengenali tulisan saya. Saya belum masuk dinas.'
]],
['Kamar Jenazah','Lampiran pemeriksaan',[
'Identitas sementara dicetak pukul 01.12.|Pada salinan karbon, kolom nama berisi nama pemeriksa.',
'Kain penutup ditemukan dalam keadaan lembap.|Air hanya meresap pada bagian yang membentuk sidik jari.',
'Barang pribadi berupa sepasang sandal.|Satu sandal masih meninggalkan jejak baru di lorong.',
'Pasien terakhir tercatat berasal dari Bangsal 13.|Surat pemindahan ditandatangani pasien sendiri.',
'Danu meminta lampu meja tetap menyala.|Pada cahaya redup terlihat nomor kedua di balik label.',
'Ditemukan koin di bawah lidah.|Nominalnya sama dengan tunggakan listrik kos.',
'Karcis gerbong 06 disimpan sebagai bukti.|Karcis dilubangi sesudah waktu kematian.',
'Ponsel telah diserahkan kepada keluarga.|Nada panggil masih terdengar dari loker kosong.',
'Benang merah di pergelangan tidak boleh dipotong.|Simpul di tangan pemeriksa ikut mengencang.',
'Pendingin dihentikan untuk perawatan.|Grafik suhu kini menyerupai irama jantung.'
]],
['Meja Jelangkung','Ucapan lawan',[
'“Kau hafal jumlah bilah. Bagus.”|“Sekarang hitung tangan di meja ini.”',
'“Dulu Bapakmu juga memilih duduk di situ.”|“Dia masih menunggu giliran.”',
'“Jangan pakai garam dapur itu.”|“Sudah pernah masuk mulut orang.”',
'“Kau boleh bertanya sekali lagi.”|“Yang menjawab nanti suaramu sendiri.”',
'“Lihat baik-baik sumbu lilinmu.”|“Itu rambut siapa?”',
'“Pantulan di sendokmu lucu.”|“Dia sudah memilih sebelum kau bergerak.”',
'“Aku dibawa kemari naik kereta.”|“Kondukturnya tak berani meminta karcis.”',
'“Bilah ini dari pintu kamar kos.”|“Masih ada bekas kuku Laras.”',
'“Siapa tadi yang mengundang aku?”|“Kenapa kursinya sudah kosong?”',
'“Kalau kau menang, aku pulang.”|“Masih ingat rumah kita?”'
]],
['Gerbong 06','Karcis tanpa tanggal',[
'Pedagang tahu menawarkan dagangan terakhir.|Di balik nampan terukir nomor bangku Ibu.',
'Kondektur memeriksa penumpang yang tertidur.|Ia melubangi ujung selimut, bukan karcis.',
'Seorang ibu menyuruh anaknya memberi tempat duduk.|Anak itu menatap pangkuanku dan menggeleng.',
'Kaca berembun dari luar.|Ada yang menggambar denah rumah lama kami.',
'Koper cokelat di rak bergerak setiap tikungan.|Dari dalam terdengar gesekan uang receh.',
'Seorang pelajar menanyakan ujung Gang Buntu.|Kereta melambat di depan pagar rumahnya.',
'Pengeras suara memutar siaran permintaan lagu.|Penyiar meminta semua penumpang menahan napas.',
'Jam stasiun menunjukkan tahun 1998.|Ibu di peron lebih muda dariku.',
'Seorang pria menyodorkan foto dari dompetnya.|Ada aku, memakai baju yang baru kubeli besok.',
'Nomor kursi Ibu tercetak dua kali.|Di salinan kedua, tujuannya kamar jenazah.'
]],
['Siaran 99.6 FM','Pita siaran',[
'“Malam, Kak. Boleh titip salam buat Raka?”|“Bilangin Laras masih di depan kamar.”',
'“Mas, volume radionya kecilin dikit, ya.”|“Kedengaran sampai ke peti sebelah.”',
'“Saya dengar kuisnya tadi siang.”|“Jawabannya nama jalan rumah Mas, kan?”',
'“Masih ada yang ingat saya?”|“Saya yang tiap malam matiin lampu studio.”',
'“Tolong bacakan nomor pelat mobil saya.”|“Biar yang ikut di belakang tahu harus turun di mana.”',
'“Di sini hujannya deras, Mas.”|Di rekaman, air mulai menggenangi mikrofon.',
'“Saya naik kereta terakhir.”|“Kenapa dari tadi semua gerbong pakai nomor enam?”',
'“Kak, ini telepon umum.”|“Koinnya habis, tapi ada tangan yang terus masukin lagi.”',
'“Saya mau laporan orang hilang.”|“Namanya sama dengan penyiar yang sekarang.”',
'“Kalau saya tutup, Mas langsung pulang, ya.”|Lampu sambungan padam. Dari balik kaca ada yang melambai.'
]],
['Lingkaran Lilin','Sisa malam',[
'Tadi kita duduk sesuai urutan datang.|Terus yang naruh tikar duluan siapa?',
'Ada sidik jari di bawah piring sesaji.|Ukurannya terlalu panjang untuk tangan kita.',
'Salah satu dari kita lupa bawa sandal.|Di depan pintu justru ada sepasang lebih.',
'Asap lilin condong ke satu kursi.|Orangnya sudah pindah. Asapnya ikut.',
'Yang motret tadi pakai kamera depan.|Di hasilnya kelihatan punggung kita semua.',
'Kata orang tua, sisakan satu tempat buat tamu.|Kita lupa nanya dia bawa teman atau nggak.',
'Ada daun jati di bawah tikar.|Di lipatannya terselip bon angkringan.',
'Ada yang ngitung pakai bahasa Jawa.|Sampai angka pitu, semua kepala menoleh ke pintu.',
'Ponsel ini terasa makin berat tiap dioper.|Tadi ada jari lain yang ikut megang.',
'Di dinding muncul bayangan orang berdiri.|Kita masih duduk waktu dia membungkuk untuk ikut dengar.'
]],
['Alas Roban','Radio antartruk',[
'“Mas, muat berapa orang?”|“Per belakangnya ambles banget, Mas.”',
'“Ketemu sedan hitam lagi, nih.”|“Pelatnya sama kayak punyamu.”',
'“Kalau lewat warung, titip kopi.”|“Yang jualan kenal kamu. Katanya masih punya bon.”',
'“Di tanjakan tadi saya sempat lihat muka sopir.”|“Lha kok setirnya dipegang dari belakang?”',
'“Ada anak kecil di bahu jalan.”|“Bajunya ganti tiap kena sorot lampu.”',
'“Pos ronda depan malah manggil saya.”|“Katanya kamu sudah lewat dua kali.”',
'“Tadi kamu minta didorong, kan?”|“Yang melambai pakai jaketmu, lho.”',
'“Jangan buka kaca dulu.”|“Yang nempel di atap lagi cari pegangan.”',
'“Dengar suara kereta, nggak?”|“Di sini relnya dibongkar waktu saya masih kecil.”',
'“Masih ingat belokan tempat kita ketemu?”|“Saya belum pernah keluar dari situ, Mas.”'
]],
['Angkringan','Belakang bon',[
'“Mas, nasinya dibungkus dua.”|“Satunya taruh di pagar. Nanti diambil sendiri.”',
'“Kuahnya masih kayak buatan ibumu.”|“Lha, beliau tadi yang nyicip duluan.”',
'“Kalau ketemu sopir sedan, jangan kasih es.”|“Badannya dari kemarin nggak anget-anget.”',
'“Wah, gelas ini dulu punya saya.”|“Kok bisa balik? Dulu ikut dikubur, lho.”',
'“Mas, sambelnya pindahin.”|“Ada yang dari bawah meja nyolek terus.”',
'“Ini uang pas. Kembaliannya buat Laras.”|Di balik lembarannya ada angka tujuh.',
'“Saya nunggu yang jaga kamar jenazah.”|“Beliau nggak tahu saya udah keluar.”',
'“Radio sampean kedengeran sampai makam.”|“Tadi yang minta salam itu tetangga saya.”',
'“Jangan ditutup dulu terpalnya, Mas.”|“Saya belum hafal bentuk wajahmu.”',
'“Piring kelinci itu jangan dicuci.”|“Ibumu belum selesai makan.”'
]],
['Petak Umpet','Pola jahit',[
'Ibu menulis ukuran lenganku di tepi koran.|Di bawahnya ada ukuran lengan yang jauh lebih kecil.',
'Guntingnya tumpul sebelah.|Aku ingat bunyi itu dari dalam lemari.',
'Satu kancing hilang dari baju tidurku.|Di balik kelopak boneka ada lubang baru.',
'Seutas benang masuk ke sela ubin.|Kalau kutarik, gorden di dapur bergerak.',
'Foto di ruang tamu sudah mulai pudar.|Ada bekas lem di bagian yang seharusnya wajahku.',
'Di bak mandi mengambang beras merah.|Ibu menyebutnya isi perut adik.',
'Di kardus loteng ada karcis kereta.|Dua tempat duduk, satu penumpang.',
'Nenek menyuruhku jangan ikut menghitung.|“Kalau sampai sepuluh, dia tahu kamu bisa bicara.”',
'Di gulungan terakhir ada sehelai rambut.|Ujung satunya masih menempel di kepalaku.',
'Aku menemukan pola baju kembar.|Nama Ningsih disulam di bagian yang menghadap kulit.'
]]
];

const key=n=>'arsip.malam.v1.'+n;
function read(k){try{return localStorage.getItem(k)||''}catch{return ''}}
function write(k,v){try{localStorage.setItem(k,v)}catch{}}
function entries(n){
  try{return new Set(JSON.parse(read(key(n))||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<20))}
  catch{return new Set()}
}
const style=document.createElement('style');
document.head.appendChild(style);
const $=s=>document.getElementById(s);
const query=new URLSearchParams(location.search);
const links=[
  [1,12,'Pita 99.6 merekam Laras sebelum ia sempat menelepon.'],
  [2,4,'Dari kotak meteran ada kamera ketujuh. Arahnya ke meja petugas.'],
  [3,9,'Ponsel Raka masih tersambung dari dalam loker 05.'],
  [5,11,'Alamat terakhir di gang muncul sebagai nama peron yang dicoret.'],
  [6,16,'Nenek mengenali sulaman Ningsih pada benang di pergelanganmu.'],
  [7,8,'Kabel telepon bawah tanah berakhir di bel ranjang 13.'],
  [10,13,'Sumbu lilin dan rambut di meja ritual diikat dengan simpul yang sama.'],
  [14,15,'Nomor mobil di rekaman jalan ditulis di balik bon kopi.']
];
const relics=['kunci kuningan','sekering','kartu SIM','pita patroli','koin gang','benang merah','peluit','gelang pasien','label jenazah','potongan kapur','karcis','kaset siaran','sumbu','karcis tol','bon pertama','kancing baju'];
const pair=links.find(([a,b])=>a===id||b===id);
// The last choice changes the other game. Earlier consequences stay in the book.
const people=['Rina','Dimas','Sari, teman Raka','Pak Agus','Laras','Nisa','Pak Idris','Bayu','Bu Ratih','Damar','Pak Yus','Bu Retno','Sari, adik pemilik rumah','Mas Aji','Pak Slamet','Ningsih'];
function record(n){
 try{
   const data=JSON.parse(read('malam.witness.'+n));
   if(data && typeof data.safe==='boolean')return data;
 }catch{}
 return null;
}
function habit(token){
 const k='malam.habit.'+id+'.'+String(token).slice(0,64);
 const count=Math.min(9,Math.max(0,parseInt(read(k),10)||0)+1);
 write(k,String(count));return count;
}
function fate(safe){
 if(typeof safe!=='boolean')return;
 const old=record(id);
 write('malam.witness.'+id,JSON.stringify({safe,lost:!safe||!!old?.lost,saved:safe||!!old?.saved,cut:cut||!!old?.cut}));
 if(running&&cut){
   pendingCall=safe?0:1;callTries=0;
   // One rescue can interrupt an ambient pursuit, never a scripted attack.
   if(safe&&!rescued){
     rescued=true;cooldown=Math.max(cooldown,10);pressure=.08;apparition=null;
   }
 }
}
if(!id){
 style.textContent=`
 .night-options {display:flex;gap:10px;margin:14px 0;align-items:center;justify-content:space-between}
 .night-replay {color:#e6d3ac;font:13px monospace;flex-wrap:wrap}
 .night-replay label{display:flex;align-items:center;min-height:44px;gap:6px;cursor:pointer}
 .night-replay input{width:19px;height:19px;accent-color:#b8935a}
 #origin-open{width:100%;min-height:44px;margin-bottom:12px}
 #origin-open:disabled{color:#aba399}
 .grid .playing-plus [id^="prog-"]::after{content:" · NG+";color:#ffd390}
 .night-options select,#journal select {padding:10px 8px;background:#131619;color:#ebdab8;min-height:44px;border:1px solid #69563d;font:600 13px monospace}
 #journal {margin:auto;width:min(520px,95vw);max-height:88dvh;border:1px solid #907554;background:#101113;color:#dbd4c8;padding:18px;text-align:left;overflow:auto;overscroll-behavior:contain}
 #journal::backdrop{background:#000d}
 #journal form{float:right}
 #journal h2{font:23px Georgia;margin:5px 0 16px}
 #journal label,#connections{font:13px/1.5 system-ui;color:#bcafa0}
 #connections {margin:12px 0;white-space:pre-line}
 #journal select{width:100%}
 #pages article {padding:14px 0;border-bottom:1px solid #494037;font:16px/1.45 Georgia}
 #pages small {color:#dfb16d;font:12px monospace}
 #pages p {margin:6px 0}
 #pages p+p {color:#e2b6a2}
 `;
 const mode=$('challenge'), picker=$('chapter'), dialog=$('journal');
 const quality=$('quality'),plus=$('plus'),extended=$('cut');
 extended.checked=read('malam.cut')==='1';
 extended.onchange=()=>{write('malam.cut',extended.checked?'1':'0');route()};
 quality.value=read('malam.quality')||'auto';
 plus.checked=read('malam.plus')==='1';
 quality.onchange=()=>{write('malam.quality',quality.value);route()};
 plus.onchange=()=>{write('malam.plus',plus.checked?'1':'0');route()};
 function route(){
   const done=document.querySelectorAll('.grid a.card.cleared').length;
   plus.disabled=!done;
   extended.disabled=!done;
   $('cut-info').textContent=done ? 'Bab tambahan tersedia di '+done+' judul yang sudah tamat. Pilihanmu bisa mengubah kisah lain.' : 'Tamatkan satu judul untuk membuka bab lanjutannya.';
   plus.parentElement.title=done?'Tantangan baru pada game yang sudah tamat':'Tamatkan satu game untuk membuka Main lagi +';
   $('origin-open').disabled=done<16;
   $('origin-open').textContent=done===16?'Buka bab terakhir · Asal Mula 02:00':'🔒 Asal Mula 02:00 · '+done+'/16';
   for(const a of document.querySelectorAll('.grid a.card')){
     const link=new URL(a.href);
     const n=Number(a.id.split('-')[1]);
     if(n && n<=16){
       const token='malam.relic.'+n;
       if(a.classList.contains('cleared'))write(token,'1');
       else if(read(token))write(token,'');
     }
     const replay=plus.checked&&a.classList.contains('cleared');
     const edition=extended.checked&&a.classList.contains('cleared');
     if(edition)link.searchParams.set('cut','1');else link.searchParams.delete('cut');
     const cta=a.querySelector('.play-cta');
     if(cta){
       if(!cta.dataset.original)cta.dataset.original=cta.textContent;
       cta.textContent=edition?'DIRECTOR’S CUT →':cta.dataset.original;
     }
     a.classList.toggle('playing-plus',replay);
     if(replay)link.searchParams.set('plus','1');else link.searchParams.delete('plus');
     if(quality.value==='auto')link.searchParams.delete('fps');else link.searchParams.set('fps',quality.value);
     if(mode.value==='normal')link.searchParams.delete('level');else link.searchParams.set('level',mode.value);
     if($('silent-notes').checked)link.searchParams.set('journal','silent');else link.searchParams.delete('journal');
     a.href=link.href;
   }
   window.dispatchEvent(new Event('malam:routes'));
 }
 const lastLevel=read('malam.level');
 if([...mode.options].some(o=>o.value===lastLevel))mode.value=lastLevel;
 mode.onchange=()=>{write('malam.level',mode.value);route()};
 $('silent-notes').checked=read('malam.silent')==='1';
 $('silent-notes').onchange=()=>{write('malam.silent',$('silent-notes').checked?'1':'0');route()};
 const counts=()=>chapters.map((_,i)=>entries(i+1).size);
 function refresh(){
   $('journal-open').textContent='ARSIP '+counts().reduce((a,b)=>a+b,0)+'/320';
   route();
 }
 function show(){
   const n=Number(picker.value), records=entries(n);
   const pages=$('pages');pages.replaceChildren();
   chapters[n-1][2].forEach((pair,i)=>{
     const a=document.createElement('article');
     const title=document.createElement('small');
     title.textContent=chapters[n-1][1]+' / '+(i+1);
     a.append(title);
     pair.split('|').forEach((s,j)=>{
       if(!records.has(i*2+j))return;
       const p=document.createElement('p');p.textContent=s;a.append(p);
     });
     if(a.children.length>1)pages.append(a);
   });
   if(!pages.children.length) pages.textContent='Belum ada catatan. Mainkan kisah ini untuk menemukan potongannya.';
 }
 picker.onchange=show;
 $('journal-open').onclick=()=>{
   const c=counts();picker.replaceChildren();
   chapters.forEach(([name],i)=>picker.add(new Option((i+1)+'. '+name+' · '+c[i]+'/20',i+1)));
   picker.selectedIndex=Math.max(0,c.findIndex(x=>x));
   const known=links.filter(([a,b])=>c[a-1]>=2&&c[b-1]>=2);
   $('connections').textContent='Kaitan '+known.length+'/8 · Temukan dua catatan di tiap kisah untuk menghubungkan tempat.'+
     known.map(([a,b,story])=>'\n'+a+' ↔ '+b+'   '+story).join('');
   show();dialog.showModal();
 };
 window.addEventListener('pageshow',refresh);
 window.addEventListener('storage',refresh);
 window.Casebook?.({links,people,chapters,read,write,entries,record});
 window.Patrol?.hub({read,write,chapters,record});
 refresh();
 return;
}
const cut=query.get('cut')==='1',level=query.get('level');
const plus=query.get('plus')==='1',quality=query.get('fps')||read('malam.quality')||'auto';
let nightmare=level==='nightmare',hard=nightmare||level==='hard',easy=level==='easy';
const silent=query.get('journal')==='silent'||read('malam.silent')==='1';
const chapter=chapters[id-1];
const tapeEnding=read('asal.akhir');
const partner=pair.find(n=>typeof n==='number'&&n!==id);
const haunted=record(partner)?.safe===false;
const relic=read('malam.relic.'+partner)==='1'?relics[partner-1]:null;
const returns=[
 'Rina sudah pulang. Kenapa ada dua gelas hangat di sini?',
 'Kabelnya sudah dicabut. Tapi dari balik tembok ada yang minta dibukakan pintu.',
 'Ada tiga ketukan. Kali ini, kamu ingat pernah menjawabnya.'
];
const note=document.createElement('aside');
note.id='malam-note';
note.hidden=true;note.setAttribute('role','status');
document.body.append(note);
const report=[2,4,7,8,9,12,14].includes(id);
// Reserve the instrument strip and the moving departure board. On wider
// displays the same cues sit beside the instruments, outside the scene.
const inset=[0,59,63,102,87,69,90,'10% + 43px',72,56,102,'18%',85,75,75,70,80][id];
style.textContent=`
 #malam-note[hidden]{display:none!important}
 #malam-note {position:fixed;z-index:23;top:calc(env(safe-area-inset-top,0px) + ${typeof inset==='number'?inset+'px':inset});left:50%;transform:translateX(-50%);
 box-sizing:border-box;width:min(92vw,390px);padding:6px 10px;color:#f2eadb;background:linear-gradient(102deg,#0c0b0df2,#0c0b0dd6);
 border-left:2px solid ${report?'#819b96':'#c08e65'};font:${report?'12px/1.4 monospace':'italic 14px/1.4 Georgia'};text-align:left;
 text-transform:none;letter-spacing:0;pointer-events:none;user-select:none;text-wrap:pretty}
 #malam-note::before {display:block;content:attr(data-source);color:${report?'#a8cfbf':'#d0a881'};font:10px/1.4 monospace;text-transform:uppercase;letter-spacing:1px}
 #malam-note.rare{border-color:#df6f66;color:#ffc7be}
 @media(min-width:1040px){
  #malam-note{left:calc(50% + 248px);transform:none;top:26%;width:min(350px,50vw - 270px);font-size:15px;line-height:1.5;padding:10px 14px}
 }
 @media(max-width:1039px){
  body:has(#view-lock.active) #malam-note{top:calc(var(--phone-inset,0px) + env(safe-area-inset-top,0px) + 87px);font:13px/1.3 system-ui;border-radius:10px;border-color:#89c9ba}
  body:has(#view-lock.active) .lock-top{flex-direction:row;align-items:flex-start;justify-content:center;gap:10px;height:90px;flex:none}
  body:has(#view-lock.active) .lock-time{font-size:30px}
  body:has(#view-lock.active) .lock-date,body:has(#view-lock.active) .lock-icon-small{margin-top:8px}
  body:has(#push-banner.show) #malam-note{top:132px}
  body:has(#wire-panel :is(#pump,#wire-join):not([hidden])) #malam-note{top:calc(10% + 92px + env(safe-area-inset-top,0px))}
 }
 @media(min-width:520px){body:has(#view-lock.active){--phone-inset:max(3dvh,50dvh - 430px)}}
 @media(max-height:650px) and (max-width:1039px){
  body:has(#view-lock.active) .lock-top{height:75px}
  body:has(#view-lock.active) .lock-time{font-size:23px}
  body:has(#view-lock.active) #malam-note{top:calc(var(--phone-inset,0px) + env(safe-area-inset-top,0px) + 65px);font-size:12px;padding:4px 8px}
 }
 body:has(#view-pass:not([hidden])) #malam-note{display:none!important}
 `;
let running=false,timer,hideTimer,pending=-1,lastInput=0,remaining=0,seen=new Set();
const warnings=[
 'Kalau kamu merem, jangan lama-lama. Kamarnya suka kebalik.',
 'Nak, kalau semua pintu terbuka, jangan sampai mereka menoleh.',
 'Jangan buka kamera depan. Dia ikut baca dari belakangmu.',
 'Mas, kita cuma punya enam kamera. Yang ketujuh itu di belakangmu.',
 'Jalan terus, Nak. Kalau mereka ikut, jangan menoleh.',
 'Jangan buka selimutnya, Nak. Ibu masih di luar.',
 'Kalau mereka diam, jangan tepuk lagi.',
 'Sus, ranjang kosong itu tadi di ujung lorong, kan?',
 'Kalau semua laci terbuka, dengarkan yang masih tertutup.',
 'Sisakan satu kursi kosong. Kau masih bisa pulang.',
 'Kalau semua wajah sama, cari yang masih berkedip.',
 'Dengar baik-baik. Mereka bicara bersamaan.',
 'Jangan sebut nama orang yang tak kita undang.',
 'Kalau iring-iringan itu lewat, jangan ikuti lampu mereka.',
 'Mas, ingat baik-baik pesanan pertama. Nanti mereka balik lagi.',
 'Kak, kalau langit-langitnya bunyi, kita sembunyi bareng, ya?'
];
let spoken=false,hitOnce=false,afterimage=0,rescued=false;
const memoryKey='malam.afterimage.'+id;
const patrol=window.Patrol,prefs=window.NightOptions||{};
let pendingCall=null,callTries=0,actions=0,turns=0,direction=0,rest=0,gaze=0,history=[],startTime=0,unsettled=false,ranked=false;
const watch=document.createElement('time');
watch.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:20;background:#080807bc;color:#e1cb9c;font:11px monospace;padding:2px 6px;pointer-events:none';
watch.hidden=true;document.body.append(watch);
const stats=()=>patrol.stats(read,id);
if(patrol)window.addEventListener('load',()=>patrol.opening(id,stats().lastLost),{once:true});
function remember(fields){write('ronda.'+id,JSON.stringify({...stats(),...fields}))}
function result(){
 if(!unsettled||!patrol)return;
 const screen=Array.from(document.querySelectorAll('#screen-victory,#screen-gameover,#screen-ending,#end-screen')).find(el=>!el.hidden&&!el.classList.contains('hidden')&&el.getClientRects().length);
 if(!screen)return;
 unsettled=false;
 const win=screen.matches('#screen-victory,#screen-ending.good,#end-screen.victory');
 const t=Math.max(1,Math.round(playTime()/1000)),s=stats();
 const route=(nightmare?'nightmare':hard?'hard':easy?'easy':'normal')+(cut?'.cut':'')+(plus?'.plus':'');
 const streak=win?(s.streak||0)+1:0,records={...s.records};
 if(win)records[route]=Math.min(t,records[route]||Infinity);
 remember(win?{wins:(s.wins||0)+1,best:Math.min(t,s.best||Infinity),clean:s.clean||!hitOnce,lastLost:false,
   records,streak,longest:Math.max(s.longest||0,streak)}:{losses:(s.losses||0)+1,streak:0,lastLost:true});
 if(ranked)write(patrol.stamp,win?'Selamat · '+patrol.fmt(t):'Gugur');
 write('ronda.resume','');
 watch.hidden=true;
}
const finishObserver=new MutationObserver(result);
document.querySelectorAll('#screen-victory,#screen-gameover,#screen-ending,#end-screen').forEach(el=>finishObserver.observe(el,{attributes:true,attributeFilter:['class','hidden','style']}));
// Use one coordinate system for the hunter, sound and eye tracking. Do not
// force a layout read for every pointer movement.
const playfield=document.querySelector('.phone-shell,.phone-frame,.app-shell');
let field;
function measure(){
 field=playfield?.getBoundingClientRect();
 if(!field?.width||!field.height)field={left:0,top:0,width:innerWidth,height:innerHeight};
}
measure();
window.addEventListener('resize',measure);
if(playfield&&window.ResizeObserver)new ResizeObserver(measure).observe(playfield);
const axisX=x=>2*(x-field.left)/field.width-1;
const axisY=y=>2*(y-field.top)/field.height-1;
function observe(e){
 // Menu navigation and browser shortcuts are not part of the hunt.
 if(!running||e.repeat||e.ctrlKey||e.metaKey||e.altKey||
   ['Escape','Tab','Shift','Control','Alt','Meta','CapsLock'].includes(e.key)||
   e.target?.closest?.('select,input,textarea,[contenteditable=true]')||blocked())return;
 const x=e.clientX==null?(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0):axisX(e.clientX);
 if(Math.abs(x)>1||e.clientY!=null&&Math.abs(axisY(e.clientY))>1)return;
 lastInput=performance.now();
 const side=x<-.2?-1:x>.2?1:0;
 if(side&&direction&&side!==direction)turns++;
 if(side)direction=side;
 actions++;gaze=side;
}
for(const type of ['pointerdown','keydown'])document.addEventListener(type,observe,true);
function pulse(){window.dispatchEvent(new Event('malam:pulse'))}
function reportCall(){
 if(pendingCall===null||!caption.hidden||!window.PatrolLines)return;
 const n=pendingCall,line=window.PatrolLines[n];
 if(!window.AntologiMix?.relay(n)&&prefs.voice!==0&&callTries++<4)return;
 pendingCall=null;
 if(prefs.subtitles===false)return;
 caption.dataset.source=n?'Saluran gelap':'Balasan pos ronda · Gangguan mereda';
 caption.textContent='“'+line.text+'”';caption.hidden=false;
 const seconds=Math.max(3,line.duration+.1);
 clearTimeout(captionTimer);captionTimer=setTimeout(()=>caption.hidden=true,seconds*1000);
}
const transmission={
 2:'Interkom kos · Pos ronda',
 5:'Pengeras suara di ujung gang · Peron terakhir',
 6:'Dari balik bantal · Ningsih',
 15:'Radio gerobak · Jalur Alas Roban'
};
const recording=window.MalamRecording;
const takes=window.NightTakes?.[id]||[],takeKey='malam.take.'+id;
let cast=[],nextLine=0,holdLine=0;
function nextTake(){
 if(!cast.length||elapsed<nextLine||elapsed<holdLine||cooldown||pendingCall!==null||!caption.hidden||!note.hidden||pressure>.8)return;
 if($('view-vote')?.getClientRects().length||document.querySelector('#interlude[open]'))return;
 const index=cast[0],line=takes[index];
 if(!window.AntologiMix?.relay(index+2)&&prefs.voice!==0)return;
 cast.shift();write(takeKey,String(index));nextLine=elapsed+31;
 if(prefs.subtitles===false)return;
 caption.dataset.source=line.role;
 caption.textContent='“'+line.text+'”';caption.hidden=false;
 clearTimeout(captionTimer);captionTimer=setTimeout(()=>caption.hidden=true,Math.max(2300,line.duration*1000+100));
}
// Spoken captions take precedence over archive notes without replacing them.
const caption=note.cloneNode(false);
caption.id='malam-dialogue';
document.body.insertBefore(caption,note);
style.textContent=style.textContent.replaceAll('#malam-note',':is(#malam-note,#malam-dialogue)')+
 '#malam-dialogue:not([hidden]) + #malam-note{display:none!important}';
let relayed=false,captionTimer;
function voice(relay=false){
 if(!running || (relay ? relayed : spoken))return;
 if(relay)relayed=true;else spoken=true;
 holdLine=elapsed+12;
 const clip=recording && (relay ? recording.game===partner : recording.game===id);
 if(clip)window.AntologiMix?.narrate();
 if(prefs.subtitles===false)return;
 caption.dataset.source=relay?transmission[id]:chapter[1];
 caption.textContent='“'+(clip?recording.text:warnings[id-1])+'”';
 caption.hidden=false;
 clearTimeout(captionTimer);
 const ms=clip?Math.max(2600,recording.duration*1000+180):4800;
 captionTimer=setTimeout(()=>caption.hidden=true,ms);
}
function blocked(){
 if(document.hidden)return true;
 const layers=document.querySelectorAll('dialog[open],#modal-help,#modal-pause,#overlay-meta,#screen-start,#start-screen,#screen-gameover,#screen-victory,#end-screen,#screen-ending,[role="dialog"][aria-modal="true"],#cashbook,#stove,#loom,#view-pass');
 return Array.from(layers).some(el=>!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
}
function discover(){
 const stored=entries(id);
 const options=chapter[2].map((_,i)=>i).filter(i=>!seen.has(i));
 if(!options.length)return;
 let n=pending;
 if(n<0){
   const rare=Math.random()<(nightmare ? .32 : .17);
   const subset=options.filter(i=>(i>=5)===rare);
   const pool=subset.length?subset:options;
   const fresh=pool.filter(i=>!stored.has(i*2+1));
   // Resume an interrupted two-part account before drawing a new one.
   const unfinished=options.filter(i=>stored.has(2*i)&&!stored.has(2*i+1));
   const choices=unfinished.length?unfinished:fresh.length?fresh:pool;
   n=choices[Math.floor(Math.random()*choices.length)];
 }
 const part=pending===-1&&!stored.has(2*n+1)&&stored.has(2*n)?1:Number(pending!==-1);
 if(part)seen.add(n);
 pending=part?-1:n;
 stored.add(n*2+part);
 write(key(id),JSON.stringify([...stored]));
 if(!silent && !$('view-vote')?.getClientRects().length){
   note.dataset.source=chapter[1]+' · '+String(n+1).padStart(2,'0')+(part?' / 2':' / 1');
   note.textContent=chapter[2][n].split('|')[part];
   note.classList.toggle('rare',n>=5);
   note.hidden=false;
   clearTimeout(hideTimer);
   hideTimer=setTimeout(()=>note.hidden=true,4200);
 }
}
let suspendedAt=null;
function syncClock(){
 const paused=document.hidden||!!$('modal-pause')?.getClientRects().length;
 if(paused&&suspendedAt===null)suspendedAt=performance.now();
 if(!paused&&suspendedAt!==null){startTime+=performance.now()-suspendedAt;suspendedAt=null}
}
function playTime(){return (suspendedAt??performance.now())-startTime}
document.addEventListener('visibilitychange',syncClock);
if($('modal-pause'))new MutationObserver(syncClock).observe($('modal-pause'),{attributes:true,attributeFilter:['class','hidden','style','open']});
function tick(){
 if(!running)return;
 if(!watch.hidden)watch.textContent=(ranked?'RONDA · ':'')+patrol.fmt(Math.floor(playTime()/1000));
 if(blocked()){
   note.hidden=true;
   apparition=null;
   return;
 }
 conduct();reportCall();pulse();
 if(remaining>6||remaining<0||remaining===1)nextTake();
 // Never suspend discovery indefinitely if subtitle timers are throttled.
 if(remaining<=1&&remaining>-6&&!caption.hidden){remaining--;return}
 if(--remaining>0)return;
 // Wait for a lull between gestures. Don't hold back an entry forever
 // during continuous driving or thumbstick movement.
 if(performance.now()-lastInput<950&&remaining>-8)return;
 discover();
 remaining=pending===-1?27+Math.floor(Math.random()*18):12+Math.floor(Math.random()*8);
}
function end(){
 window.AntologiMix?.cut();
 clearTimeout(captionTimer);caption.hidden=true;relayed=false;
 apparition=null;pressure=0;
 running=false;clearInterval(timer);clearTimeout(hideTimer);note.hidden=true;
 watch.hidden=true;pulse();
}
function begin(){
 spoken=false;rescued=false;
 hitOnce=false;
 afterimage=Math.min(3,Math.max(0,Number(read(memoryKey))||0));
 end();running=true;remaining=15+Math.floor(Math.random()*9);pending=-1;seen.clear();
 actions=turns=rest=direction=gaze=0;history=[];pendingCall=null;
 const prior=read(takeKey);
 cast=takes.map((_,i)=>i);
 if(cast.length>1){
   const start=prior===''?(haunted?0:plus?2:1):(+prior+1+Math.floor(Math.random()*(cast.length-1)))%cast.length;
   cast.push(...cast.splice(0,start));
   if(cast.length===3&&Math.random()<.5)[cast[1],cast[2]]=[cast[2],cast[1]];
 }
 holdLine=0;nextLine=14;
 if(patrol){
   startTime=performance.now();suspendedAt=null;syncClock();unsettled=true;
   ranked=patrol.chosen===id&&query.get('ronda')===String(patrol.day)&&!read(patrol.stamp);
   if(ranked)write(patrol.stamp,'Kesempatan terpakai');
   watch.textContent=ranked?'RONDA · 0:00':'0:00';watch.hidden=!prefs.clock&&!ranked;
   write('ronda.resume',String(id));
   write('ronda.mode',query.toString());
 }
 elapsed=phase=0;nextBeat=plus?4:easy?12:7;lastBeat=-1;pressure=.08;cooldown=0;
 recentBeats.length=0;
 const previous=Number(read('malam.lastBeat.'+id)||-1);
 if(Number.isInteger(previous)&&previous>=0&&previous<40)recentBeats.push(previous);
 timer=setInterval(tick,1000);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)note.hidden=caption.hidden=true});
const listeners=new Set(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lastFrame=-100,deadline=0,fps=quality==='eco'?30:60,slow=0,fast=0,stress=0,lowResolution=false;
function frame(now){
 if(!Number.isFinite(now))return true;
 const gap=now-lastFrame;
 if(gap<0 || gap>200)deadline=now;
 if(now<deadline-1)return false;
 if(fps===30&&running&&gap>0&&gap<200){
   stress=Math.min(45,Math.max(0,stress+(gap>46?3:-1)));
   if(stress>=30)lowResolution=true;
   if(!stress)lowResolution=false;
 }else{stress=0;lowResolution=false}
 if(quality==='auto' && running && gap>0 && gap<200){
   if(fps===60){
     slow=gap>25?slow+1:Math.max(0,slow-1);
     if(slow>=8){fps=30;slow=fast=0}
   }else{
     fast=gap<39?fast+1:0;
     if(fast>=180){fps=60;fast=0}
   }
 }
 const period=1000/fps;
 deadline=now-deadline>period*.8?now+period:deadline+period;
 lastFrame=now;return true;
}
let elapsed=0,phase=0,nextBeat=7,lastBeat=-1,pressure=0,cooldown=0,apparition=null;
const duration=[0,195,77,130,210,105,64,90,88,65,84,155,210,150,135,99,66][id];
const arc=[.08,.27,.53,.14,.74,.94];
const recentBeats=[];
function conduct(){
 elapsed++;
 history.push(actions);if(history.length>5)history.shift();
 const rush=history.reduce((a,b)=>a+b,0)>13;
 rest=actions?0:rest+1;actions=0;
 const stalk=turns>=4&&rest>=1||rest>=11||rush;
 if(!stalk&&rest>4)turns=0;
 if(transmission[id] && !relayed && elapsed>=(relic?12:8))voice(true);
 if(elapsed===7 && relic){
   // A keepsake buys a short reprieve from ambient incidents, never a free win.
   cooldown=12;
   if(!silent){
     note.dataset.source='Titipan dari '+chapters[partner-1][0]+' · '+relic;
     note.textContent=pair[2]+' Seketika, gangguan mereda.';
     note.hidden=false;
     clearTimeout(hideTimer);hideTimer=setTimeout(()=>note.hidden=true,4400);
   }
 }
 if(elapsed===2 && plus && !silent && /^[012]$/.test(tapeEnding) && [1,3,11,12,16].includes(id)){
   note.dataset.source='Sisi B · Suara yang tertinggal';
   note.classList.add('rare');note.textContent=returns[Number(tapeEnding)];note.hidden=false;
   hideTimer=setTimeout(()=>note.hidden=true,3800);
 }
 // Six stages, followed by cycles of relief and pursuit in long sessions.
 const t=elapsed/duration;
 phase=t<.15?0:t<.35?1:t<.55?2:t<.70?3:t<.90?4:t<1?5:[3,4,5][Math.floor((elapsed-duration)/16)%3];
 if(cooldown>0)cooldown--;
 pressure=cooldown ? .08 : Math.min(1,arc[phase]+(plus ? .08 : 0))*(prefs.gentle?.55:easy?.78:1);
 if(stalk&&!cooldown&&!prefs.gentle&&phase!==3)pressure=Math.min(1,pressure+(rush?.16:.09));
 if(window.NightOptions?.gentle && elapsed<nextBeat+12)return;
 if(elapsed<nextBeat || cooldown || phase===3 || $('view-vote')?.getClientRects().length)return;
 const draw=Math.random(),rare=draw<(plus ? .31 : .18);
 let index=draw<.01?39:rare?30+Math.floor(Math.random()*9):Math.floor(Math.random()*30);
 // Keep the selected rarity. Even a repeated roll gives a different scene.
 const base=rare?30:0,size=rare?9:30;
 while(recentBeats.includes(index))index=base+(index+1-base)%size;
 recentBeats.push(index);if(recentBeats.length>5)recentBeats.shift();
 write('malam.lastBeat.'+id,String(index));
 lastBeat=index;
 const beat={index,rare,phase,stalk,side:stalk&&direction?-direction:(index+id+afterimage)%2?1:-1};
 turns=0;
 if(patrol)remember({seen:true,...(rare?{rare:true}:{})});
 apparition={...beat,at:performance.now()};
 nextBeat=elapsed+Math.round(17-8*pressure+Math.random()*6);
 if(easy)nextBeat+=4;
 else if(stalk&&!prefs.gentle)nextBeat-=2;
 for(const handler of listeners)handler(beat);
 window.dispatchEvent(new CustomEvent('malam:incident',{detail:beat}));
}
// Local canvas coordinates keep the image behind game controls. Eight families
// use five placements and movement patterns, with the final two families rare.
function paint(c,w,h){
 if(!apparition||!running)return;
 const {index,at,side}=apparition;
 const age=(performance.now()-at)/1000;
 if(age>2.8){apparition=null;return}
 const family=Math.floor(index/5),variant=index%5;
 const p=reduce.matches||window.NightOptions?.gentle ? .55 : age/2.8,alpha=Math.min(1,age*3,(2.8-age)*2);
 const x=12+variant*7,y=58+variant*38;
 c.save();c.scale(w/240,h/380);if(side<0){c.translate(240,0);c.scale(-1,1)}
 c.globalAlpha=alpha*.72;c.fillStyle='#07070a';c.strokeStyle=id%2?'#bbb1a0':'#9db3ba';
 c.lineWidth=1;
 if(patrol&&(family===7||apparition.stalk)){
   c.save();c.translate(-18+Math.sin(Math.PI*p)*53,y+10);
   c.scale(.76,.76);
   patrol.model(c,id,p*5,gaze*side,(id+variant)%3);c.restore();c.restore();return;
 }
 if(afterimage && phase>0 && !window.NightOptions?.gentle && variant<afterimage){
   // On a later run the last apparition leaves a second, delayed silhouette.
   const lean=reduce.matches?0:Math.sin(Math.PI*Math.max(0,p-.19));
   c.save();c.translate(247-lean*34,127+variant*21);
   c.rotate(-.27);c.globalAlpha=alpha*.40;
   c.beginPath();c.ellipse(0,0,13,22,0,0,7);c.fill();
   c.beginPath();c.moveTo(-6,14);c.quadraticCurveTo(-29,28,-16,108);c.lineTo(23,110);c.lineTo(12,22);c.fill();
   c.fillStyle='#dec1a0';c.fillRect(-8,-2,2,1);c.fillRect(2,-3,2,1);
   c.restore();
 }
 if(family===0||family===4){
   // Slats moving against the light, or a shadow stretching across the floor.
   c.translate(x,family===4?287:y);c.rotate(family===4?-1.12:-.19);
   for(let i=0;i<5;i++)c.fillRect(i*10-24,0,3+i,20+88*p+i*7);
 }else if(family===1||family===5){
   c.beginPath();
   for(let i=0;i<7;i++){
     const px=x+i*3,py=y+Math.sin(i+id)*12;
     c.moveTo(px,py);c.quadraticCurveTo(px-4,py+8,px+(family===5?11:-3),py+(family===5?55:-36)*p);
   }c.stroke();
 }else if(family===2||family===6){
   const reach=Math.sin(Math.PI*p)*(family===6?48:27);
   for(let i=0;i<4;i++){
     c.beginPath();c.moveTo(-6,y+8*i);c.quadraticCurveTo(reach,y+i*8-9,reach+Math.sin(i)*5,y+8*i+4);
     c.lineWidth=6;c.strokeStyle='#090909';c.stroke();c.lineWidth=1;c.strokeStyle='#ad9583';c.stroke();
   }
   if(family===6){c.fillRect(3,y-12,12,53);c.fillStyle='#eed6b9';c.fillRect(7,y+9,3,2)}
 }else{
   const lean=(family===7?1:.48)*Math.sin(p*Math.PI);
   c.translate(-10+lean*x*1.6,y);c.rotate(.2+lean*.33);
   c.beginPath();c.ellipse(0,0,15,23,0,0,Math.PI*2);c.fill();
   c.beginPath();c.moveTo(-13,16);c.lineTo(14,21);c.lineTo(29,125);c.lineTo(-26,125);c.fill();
   if(family===7){c.fillStyle='#f4ebdb';c.fillRect(6,0,2,2);c.fillRect(-6,0,2,2)}
 }
 c.restore();
}
window.Malam={get hard(){return hard},get nightmare(){return nightmare},get easy(){return easy},plus,relic,cut,haunted,fate,habit,begin,end,frame,paint,voice,incident(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
 // Update the small instrument only when a visible graduation moves.
 gauge(el,fraction){
   if(!el || !Number.isFinite(fraction))return;
   const pct=Math.round(Math.max(0,Math.min(1,fraction))*100);
   if(el._reading===pct)return;
   el._reading=pct;
   el.style.setProperty('--reading',pct+'%');
 },
 axisX,axisY,adaptive:quality==='auto',
 get pressure(){return pressure},get phase(){return phase},get fps(){return fps},get active(){return running},get lowResolution(){return lowResolution},
 get scareTake(){return (afterimage+Number(haunted))%3},
 hit(){
   if(!hitOnce&&prefs.haptics&&!prefs.gentle&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.([32,65,25]);
   if(!hitOnce){window.AntologiMix?.cut();caption.hidden=true}
   if(!hitOnce){hitOnce=true;write(memoryKey,String(Math.min(3,afterimage+1)))}
   cooldown=18;apparition=null;pressure=.08;
 } };
if(plus||cut)window.addEventListener('load',()=>{
 const start=document.querySelector('#btn-start,#btn-power-on');
 if(start)start.append(document.createTextNode((plus?' · NG+':'')+(cut?' · CUT':'')));
});
if(id===13) new MutationObserver(()=>{if(!$('view-pass').hidden)note.hidden=true}).observe($('view-pass'),{attributes:true,attributeFilter:['hidden']});
window.addEventListener('load',()=>{
 const toggle=document.querySelector('#btn-nightmare-toggle,#btn-hard-mode,#btn-mode-toggle');
 const startButton=document.querySelector('#btn-start,#btn-power-on');
 if(!startButton)return;
 const rules=[
  ['Lebih lama untuk menjawab','Waktu menjawab dipangkas'],
  ['Listrik lebih awet','Cadangan listrik menipis'],
  ['Peringatan enam detik','Waktu mengunci lebih singkat'],
  ['Rekaman bertahan lebih lama','Gangguan lebih cepat'],
  ['Waktu menoleh lebih panjang','Lebih sering dibuntuti'],
  ['Tekanan naik perlahan','Panik lebih cepat naik'],
  ['Gema bertahan lebih lama','Gema cepat lenyap'],
  ['Waktu triase lebih panjang','Cahaya lebih sempit'],
  ['Kamper cepat siap lagi','Gedoran lebih rapat'],
  ['Bekal lebih banyak','Lawan bawa tiga benda'],
  ['Waktu periksa lebih panjang','Batas pemeriksaan ketat'],
  ['Pengacak cepat siap lagi','Jeda pengacak lebih lama'],
  ['Api lebih stabil','Api cepat goyah'],
  ['Bensin ekstra','Klakson dua kali di tikungan'],
  ['Tamu lebih sabar','Sembilan tamu tak sabaran'],
  ['Boneka lebih lambat','Boneka makin gesit']
 ][id-1];
 const goal=[
   'Bertahan sampai subuh','Pulihkan arus kos','Lacak pemilik HP','Rekam kejanggalan',
   'Keluar dari gang','Gerakkan tubuhmu','Cari tiga kunci','Sambung tiga sekring',
   'Cocokkan gelang','Kalahkan arwah','Tandai kejanggalan','Saring penelepon',
   'Jaga api lilin','Lewati Alas Roban','Layani pesanan','Hindari boneka'
 ][id-1];
 const strip=document.createElement('label'), choice=document.createElement('select'),hint=document.createElement('span');
 hint.id='night-rule';hint.setAttribute('aria-live','polite');
 choice.setAttribute('aria-describedby',hint.id);
 strip.className='night-dial';
 choice.id='night-level';choice.setAttribute('aria-label','Tingkat kesulitan');
 for(const [key,title] of Object.entries({easy:'Mudah · Easy',normal:'Normal',hard:'Sulit · Hard',nightmare:'Mimpi buruk'}))choice.add(new Option(title,key));
 choice.value=nightmare?'nightmare':hard?'hard':easy?'easy':'normal';
 choice.disabled=query.has('ronda');
 strip.append(choice,hint);
 const advice=startButton.parentNode.querySelector('.start-earphone');
 advice?.remove();startButton.before(strip);
 const css=document.createElement('style');
 css.textContent=`
 .night-dial{display:flex;align-items:center;justify-content:center;align-self:center;gap:10px;width:min(100%,360px);min-height:42px;flex:none;letter-spacing:normal;text-transform:none;color:#d5ccbd;font:13px/1.22 system-ui;text-align:left;pointer-events:auto}
 .night-dial select{flex:none;min-height:42px;padding:0 4px;border:none;border-block:1px solid currentColor;border-radius:0;background:#100f0f;color:var(--dial-ink,#e4c493);font:600 14px/1 monospace;cursor:pointer;color-scheme:dark}
 .night-dial span{max-width:16ch;text-wrap:balance}
 @media(max-height:650px){.night-dial{min-height:36px}.night-dial select{min-height:36px} .start-bottom{gap:6px} .start-title{font-size:min(8vw,29px)}}
 @media(max-width:350px){.hud-left,.hud-right{gap:4px}.night-dial{gap:6px;font-size:12px}}
 
 .night-dial select:focus-visible{outline:2px solid white;outline-offset:2px}
 `;
 document.head.append(css);
 function sync(){
   easy=choice.value==='easy';nightmare=choice.value==='nightmare';hard=nightmare||choice.value==='hard';
   hint.textContent=choice.disabled?'Ronda hari ini':nightmare?'Tanpa ampun':easy?rules[0]:hard?rules[1]:goal;
   startButton.setAttribute('aria-description',goal);
   if(toggle){
     toggle.style.setProperty('display','none','important');
     if((toggle.getAttribute('aria-pressed')==='true')!==hard)toggle.click();
   }
   window.dispatchEvent(new Event('malam:level'));
 }
 choice.onchange=()=>{
   sync();
   query.set('level',choice.value);
   const url=new URL(location.href);url.search=query;
   try{window.history.replaceState(window.history.state,'',url)}catch{}
 };
 sync();
});
})();
