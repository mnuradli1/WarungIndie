import {clamp,mix,step} from './case.js'
import {cases,caseFromURL,initial,restore,progressStore,cameraPoint,focusAt,reconstruction,gameDuration} from './investigation.js'
import {render,rain,focusPoint,prepare,setEdition} from './scene.js'
import {unlock,sfx,ambience,stopSounds,mood} from './audio.js'
import {queryOptions,challengeNames,makeChapter,freshFile,reelCuts} from './dossier.js'
import {inquiry} from './inquest.js'
import {send,connect} from './portal.js'

const $=s=>document.querySelector(s)
const icons={
 tack:'<path d="M15 2l7 7-4 1-4 5-1 5-9-9 5-1 5-5zM8 16l-6 6"/>',
 split:'<rect x="2" y="4" width="8" height="16" rx="1"/><rect x="14" y="4" width="8" height="16" rx="1"/>',
 star:'<path d="m12 2 3 7 7 .5-5.5 5 1.7 7L12 18l-6.4 3.5 1.6-7L2 9.5 9 9Z" fill="currentColor"/>',
 moon:'<path d="M15 2A10 10 0 1 0 20 19 10 10 0 0 1 15 2Z" fill="currentColor"/>',
 lamp:'<path d="M9 18h6m-5 4h4M2 3l20 17M9 15c-5-4-5-12 3-13 5 0 10 6 4 12"/>',
 rewind:'<path d="M5 3v6h6m-6 0a8.5 8.5 0 1 1-.5 6"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 play:'<path fill="currentColor" d="m6 3 14 9-14 9Z"/>',
 pause:'<path fill="currentColor" d="M5 4h4v16H5zm10 0h4v16h-4z"/>',
 back:'<path fill="currentColor" d="M12 12 3 19V5zM21 5l-9 7 9 7z"/>',
 next:'<path fill="currentColor" d="m12 12 9 7V5zM3 5l9 7-9 7z"/>',
 arrow:'<path d="M3 12h17m-8-8 8 8-8 8"/>',
 return:'<path d="M4 10h11a5 5 0 1 1 0 10h-3M10 4l-6 6 6 6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 shrink:'<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
 sound:'<path d="M12 3 5.5 8H2v8h3.5l6.5 5zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 silent:'<path d="M12 3 5.5 8H2v8h3.5l6.5 5zM16 9l6 6m0-6-6 6"/>',
 help:'<circle cx="12" cy="12" r="9.6"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3v.1"/>',
 check:'<path d="m4 12 5 5L20 5" stroke-width="3.4"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 focus:'<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6M7 10h6m-3-3v6"/>',
 less:'<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6M7 10h6"/>',
 see:'<path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="4"/>',
 cam:'<rect x="2" y="6" width="13" height="12" rx="1"/><path d="m15 10 7-4v12l-7-4Z"/>',
 bulb:'<path d="M8 17c0-4-3-4-3-9a7 7 0 1 1 14 0c0 4-3 5-3 9zm1 4h6M12 16V9"/>',
 folder:'<path d="M2 5h8l3 3h9v12H2ZM3 12h18"/>',
 flag:'<path d="M5 22V3l14 5-14 6"/>'
}
const icon=name=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg></i>'
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
const view=$('#view'),ctx=view.getContext('2d',{alpha:false}),tape=$('#tape'),notes=$('#notes'),modal=$('#modal')
const weather=$('#weather'),sky=weather.getContext('2d')
const secondDigits=$('#counter').firstChild,fractionDigits=$('#counter small').firstChild

const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)')
const store=progressStore(()=>localStorage)
let muted=!!store.read('mute'),reduce=prefersReduced.matches||!!store.read('reduce')
const edition=queryOptions(location.href)
const premium=makeChapter(edition)
const allCases=[...cases,premium]
const stored=edition.direct||edition.seed?null:store.read(premium.key)
const saves=[...cases.map(c=>restore(c,store.read(c.key))),Array.isArray(stored?.got)?freshFile(premium,stored):null]
let chapter=edition.open?premium:cases[caseFromURL(location.href,store.read('last'))-1]
const fresh=()=>chapter.id===3?freshFile(chapter):initial(chapter)
let state=saves[chapter.id-1]||fresh()
const challenge=()=>chapter.id===3&&edition.direct
setEdition(premium.world,edition.look)
$('#app').dataset.look=edition.look
let retryDue=false,roundOpen=false,shelf=false
let mode='home',busy=false,playing=false,speed=1,held=0,holdAt=0,detail=null,looping=null,split=false
let background=false,filmPaused=false
let flash=0,zoom=1,fx=480,fy=270,cursor=null,target=null,dirty=true,shownHint=null,deckDrag=false
let who=-1,why=-1,order=[],filmTime=0,filmStep=-1,previousFilm=null,toastTimer,weatherTime=0,lastPaint=0
let lastShown=-1,lastRing=-1,rendered=null,dragStart=null
const evidenceCount=(s,id)=>s.got.filter(Boolean).length+Number(id===3&&!s.got[2]&&s.got[0]&&s.seen[premium.world.fake.person]&&s.wrists[premium.world.fake.person])
const count=()=>evidenceCount(state,chapter.id)
const shot=()=>chapter.shots[state.cam]
const pose=(cam=state.cam,t=state.t)=>chapter.pose(cam,t)
const pairCtx=[]
const hundredths=t=>Math.floor(t*100+1e-6)
const seconds=t=>Math.floor(hundredths(t)/100)
const stamp=t=>'00:'+String(seconds(t)).padStart(2,'0')
const fraction=t=>String(hundredths(t)%100).padStart(2,'0')
const precise=t=>seconds(t)+','+fraction(t)
const moment=t=>stamp(t)+','+fraction(t)
function persist(){
 saves[chapter.id-1]=state
 if(chapter.id!==3||(!edition.direct&&!edition.seed))store.write(chapter.key,state)
}
function save(){
 if(mode==='game')persist()
}
function startRound(){
 roundOpen=true;retryDue=false
 send('start',{mode:chapter.id===3?edition.mode:'classic',seed:chapter.id===3?edition.seed:''})
}
function retry(){
 if(retryDue)startRound()
}
function event(title,cue){send('moment',{title,cue})}
function resolve(success){
 if(!roundOpen)return
 const third=chapter.id===3
 const score=success?Math.max(30,(third?180:100)-state.hints.reduce((a,n)=>a+n,0)*3-(state.penalty||0)*3-(state.fails||0)*12):0
 const detail=success?['Rantang aman, sambal pun damai.','Bubur dibagi, kerupuk tetap utuh.','Bon ketemu, urunan jalan lagi!'][chapter.id-1]:
  ['Ojeknya bingung. Kita cek lagi.','Bel berbunyi, urutan masih kusut.','Benang kusut, Bu Tini masih menunggu!'][chapter.id-1]
 event(success?'Bukti saling menguatkan':'Tuduhan meleset',success?'trick':'oops')
 send('result',{success,score,title:chapter.title,detail,practice:false,mode:third?edition.mode:'classic',seed:third?edition.seed:''})
 retryDue=!success;roundOpen=false
}
const panel=inquiry(premium,{state:()=>state,reduced:()=>reduce,icon,popup,save,go:room,film,event,resolve,retry,home:toHome})
function toast(msg){
 clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').className='show'
 toastTimer=setTimeout(()=>$('#toast').className='',2100)
}
function announce(msg){$('#actionStatus').textContent=msg}
function btn(id,name,label){
 const b=$(id)
 if(b.dataset.icon!==name){b.innerHTML=icon(name);b.dataset.icon=name}
 b.title=label;b.setAttribute('aria-label',label)
}
function audioBtn(){btn('#sound',muted?'silent':'sound',muted?'Nyalakan suara':'Bisukan suara')}
audioBtn()
$('#sound').onclick=()=>{
 muted=!muted;store.write('mute',muted);send('mute',{muted});unlock(muted,chapter.id);audioBtn();sfx('click')
 announce(muted?'Suara mati':'Suara aktif')
}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('Layar penuh tidak tersedia di peramban ini.')}
}
document.addEventListener('fullscreenchange',()=>btn('#full',document.fullscreenElement?'shrink':'full',document.fullscreenElement?'Keluar layar penuh':'Layar penuh'))
function motionMode(){
 reduce=prefersReduced.matches||!!store.read('reduce')
 document.documentElement.classList.toggle('reduced',reduce)
 if(reduce)flash=0
 dirty=true
}
motionMode()
prefersReduced.addEventListener?.('change',motionMode)
function saveLabel(s,id){return s?(s.finished?'Tuntas':evidenceCount(s,id)+'/3 bukti'):'Mulai'}
function cover(){
 const s=saves[chapter.id-1]
 $('#app').dataset.chapter=chapter.id
 $('#app').dataset.direct=challenge()&&!shelf
 $('#edition').hidden=!challenge()||shelf
 $('#edition').textContent=challenge()?challengeNames[edition.mode]+' · '+edition.seed:''
 panel.tabs(false)
 document.title='Saksi Warung — '+chapter.title+' • Senju Studio'
 $('#caseBtn small').textContent='Kasus 0'+chapter.id;$('#caseBtn span').textContent=chapter.title
 $('#start span').textContent=challenge()&&!s?'Mulai Saksi Palsu':s?(s.finished?'Main lagi':'Lanjutkan kasus'):'Mulai Selidik'
 for(const b of document.querySelectorAll('.picker button')){
  const i=+b.dataset.case-1
  b.setAttribute('aria-pressed',chapter.id===i+1?'true':'false')
  b.querySelector('small').innerHTML=saves[i]?.finished?icon('check'):saves[i]?evidenceCount(saves[i],i+1)+'/3':icon('play')
  b.setAttribute('aria-label','Kasus 0'+(i+1)+' '+allCases[i].title+', '+saveLabel(saves[i],i+1))
 }
 prepare(chapter.id).catch(()=>{})
}
function pick(id,updateURL=true){
 if(busy)return
 chapter=allCases[id-1]
 state=saves[id-1]||fresh()
 if(id!==3)store.write('last',id)
 if(updateURL)try{
  const u=new URL(location.href)
  u.searchParams.set('kasus',id)
  if(edition.direct||edition.seed){
   for(const key of ['ggMode','ggSeed','amp;ggSeed'])u.searchParams.delete(key)
   if(challenge())u.searchParams.set('ggMode',edition.mode)
   if(id===3&&edition.seed)u.searchParams.set('ggSeed',edition.seed)
  }
  history.replaceState(history.state,'',u)
 }catch{}
 cover()
}
$('.picker').onclick=e=>{
 const b=e.target.closest('button')
 if(b&&!busy){pick(+b.dataset.case);unlock(muted,chapter.id);sfx('cut')}
}
cover()
async function launch(reset=false){
 if(busy)return
 busy=true
 unlock(muted,chapter.id);sfx('cut')
 $('#start span').textContent='Membuka…'
 try{
  await prepare(chapter.id)
  start(reset)
 }catch(e){
  console.error(e);toast('Gambar belum termuat. Coba lagi.')
  $('#start span').textContent='Coba lagi'
 }finally{busy=false}
}
$('#start').onclick=()=>launch(!saves[chapter.id-1]||state.finished)
function start(reset){
 modal.close();endDetailLoop();clearTimeout(toastTimer);$('#toast').className='';$('#pair').replaceChildren();pairCtx.length=0
 if(reset)state=fresh()
 startRound()
 who=why=-1;order=[];playing=false;held=0;speed=1;$('#speed').textContent='1×'
 mode='game';split=false;detail=null;looping=null;shownHint=null
 $('#app').className='';$('#home').hidden=true;$('#desk').hidden=false;$('#desk').scrollTop=0
 $('#split').hidden=true
 stopSounds()
 panel.tabs(chapter.id===3)
 resize();setCamera(state.cam,state.t)
 if(chapter.id===3)panel.enter()
 mood(state.zone)
 save()
}
function room(zone,args={}){
 if(chapter.id!==3||mode!=='game')return
 if(split)closeSplit(false)
 stop();endDetailLoop();stopSounds();clearDetail()
 state.zone=zone;panel.enter(args)
 $('#desk').scrollTop=0
 if(zone==='rekam'){
  setCamera(args.cam??state.cam,args.t??state.t)
  if(args.open&&state.got[state.cam])look(...pose().a)
  else sfx('cut')
 }else {
  ambience(false)
  if(zone==='papan')sfx('paper')
 }
 mood(zone)
 resize();save()
}
function toHome(){
 shelf=true
 modal.close();stop();save();mode='home';stopSounds()
 $('#app').className='';$('#desk').hidden=true;$('#home').hidden=false;split=false
 cover();mood();ambience(false,false);resize();$('#start').focus({preventScroll:true})
}
function stop(){
 if(playing||held)showClock()
 playing=false;held=0
 btn('#play','play',state.t>=gameDuration?'Putar dari awal':'Putar rekaman')
}
function play(){
 if(mode!=='game'||modal.open)return
 takeClipTime()
 if(playing){stop();stopSounds();save()}else{
  clearDetail()
  if(state.t>=gameDuration)setTime(0)
  playing=true;btn('#play','pause','Jeda rekaman')
 }
 sfx('click')
}
function showClock(t=state.t){
 const tick=hundredths(t)
 if(lastShown!==tick){
  $('#time').textContent=chapter.stamp+stamp(t).slice(-2)+'.'+fraction(t)
  if(lastShown<0||Math.floor(lastShown/100)!==Math.floor(tick/100))secondDigits.nodeValue=stamp(t)
  fractionDigits.nodeValue=','+fraction(t)
  if(!looping)tape.setAttribute('aria-valuetext',precise(t)+' detik')
  if(split)$('#splitTime').textContent=moment(t)
  lastShown=tick
 }
 tape.value=t;tape.style.setProperty('--p',t/gameDuration*100+'%')
}
function setTime(t,audible=false){
 const old=state.t
 state.t=clamp(t,0,gameDuration);dirty=true
 if(audible&&Math.abs(old-state.t)>.004)sfx(state.t<old?'tape':'forward')
 showClock()
}
function track(){
 const nav=$('#angles')
 nav.classList.toggle('selecting',state.pins.length===1&&state.cam===state.pins[0].cam)
 if(!nav.children.length)nav.innerHTML=chapter.shots.map((s,i)=>`<button data-cam="${i}">${icon('cam')}${s.name}<span class="done"></span></button>`).join('')
 for(const el of nav.children){
  const i=+el.dataset.cam
  el.classList.toggle('active',i===state.cam)
  el.setAttribute('aria-pressed',String(i===state.cam))
  el.querySelector('.done').innerHTML=state.got[i]?icon('check'):''
 }
 $('#camera').textContent='KAM 0'+(state.cam+1)+' / '+shot().name
 marks();pinButtons()
}
function marks(){
 let html=''
 if(!split&&shownHint?.i===state.cam&&shownHint.level>=2){
  const [a,b]=shot().range
  html=`<span class="period" style="left:${a/18*100}%;width:${(b-a)/18*100}%"></span>`
 }
 html+=state.times.map(t=>t===null?'':`<b style="left:${t/18*100}%"></b>`).join('')
 html+=state.pins.map((p,i)=>`<em style="left:${p.t/18*100}%;">${'AB'[i]}</em>`).join('')
 $('#marks').innerHTML=html
}
function setCamera(cam,t=state.t,maintain=false){
 const before=state.cam,keepZoom=maintain&&target
 const mapped=keepZoom?cameraPoint(chapter,before,cam,t,target):null
 const mark=maintain&&cursor&&!shownHint?cameraPoint(chapter,before,cam,t,{x:cursor[0],y:cursor[1]}):null
 endDetailLoop();if(!maintain||!playing)stop()
 if(split)closeSplit(false)
 state.cam=cam;lastShown=-1;setTime(t)
 shownHint=null;detail=null;target=mapped;cursor=mark?[mark.x,mark.y]:null
 fx=mapped?.x??480;fy=mapped?.y??270;zoom=mapped?.z??1
 flash=reduce||keepZoom?0:.42
 track();lensBtn();normal();ambience(cam===2);save()
 if(maintain&&cursor)view.focus({preventScroll:true})
}
function switchCamera(i){
 if(i===state.cam&&!split)return
 sfx('cut');setCamera(i,looping?.t??state.t,true)
}
$('#angles').onclick=e=>{const el=e.target.closest('[data-cam]');if(el)switchCamera(+el.dataset.cam)}
function lensBtn(){
 btn('#lens',target?'less':'focus',target?'Tutup pembesaran':'Perbesar gambar')
 $('#detailLoop').hidden=!detail?.proof
 $('#detailLoop').innerHTML=icon(looping?'pause':'play')+(looping?'Kembali':'Lihat gerak')
}
function clearDetail(force=false){
 const had=detail||target||shownHint
 endDetailLoop()
 detail=null;target=null;cursor=null;dirty=true;shownHint=null
 if(force||had){marks();lensBtn();normal()}
}
function portrait(id){return '<span class="face" aria-hidden="true" style="background-position:'+(id%3)*50+'% '+Math.floor(id/3)*100+'%"></span>'}
function updateNote(content){
 notes.innerHTML=content
 notes.scrollTop=0
}
function normal(){
 if(chapter.id===3){updateNote(panel.note());return}
 const s=shot(),n=count(),done=state.got[state.cam]
 const fresh=n===0&&state.cam===0
 const text=n===3?(state.finished?'Kasus tuntas. Putar lagi rekonstruksinya.':'Bukti lengkap. Uji kesimpulanmu.'):done?'Bukti tersimpan. Periksa sudut berikutnya.':fresh?chapter.first:'Geser waktu. Ketuk detail yang cocok dengan kesaksian.'
 updateNote(`
 <div class="mission"><div class="eyebrow">${icon('flag')} Misi</div><h2>${chapter.mission}</h2></div>
 <div class="story"><div class="witness">${portrait(s.face)}<div><h3>${s.witness}</h3><small>${s.role}</small></div></div>
 <p class="bubble">${s.says}</p></div>
 <div class="how ${n===3?'done':''}">${icon(n===3?'check':done?'cam':'focus')}<p>${text}</p></div>
 <div class="clues"><div><h3>Bukti &nbsp; ${n}/3</h3><button id="hint" class="hint">${icon(n===3?'folder':'bulb')}${n===3?'Baca bukti':'Petunjuk'}</button></div>
 <div class="proofs">${chapter.shots.map((a,i)=>`<button data-proof="${i}" class="${state.got[i]?'got':''}" aria-label="Bukti ${a.name}${state.got[i]?' tersimpan':''}">${icon(state.got[i]?'check':'help')}${state.got[i]?a.short:a.name}</button>`).join('')}</div></div>
 ${n===3?'<button class="action" id="accuse">'+(state.finished?'Lihat rekonstruksi':chapter.action)+' '+icon('arrow')+'</button>':''}`)
}
function hint(){
 if(count()===3){chapter.id===3?panel.book():file();return}
 const i=state.got[state.cam]?state.got.indexOf(false):state.cam
 stop();stopSounds();clearDetail()
 if(i!==state.cam)setCamera(i)
 const s=shot(),level=Math.min(3,state.hints[i]+1)
 state.hints[i]=level;shownHint={i,level}
 if(level===3){
  setTime(s.at,true);cursor=pose().a.slice(0,2)
 }else sfx('click')
 $('.how p').textContent=s.tips[level-1]
 $('.how').classList.add('hinted');$('.how i').outerHTML=icon('bulb')
 $('#hint').innerHTML=icon('bulb')+(level===3?'Ulang petunjuk':level+'/3 · Lanjut')
 if(level===3)view.focus({preventScroll:true})
 else $('#hint').focus({preventScroll:true})
 marks();save();dirty=true
}
function look(x,y){
 stop();stopSounds();endDetailLoop();save();sfx('zoom')
 const i=state.cam
 const found=chapter.inspect(i,state.t,x,y)
 detail=found;cursor=null;shownHint=null;marks()
 target={x:found.x,y:found.y,z:found.z||1.77,anchor:found.anchor}
 dirty=true;lensBtn()
 if(found.proof)state.got[i]?fact(i):quiz(i)
 else updateNote(`<div class="eyebrow">${icon('focus')} Pemeriksaan</div><h2>${found.title}</h2><p>${found.info}</p><div class="how">${icon('see')}<p>Ketuk detail lain atau kembali ke rekaman.</p></div>${backButton()}`)
}
function backButton(){return '<button id="unzoom" class="flat" aria-label="Kembali ke rekaman">'+icon('return')+'Kembali<span>ke rekaman</span></button>'}
function quiz(i){
 const s=chapter.shots[i]
 updateNote(`<div class="eyebrow">${icon('see')} Cocokkan kesaksian</div>
 <h2>${s.ask}</h2><div class="choices">${options(s.options,'answer')}</div>
 <p id="feedback">Bila ragu, ketuk Lihat gerak.</p>${backButton()}`)
}
function options(arr,key){
 return arr.map((text,i)=>`<button data-${key}="${i}"><b>${'ABC'[i]}</b>${text}</button>`).join('')
}
function fact(i){
 if(chapter.id===3){updateNote(panel.fact(i,backButton()));return}
 const s=chapter.shots[i],n=count()
 updateNote(`<div class="stamp">${icon('check')} Bukti ${n}/3 tersimpan</div><h2>${s.title}</h2><p>${s.fact}</p>
 <div class="how">${icon('cam')}<p>${n===3?'Semua bukti siap. Uji kesimpulanmu.':chapter.next[i]}</p></div>
 <button class="action" id="continue">${n===3?chapter.action:'Ke '+chapter.shots[state.got.indexOf(false)].name}${icon('arrow')}</button>${backButton()}`)
}
notes.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const keyboard=e.detail===0
 if(b.dataset.meet!==undefined){room('saksi',{person:+b.dataset.meet,topic:b.id==='viaBand'?'wrist':b.classList.contains('got')?'tested':'idle'});return}
 if(b.id==='unzoom'){clearDetail();sfx('click');if(keyboard)view.focus()}
 if(b.id==='hint')hint()
 if(b.id==='accuse')state.finished?film():choose()
 if(b.id==='continue'){
  if(chapter.id===3){panel.proceed();return}
  if(count()===3)choose()
  else {sfx('cut');setCamera(state.got.indexOf(false));if(keyboard)view.focus()}
 }
 if(b.hasAttribute('data-proof')){
  let i=+b.dataset.proof
  if(!state.got[i]){sfx('cut');setCamera(i);announce('Cari bukti dari kamera '+shot().name)}
  else {setCamera(i,state.times[i]);look(...pose().a)}
  if(keyboard)(notes.querySelector('#continue')||view).focus()
 }
 if(b.hasAttribute('data-answer')){
  const i=state.cam
  endDetailLoop()
  if(+b.dataset.answer!==shot().right){
   if(chapter.id===3){state.penalty=Math.min(60,state.penalty+1);save()}
   sfx('wrong');b.classList.add('wrong');$('#feedback').className='feedback';$('#feedback').textContent=shot().correction
  }else{
   if(!state.got[i])event('Bukti · '+shot().name,count()===2?'trick':'near')
   if(!state.got[i]&&chapter.id===3){
    if(i===0&&!state.got[2]&&state.wrists[chapter.world.fake.person])state.handRoute=true
    if(i===2&&!state.got[0])state.handRoute=false
   }
   state.got[i]=true;state.times[i]=state.t;track();save();sfx('found');fact(i);flash=reduce?0:.4
   if(keyboard)$('#continue').focus()
  }
 }
})
// A short replay has its own transport. It never overwrites the player's
// exact time, pin or selection. Press again to go back to the frozen detail.
function endDetailLoop(){
 if(!looping)return
 looping=null;lastShown=-1;showClock()
 $('#frame').classList.remove('reviewing')
 dirty=true;lensBtn();stopSounds()
}
// Kembali or the natural end restores the frozen proof. An explicit
// transport action instead starts from the frame the player just saw.
function takeClipTime(){
 if(!looping)return
 const t=looping.t
 clearDetail()
 setTime(t)
}
function watchDetail(){
 if(!detail?.proof||split)return
 if(looping){endDetailLoop();return}
 stop();stopSounds();sfx('tape')
 const [start,end]=chapter.clips[state.cam]
 looping={t:start,end}
 $('#frame').classList.add('reviewing');lensBtn();dirty=true
}
$('#detailLoop').onclick=watchDetail
function pinButtons(){
 const here=state.pins.findIndex(p=>p.cam===state.cam)
 const full=state.pins.length===2
 $('#pin').hidden=full;$('#compare').hidden=!full
 $('#pin').classList.toggle('set',here>=0)
 $('#pin').innerHTML=icon('tack')+(here>=0?'Lepas A':state.pins.length?'Semat B':'Semat A')
 $('#pin').setAttribute('aria-label',here>=0?'Lepas sematan A':'Sematkan '+shot().name+' sebagai '+(state.pins.length?'B':'A'))
 $('#pin').title=$('#pin').getAttribute('aria-label')
 $('#compare').title='Bandingkan dua sudut kamera'
}
function pin(){
 if(mode!=='game'||split)return
 stop();stopSounds();takeClipTime()
 if(state.pins.length===2){compare();return}
 const at=state.pins.findIndex(p=>p.cam===state.cam)
 if(at!==-1){
  state.pins.splice(at,1);sfx('click');announce('Sematan dilepas.')
 }else{
  state.pins.push({cam:state.cam,t:state.t})
  sfx('snap')
  if(state.pins.length===1){
   clearDetail(true)
   const msg='A tersimpan. Pindah kamera, tekan Semat B.'
   $('.how p').textContent=msg;$('.how').classList.remove('done');announce(msg)
   $('#angles').classList.add('selecting')
  }
 }
 pinButtons();marks();save()
 if(state.pins.length===2)compare()
 else if(!state.pins.length){$('#angles').classList.remove('selecting');if(!detail)normal()}
}
$('#pin').onclick=pin
$('#compare').onclick=compare
function compare(){
 if(mode!=='game'||split)return
 if(state.pins.length<2){toast('Sematkan dua sudut kamera dulu.');return}
 stop();stopSounds();takeClipTime();clearDetail();save()
 split=true;pairCtx.length=0
 $('#angles').classList.remove('selecting')
 $('#app').className='comparing';$('#split').hidden=false
 $('#desk').scrollTop=0
 $('#pair').innerHTML=state.pins.map(({cam,t},i)=>`<figure>
  <figcaption><button class="goto" data-jump="${i}" aria-label="Ke waktu sematan ${'AB'[i]} pada detik ${precise(t)}"><strong>${'AB'[i]}</strong>${chapter.shots[cam].name} <time>${moment(t)}</time>${icon('rewind')}</button>
  <button class="detach" data-drop="${i}" aria-label="Lepas sematan ${'AB'[i]}">${icon('close')}Lepas</button></figcaption>
  <canvas tabindex="0" data-sync="${i}" width="800" height="450" role="button" aria-label="Periksa gambar ${chapter.shots[cam].name}"></canvas></figure>`).join('')
 $('#pair').querySelectorAll('canvas').forEach((el,i)=>{
  pairCtx.push(el.getContext('2d',{alpha:false}))
  el.addEventListener('click',e=>{
   if(ignoreDrag(e))return
   const r=el.getBoundingClientRect()
   selectPair(i,e.detail?[960*(e.clientX-r.left)/r.width,540*(e.clientY-r.top)/r.height]:null)
  })
  el.addEventListener('pointerdown',rememberPress)
 })
 lastShown=-1;showClock();resize();sfx('cut')
 $('#closeSplit').focus({preventScroll:true})
}
function closeSplit(refresh=true){
 if(!split)return
 stop();split=false;dirty=true;lastShown=-1
 $('#app').className='';$('#split').hidden=true
 $('#pair').replaceChildren();pairCtx.length=0
 $('#desk').scrollTop=0
 resize()
 if(refresh){setCamera(state.cam);if(!$('#compare').hidden)$('#compare').focus({preventScroll:true})}
}
function selectPair(i,point){
 const cam=state.pins[i].cam
 closeSplit(false);setCamera(cam)
 if(point)look(...point)
 else view.focus({preventScroll:true})
}
function jumpPin(i){
 if(!split||!state.pins[i])return
 stop();stopSounds();setTime(state.pins[i].t,true);save()
}
$('#closeSplit').onclick=()=>{closeSplit();sfx('click')}
$('#pair').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.jump!==undefined)jumpPin(+b.dataset.jump)
 if(b.dataset.drop!==undefined){
  const cam=state.pins[+b.dataset.drop].cam
  state.pins.splice(+b.dataset.drop,1);closeSplit(false)
  setCamera(cam);sfx('click');$('#pin').focus({preventScroll:true})
 }
}
modal.addEventListener('close',()=>{
 if(modal.open)return
 if(mode==='game'&&retryDue)retry()
 if(mode==='game'&&chapter.id===3)mood(state.zone)
 dirty=true
})
function popup(content,canClose=true){
 if(chapter.id===3&&mode==='game')mood(state.zone,true)
 stop();endDetailLoop();stopSounds();save();sfx('snap')
 modal.innerHTML=(canClose?'<button class="close" aria-label="Tutup">'+icon('close')+'</button>':'')+content
 if(!modal.open)modal.showModal()
 if(canClose)modal.querySelector('.close').onclick=()=>{modal.close();sfx('click')}
 modal.scrollTop=0
}
function menu(){
 const other=cases[chapter.id===1?1:0]
 popup(`<h2>${chapter.title}</h2>
 <p>${chapter.id===3&&(edition.direct||edition.seed)?'Tantangan '+edition.seed+' disimpan selama halaman terbuka. Kasus biasa tetap terpisah.':store.local?'Progres tiap kasus tersimpan terpisah di peramban ini.':'Penyimpanan diblokir. Progres hanya bertahan selama halaman ini terbuka.'}</p>
 <button class="action" id="resume">Lanjutkan</button>
 <button class="flat" id="change">Ke kasus 0${other.id} · ${other.title}</button>
 ${chapter.id===3?'':'<button class="flat" id="newCase">Kasus 03 · Saksi Palsu</button>'}
 <button class="flat" id="cover">${challenge()?'Pulang':'Ke sampul'}</button><button class="flat" id="reset">Ulang kasus ini</button>`)
 $('#resume').onclick=()=>modal.close();$('#cover').onclick=toHome
 if($('#newCase'))$('#newCase').onclick=()=>{toHome();pick(3);launch(false)}
 $('#change').onclick=()=>{toHome();pick(other.id);launch(false)}
 $('#reset').onclick=()=>{
  popup('<h2>Ulang kasus?</h2><p>Bukti dan sematan di kasus ini akan dikosongkan. Kasus lain tetap tersimpan.</p><button class="action" id="yes">Ya, ulang</button><button id="no" class="flat">Batal</button>')
  $('#yes').onclick=()=>start(true);$('#no').onclick=()=>modal.close()
 }
}
$('#homeBtn').onclick=menu
$('#caseBtn').onclick=menu
$('#guide').onclick=()=>{
 const guide3=`<h2>Siapa bohong?</h2>
 <p class="guide">${icon('focus')}Kas terkunci selama tiga giliran. Tak ada yang bayar. Satu orang mencap bon sendiri supaya bebas urunan.</p>
 <p class="guide">${icon('cam')}Putar Kasir. Ketuk cap saat dihentakkan. Lihat bekas tintanya di Meja.</p>
 <p class="guide">${icon('see')}Cocokkan wajah di Pintu atau minta saksi menunjukkan gelang. Tiap gelang unik dan tak bisa ditukar.</p>
 <p class="guide">${icon('folder')}Tanya kegiatan dan bon ketiga saksi. Di Papan, pilih setiap kartu lalu isi kaitannya. Catatan menyimpan semua temuan.</p>
 <p class="smalltext">Z Rekam · X Saksi · V Papan · 1–3 Kamera atau saksi · H Petunjuk atau catatan · A/B/G Tanya · 1–4 Kartu · A/B/C Kaitkan · Spasi Putar · M Suara · Esc Kembali</p>`
 popup((chapter.id===3?guide3:`<h2>Cara menyelidik</h2><p class="guide">${icon('focus')}Ketuk detail untuk memperbesar. Cocokkan dengan kesaksian. Lihat gerak mengulang bagian penting.</p>
 <p class="guide">${icon('back')}Geser garis waktu atau tahan tombol mundur. Satu ketukan melompat dua detik.</p>
 <p class="guide">${icon('tack')}Tekan Semat A, ganti kamera, lalu Semat B. Dua gambar mengikuti jam yang sama. Pilih jam A atau B untuk melompat.</p>
 <p class="guide">${icon('bulb')}Petunjuk membuka lokasi, rentang waktu, lalu detail. Cari satu bukti di tiap sudut.</p>
 <p class="smalltext">1–3 Kamera · Spasi Putar/Jeda · ← → Waktu · WASD Bidik · Enter Periksa · P Semat · B Bandingkan · R Lihat gerak · H Petunjuk · M Suara · Esc Kembali</p>`)+`
 <button class="flat" id="motion"></button><button class="action" id="understood">Mengerti</button>`)
 $('#understood').onclick=()=>modal.close()
 const sync=()=>{
  $('#motion').textContent='Kurangi gerak · '+(reduce?'aktif':'mati')
  $('#motion').setAttribute('aria-pressed',String(reduce))
  if(prefersReduced.matches){$('#motion').disabled=true;$('#motion').textContent='Gerak dibatasi oleh pengaturan perangkat'}
 }
 sync();$('#motion').onclick=()=>{store.write('reduce',!reduce);motionMode();sync()}
}
function file(){
 popup('<h2>Catatan bukti</h2>'+chapter.shots.map((s,i)=>`<div><button class="clueLink" data-open="${i}">${s.name} · ${moment(state.times[i])} ${icon('rewind')}</button><p>${s.fact}</p></div>`).join('')+'<button id="go" class="action">'+chapter.action+'</button>')
 $('#go').onclick=choose
 modal.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>{
  modal.close()
  const i=+el.dataset.open
  setCamera(i,state.times[i]);look(...pose().a)
 })
}
const eventIcon=i=>icon(['star','lamp','moon'][i])
function sequence(){
 const row=modal.querySelector('#lineup')
 row.innerHTML=[0,1,2].map((_,i)=>`<button data-slot="${i}" aria-label="Urutan ${i+1}${order[i]!==undefined?', '+chapter.choices[order[i]]+', ketuk untuk menghapus':', kosong'}" ${order[i]===undefined?'disabled':''}>${order[i]===undefined?i+1:eventIcon(order[i])+chapter.choices[order[i]]}</button>`).join('')
 row.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{order.splice(+b.dataset.slot,1);sfx('click');sequence()})
 modal.querySelectorAll('[data-event]').forEach(b=>{
  const i=+b.dataset.event
  b.disabled=order.includes(i)
  b.onclick=e=>{
   if(order.includes(i))return
   order.push(i);sfx('click');$('#error').hidden=true;sequence()
   if(e.detail===0)(modal.querySelector('[data-event]:not(:disabled)')||modal.querySelector('[data-why]')).focus()
  }
 })
 $('#undo').onclick=()=>{order.pop();sfx('click');sequence()}
 $('#undo').disabled=order.length===0
}
function choose(){
 const timeCase=chapter.id===2
 const prompt=timeCase?`<div class="sort">
 <p>Ketuk peristiwa dari awal ke akhir.</p>
 <div class="sequence" id="lineup"></div>
 <div class="sequence" id="tiles">${[2,0,1].map(i=>`<button data-event="${i}">${eventIcon(i)}${chapter.choices[i]}</button>`).join('')}<button id="undo" aria-label="Batalkan terakhir">${icon('return')}</button></div></div>`:
 `<div class="people">${chapter.choices.map((r,i)=>`<button data-who="${i}">${portrait(i)}${r}</button>`).join('')}</div>`
 popup(`<h2>${chapter.prompt}</h2>${prompt}<h3>Apa buktinya?</h3><div class="choices">${options(chapter.reasons,'why')}</div>
 <p id="error" class="feedback" hidden></p><button id="confirm" class="action">Kunci jawaban ${icon('arrow')}</button>`)
 const select=(type,n)=>{
  modal.querySelectorAll('[data-'+type+']').forEach((b,i)=>{
   b.classList.toggle('selected',i===n)
   b.setAttribute('aria-pressed',i===n)
   b.onclick=()=>{sfx('click');if(type==='who')who=i;else why=i;select(type,i);$('#error').hidden=true}
  })
 }
 if(timeCase)sequence();else select('who',who)
 select('why',why)
 $('#confirm').onclick=()=>{
  if((timeCase?order.length!==3:who<0)||why<0){
   sfx('wrong');$('#error').hidden=false;$('#error').textContent=timeCase?'Lengkapi tiga urutan dan satu alasan.':'Pilih satu orang dan satu alasan.';return
  }
  const result=chapter.verdict(timeCase?order:who,why,state.got)
  retry();resolve(!!result.ok)
  if(result.ok){modal.close();film();return}
  const i=result.cam,ref=chapter.shots[i]
  // Move the tape back to the disputed observation without losing discoveries.
  setCamera(i,ref.at)
  cursor=pose().a.slice(0,2)
  popup(`<div class="eyebrow">Bukti belum cocok</div><h2>Coba telusuri lagi</h2><p>${result.msg}</p><button class="action" id="review">${icon('back')} Lihat ulang · ${ref.name}</button><button class="flat" id="fix">Koreksi jawaban</button>`)
  sfx('wrong');$('#fix').onclick=()=>{retry();choose()}
  $('#review').onclick=()=>{modal.close();sfx('tape');view.focus({preventScroll:true})}
 }
}
function film(){
 save();stop();stopSounds()
 panel.tabs(false)
 if(chapter.id===3)chapter.movie=reelCuts(chapter,state.handRoute)
 mood('film')
 mode='film';$('#app').className='film';document.activeElement?.blur()
 $('#strip').replaceChildren()
 const previews=chapter.id===3?chapter.movie.slice(0,3).map(([cam])=>[cam,chapter.shots[cam]||{at:1.25}]):chapter.shots.entries()
 for(const [cam,clue] of previews){
  const still=document.createElement('canvas')
  still.width=384;still.height=216
  const t=state.times[cam]??clue.at
  const [tx,ty]=focusAt(chapter,cam,t)
  render(still.getContext('2d'),{cam,t,zoom:cam===1?1.23:1.12,fx:tx,fy:ty,chapter:chapter.id,reduce})
  $('#strip').append(still)
 }
 resize();cursor=target=null;filmTime=0;filmStep=-1;previousFilm=null
 filmPaused=false;btn('#pauseFilm','pause','Jeda rekonstruksi')
 sfx('tape');ambience(true,true)
 montage()
}
$('#skip').onclick=()=>{if(mode==='film')finish()}
$('#pauseFilm').onclick=()=>{
 if(mode!=='film')return
 filmPaused=!filmPaused
 if(filmPaused)stopSounds()
 mood('film',filmPaused)
 btn('#pauseFilm',filmPaused?'play':'pause',filmPaused?'Lanjutkan rekonstruksi':'Jeda rekonstruksi')
}
function cues(cam,t0,t1,film=false){
 for(const [at,kind] of chapter.cues[cam]||[]){
  if(t0<at&&t1>=at){
   // Shots that overlap in time show the same strike from two angles.
   if(film&&(kind==='bell'||kind==='stamp')&&lastRing===at)continue
   if(film&&(kind==='bell'||kind==='stamp'))lastRing=at
   sfx(kind)
  }
 }
}
function montage(){
 const m=reconstruction(chapter,filmTime,reduce)
 if(!m){finish();return}
 const {cam,t,f,index,caption}=m
 if(index!==filmStep){
  for(let n=0;n<3;n++)$('#strip').children[n].className=chapter.id===3?(n===index?'highlight':n<index?'past':''):n===cam?'highlight':chapter.movie.slice(0,index).some(c=>c[0]===n)?'past':''
  $('#chapter b').textContent='0'+(index+1)+'  /  '+(chapter.shots[cam]?.name||(index===3?'Pengakuan':'Gelang'))
  filmStep=index;flash=reduce?0:.5;sfx(index===0?'found':'cut')
  if(index===0)lastRing=-1
  $('#subtitle').innerHTML='<span>'+caption+'</span>'
 }else cues(cam,previousFilm.t,t,true)
 if(chapter.id===3){
  const point=cam===3?(index===3?[370,210]:[680,319]):cam===0?[pose(cam,t).actionX+43,pose(cam,t).actionY-69]:pose(cam,t).a
  const strength=reduce?.3:step(f,.1,.48)*(1-step(f,.86,1))
  render(ctx,{...m,chapter:3,flash,reduce,spot:[...point,[176,155,191,index===3?218:128][cam],strength]})
  previousFilm=m;return
 }
 const seen=state.times[cam]??chapter.shots[cam].at
 const [x,y]=chapter.id===1?pose(cam,t).a:cam===0?(index===0?[335,269]:[489,280]):cam===1?[451,387]:[543,184]
 const [from,to]=chapter.movie[index].slice(1,3)
 const strength=clamp(1.1-Math.abs(t-clamp(seen,from+.55,to-.38))*.95,0,1)
 const radius=chapter.id===1?[99,114,175][cam]:cam===0?(index===0?166:312):cam===1?267:236
 render(ctx,{...m,chapter:chapter.id,flash,reduce,spot:[x,y,radius,reduce?.35:strength]})
 previousFilm=m
}
function finish(){
 if(mode!=='film')return
 mode='end';state.finished=true;persist()
 mood('end')
 const other=cases[chapter.id===1?1:0]
 const [title,line,punch]=chapter.ending
 popup(`<div id="endpic"></div><div class="eyebrow">${icon('check')} Kasus 0${chapter.id} tuntas</div>
 <h2>${title}</h2><p>${line}</p><p>${punch}</p>
 <div class="row"><button class="flat" id="rewatch">Putar ulang</button><button class="flat" id="again">Main lagi</button></div>
 <button class="action" id="other">Kasus 0${other.id} · ${other.title}${icon('arrow')}</button>
 <button id="exit">${challenge()?'Pulang':'Ke sampul'}</button>`,false)
 ambience(false);sfx('found')
 $('#rewatch').onclick=()=>{modal.close();film()}
 $('#again').onclick=()=>start(true)
 $('#other').onclick=()=>{toHome();pick(other.id);launch(false)}
 $('#exit').onclick=toHome
}
modal.addEventListener('cancel',e=>{if(mode==='end')e.preventDefault()})
modal.addEventListener('click',e=>{
 if(mode==='end'||e.target!==modal)return
 let r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
})
$('#play').onclick=play
$('#lens').onclick=()=>{
 if(target){clearDetail();sfx('click');return}
 stop();sfx('zoom')
 const [x,y]=cursor||[480,270]
 target={x,y,z:1.64};lensBtn();dirty=true
 announce('Diperbesar. Ketuk objek untuk memeriksanya.')
}
$('#speed').onclick=()=>{
 speed=speed===1?.5:speed===.5?2:1
 $('#speed').textContent=(speed===.5?'0,5':speed)+'×';sfx('click')
}
function seek(t){
 stop();endDetailLoop()
 if(!deckDrag&&!held)stopSounds(true)
 if(detail||target||cursor||shownHint?.level===3)clearDetail()
 setTime(t,true)
 if(!deckDrag)save()
}
tape.onpointerdown=()=>{stop();stopSounds();endDetailLoop();deckDrag=true}
tape.oninput=()=>seek(+tape.value)
tape.onchange=save
function releaseDrag(){if(deckDrag){deckDrag=false;save()}}
window.addEventListener('pointerup',releaseDrag)
window.addEventListener('pointercancel',releaseDrag)
for(let sign of [-1,1]){
 const b=$(sign===1?'#next':'#back')
 b.oncontextmenu=e=>e.preventDefault()
 b.onpointerdown=e=>{
  if(e.button!==0)return
  b.setPointerCapture(e.pointerId)
  stop();stopSounds();takeClipTime();clearDetail();held=sign;holdAt=performance.now()
 }
 b.onlostpointercapture=()=>{held=0;save()}
 b.onpointerup=()=>{
  if(held&&performance.now()-holdAt<260)seek(state.t+2*sign)
  held=0;save()
 }
 b.onclick=e=>{if(e.detail===0)seek((looping?.t??state.t)+2*sign)}
}
function rememberPress(e){dragStart={x:e.clientX,y:e.clientY}}
function ignoreDrag(e){return e.detail>0&&dragStart&&Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>12}
view.addEventListener('pointerdown',rememberPress)
view.addEventListener('click',e=>{
 if(mode!=='game'||split||ignoreDrag(e))return
 if(looping){endDetailLoop();return}
 // Hit test the latest painted pose, never a future position or the zoom goal.
 const frame=rendered?.cam===state.cam&&rendered?.chapter===chapter.id?rendered:{zoom,fx,fy}
 let r=view.getBoundingClientRect(),[cx,cy]=focusPoint(frame.fx,frame.fy,frame.zoom)
 let x=cx+((e.clientX-r.left)/r.width-.5)*960/frame.zoom
 let y=cy+((e.clientY-r.top)/r.height-.5)*540/frame.zoom
 if(e.detail===0)[x,y]=cursor||[cx,cy]
 look(x,y)
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||modal.open)return
 const k=e.key.toLowerCase()
 if(mode==='home'){
  if(k==='enter'&&!e.target.closest('button'))$('#start').click()
  else if(k==='1'||k==='2'||k==='3')document.querySelector('[data-case="'+k+'"]').click()
  return
 }
 if(mode==='film'&&k==='m'){$('#sound').click();return}
 if(mode==='film'&&k===' '){e.preventDefault();if(!e.repeat)$('#pauseFilm').click();return}
 if(mode!=='game')return
 if(chapter.id===3&&k==='m'){$('#sound').click();return}
 if(chapter.id===3&&panel.shortcut(e,k))return
 if(k==='escape'){if(split)closeSplit();else if(looping)endDetailLoop();else clearDetail();return}
 if(k==='m'){$('#sound').click();return}
 if(k==='h'&&!split){hint();return}
 if(k==='r'&&!e.repeat){watchDetail();return}
 if(k==='p'&&!e.repeat){pin();return}
 if(k==='b'&&!e.repeat){if(split)closeSplit();else compare();return}
 if(['1','2','3'].includes(k)){if(split)jumpPin(+k-1);else switchCamera(+k-1);return}
 if(k==='arrowleft'||k==='arrowright'){
  e.preventDefault();seek((looping?.t??state.t)+(k==='arrowleft'?-1:1)*(e.shiftKey?.1:.5));return
 }
 if(k===' '){
  e.preventDefault();if(!e.repeat)play();return
 }
 if(split){
  if(k==='enter'&&e.target.hasAttribute('data-sync'))selectPair(+e.target.dataset.sync)
  return
 }
 if(['w','a','s','d'].includes(k)){
  e.preventDefault();stop()
  const [x,y]=cursor||(target?[target.x,target.y]:[480,270])
  const keep=target?.z
  clearDetail();cursor=[clamp(x+(k==='a'?-36:k==='d'?36:0),0,960),clamp(y+(k==='w'?-36:k==='s'?36:0),0,540)]
  if(keep){target={x:cursor[0],y:cursor[1],z:keep};lensBtn()}
  view.focus({preventScroll:true});dirty=true;return
 }
 if(k==='enter'&&!e.target.closest('button')){
  e.preventDefault();look(...(cursor||(target?[target.x,target.y]:[480,270])))
  notes.querySelector('button')?.focus({preventScroll:true})
 }
})
function suspend(){
 if(mode==='game'){stop();endDetailLoop();save()}
 deckDrag=false;dragStart=null;previous=0;stopSounds()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{previous=0;dirty=true}})
window.addEventListener('pagehide',suspend)
window.addEventListener('blur',()=>{background=true;suspend()})
window.addEventListener('focus',()=>{background=false;previous=0;dirty=true})
function resize(){
 const w=$('#app').clientWidth,h=$('#app').clientHeight
 if(mode==='home'){
  weather.width=Math.min(w,1500);weather.height=Math.min(h,1200)
  drawHome()
 }else if(!split){
  let size=Math.min(1728,Math.max(960,Math.round(view.clientWidth*Math.min(devicePixelRatio,2)/16)*16))
  if(view.width!==size){view.width=size;view.height=size*9/16}
 }else{
  for(const context of pairCtx){
   const canvas=context.canvas
   const size=Math.min(1120,Math.max(608,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)/16)*16))
   canvas.width=size;canvas.height=size*9/16
  }
 }
 dirty=true
}
function drawHome(){
 const w=weather.width,h=weather.height,r=w/h,vertical=r<=1.1
 sky.clearRect(0,0,w,h)
 sky.save()
 if(vertical){
  sky.beginPath();sky.rect(0,h*.18,w,h*.6);sky.clip()
 }else{
  const width=Math.max(w,h*1.77778),height=width/1.77778
  sky.translate((w-width)*.63,(h-height)*.48);sky.scale(width/1672,height/941)
  sky.beginPath();sky.moveTo(509,200);sky.lineTo(812,160);sky.lineTo(795,251);sky.lineTo(627,409);sky.lineTo(509,430);sky.clip()
 }
 rain(sky,weatherTime,vertical?w:1672,vertical?h:941,vertical?39:360)
 sky.restore()
}
window.addEventListener('resize',resize)
resize()
let previous=0
function drawBoard(){
 if(split){
  pairCtx.forEach((context,i)=>render(context,{cam:state.pins[i].cam,t:state.t,chapter:chapter.id,reduce}))
  return
 }
 let point=cursor||(detail?.proof?(detail.mark||[detail.x,detail.y-(chapter.id===1?22:0)]):null)
 if(looping)point=null
 const params={cam:state.cam,t:looping?.t??state.t,zoom,fx,fy,mark:point,flash,chapter:chapter.id,reduce}
 render(ctx,params);rendered=params
}
function loop(now){
 requestAnimationFrame(loop)
 const dt=previous?Math.min(.08,(now-previous)/1000):0;previous=now
 if(document.hidden||background||mode==='end')return
 if(mode==='home'){
  weatherTime+=dt
  if(!reduce&&now-lastPaint>40){drawHome();lastPaint=now}
  return
 }
 flash=Math.max(0,flash-dt*5)
 if(mode==='film'){
  // Resizing a canvas clears its pixels. Repaint a paused reconstruction
  // at exactly the same instant, without another sound or advance.
  if(!filmPaused)filmTime+=dt
  if(!filmPaused||dirty){montage();dirty=false}
  return
 }
 if(chapter.id===3&&state.zone!=='rekam'){
  if(state.zone==='saksi'&&(!modal.open||dirty))panel.paint(modal.open?0:dt,dirty)
  dirty=false
  return
 }
 if(held&&now-holdAt>=260)setTime(state.t+dt*held*3.8,true)
 if(playing){
  const t0=state.t,t1=clamp(t0+dt*speed,0,gameDuration)
  state.t=t1;dirty=true
  if(now-lastPaint>30||t1===gameDuration){showClock();lastPaint=now}
  cues(state.cam,t0,t1)
  if(t1===gameDuration){stop();save();announce('Akhir rekaman. Putar untuk mengulang.')}
 }
 if(looping){
  const t0=looping.t
  looping.t+=dt*.73;dirty=true
  if(looping.t>=looping.end)endDetailLoop()
  else{cues(state.cam,t0,looping.t);showClock(looping.t)}
 }
 const z=looping?1:target?.z||1
 if(Math.abs(zoom-z)>.002||target&&(Math.abs(fx-target.x)>.2||Math.abs(fy-target.y)>.2)){
  const f=reduce?1:1-Math.exp(-dt*16)
  zoom=mix(zoom,z,f);fx=mix(fx,target?.x??480,f);fy=mix(fy,target?.y??270,f)
  if(Math.abs(zoom-z)<=.002)zoom=z
  dirty=true
 }
 if(dirty||flash){
  drawBoard()
  dirty=flash>0
 }
}
requestAnimationFrame(loop)

// Keep replay reads passive. No animation, sound or game advances here.
function snapshot(){
 const end=mode==='end',home=mode==='home',filmNow=mode==='film'
 const aux=chapter.id===3&&mode==='game'?panel.snapshot():null
 const item=filmNow||end?previousFilm:null
 const label=chapter.title+(home?'':aux?' · '+aux.area:item?' · Rekonstruksi':split?' · Bandingkan':' · '+shot().name+' '+moment(looping?.t??state.t))
 let action=home?'Kampung Apes  /  RT 11':item?.caption||aux?.action||notes.querySelector('h2')?.textContent||''
 if(modal.open)action=modal.querySelector('h2')?.textContent||action
 const at=looping?.t??state.t
 return {frame:aux?.frame||view,items:aux?.items,sketches:aux?.sketches,label,action,home,
  at,clock:!aux&&!item&&!home?chapter.stamp+moment(at).slice(3):'',
  cameras:split?state.pins.map(pin=>chapter.shots[pin.cam].name+' · '+moment(at)):null,
  pair:split?pairCtx.map(v=>v.canvas):null}
}
connect(snapshot)
if(muted)send('mute',{muted:true})
