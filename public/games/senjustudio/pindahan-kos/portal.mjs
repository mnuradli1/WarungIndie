import {readTicket,scoreOf} from './barang.mjs'
import {portalMix} from './audio.mjs'

export const ticket=readTicket(location.search)
const game='pindahan-kos'
const inside=window.parent!==window
// Chromium reports location.origin as "file://" but serializes a local
// postMessage sender as "null". A local parent therefore needs the wildcard.
// A portable catalogue may inline the self-contained page in srcdoc.
 // It shares the parent's origin even when its URL reads "about:srcdoc".
function hostURL(){
 if(inside&&location.href.startsWith('about:srcdoc')){
   try{return {protocol:parent.location.protocol,origin:parent.location.origin}}catch{}
 }
 return location
}
const host=hostURL()
const file=host.protocol==='file:'
const target=file||host.origin==='null'?'*':host.origin
export function send(type,fields={}){
 if(inside)window.parent.postMessage({type:'gg:'+type,game,...fields},target)
}
window.addEventListener('message',e=>{
 if(!inside||e.source!==window.parent||e.data?.type!=='gg:mix')return
 if(file?e.origin!=='null'&&e.origin!=='file://':e.origin==='null'||e.origin!==host.origin)return
 portalMix(e.data)
})
const fields=g=>({mode:g.cargo?g.route.mode:'classic',seed:ticket.seed})
let lastCue=-100
export function startRound(g){
 lastCue=-100
 send('start',{...fields(g),title:g.cargo?.name||(g.door?'Pintu Terakhir':'Sofa')})
}
const moments={
 near:['Tipis banget!','near'],freed:['Terlepas juga!','trick'],pivot:['Ujung jadi poros','trick'],
 save:['Pos aman!','trick'],meow:['Oyen mau lompat!','near'],bonk:['Aduh, tembok!','oops'],
 cloth:['Kena jemuran!','oops'],rattle:['Es batunya rontok!','oops'],spill:['Ikannya mabuk!','oops'],
 brake:['Rem mendadak!','near'],spring:['Kasur jadi lipatan!','trick'],water:['Ombaknya reda!','trick'],
 hinge:['Pintu kebuka!','near'],latch:['Kait dulu!','trick'],neat:['Lolos mulus!','trick'],
 fall:['Angkat lagi!','oops'],win:['Kiriman tiba!','trick']
}
export function highlight(g,event){
 const m=moments[event]
 if(!m)return
 if(g.time-lastCue<1.32&&!['win','fall','spill','rattle','pivot','save'].includes(event))return
 lastCue=g.time;send('moment',{...fields(g),title:m[0],cue:m[1]})
}
export function result(g,practice){
 const success=g.phase==='done',item=g.cargo
 const title=item?item.name+(success?' sampai!':' jatuh!'):!success?'Sofa jatuh!':g.door?'Sofanya muat!':'Sofa sampai!'
 const detail=item?(success?item.win:item.loss):!success?'Ujungnya nyangkut. Jangan lepas tangan!':g.door?'Oyen duluan yang duduk.':'Tinggal cari kunci kosnya!'
 send('result',{...fields(g),success,title,detail,score:scoreOf(g),practice:!!practice})
}

// Reuse the displayed frame. A portrait scene can be wider than the short
// edge of a replay, so frame both hands before filling out the side wings.
// Neither the simulation clock nor its animation rigs advance on capture.
export function installReplay(canvas,focus,current){
 window.ggDrawReplay=function(ctx,w,h){
   if(!ctx||!Number.isFinite(w+h)||w<=0||h<=0)return
   const {g,title,action,progress}=current()
   ctx.save()
   try{
     ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
     ctx.fillStyle='#102136';ctx.fillRect(0,0,w,h)
     const short=Math.min(w,h),k=short/360
     if(g&&canvas.width&&canvas.height){
        const {x,y,scale}=focus
        const sw=canvas.width,sh=canvas.height
        const fit=Math.max(w/sw,h/sh)
        const extent=Math.abs(Math.sin(g.a))
        const z=Math.min(fit,w/(307*scale),h/((228+157*extent)*scale))
        const offset=(n,area,point)=>n<=area?(area-n)/2:Math.min(0,Math.max(area-n,area/2-point*z))
        const dx=offset(sw*z,w,x),dy=offset(sh*z,h,y)
        if(z<fit-.0001){
           ctx.drawImage(canvas,(w-sw*fit)/2,(h-sh*fit)/2,sw*fit,sh*fit)
           ctx.fillStyle='#0a1b36e3';ctx.fillRect(0,0,w,h)
           ctx.fillStyle='#fff3cc36'
           for(let t=-h;t<w;t+=31*k){
             ctx.beginPath();ctx.moveTo(t,0);ctx.lineTo(t+4*k,0);ctx.lineTo(t+h*.35,h);ctx.lineTo(t+h*.35-5*k,h);ctx.fill()
           }
        }
        ctx.drawImage(canvas,dx,dy,sw*z,sh*z)
        ctx.fillStyle='#171329'
        ctx.fillRect(0,0,w,k*31);ctx.fillRect(0,h-36*k,w,k*36)
        ctx.fillStyle='#ffca27';ctx.fillRect(0,29*k,w*progress,3*k)
     }
     ctx.fillStyle='#fff7de';ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.font=(g?19:38)*k+'px Tebal, sans-serif'
     ctx.fillText(title,w/2,g?15*k:h*.46,w-12*k)
     ctx.font=17*k+'px Tebal, sans-serif';ctx.fillStyle='#ffe069'
     ctx.fillText(action,w/2,g?h-18*k:h*.63,w-20*k)
   }finally{ctx.restore()}
 }
}
