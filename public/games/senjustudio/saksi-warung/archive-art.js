// Saksi Palsu. Units are stage pixels on a 960 × 540 exposure.
// No timers in the tape drawings. An exposure is reproducible in reverse.
import {clamp,mix,step} from './case.js'
import {actionPose,incident,receiptX,slipX,gesture,orders,portions,people} from './dossier.js'
const ink='#1b0c0c',cream='#fff1cb',light='#ffde98',skin='#f59852',shadow='#983d26'
let c,line,path,oval,local,gradient,scenery,rain,star
function bind(ctx,kit){
 c=ctx
 ;({line,path,oval,local,gradient,scenery,rain,star}=kit)
}
function text(label,x,y,size,color=ink,font='BC',max=900,outline=0,border=ink){
 c.font=size+'px '+font+',sans-serif';c.textAlign='center';c.textBaseline='middle'
 if(outline){c.strokeStyle=border;c.lineWidth=outline;c.strokeText(label,x,y,max)}
 c.fillStyle=color;c.fillText(label,x,y,max)
}
function bar(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function seal(x,y,s=1,r=-.15){
 local(x,y,s,r)
 const red='#b91a10'
 oval(0,1,92,35,null,red,7)
 oval(0,1,83,28,null,red,2)
 text('LUNAS',0,4,50,red,'BC',138,1.3,red)
 for(let i=1;i<24;i++){
  const dx=i*91.6%160-80,dy=i*40.4%35-17
  bar(dx,dy,i%4+1,1.5,'#fff1cb92')
 }
 c.restore()
}
function token(id,x,y,s=1,r=0){
 local(x,y,s,r)
 const base=['#36cce9','#8ad545','#ffca21'][id]
 path('M-66-64L56-68L69 55L-59 61Z',gradient(-50,-10,57,4,['#72380e','#efaa36','#fff4ce','#c6761c']),ink,5)
 line('M-54-56L43-60M-45 52L52 46','#fff4c6',3)
 oval(2,2,59,58,ink,null)
 oval(0,-2,56,55,base,ink,4)
 oval(0,-2,48,47,null,'#fff3b7',2)
 if(id===0){
  path('M-42-22L-39 18L-20 7Q13 30 43-3Q15-34-20-10Z',ink,null)
  oval(24,-7,5,5,cream,null)
  line('M13-17Q2-3 12 11',cream,2.6)
 }else if(id===1){
  path('M-29 25Q-49-26-3-26Q19-26 32-37Q43 30-24 32Z',ink,null)
  line('M-34 32L19-19M-10 8V-10M-20 17L2 16',cream,4)
 }else path('M3-42L32-39L7-8L32-10L-24 41L-10 6L-30 8Z',ink,null)
 line('M-39-31Q-29-47-11-45',cream,5)
 c.restore()
}
function queue(v,x=136,y=137,s=1){
 local(x,y,s,-.045)
 path('M-99-43L88-39L98 37L-99 42Z','#0a1517',ink,6)
 path('M-90-33L82-30L88 29L-90 32Z','#071117','#796856',3)
 text('NO.',-49,3,39,'#ffda77','BC')
 text(String(v.num),28,4,64,'#ffdd69','BC',80)
 for(let j=0;j<9;j++)bar(-85,6*j-24,167,1,'#a23a2755')
 c.restore()
}
function menuDrawing(meal,x,y,s=1){
 local(x,y,s)
 if(meal===0){
  oval(0,10,69,20,'#f9d584',ink,4)
  for(let i=-1;i<=1;i++){
   local(i*26,0,1,.29+i*.21)
   line('M-3 48L4-39',ink,7);line('M-3 48L4-39',light,3)
   for(let j=-1;j<=1;j++){
    local(0,j*17-7,1,.27*j)
    path('M-11-8L5-10L15-3L9 11L-10 8Z',j?'#853617':'#da6421',ink,3)
    line('M-4-5L6-3',light,3);c.restore()
   }
   c.restore()
  }
 }else if(meal===1){
  path('M-61-8Q-49 54 9 43Q53 41 63-8Z','#72a598',ink,4)
  oval(0,-9,62,20,'#f6aa32',ink,4)
  for(const [x,y] of [[-23,-16],[4,-23],[26,-9],[1,-2]]){
   oval(x,y,15,14,'#cc8862',ink,3);oval(x-3,y-4,6,4,light,null)
  }
  line('M-42 21Q2 41 50 18',cream,4)
 }else{
  oval(0,32,68,16,'#fff4d1')
  oval(43,2,23,19,'#f6d291',ink,5);oval(46,2,11,8,'#995e43')
  path('M-49-15L-39 26Q-1 47 35 26L43-15Z','#349694',ink,4)
  oval(-3,-15,46,14,cream,ink,4);oval(-3,-13,38,9,'#472012')
  line('M-7-29Q8-34-6-50M13-27Q22-38 14-45','#924c2d',3)
  line('M-29 3L-26 20',cream,6)
 }
 c.restore()
}
function bill(kind,x,r,paid){
 local(x,278,1,r)
 path('M-97-164L105-159L119 190L-96 192Z','#170b0c91',null)
 path('M-103-171L101-171L108 171L98 166L85 173L73 168L59 174L41 166L22 171L7 164L-16 170L-31 165L-48 173L-67 167L-77 171L-99 167Z',gradient(0,-168,-6,172,['#e1ab63','#fff6d4','#ffe2a4','#fdd085']),ink,4)
 line('M-92-145H91V151H-89ZM-90-79H92M-89 15H91M-90-83H92','#85482d',1.8)
 for(let i=0;i<8;i++)oval(-82+i*23,-158,4,4,'#975229',null)
 text(orders[kind].toUpperCase(),0,-109,53,ink,'BC',168)
 menuDrawing(kind,0,-30,.82)
 text(portions[kind],0,128,28,'#69402c','Barlow',165)
 line('M-77 55H77M-77 74H23M37 74H76','#b28b5e',2)
 if(paid)seal(0,61,.96)
 c.restore()
}
function stamp(x,y,s=1,r=0){
 local(x,y,s,r)
 const wood=gradient(-47,-30,40,-51,['#4b190d','#b04415','#e5762d','#ffd470','#cc5f17','#5b170e','#2b0b0d'])
 path('M-29-41Q-2-78-24-108C-60-135-39-179-1-179C38-179 55-135 21-108Q2-76 32-41Z',wood,ink,6)
 line('M-24-113Q-4-99 20-112M-23-107Q1-97 20-105M-20-57Q0-48 18-57','#55220e',3)
 path('M-75-40Q0-70 74-38L75-10Q0 8-74-9Z',wood,ink,5)
 path('M-75-16Q-1-6 75-16L75-1Q0 12-75-1Z','#c42814',ink,5)
 line('M-63-7Q-37-3-15-4','#ff8754',3)
 line('M-69-36Q-1-14 72-37M-65-34V-20','#59170d',3.5)
 line('M-26-149Q-25-167-5-166M-60-41Q-36-50-23-47',light,5)
 c.restore()
}
// Independent thumb and curled fingers follow the grip. A two-part cuff
// pivots around the same point used by the tap test in dossier.js.
function forearm(x,y,angle,s,band,bend=0){
 local(x,y,s,angle)
 const cloth=gradient(0,-90,0,100,['#fff3c2','#ffda71','#f1a732','#a75d19','#733315'])
 path('M-50-48L308-62L473-45L505 79L308 54L-50 48Z',gradient(0,-54,0,52,['#ffca77',skin,'#df6a31',shadow]),ink,6)
 local(169,0,1,bend)
 path('M-66-82L-25-95L8-84L55-94Q194-119 383-91L578-121L593 130L68 89L38 99L6 78L-27 86L-65 76Q-93 1-66-82Z',cloth,ink,6)
 line('M-26-89Q-48-9-20 84M-12-88Q-29-15-7 75M44-87L2-27L58-60M90 69L18 31L69 92M48-62L312-78','#5d260d',4)
 line('M-54-60L-54-5M102-70L265-86',cream,6)
 c.restore()
 token(band,0,1,.94,.05*Math.cos(bend*18))
 c.restore()
}
function grab(p,scale=1,angle=0,offsetX=0,offsetY=0){
 const open=1-step(p.d,-.77,-.43)+step(p.d,.96,1.35)*(p.carry?0:1)
 local(p.gripX+offsetX,p.gripY+offsetY,scale,angle)
 forearm(122,22,0,1,p.v.band,.12*Math.cos(p.t*3.1))
 path('M85-29Q46-69-3-65L-69-46Q-95-5-64 23L-26 58Q22 88 89 63Z',gradient(-8,-50,24,68,['#ffd18b',skin,'#bc5029']),ink,5)
 line('M75 53Q44 39 31 8M-16-31L-35 20',shadow,3)
 for(let i=3;i>=0;i--){
  local(8+i,42-i*26,1-i*.046,-.09-i*.021+(i-1.5)*open*.115)
  const stretch=1+.45*open
  c.scale(stretch,1)
  path('M17-11L-50-15Q-78-17-77 4Q-75 18-58 16L-5 18Q12 18 20 13',gradient(0,-13,0,15,['#ffca80',skin,'#be4b21']),ink,4)
  line('M-57-6L-40-6M-24-10L-23-5M-27 6L-25 11','#8c351c',2.2)
  c.restore()
 }
 local(43,-34,1,open*.24)
 path('M23 29C12-15-14-41-41-39L-79-32C-108-31-100-3-75 0L-45 1Q-32 29-10 34',gradient(-45,-32,-71,36,['#ffcb81','#f39951','#d8692c']),ink,4.5)
 path('M-83-27Q-99-17-83-10L-66-11L-67-27Z','#ffcd9d','#742715',2)
 line('M-50-30L-44-23M-34-12L-29-7',shadow,2.2)
 c.restore();c.restore()
}
function tea(x,y,r,t){
 local(x,y,1,r)
 oval(40,-52,27,30,'#f4ad58',ink,4);oval(44,-52,13,18,'#6f2920')
 path('M-44-95L-34-4Q0 9 33-4L44-95Z','#9b3c0d',ink,6)
 oval(0,-94,44,12,'#ffcb6e',ink,5);oval(0,-91,36,7,'#612406',null)
 line('M-34-78L-28-19M-19-76L-17-48M26-72L24-52','#ffeab0',5)
 for(let i=0;i<2;i++){
  local(13-30*i+Math.sin(t*3+i)*6,-110)
  line('M1 0Q15-12 1-29T-4-52','#fff9bc91',4);c.restore()
 }
 c.restore()
}
function candy(x,y){
 local(x,y,.95,-.24)
 path('M-28-8L-64-27L-56-12L-67-5L-57 5L-67 23L-25 10M28-8L66-25L58-12L69-5L58 7L65 23L26 9','#ed391a',ink,4)
 oval(0,0,38,26,'#db1710',ink,4)
 line('M-17-21Q-4-8-14 22M4-22Q20-6 7 24',cream,7)
 c.restore()
}
function tissue(x,y){
 local(x,y,1,-.12)
 path('M-60 14Q-24-5-37-63L-15-96L43-78Q21-20 63 7L14 22L-17 12Z',cream,ink,4)
 line('M-25-60L-4-82L15-76M3-28L-5-42M7-36L12-53','#bc8d58',3);c.restore()
}
function impact(p,x,y,s,reduce){
 const v=1-step(p.d,.19,.65)
 if(p.d<0||v<=0)return
 const label=['SRET!','TING!','KRES!','JLEB!'][p.v.action]
 local(x,y,s*(reduce?1:.69+step(p.d,0,.08)*.35),-.17)
 c.globalAlpha*=v
 if(p.v.action===3){
  path('M-96-21L-46-30L-70-64L-16-34L-14-61L18-39L58-64L51-25L105-20L73-4L98 26L56 23L70 57L5 33L-37 52L-32 29L-106 37L-72 4Z','#e1391a',ink,6)
 }
 text(label,0,4,65,p.v.action===3?'#ffe44b':cream,'Bangers',161,9)
 c.restore()
}
function cash(world,p,reduce){
 scenery(0,2)
 queue(p.v,147,140,.94)
 const {v,gripX,gripY,actionX,actionY,t,d}=p
 const stamping=v.action===3
 const inAir=stamping&&p.travel>0
 const yy=stamping?actionY:357,xx=stamping?actionX:462
 const pressed=stamping?p.press:0
 oval(xx,363+pressed*25,93-p.travel*32,15,'#260918a6',null)
 for(let i=0;i<3;i++){
  local(slipX(i),399,1,(i-1)*.07)
  path('M-62-43L61-43L72 51L-71 54Z','#441712',null)
  path('M-60-44L59-46L69 46L-67 48Z','#ffda8a',ink,3)
  line('M-52-12H52M-49-18H50M-49 0H49','#c99654',2)
  text(orders[world.columns[i]].toUpperCase(),0,27,26,'#803514')
  if(i===world.receipt&&p.wet){c.save();c.scale(1,.48);seal(1,-18,.62);c.restore()}
  c.restore()
 }
 local(93,413,.94,-.08)
 path('M-83-44L25-54L77-37L81 30L-42 46L-81 25Z','#27838b',ink,4)
 path('M-83-44L-37-26L77-37L26-54Z','#86d9cf',ink,4)
 line('M-36-26L-42 42M-45-41L27-44',ink,6)
 text('TISU',18,7,34,cream,'BC')
 c.restore()
 const gone=kind=>world.visits.some(a=>a.action===kind&&t>a.at+1.96)
 if(v.action===0&&d>-.71&&d<=1.96){
  local(d<1?actionX:gripX,d<1?actionY:gripY+64,1,-p.lift*.38)
  c.save();c.scale(p.lift,p.lift)
  path('M-51-30L-86-115L-66-154L-43-129L-17-143L17-112L6-47Z',cream,ink,4)
  line('M-66-112L-35-61M-17-112L-6-78','#ae7948',3)
  c.restore()
  tissue(0,0);c.restore()
 }else if(!gone(0))tissue(107,372)
 if(v.action===1)tea(actionX,actionY,-p.effect*.12,reduce?0:t)
 else tea(806,372,0,reduce?0:t)
 local(909,377,.74)
 path('M-59-33L-44 5Q0 33 43 5L58-33Z','#238c8c',ink,5)
 oval(0,-34,59,16,'#a1d5bc',ink,4);c.restore()
 stamp(xx,yy,1,inAir&&pressed===0?-.067*Math.sin(p.travel*Math.PI):0)
 if(p.handOn>0)grab(p)
 if(v.action===2&&d>=-.71&&d<=1.96)candy(gripX-34,gripY+46)
 else if(!gone(2))candy(900,334)
 impact(p,v.action===1?543:v.action===0?495:v.action===3?193:561,v.action===0?140:v.action===3?230:186,.88,reduce)
}
function bills(world,p,reduce){
 scenery(1,2)
 world.columns.forEach((dish,i)=>bill(dish,receiptX(i),[.069,-.04,-.084][i],i===world.receipt&&p.wet))
 const {v,d}=p
 queue(v,100,101,.72)
 const stampAt=v.action===3?step(d,-.79,-.13)*(1-step(d,.14,.54)):0
 const x=mix(445,receiptX(world.receipt),stampAt),y=68+271*stampAt
 const s=.72+.18*stampAt+.14*Math.sin(stampAt*Math.PI)-.09*p.press
 oval(x+16,y+19+14*(1-p.press),88*s,38*s,'#2408128a',null)
 local(x,y,s,-.14)
 oval(0,0,96,49,'#b4190a',ink,6);oval(0,-4,94,41,'#bc5d1f',ink,5)
 oval(0,-6,47,33,'#e68529',ink,5)
 oval(0,-11,36,27,'#80300d')
 line('M-21-28L5-34',light,6);c.restore()
 if(v.action===3&&p.handOn>0){
  const xh=mix(1085,x,p.handOn),yh=mix(-145,y-25,p.handOn)
  grab(p,.9,-.53,xh-p.gripX,yh-p.gripY)
 }else if(p.handOn>0){
  local(v.action===0?0:960,258,1,v.action===0?.04:-.04)
  oval(0,0,55*p.handOn,110,'#3510138a',null)
  c.restore()
 }
 impact(p,world.receipt===2?566:699,135,.78,reduce)
}
function accessory(x,y,look,dist=1){
 if(look==='classic')return
 local(x,y,dist)
 if(look==='festival'){
  path('M-23-9L48-11L42 29L-24 30Z',cream,ink,4)
  path('M-23-9L48-11L47 9L-23 11Z','#fa361e',null)
  line('M-24-6L-23 28',ink,3)
 }else{
  for(let i=0;i<8;i++){
   oval(19,0,15,9,i%2?'#fe5419':'#ffcf31',ink,2)
   c.rotate(Math.PI/4)
  }
  oval(0,0,13,13,'#711f19')
 }
 c.restore()
}
// The art is cut into separate plates at the collar. Pivots overlap there
// so a glance, nod and recoil can lead the movement of the shoulders.
function human(atlas,id,x,y,height,turn,expression,t,look,talk=false,reduce=false){
 const sx=id*512,sy=expression?512:0
 const f=height/500
 local(x,y,f,turn*.47)
 c.translate(-256,-500)
 c.drawImage(atlas,sx,sy+342,512,161,0,342,512,161)
 const nod=reduce?0:(talk?3.3*Math.sin(t*15):1.2*Math.sin(t*3.5))
 local(247,351+nod,1,turn*.53)
 c.drawImage(atlas,sx,sy,512,370,-247,-351,512,370)
 c.translate(-247,-351)
 // Eyelid movement and the edge of a jaw during an answer.
 const blink=reduce?0:clamp(1-Math.abs((t+id*.43)%3.91-.87)*20)
 if(blink>.06&&!expression){
  const eyes=[[[256,202,32],[354,190,21]],[[251,192,27],[342,187,20]],[[275,176,30],[362,177,20]]][id]
  for(const [xx,yy,w] of eyes){
   local(xx,yy,1,-.045)
   oval(0,0,w,17*blink,'#ef9250',null)
   line('M-'+w+' 0Q0 5 '+w+' -2',ink,3.2);c.restore()
  }
 }
 if(talk&&!expression&&!reduce){
  const [mx,my,wide]=[[338,277,19],[303,264,32],[337,252,22]][id]
  local(mx,my,1,-.13)
  const openness=clamp(Math.sin(t*13.4)+.25*Math.sin(t*21.4))
  if(openness>.05)oval(0,0,wide*openness,7*openness,'#471413',ink,2.3)
  c.restore()
 }
 if(expression&&!reduce){
  local(id===0?173:219,203+t%1*28,.92,-.18)
  path('M0-16Q-17 12 0 13Q15 13 0-16Z','#92e0e6',ink,2);line('M-2 1L0-4',cream,2);c.restore()
 }
 c.restore()
 accessory(136,449,look,1.05)
 c.restore()
}
function street(world,p,atlas,look,reduce){
 scenery(2,2)
 const {v,t,d}=p
 rain(c,reduce?0:t,960,540,76)
 const sw=reduce?0:Math.sin(t*11.3)*p.walk
 const x=p.face[0]-23,y=p.face[1]+259
 if(x>-300&&x<1250){
  const turn=reduce?0:(.036*sw+.08*Math.sin(2.5*d)*p.handOn+.086*p.press)
  oval(x,510,240,24,'#210f13a8',null)
  human(atlas,v.person,x,y,459,turn,false,t,look,false,reduce)
  // Shoulder rotates forward first. The hand vanishes behind the sill.
  const reach=p.handOn
  local(x+124,y-85+21*p.press,1,-.1-.78*reach+.042*sw)
  path('M-28-5Q13-49 62-13Q104 7 105 61L102 164L-11 155L-22 63',gradient(-19,0,89,44,['#fca439','#ffe59e','#dc8232','#77331a']),ink,5)
  line('M-8 32L40 58L3 53M6 86L91 73M-2 96L97 86','#703213',4)
  line('M58 5L77 29',light,5)
  c.restore()
  if(reach>0){
   const ax=x+184+60*reach
   const ay=y+105-147*reach+32*p.press
   local(ax,ay,.62,-.5)
   path('M-46 6L34-57L82-31L24 92L-55 61Z',skin,ink,5)
   token(v.band,19,2,.82,.29)
   path('M-40 11Q-87 26-82 77L-58 138L28 161L27 55Q5 25-40 11Z',skin,ink,4)
   line('M-58 50L-43 72M-20 49L-9 94',shadow,3)
   c.restore()
  }
 }
 // Table edge in front of the approaching witness.
 path('M-9 482L970 474L966 551L-7 549Z',gradient(0,479,0,540,['#ffbb62','#964024','#230d12']),ink,6)
 line('M-4 495L960 488M112 506L738 504M221 532L901 524','#4a2119',4)
 queue(v,148,148,1.01)
 impact(p,736,206,.78,reduce)
}

function palm(g,item,topic,reduce){
 const {wx,wy,t,jolt,raises}=g
 const angle=1.91+(reduce?0:.047*Math.sin(t*4.7)-jolt*.24)
 const curl=raises?.21+.68*step(t,.32,.86):topic==='bon'?.35:.09
 local(wx,wy,1,angle)
 // Sleeve comes up from below the table. Pin stays on the moving wrist.
 forearm(0,0,0,1.12,item.band,.24)
 path('M-29-50Q-94-73-123-53L-151-30L-145 40Q-123 78-38 57Z',gradient(-131,-48,-63,53,['#ffe7a1',skin,'#bd4727']),ink,5)
 for(let i=0;i<4;i++){
  const fingerCurl=topic==='bon'&&i===0?0:curl
  const s=[1,1.08,.94,.73][i]
  local(-117,-42+i*29,s,(1.58-i)*.21*(1-fingerCurl)+.04*jolt)
  path('M10-17L-55-14Q-74-12-67 9L-56 15L9 16',gradient(0,-17,-4,13,['#ffcf88',skin,'#d9672e']),ink,4)
  local(-56,1,1,-.09+fingerCurl*.67)
  c.scale(1-.66*fingerCurl,1)
  path('M12-14L-49-13C-77-8-66 17-49 16L8 14',gradient(1,-12,0,14,['#ffc178',skin,'#bc5128']),ink,3.5)
  line('M-44-5L-30-5M-13 0L-14 9M-3-9L-2-1','#8a3019',2.3)
  c.restore();c.restore()
 }
 local(-73,-40,1,.64-.76*curl)
 path('M9-12Q-22-47-41-38L-79-18Q-98-3-77 8L-46 1L-9 29','#f58a44',ink,4)
 line('M-70-11L-55-20M-30-25L-25-15',light,4)
 c.restore()
 // Keep the emblem upright when the actor presents it for examination.
 token(item.band,0,0,1.16,-angle+.075)
 c.restore()
 if(topic==='wrist'){
  local(wx,wy,1,0)
  line('M-100-47L-112-94L-76-98M100 47L112 94L76 98',ink,10)
  line('M-100-47L-112-94L-76-98M100 47L112 94L76 98','#ffdf46',5)
  c.restore()
 }
}
function interview(world,who,topic,elapsed,atlas,look,reduce){
 const g=gesture(who,topic,elapsed,reduce)
 const {idle,jolt,t,amount}=g
 const v=incident(world,who)
 scenery(3,2)
 local(869,92,.88,reduce?0:t*4)
 for(let i=0;i<3;i++){
  path('M0 4Q40-53 70-15Q68 17 5 3Z','#ffb53f70',null)
  c.rotate(Math.PI*2/3)
 }
 oval(0,0,13,13,'#fce089',ink,3)
 c.restore()
 const alarm=topic==='exposed'&&amount>.12||topic==='bon'&&t>.14&&t<.76
 if(alarm){
  local(394,212,1.27)
  for(let i=0;i<19;i++){
   path('M161-4L412-19L413 1Z','#ffe8777b',null)
   c.rotate(.331)
  }
  c.restore()
 }
 const talk=topic!=='idle'&&t<2.27
 const faceX=357+19*g.lean+18*jolt+(g.raises?-77:0)*amount
 human(atlas,who,faceX,505-17*jolt+idle*3,490+4*amount+11*jolt,g.lean*.071+.15*jolt+idle*.013,alarm,t,look,talk,reduce)
 if(!g.raises&&topic==='exposed'){
  local(718,212,.89,-.12);text('?!',0,4,146,'#ffd02b','Bangers',180,13);c.restore()
 }
 if(topic!=='idle'&&topic!=='exposed')palm(g,v,topic,reduce)
 if(g.raises&&amount>.95&&!reduce)star(g.wx+48,g.wy-61,13*Math.pow(clamp(Math.cos((t-.75)*3.1)),8),t)
 if(!g.raises&&topic!=='exposed'){
  local(734,350,1,-.067)
  path('M-115-34L99-41L115 35L-119 39Z',cream,ink,5)
  text(people[who].toUpperCase(),0,4,59,ink,'Bangers',182)
  c.restore()
 }
 path('M-8 499L973 496L971 552L-6 550Z',gradient(0,498,0,540,['#dc8338','#5b271d','#290f10']),ink,5)
 line('M5 511L927 505M94 527L452 522M461 530L856 529','#331619',4)
}
export function dressing(ctx,kit,look,cam,t,reduce=false){
 if(look==='classic')return
 bind(ctx,kit)
 // An accessory hangs from the beam, never in front of an inspection.
 if(look==='festival'){
  for(let i=0;i<5;i++){
   local(621+50*i,i%2?14:9,.94,reduce?0:.09*Math.sin(4*t+i*.84))
   path('M-19-18L21-17L15 38L-2 55L-21 42Z','#fff2d5',ink,3)
   path('M-19-18L21-17L18 15L-20 13Z','#ee2d1a',null)
   c.restore()
  }
  local(869,99,.69,reduce?0:.065*Math.sin(3*t))
  line('M0-172V96',ink,8)
  line('M0-165V99','#ffa621',3)
  oval(0,0,56,63,'#bf1d0b',ink,5)
  oval(0,0,31,62,'#ff4219','#6a1e0b',3)
  line('M-11-48Q-29-4-10 38M-23-60H24M-21 60H21','#ffcd49',8)
  c.restore()
 }else{
  local(861,96,.79,reduce?0:.19*Math.cos(t*2.3))
  line('M0-171V-57',ink,4)
  path('M-61-12L0-68L61-12L0 76Z','#ffb927',ink,5)
  path('M-61-12L0-68V76ZM0-10H58L0 76Z','#e54c25',ink,3)
  line('M-61-10H62M0-68L0 76Q39 89-4 116T15 154','#703119',3.4)
  line('M-36-15L-8-40M11 24L22 10',cream,5)
  c.restore()
 }
}
// Physical cutouts on the corkboard depict only the selected hypothesis.
// A blank card contains no frame or hint derived from the real incident.
export function artifact(ctx,kit,world,atlas,kind,value){
 bind(ctx,kit)
 c.save();c.translate(112,70);c.lineCap='round';c.lineJoin='round'
 if(value===-1){
  const shapes=[
   'M-4-47V-23M-4-4L-26 19M-46 0A46 46 0 1 0 46 0A46 46 0 1 0-46 0',
   'M-16 13C-56-61 54-61 16 13L46 31L47 42H-46L-44 31Z',
   'M-60-39H60V26H29L2 47L5 26H-60ZM-38-15H36M-38 4H14',
   'M-39-47H39V43L20 35L0 43L-20 36L-39 43ZM-23-28H23M-23-9H23M-23 12H-2'
  ]
  line(shapes[kind],'#8c663d',6)
 }else if(kind===0){
  queue(world.visits[value],0,0,1)
 }else if(kind===1){
  path('M-68-65H68V67H-68Z','#fff6d7',ink,5)
  bar(-60,-58,120,116,'#b3daca')
  c.drawImage(atlas,value*512,0,512,500,-60,-58,120,116)
 }else if(kind===2){
  if(value===0)tissue(0,39)
  else if(value===1)tea(-9,60,.04,0)
  else {local(0,0,1.48);candy(0,0);c.restore()}
 }else menuDrawing(value,0,0,1.26)
 c.restore()
}
export function archive(ctx,kit,world,atlas,look,cam,t,reduce,hearing){
 bind(ctx,kit)
 if(cam===3){
  const {who,topic,elapsed}=hearing||{who:world.fake.person,topic:t>=3?'exposed':'tested',elapsed:t>=3?t-3:t}
  interview(world,who,topic,elapsed,atlas,look,reduce)
 }else{
  const p=actionPose(world,t)
  if(cam===0)cash(world,p,reduce)
  else if(cam===1)bills(world,p,reduce)
  else street(world,p,atlas,look,reduce)
 }
}
