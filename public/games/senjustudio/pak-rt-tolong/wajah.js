'use strict';
/* Wajah Kampung. Enam keputusan sebelum foto RW.
   Hanya kode tantangan yang menentukan pembukaan. Tidak memakai objek,
   simpanan atau hati dari minggu klasik. */
const Wajah=(()=>{
  const valid=s=>typeof s==='string'&&/^[A-Z0-9]{1,12}$/.test(s);
  const tempat=['tenda','jalan','musik','got'];
  const judul={tenda:'Tenda',jalan:'Jalan',musik:'Musik',got:'Got'};
  const nama={e:'Bu Euis',d:'Mang Darto',b:'Bimo',n:'Mbak Nisa'};
  const tim={ed:'Euis & Darto',nb:'Nisa & Bimo'};
  const tugas={ed:['tenda','jalan'],nb:['musik','got']};
  const akur=n=>['Berseteru','Canggung','Kompak','Sehati'][n+1];
  const siap=f=>tempat.filter(k=>f[k]).length;
  const regu=r=>Number(r.ed>0)+Number(r.nb>0);
  // Darto dan Nisa lah yang diajak berunding pada putusan lima dan enam.
  // Bila masih renggang, mereka memilih giliran foto berikutnya.
  const peserta=s=>['e','d','n','b'].filter(id=>id==='d'?s.r.ed>0:id==='n'?s.r.nb>0:true);
  const bahaya=[
    {nama:'Hujan deras',butuh:'got',kena:'jalan',peringatan:'Got mampet bikin jalan banjir.',rusak:'Got mampet. Jalan kebanjiran!',aman:'Hujan reda, jalan tetap kering.'},
    {nama:'Arak-arakan',butuh:'jalan',kena:'musik',peringatan:'Jalan buntu menggusur panggung.',rusak:'Pawai buntu. Panggung digeser!',aman:'Pawai lewat tanpa senggol panggung.'},
    {nama:'Angin kencang',butuh:'tenda',kena:'got',peringatan:'Tenda liar bisa menyumbat got.',rusak:'Kain tenda terbang ke got!',aman:'Tenda kokoh. Got luput dari kain.'},
    {nama:'Tes suara',butuh:'musik',kena:'tenda',peringatan:'Bas liar merobohkan tenda.',rusak:'Tenda ambruk kena dentuman bas!',aman:'Bas kalem, tenda masih berdiri.'}
  ];
  function acak(kode){
    let x=7421;
    for(let i=0;i<kode.length;i++)x=Math.imul(x^kode.charCodeAt(i),16777619)>>>0;
    return n=>{
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return Math.floor((x/4294967296)*n);
    };
  }
  function awal(kode){
    const seed=valid(kode)?kode:'RT11',pilih=acak(seed);
    const satu=pilih(2), dua=pilih(2), reg=pilih(3), mulai=pilih(4), cuaca=pilih(4);
    const a=satu?['jalan','tenda']:['tenda','jalan'];
    const b=dua?['got','musik']:['musik','got'];
    const urut=[...(pilih(2)?[a[0],b[0]]:[b[0],a[0]]),...(pilih(2)?[a[1],b[1]]:[b[1],a[1]]),...(pilih(2)?['ed','nb']:['nb','ed'])];
    const f=Object.fromEntries(tempat.map((k,i)=>[k,i===mulai]));
    const r={ed:reg===0?0:-1,nb:reg===1?0:-1};
    const kas=2+pilih(3), diskon=tempat[pilih(4)];
    return {seed,i:0,urut,cuaca,diskon,kas,f,r,asli:{kas,f,r},hias:{ed:false,nb:false},log:[],badai:false};
  }
  // Sumber barang yang dipinjam. Mengambil barang yang sudah dipasang
  // bisa membatalkan lokasi yang sebelumnya siap.
  const cerita={
    tenda:{w:'e',p:'ed',pinjam:'musik',topik:'Tenda serong',
      buka:'Mang Darto minta gang selebar panci. Pancinya selebar angkot, Pak!',
      baik:'Darto sudah ngukur tenda pakai gagang centong. Muat, katanya!',
      siap:'Tenda rapi. Tinggal mantu saya yang belum bisa senyum di foto.',
      aksi:['Sewa tenda ramping','Pinjam penyangga panggung','Sewakan gang buat antrean'],
      duet:'Euis dan Darto lipat tenda',
      balas:['Saya geser tiangnya. Pakai piring pun gerobak bisa belok!','Tenda aman. Bimo jadi pegang mik pakai tangan sendiri.','Saya sudah cetak denah. Lho, Darto kok minta peta jalan pulang?'],
      seru:['Hap!','Pluk!','Aduh!']},
    jalan:{w:'d',p:'ed',pinjam:'tenda',topik:'Roda vs. pita',
      buka:'Tiap dorong gerobak, saya dilamar pita tenda Euis. Boleh numpang lewat, Pak?',
      baik:'Euis mau bantu. Beliau pegang pita, saya pegang bubur. Pak RT pegang apa?',
      siap:'Jalur sudah lega. Euis malah nawarin jadi jalur masuk besan.',
      aksi:['Sewa tukang buka palang','Geser tiang, kendurkan tenda','Jadikan jalur tempat parkir'],
      duet:'Buka palang bareng Euis',
      balas:['Gerobak meluncur! Baru kali ini dagangan sampai sebelum saya.','Saya lewat dulu. Tendanya minta dipapah, Pak.','Koin parkirnya banyak. Yang beli bubur cuma tukang parkir.'],
      seru:['Ngacir!','Sret!','Macet!']},
    musik:{w:'b',p:'nb',pinjam:'got',topik:'Bas goyang',
      buka:'Kata Nisa, bas saya bikin angka di bon loncat. Masa saya manggung pakai bisikan?',
      baik:'Nisa ikut nyanyi! Pas reff, dia malah nyebutin sisa kas.',
      siap:'Gitar udah nyala. Nisa mau jadi vokalis asal liriknya ada kuitansi.',
      aksi:['Sewa set akustik','Jadikan papan got panggung','Terima sponsor bas raksasa'],
      duet:'Main akustik bareng Nisa',
      balas:['Nisa kasih tempo pakai pensil. Tumben kami seirama, Pak!','Panggung berdiri. Tapi gotnya sekarang bisa nelan sandal.','Sponsor puas. Nisa minta bayaran dalam bentuk penyumbat telinga.'],
      seru:['Cek!','Duk!','Bum!']},
    got:{w:'n',p:'nb',pinjam:'jalan',topik:'Bon selokan',
      buka:'Saya temukan tiga bungkus cilok di got. Semuanya atas nama band Bimo.',
      baik:'Bimo bawa sapu. Saya bawa daftar siapa saja yang makan cilok.',
      siap:'Air lancar. Bimo mau cuci simbal di sini. Saya larang dulu, ya?',
      aksi:['Bayar tim bersih got','Taruh karung daun di jalan','Sewakan tepi got buat lapak'],
      duet:'Sapu got berdua dengan Bimo',
      balas:['Aliran lancar. Satu bon lama muncul. Wah, ini tanda tangan Bapak.','Got bersih. Karung daunnya mendahului kita ke foto, Pak.','Lapak buka. Got tutup. Bimo barusan mengajari saya tarik napas.'],
      seru:['Plong!','Sruk!','Buntu!']}
  };
  const biasa=(f,k)=>f[k]?({tenda:'Ramping',jalan:'Terbuka',musik:'Akustik',got:'Lancar'})[k]:
    ({tenda:'Melebar',jalan:'Terhalang',musik:'Bising',got:'Mampet'})[k];
  function acara(s){
    const k=s.urut[s.i], c=cerita[k],p=c.p,m=s.r[p],teman=m>=1,biaya=teman?0:s.diskon===k?1:2;
    const teks=teman?c.baik:s.f[k]?c.siap:c.buka;
    const pinjam=s.f[c.pinjam]?judul[c.pinjam]+' lepas':judul[c.pinjam]+' tertunda';
    const daftar=[
      {aksi:teman?c.duet:c.aksi[0],uang:-biaya,rel:1,atur:{[k]:true},hasil:teman?'Gotong royong':judul[k]+' siap',jenis:'bantu'},
      {aksi:c.aksi[1],uang:0,rel:s.f[c.pinjam]?0:1,atur:{[k]:true,[c.pinjam]:false},hasil:judul[k]+' siap • '+pinjam,jenis:'pinjam'},
      {aksi:c.aksi[2],uang:2,rel:-1,atur:{[k]:false},hasil:judul[k]+' bermasalah',jenis:'sewa'}
    ].map((x,a)=>({...x,balas:c.balas[a],seru:c.seru[a],syarat:s.kas+x.uang<0?'Butuh '+(-x.uang)+' kas':''}));
    return {k,p,w:c.w,lawan:p.replace(c.w,''),teks,topik:c.topik,opsi:daftar};
  }
  function rujuk(s){
    const p=s.urut[s.i],m=s.r[p],baik=m>=1,ed=p==='ed';
    const butuh=tugas[p].filter(k=>!s.f[k]),prioritas=butuh[0]||tugas[p][0];
    const semua=Object.fromEntries(tugas[p].map(k=>[k,true]));
    const biaya=butuh.length>1?2:1, w=ed?'d':'n';
    const hal=butuh.map(k=>judul[k]).join(' & ');
    const teks=ed?
      (baik?'Euis sama saya sudah satu suara. '+(butuh.length?'Tinggal beresin '+hal.toLowerCase()+'.':'Kami buka meja bubur pengantin?'):
      'Euis minta saya geser. Saya juga minta dia geser. Akhirnya kami sama-sama di luar foto.') :
      (baik?'Bimo sudah mau tanda tangan. '+(butuh.length?'Kita benahi '+hal.toLowerCase()+' dulu?':'Ada usul duet sambil bagi bunga.'):
      'Saya titip kuitansi ke Bimo. Dibalas lagu perpisahan. Kami harus difoto berdua?');
    const beres=m===2?semua:{[prioritas]:true};
    const satu=!!butuh.length;
    const opsi=[
      {aksi:satu?(m===2?'Bereskan '+hal.toLowerCase()+' bareng':'Kerja bareng urus '+judul[prioritas].toLowerCase()):ed?'Buka meja bubur pengantin':'Duet di panggung bunga',atur:beres,uang:0,rel:1,jenis:'duet',hias:!satu||m===2,
        hasil:!satu?'Bonus hiasan':(m===2?hal:judul[prioritas])+' siap',syarat:baik?'':'Harus kompak',seru:'Tos!',
        balas:ed?'Euis pegang centong. Saya pegang kipas. Kami resmi tukar profesi!':'Bimo menyanyi, saya hitung tempo. Satu, dua, tiga, lunas!'},
      {aksi:satu?'Bayar bantuan, ajak berdamai':'Traktir berdua, hias lokasi',atur:semua,uang:-biaya,rel:1,jenis:'mediasi',hias:!satu,
        hasil:satu?hal+' siap':'Bonus hiasan',syarat:s.kas<biaya?'Butuh '+biaya+' kas':'',seru:'Damai!',
        balas:ed?'Tukangnya gesit. Euis dan saya masih negosiasi soal topping.':'Satu tim datang. Bimo akhirnya ingat nama saya, bukan cuma nomor rekening.'},
      {aksi:ed?'Ajak ngopi di warung':'Duduk berdua, bagi cilok',atur:{},uang:0,rel:1,jenis:'damai',
        hasil:'Hanya berdamai',syarat:'',seru:'Sip!',
        balas:ed?'Kami ngobrol sampai kopinya habis. Kerjaan? Masih di tempat semula.':'Cilok dibagi rata. Bimo sudah bisa lihat saya tanpa pindah kursi.'}
    ];
    const lain=ed?'nb':'ed';
    if(satu&&!baik&&s.r[lain]===2){
      opsi[2]={aksi:ed?'Nisa dan Bimo turun tangan':'Euis dan Darto turun tangan',atur:{[prioritas]:true},uang:0,rel:1,utang:lain,jenis:'titip',
        hasil:judul[prioritas]+' siap • '+tim[lain]+' −1',syarat:'',seru:'Estafet!',
        balas:ed?'Bimo dan Nisa jadi penengah. Dua-duanya minta diganti bubur.':'Mang Darto dan Bu Euis turun tangan. Nah, Bimo, gantian kita!'};
    }else if(satu&&!baik){
      opsi[2]={aksi:ed?'Suruh Darto bereskan sendiri':'Tinggal Nisa urus sendiri',atur:{[prioritas]:true},uang:0,rel:-1,jenis:'paksa',
        hasil:judul[prioritas]+' siap • makin jauh',syarat:'',seru:'Lho?!',
        balas:ed?'Sudah saya bereskan. Tolong foto saya di sisi lain saja, Pak.':'Bimo boleh ikut foto. Saya di luar bingkai, sekalian menghitung kerugian.'};
    }
    return {k:prioritas,p,w,lawan:p.replace(w,''),teks,topik:ed?'Meja damai':'Duet penutup',opsi};
  }
  function adegan(s){
    if(!s||s.i<0||s.i>=6)return null;
    const q=s.i<4?acara(s):rujuk(s);
    q.opsi.forEach(o=>o.rel=Math.max(-1,Math.min(2,s.r[q.p]+o.rel))-s.r[q.p]);
    return q;
  }
  function putus(s,a){
    if(!Number.isInteger(a)||a<0||a>=3||s.i>=6)return null;
    const q=adegan(s),o=q.opsi[a];
    if(o.syarat)return null;
    const b=bahaya[s.cuaca],f={...s.f,...o.atur};
    const r={...s.r,[q.p]:s.r[q.p]+o.rel};
    if(o.utang)r[o.utang]--;
    const badai=s.i===3&&!f[b.butuh];
    if(badai)f[b.kena]=false;
    const hias={...s.hias};if(o.hias)hias[q.p]=true;
    const l={a,k:q.k,p:q.p,w:q.w,aksi:o.aksi,rel:o.rel,uang:o.uang,f,r,badai,jenis:o.jenis};
    return {...s,i:s.i+1,r,f,kas:s.kas+o.uang,badai:s.badai||badai,hias,log:[...s.log,l]};
  }
  function nilai(s){
    const bonus=Number(s.hias.ed)+Number(s.hias.nb);
    return 100*siap(s.f)+75*regu(s.r)+25*(Math.max(0,s.r.ed)+Math.max(0,s.r.nb))+s.kas*5+25*bonus;
  }
  function akhir(s){
    if(s.i!==6)return null;
    const spot=siap(s.f),pasang=regu(s.r),sukses=spot===4&&pasang===2;
    const retak=Object.keys(tim).filter(p=>s.r[p]<1).map(p=>tim[p]).join(', ');
    const kurang=tempat.filter(k=>!s.f[k]).map(k=>judul[k]).join(', ');
    let gelar,isi;
    if(sukses){
      gelar=(s.hias.ed&&s.hias.nb)?'Sampul kelurahan!':s.r.ed===2&&s.r.nb===2?'Kompak satu gang':'Satu bingkai!';
      isi=s.hias.ed?'Foto rampung. Oyen minta cetak tiga, bayar pakai kerupuk.':'Tak ada yang mengedip. Kecuali Pak RT yang pegang kamera.';
    }else if(s.r.ed<0||s.r.nb<0){
      gelar='Musuhan satu gang';
      isi=(s.r.ed<0?'Euis dan Darto':'Bimo dan Nisa')+' minta foto terpisah. Kamera cuma satu, Pak.';
    }else if(retak){
      gelar=pasang?'Dua kubu, dua foto':'Foto sendiri-sendiri';
      isi=retak+' belum kompak. '+(kurang?'Belum siap — '+kurang+'.':'Gang rapi, tapi ada yang keluar bingkai.');
    }else{
      gelar=!s.f.got?'Foto kaki basah':!s.f.jalan?'Terjebak di gang':!s.f.musik?'Goyang satu gang':'Tenda masuk foto';
      isi=kurang+' belum siap. '+(!s.f.got?'Yang ikut foto malah sandal hanyut.':'Warga sudah akur, kamera minta ulang.');
    }
    return {sukses,gelar,isi,nilai:nilai(s)+(sukses?250:0),spot,pasang};
  }
  // Cari titik balik TERAKHIR yang bisa mengubah hasil. Pemain bebas
  // meneruskan sendiri setelah petunjuk, tanpa dibocorkan seluruh jawaban.
  function saran(s){
    if(!akhir(s)||akhir(s).sukses)return null;
    function bisa(t){
      if(t.i===6)return akhir(t).sukses;
      return adegan(t).opsi.some((o,a)=>!o.syarat&&bisa(putus(t,a)));
    }
    const lalu=[awal(s.seed)];
    for(const l of s.log)lalu.push(putus(lalu.at(-1),l.a));
    for(let i=5;i>=0;i--){
      const dulu=lalu[i],q=adegan(dulu);
      for(const [a,o] of q.opsi.entries()){
        if(!o.syarat&&a!==s.log[i].a&&bisa(putus(dulu,a)))return {i,a,aksi:o.aksi};
      }
    }
    return null;
  }
  return {saran,awal,valid,siap,regu,adegan,putus,akhir,nilai,akur,nama,tim,peserta,tempat,judul,bahaya,biasa,tugas};
})();
if(typeof module!=='undefined')module.exports=Wajah;
