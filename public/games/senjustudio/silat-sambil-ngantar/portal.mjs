// Collection transport. No player identifier or stored record is needed.
import {moves} from './duel.mjs';
import {statusOf} from './tanding.mjs';

const game='silat-sambil-ngantar';
export function bridge(mix){
  const embedded=window.parent!==window;
  // Chromium serialises location.origin as "file://" but a file's
  // actual message origin is "null". A locally embedded srcdoc inherits
  // its host's origin and uses the host / base URL for the same check.
  const sameDocument=location.href==='about:srcdoc';
  const files=(sameDocument?new URL(document.baseURI):location).protocol==='file:'&&window.origin==='null';
  const origin=files?'null':sameDocument?window.origin:location.origin;
  if(embedded)window.addEventListener('message',e=>{
    if(e.source!==window.parent || e.origin!==origin || origin==='null'&&!files)return;
    if(e.data?.type==='gg:mix')mix.setMix(e.data)
  });
  return (name,fields={})=>{
    if(embedded)window.parent.postMessage({type:'gg:'+name,game,...fields},origin==='null'?'*':origin)
  }
}
export function reportMatch(d,session){
  const practice=!!d.practice;
  const success=practice?(d.premium?d.landed:d.clean)===d.notes.length:d.end==='won';
  const score=practice?0:Math.max(0,Math.floor(d.score));
  const title=practice?success?'Latihan beres!':'Ulangi jurus':success?
    d.premium?'Segel Kumis pecah!':'Bakso sampai!':d.loss==='guard'?d.wave===2?'Kumis masih kukuh!':'Jalan masih ditutup!':'Bakso ambyar!';
  const detail=practice?(d.premium?d.landed+' balasan kena.':d.clean+' jurus benar.')+' Bakso latihan gratis!':
    success?(d.premium?d.landed+' balasan kena':'Kombo '+d.best+'×')+', '+d.balls+' bakso selamat.':
      d.loss==='guard'?'Kurang satu balasan. Kuahnya keburu dingin!':'Yang sampai cuma kuah dan daun bawang.';
  return {success,score,title,detail,practice,mode:session.mode,seed:session.seed}
}
const ink='#151523',cream='#fff4d3',gold='#ffd02c',mint='#5bffcb';
// Use the most recently painted frame. Replaying never samples the clock,
// advances a rig, draws an external URL, or allocates another backing bitmap.
export function replay(ctx,w,h,d,canvas,mode){
  if(!ctx||!(w>0&&h>0))return;
  const live=d&&canvas.width&&canvas.height&&!canvas.parentElement.hidden;
  const src=live?canvas:document.getElementById('logo');
  const sw=src.width,sh=src.height;
  ctx.save();
  try{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);
    const cap=Math.max(w/sw,h/sh),fit=Math.min(w/sw,h/sh);
    const draw=scale=>ctx.drawImage(src,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale);
    if(cap>fit*1.004){
      ctx.globalAlpha=.34;draw(cap);ctx.globalAlpha=1
    }
    draw(fit);
    const unit=Math.min(w/18,h/10.8);
    const strip=(label,y,size,color,width)=>{
      ctx.font='400 '+size+'px Komik, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      const len=Math.min(width,ctx.measureText(label).width+unit);
      ctx.fillStyle=ink;ctx.fillRect((w-len)/2,y-size*.67,len,size*1.3);
      ctx.fillStyle=color;ctx.fillText(label,w/2,y+size*.035,len-.36*unit)
    };
    if(!live){
      const head=document.getElementById('headline').textContent;
      strip(mode==='home'?'Gang Gara-Gara  •  RT 11':head,h*.91,.72*unit,gold,w*.95);
      return
    }
    const chapter=document.getElementById('chapter').textContent;
    const hud=chapter+'     •     '+d.balls+' bakso     •     '+d.score+' poin';
    strip(hud,unit*.61,unit*.68,cream,w*.98);
    const state=d.premium?statusOf(d):null;
    const n=d.active,p=d.last;
    let label='Mundur      Tangkis      Terobos',color=cream;
    if(mode==='paused'||mode==='guide')label='Jeda';
    else if(d.end)label=document.getElementById('modal').hidden?(d.end==='lost'?'Aduh!':'Selesai!'):document.getElementById('headline').textContent;
    else if(state==='fake')label='Tipuan   •   tunggu kaki menapak';
    else if(state==='hold')label='Tahan   •   tunggu emas';
    else if(state==='counter'){label='Balas!';color=gold}
    else if(state==='answer'){label=p.landed?moves[p.move].reply+'   •   '+d.landed+' kena':p.answer==='block'?'Ditahan!':'Celah lewat!';color=p.landed?mint:'#ff977a'}
    else if(n&&!d.hideMoves){
      const m=moves[n.input??n.move];
      label=n.input==null?m.key+'    '+m.name:m.name;
      color=n.input==null?gold:n.input===n.move?mint:'#ff977a'
    }
    strip(label,h-unit*.72,unit*.84,color,w*.95)
  }finally{ctx.restore()}
}
