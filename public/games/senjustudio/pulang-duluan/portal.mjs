// Kontrak katalog. Game juga dapat dimainkan sendiri tanpa parent atau penyimpanan.
import {validSeed} from './operasi.mjs'
const params=new URLSearchParams(location.search.replaceAll('&amp;','&'))
const accept=(key,set)=>set.includes(params.get(key))?params.get(key):''
export const mode=accept('ggMode',['day','friend','story'])
export const seed=validSeed(params.get('ggSeed'))
export const look=accept('ggLook',['senja','festival'])
export const label=mode?({day:'Harian',friend:'Tantangan teman',story:'Cerita'})[mode]+(seed?' · '+seed:''):'Operasi Kabur'

// Chromium serializes location.origin as "file://" for local files, yet uses
// the opaque origin "null" for postMessage. Only file entries take this path.
const framed=window!==window.parent,local=location.protocol==='file:'
const origin=local||location.origin==='null'?'*':location.origin
function post(type,data){
 if(framed)window.parent.postMessage({type:'gg:'+type,game:'pulang-duluan',...data},origin)
}
function tag(g){return {mode:g.op?mode||'premium':'classic',seed}}
export function began(g){post('start',tag(g))}
export function mute(muted){post('mute',{muted})}
export function result(g){
 const success=g.outcome==='won',o=g.op
 const title=success?(o?'Lolos lewat '+g.exit.name:g.cart?'Troli melenggang!':g.level.title+' beres!'):'Ketahuan!'
 const detail=!success?'Tante '+g.caughtBy.name+' minta salaman dulu.':o?
   (g.exit.id==='danu'?'Baki kosong, pesanan tambah dua.':'Kamera tinggal, kunci aman!'):
   g.cart?(g.bags?'Tas ikut pulang!':'Nebeng troli, bebas obrolan.'):'Bawa '+g.bags+' tas, lolos dari pertanyaan jodoh.'
 post('result',{...tag(g),success,score:success?Math.max(0,Math.round(g.points)):0,title,detail,practice:false})
}
const cues={
 escape:['near','Nyaris disapa!'],photo:['trick','Semua lihat kamera!'],join:['trick','Ikut troli'],
 caught:['oops','Wajib salaman!'],key:['trick','Kunci motor aman!'],danu:['trick','Nyamar jadi katering'],
 rara:['trick','Pinjam kartu pers'],order:['trick','Dikira katering!'],locked:['oops','Salah pintu!']
}
export function moment(id,g){
 const v=id==='clink'&&g.op.shot?.count?['trick','Saweran bikin heboh!']:cues[id]
 if(v)post('moment',{...tag(g),title:v[1],cue:v[0]})
}
function validParent(e){
 return framed&&e.source===window.parent&&(
   local?e.origin==='null':location.origin!=='null'&&e.origin===location.origin)
}

export function connect(audio,state){
 window.addEventListener('message',e=>{
   if(!validParent(e)||e.data?.type!=='gg:mix')return
   const v={}
   for(const id of ['music','fx','voice']){
     const n=e.data[id]
     if(typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1)v[id]=n
   }
   if(typeof e.data.muted==='boolean')v.muted=e.data.muted
   audio.portalMix(v)
 })
 const view=document.getElementById('view'),hint=document.getElementById('hint')
 // Draw from the existing frame only. No DOM snapshots, scaling of individual
 // sprites, animation updates, remote pictures or temporary full-size canvases.
 window.ggDrawReplay=function(ctx,w,h){
   if(!(w>0&&h>0))return
   const g=state()
   ctx.save()
   ctx.setTransform(1,0,0,1,0,0)
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
   ctx.fillStyle='#21142a';ctx.fillRect(0,0,w,h)
   const size=Math.max(10,Math.min(h*.057,w*.047))
   const drawText=(text,y,fg,bg,font=size)=>{
     ctx.font='800 '+font+'px Barlow, sans-serif'
     ctx.textAlign='center';ctx.textBaseline='middle'
     const width=Math.min(w,ctx.measureText(text).width+font*1.6)
     ctx.fillStyle=bg;ctx.fillRect((w-width)*.5,y-font*.75,width,font*1.5)
     ctx.fillStyle=fg;ctx.fillText(text,w*.5,y,Math.max(1,w-font))
   }
   if(g&&view.width&&view.height){
     const k=Math.min(w/view.width,h/view.height),a=k*view.width,b=k*view.height
     const x=(w-a)*.5,y=(h-b)*.5
     if(x>1||y>1){
       const scale=Math.max(w/view.width,h/view.height)
       const xa=scale*view.width,ya=scale*view.height
       ctx.drawImage(view,(w-xa)*.5,(h-ya)*.5,xa,ya)
       ctx.fillStyle='#27152ad9';ctx.fillRect(0,0,w,h)
     }
     ctx.drawImage(view,x,y,a,b)
     const label=g.outcome?(g.outcome==='caught'?'Ketahuan!':g.op?'Lolos lewat '+g.exit.name+'!':'Berhasil kabur!'):
       g.aiming?'Arahkan saweran':g.planning?'Atur rute':hint.textContent
     const info=g.op?[(g.hero.tray?'BAKI':''),(g.hero.press?'PERS':''),(g.op.key.got?'KUNCI':''),'SAWER ×'+g.op.coins].filter(Boolean).join(' · '):g.bags+'/'+g.gifts.length+' TAS'
     const pad=Math.min(y,size*1.12)
     drawText(g.level.title+'  /  '+info,Math.max(size*.85,y+size*.85-pad*1.6),'#ffe588','#201321f2',size*.88)
     drawText(label,Math.min(h-size*.85,h-y-size*.85+pad*1.6),'#fff7dd',g.watched?'#ad1439':'#201321f2')
   }else drawText('PULANG DULUAN!',h*.5,'#ffe458','#201321')
   ctx.restore()
 }
 post('ready')
 if(audio.muted)mute(true)
}
