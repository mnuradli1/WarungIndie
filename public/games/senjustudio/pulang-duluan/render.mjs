import {clamp,dist} from './game.mjs'
import {boundary,border,group,ray} from './sight.mjs'
import {lane,canJoin} from './troli.mjs'
import {makeStage,objective,opMap} from './pentas.mjs'
import {aunt,crowd,hero,souvenir,trolley,helper} from './cast.mjs'
const ink='#201321', cream='#fff4d3',mint='#52ffe6',pi=Math.PI
const images={}
export const art=Promise.all(['dekor','tenda'].map(async id=>{
 const im=images[id]=new Image()
 im.src=typeof ggArt==='undefined'?'./assets/'+id+'.webp':ggArt[id]
 await im.decode()
}))
const sprites={
 p:[1170,8,225,502,54,17],f:[14,8,470,497,102,17],b:[489,145,558,341,154,24],
 t:[500,571,532,411,151,26],s:[1033,571,500,429,127,23],door:[1,514,498,482,131,19]
}
const cv=document.querySelector('#view'),mini=document.querySelector('#map')
const c=cv.getContext('2d',{alpha:false}),m=mini.getContext('2d',{alpha:false})
const stage=document.querySelector('#stage')
const floor=document.createElement('canvas'),tiles={}
const scene=makeStage(c,type,ellipse,star,artAt)
let scale=1,worldWidth=1000,cam=0,paintX=0,ratio,hh,ww,flashAge=0,groundKey,unit=1
let bubbles=[],bits=[]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let reduced=motion.matches
motion.addEventListener?.('change',e=>{reduced=e.matches;bits=[];bubbles=[]})
function bake(g){
  // Rasterize the whole floor and each prop once at display resolution. Camera movement
  // remains a pixel-aligned crop. Only actors, fields and feedback need new poses.
  const pixels=cv.width/worldWidth
  const key=[g.index,cv.width,cv.height,g.look].join('/')
  if(groundKey===key)return
  groundKey=key
  floor.width=Math.round(1000*pixels);floor.height=cv.height
  const z=floor.getContext('2d',{alpha:false})
  z.drawImage(images.tenda,0,0,floor.width,floor.height)
  z.scale(pixels,cv.height/625)
  if(g.index){
    z.fillStyle=['','#69258011','#ffdc5e16','#3e1a8c26','#90273313','#54085416'][g.index]
    z.fillRect(0,0,1000,625)
  }
  if(g.look){
    z.fillStyle=g.look==='senja'?'#fd6c1d25':'#263b941f'
    z.fillRect(0,0,1000,625)
  }
  if(g.cart){
    z.save();z.lineWidth=1.8;z.strokeStyle='#64303dac';z.setLineDash([12,11])
    for(let y of [265,287]){
      z.beginPath();z.moveTo(133,y);z.lineTo(867,y);z.stroke()
    }
    z.restore()
  }
  for(const o of g.props){
    const w=(o.r-o.l)*.67
    z.fillStyle='#3e152948';z.beginPath();z.ellipse(o.x-4,o.y+9,w,18,0,0,pi*2);z.fill()
    z.fillStyle='#32122963';z.beginPath();z.ellipse(o.x,o.y+4,w*.86,17,0,0,pi*2);z.fill()
  }
  for(const [type,[x,y,w,h,d]] of Object.entries(sprites)){
    const a=tiles[type]??=document.createElement('canvas')
    a.width=Math.ceil(d*pixels);a.height=Math.ceil(h*d/w*pixels)
    const ac=a.getContext('2d');ac.imageSmoothingQuality='high'
    ac.drawImage(images.dekor,x,y,w,h,0,0,a.width,a.height)
  }
}
function size(el,x,y){
 if(el.width!==x)el.width=x
 if(el.height!==y)el.height=y
}
export function resize(g){
  const {width:w,height:h}=stage.getBoundingClientRect()
  if(w<1||h<1)return
  scale=Math.min(h/625,w/1000)
  if(w/h<1.6&&!g.planning)scale=Math.min(h/625,w/414)
  worldWidth=Math.min(1000,w/scale)
  ww=Math.round(worldWidth*scale);hh=Math.round(625*scale)
  // Keep device DPR at 2 for a small phone. Avoid a 2.5 MP repaint on tablets.
  ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(1160000/(ww*hh)))
  unit=clamp(.91/scale,1,1.58)
  size(cv,Math.round(ww*ratio),Math.round(hh*ratio))
  cv.style.width=ww+'px';cv.style.height=hh+'px'
  mini.hidden=worldWidth>=999
  if(!mini.hidden)size(mini,Math.max(1,Math.round(mini.clientWidth*ratio)),Math.max(1,Math.round(mini.clientHeight*ratio)))
  cam=paintX=target(g)
  bake(g)
}
function target(g){return clamp(g.hero.x-worldWidth*.5+(g.exit.x>500?1:-1)*Math.min(56,worldWidth*.1),0,1000-worldWidth)}
export function screenPoint(x,y,map,g){
  const el=map?mini:cv
  const r=el.getBoundingClientRect()
  const px=(x-r.left-el.clientLeft)/el.clientWidth*(map?1000:worldWidth),py=(y-r.top-el.clientTop)/el.clientHeight*625
  const goal=objective(g)
 if(!g.planning&&!map&&Math.abs(py-56)<29*unit&&((goal.x<cam&&px<81*unit)||(goal.x>cam+worldWidth&&px>worldWidth-81*unit)))return goal
  return {x:(map?0:paintX)+px,y:py}
}
export function resetView(g){
 cam=paintX=target(g);bits=[];bubbles=[];flashAge=0
 cv.classList.remove('freeze')
}
export function impact(g){
 if(reduced)return
 const x=g.caughtBy?(g.hero.x*.72+g.caughtBy.x*.28):g.hero.x
 cv.style.transformOrigin=clamp((x-cam)*100/worldWidth,4,96)+'% '+(g.hero.y-44)*100/625+'%'
 cv.classList.add('freeze')
}
function ellipse(x,y,a,b,color,stroke,w=2) {
 c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2)
 if(color){c.fillStyle=color;c.fill()}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function type(str,x,y,size,fill=cream,stroke=ink,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.font=size+'px Bangers, sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.lineWidth=Math.max(3,size*.21);c.strokeStyle=stroke;c.strokeText(str,0,1);c.fillStyle=fill;c.fillText(str,0,0);c.restore()
}
function star(x,y,r,col){
 c.beginPath()
 for(let j=0;j<8;j++){
  const a=j*pi*.25,rad=r*(j%2?.29:1)
  c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad*1.2)
 }
 c.closePath();c.fillStyle=col;c.fill()
}
function artAt(o){
 const [,,w,h,d,b]=sprites[o.type]
 const sx=cv.width/worldWidth,sy=cv.height/625,im=tiles[o.type]
 c.drawImage(im,Math.round((o.x-d/2)*sx)/sx,Math.round((o.y+b-h*d/w)*sy)/sy,im.width/sx,im.height/sy)
}
function drawMask(g,z){
 z.beginPath();z.rect(0,85,1000,495)
 for(const o of g.groups){
   z.moveTo(o.x+group.x,o.y)
   z.ellipse(o.x,o.y,group.x,group.y,0,0,pi*2)
 }
 z.clip('evenodd')
}
function polygon(pts){
 const p=new Path2D()
 p.moveTo(pts[0],pts[1])
 for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
 p.closePath()
 return p
}
function cone(g,q){
 const points=boundary(g,q)
 return {shape:polygon(points),edge:polygon(border(points))}
}
function field(g,q,{shape,edge}){
 if(q.x+q.range<cam||q.x-q.range>cam+worldWidth)return
 const danger=q.alert
 const grad=c.createRadialGradient(q.x,q.y,10,q.x,q.y,q.range)
 grad.addColorStop(0,danger?'#ff003dde':'#ff3a0cce')
 grad.addColorStop(1,danger?'#ed003e9e':'#ff532485')
 c.fillStyle=grad;c.fill(shape)
 c.lineCap='butt';c.lineJoin='bevel'
 c.strokeStyle=danger?'#9b062c':'#991836';c.lineWidth=3.5;c.stroke(edge)
 c.strokeStyle=danger?cream:'#ffdf80';c.lineWidth=1.72;c.setLineDash([7,6])
 c.lineDashOffset=reduced?0:-g.t*15;c.stroke(edge);c.setLineDash([])
}
// Facing chevron sits just outside the silhouette even when the guard faces up.
function direction(g,q){
 if(q.alert||g.flash)return
 const dx=Math.cos(q.a),dy=Math.sin(q.a)
 const len=34+Math.max(0,-dy)**3*66
 if(ray(q.x,q.y,dx,dy,len+6,g.blockers)<len+5)return
 const x=q.x+dx*len,y=q.y+dy*len
 if(y<96||y>557||Math.hypot(x-g.hero.x,y-g.hero.y)<29)return
 c.save();c.translate(x,y);c.rotate(q.a)
 c.beginPath();c.moveTo(-6,-8);c.lineTo(6,0);c.lineTo(-6,8);c.lineTo(-3,0);c.closePath()
 c.lineWidth=3;c.strokeStyle='#861326';c.stroke();c.fillStyle='#ffed83';c.fill();c.restore()
}
function aura(x,y,rad,col){
 const glow=c.createRadialGradient(x,y,0,x,y,rad)
 glow.addColorStop(0,col);glow.addColorStop(1,'#fff69500')
 c.fillStyle=glow;c.fillRect(x-rad,y-rad,rad*2,rad*2)
}
function gift(o,t){
 let y=o.y-19+Math.sin(t*4+o.x)*3
 ellipse(o.x+2,o.y,17,6,'#3613324d')
 aura(o.x,y,37,'#ffffad')
 souvenir(c,o.x,y,Math.sin(t*3)*.07,1.04)
 star(o.x+18,y-14,5+Math.sin(t*6)*2,'#fff8ae')
 star(o.x-16,y+3,3-Math.sin(t*6)*2,'white')
}
function decorateExit(g,t){
 const e=g.exit
 aura(e.x,e.y-28,74,'#93ffe1')
 ellipse(e.x,e.y,46,21,'#0a957cbe',ink,3)
 ellipse(e.x,e.y,42,18,null,'#c6ff99',2.5)
 artAt({...e,type:'door'})
 if(g.bags<g.need){
   type('TITIPAN',e.x,e.y-86,21*unit,'#ffcf46',ink,-.06)
   type((g.need-g.bags)+' TAS LAGI',e.x,e.y-33,18,'#fff2c6',ink,-.06)
   return
 }
 type('KELUAR',e.x,e.y-86,23*unit,'#e0ff74',ink,-.06)
 let k=e.y-20+4*Math.sin(t*5)
 for(let i=0;i<2;i++){
  c.beginPath();c.moveTo(e.x-12,k-7);c.lineTo(e.x,k+2);c.lineTo(e.x+12,k-7)
  c.strokeStyle=ink;c.lineWidth=9;c.stroke()
  c.strokeStyle='#c7ff64';c.lineWidth=5;c.stroke();k+=11
 }
}

function drawPlayer(g,t){
 const p=g.hero
 const color=g.watched?'#ff3851':g.hidden?'#b8ff62':mint
 ellipse(p.x,p.y+1,22,8,'#0cb69b9c',ink,4.5)
 ellipse(p.x,p.y+1,22,8,null,color,2.5)
 hero(c,p,t,g.watched,g.hidden,g.relief)
 // The pip under the shoes is the exact test point.
 ellipse(p.x,p.y,4,3,color,ink,1.5)
}
function labelPlayer(g,t){
 const p=g.hero,x=clamp(p.x,cam+32*unit,cam+worldWidth-32*unit),y=p.y-94
 if(g.heat>0){
   c.save();c.translate(x,y);c.scale(unit,unit)
   c.fillStyle=ink;c.fillRect(-33,-12,66,15)
   c.fillStyle='#fff5cf';c.fillRect(-30,-9,60,9)
   c.fillStyle=g.watched?'#e30a3a':'#007568';c.fillRect(-30,-9,60*g.heat,9)
   c.restore()
 }else if(g.hidden||g.flash>0||g.cart?.cover){
   type(g.hidden?'NYAMAR!':g.flash?g.flash.toFixed(1).replace('.',',')+' dtk':'AMAN!',x,y,18*unit,mint)
 }else if(g.relief>0){
   type('FIUH!',x,y,23*unit,'#ffed89',ink,-.1)
 }else{
   const k=y+(reduced?0:Math.sin(t*5)*2)
   c.beginPath();c.moveTo(x-9,k-8);c.lineTo(x+9,k-8);c.lineTo(x,k+2);c.closePath()
   c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.fillStyle=mint;c.fill()
   if(p.stride<1&&!g.planning&&p.y>=154)type('KAMU',x,g.cart?p.y+28:k-21,18*unit,mint)
 }
}
function dangerLine(g){
 if(!g.watched)return
 const h=g.hero
 for(const q of g.guards){
   if(!q.alert)continue
   const dx=q.x-h.x,dy=q.y-h.y,d=Math.hypot(dx,dy)
   const off=q.x<cam+14||q.x>cam+worldWidth-14
   if(d>54){
     c.save();c.translate(h.x,h.y);c.rotate(Math.atan2(dy,dx))
     c.beginPath();c.moveTo(24,0);c.lineTo(d-16,0)
     c.lineWidth=4;c.strokeStyle='#791133';c.stroke()
     c.lineWidth=2.2;c.strokeStyle='#ffecaf';c.setLineDash([4,6]);c.stroke()
     c.restore()
   }
   if(off){
     const side=dx<0?-1:1,edge=side<0?cam+22*unit:cam+worldWidth-22*unit
     const y=clamp(h.y+dy*(edge-h.x)/(dx||1),105,536)
     c.save();c.translate(edge,y);c.scale(unit,unit);c.rotate(Math.atan2(dy,dx))
     c.beginPath();c.moveTo(18,0);c.lineTo(-10,-15);c.lineTo(-5,0);c.lineTo(-10,15);c.closePath()
     c.lineWidth=4;c.strokeStyle=ink;c.stroke();c.fillStyle='#ff2753';c.fill()
     c.lineWidth=1.5;c.strokeStyle=cream;c.stroke();c.restore()
     type('T. '+q.name,edge-side*14*unit,y-28*unit,17*unit,'#fff494',ink,-.05)
   }else{
     const sign=h.x>q.x?-1:1
     type('!',q.x+sign*25,q.y-76,38*unit,'#ff3350',ink,.14)
   }
 }
}
function pathLine(g,t,z,map=false){
 const pts=g.preview||g.path
 if(!pts.length)return
 const goal=pts.at(-1),h=g.hero
 z.save();z.beginPath();z.moveTo(h.x,h.y)
 for(let v of pts)z.lineTo(v.x,v.y)
 z.lineWidth=map?14:6*unit;z.strokeStyle='#102131c9';z.stroke()
 z.setLineDash(map?[13,10]:[5*unit,7*unit]);z.lineDashOffset=reduced?0:-t*18
 z.lineWidth=map?10:3.8*unit;z.strokeStyle=g.planning?'#fff38b':'#b3fffb';z.stroke();z.restore()
 if(map){
   z.fillStyle='#faffad';z.beginPath();z.arc(goal.x,goal.y,19,0,pi*2);z.fill();return
 }
 const marks=pts.filter(v=>v.waypoint),markScale=g.planning?clamp(.9/scale,1,2.55):unit
 if(g.planning){
   for(const v of g.risk)ellipse(v.x,v.y,4*markScale,4*markScale,'#fe2350',ink,2)
 }
 if(g.planning||marks.length>1){
   for(const [idx,o] of marks.entries()){
     ellipse(o.x,o.y,12*markScale,12*markScale,'#ffdf58',ink,3)
     type(String(idx+1),o.x,o.y,16*markScale,ink,'#ffdf58')
   }
 }else ellipse(goal.x,goal.y,15+(reduced?0:Math.sin(t*8)*2),10,'#1f696287',mint,3)
}
function tutorial(g,t){
 const h=g.hero,o=g.gifts[0]
 if(g.index||g.started||g.planning||g.miss||o.got||g.path.length||h.stride>1)return
 const k=reduced?.5:(t%1.3)/1.3
 c.globalAlpha=1-k*.8
 ellipse(o.x,o.y-14,21+12*k,23+12*k,null,'#fff99f',3)
 c.globalAlpha=1
 for(let x=h.x+40;x<o.x-20;x+=20){
   c.beginPath();c.moveTo(x-6,o.y-4);c.lineTo(x,o.y);c.lineTo(x-6,o.y+4)
   c.lineWidth=4;c.strokeStyle=ink;c.stroke()
   c.lineWidth=2;c.strokeStyle='#ffe361';c.stroke()
 }
}
function cartSign(g,t){
 const o=g.cart
 if(!o||g.planning||o.x<cam-48||o.x>cam+worldWidth+48)return
 const x=clamp(o.x,cam+49,cam+worldWidth-49)
 const y=o.y-88,close=canJoin(g)
 if(o.warning||o.waitingForSpace){
   const s=o.waitingForSpace?'PERMISI!':'NGEREM!'
   c.save();c.translate(x,y);c.rotate(-.07)
   c.fillStyle='#ce183d';c.strokeStyle=ink;c.lineWidth=3
   c.beginPath();c.moveTo(-48,-15);c.lineTo(50,-15);c.lineTo(45,13);c.lineTo(7,13);c.lineTo(-2,22);c.lineTo(-7,13);c.lineTo(-51,13);c.closePath()
   c.fill();c.stroke();type(s,0,0,21,cream,ink);c.restore()
 }else if(o.wait>0&&close&&!o.following){
   type(o.stop===2?'SAMPAI!':o.stop===1?'IKUT LAGI?':o.stop===3?'KE KIRI!':'IKUT?',x,y,22*unit,'#fff983',ink,-.08)
 }else if(o.following){
   type('SST…',x,y,19*unit,mint,ink,-.08)
 }else if(o.wait>0){
   type('MAMPIR!',x,y,17*unit,cream,ink,-.09)
 }
 if(close||o.following){
   c.beginPath();c.moveTo(o.x-29,lane+13);c.lineTo(o.x+29,lane+13)
   c.strokeStyle=ink;c.lineWidth=6;c.stroke()
   c.strokeStyle=o.cover?mint:'#ffe37a';c.lineWidth=3;c.stroke()
 }
}
export function fx(id,g){
 const h=g.hero
 if(id==='photo'){flashAge=reduced?0:.15;bubbles.push({x:h.x,y:h.y-110,str:'CEKREK!',age:0})}
 if(id==='bag')bubbles.push({x:h.x,y:h.y-57,str:'+200',age:0})
 if(id==='key')bubbles.push({x:h.x,y:h.y-73,str:'KUNCI!',age:0})
 if(!reduced&&(id==='bag'||id==='photo'||id==='won'||id==='key')){
   for(let i=0;i<(id==='won'?40:12);i++){
     const a=Math.random()*pi*2,v=80+Math.random()*130
     bits.push({x:h.x,y:h.y-28,vx:Math.sin(a)*v,vy:Math.cos(a)*v-97,age:0,color:['#ffea56','#fffad6','#ff3390',mint][i%4]})
   }
 }
 if(!reduced&&id==='step'&&!g.hidden)bits.push({x:h.x-h.face*10,y:h.y-4,vx:-h.face*20,vy:-23,dust:1,age:0})
}
function map(g,fields,t){
 if(mini.hidden||!mini.width)return
 m.setTransform(mini.width/1000,0,0,mini.height/625,0,0)
 m.fillStyle='#211923';m.fillRect(0,0,1000,625)
 m.fillStyle='#71413a';m.fillRect(0,266,1000,103)
 m.fillStyle='#9a8092'
 for(let r of g.props)m.fillRect(r.l,r.t,r.r-r.l,r.b-r.t)
 m.save();drawMask(g,m);m.fillStyle='#fa5145cf'
 for(const p of fields)m.fill(p.shape)
 m.restore()
 for(let q of g.guards){
   m.fillStyle=q.alert?'#fff18f':'#ff6690';m.beginPath();m.arc(q.x,q.y,q.alert?31:23,0,pi*2);m.fill()
 }
 for(let r of g.groups){m.fillStyle='#1bb49d';m.beginPath();m.ellipse(r.x,r.y,group.x,group.y,0,0,pi*2);m.fill()}
 if(g.cart){
   const o=g.cart
   m.fillStyle=o.warning?'#ff4153':'#f4eecc';m.fillRect(o.l,o.t,136,48)
 }
 for(let o of g.gifts)if(!o.got){m.fillStyle='#ffe048';m.fillRect(o.x-17,o.y-23,34,46)}
 if(g.op)opMap(m,g)
 else{m.fillStyle=g.bags<g.need?'#aa9079':'#bcff74';m.fillRect(g.exit.x-27,g.exit.y-56,54,112)}
 m.fillStyle='#ffffff12';m.fillRect(cam,0,worldWidth,625)
 m.lineWidth=9;m.strokeStyle='#fff9d592';m.strokeRect(cam+4,4,worldWidth-8,617)
 pathLine(g,t,m,true)
 m.beginPath();m.arc(g.hero.x,g.hero.y,30,0,pi*2);m.fillStyle=mint;m.fill()
 m.lineWidth=8;m.strokeStyle='#fff';m.stroke()
}
function motes(t,dt){
 if(!reduced){
   for(let i=0;i<10;i++){
     const x=(i*289+t*16)%1040-20,y=(i*131+t*(19+i%4))%685-60
     if(x<cam-18||x>cam+worldWidth+18)continue
     c.save();c.translate(x+Math.sin(i+t)*12,y);c.rotate(i+t*2);ellipse(0,0,4.2,1.7,i%2?'#f0404cbe':'#fff481ce');c.restore()
   }
   for(const v of bits){
     v.age+=dt;v.x+=dt*v.vx;v.y+=dt*v.vy;v.vy+=dt*(v.dust?26:395)
     c.globalAlpha=Math.max(0,1-v.age*1.8)
     if(v.dust)ellipse(v.x,v.y,4+v.age*9,3+v.age*7,'#fff4cead')
     else star(v.x,v.y,5,v.color)
   }
   c.globalAlpha=1;bits=bits.filter(v=>v.age<.55)
 }
 for(let b of bubbles){b.age+=dt;c.globalAlpha=clamp((.82-b.age)*4,0,1);type(b.str,clamp(b.x,cam+42,cam+worldWidth-42),Math.max(89,b.y-(reduced?0:b.age*49)),27,'#ffe935',ink,-.13)}
 bubbles=bubbles.filter(b=>b.age<.82);c.globalAlpha=1
}
function exitMarker(g){
 const goal=objective(g)
 if(goal.x>=cam&&goal.x<=cam+worldWidth)return
 const left=goal.x<cam,x=left?36*unit:worldWidth-36*unit
 c.save();c.translate(x,56);c.scale(unit,unit)
 c.save();if(left)c.scale(-1,1)
 c.beginPath();c.moveTo(-27,-13);c.lineTo(16,-13);c.lineTo(16,-20);c.lineTo(33,0);c.lineTo(16,20);c.lineTo(16,13);c.lineTo(-27,13);c.closePath()
 const badge=g.bags<g.need||g.op&&!goal.open?'#ffce4b':'#beff70';c.fillStyle=badge;c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();c.restore()
 type(g.op?goal.name||'KUNCI':g.bags<g.need?'PINTU':'KELUAR',left?4:-4,0,15,ink,badge);c.restore()
}
export function render(g,dt,t,finish) {
 const h=g.hero
 if(!g.preview&&!g.planning)cam+=(target(g)-cam)*(1-Math.exp(-dt*10))
 const sc=cv.width/worldWidth
 const dx=Math.max(0,Math.min(floor.width-cv.width,Math.round(cam*sc)))
 paintX=dx/sc
 c.setTransform(1,0,0,1,0,0)
 c.drawImage(floor,dx,0,cv.width,cv.height,0,0,cv.width,cv.height)
 c.setTransform(sc,0,0,cv.height/625,-dx,0)
 c.lineCap=c.lineJoin='round'
 const time=reduced?0:t
 const fields=g.flash?[]:g.guards.map(q=>cone(g,q))
 c.save();drawMask(g,c)
 fields.forEach((p,i)=>field(g,g.guards[i],p))
 c.restore()
 for(const q of g.guards){
   ellipse(q.x,q.y,26,9,'#3b102c7a',g.flash?mint:'#ffb143',2)
 }
 for(const o of g.groups){
   ellipse(o.x,o.y,group.x,group.y,'#007464bb',ink,3.5)
   c.setLineDash([8,6]);c.lineDashOffset=-time*14
   ellipse(o.x,o.y,group.x,group.y,null,mint,2.3);c.setLineDash([])
 }
 if(g.cart)ellipse(g.cart.x,g.cart.y+17,82,16,'#34153272')
 const fontSize=g.planning?clamp(.74/scale,1,2.04):unit
 if(g.op)scene.floor(g,time,fontSize)
 else decorateExit(g,time)
 for(const o of g.gifts)if(!o.got)gift(o,time)
 const actors=[...g.props,...g.guards,...g.groups,h]
 if(g.cart)actors.push(g.cart)
 if(g.op)actors.push(...g.op.guests)
 actors.sort((a,b)=>a.y-b.y)
 for(let o of actors){
   if(o.x<cam-125||o.x>cam+worldWidth+125)continue
   if(o===h)drawPlayer(g,time)
   else if(o===g.cart)trolley(c,o,time,reduced)
   else if(o.item){
     if(dist(h,o)<52&&o.y>=h.y)c.globalAlpha=.5
     helper(c,o,time,g.op.meet?.p===o?h.hand:0,h.x<o.x?-1:1);c.globalAlpha=1
   }else if(o.type){
     const [,,w,hh,width,b]=sprites[o.type]
     const close=h.y<=o.y&&o.y-h.y<hh*width/w-b+7&&Math.abs(h.x-o.x)<width/2+23
     c.globalAlpha=close?.43:1;artAt(o);c.globalAlpha=1
   }else if(o.range){
     if(dist(o,h)<43&&o.y>=h.y)c.globalAlpha=.63
     aunt(c,o,time,g.flash);c.globalAlpha=1
   }else{
     c.globalAlpha=dist(o,h)<78?.4:1;crowd(c,o,time);c.globalAlpha=1
     if(dist(o,h)>77&&!g.planning)type('NYAMAR',o.x-(g.cart?7:0),o.y+22,16*unit,mint)
   }
 }
 for(let q of g.guards){
   if(g.flash)star(q.x+27,q.y-57,8+Math.sin(time*13)*2,cream)
   else direction(g,q)
 }
 scene.bunting(g,time,cam,worldWidth)
 if(g.op)scene.captions(g,time,fontSize,reduced)
 tutorial(g,time)
 cartSign(g,time)
 dangerLine(g)
 pathLine(g,time,c)
 labelPlayer(g,time)
 if(g.aiming)scene.reticle(g,time,fontSize)
 else if(g.planning&&g.cursor){
   const {x,y}=g.cursor
   ellipse(x,y,14,14,null,ink,5);ellipse(x,y,14,14,null,cream,2.8)
   ellipse(x,y,3.6,3.6,mint,ink,1)
 }
 if(!g.planning)motes(time,dt)
 c.setTransform(sc,0,0,cv.height/625,0,0)
 exitMarker(g)
 if(g.op?.meet)scene.exchange(g,time,worldWidth,reduced)
 if(flashAge>0){flashAge-=dt;c.fillStyle='rgba(255,255,230,'+Math.max(0,flashAge)*2.8+')';c.fillRect(0,0,worldWidth,625)}
 map(g,fields,time)
}
