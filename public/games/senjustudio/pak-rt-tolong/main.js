'use strict';
(() => {
const K=Kampung, A=Suara, page=document.querySelector('#page'),tools=document.querySelector('#tools'),modal=document.querySelector('#modal');
const ico=(id)=>'<svg class="ico '+id+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const btn=(act,body,cls='',label='')=>'<button type="button" data-do="'+act+'" class="'+cls+'"'+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+body+'</button>';
const signed=n=>n>0?'+'+n:String(n).replace('-','−');
// Tanpa localStorage, navigasi sampul dan koleksi tetap bekerja sampai tab ditutup.
const memori=new Map();
let sementara=false;
function baca(key){
  if(memori.has(key))return memori.get(key);
  try{return JSON.parse(localStorage.getItem('rt11.'+key))}catch{sementara=true;return null}
}
function tulis(key,value){
  memori.set(key,value);
  try{localStorage.setItem('rt11.'+key,JSON.stringify(value))}catch{sementara=true}
}
let s=K.awal(),mode='cover',koleksi=new Set(),aksi=null,modalView='',fxTimer,kunci=false,prevLatar='';
const foto=buatFoto({page,modal,btn,ico,controls,jeda,cover,signed});
const saved=baca('akhir');
if(Array.isArray(saved))for(const id of saved)if(Object.hasOwn(K.judulAkhir,id))koleksi.add(id);
function restore(){return K.pulih(baca('game1'))}
function simpan(){tulis('game1',mode==='end'?null:K.simpanan(s,mode==='reply'))}
function controls(){
  const buka=Object.values(s.j).filter(x=>x.status==='catat').length;
  const mark=buka&&mode!=='end'?'<i class="pending">'+buka+'</i>':'';
  tools.innerHTML=(mode==='cover'||foto.active?'':btn('book',ico('book')+mark,'round journal','Buku RT dan Buku Janji (B)'))+
    btn('audio',ico(A.muted?'mute':'speaker'),'round',A.muted?'Nyalakan suara (M)':'Matikan suara (M)')+
    btn('help','?','round qmark','Jeda dan cara main (H)');
}
function dots(count,cls){
  return Array.from({length:count},(_,i)=>'<i style="--x:'+((i*37+8)%100)+'%;--y:'+((i*29+12)%90)+'%;--d:'+(-.7*(i%11))+'s;--s:'+(1+((i*17)%10)/8)+'" class="'+cls+'"></i>').join('');
}
function logo(){
  const line=(text,y,size,fill,offset)=>'<g transform="translate('+offset+' '+y+') rotate(-1)"><text y="11" stroke-width="32" stroke="#15131b" fill="#15131b" textLength="'+size+'" lengthAdjust="spacingAndGlyphs">'+text+'</text><text y="7" stroke="#17131c" stroke-width="22" fill="#d64421" textLength="'+size+'" lengthAdjust="spacingAndGlyphs">'+text+'</text><text stroke="#191621" stroke-width="16" paint-order="stroke fill" fill="'+fill+'" textLength="'+size+'" lengthAdjust="spacingAndGlyphs">'+text+'</text></g>';
  return `<h1 aria-label="Pak RT, Tolong!">
    <svg viewBox="0 0 620 392" role="img" aria-hidden="true" class="logo">
     <defs>
      <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff9a0"/><stop offset=".39" stop-color="#ffdc30"/><stop offset="1" stop-color="#ff9318"/></linearGradient>
      <linearGradient id="putih" x2="0" y2="1"><stop stop-color="#fffef7"/><stop offset=".74" stop-color="#fff8d3"/><stop offset="1" stop-color="#f9be75"/></linearGradient>
     </defs>
     <g stroke-linejoin="round" font-family="Bangers" font-size="222" letter-spacing="3">
     <path stroke="#1c1420" stroke-width="12" fill="#f04025" d="M44 150L8 76L72 104L55 31L165 91L171 17L318 69L457 21L455 77L581 44L531 151L604 183L551 218L588 308L509 290L510 365L375 301L288 374L249 321L116 374L121 313L16 324L57 230L4 184Z"/>
     <path fill="#fdc425" stroke="#16121b" stroke-width="6" d="M14 49L31 8L50 38L91 27L69 62L88 89L51 79L21 105L25 69L1 51Z"/>
     ${line('PAK RT,',181,447,'url(#putih)',83)}
     ${line('TOLONG!',348,535,'url(#sun)',27)}
     <path fill="#fff8cf" stroke="#16121b" stroke-width="6" d="M549 41L586 7L599 31Z M557 60L612 58L607 83Z M540 352L599 363L589 334Z"/>
     </g>
    </svg>
  </h1>`;
}
function hiasan(){
  if(Gerbang.look==='classic')return '';
  return '<div class="wk-hias" aria-hidden="true">'+Array.from({length:13},(_,j)=>'<i style="--turun:'+Math.round(Math.sin(j*Math.PI/12)*100)+'%;--delay:-'+(j*.42)+'s"></i>').join('')+'</div>';
}
function cover(){
  Gerbang.pulang();Kamera.klasik({bg:'hero',judul:'Pak RT, Tolong!',teks:'Kampung Apes • RT 11'});
  clearTimeout(fxTimer);A.stopFx();mode='cover';controls();A.suasana('',-1,{});prevLatar='';
  const old=restore();
  if(old){
    const posisi=old.reaksi?old.before:old.state;
    if(!K.hasil(posisi)){
      const q=K.adegan(posisi),o=old.reaksi?q.opsi[old.state.log.at(-1).a]:null;
      const a=Panel.arah(old.state,posisi.i,q,old.reaksi,o);
      for(const gambar of new Set([q.latar,a.latar,a.benda,a.mood+'-'+q.w]))if(gambar)warm(berkas(gambar));
    }
  }
  page.className='cover';
  page.innerHTML=`<div class="hero"></div><div class="shade"></div>${hiasan()}<div class="paperflight">${dots(5,'leaf')}</div>
    <div class="covercopy">
      <div class="badge">${ico('star')} Kampung Apes &nbsp;•&nbsp; RT 11 ${ico('star')}</div>
      ${logo()}
      <p class="tagline">Jaga janji dan cari 2 panitia<br>untuk pesta hari Minggu!</p>
      ${btn(old?'continue':'start',ico('play')+(old?'Lanjut Jaga':'Mulai Jaga'),'primary playgame')}
      <div class="aux">${old?btn('restart','Mulai baru','plain'):''}
      ${btn('collection',ico('book')+' Koleksi akhir &nbsp;'+koleksi.size+'/7','plain')}</div>
    </div>${foto.tiket()}`;
}
function start(){
  Gerbang.mulai();
  A.stopFx();s=K.awal();mode='choose';aksi=null;A.fx('awal');simpan();scene();
}
function lanjut(){
  const data=restore();
  if(!data)return start();
  Gerbang.mulai();
  s=data.state;aksi=null;mode='choose';
  if(data.reaksi){
    const q=K.adegan(data.before);
    aksi={q,o:q.opsi[s.log.at(-1).a]};mode='reply';
  }
  if(mode==='choose'&&K.hasil(s))return finish();
  A.fx('awal');scene();
}
function top(i){
  return `<div class="hud"><div class="day">${ico('date')}<span>Hari ${K.hari(i)}<em>/7</em><small>${K.jam[i]}</small></span></div>
    ${btn('book',ico('heart')+'<span>Rukun</span> <b>'+s.r+'<em>/8</em></b>','stat '+(s.r<3?'critical':''),'Kerukunan '+s.r+' dari 8. Buka buku RT')}
    ${btn('book',ico('coin')+'<span>Kas</span> <b>'+s.k+'</b>','stat','Kas '+s.k+'. Buka buku RT')}</div>`;
}
function delta(log,info=false){
  const names={k:'Kas',r:'Rukun',e:'Euis',d:'Darto',n:'Nisa',b:'Bimo'};
  return Object.entries(log.delta).map(([j,n])=>{
    const siap=info&&K.warga[j]&&s[j]>=2&&s[j]-n<2;
    return '<span class="change '+(n>0?'plus':'minus')+'">'+names[j]+' '+signed(n)+(siap?' <b class="ready">· siap</b>':'')+'</span>';
  }).join('')||'<span class="change">Nilai tetap</span>';
}
function choices(q){
  const title=s.i===0?'Pilih satu untuk distempel':q.latar==='teras'?'Janji mana yang dijaga?':'Putusan Pak RT';
  return `<h3 class="pickTitle"><i></i>${title}<i></i></h3><div class="choices">`+
    q.opsi.map((o,i)=>{
      const alasan=K.syarat(s,o), cost=o.efek.k;
      const catat=Object.values(o.janji||{}).includes('catat');
      return `<button type="button" data-do="pick${i}" class="opt" ${alasan?'disabled':''}>
        <span class="num">${i+1}</span>
        <span class="label">${catat?'<span class="promisemark" aria-label="Dicatat sebagai janji">'+ico('book')+'</span>':''}${o.aksi}${alasan?'<small>'+ico('lock')+alasan+'</small>':''}</span>
        ${cost?'<span class="price '+(cost<0?'pay':'')+'">'+ico('coin')+signed(cost)+'</span>':o.perlu&&!alasan?'<span class="ally" aria-label="Perlu 2 hati">'+ico('heart')+' 2</span>':''}
      </button>`;
    }).join('')+'</div>';
}
const singkat={e:'Euis',b:'Bimo',d:'Darto',n:'Nisa'};
const berkas=pic=>'assets/'+pic+(pic==='poster'?'.svg':'.webp');
const item=pic=>'<img src="'+berkas(pic)+'" draggable="false" alt="">';
function pita(l){
  if(!l.janji)return '<small>Putusan Pak RT</small>';
  const entries=Object.entries(l.janji);
  return btn('janji',entries.map(([id,state])=>{
    const j=K.janji[id];
    const text=state==='catat'?'Janji '+singkat[j.w]+' dicatat':singkat[j.w]+' · '+K.status[state];
    return '<span class="seal '+state+'">'+ico(state==='catat'?'book':state==='lunas'?'check':'close')+text+'</span>';
  }).join(''),'seals','Lihat Buku Janji');
}
function result(){
  const l=s.log.at(-1);
  return `<div class="receipt${l.janji?' tagged':''}"><div class="stamp">SAH!</div>${pita(l)}<strong>${l.aksi}</strong><div class="changes">${delta(l,true)}</div></div>
    ${btn('next',(K.hasil(s)?'Lihat akhir':K.hari(s.i)!==K.hari(s.i-1)?'Hari berikutnya':'Lanjut')+ico('arrow'),'primary next')}`;
}
function fit(){
  const panel=page.querySelector('.script');
  if(!panel)return;
  const art=page.querySelector('.art');
  const h=art.clientHeight,top=panel.offsetTop;
  const base=Math.max(0,h-top-70);
  const bottom=Math.max(.18*h,h-top+panel.offsetWidth*.116);
  art.style.setProperty('--portrait',Math.max(0,h-base-page.querySelector('.hud').offsetHeight-25)+'px');
  art.style.setProperty('--caption',bottom+'px');
  art.style.setProperty('--baseline',base+'px');
}
const resizer=typeof ResizeObserver==='function'?new ResizeObserver(fit):null;
window.addEventListener('resize',fit);
function scene(){
  page.querySelector('.bab')?.tutup();
  const reply=mode==='reply',i=s.i-Number(reply),q=reply?aksi.q:K.adegan(s);
  const w=q.w, {mood,latar:bg,benda,seru:caption,dampak}=Panel.arah(s,i,q,reply,aksi?.o);
  const text=reply?aksi.o.balas:q.teks;
  Kamera.klasik({bg,judul:'Hari '+K.hari(i)+' • '+K.warga[w][0],teks:text,face:mood+'-'+w,benda,o:reply?aksi.o:null});
  controls();
  A.suasana(bg,i,s.f);
  page.className='scene '+mode+' '+bg+' '+mood+' tokoh-'+w+(i===0?' pertama':'')+(dampak?' dampak':'');
  const hujan=['banjir','teras','luntur','putar'].includes(bg);
  const camera=prevLatar!==bg?'arrive':'';
  prevLatar=bg;
  page.innerHTML=`
   <div class="art ${camera}" aria-hidden="true">
     <div class="street" style="background-image:url('assets/${dampak?q.latar:bg}.webp')"></div>
     ${dampak?'<div class="saksi">'+item(bg)+'</div>':''}
     <div class="light"></div>${hiasan()}
     <div class="weather">${hujan?dots(bg==='banjir'?17:27,'drop'):dots(13,bg==='pesta'?'flag':'speck')}</div>
     <div class="actor ${w}"><div class="motion">${Panel.gambar(mood,w)}</div>
       ${reply?'<div class="exclaim">'+caption+'</div>':'<div class="accents"><i></i><i></i><i></i></div>'}
     </div>
     <div class="table"></div>
     <div class="topic">${benda?'<div class="token">'+item(benda)+'</div>':''}${q.judul}</div>
   </div>
   ${top(i)}
   <section class="script" aria-live="polite">
     <div class="speech">
       <svg aria-hidden="true" class="tail" viewBox="0 0 100 80"><path d="M98 4Q65 42 3 59Q46 67 100 51" stroke="#19131c" stroke-width="6" stroke-linejoin="round" fill="#fffdf1"/></svg>
       <div class="who ${w}">${K.warga[w][0]}<span class="bond" aria-label="Hubungan ${s[w]} dari 3">${[1,2,3].map(v=>'<i class="'+(v>s[w]?'empty':'')+'">'+ico('heart')+'</i>').join('')}</span></div>
       <p>${text}</p>
     </div>
     ${reply?result():choices(q)}
   </section>`;
  Kamera.dialog(page,reply?mood==='senang':s[w]>=2,reply);
  resizer?.disconnect();resizer?.observe(page.querySelector('.script'));fit();
  if(!reply){
    const pre=['senang','kesal'].map(m=>'assets/'+m+'-'+w+'.webp');
    for(const o of q.opsi)if(o.latar)pre.push('assets/'+o.latar+'.webp');
    for(const url of pre)warm(url);
  }else if(!K.hasil(s)){
    const next=K.adegan(s);
    const arah=Panel.arah(s,s.i,next,false);
    warm('assets/'+arah.mood+'-'+next.w+'.webp');warm('assets/'+arah.latar+'.webp');
    if(arah.benda)warm(berkas(arah.benda));
  }else warm('assets/akhir.webp');
}
// Siapkan gambar berikut tanpa menahan ketukan. Batas kecil menghindari
// penumpukan bitmaps jika pemain berulang kali kembali ke Senin.
const hangat=new Map();
function warm(url){
  if(hangat.has(url))return;
  const a=new Image();a.src=url;
  hangat.set(url,a);if(hangat.size>5)hangat.delete(hangat.keys().next().value);
  a.decode?.().catch(()=>{});
}
function decide(n){
  if(mode!=='choose'||kunci)return;
  const next=K.putus(s,n);if(!next)return;
  const q=K.adegan(s);aksi={q,o:q.opsi[n]};
  s=next;mode='reply';simpan();kunci=true;
  page.querySelectorAll('.opt')[n].classList.add('selected');page.classList.add('anticipate');
  A.stopFx();A.fx('cap');
  setTimeout(()=>{
    kunci=false;scene();
    const nilai=Object.values(aksi.o.janji||{});
    if(nilai.length)Gerbang.momen(nilai.includes('ingkar')?'Janji terlewat!':nilai.includes('lunas')?'Janji lunas!':'Janji dicatat',nilai.includes('ingkar')?'oops':nilai.includes('lunas')?'trick':'near');
    else if(!s.r)Gerbang.momen('Warga minta ganti RT!','oops');
    else if(s.i===2||s.i===9)Gerbang.momen(aksi.q.judul,s.r<3?'near':'trick');
    const bunyi=nilai.includes('ingkar')?'ingkar':nilai.includes('lunas')?'lunas':nilai.includes('catat')?'catat':aksi.o.muka;
    fxTimer=setTimeout(()=>A.fx(bunyi),matchMedia('(prefers-reduced-motion: reduce)').matches?175:255);
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:145);
}
function next(){
  if(mode!=='reply'||kunci)return;
  clearTimeout(fxTimer);
  if(K.hasil(s))return finish();
  A.stopFx();mode='choose';aksi=null;simpan();scene();
  const q=K.adegan(s), tagih=q.latar==='teras';
  if(s.i%2&&!tagih)A.fx('kertas');
  else{
    bukaBab(page,s.i,q.judul,Panel.arah(s,s.i,q,false).latar,tagih,bekas);
    A.fx(tagih?'hujan':'pagi');
  }
}
function strip(state){
  return K.kilas(state).map(x=>{
    const siapa=K.warga[x.w][0];
    const keadaan=x.key?state.j[x.key].status:'';
    const warna=keadaan==='ingkar'?'kecewa':keadaan==='lunas'?'puas':'';
    return '<button class="memo '+warna+'" data-do="read'+x.i+'" type="button">'+
      '<span class="head">'+item((warna==='kecewa'?'kesal-':warna==='puas'?'senang-':'ask-')+x.w)+'</span>'+
      '<span><b>'+siapa+' · '+K.tanggal(x.i)+'</b> '+x.teks+'</span></button>';
  }).join('');
}
function finish(){
  mode='end';const end=K.epilog(s);koleksi.add(end.id);tulis('akhir',[...koleksi]);tulis('minggu',K.simpanan(s));simpan();controls();
  A.stopFx();A.suasana('',-1,{});A.fx(end.menang?'menang':'kesal');
  const nilai=s.i*15+s.r*40+s.k*5+K.tim(s).length*35+Object.values(s.j).filter(j=>j.status==='lunas').length*30+(end.menang?210:0);
  Gerbang.hasil(end.menang,nilai,end.judul,end.isi);
  Kamera.klasik({bg:end.menang?'akhir':end.id==='air'?'banjir':'hero',judul:end.judul,teks:end.isi});
  page.className='end '+(end.menang?'win':'lose');
  page.innerHTML=`<div class="finalart" style="background-image:url(assets/${end.menang?'akhir':end.id==='air'?'banjir':'hero'}.webp)"></div>
   <div class="weather">${end.menang?dots(35,'flag'):''}</div>
   <div class="verdict"><div class="badge">Akhir ${Object.keys(K.judulAkhir).indexOf(end.id)+1} / 7 &nbsp; • &nbsp; ${end.menang?'Berhasil':'Gagal'}</div>
   <h2>${end.judul}</h2><p>${end.isi}</p>
   <div class="finalscore">${ico('heart')} Rukun ${s.r}/8 &nbsp; ${ico('coin')} Kas ${s.k}</div>
   <section class="kilas" aria-label="Kilas balik">${strip(s)}</section>
   <div class="actions">${btn('start',ico('replay')+' Main lagi','primary')}${btn('cover','Sampul','under')}</div>
   <div class="akhirlinks">${btn('history',ico('book')+' Baca ulang','under')}${btn('collection','Koleksi '+koleksi.size+'/7','under')}</div></div>`;
}

const target='<p>Jaga <b>Rukun minimal 4</b> dan kumpulkan dua panitia untuk pesta Minggu. Bila gang banjir, sediakan tempat duduk.</p>';
function catatan(state){
  const js=Object.entries(state.j);
  if(!js.length)return '<p>Belum ada janji. Pilihan dengan ikon '+ico('book')+' akan dicatat di sini.</p>';
  return '<div class="catatan">'+js.sort((a,b)=>(a[1].selesai??-1)-(b[1].selesai??-1)).map(([id,x])=>{
    const j=K.janji[id],lunas=x.status==='lunas',berjalan=x.status==='catat';
    const label=berjalan?(K.hasil(state)?'Belum ditagih':'Ditagih '+K.waktu(j.due)):K.status[x.status]+' · '+K.tanggal(x.selesai);
    const teks=K.jejak(state,id);
    return `<button type="button" class="catatRow ${x.status}" data-do="read${x.selesai??x.mulai}">
      <span class="sakubenda">${item(j.ikon)}</span><span>
      <strong>${K.warga[j.w][0]} · ${j.judul}</strong>
      <span class="state">${ico(berjalan?'book':lunas?'check':'close')}${label}</span>
      <span>${teks}</span></span></button>`;
  }).join('')+'</div>';
}
function book(view,state){
  const {f}=state;
  const notes=[f.tenda&&({penuh:f.bubur?'Tenda dilalui':'Tenda lebar',ramping:'Jalur sempit',balai:'Hajatan di balai'}[f.tenda]),
    'got' in f&&(f.genang?'Pos darurat':f.got||f.pompa||f.genang===false?'Saluran aman':'Got mampet'),
    'kursi' in f&&(f.nyaman?'Tempat duduk siap':f.kursi?'Kursi disimpan':state.j.kursi?.status==='ingkar'?'Kursi basah':'Kursi dikembalikan'),
    'kabel' in f&&(f.terang?'Lampu siap':f.kabel?'Kabel disimpan':state.i>8?'Kabel di luar':'Kabel di teras'),f.menu&&('Menu '+f.menu)].filter(Boolean);
  if(view==='janji')return catatan(state)+'<p class="tip">Janji yang ditepati menambah kepercayaan. Janji yang dilanggar mengurangi dua hati dan menutup peluang menjadi RT kesayangan.</p>';
  if(view==='history'){
    const index=state.log.map((l,i)=>({l,i})).reverse();
    // Bidikan Kamis diceritakan bendahara. Hubungkan ke suara kedua warga
    // yang menanggung akibatnya setelah mereka betul-betul datang lagi.
    const kembali={jalan:11,kursi:10,musik:12};
    return index.map(({l,i})=>{
      const baris=Object.entries(l.janji||{}).map(([key,st])=>{
        const j=state.j[key], pelaku=K.janji[key].w;
        const pasangan=st==='catat'?j.selesai:j.mulai;
        const label=singkat[pelaku]+' · '+K.status[st];
        if(pasangan===undefined)return '<span class="state">'+label+' · '+K.janji[key].judul+'</span>';
        const rujuk=st==='catat'?K.status[j.status]:'Janji';
        return btn('read'+pasangan,label+' • '+rujuk+' '+K.tanggal(pasangan)+ico('arrow'),'rujuk '+j.status);
      }).join('');
      const suara=Object.entries(kembali).map(([key,hari])=>{
        const j=state.j[key];
        if(!j||j.selesai===undefined||!state.log[hari])return '';
        const w=K.janji[key].w;
        if(i===hari)return btn('read'+j.selesai,'Lihat putusan '+K.tanggal(j.selesai)+ico('arrow'),'rujuk kembali');
        if(i!==j.selesai)return '';
        const pose=key==='musik'?(j.status==='lunas'?'ask':'ingat'):j.status==='lunas'?'ingat':'tagih';
        return btn('read'+hari,item(pose+'-'+w)+'Balasan '+singkat[w]+' · '+K.tanggal(hari)+ico('arrow'),'rujuk gema');
      }).join('');
      const adegan=['luntur','putar','makam','terpal','band','meja','tenda','subuh','banjir'].includes(l.latar)
        ?'<span class="stripArt">'+item(l.latar)+'</span>':'';
      return `<details class="log" id="l${i}"><summary><small>${K.waktu(i)} · ${K.warga[l.w][0]}</small>${l.aksi}</summary>
        <div class="ulang">${adegan}<p>“${l.teks}”</p><p><b>${K.warga[l.w][0]} membalas</b><br>“${l.balas}”</p></div>
        <div class="rujukan">${baris}</div><div class="changes">${delta(l)}</div><div class="rujukan">${suara}</div></details>`;
    }).join('')||'<p>Belum ada putusan.</p>';
  }
  return target+`<h3>Siap membantu · ${K.tim(state).length} warga${f.tetangga?' + RT sebelah':''}${f.kru?' + kru':''}</h3>
  <div class="friends">${Object.entries(K.warga).map(([w,[name]])=>'<div>'+item((state[w]<1?'kesal':state[w]>=2?'senang':'ask')+'-'+w)+'<span>'+name+'<small>'+K.akrab[state[w]]+' · '+state[w]+'/3</small></span></div>').join('')}</div>
  <p>Dua hati membuka bantuan dan menambah panitia. Meminta bantuan bisa menguras kesabaran.</p>
  ${notes.length?'<p class="notes">'+notes.join(' • ')+'</p>':''}`;
}
let arsip=null,batasBuku=null;
function show(view){
  if(!modal.open)arsip=null;
  if(view==='arsip'){arsip=K.pulih(baca('minggu'))?.state;view='history'}
  const state=arsip||s;
  let menuju=null;
  if(view.startsWith('read')){menuju=Number(view.slice(4));view='history'}
  if(view==='book')view=Object.keys(state.j).length?'janji':'friends';
  modalView=view;
  let heading='',body='',actions='',tabs='';
  if(['janji','friends','history'].includes(view)){
    heading=arsip?'Minggu lalu':'Buku RT';
    tabs='<nav class="tabbuku" aria-label="Bagian buku">'+[['janji','Buku Janji'],['friends','Warga'],['history','Putusan']].map(([key,title])=>btn(key,title,view===key?'aktif':'')).join('')+'</nav>';
    body=book(view,state);
    if(mode!=='cover')actions=btn('cover','Ke sampul','under');
  }else if(view==='help'){
    heading=mode==='cover'?'Cara main':'Jeda';body=target+
      '<p><b>Pilih satu putusan.</b> Sekali ketuk langsung sah. Lihat biaya dan hati yang dibutuhkan sebelum memilih.</p>'+
      '<p>'+ico('heart')+' <b>Rukun</b> habis berarti langsung lengser. Hati di samping nama menunjukkan hubungan. Dua hati membuka bantuan.</p>'+
      '<p>'+ico('coin')+' <b>Kas</b> membiayai kebutuhan warga. Angka bertanda plus menambah kas.</p>'+
      '<p>'+ico('book')+' <b>Buku Janji</b> mencatat komitmen dan waktu penagihan. Janji yang dilanggar mengurangi dua hati warga terkait.</p>'+
      '<p>'+(sementara?'Progres bertahan hanya selama halaman ini terbuka.':'Progres tersimpan otomatis di browser ini.')+'</p>'+
      '<p class="keys">1 / 2 / 3 &nbsp; Pilih &nbsp; · &nbsp; Enter &nbsp; Lanjut<br>B &nbsp; Buku &nbsp; · &nbsp; M &nbsp; Suara &nbsp; · &nbsp; Esc &nbsp; Jeda</p>';
    if(mode==='choose'||mode==='reply')actions=btn('cover','Ke sampul','under');
  }else if(view==='restart'){
    heading='Mulai dari Senin?';body='<p>Putusan minggu ini akan dihapus. Koleksi akhir tetap tersimpan.</p>';actions=btn('start','Mulai baru','under');
  }else{
    heading='Koleksi akhir';body='<p>Kamu menemukan '+koleksi.size+' dari 7 akhir cerita.</p>'+
    Object.entries(K.judulAkhir).map(([k,t],i)=>'<div class="endingline">'+(koleksi.has(k)?ico('star'):ico('lock'))+' '+(i+1)+'. '+(koleksi.has(k)?t:'Belum ditemukan')+'</div>').join('');
    if(mode==='cover'&&K.hasil(K.pulih(baca('minggu'))?.state||K.awal()))actions=btn('arsip','Baca minggu lalu','under');
  }
  modal.innerHTML=btn('close',ico('close'),'round x','Tutup')+'<h2 id="heading">'+heading+'</h2>'+tabs+'<div class="pages" tabindex="0">'+body+'</div><div class="actions">'+btn('close',view==='restart'?'Batal':'Kembali','primary')+actions+'</div>';
  if(!modal.open)modal.showModal();else modal.querySelector('.aktif')?.focus();
  jeda();
  const halaman=modal.querySelector('.pages');
  halaman.scrollTop=0;
  const lipatan=()=>{
    const sisa=halaman.scrollHeight-halaman.clientHeight-halaman.scrollTop;
    modal.classList.toggle('sisa',sisa>5);
  };
  halaman.addEventListener('scroll',lipatan,{passive:true});
  halaman.addEventListener('toggle',lipatan,true);
  batasBuku?.disconnect();batasBuku=window.ResizeObserver?new ResizeObserver(lipatan):null;
  batasBuku?.observe(halaman);lipatan();
  if(menuju!==null){
    const l=modal.querySelector('#l'+menuju);
    if(l){l.open=true;l.querySelector('summary').focus({preventScroll:true});const wadah=l.closest('.pages');wadah.scrollTop+=l.getBoundingClientRect().top-wadah.getBoundingClientRect().top}
  }
}
function jeda(){
  const pause=modal.open||document.hidden;
  document.body.classList.toggle('paused',pause);
  A.jeda(pause);Kamera.pause(pause);
}
modal.addEventListener('close',()=>{
  if(modal.open)return;
  foto.tutup();batasBuku?.disconnect();modal.classList.remove('sisa');
  modal.replaceChildren();jeda();
});
document.addEventListener('visibilitychange',jeda);
function act(a){
  if(kunci||document.hidden)return;
  if(a==='audio'){A.toggle();Gerbang.bisu(A.muted);controls();return}
  A.boot();
  if(foto.active||a==='wkplay'){foto.act(a);return}
  if(a.startsWith('pick')){decide(+a.slice(-1));return}
  if(modal.open&&['cover','start','close'].includes(a)){modal.close();jeda()}
  switch(a){
    case 'start':start();break;
    case 'continue':lanjut();break;
    case 'next':next();break;
    case 'cover':A.fx('kertas');cover();break;
    case 'close':A.fx('tap');break;
    default:A.fx('kertas');show(a);
  }
}
// Disk kecil hanya menahan sentuhan pada bekas tombol ketika lembar berganti.
function bekas(e){
  const disk=document.createElement('div');
  disk.setAttribute('aria-hidden','true');disk.className='bekas';
  disk.style.left=e.clientX+'px';disk.style.top=e.clientY+'px';
  document.body.append(disk);
  setTimeout(()=>disk.remove(),320);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');
  if(b&&!b.disabled){
    const a=b.dataset.do;
    // Dua ketukan berdekatan pada daerah yang sama sering melintasi pergantian
    // panel. Tolak hanya jika tombol berganti, bukan masukan papan ketik.
    if(e.detail>0 && /^(pick\d|start|next|continue|close|cover|wkplay|wkpilih\d|wklanjut|wkulang|wkpulang|wkbaru)$/.test(a)){
      bekas(e);
    }
    act(a);
  }
  if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  }
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.repeat){if(['Enter',' '].includes(e.key))e.preventDefault();return}
  const k=e.key.toLowerCase();
  if(k==='m'){act('audio');return}
  if(k==='p'&&modal.open){act('close');return}
  if(foto.active){foto.key(e,k,act);return}
  const pembuka=page.querySelector('.bab');
  if(pembuka){
    pembuka.tutup();
    if(k===' '||k==='enter'){e.preventDefault();return}
  }
  if(modal.open){
    if((k==='b'&&['friends','history','janji'].includes(modalView))||(k==='h'&&modalView==='help'))act('close');
    return;
  }
  if(k==='b'&&mode!=='cover'){act('book');return}
  if(k==='h'||k==='escape'||k==='p'){e.preventDefault();act('help');return}
  if(mode==='choose'&&['1','2','3'].includes(k)){act('pick'+(Number(k)-1));return}
  if(k==='enter'||k===' '){
    if(document.activeElement.tagName==='BUTTON')return;
    e.preventDefault();
    if(mode==='cover')act(restore()?'continue':'start');
    else if(mode==='reply')act('next');
    else if(mode==='end')act('start');
    return;
  }
  if(mode==='choose'&&['arrowdown','arrowup','arrowleft','arrowright'].includes(k)){
    e.preventDefault();
    const list=Array.from(document.querySelectorAll('.opt:enabled')),idx=list.indexOf(document.activeElement);
    list[idx<0?0:(idx+list.length+(['arrowup','arrowleft'].includes(k)?-1:1))%list.length].focus();
  }
});
if(Gerbang.langsung)foto.pembuka();
else{cover();warm('assets/ask-e.webp');warm('assets/pos.webp')}
Gerbang.siap();
if(document.readyState==='complete')A.siapkan();
else window.addEventListener('load',A.siapkan,{once:true});
})();