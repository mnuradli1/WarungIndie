import {Duel,rounds,moves,late,sweet,callAt,validPhrase,bossDrill,report,descriptions,motif} from './duel.mjs';
import {Mix} from './sound.mjs';
import {render,ready,primer} from './scene.mjs';
import {Tanding,readChallenge,phaseNames,missText,statusOf,stageAt,skippedDecision} from './tanding.mjs';
import {bridge,reportMatch,replay} from './portal.mjs';
import {drawLogo} from './logo.mjs';

const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-move]')];
const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
const read=key=>{try{return localStorage.getItem('silat.'+key)}catch{return null}};
const save=(key,val)=>{try{localStorage.setItem('silat.'+key,val)}catch{}};
const mix=new Mix(read('muted')==='1');
const search=location.href==='about:srcdoc'?new URL(document.baseURI).search:location.search;
const config=readChallenge(search);
const send=bridge(mix);
let session={mode:'classic',seed:''},plan=null;
const localSeed=()=>Math.floor(Math.random()*36**6).toString(36).padStart(6,'0').toUpperCase();
let record=Math.max(0,parseInt(read('record'),10)||0);
const fmt=n=>n.toLocaleString('id-ID');
let state='home',mode='home',duel,tail=0,elapsed=0,raf=0,resuming=0;
let swipe=null,loading=false,hudKey='',frozen=null;
let stored,choice=bossDrill,pace=1;
try{
  const previous=JSON.parse(read('latihan'));
  if(validPhrase(previous))stored=previous
}catch{}
const game=$('game'),canvas=$('scene');
game.dataset.look=config.look;
window.ggDrawReplay=(ctx,w,h)=>replay(ctx,w,h,duel,canvas,mode);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const open=(id,show)=>$(id).hidden=!show;
const label=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const count=s=>Math.round(s*1000);
const isDrill=()=>state!=='home'&&!!duel?.practice;
function soundIcon(){
  $('audio').innerHTML=icon(mix.muted?'silent':'sound');
  $('audio').setAttribute('aria-label',mix.muted?'Nyalakan suara':'Matikan suara')
}
function measure(){
  if(!duel||state==='home')return;
  const bounds=$('chapter').parentElement.getBoundingClientRect();
  duel.hudHeight=bounds.bottom+3
}
function remember(){
  if(duel.premium||duel.practice||!duel.failure)return;
  stored=duel.failure;save('latihan',JSON.stringify(stored))
}
function updateHud(){
  if(duel.premium){matchHud();return}
  const n=duel.active,r=rounds[duel.wave],practice=duel.practice,old=duel.last;
  const listening=duel.wave===2?callAt(duel):null;
  const premature=!!duel.current?.early;
  const key=[duel.wave,duel.index,duel.score,duel.balls,n?.move,n?.input,duel.t<2,duel.end,
    listening?.index,premature,duel.hideMoves,old?.delta].join('/');
  if(hudKey===key)return;
  hudKey=key;
  $('hud').classList.toggle('training',!!practice);
  $('hud').classList.toggle('boss',duel.wave===2);
  label('scoreLabel',practice?'Benar':'Skor');
  label('score',practice?(duel.clean+'/'+duel.notes.length):fmt(duel.score));
  const title=practice?'Latihan '+Math.round(duel.speed*100)+'%':duel.wave===2?'Bos':('Babak '+(duel.wave+1)+'/3');
  label('chapter',title+' • '+r.name);
  label('combo',!practice&&duel.combo>1?duel.combo+'× kombo':'');
  if($('steps').children.length!==duel.notes.length)$('steps').innerHTML='<i></i>'.repeat(duel.notes.length);
  duel.notes.forEach((note,i)=>{
    const el=$('steps').children[i],c=note.result?(note.result==='miss'?'bad':'good'):(note===n?'live':'');
    if(el.className!==c)el.className=c
  });
  [...$('balls').children].forEach((el,i)=>el.classList.toggle('empty',i>=duel.balls));
  buttons.forEach((b,i)=>{
    const c=!n?'':n.input===i?(n.move===i?'set':'wrong'):n.input==null&&n.move===i&&!duel.hideMoves?'on':'';
    if(b.className!==c)b.className=c;
    b.setAttribute('aria-pressed',String(n?.input===i))
  });
  open('fix',!practice&&!!duel.failure&&!duel.end);
  let hint=touch?'Geser kiri / kanan atau ketuk untuk tangkis':'A / D untuk mengelak   •   Spasi untuk tangkis';
  if(duel.t<2)hint=['Antar bakso ke RT 11  •  Lewati 3 pesilat','Bahu naik? Awasi sikunya!','Dengar dan balas   •   Amati tiga tanda'][duel.wave];
  else if(duel.wave!==0||duel.index>1)hint='Tekan di zona emas untuk Sempurna';
  if(practice)hint='Latihan   •   Skor dan bakso tetap aman';
  if(listening)hint=['Perhatikan urutannya, jangan tekan dulu','Masih sama. Ingat jedanya!','Dua jurus terakhir bertukar!'][listening.part];
  if(n && !duel.hideMoves && !duel.wave && duel.index<3)hint=moves[n.move].threat+'   •   '+moves[n.move].gesture+' atau '+moves[n.move].key;
  if(premature)hint=n?'Coba lagi, sekarang!':'Terlalu cepat   •   Tunggu cincin muncul';
  if(n?.input!=null)hint=n.input===n.move?'Siap membalas!':'Seharusnya '+moves[n.move].name;
  else if(!n&&old&&!listening&&!premature){
    if(old.result==='perfect')hint=(old.heal?'Bakso kembali!':'Hap! Aman, Bang!')+'   •   '+duel.perfects+' Sempurna';
    else if(old.result==='miss')hint=(practice?'Ulangi nanti':'Aduh, baksonya!')+'   •   '+moves[old.move].threat+' = '+moves[old.move].name;
  }
  if(!duel.current&&duel.balls>0)hint=practice?'Latihan selesai':duel.wave===2?'Yang penting baksonya selamat!':'Lewat dulu, kuahnya keburu dingin!';
  label('hint',hint);label('announce',n?((duel.hideMoves?'Balas':moves[n.move].name)+' • '+hint):hint);
  measure()
}
function setMode(next){
  mode=next;
  const overlay=!['home','fight'].includes(next);
  open('modal',overlay);
  $('menu').inert=overlay;$('fight').inert=overlay;
  document.querySelector('nav').inert=overlay;
  $('modal').dataset.view=next;
  swipe=null
}
function home(){
  state='home';setMode('home');mix.stop();cancelAnimationFrame(raf);
  frozen=null;resuming=0;duel=null;plan=null;
  open('menu',true);open('fight',false);open('pause',false);
  open('expand',!!document.fullscreenEnabled);label('best',fmt(record))
}
function showFight(){
  setMode('fight');hudKey='';
  $('fight').classList.toggle('tanding',!!duel.premium);
  if(!duel.premium){open('balas',false);buttons.forEach(b=>b.hidden=false)}
  open('menu',false);open('fight',true);open('expand',false);open('pause',true);
  updateHud();render(canvas,duel,tail)
}
async function start(practice=null,speed=1,match=null){
  if(loading)return;
  loading=true;mix.unlock();mix.tap();
  try{await ready;await document.fonts.ready}catch{
    loading=false;label('start','Muat ulang halaman');return
  }
  loading=false;
  if(practice&&!isDrill()&&state!=='home'&&!match)frozen={state,duel,elapsed,tail,session};
  if(!practice||match)frozen=null;
  state='fight';tail=elapsed=resuming=0;
  session=match?{mode:practice?'premium':match.mode,seed:match.eventSeed}:{mode:'classic',seed:''};
  duel=match?new Tanding({...match,practice:!!practice}):new Duel(Math.random,practice);
  duel.speed=speed;duel.hideMoves=!duel.premium&&$('bodyOnly').checked;
  duel.look=config.look;duel.moments=new Set();
  mix.stop();showFight();mix.run(elapsed,speed);mix.schedule(duel,elapsed);
  send('start',{...session,practice:!!duel.practice});
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)
}
function review(entry,speed=1){
  open('review',!!entry);
  if(!entry)return;
  const {lead,delta,code,pressed:i,move}=entry;
  const expected=moves[move].name;
  const caption=code==='wrong'?'Salah jurus • pilih '+expected:descriptions[code]+' • '+expected;
  label('reason',caption);
  const d=count(delta/speed);
  let desc=delta==null?'Tanpa input':moves[i].name+' '+(d===0?'tepat saat kontak':Math.abs(d)+' ms '+(d>0?'setelah':'sebelum')+' kontak');
  if(code==='early')desc=moves[i].name+' '+Math.max(1,count((-lead-delta)/speed))+' ms sebelum aba-aba';
  if(delta==null)desc+=' • coba '+moves[move].gesture.toLowerCase();
  label('timing',desc);
  const left=Math.max(lead+.55,-(delta??0)+.13),range=left+.52;
  const set=(key,value)=>$('ruler').style.setProperty('--'+key,100*(value+left)/range+'%');
  set('open',-lead);set('perfect',-sweet);set('end',late);set('contact',0);set('actual',delta??0);
  open('inputMark',delta!=null);
  $('review').classList.toggle('positive',code==='perfect'||code==='ok')
}
function chooseTempo(rate){
  pace=rate;pressed('slow',pace===.75);pressed('normal',pace===1)
}
function showPractice(finished=false){
  const list=finished?duel.notes.map(n=>n.move):choice.all?motif.slice(0,3):choice.moves;
  open('practiceChoices',!finished&&!!stored);
  pressed('pickBoss',!!choice.all);pressed('pickMiss',!choice.all);
  const name=rounds[choice.wave].name;
  label('drillTitle',finished?duel.clean+'/'+duel.notes.length+' benar • '+Math.round(duel.speed*100)+'% tempo':
    choice.all?'Bang Kumis • 3 rangkaian, 9 jurus':name+' • ulangi tiga jurus ini');
  const row=$('phrase');row.replaceChildren();row.classList.toggle('long',list.length>3);
  list.forEach((move,i)=>{
    const m=moves[move],el=document.createElement(finished?'button':'div');
    el.innerHTML=icon(['back','guard','next'][move])+'<span>'+m.name+'</span>';
    if(finished){
      const n=duel.notes[i];
      el.dataset.result=n.result;
      el.setAttribute('aria-label','Jurus '+(i+1)+' '+m.name+' • '+descriptions[n.code]);
      el.onclick=()=>selectAttempt(i)
    }else if(!choice.all && i===choice.miss)el.classList.add('failed');
    row.append(el)
  });
  open('drillLine',true);
  if(finished){
    label('drillLine','Pilih jurus di atas untuk cek waktumu.');
    const miss=duel.notes.findLastIndex(n=>n.result==='miss');
    selectAttempt(miss<0?duel.notes.length-1:miss)
  }else{
    label('drillLine',choice.all?'Lihat contoh tiga ketukan. Balas satu per satu saat cincin muncul. Latihan tidak mengubah skor.':'Coba pelan, lalu ulangi dengan tempo normal. Skor tetap aman.');
    review(choice.example)
  }
  chooseTempo(finished?1:choice.all?1:.75)
}
function selectAttempt(i){
  [...$('phrase').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  review(report(duel.notes[i]),duel.speed)
}
function showModal(which){
  setMode(which);
  const match=which==='invite'||which==='instructions'||which==='decision'||which==='paused'&&duel?.premium;
  open('bout',false);open('boutEnd',false);open('spar',false);
  $('go').removeAttribute('data-gg-start');
  if(match){matchModal(which);return}
  const pauseView=which==='paused',guide=which==='guide',end=which==='receipt';
  const setting=which==='dojo',finished=which==='summary',lab=setting||finished;
  const won=end&&duel.end==='won';
  for(const name of ['guide','paused','receipt'])open(name,name===which);
  open('dojo',lab);open('eyes',setting||guide);open('pace',lab);
  open('close',!end&&!finished);open('learn',pauseView);
  open('leave',pauseView||end||finished);
  const hasFailure=!!duel?.failure&&!isDrill();
  if(finished)choice=duel.practice;
  open('rehearse',(pauseView||end)&&hasFailure || (finished&&choice.all&&!!duel.failure));
  if(lab)showPractice(finished);else review((end||pauseView)&&hasFailure?duel.failure.example:null);
  const titles={paused:'Istirahat dulu',receipt:won?'Bakso Sampai!':'Bakso Ambyar!',guide:'Cara main',
    dojo:choice.all?'Dengar dan balas':'Latih pola',summary:duel?.clean===duel?.notes.length?'Jurus beres!':'Coba lagi!'};
  label('headline',titles[which]);
  const resumeText=isDrill()?'Lanjut latihan':'Lanjut';
  const next=setting?'Mulai latihan':finished?'Ulangi':end?'Main lagi':state==='paused'?resumeText:'Mulai antar';
  $('go').innerHTML=icon(end||finished?'retry':'play')+next;
  $('leave').innerHTML=icon(isDrill()&&frozen?'back':'home')+(isDrill()&&frozen?(frozen.state==='paused'?'Lanjut antar':'Kembali'):'Menu utama');
  if(pauseView)label('pauseText',isDrill()?'Latihan • '+rounds[duel.wave].name:'Babak '+(duel.wave+1)+' • '+rounds[duel.wave].name+' • '+duel.balls+' bakso tersisa');
  if(end){
    label('story',won?'Pesanan RT 11 tiba dengan '+duel.balls+' bakso. Bonus '+duel.bonus+' poin!':'Mangkuk kosong di babak '+(duel.wave+1)+'. Masa yang diantar cuma kuah?');
    label('total',fmt(duel.score));label('chain',duel.best+'×');label('perfect',duel.perfects+'×');
    label('receiptLine',duel.record?'Rekor baru!':'Rekor   '+fmt(record))
  }
  $('go').focus({preventScroll:true});$('modal').scrollTop=0
}
function openPractice(p){
  choice=p??stored??bossDrill;
  showModal('dojo')
}
function pause(reason){
  if(state!=='fight')return;
  if(duel.end){finish(false);return}
  state='paused';mix.stop();cancelAnimationFrame(raf);
  if(reason==='stall'&&!canvas.getContext('2d')?.isContextLost?.())render(canvas,duel,tail);
  showModal('paused');
  if(reason==='stall'&&duel.premium)label('pauseText','Layar tersendat. Jurusmu masih aman, kuah juga!')
}
function resume(){
  mix.unlock();mix.tap();state='fight';duel.hideMoves=!duel.premium&&$('bodyOnly').checked;
  resuming=mix.time+1.5;showFight();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)
}
function leave(){
  if(!frozen||!isDrill())return home();
  mix.stop();cancelAnimationFrame(raf);
  ({state,duel,elapsed,tail,session}=frozen);frozen=null;resuming=0;
  if(state==='paused')resume();else{showFight();showModal('receipt')}
}
function back(){
  if(mode==='invite'){home();return}
  if(mode==='instructions'){showModal('paused');return}
  if(mode==='guide'||mode==='dojo'){
    if(state==='home')home();
    else if(state==='paused')showModal('paused');
    else showModal(isDrill()?'summary':'receipt')
  }else if(state==='paused')resume();
  else if(state==='fight')pause();
  else if(state==='end')leave()
}
function moment(key,title,cue){
  if(duel.practice||duel.moments.has(key))return;
  duel.moments.add(key);send('moment',{...session,title,cue})
}
function signal(type,n){
  if(type==='hit'){
    mix.hit(n,elapsed-duel.t+n.hit);
    if(n.result==='miss'){
      remember();
      if(duel.balls===1)moment('near','Tinggal satu bakso!','near');
      else moment('spill','Aduh, baksonya!','oops')
    }else if(n.heal)moment('heal','Bakso kembali!','near');
    else if(!n.manual&&n.cinema)moment('catch','Hap! Bakso aman!','trick')
  }
  if(type==='answer'){
    mix.counter(n,elapsed-duel.t+n.hit);
    if(n.broke&&duel.wave===2)moment('seal'+n.phase,'Segel '+(n.phase+1)+' pecah!','trick');
    else if(n.answer==='bull')moment('bull','Balasan telak!','trick');
    else if(!n.landed)moment('locked',n.answer==='block'?'Masih dikunci!':'Celah lewat!','oops')
  }
  if(type==='wave')mix.chime()
}
function finish(audible=true){
  if(state==='end')return;
  state='end';cancelAnimationFrame(raf);
  const result=reportMatch(duel,session);
  if(audible)mix.finish(result.success);else mix.stop();
  send('result',result);
  if(duel.premium){showModal('decision');return}
  if(!duel.practice&&duel.score>record){
    record=duel.score;duel.record=true;save('record',record)
  }
  showModal(duel.practice?'summary':'receipt')
}
function tick(stamp){
  if(resuming>0){
    if(mix.time>=resuming){resuming=0;mix.run(elapsed,duel.speed);mix.schedule(duel,elapsed)}
    return
  }
  const now=mix.positionAt(stamp);
  const dt=Math.max(0,now-elapsed);
  if(!duel.end&&(dt>.95||skippedDecision(duel,dt,stamp>0))){pause('stall');return}
  if(!duel.end){
    elapsed+=dt;duel.update(dt,signal);mix.schedule(duel,elapsed)
  }else{
    tail+=dt;elapsed+=dt;
    if(tail>(duel.end==='lost'?duel.premium&&duel.loss==='guard'?.22:.98:.14))finish()
  }
}
function loop(){
  if(state!=='fight')return;
  tick();
  if(state!=='fight')return;
  updateHud();render(canvas,duel,tail);
  if(resuming){
    const g=canvas.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);
    g.fillStyle='#15122b8a';g.fillRect(0,0,canvas.width,canvas.height);
    g.fillStyle='#ffce28';g.textAlign='center';g.font='400 '+Math.min(canvas.width,canvas.height)*.17+'px Komik';
    g.fillText(Math.max(1,Math.ceil((resuming-mix.time)*2)),canvas.width/2,canvas.height*.57);g.restore()
  }
  raf=requestAnimationFrame(loop)
}
function input(i,event){
  if(state!=='fight'||resuming)return;
  tick(event?.timeStamp);
  if(state!=='fight')return;
  const prev=duel.failure;
  if(duel.premium&&duel.pending&&i===1)i=3;
  const played=duel.play(i,duel.t+tail);
  if(played){mix.tap();duel.update(0,signal)}
  if(prev!==duel.failure)remember();
  if(duel.active?.input!=null&&!played)return;
  updateHud();
  const b=i===3?$('balas'):buttons[i];b.classList.add('pressed');clearTimeout(b.releaseId);
  b.releaseId=setTimeout(()=>b.classList.remove('pressed'),105)
}
function action(){
  if(mode==='invite'||mode==='decision')start(null,1,plan);
  else if(mode==='dojo'||mode==='summary')start(choice,pace);
  else if(state==='paused')resume();else start()
}
$('balls').innerHTML='<i></i>'.repeat(5);
$('start').onclick=()=>start();
$('tanding').onclick=()=>{mix.unlock();mix.tap();invite()};
$('spar').onclick=()=>{
  const lesson=duel?.practice?duel.lesson:duel?.premium&&duel.end==='lost'?
    {wave:duel.wave,phase:duel.last.phase}:null;
  start(true,.75,{...plan,lesson})
};
$('help').onclick=$('learn').onclick=()=>{mix.unlock();mix.tap();showModal(duel?.premium?'instructions':'guide')};
$('training').onclick=()=>{mix.unlock();mix.tap();openPractice()};
$('fix').onclick=()=>{if(!duel.end){pause();openPractice(duel.failure)}};
$('rehearse').onclick=()=>openPractice(duel.failure);
$('pickMiss').onclick=()=>openPractice(stored);
$('pickBoss').onclick=()=>openPractice(bossDrill);
$('slow').onclick=()=>chooseTempo(.75);$('normal').onclick=()=>chooseTempo(1);
$('bodyOnly').checked=read('gerak')==='1';
$('bodyOnly').onchange=()=>save('gerak',+$('bodyOnly').checked);
$('close').onclick=back;$('go').onclick=action;
$('pause').onclick=pause;$('leave').onclick=leave;
$('audio').onclick=()=>{mix.unlock();mix.toggle();mix.tap();soundIcon();save('muted',+mix.muted);send('mute',{muted:mix.muted})};
$('expand').onclick=async()=>{
  try{if(!document.fullscreenElement)await game.requestFullscreen();else await document.exitFullscreen()}catch{}
};
document.addEventListener('fullscreenchange',()=>$('expand').setAttribute('aria-label',document.fullscreenElement?'Keluar layar penuh':'Layar penuh'));
for(const b of [...buttons,$('balas')]){
  const slot=b===$('balas')?3:+b.dataset.move;
  b.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){e.preventDefault();input(slot,e)}});
  b.onclick=e=>{if(!e.detail)input(slot,e)};
}
canvas.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0&&state==='fight'&&!resuming){
    canvas.setPointerCapture(e.pointerId);swipe={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
});
function gesture(e,up){
  if(!swipe||e.pointerId!==swipe.id)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  const edge=Math.max(18,Math.min(38,canvas.clientWidth*.045));
  if(Math.abs(dx)>=edge&&Math.abs(dx)>Math.abs(dy)*.73){
    swipe=null;input(dx<0?0:2,e)
  }else if(up){
    if(Math.hypot(dx,dy)<edge*1.35)input(1,e);
    swipe=null
  }
}
canvas.onpointermove=e=>gesture(e,false);
canvas.onpointerup=e=>gesture(e,true);
canvas.onpointercancel=()=>swipe=null;
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.code;
  if(e.repeat){if(k==='Space'||k==='Enter')e.preventDefault();return}
  if(k==='Escape'||k==='KeyP'){e.preventDefault();back();return}
  if(k==='KeyM'){e.preventDefault();$('audio').click();return}
  if(state==='fight'){
    const i=k==='KeyF'&&duel.premium?3:({ArrowLeft:0,KeyA:0,Space:1,ArrowRight:2,KeyD:2})[k];
    if(i!=null){e.preventDefault();input(i,e)}
    return
  }
  if(k==='Tab'&&!$('modal').hidden){
    const all=[...$('modal').querySelectorAll('button,input')].filter(b=>b.getClientRects().length);
    const idx=all.indexOf(document.activeElement);
    e.preventDefault();all[(idx+(e.shiftKey?-1:1)+all.length)%all.length].focus();return
  }
  if((k==='Enter'||k==='Space')&&!['BUTTON','INPUT'].includes(document.activeElement?.tagName)){e.preventDefault();action()}
});
window.addEventListener('blur',pause);
document.addEventListener('freeze',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',()=>{pause();mix.stop()});
window.addEventListener('resize',()=>{
  swipe=null;
  if(duel&&state!=='home'){measure();render(canvas,duel,tail)}
});
// A browser may discard the drawing surface under memory pressure. Freeze
// the score and allow the native restore, then redraw even while paused,
// when there is deliberately no animation loop to replace the lost pixels.
canvas.addEventListener('contextlost',()=>pause('surface'));
canvas.addEventListener('contextrestored',()=>{
  if(duel&&state!=='home'){measure();render(canvas,duel,tail)}
});
$('logo').addEventListener('contextrestored',()=>drawLogo($('logo')));
$('primer').addEventListener('contextrestored',()=>{
  if(!$('bout').hidden)ready.then(()=>primer($('primer'),config.look))
});
home();soundIcon();
document.fonts.load('200px Komik').then(()=>drawLogo($('logo')));
if(config.mode)invite();
else if(new URLSearchParams(search).get('latihan')==='bos')openPractice(bossDrill);
ready.then(()=>send('ready'));

function invite(){
  const challenge=!!config.mode;
  plan={challenge,mode:config.mode||'premium',eventSeed:config.seed,
    seed:config.seed||(challenge?'RT11':localSeed())};
  showModal('invite')
}
function matchModal(which){
  const paused=which==='paused',done=which==='decision',info=which==='instructions';
  const training=!!duel?.practice;
  for(const key of ['dojo','receipt','guide','eyes','pace','review','rehearse'])open(key,false);
  open('bout',!paused&&!done);open('boutEnd',done);open('paused',paused);
  open('close',!done);open('learn',paused);open('leave',!info);open('spar',!info&&!paused);
  const win=done&&reportMatch(duel,session).success;
  const title=done?training?win?'Balasan beres!':'Ayo, coba lagi!':win?'Segel pecah!':duel.loss==='bakso'?'Bakso ambyar!':'Masih terkunci!':
    paused?'Istirahat dulu':'Serangan Balik';
  label('headline',title);
  if(paused){
    label('pauseText',(training?'Latihan 75%':'Serangan Balik')+' • '+rounds[duel.wave].name+' • '+duel.landed+' balasan kena')
  }else if(done){
    label('outcome',training?'Latihan 75% • Skor dan bakso aman':win?
      'RT 11 kebagian '+duel.balls+' bakso, Bang!':duel.loss==='bakso'?'Masa yang diantar cuma kuah?':
      rounds[duel.wave].name+' • Belum ada balasan kena di ronde ini');
    label('tallyLabel',training?'Bertahan':'Skor');
    label('boutScore',training?duel.clean+'/'+duel.notes.length:fmt(duel.score));
    label('through',duel.landed+'/'+duel.history.length);
    label('bulls',duel.bulls+'×');
    const marks=$('boutMarks');marks.replaceChildren();
    duel.history.forEach((n,i)=>{
      const el=document.createElement('i');
      el.dataset.grade=n.landed?n.answer:'fail';
      el.textContent=i+1;
      const note=n.landed?n.answer==='bull'?'Telak':'Kena':missText(n,duel.speed);
      el.title='Jurus '+(i+1)+' • '+note;
      el.setAttribute('aria-label',el.title);marks.append(el)
    });
    const tip=duel.problem?missText(duel.problem,duel.speed):'';
    label('postmortem',win?training?'Siap bertanding. Waktunya kembali ke tempo normal!':
      'Kombo '+duel.best+'× • Bonus '+duel.bonus+' poin. Kuah masih panas!':tip||'Tunggu tombol emas sebelum membalas.')
  }else{
    const names={day:'Duel harian',friend:'Duel teman',story:'Misi cerita'};
    label('boutTitle',plan.challenge?names[plan.mode]+' • Bang Kumis • '+plan.seed:'Jambul, Ning Tika & Bang Kumis');
    label('boutGoal',plan.challenge?'Pecahkan 3 segel. Satu balasan harus kena tiap 2 jurus.':
      'Balas Jambul dan Ning Tika minimal sekali. Lawan bos, balas tiap 2 jurus.');
    ready.then(()=>primer($('primer'),config.look))
  }
  const next=paused||info?training?'Lanjut latihan':'Lanjut':done&&!training?'Ulangi duel':plan.challenge?'Lawan Kumis':'Mulai tanding';
  $('go').innerHTML=icon(done&&!training?'retry':'play')+next;
  if(!paused&&!info)$('go').setAttribute('data-gg-start','');
  $('leave').innerHTML=icon('home')+'Menu Utama';
  $('spar').innerHTML=icon('drum')+(done&&training?'Ulang latihan':done&&!win?'Latih ronde':'Latihan 75%');
  $('go').focus({preventScroll:true});$('modal').scrollTop=0
}
function matchHud(){
  const d=duel,n=d.active,p=d.last;
  const stage=stageAt(d),s=statusOf(d);
  const ret=s==='hold'||s==='counter'||s==='answer'&&p.counterAt!=null&&d.t<p.counterAt+.38;
  const key=['tanding',d.wave,stage,d.index,s,n?.move,n?.input,!!d.current?.early,d.score,d.balls,ret,p?.answer,d.end,d.loss].join('/');
  if(key===hudKey)return;
  hudKey=key;
  const name=rounds[d.wave].name,boss=d.wave===2&&!d.practice;
  $('hud').classList.toggle('training',d.practice);$('hud').classList.toggle('boss',boss);
  label('chapter',d.practice?'Latihan 75% • '+phaseNames[stage]:boss?'Kumis '+(stage+1)+'/3 • '+phaseNames[stage]:name+' • '+phaseNames[stage]);
  label('scoreLabel',d.practice?'Kena':boss?'Segel':'Skor');
  label('score',d.practice?d.landed+'/'+d.notes.length:boss?d.seals+'/3':fmt(d.score));
  label('combo','');open('fix',false);
  if($('steps').children.length!==d.notes.length)$('steps').innerHTML='<i></i>'.repeat(d.notes.length);
  d.notes.forEach((note,i)=>{
    const el=$('steps').children[i];
    el.className=note.landed?'passed':note.answer||note.result==='miss'?'missed':note.result?'brace':note===n?'live':''
  });
  [...$('balls').children].forEach((el,i)=>el.classList.toggle('empty',i>=d.balls));
  buttons.forEach((b,i)=>{
    b.hidden=ret;
    b.className=!n?'':n.input===i?(n.move===i?'set':'wrong'):n.input==null&&n.move===i?'on':'';
    b.setAttribute('aria-pressed',String(n?.input===i))
  });
  open('balas',ret);
  if(ret){
    const waiting=s==='hold',active=s==='counter';
    $('balas').dataset.state=waiting?'hold':active?'open':p.landed?'struck':'blocked';
    label('balasLabel',waiting?'Tunggu':active?'Balas!':p.landed?p.answer==='bull'?'Telak!':'Kena!':'Ditahan!');
    label('balasKey',waiting?'Jangan tekan dulu':active?touch?'Ketuk sekarang':'Spasi / F':p.landed?moves[p.move].reply:'Terlalu cepat')
  }
  let hint=d.practice?d.lesson?'Ronde yang sama • Tempo 75%':'Latihan 75% • Bebas mencoba':boss?
    d.passed[stage]?'Segel pecah • Kuah jangan tumpah!':'1 balasan kena tiap 2 jurus':'Satu balasan kena untuk lolos';
  if(s==='fake')hint=d.current.early?'Kepancing! Masih bisa bertahan':'Tunggu sampai tumit menapak';
  if(s==='plant')hint='Baca kuda-kuda, siap bertahan';
  if(n)hint=n.input!=null?n.input===n.move?'Siap! Tunggu tombol Balas':'Seharusnya '+moves[n.move].name:
    (touch?moves[n.move].gesture:moves[n.move].key)+' untuk '+moves[n.move].name;
  if(s==='hold')hint=p.slow?'Kuncian lama • Sabar, Bang!':'Saat emas, langsung balas!';
  if(s==='counter')hint='Bidik garis tengah untuk Telak!';
  if(s==='answer')hint=p.landed?
    p.heal?'Hap! Bakso kembali!':d.practice?'Kena! • Bakso latihan aman':(p.counterDelta==null?'':Math.abs(Math.round(p.counterDelta*1000))+' ms dari tengah • +'+p.change+' poin'):
    p.answer==='block'?'Tunggu tombol emas dulu':'Tekan saat tombol emas';
  if(s==='hurt')hint=d.practice?'Coba lagi! '+moves[p.move].name:'Aduh, baksonya! • '+moves[p.move].name;
  label('hint',hint);label('announce',n?moves[n.move].name+' • '+hint:s==='counter'?'Balas sekarang!':hint);
  measure()
}
