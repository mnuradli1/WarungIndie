import {insideOval,ring,ray,inGroup,sees,sightAt} from './sight.mjs'
import {cart,roll,lane,buffet,BONUS} from './troli.mjs'
import {OPERASI,operation,prepare,operationTime,receive,operationSight,operationExit,operationPoints} from './operasi.mjs'
export {ray,sees}
// Satuan dunia adalah piksel pada denah 1000 x 625. Titik pemain = telapak kaki.
export const minX = 28, maxX = 972, minY = 119, maxY = 548
export const clamp = (v,a,b) => Math.min(b,Math.max(a,v))
export const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const point = ([x,y]) => ({x,y})
const radians = Math.PI/180
const dims = { p:[48,44], f:[59,41], b:[138,51], t:[133,52], s:[104,40] }
const box = (x,y,w,h) => ({x,y,l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2})
const pad = (v,r) => ({l:v.l-r,r:v.r+r,t:v.t-r,b:v.b+r})
export const stages = [
  {
    title:'Meja Prasmanan', place:'Tenda depan', hint:'Lewati belakang meja saat tante menoleh.',
    start:[68,328], exit:[932,330], photos:1,
    gifts:[[175,327],[479,159],[800,488]], groups:[[501,436]],
    props:[['f',115,188],['b',273,252],['p',307,465],['f',474,323],['t',664,235],['b',634,514],['p',821,383],['f',894,174]],
    // x, y, arah rata-rata, sudut ayun, periode, fase, jarak, setengah lebar tatapan, patroli X, Y
    guards:[[390,404,-112,68,6.6,-.52,228,32],[705,356,164,82,7.8,.42,224,33]]
  },{
    title:'Foto Keluarga', place:'Pelaminan', hint:'Masuk ke lingkaran hijau untuk berbaur.',
    start:[935,507], exit:[68,201], photos:1,
    gifts:[[800,212],[514,496],[160,372]],groups:[[696,325],[335,260]],
    props:[['f',907,269],['t',694,465],['p',632,187],['b',492,362],['f',420,178],['p',291,476],['t',175,286],['f',89,493]],
    guards:[[756,328,-32,88,7,.32,208,34,0,43],[483,236,63,85,5.9,2.8,231,34,46,0],[225,409,-68,83,6.6,-.5,245,35]]
  },{
    title:'Goyang Organ', place:'Samping panggung', hint:'Tekan Foto saat dua tante melihat ke arahmu.',
    start:[60,178],exit:[926,489],photos:1,
    gifts:[[187,477],[538,324],[796,155]],groups:[[350,367],[774,444]],
    props:[['s',129,339],['p',231,224],['b',346,514],['f',408,236],['s',510,141],['p',571,431],['t',686,241],['p',812,335],['f',906,217]],
    guards:[[289,309,169,81,5.8,.65,220,33,0,39],[495,471,-89,90,7.7,-1,244,37,38,0],[588,248,46,78,6.1,.45,240,34],[874,377,-133,104,6.9,-1.8,236,36,0,42]]
  },{
    title:'Gerbang Terakhir', place:'Mulut gang', hint:'Tunggu di lingkaran hijau sebelum menyeberang.',
    start:[946,329],exit:[65,326],photos:1,
    gifts:[[797,457],[462,176],[221,513]],groups:[[757,303],[322,372]],
    props:[['p',862,246],['f',905,467],['t',699,194],['b',659,434],['p',515,298],['f',462,503],['p',324,207],['b',184,432],['f',107,168]],
    guards:[[805,361,188,106,5.5,1,224,34],[606,263,90,98,6.4,.5,256,34,40,0],[501,401,-43,107,7.9,-1.7,247,36],[361,470,-93,90,5.9,2.9,243,37,34,0],[223,265,30,92,6.9,-.2,238,36,0,46]]
  }
]

const inside=(p,o)=>p.x>=o.l && p.x<=o.r && p.y>=o.t && p.y<=o.b
const valid=(p,walls)=>p.x>=minX && p.x<=maxX && p.y>=minY && p.y<=maxY && !walls.some(w=>inside(p,w))
const clear=(p,q,walls)=>ray(p.x,p.y,q.x-p.x,q.y-p.y,1,walls)>=1
function accessible(x,y,walls){
  let p={x:clamp(x,minX,maxX),y:clamp(y,minY,maxY)}
  for (let w of walls) if (inside(p,w)){
    const choices=[{x:w.l-1,y:p.y},{x:w.r+1,y:p.y},{x:p.x,y:w.t-1},{x:p.x,y:w.b+1}]
    return choices.filter(q=>valid(q,walls)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
  }
  return p
}
export function route(g,x,y,start=g.hero) {
  // Visibility graph over corners of obstacles expanded by the player's radius.
  const goal=accessible(x,y,g.walls)
  if(!goal || dist(start,goal)<3)return []
  if(clear(start,goal,g.walls))return [goal]
  const pts=[start,goal,...g.corners.filter(p=>!g.cart||!inside(p,g.cart.wall))]
  if(g.cart)pts.push(...cornersOf(g.cart.wall,g.walls))
  const costs=pts.map(()=>Infinity), done=[], back=[]
  costs[0]=0
  for(;;){
    let i=-1
    for(let j=0;j<pts.length;j++)if(!done[j] && costs[j]<Infinity && (i<0||costs[j]<costs[i])) i=j
    if(i===-1)return []
    if(i===1)break
    done[i]=1
    for(let j=1;j<pts.length;j++)if(!done[j]){
      const cost=costs[i]+dist(pts[i],pts[j])
      if(cost<costs[j] && clear(pts[i],pts[j],g.walls)){costs[j]=cost;back[j]=i}
    }
  }
  const path=[]
  for(let i=1;i;i=back[i])path.unshift(pts[i])
  return path
}
export function planRoute(g,goals){
  const nodes=[]
  for(const p of goals){
    const part=route(g,p.x,p.y,nodes.at(-1)||g.hero)
    if(part.length){
      part.at(-1).waypoint=true
      nodes.push(...part)
    }
  }
  return nodes
}
function cornersOf(o,walls){
  return [o.l-1,o.r+1].flatMap(x=>[o.t-1,o.b+1].map(y=>({x,y}))).filter(p=>valid(p,walls))
}
export function make(index,miss=0,seed='') {
  const op=index===OPERASI?operation(seed):null
  const bonus=index===BONUS,level=op?op.level:bonus?buffet:stages[index]
  const props=level.props.map(([type,x,y])=>({...box(x,y,...dims[type]),type}))
  const walls=props.map(o=>pad(o,11)),corners=walls.flatMap(o=>cornersOf(o,walls))
  const groups=level.groups.map(point),blockers=[...props,...groups.map(o=>box(o.x,o.y,76,35))]
  const guards=level.guards.map(([x,y,base,arc,period,phase,range,width,dx=0,dy=0],i)=>({
    x,y,homeX:x,homeY:y,base:base*radians,arc:arc*radians,period,phase,range,width:width*radians,dx,dy,i,
    stride:0,name:['Yati','Lilis','Nining','Rini','Tuti'][i]
  }))
  const g={index,op,level,props,walls,corners,groups,blockers,guards,need:op||bonus?0:index,
    hero:{...point(level.start),face:index%2?-1:1,vx:0,vy:0,stride:0,swing:0,swingV:0,bags:0},
    exit:point(level.exit),path:[],gifts:level.gifts.map(point),bags:0,t:0,miss,photos:level.photos,
    flash:0,heat:0,peak:0,relief:0,nearMisses:0,hidden:false,outcome:'',events:[],watched:false,cause:null}
  if(op)prepare(g)
  if(bonus){
    g.cart=cart()
    walls.push(g.cart.wall);blockers.push(g.cart)
  }
  guards.forEach(q=>aim(q,0))
  return g
}
function aim(q,t) {
  const omega=Math.PI*2/q.period,c=t*omega+q.phase
  const u=Math.sin(c*.68)
  const xx=q.homeX+u*q.dx,yy=q.homeY+u*q.dy
  if(t)q.stride+=Math.hypot(xx-q.x,yy-q.y)/8
  q.speed=Math.hypot(q.dx,q.dy)*Math.abs(Math.cos(c*.68)*omega*.68)
  q.x=xx;q.y=yy
  // Eyes initiate the glance. Skull, shoulders and torso catch up in sequence.
  q.a=q.base+q.arc*Math.sin(c)
  q.head=q.base+q.arc*Math.sin(c-.083*omega)
  q.shoulders=q.base+q.arc*Math.sin(c-.22*omega)
  q.turn=q.arc*Math.cos(c)*omega
}
export function photo(g){
  if(g.outcome||g.photos<1||g.flash>0)return false
  g.flash=2.85;g.photos--;g.heat=0;g.peak=0;g.relief=0;g.watched=false;g.cause=null
  for(const q of g.guards)q.alert=false
  g.events.push('photo')
  return true
}
function walk(g,dt,input){
  const h=g.hero,x=h.x,y=h.y,t=g.cart,manual=input.x||input.y
  if(t&&(manual||g.path.length))t.following=false
  roll(g,dt,manual)
  let travel=dt*(h.sneak?114:166)
  if(manual){
    g.path.length=0
    const d=Math.max(1,Math.hypot(input.x,input.y))
    const X=clamp(x+input.x*travel/d,minX,maxX),Y=clamp(y+input.y*travel/d,minY,maxY)
    if(valid({x:X,y},g.walls))h.x=X
    if(valid({x:h.x,y:Y},g.walls))h.y=Y
  }else if(t?.following){
    const v=Math.max(1,Math.hypot(t.x-h.x,lane-h.y)/travel)
    h.x+=(t.x-x)/v;h.y+=(lane-y)/v
  }else{
    if(t&&g.path.length&&!clear(h,g.path[0],g.walls)){
      const stops=g.path.filter(p=>p.waypoint)
      g.path=planRoute(g,stops.length?stops:[g.path.at(-1)])
    }
    while(g.path.length&&travel>0){
      const p=g.path[0],d=dist(h,p)
      if(d<=travel){h.x=p.x;h.y=p.y;g.path.shift();travel-=d}
      else{h.x+=(p.x-h.x)*travel/d;h.y+=(p.y-h.y)*travel/d;break}
    }
  }
  const oldV=h.vx
  h.vx=(h.x-x)/dt;h.vy=(h.y-y)/dt
  if(Math.abs(h.vx)>4)h.face=Math.sign(h.vx)
  const step=Math.floor(h.stride/Math.PI)
  h.stride+=Math.hypot(h.x-x,h.y-y)/(h.sneak?8.4:10.2)
  // A lightly damped pendulum, driven by the hand and changes of velocity.
  h.swingV+=(oldV-h.vx)*.018
  h.swingV+=(-105*h.swing-9*h.swingV-18*Math.cos(h.stride)*h.vx/166)*dt
  h.swing=clamp(h.swing+h.swingV*dt,-.72,.72)
  if(step!==Math.floor(h.stride/Math.PI))g.events.push('step')
}
function suspicion(g,dt){
  const h=g.hero,t=g.cart
  const hiding=inGroup(g,h.x,h.y)
  if(hiding&&!g.hidden)g.events.push('hide')
  g.hidden=hiding
  let watcher=null
  if(t)t.cover=false
  for(const q of g.guards){
    aim(q,g.t)
    if(g.op)operationSight(g,q,dt)
    q.alert=sees(g,q)
    if(q.alert&&(!watcher||dist(h,q)<dist(h,watcher)))watcher=q
    if(t&&!q.alert&&sightAt(g,q,h.x,h.y,t))t.cover=true
  }
  if(t?.cover){t.covered+=dt;t.coveredDistance+=Math.hypot(h.vx,h.vy)*dt}
  g.relief=Math.max(0,g.relief-dt)
  g.watched=!!watcher
  if(watcher){
    g.cause=watcher;g.relief=0
    if(g.heat===0)g.events.push('seen')
    g.heat=clamp(g.heat+dt/(g.op?.76:t?.68:.72-.052*g.index),0,1)
    g.peak=Math.max(g.peak,g.heat)
  }else{
    g.heat=Math.max(0,g.heat-dt*1.95)
    if(g.heat===0&&g.peak){
      if(g.peak>=.52){g.relief=1.15;g.nearMisses++;g.events.push('escape')}
      g.peak=0
    }
  }
}
export function update(g,dt,input={x:0,y:0}) {
  if(g.outcome||dt<=0)return
  if(!g.op)return step(g,dt,input)
  if(!g.started&&(input.x||input.y||g.path.length||g.op.shot))g.started=true
  // Fixed ticks keep the same seeded dash and near misses across refresh rates.
  const tick=1/120
  g.op.accum=(g.op.accum||0)+dt
  while(!g.outcome&&g.op.accum+1e-10>=tick){
    g.op.accum-=tick
    step(g,tick,input)
  }
}
function step(g,dt,input) {
  const h=g.hero
  if(g.op&&!operationTime(g,dt))return
  g.t+=dt;g.flash=Math.max(0,g.flash-dt)
  if(g.flash<1e-8)g.flash=0
  walk(g,dt,input)
  for(const gift of g.gifts)if(!gift.got&&dist(h,gift)<32){
    gift.got=true;g.bags++;h.bags=g.bags;g.events.push('bag')
  }
  if(g.op)receive(g)
  suspicion(g,dt)
  if(g.op?operationExit(g):dist(h,g.exit)<42&&g.bags>=g.need){
    g.outcome='won'
    g.points=g.op?operationPoints(g):score(g)
    g.stars=g.cart||g.op?0:1+Number(!g.miss)+Number(g.bags===3)
  }else if(g.heat===1){
    g.outcome='caught';g.caughtBy=g.cause
    g.close=insideOval(h.x-g.cause.x,h.y-g.cause.y,ring)
  }
  if(g.outcome)g.events.push(g.outcome)
}
export const score=g=>500+g.bags*200+Math.max(0,Math.round(400-10*(g.t-(g.wait||0))))-Math.min(450,g.miss*100)
