/* Mesin cerita RT 11. Putusan dan janji diturunkan dari urutan pilihan, tanpa DOM. */
'use strict';
const Kampung = (() => {
  const warga = {
    e: ['Bu Euis','Ibu pengantin'],
    d: ['Mang Darto','Tukang bubur'],
    n: ['Mbak Nisa','Bendahara RT'],
    b: ['Bimo','Ketua pemuda']
  };
  const nama = w => warga[w][0];
  const akrab = ['Kesal','Kenal','Siap bantu','Andalan'];
  const batas = {r:8, k:99, e:3, d:3, n:3, b:3};
  const awal = (sejak=0) => ({i:0,r:5,k:4,e:1,d:1,n:1,b:1,f:{},log:[],j:{},sejak});
  const tim = s => Object.keys(warga).filter(w => s[w] >= 2);
  const hari = i => Math.floor(i / 2) + 1;
  const hariNama = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
  const tanggal = i => hariNama[hari(i)-1];
  const jam = ['Sore','Malam','Pagi','Siang','Pagi','Malam','Pagi','Sore','Siang','Malam','Pagi','Sore','Pagi','Malam'];
  const waktu = i => tanggal(i)+' '+jam[i].toLowerCase();
  const janji = {
    jalan:{w:'d',due:7,ikon:'gerobak',judul:'Jalur subuh',isi:'Sisakan jalur subuh untuk gerobak Darto sampai Kamis.'},
    musik:{w:'b',due:9,ikon:'poster',judul:'Panggung Minggu',isi:'Siapkan lampu supaya Bimo bisa manggung Minggu malam.'},
    kas:{w:'n',due:13,ikon:'buku',judul:'Buka buku kas',isi:'Temani Mbak Nisa membacakan laporan iuran di depan warga.'},
    kursi:{w:'e',due:7,ikon:'kursi',judul:'Kursi Emak',isi:'Teduhkan kursi berpita Bu Euis sebelum hujan.'}
  };
  const tunggu=(s,id)=>s.j[id]?.status==='catat';
  const status={catat:'Dicatat',lunas:'Ditepati',ingkar:'Dilanggar'};
  const scene=(w,judul,latar,teks,...opsi)=>({w,judul,latar,teks,opsi});
  const p=(aksi,balas,efek,set={},perlu='',muka='senang',latar='')=>({aksi,balas,efek,set,perlu,muka,latar});
  const syarat=(s,o)=>{
    if(o.perlu && s[o.perlu]<2)return nama(o.perlu)+' perlu 2 hati';
    if(s.k+(o.efek.k||0)<0)return 'Perlu '+(-o.efek.k)+' kas';
    return '';
  };

  function awalPekan(s){
    const {i,f,e}=s;
    switch(i){
      case 0: return scene('e','Tenda satu gang','pos',
        'Besok anak saya nikah, Pak! Tamu tiga ratus. Yang pasti datang baru dua. Mang Darto minta jalan subuh, tuh.',
        p('Tenda penuh, janji buka jalur subuh','Sepakat! Saya ikat pita kuning di gerobaknya. Jangan sampai ikut masuk seserahan.',{e:2,k:2,d:-1,r:-1},{tenda:'penuh'},'','senang','tenda'),
        p('Sewa tenda ramping, jamin jalur','Tamu tinggal miring sedikit. Yang bawa pasangan, miringnya barengan, ya!',{k:-2,e:1,d:1,r:1},{tenda:'ramping'},'','senang','subuh'),
        p('Pindah ke balai RW saja','Aduh, denah di undangan sudah dicetak. Tiga ratus lembar, Pak. Mau bikin kipas?',{e:-1,n:1,d:1},{tenda:'balai'},'','kesal'));
      case 1: return scene('b','Cek, satu, dua','malam',
        (f.tenda==='balai'?'Dari balai kedengaran, Pak? ':'Tes, tes... ')+ 'Jemuran udah joget! Kalau disetop sekarang, Minggu malam gantian band saya, ya?',
        p('Gas sampai tengah malam, buka parkir','Siap, Pak! Alarm motor yang bunyi saya masukin vokal latar.',{k:2,e:1,b:1,n:-1,r:-2},{bising:true}),
        p('Stop jam sembilan. Minggu giliranmu','Deal! Lampunya jangan lupa. Gitaris saya kalau gelap nyetem gitar orang.',{r:1,n:1,b:-1},{bising:false}),
        p('Malam ini akustikan saja','Gitar satu, sendok dua. Galon kosong, naik panggung!',{k:-1,r:1,b:1},{bising:false}));
      case 2:
        if(f.tenda==='penuh')return scene('d','Bubur jalan buntu','tenda',
          tunggu(s,'jalan')?'Tenda mentok pagar, Pak! Janjinya jalur subuh. Bubur mah bisa encer. Gerobak?':'Tenda yang Bapak izinkan mentok pagar. Bubur mah bisa encer, gerobak mana bisa?',
          p('Bayar tim angkat gerobak','Aduh, baru kali ini bubur saya naik tandu. Tolong, kuahnya jangan disalip!',{k:-2,d:2,b:1,r:1},{bubur:true},'','senang','subuh'),
          p('Minta Euis lipat sisi tenda','Nah, pas! Satu roda lewat, satu lagi disambut penerima tamu.',{d:2,e:-1,r:1},{bubur:true},'e','senang','subuh'),
          p('Suruh Darto memutar lewat makam','Sampai sana udah jam makan siang, Pak. Ini bubur ayam, bukan bubur lembur!',{d:-1,r:-2},{bubur:false},'','kesal','makam'));
        return scene('d','Jalur bubur','pos',
          (f.tenda==='balai'?'Hatur nuhun, gang kosong! ':'Sisa gang pas satu gerobak! ')+'Dagangan laris, sisa satu panci. Buat siapa, Pak?',
          p('Jual ke tamu, bagi hasil ke kas','Ludes. Tinggal panitianya yang belum sarapan. Mereka udah melirik saya, Pak.',{k:2,d:1,b:-1},{bubur:true}),
          p('Antar ke rumah para lansia','Ekstra ayam, boleh. Ekstra uang pensiun, nah, itu di luar panci saya.',{k:-1,d:1,n:1,r:2},{bubur:true}),
          p('Traktir pemuda yang bersih-bersih','Tim sapu bawa sendok. Tim pel, astaga, bawa rantang tiga tingkat!',{b:2,r:1,d:-1},{bubur:true}));
      case 3: return scene('n','Kotak sumbangan','pos',
        (f.bising?'Semalam kasur saya dangdutan. ':!f.bubur?'Bubur Darto balik sepanci. ':'Saya pegang dua kotak kosong. ')+'Pesta Minggu perlu dana. Kalau iuran wajib, Bapak ikut lapor, ya?',
        p('Iuran wajib, janji buka buku kas','Saya tagih dari pintu ke pintu. Minggu giliran Bapak membaca bonnya. Terutama bon “lain-lain”.',{k:3,n:1,e:-1,r:-2},{iuran:'wajib'}),
        p('Boleh sumbang tenaga atau uang','Bimo setor dua jam tenaga dan empat jam pengarahan. Saya catat dua saja.',{k:1,b:1,n:1},{iuran:'bebas'}),
        p('Bebaskan iuran minggu ini','Baik. Buku kas saya tambah tipis. Sebentar lagi cocok jadi pembatas buku.',{n:-1,r:2,d:1},{iuran:'gratis'},'','kesal'));
      case 4: return scene('b','Selokan bersuara','pos',
        (f.bising?'Mata masih lima watt, Pak. ':f.iuran==='bebas'?'Nih, saya setor tenaga! ':'Pak, denger bunyi gluk? ')+'Gotnya penuh tusuk sate. Tinggal tambah bumbu kacang. Disikat?',
        p('Bayar sedot lumpur sampai bersih','Ketemu sandal saya waktu kelas tiga! Masih ada namanya, Pak!',{k:-3,r:1,b:1},{got:2}),
        p('Kerja bakti bareng pemuda','Tim sapu turun! Satu got beres. Dua pemuda minta dimandiin pakai selang.',{r:1,b:-1},{got:2},'b'),
        p('Angkat sampah permukaannya saja','Atasnya beres. Bawahnya... gluk. Tuh, dia jawab sendiri.',{b:-1,n:-1},{got:0},'','kesal'));
      case 5: return scene('e','Kursi berpita','malam',
        (f.tenda==='balai'?'Masih ingat tiga ratus kipas saya? ':e===0?'Saya belum lupa soal iuran. ':'Sisa dua puluh kursi, Pak! ')+'Yang berpita buat Emak. Kalau disimpan, janji jangan kehujanan, ya?',
        p('Kembalikan dan ambil jaminan','Lho, kursi Emak juga? Sopirnya tadi malah duduk di situ sambil nunggu!',{k:2,n:1,e:-1},{kursi:false},'','kesal'),
        p('Sewa, jamin kursi Emak tetap kering','Nah, pita merah muda ini tandanya. Emak sudah latihan duduk dari kemarin!',{k:-1,e:1,r:1},{kursi:true}),
        p('Titip ke Euis, janji naungi kursi','Boleh. Suami saya sementara keluar lewat jendela. Kamis pindah ke teras pos, ya!',{e:-1,b:1},{kursi:true},'e'));
      case 6: return scene('d','Kucing dalam kardus','pos',
        (f.bubur?'Oyen ikut gerobak saya, Pak. ':'Sejak saya muter ke makam, Oyen ngikut. ')+'Tidurnya di kardus kabel. Kalau hujan, siapa angkat?',
        p('Beli boks kedap air buat kabel','Oyen pindah ke boks baru. Kabelnya masih muat. Alhamdulillah, mepet kumis.',{k:-2,b:1,d:1},{kabel:true}),
        p('Titip kabel dan Oyen di warung Darto','Dia jaga kabel, saya jaga ayam. Awas kalau tukar tugas.',{d:-1,r:1},{kabel:true},'d'),
        p('Beri makan, biarkan kardus di teras','Ayam habis. Kucing pulang. Kardusnya, ya, masih di situ.',{d:1,b:-1},{kabel:false},'','kesal'));
      case 7: return teras(s);
      default: return akhirPekan(s);
    }
  }

  function teras(s){
    const {f}=s, jalan=tunggu(s,'jalan'), kursi=tunggu(s,'kursi');
    if(jalan&&kursi){
      return scene('n','Satu teras, dua janji','teras',
        'Pak, saya ukur dua kali. Kursi Emak atau jalur Darto. Terasnya cuma satu. Janji Bapak ada dua.',
        p('Sewa pompa dan terpal untuk keduanya','Dua pita aman! Saya jepit bonnya di buku, sebelum Bapak janji terasnya buat parkir.',{k:-2,n:1},{pompa:true,terpal:true},'','senang','terpal'),
        p('Buka jalur, taruh kursi di luar','Roda Darto lewat. Pita Emak luntur. Saya disuruh mencatat warna airnya, Pak.',{},{kursi:false},'','kesal','luntur'),
        p('Naungi kursi, tutup jalur buat posko','Kursinya kering. Darto kirim foto gerobak di putaran balik. Tanpa keterangan.',{r:1,k:1},{posko:true},'','kesal','putar'));
    }
    if(jalan||kursi){
      return scene('n',jalan?'Jalur atau posko?':'Pita Emak','pos',
        (f.got?'Got lancar. ':'Got masih mampet. ')+(jalan?'Kalau jas hujan dijual di teras, Darto harus muter. Jalurnya sudah Bapak janjikan.':'Jas hujan perlu tempat. Kalau pakai teras, kursi Emak kita taruh di mana?'),
        p(jalan?'Sewa pompa dan jaga jalur':'Sewa pompa dan naungi kursi',jalan?'Beres. Darto lewat sebelum saya sempat kasih nomor antrean.':'Kursinya aman, Pak. Emak titip salam lewat tiga grup.',{k:-2,n:1},{pompa:true}),
        p(jalan?'Nisa angkat kardus, jalur bebas':'Nisa angkat kursi ke loteng','Barang dan kabel aman. Tangganya ikut naik. Saya turun pakai apa, Pak?',{n:-1,b:1},{kabel:true,loteng:true},'n'),
        p(jalan?'Jual jas hujan di jalur Darto':'Jual jas hujan, kursi di luar',jalan?'Jas hujan laku. Darto kirim nota. “Ongkos muter, satu panci.”':'Jas hujan laku. Saya kurang satu. Emak minta dipakaikan ke kursinya.',{r:1,k:1},{posko:true,...(kursi?{kursi:false}:{})},'','kesal',jalan?'putar':'luntur'));
    }
    return scene('n','Sebelum hujan','pos',
      (f.got?'Got lancar. ':'Got masih mampet. ')+(f.kabel?'Kabel sudah aman. ':'Kabel di teras. ')+'Hujan sampai gang sebelah. Mana yang kita dahulukan?',
      p('Sewa pompa di ujung got','Pompa siap. Saya tulis besar-besar, “BUKAN UNTUK BAN SEPEDA”.',{k:-2,n:1},{pompa:true}),
      p('Minta Nisa angkut barang ke loteng','Buku kas, kabel, semua naik. Termasuk tangganya. Saya turun pakai apa, Pak?',{n:-1,b:1},{kabel:true,loteng:true},'n'),
      p('Buka posko dan jual jas hujan','Jas hujan laku. Sayang ukurannya anak-anak. Saya kebagian tudungnya saja.',{r:1,k:1},{posko:true}));
  }

  function akhirPekan(s){
    const {i,f,j,d}=s;
    const banjir=!f.got&&!f.pompa,basah=banjir&&!f.kabel;
    const belum=f.genang?'banjir':'pos';
    const band=tunggu(s,'musik'), tagih=tunggu(s,'kas');
    switch(i){
      case 8:
        if(banjir)return scene('b','Sandal hanyut','banjir',
          'Gotnya meluap! '+(f.posko?'Posko penuh, Pak! ':'Air selutut! ')+(basah?'Kardus kabel jadi perahu. ':'Kabel selamat. ')+'Nih, sandal saya mudik sendiri!',
          p('Panggil truk penyedot air','Air surut! Sepasang sandal ikut kesedot. Sebelah kiri, kok, namanya Ujang?',{k:-3,r:1,b:1},{genang:false},'','senang','pos'),
          p('Kerahkan pemuda buka sumbatan','Plong! Tapi anak-anak tepar, Pak. Lomba tarik tambang serahin ke ibu-ibu aja.',{b:-1,r:f.posko?0:-1},{genang:false},'b','senang','pos'),
          p('Tunggu surut, pindah ke pos ronda','Panggung pindah ke pos. Oyen pindah ke atap. Saya pindah grup dulu, Pak.',{r:f.posko?-1:-2,n:-1,b:-1},{genang:true},'','kesal'));
        return scene('b','Ujian air',f.terpal?'terpal':'pos',
          (f.terpal?'Dua pita masih kering! ':f.got?'Gotnya lancar, Pak! ':'Pompa sewaan tokcer! ')+'RT sebelah kebanjiran. Saya bawa pasukan, ya?',
          p('Kirim makanan dan selimut','Dibales satu tim buat pesta, Pak. Plus pawang hujan. Baru sekarang datang!',{k:-2,r:2,b:1,n:1},{tetangga:true}),
          p('Pinjamkan tim pemuda','Separuh tim meluncur! Minggu, anak sebelah janji gantian bantu.',{b:-1,r:1},{tetangga:true},'b'),
          p('Jual gorengan di posko mereka','Laris sih, Pak. Apalagi pas saya bilang ini idenya Bapak.',{k:2,r:-2,d:1,n:-1},{},'','kesal'));
      case 9:
        if(basah)return scene('n','Kabel jadi mi','meja',
          (band?'Band Bimo sudah cetak poster. ':'Teknisi sudah angkat kabel. ')+'Kabelnya basah, Pak. Kalau panggung mau nyala, kita perlu pengganti.',
          p('Bayar teknisi dan beli kabel','Lampu nyala. Buku kas ikut menyala. Merah, di bagian pengeluaran.',{k:-3,n:1,r:1},{terang:true},'','senang','malam'),
          p('Pinjam set lampu bengkel Bimo','Terang sekali. Dari sini kelihatan siapa yang ambil lemper dua.',{b:-1,n:1},{terang:true},'b','senang','malam'),
          p('Batalkan panggung malam',band?'Poster Bimo saya balik, Pak. Belakangnya masih bisa buat catatan utang.':'Baik, jam lima bubar. Yang belum nyanyi bisa lanjut di kamar mandi.',{r:-1,e:-1},{terang:false},'','kesal'));
        return scene('n','Lampu seribu watt','malam',
          (f.kabel?'Kabelnya kering. ':'Air luput dari teras. ')+(band?'Bimo menagih panggung Minggu. Nama bandnya sudah ganti tiga kali.':f.bising?'Warga masih trauma tes suara. Mau dangdutan lagi?':'Ada yang mau sewa lampu kita. Pesta sendiri pakai apa, Pak?'),
          p(band?'Pasang panggung untuk Bimo':'Sewa lampu dan panggung dangdut',band?'Bimo sudah latihan pamit. Masalahnya, lagu pembukanya belum ada.':'Penyanyi siap. Saya batasi satu lagu maksimal dua kali pamit.',{k:-2,e:2,b:1,r:f.bising?-2:1},{terang:true,panggung:true}),
          p(band?'Bimo tampil pakai lampu teras':'Pakai lampu teras saja','Murah. Kalau lampunya berkedip, itu tetangga minta pulang.',{r:1,n:1},{terang:true}),
          p('Sewakan lampu, pesta sampai sore',band?'Bimo melipat posternya. Pelan sekali, Pak. Tadi saya hitung sampai delapan.':'Ada uang sewa. Yang kerja pagi, sayang sekali, tak kebagian pesta.',{k:2,r:-1,b:-1},{terang:false},'','kesal','meja'));
      case 10: return scene('e','Kursi siapa?',belum,
        j.kursi?.status==='ingkar'?'Pak, ini pita Emak. Saya peras tadi, airnya satu gelas! Besok Emak duduk di mana?':
        j.kursi?.status==='lunas'?'Pita Emak masih kering! Dari subuh beliau pakai di kepala. Kursinya buat siapa, Pak?':
        (f.genang?'Pos cuma muat dua baris. ':f.tenda==='balai'?'Masih ingat denah balai saya? ':'Tamu mulai berdatangan. ')+(f.kursi?'Kita punya dua puluh kursi.':'Kursinya sudah dipulangkan.')+' Emak duduk di mana?',
        f.kursi?p('Simpan kursi depan untuk lansia','Emak paling depan. Satu baris nenek, satu baris kipas angin. Yang muda lesehan!',{r:2,e:1,n:1},{nyaman:true}):
          p('Sewa lagi khusus untuk lansia','Sopirnya sampai hafal alamat kita, Pak. Barusan dia masuk pakai sandal rumah!',{k:-2,e:1,r:1},{nyaman:true}),
        p('Pinjam bangku pengajian Euis','Saya bawakan bantal sekalian. Kalau ada yang tidur, singkat pidatonya, ya!',{r:1,b:1},{nyaman:true},'e'),
        p('Jual tiket kursi VIP','Diborong juragan galon. Emak saya berdiri paling depan, Pak. Mau saya kasih mikrofon?',{k:2,e:-1,r:-2},{nyaman:false},'','kesal'));
      case 11: {
        const sakit=j.jalan?.status==='ingkar';
        const ucapan=sakit?(j.jalan.selesai===2?'Lihat mangkuk ini, Pak. Waktu disuruh muter ke makam, cuma ini yang laku. Isinya saya makan sendiri.':'Pita kuning di gerobak itu janji Bapak. Kok jalur saya malah jadi kios jas hujan?'):
          j.jalan?.status==='lunas'?'Pita kuning masih di gerobak. Jalur Bapak bikin dagangan saya ludes. Besok mau saya masak lagi?':
          (d<2?'Ada yang bilang saya galak. Ini gara-gara lapar, Pak. ':f.bubur?'Langganan saya datang lagi! ':'Saya baru dagang lagi, Pak. ')+(f.tetangga?'RT sebelah ikut makan. ':'Besok pesta. ')+'Masak apa kita?',
          bayar=sakit?'Ganti satu panci, pesan bubur':'Pesan nasi kuning lengkap';
        return scene('d','Seratus mangkuk',belum,ucapan,
          p(bayar,sakit?'Bon lunas. Saya masak lagi. Kali ini temani dorong, ya, Pak!':'Nasinya segunung. Saya diminta bikin kawah sambal di tengah.',{k:-3,d:1,r:1},sakit?{menu:'bubur',ganti:true}:{menu:'nasi'}),
          p('Ajak Darto buka dapur bubur','Panci saya siap! Tim aduk sama tim nggak diaduk sudah saya pisah jauh-jauh.',{d:1,b:1},{menu:'bubur'},'d'),
          p('Suruh semua bawa bekal sendiri',f.iuran==='wajib'?'Sudah bayar iuran, disuruh bawa bekal? Saya bawa bon saja, Pak.':sakit?'Ya sudah. Besok panci saya libur. Tutupnya sekalian.':'Dua belas keluarga sudah daftar bawa kerupuk. Tinggal cari yang bawa nasi.',{r:f.iuran==='wajib'?-2:-1,n:1},{menu:'bekal'},'','kesal'));
      }
      case 12:{
        const siap=tim(s).length;
        return scene('b','Jam buka',f.genang?'pos':'pesta',
          (j.musik?.status==='ingkar'?'Pak, poster band saya jadi alas gorengan. ':j.musik?.status==='lunas'?'Makasih, Pak! Band saya siap bikin Emak joget. ':f.genang?'Pos penuh, Pak! ':f.nyaman?'Para nenek udah duduk manis. ':'Penonton pada berdiri. ')+(f.tetangga?'Tim sebelah datang! ':'')+'Mulai dari mana, nih?',
          p('Bayar kru tambahan','Krunya kepagian, Pak. Mereka malah bantu bangunin panitia.',{k:-2,r:1,b:1},{kru:true}),
          p('Buka lomba bakiak keluarga',siap>=2?'Giliran mertua sama menantu. Baru kali ini mereka sepakat soal arah!':'Waduh, kurang panitia! Saya yang jadi wasit, saya juga yang menang.',{r:siap>=2?1:-2,e:1},{lomba:true},'',siap>=2?'senang':'kesal'),
          p('Pak RT ikut cuci piring','Bapak pegang spons. Saya atur antrean. Rame nih yang mau foto bareng pejabat!',{b:1,d:1,n:-1},{cuci:true}));
      }
      case 13: return scene('n','Pidato penutup',tagih||!f.terang?'meja':'malam',
        tagih?'Pak, ini bon yang Bapak paraf Selasa. Warga sudah menunggu. Siapa yang membaca bagian “lain-lain”?':
        (f.terang?'Lampu masih menyala. ':'Pesta bubar sore tadi. ')+(f.menu==='bekal'?'Kerupuk tersisa satu karung. ':f.menu==='nasi'?'Nasinya habis. ':'Bubur Darto ludes. ')+'Pesan terakhir untuk grup warga, Pak?',
        p('Buka buku kas bareng warga',s.k>=2?'Tepuk tangan paling keras dari tukang fotokopi. Laporan kita tiga rangkap.':'Saldo saya bacakan. Hening sebentar. Lalu ada yang kirim foto kucing.',{n:1,r:s.k>=2?1:-1},{tutup:'laporan'},'',s.k>=2?'senang':'kesal'),
        p('Tunda laporan, beli hadiah panitia',tagih?'Jadi saya sendirian menghadapi warga? Baik. Saya pinjam kumis Bapak.':'Sabun cuci piring paling laris. Yang menang langsung disuruh praktik.',{k:-2,r:2,e:1,b:1},{tutup:'hadiah'},'',tagih?'kesal':'senang'),
        p('Mikrofon untuk warga saja',tagih?'Bon di tangan saya. Mikrofon di tangan Darto. Tanda tangan Bapak, untungnya, masih terbaca.':'Yang maju Mang Darto. Judul pidatonya “Hak Gerobak”. Tujuh bab, Pak.',{r:f.terang?1:-1,d:1,n:-1},{tutup:'mik'},'',tagih?'kesal':'senang'));
    }
  }

  // Sebuah jalur lama tidak tiba-tiba mendapat tanggungan atau perubahan nilai.
  // Janji hanya bisa lahir pada putusan baru, setelah batas migrasi.
  const riwayatV1={
    0:[['Izinkan tenda selebar gang','Nah! Bisa dua pelaminan. Satu buat pengantin, satu buat yang nanya “kapan nyusul?”'],['Sewa tenda ramping, sisakan jalan','Kursinya kita serongin saja. Tamu yang datang berdua duduknya gantian!']],
    1:{1:['Cabut bas, selesai jam sembilan','Baik, Pak. Penyanyinya masih bisa teriak pakai modal pribadi.','kesal']},
    3:{0:['Tarik iuran rata satu gang','Beres, Pak. Yang nggak datang juga bayar. Mereka sekarang bikin grup sendiri.','kesal']},
    5:{1:['Sewa untuk pesta hari Minggu','Saya ikat pakai pita biar cantik. Sekalian biar nggak pulang sendiri.'],2:['Titip di teras Bu Euis sampai Minggu','Demi Bapak, boleh. Suami saya tinggal loncat jendela kalau mau kerja.']}
  };
  function adegan(s){
    const q=awalPekan(s);
    if(!q)return q;
    if(s.i===13&&s.j.musik?.status==='lunas'&&!s.f.genang){
      for(const o of q.opsi)o.latar='band';
    }
    if(s.i<s.sejak){
      for(const a in riwayatV1[s.i]){
        const [aksi,balas,muka='senang']=riwayatV1[s.i][a];
        Object.assign(q.opsi[a],{aksi,balas,muka});
      }
      return q;
    }
    const taruh=(idx,key,apa)=>{
      const o=q.opsi[idx];
      (o.janji??={})[key]=apa;
    };
    function tagih(id,tes){
      if(!tunggu(s,id))return;
      q.opsi.forEach((o,a)=>taruh(a,id,tes(a,o)?'lunas':'ingkar'));
    }
    switch(s.i){
      case 0: taruh(0,'jalan','catat');taruh(1,'jalan','catat');break;
      case 1: taruh(1,'musik','catat');break;
      case 2: if(tunggu(s,'jalan')&&s.f.tenda==='penuh')taruh(2,'jalan','ingkar');break;
      case 3: taruh(0,'kas','catat');break;
      case 5: taruh(1,'kursi','catat');taruh(2,'kursi','catat');break;
      case 7:
        tagih('jalan',a=>a!==2);
        tagih('kursi',a=>tunggu(s,'jalan')?a!==1:a!==2);
        break;
      case 9: tagih('musik',(a,o)=>o.set.terang);break;
      case 13: tagih('kas',a=>a===0);break;
    }
    return q;
  }

  const judulAkhir={
    bubar:'Kudeta di grup WA', air:'Pesta kaki basah', sepi:'Panitia satu orang',
    heboh:'Pesta paling apes', sederhana:'Pesta tikar lipat', meriah:'Semalam jadi legenda', emas:'RT kesayangan'
  };
  function hasil(s){
    const {f,r,k}=s;
    const kru=tim(s).length+Number(!!f.kru)+Number(!!f.tetangga);
    if(r===0)return 'bubar';
    if(s.i<14)return null;
    if(f.genang&&!f.nyaman)return 'air';
    if(kru<2)return 'sepi';
    if(r<4)return 'heboh';
    if(!f.genang && f.nyaman && f.menu!=='bekal' && f.terang){
      if(r>=7&&k>=2&&tim(s).length>=3&&!Object.values(s.j).some(x=>x.status==='ingkar'))return 'emas';
      return 'meriah';
    }
    return 'sederhana';
  }
  function epilog(s){
    const h=hasil(s), f=s.f;
    const bantu=tim(s).map(w=>warga[w][0]);
    const ramai=bantu.length?bantu.join(', ').replace(/, ([^,]+)$/, ' dan $1')+' masih siap membantu.':'Semua warga sudah angkat tangan.';
    const rasa={
      bubar:'Rukun habis pada hari '+hari(s.i-1)+'. Warga sepakat memilih ketua baru. Foto profil grup sudah diganti jadi Oyen.',
      air:'Air belum surut dan para tamu tak dapat tempat duduk. Hadiah utama malam ini jatuh pada sandal yang berenang paling jauh.',
      sepi:'Panitia kurang dari dua. Pak RT merangkap pembawa acara, penonton, dan pemenang doorprize.',
      heboh:'Pesta jalan, tapi warga masih saling sindir. Grup RT kini hanya mengizinkan admin mengirim pesan.',
      sederhana:'Pesta tetap jalan! '+(f.genang?'Semua merapat di pos.':!f.nyaman?'Para tamu menggelar tikar.':!f.terang?'Jam lima sore semua pulang.':'Warga bertukar bekal.')+' Piring pinjaman kembali lengkap.',
      meriah:'Gang kering, tamu kenyang, lampu menyala. Pesta masuk koran lokal. Nama Pak RT salah cetak, kumisnya benar.',
      emas:'Pesta sukses, kas aman, warga kompak. Hadiah untuk Pak RT? Masa jabatan diperpanjang lima tahun!'
    };
    return {id:h,judul:judulAkhir[h],isi:rasa[h],ramai,menang:['meriah','emas','sederhana'].includes(h)};
  }

  function putus(s,a){
    if(hasil(s)||!Number.isInteger(a)||a<0||a>2)return null;
    const q=adegan(s),o=q.opsi[a];
    if(!o||syarat(s,o))return null;
    const next={...s,i:s.i+1,f:{...s.f,...o.set}};
    let efek=o.efek;
    if(o.janji){
      next.j={...s.j};
      efek={...efek};
      for(const key in o.janji){
        const cara=o.janji[key],w=janji[key].w;
        if(cara==='catat')next.j[key]={mulai:s.i,status:cara};
        else {
          next.j[key]={...s.j[key],selesai:s.i,status:cara};
          efek[w]=(efek[w]||0)+(cara==='lunas'?1:-2);
        }
      }
    }
    const delta={};
    for(const j in efek){
      next[j]=Math.min(batas[j],Math.max(0,s[j]+efek[j]));
      if(next[j]!==s[j])delta[j]=next[j]-s[j];
    }
    next.log=[...s.log,{a,judul:q.judul,teks:q.teks,aksi:o.aksi,w:q.w,delta,janji:o.janji,balas:o.balas,latar:o.latar||q.latar}];
    return next;
  }

  function simpanan(s,reaksi=false){
    return {v:2,sejak:s.sejak,path:s.log.map(l=>l.a),reaksi:!!reaksi};
  }
  function pulih(r){
    if(!r||!Array.isArray(r.path)||r.path.length>14||(r.v!=null&&![1,2].includes(r.v)))return null;
    const sejak=r.v===2?(r.sejak??0):r.path.length;
    if(!Number.isInteger(sejak)||sejak<0||sejak>r.path.length)return null;
    let state=awal(sejak),before=null;
    for(const a of r.path){
      before=state;state=putus(state,a);
      if(!state)return null;
    }
    return {state,before,reaksi:state.i>0&&r.reaksi===true};
  }

  // Tulisan di buku mengingatkan apa yang dialami setiap orang,
  // termasuk saat satu tanda tangan menyangkut dua pihak.
  function jejak(s,id){
    const x=s.j[id],f=s.f;
    if(!x)return '';
    if(x.status==='catat')return janji[id].isi;
    const ya=x.status==='lunas';
    if(id==='jalan'){
      if(ya)return f.terpal?'Roda lancar di bawah terpal.':'Gerobak bisa lewat sebelum subuh.';
      if(f.ganti)return 'Ganti rugi diterima, jalur telanjur ditutup.';
      return x.selesai===2?'Memutar ke makam. Sepanci bubur tersisa.':'Kios jas hujan menutup jalur gerobak.';
    }
    if(id==='kursi'){
      if(!ya)return f.nyaman?'Pita luntur. Emak dapat kursi pengganti.':'Pita merah muda luntur terkena hujan.';
      return f.nyaman===false?'Kursi kering, tapi tiketnya diborong.':'Kursi berpita terhindar dari hujan.';
    }
    if(id==='musik')return ya?'Lampu siap untuk band Bimo.':'Lampu tak tersedia, poster dilipat.';
    return ya?'Pak RT ikut membacakan laporan.':'Nisa harus menghadapi warga sendirian.';
  }
  // Album diurutkan sesudah pemilihan. Kegagalan dan janji berdua mendahului
  // peristiwa ringan. Hanya satu bingkai utama untuk tiap warga.
  function kilas(s){
    const {j,f,log}=s, h=hasil(s), calon=[];
    function foto(i,w,ikon,teks,nilai=3,key=''){
      if(!log[i])return;
      calon.push({i,w,ikon,teks,nilai,key});
    }
    for(const [id,x] of Object.entries(j)){
      const a=janji[id], lunas=x.status==='lunas', buka=x.status==='catat';
      const sebab={
        jalan:lunas?(f.terpal?'Terpal naik. Gerobak lewat, pita tetap kering.':'Jalur dibuka. Darto bisa jualan subuh.'):
          (f.ganti?'Jalur ditutup. Sabtu, Darto dapat ganti rugi.':x.selesai===2?'Memutar ke makam. Sepanci bubur pulang utuh.':'Posko menutup jalur. Darto harus memutar.'),
        kursi:lunas?(f.nyaman===false?'Pita kering, tapi kursi dijual ke tamu VIP.':'Kursi terlindung. Pita Emak tetap kering.'):(s.i<=10?'Pita Emak luntur di luar teras.':f.nyaman?'Pita luntur. Emak dapat tempat pengganti.':'Kursi kehujanan. Emak tak punya tempat.'),
        musik:lunas?'Lampu siap. Bimo dapat giliran main.':'Panggung batal. Bimo melipat posternya.',
        kas:lunas?'Iuran dibaca bersama. Nisa tak lagi sendirian.':'Laporan ditunda. Nisa menghadapi warga sendiri.'
      }[id];
      foto(buka?x.mulai:x.selesai,a.w,a.ikon,buka?a.judul+' belum sempat ditagih.':sebab,buka?5:lunas?8:11,id);
    }
    const terakhir=log.at(-1);
    if(h==='bubar')foto(s.i-1,terakhir.w,'buku','“'+terakhir.aksi+'” membuat Rukun habis.',18);
    if(f.genang)foto(8,'b','banjir',!f.nyaman&&s.i>10?'Air tak surut. Tamu berdiri di pos.':'Air masuk. Pesta dipindah ke pos.',h==='air'?16:7);
    else if(f.pompa||f.got)foto(8,'b','pos',f.got?'Got dibersihkan. Gang lolos banjir.':'Pompa sewaan menyelamatkan gang.',6);
    else foto(8,'b','banjir','Sumbatan dibuka, gang bisa dipakai lagi.',6);
    if(s.i>=14){
      if(h==='sepi')foto(12,'b','pesta','Panitia kurang. Pak RT merangkap penonton.',14);
      if(h==='heboh')foto(13,'n','buku','Rukun tinggal '+s.r+'. Grup warga ditutup admin.',14);
      if(h==='emas')foto(13,'n','buku','Kas masih cukup. Warga minta Bapak lanjut!',6);
      if(f.menu==='bekal')foto(11,'d','gerobak','Bekal masing-masing. Kerupuk satu karung.',6);
      if(f.menu==='bubur')foto(11,'d','gerobak',f.ganti?'Ganti rugi dibayar. Panci Darto kembali panas.':'Darto buka dapur. Panci licin tandas.',6);
      if(!f.terang)foto(9,'n','malam','Tanpa lampu, pesta berakhir sore.',5);
      if(f.nyaman!==undefined)foto(10,'e','kursi',f.nyaman?'Bangku tersedia. Emak duduk paling depan.':'Kursi VIP laku. Emak harus berdiri.',5);
    }
    if(f.bubur===false)foto(2,'d','gerobak','Jalan ditutup. Bubur harus memutar ke makam.',7);
    else foto(2,'d','gerobak','Jalan terbuka. Bubur sampai saat masih hangat.',4);
    foto(1,'b','malam',f.bising?'Musik larut. Kasur Nisa ikut dangdutan.':'Musik diredam. Satu gang tidur nyenyak.');
    foto(0,'e','tenda',f.tenda==='balai'?'Hajatan pindah. Denah Euis jadi kipas.':f.tenda==='penuh'?'Tenda selebar gang menghadang gerobak.':'Tamu duduk miring, jalan tetap terbuka.');
    calon.sort((a,b)=>b.nilai-a.nilai||a.i-b.i);
    const pilih=[];
    for(const item of calon){
      if(pilih.some(x=>x.w===item.w))continue;
      pilih.push(item);
      if(pilih.length===3)break;
    }
    return pilih.sort((a,b)=>a.i-b.i);
  }
  return {awal,warga,akrab,tim,hari,jam,waktu,tanggal,adegan,putus,hasil,epilog,syarat,judulAkhir,janji,tunggu,status,jejak,kilas,pulih,simpanan};
})();
if(typeof module!=='undefined')module.exports=Kampung;
