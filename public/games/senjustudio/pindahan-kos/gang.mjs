import {ARM,resolve,deepest} from './contact.mjs'
import {jambs,doorStart,doorWatch,pivotStep} from './door.mjs'
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export const tau=Math.PI*2, pi=Math.PI, {cos,sin,hypot,abs}=Math
// World coordinates also define the painted pavement and the direction of the flags.
const points=[[0,0],[0,-610],[640,-610],[640,-1340],[-65,-1340],[-65,-2020],[535,-2020],[535,-2770]]
export const turns=[], streets=[], laundry=[], walls=[]
export const stops=[0,2,5,7]
let distance=0
for(let i=0;i<points.length;i++){
  const [x,y]=points[i], next=points[i+1]
  turns.push({x,y,s:distance})
  if(next){
    let dx=next[0]-x,dy=next[1]-y,L=hypot(dx,dy),w=[264,244,218,234,218,224,222][i]
    streets.push({x,y,dx:dx/L,dy:dy/L,s:distance,L,w,angle:Math.atan2(dy,dx)})
    distance+=L
  }
}
export const length=distance
export const catPerch={x:turns[2].x-38,y:turns[2].y-85}
// Each entry is distance along the street, length of clothesline, and which side it hangs from.
for(const [i,d,size,side] of [[0,327,68,1],[1,340,93,-1],[2,275,86,1],[2,499,70,-1],
 [3,262,79,-1],[3,468,87,1],[4,358,100,-1],[5,300,99,1],[6,231,80,1],[6,460,95,-1]]){
  let r=streets[i],x=r.x+r.dx*d-r.dy*side*r.w/2,y=r.y+r.dy*d+r.dx*side*r.w/2
  let u=r.dy*side,v=-r.dx*side
  const cx=x+u*size/2,cy=y+v*size/2,b=(u?size:38)/2,h=(v?size:38)/2
  laundry.push({x0:cx-b,y0:cy-h,x1:cx+b,y1:cy+h,x,y,u,v,size,s:r.s+d,side,i})
}
const boxes=streets.map(({x,y,dx,dy,L,w})=>({x0:x+Math.min(dx*L,0)-w/2,
 x1:x+Math.max(dx*L,0)+w/2,y0:y+dy*L-w/2,y1:y+w/2}))
// Subtract the union of corridors from the neighborhood. Coalesce wall cells row by row.
const axis=k=>[...new Set([-5000,5000,...boxes.flatMap(b=>[b[k+'0'],b[k+'1']])])].sort((a,b)=>a-b)
let xx=axis('x'),yy=axis('y')
for(let j=1;j<yy.length;j++){
  let last=null
  for(let i=1;i<xx.length;i++){
    const x0=xx[i-1],x1=xx[i],y0=yy[j-1],y1=yy[j]
    if(boxes.some(b=>x0>=b.x0&&x1<=b.x1&&y0>=b.y0&&y1<=b.y1)){last=null;continue}
    if(last)last.x1=x1
    else walls.push(last={x0,x1,y0,y1})
  }
}
const solid=walls.concat(laundry)
export function along(s){
 const k=streets.find(r=>r.s+r.L>=s)||streets.at(-1)
 return {x:k.x+(s-k.s)*k.dx,y:k.y+(s-k.s)*k.dy,k}
}
export function locate(x,y){
 let err=Infinity,at
 streets.forEach((k,i)=>{
   const a=clamp((x-k.x)*k.dx+(y-k.y)*k.dy,0,k.L)
   let d=hypot(x-k.x-a*k.dx,y-k.y-a*k.dy)
   if(d<err){at={s:k.s+a,i,k};err=d}
 })
 return at
}

export const idle={x:0,y:0}
export const streetSolids=solid
const sign=n=>n<0?-1:1
const turnCue=.18,nudgeCue=.25
const decay=(speed,t)=>1-Math.exp(-speed*t)
const shortest=a=>.5*Math.atan2(sin(2*a),cos(2*a))
const makeHand=()=>({x:0,y:0,vx:0,vy:0,step:0,weight:0,stepSide:0,bruise:0})

export class Move {
 constructor(duo=false,notify=()=>{},door=false){
   this.duo=duo;this.notify=notify;this.door=door
   this.cp=door?2:0;this.time=0;this.falls=0;this.hits=0
   this.saved=0;this.nearCount=0;this.restore()
 }
 restore(){
   const i=stops[this.cp],p=turns[i]
   Object.assign(this,{x:p.x,y:p.y,a:this.cp?streets[i].angle:0,vx:0,vy:0,w:0,
    health:100,phase:'run',pressure:0,bump:0,hurt:0,roll:0,shake:0,
    cat:this.cp?1:0,hop:0,catSide:1,catTime:this.cp?3.6:0,crouch:0,load:this.cp?1:0,landing:0,arriving:false,
    catReady:0,called:false,
    s:p.s,i,stuck:0,clock:0,step:0,grunt:0,stress:0,started:false,turnHold:0,
    assist:null,turnDelay:0,rackDelay:0,rackId:null,guide:0,turnDir:0,yielding:false,
    contact:null,lastTouch:null,touchLife:0,scrapeTime:0,pressed:0,warned:false,near:null,nearTime:0,escape:0,
    owner:0,justTurned:false,twist:0,pivot:0,hands:[makeHand(),makeHand()]})
   if(this.door)doorStart(this)
 }
 passenger(dt){
   if(!this.cp)return
   this.landing=Math.max(0,this.landing-4.8*dt)
   if(this.arriving){
     let p=clamp(this.clock/.55,0,1)
     this.cat=p;this.hop=4*p*(1-p);this.load=p*(1-this.hop)
     if(p===1){
       this.arriving=false;this.landing=1
       this.notify('land',this.x+38*cos(this.a),this.y+38*sin(this.a))
     }
     return
   }
   const prev=this.catTime
   this.catTime-=dt
   if(this.catTime<=.85&&prev>.85)this.notify('meow',this.x+this.catSide*cos(this.a)*38,this.y+this.catSide*sin(this.a)*38)
   this.crouch=clamp((.58-this.catTime)/.42,0,1)
   if(this.catTime<=0){
     this.catSide*=-1;this.catTime+=4.65;this.crouch=0
   }
   const p=clamp((4.65-this.catTime)/.6,0,1)
   this.hop=4*p*(1-p)
   this.cat=this.catSide*(2*p-1)
   this.load=this.cat*(1-this.hop)
   if(prev>4.05&&this.catTime<=4.05){
     this.landing=1
     this.notify('land',this.x+this.cat*cos(this.a)*38,this.y+this.cat*sin(this.a)*38)
   }
 }
 // Solo intent. Telegraph an upcoming turn/nudge, then apply it gradually.
 // A held rotation or retreat always takes priority, including after a bump.
 partner(dt,ax,ay,spin){
   const g=this, lane=streets[g.i]
   const forward=ax*lane.dx+ay*lane.dy,lateral=ax*lane.dy-ay*lane.dx
   const manual=!!spin, moving=hypot(ax,ay)>.14
   if(manual)g.turnHold=.51
   else g.turnHold=Math.max(0,g.turnHold-dt)
   const rack=laundry.find(r=>r.i===g.i&&r.s-g.s> -39&&r.s-g.s<218)
   g.assist=null
   let dx=ax,dy=ay,turn=spin*2.82
   g.yielding=!!(manual||g.turnHold||g.door||forward<-.22||
     (g.lastTouch&&g.touchLife>.12&&(ax*g.lastTouch.nx+ay*g.lastTouch.ny)>.48))
   if(!moving||g.yielding){
     g.turnDelay=0;g.rackDelay=0;g.turnDir=0;g.guide=0
     return {dx,dy,turn}
   }
   const angle=rack?lane.angle:Math.atan2(ay,ax)
   let diff=shortest(angle-g.a)
   // Near a perpendicular alignment numerical noise must not flip the choice
   // of pivot each frame. The player can always choose Q or E instead.
   if(abs(diff)>1.28&&g.turnDir)diff=abs(diff)*g.turnDir
   if(abs(diff)>1.52&&!g.turnDir&&g.i===0)diff=-abs(diff)
   if(abs(diff)>.19){
      if(sign(diff)!==g.turnDir){g.turnDelay=0;g.turnDir=sign(diff)}
      g.turnDelay+=dt
      g.assist={type:'turn',sign:sign(diff),waiting:g.turnDelay<turnCue}
   }else g.turnDir=0
   if(g.turnDelay>=turnCue||abs(diff)<.19)turn=clamp(diff*6,-3.18,3.18)
   if(rack&&forward>.6&&abs(lateral)<.22){
     if(g.rackId!==rack){g.rackDelay=0;g.guide=0;g.rackId=rack}
     const offset=(g.x-lane.x)*rack.u+(g.y-lane.y)*rack.v
     const drift=(g.vx*rack.u+g.vy*rack.v)*.09
     const clearance=lane.w/2-rack.size+offset+drift
     const assist=clamp((37-clearance)*.039,0,.42)*clamp((rack.s-g.s+62)/100,0,1)
     if(assist>.025){
       g.rackDelay+=dt
       g.assist={type:'guide',x:rack.u,y:rack.v,waiting:g.rackDelay<nudgeCue}
     }
     const amount=g.rackDelay>=nudgeCue?assist:0
     g.guide+=(amount-g.guide)*decay(19,dt)
     dx+=rack.u*g.guide;dy+=rack.v*g.guide
   }else{g.guide=0;g.rackDelay=0}
   return {dx,dy,turn}
 }
 // Angular momentum responds to the difference of perpendicular end forces.
 // No route or wall steering is applied in co-op.
 move(dt,A,B,spin){
   const u=cos(this.a),v=sin(this.a)
   let dx,dy,turn
   if(this.duo){
     dx=(A.x+B.x)*.5;dy=(A.y+B.y)*.5
     turn=((B.x-A.x)*-v+(B.y-A.y)*u)*1.16
   }else ({dx,dy,turn}=this.partner(dt,A.x,A.y,spin))
   const mag=hypot(dx,dy)
   const speed=this.door?96:this.cp?133:145
   let forward=dx*u+dy*v,across=dy*u-dx*v
   const load=this.load
   // Torque depends on which cushion bears the cat. A landing affects a moving
   // sofa much more than an idle one. It never drives the sofa on its own.
   const charge=this.landing*load
   const lateralAcceleration=across-(this.vy*u-this.vx*v)/speed
   let wantW=turn-load*(across*.086+lateralAcceleration*.64)-charge*forward*.42
   if(!this.duo&&spin)wantW=turn
   if(this.door&&!spin&&!this.duo)wantW=0
   const moveSpeed=mag>.01?((this.vx*dx+this.vy*dy)<-10?11.5:8.15):11.05
   this.w+=(wantW-this.w)*decay((turn?11.6:14)/(1+abs(load)*.16),dt)
   const nudge=load*this.w*6+charge*forward*18
   const driveX=dx*speed-v*nudge,driveY=dy*speed+u*nudge
   const amount=decay(moveSpeed/(1+abs(load)*.075),dt)
   this.vx+=(driveX-this.vx)*amount;this.vy+=(driveY-this.vy)*amount
   if(abs(this.w)<.0005&&!wantW)this.w=0
   this.x+=this.vx*dt;this.y+=this.vy*dt;this.a+=dt*this.w
   const c=resolve(this,this.door?jambs:solid,driveX,driveY,wantW)
   if(this.door)doorWatch(this,dt)
   return {c,target:turn}
 }
 contacts(c,dt){
   this.contact=c||null
   this.bump=Math.max(0,this.bump-dt);this.hurt=Math.max(0,this.hurt-dt)
   this.grunt=Math.max(0,this.grunt-dt);this.shake=Math.max(0,this.shake-dt*25)
   this.touchLife=Math.max(0,this.touchLife-dt)
   this.escape=Math.max(0,this.escape-dt)
   this.nearTime=Math.max(0,this.nearTime-dt)
   this.scrapeTime=Math.max(0,this.scrapeTime-dt)
   const pushing=!!c&&c.intent>18&&c.speed>.15
   if(c){
     // A rolling contact can migrate across a long edge in one tick. The
     // lever flips sign there. Don't charge another hit for that transition
     // or for a graze on the far side while the players are backing off.
     const sliding=this.pressure>.18&&(this.lastTouch?.wall===c.wall||c.intent<18)
     this.lastTouch=c;this.touchLife=.52;this.near=null;this.nearTime=.3
     this.owner=c.side
     const cloth=c.kind==='cloth'
     if(c.speed>51&&!this.bump&&!sliding){
       this.bump=.46;this.hurt=.84
       this.health-=clamp(c.speed*(cloth?.145:.205),cloth?7:11,cloth?24:35)
       this.hits++;this.shake=cloth?2.4:4.6
       this.hands[c.side>0?1:0].bruise=.54
       this.notify(cloth?'cloth':'bonk',c.x,c.y,c.wall,c)
     }
     if(!this.scrapeTime&&c.slip>21&&pushing){
       this.notify(cloth?'rustle':'scrape',c.x,c.y,c.wall,c)
       this.scrapeTime=.24
     }
   }else if(!this.nearTime&&!this.pivot&&!this.bump){
     const close=deepest(this,this.solids||(this.door?jambs:solid),10)
     if(close&&hypot(this.vx,this.vy)>25){
       if(!this.near||this.near.depth<close.depth)this.near=close
     }else if(!close&&this.near){
       if(this.near.depth> -8&&hypot(this.vx,this.vy)>18){
          this.nearCount++;this.notify('near',this.near.x,this.near.y,this.near.wall,this.near)
          this.nearTime=1.1
       }
       this.near=null
     }
   }
   this.pressure=clamp(this.pressure+dt*(pushing?3.6:-6),0,1)
   this.stuck=pushing?this.stuck+dt:0
   if(pushing&&this.pressure>.28){
     this.health-=dt*(c.kind==='cloth'?14:19)*(1+abs(this.w)*.08+Math.max(0,c.side*this.load)*.23)
     this.hurt=.36;this.pressed=.32
     if(!this.grunt){this.grunt=1.85;this.notify('grunt',c.x,c.y,c.wall,c)}
   }else{
     if(this.pressed>0){
       this.pressed-=dt
       if(this.pressed<=0&&this.pressure===0&&this.health<62){
          this.saved++;this.escape=.6;this.notify('freed',this.x,this.y)
       }
     }
     if(!this.hurt)this.health=Math.min(100,this.health+dt*(this.pressure?9:17))
   }
   if(this.health<=0){
      this.health=0;this.phase='dropped';this.falls++
      this.notify('fall',this.lastTouch.x,this.lastTouch.y,this.lastTouch.wall,this.lastTouch)
   }
 }
 carriers(dt,A,B,target){
   const {w,vx,vy}=this,ux=cos(this.a),uy=sin(this.a)
   const weight=this.load*(1+.8*this.landing)
   this.roll+=(weight*.31+w*.15-this.roll)*decay(8,dt)
   this.twist+=(w*.13+weight*.12-this.twist)*decay(10,dt)
   for(let n=0;n<2;n++){
     const hand=this.hands[n],dir=n*2-1
     let input=n?B:A
     let dx=input.x,dy=input.y
     if(!this.duo){
       dx=A.x-dir*uy*target*.46;dy=A.y+dir*ux*target*.46
       if(n&&this.assist?.type==='guide'&&!this.assist.waiting){
          dx+=this.assist.x*this.guide*2;dy+=this.assist.y*this.guide*2
       }
       if(this.pivot&&dir===this.pivot)dx=dy=0
     }
     const m=Math.max(1,hypot(dx,dy))
     hand.x+=(dx/m-hand.x)*decay(24,dt)
     hand.y+=(dy/m-hand.y)*decay(24,dt)
     hand.bruise=Math.max(0,hand.bruise-dt)
     hand.vx=vx-dir*(this.arm??ARM)*uy*w+dir*(this.armSpeed||0)*ux
     hand.vy=vy+dir*(this.arm??ARM)*ux*w+dir*(this.armSpeed||0)*uy
     hand.weight+=((1+dir*weight*.35)-hand.weight)*decay(10,dt)
     hand.step+=dt*hypot(hand.vx,hand.vy)/15
   }
   this.step+=dt*(hypot(vx,vy)+abs(w)*55)/17
 }
 stepSim(dt,A=idle,B=idle,spin=0){
   if(this.phase!=='run')return
   if(this.duo)spin=0
   if(!this.started&&!(A.x||A.y||this.duo&&(B.x||B.y)||spin))return
   this.started=true;this.time+=dt;this.clock+=dt
   this.passenger(dt)
   let {c,target}=this.pivot?pivotStep(this,dt,A,B,spin):this.move(dt,A,B,spin)
   this.carriers(dt,A,B,target)
   if(this.phase==='done')return
   this.contacts(c,dt)
   if(this.door||this.phase!=='run')return
   const near=locate(this.x,this.y)
   this.i=near.i;this.s=near.s
   if(!this.cp){
      const left=turns[2].s-this.s
      if(left>275)this.called=false
      if(!this.called&&left<180){
        this.called=true
        this.notify('meow',catPerch.x,catPerch.y)
      }
      this.catReady=clamp((145-left)/72,0,1)
   }
   if(this.i===0&&abs(sin(this.a))>.9)this.justTurned=true
   const next=turns[stops[this.cp+1]]
   if(this.cp<2&&this.s>=next.s-60){
     this.cp++;this.health=100;this.clock=0
     if(this.cp===1){this.arriving=true;this.catTime=3.6}
     this.notify('save',this.x,this.y)
   }else if(this.cp===2&&this.s>length-64){
     this.phase='done';this.notify('win',this.x,this.y)
   }
 }
}

