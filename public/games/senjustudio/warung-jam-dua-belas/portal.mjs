import {gameId,invitation,stations,endings} from './ingatan.mjs'
import {warga} from './aturan.mjs'

const launch=invitation(location.search)
const node=id=>document.getElementById(id)
const label=id=>node(id)?.textContent.trim()||''
const colors=['#ffd279','#ffead0','#83dbd9']
function samePortal(e){
  if(window.parent===window||e.source!==parent)return false
  // Chrome melaporkan location.origin "file://" walau MessageEvent berasal dari "null".
  if(location.protocol==='file:')return e.origin==='null'
  if(location.origin!=='null')return e.origin===location.origin
  // srcdoc milik katalog mewarisi origin dokumen induknya.
  if(location.href==='about:srcdoc'){
    try{return parent.location.protocol==='file:'?e.origin==='null':e.origin!=='null'&&e.origin===parent.location.origin}catch{}
  }
  return false
}
export function portal(audio,display,state,getRun){
  const post=(event,payload={})=>{
    if(parent===window)return
    parent.postMessage({type:'gg:'+event,game:gameId,...payload},location.protocol==='file:'||location.origin==='null'?'*':location.origin)
  }
  let ticket=null,finished=true
  window.addEventListener('message',e=>{
    if(e.data?.type!=='gg:mix'||!samePortal(e))return
    audio.portalMix(e.data)
  })
  window.ggDrawReplay=(ctx,w,h)=>drawReplay(ctx,w,h,state,getRun(),display)
  return {
    launch,
    ready:()=>post('ready'),
    mute:()=>post('mute',{muted:audio.muted}),
    start(mode='classic',seed=''){
      ticket={practice:false,mode,seed}
      finished=false;post('start',ticket)
    },
    moment(title,cue='trick'){
      if(!finished)post('moment',{...ticket,title,cue})
    },
    result(run){
      if(finished||!run?.result?.end)return
      finished=true
      const success=run.result.end==='won',score=run.correct
      const entry=endings[run.ending]
      const title=entry?.title||(success?'Fajar tiba':'Lampu padam')
      const detail=entry?.quip||(success?'Emak pulang. Giliranmu cuci '+(run.index+1)+' cangkir.':'Tiga lampu padam. Yang antre malah tambah ramai.')
      post('result',{...ticket,success,score,title,detail})
    }
  }
}
function fit(c,img,x,y,w,h,cover=false,focusX=.5,focusY=.5){
  if(!img||!img.width||!img.height)return
  const s=(cover?Math.max:Math.min)(w/img.width,h/img.height)
  c.drawImage(img,x+(w-img.width*s)*focusX,y+(h-img.height*s)*focusY,img.width*s,img.height*s)
}
function lineWrap(c,words,width){
  let t='',lines=[]
  for(const word of words.split(/\s+/)){
    const trial=t?t+' '+word:word
    if(t&&c.measureText(trial).width>width){lines.push(t);t=word}
    else t=trial
  }
  if(t)lines.push(t)
  return lines
}
// Kanvas permainan tidak pernah diubah atau dibaca balik. Teks antarmuka
// disusun ulang di target supaya muat pada rekaman tegak dan mendatar.
function drawReplay(c,w,h,s,run,display){
  if(!c||!(w>0&&h>0))return
  const world=node('world'),imgs=display.images
  const start=s.screen==='intro',ending=s.screen==='end',branch=s.screen==='choice',memory=s.night===3
  const big=start||ending
  const img=start?imgs.pintu:s.end==='won'?imgs.fajar||imgs.siang:imgs.padam||imgs.malam
  const subject=world.width/world.height
  const right=w/h>1.36&&subject<1.04
  const factor=Math.min(w,h)
  const band=right?0:Math.min(h*.34,Math.max(h*.18,factor*.265))
  const sw=right?w*.49:w,sh=h-band
  const x=right?sw:0,y=right?0:sh,tw=w-x,th=h-y
  c.save()
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#08151b';c.fillRect(0,0,w,h)
  c.save();c.beginPath();c.rect(0,0,sw,sh);c.clip()
  // Sisakan tepi tinta pada perbedaan rasio. Jangan gandakan wajah, api
  // atau sendok di tepian karena bisa tampak sebagai kejanggalan kedua.
  const ink=c.createLinearGradient(0,0,sw*.4,sh)
  ink.addColorStop(0,'#2b363a');ink.addColorStop(.48,'#09101a');ink.addColorStop(1,'#241612')
  c.fillStyle=ink;c.fillRect(0,0,sw,sh)
  c.strokeStyle='#070d1780';c.lineWidth=factor*.004
  c.beginPath()
  for(let i=-sh;i<sw;i+=Math.max(factor*.023,3)){c.moveTo(i,0);c.lineTo(i+sh,sh)}
  c.stroke()
  if(big&&(!ending||!memory)){
    fit(c,img,0,0,sw,sh,true,.84,.45)
    if(start){
      const cx=sw/sh>1.2?sw*.275:sw*.5
      const lw=Math.min(sw*.76,sh*.8)
      c.fillStyle='#07070d57';c.fillRect(0,0,sw,sh)
      fit(c,imgs.judul,cx-lw/2,sh*.25,lw,sh*.6)
    }
  }else if(ending){
    // Potong area tulisan DOM dari adegan akhir, pertahankan gerak ilustrasi.
    const tall=world.width<=world.height
    const cw=tall?world.width:world.width*.55,ch=tall?world.height*.56:world.height
    const ratio=Math.min(sw/cw,sh/ch)
    c.drawImage(world,world.width-cw,0,cw,ch,(sw-cw*ratio)/2,(sh-ch*ratio)/2,cw*ratio,ch*ratio)
  }else fit(c,world,0,0,sw,sh)
  if(!big){
    const f=factor*.039
    const labelTop=(memory?'INGATAN':s.screen==='day'?'SIANG':s.screen==='lesson'?'SENJA':'MALAM '+s.night)+'   /   '+label('count')
    c.font=f+'px Cond, sans-serif'
    const measure=c.measureText(labelTop).width
    c.fillStyle='#070c0eeb';c.fillRect(0,0,measure+f*1.4,f*1.63)
    c.fillStyle=colors[0];c.fillText(labelTop,f*.7+measure/2,f*.82)
    if(run){
      for(let j=0;j<3;j++){
        c.fillStyle=j<run.lives?'#ffc154':'#3b3028'
        c.strokeStyle='#ffe3aa';c.lineWidth=f*.06
        c.beginPath();c.arc(sw-f*(2.74-.9*j),f*.84,.29*f,0,Math.PI*2);c.fill();c.stroke()
      }
    }
  }
  c.restore()
  const paused=node('manual').open
  const ledger=paused&&memory&&!node('ledger').hidden
  const title=start?(launch.challenge?'Malam Ingatan':'Warung Jam Dua Belas'):ending?label('endingTitle'):
    branch?'Titip tiga bon':ledger?'Bon tamu':(s.visit?warga[s.visit.id].name+'  ·  ':'')+(s.result&&!s.review?(s.result.action==='flip'?'Balik cangkir':'Sajikan teh'):s.review?label('name'):paused?'Catatan Emak':s.held?'Tahan gerak':'Amati')
  const text=start?label('tagline'):ending?label('score')+'  ·  '+label('story'):
    ledger?Array.from(node('entries').children,n=>n.firstChild.textContent+' · '+n.lastChild.textContent).join('\n')||label('ledgerFoot'):
    paused?'Jeda  ·  '+(memory?'Bandingkan cerita dengan bon.':'Ingat kebiasaan warga.'):
    branch?'Di bawah lampu atau di bingkai kaca?':label('line')+(memory&&!s.review?' '+stations[s.visit.station].rule:'')
  c.fillStyle='#0a1015';c.fillRect(x,y,tw,th)
  c.fillStyle='#cb8939'
  if(right){
    c.fillRect(x,0,Math.max(1,w*.0025),h)
    const band=sh*.034
    c.font=band+'px Cond, sans-serif';c.fillStyle='#dbb990'
    const name=memory?'MALAM INGATAN':'WARUNG JAM DUA BELAS'
    c.fillText('RT 11     /     '+name,x+tw/2,h*.12,tw*.91)
    c.fillStyle='#905f33'
    c.fillRect(x+tw*.32,h*.171,tw*.36,Math.max(1,h*.002))
    c.fillRect(x+tw*.32,h*.852,tw*.36,Math.max(1,h*.002))
    c.fillStyle='#d8ad78'
    const footer=start?'KAMPUNG APES':ending?label('until'):label('time')+'     /     '+label('count')
    c.fillText(footer.toUpperCase(),x+tw/2,h*.902,tw*.91)
  }
  else c.fillRect(0,y,w,Math.max(1,h*.004))
  let f=Math.min(th*.27,tw*.073,factor*.075)
  c.font=f+'px Brush, sans-serif'
  if(c.measureText(title).width>tw*.923)f*=tw*.923/c.measureText(title).width
  let g=Math.min(factor*.047,tw*.056,th*.194)
  let rows
  for(let k=0;k<12;k++){
    c.font=g+'px Barlow, sans-serif'
    rows=ledger?text.split('\n').flatMap(row=>lineWrap(c,row,tw*.916)):lineWrap(c,text,tw*.916)
    if(f*1.35+g*1.22*rows.length<th*(right?.63:.93))break
    g*=.88
  }
  let ty=y+(th-(f*1.38+g*1.22*rows.length))*.5
  c.font=f+'px Brush, sans-serif';c.fillStyle=colors[0];c.fillText(title,x+tw/2,ty+f*.59)
  c.fillStyle=colors[1];c.font=g+'px Barlow, sans-serif';ty+=f*1.38
  for(const line of rows){c.fillText(line,x+tw/2,ty+g*.55);ty+=g*1.22}
  c.restore()
}
