// Portal messages are deliberately flat. Dialogue, pasted codes and saves
// never appear in these envelopes. The parent owns any replay recording.
const Portal=(()=>{
  const game="salah-urutan",params=new URLSearchParams(location.search)
  const mode=["day","friend","story"].includes(params.get("ggMode"))?params.get("ggMode"):""
  const raw=params.get("ggSeed")
  const seed=Kiriman.validSeed(raw)?raw:""
  const look=Kiriman.looks.includes(params.get("ggLook"))?params.get("ggLook"):"klasik"
  const embedded=window.parent!==window
  // Chromium serializes location.origin as "file://" but reports an
  // opaque window.origin and MessageEvent.origin for a file loaded from disk.
  const local=location.protocol==="file:"&&(self.origin==="null"||location.origin==="null")
  const target=local||location.origin==="null"?"*":location.origin
  const send=(type,payload={})=>{
    if(embedded)window.parent.postMessage({type:"gg:"+type,game,...payload},target)
  }
  let muted=false,round=null
  window.addEventListener("message",e=>{
    if(!embedded||e.source!==window.parent)return
    if(local?e.origin!=="null":(e.origin==="null"||e.origin!==location.origin))return
    const data=e.data
    if(!data||data.type!=="gg:mix"||(data.game&&data.game!==game))return
    Sound.mix(data)
  })
  function start(mode="classic",practice=false){
    round={mode,seed,practice:!!practice}
    send("start",round)
  }
  let hit=false
  function begin(mode,practice){hit=false;start(mode,practice)}
  function moment(title,cue){
    if(!round||hit)return
    hit=true
    send("moment",{...round,title,cue})
  }
  function result(success,score,title,detail){
    if(!round)return
    if(!hit)moment(title,success?"trick":"oops")
    send("result",{...round,success:!!success,score:Math.max(0,Math.round(score)),title,detail})
    round=null
  }
  function mute(off,notify=true){
    muted=!!off
    Sound.toggle(muted)
    if(notify)send("mute",{muted})
  }
  const observable=()=>muted
  let render=null
  function content(fn){render=fn}
  function fit(ctx,img,x,y,w,h){
    if(!img)return false
    const iw=img.naturalWidth??img.width,ih=img.naturalHeight??img.height
    if(!iw||!ih)return false
    // file: images outside the portable bundle are ordinary opaque origins.
    if(location.protocol==="file:"&&img.tagName==="IMG"&&!/^(blob:|data:)/.test(img.src))return false
    const scale=Math.min(w/iw,h/ih)
    ctx.drawImage(img,x+(w-iw*scale)*.5,y+(h-ih*scale)*.5,iw*scale,ih*scale)
    return true
  }
  function center(ctx,line,y,size,max,color,display=false){
    ctx.fillStyle=color
    ctx.font=display?"400 "+size+"px Bangers, sans-serif":"900 "+size+"px Nunito, sans-serif"
    const width=ctx.measureText(line).width
    if(width>max)ctx.font=display?"400 "+size*max/width+"px Bangers, sans-serif":"900 "+size*max/width+"px Nunito, sans-serif"
    ctx.fillText(line,0,y)
  }
  window.ggDrawReplay=function(ctx,w,h){
    if(!ctx||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return
    ctx.save()
    try{
      const data=render?.()||{}
      const cream="#fff2d0",ink="#191418"
      ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over"
      ctx.fillStyle=ink;ctx.fillRect(0,0,w,h)
      ctx.translate(w*.5,0)
      const portrait=h>w,unit=Math.min(w,h*1.78),m=unit*.024
      const imgs=data.cards||[]
      const columns=portrait&&imgs.length>3?Math.ceil(imgs.length/2):Math.max(1,imgs.length)
      const rows=Math.ceil(imgs.length/columns)
      const grid=portrait?Math.min(h*.39,w*.58):h*.17
      const head=portrait?Math.min(h*.155,w*.175):h*.13
      const foot=portrait?Math.min(h*.145,w*.14):h*.108
      const max=portrait?h-grid-head-foot-m*3:h-head-foot
      const ratio=(data.image?.naturalHeight||data.image?.height||440)/(data.image?.naturalWidth||data.image?.width||1000)
      const artH=Math.min(max,(w-m*2)*ratio)
      const showRow=rows&&(portrait||artH+head+foot+grid<h-m)
      const artY=(h-(head+artH+foot+(showRow?grid:0)))/2+head
      ctx.fillStyle="#2c2430";ctx.fillRect(-w/2,0,w,h)
      ctx.strokeStyle="#574454";ctx.lineWidth=Math.max(2,m*.16)
      for(let k=-10;k<=10;k++){
        ctx.beginPath();ctx.moveTo(0,h*.48);ctx.lineTo(w*k/5,0);ctx.moveTo(0,h*.48);ctx.lineTo(w*k/5,h);ctx.stroke()
      }
      ctx.textAlign="center";ctx.textBaseline="middle"
      ctx.fillStyle=ink;ctx.fillRect(-w/2,artY-m*.09,w,artH+m*.18)
      fit(ctx,data.image,-w/2,artY,w,artH)
      center(ctx,data.title||"Salah Urutan!",artY-head*.5,head*.68,w-m*3,"#ffdc43",true)
      ctx.fillStyle=data.success?"#89f4c6":cream
      ctx.fillRect(-w/2,artY+artH,w,foot)
      center(ctx,data.line||"Kampung Apes • RT 11",artY+artH+foot*.51,foot*.52,w-m*2,ink)
      if(showRow){
        const cw=Math.min((w-m*2)/columns,grid/rows*1.72),ch=grid/rows
        for(let i=0;i<imgs.length;i++){
          const n=Math.min(columns,imgs.length-Math.floor(i/columns)*columns)
          const x=(i%columns-n*.5)*cw,y=artY+artH+foot+Math.floor(i/columns)*ch
          ctx.fillStyle=data.focus===i?"#ffda2b":cream
          ctx.fillRect(x+2,y+4,cw-4,ch-6)
          const tag=portrait&&data.labels?.[i]
          const textH=tag?Math.min(ch*.29,cw*.21):0
          fit(ctx,imgs[i],x+5,y+7,Math.max(1,cw-10),Math.max(1,ch-12-textH))
          if(tag){
            ctx.save();ctx.translate(x+cw/2,y+ch-textH*.59-4)
            center(ctx,(i+1)+" · "+tag,0,textH*.8,cw-13,ink,true)
            ctx.restore()
          }
        }
      }
    }finally{ctx.restore()}
  }
  document.documentElement.dataset.look=look
  return {mode,seed,invalid:raw!==null&&!seed,look,ready(){send("ready");if(muted)send("mute",{muted:true})},begin,moment,result,mute,muted:observable,content}
})()
