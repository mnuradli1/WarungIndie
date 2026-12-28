/* Two observations make one thread. Keep the order stable for saved journals. */
(function () {
'use strict';
const id=Number(document.currentScript.dataset.title);
// Keep the mobile path free of the side scenery, including its download.
if(id>=1&&id<=16&&document.currentScript.src){
 const wide=matchMedia('(min-width: 680px) and (min-height: 541px)');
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
// Indexed by the receiving game. Only the assisted route uses these actions.
const useClues=[
 'Flash meleset? Kaset memutar balik langkah di kamar.',
 'Lempar koin ke sisi yang sama. Pita menyamarkan bunyinya.',
 'Ketuk salinan 8 November di DCIM untuk menyegelnya.',
 'Nyalakan lagi CRT untuk membersihkan gangguan RF.',
 'Salah belok sekali? Sobekan karcis mengantarmu ke simpang.',
 'Tarik tepat sekali. Cengkeraman berikutnya tertahan lebih lama.',
 'Lempar batu. Gelang memancing pemburu dua kali.',
 'Rem roda. Peluit memanggil suster ke ranjang lain.',
 'Buka berkas usai laci bertukar. Lacak gelang lewat dering.',
 'Pasang taruhan. Salah tebak pertama tak memadamkan lilinmu.',
 'Intip kaca saat ada penyusup. Koin menandai kursinya.',
 'Padamkan lampu saat diketuk untuk mengunci jendela.',
 'Tahan api. Garis kapur menjaganya saat jarimu lepas.',
 'Intip spion. Bon menahan penumpang di satu jok.',
 'Cek uang palsu. Tinta karcis membongkar penyamaran.',
 'Ganjal pintu. Benang memberi jalan hanya kepadamu.'
];
window.NightPassage=function(source){
 const route=links.find(([a,b])=>a===source||b===source);
 if(!route)return null;
 const to=source===route[0]?route[1]:route[0];
 return {to,place:chapters[to-1][0],item:relics[source-1],tip:useClues[to-1],link:route[2]};
};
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
     if(window.NightOptions?.gentle)link.searchParams.set('gentle','1');else link.searchParams.delete('gentle');
     a.href=link.href;
   }
   window.dispatchEvent(new Event('malam:routes'));
 }
 const lastLevel=read('malam.level');
 window.addEventListener('malam:comfort',route);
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
// Only a matching, earned invitation may activate a tool. Never inherit
// a challenge, daily run, story decision, name, NG+ or unlocked chapter.
if(window.parent!==window&&!query.has('ronda')&&!query.has('titipan')){
 try{
   const invitation=JSON.parse(sessionStorage.getItem('malam.transfer'));
   if(invitation?.to===id){
     sessionStorage.removeItem('malam.transfer');
     const elapsed=Date.now()-invitation.at;
     const from=pair.find(n=>typeof n==='number'&&n!==id);
     if(invitation.from===from&&elapsed>=0&&elapsed<600000&&read('malam.relic.'+from)==='1'){
       query.set('titipan',String(from));
       if(!query.has('level')&&['easy','hard','nightmare'].includes(invitation.level))query.set('level',invitation.level);
       const url=new URL(location.href);url.search=query;
       history.replaceState(history.state,'',url);
     }
   }
 }catch{}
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
// A voluntary handoff from the paired chapter. A link also works on file:
// browsers that isolate each page's local storage. Never assist a daily run.
const invitation=query.get('titipan')===String(partner);
function canBring(){
 if(query.has('ronda'))return false;
 if(relic||window.Patrol?.stats(read,partner)?.lastVictory?.won)return true;
 if(!invitation)return false;
 try{
   return location.protocol==='file:'||localStorage.getItem('malam.relic.'+partner)==='1';
 }catch{return true}
}
const eligible=canBring();
const parcelURL=eligible&&document.currentScript.src?new URL('titipan.js',document.currentScript.src):null;
let handoff=eligible&&invitation?relics[partner-1]:null;
let spent=false;
function useCarry(){
 if(!running||!handoff||spent)return false;
 spent=true;
 return true;
}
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
const inset=[0,59,63,102,87,69,90,'10% + 43px',72,56,102,'18%',85,75,75,80,80][id];
// Both environmental cues and service alerts can be live during a line.
// Measure only when one of those strips changes size or the screen turns.
if(id===15&&window.ResizeObserver){
 const strips=['env-strip','toast-banner'].map($).filter(Boolean);
 function reserveStall(){
   const bottom=Math.max(0,...strips.map(el=>el.hidden?0:el.getBoundingClientRect().bottom));
   document.body.style.setProperty('--stall-line',Math.ceil(bottom+6)+'px');
 }
 const sizes=new ResizeObserver(reserveStall);
 for(const el of strips)sizes.observe(el);
 addEventListener('resize',reserveStall);
}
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
  body:has(#env-strip:not([hidden])) #malam-note{top:var(--stall-line,calc(80px + env(safe-area-inset-top,0px)))}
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
let spoken=false,hitOnce=false,afterimage=0,strikeCount=0,rescued=false;
const memoryKey='malam.afterimage.'+id;
const patrol=window.Patrol,prefs=window.NightOptions||{};
let pendingCall=null,callTries=0,actions=0,turns=0,direction=0,rest=0,gaze=0,history=[],startTime=0,unsettled=false,ranked=false;
const watch=document.createElement('time');
watch.id='malam-watch';
watch.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:20;background:#080807bc;color:#e1cb9c;font:11px monospace;padding:2px 6px;pointer-events:none';
watch.hidden=true;document.body.append(watch);
const stats=()=>patrol.stats(read,id);
if(patrol)window.addEventListener('load',()=>patrol.opening(id,stats().lastLost),{once:true});
function remember(fields){write('ronda.'+id,JSON.stringify({...stats(),...fields}))}
let lastRun=null;
// The normal result, record and retry button remain usable even if a plate
// cannot be loaded. Keep the new art out of the active simulation.
const closingSource=document.currentScript?.src?new URL('afterword.js',document.currentScript.src):null;
let illustration,illustrator,closingStyles;
function clearScene(){
 if(!illustration)return;
 illustration.remove();
 illustration.width=illustration.height=1;
 illustration=null;
}
function lastScene(screen,run){
 const panel=screen.querySelector('.end-inner,.ending-inner');
 if(!panel||!closingSource)return;
 if(!closingStyles){
   closingStyles=document.createElement('style');
   closingStyles.textContent=`
    [data-closing]{
      background:radial-gradient(ellipse at 50% 12%,var(--last-wash,#181d21),#070a0b 85%)!important;
      overflow-y:auto!important;overscroll-behavior:contain;touch-action:pan-y;
      align-items:safe center;scrollbar-width:thin;scrollbar-color:#817767 transparent;
      padding-block:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-bottom))
    }
    [data-closing] :is(.end-inner,.ending-inner){
      flex-shrink:0;margin:auto;max-height:none;overflow:visible;width:100%;
      gap:9px;overflow-wrap:anywhere
    }
    [data-closing] .closing-scene{
      display:block;position:static;inset:auto;align-self:center;width:100%;max-width:100%;
      height:auto;aspect-ratio:480/138;object-fit:contain;flex-shrink:0;pointer-events:none;
      border-bottom:1px solid color-mix(in srgb,var(--last-accent,#b8a68f) 42%,transparent)
    }
    [data-closing] :is(.end-title,.ending-title){text-wrap:balance;line-height:1.1}
    [data-closing] :is(.end-kicker,.ending-badge){color:var(--last-accent,#ebc6a1)!important;line-height:1.35}
    [data-closing] :is(.end-cause,.end-desc,.ending-desc){font-size:clamp(14px,1.92dvh,16px);line-height:1.44}
    [data-closing] :is(.end-stats,.end-stats-grid,.ending-stats){line-height:1.45}
    [data-closing] .minimal-link{
      display:inline-flex;align-items:center;justify-content:center;min-height:44px;
      color:#c3b7a4;text-align:center;font-size:12px;line-height:1.3;white-space:normal
    }
    [data-closing] button:focus-visible,[data-closing] a:focus-visible{outline:2px solid var(--last-accent,#e3cead);outline-offset:2px}
    [data-closing] .btn-share-nyali{min-height:44px;margin-block:3px 0}
    [data-closing] .btn-share-nyali span{white-space:normal;line-height:1.25}
    [data-closing] .btn-share-nyali[data-record]{border-color:var(--last-accent,#d2ac63);color:var(--last-accent,#d2ac63)}
    @media(min-width:500px) and (max-height:540px) and (min-aspect-ratio:4/3){
      body [data-closing] :is(.end-inner,.ending-inner){
        display:block;columns:2;column-fill:balance;column-gap:24px;column-rule:1px solid #9e8d743d;
        max-width:860px;margin:auto
      }
      body [data-closing] :is(.end-inner,.ending-inner)>*{break-inside:avoid;break-after:auto;break-before:auto;margin-block:0 8px}
      body [data-closing] :is(.end-inner,.ending-inner)>:is(.endings-row,.ending-stats){break-before:column}
      body [data-closing] .closing-scene{width:100%;height:auto;max-height:116px;object-fit:cover}
      body [data-closing] :is(.end-cause,.end-desc,.ending-desc){font-size:14px;line-height:1.36}
      body [data-closing] :is(.end-title,.ending-title){font-size:clamp(19px,5.6dvh,27px)}
      body [data-closing] :is(.end-inner,.ending-inner)>a{display:flex}
      body [data-closing] :is(.end-inner,.ending-inner)>button{max-width:100%;width:100%}
      body [data-closing] .ending-inner .ending-actions{display:flex;flex-direction:column}
    }
   `;
   document.head.append(closingStyles);
 }
 clearScene();
 const c=illustration=document.createElement('canvas');
 c.className='closing-scene';c.setAttribute('aria-hidden','true');
 c.width=960;c.height=276;
 screen.dataset.closing=run.won?'dawn':'lost';
 panel.prepend(c);
 screen.scrollTop=0;
 function draw(){
   if(illustration!==c||lastRun!==run)return;
   const artist=window.NightAfterword;
   if(!artist){clearScene();return}
   screen.style.setProperty('--last-wash',run.won?artist.paper[id]:'#2b1417');
   screen.style.setProperty('--last-accent',run.won?artist.light[id]:'#faa799');
   try{artist.paint(c,id,run.won)}catch{clearScene()}
 }
 if(window.NightAfterword){draw();return}
 if(!illustrator)illustrator=new Promise(resolve=>{
   const script=document.createElement('script');script.src=closingSource;
   script.onload=script.onerror=()=>{script.remove();if(!window.NightAfterword)illustrator=null;resolve()};
   document.head.append(script);
 });
 illustrator.then(draw);
}
function result(){
 if(!unsettled||!patrol)return;
 const screen=Array.from(document.querySelectorAll('#screen-victory,#screen-gameover,#screen-ending,#end-screen')).find(el=>!el.hidden&&!el.classList.contains('hidden')&&el.getClientRects().length);
 if(!screen)return;
 unsettled=false;
 const win=screen.matches('#screen-victory,#screen-ending.good,#end-screen.victory');
 const t=Math.max(1,Math.round(playTime()/1000)),s=stats();
 const route=(nightmare?'nightmare':hard?'hard':easy?'easy':'normal')+(cut?'.cut':'')+(plus?'.plus':'')+(handoff?'.titipan':'');
 const streak=win?(s.streak||0)+1:0,records={...s.records};
 // Capture the route here. A later visit to the gallery may have an entirely
 // different difficulty, and the people playing at the table are private.
 const best=records[route];
 if(win)records[route]=Math.min(t,records[route]||Infinity);
 lastRun=Object.freeze({
   id,won:win,route,time:t,best:records[route]||0,improved:!!(win&&best&&t<best),
   title:chapter[0],ending:(screen.querySelector('h2')?.textContent||'').trim().slice(0,94)
 });
 const print=screen.querySelector('.btn-share-nyali');
 if(print){
   const parcel=win&&(window.parent===window||document.documentElement.dataset.wiNight==='active')?window.NightPassage(id):null;
   const award=parcel?'Titip '+parcel.item:win?'Kenang-kenangan':'Petunjuk';
   print.querySelector('span').textContent=(lastRun.improved?'Kartu rekor · ':'Buka kartu · ')+award;
   print.toggleAttribute('data-record',lastRun.improved);
   print.title=(lastRun.improved?'Rekor baru. ':'')+'Waktu aktif '+patrol.fmt(t)+
     (parcel?'. Buka kartu untuk menitipkan '+parcel.item+' ke '+parcel.place+'.':'. Buka kartu dan simpan sebagai PNG.');
 }
 remember(win?{wins:(s.wins||0)+1,best:handoff?s.best:Math.min(t,s.best||Infinity),clean:s.clean||!hitOnce,lastLost:false,
   records,streak,lastVictory:lastRun,longest:Math.max(s.longest||0,streak)}:{losses:(s.losses||0)+1,streak:0,lastLost:true});
 if(ranked)write(patrol.stamp,win?'Selamat · '+patrol.fmt(t):'Gugur');
 if(win)write('malam.relic.'+id,'1');
 write('ronda.resume','');
 watch.hidden=true;
 window.WarungIndieSDK?.finished?.(lastRun);
 lastScene(screen,lastRun);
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
const opening=window.MalamOpening?.game===id?window.MalamOpening:null;
const takes=window.NightTakes?.[id]||[],takeKey='malam.take.'+id;
let cast=[],nextLine=0,holdLine=0;
// Story calls take precedence over background voices. Only remember the
// latest relevant cue, never queue a backlog behind a chase or private turn.
let replyLine=null,previousTake='',lastTake=-Infinity,dialogueSafe=()=>true;
function reply(slot,pan=0){
 const index=slot-1;
 if(!running||suspendedAt!==null||!Number.isInteger(slot)||!cast.includes(index))return;
 if(cast.length===takes.length&&String(index)===previousTake)return;
 replyLine={index,at:elapsed,pan:Number.isFinite(pan)?Math.max(-1,Math.min(1,pan)):0};
}
function nextTake(){
 if(!cast.length||elapsed<holdLine||cooldown||pendingCall!==null||!caption.hidden||!note.hidden||pressure>.8)return;
 if(replyLine&&elapsed-replyLine.at>18)replyLine=null;
 const due=replyLine?Math.max(8,lastTake+16,Math.min(nextLine,replyLine.at+1)):nextLine;
 if(elapsed<due||document.querySelector('#interlude[open]'))return;
 if($('view-vote')?.getClientRects().length&&!replyLine)return;
 const index=replyLine?.index??cast[0],line=takes[index];
 const silentVoice=prefs.voice===0||!(window.AudioContext||window.webkitAudioContext)||window.AntologiMix?.voiceless;
 if(!silentVoice&&!window.AntologiMix?.relay(index+2,replyLine?.pan))return;
 if(silentVoice&&prefs.subtitles===false)return;
 cast.splice(cast.indexOf(index),1);write(takeKey,String(index));replyLine=null;
 lastTake=elapsed;nextLine=elapsed+31;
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
let relayed=false,captionTimer,earliestReply=0;
// On slower devices the first clip may become playable seconds after the
// gesture that started the round. Anchor the handoff and reading time to
// the real voice. Text-only play still uses the authored durations.
if(opening)window.addEventListener('malam:opening',e=>{
 if(!running||!spoken||relayed)return;
 const duration=e.detail*1000;
 earliestReply=performance.now()+Math.max(6650,duration+540);
 if(prefs.subtitles===false||document.hidden||caption.dataset.source!==opening.role)return;
 caption.hidden=false;
 clearTimeout(captionTimer);
 captionTimer=setTimeout(()=>caption.hidden=true,duration+200);
});
function voice(relay=false){
 if(!running || (relay ? relayed : spoken))return;
 if(relay)relayed=true;else spoken=true;
 holdLine=elapsed+12;
 const local=!relay&&opening;
 const clip=local || (recording?.game===(relay?partner:id) ? recording : null);
 if(clip)window.AntologiMix?.narrate(local?'opening':undefined);
 if(prefs.subtitles===false)return;
 caption.dataset.source=relay?transmission[id]:(local?.role||chapter[1]);
 caption.textContent='“'+(clip?clip.text:warnings[id-1])+'”';
 caption.hidden=false;
 clearTimeout(captionTimer);
 const ms=clip?Math.max(2600,clip.duration*1000+180):4800;
 captionTimer=setTimeout(()=>caption.hidden=true,ms);
}
function blocked(){
 if(document.hidden||suspendedAt!==null)return true;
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
// Each game uses its own diegetic pause control. Only stop the record clock
// for real pauses. Calls, live puzzles, votes and private passes still count.
const pauseLayers=Array.from(document.querySelectorAll(
 '#modal-pause,#modal-help,#modal-note,#modal-notes,#modal-lore,#guide-modal,#modal-codex,#overlay-meta,#phone-pause[role=dialog]'));
let parentSuspended=false;
function syncClock(){
 const paused=document.hidden||parentSuspended||pauseLayers.some(el=>
   !el.hidden&&!el.classList.contains('hidden')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
 const changed=paused!==(suspendedAt!==null);
 if(paused&&suspendedAt===null)suspendedAt=performance.now();
 if(!paused&&suspendedAt!==null){startTime+=performance.now()-suspendedAt;suspendedAt=null}
 if(changed)window.dispatchEvent(new Event('malam:room'));
}
function playTime(){return (suspendedAt??performance.now())-startTime}
document.addEventListener('visibilitychange',syncClock);
const pauseObserver=new MutationObserver(syncClock);
for(const layer of pauseLayers)pauseObserver.observe(layer,{attributes:true,attributeFilter:['class','hidden','style','open']});
window.WarungIndieSDK?.onParentCommand?.('pause',value=>{parentSuspended=!!value;syncClock()});
function tick(){
 if(!running)return;
 if(!watch.hidden)watch.textContent=(ranked?'RONDA · ':'')+patrol.fmt(Math.floor(playTime()/1000));
 if(blocked()){
   note.hidden=true;
   apparition=null;
   return;
 }
 conduct();reportCall();pulse();
 const safe=dialogueSafe();
 window.AntologiMix?.listening?.(!safe);
 if(safe&&(remaining>6||remaining<0||remaining===1))nextTake();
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
 window.AntologiMix?.listening?.(false);
 clearTimeout(captionTimer);caption.hidden=true;relayed=false;
 apparition=null;pressure=0;
 running=false;clearInterval(timer);clearTimeout(hideTimer);note.hidden=true;
 watch.hidden=true;pulse();window.dispatchEvent(new Event('malam:room'));
}
function begin(){
 spoken=false;rescued=false;earliestReply=0;
 clearScene();
 spent=false;
 lastRun=null;
 hitOnce=false;
 // Ambient shadows saturate at three. The attack itself should keep
 // alternating even after a long run of failed attempts.
 strikeCount=Math.min(5,Math.max(0,Math.floor(Number(read(memoryKey))||0)));
 afterimage=Math.min(3,strikeCount);
 end();running=true;remaining=15+Math.floor(Math.random()*9);pending=-1;seen.clear();
 actions=turns=rest=direction=gaze=0;history=[];pendingCall=null;
 const prior=read(takeKey);
 previousTake=prior;lastTake=-Infinity;replyLine=null;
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
 window.WarungIndieSDK?.started?.();
 window.dispatchEvent(new Event('malam:room'));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)note.hidden=caption.hidden=true});
const listeners=new Set(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lastFrame=-100,deadline=0,fps=quality==='eco'?30:60,slow=0,fast=0,stress=0,lowResolution=false;
function frame(now){
 if(running&&document.hidden)return false;
 if(!Number.isFinite(now))return true;
 const gap=now-lastFrame;
 if(gap<0 || gap>200)deadline=now;
 if(now<deadline-1)return false;
 if(fps===30&&running&&gap>0&&gap<200){
   stress=Math.min(45,Math.max(0,stress+(gap>46?3:-1)));
   if(stress>=30)lowResolution=true;
   if(!stress)lowResolution=false;
 }else{stress=0;lowResolution=false}
 if((quality==='auto'||quality==='detail') && running && gap>0 && gap<200){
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
 if(transmission[id]&&!relayed&&elapsed>=(handoff?12:8)&&
    !window.AntologiMix?.openingActive&&performance.now()>=earliestReply)voice(true);
 if(elapsed===7 && handoff){
   // A keepsake buys a short reprieve from ambient incidents, never a free win.
   cooldown=12;
   if(!silent){
     note.dataset.source='Titipan dari '+chapters[partner-1][0]+' · '+handoff;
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
 reply,dialogueWhen(check){dialogueSafe=check},
 // Update the small instrument only when a visible graduation moves.
 gauge(el,fraction){
   if(!el || !Number.isFinite(fraction))return;
   const pct=Math.round(Math.max(0,Math.min(1,fraction))*100);
   if(el._reading===pct)return;
   el._reading=pct;
   el.style.setProperty('--reading',pct+'%');
 },
 axisX,axisY,adaptive:quality==='auto'||quality==='detail',detail:quality==='detail',
 get carry(){return spent?null:handoff},useCarry,
 get lastRun(){return lastRun},
 id,get paused(){return suspendedAt!==null},
 get pressure(){return pressure},get phase(){return phase},get fps(){return fps},get active(){return running},get lowResolution(){return lowResolution},
 get scareTake(){return (strikeCount+Number(haunted))%3},
 hit(){
   if(!hitOnce)window.NightPulse?.([32,65,25]);
   if(!hitOnce){window.AntologiMix?.cut();caption.hidden=true}
   if(!hitOnce){
     hitOnce=true;
     const step=strikeCount<3?1:direction<0?2:1;
     write(memoryKey,String(strikeCount<3?strikeCount+1:3+(strikeCount+step)%3));
   }
   cooldown=18;apparition=null;pressure=.08;
 } };
if(plus||cut)window.addEventListener('load',()=>{
 const start=document.querySelector('#btn-start,#btn-power-on');
 if(start)start.append(document.createTextNode((plus?' · NG+':'')+(cut?' · CUT':'')));
});
if(id===13) new MutationObserver(()=>{
 if(!$('view-pass').hidden){
   note.hidden=caption.hidden=true;
   window.AntologiMix?.cut();
 }
}).observe($('view-pass'),{attributes:true,attributeFilter:['hidden']});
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
   'Bertahan sampai subuh','Pulihkan arus kos','Lacak pemilik HP','Pantau enam kamera',
   'Keluar dari gang','Gerakkan tubuhmu','Cari tiga kunci','Sambung tiga sekring',
   'Cocokkan gelang','Kalahkan arwah','Tandai kejanggalan','Saring penelepon',
   'Jaga api lilin','Lewati Alas Roban','Layani pesanan','Hindari boneka'
 ][id-1];
 const strip=document.createElement(eligible?'div':'label'), choice=document.createElement('select'),hint=document.createElement('span');
 hint.id='night-rule';hint.setAttribute('aria-live','polite');
 choice.setAttribute('aria-describedby',hint.id);
 strip.className='night-dial';
 choice.id='night-level';choice.setAttribute('aria-label','Tingkat kesulitan');
 for(const [key,title] of Object.entries({easy:'Mudah · Easy',normal:'Normal',hard:'Sulit · Hard',nightmare:'Mimpi buruk'}))choice.add(new Option(title,key));
 choice.value=nightmare?'nightmare':hard?'hard':easy?'easy':'normal';
 choice.disabled=query.has('ronda');
 strip.append(choice,hint);
 function updateLink(){
   const url=new URL(location.href);url.search=query;
   try{window.history.replaceState(window.history.state,'',url)}catch{}
 }
 if(eligible){
   const item=relics[partner-1],door=document.createElement('button'),detail=document.createElement('small');
   door.type='button';door.id='titipan-open';door.setAttribute('aria-haspopup','dialog');
   strip.append(door);door.append(hint,detail);
   const dialog=document.createElement('dialog');
   dialog.id='titipan';dialog.setAttribute('aria-labelledby','titipan-name');
   dialog.innerHTML='<figure><canvas width="520" height="264" aria-hidden="true"></canvas><figcaption></figcaption></figure>'+
     '<section><h2 id="titipan-name"></h2><p></p><strong></strong>'+
     '<small>Sekali pakai tiap permainan. Waktu terbaik dicatat terpisah.</small>'+
     '<form method="dialog"><button value="off">Tinggalkan</button><button value="on">Bawa</button></form></section>';
   dialog.querySelector('figcaption').textContent='Dari '+chapters[partner-1][0];
   dialog.querySelector('h2').textContent=item.charAt(0).toUpperCase()+item.slice(1);
   dialog.querySelector('p').textContent=pair[2];
   dialog.querySelector('strong').textContent=useClues[id-1];
   document.body.append(dialog);
   let loaded=false;
   function stamp(){
     detail.textContent=handoff?'Dibawa · '+item+' ›':'Titipan · '+item+' ›';
     door.setAttribute('aria-pressed',String(!!handoff));
     door.title=useClues[id-1];
   }
   stamp();
   door.onclick=()=>{
     if(running)return;
     if(!loaded&&parcelURL){
       loaded=true;
       const script=document.createElement('script');
       script.src=parcelURL;
       script.onload=()=>{window.NightParcel?.(dialog.querySelector('canvas'),partner);script.remove()};
       script.onerror=()=>{dialog.querySelector('canvas').hidden=true;loaded=false;script.remove()};
       document.head.append(script);
     }
     dialog.returnValue='';
     dialog.showModal();
     dialog.querySelector(handoff?'[value=on]':'[value=off]').focus({preventScroll:true});
   };
   dialog.addEventListener('keydown',e=>e.stopPropagation());
   dialog.addEventListener('close',()=>{
     if(!dialog.returnValue||running)return;
     handoff=dialog.returnValue==='on'?item:null;
     if(handoff)query.set('titipan',String(partner));else query.delete('titipan');
     updateLink();stamp();
   });
 }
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
 #titipan-open{margin:0;padding:1px 0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:1px;min-height:42px;cursor:pointer;font:12px/1.15 system-ui;color:inherit;text-transform:none;text-align:left;letter-spacing:0;border:none;background:none}
 #titipan-open span{max-width:21ch}
 #titipan-open small{font:600 11px/1.25 system-ui;color:#e8bd8d}
 #titipan-open[aria-pressed=true] small{color:#94d5c6}
 #titipan{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,375px);max-height:94dvh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;pointer-events:auto;padding:16px;border:1px solid #685948;color:#e2d7c9;background:#101211;box-shadow:0 20px 60px #000c;text-align:left;text-transform:none;letter-spacing:0}
 #titipan:not([open]){display:none}
 #titipan::backdrop{background:#010204ed}
 #titipan figure,#titipan section{position:relative;inset:auto;padding:0;margin:0;display:block}
 #titipan figure{background:#090a0a}
 #titipan canvas{position:static;display:block;width:100%;height:auto;max-height:35dvh;object-fit:contain}
 #titipan figcaption{padding:7px 10px;color:#ceac83;font:12px monospace}
 #titipan h2{font:27px/1.1 Georgia,serif;color:#f3dfc1;margin:14px 0 9px}
 #titipan p{font:italic 16px/1.42 Georgia,serif;color:#c5b9a6;margin:0 0 12px}
 #titipan strong,#titipan small{display:block;font:500 14px/1.4 system-ui;color:#ece3d7}
 #titipan small{font-size:12px;font-weight:400;color:#c1b5a7;margin:5px 0 14px}
 #titipan form{display:flex;gap:8px;margin:0}
 #titipan button{cursor:pointer;border:1px solid #685948;border-radius:0;min-height:44px;flex:1;background:#0b0c0b;color:#e4d3ba;font:600 14px system-ui;padding:6px;touch-action:manipulation}
 #titipan [value=on]{color:#1e1710;background:#dfc499}
 @media(min-aspect-ratio:4/3) and (max-height:560px){
   #titipan[open]{display:grid;grid-template-columns:39% 1fr;align-items:center;gap:17px;width:min(95vw,720px);padding:12px}
   #titipan h2{font-size:22px;margin-top:0}
   #titipan p{font-size:15px;margin-bottom:8px}
   #titipan small{margin-bottom:7px}
 }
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
   updateLink();
 };
 sync();
});
})();
