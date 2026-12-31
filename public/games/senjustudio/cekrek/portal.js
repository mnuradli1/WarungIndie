import {parseEntry} from './hunt.js'
export const entry=parseEntry(location.search)
const framed=window.parent!==window
const file=location.protocol==='file:'
const destination=file?'*':location.origin
export function tell(event,fields={}){
 if(!framed)return
 window.parent.postMessage({type:'gg:'+event,game:'cekrek',...fields},destination)
}
export function listenMix(apply,onPause){
 window.addEventListener('message',e=>{
   if(!framed||e.source!==window.parent||(file?!['null','file://'].includes(e.origin):e.origin!==location.origin))return
   if(!file&&e.origin==='null')return
   const d=e.data
   if(d?.type==='gg:pause'&&d.game==='cekrek'){onPause?.();return}
   if(!d||d.type!=='gg:mix')return
   const mix={}
   for(const channel of ['music','fx','voice'])if(Number.isFinite(d[channel]))mix[channel]=Math.max(0,Math.min(1,d[channel]))
   if(typeof d.muted==='boolean')mix.muted=d.muted
   apply(mix)
 })
}
function pill(ctx,x,y,w,h,fill){
 const r=Math.min(.32*h,w/2)
 ctx.beginPath();ctx.moveTo(x+r,y)
 ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r)
 ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r)
 ctx.fillStyle=fill;ctx.fill()
}
// The portal can sample any instant, including the flash. We never advance
// the game, read back the source pixels or create a second large bitmap.
export function bindReplay(canvas,state){
 window.ggDrawReplay=function(ctx,w,h){
   if(!ctx||!(w>0&&h>0))return
   const data=state()
   const src=data.print?.complete&&data.print.naturalWidth>0?data.print:canvas
   const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height
   ctx.save()
   try{
     ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
     ctx.fillStyle='#152339';ctx.fillRect(0,0,w,h)
     if(!sw||!sh)return
     const z=Math.min(w/sw,h/sh),back=Math.max(w/sw,h/sh)
     const dw=sw*z,dh=sh*z,ox=(w-dw)/2,oy=(h-dh)/2
     const portrait=ox>.21*w,wide=oy>.21*h
     if(ox>1||oy>1){
       ctx.drawImage(src,(w-sw*back)/2,(h-sh*back)/2,sw*back,sh*back)
       ctx.fillStyle='#10172cd9';ctx.fillRect(0,0,w,h)
     }
     ctx.drawImage(src,ox,oy,dw,dh)
     const s=Math.min(w,h),font=Math.max(10,s*.042),unit=s*.027
     const label=data.label||'Cekrek!'
     const line=data.detail||'Fotografer hajatan'
     const pad=.034*s
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
     if(data.box&&src===canvas){
       const [u,v,r]=data.box
       const x=ox+u*dw,y=oy+v*dh,a=r*dw*.5
       ctx.lineCap='round'
       ctx.beginPath()
       for(const l of [-1,1])for(const k of [-1,1]){
         ctx.moveTo(x+l*a*.6,y+k*a);ctx.lineTo(x+l*a,y+k*a);ctx.lineTo(x+l*a,y+k*a*.6)
       }
       ctx.strokeStyle='#121224';ctx.lineWidth=Math.max(3,s*.009);ctx.stroke()
       ctx.strokeStyle=data.good?'#67ffbd':'#ffda54';ctx.lineWidth=Math.max(1.6,s*.005);ctx.stroke()
     }
     const cap=portrait?ox-pad*2:w-2*pad
     const x=portrait?ox*.5:w*.5, y=portrait?h*.435:wide?oy*.56:pad+font*.82
     ctx.font='400 '+font+'px Lilita, sans-serif'
     const bar=Math.min(cap,ctx.measureText(label).width+1.3*font)
     pill(ctx,x-bar*.5,y-.8*font,bar,font*1.6,'#ffe9ad')
     ctx.fillStyle='#23152c';ctx.fillText(label,x,y+.03*font,Math.max(1,bar-font*.72))
     const bx=portrait?w-ox*.5:x,by=portrait?h*.55:wide?h-oy*.55:h-pad-font*.8
     const size=Math.max(10,unit*1.4)
     ctx.font='900 '+size+'px Nunito, sans-serif'
     const len=Math.min(cap,ctx.measureText(line).width+1.35*size)
     pill(ctx,bx-len*.5,by-size*.82,len,size*1.64,data.good?'#68ffc8':'#141627f5')
     ctx.fillStyle=data.good?'#15162a':'#fff6df';ctx.fillText(line,bx,by+.025*size,Math.max(1,len-size*.66))
   }finally{ctx.restore()}
 }
}
