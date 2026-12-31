import {people,jobs,tokens,claims,orders,titles,linkOptions,incident,gesture,canFile,handKnown,nextTask,judge,response} from './dossier.js'
import {render,sketch} from './scene.js'
import {sfx,stopSounds} from './audio.js'

const $=id=>document.getElementById(id)
const ids=[0,1,2]
const face=who=>`<span class="photo" aria-hidden="true" style="--photo:${who*50}%"></span>`
const count=s=>s.seen.filter((v,i)=>v&&s.asked[i]).length
const readable=(ch,s)=>s.got[2]||handKnown(ch,s)
const ready=s=>s.links.every(v=>v>=0)
const topics=[['alibi','Di loket ngapain?'],['bon','Bon siapa yang kamu tanggung?'],['wrist','Tunjukkan gelangmu.']]
const questions=['Kapan cap jatuh?','Siapa yang mengecap?','Apa yang ia akui?','Bon apa yang ia hindari?']
export function inquiry(ch,a){
 const actor=$('actors'),pen=actor.getContext('2d',{alpha:false})
 const room=$('hearing'),desk=$('threads'),roll=$('roll'),answers=$('answers')
 const wall=$('wall'),spool=$('spool'),eye=$('eyeCup')
 const list=linkOptions(ch),{icon}=a
 let topic='idle',elapsed=0,dirty=true,index=0,last=-1
 const pupil=()=>a.state().interview
 function tabs(active=true){
  const s=a.state()
  $('rooms').hidden=!active
  $('app').dataset.room=active?s.zone:'rekam'
  room.hidden=!active||s.zone!=='saksi'
  desk.hidden=!active||s.zone!=='papan'
  if(!active)return
  $('heard').textContent=count(s)+'/3'
  for(const b of $('rooms').children)b.setAttribute('aria-pressed',b.dataset.zone===s.zone)
 }
 function advance(task,label){
  if(task.alt)return `<div class="routes"><button id="continue" class="action">Cek wajah</button><button class="flat" id="viaBand" data-meet="0">Cek gelang</button></div>`
  return `<button class="action" id="continue">${label} ${icon('arrow')}</button>`
 }
 function note(){
  const s=a.state(),task=nextTask(ch,s),ok=canFile(ch,s)
  const alternate=!s.got[2]&&handKnown(ch,s)
  const found=s.got.filter(Boolean).length+Number(alternate)
  const go=ok?'Susun kesimpulan':task.zone==='saksi'?'Periksa saksi':s.got[s.cam]?task.label:''
  const intro=['Kas terkunci, tapi ada yang mengecap LUNAS. Satu dari tiga saksi berbohong.',
   'Tiga bon tadinya belum dibayar. Salah satunya tiba-tiba lunas.',
   'Satu nomor, satu orang. Cocokkan dengan giliran di Kasir.']
  const prompt=ok?'Semua siap. Rangkai waktu, orang, ucapan, dan motif di Papan.':
   s.got[s.cam]?task.text:['Putar, lalu ketuk cap saat ditekan.','Ketuk bon bercap merah.','Ketuk wajah saat cap jatuh.'][s.cam]
  return `<div class="mission"><div class="eyebrow">${icon('flag')} Berkas 03</div><h2>Siapa memalsukan bon?</h2></div>
   <div class="context"><p>${intro[s.cam]}</p></div>
   <div class="lineup3">${people.map((name,i)=>`<button data-meet="${i}" aria-label="Tanya ${name}">${face(i)}<span>${s.seen[i]&&s.asked[i]?icon('check'):''}${name}</span></button>`).join('')}</div>
   <div class="how ${ok?'done':''}">${icon(ok?'check':'focus')}<p>${prompt}</p></div>
   <div class="clues"><div><h3>Bukti · ${found}/3</h3><button id="hint" class="hint">${icon(found===3?'folder':'bulb')}${found===3?'Catatan':'Petunjuk'}</button></div>
    <div class="proofs">${ch.shots.map((v,i)=>i===2&&alternate?
     `<button data-meet="${ch.world.fake.person}" class="got" aria-label="Periksa ulang gelang saksi">${icon('check')}Saksi</button>`:
     `<button data-proof="${i}" class="${s.got[i]?'got':''}">${icon(s.got[i]?'check':'help')}${s.got[i]?v.short:v.name}</button>`).join('')}</div></div>
   ${go?advance(task,go):''}`
 }
 function fact(i,back){
  const s=a.state(),n=s.got.filter(Boolean).length+Number(!s.got[2]&&handKnown(ch,s)),task=nextTask(ch,s),v=ch.shots[i]
  return `<div class="stamp">${icon('check')} Bukti ${n}/3 tersimpan</div><h2>${v.title}</h2><p>${v.fact}</p>
   <div class="how">${icon('see')}<p>${task.text}</p></div>
   ${advance(task,task.label)}${back}`
 }
 function proceed(){
  const s=a.state(),q=nextTask(ch,s)
  if(q.zone==='rekam'){
   // A Meja visit begins on the player's frame. The return to Pintu
   // preserves the visit from the Kasir evidence, not a preset answer.
   const t=q.cam===2?s.times[0]:s.t
   a.go('rekam',{cam:q.cam,t})
  }else a.go(q.zone,{person:q.person})
 }
 function updateRoll(){
  const s=a.state()
  if(!roll.children.length)roll.innerHTML=people.map((p,i)=>`<button data-person="${i}">${face(i)}${p}<b></b></button>`).join('')
  for(const el of roll.children){
   const i=Number(el.dataset.person),done=s.seen[i]&&s.asked[i]
   el.setAttribute('aria-pressed',i===pupil())
   el.querySelector('b').innerHTML=done?icon('check'):s.seen[i]||s.asked[i]?'½':''
   el.setAttribute('aria-label',people[i]+(done?', lengkap':', belum lengkap'))
  }
  tabs()
 }
 function dialogue(){
  const s=a.state(),who=pupil(),task=nextTask(ch,s),v=incident(ch.world,who)
  const done=s.seen[who]&&s.asked[who]
  const unknown=s.seen.findIndex((x,i)=>!x||!s.asked[i])
  const route=s.got[0]&&!readable(ch,s)
  const pending=topic==='wrist'
  const msg=topic==='idle'?(done?'Mau tanya apa lagi?':'Tanya saja. Tadi aku sendirian di loket.') :response(ch,who,topic)
  const next=unknown!==-1&&unknown!==who&&done?'Tanya '+people[unknown]:unknown===-1?task.label:''
  const help=pending?'Ketuk lambang di pergelangan.':topic==='tested'?`Gelang ${tokens[v.band]}. ${!s.got[0]?'Cocokkan dengan Kasir.':v.band===ch.world.fake.band?'Sama dengan rekaman Kasir.':'Berbeda dari rekaman Kasir.'}`:
   !done?'Tanya kegiatan dan bon tiap saksi.':route?'Cocokkan gelang dengan Kasir.':unknown>=0?'Lanjut ke saksi berikutnya.':task.zone==='rekam'?'Periksa rekaman di '+ch.shots[task.cam].name+'.':'Rangkai bukti di Papan.'
  answers.innerHTML=`<div class="speaker"><h2>${people[who]}</h2><span>${jobs[who]}</span></div>
   <p class="balloon">“${msg}”</p>
   <div class="askRow">${topics.map(([key,question],i)=>{
    const asked=[s.seen[who],s.asked[who],s.wrists[who]][i]
    return `<button data-ask="${key}" aria-pressed="${topic===key}" class="${asked?'answered':''}">${icon(asked?'check':'help')}${question}</button>`
   }).join('')}</div>
   <p class="advice">${help}</p>
   ${next&&!pending?`<button class="action" id="nextTalk" data-next="${unknown}">${next}${icon('arrow')}</button>`:''}`
  eye.hidden=!pending
  updateRoll()
 }
 function act(choice,keyboard=false){
  const s=a.state(),who=pupil()
  topic=choice;elapsed=0;last=-1;dirty=true
  stopSounds()
  if(choice==='alibi')s.seen[who]=true
  if(choice==='bon')s.asked[who]=true
  sfx(choice==='wrist'?'bracelet':choice==='bon'?'paper':choice==='idle'?'cut':'question')
  dialogue();a.save()
  if(keyboard){
   if(choice==='wrist')elapsed=.8
   paint(0,true)
   const next=choice==='wrist'?eye:choice==='alibi'?answers.querySelector('[data-ask="bon"]'):answers.querySelector('#nextTalk')||answers.querySelector('[data-ask="wrist"]')
   next?.focus({preventScroll:true})
  }
  paint(0,true)
 }
 function paint(dt,force=false){
  const reduce=a.reduced(),who=pupil()
  elapsed+=dt
  if(!force&&!dirty&&(reduce||elapsed-last<(elapsed>2.7?.07:.016)))return
  if(force||dirty){
   const width=Math.min(1440,Math.max(960,Math.round(actor.clientWidth*Math.min(devicePixelRatio,2)/16)*16))
   if(actor.width!==width){actor.width=width;actor.height=width*9/16}
  }
  render(pen,{chapter:3,cam:3,t:elapsed,reduce,hearing:{who,topic,elapsed}})
  if(topic==='wrist'){
   const {wx,wy}=gesture(who,topic,elapsed,reduce)
   eye.style.transform=`translate(${(wx-480)/2.208-50}%,${(wy-270)/2.208-50}%)`
   eye.hidden=wy>454
  }
  dirty=false;last=elapsed
 }
 function inspect(){
  if(topic!=='wrist')return
  const s=a.state(),who=pupil(),v=incident(ch.world,who)
  a.popup(`<h2>Gelang ${people[who]}</h2><canvas id="detailBand" width="320" height="190" aria-label="Detail dari pergelangan saksi"></canvas>
   <p>Lambang apa yang kamu lihat?</p>
   <div class="tokenSet">${tokens.map((k,i)=>`<button class="flat" data-token="${i}">${k}</button>`).join('')}</div>
   <p id="bandNote" role="status"></p>`)
  const {wx,wy}=gesture(who,topic,elapsed,a.reduced()),ratio=actor.width/960
  $('detailBand').getContext('2d').drawImage(actor,(wx-160)*ratio,(wy-95)*ratio,320*ratio,190*ratio,0,0,320,190)
  $('modal').querySelector('.tokenSet').onclick=e=>{
   const el=e.target.closest('[data-token]');if(!el)return
   if(+el.dataset.token!==v.band){
    $('bandNote').textContent='Periksa garis hitam di tengah gelang.';s.penalty++;a.save();sfx('wrong');return
   }
   const was=handKnown(ch,s)
   s.wrists[who]=true
   if(s.got[0]&&v.band===ch.world.fake.band&&!s.got[2]){
    s.handRoute=true
    if(!was)a.event('Gelang di dua tempat','near')
   }
   $('modal').close();act('tested',e.detail===0);sfx('found')
  }
 }
 eye.onclick=inspect
 roll.onclick=e=>{
  const b=e.target.closest('[data-person]');if(!b)return
  a.state().interview=+b.dataset.person
  act('idle')
  if(!e.detail)answers.querySelector('[data-ask="alibi"]').focus({preventScroll:true})
 }
 answers.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.ask)act(b.dataset.ask,e.detail===0)
  if(b.id==='nextTalk'){
   if(+b.dataset.next===-1)proceed()
   else {a.state().interview=+b.dataset.next;act('idle');if(!e.detail)answers.querySelector('button').focus({preventScroll:true})}
  }
 }

 function items(){
  return titles.map((label,i)=>[label,list[i][a.state().links[i]]])
 }
 function stitch(){
  if(desk.hidden||!wall.clientWidth)return
  const plane=wall.querySelector('svg')
  if(!plane)return
  const rect=plane.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  wall.querySelectorAll('.scrap i').forEach((pin,i)=>{
   const {left,top,width,height}=pin.getBoundingClientRect()
   const x=100*(left+width*.5-rect.left)/rect.width,y=100*(top+height*.5-rect.top)/rect.height
   plane.children[i].setAttribute('d',`M${x} ${y} Q${(x+50)/2} ${(y+50)/2+2} 50 50`)
  })
 }
 if(window.ResizeObserver)new ResizeObserver(stitch).observe(wall)
 else window.addEventListener('resize',stitch)
 function board(focus=''){
  const s=a.state(),lines=items(),task=nextTask(ch,s)
  const complete=canFile(ch,s)&&ready(s)
  const links=s.links.map(v=>`<path class="${v>=0?'strung':''}"/>`)
  wall.innerHTML=`<div class="links">${lines.map(([key,value],i)=>`<button class="scrap ${value?'has':''}" data-node="${i}" aria-pressed="${index===i}">
   <span>${key}</span>
   <canvas class="cutout" width="224" height="140" aria-hidden="true"></canvas>
   <strong>${i===1&&value?face(s.links[i]):''}${value||'Pilih'}</strong>
   <i aria-hidden="true"></i></button>`).join('')}</div>
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links.join('')}</svg>
   <div class="seal" aria-hidden="true">Lunas?</div>`
  const {matrix}=ch.world
  const prompt=!canFile(ch,s)?task.text:ready(s)?'Semua terhubung. Periksa sekali lagi.':'Pilih kartu di papan, lalu pilih isinya.'
  spool.innerHTML=`<div class="boardTitle"><h2>Benang merah</h2><button id="book">${icon('folder')} Catatan</button></div>
   <p class="advice" aria-live="polite">${prompt}</p>
   <div class="selectSlot">
   <h3>${questions[index]}</h3>
   <div class="linkOptions">${matrix[index].map((v,i)=>`<button data-link="${v}" aria-pressed="${s.links[index]===v}">
   ${index===1?face(v):'<b>'+'ABC'[i]+'</b>'}${list[index][v]}</button>`).join('')}</div>
   </div>
   <button class="action" id="charge">${complete?'Uji tuduhan':canFile(ch,s)?'Isi kartu kosong':task.label} ${icon('arrow')}</button>`
  wall.querySelectorAll('.cutout').forEach((canvas,i)=>sketch(canvas,i,s.links[i]))
  stitch()
  if(focus==='item')spool.querySelector('[data-link]').focus({preventScroll:true})
  if(focus==='confirm')$('charge').focus({preventScroll:true})
 }
 function book(){
  const s=a.state()
  const logs=people.map((who,i)=>{
   const v=incident(ch.world,i)
   return `<button data-log="${i}">${face(i)}<span>${who} · ${s.seen[i]?claims[v.claim]:'Belum ditanya'}<small>${s.asked[i]?'Bon '+orders[v.debt]:'Bon belum diketahui'}${s.wrists[i]?' · Gelang '+tokens[v.band]:''}</small></span></button>`
  })
  const film=ch.shots.map((shot,i)=>`<button data-logcam="${i}"><b>${shot.name}</b>${s.got[i]?shot.fact:i===2&&handKnown(ch,s)?'Identitas sudah terbukti lewat gelang.':'Belum diperiksa'}</button>`)
  a.popup(`<h2>Catatan detektif</h2><div class="notesheet">${film.join('')}${logs.join('')}</div>
    <button id="closeBook" class="action">Ke papan</button>`)
  $('closeBook').onclick=()=>{$('modal').close();a.go('papan',{index})}
  $('modal').querySelector('.notesheet').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   $('modal').close()
   if(b.dataset.logcam!==undefined){
    const cam=+b.dataset.logcam
    a.go('rekam',{cam,t:s.times[cam]??s.t,open:s.got[cam]})
   }else a.go('saksi',{person:+b.dataset.log})
  }
 }
 function charge(){
  const s=a.state()
  if(!canFile(ch,s)){proceed();return}
  if(!ready(s)){index=s.links.indexOf(-1);sfx('click');board('item');return}
  const who=people[s.links[1]]
  a.popup(`<h2>Tuduh ${who}?</h2><p class="indictment">${face(s.links[1])}<span>${list[0][s.links[0]]}. ${who} mengaku cuma ${claims[s.links[2]].toLowerCase()}, padahal mengecap bon ${orders[s.links[3]].toLowerCase()} agar tak perlu urunan.</span></p>
   <button class="action" id="confirmBoard">Ajukan bukti</button><button class="flat" id="editBoard">Ubah kaitan</button>`)
  $('editBoard').onclick=()=>$('modal').close()
  $('confirmBoard').onclick=()=>{
   const result=judge(ch,s)
   if(result.incomplete)return
   if(result.ok){
    if(!s.got[2])s.handRoute=true
    a.resolve(true)
    $('modal').close();a.film();return
   }
   s.fails++;index=result.index
   a.resolve(false);board()
   a.popup(`<div class="eyebrow">Tuduhan gugur</div><h2>Belum cocok!</h2><p>${result.msg}</p>
    <button class="action" id="fix">Koreksi kaitan ${icon('return')}</button>
    <button class="flat" id="review">${icon('see')} Telusuri lagi</button>
    <button class="flat" id="leaveCase">Ke sampul</button>`,false)
   sfx('wrong')
   $('fix').onclick=()=>{$('modal').close();a.retry();board('item')}
   $('review').onclick=()=>{
    $('modal').close();a.retry()
    if(result.person!==undefined)a.go('saksi',{person:result.person,topic:'alibi'})
    else if(result.cam===2&&s.handRoute)a.go('saksi',{person:s.links[1],topic:'wrist'})
    else a.go('rekam',{cam:result.cam,t:s.times[result.cam]??s.times[0],open:true})
   }
   $('leaveCase').onclick=a.home
  }
 }
 wall.onclick=e=>{
  const b=e.target.closest('[data-node]');if(!b)return
  index=+b.dataset.node;sfx('paper');board(e.detail===0?'item':'')
 }
 spool.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.id==='book'){book();return}
  if(b.id==='charge'){charge();return}
  if(b.dataset.link===undefined)return
  const s=a.state(),value=+b.dataset.link
  const done=ready(s)
  s.links[index]=value
  stopSounds();sfx('knot');a.save()
  if(!done&&ready(s))a.event('Empat benang bertemu','trick')
  if(!ready(s))index=s.links.indexOf(-1)
  board(e.detail===0?ready(s)?'confirm':'item':'')
 }
 $('rooms').onclick=e=>{
  const b=e.target.closest('[data-zone]');if(!b)return
  a.go(b.dataset.zone)
 }
 function enter(args={}){
  const s=a.state()
  tabs()
  if(s.zone==='saksi'){
   if(args.person!==undefined)s.interview=args.person
   act(args.topic||'idle')
  }else if(s.zone==='papan'){
   index=args.index??(ready(s)?index:s.links.indexOf(-1))
   board()
  }
 }
 function shortcut(e,k){
  const s=a.state()
  if(e.repeat)return s.zone!=='rekam'
  if(['z','x','v'].includes(k)){a.go(['rekam','saksi','papan']['zxv'.indexOf(k)]);return true}
  if(s.zone==='rekam')return false
  if(k==='escape'){a.go('rekam');return true}
  if(k==='h'){book();return true}
  if(s.zone==='saksi'){
   if(['1','2','3'].includes(k))roll.children[+k-1].click()
   if(['a','b','g'].includes(k))act(topics['abg'.indexOf(k)][0],true)
   if(k==='enter'&&topic==='wrist'&&!eye.hidden){e.preventDefault();inspect()}
  }else{
   if(['1','2','3','4'].includes(k))wall.querySelector('[data-node="'+(+k-1)+'"]').click()
   if(['a','b','c'].includes(k))spool.querySelectorAll('[data-link]')['abc'.indexOf(k)].click()
  }
  return true
 }
 function snapshot(){
  if(a.state().zone==='saksi')return {frame:actor,action:answers.querySelector('.balloon')?.textContent||'',area:'Interogasi · '+people[pupil()]}
  if(a.state().zone==='papan')return {items:items(),sketches:wall.querySelectorAll('.cutout'),area:'Papan penyelidikan',action:questions[index]}
 }
 return {tabs,note,fact,proceed,enter,paint,snapshot,shortcut,book}
}
