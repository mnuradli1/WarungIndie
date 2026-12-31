import {paintScene,punchline,useLook,portrait,releaseCrowd} from './ink.js'
import {planTour,castNames,initialSearch,choose,huntFrame,verdict,instruction} from './hunt.js'
import {entry,tell,listenMix,bindReplay} from './portal.js'
import {renderSheet} from './sheet.js'
import {orders,names,frame,call,clamp,feedback,dur,fault,landings,story,bonusFrame,bait} from './pose.js'
import {makePrint,release,download,comic,collage} from './prints.js'
import * as audio from './sound.js'

const $=id=>document.getElementById(id)
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const app=$('app'),canvas=$('photo'),art={}
const faces=names.slice(0,4).map((n,i)=>{
  const b=document.createElement('button')
  b.className='guest';b.hidden=true
  b.innerHTML='<span></span>'+svg('check')
  b.setAttribute('aria-label','Panggil '+n+' ('+(i+1)+')')
  $('faces').appendChild(b)
  b.onclick=e=>{if(!e.detail)invite(i)}
  return b
})
const scouts=Array.from({length:9},(_,i)=>{
  const b=document.createElement('button')
  b.className='scout'
  b.innerHTML='<span>'+(i+1)+'</span>'
  b.onclick=e=>{if(!e.detail)invite(i)}
  $('scouts').appendChild(b)
  return b
})
const panels=['guide','pauseBox','review','album','duo','zine'],saved=[]
const places=['Pelaminan','Gerobak es','Kedai sate','Prasmanan','Halaman']
const focusName=(i,l)=>i===3&&l===2?'Oyen pergi':i===3&&l===4?'Tanpa pelayan':names[i]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let blitz=false,limit=dur,streak=0,lastAct=false,stuntId=0,showRate=false,prevRate=0,frames=0
let W,H,level=0,screen='loading',elapsed=0,offset=0,t0=0,idle=0,lastFrame=null,points=null,calls=[],picture=null,best=0
let photoId=0,wasGood=false,lastTime=-1,celebrate=false,soft=false
let pair=null,albumPrint=null,strip=null,selected=null,collection=[],focusTimer,ready=false,wings=0
let targets=[],tour=null,sheet=null,sheetId=0,viewArea=null,replayBox=null,noted=false
const plan=()=>tour.plans[tour.index]
const tag=()=>({mode:tour?entry.mode:'classic',seed:entry.seed,practice:false})
const event=(type,extra={})=>tell(type,{...tag(),...extra})
const moment=(title,cue)=>event('moment',{title,cue})
const result=(success,score,title,detail)=>event('result',{success:!!success,score:Math.max(0,Math.round(score)),title,detail})
try{
  best=Number(localStorage.getItem('cekrek:record'))||0
  wings=(Number(localStorage.getItem('cekrek:sayap'))||0)&31
  soft=localStorage.getItem('cekrek:soft')==='yes'
}catch{}
function resize(){
  const width=app.clientWidth,height=app.clientHeight
  if(!width||!height||!ready)return
  const scale=Math.min(window.devicePixelRatio||1,2.6,Math.sqrt(1460000/(width*height)))
  if(W===width&&H===height&&canvas.width===Math.round(width*scale))return
  W=width;H=height;viewArea=null
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
  for(const b of faces)b.dataset.d=''
  $('lock').hidden=true
  if(lastFrame)draw(lastFrame,screen==='home'||screen==='guide')
}
function syncAudio(){
  $('audio').innerHTML=svg(audio.soundOn()?'sound':'silent')
  $('audio').setAttribute('aria-label',audio.soundOn()?'Matikan suara':'Nyalakan suara')
}
function syncMotion(){
  const gentle=soft||motion.matches
  app.classList.toggle('soft',gentle)
  for(const button of document.querySelectorAll('.gentle')){
    button.setAttribute('aria-pressed',gentle)
    button.disabled=motion.matches
  }
}
function mode(s){
  app.dataset.screen=s==='pauseBox'?'pause':s;screen=s
  $('loading').hidden=s!=='loading'
  $('homePage').hidden=s!=='home'
  $('viewfinder').hidden=s!=='play'
  $('modal').hidden=!panels.includes(s)
  $('quick').hidden=true
  $('audio').hidden=!['home','pauseBox','play'].includes(s)
  for(const panel of panels)$(panel).hidden=s!==panel
  document.querySelectorAll('.returnAlbum').forEach(b=>b.hidden=!pair?.fromAlbum)
  t0=performance.now()
  if(document.activeElement?.closest('[hidden]'))document.activeElement.blur()
}
function clearPicture(){
  photoId++
  release(picture);picture=null
  $('result').removeAttribute('src')
  $('mistake').hidden=true
}
function clearStory(){
  if(pair)for(const photo of pair.photos)release(photo)
  release(strip);strip=null;pair=null
  for(const id of ['negative','originalA','originalB'])$(id).querySelector('img').removeAttribute('src')
  $('negative').hidden=true
  app.classList.remove('story')
}
function reset(){
  clearPicture();clearStory();clearTour()
  $('prints').replaceChildren()
  for(const p of saved)release(p)
  saved.length=0;release(albumPrint);albumPrint=null
  level=0;streak=0
}
function home(){
  reset();mode('home');audio.clear();audio.duck(true);blitz=false;limit=dur
  $('subtitle').textContent=entry.direct?'Tantangan '+(entry.seed||'RT 11'):best?'Rekor terbaik · '+best+' poin':'5 pesanan · 12 detik per foto'
  renderHome()
}
function renderHome(){draw({t:idle},true)}
function order(){return pair?story[pair.panel]:orders[level]}
function pose(){
  if(tour)return huntFrame(plan(),elapsed,tour.search)
  return pair?bonusFrame(pair.panel,elapsed,pair.seed,pair.first,pair.lure):frame(level,elapsed,calls,offset)
}
function start(i){
  const second=pair?.panel===1
  noted=false;replayBox=null
  if(!second){
    audio.clear()
    audio.begin();audio.pop(4);audio.roll()
    audio.sate(!!pair||i===2)
  }
  audio.duck(false)
  clearPicture();$('flash').classList.remove('shoot')
  level=i;elapsed=0;calls=[];wasGood=false;lastTime=-1;celebrate=false
  lastAct=false;stuntId=0;limit=!pair&&blitz?7:dur
  offset=pair?0:Math.random()*.55
  const list=pair?story:orders,index=pair?pair.panel:i
  $('progress').innerHTML=list.map((_,k)=>'<i class="'+(k===index?'now':k<index?pair||saved[k]?.score?'done':'miss':'')+'"></i>').join('')
  $('viewfinder').classList.toggle('fast',!pair&&blitz)
  app.classList.toggle('story',!!pair)
  $('photo').setAttribute('aria-label',pair?'Pak RT memegang sate di kiri. Oyen mengincarnya dari kanan.':'Pak RT di kiri, Bu Tini di kanan, dan Bimo di tengah')
  $('stunt').hidden=true
  $('stunt').removeAttribute('style');$('stunt').className=''
  $('num').textContent=(index+1)+'/'+list.length
  $('contract').textContent=pair?'Komik Oyen  /  '+order().title:(blitz?'Kilat · ':'')+places[level]+'  /  0'+(level+1)
  $('task').textContent=order().text
  $('lock').hidden=true
  $('negative').hidden=!second
  if(second)$('negative').querySelector('img').src=pair.photos[0].url
  for(const b of faces){
    b.dataset.d=''
    b.querySelector('b')?.remove()
    b.classList.remove('picked')
  }
  mode('play');event('start',{title:order().title});draw(pose())
  if(document.hidden)pause()
}
function startStory(){
  const fromAlbum=screen==='album'||!!pair?.fromAlbum
  clearStory()
  pair={panel:0,seed:Math.random(),fromAlbum,first:null,photos:[],lure:null}
  start(2)
}
function retry(){
  if(tour)return rollHunt()
  if(pair)startStory()
  else if(!blitz)start(level)
}
function focusAt(pt){
  if(!pt)return
  const lock=$('lock')
  lock.style.left=pt.x+'px';lock.style.top=pt.y+'px'
  lock.hidden=false
  const pulse=lock.getAnimations?.()[0];if(pulse)pulse.currentTime=0
  clearTimeout(focusTimer)
  focusTimer=setTimeout(()=>lock.hidden=true,340)
}
function invite(i){
  if(screen!=='play')return
  if(tour){
    const f=lastFrame
    const next=choose(plan(),tour.search,i,f.t)
    if(next===tour.search)return
    tour.search=next
    audio.lens(next.locked===plan().target,i)
    if(next.locked===plan().target)moment(plan().job.name+' ketemu!','near')
    else if(next.wrong===1)moment('Salah orang!','oops')
    draw(pose())
    return
  }
  if(pair){
    if(i!==4||!lastFrame.canLure||pair.lure&&lastFrame.t-pair.lure.time<.5)return
    pair.lure=bait(lastFrame,pair.lure)
    $('stunt').hidden=true
    focusAt(points.bait);audio.lure()
    return
  }
  if(!call(calls,lastFrame,i))return
  if(i===4){
    audio.cue(level===2?2:4)
    $('stunt').hidden=true
    return
  }
  audio.pop(i)
  if(i===2&&level===0)audio.cue(0)
  focusAt(points[i])
  const el=faces[i]
  el.querySelector('b')?.remove()
  const m=document.createElement('b');m.textContent=['Pak!','Bu!','Bim!','Bang!'][i]
  el.appendChild(m)
  setTimeout(()=>m.remove(),730)
}
function hints(f){
  if(f.success)return 'Pas! Jepret sekarang!'
  if(pair){
    if(f.canLure)return 'Ketuk sate atau tunggu Oyen.'
    if(f.phase>1.5)return 'Tunggu kesempatan berikutnya.'
    return pair.panel?'Awas, satenya ditarik…':'Perhatikan kaki Oyen…'
  }
  if(level===2&&!f.matches[3])return f.since<.43?'Oyen turun…':'Ketuk Oyen agar turun!'
  if(level===4){
    if(!f.matches[3])return 'Tunggu pelayan lewat.'
    if(!f.confetti&&f.matches.slice(0,3).every(Boolean))return f.since<2.48?'Siap-siap…':'Tekan Nyalakan!'
  }
  if(level===3&&!f.matches[3])return f.guests[3].held?'Tunggu pelayan siap…':f.guests[3].peek<.23?'Pelayan akan muncul dari kiri.':'Ketuk pelayan di kiri!'
  const i=f.guests.findIndex(p=>p.goal==='look'&&!p.ready)
  if(i>=0){
    const p=f.guests[i]
    if(p.held&&p.age<.35)return names[i]+' sedang menoleh…'
    if(p.look>.89&&p.blink>.35)return 'Tunggu mata terbuka.'
    return 'Ketuk '+names[i]+' agar menoleh.'
  }
  return level===2?'Tunggu Bapak dan Bimo.':orders[level].tip
}
function nearest(x,y){
  let choice=-1,distance=Infinity
  for(const {id,cx,cy,r} of targets){
    const dx=cx-x,dy=cy-y,dist=dx*dx+dy*dy
    if(Math.abs(dx)<=r&&Math.abs(dy)<=r&&dist<distance){
      distance=dist;choice=id
    }
  }
  return choice
}
function draw(f,homeScreen=false){
  f.still=motion.matches
  lastFrame=f
  if(f.hunt)f.area=huntArea()
  const pts=points=paintScene(canvas,art,f,W,H,homeScreen)
  if(screen!=='play')return
  targets=[]
  if(f.hunt){
    drawHunt(f,pts)
    meter(f,instruction(f))
    return
  }
  for(const [i,b] of faces.entries()){
    const p=f.guests[i],pt=pts[i]
    const hide=pair||!p?.goal||p.goal==='out'||(i===3&&p.peek<.22)
    if(b.hidden!==!!hide)b.hidden=!!hide
    if(hide)continue
    const d=Math.max(46,Math.round(pt.z*(i===2?180:169)))
    const cx=pt.x+p.yaw*18*pt.z,cy=pt.y+pt.z*12
    targets.push({id:i,cx,cy,r:d*.56})
    // Keep a fixed layer size. Scaling the layer tracks a breathing head
    // without laying out four buttons and their labels on every frame.
    const size=+b.dataset.d||d
    if(!b.dataset.d){b.style.width=b.style.height=size+'px';b.dataset.d=size}
    b.style.transform='translate3d('+(cx-size/2).toFixed(1)+'px,'+(cy-size/2).toFixed(1)+'px,0) scale('+(d/size).toFixed(3)+')'
    b.classList.toggle('ok',p.ready)
    b.classList.toggle('guide',!p.ready&&p.goal==='look'&&!p.held&&(level===0&&i===2||i===3))
  }
  actionCues(f,pts)
  meter(f,!pair&&blitz&&!f.success?'Kilat · Satu kesempatan!':hints(f))
}
function meter(f,text){
  const left=Math.ceil(Math.max(0,limit-f.t))
  if($('hint').textContent!==text)$('hint').textContent=text
  if(left!==lastTime){
    $('left').textContent=left+'s'
    $('viewfinder').classList.toggle('hurry',left<=3)
    if(left<=3&&left>0)audio.tick()
    lastTime=left
  }
  $('timebar').style.transform='scaleX('+clamp(1-f.t/limit)+')'
  if(f.success&&!wasGood){
    audio.chime()
    if(!noted){moment(f.hunt?f.plan.job.peak:order().title,'trick');noted=true}
  }
  if(f.confetti&&!celebrate)audio.pop(3)
  celebrate=f.confetti;wasGood=f.success
  $('controls').classList.toggle('ready',wasGood)
}
function actionCues(f,pts){
  const action=$('stunt')
  if(level===2){
    const cp=pair?pts.bait:pts.cat
    action.hidden=pair?!f.canLure:f.cat<.47||f.since<4.25
    if(!action.hidden){
      if(!action.className){
        action.className=pair?'lure':'shoo'
        action.textContent=pair?'Pancing':'Hus!'
        action.setAttribute('aria-label',pair?'Pancing Oyen dengan sate (X)':'Usir Oyen (X)')
      }
      const d=Math.max(54,cp.d)
      targets.push({id:4,cx:cp.x,cy:cp.y,r:d*.53})
      action.style.width=action.style.height=d+'px'
      action.style.transform='translate3d('+(cp.x-d*.5)+'px,'+(cp.y-d*.5)+'px,0)'
      if(!pair&&!stuntId++)audio.cue(2)
    }else stuntId=0
  }else if(level===4){
    action.hidden=f.since<2.48
    if(action.className!=='ignite'){
      action.className='ignite'
      action.setAttribute('aria-label','Nyalakan kembang api (X)')
      action.textContent='Nyalakan!'
    }
  }
  if(pair){
    if(f.pull>.09&&!lastAct)audio.tug()
    lastAct=f.pull>.09
    return
  }
  const ax=level===1?f.guests[1].act>.78:level===3?f.guests[3].peek>.61:false
  if(ax&&!lastAct)audio.cue(level===1?1:3)
  lastAct=ax
}

// Capture and score the SAME last completed frame. Review markers use normalized
// coordinates from its paint pass, even if the screen rotates during encoding.
function marker(f,pts){
  const problem=fault(f)
  if(!problem)return null
  const which=problem.who
  let pt=pts[which]
  if(which==='sky')pt={x:W*.5,y:H*.27}
  if(which===3&&(!pt||pt.x<0||pt.x>W||f.guests[3].peek<.13))pt={x:W*.11,y:H*.47}
  if(!pt)return null
  const radius=typeof which==='number'?pt.z*106:pt.d*.61||W*.12
  return {x:clamp(pt.x/W,.07,.93),y:clamp(pt.y/H,.09,.91),d:clamp(radius*2/W,.16,.42)}
}
function annotate(p){
  const arrow=$('mistake')
  arrow.hidden=!p.mark
  if(!p.mark)return
  arrow.style.left=p.mark.x*100+'%'
  arrow.style.top=p.mark.y*100+'%'
  arrow.style.width=p.mark.d*100+'%'
}
function expose(automatic=false){
  if(screen!=='play')return
  if(tour)return exposeHunt(automatic)
  const f=lastFrame,serial=++photoId,fast=!pair&&blitz
  const score=!pair&&f.success?Math.round(300+(limit-f.t)*10)+(blitz?50*streak:0):0
  const title=order().title
  const filename='Cekrek-'+(pair?'Oyen-'+(pair.panel+1):level+1)+'-'+title.replace(/[^a-zA-Z]+/g,'-')+'.png'
  const pending=makePrint(canvas,{level,score,title,filename,t:f.t,auto:automatic,ok:f.success,rare:f.success&&!!f.visit?.rest,mark:marker(f,points)})
  mode('exposing')
  if(!f.success)moment(pair?'Oyen keburu lari!':'Belum pas!','oops')
  result(f.success,score,title,feedback(f))
  audio.snap();audio.duck(true);audio.sate(false)
  const flash=$('flash')
  flash.classList.remove('shoot')
  void flash.offsetWidth
  flash.classList.add('shoot')
  const stamp=performance.now()
  const first=pair&&f.success&&!pair.panel
  if(!first&&f.success)audio.laugh(level,!!pair)
  const endAt=motion.matches?230:first?380:pair?570:fast?610:900
  const current=()=>serial===photoId&&screen==='exposing'
  function cut(now){
    if(!current())return
    const passed=now-stamp-84
    if(passed<0){requestAnimationFrame(cut);return}
    const v=clamp(passed/(endAt-84))
    punchline(canvas,art,f,W,H,v)
    if(v<1)requestAnimationFrame(cut)
  }
  if(!motion.matches&&!pair)requestAnimationFrame(cut)
  if(!motion.matches&&!fast&&!f.success)setTimeout(()=>{if(current())$('quick').hidden=false},198)
  const subject=fault(f)?.who
  const cue=subject==='cat'?2:subject===3?3:level===1||level===3?level:!f.success&&subject===2?0:null
  if(!pair&&cue!==null)setTimeout(()=>{if(current())audio.cue(cue)},185)
  pending.then(p=>{
    if(!current()){release(p);return}
    picture=p
    setTimeout(()=>{
      if(!current())return
      if(pair&&f.success){
        pair.photos.push(p);picture=null
        if(first){
          pair.first=f;pair.panel=1;pair.lure=null
          start(2);if(screen==='play')audio.sate(true);return
        }
        showPair();audio.reaction(true,level,true);return
      }
      review(p,f,fast)
    },Math.max(0,endAt-(performance.now()-stamp)))
  }).catch(()=>{
    if(!current())return
    mode('pauseBox')
    $('retry').hidden=fast
    $('pauseTitle').textContent=title
    $('strategy').textContent='Foto belum tersimpan. Coba jepret lagi.'
  })
}
function review(p,f,fast){
  if(p.rare){
    wings|=1<<p.level
    try{localStorage.setItem('cekrek:sayap',String(wings))}catch{}
  }
  $('result').src=p.url
  $('result').alt='Foto '+p.title
  $('caption').textContent=pair?'Komik Oyen / '+p.title:'0'+(level+1)+'  /  '+p.title
  $('report').textContent=(p.auto?'Otomatis · ':'')+(pair?'Panel '+(pair.panel+1)+' dari 2':p.ok?'+'+p.score+' poin'+(fast&&streak?' · '+(streak+1)+' beruntun':''):f.matches.filter(Boolean).length+' dari '+f.matches.length+' pas')
  $('comment').textContent=p.ok?['Mantap!','Segeeer!','Kena deh!','Lengkap!','Sempurna!'][level]:'Belum pas!'
  $('marks').hidden=!!pair
  $('marks').innerHTML=pair?'':f.matches.map((ok,i)=>'<span class="'+(ok?'yes':'')+'">'+svg(ok?'check':'cross')+focusName(i,level)+'</span>').join('')
  $('verdict').textContent=p.rare?'Kupu-kupu ikut difoto di '+landings[level]+'!':feedback(f)
  annotate(p)
  $('repeat').hidden=fast||!p.ok
  $('advance').innerHTML=pair?svg('again')+'Ulang dua foto':(p.ok||fast)?(level===orders.length-1?'Buka album':'Foto berikutnya')+svg('next'):svg('again')+'Coba lagi'
  $('download').innerHTML=svg('save')+'Simpan PNG'
  mode('review');audio.reaction(f.success,level,!!pair)
  $('review').querySelector('article').scrollTop=0
}
function next(){
  if(!picture||screen!=='review')return
  if(pair||(!picture.ok&&!blitz))return retry()
  streak=picture.ok?streak+1:0
  saved.push(picture);picture=null
  if(level+1<orders.length)return start(level+1)
  mode('album');audio.chime()
  const sum=saved.reduce((total,p)=>total+p.score,0)
  if(!blitz&&sum>best){
    best=sum
    try{localStorage.setItem('cekrek:record',String(sum))}catch{}
  }
  $('recap').textContent=saved.filter(p=>p.ok).length+' dari 5 pesanan cocok'
  $('albumBlitz').hidden=blitz
  $('total').textContent=sum+' poin · '+(sum===best?'Rekor terbaik!':'Rekor '+best)
  if(blitz){
    let high=sum
    try{high=Math.max(sum,Number(localStorage.getItem('cekrek:kilat'))||0);localStorage.setItem('cekrek:kilat',high)}catch{}
    $('total').textContent=sum+' poin · Rekor kilat '+high
  }
  const perches=landings.filter((_,i)=>wings&(1<<i)).length
  $('wings').textContent=perches===5?'Koleksi kupu-kupu lengkap!':perches?'Kupu-kupu tertangkap di '+perches+' dari 5 lokasi.':'Tantangan ulang · Potret kupu-kupu saat hinggap.'
  $('prints').replaceChildren(...saved.map((p,i)=>{
    const b=document.createElement('button')
    if(p.rare)b.className='rare'
    const img=document.createElement('img');img.alt='Lihat '+orders[i].title;img.src=p.url;b.append(img)
    b.onclick=()=>showPhoto(saved,i)
    return b
  }))
  $('album').scrollTop=0
  preparePrint(false)
}
function showPair(){
  for(const [i,id] of ['originalA','originalB'].entries())$(id).querySelector('img').src=pair.photos[i].url
  $('duo').classList.toggle('stack',pair.photos[0].width>pair.photos[0].height)
  mode('duo')
  $('duo').querySelector('article').scrollTop=0
  preparePrint(true)
}
// Prepare exports before the user clicks, so a save remains a direct gesture.
// A separate preview supports manual saving when automatic downloads are blocked.
async function preparePrint(isPair){
  const list=isPair?pair.photos:saved,owner=list[0]
  const save=isPair?$('pairSave'):$('keepsake'),see=isPair?$('pairSee'):$('seeAlbum')
  save.disabled=see.disabled=true
  const valid=()=>owner?.url&&owner===(isPair?pair?.photos:saved)?.[0]
  try{
    const p=await (isPair?comic(list):collage(Array.from($('prints').querySelectorAll('img')),places,document.querySelector('h1 img'),$('total').textContent.split(' · ')[0]))
    if(!valid()){release(p);return}
    if(isPair)strip=p
    else albumPrint=p
    save.disabled=see.disabled=false
    save.innerHTML=svg('save')+(isPair?'Simpan dua panel':'Simpan kolase')
  }catch{
    if(!valid())return
    save.innerHTML=svg('again')+'Siapkan ulang'
    save.disabled=false
  }
}
function savePNG(p){
  if(!p?.url)return
  download(p);audio.pop(4)
}
function showPhoto(list,i=0){
  if(!list?.length)return
  collection=list
  selected=list[(i+list.length)%list.length]
  if(!selected?.url)return
  $('viewer').classList.toggle('spread',selected===strip||selected===albumPrint||!!(tour?.album&&selected===sheet))
  zoomPhoto(false)
  $('fullPhoto').src=selected.url
  $('fullPhoto').alt=selected.title
  $('prevPhoto').hidden=$('nextPhoto').hidden=list.length<2
  if(!$('viewer').open)$('viewer').showModal()
}
function zoomPhoto(on){
  const control=$('zoomView')
  $('viewer').classList.toggle('zoomed',on)
  control.setAttribute('aria-pressed',String(on))
  control.setAttribute('aria-label',on?'Kecilkan foto':'Perbesar foto')
  control.innerHTML=svg(on?'shrink':'zoom')
  $('manual').textContent=on?'Geser untuk membaca. Tekan lama untuk menyimpan.':'Jika unduhan diblokir, tekan lama atau klik kanan gambar.'
  $('scanFrame').scrollLeft=$('scanFrame').scrollTop=0
  if(on)$('scanFrame').setAttribute('tabindex','0')
  else $('scanFrame').removeAttribute('tabindex')
}
function movePhoto(dir){showPhoto(collection,collection.indexOf(selected)+dir)}
function backToAlbum(){
  if(!pair?.fromAlbum)return
  clearPicture();clearStory()
  audio.clear();audio.duck(true);mode('album')
}
function pause(){
  if(screen!=='play')return
  $('pauseTitle').textContent=tour?'Buru Foto · '+plan().job.title:order().title
  $('retry').hidden=!pair&&blitz
  $('retry').innerHTML=svg('again')+(pair?'Ulang komik':'Ulang foto')
  $('strategy').textContent=tour?plan().job.clue+' Pilih wajahnya (1–9), tunggu aksinya, lalu jepret.':order().text+' '+order().tip+(!pair?' Kupu-kupu bisa hinggap di '+landings[level]+'.':'')
  mode('pauseBox');audio.clear();audio.duck(true)
}
function resume(){
  if(screen!=='pauseBox')return
  mode('play');audio.begin();audio.duck(false);audio.sate(!!pair||level===2)
  if(tour)tour.energy=-1
  draw(lastFrame)
}
function toggle(){
  audio.toggle();syncAudio();tell('mute',{muted:!audio.soundOn()})
  if(screen==='play')audio.sate(!!pair||level===2)
}
listenMix(mix=>{
  audio.setMix(mix)
  if(screen==='play')audio.sate(!!pair||level===2)
},pause)
useLook(entry.look)
bindReplay(canvas,()=>({
  label:screen==='home'?'Cekrek!':tour?'Buru Foto  /  '+plan().job.name:pair?'Komik Oyen':order().title,
  detail:screen==='play'?$('hint').textContent:screen==='exposing'?'Cekrek!':screen==='zine'?$('zHeading').textContent:screen==='review'?$('comment').textContent:screen==='pauseBox'?'Jeda dulu':'Fotografer hajatan',
  good:lastFrame?.success,box:screen==='play'?replayBox:null,
  print:screen==='review'?$('result'):screen==='zine'?$('zImg'):null
}))
// Buru Foto has a separate roll, clock plan, and set of print URLs. No
// challenge can enter the album's persistence or modify a Kilat streak.
function discardSheet(){
  sheetId++
  if(sheet&&!tour?.photos.includes(sheet))release(sheet)
  sheet=null
  $('zImg').removeAttribute('src')
}
function clearTour(){
  discardSheet()
  if(tour)releaseCrowd()
  for(const p of tour?.photos||[])release(p)
  tour=null;viewArea=null;replayBox=null
  app.classList.remove('hunting')
  $('scouts').hidden=$('bracket').hidden=$('wanted').hidden=true
  $('faces').hidden=false
}
function beginHunt(){
  reset();blitz=false
  const seed=entry.direct?entry.seed||'GANG11':entry.seed||Math.floor(Math.random()*2176782336).toString(36).toUpperCase()
  tour={plans:planTour(seed,entry.direct),seed,index:0,photos:[],talk:true,album:false}
  rollHunt()
}
function rollHunt(){
  if(!tour)return
  discardSheet()
  if(tour.photos[tour.index])release(tour.photos.pop())
  const p=plan(),job=p.job
  level=job.scene;limit=p.limit;elapsed=0;lastTime=-1
  tour.search=initialSearch();tour.album=false;tour.anticipate=-1;tour.act=-1;tour.energy=-1
  wasGood=false;celebrate=false;noted=false;viewArea=null;replayBox=null
  clearPicture()
  audio.clear();audio.begin();audio.page();audio.sate(level===2)
  app.classList.add('hunting')
  $('viewfinder').classList.remove('fast')
  $('flash').classList.remove('shoot')
  $('scouts').hidden=$('wanted').hidden=false
  $('faces').hidden=$('stunt').hidden=$('negative').hidden=$('lock').hidden=$('bracket').hidden=true
  $('scouts').classList.remove('keys')
  $('progress').innerHTML=tour.plans.map((_,i)=>'<i class="'+(i===tour.index?'now':i<tour.index?tour.photos[i]?.ok?'done':'miss':'')+'"></i>').join('')
  $('num').textContent=(tour.index+1)+'/'+tour.plans.length
  $('contract').textContent=job.client
  $('task').textContent=job.brief
  // Measure the viewfinder only after its first instruction is in place.
  // A stale two-line message must never shift the next roll's coordinates.
  $('hint').textContent=instruction(pose())
  $('photo').setAttribute('aria-label','Cari '+job.name+' di antara sembilan tamu. Pilih wajah dengan angka 1–9, dari kiri atas ke kanan bawah.')
  portrait($('wanted'),job.id)
  for(const [i,btn] of scouts.entries()){
    btn.hidden=false
    btn.setAttribute('aria-label',(i+1)+' · Fokus ke '+castNames[p.cast[i].id])
  }
  mode('play')
  event('start',{title:job.title})
  draw(pose())
  if(document.hidden)pause()
}
function huntArea(){
  if(viewArea)return viewArea
  const landscape=W>=H,side=landscape&&H<=520
  const top=$('order').offsetTop+$('order').offsetHeight+11
  const bottom=side?$('hint').offsetTop-6:$('controls').offsetTop-6
  const right=side?$('snap').offsetLeft-11:W-7
  const left=side?Math.max(12,(W-right)*.35):7
  if(bottom<top+84||screen!=='play')return {left:8,right:W-8,top:H*.19,bottom:H*.8}
  return viewArea={left,right,top,bottom}
}
function drawHunt(f,pts){
  const list=$('scouts')
  if(list.hidden!==f.found)list.hidden=f.found
  if(!f.found)for(const p of pts.seats){
    const d=Math.max(44,p.d)
    targets.push({id:p.i,cx:p.x,cy:p.y,r:d*.62})
    scouts[p.i].style.transform='translate3d('+(p.x-32).toFixed(1)+'px,'+(p.y-32).toFixed(1)+'px,0) scale('+(d/64).toFixed(3)+')'
  }
  const ring=$('bracket')
  ring.hidden=!pts.shot||(!f.found&&f.age>1.06)
  replayBox=null
  if(!ring.hidden){
    const pt=pts.shot
    const d=Math.max(42,pt.z*(f.found?265:242))
    const u=pt.x,v=pt.y+pt.z*5
    replayBox=[u/W,v/H,d/W]
    ring.classList.toggle('win',f.success)
    ring.classList.toggle('bad',!f.found)
    ring.style.transform='translate3d('+(u-48).toFixed(1)+'px,'+(v-48).toFixed(1)+'px,0) scale('+(d/96).toFixed(3)+')'
  }
  const energy=!f.found?0:f.success?3:f.phase>-.55&&f.phase<0?2:1
  if(energy!==tour.energy){audio.energy(energy);tour.energy=energy}
  if(f.found&&f.phase>-.54&&f.phase<0&&tour.anticipate!==f.cycle){
    audio.anticipation(f.plan.index);tour.anticipate=f.cycle
  }
  if(f.success&&tour.act!==f.cycle){
    audio.action(f.plan.index);tour.act=f.cycle
  }
}
function exposeHunt(automatic){
  const f=lastFrame,serial=++photoId,p=f.plan,comment=verdict(f)
  const item={...comment,job:p.index,score:f.score,ok:f.success,t:f.t,auto:automatic,
    speaker:(points.shot?.x??W/2)/W,filename:'Cekrek-Buru-Foto-'+(p.index+1)+'-bersih.png'}
  const pending=makePrint(canvas,item)
  mode('exposing')
  if(!f.success)moment(comment.title,'oops')
  result(f.success,f.score,p.job.title,comment.line)
  audio.snap();audio.duck(true);audio.sate(false)
  if(f.success&&level!==4)audio.laugh(level===1?0:level,false)
  const flash=$('flash')
  flash.classList.remove('shoot');void flash.offsetWidth;flash.classList.add('shoot')
  const begin=performance.now(),end=motion.matches?230:822
  const current=()=>serial===photoId&&screen==='exposing'
  function cut(now){
    if(!current()||motion.matches)return
    const v=clamp((now-begin-84)/(end-84))
    if(v>0)paintScene(canvas,art,{...f,area:huntAreaForCut(),cut:v},W,H)
    if(v<1)requestAnimationFrame(cut)
  }
  function huntAreaForCut(){return viewArea||huntArea()}
  if(!motion.matches)requestAnimationFrame(cut)
  pending.then(photo=>{
    if(!current()){release(photo);return}
    tour.photos.push(photo)
    setTimeout(()=>{
      if(!current())return
      audio.reaction(f.success,level,level!==4)
      showHuntPrint(false)
    },Math.max(0,end-performance.now()+begin))
  }).catch(()=>{
    if(!current())return
    mode('pauseBox')
    $('retry').hidden=false
    $('pauseTitle').textContent=p.job.title
    $('strategy').textContent='Foto belum tersimpan. Ulangi pesanan ini.'
  })
}
function showHuntPrint(album){
  tour.album=album
  const n=tour.index+1,total=tour.plans.length
  const p=tour.photos[tour.index]
  const hits=tour.photos.filter(a=>a.ok).length
  const sum=tour.photos.reduce((v,a)=>v+a.score,0)
  $('zine').classList.toggle('album',album)
  $('zCount').textContent=album?hits+' dari '+total+' pas · '+sum+' poin':
    (p.auto?'Otomatis · ':entry.direct?'Buru Foto · ':'Panel '+n+'/'+total+' · ')+(p.ok?'+'+p.score+' poin':plan().job.title)
  $('zHeading').textContent=album?'Komik hajatan':p.title
  $('zInfo').textContent=album?(hits===total?'Satu kampung minta cetak ulang!':'Yang meleset malah bikin ketawa!'):p.text
  $('zRetry').hidden=album||entry.direct
  $('zNext').innerHTML=entry.direct?svg('again')+'Ulang tantangan':album?
    svg('again')+'Tur baru':(n===total?'Buka komik':p.ok?'Pesanan berikut':'Pakai & lanjut')+svg('next')
  mode('zine')
  $('zine').querySelector('article').scrollTop=0
  printHunt()
}
async function printHunt(){
  discardSheet()
  const token=sheetId
  const photos=tour.album?tour.photos.slice():[tour.photos[tour.index]]
  const img=$('zImg'),save=$('zSave'),talk=$('zTalk')
  const included=tour.talk
  if(!tour.album){
    const photo=photos[0]
    $('zInfo').textContent=photo.ok&&included?'“'+photo.line+'”':photo.text
  }
  talk.setAttribute('aria-pressed',String(included))
  talk.querySelector('b').textContent=included?'Aktif':'Mati'
  talk.disabled=save.disabled=$('zLook').disabled=true
  save.innerHTML=svg('save')+'Mencetak…'
  img.src=photos[0].url
  img.alt=photos.map(p=>clientsLabel(p)+(included?' — '+p.line:'')).join('. ')
  const valid=()=>tour&&token===sheetId&&screen==='zine'
  try{
    const image=await renderSheet(photos,included)
    if(!valid()){if(image!==photos[0])release(image);return}
    sheet=image;img.src=image.url
    save.innerHTML=svg('save')+'Simpan PNG'
    talk.disabled=save.disabled=$('zLook').disabled=false
  }catch{
    if(!valid())return
    if(!tour.album){
      sheet=photos[0]
      talk.setAttribute('aria-pressed','false')
      talk.querySelector('b').textContent='Mati'
      tour.talk=false
      $('zLook').disabled=false
    }
    save.innerHTML=svg('again')+(tour.album?'Cetak lagi':'Simpan foto')
    talk.disabled=save.disabled=false
    $('zInfo').textContent='Pencetakan gagal. Coba tanpa dialog.'
  }
}
function clientsLabel(photo){return tour.plans.find(p=>p.index===photo.job)?.job.title||'Foto hajatan'}
function advanceTour(){
  if(!tour||screen!=='zine')return
  if(entry.direct){rollHunt();return}
  if(tour.album){beginHunt();return}
  if(tour.index+1===tour.plans.length){
    audio.page();showHuntPrint(true);return
  }
  tour.index++
  rollHunt()
}
$('hunt').onclick=beginHunt
$('zTalk').onclick=()=>{tour.talk=!tour.talk;audio.page();printHunt()}
$('zNext').onclick=advanceTour
$('zRetry').onclick=retry
$('zLook').onclick=()=>showPhoto(tour.album?[sheet,...tour.photos]:[sheet])
$('zSave').onclick=()=>sheet?savePNG(sheet):printHunt()

$('magnify').onclick=()=>showPhoto([picture])
$('exitView').onclick=()=>$('viewer').close()
$('zoomView').onclick=()=>zoomPhoto(!$('viewer').classList.contains('zoomed'))
$('fullPhoto').onclick=()=>$('viewer').classList.contains('zoomed')?zoomPhoto(false):$('viewer').close()
$('viewer').onclose=()=>{collection=[];selected=null;$('fullPhoto').removeAttribute('src')}
$('prevPhoto').onclick=()=>movePhoto(-1)
$('nextPhoto').onclick=()=>movePhoto(1)
$('savePhoto').onclick=()=>savePNG(selected)
$('audio').onclick=toggle
$('stop').onclick=pause
$('resume').onclick=resume
$('retry').onclick=$('repeat').onclick=$('quick').onclick=retry
$('advance').onclick=next
$('download').onclick=()=>savePNG(picture)
$('start').onclick=$('replay').onclick=()=>{reset();start(0)}
$('blitz').onclick=$('albumBlitz').onclick=()=>{reset();blitz=true;start(0)}
$('bonus').onclick=$('albumBonus').onclick=$('pairRetry').onclick=startStory
$('stunt').onclick=e=>{if(!e.detail)invite(4)}
$('keepsake').onclick=()=>albumPrint?savePNG(albumPrint):preparePrint(false)
$('seeAlbum').onclick=()=>showPhoto([albumPrint])
$('pairSave').onclick=()=>strip?savePNG(strip):preparePrint(true)
$('pairSee').onclick=()=>showPhoto([strip])
$('originalA').onclick=()=>showPhoto(pair.photos,0)
$('originalB').onclick=()=>showPhoto(pair.photos,1)
$('help').onclick=()=>{audio.begin();audio.pop();mode('guide');$('guide').scrollTop=0}
$('understood').onclick=home
document.querySelectorAll('.back').forEach(b=>b.onclick=home)
document.querySelectorAll('.returnAlbum').forEach(b=>b.onclick=backToAlbum)
document.querySelectorAll('.gentle').forEach(b=>b.onclick=()=>{
  soft=!soft;syncMotion()
  try{localStorage.setItem('cekrek:soft',soft?'yes':'no')}catch{}
})
motion.addEventListener?.('change',syncMotion)
$('viewfinder').addEventListener('pointerdown',e=>{
  if(e.button!==0||screen!=='play'||e.target.closest('#stop,#snap'))return
  const b=e.target.closest('button')
  let id=nearest(e.clientX,e.clientY)
  if(b===$('stunt')&&(pair||level===4||id===-1))id=4
  if(id<0&&b)id=(tour?scouts:faces).indexOf(b)
  if(id<0)return
  e.preventDefault()
  invite(id)
})
$('snap').onpointerdown=e=>{if(e.button===0){e.preventDefault();expose()}}
$('snap').onclick=e=>{if(!e.detail)expose()}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  const k=e.key.toLowerCase()
  if(k==='m'){toggle();return}
  if($('viewer').open){
    if(k==='+'||k==='-'||k==='='){zoomPhoto(k!=='-');return}
    if(document.activeElement===$('scanFrame'))return
    if(k==='arrowleft'||k==='arrowright')movePhoto(k==='arrowleft'?-1:1)
    return
  }
  if(k==='f'){showRate=!showRate;$('rate').hidden=!showRate;return}
  if(screen==='play'&&tour&&/^[1-9]$/.test(k)){
    $('scouts').classList.add('keys');invite(Number(k)-1);return
  }
  if(screen==='play'&&!tour&&k==='x'){invite(4);return}
  if(k==='escape'||k==='p'){
    if(screen==='guide')home()
    else if(screen==='pauseBox')resume()
    else pause()
    return
  }
  if(screen==='play'&&/^[1-4]$/.test(k)){invite(Number(k)-1);return}
  if(![' ','enter'].includes(k))return
  if(document.activeElement?.matches('button:focus-visible')&&!(screen==='play'&&k===' '))return
  e.preventDefault()
  if(screen==='home')entry.direct?beginHunt():start(0)
  else if(screen==='play')expose()
  else if(screen==='review')next()
  else if(screen==='zine')advanceTour()
  else if(screen==='pauseBox')resume()
  else if(screen==='album'){reset();start(0)}
  else if(screen==='duo')startStory()
  else if(screen==='guide')home()
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();audio.silent()}
  else{t0=performance.now();audio.restore()}
})
window.addEventListener('pagehide',()=>{pause();audio.silent()})
window.addEventListener('pageshow',()=>{if(!document.hidden)audio.restore()})
window.addEventListener('resize',resize)
function loop(t){
  const dt=clamp((t-t0)/1000,0,.16);t0=t
  if(showRate){frames++;if(t-prevRate>650){$('rate').textContent=Math.round(1000*frames/(t-prevRate))+' fps';prevRate=t;frames=0}}
  if(!document.hidden&&screen==='play'){
    elapsed=Math.min(limit,elapsed+dt)
    draw(pose())
    if(elapsed>=limit)expose(true)
  }else if(screen==='home'&&!motion.matches){idle+=dt;renderHome()}
  requestAnimationFrame(loop)
}
async function boot(){
  for(const [name,src] of [['wide','pelaminan'],['vert','vertikal'],['hero','pesta'],['loc','lokasi']]){
    const img=art[name]=new Image()
    img.src='./media/'+src+'.webp'
  }
  await Promise.all([...Object.values(art).map(a=>a.decode()),document.fonts.ready])
  app.classList.toggle('linked',entry.direct)
  if(entry.direct){
    document.querySelector('.ribbon').childNodes[1].textContent='Tantangan · '+(entry.seed||'RT 11')
    $('tourBadge').textContent={day:'Harian',story:'Cerita',friend:'Duel'}[entry.mode]
    $('hunt').setAttribute('aria-label','Mulai Buru Foto · '+$('tourBadge').textContent+' '+entry.seed)
  }
  ready=true;resize();syncAudio();syncMotion();home()
  tell('ready')
  if(!audio.soundOn())tell('mute',{muted:true})
  if(window.ResizeObserver)new ResizeObserver(resize).observe(app)
  requestAnimationFrame(loop)
}
boot().catch(e=>{console.error(e);$('loading').hidden=false;$('loading').querySelector('p').textContent='Kamera belum siap. Muat ulang halaman.'})
