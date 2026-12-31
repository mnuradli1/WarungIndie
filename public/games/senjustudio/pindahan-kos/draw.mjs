import {clamp,along,length,streets,turns,laundry,tau,pi,stops} from './gang.mjs'
import {roomBase,roomMarks} from './room.mjs'
import {scene,finishPanel} from './panel.mjs'
import {marketBase,market,festoon,product} from './angkut.mjs'
import {characters,resetRig} from './performers.mjs'
import {releaseDirection} from './contact.mjs'
const {sin,cos,hypot,min,max,abs,random}=Math
const ink='#231c2c',cream='#fff8db',sun='#ffcd25',mint='#35e6d2'
const canvas=document.getElementById('world'), ctx=canvas.getContext('2d',{alpha:false})
let c=ctx,W,H,scale,X,Y,x0,y0,x1,y1,dpr,zoom=1,clock=0
const img=name=>{let a=new Image();a.src=globalThis.kosPictures?.[name]||'./assets/'+name+'.webp';return a}
const roof=img('atap'),heads=img('heads')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let calm=motion.matches
motion.addEventListener?.('change',e=>{calm=e.matches})
const enter=(x,y,a=0,k=1)=>{c.save();c.translate(x,y);if(a)c.rotate(a);if(k!==1)c.scale(k,k)}
const exit=()=>c.restore()
function paint(fill,stroke,w){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke&&w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function box(x,y,w,h,fill,r=0,s=ink,l=0){
 c.beginPath()
 if(r)c.roundRect(x,y,w,h,r)
 else c.rect(x,y,w,h)
 paint(fill,s,l)
}
function oval(x,y,w,h,color,s=ink,l=0,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,tau);paint(color,s,l)
}
function path(points,fill,s=ink,l=0){
 c.beginPath();c.moveTo(points[0],points[1])
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 if(fill)c.closePath()
 paint(fill,s,l)
}
const line=(pts,col=ink,l=2)=>path(pts,null,col,l)
function text(words,x,y,px,color=ink,stroke=null,w=2,font='Komik'){
 c.textAlign='center';c.textBaseline='middle';c.font=px+'px '+font+', sans-serif'
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(words,x,y)}
 c.fillStyle=color;c.fillText(words,x,y)
}
const visible=(x,y,r=85)=>x>x0-r&&x<x1+r&&y>y0-r&&y<y1+r
function tile(size,fn,k=2){
 const off=document.createElement('canvas')
 off.width=off.height=size*k
 c=off.getContext('2d');c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 fn()
 c=ctx
 const p=c.createPattern(off,'repeat')
 p.setTransform(new DOMMatrix().scale(1/k))
 return p
}
let homes,floor,bricks
function textures(){
 let seed=29
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 if(!homes&&roof.naturalWidth){
   homes=tile(1200,()=>{
    for(let i of [0,1])for(let j of [0,1]){
     enter(i*1200,j*1200);c.scale(1-i*2,1-j*2)
     c.drawImage(roof,0,0,600,600);exit()
    }
    box(0,0,1200,1200,'#16163440')
  },1)
  homes.setTransform(new DOMMatrix().translate(-98,275).scale(1.17))
 }
 if(floor)return
 floor=tile(432,()=>{
   box(0,0,432,432,'#b19171')
   for(let j=0;j<24;j++)for(let i=-1;i<12;i++){
      let x=i*36+(j%2)*18,y=j*18
      box(x+.3,y+.3,35.4,17.4,['#f4d79f','#eecd96','#f2d3a1','#f4d9a8','#e8ca99','#f2d6a4'][Math.floor(rand()*6)],2)
      line([x+1,y+14,x+1,y+2,x+7,y+1,x+32,y+1],'#fff8d27a',1.8)
      if(rand()<.13)line([x+30,y,x+24,y+3,x+26,y+6,x+19,y+9],'#af8b6b66',.9)
   }
   for(let i=0;i<1800;i++){
      let x=rand()*432,y=rand()*432
      oval(x,y,rand()*1.7,rand()*.87,rand()>.45?'#63363738':'#fffee85b')
   }
   for(let i=0;i<9;i++){
      let x=10+rand()*400,y=10+rand()*400
      enter(x,y,rand()*3)
      path([-6,0,2,-2,7,0,1,3,-3,2],rand()>.35?'#c98827':'#8bae44','#695726',.75)
      line([-8,0,2,0],'#80541f',.8)
      exit()
   }
 })
 bricks=tile(96,()=>{
    box(0,0,96,96,'#4b4151')
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const x=i*16,y=j*16
      box(x+.4,y+.4,15.2,15.2,i%3?'#c59477':'#b88672',1.5)
      line([x+2,y+10,x+2,y+2,x+12,y+2],'#f6d1a4',2)
    }
 })
}
// Layers use the same rectangles as collision so every corner reads the same way.
function pavement(extra,fill,sx=0,sy=0){
 c.beginPath()
 for(const k of streets){
   const w=k.w+extra*2
   const x=k.x+min(0,k.dx*k.L)-w/2+sx,y=k.y+k.dy*k.L-w/2+sy
   const width=abs(k.dx)*k.L+w,height=abs(k.dy)*k.L+w
   if(x>x1||y>y1||x+width<x0||y+height<y0)continue
   c.rect(x,y,width,height)
 }
 c.fillStyle=fill;c.fill()
}
function plant(x,y,size){
 enter(x,y,0,size)
 oval(6,10,22,17,'#12152f44')
 oval(0,0,15,14,'#aa4537',ink,2)
 oval(0,0,13,11,'#532f30','#ff9553',3)
 for(let j=0;j<9;j++){
   let h=18+sin(j*5)*6
   enter(0,0,j*2.4)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-12,-h*.58,0,-h-3)
   c.quadraticCurveTo(10,-h*.63,0,0);paint(['#277755','#64a82f','#44982f','#a0ce36'][j%4],'#183c32',1.3)
   line([0,-1,-1,-h*.48,0,-h],'#deed62',.95);exit()
 }
 exit()
}
function awning(x,y,a,color){
 enter(x,y,a)
 box(-69,-41,148,57,'#140f265d')
 box(-73,-47,146,47,ink,2,ink,2)
 for(let i=0;i<9;i++){
   const u=-72+i*16
   box(u,-46,16,50,i%2?'#ffecb7':color,1.8,ink,.9)
   box(u,-6,16,12,i%2?'#ffd699':color,4,ink,1)
   box(u,-5,16,9,'#43153231',3)
   line([u+2,-42,u+2,-12],'#fffcdd5d',2)
 }
 exit()
}
function sign(x,y,word,angle,color=cream){
 enter(x,y,angle)
 let w=word.length*5.8+12
 box(-w+3,-14,w*2,35,ink,3)
 box(-w,-18,w*2,35,color,4,ink,2.6)
 line([-w+7,-10,-w+7,8],ink,2)
 line([w-7,-10,w-7,8],ink,2)
 text(word,0,1,20)
 exit()
}
function decor(){
 streets.forEach((k,i)=>{
   for(let d=165;d<k.L-130;d+=101){
    let x=k.x+k.dx*d,y=k.y+k.dy*d
    for(let j of [1,-1]){
     const u=x-(k.w/2+20)*j*k.dy,v=y+(k.w/2+20)*j*k.dx
     if(!visible(u,v,120))continue
     if(d===165&&j===-1){
       awning(u,v,k.angle,['#108e9c','#e44330','#479f45'][i%3])
     }else if(d===367&&j===1){
       awning(u,v,k.angle+pi,i%2?'#13828c':'#df4433')
     }else{
       plant(u,v,(.85+sin(i+d)*.24))
       if(d===266||i%2)plant(u+k.dx*32,v+k.dy*32,.65)
     }
    }
   }
 })
 for(const [x,y,label,a,col] of [[-166,-117,'WARKOP',-.12], [255,-762,'CUCI KILOAN',.08,sun],[807,-933,'MIE AYAM',-.14], [217,-1184,'KOS PUTRI',-.06],[-206,-1733,'ES TEH',.09,mint],[333,-2160,'BU RT',.12],[693,-2416,'LAUNDRY',-.09]]){
   if(visible(x,y,132))sign(x,y,label,a,col)
 }
 for(let i of [0,2,5,7]){
   let {x,y}=turns[i]
   if(!visible(x,y,230))continue
   let h=i===0?107:-108
   if(i===0||i===7){
     enter(x,y+h)
     line([-128,-28,-60,-17,0,-13,64,-17,131,-27],ink,2)
     for(let n=-6;n<7;n++){
       let v=-13-n*n*.36
       path([n*19-8,v,n*19+8,v,n*19,v+21],n%2?cream:'#f6473a',ink,1)
     }
     exit()
   }
   if(i===0)sign(x,y+h,'RT 11',.04,sun)
   if(i===7){
     awning(x,y-121,0,'#08b38f');sign(x,y-112,'KOS NO. 11',-.04,sun)
   }
 }
}
function laundryLine(item,shake){
 const {x,y,u,v,size}=item
 if(!visible(x,y,146))return
 enter(x,y,v===0?0:Math.atan2(v,u))
 if(u<0)c.scale(-1,1)
 let r=size
 box(2,-10,r,44,'#35234445',9)
 line([0,-15,r*.47,-11,r,-15],ink,3)
 for(let j of [0,r]){
    box(j-3,-22,6,44,'#8c533c',2,ink,1.8)
    oval(j,-19,5,5,'#ffda73',ink,1.8)
    box(j-4,15,8,7,'#e7843c',1,ink,1)
 }
 const n=r>75?3:2
 for(let j=0;j<n;j++){
    const col=['#f94a50','#3aacd0','#ffcf3a','#ae85dc','#faf5db'][(j+item.i)%5]
    let swing=calm?0:sin(clock*3.2+j+x)*.065+shake*sin(clock*34+j*.42)*.43
    enter(1+r*(j+.5)/n,-12,swing,min(1,r/n/30))
    if(j===1){
       path([-12,-1,12,-1,14,36,3,36,0,19,-2,34,-13,34],'#3e72b1',ink,2)
       line([-11,3,11,3],'#7db9fa',3)
    }else{
       path([-7,0,-18,6,-14,16,-10,13,-10,31,11,31,10,13,14,16,18,6,7,0,4,0,2,3,-3,3,-4,0],col,ink,1.9)
       line([-8,15,9,15],cream,4)
       line([-8,24,9,24],cream,4)
    }
    for(let m of [-8,7])box(m-1.5,-5,4,9,'#ffc34d',1,ink,1.2)
    exit()
 }
 exit()
}

function directions(g){
 // A painted guide keeps clear of each laundry rack and points around the upcoming bend.
 for(let i=0;i<streets.length;i++){
   let k=streets[i]
   for(let d=80;d<k.L-40;d+=94){
     let at=k.s+d
     if(at<g.s-70)continue
     let aside=0
     for(let rack of laundry)if(rack.i===i)aside-=rack.side*max(0,1-abs(rack.s-at)/172)*clamp(52-(k.w/2-rack.size),20,43)
     let x=k.x+d*k.dx-aside*k.dy,y=k.y+d*k.dy+aside*k.dx
     if(!visible(x,y))continue
     enter(x,y,k.angle)
     const near=at-g.s<220&&at-g.s>55
     c.globalAlpha=near?.94:.44
     let b=near?14:10
     for(let h of [-7,4]){
       path([h-6,-b,h+5,0,h-6,b,h+1,b,h+13,0,h+1,-b],near?'#0e8978':'#a76c3f',near?'#fff7ce':'#ffdca1',2)
     }
     exit()
   }
 }
 for(let j=1;j<turns.length;j++){
   const {x,y,s}=turns[j]
   if(!visible(x,y,130))continue
   if(stops.includes(j)){
     let end=j===7,done=g.cp>=stops.indexOf(j)
     enter(x,y)
     box(-89,-80,178,160,end?'#23ba8170':'#28c2be45',18)
     c.setLineDash([10,6])
     box(-85,-76,170,152,null,16,'#fff4ba',3.8)
     c.setLineDash([])
     for(let n=-5;n<5;n++){
      for(let h=0;h<2;h++)box(n*16,60+h*8,16,8,(h+n)%2===0?'#29223a':cream)
     }
     if(!done)text(end?'SAMPAI!':'POS '+stops.indexOf(j),0,end?-3:32,end?32:23,cream,'#115447',4)
     for(let side of [-1,1]){
       let px=90*side
       oval(px,-66,7,3,'#28223365')
       line([px,-65,px,-110],ink,4);line([px-1,-66,px-1,-110],cream,1.4)
       const flutter=sin(clock*5+side)*2.8
       path([px,-109,px-side*12,-111,px-side*29,-106+flutter,px-side*24,-99+flutter,px-side*29,-91+flutter,px-side*12,-96,px,-93],done?mint:'#fb493b',ink,1.4)
       oval(px,-111,2.6,2.6,sun,ink,1.2)
     }
     exit()
   }
   if(j<7&&s>=g.s-28){
     let a=streets[j].angle
     enter(x,y+(calm?0:2*sin(clock*4)),a)
     oval(2,4,22,22,'#22132e50')
     oval(0,0,21,21,sun,ink,2.5)
     path([-12,-4,0,-4,0,-11,14,0,0,11,0,4,-12,4],ink)
     exit()
   }
 }
}
function face(index,scared,x,y,size,a=0){
 if(!heads.naturalWidth)return
 const [sx,w]=[[0,284],[286,230],[518,242]][index]
 enter(x,y,a)
 const h=246
 c.drawImage(heads,sx,scared?256:7,w,h,-size*w/h/2-(index===0?size*.1:0),-size/2,size*w/h,size)
 exit()
}
function couch(g){
 // Layered upholstery, curled arms, piping and tufted back.
 box(-62,-21,124,55,'#8d2840',10,ink,3)
 box(-58,-17,116,45,'#db2932',8,ink,2)
 for(let j=-1;j<=0;j++){
   const weight=max(0,(j===0?1:-1)*g.load)
   const press=weight*(1.7+3.5*g.landing)+g.hands[j+1].bruise*3
   enter(0,press*.55)
   c.scale(1,1-press*.033)
   box(j*51,-11,51,39,'#ed3c37',9,ink,2)
   box(j*51+2,-9,47,31,'#ff5845',8)
   line([j*51+4,18,j*51+11,22,j*51+45,22],'#ffb646',1.5)
   line([j*51+4,9,j*51+6,14,j*51+12,17],'#ff9266',1.4)
   for(let k=0;k<3;k++)line([j*51+37+k*3,18,j*51+40+k*3,14],'#bf273b',.8)
   exit()
 }
 box(-57,-30,114,31,'#d92135',10,ink,2.6)
 box(-53,-28,106,21,'#f3413c',10)
 line([-48,-24,-44,-26,42,-26,49,-23],'#ffb75d',2.4)
 for(let i=-2;i<=2;i++){
    let x=i*20
    for(let j of [-1,1])line([x-6,-13+j*6,x,-13,x+6,-13-j*6],'#a21c32',1.4)
    oval(x,-13,2.6,3,'#c62427','#84182c',1)
    oval(x-1,-14,1.1,1,'#ffd274')
 }
 for(let i of [-1,1]){
    box(59*i-12,-21,24,47,'#be2534',10,ink,2.4)
    box(59*i-10,-20,20,35,'#fa3b33',9)
    line([59*i-6,7,59*i-6,-11,59*i-3,-14],'#ff8b63',3)
    oval(59*i,18,12,11,'#e53034',ink,2)
    c.beginPath();c.arc(59*i,18,8.5,.8,5.96);paint(null,'#ffc22b',2)
    oval(59*i,18,3,2.5,'#a81b3b')
 }
}
const pens={box,line,path,oval,text,face,couch,enter,exit,plant,awning,sign,visible}
export const focus={x:0,y:0,scale:1}
export function illustration(target,g,t=0,small=false){
 const screen=c
 c=target.getContext('2d')
 c.resetTransform();c.clearRect(0,0,target.width,target.height)
 c.lineJoin='round';c.lineCap='round'
 const unit=target.width/(small?168:317)
 c.setTransform(unit,0,0,unit,target.width*.5,target.height*(small?.49:.562))
 const time=calm?0:t
 const lift=calm?0:sin(time*4.27)
 g.water=.53*sin(time*3+.9)
 g.wing&&(g.open=.62+.62*sin(time*4+.7))
 if(g.kind==='kasur')g.bend(small?.1:.37+.34*sin(time*3.6))
 if(small){
    enter(0,0,-.16)
    product(c,pens,g,time,calm);exit()
 }else{
    oval(5,45,112,11,'#0c163458')
    // A printed speed burst with a small amount of secondary motion.
    for(let d of [-1,1]){
      enter(0,-9);c.scale(d,1)
      for(let n=0;n<6;n++){
         const x=126+n%3*8+lift*(n%2?4:-4)
         path([x,-15+n*6,165,-25+n*8,165,-20+n*8],cream)
      }
      exit()
    }
    scene(c,pens,g,time,calm)
 }
 c=screen
}
let particles=[],hit=null,hitTime=-1,endTime=0
function burst(x,y,word,col){
 for(let j=0;j<(calm?0:9);j++){
   let a=random()*tau,v=55+random()*90
   particles.push({x,y,life:.46,l:.46,vx:cos(a)*v,vy:sin(a)*v,col:j%2?col:cream})
 }
 const caption={x,y,word,col,l:.76,life:.76,vy:calm?0:-32,vx:0}
 particles.push(caption)
 return caption
}
export function effect(g,name,x,y,object){
 if(name==='cloth'||name==='bonk'){
  hit=object;hitTime=clock
  burst(x,y-40,name==='cloth'?'KRESEK!':'DUK!',sun)
 }
 if(name==='rustle'){hit=object;hitTime=clock}
 if(g.cargo){
   const ex={rattle:'GRUDUK!',spring:'BOING!',brake:'CIIIT!',spill:'BYUR!',water:'BLUP!',latch:'KLIK!',hinge:'NGIIK!',neat:'MULUS!'}
   if(ex[name])burst(g.x,g.y-53,ex[name],name==='rattle'||name==='spill'?'#ff8056':name==='neat'?mint:cream)
 }
 if(name==='near')burst(x,y-34,'TIPIS!',cream)
 if(name==='freed')burst(g.x,g.y-60,'LEPAS!',mint)
 if(name==='meow')burst(x,y-55,'MEONG!',cream).fixed=!g.cp
 if(name==='fall'||name==='win'){
   particles=particles.filter(p=>!p.word)
   endTime=clock;burst(g.x,g.y-56,name==='fall'?'GEDUBRAK!':'HORE!',name==='fall'?'#ff6648':sun)
 }
}
function effects(dt,g){
 if(!calm&&g.phase==='done'&&clock-endTime<1.8&&particles.length<100){
   for(let k=0;k<3;k++)particles.push({x:g.x-160+random()*320,y:g.y-142,life:1.5,l:1.5,vx:random()*60-30,vy:random()*75,col:[sun,'#ff4354',mint][k]})
 }
 particles=particles.filter(p=>p.life>0)
 for(let p of particles){
   p.life-=dt
   p.x+=p.vx*dt;p.y+=p.vy*dt
   if(!p.word)p.vy+=dt*215
   let f=clamp(p.life/p.l,0,1)
   let x=p.x,y=p.y
   if(p.word){
     const margin=max(45,p.word.length*7)
     const ending=p.word==='GEDUBRAK!'||p.word==='HORE!'
     if(!p.fixed&&(!ending||abs(sin(g.a))>.38)){
        // Keep small comic captions on the flanks, away from both grips.
        const radius=abs(cos(g.a))*81+margin+43
        if(!p.side){
           let d=p.x>g.x?1:-1
           if(d>0&&x1-g.x<radius+margin||d<0&&g.x-x0<radius+margin)d=x1-g.x>g.x-x0?1:-1
           if(particles.some(q=>q!==p&&q.side===d&&q.life>.14&&abs(q.y-y)<48))d=-d
           p.side=d
        }
        const tx=g.x+p.side*radius
        p.offset=p.offset===undefined?tx:p.offset+(tx-p.offset)*(1-Math.exp(-dt*15))
        x=p.offset;y=clamp(y,g.y-105,g.y+35)
     }
     x=clamp(x,x0+margin,x1-margin)
     y=clamp(y,y0+31,y1-42)
   }
   enter(x,y,p.word?-.14:p.life*10,calm?1:.75+min(.38,(1-f)*3))
   c.globalAlpha=min(1,f*3.8)
   if(p.word)text(p.word,0,0,27,p.col,ink,4)
   else box(-2,-4,5,9,p.col,1,ink,1)
   exit()
 }
}
export function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight
 dpr=min(2,devicePixelRatio,Math.sqrt(3000000/(W*H)))
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
 back.ready=false
}
export function resetView(){
 resize();resetRig();particles=[];hit=null;X=null;zoom=1;endTime=-5
}
// Keep the room as a single still. In the long neighbourhood, moving one
// small tile at a time avoids a full-screen repaint at each cache boundary.
const back={ready:false,tiles:new Map(),spares:[],room:null}
const size=376,bleed=2
function paintBlock(layer,b,t,ratio,door){
 const left=x0,top=y0,right=x1,bottom=y1
 x0=b;y0=t;x1=b+layer.width/ratio;y1=t+layer.height/ratio
 c=layer.getContext('2d',{alpha:false})
 c.setTransform(ratio,0,0,ratio,-b*ratio,-t*ratio)
 c.lineJoin='round';c.lineCap='round'
 box(b-2,t-2,x1-b+4,y1-t+4,homes||'#298979')
 if(door)roomBase(c,pens)
 else if(back.cargo)marketBase(c,pens,back.cargo,floor,bricks)
 else{
   pavement(20,ink);pavement(17,bricks);pavement(7,ink)
   pavement(5,'#ffd999');pavement(0,'#916455');pavement(-2,'#786359')
   pavement(-7,floor,5,5)
   decor()
 }
 x0=left;y0=top;x1=right;y1=bottom;c=ctx
}
function buildBlock(i,j){
 const canvas=back.spares.pop()||document.createElement('canvas')
 if(canvas.width!==size+bleed*2)canvas.width=canvas.height=size+bleed*2
 const x=(i*size-bleed)/back.ratio,y=(j*size-bleed)/back.ratio
 paintBlock(canvas,x,y,back.ratio,false)
 const block={i,j,x,y,canvas}
 back.tiles.set(i+j*4096,block)
 return block
}
function district(door,g){
 back.cargo=g.cargo?g:null
 if(!back.ready||back.door!==door||back.roof!==homes){
   back.tiles.clear();back.spares.length=0;back.room=null
   back.roof=homes;back.ready=true;back.door=door
   back.ratio=min(2.2,dpr*scale/zoom)
 }
 if(door){
   if(!back.room||x0<back.x||y0<back.y||x1>back.right||y1>back.bottom){
     const pad=142,w=x1-x0+pad*2,h=y1-y0+pad*2
     const ratio=min(back.ratio,Math.sqrt(4300000/(w*h)))
     const layer=back.room=document.createElement('canvas')
     layer.width=Math.ceil(w*ratio);layer.height=Math.ceil(h*ratio)
     back.x=x0-pad;back.y=y0-pad
     back.right=back.x+layer.width/ratio;back.bottom=back.y+layer.height/ratio
     paintBlock(layer,back.x,back.y,ratio,true)
   }
   c.drawImage(back.room,back.x,back.y,back.right-back.x,back.bottom-back.y)
   return
 }
 const span=size/back.ratio,edge=(size+2*bleed)/back.ratio
 const left=Math.floor(x0/span),right=Math.floor(x1/span),top=Math.floor(y0/span),bottom=Math.floor(y1/span)
 for(const [key,b] of back.tiles){
   if(b.i<left-1||b.i>right+1||b.j<top-1||b.j>bottom+1){
     back.spares.push(b.canvas);back.tiles.delete(key)
   }
 }
 let next=null,dist=span*.51
 const nativeSize=abs(dpr*scale-back.ratio)<.00001
 if(nativeSize){c.save();c.resetTransform()}
 const ox=Math.round(-x0*back.ratio)-bleed,oy=Math.round(-y0*back.ratio)-bleed
 for(let j=top-1;j<=bottom+1;j++)for(let i=left-1;i<=right+1;i++){
   const cached=back.tiles.get(i+j*4096)
   if(i<left||i>right||j<top||j>bottom){
     if(!cached){
       const gap=max(x0-(i+1)*span,y0-(j+1)*span,i*span-x1,j*span-y1)
       if(gap<dist){next=[i,j];dist=gap}
     }
     continue
   }
   const b=cached||buildBlock(i,j)
   if(nativeSize)c.drawImage(b.canvas,ox+i*size,oy+j*size)
   else c.drawImage(b.canvas,b.x,b.y,edge,edge)
 }
 if(nativeSize)c.restore()
 // Prefetch just the nearest missing tile. Two pixels of overscan let tiles
 // share subpixel edges at odd aspect ratios and during the final zoom.
 if(next)buildBlock(...next)
}
document.fonts.ready.then(()=>{back.ready=false})
export function draw(g,dt){
 if(!W||!H)return
 textures();clock+=dt
 const portrait=W<=H
 const active=g.phase==='run'
 zoom+=((calm||active?1:g.cargo?1.29:g.door?1.12:1.24)-zoom)*(1-Math.exp(-dt*5))
 const compact=portrait&&W<720&&H/W<2.02
 const approach=g.door?clamp((139-g.y)/230,0,1):0
 const doorScale=min(W/356,H/(compact?882:portrait?595:570))
 scale=(g.door?doorScale:min(W/390,H/(portrait?550:470)))*zoom
 if(g.cargo)scale=min(W/402,H/(portrait?619:420))*zoom
 const target=along(min(length,g.s+120)),ahead=active?.55:0
 const x=g.cargo?g.x*(active?(portrait?.37:.57):1):g.door?0:g.x+clamp((target.x-g.x)*ahead,-57,57)
 const y=g.cargo?g.y-(active?(portrait?42:20):0):g.door?-approach*112:g.y+clamp((target.y-g.y)*ahead,-62,62)
 if(X===null){X=x;Y=y}
 let k=1-Math.exp(-dt*10)
 X+=(x-X)*k;Y+=(y-Y)*k
 let shake=calm?0:g.shake
 // Keep the trailing carrier clear of the tutorial text on short screens.
 const cargoAnchor=portrait?clamp(.385+(H/W-1.73)*.13,.31,.437):.441
 const anchor=g.cargo?cargoAnchor+(active||calm?0:(.52-cargoAnchor)*clamp((clock-endTime)*3.3,0,1)):g.door?(compact?.36:.435):portrait?clamp(H/W*.21,.37,.455):.45
 let cx=W/2-X*scale+(random()-.5)*shake,cy=H*anchor-Y*scale+(random()-.5)*shake
 x0=-cx/scale;x1=(W-cx)/scale;y0=-cy/scale;y1=(H-cy)/scale
 c.setTransform(dpr*scale,0,0,dpr*scale,cx*dpr,cy*dpr)
 c.lineJoin='round';c.lineCap='round'
 focus.x=(cx+g.x*scale)*dpr;focus.y=(cy+g.y*scale)*dpr;focus.scale=scale*dpr
 district(g.door,g)
 festoon(c,pens,g,clock,calm,x0,x1,y0,y1)
 if(g.cargo)market(c,pens,g,clock,calm,hit,max(0,1-(clock-hitTime)*2.4))
 else if(g.door)roomMarks(c,pens,g,clock,calm)
 else{
   directions(g)
   for(const item of laundry)laundryLine(item,hit===item?max(0,1-(clock-hitTime)*2.4):0)
 }
 const cast=characters(c,pens,g,clock,dt,endTime,scale,calm)
 if(g.lastTouch&&(g.touchLife>0||g.phase==='dropped')){
    if(g.lastTouch.pair)releaseMarker(g,g.lastTouch.pair,cast)
    releaseMarker(g,g.lastTouch,cast)
 }
 effects(dt,g)
 if(g.cargo&&g.phase==='done'){
    c.save();c.setTransform(dpr,0,0,dpr,0,0)
    if(finishPanel(c,pens,g,clock-endTime,W,H,calm)){
       focus.x=W*dpr/2;focus.y=H*dpr/2;focus.scale=min(W/324,H/238)*dpr
    }
    c.restore()
 }
}

function releaseMarker(g,contact,cast){
 const {x,y,nx,ny}=contact
 const show=g.phase==='dropped'||g.stuck>.06||g.pressure>.12
 const angle=Math.atan2(ny,nx)
 const k=clamp(1/scale,.9,1.32)
 enter(x,y,angle,k)
 c.globalAlpha=show?1:min(1,g.touchLife*4)
 const wave=calm?0:sin(clock*16)
 line([-3,-15,-3,15],ink,5.5)
 line([-3,-15,-3,15],'#ff594a',3)
 oval(0,0,8+wave,8+wave,'#db3029',cream,2)
 line([-3,-3,3,3],cream,2);line([3,-3,-3,3],cream,2)
 if(show){
   const d=releaseDirection(g,g.lastTouch,contact.side)
   // Keep the exact contact cross. Move only the escape arrow if its tip
   // would obscure either character's expression.
   let distance=28
   for(let j=0;j<5;j++){
      const tx=x+d.x*distance*k-g.x,ty=y+d.y*distance*k-g.y
      if(!cast.some(actor=>hypot(tx-actor.sx,ty-actor.headY)<32))break
      distance+=10
   }
   enter(0,0,Math.atan2(d.y,d.x)-angle)
   enter(distance-12+wave,0)
   path([0,-4,10,-4,10,-10,23,0,10,10,10,4,0,4],mint,ink,2.1)
   line([2,-2,9,-2],cream,1.5)
   exit();exit()
 }
 exit()
}

