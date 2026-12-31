'use strict';
const Suara=(()=>{
  let ctx,master,foley,musik,src,muted=false,gerimis,rainLevel,media,tapTimer,paused=false;
  let latar='',giliran=-1,lagu=.32,hujan=0,fxBus,aktif=new Set();
  try{muted=localStorage.getItem("rt11.sunyi")==="1"}catch{}
  const campuran={music:1,fx:1,voice:1,muted:false};
  let busLagu,busEfek,busDialog,ucapan,saring;
  let arahMusik=1,frekuensi=17000;
  const boleh=()=>!muted&&!paused&&!document.hidden;
  const bisu=()=>muted||campuran.muted;
  function setel(){
    if(media){
      media.music.volume=bisu()?0:Math.min(1,lagu*campuran.music);
      media.knock.volume=bisu()?0:.65*campuran.fx;
      media.music.playbackRate=arahMusik;
    }
    if(!ctx)return;
    const t=ctx.currentTime;
    for(const [b,k] of [[busLagu,'music'],[busEfek,'fx'],[busDialog,'voice']]){
      b.gain.setTargetAtTime(campuran[k],t,.011);
    }
    master.gain.setTargetAtTime(bisu()?0:.82,t,.012);
    if(saring)saring.frequency.setTargetAtTime(frekuensi,t,.35);
    if(src)src.playbackRate.setTargetAtTime(arahMusik,t,.48);
  }
  function campur(x){
    for(const k of ['music','fx','voice'])if(Number.isFinite(x[k])&&x[k]>=0&&x[k]<=1)campuran[k]=x[k];
    if(typeof x.muted==='boolean')campuran.muted=x.muted;
    setel();
  }
  function bus(dest,value){
    const node=ctx.createGain();node.gain.value=value;node.connect(dest);return node;
  }
  // offline.html menyediakan dua klip terbungkus agar Web Audio tetap
  // tersedia saat berkas dibuka tanpa server atau jaringan.
  const lokal=typeof ggClip==='function';
  const klip=async path=>(await (lokal?ggClip('assets/'+path):fetch('assets/'+path))).arrayBuffer();
  const berkas=location.protocol==='file:'&&!lokal;
  // Unduh tanpa membuat AudioContext. Sumber baru dimulai setelah gestur.
  const antre=new Map();
  function siapkan(){
    if(berkas||lokal||muted||ctx||navigator.connection?.saveData)return;
    for(const id of ['ketuk.wav','gang.mp3'])if(!antre.has(id))antre.set(id,klip(id).catch(()=>null));
  }
  async function data(id){
    const b=await antre.get(id);antre.delete(id);
    return b||klip(id);
  }
  function dasar(){
    if(!media){
      media={music:new Audio('assets/gang.mp3'),knock:new Audio('assets/ketuk.wav')};
      media.music.loop=true;
    }
    setel();
    if(media.music.paused&&boleh())media.music.play().catch(()=>{});
  }
  function boot(){
    if(!boleh())return;
    if(berkas||media||(!window.AudioContext&&!window.webkitAudioContext))return dasar();
    if(!ctx){
      try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{return dasar()}
      master=bus(ctx.destination,bisu()?0:.82);
      busLagu=bus(master,campuran.music);busEfek=bus(master,campuran.fx);busDialog=bus(master,campuran.voice);
      fxBus=bus(busEfek,1);ucapan=bus(busDialog,1);
      const get=async path=>ctx.decodeAudioData(await data(path));
      get('ketuk.wav').then(b=>foley=b).catch(()=>{});
      get('gang.mp3').then(b=>{
        musik=bus(busLagu,lagu);
        saring=ctx.createBiquadFilter();saring.type='lowpass';saring.frequency.value=frekuensi;saring.Q.value=.24;saring.connect(musik);
        src=ctx.createBufferSource();src.buffer=b;src.loop=true;src.playbackRate.value=arahMusik;src.connect(saring);src.start();
      }).catch(dasar);
      if(hujan)angin();
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function track(node){
    aktif.add(node);
    node.onended=()=>aktif.delete(node);
    return node;
  }
  // Hentikan hanya efek sesaat, biarkan satu musik dan satu lapis hujan.
  function stopFx(){
    clearTimeout(tapTimer);
    if(media)media.knock.pause();
    if(!ctx||!aktif.size)return;
    const t=ctx.currentTime;
    fxBus.gain.setTargetAtTime(0,t,.006);ucapan.gain.setTargetAtTime(0,t,.006);
    for(const node of aktif){try{node.stop(t+.028)}catch{}}
    aktif.clear();fxBus=bus(busEfek,1);ucapan=bus(busDialog,1);
  }
  function click(from,dur,vol,rate,t){
    if(!foley)return;
    const a=track(ctx.createBufferSource());
    a.buffer=foley;a.playbackRate.value=rate;a.connect(bus(fxBus,vol));a.start(t,from,dur);
  }
  function note(hz,end,vol,t,len,type='sine'){
    const a=track(ctx.createOscillator()),g=bus(fxBus,.0001);
    a.type=type;a.frequency.setValueAtTime(hz,t);a.frequency.exponentialRampToValueAtTime(end,t+len*.85);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    a.connect(g);a.start(t);a.stop(t+len+.015);
  }
  let kertas,deras;
  function derau(time){
    const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*time),ctx.sampleRate),vals=b.getChannelData(0);
    for(let i=0;i<vals.length;i++)vals[i]=Math.random()*2-1;
    return b;
  }
  function noise(b,freq){
    const a=ctx.createBufferSource();a.buffer=b;
    const eq=ctx.createBiquadFilter();eq.type='bandpass';eq.frequency.value=freq;eq.Q.value=.65;
    a.connect(eq);return {a,eq};
  }
  function gesek(t,panjang,freq,end,v){
    const {a,eq}=noise(kertas??=derau(1.68),freq),g=bus(fxBus,0);
    eq.connect(g);g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(v,t+Math.min(.036,panjang*.25));
    g.gain.exponentialRampToValueAtTime(.0001,t+panjang);
    eq.frequency.setValueAtTime(freq,t);eq.frequency.exponentialRampToValueAtTime(end,t+panjang);
    track(a).start(t,Math.random()*(kertas.duration-panjang),panjang);
  }
  function buatHujan(){
    if(!deras){
      deras=derau(5.1);
      const v=deras.getChannelData(0),hz=ctx.sampleRate;
      // Hembusan singkat pada tirai hujan, titik air memantul di terpal.
      for(let i=0;i<v.length;i+=96){
        const x=2*Math.PI*i/v.length,kuat=.68+.18*Math.sin(2*x)+.13*Math.sin(5*x+.72)+.045*Math.cos(17*x);
        for(let j=i;j<Math.min(i+96,v.length);j++)v[j]*=kuat;
      }
      for(let i=0;i<79;i++){
        const awal=Math.floor(Math.random()*(v.length-hz*.074));
        const dt=2*Math.PI*(630+Math.random()*1410)/hz;
        const vol=.085+Math.random()**4*.51;
        for(let j=0;j<hz*.07;j++){
          const t=j/hz;
          v[awal+j]+=Math.sin(j*dt*(1+t*1.7))*vol*Math.exp(-t*98);
        }
      }
    }
    return deras;
  }
  function angin(){
    if(!gerimis&&hujan){
      const {a,eq}=noise(buatHujan(),1620);
      rainLevel=bus(busEfek,0);eq.connect(rainLevel);a.loop=true;a.start();gerimis=a;
    }
    if(rainLevel){
      rainLevel.gain.setTargetAtTime(hujan,ctx.currentTime,.17);
      if(!hujan){gerimis.stop(ctx.currentTime+.91);gerimis=null;rainLevel=null}
    }
  }
  function suasana(bg,i,f){
    const baru=i!==giliran;
    giliran=i;latar=bg;
    hujan=bg==='banjir' ? .078:['teras','luntur','putar'].includes(bg) ? .051:bg==='terpal'&&i===7 ? .023:0;
    lagu=hujan ? .15:bg==='meja' ? .205:bg==='pesta'||bg==='band' ? .39:.32;
    arahMusik=1;frekuensi=17000;setel();
    if(!ctx)return;
    // Cetak tekstur bunyi satu kali, ketika adegan yang sedang dibaca
    // sudah stabil. Adegan hujan yang dimuat langsung tetap dapat bermain.
    if(!deras&&!hujan&&baru&&i>=4&&i<=7){
      if(window.requestIdleCallback)window.requestIdleCallback(buatHujan,{timeout:420});
      else setTimeout(buatHujan,195);
    }
    angin();
    if(musik)musik.gain.setTargetAtTime(lagu,ctx.currentTime,.25);
    if(!baru||!boleh())return;
    const t=ctx.currentTime+.04;
    if(hujan){
      gesek(t,.87,240,61,.26);note(88,38,.128,t,1.15,'triangle');
      gesek(t+.19,1.23,340,93,.19);
      if(i===8)click(.86,.24,.68,.63,t+.21);
    }else if([2,4,6,10,12].includes(i)){
      // Burung kampung, jauh di belakang kentongan.
      for(const [dt,awal,akhir] of [[.62,1860,2890],[.76,2660,1590],[.99,1930,2550]])note(awal,akhir,.026,t+dt,.134);
    }else if(i===1||i===9&&f.terang){
      click(.86,.28,.46,.92,t+.08);note(114,50,.28,t+.08,.3);gesek(t+.23,.18,4500,1200,.069);
    }
    if(i===11&&f.bubur){click(.86,.21,.52,1.22,t+.09);note(1307,1299,.04,t+.094,.31)}
  }
  function fx(which,tunda=0,gaya=0){
    if(!boleh())return;
    if(media&&['pagi','menang','awal','cap','ingkar','lunas','catat','jepret','duet','paksa'].includes(which)){
      clearTimeout(tapTimer);
      const stamp=which==='cap',kas=['lunas','catat'].includes(which);
      media.knock.currentTime=stamp ? .009:kas ? .862:.382;media.knock.volume=bisu()?0:.65*campuran.fx;
      media.knock.play().catch(()=>{});
      tapTimer=setTimeout(()=>media.knock.pause(),stamp?280:340);
    }
    if(!ctx)return;
    const t=ctx.currentTime+.005+tunda;
    if(which==='pagi'||which==='menang'||which==='awal'||which==='hujan'){
      [0,.145,.415].forEach((x,i)=>{
        const r=(i===2 ? .76:1)*(which==='hujan' ? .77:1);
        click(.382,.35,.9,r,t+x);note(484*r,447*r,.145,t+x,.26);note(930*r,880*r,.069,t+x,.15);
      });
      if(which==='menang')[656,828,984,1312].forEach((f,i)=>note(f,f,.092,t+.51+i*.095,.48));
      return;
    }
    if(which==='jepret'){
      // Pegas rana lalu rol film.
      const g=gaya%3,kuat=gaya?.68:1;
      click(.008,.12,.57*kuat,1.54+g*.1,t);gesek(t,.069,4090,1200,.29*kuat);
      click(.86,.18,.32*kuat,1.32+g*.13,t+.073+g*.009);
      for(let i=0;i<3+g;i++)gesek(t+.152+i*.029,.04,950+80*i,310,(.16-i*.025)*kuat);
      return;
    }
    if(which==='duet'){
      gesek(t,.16,1710,640,.28);click(.86,.21,.52,1.31,t+.022);
      gesek(t+.111,.1,3450,1670,.18);note(627,888,.10,t+.109,.21);note(962,1355,.06,t+.18,.18);return;
    }
    if(which==='paksa'){gesek(t,.27,2030,340,.25);note(340,98,.13,t+.065,.36,'triangle');return}
    if(which==='got'){
      for(let i=0;i<6;i++){const fre=450+104*i;note(fre,fre*1.45,.062,t+i*.047,.115)}
      gesek(t,.48,740,1990,.09);return;
    }
    if(which==='jalan'){click(.86,.22,.67,1.36,t);note(1730,1705,.052,t+.034,.45);note(1691,1702,.033,t+.11,.45);return}
    if(which==='musik'){click(.377,.32,.78,.62,t);note(169,71,.18,t,.32);click(.86,.2,.52,1.44,t+.19);return}
    if(which==='tenda'){gesek(t,.35,2900,630,.22);click(.86,.2,.62,1.19,t+.16);return}
    if(which==='cap'){
      // Leher stempel mendarat sesudah antisipasi lengan dan 29% animasi cap.
      const jatuh=t+(matchMedia('(prefers-reduced-motion:reduce)').matches?0:.229);
      if(jatuh>t)gesek(t,.195,780,1600,.11);
      click(.009,.29,1.19,.87,jatuh);note(189,48,.32,jatuh,.17);note(422,167,.11,jatuh,.062,'triangle');
      gesek(jatuh,.14,1170,490,.39);click(.86,.22,.29,.86,jatuh+.105);return;
    }
    if(which==='catat'){
      gesek(t,.16,2800,1300,.18);gesek(t+.09,.14,1780,3200,.14);gesek(t+.19,.22,3100,990,.1);
      click(.86,.21,.55,1.57,t+.27);return;
    }
    if(which==='lunas'){
      click(.86,.2,.84,1.17,t);
      for(const [dt,f] of [[0,845],[.09,1270],[.186,1685]]){
        note(f,f,.12,t+dt,.52);note(f*1.97,f*1.97,.028,t+dt,.28);
      }
      return;
    }
    if(which==='ingkar'||which==='kesal'){
      const q=which==='ingkar';
      if(q){click(.382,.24,.8,.62,t);gesek(t,.35,1000,260,.12)}
      const gumam=t+(q ? .085:0);
      note(q?326:346,112,.132,gumam,.43,'triangle');note(q?264:329,90,.109,gumam+.046,.39,'triangle');return;
    }
    if(which==='kertas'){gesek(t,.27,2430,550,.21);return}
    if(which==='senang'){note(835,880,.081,t,.2);note(1226,1320,.064,t+.07,.32);return}
    click(.861,.25,.54,1.25,t);note(529,391,.055,t,.055);
  }
  function jeda(flag){
    paused=flag;
    if(!boleh()){
      stopFx();
      if(media)media.music.pause();
      if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});
    }else if(ctx||media)boot();
  }
  function toggle(){
    muted=!muted;
    if(muted)stopFx();
    try{localStorage.setItem('rt11.sunyi',muted?'1':'0')}catch{}
    if(media&&muted)media.music.pause();
    boot();
    if(ctx){
      setel();
      if(!muted)fx('tap');
    }
  }
  // Satu rekaman orisinal yang sama melembut saat berseteru dan terbuka
  // kembali setelah panggung siap. Jangan membuat sumber musik kedua.
  function foto(s,balas){
    const tim=Wajah.regu(s.r),wet=s.badai&&s.cuaca===0&&!s.f.jalan;
    const latar=wet?'banjir':s.f.musik?'pesta':'pos';
    suasana(latar,20+s.i*2+Number(balas),{});
    arahMusik=(tim===2?1.026:tim===1?1:.982);
    frekuensi=wet?2800:!s.f.musik?3550:tim===0?6700:16500;
    lagu=wet ? .18 : balas ? .34 : tim===2 ? .33 : .295;
    setel();if(musik)musik.gain.setTargetAtTime(lagu,ctx.currentTime,.17);
  }
  // Tiga aksen percakapan sangat pendek mengikuti tiga tekanan mulut.
  // Tidak ada rekaman manusia atau pengganti bank suara milik koleksi.
  function gumam(w,tunda=0,ceria=false,volume=1){
    if(!ctx||!boleh())return;
    const hz={e:259,d:128,b:168,n:219}[w]||178;
    for(const [dt,nada,pjg] of [[.13,.92,.085],[.315,1.064,.105],[.53,ceria?1.16:.96,.135]]){
      const t=ctx.currentTime+tunda+dt;
      const pita=track(ctx.createOscillator()),filter=ctx.createBiquadFilter(),g=bus(ucapan,.0001);
      pita.type='triangle';pita.frequency.value=hz*nada;
      pita.frequency.setValueAtTime(hz*nada,t);
      pita.frequency.exponentialRampToValueAtTime(hz*nada*(ceria?1.19:.86),t+pjg);
      filter.type='bandpass';filter.frequency.value=hz*(dt>.4?3.03:2.7);filter.Q.value=.68;
      pita.connect(filter);filter.connect(g);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.145*volume,t+.021);g.gain.exponentialRampToValueAtTime(.0001,t+pjg);
      pita.start(t);pita.stop(t+pjg+.012);
    }
  }
  return {siapkan,boot,fx,toggle,suasana,jeda,stopFx,foto,gumam,campur,get muted(){return muted},get portalMuted(){return campuran.muted}};
})();
