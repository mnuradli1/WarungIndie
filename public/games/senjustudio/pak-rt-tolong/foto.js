'use strict';
// Putaran singkat memiliki status sendiri. Tidak ada penulisan simpanan
// klasik di sini, termasuk saat keluar, ganti kode, atau mengulang.
function buatFoto({page,modal,btn,ico,controls,jeda,cover,signed}){
  const W=Wajah,G=Gerbang,A=Suara,K=Kamera;
  let tahap='',s=null,q=null,o=null,dulu=null,jenis='',sub='',telah=false;
  const kode=G.tantangan;
  const kodeRoll=()=>'<span class="wk-kode">'+G.label[jenis]+' &nbsp; / &nbsp; '+s.seed+'</span>';
  const tombol=(a,title,cls='')=>btn(a,title,cls).replace('type="button"','type="button" data-gg-start');
  const tiket=()=>tombol('wkplay',ico('jepret')+'<span>Wajah Kampung<small>6 putusan · Mode foto</small></span>','wk-tiket');
  const bar=()=>'<span class="wk-bar">'+ico('jepret')+' Pak RT, Tolong!</span>';
  const pasanganFoto=()=>['awal','kini'].map(k=>'<figure class="wk-cetak"><canvas data-foto="'+k+'" aria-label="Kampung '+(k==='awal'?'sebelum putusan':'sesudah putusan')+'"></canvas><figcaption>'+(k==='awal'?'Sebelum':'Sesudah')+'</figcaption></figure>').join('');
  const ramalan=()=>W.bahaya[s.cuaca];
  function status(){
    return '<span>Siap <b>'+W.siap(s.f)+'/4</b></span><i></i><span>Kompak <b>'+W.regu(s.r)+'/2</b></span>';
  }
  function pembuka(){
    jenis=kode.mode;s=W.awal(kode.seed);tahap='pintu';
    page.className='wk wk-pintu';
    page.innerHTML='<div class="wk-layar"><canvas class="wk-panggung" aria-label="Pak RT membidik gang dengan kamera"></canvas>'+bar()+'</div>'+
    '<section class="wk-kertas">'+kodeRoll()+'<h1>Wajah<br><b>Kampung!</b></h1>'+
    '<p>Foto kelurahan sebentar lagi!<br>Siapkan <b>4 lokasi</b> dan kompakkan <b>2 pasangan</b> dalam 6 putusan.</p>'+
    '<div class="wk-cue">'+ico('coin')+' '+s.kas+' kas &nbsp; · &nbsp; '+ramalan().nama+'</div>'+
    tombol('wkplay',ico('play')+' Mulai memotret','primary wk-mulai')+
    btn('wkpulang','Ke sampul','under wk-pulang')+'</section>';
    controls();K.wajah(page.querySelector('canvas'),{s,judul:'Wajah Kampung • '+s.seed});
  }
  function main(seed=kode.seed){
    A.stopFx();jenis=kode.mode;s=W.awal(seed);telah=false;
    G.mulai(jenis,s.seed);A.fx('jepret');tanya();
  }
  function tanya(){
    tahap='pilih';q=W.adegan(s);o=null;dulu=null;
    A.foto(s,false);A.gumam(q.w,0,s.r[q.p]>0);adegan();
  }
  function biaya(o){
    return o.syarat?'<b class="wk-syarat">'+ico('lock')+o.syarat+'</b>':
      o.uang?'<b class="wk-biaya '+(o.uang<0?'wk-bayar':'')+'">'+ico('coin')+signed(o.uang)+'</b>':'';
  }
  function opsi(){
    return '<div class="wk-opsi">'+q.opsi.map((x,i)=>{
      const kedekatan=x.rel===0?'':(x.rel>0?' · akur +1':' · akur −1');
      return '<button type="button" class="wk-opt" data-do="wkpilih'+i+'" '+(x.syarat?'disabled':'')+'>'+
        '<i>'+(i+1)+'</i><span><strong>'+x.aksi+'</strong><small>'+x.hasil+(x.syarat?'':kedekatan)+'</small></span>'+biaya(x)+'</button>';
    }).join('')+'</div>';
  }
  function catat(){
    const l=s.log.at(-1),r=ramalan();
    const tindak=W.tempat.filter(k=>dulu.f[k]!==s.f[k]).map(k=>W.judul[k]+' '+W.biasa(s.f,k).toLowerCase());
    const uang=l.uang?'Kas '+signed(l.uang):'Kas tetap';
    const imbas=tindak.length?tindak.join(' · '):o.hias?'Hiasan terpasang':o.hasil;
    const akur=o.rel===0?'':W.akur(dulu.r[q.p])+' → '+W.akur(s.r[q.p]);
    const kabar=s.i===4?(l.badai?r.rusak:r.aman):o.utang?W.tim[o.utang]+' ikut bantu. Akur −1.':akur;
    return '<div class="wk-catat"><strong>'+o.aksi+'</strong><span>'+imbas+' • '+uang+'</span>'+
      (kabar?'<b class="'+(l.badai||o.rel<0?'wk-rawan':'')+'">'+kabar+'</b>':'')+'</div>'+
      btn('wklanjut',(s.i===6?'Cetak hasil':s.i===4?'Satukan warga':'Lanjut')+ico('arrow'),'primary wk-lanjut');
  }
  function peringatan(){
    if(s.i<4)return 'Usai #4 · '+ramalan().peringatan;
    const jarak=1-s.r[q.p];
    return jarak<=0?'Kompak! Mereka bisa bekerja gratis.':'Masih perlu akur +'+jarak+' agar bisa kompak.';
  }
  function adegan(){
    const balas=!!o,ke=s.i+Number(!balas),f=ke>4?'Damai':W.judul[q.k];
    const cerita=balas?o.balas:q.teks,lawan=W.nama[q.lawan].split(' ').at(-1);
    const label=W.nama[q.w];
    const rel=s.r[q.p],hub=rel>0?'akrab':rel<0?'renggang':'';
    page.className='wk wk-main wk-'+tahap+' warga-'+q.w;
    page.innerHTML='<section class="wk-layar"><canvas class="wk-panggung" aria-label="'+
      label+' dan '+W.nama[q.lawan]+'. '+W.judul[q.k]+' '+W.biasa(s.f,q.k)+'"></canvas>'+
      '<div class="wk-hud"><span><b>'+ke+'/6</b> '+f+'</span><strong>'+ico('coin')+' '+s.kas+'</strong></div>'+
      btn('wkbuku',ico('jepret')+status(),'wk-target','Album kampung (B) · '+W.siap(s.f)+' dari 4 lokasi siap · '+W.regu(s.r)+' dari 2 pasangan kompak')+'</section>'+
      '<section class="wk-kertas" aria-live="polite"><div class="wk-balon"><div class="wk-info">'+
        '<strong>'+label+'</strong><span class="'+hub+'">& '+lawan+' · '+W.akur(rel)+'</span></div>'+
      '<p>'+cerita+'</p></div>'+
      (balas?catat():'<div class="wk-ramal">'+peringatan()+'</div>'+opsi())+'</section>';
    controls();K.wajah(page.querySelector('canvas'),{s,q,o,dulu,judul:ke+'/6  '+label+' • '+(balas?W.akur(rel):q.topik)});
  }
  function pilih(a){
    if(tahap!=='pilih')return;
    const next=W.putus(s,a);if(!next)return;
    dulu=s;s=next;tahap='balas';o=q.opsi[a];
    const l=s.log.at(-1),jadi=s.r[q.p]===1&&dulu.r[q.p]<1;
    A.stopFx();A.foto(s,true);A.fx('jepret',0,s.i);
    const bagus=o.rel>0||o.hias;
    const gagal=l.badai||o.jenis==='paksa'||o.jenis==='sewa';
    A.fx(gagal?'paksa':o.jenis==='duet'?'duet':q.k,.162);
    if(jadi&&!gagal&&o.jenis!=='duet')A.fx('duet',.495);
    A.gumam(q.w,.64,bagus);
    if(l.badai)G.momen(ramalan().rusak,'oops');
    else if(jadi)G.momen(W.tim[q.p]+' kompak!','trick');
    else if(o.jenis==='titip')G.momen('Bantuan '+W.tim[o.utang],'trick');
    else if(o.jenis==='paksa'||o.jenis==='sewa')G.momen(o.seru+' '+W.judul[q.k]+' kena imbas','oops');
    else if(s.i===1||s.i===4)G.momen(W.judul[q.k]+' '+W.biasa(s.f,q.k).toLowerCase()+'!','near');
    adegan();
  }
  function lanjut(){
    if(tahap!=='balas')return;
    A.stopFx();
    if(s.i===6)return selesai();
    A.fx('kertas');tanya();
  }
  function akhirDuo(){
    return '<div class="wk-duo">'+['ed','nb'].map(p=>{
      const akur=s.r[p]>0,asal=W.akur(s.asli.r[p]),saat=W.akur(s.r[p]);
      return '<div class="wk-duo-row '+(akur?'wk-akur':'wk-berjarak')+'"><span>'+
      [...p].map(w=>'<img alt="" src="assets/'+(akur?'senang':'kesal')+'-'+w+'.webp">').join('')+
      '</span><p><strong>'+W.tim[p]+'</strong><small>'+(asal===saat?'Tetap '+saat.toLowerCase():asal+' → '+saat)+'</small></p></div>';
    }).join('')+'</div>';
  }
  function selesai(){
    if(telah)return;
    const end=W.akhir(s);if(!end)return;
    telah=true;tahap='hasil';
    A.foto(s,true);A.fx(end.sukses?'menang':'kesal');
    const hint=W.saran(s);
    page.className='wk wk-hasil '+(end.sukses?'wk-menang':'wk-gagal');
    page.innerHTML='<section class="wk-layar">'+
      '<div class="wk-nilai">'+(end.sukses?'Berhasil':'Gagal')+' / '+end.nilai+' poin</div>'+
      btn('wkbuku',pasanganFoto(),'wk-cetakan','Perbesar foto dan lihat perubahan (B)')+
      '<img src="assets/'+(end.sukses?'jepret':'gagal')+'.webp" class="wk-rt" alt="Pak RT">'+
      '<div class="wk-rangkuman">'+status()+'</div></section>'+
      '<section class="wk-kertas" aria-live="polite">'+kodeRoll()+
      '<h2>'+end.gelar+'</h2><p>'+end.isi+'</p>'+akhirDuo()+
      (hint?'<div class="wk-tip">Coba #'+(hint.i+1)+' · '+hint.aksi+'</div>':'')+
      '<div class="wk-ulang">'+btn('wkulang',ico('replay')+' Ulangi','primary')+btn('wkpulang','Ke sampul','under')+'</div>'+
      '<div class="wk-bawah">'+btn('wkbuku',ico('jepret')+' Lihat album','under')+
      (!G.langsung?btn('wkbaru','Kode baru','under'):'')+'</div></section>';
    controls();K.hasil(s,end);K.fotoBaris(page,s);
    G.hasil(end.sukses,end.nilai,end.gelar,end.isi);
  }
  function album(){
    const r=ramalan();
    const dampak=s.i>=4?(s.badai?r.rusak:r.aman):r.peringatan;
    const hadir=s.i===6?W.peserta(s):[];
    const absen=['d','n'].filter(id=>!hadir.includes(id)).map(id=>W.nama[id]);
    const keterangan=!hadir.length?'':absen.length?absen.join(' dan ')+' minta difoto terpisah.':'Akhirnya, berempat dalam satu foto!';
    const perubahan=W.tempat.map(k=>'<li><b>'+W.judul[k]+'</b> '+W.biasa(s.asli.f,k)+' → <strong class="'+(s.f[k]?'sehat':'rusak')+'">'+W.biasa(s.f,k)+'</strong></li>').join('');
    const cerita=s.log.map((l,i)=>{
      const sebelum=i?s.log[i-1]:s.asli;
      const beda=W.tempat.filter(k=>sebelum.f[k]!==l.f[k]).map(k=>W.judul[k]+' '+W.biasa(l.f,k).toLowerCase());
      return '<li><b>'+l.aksi+'</b><br>'+W.tim[l.p]+' · '+W.akur(l.r[l.p])+(l.uang?' · Kas '+signed(l.uang):'')+
        (beda.length?'<br>'+beda.join(' · '):'')+(l.badai?'<br>'+r.rusak:'')+'</li>';
    }).join('');
    return '<div class="wk-cetakan">'+pasanganFoto()+'</div>'+
      (keterangan?'<p class="wk-absen">'+keterangan+'</p>':'')+'<ul class="wk-daftar">'+perubahan+'</ul>'+
      '<p><b>'+r.nama+' usai putusan 4</b><br>'+dampak+'</p>'+akhirDuo()+
      '<p>Kas semula '+s.asli.kas+' · Sisa '+s.kas+' · Diskon '+W.judul[s.diskon]+'</p>'+
      '<h3>Urutan putusan</h3><p>'+s.urut.map((k,i)=>'<span'+(i===s.i?' class="wk-saat"':'')+'>'+(i+1)+' '+(W.judul[k]||W.tim[k])+'</span>').join(' · ')+'</p>'+
      (cerita?'<ol class="wk-riwayat">'+cerita+'</ol>':'');
  }
  function bantuan(){
    return '<p>Dalam <b>6 putusan</b>, siapkan tenda, jalan, musik dan got. Euis & Darto serta Nisa & Bimo harus <b>kompak</b> di foto akhir.</p>'+
      '<h3>Empat lokasi dulu</h3><p>Tekan satu pilihan. Sewa tukang menguras kas. Pinjam barang bisa membatalkan lokasi yang sudah siap. Cari dana bisa merusak hubungan.</p>'+
      '<p><b>'+ramalan().nama+' di akhir putusan 4</b><br>'+ramalan().peringatan+' Diskon kali ini untuk '+W.judul[s.diskon].toLowerCase()+'.</p>'+
      '<h3>Dua pasangan terakhir</h3><p>Berseteru → Canggung → Kompak → Sehati. Setiap <b>akur +1</b> menaikkan satu tingkat. Teman kompak bisa kerja gratis. Pasangan sehati bahkan bisa membantu yang lain.</p>'+
      '<p>'+ico('jepret')+' Buka album untuk membandingkan keadaan gang. Putaran ini terpisah dari minggu klasik. Kembali ke sampul mengakhiri putaran.</p>'+
      '<p class="keys">1 / 2 / 3 &nbsp; Pilih &nbsp; · &nbsp; Enter &nbsp; Lanjut<br>B &nbsp; Album &nbsp; · &nbsp; M &nbsp; Suara &nbsp; · &nbsp; Esc &nbsp; Jeda</p>';
  }
  function buka(buku){
    sub=buku?'wkbuku':'help';
    modal.classList.add('wk-modal');
    modal.innerHTML=btn('close',ico('close'),'round x','Tutup')+
      '<h2 id="heading">'+(buku?'Album kampung':'Jeda')+'</h2><div class="pages" tabindex="0">'+kodeRoll()+(buku?album():bantuan())+'</div>'+
      '<div class="actions">'+btn('close','Kembali','primary')+btn('wkpulang','Ke sampul','under')+'</div>';
    modal.showModal();jeda();if(buku)K.fotoBaris(modal,s);
    const halaman=modal.querySelector('.pages');
    const tanda=()=>modal.classList.toggle('sisa',halaman.scrollHeight-halaman.clientHeight-halaman.scrollTop>4);
    halaman.addEventListener('scroll',tanda,{passive:true});tanda();
  }
  function tutup(){
    if(!sub)return;
    K.lepas(modal);modal.classList.remove('wk-modal');sub='';
  }
  function act(a){
    if(modal.open){
      if(!['close','wkpulang'].includes(a))return;
      modal.close();tutup();jeda();
    }
    if(a==='wkpulang'){tahap='';s=null;q=null;o=null;dulu=null;cover();return}
    if(a==='wkplay')return main();
    if(a==='wkulang'&&tahap==='hasil')return main(s.seed);
    if(a==='wkbaru'&&tahap==='hasil'&&!G.langsung)return main('RT'+Math.floor(1000+Math.random()*9000));
    if(a.startsWith('wkpilih'))return pilih(+a.at(-1));
    if(a==='wklanjut')return lanjut();
    if(a==='help'||a==='wkbuku')return buka(a==='wkbuku');
    if(a==='close')A.fx('tap');
  }
  function key(e,k,kirim){
    if(modal.open){
      if((k==='b'&&sub==='wkbuku')||(k==='h'&&sub==='help'))kirim('close');
      return;
    }
    if(k==='b'){kirim('wkbuku');return}
    if(k==='p'||k==='escape'||k==='h'){e.preventDefault();kirim('help');return}
    if(tahap==='pilih'&&['1','2','3'].includes(k)){kirim('wkpilih'+(+k-1));return}
    if(k==='enter'||k===' '){
      if(document.activeElement.tagName==='BUTTON')return;
      e.preventDefault();
      const a={pintu:'wkplay',balas:'wklanjut',hasil:'wkulang'}[tahap];if(a)kirim(a);return;
    }
    if(tahap==='pilih'&&['arrowdown','arrowup','arrowleft','arrowright'].includes(k)){
      e.preventDefault();
      const list=Array.from(page.querySelectorAll('.wk-opt:enabled')),idx=list.indexOf(document.activeElement);
      list[idx<0?0:(idx+list.length+(['arrowup','arrowleft'].includes(k)?-1:1))%list.length].focus();
    }
  }
  return {get active(){return !!tahap},pembuka,tiket,tutup,act,key};
}
