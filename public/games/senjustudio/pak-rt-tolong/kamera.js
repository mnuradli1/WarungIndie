'use strict';
// Kamera tunggal. Pemutar portal membaca gambar terakhir tanpa melangkah
// maju, menyentuh log, memutar audio atau mengalokasikan canvas per sampel.
const Kamera=(()=>{
  const {hangat,benda,aktor,fonem,batasi,halus,garis,oval,tinta}=Panggung;
  const diam=matchMedia('(prefers-reduced-motion: reduce)');
  const fotoBersama=['senang-e','senang-d','senang-b','senang-n','kesal-e','kesal-d','kesal-b','kesal-n'];
  let adegan=null,kanvas=null,daftar=[],jeda=false,frame=0,jam=0,awal=0,lebar=0,tinggi=0,rasio=1,diamati;
  let pemain=null;
  const ctxMap=new WeakMap();
  const baca=el=>{
    if(!ctxMap.has(el))ctxMap.set(el,el.getContext('2d',{alpha:false}));
    return ctxMap.get(el);
  };
  function ukuran(el,mutu=1.5){
    const w=el.clientWidth,h=el.clientHeight;
    const d=Math.min(devicePixelRatio||1,mutu,1340/Math.max(w,h));
    if(el.width!==Math.round(w*d))el.width=Math.round(w*d);
    if(el.height!==Math.round(h*d))el.height=Math.round(h*d);
    const c=baca(el);c.setTransform(d,0,0,d,0,0);
    return [c,w,h,d];
  }
  function setel(){
    if(kanvas){
      const [,w,h,d]=ukuran(kanvas);
      lebar=w;tinggi=h;rasio=d;
    }
    tempel();undang();
  }
  // Sisakan sepertiga tengah foto untuk got, roda dan palang. Seisi gang
  // benar-benar masuk ke foto hanya kalau kedua perundingan berhasil.
  function potret(c,w,h,s,ulang=false){
    const hadir=Wajah.peserta(s);
    const ukuran=Math.min(w*(ulang?.28:.207),h*(ulang?.57:.315));
    for(const id of hadir){
      const kiri=id==='e'||id==='d',luar=id==='e'||id==='b';
      const rel=s.r[kiri?'ed':'nb'],dekat=rel>0;
      const ujung=dekat?(luar?.083:rel===2?.209:.235):.122;
      const x=w*(kiri?ujung:1-ujung);
      const balik=dekat?(kiri?!luar:luar):(rel<0?kiri:!kiri);
      const lebar=ukuran*(dekat?(luar?1.065:.94):1.2);
      c.save();c.shadowColor='#fff3ad';c.shadowBlur=Math.min(10,w*.011);
      aktor(c,(dekat?'senang-':'kesal-')+id,x,h+.037*lebar,lebar,balik,4,false,null,dekat,true);
      c.restore();
      if(rel===2&&!luar)Pelataran.nyala(c,x+(kiri?1:-1)*lebar*.36,h-lebar*.92,lebar*.102,'#fff659');
    }
  }
  function tempel(){
    for(const [el,s] of daftar){
      if(!el.isConnected)continue;
      const [c,w,h]=ukuran(el,2);
      if(w&&h){
        Pelataran.gambar(c,w,h,s,0,{diam:true,foto:true});
        if(s.i===6){
          potret(c,w,h,s);
          el.setAttribute('aria-label','Foto akhir bersama '+Wajah.peserta(s).map(id=>Wajah.nama[id]).join(', '));
        }
      }
    }
  }
  function fotoBaris(scope,s){
    const lama=daftar.filter(([el])=>el.isConnected&&!scope.contains(el));
    daftar=lama.concat(Array.from(scope.querySelectorAll('canvas[data-foto]'),el=>[el,el.dataset.foto==='awal'?s.asli:s]));
    for(const [el] of daftar)diamati?.observe(el);
    tempel();
  }
  function lepas(scope){
    daftar=daftar.filter(([el])=>{
      if(!scope.contains(el)&&el.isConnected)return true;
      diamati?.unobserve(el);return false;
    });
  }
  function lekat(el,data){
    diamati?.disconnect();daftar=[];kanvas=el;pemain=null;
    adegan=data;jam=0;awal=performance.now();
    if(el){diamati?.observe(el);setel()}
    if(!el&&frame){cancelAnimationFrame(frame);frame=0}
  }
  function undang(){
    if(!frame&&(kanvas||pemain)&&!jeda)frame=requestAnimationFrame(lukis);
    else if(kanvas&&jeda)lukisDiam();
  }
  function lukisDiam(){
    if(!kanvas||!lebar||!tinggi)return;
    const c=baca(kanvas);
    c.setTransform(rasio,0,0,rasio,0,0);
    tayang(c,lebar,tinggi,adegan,diam.matches?4:jam,diam.matches);
  }
  function dialog(page,teman,balas){
    const figur=page.querySelector('.figur'),id=adegan.face;
    if(!figur||!Panggung.muka[id])return;
    // Lapisan bening kecil hanya di sekitar muka dan bahu. Gerak tubuh
    // serta sendi pada mode klasik tetap mengikuti komposisi Panel asli.
    const el=document.createElement('canvas');el.width=340;el.height=364;el.className='wk-bicara';
    el.setAttribute('aria-hidden','true');figur.appendChild(el);
    const c=el.getContext('2d');c.setTransform(el.width*320/219,0,0,el.height*320/232,-el.width*37/219,-el.height*12/232);
    pemain={page,id,c,teman,balas,lalu:-1,masuk:false};
    awal=performance.now();undang();
  }
  function bibir(now){
    const {page,id,c,teman,balas}=pemain;
    if(page.querySelector('.bab')){awal=now;undang();return}
    if(!pemain.masuk){
      pemain.masuk=true;
      Suara.gumam(id.at(-1),.12,teman,.47);
    }
    jam=(now-awal)*.001;
    const t=jam-.12,akhir=(adegan.seq.at(-1)?.[0]||0)+.34;
    if(jam-pemain.lalu>=.03||diam.matches||t>akhir){
      c.clearRect(0,0,1,1);pemain.lalu=jam;
      Panggung.tanda(c,id,diam.matches?0:jam,Gerbang.look);
      if(!diam.matches&&t<akhir)Panggung.ekspresi(c,id,t,true,adegan.seq,teman);
    }
    if(!diam.matches&&t<akhir)undang();
  }
  function lukis(now){
    frame=0;
    if(!jeda&&pemain)return bibir(now);
    if(!jeda&&kanvas){
      jam=Math.max((now-awal)*.001,0);
      lukisDiam();
      if(!diam.matches)undang();
    }
  }
  function pause(flag){
    if(jeda===flag)return;
    jeda=flag;
    if(flag){
      cancelAnimationFrame(frame);frame=0;
    }else{awal=performance.now()-jam*1000;undang()}
  }
  if(window.ResizeObserver)diamati=new ResizeObserver(setel);
  window.addEventListener('resize',setel);
  diam.addEventListener?.('change',undang);
  Panggung.ketika(()=>{if(daftar.length)tempel();if(diam.matches||jeda)undang()});
  function klasik(d){
    hangat(d.bg,d.face,d.benda);
    lekat(null,{...d,tipe:'klasik',seq:fonem(d.teks)});
  }
  function wajah(el,d){
    const {q,o,s}=d;
    const makmur=q?s.r[q.p]>0:Wajah.regu(s.r)>0;
    const kacau=q?s.r[q.p]<0:false;
    const w=q?.w,l=q?.lawan;
    const rugi=o&&(s.log.at(-1)?.badai||['sewa','paksa'].includes(o.jenis));
    const terganggu=o?.jenis==='pinjam'&&Wajah.tempat.some(k=>d.dulu.f[k]&&!s.f[k]);
    const senang=!!o&&o.rel>=0&&!rugi;
    const bicara=o?(senang?(terganggu?'ingat':'senang'):'kesal'):
      s.i>=4?(makmur?'ingat':w==='d'?'tagih':'ask'):makmur?'senang':kacau?'tagih':'ask';
    const dengar=rugi||kacau?'kesal':terganggu?'tagih':makmur?'senang':s.i>=4?'tagih':o?'ingat':'ask';
    const depan=q?bicara+'-'+w:'jepret',belakang=q?dengar+'-'+l:'';
    const teks=o?o.balas:q?q.teks:'Siapkan empat lokasi dan satukan kedua pasangan.';
    // Pertahankan fase langkah Oyen, kepulan uap & kipas tenda, termasuk
    // ketika pembicara berganti. Waktu lokal hanya untuk aksi yang baru.
    const sambung=adegan?.tipe==='foto'&&(o?d.dulu===adegan.s:s===adegan.s);
    const waktu=sambung?adegan.waktu+jam:0;
    const awalPose=o&&sambung?{depan:adegan.depan,belakang:adegan.belakang,makmur:adegan.makmur,kacau:adegan.kacau,seq:adegan.seq,jam}:null;
    hangat(...Pelataran.barang,depan,belakang);
    if(awalPose)hangat(awalPose.depan,awalPose.belakang);
    if(q)hangat('senang-'+w,'kesal-'+w,'ingat-'+w,'tagih-'+l,'ingat-'+l,'senang-'+l,'kesal-'+l);
    else hangat('jepret');
    if(s.i>=5)hangat(...fotoBersama,'jepret','gagal');
    lekat(el,{...d,waktu,awalPose,tipe:q?'foto':'pintu',teks,depan,belakang,senang,makmur,kacau,seq:fonem(teks)});
  }
  function hasil(s,end){
    hangat(...Pelataran.barang,...fotoBersama,'jepret','gagal');
    lekat(null,{tipe:'hasil',s,end,judul:end.gelar,teks:end.isi});
  }
  function tanda(c,w,h,gerak,warna='#fffce6'){
    const a=Math.min(w,h),d=.055*a,L=.086*a;
    c.save();c.lineCap='square';c.translate(w/2,h/2);
    for(let i=0;i<4;i++){
      c.save();c.scale(i%2?-1:1,i>=2?-1:1);
      c.translate(w/2-d+gerak,h/2-d+gerak);
      for(const [tebal,col] of [[5,'#2614228a'],[2.3,warna]]){
        c.strokeStyle=col;c.lineWidth=tebal;c.beginPath();c.moveTo(-L,0);c.lineTo(0,0);c.lineTo(0,-L);c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  function cetakTeks(c,txt,x,y,size,warna,tilt=0,max=Infinity){
    c.save();c.translate(x,y);c.rotate(tilt);c.font=size+'px Bangers, Impact, sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.strokeStyle=tinta;c.lineWidth=size*.15;c.strokeText(txt,0,2,size*Math.min(max/size,20));
    c.fillStyle=warna;c.fillText(txt,0,0,size*Math.min(max/size,20));c.restore();
  }
  function tokoh(c,w,h,d,t,diam,replay){
    const {o}=d;
    const lalu=o&&d.awalPose&&!diam&&!replay&&t<.355?d.awalPose:null;
    const {depan,belakang,makmur,kacau,seq}=lalu||d;
    const u=lalu?lalu.jam+t:Math.max(0,t-(o?.64:0));
    // Tarik bahu sebelum rana berbunyi. Mundur untuk memperlihatkan
    // perubahan benda, lalu masuk dari tepi dalam pose balasan.
    const buka=lalu?halus((t-.074)/.256)-.034*Math.sin(Math.PI*batasi(t/.12)):
       o&&!diam?(replay?.08:1)*(1-halus((t-.487)/.532)):0;
    const dekat=makmur?.037:kacau?-.039:0;
    const depanW=Math.min(w*(o&&!lalu?.45:.535),h*.72);
    const sisiW=Math.min(w*(o&&!lalu?.396:.42),h*.585);
    const bawah=h+.018*h;
    const x1=(.388+dekat)*depanW-buka*depanW*.97;
    const x2=w-(.34+dekat)*sisiW+buka*sisiW*.95;
    // Teman maju menyambut, pihak yang berselisih justru menoleh keluar.
    const balik=!kacau||(!diam&&u>1.88&&(!o||!!lalu));
    aktor(c,belakang,x2,bawah,sisiW,balik,u+.17,false,null,makmur,diam);
    aktor(c,depan,x1,bawah,depanW,false,u,true,seq,makmur,diam);
    if(o&&(!diam&&t<2.6||diam)){
      const faktor=diam?1:halus((t-.21)/.15)*(1-halus((t-1.9)/.55));
      if(faktor>.01)cetakTeks(c,o.seru,w*.516,h*(.36+.06*buka),Math.min(h*.15,w*.111)*faktor,d.senang?'#ffdf28':'#fff2d4',-.124,w*.42);
    }
    if(makmur&&!diam){
      const a=4+4*Math.sin(t*5.3);
      Pelataran.nyala(c,x1+depanW*.36,bawah-depanW*.83,a,'#fff046');
      Pelataran.nyala(c,x2-sisiW*.38,bawah-sisiW*.85,9-a,'#fff7a2');
    }
    if(kacau&&!diam){
      const x=x2+.19*sisiW*(balik?-1:1), y=bawah-.88*sisiW;
      for(let j=0;j<3;j++){
        const l=.055*sisiW*(1+.21*Math.sin(t*7+j)),a=-2.66+j*.59;
        garis(c,x+l*Math.cos(a),y+l*Math.sin(a),x+2.3*l*Math.cos(a),y+2.3*l*Math.sin(a),'#cf271d',3.4);
      }
    }
    if(o&&!diam&&!replay&&t<.37){
      c.fillStyle='rgba(255,255,212,'+(.53*Math.sin(pi*batasi((t-.068)/.21)))+')';c.fillRect(0,0,w,h);
    }
  }
  const pi=Math.PI;
  function tayang(c,w,h,d,t,diam,replay=false){
    if(!d||!w||!h)return;
    c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();c.rect(0,0,w,h);c.clip();
    const v=Math.min(w,h);
    if(d.tipe==='klasik'){
      Panggung.latar(c,d.bg,w,h);
      if(Gerbang.look!=='classic'){
        c.save();c.scale(w/660,w/660);Pelataran.hias(c,t,Gerbang.look,true,5);c.restore();
      }
      if(d.face)aktor(c,d.face,w*.31,h*1.055,Math.min(h*.92,w*.68),false,t,true,d.seq,false,diam);
      if(d.benda)benda(c,d.benda,w*.795,h*.935,Math.min(h*.3,w*.24),-.095);
    }else{
      Pelataran.gambar(c,w,h,d.s,t,{q:d.q,o:d.o,t,waktu:d.waktu||0,dulu:d.dulu,diam,langsung:d.tipe==='foto'&&!replay});
      if(d.tipe==='pintu'){
        const size=Math.min(w*.92,h*.89);
        const y=h+size*.025+(diam?0:Math.sin(t*2.55)*size*.013);
        const ritme=diam?0:Math.max(0,Math.sin(t*1.43-1.3))**48;
        benda(c,'jepret',w*.5,y,size,-.033+ritme*.043);
        Pelataran.nyala(c,w*.5+size*.275,y-size*.59,size*(.04+ritme*.257),'#fff9b6');
        tanda(c,w,h,1);
      }else if(d.tipe==='hasil'){
        potret(c,w,h,d.s,true);
      }else{
        tokoh(c,w,h,d,t,diam,replay);
      }
    }
    c.restore();
  }
  function bungkus(c,teks,w,n){
    const out=[];let baris='';
    for(const kata of teks.split(/\s+/)){
      const coba=baris?baris+' '+kata:kata;
      if(c.measureText(coba).width>w&&baris){out.push(baris);baris=kata}
      else baris=coba;
    }
    if(baris)out.push(baris);
    if(out.length>n){
      out.length=n;
      const k=n-1;
      while(out[k].length&&c.measureText(out[k]+'…').width>w)out[k]=out[k].slice(0,-1);
      out[k]+='…';
    }
    return out;
  }
  function ulang(c,w,h){
    if(!c||!w||!h)return;
    const d=adegan;
    c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=tinta;c.fillRect(0,0,w,h);
    if(!d){c.restore();return}
    const kecil=Math.min(w,h), p=w<h*.9, font=Math.max(9,kecil*(p?.054:.052));
    const judul=d.judul||'Wajah Kampung';
    const aksi=d.o?d.o.aksi:'',teks=d.teks||'';
    const saat=diam.matches?4:d.tipe==='klasik'?jeda?2:(performance.now()-awal)*.001:jam;
    c.font='800 '+font+'px Nunito, sans-serif';
    const isi=bungkus(c,teks,w-font*1.4,p?4:2);
    const tinggi=Math.min(h*.44,(isi.length*1.25+1.15+(aksi?1.44:0))*font);
    const batas=h-tinggi;
    tayang(c,w,batas,d,saat,diam.matches,true);
    c.fillStyle=tinta;c.fillRect(0,batas-3,w,4);
    c.fillStyle='#fff4ce';c.fillRect(0,batas,w,h-batas);
    c.textAlign='left';c.textBaseline='middle';
    const fs=Math.min(w/12,kecil*.082);
    c.font=fs+'px Bangers, Impact, sans-serif';
    const lebar=Math.min(w*.94,c.measureText(judul).width+fs);
    c.save();c.translate(fs*.18,fs*.125);c.rotate(-.014);
    c.fillStyle='#ffcd27';c.strokeStyle=tinta;c.lineWidth=fs*.09;
    c.fillRect(0,0,lebar,fs*1.3);c.strokeRect(0,0,lebar,fs*1.3);c.fillStyle=tinta;
    c.fillText(judul,fs*.38,fs*.696,lebar-fs*.75);c.restore();
    if(aksi){
      c.fillStyle='#a42a24';c.font=font*1.03+'px Lilita, sans-serif';c.fillText(aksi,font*.68,batas+font*1.18,w-font*1.35);
    }
    c.fillStyle=tinta;c.font='800 '+font+'px Nunito, sans-serif';
    isi.forEach((baris,i)=>c.fillText(baris,font*.68,batas+font*((aksi?2.51:1.07)+1.25*i),w-font*1.35));
    c.restore();
  }
  window.ggDrawReplay=ulang;
  return {klasik,dialog,wajah,hasil,pause,fotoBaris,lepas};
})();
