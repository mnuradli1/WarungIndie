import {BONUS,join,canJoin} from './troli.mjs'
import {sightAt} from './sight.mjs'
import {make,update,stages,planRoute,photo,clamp,dist} from './game.mjs'
import {art,render,fx,resize,resetView,screenPoint,impact} from './render.mjs'
import * as audio from './audio.mjs'
import * as portal from './portal.mjs'
import * as actions from './aksi.mjs'
import {OPERASI,changePace,throwCoin} from './operasi.mjs'

const $=id=>document.getElementById(id)
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')
const stars=n=>'<div class="stars" aria-label="'+n+' dari 3 bintang">'+[0,1,2].map(i=>'<svg class="'+(n>i?'':'empty')+'"><use href="#star"/></svg>').join('')+'</div>'
const mini=(id,label,doIt=id)=>'<button class="miniBtn" data-do="'+doIt+'" aria-label="'+label+'" title="'+label+'">'+icon(id)+'</button>'
const action=(id,label,end='')=>'<button class="action" data-do="'+id+'">'+label+(end?icon(end):'')+'</button>'
const close='<button class="round close" data-do="close" aria-label="Tutup">'+icon('close')+'</button>'
const saveKey='pulang-duluan:rekor-v1'
const bonusKey='pulang-duluan:troli-v1'
let records=[],badges=0,sessionOnly=false
try{
 const saved=JSON.parse(localStorage.getItem(saveKey))
 if(Array.isArray(saved))for(const value of saved.slice(0,4)){
   if(!value||!Number.isFinite(value.score)||!Number.isFinite(value.stars))break
   records.push({score:value.score,stars:value.stars})
 }
 badges=(Number(localStorage.getItem(bonusKey))||0)&3
}catch{sessionOnly=true}
function save(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch{sessionOnly=true}}
const unlocked=()=>Math.min(stages.length-1,records.length)
const finalScore=()=>records.reduce((n,s)=>n+s.score,0)
let screen='home',g,returnTo,shakes=0,last=0,finish=0,clock=0,request=0,active=false,idle=0
let keys=new Set(),touch=null,axis={x:0,y:0},mix=0,panelRevision=0,fade
let points=[],mood=''
const coarse=matchMedia('(pointer:coarse)').matches
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const modal=$('modal')
for(let i=0;i<13;i++){
 const flower=document.createElement('i')
 flower.style.cssText='top:'+((i*31)%88)+'%;animation-delay:-'+(i*3.2)+'s;animation-duration:'+(8+i*.86)+'s;opacity:'+(i%3?.78:.46)
 $('petals').append(flower)
}
function speaker(){
 $('sound').innerHTML=icon(audio.muted?'off':'vol')
 $('sound').setAttribute('aria-label',audio.muted?'Nyalakan suara':'Matikan suara')
}
speaker()
function release(){
 const activeTouch=touch
 touch=null;axis={x:0,y:0};$('stick').hidden=true;keys.clear()
 if(g&&!g.planning)g.preview=null
 if(activeTouch?.el.hasPointerCapture(activeTouch.id))activeTouch.el.releasePointerCapture(activeTouch.id)
}
function overlay(mode,html,kind='',picture=null){
 release();screen=mode
 $('top').inert=$('playScreen').inert=$('homeScreen').inert=true
 $('veil').hidden=false;modal.className=kind;modal.innerHTML=html
 if(picture)modal.prepend(picture)
 // Let the browser lay out the comic panel before scrolling it or setting focus.
 // This keeps input and a pressure-sensitive synchronous layout out of the impact frame.
 const revision=++panelRevision
 const ready=()=>{
   if(panelRevision!==revision)return
   modal.scrollTop=0
   if(!modal.contains(document.activeElement))modal.querySelector('.action, .row:not([disabled])')?.focus({preventScroll:true})
 }
 if(kind.startsWith('result'))requestAnimationFrame(ready)
 else requestAnimationFrame(()=>requestAnimationFrame(ready))
 audio.quiet()
}
function dismiss(){
 $('veil').hidden=true;modal.innerHTML=''
 $('top').inert=$('playScreen').inert=$('homeScreen').inert=false
 panelRevision++
}
function home(){
 screen='home';g=null;release();dismiss()
 $('playScreen').hidden=$('pauseBtn').hidden=$('planBtn').hidden=true
 $('homeScreen').hidden=$('help').hidden=false
 $('start').querySelector('span').textContent=records.length>0&&records.length<4?'Lanjut kabur':'Mulai kabur'
 audio.reset();audio.mix(.18)
}
function help(op=g?!!g.op:!!portal.mode){
 if(screen!=='help')returnTo=screen
 const common='<div><i>'+icon('road')+'</i><span>Ketuk lantai, seret, pakai WASD atau panah. Rute (R) berhenti untuk menandai 4 tujuan.</span></div>'
 const classic='<div><i>1</i><span>Ambil tas merah, lalu cari pintu hijau.</span></div>'+
 '<div><i>!</i><span>Jauhkan titik kakimu dari sorot dan kaki tante. Berlindung di balik meja atau lingkaran hijau.</span></div>'+
 '<div><i>'+icon('camera')+'</i><span>Foto atau Spasi membuat tante berpose selama 2,85 detik. Cuma sekali!</span></div>'+
 '<div><i>'+icon('cart')+'</i><span>Di Balik Troli. Dekati troli dan tekan Ikut (E). Bergerak sendiri untuk turun.</span></div>'
 const tab=op?'<button class="otherTips" data-do="howClassic">Klasik</button>':'<button class="otherTips" data-do="howOp">Operasi</button>'
 overlay('help',close+'<h2 id="heading">'+(op?'Operasi Kabur':'Cara kabur')+'</h2><div class="tips">'+common+
 (op?actions.howTo(icon):classic)+'</div><div class="buttons">'+tab+action('close','Mengerti')+'</div>','instructions')
}
function chapters(){
 overlay('chapters',close+'<h2 id="heading">Pilih babak</h2><div class="chapters">'+stages.map((l,i)=>
 '<button data-do="go'+i+'" class="row" '+(i>unlocked()?'disabled':'')+'><b>0'+(i+1)+'</b>'+l.title+
 (i>unlocked()?icon('lock'):stars(records[i]?.stars||0))+'</button>').join('')+'</div>'+
 '<p class="small">Total skor terbaik <b>'+fmt(finalScore())+'</b>'+(sessionOnly?' · Sesi ini':'')+'</p>'+
 '<button class="extra" data-do="troli">'+icon('cart')+' Di Balik Troli · '+((badges&1)+((badges&2)>>1))+'/2 rute</button>')
}
function pause(){
 if(!g||g.outcome)return
 overlay('pause','<div class="eyebrow">'+(g.op?portal.label:g.cart?g.level.title:'Babak '+(g.index+1)+' / 4')+'</div><h2 id="heading">Jeda dulu</h2><p>'+g.level.hint+'</p>'+
 '<div class="buttons">'+mini('home','Menu utama')+action('resume','Lanjut','play')+mini('again','Ulang babak','retry')+'</div>'+
 '<button class="subtle" data-do="help">Cara main</button>')
}
function resume(){
 dismiss();release();screen='play';last=performance.now();audio.mix(mix)
 schedule()
}
function fromSide(q){
 const dx=q.x-g.hero.x,dy=q.y-g.hero.y
 return Math.abs(dx)>Math.abs(dy)?(dx<0?'kiri':'kanan'):(dy<0?'atas':'bawah')
}
function lesson(){
 const q=g.caughtBy,dir=fromSide(q)
 if(g.close)return 'Kakimu masuk lingkaran Tante '+q.name+'. Sisakan jarak meski ia membelakangi kamu.'
 const who='Tante '+q.name+' melihat dari '+dir+'. '
 if(g.op)return actions.advice(g,who)
 if(g.cart){
   if(q.i===2)return who+'Tunggu di balik meja sampai sorot melewati tas.'
   if(g.cart.stop===1||g.cart.trips===1)return who+'Tunggu di lingkaran foto dan ikut troli lagi saat menuju kanan.'
   return who+'Jaga troli di antara kalian atau ambil jalur di bawah meja.'
 }
 const group=g.groups.find(o=>dist(o,g.hero)<118)
 if(group)return who+'Masukkan titik di kakimu ke lingkaran hijau untuk berbaur.'
 const prop=g.props.slice().sort((a,b)=>dist(a,g.hero)-dist(b,g.hero))[0]
 if(dist(prop,g.hero)<115)return who+'Posisikan '+({p:'pilar',t:'meja',b:'meja',f:'pot bunga',s:'pengeras suara'})[prop.type]+' di antara kalian.'
 return who+(g.photos?'Tekan Foto sebelum garis merah penuh.':'Tunggu sorot lewat di balik dekorasi.')
}
function saveWin(){
 if(g.op)return
 if(g.cart){
   if(g.cart.coveredDistance>=260)badges|=1
   if(g.bags)badges|=2
   save(bonusKey,badges)
 }else{
   const old=records[g.index]
   records[g.index]={score:Math.max(g.points,old?.score||0),stars:Math.max(g.stars,old?.stars||0)}
   save(saveKey,records)
 }
}
function result(){
 const won=g.outcome==='won',final=g.index===3,bonus=!!g.cart
 shakes=0
 const homeBtn=mini('home','Menu utama')
 if(g.op){
   overlay(won?'won':'caught',actions.summary(g,homeBtn,action,lesson),'result operationResult',panels[won?0:1])
   return
 }
 const retry=mini('again','Ulang babak','retry')
 const quote=['“Lho, kok buru-buru? Kapan nyusul?”','“Eh, ini anaknya siapa, ya?”','“Mau ke mana? Satu lagu dulu, dong!”','“Baru datang, kok udah mau pulang?”','“Mas katering, sini dulu! Eh, kamu toh!”'][g.index]
 const badgesHere=bonus?'<div class="stamps"><span class="'+(badges&1?'got':'')+'">'+icon('cart')+' Troli</span><span class="'+(badges&2?'got':'')+'"><img alt="" src="./assets/tas.svg"> Tas</span></div>':''
 const note=bonus?(badges===3?'Dua rute beres! Tante masih antre tumpeng.':badges&1?'Coba jalur di bawah meja dan bawa tas merah.':'Coba ikuti troli dari kiri sampai kanan.'):(final?'Empat babak beres! Total skor terbaik '+fmt(finalScore())+'.':(g.bags!==3?'Kumpulkan 3 tas untuk tambahan bintang.':g.miss?'Lolos tanpa salaman untuk bintang ketiga.':'Bersih! Nggak ada yang sempat tanya jodoh.'))
 const info=won?(bonus?badgesHere:stars(g.stars))+
 '<div class="stats"><span>'+g.bags+'/'+g.gifts.length+' tas</span> · <span>'+g.miss+'× salaman</span> · <b>'+fmt(g.points)+' poin</b></div>'+
 '<p class="small">'+note+(sessionOnly?' Progres hanya tersimpan sampai halaman ditutup.':'')+'</p>'+
 '<div class="buttons">'+homeBtn+(bonus?action('troli','Coba lagi','again'):action(final?'replay':'next',final?'Main lagi':'Babak '+(g.index+2),'arrow')+retry)+'</div>':
 '<p class="quote">'+quote+'</p><p class="small lesson">'+lesson()+'</p><div class="buttons">'+homeBtn+action('shake','Salaman · 0/3')+'</div>'
 overlay(won?'won':'caught','<div class="body"><h2 id="heading">'+
 (won?(final?'Berhasil pulang!':bonus&&g.bags?'Tasnya aman!':'Lolos!'):'Ketahuan!')+'</h2>'+info+'</div>','result',panels[won?0:1])
}
async function start(i,miss=0){
 if(screen==='loading')return
 const repeat=g?.index===i&&!g.planning&&!$('playScreen').hidden
 screen='loading';$('load').hidden=false
 try{await art}catch{$('load').innerHTML='<div>Ilustrasi gagal dimuat.<br><button class="action" data-do="reload">Muat ulang</button></div>';return}
 $('load').hidden=true
 release();dismiss();audio.reset()
 g=make(i,miss,portal.seed);finish=0;mix=0;active=false;idle=0;points=[];mood=''
 g.look=g.hero.look=portal.look
 actions.controls(g)
 $('homeScreen').hidden=$('help').hidden=true
 $('playScreen').hidden=$('pauseBtn').hidden=$('planBtn').hidden=false
 $('playScreen').classList.toggle('buffet',!!g.cart)
 $('follow').hidden=!g.cart
 $('level').textContent=g.op?'MISI':g.cart?'BONUS':'0'+(i+1)+'/04'
 $('levelName').textContent=g.level.title
 fade?.cancel()
 if(!repeat&&!reducedMotion.matches){
   $('transition').hidden=false
   fade=$('transition').animate?.([{opacity:.9},{opacity:0}],{duration:220,easing:'ease-out'})
 }
 resetView(g);refresh()
 // onSize() also runs under an open panel. A retry therefore already has a
 // correctly sized canvas and floor, including after an orientation change.
 if(!repeat)resize(g)
 screen='play';last=performance.now()
 portal.began(g)
 if(miss)audio.sound('shake',g)
 audio.mix();schedule()
}
function beginAction(){
 active=g.started=true;idle=0
}
function snap(){
 if(screen!=='play'||g.outcome)return
 if(g.op){startPlan(true);return}
 if(photo(g))beginAction()
}
function follow(){
 if(screen==='play'&&g.cart&&join(g)){beginAction();release()}
}
function riskDots(path){
 const dots=[]
 let a=g.hero
 for(const b of path){
   const len=dist(a,b)
   for(let j=9;j<len;j+=18){
     const x=a.x+(b.x-a.x)*j/len,y=a.y+(b.y-a.y)*j/len
     if(g.guards.some(q=>sightAt(g,q,x,y)))dots.push({x,y})
   }
   a=b
 }
 return dots
}
function addPoint(dest){
 if(points.length>=4)points.pop()
 if(dist(dest,points.at(-1)||g.hero)>4)points.push({x:dest.x,y:dest.y})
 updatePlan()
 audio.sound('tap')
}
function updatePlan(){
 if(g.aiming){
   $('throwCoin').disabled=!g.cursor
   $('planner').querySelector('.planTitle span').textContent=coarse?'Ketuk lantai. Tante menoleh ke koin!':'Klik lantai atau bidik dengan panah + Spasi.'
   $('planNote').textContent='Arahkan ke samping tante. Lewati belakangnya. Seret untuk membidik, lepas untuk melempar.'
   render(g,0,clock,0)
   return
 }
 g.preview=planRoute(g,points)
 g.risk=riskDots(g.preview)
 $('planNote').textContent=!points.length?(coarse?'Ketuk tujuan berurutan. Tante akan bergerak lagi saat kamu jalan.':'Klik lantai atau pakai panah dan Spasi untuk menandai titik.'):
  g.risk.length?'Titik merah sedang disorot. Perhatikan saat tante berbalik.':'Jalur bebas sekarang. Tetap awasi tante saat berjalan.'
 const compact=matchMedia('(min-aspect-ratio:4/5)').matches
 $('planner').querySelector('.planTitle span').textContent=compact&&points.length?(g.risk.length?'Titik merah sedang disorot tante.':'Jalur bebas sekarang. Awasi tante!'):'Waktu berhenti. Tandai sampai 4 titik.'
 $('undoPoint').disabled=!points.length
 $('goPlan').disabled=!g.preview.length
 $('goPlan').querySelector('b').textContent=points.length+'/4'
 render(g,0,clock,0)
}
function startPlan(aim=false){
 if(screen!=='play'||g.outcome||aim&&(!g.op||g.op.shot||!g.op.coins))return
 if(g.op?.meet){g.op.meet=null;g.hero.hand=0}
 release();g.planning=true;points=[];screen='plan'
 g.aiming=aim;g.cursor=aim?{x:500,y:148}:null;g.preview=[];g.risk=[]
 $('planner').querySelector('strong').textContent=aim?'Sawer':'Atur rute'
 $('planner').setAttribute('aria-label',aim?'Bidik saweran':'Pilih rute')
 $('undoPoint').hidden=$('goPlan').hidden=aim
 $('throwCoin').hidden=!aim
 $('planner').hidden=false;$('top').hidden=true
 $('playScreen').classList.add('overview')
 resize(g);updatePlan();audio.quiet()
}
function endPlan(go){
 if(screen!=='plan')return
 if(go&&g.aiming){
   if(!throwCoin(g,g.cursor))return
   beginAction()
 }else if(go&&g.preview.length){
   g.path=g.preview;if(g.cart)g.cart.following=false
   beginAction()
 }
 g.aiming=g.planning=false;g.risk=null;g.preview=null;g.cursor=null;release()
 $('planner').hidden=true;$('top').hidden=false
 $('playScreen').classList.remove('overview')
 resize(g);resume()
}
function press(cmd){
 if(cmd==='sound'){audio.mute();speaker();portal.mute(audio.muted);audio.sound('ui');return}
 if(!['photo','shake','follow','sneak','throw'].includes(cmd))audio.sound('ui')
 switch(cmd){
  case 'reload':location.reload();break
  case 'home':home();break
  case 'help':help();break
  case 'howClassic':help(false);break
  case 'howOp':help(true);break
  case 'chapters':chapters();break
  case 'close':screen==='help'&&returnTo==='pause'?pause():home();break
  case 'start':start(records.length===4?0:unlocked());break
  case 'troli':start(BONUS);break
  case 'operasi':start(OPERASI);break
  case 'coin':snap();break
  case 'throw':if(g?.aiming)endPlan(true);break
  case 'sneak':if(screen==='play'&&changePace(g))beginAction();break
  case 'pause':pause();break
  case 'resume':resume();break
  case 'retry':start(g.index,g.op&&g.outcome==='caught'?1:0);break
  case 'next':start(g.index+1);break
  case 'replay':start(0);break
  case 'photo':snap();break
  case 'plan':startPlan();break
  case 'cancel':endPlan(false);break
  case 'goPlan':endPlan(true);break
  case 'undo':points.pop();updatePlan();break
  case 'follow':follow();break
  case 'shake':
   if(screen!=='caught')break
   shakes++
   if(shakes>=3){start(g.index,g.miss+1);break}
   audio.sound('shake',g)
   modal.querySelector('.action').textContent='Salaman · '+shakes+'/3'
   modal.querySelector('.quote').textContent=shakes===1?'“Eh, tunggu… satu lagi!”':'“Salam buat Ibu, ya!”'
   if(!reducedMotion.matches){
     modal.querySelector('.panel').animate?.([{transform:'scale(1.03) translateY(4px)'},{transform:'scale(1.045) translateY(-4px)'},{transform:'none'}],{duration:170,easing:'ease-out'})
   }
   break
  default:if(cmd.startsWith('go')&&Number(cmd[2])<=unlocked())start(Number(cmd[2]))
 }
}

// The emergency shutter responds on contact instead of waiting for finger lift.
$('photo').addEventListener('pointerdown',e=>{
 if(e.button===0&&e.isPrimary&&screen==='play'&&!$('photo').disabled){audio.unlock();snap()}
})
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-do]')
 if(btn&&!btn.disabled){audio.unlock();press(btn.dataset.do)}
})
const movement=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS']
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.code==='Tab')return
 if(e.repeat&&['Space','Enter','Escape','KeyP','KeyM','KeyE','KeyR','KeyC'].includes(e.code)){e.preventDefault();return}
 audio.unlock()
 if(e.code==='KeyM'){press('sound');return}
 if(screen==='plan'){
   if(movement.includes(e.code)){
     e.preventDefault()
     const p=g.cursor||{x:g.hero.x,y:g.hero.y}
     const delta=e.shiftKey?8:34
     const k=movement.indexOf(e.code)%4
     g.cursor={x:clamp(p.x+delta*[0,0,-1,1][k],28,972),y:clamp(p.y+delta*[-1,1,0,0][k],119,548)}
     render(g,0,clock,0)
   }
   if(g.aiming){
     if(e.code==='Space'||e.code==='Enter'&&!e.target.closest('button')){e.preventDefault();endPlan(true)}
     if(e.code==='Escape'||e.code==='KeyP')press('cancel')
     return
   }
   if(e.code==='Space'&&g.cursor){e.preventDefault();addPoint(g.cursor)}
   if(e.code==='Escape'||e.code==='KeyP')press('cancel')
   if(e.code==='Backspace'){e.preventDefault();press('undo')}
   if(e.code==='KeyR'||e.code==='Enter'&&!e.target.closest('button'))press('goPlan')
   return
 }
 if(e.code==='Escape'||e.code==='KeyP'){
  if(screen==='play')pause()
  else if(screen==='pause')resume()
  else if(['chapters','help'].includes(screen))press('close')
  return
 }
 if(screen==='play'){
   if(g.outcome)return
   if(movement.includes(e.code)){
     e.preventDefault();keys.add(e.code);beginAction()
   }
   if(e.code==='Space'){e.preventDefault();snap()}
   if(e.code==='KeyR')press('plan')
   if(e.code==='KeyE')follow()
   if(g.op&&e.code==='KeyC')press('sneak')
 }else if((e.code==='Enter'||e.code==='Space')&&!e.target.closest('button')){
   const d={home:portal.mode?'operasi':'start',help:'close',pause:'resume',caught:g?.op?'retry':'shake',won:g?.op?'retry':g?.cart?'troli':g?.index===3?'replay':'next'}[screen]
   if(d){e.preventDefault();press(d)}
 }
})
document.addEventListener('keyup',e=>keys.delete(e.code))
function goalAt(e,map){
 const p=screenPoint(e.clientX,e.clientY,map,g)
 // Snap the drawing of the bag or arch to its floor position.
 if(g.aiming)return {x:clamp(p.x,28,972),y:clamp(p.y,119,548)}
 if(g.op){
   const {key,guests,gates}=g.op
   const spots=[...guests,...gates,...(key.got?[]:[key]),...g.groups]
   const goal=spots.find(v=>map?Math.hypot(v.x-p.x,(v.y-p.y)*.82)<55:
     Math.abs(v.x-p.x)<(v.open!==undefined?59:44)&&p.y<=v.y+44&&p.y>=v.y-(v.item||v.open!==undefined?131:67))
   return goal?{x:goal.x,y:goal.y}:p
 }
 const spot=[g.exit,...g.gifts.filter(a=>!a.got),...g.groups]
 const target=map?spot.find(a=>Math.hypot(a.x-p.x,(a.y-p.y)*.82)<48):
   spot.find(a=>Math.abs(a.x-p.x)<(a===g.exit?55:32)&&p.y<a.y+22&&p.y>a.y-(a===g.exit?101:49))
 if(target)return {x:target.x,y:target.y}
 if(!g.planning&&g.cart&&Math.abs(g.cart.x-p.x)<72&&p.y>g.cart.y-102&&p.y<g.cart.y+23)return {board:true}
 return p
}
function pointerStart(e){
 if(!['play','plan'].includes(screen)||g.outcome||e.button!==0||touch)return
 audio.unlock();e.preventDefault()
 const el=e.currentTarget,map=el===$('map'),goal=goalAt(e,map)
 el.setPointerCapture(e.pointerId)
 touch={el,id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,goal,map}
 if(g.aiming){g.cursor=goal;render(g,0,clock,0);return}
 if(screen==='plan'||goal.board)return
 if(g.cart)g.cart.following=false
 g.path=[];g.preview=planRoute(g,[goal])
}
function pointerMove(e){
 if(screen==='plan'&&g.aiming&&(!touch||touch.id===e.pointerId)){
   g.cursor=goalAt(e,false);render(g,0,clock,0);return
 }
 if(!touch||e.pointerId!==touch.id)return
 const dx=e.clientX-touch.x,dy=e.clientY-touch.y,d=Math.hypot(dx,dy)
 if(!touch.drag&&d<8)return
 touch.drag=true
 if(screen!=='play'||touch.map)return
 beginAction();g.preview=null;g.path=[]
 if(g.cart)g.cart.following=false
 const m=Math.max(35,d),stick=$('stick')
 axis={x:dx/m,y:dy/m}
 stick.hidden=false;stick.style.left=touch.x+'px';stick.style.top=touch.y+'px'
 stick.firstElementChild.style.transform='translate('+axis.x*33+'px,'+axis.y*33+'px)'
}
function pointerEnd(e){
 if(!touch||e.pointerId!==touch.id)return
 const {goal,drag,map}=touch
 touch=null;axis={x:0,y:0};$('stick').hidden=true
 if(g.outcome)return
 if(screen==='plan'){
   if(g.aiming){g.cursor=goalAt(e,false);endPlan(true);return}
   if(drag)return
   g.cursor=null;addPoint(goal)
 }else if(screen==='play'){
   g.preview=null
   if(drag&&!map)return
   const dest=drag&&map?goalAt(e,map):goal
   if(dest.board){follow();return}
   g.path=planRoute(g,[dest]);beginAction();audio.sound('tap')
 }
}
for(const el of [$('view'),$('map')]){
 el.addEventListener('pointerdown',pointerStart)
 el.addEventListener('pointermove',pointerMove)
 el.addEventListener('pointerup',pointerEnd)
 for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,e=>{if(e.pointerId===touch?.id)release()})
 el.addEventListener('contextmenu',e=>e.preventDefault())
}
function tip(){
 const c=g.cart
 if(g.outcome)return g.outcome==='caught'?'Waduh, harus salaman lagi!':'Lolos!'
 if(g.watched)return 'Tante '+g.cause.name+' di '+fromSide(g.cause)+'! '+(g.photos?'Foto atau menjauh!':'Keluar dari sorot merah!')
 if(g.heat)return 'Lepas dari tatapan. Tetap di luar sorot!'
 if(g.relief)return 'Nyaris! Tante lanjut ngerumpi.'
 if(g.flash)return 'Semua tante berpose. Jalan sekarang!'
 if(g.op)return actions.instruction(g,coarse)
 if(c){
   if(c.waitingForSpace)return 'Minggir sedikit supaya troli bisa lewat.'
   if(c.hint)return 'Dekati troli dari bawah, lalu tekan Ikut.'
   if(c.warning&&c.following)return c.stop===0?'Troli mengerem. Tunggu di rombongan foto.':'Troli mengerem. Siap turun!'
   if(c.following)return 'Tetap di balik troli. Gerakkan sendiri untuk turun.'
   if(g.hidden)return c.dir>0&&canJoin(g)?'Tekan Ikut lagi untuk menyeberang.':'Tunggu troli ke kanan atau ambil tas saat tante menoleh.'
   if(c.stop===2&&g.hero.x>760||g.hero.x>838)return 'Pintu keluar di kanan. Ketuk gerbang!'
   if(g.hero.y>=421)return g.bags?'Bawa tas ke gerbang sebelah kanan.':'Tunggu tante menoleh, lalu ambil tas.'
   if(!c.started)return 'Tekan Ikut atau ambil tas di bawah meja.'
   if(c.cover)return 'Troli menghalangi tatapan. Ikuti rodanya!'
   if(canJoin(g)&&c.dir>0)return 'Tekan Ikut untuk menyusuri karpet.'
   return 'Tunggu troli ke kanan atau lewat bawah meja.'
 }
 if(g.hidden)return 'Aman di rombongan foto. Tunggu celah!'
 if(g.bags<g.need)return 'Titipan keluarga! Ambil '+(g.need-g.bags)+' tas lagi sebelum keluar.'
 if(!active){
   if(g.miss)return 'Coba Rute untuk mencari jalan lain.'
   return coarse?'Ketuk tas merah atau seret untuk jalan.':'Klik tas merah atau jalan dengan WASD.'
 }
 if(g.t<4+(g.wait||0))return g.index?'Titipan lengkap! Cari gerbang KELUAR.':'Ke pintu hijau. Hindari sorot jingga!'
 if(idle>5)return g.level.hint
 return g.photos?(coarse?'Tekan Foto saat tante menoleh ke arahmu.':'Spasi untuk mengalihkan perhatian tante.'):'Gunakan dekorasi untuk sembunyi.'
}
function refresh(){
 const h=$('hint'),b=$('photo')
 if(g.op)actions.inventory(g)
 const str=g.bags+'/'+g.gifts.length
 if($('bag').textContent!==str)$('bag').textContent=str
 if(b.disabled!==(!g.photos||g.flash>0))b.disabled=!g.photos||g.flash>0
 b.classList.toggle('busy',g.flash>0)
 const n=g.flash>0?(Math.ceil(g.flash*10)/10).toFixed(1).replace('.',','):String(g.photos)
 if(b.lastElementChild.textContent!==n)b.lastElementChild.textContent=n
 if(g.cart){
   const u=$('follow'),f=g.cart.following
   if(u.lastElementChild.textContent!==(f?'Turun':'Ikut')){
     u.lastElementChild.textContent=f?'Turun':'Ikut'
     u.setAttribute('aria-label',f?'Berhenti mengikuti troli':'Ikuti troli')
   }
   u.classList.toggle('ready',!f&&canJoin(g))
 }
 const message=tip()
 if(h.textContent!==message){
   h.textContent=message
   h.className=g.watched?'red':g.hidden||g.flash||g.relief||g.heat?'green':''
 }
}
function held(...codes){return Number(codes.some(k=>keys.has(k)))}
function tick(now){
 request=0
 if(screen!=='play')return
 let dt=clamp((now-last)*.001,0,.08);last=now;clock+=dt
 const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+axis.x,y=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+axis.y
 if(!g.outcome){
   idle=x||y||g.path.length||g.cart?.following?0:idle+dt
   let time=dt
   while(time>0.00001){
     const step=Math.min(1/60,time)
     update(g,step,{x,y});time-=step
   }
   if(!active)g.wait=g.t
   for(const id of g.events){audio.sound(id,g);fx(id,g);portal.moment(id,g)}
   g.events.length=0
   const v=g.outcome==='caught'?1.2:g.outcome==='won'?1:g.heat>0?.16+.84*g.heat:g.flash?.33:0
   const style=g.op?.shot?'sawer':g.hero.sneak?'sneak':''
   if(style!==mood||Math.abs(mix-v)>.018||v===0&&mix!==0){mood=style;audio.mix(v,false,mood);mix=v}
   audio.cartSound(g,dt)
   refresh()
   if(g.outcome)release()
   render(g,dt,clock,finish)
   if(g.outcome){
     if(g.outcome==='won')saveWin()
     impact(g)
     portal.result(g)
   }
 }else finish+=dt
 if(g.outcome&&finish>.44)result()
 else schedule()
}
function schedule(){if(!request)request=requestAnimationFrame(tick)}
function onSize(){
 if(!g)return
 release();resize(g)
 if(screen==='plan')updatePlan()
 else if(screen!=='play'||g.outcome)render(g,0,clock,finish)
}
window.addEventListener('resize',onSize)
function abandon(){
 if(screen==='play')pause()
 release();audio.background()
}
window.addEventListener('blur',abandon)
window.addEventListener('pagehide',abandon)
document.addEventListener('visibilitychange',()=>{if(document.hidden)abandon()})
art.catch(()=>{})
const panels=['lolos','salaman'].map(file=>{
  const im=new Image();im.className='panel';im.alt='';im.src='./assets/'+file+'.webp';im.decode().catch(()=>{});return im
})
actions.invitation()
home()
portal.connect(audio,()=>g)
