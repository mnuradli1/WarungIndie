import {ARM,deepest} from './contact.mjs'
const {abs,hypot,sin,cos,max,min}=Math
export const tile={x:-64,y:-172},goal={x:tile.x+ARM*2,y:tile.y}
export const room={left:-149,right:158,top:-229,bottom:279,lintel:0,sill:28,leftPost:-119,rightPost:1}
const {left,right,top,bottom,lintel,sill,leftPost,rightPost}=room
export const jambs=[
 {x0:-900,y0:-900,x1:left,y1:900},
 {x0:right,y0:-900,x1:900,y1:900},
 {x0:left,y0:-900,x1:right,y1:top},
 {x0:left,y0:bottom,x1:right,y1:900},
 {x0:left,y0:lintel,x1:leftPost,y1:sill,jamb:true},
 {x0:rightPost,y0:lintel,x1:right,y1:sill,jamb:true}
]
export function doorStart(g){
 Object.assign(g,{x:-10,y:139,a:-Math.PI/2,pivot:0,latchTime:0,backTime:0,phase:'run',
  entry:0,doorStep:0,swung:0,swingReady:false,pivotDelay:0,needStraight:false})
}
export function endAt(g,side){
 return {x:g.x+side*ARM*cos(g.a),y:g.y+side*ARM*sin(g.a)}
}
export function doorWatch(g,dt){
 const lead=sin(g.a)>0?-1:1,tip=endAt(g,lead)
 g.pivotDelay=max(0,g.pivotDelay-dt)
 if(tip.y<sill&&abs(tip.x-tile.x)<50)g.entry=lead
 if(tip.y>sill+18)g.entry=0
 g.doorStep=g.entry?1:0
 g.needStraight=false
 // Start the turn only after one end has threaded the threshold.
 if(!g.entry||g.pivotDelay||hypot(tip.x-tile.x,tip.y-tile.y)>18||abs(cos(g.a))>.34)return
 // A valid final placement can still sweep the trailing hand through the
 // rounded edge of the threshold. Check the whole short slide onto the tile.
 const at={a:g.a}
 for(let i=1;i<=18;i++){
   const p=snapEase(i/120)
   at.x=g.x+(tile.x-tip.x)*p;at.y=g.y+(tile.y-tip.y)*p
   if(deepest(at,jambs)){g.needStraight=true;return}
 }
 g.pivot=lead;g.doorStep=2;g.latchTime=0;g.backTime=0;g.swung=0;g.swingReady=false
 g.pivotFrom=tip;g.startAngle=g.a
 g.vx=g.vy=g.w=0
 g.notify('pivot',tile.x,tile.y)
}
function snapEase(seconds){
 const p=min(1,seconds/.145)
 return p*p*(3-2*p)
}
// The weight rests on a rubber tile. This supplies a real, fixed point, not
// an automatic turn. Only an input on the free side supplies angular motion.
export function pivotStep(g,dt,A,B,spin){
 const dir=g.pivot
 const hand=dir>0?B:A,free=dir>0?A:B
 g.latchTime+=dt
 const p=snapEase(g.latchTime)
 const x=g.pivotFrom.x*(1-p)+tile.x*p,y=g.pivotFrom.y*(1-p)+tile.y*p
 const vx=-dir*cos(g.a),vy=-dir*sin(g.a)
 // Deliberate retreat works even after one end is planted.
 const retreat=g.duo?hand.y>.64&&free.y>.25:A.y>.65&&!spin
 g.backTime=retreat?g.backTime+dt:0
 if(g.backTime>.22){
   g.pivot=0;g.doorStep=1;g.pivotDelay=.65;g.w=0;g.backTime=0;g.swung=0
   g.notify('unpin',x,y)
   return {target:0}
 }
 // A lingering upward push after entry must not solve the door by accident.
 // Initiate the swing sideways, then switch to upward pressure as it arcs.
 const push=g.duo?free:A
 if(p===1&&(abs(push.x)>.13||!g.duo&&spin))g.swingReady=true
 const force=!g.duo&&spin?spin:push.x*(-vy)+push.y*(g.swingReady?vx:0)
 const brace=g.duo?max(.3,1-.78*hypot(hand.x,hand.y)):1
 const target=retreat||p<1?0:force*brace*1.4*(1+.12*g.load*dir)
 const start=g.a
 g.w+=(target-g.w)*(1-Math.exp(-dt*(target?10:17)))
 g.a+=g.w*dt
 g.x=x-dir*ARM*cos(g.a);g.y=y-dir*ARM*sin(g.a)
 // Never let a turn through a jamb dislodge the anchored end.
 let c=deepest(g,jambs)
 if(c){
   g.a=start
   g.x=x-dir*ARM*cos(g.a);g.y=y-dir*ARM*sin(g.a)
   c.side=-dir;c.speed=abs(ARM*g.w*2);c.intent=abs(ARM*target*2);c.slip=0
   g.w=0
 }
 g.vx=dir*ARM*g.w*sin(g.a);g.vy=-dir*ARM*g.w*cos(g.a)
 g.swung=max(g.swung,g.startAngle-g.a)
 const trailing=endAt(g,-dir)
 if(g.swung>1.1&&hypot(trailing.x-goal.x,trailing.y-goal.y)<15){
   g.a=dir===1?-Math.PI:0
   g.x=(tile.x+goal.x)/2;g.y=tile.y;g.vx=g.vy=g.w=0
   g.phase='done';g.doorStep=3;g.notify('win',g.x,g.y)
 }
 return {target,c}
}
