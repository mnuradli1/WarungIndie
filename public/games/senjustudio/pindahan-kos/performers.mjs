import {product,costume} from './angkut.mjs'
import {ARM} from './contact.mjs'
import {clamp,pi,tau,catPerch,turns} from './gang.mjs'
const {sin,cos,atan2,max,min,abs,hypot,sqrt}=Math
const ink='#201727',paper='#fffbea',red='#ff5438',sun='#ffcf22',mint='#4aeada'
const rigs=[]
export function resetRig(){rigs.length=0}
function pose(h,x,y,n,dt,bob,body,calm){
 if(!rigs[n])rigs[n]={x,y,leanX:0,leanY:0,step:0,toes:[{},{}],tilt:0}
 const rig=rigs[n],velocity=hypot(h.vx,h.vy)
 const t=1-Math.exp(-dt*16),move=min(1,velocity/88)
 const ux=velocity>2?h.vx/velocity:0,uy=velocity>2?h.vy/velocity:0
 const pace=h.step*1.62+pi*n
 const lift=(calm?.7:1)*move
 rig.leanX+=((h.x*3.9-ux*1.3*move)-rig.leanX)*t
 rig.leanY+=((h.y*3.1+body-uy*move)-rig.leanY)*t
 rig.tilt+=((h.x*.15+sin(pace)*.075*lift)-rig.tilt)*t
 rig.x=x+rig.leanX;rig.y=y+rig.leanY+bob+lift*1.7*cos(pace*2)
 rig.speed=move
 for(let j=0;j<2;j++){
   const toe=rig.toes[j],s=j*2-1
   const progress=((pace+pi*j)%tau)/pi
   const offset=11*s
   const tx=x+offset+ux*14*move
   const ty=y+12+uy*14*move
   if(toe.x===undefined){toe.x=toe.px=x+offset;toe.y=toe.py=y+13;toe.a=0}
   if(progress<1&&move>.05){
     if(!toe.swing){toe.swing=true;toe.px=toe.x;toe.py=toe.y}
     const eased=.5-.5*cos(progress*pi)
     toe.x=toe.px+(tx-toe.px)*eased;toe.y=toe.py+(ty-toe.py)*eased
     toe.lift=sin(progress*pi)*5*lift
   }else{
     toe.swing=false;toe.lift=0
     // During stance keep the sole planted in world space. A sharp reversal
     // can exhaust leg reach before the next swing, so cap the ankle distance.
     const dx=toe.x-x-offset,dy=toe.y-y-12,r=hypot(dx,dy)
     if(r>16){toe.x=x+offset+dx*16/r;toe.y=y+12+dy*16/r}
     if(move<.08){toe.x+=(x+offset-toe.x)*t;toe.y+=(y+13-toe.y)*t}
   }
   toe.a+=((ux*.76*move+s*.14)-toe.a)*t
 }
 return rig
}
function drawCat(c,P,g,time,scared,calm){
 const {enter,exit,oval,line,face,path,text}=P
 const u=g.cat*cos(g.a),v=g.cat*sin(g.a)
 const waiting=!g.cp
 const anticipate=waiting?g.catReady:g.crouch,flight=g.hop,landing=g.landing
 const dy=(calm?24:38)*flight
 const from=waiting?1:g.arriving?1-g.cat:0
 enter(u*38+(catPerch.x-g.x)*from,v*38-5+(catPerch.y-g.y)*from)
 oval(0,10,19-6*flight,9-3*flight,'#43062565')
 enter(0,-dy+anticipate*4+landing*3)
 const fluff=calm?0:sin(time*5)
 const swing=-26+3*fluff
 // Tail uncoils first. Forepaws push down, tuck in flight and catch the load.
 for(let n of [0,1]){
    c.beginPath();c.moveTo(-9,7);c.bezierCurveTo(swing,12,swing-6,-2,swing+1,-7+7*fluff-9*flight)
    c.lineWidth=n?5:8;c.strokeStyle=n?'#ff9327':ink;c.stroke()
 }
 line([swing,-4+5*fluff-7*flight,swing+1,-7+7*fluff-9*flight],paper,4)
 oval(-2,5,16+anticipate*1.8,11+flight*2-anticipate*3,'#eb791b',ink,1.8)
 oval(0,6,10,8,paper)
 for(let d of [-1,1]){
   let y=12+3*anticipate-4*flight
   line([d*6,3,d*(9+3*flight),y],ink,8)
   line([d*6,3,d*(9+3*flight),y],'#ffb14b',5)
   oval(d*(9+3*flight),y,6,3.9,'#fff3d7',ink,1.55)
 }
 face(2,scared||flight>.04||anticipate>.3,1,-8+fluff*.8+anticipate*3,35,-g.cat*.12)
 if(!waiting&&g.catTime<.85){
   const d=-g.catSide
   const a=g.a+(d<0?pi:0)
   enter(cos(a)*25,-7+sin(a)*24,a)
   path([-5,-4,1,-4,1,-9,12,0,1,9,1,4,-5,4],sun,ink,2)
   exit()
 }
 if(anticipate>.01)text('!',13,-26,19+anticipate*6,sun,ink,3.5)
 if(landing>.3&&!calm){
    for(let d of [-1,1])line([18*d,10,23*d,5,28*d,8],paper,2)
 }
 exit();exit()
}
export function characters(c,P,g,time,dt,endTime,scale,calm){
 const {enter,exit,box,line,oval,path,face,couch,text}=P
 const {a,w}=g,u=cos(a),v=sin(a),arm=g.arm??ARM
 const item=g.cargo,effort=item?g.effort:0
 const brace=item?g.punch:0
 const poseTime=calm?0:time
 const impact=item&&!calm?g.wobble*sin(time*35):0
 const fall=g.phase==='dropped',done=g.phase==='done',elapsed=time-endTime
 const pace=min(1,(hypot(g.vx,g.vy)+abs(w)*55)/120)
 const bounce=calm?0:sin(g.step*3.24)*pace*1.4+sin(time*3)*.68
 let lift=fall?5-(calm?0:abs(sin(elapsed*14))*Math.exp(-elapsed*5)*14):-4+bounce
 if(done&&!calm)lift-=abs(sin(time*6))*7
 if(item)lift+=impact*5+brace*2+effort*(g.kind==='kulkas'?3:1)
 const angle=a+g.roll*.033+impact*.058
 const basisX=cos(angle),basisY=sin(angle)
 enter(g.x,g.y)
 if(!item&&!g.cp&&turns[2].s-g.s<720)drawCat(c,P,g,time,false,calm)
 enter(2,9,a)
 box(-arm+9,-28,2*arm-18,61,'#3f26394a',15)
 exit()
 const sides=[]
 for(let n=0;n<2;n++){
   const sign=n*2-1,x=u*sign*arm,y=v*sign*arm
   const hand=g.hands[n],owns=g.owner===sign
   const press=owns?g.pressure:0
   const scared=fall||hand.bruise>.14||g.health<26||g.warning>1.21||item&&(g.open>1.06||abs(g.water)>.68)
   const shirt=n?mint:sun,shade=n?'#118b92':'#e38920'
   const sag=g.roll*sign*6+press*4+3*(hand.weight-1)+(fall?7:0)
     +brace*(g.kind==='kasur'?-6:4)+effort*(g.kind==='kulkas'?6:2)+impact*4
   const rig=pose(hand,g.x+x,g.y+y,n,dt,bounce,sag,calm)
   const sx=rig.x-g.x,sy=rig.y-g.y
   oval(x+3,y+9,24,17,'#2e234543')
   if(!calm&&rig.speed>.45&&g.phase==='run'){
     enter(x,y+8,atan2(hand.vy,hand.vx))
     for(let k=0;k<3;k++){
       const f=(rig.step+k/3+hand.step*.16)%1
       c.globalAlpha=(1-f)*.7
       oval(-16-21*f,10*(k-1)+4*sin(f*6),3+f*6,3+f*3,'#fff6d4','#b37d53',.8)
     }
     exit()
   }
   for(let j=0;j<2;j++){
     const toe=rig.toes[j],d=j*2-1
     const tx=toe.x-g.x,ty=toe.y-g.y-toe.lift
     const kneeX=(tx+x)*.5+d*(7+toe.lift*.26),kneeY=(ty+y)*.5+3
     const leg=[x+d*5,y,kneeX,kneeY,tx,ty]
     line(leg,ink,12);line(leg,'#e68851',8)
     enter(tx,ty,toe.a)
     oval(0,2,6.7,9,'#264368',ink,2)
     oval(0,.5,5.7,7,'#ffaa67')
     line([-4,-1,0,3,5,-2],ink,2.35)
     exit()
   }
   oval(sx,sy,17,14,n?'#804331':'#436eae',ink,2.3)
   oval(sx,sy-7,19,16,shade,ink,2.4)
   oval(sx-1,sy-9,17,13,shirt)
   line([sx-12,sy-3,sx-7,sy,sx+4,sy+1],shade,1.7)
   line([sx-12,sy-5,sx-5,sy-3],paper,1.4)
   const arms=[]
   for(let d of [-1,1]){
     // Hand targets live on the cushion. Solve the elbow independently on
     // each side so bracing, reversing and weight transfer stay connected.
     const grip=18+max(v*sign,0)*5+(item?g.fold*5-brace*3:0)
     const reach=item?arm-18:63
     const hx=basisX*sign*reach-basisY*d*grip,hy=basisY*sign*reach+basisX*d*grip+lift+4
     const ax=sx-v*d*12,ay=sy+u*d*12-6
     const dx=hx-ax,dy=hy-ay,dist=max(1,hypot(dx,dy))
     const fold=clamp(sqrt(max(0,15*15-.25*dist*dist)),3,12)
     const ex=(ax+hx)/2+d*sign*dy/dist*fold,ey=(ay+hy)/2-d*sign*dx/dist*fold+2
     line([ax,ay,ex,ey],ink,14)
     line([ax,ay,ex,ey],shirt,9.6)
     line([ax,ay-2,ex-1,ey-2],n?'#a3fff2':'#fff5a6',2)
     arms.push({ex,ey,hx,hy,d})
   }
   sides.push({sign,hand,n,sx,sy,x,y,scared,shirt,rig,arms,press})
 }
 enter(0,lift,angle)
 if(item)product(c,P,g,time,calm)
 else couch(g)
 exit()
 for(const side of sides){
   const {sign,hand,n,sx,sy,x,y,scared,shirt,rig,arms,press}=side
   for(let {ex,ey,hx,hy,d} of arms){
     line([ex,ey,hx,hy],ink,11.6);line([ex,ey,hx,hy],'#e58651',7.7)
     line([ex-1,ey-1,hx,hy-2],'#ffb571',2.7)
     enter(hx,hy,atan2(hy-ey,hx-ex))
     oval(0,0,6.4+press,6,'#ffab68',ink,1.95)
     line([3,-3,3,1,1,3],'#af4e2b',1)
     oval(.2,-d*sign*3,3.1,1.9,'#ffbf83','#763027',1)
     exit()
   }
   let headY=sy-22+press*3+(fall?7*min(1,elapsed*7):0)
   const turn=rig.tilt+sign*g.roll*.3+sign*(effort*.09+brace*.18)
   const hx=sx+hand.x*1.8+(item?hand.x*effort*2+cos(a)*sign*brace*2:0)
   face(n,scared,hx,headY,n?50:48,turn)
   costume(c,P,g.look,hx,headY,n,turn,poseTime,calm)
   if(item&&brace>.48&&!calm){
      for(let i=0;i<3;i++)line([hx+sign*(20+i*4),headY-17+i*6,hx+sign*(28+i*4),headY-23+i*6],paper,2.3)
   }
   if(scared||abs(w)>1.4||hand.weight>1.31){
      path([sx+17,headY-12,sx+23,headY-5,sx+22,headY,sx+17,headY+1,sx+16,headY-5],'#8cefff',ink,1.15)
   }
   side.headY=headY
 }
 if(!item&&g.cp)drawCat(c,P,g,time,fall||g.bump>.23,calm)
 for(let {sign,hand,n,sx,sy,x,y,headY,shirt,press} of sides){
   const stuck=g.touchLife>0&&(g.owner===sign||!fall&&g.lastTouch?.pair),planted=g.pivot===sign
   let mag=hypot(hand.x,hand.y)
   const label=g.duo||!g.started||stuck||g.door||g.assist&&n===1
   const bottom=v*sign>.58
   const labelSide=bottom&&abs(u)>.44?Math.sign(x):sign
   if(label){
      const px=bottom?sx+labelSide*(n&&!g.duo?53:41):sx+sign*u*9,py=bottom?headY-5:headY-34
      const signal=n&&!stuck&&!planted&&g.assist
      const word=planted?'POROS':n?(g.duo||signal?'Bimo':'Bimo AI'):'Udi'
      const k=clamp(1/scale,.95,1.32)
      enter(px,py,0,k)
      const wide=word.length*3.25+5+(signal?8:0)
      box(-wide,-9,wide*2,18,stuck?'#a92729':shirt,6,ink,1.9)
      text(word,signal?-8:0,1,11.7,stuck?paper:ink,null,0,'Tebal')
      if(signal){
         enter(wide-9,0)
         oval(0,0,7,7,signal.waiting?sun:paper,ink,1.2)
         if(signal.type==='turn'){
           c.scale(-signal.sign,1)
           c.beginPath();c.arc(0,0,3.7,2.97,7.36)
           c.strokeStyle=ink;c.lineWidth=1.7;c.stroke()
           path([-6,-2,-4,2,0,-1],ink)
         }else{
           c.rotate(atan2(signal.y,signal.x))
           path([-5,-1.6,0,-1.6,0,-4.4,5,0,0,4.4,0,1.6,-5,1.6],ink)
         }
         exit()
      }
      exit()
   }
   if(planted){
      oval(x,y+2,25,12,null,ink,5)
      oval(x,y+2,25,12,null,mint,2.5)
      for(let i of [-1,1])line([x+24*i,y-4,x+28*i,y+6],paper,2)
   }
   if(!planted&&mag>.1&&!fall&&!done){
     const a=atan2(hand.y,hand.x),r=32+5*mag
     // Steer the force arrow around the face and the lower carrier's tag.
     const high=sin(a)<-.44
     const edge=bottom&&label?-labelSide:abs(cos(a))>.32?Math.sign(cos(a)):abs(u)>.5?Math.sign(x):sign
     const ax=high?sx+edge*36:x+cos(a)*r,ay=high?headY+sin(a)*10:y-3+sin(a)*r
     enter(ax,ay,a,clamp(1/scale,.95,1.25))
     path([-5,-8,9,0,-5,8,-3,3,-10,3,-10,-3,-3,-3],stuck?red:shirt,ink,2)
     line([-6,-1,0,-1],paper,1.2)
     exit()
   }
 }
 exit()
 return sides
}
