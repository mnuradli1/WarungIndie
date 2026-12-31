import {endAt,tile,goal,room} from './door.mjs'
import {clamp,pi,tau} from './gang.mjs'
const {sin,cos,abs,atan2,hypot}=Math
const {left,right,top,bottom,leftPost,rightPost,sill}=room
const ink='#201830',gold='#ffd32a',mint='#34efca',paper='#fff9df',lineGreen='#10524b'

// The room is a cutaway. Lit floor, collision edges and the threshold share
// world coordinates, while the roof and adjacent rooms stay in shadow.
export function roomBase(c,P){
 const {enter,exit,box,line,oval,path,text,plant,face}=P
 let seed=228
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function cart(x,y,a=0,factor=1,flip=false){
   enter(x,y,a,factor)
   box(-34,-22,79,65,'#17132974',3)
   box(-39,-29,78,59,'#a66a34',3,ink,2.8)
   box(-39,-33,78,57,'#e6a454',3,ink,2.4)
   line([-36,0,35,0],ink,2)
   box(-6,-33,12,57,'#ffe3a6b0')
   line([-36,-28,-36,-31,33,-31],'#ffcf7c',2)
   for(let i=0;i<4;i++)line([20+i*4,13,20+i*4,20],ink,1.8)
   enter(-20,-14)
   if(flip)c.scale(-1,1)
   text('KOS',0,0,14,'#774222')
   exit()
   exit()
 }
 function wall(x,y,w,h){
   box(x+3,y+6,w+2,h+3,'#17152b6e',3)
   box(x,y,w,h,'#2c4055',3,ink,3)
   box(x+2,y+2,w-4,h-8,'#317477',2,ink,1)
   line([x+3,y+5,x+w-4,y+5],'#79c7ab',2)
   for(let u=x+10;u<=x+w-12;u+=38){
     line([u,y+9,u+12,y+9],'#26555e',1.3)
     if(h>21)oval(u,y+h-10,1.1,1.1,'#8fc49d')
   }
 }
 function post(x){
   box(x-5,-4,11,41,'#5b2534',1,ink,2.2)
   box(x-5,-6,11,34,'#e07939',1,ink,2)
   box(x-3,-4,3,30,'#ffca5b')
   for(let i=0;i<3;i++)line([x-3,i*10+3,x+3,i*10-1],ink,3)
 }
 function grid(y0,y1,size,hues,detail){
   c.save()
   c.beginPath();c.rect(left,y0,right-left,y1-y0);c.clip()
   box(left,y0,right-left,y1-y0,detail?'#778d72':'#91614b')
   for(let y=y0;y<y1;y+=size)for(let x=left;x<right;x+=size){
     box(x+.7,y+.7,size-1.4,size-1.4,hues[Math.floor(rand()*hues.length)],1.5)
     line([x+2,y+size-3,x+2,y+2,x+size-3,y+2],'#fff9d381',1.3)
     if(detail){
       enter(x,y,pi/4)
       box(-4,-4,8,8,'#568f86',.7,'#356662',.85)
       exit()
     }
     if(rand()<.44)line([x+4,y+6,x+13,y+5],'#66403537',1)
     if(rand()<.32)line([x+4,y+size-7,x+13,y+size-9,x+11,y+size-6,x+22,y+size-5],'#55432946',.8)
   }
   for(let k=0;k<740;k++)oval(rand()*310+left,y0+rand()*(y1-y0),rand()*1.1,rand()*.86,'#3e2b3023')
   exit()
 }
 // Shaded neighbouring verandas. Slatted timber and parcel tape break the tile repeat.
 for(let sign of [-1,1]){
   enter(sign<0?left:right,0)
   if(sign<0)c.scale(-1,1)
   box(0,-282,225,606,'#1c2941',4,ink,3)
   for(let j=0;j<14;j++){
     const x=2+j*15
     box(x,-266,14.6,574,j%3===0?'#875043':'#9d664e',1,'#452b35',1)
     for(let k=0;k<6;k++){
       const y=(k-3)*96+rand()*50
       line([x+4,y,x+5,y+39,x+2,y+54],'#4c303960',1)
       line([x,y,x+14,y],'#3a2639',1.4)
       oval(x+4,y+6,1.2,1.2,'#e9aa6b')
     }
   }
   wall(201,-273,19,589)
   wall(16,-234,204,26)
   wall(14,8,196,21)
   wall(13,223,205,25)
   for(let u=0;u<11;u++){
     line([73+u*12,-209,64+u*12,-139],'#14152d46',7)
   }
   box(28,-58,39,122,'#a87746',2,ink,2)
   for(let n of [-37,-7,23]){
     box(37,n,24,26,'#663039',3,ink,2)
     box(32,n-4,30,26,'#b33f3b',3,ink,1.4)
     line([35,n,60,n],'#ef7250',2)
     plant(48,n+6,.76)
   }
   cart(80,86,-.14,1,sign<0)
   cart(154,118,.06,.85,sign<0)
   cart(111,157,-.06,.95,sign<0)
   plant(137,-162,2.3);plant(78,-132,1.4);plant(164,-89,1.35)
   plant(43,205,1.2)
   exit()
 }
 box(-1500,-1500,3000,3000,'#0a142c66')
 grid(top,0,32,['#bddab6','#b1d5ae','#c0dcb7','#bdddbb'],true)
 grid(0,bottom,38,['#ebbc82','#f2c88e','#f5d19c','#eec68c'],false)
 // Sun through the grille above the door.
 path([left,-220,-39,-220,-135,-3,left,-3],'#fff7c33d')
 for(let j=0;j<5;j++)path([right-42+j*8,30,right-37+j*8,30,right-105+j*8,145,right-110+j*8,145],'#45274714')
 line([left+4,33,right-4,33],'#4824373d',9)
 wall(left-28,top-19,28,bottom-top+36);wall(right,top-19,28,bottom-top+36)
 wall(left-31,top-36,right-left+62,36)
 wall(left-31,bottom,right-left+62,32)
 // Woven rug and the two inlaid resting spots.
 enter(17,-172)
 for(let i=-43;i<=43;i+=4)line([-121,i,120,i],'#f9dda4',2.3)
 box(-115,-46,230,92,'#256159',5,ink,2)
 box(-111,-42,222,84,null,4,'#cbe593',1.5)
 box(-101,-33,202,66,'#438781',2,'#cbe593',1.4)
 for(let i=-9;i<=9;i++){
   for(let j of [-37,37]){
     enter(i*11,j,pi/4);box(-2.5,-2.5,5,5,i%2?gold:'#9dd192',.4);exit()
   }
 }
 for(let i=-3;i<=3;i++){
   enter(i*28,0,pi/4);box(-10,-10,20,20,null,2,'#96cb9f70',1.5);exit()
 }
 exit()
 // Plywood threshold, contrasting poles and room-number sign.
 box(leftPost,0,rightPost-leftPost,sill,'#965536',1,ink,1.8)
 for(let i=0;i<3;i++){
   box(leftPost+2,1+i*9,rightPost-leftPost-4,8,i===1?'#f4c570':'#dd9950',1,ink,.6)
   line([leftPost+10+i*5,i*9+3,rightPost-34,i*9+3],'#ffda8e',1.4)
 }
 wall(left-16,0,leftPost-left+16,sill)
 wall(rightPost,0,right-rightPost+12,sill)
 post(leftPost-3);post(rightPost+3)
 enter(79,11,-.04)
 box(-52,-15,104,36,ink,6)
 box(-52,-18,104,35,gold,6,ink,2.6)
 text('KOS NO. 11',0,1,20)
 for(let d of [-44,44])oval(d,0,2.4,2.5,ink)
 exit()
 for(let i of [0,1]){
   enter(98+i*17,64+i*6,.2+i*.08)
   oval(3,3,7,15,'#2f1e3352')
   box(-7,-15,14,30,'#ea5038',7,ink,1.5)
   line([-5,2,0,-5,5,2],ink,2.2)
   line([-4,3,0,-3,4,3],paper,1)
   exit()
 }
 // A tiny framed family portrait is mounted above the bed.
 enter(-2,top-17,.03)
 box(-27,-19,54,41,'#b76e3d',4,ink,2)
 box(-23,-16,46,33,'#fef0b4',2,ink,1.4)
 face(2,false,0,0,37)
 exit()
}
export function roomMarks(c,P,g,t,calm){
 const {enter,exit,box,oval,line,path,text}=P
 const planted=!!g.pivot,finished=g.phase==='done',move=calm?0:sin(t*4)
 // An inlaid U in the approach lane. Keep the path visible between the carriers.
 const lead=endAt(g,sin(g.a)>0?-1:1)
 if(!planted){
   c.save()
   c.setLineDash([10,6])
   box(tile.x-38,-124,76,346,null,8,'#fff4c1a3',4)
   c.setLineDash([])
   const off=lead.x-tile.x
   for(let y of [-101,-53,43,94,148,201]){
      enter(tile.x,y+move)
      path([-12,4,0,-8,12,4,12,10,0,-1,-12,10],abs(off)>20?paper:mint,lineGreen,1.7)
      exit()
   }
   if(!g.entry&&abs(off)>18){
     const x=clamp(lead.x,tile.x-48,tile.x+95)
     const sign=x>tile.x?1:-1
     enter(tile.x,108,sign===1?0:pi)
     path([18,-5,0,-5,0,-13,-17,0,0,13,0,5,18,5],gold,ink,2.3)
     exit()
   }
   exit()
 }
 function pad(p,number,color,active){
    enter(p.x,p.y)
    if(active)oval(0,0,32+move,32+move,'#fff6b040',paper,2)
    box(-21,-21,42,42,'#184440',10,ink,2.2)
    box(-19,-19,38,38,color,8,ink,1.6)
    text(number,0,2,28,ink,null,0,'Tebal')
    exit()
 }
 pad(tile,'1',mint,!planted);pad(goal,'2',gold,planted)
 if(!planted){
   text('POROS',tile.x,-135,15,paper,ink,3)
   text('UJUNG LAIN',goal.x,-135,14,paper,ink,3)
 }
 if(!finished){
    const free=endAt(g,g.pivot?-g.pivot:-1)
    const a=clamp(atan2(free.y-tile.y,free.x-tile.x),0,pi/2)
    c.save()
    c.globalAlpha=planted?1:.4
    c.beginPath();c.arc(tile.x,tile.y,162,.22,planted?Math.max(.22,a-.15):1.54)
    c.setLineDash([8,7]);c.lineWidth=4;c.strokeStyle=planted?'#602f1c':'#554b4a';c.stroke()
    c.setLineDash([])
    for(let i=0;i<3;i++){
       let j=.45+i*.37
       if(planted&&j>a-.07)continue
       enter(tile.x+162*cos(j),tile.y+162*sin(j),j-pi/2)
       path([-7,-10,5,0,-7,10,1,10,13,0,1,-10],gold,ink,1.7)
       exit()
    }
    exit()
 }
}
