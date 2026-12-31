(()=>{
'use strict';
const $=id=>document.getElementById(id);
const G=Angkot,A=Art,F=SFX,I=Istimewa,Q=Portal,board=A.canvas;
const N=G.routes.length,MAIN=G.sets.length,key='masih-muat.studio11.v1';
const num=n=>String(n).padStart(2,'0');
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const stops=['Warung','Pos RT','Jembatan','Lapangan','Perempatan','Terminal'];
function haltName(l,i){
 if(!i&&l.stop)return l.stop;
 const rest=l.join===null?stops:stops.filter(place=>place!==l.stop);
 return l.join===null?rest[i]:rest[rest.length-l.join+i-1]
}
const sayings=['Aman! Galonnya sampai, airnya juga.','Ini angkot apa jasa pindahan?','Ucup keringatan. Galonnya masih dingin.','Kaki sendiri masih ketemu, kan?','Ongkos pas, kardusnya bebas!','Ayamnya turun. Telurnya ketinggalan!','Yang mau oper, cek sandal dulu!','Buahnya utuh. Pinggang saya? Nanti dulu.','Setoran aman. Spion masih dua.','Aya bawa seisi warung. Kasirnya mana?','Ibu-ibu sudah turun. Gosipnya masih di sini.','Semua sampai! Eh, ada yang nyetop lagi!','Ucup turun, Aya naik. Joknya masih hangat!','Kopernya duduk, yang punya malah berdiri!','Pak RT, besok galonnya naik angkot sendiri, ya!'];
const faces=[0,1,2].map(k=>{const pic=new Image();pic.src='assets/bang-'+k+'.webp';return pic});
let state,active=false,anim=0,past=-1,dismiss=null,popEnd=0,murmurEnd=0,pausedAt=null;
let wins=Array(N).fill(0),last=0,draft=null;
const goals=new Map();
// Rit khusus punya catatan terpisah. Tidak mengubah draft atau membuka rute klasik.
const specialKey='masih-muat.istimewa.v1';
const labels={day:'Harian',story:'Cerita',friend:'Teman',premium:'Spesial'};
const picks=['DUO','KUE11','KUE'];
let parked=null,entries=[];
try{
 const rows=JSON.parse(localStorage.getItem(specialKey));
 if(Array.isArray(rows))entries=rows.filter(x=>I.seedOk(x?.seed)&&Number.isSafeInteger(x.moves)&&x.moves>0).slice(0,40)
}catch{}
function storeBest(s,cap){
 const seed=s.l.seed,old=entries.find(x=>x.seed===seed);
 const item={seed,moves:Math.min(s.moves,old?.moves??Infinity),cap:!!(cap||old?.cap)};
 entries=[item,...entries.filter(x=>x.seed!==seed)].slice(0,40);
 try{localStorage.setItem(specialKey,JSON.stringify(entries))}catch{}
 return item
}
function recordLabel(seed){
 const best=entries.find(x=>x.seed===seed);
 return best?best.cap?' · Bintang':' · '+best.moves+' langkah':''
}
function jobMenu(){
 if(state?.sim)return;
 F.play('pick');
 const today=I.today(),live=active&&state?.challenge;
 const level=I.create(today);
 open('jobs','<h2 id="heading">Rute Istimewa</h2>'+
 '<p class="pitch">Jaga kue, cari kursi dekat pintu dan satukan dua teman. Semua harus bisa turun!</p>'+
 (live?'<button class="secondary" id="retryJob">'+icon('undo')+'Ulang kode '+live.seed+'</button>':'')+
 '<button class="action" id="todayJob">'+icon('cake')+'<span>Main harian<small>'+today+' · '+level.title+recordLabel(today)+'</small></span>'+icon('go')+'</button>'+
 '<div class="jobList">'+picks.map((seed,i)=>{
   const l=I.create(seed),best=entries.find(x=>x.seed===seed);
   return '<button class="plate" data-pick="'+seed+'"><b>'+(best?.cap?icon('star'):num(i+1))+'</b><span>'+l.title+'</span><small>'+l.minimum+' langkah</small></button>'
 }).join('')+'</div>'+
 '<form id="codeForm" novalidate><input id="code" placeholder="Kode teman" aria-label="Kode teman, 1 sampai 12 huruf A sampai Z atau angka" spellcheck="false" autocapitalize="characters" autocomplete="off"><button class="plate" id="friendJob">Main</button></form>'+
 '<p class="keys" id="codeNote" role="status">1–12 huruf atau angka · Harian ganti pukul 00.00 WIB</p>'+
 '<button id="returnMenu" class="sub">'+icon('prev')+(live?'Kembali menata':'Kembali')+'</button>');
 $('todayJob').onclick=()=>startJob({mode:'day',seed:I.today()});
 if(live)$('retryJob').onclick=()=>startJob(live);
 for(const b of document.querySelectorAll('[data-pick]'))b.onclick=()=>startJob({mode:'premium',seed:b.dataset.pick});
 $('codeForm').onsubmit=e=>{
   e.preventDefault();
   const seed=$('code').value.trim().toUpperCase();
   if(!I.seedOk(seed)){
     $('codeNote').textContent='Gunakan 1–12 huruf A–Z atau angka, tanpa spasi.';
     $('code').setAttribute('aria-invalid','true');$('code').focus();F.play('no');return
   }
   startJob({mode:'friend',seed})
 };
 $('returnMenu').onclick=close
}
function startJob(challenge){
 if(!challenge||!I.seedOk(challenge.seed))return;
 if(state&&!state.challenge)parked=state;
 begin(N,false,null,challenge);F.play('horn')
}
function anotherJob(){
 let seed;
 do{seed='RT'+Math.floor(Math.random()*1e7).toString(36).toUpperCase()}while(I.create(seed).plan===state.l.plan);
 startJob({mode:'premium',seed})
}
function role(l,i){
 const job=l.jobs[i];
 return job==='K'?'Kue':job==='P'?'Pintu':job==='A'?'Duo '+(l.roles[3]+1):job==='B'?'Duo '+(l.roles[2]+1):l.pieces[i].name
}
const request=(l,i)=>({K:0,P:1,A:2,B:2,X:-1})[l.jobs[i]];
function firstConcern(l,poses){
 const need=I.status(l,poses).indexOf(false);
 return need<0?0:l.roles[need]
}
function jobAdvice(s){
 const l=s.l,i=s.selected,status=I.status(l,s.poses),todo=status.indexOf(false),j=request(l,i);
 if(!s.poses[i])return 'Taruh nomor '+(i+1)+' lagi. Ketuk lantai kosong atau seret tiketnya.';
 if(missing(s)>=0)return 'Nomor '+(missing(s)+1)+' menunggu. Pilih tiketnya dan ketuk lantai.';
 if(todo<0)return 'Tiga titipan beres! Cek Jalur dari nomor 1, lalu Berangkat.';
 const tips=I.instructions(l);
 if(j<0)return 'Si Jago bebas duduk. '+tips[todo];
 if(status[j])return 'Nomor '+(i+1)+' sudah pas! '+tips[todo];
 const [k,p,a,b]=l.roles;
 if(j===0){
   const pose=s.poses[k],rotated=target(k,pose.x,pose.y,(pose.r+1)%4);
   return rotated.ok?'Ketuk Putar agar lilin nomor '+(k+1)+' tegak. Satu putaran, satu langkah.':
     'Lilin '+(k+1)+' miring. Geser kuenya ke tempat yang cukup untuk diputar.'
 }
 if(j===1)return 'Seret kepala '+(p+1)+' ke salah satu petak di samping pintu kanan.';
 return 'Seret '+(i+1)+' ke sisi '+(i===a?b+1:a+1)+'. Kedua kepala harus bertetangga, bukan serong.'
}
function jobHelp(l){
 const tips=I.instructions(l);
 open('help','<h2 id="heading">Tiga titipan</h2><div class="steps">'+
   tips.map((str,i)=>'<p>'+icon(['cake','go','route'][i])+'<span>'+str+'</span></p>').join('')+
   '<p>'+icon('lift')+'<span>Seret atau pilih dan ketuk lantai. Geser, Putar, Angkat atau taruh masing-masing 1 langkah. Urung gratis.</span></p>'+
   '<p>'+icon('eye')+'<span>Turun sesuai nomor tanpa berputar. Pakai <b>Cek Jalur</b> gratis.</span></p>'+
   '<p>'+icon('star')+'<span>Bintang jika selesai dalam <b>'+l.minimum+' langkah</b> tanpa gagal atau Bocoran. Lebih panjang tetap bisa menang.</span></p></div>'+
   '<p class="keys">1–5 pilih · Panah geser · Enter taruh · R putar · Del angkat · Z urung · C cek · H bocoran · P jeda</p>'+
   '<button id="ok" class="action">Siap, Bang!</button>');
 $('ok').onclick=close
}
function jobHint(s){
 const l=s.l;
 const boardIds=s.poses.map((p,i)=>I.encode(p,s.turns[i]));
 const path=s.advised?.key===boardIds.join(',')?s.advised.path:
    I.solve(l,s.poses,s.turns,6,8000).path??I.recover(l,s.poses,s.turns);
 if(!path.length){say('Tiga titipan dan jalur sudah pas. Yuk, Berangkat!');F.play('coin');update();return}
 s.hints++;
 const {i,p,kind}=I.step(l,s.poses,s.turns,path[0]);s.selected=i;
 boardIds[i]=path[0]%100;s.advised={key:boardIds.join(','),path:path.slice(1)};
 board.focus({preventScroll:true});
 if(kind==='move'){
   s.hint={i,p};say('Ketuk tanda hijau untuk memindahkan nomor '+(i+1)+'. Bintang lepas di rit ini.')
 }else{
   s.prompt=kind==='turn'?'turn':'take';
   say((kind==='turn'?'Putar':'Angkat')+' nomor '+(i+1)+' sekali. Bintang lepas di rit ini.')
 }
 F.play('coin');update()
}
function jobFail(s,f){
 const need=f.reason==='need',title=need?['Lilin miring!','Jauh dari pintu!','Temannya mana?'][f.task]:'Macet, Bang!';
 const quip=need?['Krimnya mau pindah ke plafon!','Mau turun kok dapat kursi pojok?','Masa ngobrol harus lewat telepon?'][f.task]:'Kaki sendiri saja susah dicari!';
 Q.moment(s,'oops',title);Q.finish(s,false,0,title,quip);
 open('jobFail','<img class="medal" src="assets/bang-1.webp" alt=""><span class="label">'+labels[s.challenge.mode]+' · '+s.l.seed+
 '</span><h2 id="heading">'+title+'</h2><p>“'+quip+'”</p>'+
 '<div class="starNote missed">'+reason(f)+'</div>'+
 '<button id="repairJob" class="action">'+icon('lift')+'Atur lagi</button><div class="alt">'+
 '<button class="sub" id="retryJob">'+icon('undo')+'Ulang awal</button><button id="returnJob" class="sub">'+icon('home')+'Pulang</button></div>',()=>{
   F.endLine();say(reason(f));update(false)
 });
 $('repairJob').onclick=()=>{close();if(!need)check(true)};
 $('retryJob').onclick=()=>startJob(s.challenge);$('returnJob').onclick=home
}
function jobWin(s){
 const l=s.l,cap=s.moves===l.minimum&&!s.hints&&!s.fails;
 const score=Math.max(100,1000-60*(s.moves-l.minimum)-100*s.fails-120*s.hints);
 const best=storeBest(s,cap),title=cap?'Pas sekali!':'Titipan beres!';
 const detail=s.moves+' langkah · '+l.ending;
 Q.finish(s,true,score,title,detail);
 open('jobWin','<img class="medal" src="assets/bang-2.webp" alt=""><span class="label">'+labels[s.challenge.mode]+' · '+l.seed+
 '</span><h2 id="heading">'+title+'</h2><p>“'+l.ending+'”</p><p class="keys">'+s.moves+' langkah · Minimum '+l.minimum+' · '+score+' poin</p>'+
 '<div class="starNote'+(cap?'':' missed')+'">'+(cap?icon('star')+'Bintang! Tepat '+l.minimum+' langkah.':
    s.fails||s.hints?'Bintang jika pas tanpa gagal dan Bocoran.':'Terbaik '+best.moves+'. Coba '+l.minimum+' langkah untuk bintang!')+'</div>'+
 '<button id="retryJob" class="action">'+icon('undo')+'Ulang tantangan</button><div class="alt">'+
 '<button class="sub" id="otherJob">'+icon('route')+'Kode lain</button><button class="sub" id="returnJob">'+icon('home')+'Pulang</button></div>',()=>{
    F.endLine();s.finished=false;say('Susunan terakhir. Cek Jalur untuk melihatnya lagi.');update(false)
 });
 $('retryJob').onclick=()=>startJob(s.challenge);$('otherJob').onclick=anotherJob;$('returnJob').onclick=home
}

const editable=(s,i)=>s.phase===1?i===s.l.join:i!==s.l.join;
const bounds=s=>G.range(s.l,s.phase);
function missing(s){
 const [start,end]=bounds(s);
 for(let i=start;i<end;i++)if(!s.poses[i])return i;
 return -1
}
function validLayout(l,poses,turns){
 if(!Array.isArray(poses)||poses.length!==l.pieces.length||!Array.isArray(turns)||turns.length!==poses.length)return false;
 return poses.every((p,i)=>[0,1,2,3].includes(turns[i])&&(p===null||p?.r===turns[i]&&
   Number.isInteger(p.x)&&Number.isInteger(p.y)&&G.fits(l,i,p,G.occupied(l,poses.slice(0,i)))))
}
function readDraft(l,d){
 if(!d)return null;
 const {poses,turns,selected,moves,hints,fails,phase=0}=d;
 if(![0,1].includes(phase)||![selected,moves,hints,fails].every(k=>Number.isSafeInteger(k)&&k>=0)||
    selected>=l.pieces.length||!validLayout(l,poses,turns)||!editable({l,phase},selected))return null;
 const res={poses,turns,selected,moves,hints,fails,phase,checkpoint:null};
 if(phase===0)return l.join!==null&&poses[l.join]!==null?null:res;
 const prev=d.checkpoint;
 if(l.join===null||!prev||poses[0]||!validLayout(l,prev.poses,prev.turns)||
   prev.poses[l.join]||prev.poses.slice(0,l.join).some(p=>!p)||G.simulate(l,prev.poses).stuck>=0||
   poses.slice(1,l.join).some((p,i)=>!G.same(p,prev.poses[i+1]))||
   poses[l.join]&&!G.boarding(l,poses,poses[l.join]).ok)return null;
 res.checkpoint={poses:prev.poses,turns:prev.turns,selected:0,phase:0,checkpoint:null,moves};
 res.history=[res.checkpoint];
 return res
}
function restore(){
 try{
   const obj=JSON.parse(localStorage.getItem(key));
   if(!Array.isArray(obj?.wins)||obj.wins.length!==MAIN)return;
   const scores=obj.wins.concat(Array.isArray(obj.bonus)?obj.bonus:[]);
   wins=wins.map((_,i)=>[1,2].includes(scores[i])?scores[i]:0);
   const n=Number.isInteger(obj.rit)&&obj.rit>=0&&obj.rit<G.bonus.length?obj.rit+MAIN:obj.last;
   last=Number.isInteger(n)&&n>=0&&n<N&&n<=firstOpen()?n:Math.min(N-1,firstOpen());
   draft=readDraft(G.level(last),obj.draft);
   if(!draft&&firstOpen()===MAIN&&last===0)last=MAIN
 }catch{}
}
function save(){
 if(!state||state.challenge||state.sim||state.preview)return;
 const {l,poses,turns,selected,moves,hints,fails,phase,checkpoint,finished}=state;
 if(!finished)last=l.n;
 draft=finished||!(moves||hints||fails||phase)?null:{poses,turns,selected,moves,hints,fails,phase,checkpoint};
 // Simpan 12 skor lama dengan format v1. Data sambungan punya ruang sendiri.
 const data={wins:wins.slice(0,MAIN),last:last<MAIN?last:MAIN-1,draft,bonus:wins.slice(MAIN),rit:last>=MAIN?last-MAIN:null};
 try{localStorage.setItem(key,JSON.stringify(data))}catch{}
}
function firstOpen(){const k=wins.findIndex(x=>!x);return k<0?N:k}
function reaction(k=0){
 if($('bang').src===faces[k].src)return;
 $('bang').src=faces[k].src;
 if(!A.reduced)$('bang').parentNode.animate([{scale:.88,rotate:'-6deg'},{scale:1.12,rotate:'5deg'},{scale:1,rotate:'0deg'}],{duration:290})
}
function popup(str,ms=650){
 $('pop').hidden=!str;
 if(str){$('pop').textContent=str;popEnd=performance.now()+ms}
}
function caption(str='',ms=1000){
 $('murmur').hidden=!str;
 if(str){$('murmur').textContent=str;murmurEnd=performance.now()+ms}
}
function say(str){$('advice').textContent=str}
function open(type,html,back){
 if($('modal').open)close();
 cancelDrag();
 $('modal').dataset.view=type;dismiss=back;
 $('content').innerHTML=html;$('modal').showModal();$('modal').scrollTop=0;
 if(state)state.hover=null
}
function close(){
 if(!$('modal').open)return;
 const f=dismiss;dismiss=null;$('modal').close();if(f)f()
}
function home(){
 F.cut();close();active=false;cancelAnimationFrame(anim);cancelDrag();F.scene("menu");
 if(state?.challenge){state=parked;parked=null}
 $('street').style.transform='';$('street').style.willChange='';
 if(state){state.sim=null;state.preview=null;state.arrival=null}
 $('playView').hidden=true;$('titleView').hidden=false;$('home').hidden=$('pause').hidden=true;
 $('start').lastElementChild.textContent=state&&!state.finished||draft?'Lanjut':firstOpen()===N?'Main lagi':firstOpen()?'Lanjut':'Mulai'
}
function pause(){
 if(!active||$('modal').open||pausedAt!==null)return;
 pausedAt=performance.now();F.pause(true);$('playView').classList.add('paused');
 open('pause','<img class="medal" src="assets/bang-0.webp" alt=""><span class="label">'+state.l.title+
 '</span><h2 id="heading">Ngetem dulu</h2><p>Angkot berhenti. Susunanmu aman.</p>'+
 '<button id="resume" class="action">'+icon('play')+'Lanjut</button><div class="alt">'+
 (state.phase?'<button id="backStop" class="sub">Sebelum halte</button>':'')+
 '<button id="restart" class="sub">Ulang dari awal</button><button class="sub" id="menuPause">Menu utama</button></div>',()=>{
   const delay=performance.now()-pausedAt;
   for(const scene of [state.sim,state.preview,state.fx,state.arrival])if(scene)scene.t+=delay;
   popEnd+=delay;murmurEnd+=delay;pausedAt=null;
   $('playView').classList.remove('paused');F.pause(false)
 });
 $('resume').onclick=()=>{close();board.focus({preventScroll:true})};
 if($('backStop'))$('backStop').onclick=()=>{close();state.sim=null;$('street').style.transform='';$('street').style.willChange='';beforeStop()};
 $('restart').onclick=()=>state.challenge?startJob(state.challenge):begin(state.l.n);$('menuPause').onclick=home
}
$('modal').addEventListener('cancel',e=>{e.preventDefault();close()});
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))close()});
$('close').onclick=()=>{F.play('pick');close()};
$('home').onclick=home;$('pause').onclick=pause;
$('music').onclick=()=>Q.mute(F.toggle());
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();pause()}});
window.addEventListener('pagehide',()=>{cancelDrag();pause();F.cut()});
$('help').onclick=()=>{
 if(active&&state.sim)return;
 F.play('pick');
 if(active&&state.challenge){jobHelp(state.l);return}
 if(!active&&Q.mode!=='classic'){jobHelp(I.create(Q.seed));return}
 open('help','<h2 id="heading">Cara main</h2><div class="steps">'+
 '<p>'+icon('lift')+'<span>Seret atau pilih lalu ketuk lantai. Nomor menandai kepala. Angkat untuk mengembalikan.</span></p>'+
 '<p>'+icon('rotate')+'<span>Putar saat menata. Nomor 1 turun dulu. Rombongan bergeser utuh ke pintu kanan tanpa berputar.</span></p>'+
 '<p>'+icon('route')+'<span><b>Cek Jalur</b> per halte. Ikuti panah dan cari tanda silang. Cek gratis!</span></p>'+
 '<p>'+icon('star')+'<span>Bintang untuk perjalanan tanpa macet dan tanpa <b>Bocoran</b> susunan.</span></p>'+
 (active&&state.l.join!==null?'<p>'+icon('clock')+'<span>Setelah 1 turun, hanya pendatang yang bisa diatur. Untuk kembali, pilih Jeda lalu Sebelum halte.</span></p>':'')+
 '</div><p class="keys">1–6 pilih · Panah geser · Enter taruh atau jalan · R putar · Del angkat · Z urung · C cek · H bocoran · P jeda</p>'+
 '<button id="ok" class="action">Siap, Bang!</button>');
 $('ok').onclick=close
};
function routes(rit=false){
 if(state?.sim)return;
 F.play('pick');
 const unlocked=firstOpen(),list=rit?G.bonus:G.sets;
 open('list','<h2 id="heading">'+(rit?'Rit Sambungan':'Pilih rute')+'</h2><div class="routeList'+(rit?' bonus':'')+'">'+list.map(([title],k)=>{
    const n=rit?MAIN+k:k,lock=n>unlocked;
    return '<button '+(rit?'data-rit':'data-n')+'="'+n+'" '+(lock?'disabled':wins[n]?'class="done"':'')+
    ' aria-label="'+title+(lock?', terkunci':wins[n]===2?', bintang':wins[n]?', selesai':'')+'"><strong>'+(rit?'RIT ':'')+num(k+1)+'</strong>'+title+
    (lock?icon('lock'):wins[n]===2?icon('star'):wins[n]?icon('ok'):'')+'</button>'
 }).join('')+'</div>'+
 (rit?'<p>Nomor 1 turun di halte. Sisakan ruang untuk penumpang yang akan naik.</p>':'')+
 '<p class="legend">'+icon('star')+' Tanpa macet dan Bocoran</p>'+
 '<button class="secondary" id="bonusMap" '+(unlocked<MAIN?'disabled':'')+'>'+
 (rit?icon('prev')+'Rute utama':unlocked<MAIN?icon('lock')+'Rit Sambungan setelah rute 12':'Rit Sambungan '+icon('next'))+
 '</button><br><button class="sub" id="cancel">Kembali</button>');
 document.querySelectorAll('[data-n],[data-rit]').forEach(b=>b.onclick=()=>{F.play('pick');begin(Number(b.dataset.n??b.dataset.rit))});
 $('bonusMap').onclick=()=>routes(!rit);$('cancel').onclick=close
}
$('routes').onclick=()=>routes();$('map').onclick=()=>state.challenge?jobMenu():routes(state.l.join!==null);
if(Q.mode!=='classic'){
 $('titleView').classList.add('direct');
  $('special').classList.toggle('long',Q.seed.length>9);
 $('edition').textContent=(Q.seed.length>9?'Main':'Main '+labels[Q.mode].toLowerCase())+' · '+Q.seed;
 $('special').setAttribute('aria-label','Main Rute Istimewa, '+labels[Q.mode]+', kode '+Q.seed)
}
$('special').onclick=()=>Q.mode==='classic'?jobMenu():startJob({mode:Q.mode,seed:Q.seed});
$('start').onclick=()=>{
 if(state&&!state.finished)begin(state.l.n,true);
 else begin(draft?last:firstOpen()===N?0:last,false,draft);
 F.play('horn')
};
function begin(n,resume=false,initial=null,challenge=null){
 close();F.cut();cancelDrag();active=true;
 $('playView').classList.toggle('special',!!challenge);
 $('street').style.transform='';$('street').style.willChange='';
 $('titleView').hidden=true;$('playView').hidden=false;$('home').hidden=$('pause').hidden=false;
 if(!resume){
  const l=challenge?I.create(challenge.seed):G.level(n);
  if(!challenge&&!goals.has(n))goals.set(n,G.solve(l,l.init).solution);
  state={l,challenge,poses:l.init.slice(),turns:l.pieces.map((_,i)=>l.init[i]?.r||0),
   selected:challenge?firstConcern(l,l.init):0,phase:0,checkpoint:null,
   history:[],hover:null,hint:null,drag:null,sim:null,blocked:null,preview:null,arrival:null,
   fx:{t:-10000},moves:0,hints:0,fails:0,finished:false,goal:goals.get(n)};
 }
 if(initial)Object.assign(state,initial);
 const s=state,l=s.l;s.hover=null;s.audioScene=null;Q.start(s);
 $('title').textContent=l.title;
 $('map').setAttribute('aria-label',challenge?'Rute Istimewa, kode '+l.seed+'. Pilih atau ulang.':'Pilih rute, '+l.title);
 $('episode').textContent=challenge?labels[challenge.mode]+' · '+l.seed:n<MAIN?'RUTE '+num(n+1)+' / '+MAIN:'RIT '+(n-MAIN+1)+' / 3';
 $('episode').classList.toggle('long',!!challenge&&l.seed.length>9);
 if(challenge)$('episode').innerHTML='<span class="kind">'+labels[challenge.mode]+' · </span>'+l.seed;
 $('right').classList.toggle('rit',l.join!==null);
 $('tray').innerHTML=l.pieces.map((p,i)=>'<button class="ticket" id="p'+i+'" data-id="'+i+'" style="--color:'+A.colors[i]+'"><canvas></canvas><span>'+(challenge?role(l,i):p.name)+'</span><i class="badge">'+(i+1)+'</i><span class="tick"></span></button>').join('');
 if(challenge&&l.pieces.length===5)$('tray').insertAdjacentHTML('beforeend','<div id="coupon"><b></b><small></small></div>');
 $('sequence').innerHTML=l.pieces.map((p,i)=>'<i style="--color:'+A.colors[i]+'">'+(i+1)+'</i>').join('');
 $('manifest').hidden=!challenge;
 $('manifest').innerHTML=challenge?['Kue '+(l.roles[0]+1)+' tegak','Nomor '+(l.roles[1]+1)+' di pintu','Duo '+(l.roles[2]+1)+' dan '+(l.roles[3]+1)+' rapat'].map(t=>'<span>'+icon('alert')+t+'</span>').join(''):'';
 $('paper').setAttribute('aria-label',challenge?'Tiga titipan':'Antrean');
 $('hint').title=challenge?'Satu petunjuk. Bintang gugur untuk percobaan ini (H)':'Bantuan susunan. Bintang gugur untuk percobaan ini (H)';
 popup('');caption();say(message());
 update();A.resize();tickets(true);frame(performance.now(),true);
 A.ready.then(()=>{if(active&&s===state)resize()})
}

function message(){
 const s=state,i=s.selected,j=s.l.join;
 if(s.blocked)return reason(s.blocked);
 if(s.challenge)return jobAdvice(s);
 if(s.phase){
   if(s.poses[j])return 'Sudah naik! Cek urutan turun dari nomor 2, lalu Berangkat.';
   return 'Naikkan '+s.l.pieces[j].name+' lewat pintu. Kursi lain terkunci. Urung untuk kembali.'
 }
 if(!s.moves&&!s.l.n&&i===0)return 'Ketuk lantai untuk Ucup, atau seret nomor 1 ke dekat pintu.';
 if(missing(s)<0){
   if(j!==null)return '1 turun di '+s.l.stop+'. Setelah itu, hanya nomor '+(j+1)+' yang bisa diatur.';
   return 'Cek Jalur sepuasnya! Raih bintang tanpa macet dan Bocoran.'
 }
 if(!s.moves)return s.l.tip;
 if(s.poses[i])return 'Nomor '+(i+1)+' terpilih. Geser di kabin atau ketuk Angkat.';
 if(!s.l.n&&i===1)return 'Taruh Si Jago. Ucup turun dulu, jangan tutup jalannya!';
 return 'Taruh '+s.l.pieces[i].name+' (no. '+(i+1)+'). '+(i===0?'Dekatkan ke pintu kanan.':'Sisakan jalur untuk nomor kecil.')
}
function resize(){
 if(!active)return;
 state.hover=null;A.resize();tickets(true);A.paint(state,performance.now())
}
function tickets(force=false){
 state.l.pieces.forEach((p,i)=>{
   const tile=$('p'+i).querySelector('canvas');
   if(force||tile.dataset.dir!==String(state.turns[i]))A.ticket(tile,p,state.turns[i])
 })
}
window.addEventListener('resize',()=>{cancelDrag();resize()});
new ResizeObserver(()=>{if(active)resize()}).observe(board);
function update(store=true){
 const s=state,review=s.preview,sim=s.sim,busy=!!sim,i=s.selected,j=s.l.join;
 const [start,end]=bounds(s),count=s.poses.slice(start,end).filter(Boolean).length,len=end-start;
 const current=review?.item,focus=sim?.i??current?.i;
 // Siapkan dua ruas jalan ketika kabin penuh sehingga rem pertama tidak menunggu raster latar.
 if(!busy)$('street').style.willChange=count===len&&!s.finished?'transform':'';
 const issue=review?current.ok?null:current:sim?.phase==='stuck'?sim.fail:s.blocked;
 if(store&&!busy&&!review)save();
 if(!busy)$('closeUp').hidden=true;
 const needed=s.challenge?I.status(s.l,s.poses):null;
 const completed=needed?.filter(Boolean).length||0;
 if(needed){
   const before=s.need?.filter(Boolean).length??completed;
   if(!busy&&!review&&completed>before&&!s.undoing){
     F.play('stamp',completed);
     if(completed===3)Q.moment(s,'trick','Tiga titipan beres!')
   }
   s.need=needed;
   for(const [q,el] of [...$('manifest').children].entries()){
     el.classList.toggle('done',needed[q]);
     el.querySelector('use').setAttribute('href',needed[q]?'#i-ok':'#i-alert')
   }
 }
 s.undoing=false;
 const section=s.finished?'hasil':issue?'mampet':busy?'jalan':review?'cek':'tata';
 if(s.audioScene!==section+completed){F.scene(section,completed,!!s.challenge);s.audioScene=section+completed}
 reaction(s.finished?2:issue?1:0);
 $('playView').classList.toggle('review',!!review);$('playView').classList.toggle('problem',!!issue);
 s.l.pieces.forEach((p,k)=>{
   const el=$('p'+k),on=!!s.poses[k],sel=i===k&&!busy&&!review;
   const future=!s.phase&&k===j,locked=!!s.phase&&k>0&&k!==j;
   const exited=k<start||issue?.reason!=='need'&&focus!==undefined&&k<focus;
   const obstacle=issue?.blockers?.includes(k);
   const task=s.challenge?request(s.l,k):-1,pending=task>=0&&!needed[task];
   el.classList.toggle('pending',pending);
   const mark=obstacle?'close':future?'clock':exited?'ok':locked?'lock':pending?'alert':on?'ok':'';
   el.classList.toggle('aboard',on);el.classList.toggle('selected',sel);
   el.classList.toggle('blocked',!busy&&(!!obstacle||issue?.stuck===k||issue?.i===k));
   el.classList.toggle('focused',focus===k);el.classList.toggle('future',future);
   el.classList.toggle('locked',locked);el.classList.toggle('exited',exited);
   el.classList.toggle('passed',!!(s.blocked&&!review&&k<s.blocked.stuck&&!['hint','need'].includes(s.blocked.reason)));
   el.disabled=busy||(!review&&!editable(s,k))||!!(review&&!review.items.some(v=>v.i===k)&&!obstacle);
   el.setAttribute('aria-pressed',String(sel||k===focus));
   el.setAttribute('aria-label','Nomor '+(k+1)+', '+p.items.map(v=>G.names[v]).join(' dan ')+
     (task<0?'':', '+I.instructions(s.l)[task]+(pending?' Belum pas':' Sudah pas'))+
     (future?', naik di halte':exited?', sudah turun':locked?', kursi terkunci':on?', sudah naik':''));
   const tick=el.lastElementChild;
   if(tick.dataset.icon!==mark){tick.innerHTML=mark?icon(mark):'';tick.dataset.icon=mark}
   tick.hidden=!mark
 });
 $('paper').classList.toggle('exam',!!review);
 $('trayLabel').textContent=review?'Cek #'+(current.i+1):needed?completed+'/3 pas':j===null?'Antrean':s.phase?'Di '+s.l.stop:'#'+(j+1)+' nanti';
 $('load').classList.toggle('safe',!!review);
 $('load').classList.toggle('over',!!needed&&(s.moves>s.l.minimum||!!s.hints||!!s.fails));
 if(needed&&!busy&&!review){
   const over=$('load').classList.contains('over');
   const badge=$('load'),progress=s.moves+'/'+s.l.minimum+' langkah';
   badge.innerHTML=over?progress:icon('star')+progress;
   badge.setAttribute('aria-label',s.moves+' langkah, minimum '+s.l.minimum+(over?'. Coba lagi untuk bintang.':'. Masih bisa meraih bintang.'));
   const coupon=$('coupon');
   if(coupon){
     const ready=completed===3&&!over;
     coupon.className=ready?'stamped':over?'spent':'';
     coupon.firstElementChild.innerHTML=icon('star')+(ready?'3 titipan pas!':over?'Rit santai':'Pas '+s.l.minimum+' langkah');
     coupon.lastElementChild.innerHTML=ready?'Target bintang<br>'+s.l.minimum+' langkah':over?'Tetap bisa<br>sampai!':'Tanpa macet<br>atau Bocoran'
   }
 }
 const cake=s.challenge?s.l.roles[0]:-1,at=s.poses[cake];
 $('turn').classList.toggle('suggest',!!(at&&!busy&&!review&&!s.hint&&!needed[0]&&i===cake&&target(i,at.x,at.y,(at.r+1)%4).ok));
 $('load').title=needed?'Langkah terpakai / minimum. Bintang jika pas tanpa macet dan Bocoran.':'Jumlah penumpang naik';
 for(const id of ['take','turn'])$(id).classList.toggle('prompt',s.prompt===id&&!review&&!busy);
 if(review||busy||!needed){
   $('load').removeAttribute('aria-label');
   if(review)$('load').innerHTML=icon('star')+' Cek gratis';
   else $('load').textContent=busy?(issue?.reason==='need'?'Belum pas':'Turun '+(sim.i+1)+' / '+end):count+' / '+len+' naik'
 }
 $('tools').hidden=!!review;$('reviewNav').hidden=!review;
 $('check').disabled=busy;$('check').setAttribute('aria-pressed',String(!!review));
 $('check').lastElementChild.textContent=review?'Tata lagi':'Cek Jalur';
 $('check').querySelector('use').setAttribute('href',review?'#i-close':'#i-route');
 $('turn').disabled=busy||s.l.pieces[i].items.length===1;
 $('take').disabled=busy||!s.poses[i];$('undo').disabled=busy||!s.history.length;
 $('hint').disabled=busy;$('map').disabled=busy;$('help').disabled=busy;
 $('go').className='action '+(busy?'':review&&issue?'amend':count===len&&(!needed||completed===3)?'ready':'waiting');
 const fixId=issue?repairId(s,issue):current?.i;
 $('go').firstElementChild.textContent=busy?'Lewati':review&&issue?
    s.phase&&fixId!==j?'Ubah kursi':(issue.reason==='tall'?'Putar ':'Geser ')+(fixId+1):
    j!==null&&!s.phase?'Ke halte':'Berangkat';
 if(review){
   $('prevStep').disabled=review.index===0;
   $('nextStep').disabled=review.index+1>=review.items.length
 }
 for(const [k,el] of [...$('sequence').children].entries()){
   el.className=k<start||issue?.reason!=='need'&&k<focus?'gone':k===focus?'active':k===j&&!s.phase?'later':'';
 }
 tickets()
}
function snapshot(){
 const s=state;
 return {poses:s.poses.slice(),turns:s.turns.slice(),selected:s.selected,moves:s.moves,phase:s.phase,checkpoint:s.checkpoint}
}
function remember(){
 const s=state;
 if(s.reported)Q.start(s);
 s.history.push(snapshot());
 if(s.history.length>130)s.history.splice(s.phase&&s.history[0]===s.checkpoint?1:0,1);
 s.moves++
}
function clear(){
 const s=state;
 s.blocked=null;s.hint=null;s.prompt=null;s.hover=null;s.preview=null;s.arrival=null;s.refused=null;
 popup('');caption()
}
function undo(){
 const s=state;if(!s.history.length||s.sim)return;
 clear();s.undoing=true;Object.assign(s,s.history.pop());F.cut();F.play('undo');say(message());update()
}
function beforeStop(){
 const s=state;
 if(!s.phase||!s.checkpoint)return;
 const snap=s.checkpoint;
 clear();
 const index=s.history.findLastIndex(h=>h.phase===0);
 s.history.length=Math.max(0,index);
 Object.assign(s,snap);
 F.cut();F.play('undo');say('Kembali sebelum halte. Atur kursi untuk menyisakan jalan masuk.');update()
}
function choose(i,quiet=false){
 const s=state;
 if(s.sim||!s.l.pieces[i])return;
 if(!editable(s,i)){
   error(s.phase?'Kursi terkunci. Pilih Jeda lalu Sebelum halte untuk kembali.':'Nomor '+(i+1)+' baru naik di '+s.l.stop+'.');return
 }
 if(i!==s.selected||s.preview)clear();
 s.selected=i;s.hover=null;s.refused=null;if(!quiet)F.play('pick',i);
 if(!s.hint)say(message());update()
}
function lift(){
 const s=state,i=s.selected;if(!s.poses[i]||s.sim||!editable(s,i))return;
 remember();clear();s.poses[i]=null;F.play('undo');say(message());update()
}
function error(msg){F.play('no');say(msg);reaction(1)}
function target(i,x,y,r=state.turns[i]){
 const s=state,p=G.clamp(s.l,i,{x:Math.round(x),y:Math.round(y),r});
 const hits=G.impacts(s.l,i,p,G.occupied(s.l,s.poses,i));
 if(!hits.length&&s.phase){
   const entry=G.boarding(s.l,s.poses,p);
   return {p,ok:entry.ok,hits:entry.hits,entry}
 }
 return {p,ok:!hits.length,hits}
}
function place(i,obj,rotating=false){
 const s=state;
 if(s.sim||!editable(s,i))return;
 if(!obj?.ok){
   s.refused={...obj,i,until:performance.now()+1150};
   error(obj?.entry?'Kosong, tapi jalur masuk tertutup. Dekatkan ke pintu atau Urung.':
     obj?.hits?.some(h=>h.id===-2)?'Tersangkut rumah roda. Cari petak lain.':
     'Petak silang sudah terisi. Geser atau putar bawaannya.');return
 }
 if(G.same(s.poses[i],obj.p)){choose(i);return}
 const from=s.poses[i],fresh=!from;remember();clear();
 s.poses[i]=obj.p;s.turns[i]=obj.p.r;s.refused=null;
 s.fx={i,t:performance.now(),pos:obj.p,from,rotating,fresh};
 F.play(rotating?'turn':fresh?'land':s.l.pieces[i].items.length>1?'package':'seat',i);
 if(s.phase&&fresh&&obj.entry&&!A.reduced)s.arrival={i,t:performance.now(),points:obj.entry.points};
 const next=missing(s);
 s.selected=fresh&&next>=0?next:i;
 say(message());update()
}
function rotate(){
 const s=state,i=s.selected;
 if(s.sim||!editable(s,i)||s.l.pieces[i].items.length===1)return;
 const p=s.poses[i],r=(s.turns[i]+1)%4;
 if(p)place(i,target(i,p.x,p.y,r),true);
 else{
  const old=s.hover;
  remember();clear();s.turns[i]=r;
  if(old)s.hover=target(i,old.p.x,old.p.y,r);
  F.play('turn');say('Sudah diputar. Taruh nomor '+(i+1)+' di lantai.');update()
 }
}
function hint(){
 const s=state,l=s.l;if(s.sim||s.preview)return;
 clear();
 if(s.challenge){jobHint(s);return}
 const goal=G.solve(l,s.poses,5000,s.phase).solution;
 if(missing(s)<0&&(goal||((l.join===null||s.phase)&&G.simulate(l,s.poses,s.phase).stuck<0))){
   say('Jalurnya sudah pas. Yuk, berangkat!');F.play('coin');update();return
 }
 s.hints++;
 if(s.phase&&!goal){
   const fixed=s.poses.slice();fixed[l.join]=null;
   const alt=G.solve(l,fixed,5000,1).solution;
   if(!alt){
     beforeStop();say('Tak ada jalan untuk rombongan baru. Susun dulu, lalu coba Bocoran lagi.');return
   }
   showHint(alt,l.join);return
 }
 const aim=goal||s.goal;
 let i=bounds(s)[1]-1;
 while(i>=0&&G.same(aim[i],s.poses[i]))i--;
 if(i>=0)showHint(aim,i)
}
function showHint(aim,i){
 const s=state,l=s.l,p=aim[i],occ=G.occupied(l,s.poses,i);
 const block=G.cells(l,i,p).map(([x,y])=>occ[x+y*G.W]).find(k=>k>=0);
 if(block!==undefined){
  s.selected=block;s.blocked={stuck:block,blockers:[],reason:'hint'};
  say('Angkat nomor '+(block+1)+' dulu, lalu ketuk Bocoran lagi.')
 }else{
  s.selected=i;
  if(!s.poses[i])s.turns[i]=p.r;
  s.hint={i,p};say('Ketuk tanda hijau untuk menaruh nomor '+(i+1)+' di sana. Arah sudah pas!')
 }
 F.play('coin');update()
}
// Rombongan yang sedang dipegang tidak boleh diubah oleh jari atau perangkat kedua.
for(const [name,action] of Object.entries({take:lift,turn:rotate,undo,hint})){
 $(name).onclick=()=>{if(!state?.drag)action()}
}

function repairId(s,f){
 const i=f.stuck??f.i;
 if(f.reason==='post'||f.reason==='tall')return i;
 return s.phase&&f.blockers.includes(s.l.join)?s.l.join:f.blockers[0]??i
}
function reason(f){
 const id='Nomor '+((f.stuck??f.i)+1);
 if(f.reason==='need')return I.instructions(state.l)[f.task];
 if(f.reason==='hint')return 'Angkat '+id.toLowerCase()+' lalu coba Bocoran lagi.';
 if(f.reason==='tall')return id+' terlalu tinggi. Putar agar muat di pintu dua petak.';
 if(f.reason==='post')return id+' terhalang '+(f.blockers.length?'no. '+f.blockers.map(k=>k+1).join(', ')+' dan ':'')+'rumah roda. Geser atau putar.';
 if(f.reason==='entry')return 'Tak ada jalur masuk. Urung untuk mengatur ulang.';
 if(f.reason==='missing')return id+' belum naik.';
 const ids=f.blockers.map(i=>i+1).join(' dan ');
 if(state.phase&&f.blockers.includes(state.l.join))return id+' terhalang no. '+ids+'. Geser penumpang baru!';
 if(state.phase)return id+' terhalang no. '+ids+'. Pilih Jeda lalu Sebelum halte.';
 if(f.blockers.length>1)return id+' terhalang '+f.blockers.map(k=>state.l.pieces[k].name+' ('+(k+1)+')').join(' dan ')+'.';
 return id+' terhalang '+state.l.pieces[f.blockers[0]].name+' ('+ids+'). Geser yang bersilang!'
}
function check(lastOnly=false){
 const s=state;
 if(s.sim||s.drag)return;
 if(s.preview){exitReview();F.play('undo');return}
 const k=missing(s);
 if(k>=0){choose(k,true);error('Nomor '+(k+1)+' belum naik. Lengkapi dulu untuk Cek Jalur.');return}
 const report=G.simulate(s.l,s.poses,s.phase);
 if(!report.checks.length){error(reason(report));return}
 s.hover=null;s.arrival=null;s.refused=null;
 s.preview={items:report.checks};
 peek(lastOnly===true?report.checks.length-1:0)
}
function peek(index){
 const s=state,v=s.preview;
 if(!v||!v.items[index])return;
 v.index=index;v.item=v.items[index];v.t=performance.now();
 popup('');caption();const step=v.item,n=step.i+1;
 if(!step.ok)say(reason(step));
 else if(s.l.join!==null&&!s.phase)say('Nomor 1 bisa turun. Siapkan jalur masuk untuk nomor '+(s.l.join+1)+'.');
 else if(index+1<v.items.length)say('Nomor '+n+' bisa turun. Ketuk panah kanan untuk cek nomor '+(n+1)+'.');
 else if(s.challenge&&s.need.includes(false))say('Jalur lancar. '+I.instructions(s.l)[s.need.indexOf(false)]);
 else say('Nomor '+n+' bisa turun. Jalur lancar sampai tujuan!');
 F.play(step.ok?'pick':'no',step.i);update(false)
}
function exitReview(){
 state.preview=null;say(message());update(false)
}
function fix(){
 const s=state,item=s.preview.item;
 const i=repairId(s,item);
 if(s.phase&&i!==s.l.join){beforeStop();return}
 exitReview();choose(i);
 if(item.reason==='tall')rotate();
 else say('Nomor '+(i+1)+' terpilih. Ketuk petak baru atau seret untuk menggeser.')
}
$('check').onclick=check;
$('prevStep').onclick=()=>peek(state.preview.index-1);
$('nextStep').onclick=()=>peek(state.preview.index+1);
$('againStep').onclick=()=>peek(state.preview.index);

function cancelDrag(){
 if(state)state.drag=null;
 $('carry').hidden=true;$('liftLabel').hidden=true
}
function press(e){
 if(!active||state.sim||state.drag||$('modal').open||e.button!==0||!e.isPrimary)return;
 const s=state,from=e.target.closest('.ticket');
 if(!from&&e.target!==board)return;
 e.preventDefault();
 const {x,y}=A.coords(e.clientX,e.clientY);
 const inside=x>=0&&x<G.W&&y>=0&&y<G.H;
 if(!from&&!inside){
   if(y<0&&x>0&&x<4){F.play('horn');popup('TIN TIN!')}
   else if(x>=4&&y>1&&y<3)say('Pintu dua petak. Saat turun, rombongan bergeser tanpa berputar.');
   return
 }
 const ix=Math.floor(x),iy=Math.floor(y);
 let on=inside?G.occupied(s.l,s.poses)[ix+iy*G.W]:-1;
 if(s.preview){
   if(on>=0&&on<s.preview.item.i)on=-1;
   if(from){
     const k=s.preview.items.findIndex(step=>step.i===+from.dataset.id);
     if(k>=0){peek(k);return}
     if(!s.preview.item.blockers.includes(+from.dataset.id))return
   }
   if(!from&&on<0){exitReview();return}
   exitReview()
 }
 const h=s.hint,hit=h&&inside&&G.cells(s.l,h.i,h.p).some(([a,b])=>a===ix&&b===iy);
 if(on===-2&&!from){error('Rumah roda tak bisa digeser. Pilih petak lain.');return}
 const i=from?+from.dataset.id:hit?h.i:on>=0?on:s.selected;
 if(!editable(s,i)){choose(i);return}
 const grabbed=!from&&on>=0;
 if(from||grabbed)choose(i);
 const p=s.poses[i];
 s.drag={id:e.pointerId,i,from:!!from,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',grabbed,
   dx:grabbed?ix-p.x:0,dy:grabbed?iy-p.y:0,hit:hit?h:null};
 s.hover=null;s.refused=null;s.arrival=null;
 try{(from||board).setPointerCapture(e.pointerId)}catch{}
}
function move(e){
 if(!active||state.sim||state.preview||$('modal').open)return;
 const s=state,d=s.drag,{x,y}=A.coords(e.clientX,e.clientY);
 const inside=x>=0&&y>=0&&x<G.W&&y<G.H;
 if(!d){
  if(e.pointerType==='mouse'&&inside&&e.target===board){
   const k=G.occupied(s.l,s.poses)[Math.floor(x)+Math.floor(y)*G.W];
   s.hover=k===-1?target(s.selected,Math.floor(x),Math.floor(y)):null
  }else s.hover=null;
  return
 }
 if(d.id!==e.pointerId)return;
 if(!d.moving&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
 if(!d.moving){d.moving=true;F.play('pick',d.i)}
 d.cx=x-.5-d.dx;d.cy=y-.5-d.dy;d.screenX=e.clientX;d.screenY=e.clientY;
 // Histeresis kecil di batas sel. Jari tetap menunjuk petak, gambar diangkat.
 const snap=(v,prev)=>d.touch&&prev!==undefined&&Math.abs(prev-v)<.565?prev:Math.round(v);
 const sx=snap(d.cx,d.sx0),sy=snap(d.cy,d.sy0);
 if(x<-.14||y<-.14||x>=4.14||y>=5.14){d.target=null;d.sx0=d.sy0=undefined;return}
 if(sx!==d.sx0||sy!==d.sy0||!d.target){d.target=target(d.i,sx,sy);d.sx0=sx;d.sy0=sy}
}
function release(e){
 if(!active||state.drag?.id!==e.pointerId)return;
 const s=state,d=s.drag;
 if(e.type==='pointercancel'||e.type==='lostpointercapture'){cancelDrag();return}
 move(e);cancelDrag();
 if(d.moving){
   if(d.target)place(d.i,d.target);
   else if(d.grabbed&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#paper'))lift();
   else if(d.from)say('Seret ke lantai kayu atau ketuk petak tujuan.')
 }else if(d.hit&&!d.from){
   const p=d.hit.p;place(d.i,target(d.i,p.x,p.y,p.r))
 }else if(!d.from&&!d.grabbed){
   const {x,y}=A.coords(d.x,d.y);
   place(d.i,target(d.i,Math.floor(x),Math.floor(y)))
 }
}
document.addEventListener('pointerdown',press);
document.addEventListener('pointermove',move,{passive:true});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,release);
$('tray').addEventListener('click',e=>{
 const t=e.target.closest('.ticket');if(!t||e.detail!==0||state?.drag)return;
 const i=+t.dataset.id;
 if(state.preview){
   const k=state.preview.items.findIndex(v=>v.i===i);if(k>=0)peek(k);else fix()
 }else choose(i)
});
// Beberapa wadah sematan hanya melaporkan kehilangan fokus saat pemain pindah tab.
window.addEventListener('blur',()=>{cancelDrag();if(active&&state.sim)pause()});

function go(){
 const s=state;
 if(s.drag)return;
 if(s.sim){endRide(true);return}
 if(s.preview&&!s.preview.item.ok){fix();return}
 const k=missing(s);
 if(k>=0){choose(k,true);error('Nomor '+(k+1)+' belum naik! Taruh di lantai dulu.');return}
 clear();s.refused=null;F.cut();
 if(s.reported)Q.start(s);
 if(s.challenge&&s.need.includes(false)){
   const task=s.need.indexOf(false),i=s.l.roles[task],p=s.poses[i];
   const fail={stuck:i,task,reason:'need',points:[],blockers:[],hits:[],checks:[]};
   s.sim={i,index:0,phase:'stuck',u:0,fail,path:[p],t:performance.now()};
   popup(['LILIN MIRING!','KEJAUHAN!','EH, TUNGGU!'][task],910);
   F.play('brake');F.play('no');say(reason(fail));update();return
 }
 const fail=G.simulate(s.l,s.poses,s.phase);
 if(!fail.checks.length){error(reason(fail));return}
 s.sim={i:fail.checks[0].i,index:0,phase:'drive',u:0,fail,t:performance.now()};
 $('street').style.willChange='transform';
 popup('GAS!',540);say('Pegangan, Bang! Kita berangkat.');F.play('horn');F.play('motor');update()
}
$('go').onclick=go;
function travel(now){
 const s=state,v=s.sim;
 const len=(v.phase==='drive'?v.index===0?770:465:v.phase==='stuck'?1080:Math.min(1330,305+v.path.length*104))*(A.reduced?.65:1);
 v.u=Math.max(0,Math.min(1,(now-v.t)/len));
 if(v.phase==='drive'&&!A.reduced){
   const t=(1-Math.cos(v.u*Math.PI))*.5;
   $('street').style.transform='translate3d(0,'+Math.round((t%1)*innerHeight)+'px,0)'
 }
 if(v.phase==='drive'&&v.u>.71&&!v.door){v.door=true;F.play('door',v.i)}
 if(v.phase==='walk'&&v.u>.24&&!v.stepping){v.stepping=true;F.play('step',v.i)}
 if(v.u<1)return;
 if(v.phase==='drive'){
   F.play('brake');
   const step=v.fail.checks[v.index];
   v.path=step.points;
   if(!step.ok){
     if(!s.fails||s.challenge)F.speak('macet');
     v.phase='stuck';reaction(1);F.play('no');popup('NYANGKUT!',830);
     caption('“Waduh, nggak bisa turun!”',1280);say(reason(v.fail));
     // Selagi kamera mengerem, pertahankan tiket perjalanan. Tanda geser baru aktif di endRide.
     F.scene('mampet',s.need?.filter(Boolean).length||0,!!s.challenge);s.audioScene=null;
     $('playView').classList.add('problem')
   }else{
     v.phase='walk';v.stepping=false;
     if(v.index===0&&!s.phase){F.speak('kiri');popup('KIRI, BANG!',620)}
     else popup(['HOP!','MISI, BANG!','HUP!','PERMISI!','HAP!'][v.i-1],420);
     const stop=haltName(s.l,v.i);
     say('Halte '+(v.i+1)+' · '+stop+'. '+s.l.pieces[v.i].name+' turun!')
   }
 }else if(v.phase==='walk'){
   F.play('coin',v.i);
   if(v.index===0&&v.fail.stuck<0&&!v.fail.transfer)Q.moment(s,'near','Pintu lega!');
   if(++v.index>=v.fail.checks.length){endRide();return}
   v.i=v.fail.checks[v.index].i;v.phase='drive';v.door=false;F.play('motor');update()
 }else{endRide();return}
 v.t=now;v.u=0
}
function endRide(skip=false){
 const s=state;if(!s.sim)return;
 const f=s.sim.fail;
 if(skip)F.cut();
 s.sim=null;popup('');caption();$('street').style.transform='';$('street').style.willChange='';
 if(f.stuck>=0){
   s.blocked=f;s.selected=s.phase?s.l.join:f.stuck;s.fails++;
   say(reason(f));if(skip)F.play('no');update();
   if(s.challenge)jobFail(s,f);
   else{
     Q.moment(s,'oops','Nomor '+(f.stuck+1)+' macet!');
     Q.finish(s,false,0,'Nyangkut, Bang!','Nomor '+(f.stuck+1)+' masih cari jalan pulang.')
   }
   return
 }
 if(f.transfer){
   Q.moment(s,'near','Ganti penumpang!');
   const prev=snapshot();
   s.checkpoint=prev;s.history.push(prev);s.phase=1;s.poses[0]=null;
   s.selected=s.l.join;
   say(message());popup(s.l.stop+'!',640);F.play('coin',2);update();return
 }
 s.finished=true;F.play('win');F.speak('makasih');
 if(s.challenge){update(false);jobWin(s);return}
 const n=s.l.n,terminal=n===MAIN-1,final=n===N-1,perfect=!s.hints&&!s.fails;
 if(perfect)Q.moment(s,'trick','Jalur mulus!');
 else if(s.fails)Q.moment(s,'trick','Macet terurai!');
 Q.finish(s,true,perfect?1000:Math.max(100,900-80*s.fails-60*s.hints),'Semua sampai!',sayings[n]);
 wins[n]=Math.max(wins[n],perfect?2:1);last=final?0:n+1;update();
 const label=final?'Tamat · 15 rute':terminal?'Tamat · 12 rute utama':n<MAIN?num(n+1)+' / '+MAIN+' · '+s.l.title:'Rit Sambungan '+(n-MAIN+1)+' · '+s.l.title;
 const summary=final||terminal?wins.filter(x=>x===2).length+' rute tanpa macet dan bocoran':s.moves+' langkah · '+s.hints+' bocoran · '+s.fails+' macet';
 open('win','<img class="medal" src="assets/bang-2.webp" alt="">'+
 '<span class="label">'+label+'</span><h2 id="heading">'+(final?'Raja Sambungan!':terminal?'Juragan angkot!':'Semua sampai!')+'</h2>'+
 '<p>“'+sayings[n]+'”</p><p class="keys">'+summary+'</p>'+
 '<div class="starNote'+(perfect?'':' missed')+'">'+(perfect?icon('star')+'Bintang rute ini!':wins[n]===2?icon('star')+'Bintang terbaik tersimpan':'Coba tanpa macet dan Bocoran')+'</div>'+
 (terminal?'<button id="sambung" class="action">Rit Sambungan '+icon('go')+'</button>':'')+
 '<button id="next" class="'+(terminal?'secondary':'action')+'">'+(final||terminal?'Main dari awal':'Rute berikutnya')+icon('go')+'</button>'+
 '<div class="alt"><button id="reviewResult" class="sub">'+icon('eye')+'Lihat susunan</button>'+
 '<button id="replay" class="sub">'+icon('undo')+'Ulang rute</button></div>',()=>{
   F.endLine();s.finished=false;s.audioScene=null;F.scene('tata');say('Ini susunan terakhir. Cek Jalur atau Berangkat untuk melihatnya lagi.')
 });
 const startNext=i=>{begin(i);F.play('horn')};
 if(terminal)$('sambung').onclick=()=>startNext(MAIN);
 $('next').onclick=()=>startNext(final||terminal?0:n+1);
 $('reviewResult').onclick=()=>{close();check()};
 $('replay').onclick=()=>begin(n)
}
function frame(now,fresh=false){
 if(!active)return;
 if(fresh)cancelAnimationFrame(anim);
 anim=requestAnimationFrame(t=>frame(t));
 if($('modal').open||document.hidden)return;
 const moving=state.drag||state.sim||state.arrival||now-state.fx.t<510||state.preview&&now-state.preview.t<1700;
 if(!fresh&&now-past<(moving?12:A.reduced?84:31))return;
 past=now;
 if(now>popEnd)$('pop').hidden=true;
 if(now>murmurEnd)$('murmur').hidden=true;
 if(now>state.refused?.until)state.refused=null;
 if(state.arrival&&now-state.arrival.t>=510)state.arrival=null;
 if(state.sim)travel(now);
 if(!$('modal').open)A.paint(state,now)
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if($('modal').open){
    if(k==='p'&&$('modal').dataset.view==='pause'){e.preventDefault();$('resume').click()}
    return
 }
 if(!active){
   if(k==='enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$(Q.mode==='classic'?'start':'special').click()}
   return
 }
 const s=state,i=s.selected;
 if(k==='escape'){
   if(s.drag)cancelDrag();else if(s.preview)exitReview();else home();
   return
 }
 if(k==='p'){e.preventDefault();pause();return}
 if(s.drag)return;
 if(k==='enter'&&document.activeElement.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return;
 if(s.sim){if(k==='enter'){e.preventDefault();if(!e.repeat)go()}return}
 if(k==='c'){e.preventDefault();board.focus({preventScroll:true});check();return}
 if(s.preview){
   const n=s.preview.index;
   if(k==='arrowright'||k==='arrowdown')peek(n+1);
   if(k==='arrowleft'||k==='arrowup')peek(n-1);
   if(k===' '&&document.activeElement===board)peek(n);
   if(k==='enter'){e.preventDefault();if(!e.repeat)go()}
   if(k>='1'&&k<='6'&&k.length===1)peek(s.preview.items.findIndex(v=>v.i===+k-1));
   return
 }
 if(k>='1'&&k<='6'&&k.length===1){choose(+k-1);board.focus({preventScroll:true});return}
 const dirs={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]};
 if(dirs[k]){
  e.preventDefault();board.focus({preventScroll:true});
  const a=s.hover?.p||s.poses[i]||{x:1,y:2},[dx,dy]=dirs[k];
  s.hint=null;s.refused=null;s.hover=target(i,a.x+dx,a.y+dy);return
 }
 if(k==='enter'){
  e.preventDefault();
  if(s.hint){const {i,p}=s.hint;place(i,target(i,p.x,p.y,p.r))}
  else if(s.hover)place(i,s.hover);
  else if(s.prompt==='turn')rotate();
  else if(s.prompt==='take')lift();
  else if(missing(s)<0)go();
  else{s.hover=target(i,1,2);board.focus({preventScroll:true})}
  return
 }
 const commands={r:rotate,z:undo,h:hint,delete:lift,backspace:lift};
 if(Object.hasOwn(commands,k)){e.preventDefault();board.focus({preventScroll:true});commands[k]()}
});
for(let i=0;i<17;i++){
 const node=document.createElement('i');
 node.style.cssText='width:'+(5+i%5*2)+'px;height:'+(2+i%4*2)+'px;left:'+(8+i*37%102)+'%;bottom:'+(1+i*5%19)+'%;animation-delay:-'+(i*.61)+'s';
 $('dust').appendChild(node)
}
restore();home();Q.ready(()=>active?state:null)
})();
