// Operasi Kabur. Semua aturan dibangkitkan dari benih, tanpa bergantung pada jam dinding.
import {sightAt} from './sight.mjs'

export const OPERASI=5
export const radius=232,echo=273
const TAU=2*Math.PI
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const bound=(x,a,b)=>Math.min(b,Math.max(a,x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const validSeed=s=>typeof s==='string'&&/^[A-Z0-9]{1,12}$/.test(s)?s:''

function rand(seed){
 let h=2166136261
 for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)
 return ()=>{
   h=(h+0x6D2B79F5)|0
   let z=Math.imul(h^(h>>>15),1|h)
   z=z+Math.imul(z^(z>>>7),61|z)^z
   return ((z^(z>>>14))>>>0)/4294967296
 }
}

export function operation(seed){
 const random=rand(validSeed(seed)||'RT11')
 const pick=n=>Math.floor(random()*n),phase=()=>random()*TAU
 const up=pick(2)===0,near=pick(2)===0,top=189,bottom=489
 const guests=[
  {id:'danu',name:'Danu',item:'Baki',x:154,y:up?top:bottom,got:false},
  {id:'rara',name:'Rara',item:'Pers',x:154,y:up?bottom:top,got:false}
 ]
 const gates=[
  {id:'danu',name:'Dapur',x:934,y:near?top:bottom,open:false},
  {id:'rara',name:'Studio',x:934,y:near?bottom:top,open:false}
 ]
 const key={x:463+pick(65),y:313+pick(42),got:false}
 const level={
  title:'Operasi Kabur',place:'Belakang panggung',
  hint:'Pinjam baki Danu atau kartu pers Rara. Ambil kunci di tengah. Lempar saweran ke sisi lain supaya tante menoleh.',
  start:[62,329],exit:[934,gates[0].y],photos:0,gifts:[],
  groups:[[674,157],[687,504]],
  props:[['p',265,331+pick(21)-10],['f',274,154],['f',263,510],
    ['b',396,210+pick(14)],['t',414,448+pick(19)],['f',608,263],['p',605,392],
    ['b',758,333],['f',893,333]],
  // Patroli dan sudut tatapan ikut seed. Jalur pergi ke kedua tamu selalu aman.
  guards:[[352,330,177,68,6.9,phase(),185,34,0,29],
    [525,218,103,66,6.6,phase(),216,35,21,0],
    [552,454,-107,71,7.4,phase(),222,36,23,0],
    [806,235,212,68,6.2,phase(),206,35,0,30],
    [803,450,147,77,7.8,phase(),208,36,0,29]]
 }
 return {level,guests,gates,key,coins:1,spent:0,meet:null,shot:null,echoes:0,
   order:0,call:0,locked:0,winning:null,accepted:0,turns:0,reaction:null}
}

export function prepare(g){
 const op=g.op,h=g.hero
 h.face=1;h.sneak=false;h.tray=false;h.press=false
 Object.assign(h,{bend:0,throwing:0,hand:0})
 for(const q of g.guards)Object.assign(q,{reach:q.range,aperture:q.width,ask:0,wave:0,glance:null,delay:0})
 g.exit=op.gates[0]
}
export function changePace(g){
 if(!g.op||g.outcome||g.planning)return false
 g.hero.sneak=!g.hero.sneak
 g.events.push('pace')
 return true
}

// The wind-up ends in a short arc. Tapping the map spends one coin even if it misses.
export function throwCoin(g,where){
 const op=g.op,h=g.hero
 if(!op||!op.coins||op.shot||g.outcome||!Number.isFinite(where?.x)||!Number.isFinite(where?.y))return false
 const x=bound(where.x,28,972),y=bound(where.y,119,548)
 const start={x:h.x,y:h.y-32}
 op.shot={x,y,start,age:0,flight:.255+distance({x,y},start)*.00039,landed:false}
 op.spent++;op.coins--;op.echoes=0;h.throwing=.48
 if(x!==h.x)h.face=Math.sign(x-h.x)
 g.events.push('sawer')
 return true
}

function attract(g,s){
 // First the clink, then a neighbour whispers twice along the line.
 const list=g.guards.filter(q=>distance(s,q)<=radius).sort((a,b)=>distance(a,s)-distance(b,s))
 for(let i=0;i<list.length;i++){
   const q=list[i],delay=.12*i
   q.glance={x:s.x,y:s.y,from:s,at:g.t+delay,done:g.t+delay+3.6,active:false,hop:0}
 }
 for(let i=0;i<list.length;i++){
   const lead=list[i]
   if(lead.glance.hop>=2)continue
   let voices=0
   for(const q of g.guards){
     if(list.includes(q)||distance(lead,q)>echo)continue
     const at=lead.glance.at+.36+.083*voices++
     // Point toward the source. Avoid storing circular actor references in run data.
     q.glance={x:s.x,y:s.y,from:{x:lead.x,y:lead.y},at,done:at+2.95,active:false,hop:lead.glance.hop+1}
     list.push(q)
   }
 }
 s.count=list.length
}

export function operationTime(g,dt){
 const op=g.op,h=g.hero
 if(op.meet){
   op.meet.age+=dt
   h.hand=Math.sin(Math.PI*Math.min(1,op.meet.age/op.meet.duration))
   if(op.meet.age>=op.meet.duration){op.meet=null;h.hand=0}
   return false
 }
 if(!g.started&&!g.path.length)return false
 const s=op.shot
 if(s){
   s.age+=dt
   if(s.age>=s.flight&&!s.landed){
     s.landed=true;g.events.push('clink');attract(g,s)
   }
   if(s.age>=s.flight+1.15)op.shot=null
 }
 for(const k of ['call','locked','order'])op[k]=Math.max(0,op[k]-dt)
 h.throwing=Math.max(0,h.throwing-dt)
 h.bend+=((h.sneak?1:0)-h.bend)*Math.min(1,dt*12)
 return true
}
export function receive(g){
 const op=g.op,h=g.hero
 for(const [i,p] of op.guests.entries()){
   if(p.got||distance(h,p)>35)continue
   p.got=true
   op.meet={p,age:0,duration:1.34}
   op.call=2.3;op.last=p;g.exit=op.gates[i]
   if(!i){h.tray=true;h.sneak=true}
   else{h.press=true;op.coins++}
   g.events.push(p.id)
 }
 if(!op.key.got&&distance(h,op.key)<34){
   op.key.got=true;op.call=1.55;op.last=op.key;g.events.push('key')
 }
 for(const [i,gate] of op.gates.entries())gate.open=op.key.got&&op.guests[i].got
}

export function operationSight(g,q,dt){
 const h=g.hero,op=g.op,v=q.glance
 q.ask=Math.max(0,q.ask-dt);q.wave=Math.max(0,q.wave-dt)
 let w=0
 if(v&&g.t>=v.at){
   if(!v.active){
     v.active=true;op.echoes++;op.turns++;op.reaction=q
     g.events.push('relay')
   }
   if(g.t>=v.done)q.glance=null
   else{
     const a=Math.atan2(v.y-q.y,v.x-q.x),t=g.t-v.at,end=v.done-g.t
     const ease=x=>{x=bound(x,0,1);return x*x*(3-2*x)}
     const weight=delay=>Math.min(ease((t-delay)/.29),ease((end+delay*.5)/.53))
     w=weight(0)
     q.turn=angle(a-q.a)*(1-w)*weight(-.1)*3
     q.a+=angle(a-q.a)*w
     q.head+=angle(a-q.head)*weight(.062)
     q.shoulders+=angle(a-q.shoulders)*weight(.139)
   }
 }
 // A disguise shortens the actual and the drawn fields together. The contact
 // ellipse stays dangerous, even if she thinks the player works for catering.
 q.width=q.aperture*(1-.41*w)
 q.range=q.reach*(h.tray?(h.sneak?.43:.8):(h.sneak?.77:1))
 if(h.tray&&!q.ask&&!op.order&&distance(h,q)>q.range&&sightAt(g,{...q,range:q.reach},h.x,h.y)){
   q.ask=5.2;q.wave=1.43;op.order=1.7;op.waiter=q;op.accepted++;g.events.push('order')
 }
}
export function operationExit(g){
 const op=g.op
 for(const [i,gate] of op.gates.entries()){
   if(distance(g.hero,gate)>=43)continue
   if(gate.open){
     g.exit=op.winning=gate
     return true
   }
   if(op.door!==gate||op.locked===0){
     op.door=gate;op.owner=op.guests[i];g.events.push('locked')
   }
   op.locked=1.7
 }
 return false
}
export function operationPoints(g){
 const o=g.op
 return 750+((g.hero.press&&g.hero.tray)?250:0)+o.coins*90+Math.min(3,o.accepted)*70+
   Math.min(5,o.turns)*35+Math.max(0,Math.round(650-g.t*18))
}
