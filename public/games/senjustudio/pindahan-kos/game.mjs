import {Move,length,clamp,laundry,turns,stops,streets} from './gang.mjs'
import {tile,endAt} from './door.mjs'
import {releaseDirection} from './contact.mjs'
import {draw,resetView,resize,effect} from './draw.mjs'
import {unlock,sfx,mute,quiet,muted,resetSounds,adapt} from './audio.mjs'
import {focus} from './draw.mjs'
import {ticket,startRound,highlight,result,send,installReplay} from './portal.mjs'
import {Cargo,scoreOf} from './barang.mjs'
import {selectItem,ordering,parcel,refreshArt,loadSetup,cargoHUD,cargoHint,saveCargo,slip,cargoHelp} from './pesanan.mjs'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu'),canvas=$('#world'),ui=$('#gameUI'),modal=$('#modal'),sound=$('#sound')
let game,view='menu',last=performance.now(),carry=0,end=0,elapsed=0
let toastUntil=0,remark='',helpFrom='menu',chordTime=0,creak=0,assistTip='',tipUntil=0
let training=false,justSaved=false,sessionOnly=false
const pads=[$('#padA'),$('#padB')],coach=$('#coach'),toast=$('#toast')
const knobs=pads.map(p=>p.querySelector('b')),track=all('.track i'),quick=$('#quick')
const down=new Set(),fingers=new Map()
const order=$('#order'),act=$('#act')
document.body.dataset.look=ticket.look
const show=(el,val)=>{el.hidden=!val}
const set=(el,t)=>{if(el.textContent!==t)el.textContent=t}
let lastHint=''
const instruction=t=>{if(lastHint!==t){coach.innerHTML=t;lastHint=t}}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const fine=s=>fmt(s)+','+Math.floor(s*10)%10
const scoreKey=(duo,door=false)=>'kos11-'+(door?'pintu-':'')+(duo?'duo':'solo')
const bestTimes=new Map()
function record(duo,door=false){
 const k=scoreKey(duo,door)
 if(bestTimes.has(k))return bestTimes.get(k)
 try{
   const value=Number(localStorage.getItem(k))
   if(value>0&&Number.isFinite(value))return value
 }catch{sessionOnly=true}
 return 0
}
function save(g){
 const k=scoreKey(g.duo,g.door),pb=record(g.duo,g.door)
 justSaved=!training&&(!pb||g.time<pb)
 if(!justSaved)return
 bestTimes.set(k,g.time)
 try{localStorage.setItem(k,String(g.time))}catch{sessionOnly=true}
}
let touch=matchMedia('(pointer:coarse)').matches
const who=side=>side<0?'Udi':'Bimo'
function soundLabel(){
 sound.querySelector('use').setAttribute('href',muted?'#audioOff':'#audioOn')
 sound.setAttribute('aria-label',muted?'Aktifkan suara':'Matikan suara')
}
function updateControls(){
 if(!game)return
 set($('#padA label'),game.duo?(touch?'Udi':'Udi • WASD'):(touch?'Gerak':'WASD / Panah'))
 set($('#padB label'),touch?'Bimo':'Bimo • Panah')
 set($('#spin label'),touch?'Putar':'Putar • Q / E')
 show($('#padB'),game.duo);show($('#spin'),!game.duo)
}
function parkRetry(){
 show(quick,false);set(quick,'')
 if(quick.parentElement!==ui.parentElement)ui.after(quick)
}
function menuView(){
 clearControls();resetSounds();view='menu';game=null
 show(modal,false);show(menu,true);show(ui,false);show(canvas,false);show(order,false);parkRetry()
 show($('#help'),true);show($('#pauseButton'),false)
 const solo=record(false),duo=record(true),unlocked=!!(solo||duo)
 set($('#solo small'),solo?'Terbaik '+fine(solo):'Dibantu Bimo')
 set($('#duo small'),duo?'Terbaik '+fine(duo):'Satu layar')
 $('#bonus').classList.toggle('earned',unlocked)
 set($('#bonus span'),unlocked?'Pintu Terakhir':'Latihan pintu')
 quiet(true)
}
function picking(e){
 if(e.pointerType)touch=e.pointerType==='touch'
 unlock();sfx('tap')
}
function orderView(){
 clearControls();resetSounds();quiet(true);parkRetry()
 game=null;view='order'
 for(const el of [modal,menu,ui,canvas,$('#help'),$('#pauseButton')])show(el,false)
 ordering(picking)
}
function dialog(kind,heading,details,buttons,face='cat'){
 clearControls();view=kind;quiet(true,kind==='pause'||kind==='help'&&helpFrom==='pause')
 modal.className=kind+(game?.cargo&&['won','lost'].includes(kind)?' parcelEnd':'')
 show(modal,true)
 if(kind!=='lost')parkRetry()
 set($('#headline'),heading)
 $('#copy').innerHTML=details
 $('.portrait i').className='head '+face
 const box=$('#options')
 box.replaceChildren()
 for(const [t,fn,style] of buttons){
   // The same retry control remains actionable throughout the fall and
   // the explanation. This also preserves keyboard focus and tap targeting.
   let b=kind==='lost'&&fn===retry?quick:document.createElement('button')
   show(b,true)
   b.className=style||'';b.textContent=t;b.onclick=e=>{if(e.pointerType)touch=e.pointerType==='touch';unlock();sfx('tap');fn()}
   box.append(b)
 }
 box.firstChild.focus({preventScroll:true})
}
function help(){
 helpFrom=view
 const description=game?.cargo?cargoHelp(game):game?.door?
  '<p>Lewati ambang dengan satu ujung dulu. Pijak <strong>ubin 1</strong> untuk menahan poros.</p><p><strong>Solo</strong> — Tahan Q atau tombol putar kiri. <strong>Berdua</strong> — Lepas stik poros. Ujung lain bergerak ke kanan lalu ke atas.</p><p>Mundur bersama untuk melepas poros. Coba lagi dari depan pintu dengan R.</p>':
  '<p>Ikuti panah ke <strong>Kos No. 11</strong>. Dua pos menyimpan posisi jika sofa jatuh.</p>'+
  '<p><strong>Solo</strong> — Seret layar atau tekan WASD / panah. Bimo memberi aba-aba. Ambil alih dengan Q, E atau tombol putar.</p>'+
  '<p><strong>Berdua</strong> — Udi pakai stik kiri (WASD), Bimo stik kanan (panah). Searah untuk jalan, berlawanan untuk memutar.</p>'+
  '<p>Oyen menggeser beban. Mundur mengikuti panah hijau jika tersangkut. Lepas kontrol untuk pulih.</p>'
 dialog('help','Cara main',description,[['Mengerti',()=>helpFrom==='menu'?menuView():pause(),'primary']])
}
function pause(){
 if(!game||game.phase!=='run')return
 const label=game.cargo?game.cargo.name:game.door?'Pintu Terakhir':game.cp?'Pos '+game.cp:'Gang awal'
 const buttons=[['Lanjut',resume,'primary'],['Cara main',help]]
 if(game.door||game.cargo)buttons.push([game.cargo?'Ulang kiriman':'Ulang pintu',retry])
 if(game.cargo&&!ticket.direct)buttons.push(['Ganti barang',orderView])
 buttons.push([game.cargo?'Pulang':'Kembali ke menu',menuView,'link'])
 dialog('pause','Istirahat dulu','<p>'+(game.duo?'Udi & Bimo • Berdua':'Udi + Bimo AI • Solo')+'<br>'+fmt(game.time)+' &nbsp; / &nbsp; '+label+'</p>',buttons,'bimo')
}
function resume(){
 clearControls();show(modal,false);view='run';last=performance.now();carry=0;quiet(false)
}
function bonusMenu(){
 const a=record(false),b=record(true)
 const buttons=[[a?'Solo • Bonus':'Solo • Latihan',()=>begin(false,false,true),'primary'],
 [b?'Berdua • Bonus':'Berdua • Latihan',()=>begin(true,false,true)],['Menu',menuView,'link']]
 dialog('bonus','Pintu Terakhir','<p>Masukkan <strong>satu ujung dulu.</strong> Tahan di ubin 1, ayun ujung lain ke ubin 2.</p>'+
   (a&&b?'<p>Rekor pintu terpisah dari waktu di gang.</p>':'<p>Latihan bebas. Tamatkan gang untuk membuka rekor bonus di mode yang sama.</p>'),buttons)
}
const retryLabel=g=>g.cargo?'Ulang kiriman':g.door?'Ulang pintu':g.cp?'Lanjut dari pos '+g.cp:'Angkat lagi'
function retry(){
 if(game?.cargo)return begin(game.duo,false,false,game.route)
 if(game)begin(game.duo,!game.door||game.phase==='dropped',game.door)
}
function parcelEnd(g){
 const won=g.phase==='done',item=g.cargo
 const heading=won?item.name+' sampai!':g.fault?item.loss:item.name+' jatuh!'
 const info=won?item.win:g.fault?item.lesson:g.lastTouch?.wing?'Pintu nyangkut. Ketuk Kait sebelum melewati kipas.':who(g.owner)+' mentok. Ikuti panah hijau dan pulihkan bar sebelum lanjut.'
 const tag=g.newRecord?(g.inMemory?' • Rekor sesi':' • Rekor baru'):''
 const details='<p class="billNo">'+slip(g)+'</p><p>'+info+'</p>'+
    '<p class="parcelScore">'+scoreOf(g)+' poin'+tag+'</p><p>'+fine(g.time)+' • '+g.passed+'/3 lewat • '+g.perfect+' mulus</p>'
 const options=[['Ulang kiriman',retry,'primary']]
 if(!g.route.direct){
    options.push([won?'Barang berikutnya':'Ganti barang',()=>{
      orderView()
      if(won)selectItem((g.route.index+1)%4)
    }])
 }else options.push([g.duo?'Coba solo':'Coba berdua',()=>begin(!g.duo,false,false,g.route)])
 options.push(['Pulang',menuView,'link'])
 dialog(won?'won':'lost',heading,details,options,won?'cat':g.owner>0?'bimo bimoOops':'udiOops')
}
function finished(){
 const g=game
 if(g.cargo)return parcelEnd(g)
 if(g.phase==='dropped'){
   const cause=g.lastTouch.kind==='cloth'?'jemuran':g.lastTouch.kind==='jamb'?'kusen':'tembok'
   const tip=g.pivot?'Tahan yang di ubin 1. Ayun ujung lain ke kanan, lalu ke atas.':g.lastTouch.twist?'Kedua sisi terjepit. Putar searah panah hijau dulu.':'Ikuti panah hijau untuk mundur. Lepas kontrol sebentar sampai bar pulih.'
   const options=[[retryLabel(g),retry,'primary']]
   if(!g.door)options.push(['Ulang dari awal',()=>begin(g.duo)])
   options.push(['Menu',menuView,'link'])
   dialog('lost','Sofa jatuh!','<p><strong>Ujung '+who(g.owner)+' nyangkut di '+cause+'.</strong></p><p>'+tip+'</p>',options,g.owner>0?'bimo bimoOops':'udiOops')
   return
 }
 const pb=record(g.duo,g.door)
 let best=training?'Latihan • waktu tidak disimpan':justSaved?(sessionOnly?'Rekor baru sesi ini!':'Rekor baru!'):'Rekor '+(g.duo?'berdua':'solo')+' &nbsp; '+fine(pb)
 const stats='<p class="result">'+fine(g.time)+' &nbsp;•&nbsp; '+g.falls+' kali jatuh</p>'
 if(g.door){
    const buttons=[['Ulang pintu',()=>begin(g.duo,false,true),'primary'],['Main di gang',()=>begin(g.duo)],['Menu',menuView,'link']]
    dialog('reward','Sofanya muat!','<p>“Terus kita duduk di mana, Yen?”</p>'+stats+'<p><strong>'+best+'</strong></p>',buttons)
 }else{
    let badge=g.falls?'Sampai juga!':g.hits?'Tanpa jatuh!':'Mulus tanpa benturan!'
    dialog('won','Sofa sampai!',stats+'<p><strong>'+badge+'</strong> '+best+'</p><p>“Tunggu, sofanya muat di pintu kos?”</p>',
    [['Bonus • Pintu Terakhir',()=>begin(g.duo,false,true),'primary'],['Main lagi',()=>begin(g.duo)],['Menu',menuView,'link']])
 }
}
function announce(msg,secs=2.2){remark=msg;toastUntil=elapsed+secs}
function event(name,x,y,item,contact){
 effect(game,name,x,y,item)
 highlight(game,name)
 const pan=Number.isFinite(x)?clamp((x-game.x)/123,-.87,.87):0
 sfx(name,pan,contact?.side)
 if(name==='save'){
   announce(game.cp===1?'Pos 1 • Oyen ikut naik!':'Pos 2 • Tinggal sedikit!',1.78)
 }
 if(name==='pivot')announce(who(game.pivot)+' jadi poros!',1.18)
 if(name==='unpin')announce('Poros lepas',.7)
 if(name==='win'||name==='fall'){
    end=0;view='end';clearControls();show(ui,false);show($('#pauseButton'),false)
    result(game,training)
    if(name==='win')game.cargo?saveCargo(game):save(game)
    else{
      set(quick,(game.fault?'':who(game.owner)+' nyangkut!  •  ')+retryLabel(game))
      show(quick,true)
    }
 }
}
function begin(duo,retryHere=false,door=false,route=null){
 resetSounds()
 show(order,false)
 if(route)game=new Cargo(duo,event,route)
 else if(!retryHere)game=new Move(duo,event,door)
 else game.restore()
 game.look=ticket.look
 ui.classList.toggle('parcel',!!route)
 loadSetup(game)
 training=door&&!record(duo)
 ui.classList.toggle('door',door)
 elapsed=toastUntil=chordTime=tipUntil=0;creak=2.4
 parkRetry();show(canvas,true);show(menu,false);show(ui,true);show($('#help'),false);show($('#pauseButton'),true)
 canvas.setAttribute('aria-label',route?'Antar '+game.cargo.name+' ke Kos 11':door?'Pintu Terakhir, kamar kos nomor 11':'Gang menuju Kos No. 11')
 updateControls();resetView();resume();hud();draw(game,0)
 startRound(game);sfx('start')
}


const angles=[null,null]
let cueSpin=0,braced=-1
function cuePad(n,x,y){
 if(n&&!game.duo)return
 if(Math.abs(x)+Math.abs(y)<.1)return
 angles[n]=Math.round(Math.atan2(x,-y)*180/Math.PI)
}
const cueTurn=sign=>cueSpin=sign
const label=side=>'<span class="'+(side===1?'b':'u')+'">'+who(side)+'</span>'
const arrow=(x,y)=>Math.abs(x)>Math.abs(y)?(x>0?'kanan':'kiri'):(y>0?'bawah':'atas')
const cueBoth=(x,y)=>{cuePad(0,x,y);cuePad(1,x,y)}
const number=n=>'<span class="number">'+n+'/3</span>  '
function doorHint(g){
 if(g.pivot){
   const hold=g.pivot>0?1:0,free=endAt(g,-g.pivot)
   if(g.duo)braced=hold
   const direction=free.x-tile.x>104?'atas':'kanan'
   if(!g.duo){
     cueTurn(-1)
     return number(3)+(touch?'Tahan tombol putar kiri.':'Tahan Q atau putar kiri.')+'<br><strong>Ayun ke ubin 2.</strong>'
   }
   cuePad(1-hold,direction==='atas'?0:1,direction==='atas'?-1:0)
   return number(3)+label(g.pivot)+' diam di ubin 1.<br>'+label(-g.pivot)+' ke '+direction+'!'
 }
 const lead=endAt(g,Math.sin(g.a)<0?1:-1)
 const dx=tile.x-lead.x,ask=dx>0?'kanan':'kiri'
 if(Math.abs(Math.cos(g.a))>.337||g.needStraight){
    const side=Math.cos(g.a)*Math.sin(g.a)<0?-1:1
    if(g.duo){
      const a=side*Math.sin(g.a),b=-side*Math.cos(g.a)
      cuePad(0,a,b);cuePad(1,-a,-b)
    }else cueTurn(side)
    return number(1)+'Tegakkan sofa dulu.<br>'+(g.duo?'Dorong berlawanan.':'Pakai tombol putar.')
 }
 if(Math.abs(dx)>13){
   cueBoth(dx,0)
   return number(g.entry?2:1)+'Geser ke <strong>'+ask+'</strong> sedikit.<br>Sejajarkan dengan ubin 1.'
 }
 if(g.entry&&lead.y<tile.y-10){
   cueBoth(0,1)
   return number(2)+'Kelewatan!<br><strong>Turun sedikit</strong> ke ubin 1.'
 }
 cueBoth(0,-1)
 return number(g.entry?2:1)+'Maju ke <strong>ubin 1</strong>.<br>'+(g.duo?'Berhenti di tanda poros.':'Bimo menunggu perintahmu.')
}
function lesson(g){
 const s=g.s
 if(s<79){
   cueBoth(0,-1)
   if(!g.duo&&g.assist?.type==='turn'){
      cueTurn(g.assist.sign)
      return number(1)+'Maju terus.<br>'+label(1)+' bantu putar '+(g.assist.sign<0?'kiri.':'kanan.')
   }
   return number(1)+(g.duo?
    (touch?'Kedua stik ke <strong>atas</strong>.':'Tahan <strong>W + panah atas</strong>.')+'<br>Jalan bareng ke Kos 11.':
    (touch?'Seret ke atas.':'Tahan W atau panah atas.')+'<br>Antar sofa ke <strong>Kos 11</strong>.')
 }
 const v=Math.sin(g.a),u=Math.cos(g.a)
 if(s<225||s<310&&Math.abs(v)<.87){
   if(Math.abs(v)<.87){
     const dir=(v>.1?1:-1)*Math.sign(u)
     if(g.duo){cuePad(0,v*dir,-u*dir);cuePad(1,-v*dir,u*dir)}
     else if(!g.turnHold)cueTurn(dir)
     return number(2)+(g.duo?
        label(v>.1?1:-1)+' turun, '+label(v>.1?-1:1)+' naik.<br><strong>Putar berlawanan.</strong>':
        g.turnHold?'Kamu pegang kendali.<br><strong>Luruskan</strong> sebelum jemuran.':
        'Bimo bantu memutar.<br><strong>'+(touch?'Tombol putar':'Q / E')+'</strong> untuk ambil alih.')
   }
   cueBoth(0,-1)
   return number(2)+(g.duo?'Putaran pas!<br>Naik bersama lagi.':'Putaran pas!<br>Ambil alih dengan <strong>'+(touch?'tombol putar.':'Q / E.')+'</strong>')
 }
 if(s<401)return number(3)+'Ujung nyangkut?<br><strong>Mundur sedikit</strong>, lalu geser.'
 if(s<640&&s>450)return g.duo?'Belok <strong>kanan</strong> bersama.':'Belok <strong>kanan</strong> di tanda kuning.'
 return ''
}
function hint(g){
 const c=g.lastTouch
 const warn=c&&g.touchLife>0&&(g.stuck>.04||g.bump>.13||g.pressure>.13)
 coach.classList.toggle('warn',!!warn)
 set($('#risk'),warn?(c.pair?'Jepit!':who(c.side)+'!'):'')
 if(g.cargo){
    const cargoText=cargoHint(g,touch,arrow,cueBoth,warn)
    if(cargoText)return cargoText
 }
 if(warn){
   if(g.pivot){
     if(g.duo)cuePad(g.pivot<0?1:0,1,0)
     else cueTurn(-1)
     return who(-g.pivot)+', lepas dari kusen.<br><strong>Ayun ke kanan!</strong>'
   }
   const away=releaseDirection(g,c,c.side)
   if(c.twist){
     if(!g.duo){
        cueTurn(c.twist)
        const key=c.twist<0?'Q':'E'
        return '<strong>Kedua ujung terjepit!</strong><br>Putar '+(c.twist<0?'kiri':'kanan')+(touch?'.':' ('+key+').')
     }
     const a=releaseDirection(g,c,-1),b=releaseDirection(g,c,1)
     cuePad(0,a.x,a.y);cuePad(1,b.x,b.y)
     return '<strong>Putar agar lepas!</strong><br>'+label(-1)+' '+arrow(a.x,a.y)+', '+label(1)+' '+arrow(b.x,b.y)+'.'
   }
   cuePad(c.side>0&&g.duo?1:0,away.x,away.y)
   const verb=c.kind==='cloth'?'nyangkut':'mentok'
   const action=away.y>.5&&g.s<402?'Mundur sedikit. Ikuti panah.':c.rx!==undefined?'Mundur sesuai panah hijau.':'Geser ke '+arrow(away.x,away.y)+' sedikit.'
   return (!g.cargo&&g.s>202&&g.s<402?number(3):'')+'<strong>'+who(c.side)+' '+verb+'!</strong><br>'+action
 }
 if(g.health<40)return 'Lepas kontrol sebentar.<br><strong>Pulihkan bar hijau.</strong>'
 if(g.door)return doorHint(g)
 if(g.cp&&!g.started){
   const lane=streets[stops[g.cp]]
   cueBoth(lane.dx,lane.dy)
   return 'Pos '+g.cp+' aman.<br>Jalan ke <strong>'+arrow(lane.dx,lane.dy)+'</strong> lagi.'
 }
 if(g.duo&&chordTime>2.4)return '<strong>Jalan bareng.</strong> Satu stik tiap orang.'
 if(g.cp&&g.catTime<1.15&&!g.arriving){
   return 'Oyen mau ke '+label(-g.catSide)+'!<br>'+(g.duo?'Lawan olengnya bersama.':'Lawan oleng dengan '+(touch?'tombol putar.':'Q / E.'))
 }
 if(g.cp===1&&g.clock<1.7)return 'Belok ke <strong>atas</strong>.<br>Siap-siap, beban bisa bergeser.'
 if(g.duo&&g.s>440){
   const rack=laundry.find(r=>r.i===g.i&&r.s-g.s>52&&r.s-g.s<226)
   if(rack){
     const lane=streets[g.i],angle=Math.abs(Math.sin(g.a-lane.angle))
     if(angle>.67)return '<strong>Putar dulu</strong> agar muat.<br>Dorong berlawanan.'
     const gap=lane.w/2-rack.size+(g.x-lane.x)*rack.u+(g.y-lane.y)*rack.v
     if(gap<39+angle*38){
       cueBoth(lane.dx*.85+rack.u,lane.dy*.85+rack.v)
       return 'Awas jemuran!<br>Geser <strong>ke '+arrow(rack.u,rack.v)+'</strong> sedikit.'
     }
   }
 }
 if(!g.duo&&g.assist){
    const a=g.assist
    if(a.type==='turn'){
       cueTurn(a.sign)
       assistTip='Bimo bantu putar.<br>'+(touch?'Tekan tombol putar':'Pakai Q / E')+' untuk ambil alih.'
    }else assistTip='Bimo bantu geser ke <strong>'+arrow(a.x,a.y)+'</strong>.'
    tipUntil=elapsed+.54
 }
 if(g.yielding||g.duo||!g.started)tipUntil=0
 if(g.s<405&&g.assist?.type!=='guide')return lesson(g)
 if(elapsed<tipUntil)return assistTip
 return lesson(g)
}
const zone=$('#zone'),timer=$('#timer'),fill=$('#fill'),bar=$('#bar'),grip=$('#grip'),turnKeys=[$('#ccw'),$('#cw')]
function hud(){
 let g=game
 if(g.cargo)cargoHUD(g,touch)
 set(zone,g.cargo?g.cargo.name+' '+g.passed+'/3':g.door?(training?'Latihan pintu':'Pintu Terakhir'):['Gang RT 11','Gang Oyen','Ke Kos 11'][g.cp])
 set(timer,fmt(g.time))
 fill.style.width=(g.cargo?g.s/g.route.finish*100:g.door?g.doorStep/3*100:g.s/length*100)+'%'
 track.forEach((e,i)=>{
   e.style.background=i<(g.cargo?g.passed:g.door?g.doorStep:g.cp)?'#ffcf25':''
   e.style.left=(g.cargo?g.route.gates[i].s/g.route.finish:g.door?(i+1)/3:turns[stops[i+1]].s/length)*100+'%'
 })
 const health=Math.round(g.health)
 if(grip.getAttribute('aria-valuenow')!==String(health)){
    bar.style.width=health+'%'
    bar.style.background=health<36?'#fc3f40':health<68?'#ffaa23':''
    grip.setAttribute('aria-valuenow',String(health))
 }
 set(toast,elapsed<toastUntil?remark:'')
 angles.fill(null);braced=-1;cueSpin=0
 instruction(hint(g))
 for(let j=0;j<2;j++){
   const p=pads[j]
   p.classList.toggle('cue',angles[j]!==null)
   p.classList.toggle('braced',j===braced)
   if(angles[j]!==null)p.style.setProperty('--angle',angles[j]+'deg')
   turnKeys[j].classList.toggle('cue',cueSpin===2*j-1)
   turnKeys[j].classList.toggle('opposed',cueSpin===1-2*j&&coach.classList.contains('warn'))
 }
}


function clearControls(){
 down.clear()
 const ids=[...fingers.keys()]
 fingers.clear()
 for(let id of ids)if(ui.hasPointerCapture?.(id))ui.releasePointerCapture(id)
 for(let k of knobs)k.style.transform=''
 for(const el of turnKeys)el.classList.remove('held')
}
function cursor(e){
 const f=fingers.get(e.pointerId)
 if(!f||f.spin)return
 const dx=e.clientX-f.x,dy=e.clientY-f.y
 const r=f.r,len=Math.hypot(dx,dy),n=Math.min(len/r,1)
 f.u=len&&n>.1?dx/len*n:0;f.v=len&&n>.1?dy/len*n:0
 // Snap only the narrow cardinal zone. A diagonal is intentional above it.
 if(Math.abs(f.u)<Math.abs(f.v)*.115)f.u=0
 if(Math.abs(f.v)<Math.abs(f.u)*.115)f.v=0
 knobs[f.side].style.transform='translate('+f.u*r+'px,'+f.v*r+'px)'
}
ui.addEventListener('pointerdown',e=>{
 if(view!=='run'||e.button!==0||e.target.closest('#act'))return
 e.preventDefault();unlock()
 touch=e.pointerType!=='mouse';updateControls()
 const side=game.duo&&e.clientX>innerWidth/2?1:0
 const spin=e.target.closest('#cw')?1:e.target.closest('#ccw')?-1:0
 if([...fingers.values()].some(f=>spin?f.spin:!f.spin&&f.side===side))return
 const rect=pads[side].getBoundingClientRect()
 let x=rect.x+rect.width/2,y=rect.y+rect.height/2
 if(Math.hypot(e.clientX-x,e.clientY-y)>rect.width*.65){x=e.clientX;y=e.clientY}
 // Ownership is immutable until this exact pointer ends, even across the midline.
 fingers.set(e.pointerId,{x,y,r:rect.width*.31,side,spin,u:0,v:0})
 ui.setPointerCapture(e.pointerId)
 cursor(e)
})
ui.addEventListener('pointermove',cursor)
for(const event of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(event,e=>{
 const f=fingers.get(e.pointerId)
 if(!f)return
 fingers.delete(e.pointerId)
 if(!f.spin)knobs[f.side].style.transform=''
})
function input(){
 const a={x:0,y:0},b={x:0,y:0}
 const key=code=>down.has(code)?1:0
 let spin=key('KeyE')-key('KeyQ')
 let two=game.duo?b:a
 a.x=key('KeyD')-key('KeyA');a.y=key('KeyS')-key('KeyW')
 two.x+=key('ArrowRight')-key('ArrowLeft');two.y+=key('ArrowDown')-key('ArrowUp')
 const manual=[false,false]
 for(let p of fingers.values()){
   if(p.spin){spin=p.spin;continue}
   const stick=p.side?b:a;stick.x=p.u;stick.y=p.v;manual[p.side]=true
 }
 for(const [j,stick] of [a,b].entries()){
   const q=Math.max(1,Math.hypot(stick.x,stick.y))
   stick.x/=q;stick.y/=q
   if(!manual[j])knobs[j].style.transform='translate('+stick.x*62+'%,'+stick.y*62+'%)'
   turnKeys[j].classList.toggle('held',spin===j*2-1)
 }
 return [a,b,game.duo?0:spin]
}
const codes='KeyW KeyA KeyS KeyD ArrowLeft ArrowRight ArrowUp ArrowDown KeyQ KeyE'.split(' ')
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(e.code==='Tab'&&!modal.hidden){
   let opts=all('#options button'),i=opts.indexOf(document.activeElement)
   e.preventDefault();opts[(i+(e.shiftKey?-1:1)+opts.length)%opts.length].focus();return
 }
 if(e.repeat){if(codes.includes(e.code)||e.code==='Space'&&view==='run')e.preventDefault();return}
 if(view==='run'&&game?.cargo&&e.code==='Space'){e.preventDefault();useAction();return}
 if(view==='order'){
   if(e.code==='Escape'){menuView();return}
   if(e.code==='Enter'&&!e.target.closest('button')){$('#takeOne').click();return}
   if(!ticket.direct&&['ArrowLeft','ArrowRight'].includes(e.code)){
     e.preventDefault();selectItem((parcel().index+(e.code==='ArrowRight'?1:3))%4);return
   }
 }
 if(e.code==='Escape'||e.code==='KeyP'){
   if(view==='run')pause()
   else if(view==='pause')resume()
   else if(view==='help')$('#options button').click()
   else if(view==='bonus'||view==='reward'||view==='won'||view==='lost')menuView()
 }else if(e.code==='KeyM')sound.click()
 else if(e.code==='KeyR'&&game&&(view==='lost'||view==='run'&&(game.door||game.cargo)||view==='end'&&game.phase==='dropped')){e.preventDefault();retry()}
 else if(view==='menu'&&['Digit1','Digit2','Digit3','Digit4'].includes(e.code))$(e.code==='Digit1'?'#solo':e.code==='Digit2'?'#duo':e.code==='Digit3'?'#bonus':'#barang').click()
 else if(codes.includes(e.code)&&view==='run'){
   e.preventDefault();unlock();down.add(e.code)
   if(touch){touch=false;updateControls()}
 }
})
addEventListener('keyup',e=>down.delete(e.code))
addEventListener('blur',()=>{clearControls();if(view==='run')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='run')pause()})
addEventListener('resize',()=>{if(game){clearControls();resize();draw(game,0)}})
function useAction(){
 if(view==='run'&&game?.cargo){unlock();game.action()}
}
// A single tap starts the whole action. No third held touch is required.
act.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();e.stopPropagation();useAction()}})
act.onclick=e=>{if(!e.detail)useAction()}
for(let [id,fn] of [['#barang',orderView],['#goHome',menuView],['#takeOne',()=>begin(false,false,false,parcel())],['#takeTwo',()=>begin(true,false,false,parcel())],['#solo',()=>begin(false)],['#duo',()=>begin(true)],['#bonus',bonusMenu],['#quick',retry],['#help',help],['#pauseButton',pause],['#sound',()=>{mute();soundLabel();send('mute',{muted})}]])$(id).onclick=e=>{
  if(e.pointerType)touch=e.pointerType==='touch'
  unlock();fn();sfx('tap')
}
function frame(now){
 const dt=Math.min(.08,Math.max(0,(now-last)/1000))
 last=now
 if(view==='run'){
   const [a,b,spin]=input()
   elapsed+=dt;carry+=dt
   chordTime=!!(a.x||a.y)!==!!(b.x||b.y)?chordTime+dt:0
   while(carry>=1/120){game.stepSim(1/120,a,b,spin);carry-=1/120}
   for(let i=0;i<2;i++){
     const hand=game.hands[i]
     const step=Math.floor((hand.step*1.62+i*1.6)/Math.PI)
     if(step!==hand.stepSide){
       hand.stepSide=step
       sfx('step',(2*i-1)*Math.cos(game.a)*.61,i?1:-1)
     }
   }
   if(!game.cargo&&elapsed>creak&&Math.abs(game.w)>1.15){creak=elapsed+3.1;sfx('wood',Math.sin(game.a)*.53)}
   if(view==='run'){adapt(game);hud()}
   draw(game,dt)
 }else if(view==='order')refreshArt(now)
 else if(view==='end'){
   const prev=end
   end+=dt;draw(game,dt)
   if(game.cargo&&game.phase==='done'){
     if(prev<.43&&end>=.43)sfx('near',-.5)
     if(prev<1.02&&end>=1.02)sfx('meow',.31)
     if(prev<1.23&&end>=1.23)sfx('land',.22)
   }
   if(end>(game.phase==='dropped'?1.08:game.cargo?2.16:.95)&&!quick.matches(':active'))finished()
 }
 requestAnimationFrame(frame)
}
installReplay(canvas,focus,()=>{
 const g=game
 const title=g?.cargo?'Barang Aneh   /   '+g.cargo.name:g?.door?'Pintu Terakhir':'Pindahan Kos'
 const action=!g?'Gang Gara-Gara • RT 11':g.phase==='done'?'Sampai di Kos 11!':g.phase==='dropped'?'Gedubrak! Angkat lagi.':
   elapsed<toastUntil?remark:lastHint.replaceAll('<br>',' ').replace(/<[^>]*>/g,'').trim()||'Antar sofa ke Kos 11'
 const progress=!g?0:g.cargo?g.s/g.route.finish:g.door?g.doorStep/3:g.s/length
 return {g,title,action,progress}
})
soundLabel();menuView()
if(ticket.direct)orderView()
else if(location.hash==='#pintu')bonusMenu()
else if(location.hash==='#barang')orderView()
send('ready')
if(muted)send('mute',{muted})
addEventListener('hashchange',()=>{
 if(location.hash==='#pintu'&&view==='menu')bonusMenu()
 else if(location.hash==='#barang'&&view==='menu')orderView()
 else if(view==='order'&&!location.hash&&!ticket.direct)menuView()
 else if(view==='bonus'&&!location.hash)menuView()
})
requestAnimationFrame(frame)

