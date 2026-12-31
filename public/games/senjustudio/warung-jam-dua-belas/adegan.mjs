import {poseAt,ease,phaseOf} from './aturan.mjs'
import {layer,cutPeople,person,shadow,mark} from './tamu.mjs'
import {tabletop} from './meja.mjs'
import {weatherScene,alley,tableGlow,memoryTable,acting,ornament,chapter,lostClaim} from './panggung.mjs'
import {drawEnding} from './tamat.mjs'
const artPath=f=>'assets/'+f
const tau=2*Math.PI
const wallTall=new Path2D('M0 0H.26V1H.15V.73L.126 .722V.683L.068 .668V.658H.047V.669L0 .673Z')
const wallWide=new Path2D('M0 0H.255V1H.163V.628L.144 .61V.596L.109 .586V.55L.064 .534V.51H.043V.53L0 .539Z')
const beading=[new Path2D(),new Path2D()]
for(let i=0;i<54;i++){
  const a=tau*i/54,x=Math.cos(a)*.499,y=Math.sin(a)*.495
  const p=beading[i%2]
  p.moveTo(x+.01,y);p.ellipse(x,y,.01,.0096,0,0,tau)
}
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
const lerp=(a,b,t)=>a+(b-a)*t
let reduced=false
function oval(c,x,y,w,h,fill,stroke,width){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function haze(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function steam(c,x,y,s,t){
  if(reduced) return
  c.save();c.translate(x,y);c.scale(s,s)
  for(let j=0;j<3;j++){
    const path=new Path2D()
    for(let i=0;i<=25;i++){
      path.lineTo((4+j*2)*Math.sin(i*.27+t*2+j*.7)+j*7-7+Math.sin(t+i*.08)*i*.34,-i*3.1)
    }
    let color=c.createLinearGradient(0,0,0,-78)
    color.addColorStop(0,'#ffe6bc70');color.addColorStop(.5,'#ffede358');color.addColorStop(1,'#fff0')
    c.strokeStyle=color;c.lineWidth=1.8+j*1.35;c.stroke(path)
  }
  c.restore()
}
function mirror(c,r,p,x,y,w,h,bob,arrive){
  c.save();c.translate(x,y);c.rotate(-.05)
  c.beginPath();c.moveTo(-.35*w,-h*.35);c.lineTo(0,-y*.91);c.lineTo(w*.35,-h*.35)
  c.lineWidth=5;c.strokeStyle='#180f07';c.stroke();c.lineWidth=1;c.strokeStyle='#ac6b3a';c.stroke()
  oval(c,0,-y*.91,4,5,'#211510','#cd9365',1)
  const grad=c.createLinearGradient(-w/2,-h/2,w*.4,h*.48)
  for(const [a,b] of [[0,'#5c2e15'],[.18,'#ffc264'],[.34,'#be7241'],[.53,'#361a13'],[.93,'#a85324'],[1,'#301213']]) grad.addColorStop(a,b)
  const k=Math.max(1,w/92)
  oval(c,0,0,w*.54,h*.53,grad,'#0c0b0b',k*2.2)
  oval(c,0,0,w*.514,h*.515,null,'#240d09',k)
  c.save();c.scale(w,h)
  c.strokeStyle='#241815';c.lineWidth=.0048
  for(let i=0;i<2;i++){
    c.fillStyle=i?'#34170c':'#a7612e'
    c.fill(beading[i]);c.stroke(beading[i])
  }
  c.restore()
  const glass=c.createLinearGradient(0,-h*.48,w*.2,h*.5)
  glass.addColorStop(0,'#16242f');glass.addColorStop(.56,'#5c898a');glass.addColorStop(1,'#182325')
  oval(c,0,0,w*.466,h*.471,glass,'#130906',k*1.8);c.clip()
  c.rotate(.05)
  c.save()
  c.globalAlpha=arrive
  person(c,r,p,0,.64*h+bob,h*1.025*(.87+.13*arrive),true)
  c.restore()
  c.fillStyle='#1f718642';c.fillRect(-w,-h,2*w,2*h)
  c.rotate(.44)
  for(const [dx,width] of [[-.39,.04],[-.32,.1],[.28,.027],[.34,.07]]){
    c.fillStyle='#e0faff35';c.fillRect(w*dx,-h,width*w,h*2)
  }
  c.restore()
}
function tea(c,img,x,y,s,t,action,elapsed,withSteam=true){
  const flip=action==='flip', serve=action==='serve'
  const p=action?(reduced?1:ease(elapsed/.74)):0
  const lift=Math.sin(Math.PI*p)
  c.save();c.translate(x,y);c.scale(s,s)
  c.translate(0,-p*(serve?21:0))
  const a=serve?1-p*.18:1;c.scale(a,a)
  oval(c,6,0,75,12,'#0b070690')
  oval(c,2,-4,72,13,'#764225','#170d05',3)
  oval(c,2,-7,73,12,'#ebbc78','#271309',2)
  oval(c,2,-8,58,8,'#83482a')
  c.translate(0,-47-lift*(flip?49:12)+(flip?6*p:0))
  if(flip)c.rotate(Math.PI*p)
  c.drawImage(img,-49,-42,120,86)
  if(!flip&&withSteam)steam(c,0,-26,1,t)
  if(flip&&p>.58){
    c.globalAlpha=ease((p-.58)/.25)
    const glaze=c.createLinearGradient(-45,0,46,0)
    glaze.addColorStop(0,'#5c382a');glaze.addColorStop(.26,'#d69b56')
    glaze.addColorStop(.72,'#ffe9b7');glaze.addColorStop(1,'#9f6140')
    oval(c,0,-26,45,12,glaze,'#21100b',1.6)
    oval(c,0,33,25,6,'#975c39','#190d08',2)
    oval(c,0,34,21,4,'#633e26','#ebc17c',2)
  }
  c.restore()
}
const drops=Array.from({length:170},()=>[Math.random(),Math.random(),Math.random()])
function rain(c,t,x,y,w,h,level=1){
  if(reduced)return
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  c.lineWidth=Math.max(.65,w*.0013)
  for(let j=0;j<3;j++){
    c.beginPath()
    for(let i=j;i<drops.length;i+=3){
      const [a,b,d]=drops[i]
      const dy=(b+t*(.94+d*.75+.3*level))%1
      const dx=a*1.2-.13*dy
      c.moveTo(dx*w,dy*h);c.lineTo(dx*w-h*.007,dy*h+h*(.04+.035*d))
    }
    c.strokeStyle='rgba(175,245,253,'+(.13+.07*j+.05*level)+')';c.stroke()
  }
  c.restore()
}
function poster(c,t,W,H,end){
  c.clearRect(0,0,W,H)
  if(reduced)return
  const port=W<=H, a=1672/941
  const h=port?.62*H:Math.max(H,W/a),w=h*a
  const x=(W-w)*(port?.85:.63),y=port?0:(H-h)*.42
  c.save();c.translate(x,y);c.scale(w/1672,h/941)
  if(end){
    if(end==='won'){
      for(let i=0;i<26;i++){
        const [a,b,d]=drops[i]
        oval(c,710+a*920+18*Math.cos(i+t),((b+.051*t)%1)*810,1+d*2,1+d*2,'#ffda89aa')
      }
      if(!port)steam(c,1107,747,1.66,t)
      c.globalCompositeOperation='lighter'
      haze(c,914,375,286,'rgba(255,173,85,'+(.13+.05*Math.sin(t*1.35))+')')
    }else{
      rain(c,t,733,0,894,770,.3)
    }
    c.restore()
    return
  }
  c.clip(new Path2D('M622 152L1047 44L940 190L889 508L727 786L616 852Z'))
  rain(c,t,606,40,448,819)
  c.restore()
  if(!port)steam(c,x+w*.722,y+h*.77,w/1000,t)
  c.globalCompositeOperation='lighter'
  haze(c,x+w*.899,y+h*.185,w*.115,'rgba(255,142,47,'+(.12+.055*Math.sin(t*2.9)+.024*Math.cos(18*t))+')')
  c.globalCompositeOperation='source-over'
}
function circleClue(c,x,y,w,h,t){
  c.save();c.translate(x,y)
  c.strokeStyle='#ffc551';c.lineWidth=clamp(w*.026,2,6);c.shadowColor='#20110a';c.shadowBlur=3
  for(let i=0;i<2;i++){
    c.beginPath();c.ellipse(i*2,i*3,w+i*4,h-i*1.5,-.12+.1*i,.5+i, .5+i+tau*ease(t*2.4));c.stroke();c.lineWidth*=.48
  }
  c.restore()
}
export function scene(canvas) {
  const c=canvas.getContext('2d',{alpha:true})
  const images={}, shade=layer(740,700)
  let rig,zoom={scale:1,u:0,v:0},zTarget=0,mode=''
  // Foto penutup menyusul setelah pintu atau jalurnya dipilih. Satu permintaan
  // per berkas, termasuk ketika putusan terakhir tiba sebelum unduhan selesai.
  const loading=new Map()
  function load(file){
    const key=file.split('.')[0]
    if(images[key])return Promise.resolve()
    if(loading.has(key))return loading.get(key)
    const image=new Image()
    image.decoding='async'
    image.src=artPath(file)
    const task=image.decode().then(()=>{images[key]=image}).finally(()=>loading.delete(key))
    loading.set(key,task)
    return task
  }
  const endingPhoto=key=>load(key+'.webp').then(()=>true,()=>false)
  const ready=Promise.all(['warga.webp','malam.webp','siang.webp','cangkir.svg','gang.webp','terik.webp','tangan.webp',
    'pintu.webp','judul.webp'].map(load)).then(()=>{
    rig=cutPeople(images.warga,images.tangan)
    delete images.warga;delete images.tangan
  })
  let W,H,dpr
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2500000/(w*h)))
    if(!w||!h||W===w&&H===h&&ratio===dpr)return
    W=w;H=h;dpr=ratio;mode=''
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
    c.setTransform(dpr,0,0,dpr,0,0)
    // Sisakan resolusi untuk zoom maksimum, tanpa meraster 740×700 piksel
    // untuk bayangan yang hanya setinggi beberapa puluh piksel di HP.
    const sh=Math.min(.53*H,.269*W)
    const detail=clamp(Math.ceil(Math.min(.76*H,2.9*sh)*dpr*1.25/60)/10,.4,1)
    if(shade.width!==Math.round(740*detail)){
      shade.width=Math.round(740*detail);shade.height=Math.round(700*detail)
      shade.getContext('2d').setTransform(detail,0,0,detail,0,0)
    }
    zoom={scale:1,u:0,v:0}
  }
  new ResizeObserver(resize).observe(canvas);resize()
  function render(state,dt){
    const {screen,visit,t,clock,elapsed,result,tension,focus,end,review}=state
    reduced=!!state.limited
    if(!W||!H)return
    const memory=state.night===3,choice=screen==='choice',limitedTime=reduced?0:clock
    if(screen==='intro'||screen==='end'){
      if(screen==='end'&&memory){
        const photo=images['akhir-'+state.ending]
        if(photo)drawEnding(c,W,H,photo,state.ending,state.arrival,reduced)
        else{
          // Potongan gang menjaga epilog dan tombol tetap terbaca jika jaringan putus.
          const tall=W<=H,bg=tall?images.gang:images.malam
          c.drawImage(bg,0,0,W,H)
          rain(c,clock,W*.28,H*.07,W*.51,H*.71,.73)
          const veil=tall?c.createLinearGradient(0,H*.26,0,H*.56):c.createLinearGradient(W*.34,0,W*.73,0)
          veil.addColorStop(0,tall?'#10111a42':'#071016f7')
          veil.addColorStop(1,tall?'#071016f7':'#0b0e1273')
          c.fillStyle=veil;c.fillRect(0,0,W,H)
        }
      }else{
        poster(c,clock,W,H,end)
        ornament(c,state.look,W,H,limitedTime,true)
      }
      return
    }
    if(!rig) return
    const day=screen==='day'||screen==='lesson'
    const second=screen==='lesson'||visit.night===2
    const narrow=W/H<1.13
    const bg=images[day?(narrow?'terik':'siang'):(narrow?'gang':'malam')]
    const base=H*(memory?(narrow?.73:.8):.817),center=W*.5
    const height=memory?Math.min(H*.637,W*.87):Math.min(H*.692,W*.773)
    const e=memory?weatherScene(visit,state.phase,reduced):null
    const headY=base-height*.665
    const shX=W*(narrow?.118:.152)
    const shHeight=Math.min(.53*H,.269*W)
    const shY=Math.min(base,shHeight+H*(narrow?.363:.29))
    const mX=W*(narrow?.843:.812)
    const mw=Math.min(H*.39,W*(narrow?.254:.211)),mh=Math.min(H*.54,mw*1.448)
    const mY=narrow?Math.max(mh*.62+H*.12,headY-height*.14):H*.424
    const deciding=result&&!review
    const z=deciding?(memory?4:0):focus
    const unit=memory?Math.min(H*.00183,W*.00155):second?Math.min(H*.00157,W*.00137):Math.min(H*.00132,W*.00149)
    const cupX=center-(memory?6*unit:second?12*unit:0)
    const cupY=memory?(narrow?H-Math.max(H*.086,54):H*.945):H*.962
    const tableScale=Math.min(W/((memory?512:477)*unit),H/((memory?273:252)*unit),3.8)
    // Bidikan cermin harus selalu memuat wajah asli sebagai pembanding.
    const push=memory&&deciding&&!reduced?.064*Math.sin(Math.PI*clamp(elapsed/.77,0,1)):0
    const power=z===1?Math.min(2.9,.76*H/shHeight):z===2?Math.min(1.89,.93*W/(height*.71),1.15*H/height):z===3?(narrow?1.34:1.51):z===4?tableScale*(1+push):1
    // Per warga, ruang untuk topi atau kerah selalu sama meski geraknya salah.
    const faceCenter=headY+height*[.11,.17,.135,.206][visit.id]
    const tx=[0,shX,center,W*.684,center][z],ty=[0,shY-shHeight*.58,faceCenter,(mY+headY)*.5,cupY-unit*98][z]
    const a=(reduced||screen!==mode||!memory&&zTarget!==z&&deciding)?1:1-Math.exp(-dt*(memory&&deciding?8:14))
    mode=screen;zTarget=z
    zoom.scale=lerp(zoom.scale,power,a)
    zoom.u=lerp(zoom.u,clamp(.5-tx/W*power,1-power,0),a)
    const lift=z===4&&narrow?clamp(memory?.19:.14,53/H,.24):0
    zoom.v=lerp(zoom.v,clamp(.5-ty/H*power,1-power-lift,0),a)
    const left=-zoom.u*W/zoom.scale,right=left+W/zoom.scale,top=-zoom.v*H/zoom.scale
    c.save()
    c.translate(W*zoom.u,H*zoom.v);c.scale(zoom.scale,zoom.scale)
    const bh=base/(narrow?.781:.748)
    c.drawImage(bg,0,0,W,bh)
    if(bh<H)c.drawImage(bg,0,bg.height*.904,bg.width,bg.height*.096,0,bh-1,W,H-bh+2)
    const extend=(1-zoom.v)/zoom.scale
    if(extend>1.001){
      c.drawImage(bg,0,bg.height*.925,bg.width,bg.height*.075,0,H-1,W,H*(extend-1)+2)
      const dark=c.createLinearGradient(0,H*.96,0,H*extend)
      dark.addColorStop(0,'transparent');dark.addColorStop(1,'#0f0709e6')
      c.fillStyle=dark;c.fillRect(0,H*.96,W,H*(extend-.96)+2)
    }
    if(!day) {
      rain(c,clock,W*.28,H*.222,W*.513,H*(memory?.45:.52),tension+(memory?(visit.route==='bayang'?.88:.51):second?.4:0))
      if(memory)alley(c,e,W,H,base)
      c.globalCompositeOperation='lighter'
      const glow=.27-.067*(state.errors||0)+(reduced?0:.025*Math.sin(clock*2.8))
      haze(c,W*(narrow?.13:.10),H*.154,H*.34,'rgba(246,133,33,'+glow+')')
      c.globalCompositeOperation='source-over'
    }else if(!reduced){
      for(let i=0;i<34;i++){
        const [u,v,s]=drops[i]
        oval(c,W*.24+W*(u*.54+.027*Math.cos(clock+i)),H*((v+clock*.053)%1)*.78,s*1.6,s*1.6,'#fff7bcaa')
      }
    }
    ornament(c,state.look,W,H,limitedTime)
    const motion=poseAt(visit,state.phase??phaseOf(visit,t))
    if(screen==='lesson'&&state.lesson===0)motion.touch=motion.spoon=motion.reflection=0
    const {main:p,mirror:mp,extra}=motion
    p.look=mp.look=state.look
    if(memory)acting(p,visit,motion.phase,deciding?result:null,elapsed,reduced,review)
    if(!choice){
      const r=rig[visit.id], kind=visit.kind
      const arrive=reduced||review||state.held?1:ease((state.arrival??t)/.5),size=height*(.87+.13*arrive)
      const bob=reduced?0:Math.sin(motion.phase*tau/4.25)*height*.005
      const bottom=base+.038*height+bob
      c.save();c.beginPath();c.rect(0,0,W,base);c.clip()
      c.globalAlpha=arrive
      if(left<W*.261){
        c.save()
        c.scale(W,bh)
        c.clip(narrow?wallTall:wallWide)
        c.scale(1/W,1/bh)
        shadow(c,shade,r,p,shX,Math.min(base,shY+bob*shHeight/height),shHeight*size/height,kind,extra,base,narrow)
        c.restore()
      }
      if(right>mX-mw*.62&&left<mX+mw*.62&&top<mY+mh*.58){
        c.globalAlpha=1
        mirror(c,r,mp,mX,mY,mw,mh,bob*mh*1.025/height,arrive)
      }
      c.globalAlpha=arrive
      if(kind==='twin'&&extra>0){
        const twin={...p,salute:0,lean:-.125*extra,left:0,right:0,smile:0}
        person(c,r,twin,center-size*(.035+.32*extra),bottom+size*.055*(1-extra),size*.836)
      }
      person(c,r,p,center,bottom,size)
      c.restore()
      if(!day){
        c.fillStyle='rgba(7,15,29,'+(.07+.08*tension+(second?.027:0))+')';c.fillRect(0,0,W,base)
      }
      if(!memory&&(review||screen==='day')){
        const a=motion.phase
        const point=mark(r,p,kind,center,bottom,size)
        const spot={
          normal:p.salute>.94&&[...point,size*.09,size*.071],
          habit:p.salute>.94&&[...point,size*.094,size*.08],
          blink:Math.abs(p.left-p.right)>.4&&[...point,size*.173,size*.068],
          smile:p.smile>.48&&[...point,size*.143,size*.077],
          horn:extra>.7&&[shX,shY-shHeight*.97,shHeight*.39,shHeight*.2],
          shadow:extra>.7&&[shX+shHeight*(narrow?.306:-.35),shY-shHeight*.63,shHeight*.15,shHeight*.26],
          twin:extra>.81&&[center-size*(.098+.32*extra),headY+.119*height,.179*size,.22*size],
          mirror:a>.7&&a<1.7&&[mX,mY,mw*.572,mh*.565]
        }[kind]
        if(spot)circleClue(c,...spot,1)
      }
    }
    const action=state.serving?'serve':(review&&(second||memory)?null:result?.action)
    const fade=action?1-ease(elapsed/.22):1
    const mist=reduced?0:motion.phase
    if(memory){
      tableGlow(c,e,W,H,base,cupX,cupY,unit,visit.route,z===4)
      memoryTable(c,e,cupX,cupY,unit,visit,mist,fade,false)
    }
    // Pantulan mengikuti lintasan yang sama dengan cangkir asli saat putusan.
    if(second)tabletop(c,images.cangkir,cupX,cupY,unit,motion,mist,fade,false,
      action?ctx=>tea(ctx,images.cangkir,0,0,1,clock,action,elapsed,false):null)
    tea(c,images.cangkir,cupX,cupY,unit,clock,action,elapsed,!second)
    if(memory){
      memoryTable(c,e,cupX,cupY,unit,visit,mist,fade,true)
      if(review&&visit.kind!=='ucapan'){
        const markTime=reduced?1:Math.max(0,elapsed-.74)
        if(e.api)circleClue(c,cupX-149*unit,cupY-90*unit,62*unit,67*unit,markTime)
        if(visit.station==='petir')circleClue(c,cupX+22*unit,cupY-127*unit,59*unit,69*unit,markTime)
        circleClue(c,cupX+165*unit,cupY-97*unit,72*unit,83*unit,markTime)
      }
    }
    if(second){
      tabletop(c,images.cangkir,cupX,cupY,unit,motion,mist,fade,true)
      if((screen==='lesson'||review)&&!action){
        if(visit.kind==='steam'||state.lesson===0&&screen==='lesson'){
          circleClue(c,cupX-140*unit,cupY-146*unit,76*unit,52*unit,1)
          circleClue(c,cupX-10*unit,cupY-138*unit,63*unit,65*unit,1)
        }
        if(visit.kind==='spoon'||state.lesson===1&&screen==='lesson'){
          circleClue(c,cupX+15*unit,cupY-118*unit,55*unit,57*unit,1)
          circleClue(c,cupX+146*unit,cupY-127*unit,50*unit,51*unit,1)
        }
      }
    }
    let v=c.createRadialGradient(center,H*.43,H*.26,center,H*.43,Math.hypot(W*.58,H*.61))
    v.addColorStop(0,'transparent')
    v.addColorStop(.66,'rgba(6,2,2,'+(day?.16:.25+tension*.11)+')')
    v.addColorStop(1,day?'#0c080689':'#020708ed')
    c.fillStyle=v;c.fillRect(0,0,W,H)
    if(!day&&state.errors){
      c.globalAlpha=.13*state.errors
      const dark=c.createLinearGradient(0,0,W,.32*H)
      dark.addColorStop(0,'#130f1b');dark.addColorStop(.36,'#17123542');dark.addColorStop(1,'#23060644')
      c.fillStyle=dark;c.fillRect(0,0,W,H)
    }
    c.restore()
    if(choice)chapter(c,W,H,state.receipts,state.arrival,reduced)
    if(memory&&review&&focus===2&&visit.kind==='ucapan')
      lostClaim(c,W,H,state.receipts?.[visit.first],elapsed,reduced||state.held)
  }
  function examples(){
    for(const small of document.querySelectorAll('canvas[data-warga]')){
      const id=Number(small.dataset.warga)
      const g=small.getContext('2d'),r=rig[id]
      const p=poseAt({id,kind:'normal',dir:id%2?1:-1},1.23).main
      g.clearRect(0,0,small.width,small.height)
      person(g,r,p,small.width*.5,small.height*1.07,small.height*1.074)
      circleClue(g,...mark(r,p,'habit',small.width*.5,small.height*1.07,small.height*1.074),23,18,1)
    }
  }
  return {render,ready,resize,examples,images,endingPhoto}
}
