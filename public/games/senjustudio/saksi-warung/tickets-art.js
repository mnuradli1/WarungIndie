import {mix,step,clamp} from './case.js'
import {sprayPoint,landings,trayPoint} from './karcis.js'

// A single painted tray in world coordinates. The front elevation uses
// a second projection of the same layer stack, including the wet stroke.
const ink='#091522',paper='#fff3c5'
const trayEdge='M147 131Q151 100 190 100H775Q817 100 819 134L829 418Q827 461 781 462H178Q132 458 134 414Z'
const trayInside='M172 147Q174 126 201 126H760Q795 126 796 149L802 403Q801 433 775 433H188Q159 431 161 401Z'
const stub='M-102 -74H102Q102 -55 122 -55V-13Q103 0 122 13V55Q103 55 102 74H-102Q-103 55-122 55V13Q-103 0-122 -13V-55Q-103 -55-102 -74Z'
const pentagram='M0 -42L12 -14L45 -12L20 9L28 40L0 24L-28 40L-20 9L-45-12L-12-14Z'
const moon='M19-39C-16-33-18 24 27 30A43 43 0 1 1 19-39Z'
const spill='M164 244Q168 222 193 234Q225 207 231 219L210 239C272 258 328 232 380 258C432 277 464 254 503 265S592 299 651 287Q703 280 747 305Q785 312 800 296L792 320L803 338Q789 351 767 331C721 337 687 301 637 316Q592 328 527 299C484 276 411 306 359 281Q323 263 265 274Q232 276 212 266Q194 294 177 284L189 263Q162 265 164 244Z'
const cache={}
let c,bind,local,path,line,oval,gradient,star,actor,rain,scenery
function label(str,x,y,size,fill,stroke,width=2,font='BC'){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font=size+'px '+font+',sans-serif'
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.strokeText(str,x,y)}
 c.fillStyle=fill;c.fillText(str,x,y);c.restore()
}
function texture(key,w,h,painter,scale=1.5,x=0,y=0){
 if(!cache[key]){
  const image=document.createElement('canvas')
  image.width=Math.round(w*scale);image.height=Math.round(h*scale)
  const parent=c
  c=image.getContext('2d');bind(c)
  c.scale(scale,scale);c.translate(-x,-y);c.lineJoin='round';c.lineCap='round'
  painter()
  c=parent;bind(c);cache[key]=image
 }
 c.drawImage(cache[key],x,y,w,h)
}
function tray(){
 const rim=gradient(146,119,740,428,['#672e22','#ffdda0','#988573','#ebe2c2','#424051','#fff5c4','#99acbf','#594e51','#f8deb7'])
 local(11,18);path(trayEdge,'#160e17b8',null);c.restore()
 local(0,8);path(trayEdge,'#272d3e',ink,6);c.restore()
 path(trayEdge,rim,ink,6)
 path(trayInside,gradient(271,134,288,441,['#283340','#665b51','#ae8e6a','#756052','#524c4a']),ink,4)
 c.save();c.clip(new Path2D(trayInside))
 path('M221 112H400L246 479H175ZM423 91H442L293 465H268ZM622 80L481 467H751L870 80Z','#ffe39d27',null)
 for(let i=0;i<90;i++){
  const x=164+(i*137)%635,y=145+((i*51.32)%282)
  line('M'+x+' '+y+'l'+(i%3?17:46)+' -1',i%2?'#20192142':'#fff4c841',.9+i%3*.34)
 }
 c.restore()
 line('M182 427Q158 427 164 376M160 227L164 159Q165 130 186 129H676M716 129L772 129Q792 129 794 152L799 361','#ffefb378',4)
 line('M138 401L151 148Q151 105 192 105L287 105M764 455Q814 456 821 421L817 255','#ffefc9',4)
 line('M205 450H608L669 447L754 450','#3e2f34',3)
 for(let i=0;i<4;i++){
  const x=i%2?755:205,y=i<2?162:396
  oval(x,y,8,8,'#594738',ink,1.8);oval(x-2,y-2,5,4,'#dfd0af',null)
  line('M'+(x-5)+' '+(y+2)+'l10 -5',ink,1.9)
 }
 label('BUBUR RONDA    •    RT 11',480,154,23,'#eacb95','#3d3431',4)
}
function ticket(id){
 local(140,90)
 const orange=['#d86318','#ffa823','#ffe168','#ffca34','#f99e1f']
 const purple=['#64358f','#ad69dc','#7446b0','#8852c3','#622b91']
 const fill=id?paper:ink
 path(stub,gradient(-120,-30,102,33,id?purple:orange),ink,4.7)
 local(0,0,.89);path(stub,null,id?'#48235e':'#983616',4);c.restore()
 local(0,0,.83);path(stub,null,id?'#ffe3aa9c':'#9b360a',1.5);c.restore()
 for(let j=0;j<16;j++){
  for(let i=0;i<32;i++){
   const x=-96+i*6+(j%2)*2,y=-54+j*7
   if(Math.abs(x)+Math.abs(y)>137)continue
   oval(x,y,1.18,1.1,'#1e123533',null)
  }
 }
 for(let x of [-64,65]){
  c.save();c.setLineDash([6,6]);line('M'+x+' -60v120',ink,2.6);c.restore()
 }
 for(let x of [-84,84]){
  local(x,0,1,-Math.PI/2);label(id?'BULAN':'BINTANG',0,0,19,fill);c.restore()
 }
 path(id?moon:pentagram,fill,id?'#411838':'#291929',2)
 if(id)star(31,-12,6)
 else line('M0-35L-9-10L-35-10','#ffeb996e',1.4)
 c.restore()
}
function glisten(){
 path(spill,gradient(304,232,299,306,['#46dcffca','#5cbaffc0','#168dc3bb','#085789c1']),'#043152',3.2)
 line('M174 241Q190 233 195 241L215 227L204 241C240 262 306 239 356 254M380 262C426 281 466 257 499 269S585 304 648 291Q697 282 728 304M739 307L767 315L785 310','#ebffff',5)
 line('M178 255L210 258L206 269M232 263Q284 253 307 258M353 271L401 284M417 286Q475 288 491 279M520 291Q567 311 606 309M647 309L690 308L735 319M756 320L780 329','#7deffe',2.4)
 for(let i=0;i<21;i++){
  const x=184+i*29.5,y=254+i*3+(i%2===0?-1:1)*(27+i*8.85%39),r=2+i*1.6%6.5
  oval(x+2,y+2,r*1.46,r,'#00112fba',null)
  oval(x,y,r*1.4,r,'#3bcffdce','#062744',1.55)
  oval(x-r*.42,y-r*.39,r*.57,r*.32,'#f5fffb',null)
 }
}
function wetFibres(){
 // A slowly spreading darker halo belongs to the paper below the splash.
 // It is clipped to the first slip. The second one will cover the water.
 c.save();c.translate(336,268);c.rotate(-.105)
 c.clip(new Path2D(stub))
 c.rotate(.105);c.translate(-336,-268)
 path('M194 233Q226 226 244 236L260 228L285 234L297 224L337 229L361 241Q400 239 415 254Q437 247 473 254L470 310Q439 313 427 303L416 308Q386 310 363 300L352 306Q342 297 321 288L304 294L287 287L271 294Q257 286 238 290Q207 287 194 276Z','#77392391',null)
 for(let j=0;j<24;j++){
  const x=217+10*j,y=253+31*step(x,317,426)+(j%2?1:-1)*(19+(j*18.7)%12)
  oval(x,y,2+(j*1.32)%4,2+j%4,'#7f402664',null)
 }
 c.restore()
}
function grip(q,id){
 const dir=id?-1:1
 const [x,y]=q.wrist
 const grip=1-q.release
 const primary=id?'#edac2a':'#713184',dark=id?'#a44b12':'#371b55',light=id?'#ffe596':'#d583dd'
 local(x,y,1,dir*(-.19+.3*q.retract));c.scale(dir,1)
 // Forearm, sleeve, folds and rim highlights
 path('M-331-132L-162-115L-103-88L-71-94L-50-85L-20-84L-6-62L-14 26L-42 58L-68 54L-86 66L-229 76L-338 34Z',primary,ink,6)
 path('M-313-13L-209-43L-265-2L-162-9L-165 7L-104-34L-148 19L-81 1L-50-58L-55 22L-23 32L-44 52L-80 46L-89 61L-247 67Z',dark,null)
 path('M-315-120L-131-96L-79-77L-146-75L-129-64L-222-85L-258-77L-226-94L-321-92Z',light,null)
 path('M-105-85L-87-90L-104 56L-128 64Z',id?dark:paper,ink,3)
 path('M-62-82L-25-81L-29 43L-74 46L-57-2Z',dark,ink,4)
 line('M-282-112L-205-102L-183-94M-47-75L-53-24M-58 2L-64 30',light,4)
 if(id)for(let j=0;j<5;j++){
   local(-144-j*38,-57+(j%2)*37,.8,j*.75)
   path('M0-28Q29-17 5-3Q32 7 2 20Q-11 6-5 0Q-24-14 0-28Z',ink,null)
   oval(0,-6,4,4,paper,null);c.restore()
 }
 // The fingertips open and lift off independently, then retract with the wrist.
 local(-22,-8,1,.06-.25*q.release)
 path('M-9-57L32-49Q72-69 113-35L137-5Q141 9 123 13L103 10L84 30L38 49L-12 29Z','#c86b38',ink,5)
 path('M-6-50L39-37L69-46L98-31L46 25L-12 17Z','#f6a45b',null)
 for(let i=0;i<3;i++){
  local(91-i*15,-21+i*22,.98,-.2+(i-1)*.09+grip*.16)
  path('M-13-14L22-15Q39-14 49-4L57 5Q59 20 42 17L24 9L-8 12','#f9a966',ink,3.25)
  path('M11-12L23-12L47-1L42 9L40 3L23-3L-5 5Z','#ffcf82',null)
  line('M24-11L18 0M29-10L24-3M47 2L40 11','#934327',2)
  c.restore()
 }
 local(38,6,1,.15+q.release*.45)
 path('M-12-24Q16-39 46-18L71 2Q85 12 74 26Q61 40 40 27L27 19L-5 29','#ffa962',ink,4)
 path('M45 11L55 5Q70 6 73 18L62 25L52 23Z','#ffd9a0','#963d29',2)
 line('M-1-20L16-24L33-17M31-10L24 3',paper,2.4);c.restore()
 c.restore();c.restore()
}
function place(q,id,side){
 if(q.enter>0||side){
  const size=1+q.height*.08
  const y=q.y-(side?280:0)*q.height
  local(q.x,y,size,q.r)
  if(!side||q.height<.22){
   local(-129-32*q.height,-81+35*q.height);c.globalAlpha*=side?1-step(q.height,.01,.22):1
   path('M8 0H242V149H8Z','#1c101771',null);c.restore()
  }
  local(-140,-90);texture(id?'moon':'star',280,180,()=>ticket(id),2);c.restore()
  c.restore()
 }
}
function deposit(p,side){
 texture('tray',736,408,tray,1.5,124,88)
 place(p.star,0,side)
 if(p.wet){
  c.save();c.globalAlpha*=step(p.u,0,3.3);wetFibres();c.restore()
  texture('water',680,248,glisten,1.5,142,148)
  if(p.u<.42){
   for(let j=0;j<11;j++){
    const f=p.u/.42
    local(...landings[j],.94,.15*j)
    oval(0,0,12+f*35,6+f*22,null,'rgba(198,255,255,'+(1-f)+')',4)
    c.restore()
   }
  }
  star(282,252,9*clamp(Math.cos(p.u*3))**6)
  star(744,314,7*clamp(Math.cos(p.u*3+2))**4)
 }
 place(p.moon,1,side)
 if(!side){
  for(const [i,q] of [p.star,p.moon].entries())if(q.enter>0&&q.retract<1)grip(q,i)
 }
}
function ringWord(p,x,y,scale){
 if(!p.ring)return
 const size=scale*(1+.095*Math.sin(p.u*12)*Math.exp(-3*p.u))
 local(x,y,size,-.09);c.globalAlpha*=1-step(p.u,1.13,1.45)
 label('TENG!',3,7,59,'#e1482d',ink,11,'Bangers')
 label('TENG!',0,0,59,'#ffdb40',ink,6,'Bangers')
 path('M-76-28L-113-45L-99-24L-110-25L-95-5M75-32L109-53L99-30L119-35L87-10','#fff6c3',ink,3.1)
 c.restore()
}
function shade(p){
 if(p.lit)return
 // Blue street light still illuminates the evidence during the blackout.
 c.save()
 c.globalCompositeOperation='multiply'
 c.fillStyle='#4484be';c.fillRect(0,0,960,540)
 c.globalCompositeOperation='source-over'
 c.fillStyle='#02183c75';c.fillRect(0,0,960,540)
 c.restore()
}
function overhead(p){
 scenery(0,true);shade(p)
 deposit(p,false)
 if(!p.lit){
  c.fillStyle='#051e511e';c.fillRect(113,91,726,393)
 }
 ringWord(p,473,62,.9)
}
function umbrella(p){
 local(102,36,1,-p.tipAngle)
 // Curved handle, lacquered shaft and folded wet red canopy
 line('M23 68Q39 6 3 1Q-40 4-21 39L-3 73L0 233',ink,23)
 line('M23 68Q39 6 3 1Q-40 4-21 39L-3 73L0 233','#9a4a28',15)
 line('M26 39Q27 4 0 1L-17 9L-22 20','#ffbd65',4)
 path('M-47 62L-30 52L-21 66L-6 47L4 59L16 52L35 65L44 51L54 72L13 242L6 248L0 267L-8 246L-19 239L-56 75Z','#ce291e',ink,5)
 path('M-52 71L-29 73L-12 202L-21 79L-4 52L-6 170L14 61L26 72L5 231L-10 242L-23 206Z','#7c1030',null)
 path('M31 85L44 61L26 161L18 174L16 213Z','#ff945a',null)
 line('M-31 62L-19 121L-27 81M-6 59L-10 119M17 63L5 141M43 78L26 113',ink,2.7)
 path('M-39 143L41 145L35 169L-33 170Z','#e6ab38',ink,4)
 oval(13,156,6,6,paper,ink,2)
 path('M-9 237L11 238L3 267H-3Z','#6f9296',ink,3)
 for(let i=0;i<8;i++){
  const x=i%2?(-32+i*2):(35-i*2),y=82+i*16
  line('M'+x+' '+y+'l'+(-x*.12)+' 13','#a8e9f8',2)
 }
 if(p.t<8.59)oval(1,267,9,11,'#5bc8e7','#0b3951',2.4)
 c.restore()
 oval(102,36,8,8,'#ffdf8c')
}
function table(p,kit){
 scenery(1,true)
 const xTini=519-32*step(p.t,7.5,9)+44*step(p.t,10,13)
 actor(3,xTini,360,348,.035*Math.sin(p.t*1.4)-.085*step(p.t,8.8,9.23)+.09*step(p.t,9.4,11.1),true,p.t)
 const milaX= -158+436*step(p.t,.94,3.97)-500*step(p.t,5.64,7.13)
 const joX=1166-415*step(p.t,8.1,10.57)+410*step(p.t,12.35,15.1)
 if(milaX>-145)actor(2,milaX,375,379,.06*Math.sin(p.t*3.7),true,p.t)
 if(joX<1138)actor(5,joX,374,392,-.08+.05*Math.cos(p.t*2.4),true,p.t)
 c.save();c.beginPath();c.rect(0,356,960,185);c.clip();scenery(1,true);c.restore()
 shade(p)
 // In the side view the camera sees a ticket in its owner's fingers even
 // before it enters the overhead frame. It reaches the exact same resting
 // coordinates, release time and layer of the tray from both views.
 const owners=[milaX,joX]
 const papers=[p.star,p.moon].map((q,i)=>{
  const x=mix((owners[i]+(i?-8:8)-491)/.72+480,i?624:336,q.enter)
  return {...q,x}
 })
 local(491,416);c.scale(.72,.37);c.translate(-480,-278)
 deposit({...p,star:papers[0],moon:papers[1]},true);c.restore()
 for(const [i,q] of papers.entries()){
  if(owners[i]<-191||owners[i]>1154)continue
  const dir=i?-1:1
  const [px,py]=trayPoint([q.x,q.y-280*q.height])
  const hx=mix(px-dir*78,owners[i]-dir*12,q.retract)
  const hy=mix(py-10-23*q.release+19*q.height,330,q.retract)
  const shoulder=owners[i]-dir*(i?96:90)
  c.save();c.beginPath();c.rect(0,0,960,540-184*step(q.retract,.31,.93));c.clip()
  kit.sleeve(shoulder,281,hx-dir*25,hy,i?3:2,.80,dir)
  kit.hand(hx,hy-6,dir,.94,1-.8*q.release)
  c.restore()
 }
 umbrella(p)
 if(p.t>=8.59&&p.t<9){
  for(let j=0;j<11;j++){
   const [x,y]=sprayPoint(p,j)
   if(p.t<8.59+j*.012)continue
   local(x,y,.9+(j%3)*.12,Math.atan2((p.t-8.8)*3,.5))
   path('M-21 0Q6-21 13-2Q9 17-21 0Z','#3dc4ee','#0c2339',3)
   line('M-9-1Q-1-6 4-4',paper,2.7);c.restore()
  }
 }else if(p.u>=0&&p.u<.49){
  let f=p.u/.49
  for(let j=0;j<landings.length;j++){
   const [u,v]=trayPoint(landings[j])
   const x=u+f*(j-5)*3,y=v-4*f*(1-f)*(33+j%5*12)
   oval(x,y,7*(1-f)+2,9*(1-f)+3,'#75eafb',ink,1.6)
  }
 }
 ringWord(p,313,178,.81)
 if(p.t>6.16&&p.t<7.82){
  const f=step(p.t,6.16,7.82)
  actor(4,1420-1830*f,622+12*Math.sin(10*p.t),756,-.08+.03*Math.sin(8*p.t),false,p.t)
 }
}
function bulb(on){
 local(686,173)
 if(on){
  const g=c.createRadialGradient(0,0,18,0,0,192)
  g.addColorStop(0,'#ffce51e8');g.addColorStop(.32,'#ffa7389c');g.addColorStop(1,'#ee692300')
  c.fillStyle=g;c.fillRect(-193,-193,386,386)
 }
 line('M0 -188V-90','#030e16',11)
 path('M-25-87V-59C-27-32-57-34-57 9C-57 89 58 89 58 7C58-27 30-38 25-57V-87Z',on?'#ffe88c':'#234363a6',ink,5)
 path('M-30-122L27-122L31-66L-30-64Z',gradient(-30,0,30,0,['#0e1c28','#5f6667','#151c23','#405058']),ink,4)
 for(let i=0;i<4;i++)line('M-30 '+(-71-i*7)+'l60 -6',on?'#e1a548':'#101b21',3)
 if(on)oval(1,10,47,48,'#ffffd3',null)
 line('M-14-60L-21 16L-14 6L-6 16L4 5L13 16L22 6L14-60',on?'#f39e31':'#081419',3.4)
 line('M-15-51Q-28-26-41-18L-45-8M-45 1Q-43 24-37 26',on?'white':'#97b9cb',4)
 if(on){
  line('M-77-15L-102-26M-70 42L-92 62M72 43L99 65M80-17L103-30M6 83L7 105','#ffd247',5)
  star(34,42,12)
 }
 c.restore()
}
function bell(p){
 local(451,54,1,-p.angle)
 line('M0 3L0 75',ink,11)
 line('M-3 10L-3 72','#deb76f',3)
 local(0,144)
 const brass=gradient(-88,0,89,0,['#5b250e','#ed7e24','#ffcc40','#fff9b6','#eda536','#8a3d14','#442434','#ffbc4d'])
 oval(0,-70,16,21,brass,ink,5)
 path('M-94 51Q-67 22-65-16Q-57-66-6-67Q54-68 62-22Q64 20 94 51L92 69L-95 69Z',brass,ink,6)
 path('M9-63Q46-50 48-23L63 44L42 37L23-25Z','#833513',null)
 line('M-63 19Q-51-2-51-16Q-47-45-21-51M-72 34L-68 29','#fff7b6',5)
 line('M-47-42Q-2-55 49-42M-58-22Q-9-36 60-24M-74 27Q0 4 72 27','#7e3b16',3)
 oval(0,60,97,25,brass,ink,5)
 oval(0,62,84,13,'#522526',ink,3)
 line('M-81 53Q-29 32 65 48','#ffeb9f',4)
 local(0,60,1,p.strikerAngle)
 line('M0-2V61',ink,9);line('M-1 0V61','#bb8236',4)
 oval(0,58,18,18,brass,ink,4);oval(-6,53,4,5,paper,null)
 c.restore()
 if(p.u>=0&&p.u<.72){
  local(-85,82,1-step(p.u,.44,.72))
  path('M-2 -4L-51-38L-37-9L-72 4L-39 12L-54 36L1 15Z','#ffe244',ink,4);c.restore()
 }
 c.restore();c.restore()
 oval(451,54,11,10,'#d2983e',ink,3)
}
function entrance(p,kit,reduce){
 scenery(2,true)
 c.save();c.beginPath();c.rect(119,57,715,483);c.clip()
 rain(c,reduce?0:p.t,960,540,67)
 if(p.joX>-202&&p.joX<1140)actor(5,p.joX,590+6*Math.sin(p.t*12),416,.035*Math.sin(p.t*6),true,p.t)
 c.restore()
 const startle=step(p.t,8.94,9.23)-step(p.t,9.7,10.8)
 actor(4,101+64*step(p.t,6,8.3)-29*startle,601+8*startle,383,.025+.095*startle,true,p.t)
 shade(p)
 if(p.lit){
  const warm=c.createRadialGradient(665,88,40,661,87,503)
  warm.addColorStop(0,'#ffb75266');warm.addColorStop(1,'#ed823000')
  c.fillStyle=warm;c.fillRect(0,0,960,540)
 }
 bulb(p.lit);bell(p)
 ringWord(p,314,166,.94)
 if(!reduce)rain(c,p.t,960,540,14)
}
export function drawTickets(ctx,p,kit,reduce){
 c=ctx
 ;({bind,local,path,line,oval,gradient,star,actor,rain,scenery}=kit)
 if(!p.cam)overhead(p)
 else if(p.cam===1)table(p,kit)
 else entrance(p,kit,reduce)
}
