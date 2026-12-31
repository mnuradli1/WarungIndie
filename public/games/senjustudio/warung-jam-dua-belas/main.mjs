import {warga,clues,total,shift,jam,decide,next,poses,phaseOf,panelIndex,period,area,explanation,evidence} from './aturan.mjs'
import {scene} from './adegan.mjs'
import {Suara} from './suara.mjs'
import {stations,rounds,endings,memoryShift,settleMemory,nextMemory,memoryProof,stampText} from './ingatan.mjs'
import {portal} from './portal.mjs'

const $=id=>document.getElementById(id), child=id=>$(id).querySelector('span')
const show=(id,b)=>{$(id).hidden=!b}
const audio=new Suara(),display=scene($('world'))
const prefs=matchMedia('(prefers-reduced-motion: reduce)')
const playing=()=>['night','day','lesson','choice'].includes(s.screen)
const read=key=>{try{return localStorage.getItem(key)}catch{return null}}
let motionSetting=read('wd12-motion')
const s={screen:'intro',visit:null,night:1,clock:0,t:0,phase:0,arrival:0,focus:0,settle:0,held:false,
  limited:motionSetting===null?prefs.matches:motionSetting==='1',result:null,elapsed:0,review:false,serving:false,
  errors:0,tension:0,lesson:-1,end:null}
let run,day=0,block=false,manualMode='',ready=false,pending=null
let transition=null,highlight=0,previousTime=0,dirty=true
const bridge=portal(audio,display,s,()=>run)
const launch=bridge.launch,direct=launch.classic===2
const challengeSeed=launch.seed||(launch.mode==='day'?new Date().toISOString().slice(0,10).replaceAll('-',''):launch.mode==='friend'?'SAHABAT11':'CERITA11')
const baseWorldLabel=$('world').getAttribute('aria-label')
s.look=launch.look
$('game').dataset.look=launch.look
if(launch.challenge){
  const names={day:'Tantangan harian',friend:'Tantangan teman',story:'Cerita gang'}
  $('game').classList.add('challenge')
  $('tagline').textContent=names[launch.mode]+'  ·  '+challengeSeed
  $('memory').className='brush gold'
  $('play').className='link'
  $('play').firstChild.textContent='Malam Pertama '
  $('extra').prepend($('play'))
  document.querySelector('.opening').prepend($('memory'))
}else if(launch.badCode)$('tagline').textContent='Kode tidak sah. Pilih malam bebas.'

if(direct){
  $('play').firstChild.textContent='Malam Kedua '
  $('second').lastChild.textContent='Malam Pertama'
}
function motionUI(){
  $('motion').setAttribute('aria-checked',String(s.limited))
  $('game').classList.toggle('limited',s.limited);dirty=true
}
motionUI()
prefs.addEventListener?.('change',()=>{if(motionSetting===null){s.limited=prefs.matches;motionUI()}})
function muteLabel(){
  $('audio').querySelector('use').setAttribute('href',audio.muted?'#ico-silent':'#ico-volume')
  $('audio').setAttribute('aria-label',audio.muted?'Nyalakan suara':'Matikan suara')
  $('audio').setAttribute('aria-pressed',String(audio.muted))
}
muteLabel()
function trigger(id,fn){
  $(id).addEventListener('click',()=>{
    if(block)return
    audio.start()
    fn()
  })
}
function toggle(){audio.toggle();muteLabel();bridge.mute();if(!audio.muted)audio.tick()}
trigger('audio',toggle)
trigger('motion',()=>{
  s.limited=!s.limited;motionSetting=s.limited?'1':'0'
  try{localStorage.setItem('wd12-motion',motionSetting)}catch{}
  motionUI();audio.tick()
})
function screen(type,number=1){
  Object.assign(s,{screen:type,night:number,t:0,phase:0,arrival:0,focus:0,settle:0,held:false,result:null,elapsed:0,
    review:false,serving:false,lesson:-1,end:type==='end'?run.result.end:null})
  Object.assign($('game').dataset,{screen:type,night:number,end:s.end||'',review:false,paused:false,focus:0})
  $('game').classList.toggle('ingatan',number===3)
  show('intro',type==='intro');show('brand',!playing());show('ending',type==='end')
  for(const id of ['table','info','notes'])show(id,playing())
  show('lives',type==='night')
  show('dayActions',type==='day');show('choices',type==='night');show('answer',false)
  show('lessonActions',type==='lesson');show('fork',type==='choice')
  show('signHint',false);show('bill',false)
  $('world').setAttribute('aria-label',number===3?'Pelita di kiri, cangkir di tengah dan kaca kecil di kanan. Ketuk meja atau tekan 4.':baseWorldLabel)
  s.receipts=number===3?run.receipts:null
  s.ending=number===3?run.ending:null
  $('game').dataset.route=number===3?run.route||'awal':''
  s.errors=type==='night'||type==='choice'?3-run.lives:0
  s.tension=type==='night'?Math.min(1,(run.index+s.errors)/(number===3?rounds:total)):0
  audio.mix(s.end||type,s.tension,false,0)
  display.resize();dirty=true;highlight=0
}
function caption(name,text,wrong=false){
  $('name').className=wrong?'wrong':''
  $('name').textContent=name
  $('line').textContent=text
  if(!s.limited)$('caption').animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:265})
}
function controlLabels(){
  const label=s.held?'Lanjutkan gerak':'Tahan gerak'
  $('hold').setAttribute('aria-label',label)
  $('hold').title=label+' (R)'
  $('hold').querySelector('use').setAttribute('href',s.held?'#ico-play':'#ico-stop')
  show('step',s.held);show('frameNumber',s.held)
  $('frameNumber').textContent='Pose '+(panelIndex(s.phase)+1)+' / '+poses.length
  $('game').dataset.paused=s.held
  const target=s.focus?'Kembali':s.night>=2?'Amati meja':'Amati wajah'
  child('inspect').textContent=target
  $('inspect').setAttribute('aria-label',target)
  $('inspect').title=target
  $('inspect').querySelector('use').setAttribute('href',s.focus?'#ico-close':'#ico-zoom')
  $('world').style.cursor=s.focus?'zoom-out':'zoom-in'
  $('game').dataset.focus=s.focus
  const canInspect=playing()&&s.screen!=='choice'&&!s.serving&&(!s.result||s.review)
  show('inspect',canInspect);show('frameControls',canInspect)
  dirty=true
}
function focus(zone){
  if(s.focus!==zone)s.settle=s.limited?0:.32
  s.focus=zone;controlLabels()
  audio.mix(undefined,undefined,undefined,zone)
}
function inspecting(){
  return playing()&&s.screen!=='choice'&&!block&&!$('manual').open&&(!s.result||s.review)&&!s.serving
}
function zoom(zone){
  if(!inspecting()||zone===4&&s.night<2)return
  focus(s.focus===zone?0:zone);audio.tick()
}
function hold(){
  if(!inspecting())return
  s.held=!s.held;controlLabels();audio.tick()
}
function step(dir=1){
  if(!inspecting())return
  if(!s.held)s.held=true
  const index=(panelIndex(s.phase)+dir+poses.length)%poses.length
  s.phase=poses[index]
  s.t=s.visit.wait+s.phase/s.visit.speed
  lessonProgress()
  highlight=0
  controlLabels();audio.tick()
}
trigger('hold',hold);trigger('step',()=>step())
trigger('inspect',()=>zoom(s.focus||(s.night>=2?4:2)))
$('world').addEventListener('click',event=>{
  const b=$('world').getBoundingClientRect()
  const x=(event.clientX-b.left)/b.width,y=(event.clientY-b.top)/b.height
  const zone=(s.night===3&&y>.57||s.night===2&&y>.69)?4:x<.3?1:x>.7?3:2
  zoom(s.focus||zone)
})
function bulbs(last=false){
  Array.from($('lives').children).forEach((bulb,i)=>{
    bulb.classList.toggle('out',i>=run.lives)
    bulb.classList.toggle('extinguished',last&&i===run.lives)
  })
  $('lives').setAttribute('aria-label',run.lives+' lampu menyala')
}
function change(msg,fn){
  block=true;dirty=true
  const duration=s.limited?.32:.94
  transition={elapsed:0,duration,fn}
  $('transition').textContent=msg;show('transition',true)
}
function advanceTransition(dt){
  transition.elapsed+=dt
  if(transition.elapsed>=transition.duration*.36&&transition.fn){
    const fn=transition.fn;transition.fn=null;fn()
  }
  if(transition.elapsed>=transition.duration){
    transition=null;block=false;show('transition',false);dirty=true
  }
}
function dayGuest(n){
  day=n;screen('day')
  $('time').textContent='Siang';$('count').textContent='Warga '+(n+1)+' / 4'
  s.visit={id:n,kind:'normal',night:1,dir:n%2?1:-1,speed:1,wait:.28,wind:1}
  caption(warga[n].name,warga[n].siang)
  show('skip',n<3)
  $('meet').disabled=true;$('skip').disabled=false
  child('meet').textContent='Lihat tangannya'
  controlLabels();audio.tick()
}
function practice(){
  if(s.serving||s.screen!=='day')return
  s.serving=true;s.elapsed=0;s.held=false;focus(0)
  $('meet').disabled=$('skip').disabled=true
  audio.choose(false,true)
}
function finishPractice(){
  if(day<3)dayGuest(day+1)
  else{
    s.serving=false;$('meet').disabled=false
    controlLabels();guide('start')
  }
}
function lesson(n){
  screen('lesson',2);s.lesson=n
  s.visit={id:n?3:1,kind:'normal',night:2,speed:1,wait:0,dir:1,wind:n?1:-1}
  s.t=n?1.75:.52;s.arrival=.7
  $('time').textContent='Senja';$('count').textContent='Meja '+(n+1)+' / 2'
  $('learn').disabled=true
  child('learn').textContent=n?'Jaga malam':'Lihat sendok'
  $('previous').textContent=n?'Rumbai':'Menu'
  caption(n?'Sendok & kaca kecil':'Rumbai & uap',n?
    '“Lihat jarimu. Begitu sendok disentuh, pantulannya ikut miring. Jangan sampai mendahului.”':
    '“Angin gang masuk, Nak. Uap harus berbelok searah rumbai merah di wadah sumpit.”')
  focus(4);audio.tick()
}
function lessonProgress(){
  if(s.screen==='day'&&s.phase>=1.1&&$('meet').disabled){
    child('meet').textContent='Sajikan teh'
    $('meet').disabled=false
  }
  if(s.screen==='lesson'&&s.phase>=(s.lesson===0?1.46:3.0))$('learn').disabled=false
}
function arrival(){
  screen('night',run.night);bulbs()
  s.visit=run.list[run.index]
  if(s.night===3){
    const v=s.visit
    $('time').textContent=String(run.index).padStart(2,'0')+'.00'
    $('count').textContent=(v.returning?'Kembali':'Tamu')+' '+(run.index+1)+' / '+rounds
    caption(warga[v.id].name,v.text)
    hint(v.station,(v.returning?'Cek bon. ':'')+stations[v.station].rule)
    if(v.returning)bill('Cek bon')
    $('serve').disabled=$('flip').disabled=true
    controlLabels();audio.arrival(run.index)
    return
  }
  $('time').textContent=jam(run.index)
  $('count').textContent=(s.night===2?'II · ':'')+'Tamu '+(run.index+1)+' / '+total
  caption(warga[s.visit.id].name,'“'+s.visit.text+'”')
  $('serve').disabled=$('flip').disabled=true
  controlLabels();audio.arrival(run.index)
}
function night(n=1,seed,restarting=true){
  audio.clear();audio.memory=null
  if(restarting)bridge.start()
  run=shift(n,seed)
  change('00.00  ·  '+(n===2?'Malam Kedua':'Malam Pertama'),arrival)
}
function hint(station,text){
  show('signHint',true);child('signHint').textContent=text
  $('signHint').querySelector('use').setAttribute('href','#ico-'+({api:'fire',petir:'storm',hujan:'drop',bon:'slip'}[station]))
}
function bill(text){
  child('bill').textContent=text
  $('bill').setAttribute('aria-label',text+' · Buka bon dan jeda')
  show('bill',true)
}
function startMemory(seed=launch.challenge?challengeSeed:undefined){
  audio.clear();run=memoryShift(seed,launch.mode);audio.memory=run
  display.endingPhoto('akhir-hutang')
  bridge.start(run.mode,launch.challenge?launch.seed:'')
  change('00.00  ·  Malam Ingatan',arrival)
}
function fork(){
  audio.clear()
  screen('choice',3)
  s.visit={...run.list[2],kind:'normal',station:'api',wait:0,speed:1}
  $('time').textContent='02.30';$('count').textContent='Titip bon'
  caption('Tiga bon, dua jalan','Lampu memanggil yang disuguhi dulu. Kaca memanggil yang ditolak dulu.')
  controlLabels();audio.turnPaper()
}
function takeRoute(route){
  if(s.screen!=='choice'||!nextMemory(run,route))return
  audio.clear();audio.stamp()
  display.endingPhoto('akhir-'+route)
  bridge.moment(route==='pelita'?'Bon di bawah lampu':'Bon di balik kaca','trick')
  change(route==='pelita'?'Jalur Pelita':'Jalur Kaca',arrival)
}
function entries(){
  const receipts=run?.receipts||[]
  $('entries').replaceChildren()
  for(const slip of receipts){
    const item=document.createElement('li'),who=document.createElement('span'),verb=document.createElement('b')
    who.textContent='0'+slip.index+'.00   '+warga[slip.id].name
    verb.textContent=stampText(slip.action)
    item.classList.toggle('thisGuest',slip.id===s.visit?.id)
    item.append(who,verb);$('entries').append(item)
  }
  $('ledgerFoot').textContent=!receipts.length?'Bon pertama terisi sesudah kau memutuskan.':
    s.visit?.returning?warga[s.visit.id].name+' bilang '+s.visit.text+' Kalau beda, balik cangkir.':'Setiap bon disimpan sampai fajar.'
}
function page(habits){
  const memory=s.night===3||s.screen==='intro'&&launch.challenge
  show('rulesPage',!memory&&!habits);show('habitPage',!memory&&habits)
  show('memoryRules',memory&&!habits);show('ledger',memory&&habits)
  if(memory&&habits)entries()
  $('habitTab').textContent=memory?'Bon tamu':'Kebiasaan warga'
  $('habitTab').setAttribute('aria-controls',memory?'ledger':'habitPage')
  $('rulesTab').setAttribute('aria-controls',memory?'memoryRules':'rulesPage')
  $('rulesTab').setAttribute('aria-pressed',String(!habits))
  $('habitTab').setAttribute('aria-pressed',String(habits))
  for(const el of document.querySelectorAll('.portraits figure')){
    el.classList.toggle('here',Number(el.querySelector('canvas').dataset.warga)===s.visit?.id)
  }
  $('manual').scrollTop=0
}
function guide(mode,ledger=false){
  if($('manual').open)return
  manualMode=mode
  $('resume').textContent=mode==='start'?'Mulai malam':mode==='pause'?'Lanjutkan':'Mengerti'
  show('back',mode==='pause')
  $('back').textContent='Ke menu'
  show('deskRule',s.night===2||mode==='help')
  page(s.night===3?ledger:mode==='pause'&&s.screen==='night')
  $('manual').showModal()
  $('resume').focus({preventScroll:true});$('manual').scrollTop=0
  if(s.night===3)audio.turnPaper();else audio.tick()
  audio.mix(undefined,undefined,true)
}
function closeGuide(){
  $('manual').close()
  previousTime=performance.now();dirty=true
  audio.mix(undefined,undefined,false)
}
function home(){
  audio.clear();audio.memory=null;screen('intro');$('world').style.cursor='auto'
  s.visit=null;run=null
}
function open(n){
  if(!ready){pending=n;return}
  if(n===3){startMemory();return}
  display.endingPhoto('fajar');display.endingPhoto('padam')
  audio.clear();audio.memory=null;audio.tick();bridge.start()
  if(n===2)change('Senja  ·  Malam Kedua',()=>lesson(0))
  else change('Siang  ·  Kampung Apes',()=>dayGuest(0))
}
display.ready.then(()=>{
  ready=true;display.examples();bridge.ready()
  if(pending!==null){if(!$('manual').open)open(pending);pending=null}
}).catch(err=>{
  console.error(err)
  $('play').textContent='Muat ulang';$('play').onclick=()=>location.reload()
  document.querySelector('.mast p').textContent='Ilustrasi gagal dimuat. Coba lagi.'
})
trigger('play',()=>open(direct?2:1))
trigger('second',()=>open(direct?1:2))
trigger('memory',()=>open(3))
trigger('lampPath',()=>takeRoute('pelita'))
trigger('glassPath',()=>takeRoute('bayang'))
trigger('bill',()=>guide('pause',true))
trigger('meet',practice)
trigger('skip',()=>guide('start'))
trigger('learn',()=>s.lesson===0?lesson(1):guide('start'))
trigger('previous',()=>s.lesson===0?home():lesson(0))
trigger('rulesTab',()=>page(false))
trigger('habitTab',()=>page(true))
trigger('help',()=>guide('help'))
trigger('notes',()=>guide('pause'))
trigger('close',closeGuide)
$('manual').addEventListener('cancel',e=>{e.preventDefault();closeGuide()})
$('manual').addEventListener('click',e=>{if(e.target===$('manual'))closeGuide()})
trigger('resume',()=>{
  closeGuide()
  if(manualMode==='start')night(s.night,undefined,false)
})
trigger('back',()=>{
  if($('back').textContent==='Ke menu'){$('back').textContent='Keluar?';return}
  closeGuide();home()
})
function choose(action){
  if(s.screen!=='night'||s.arrival<.59||!(s.night===3?settleMemory:decide)(run,action))return
  show('bill',false)
  s.result=run.result;s.elapsed=0;s.held=false;focus(0)
  $('serve').disabled=$('flip').disabled=true
  audio.choose(action==='flip',s.result.ok)
}
trigger('serve',()=>choose('serve'))
trigger('flip',()=>choose('flip'))
function answer(){
  const {kind,ok,end}=s.result
  s.review=true;$('game').dataset.review=true
  show('choices',false);show('answer',true)
  bulbs(!ok)
  if(run.night!==3)caption((ok?'Tepat!  ':'Keliru!  ')+clues[kind][0],explanation(s.visit),!ok)
  $('count').textContent='Bukti · '+(run.index+1)+' / '+total
  child('continue').textContent=end?'Lihat akhir':'Tamu berikutnya'
  s.errors=3-run.lives
  s.tension=Math.min(1,(run.index+s.errors)/(run.night===3?rounds:total))
  const proof=run.night===3?memoryProof(s.visit):null
  if(proof){
    caption((ok?'Tepat!  ':'Keliru!  ')+proof.title,proof.detail,!ok)
    $('count').textContent='Bukti · '+(run.index+1)+' / '+rounds
    show('signHint',false)
    const noted=s.visit.returning?s.visit.previous:s.result.action
    bill(kind==='ucapan'?'Lihat semua bon':stampText(noted))
    if(kind==='ucapan')audio.rustle(.11,.27,.61,true)
    if(!s.visit.returning)audio.stamp()
    child('continue').textContent=end?'Lihat akhir':run.index===2?'Titip bon':'Tamu berikutnya'
  }
  if(!ok)bridge.moment(run.lives===1?'Tinggal satu lampu':'Lampu padam','oops')
  else if(kind!=='normal')bridge.moment(proof?.title||clues[kind][0],'trick')
  else if(run.lives===1)bridge.moment('Nyaris gelap','near')
  const first=Math.max(0,(proof?.peak??evidence[kind])-1.1)
  s.t=s.visit.wait+first/s.visit.speed;s.phase=first
  audio.mix('night',s.tension,false)
  focus(proof?.focus??area[kind])
}
function finish(){
  screen('end',run.night)
  const won=s.end==='won',perfect=run.correct===total
  const key=run.ending?'akhir-'+run.ending:won?'fajar':'padam'
  if(!display.images[key]){
    const current=run
    display.endingPhoto(key).then(ok=>{
      if(ok&&s.screen==='end'&&current===run){s.arrival=0;dirty=true}
    })
  }
  audio.finish(won)
  $('until').textContent=(won?jam(total):jam(run.index))+'   /   MALAM '+(s.night===2?'KEDUA':'PERTAMA')
  $('endingTitle').textContent=won?'Fajar tiba':'Lampu padam'
  $('endingTitle').style.color=won?'#ffcb61':'#ff7657'
  $('story').textContent=won?(s.night===2?
    'Emak membuka tirai. “Sudah, Nak. Sekarang giliranmu minum.” Dua sendok berdenting serempak.':
    perfect?'Emak tersenyum. “Tak satu pun lolos.” Di belakangnya, sehelai rumbai merah bergerak sendiri.':
    'Hujan reda. Emak membawakan pisang goreng. Besok malam, perhatikan juga meja.') :
    'Di balik kaca, seseorang memakai celemekmu. Sekarang giliranmu yang mengetuk.'
  if(run.night===3){
    $('until').textContent='MALAM INGATAN  /  '+(run.ending==='bayang'?'KACA':run.ending==='pelita'?'PELITA':'TAGIHAN')
    $('endingTitle').textContent=endings[run.ending].title
    $('story').textContent=endings[run.ending].text
  }
  $('score').textContent=run.correct+' dari '+(run.index+1)+' putusan tepat'
  show('again',run.night!==3||!launch.challenge)
  bridge.result(run)
  show('onward',won&&s.night===1)
  $('repeat').className=won&&s.night===1?'link':'brush gold'
}
trigger('continue',()=>{
  if(!s.review)return
  if(run.result.end)change(run.result.end==='won'?(run.night===3?'05.55':'05.20'):'Tok… tok…',finish)
  else if(run.night===3&&run.index===2)fork()
  else if((run.night===3?nextMemory:next)(run)){audio.clear();arrival()}
})
trigger('again',()=>run.night===3?startMemory():night(run.night))
trigger('repeat',()=>run.night===3?startMemory(run.seed):night(run.night,run.seed))
trigger('onward',()=>open(2))
trigger('home',home)
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||block)return
  const key=e.key.toLowerCase()
  if(key==='m'){toggle();return}
  if($('manual').open)return
  if(key==='escape'&&playing()){
    e.preventDefault()
    if(s.focus)focus(0);else guide('pause')
    return
  }
  if(key==='r')return hold()
  if(key==='n')return step(e.shiftKey?-1:1)
  if(key==='b'&&playing())return guide('pause')
  if(key==='f'&&playing()&&s.night===3)return guide('pause',true)
  if(s.screen==='choice'&&['a','d','arrowleft','arrowright'].includes(key)){
    e.preventDefault()
    $(key==='a'||key==='arrowleft'?'lampPath':'glassPath').click()
    return
  }
  if(['1','2','3','4'].includes(key)){zoom(+key);return}
  if(s.screen==='day'&&key==='a'){$('meet').click();return}
  if(s.screen==='night'&&!s.result&&['a','d','arrowleft','arrowright'].includes(key)){
    e.preventDefault()
    $(key==='a'||key==='arrowleft'?'serve':'flip').click()
    return
  }
  if(key==='enter'||key===' '){
    if(document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return
    const id={intro:launch.challenge?'memory':'play',day:'meet',lesson:'learn',end:'repeat',night:s.review?'continue':null}[s.screen]
    if(id&&!$(id).hidden){e.preventDefault();$(id).click()}
  }
})
document.addEventListener('visibilitychange',()=>{
  previousTime=0;dirty=true
  if(!audio.ctx)return
  if(document.hidden)audio.ctx.suspend().catch(()=>{})
  else audio.start()
})
window.addEventListener('resize',()=>{dirty=true})
new ResizeObserver(()=>{dirty=true}).observe($('world'))
function tick(dt){
  s.arrival+=dt
  if(s.screen==='night'&&!s.result&&s.arrival>=.59&&$('serve').disabled){
    $('serve').disabled=$('flip').disabled=false
  }
  if(s.result||s.serving){
    s.elapsed+=dt
    if(s.serving&&s.elapsed>=.75){finishPractice();return}
    if(s.result&&!s.review&&s.elapsed>=.77)answer()
  }
  if(!playing()||s.result&&!s.review||s.serving)return
  // Tahan fase selama perpindahan kamera agar satu kedipan pun tidak terlewat.
  if(s.settle>0){s.settle-=dt;dirty=true;return}
  if(s.held)return
  const last=s.phase
  if(highlight>0)highlight-=dt
  else{
    s.t+=s.review?dt*.83/s.visit.speed:dt
    const raw=phaseOf(s.visit,s.t)
    s.phase=s.limited?poses[panelIndex(raw)]:raw
    if(s.review&&!s.limited){
      const peak=s.night===3?memoryProof(s.visit).peak:evidence[s.visit.kind]
      if(last<peak&&raw>=peak)highlight=.73
    }
    if(s.night===3&&s.screen==='night'&&!s.review){
      const cue=s.visit.station==='petir'?.84:1.58
      if(last<cue&&s.phase>=cue)audio.weather(s.visit.station)
    }
    if(s.limited&&last!==s.phase)dirty=true
    if(s.night===2&&s.lesson!==0&&!s.review&&last<2.78&&s.phase>=2.78&&s.phase<period)audio.spoon()
    lessonProgress()
  }
}
function frame(now){
  requestAnimationFrame(frame)
  const delta=previousTime?now-previousTime:17
  if(document.hidden){previousTime=0;return}
  if($('manual').open){
    previousTime=now
    if(dirty){display.render(s,0);dirty=false}
    return
  }
  if(delta<(playing()?14:31)&&!dirty)return
  const dt=Math.max(0,Math.min(.085,delta/1000));previousTime=now
  if(block)advanceTransition(dt)
  else tick(dt)
  if(!s.held&&!s.limited)s.clock+=dt
  if(!dirty&&(s.held||s.limited)&&s.settle<=0&&!transition)return
  display.render(s,dt)
  dirty=false
}
requestAnimationFrame(frame)
