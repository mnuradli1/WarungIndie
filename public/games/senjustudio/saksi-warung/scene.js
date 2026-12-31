import {clamp,mix,step,pose,waiterPose} from './case.js'
import {ticketPose} from './karcis.js'
import {drawTickets} from './tickets-art.js'
import {picture} from './pictures.js'
import {queryOptions} from './dossier.js'
import {archive,dressing,artifact} from './archive-art.js'
const ink='#140f11',chalk='#fff3c8'
const bg=new Image(),cast=new Image()
const second=new Image(),third=new Image(),panel=new Image()
let ready1,ready2,ready3,world,look='classic'
export function setEdition(records,style){world=records;look=style}
export function prepare(chapter){
 if(chapter===3){
  if(!ready3)ready3=Promise.all([picture(third,'loket'),picture(panel,'panitia')]).catch(e=>{ready3=null;throw e})
  return ready3
 }
 if(!ready1)ready1=Promise.all([picture(bg,'lokasi'),picture(cast,'warga')]).catch(e=>{ready1=null;throw e})
 if(chapter!==2)return ready1
 if(!ready2)ready2=Promise.all([ready1,picture(second,'hujan')]).catch(e=>{ready2=null;throw e})
 return ready2
}
export const ready=prepare(queryOptions(location.href).open?3:1)
const paths=new Map()
let c
function path(d,col,stroke=ink,w=3){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);if(paths.size<850)paths.set(d,p)}
 if(col){c.fillStyle=col;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function line(d,col=ink,w=3){path(d,null,col,w)}
function oval(x,y,w,h,col,border=ink,weight=3){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
 if(col){c.fillStyle=col;c.fill()}
 if(border){c.strokeStyle=border;c.lineWidth=weight;c.stroke()}
}
function local(x,y,s=1,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)}
function gradient(x,y,a,b,colors){
 const g=c.createLinearGradient(x,y,a,b)
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
 return g
}
function makeTin(mark){
 let tex=document.createElement('canvas');tex.width=640;tex.height=720;c=tex.getContext('2d')
 c.scale(3.2,3.2);c.translate(100,28);c.lineJoin='round';c.lineCap='round'
 const metal=gradient(-80,0,76,0,['#473236','#fef6d3','#998876','#fffada','#423231','#70554c','#ead4ba','#fff3d7'])
 const red=gradient(-82,0,82,0,['#52131a','#9c1815','#d02315','#ee3119','#ff4c24','#d52315','#8a1215'])
 line('M-60 86L-56 8Q-54-1-47 0H48Q56 0 57 9L61 81',ink,15)
 line('M-60 86L-56 8Q-54-1-47 0H48Q56 0 57 9L61 81',metal,9)
 line('M-55 5L-49-3H46',chalk,2)
 for(let i=1;i>=0;i--){
  local(0,51+i*52)
  path('M-77 0L-73 54C-65 80 63 79 74 54L77 0Z',red,ink,5)
  path('M-75 7Q-52 28 76 9L74 21Q-4 44-75 20Z','#6a0b12',null)
  path('M-69 23L-68 47L-63 53L-65 24M32 27L29 62L48 59L49 23M52 24L51 52L55 30Z','#ffaf78aa',null)
  line('M36 32L35 56M45 30L43 47M64 24L63 48',chalk,2)
  line('M-71 51C-62 70 58 72 72 52',ink,8)
  line('M-71 51C-62 70 58 72 72 52',metal,4)
  for(let j=0;j<8;j++)line('M'+(-59+j*3)+' 35l-4 19','#541915',.9)
  c.restore()
 }
 path('M-81 53L-80 45C-75 20 72 20 80 45L81 54Q74 73 0 75Q-74 73-81 53Z',red,ink,4)
 oval(0,45,78,17,'#ee321b',ink,2)
 line('M-78 51C-62 77 72 71 80 49',metal,4)
 line('M-44 35Q-3 26 45 35M54 37L65 40',chalk,3)
 path('M-66 41L-52 45L-49 163L-64 159Z',metal)
 path('M-69 65L-51 70L-49 96L-67 93Z',metal)
 line('M-64 70L-62 85L-56 87',chalk)
 path('M69 45L78 41L75 112L68 118Z',metal)
 if(mark){
  // Two loops with clear triangular tails. The opening survives downscaling
  // and distinguishes the tied handle even on a desaturated display.
  path('M-6 10L-33 40L-17 37L-13 50L2 20L11 48L17 36L33 40L7 9Z','#ffd817',ink,3.8)
  line('M-4 13L-20 35M5 14L18 34','#fff89a',3.5)
  for(let side of [-1,1]){
   local(0,0);c.scale(side,1)
   line('M2 8C-4-30 24-28 21-11Q16 3 2 8',ink,13)
   line('M2 8C-4-30 24-28 21-11Q16 3 2 8','#ffce00',7)
   line('M5-8Q11-25 19-16','#fff6a8',2.8)
   c.restore()
  }
  path('M-10 2Q0-3 9 0Q15 6 11 15Q-1 23-11 16Q-15 9-10 2Z','#ffcb0c',ink,3.5)
  line('M-9 8L7 3','#fff88e',3)
  line('M-7 15L9 10','#af5b01',2)
 }
 return tex
}
const tins=[makeTin(false),makeTin(true)]
function tin([x,y,s],mark=true,angle=0,shadow=false){
 if(shadow){oval(x+4,y+166*s,85*s,22*s,'#210d0ed6',null);oval(x+26,y+166*s,97*s,17*s,'#42141673',null)}
 local(x,y,s,angle)
 c.drawImage(tins[+mark],-100,-28,200,225)
 c.restore()
}
function star(x,y,size,v=1){
 local(x,y,size*.08,v*.15);c.globalAlpha*=clamp(size*.2)
 path('M0-18L2-2L17 0L2 2L0 18L-2 2L-17 0L-2-2Z','#fffbd9',null)
 c.restore()
}
const palette=[
 ['#056441','#13b16c','#002f2b','#cbddae'],
 ['#1b4f73','#4885a0','#092138','#709da8'],
 ['#69247c','#bc51ae','#31143c','#ffe0bd'],
 ['#cc751c','#ffc843','#6e2c16','#f7c65b']
]
// The two joint sleeve is driven from a shoulder and a target on the moving handle.
// The elbow keeps a sagging bend under the weight of the tin.
function sleeve(x,y,X,Y,id,s=1,pole=0){
 let dx=X-x,side=pole||(dx>0?1:-1)
 let ex=x+dx*.20-side*7*s,ey=Math.max(y+77*s,Y+31*s)
 if(pole){ex=x-pole*29*s+.12*dx;ey=Math.max(y+70*s,Y+27*s)}
 let [mid,light,dark,band]=palette[id]
 local(x,y,s,Math.atan2(ey-y,ex-x)-Math.PI/2)
 let l=Math.hypot(ey-y,ex-x)/s
 c.scale(side,l/94)
 path('M-36 47C-48 -12 -13 -40 15 -26Q38 -18 36 30L32 49L37 68L32 102Q19 135-24 118L-38 107L-35 82L-43 70Z',mid,ink,4)
 path('M-31 15Q-15-23 20-16L33 8L18-5Q-5-6-31 23L-24 8Z',light,null)
 path('M21-12L24 23L3 68L-12 76L31 93L32 42L26 56L32 31Z',dark,null)
 line('M-34 32Q-34-11-5-19M-34 37L-31 60M-26 18L-14 0',light,3)
 line('M-30 20Q-22-7-7-12M-33 28L-32 37',chalk,2)
 for(let j=0;j<7;j++)line('M'+(-28+j*3)+' '+(22-j*2)+'l-2 10','#082129',.75)
 if(pole&&id===2)line('M-19 -13Q-28-4-24 21L-25 48M-9-17Q-19-8-16 17L-17 46','#ffd397',3.9)
 if(pole&&id===3)for(let j=0;j<3;j++){
  local(-9+j*3,15+j*28,.59,j*.89)
  path('M0-28Q29-17 5-3Q32 7 2 20Q-11 6-5 0Q-24-14 0-28Z',ink,null)
  oval(0,-6,4,4,chalk,null);c.restore()
 }
 line('M14 -20Q33 -9 19 39L23 9L17 14M13 49L28 24L22 52',dark,3)
 path('M-38 73L-23 63L-34 84L-2 75L-19 89L17 113L-25 116L-34 106Z',dark,null)
 line('M-33 92L-10 83L-33 84M-37 71L-20 61M-23 100L-3 112',ink,2)
 c.restore()
 local(ex,ey,s,Math.atan2(Y-ey,X-ex))
 let L=Math.max(10,Math.hypot(X-ex,Y-ey)/s)
 c.scale(L/148,side)
 path('M-21 -19L-5 -36L9 -36L14 -42L51 -38L59 -32L109 -28L116 -32L141 -28L146 20L126 30L115 28L75 36L57 33L26 39L3 35L-17 26',mid,ink,3.8)
 path('M-20 -19L-3 -32L9 -33L-1 -23L14 -30L44 -28L25 -22L52 -18L15 -16L-6 -3L14 -19Z',light,null)
 path('M-16 24L21 25L-4 6L31 18L21 4L59 20L46 1L80 19L119-4L132 25L88 30L68 26L30 36L2 32Z',dark,null)
 path('M63-34L83-31L96 31L77 35Z',band,ink,2)
 path('M72-30L78 -29L87 25L80 32Z',chalk,null)
 path('M115 -29L126-32L146-25L143 20L126 30L118 27L122 10L111-4L121-1Z',dark,ink,2)
 for(let i=0;i<6;i++){
  line('M'+(106-i*3)+' 23l-4 -8M'+(46-i*3)+' -34l-7 4M'+(116+i*3)+' -25l2 11',ink,.9)
 }
 line('M122 -26L132 -3L132 19M128-26L138-16M89 -24L109 -23L101-21M90-15L109-20',light,2.2)
 line('M7 -32L-6 -18M15-37L39 -35M51-32L59-30M34 -22L56 -20M83 -27L108 -24',chalk,1.8)
 line('M14 28L43 30L21 17M38 13L55 23M-3 14L-22-1M-18-8L6-23M110 5L116 13L105 10M24-15L45-12',ink,1.9)
 if(id===1)line('M6 26L24 31L39 29M41 28L74 24M94 23L114 20','#f4c589',1.4)
 c.restore()
}
function hand(x,y,dir,s=1,grip=1){
 local(x,y+12*s,s);c.scale(dir,1)
 path('M-39 -23L-16 -30Q-6-33 12-21L22 -13L16-5L3-1L-17 4L-35 11Q-28 0-39-23Z','#d16c38',ink,3)
 path('M-32-20Q-15-37 8-25L25-12Q30 0 19 4L12 1L-5-9L-28 1Z','#ffae64',ink,3)
 for(let i=0;i<4;i++){
  local(16-i*11,-9-Math.sin(i*.86)*4,1,(i-2)*.05-(1-grip)*.7)
  path('M-8 0Q-6-10 1-8Q8-7 7 0L6 17Q-1 24-7 16Z',i>1?'#e78649':'#f99952',ink,2.4)
  line('M-5 14L2 15','#99432a',2);line('M-4 -4L1 -5','#ffdc8e',2.5)
  c.restore()
 }
 path('M-29 -11Q-16-22-6-20L6-14Q9-6 1-5L-11-9L-20 0','#ffb765',ink,2.6)
 c.restore()
}
function grasp(x,y,dir,s,open){
 // The palm rolls away first. Then the fingers uncurl, in order,
 // so that the empty hand is unambiguous during a slow rewind.
 if(open<.08){hand(x,y,dir,s,1-open);return}
 const a=step(open,.08,.86)
 local(x,y+10*s,s,-dir*.23*a);c.scale(dir,1)
 path('M-39-23L-15-30Q14-33 21-13L22 3L-9 20L-32 10Z','#da7640',ink,3)
 for(let i=3;i>=0;i--){
  const f=step(open,.08+i*.056,.73+i*.065)
  local(mix(14-i*11,7-i*5,f),mix(-10,-13+i*9,f),1,mix(.09*i,-1.39+i*.21,f))
  c.scale(1,1+f*(i===3?.51:1))
  path('M-7-4Q0-12 6-4L6 17Q-1 24-7 16Z',i>1?'#eb874b':'#ffb768',ink,2.35-f*.48)
  line('M-5 14L1 14','#974324',1.4);line('M-4 -2L0 -4','#ffdc8e',2.2)
  c.restore()
 }
 local(-21,-10,1,-a*.84)
 path('M-13 0Q-12-22 16-15L31-10Q34-2 23 0L9-2L-6 13','#ffb765',ink,2.6)
 c.restore();c.restore()
}
// Scleras follow the ink line of the head atlas. Pupils move first; the
// turn of the head follows. Coordinates are in the unscaled atlas and inherit
// the same translation, rotation and mirror as the illustrated head.
const eyes=[
 [
   ['M307 699Q340 687 337 709Q325 717 307 699Z',330,706,5.6,7.1],
   ['M364 717Q376 706 384 715Q383 738 364 717Z',378,721,5.1,6.8]
 ],
 [
   ['M681 697C677 665 697 672 701 691Q701 704 681 697Z',684,690,3.7,6.8],
   ['M728 699C725 675 745 673 761 695Q746 707 728 699Z',732,692,4.6,7.4]
 ],
 [
   ['M1318 659C1315 634 1339 628 1346 650Q1350 674 1318 659Z',1341,651,5.1,7.1],
   ['M1384 646C1379 617 1396 618 1403 638Q1408 658 1384 646Z',1398,638,4.8,6.9]
 ]
].map(pair=>pair.map(([shape,...rest])=>[new Path2D(shape),...rest]))
function gaze(id,t,flipped){
 if(id<3)return
 let dx=0,dy=0
 if(id===3){
  // Tini checks each side of the tray, then looks up at the sound.
  dx=-10*(step(t,1.12,1.32)-step(t,2.66,2.88))-8*(step(t,5.73,5.94)-step(t,7.21,7.4))
  dy=-4*(step(t,5.7,5.89)-step(t,7.33,7.52))-6*(step(t,8.8,9.02)-step(t,9.75,10.12))
  if(flipped)dx-=8*step(t,10.35,10.6)
 }else if(id===4){
  const notice=step(t,5.52,5.73)-step(t,7.03,7.45)
  const up=step(t,8.8,9.06)-step(t,9.72,10.26)
  dx=7*(1-notice)+2*up
  dy=4*notice-7*up
 }else{
  dx=-6*(step(t,5.29,5.51)-step(t,6.31,6.45))-8*step(t,9.62,10.15)
  dy=-5*(step(t,8.86,8.98)-step(t,9.61,9.9))+4*step(t,10.28,10.5)
 }
 if(Math.abs(dx)+Math.abs(dy)<.02)return
 for(const [shape,x,y,rx,ry] of eyes[id-3]){
  c.save();c.clip(shape)
  c.fillStyle='#ffdfbc';c.fillRect(x-32,y-18,68,38)
  c.lineWidth=4;c.strokeStyle='#c586595e';c.stroke(shape)
  const u=x+dx,v=y+dy
  oval(u,v,rx,ry,'#110f12',null)
  oval(u-1.4,v-3,1.6,1.6,'#fff7d2',null)
  c.restore()
 }
}
function actor(id,x,y,w,r=0,flip=false,t=0){
 local(x,y,1,r);if(flip)c.scale(-1,1)
 const sx=512*(id%3)+1,sy=id<3?15:516,end=id<3?484:995
 c.drawImage(cast,sx,sy,510,end-sy,-w/2,-w*(end-sy)/510,w,w*(end-sy)/510)
 if(id>=3&&t>0){
  c.translate(-w/2,0);c.scale(w/510,w/510);c.translate(-sx,-end)
  gaze(id,t,flip)
 }
 c.restore()
}
// Rasterise a static plate once at the exact unzoomed backing resolution.
// A zoom always reads the original art. The LRU budget is shared between
// both stories and both comparison views, never an entire reel of frames.
const plates=new Map(),plateBudget=2457600
let platePixels=0,cachePlate=false
function scenery(n,wet=false){
 const src=wet===2?third:wet?second:bg,sx=n%2?840:2,sy=n>=2?475:2
 if(!cachePlate){c.drawImage(src,sx,sy,828,462,0,0,960,540);return}
 const {width,height}=c.canvas
 const key=(n+4*Number(wet))*4096+width
 let layer=plates.get(key)
 if(!layer){
  while(platePixels+width*height>plateBudget&&plates.size){
   const oldest=plates.keys().next().value,removed=plates.get(oldest)
   platePixels-=removed.width*removed.height
   removed.width=removed.height=0;plates.delete(oldest)
  }
  layer=document.createElement('canvas')
  layer.width=width;layer.height=height
  const g=layer.getContext('2d',{alpha:false})
  g.scale(width/960,height/540)
  g.drawImage(src,sx,sy,828,462,0,0,960,540)
  platePixels+=width*height
 }else plates.delete(key)
 plates.set(key,layer)
 c.drawImage(layer,0,0,960,540)
}
const kit={bind:ctx=>{c=ctx},path,line,oval,gradient,local,actor,sleeve,hand,rain,star,scenery}
export function sketch(canvas,kind,value){
 c=canvas.getContext('2d')
 artifact(c,kit,world,panel,kind,value)
}
function sign(x,y,s,flip=false){
 local(x,y,s,-.055);if(flip)c.scale(-1,1)
 path('M-69-24L70-26L71 22L-74 26Z','#fff0bf',ink,4)
 c.fillStyle=ink;c.font='32px BC';c.textAlign='center';c.textBaseline='middle'
 c.fillText('RT 11',-22,0)
 path('M44-6L67-14V12L44 6Z','#477993',ink,2)
 oval(35,0,20,11,'#e84229',ink,2);oval(24,-1,3,3,ink,null)
 c.restore()
}
function cashier(t,p){
 scenery(0);sign(816,132,1.06)
 const sway=Math.sin(t*1.4)*3
 actor(3,278+sway,405,402,.025*Math.sin(t*1.3),false,t)
 c.drawImage(bg,2,349,828,115,0,405,960,135)
 tin(p.b,false,0,true);tin(p.a,true,0,true)
 if(t<6)star(445,216,13*clamp(Math.cos(t*3.8))**6,t)
 // Backlit customers approach from either side. Their hands disappear behind Deni.
 const inFrame=step(t,5.97,6.95)*(1-step(t,8.47,9.43))
 for(let i=0;i<2&&inFrame>0;i++){
  const dir=i?-1:1,[x,y]=i?p.b:p.a
  const hx=mix(i?1130:-140,x-dir*30,inFrame)
  const hy=y-120*(1-inFrame)
  local(hx,hy,dir*1.25)
  if(dir<0)c.scale(1,-1)
  path('M-470 264L-470-140L-403-105Q-345-45-295-31L-270-17L-253-21L-235-10L-149-39L-137-34L-116-46L-69-41L-58-36L-45-39L-27-34L-28 20L-37 27L-63 25L-75 39L-84 37L-157 65L-183 67L-216 82Q-266 100-304 71L-425 28Z','#0a2833',ink,5)
  path('M-462-45L-378-23L-316 9L-290 15L-311-10L-247 37L-227 19L-237 46L-150 26L-161 45L-90 19L-113 2L-85 16L-65 1L-72 29L-160 61L-181 63L-251 85L-311 60L-441 4L-458 64Z','#06111c',null)
  line('M-450-124L-366-60L-343-53M-313-33L-273-13L-250-16M-238-6L-157-32L-175-20M-142-31L-112-41L-77-38L-94-31M-50-36L-35-30','#578590',4)
  line('M-117-43L-98-23M-132-23L-105-19L-142-14M-185 64L-172 42M-238-3L-209 10L-226 7L-233 24M-91-29L-66-28L-52 12M-75-37L-59-21M-48-34L-43-9L-49 22',ink,3)
  for(let v=0;v<11;v++)line('M'+(-224+v*5)+' 68l-12 -12M'+(-100+v*4)+' 20l-6 -14','#0a0e17',1.6)
  hand(0,-2,1,1.3,inFrame)
  path('M-48 -19Q-13-43 26-19L29 11L-34 13Z','#0a1428a1',null)
  c.restore()
 }
 if(p.pass>-370&&p.pass<1330){
  const front=waiterPose(p,t)
  actor(4,front.x,front.y,front.w,front.r,false,t)
  if(t>5.24&&t<9.89){local(p.pass-228,front.y-529,1.3)
   path('M0 0L-65 -29L-61 -11ZM12 -15L-14 -70L-30 -55Z','#ffd233',ink,3);c.restore()}
 }
}
function table(t,p){
 scenery(1)
 c.save();c.beginPath();c.rect(107,45,806,349);c.clip()
 c.fillStyle='#001b2f56';c.fillRect(103,36,830,380)
 sign(393,88,.83,true)
 actor(3,582,322,276,.03*Math.sin(t),true,t)
 actor(2,p.purple,340,291,-.06,true)
 actor(0,p.green,340,340,.05,true)
 c.drawImage(bg,223,356,596,100,112,310,805,100)
 const xa=mix(p.green+8,p.a[0]+23,p.reach),ya=mix(319,p.a[1],Math.sqrt(p.reach))-82*Math.sin(p.reach*3.14)
 const xb=mix(p.purple-14,p.b[0]-20,p.reach2),yb=mix(324,p.b[1],Math.sqrt(p.reach2))-69*Math.sin(p.reach2*3.14)
 if(p.green<1040)sleeve(p.green+41,249,xa+23,ya,0,.88)
 if(p.purple>15)sleeve(p.purple-34,241,xb-23,yb,2,.78)
 tin(p.a,true,-.09*step(t,7.45,8),t<7.65);tin(p.b,false,.08*step(t,7,7.58),t<7.22)
 if(p.green<1040)hand(xa,ya,-1,.88,p.reach)
 if(p.purple>15)hand(xb,yb,1,.78,p.reach2)
 // Leave more of the warm highlight on the double loop through the glass.
 c.fillStyle='#1095a116';c.fillRect(80,30,855,410)
 for(let i of [240,264,553,864,903]){
  local(i+Math.sin(t*.6)*6,43)
  path('M0 0L-242 355H-221L29 0Z','#b8f4ff24',null)
  line('M-220 350L33 0','#fffadd52',2);c.restore()
 }
 if(p.a[0]<916)star(p.a[0]-19,p.a[1]-15,10*clamp(Math.cos(t*4))**6)
 c.restore()
 c.save()
 c.clip(new Path2D('M0 181L77 197L79 353L105 360L142 375L161 414L141 363L150 354L240 354L248 358L239 459L258 465L299 476L298 484L280 501L211 536H0ZM804 431L806 402L825 400L858 361L889 319L909 354L930 354L960 346L960 540H811Z'))
 scenery(1);c.restore()
 for(let i=0;i<3;i++){
  const d=(t*.32+i*.34)%1
  local(194+25*i,362-100*d,1)
  line('M0 0Q-32 -25 0 -52T-7 -103','rgba(255,254,220,'+(.24*Math.sin(d*3.14))+')',6);c.restore()
 }
}
function door(t,p,reduce){
 scenery(2)
 rain(c,reduce?0:t,960,540,86)
 if(p.purple>-210&&p.purple<1200){
  const u=p.purple,v=7*Math.sin(13*t)
  actor(2,u,562+v,470,-.04,true)
  sleeve(u+61,405+v,u+146,374+v,2,1)
  tin([u+168,381+v,.96],false,.07*Math.sin(11*t));hand(u+171,381+v,1,1)
 }
 const w=p.white,g=p.green,[x,y]=p.a
 const walk=Math.sin(t*12)*(1-step(t,10,12)+step(t,16,18))
 actor(1,w,563+4*walk,546,-.026+.026*Math.cos(t*2.2))
 actor(0,g,562+6*walk,542,.04*Math.sin(t*2.6)-.04)
 let leftX=mix(x-37,g+89,p.release),leftY=y+119*p.release-51*Math.sin(p.release*3.14159)
 let rightX=mix(w-105,x+38,p.reach),rightY=mix(485,y,p.reach)-38*Math.sin(p.reach*3.14159)
 if(g>-295)sleeve(g-85,374,leftX-31,leftY,0,1.38)
 sleeve(w+96,374,rightX+37,rightY,1,1.38)
 tin(p.a,true,.06*walk+.06*Math.sin(t*3)*Math.abs(1-p.reach+p.release))
 if(g>-295)grasp(leftX,leftY,1,1.23,p.release)
 grasp(rightX,rightY,-1,1.19,1-p.reach)
 if(t>13&&t<16.55)star(x-4,y+10,11*clamp(Math.cos((t-14.45)*4))**4,t)
 if(!reduce)rain(c,t,960,540,24)
}
export function rain(ctx,t,w,h,n){
 ctx.save()
 ctx.strokeStyle='#bbebfa66'
 for(let i=0;i<n;i++){
  let a=(i*71.43%11)/11
  let x=(i*314.75-t*(.15+a*.1)*h)%(w+55);if(x<0)x+=w+55
  let y=(i*223.17+t*(.95+a)*h)%(h+85)-55
  let l=h*(.011+.049*a)
  ctx.lineWidth=.4+.65*a;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-l*.17,y+l);ctx.stroke()
 }
 ctx.restore()
}
export function focusPoint(x,y,zoom){
 return [clamp(x,480/zoom,960-480/zoom),clamp(y,270/zoom,540-270/zoom)]
}
export function render(ctx,{cam,t,zoom=1,fx=480,fy=270,mark,flash,film,chapter=1,reduce=false,spot,reuse=true,hearing}){
 c=ctx
 cachePlate=reuse&&!film&&zoom===1&&c.canvas.width>=480&&c.canvas.width<=1440&&c.canvas.height*16===c.canvas.width*9
 const p=chapter===3?null:chapter===2?ticketPose(cam,t):pose(cam,t)
 c.save();c.scale(c.canvas.width/960,c.canvas.height/540)
 c.lineCap='round';c.lineJoin='round'
 c.save()
 const [X,Y]=focusPoint(fx,fy,zoom)
 c.translate(480,270);c.scale(zoom,zoom);c.translate(-X,-Y)
 if(chapter===3)archive(ctx,kit,world,panel,look,cam,t,reduce,hearing)
 else if(chapter===2)drawTickets(ctx,{...p,cam},kit,reduce)
 else [cashier,table,door][cam](t,p,reduce)
 if(look!=='classic')dressing(ctx,kit,look,cam,t,reduce)
 if(spot){
  const [x,y,r,w]=spot
  c.save();c.globalAlpha*=w
  const g=c.createRadialGradient(x,y,r*.64,x,y,r*1.63)
  g.addColorStop(0,'#02080e00');g.addColorStop(1,'#02080ea1')
  c.fillStyle=g;c.fillRect(0,0,960,540)
  oval(x,y,r,r*.78,null,'#ffdc55',3.3/zoom)
  c.restore()
 }
 if(mark){
  const [mx,my]=mark
  local(mx,my,1/zoom)
  for(let i=0;i<4;i++){
   line('M-65-33V-54L-35-60M0-76V-62',ink,7)
   line('M-65-33V-54L-35-60M0-76V-62','#ffda3a',3.7)
   c.rotate(Math.PI/2)
  }
   c.restore()
 }
 c.restore()
 if(film){
  let v=c.createRadialGradient(475,250,200,480,270,570)
  v.addColorStop(0,'#09131700');v.addColorStop(1,'#041016b0');c.fillStyle=v;c.fillRect(0,0,960,540)
 }
 if(flash>0){
  c.fillStyle='rgba(255,250,205,'+flash*.45+')';c.fillRect(0,0,960,540)
  c.fillStyle='rgba(8,35,42,'+flash*.47+')'
  for(let i=0;i<22;i++)c.fillRect(0,(i*348+flash*260)%540,960,1+i%5)
 }
 c.restore()
}
