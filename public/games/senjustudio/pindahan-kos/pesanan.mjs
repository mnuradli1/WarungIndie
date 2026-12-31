import {Cargo,items,delivery,scoreOf} from './barang.mjs'
import {illustration} from './draw.mjs'
import {ticket} from './portal.mjs'
const $=s=>document.querySelector(s),order=$('#order'),picks=$('#picks')
const tone=$('#act'),meter=$('#meter')
const modeNames={day:'Kiriman harian',friend:'Tantangan teman',story:'Cerita kampung',premium:'Barang Aneh'}
const write=(node,label)=>{if(node.textContent!==label)node.textContent=label}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const records=new Map()
const key=(g,duo=g.duo)=>'kos11-barang-'+g.kind+'-'+(duo?'duo':'solo')
function best(g,duo=g.duo){
 const k=key(g,duo)
 if(records.has(k))return records.get(k)
 try{
    const v=Number(localStorage.getItem(k))
    if(Number.isSafeInteger(v)&&v>0&&v<10000)return v
 }catch{}
 return 0
}
export function saveCargo(g){
 if(g.route.direct||g.phase!=='done')return
 if(scoreOf(g)>best(g)){
    g.newRecord=true
    const b=key(g),score=scoreOf(g)
    records.set(b,score)
    try{localStorage.setItem(b,''+score)}catch{g.inMemory=true}
 }
}
export function slip(g){
 const route=g.route
 return route.direct?modeNames[route.mode]+(route.seed?' • '+route.seed:''):g.cargo.subtitle+' • '+(g.duo?'Berdua':'Solo')
}
let model=null,selected=0,lastPaint=-Infinity,loaded=false
export function refreshArt(now=0,force=false){
 if(!model||order.hidden)return
 if(!force&&(calm.matches||now-lastPaint<1000/24))return
 lastPaint=now
 illustration($('#orderArt'),model,now*.001)
}
document.fonts.load('24px Komik').then(faces=>{
 if(faces.length)order.classList.add('lettered')
}).catch(()=>{})
document.fonts.ready.then(()=>{refreshArt(performance.now(),true)})
addEventListener('load',()=>refreshArt(performance.now(),true),{once:true})
export function selectItem(index=selected){
 const route=delivery(ticket,index)
 model=new Cargo(false,()=>{},route)
 model.look=ticket.look
 selected=route.index
 const {cargo}=model
 for(let [i,b] of [...picks.children].entries())b.setAttribute('aria-pressed',String(i===selected))
 order.style.setProperty('--tone',cargo.tint)
 order.classList.toggle('direct',route.direct)
 write($('#serial'),route.direct?modeNames[route.mode].toUpperCase()+(ticket.seed?' • '+ticket.seed:''):'SURAT JALAN  /  RT 11')
 write($('#suffix'),cargo.subtitle)
 write($('#product'),cargo.name)
 write($('#directions'),cargo.lesson)
 const a=route.direct?0:best(model,false),b=route.direct?0:best(model,true)
 write($('#slip'),a||b?'Rekor • Solo '+(a||'–')+' / Berdua '+(b||'–'):'3 rintangan  •  Ketuk '+cargo.action+' atau tekan Spasi')
 refreshArt(performance.now(),true)
}
export function ordering(onPick){
 if(!loaded){
   loaded=true
   picks.hidden=ticket.direct
   if(!ticket.direct)for(const [i,item] of items.entries()){
     const button=document.createElement('button'),icon=document.createElement('canvas')
     icon.width=168;icon.height=87
     icon.setAttribute('aria-hidden','true')
     illustration(icon,new Cargo(false,()=>{},delivery(ticket,i)),0,true)
     button.append(icon,item.name)
     button.onclick=e=>{onPick(e);selectItem(i)}
     picks.append(button)
   }
 }
 order.hidden=false
 selectItem()
 return model
}
export const parcel=()=>model.route
export function loadSetup(g){
 const enabled=!!g.cargo
 meter.hidden=tone.hidden=!enabled
 $('#grip img').hidden=enabled
 $('#loadIcon').hidden=!enabled
 if(!enabled)return
 const {cargo}=g
 write($('#act span'),cargo.action)
 tone.setAttribute('aria-label',cargo.action+' • Spasi')
 write($('#meter span'),['Laju','Lipat','Ombak','Pintu'][g.route.index])
 illustration($('#loadIcon'),new Cargo(false,()=>{},g.route),0,true)
}
export function cargoHUD(g,touch){
 const active=g.pulse>0,waiting=!active&&g.reload>0
 tone.classList.toggle('active',active)
 tone.classList.toggle('wait',waiting)
 tone.classList.toggle('ping',!g.reload&&!!g.gate&&g.gap<([110,159,136,180][g.route.index]))
 tone.setAttribute('aria-disabled',String(!!g.reload))
 $('#act b').style.width=((active?g.remaining:waiting?1-g.reload/(g.cargo.rearm-g.cargo.active):0)*100)+'%'
 write($('#act small'),active?(Math.ceil(g.pulse*10)/10).toFixed(1).replace('.',',')+' dtk':waiting?'Tunggu':touch?'Ketuk':'Spasi')
 const ratio=g.kind==='kasur'?g.fold:g.caution
 meter.classList.toggle('high',g.kind!=='kasur'&&ratio>.84&&!active)
 $('#meter b').style.width=Math.round(Math.min(1,ratio)*100)+'%'
 const fragile=g.kind==='kulkas'||g.kind==='akuarium'
 const detail=fragile?'Sisa '+(3-g.seal):g.kind==='kasur'?(g.fold>.6?'Rapat':''):(g.open>.55?'Buka':'')
 write($('#meter i'),detail)
}
export function cargoHint(g,touch,arrow,cueBoth,warn){
 const {kind,gate,gap,fold,cargo,passed}=g
 const command='<strong>'+cargo.action+'</strong>'
 const action=touch?'Ketuk '+command:'Tekan '+command+' / Spasi'
 const use=kind==='kulkas'?81:kind==='kasur'?130:kind==='akuarium'?114:165
 if(warn&&g.lastTouch?.wing)return 'Pintu tersangkut!<br>'+(!g.reload?action+'.':'Mundur sedikit.')
 if(warn&&kind==='kasur'&&g.lastTouch?.wall.gate&&fold<.7&&!g.reload)return 'Kasur terlalu lebar.<br>'+action+'!'
 if(warn||g.health<35)return ''
 if(g.warning>0)return (g.danger==='tumpah'?'Air tumpah!':'Guncangan keras!')+' <strong>'+String(3-g.seal)+' kesempatan.</strong><br>'+cargo.actionHint
 if(!gate){
    cueBoth(0,-1)
    return '<strong>Lewati garis kotak-kotak!</strong><br>Maju ke Kos 11.'
 }
 // The fridge keeps coasting after the thumb lifts. Give the player
 // the turn cue as the expected stopping point enters the opening.
 const dx=gate.x-g.x-(kind==='kulkas'?g.vx/(g.pulse?12:3.3):0),via=arrow(dx,0)
 const margin=kind==='kasur'?15:kind==='akuarium'?21:26
 if(!g.started){
    cueBoth(Math.sign(dx)*.78,-1)
    const first=g.duo?(touch?'Kedua stik ke atas.':'Tekan W + panah atas.'):(touch?'Seret stik ke atas.':'Tekan W atau panah atas.')
    return first+'<br>Geser <strong>'+via+'</strong> ke jalur 1.'
 }
 if((kind==='lemari'&&g.open>.72||kind==='akuarium'&&Math.abs(g.water)>.69)&&!g.reload)return (kind==='lemari'?'Pintu berayun!':'Air mulai oleng!')+'<br>'+action+'.'
 if(passed&&g.s-g.route.gates[passed-1].s<(kind==='kasur'||kind==='akuarium'?73:130)){
    cueBoth(0,-1)
    return '<strong>'+passed+'/3</strong> '+(g.clean[passed-1]?'Mulus!':'Lolos!')+'<br>Maju sampai lewat dulu.'
 }
 if(Math.abs(dx)>margin){
    cueBoth(dx,0)
    return 'Geser <strong>ke '+via+'</strong> sedikit.<br>Sejajarkan dengan jalur '+(passed+1)+'.'
 }
 cueBoth(0,-1)
 if(g.pulse)return '<strong>'+['Rem aktif','Kasur terlipat','Air tenang','Pintu dikait'][g.route.index]+'!</strong><br>Maju lewat jalur '+(passed+1)+'.'
 if(gap<use+12&&!g.reload)return action+' sekarang!<br>'+['Pelan lewat garis.','Lalu maju bersama.','Jaga air di parit.','Kipas di depan.'][g.route.index]
 return '<strong>Maju ke jalur '+(passed+1)+'.</strong><br>'+cargo.actionHint
}
export function cargoHelp(g){
 return '<p>Lewati <strong>tiga rintangan</strong> menuju Kos 11. '+g.cargo.lesson+'</p><p>'+
 (g.duo?'Dua stik atau WASD dan panah. Dorong searah untuk jalan, berlawanan untuk putar.':'Seret stik atau tekan WASD / panah. Bimo menahan arah. Tombol putar atau Q dan E untuk berbelok.')+'</p>'+
 '<p>Ketuk <strong>'+g.cargo.action+'</strong> atau tekan Spasi.'+(g.kind==='kasur'&&g.duo?' Kedua stik ke dalam juga bisa melipat.':'')+' Lepas kontrol untuk memulihkan bar hijau. R untuk ulang.</p>'
}
