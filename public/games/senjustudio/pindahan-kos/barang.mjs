// Barang Aneh. One short delivery through Pasar Apes, with three crossings.
// Nothing in the route or the dynamics reads a rendering clock or Math.random.
import {Move,clamp,idle} from './gang.mjs'
import {resolve,deepest} from './contact.mjs'
const {abs,max,min,hypot,cos,sin,PI,exp,sign}=Math
const smooth=(k,t)=>1-exp(-k*t)
export const items=[
 {id:'kulkas',name:'Kulkas',action:'Rem',sound:'brake',place:'Es Batu',
  subtitle:'Polisi tidur',lesson:'Ketuk Rem sebelum garis kuning. Tiga benturan keras bikin kulkas jatuh!',
  actionHint:'Rem sebelum garis kuning.',win:'Es batunya selamat. Lutut kita yang cair.',loss:'Es batu jadi es serut!',
  tint:'#60efdc',base:'#087374',speed:153,turn:1.95,angle:-PI/2,arm:80,shape:{l:60,d:21,rim:8},
  width:134,shift:59,active:1.84,rearm:2.49,inertia:4850},
 {id:'kasur',name:'Kasur',action:'Lipat',sound:'spring',place:'Jahit Kilat',
  subtitle:'Lorong jahit',lesson:'Ketuk Lipat sebelum celah. Kasur memendek, lalu mengembang lagi. Bisa juga diputar!',
  actionHint:'Lipat sebelum celah.',win:'Kasurnya sampai. Udi langsung tidur.',loss:'Waktunya bangun, Di!',
  tint:'#ffac93',base:'#b73e49',speed:152,turn:2.88,angle:0,arm:83,shape:{l:57,d:22,rim:12},
  width:165,shift:61,active:3.1,rearm:3.63,inertia:2750},
 {id:'akuarium',name:'Akuarium',action:'Redam',sound:'water',place:'Ikan Hias',
  subtitle:'Parit pasar',lesson:'Belok halus. Ketuk Redam menjelang parit biru agar air tenang. Tiga kali tumpah, gagal!',
  actionHint:'Redam sebelum parit biru.',win:'Ikannya tenang. Kita yang mabuk darat.',loss:'Ikannya minta turun!',
  tint:'#66e5ff',base:'#2259a8',speed:138,turn:2.28,angle:0,arm:74,shape:{l:56,d:22,rim:6},
  width:235,shift:54,active:1.82,rearm:2.57,inertia:3420},
 {id:'lemari',name:'Lemari',action:'Kait',sound:'latch',place:'Mebel Jaya',
  subtitle:'Kipas nakal',lesson:'Kipas membuka pintu. Ketuk Kait saat mendekat agar pintu tidak tersangkut.',
  actionHint:'Kait pintu saat kena angin.',win:'Pintunya tutup. Dompet kos ikut tutup.',loss:'Pintunya ikut pindah!',
  tint:'#ffcb54',base:'#98512e',speed:137,turn:2.26,angle:-PI/2,arm:81,shape:{l:61,d:23,rim:7},
  width:134,shift:62,active:2.95,rearm:3.44,inertia:3670}
]
export const edge=191
export const available=['day','friend','story']
export function readTicket(search){
 const query=new URLSearchParams(search)
 const seed=query.get('ggSeed')??'',mode=query.get('ggMode')
 const valid=available.includes(mode)&&(!query.has('ggSeed')||/^[A-Z0-9]{1,12}$/.test(seed))
               &&query.getAll('ggSeed').length<2&&query.getAll('ggMode').length===1
 const look=query.get('ggLook')
 return {look:['senja','festival'].includes(look)?look:'classic',mode:valid?mode:'premium',seed:valid?seed:'',direct:valid}
}
function series(seed){
 let n=0x91ab315d
 for(const ch of seed)n=Math.imul(16777619,n^ch.charCodeAt(0))
 return ()=>{
   n^=n<<13;n^=n>>>17;n^=n<<5
   return (n>>>0)/4294967296
 }
}
export function delivery(ticket={},index=0){
 const {seed='',mode='premium'}=ticket
 const direct=available.includes(mode)
 const rand=series(direct?seed||'PASAR11':'KOS11'+index)
 const item=items[direct?Math.floor(rand()*items.length):index]
 const first=rand()>.5?-1:1,heavy=.965+rand()*.078
 const gates=[]
 let at=269+Math.floor(rand()*33)
 for(let j=0;j<3;j++){
   const side=j===1?-first:first
   const width=item.width+(j===0?9:4-j*3)+Math.floor(rand()*10)
   const offset=Math.min(edge-width/2-13,item.shift+Math.round(rand()*14)-6)
   const x=side*offset
   const gate={x,s:at,y:-at,width,side,index:j,strength:.955+rand()*.096}
   gates.push(gate)
   at+=389+Math.floor(rand()*58)
 }
 const finish=gates[2].s+243
 const solids=[
   {x0:-999,y0:-9999,x1:-edge,y1:999},{x0:edge,y0:-9999,x1:999,y1:999},
   {x0:-edge,y0:137,x1:edge,y1:999},{x0:-edge,y0:-9999,x1:edge,y1:-finish-131}]
 for(let k of gates){
   for(let dir of [-1,1]){
      const x=k.x+dir*k.width*.5
      solids.push({x0:dir<0?-edge:x,x1:dir>0?edge:x,y0:k.y-23,y1:k.y+23,gate:k,dir})
   }
 }
 return {item,index:items.indexOf(item),gates,finish,solids,heavy,seed,mode,direct}
}
export function scoreOf(g){
 if(g.cargo){
   const progress=Math.round(500*clamp(g.s/g.route.finish,0,1))
   return progress+g.passed*100+g.perfect*150+(g.phase==='done'?500+Math.round(g.health*2)+max(0,750-Math.floor(g.time*22)):0)
 }
 const progress=g.door?g.doorStep*280:g.cp*260+Math.floor(g.s/6)
 return max(0,progress+(g.phase==='done'?800+max(0,1400-Math.round(g.time*16)-g.falls*95):0))
}
export class Cargo extends Move {
 constructor(duo,notify,route){
   super(duo,notify)
   const item=route.item
   Object.assign(this,{cargo:item,route,solids:route.solids,arm:item.arm,armSpeed:0,shape:{...item.shape},inertia:item.inertia,
      a:item.angle,aim:item.angle,brake:0,seal:0,stun:0,fold:0,spring:0,open:0,hinge:0,wind:0,held:false,
      water:0,wave:0,splash:0,spray:0,exhaust:0,wobble:0,tilt:0,pulse:0,reload:0,uses:0,queued:false,
      punch:0,passed:0,perfect:0,warning:0,mark:0,fault:'',danger:'',pressedBoth:false,gateHits:0,
      clean:[],targets:[],effort:0,lastPulse:-10,advised:false})
   // The door sits along the right-hand side when Bimo leads.
   if(item.id==='lemari')this.wing={hinge:-27,offset:29,l:33,d:1,rim:3}
 }
 get gate(){return this.route.gates[this.passed]}
 get gap(){return (this.gate?.s??this.route.finish)-this.s}
 get kind(){return this.cargo.id}
 get remaining(){return this.pulse>0?this.pulse/this.cargo.active:0}
 get caution(){
   if(this.kind==='kulkas')return hypot(this.vx,this.vy)/this.limit()
   if(this.kind==='kasur')return 1-this.fold
   if(this.kind==='akuarium')return abs(this.water)
   return this.open/1.18
 }
 limit(){return 89/(this.gate?.strength??1)}
 action(){
   if(this.phase!=='run'||this.reload>0||this.queued)return false
   this.queued=true
   return true
 }
 trigger(){
   this.queued=false;this.uses++
   this.pulse=this.cargo.active;this.reload=this.cargo.rearm
   this.lastPulse=this.time;this.punch=1
   if(this.kind==='akuarium')this.wave*=.33
   this.notify(this.cargo.sound,this.x+(this.wing?sin(-this.a)*47:this.water*45),this.y)
 }
 // Space or the one-tap action is equivalent to squeezing the two ends of the
 // mattress together. A held squeeze cannot retrigger until both relax.
 ready(dt,A,B){
   const u=cos(this.a),v=sin(this.a)
   const squeeze=this.duo&&this.kind==='kasur'&&(A.x*u+A.y*v)>.55&&(B.x*u+B.y*v)<-.55
   if(squeeze&&!this.pressedBoth)this.action()
   this.pressedBoth=squeeze
   this.pulse=max(0,this.pulse-dt);this.reload=max(0,this.reload-dt)
   this.stun=max(0,this.stun-dt);this.punch=max(0,this.punch-2.65*dt)
   this.exhaust=max(0,this.exhaust-dt);this.splash=max(0,this.splash-dt)
   this.warning=max(0,this.warning-dt);this.spray=max(0,this.spray-dt)
   this.mark=max(0,this.mark-dt)
   this.wobble*=exp(-5*dt);this.tilt*=exp(-5*dt)
   if(this.queued)this.trigger()
   if(this.kind==='kasur')this.flex(dt)
   if(this.wing)this.swing(dt)
 }
 bend(p){
   this.fold=p
   this.arm=this.cargo.arm-37*p
   this.shape.l=57-37*p
   this.shape.d=22+6*p
   this.inertia=2750-1390*p
 }
 flex(dt){
   const old=this.fold,s=this.pulse>0?1:0
   this.spring+=dt*(174*(s-old)-18*this.spring)
   this.bend(clamp(old+dt*this.spring,0,1))
   // The elastic core only expands into free space. Never push the carriers
   // through a wall when a tie expires in the narrow part of an opening.
   this.held=!!deepest(this,this.solids)
   if(this.held){this.bend(old);this.spring=0}
   this.armSpeed=-37*(this.fold-old)/dt
 }
 swing(dt){
   const current=this.route.gates.find(k=>abs(k.s-this.s)<188)
   const away=current?current.s-this.s:999
   const target=clamp((188-away)/55,0,1)*clamp((away+56)/54,0,1)
   if(target>0&&!this.advised&&away>0){
      this.advised=true;this.notify('fan',current.x-current.side*current.width*.5,current.y)
   }
   this.wind+=(target-this.wind)*smooth(14,dt)
   const old=this.open
   // Acceleration, wind and angular momentum act about a separate hinge.
   const inertial=-this.tilt*.79-this.w*.57
   const gust=this.wind*(current?.strength??1)
   const force=this.pulse>0?-170*old-21*this.hinge:
     26*(gust*1.39+.075-old)+clamp(inertial,-1,1)*12-5.6*this.hinge
   this.hinge=clamp(this.hinge+force*dt,-7,4.8)
   this.open=clamp(old+this.hinge*dt,0,1.44)
   if(this.open===0&&this.hinge<0)this.hinge=0
   if(this.open===1.44&&this.hinge>0)this.hinge*=-.14
   const block=deepest(this,this.solids)
   this.held=!!block?.wing
   if(this.held){this.open=old;this.hinge=0}
   if(this.pulse&&old>.07&&this.open<=.07)this.notify('snap',this.x+sin(-this.a)*30,this.y)
   if(!this.pulse&&old<.63&&this.open>=.63)this.notify('hinge',this.x+sin(-this.a)*46,this.y)
   this.load=-this.open*.29
 }
 // A separate damped liquid degree of freedom. Lateral acceleration drives
 // the free surface, then the shifted mass pushes the carriers back.
 slosh(dt,accel){
   const active=this.pulse>0,old=this.water
   this.wave+=dt*(-(active?126:70)*old-(active?19:4.7)*this.wave-accel*(active?.42:5.2)-this.w*8)
   this.water=clamp(old+this.wave*dt,-1.25,1.25)
   if(abs(this.water)>.68&&abs(old)<=.68&&!this.splash)this.notify('slosh',this.x+42*sign(this.water),this.y)
   if(abs(this.water)>1&&!this.splash){
      this.splash=1.4;this.spray=.64;this.spraySide=sign(this.water);this.wave*=-.4
      this.damage('tumpah',sign(this.water))
   }
   this.load=this.water*.97
 }
 damage(kind,side){
   this.seal++;this.danger=kind;this.warning=1.8
   this.shake=4;this.wobble=1;this.hurt=.57
   this.hands[side>0?1:0].bruise=.6
   this.notify(kind==='tumpah'?'spill':'rattle',this.x+side*cos(this.a)*51,this.y+side*sin(this.a)*51)
   if(this.seal>=3){
      this.phase='dropped';this.owner=side;this.fault=kind;this.falls++;this.health=0
      this.notify('fall',this.x,this.y)
   }
 }
 cross(gate){
   const kind=this.kind
   let good=this.hits===this.gateHits
   if(kind==='kulkas'){
     if(this.caution>1){
        good=false;this.stun=.26
        this.vy*=.25;this.vx*=.3;this.damage('terguncang',sin(this.a)<0?1:-1)
     }else{this.wobble=.27;this.notify('wheel',this.x,this.y)}
   }
   if(kind==='akuarium'){
     const wave=gate.side*gate.strength*(this.pulse?1.6:14.85)*clamp(abs(this.vy)/114,.25,1)
     this.wave+=wave
     this.notify('drain',this.x-gate.side*45,this.y)
     good=good&&(this.pulse>0||abs(this.vy)<84)&&!this.warning
   }
   if(kind==='lemari')good=good&&this.open<.25
   if(this.phase!=='run')return
   this.gateHits=this.hits
   this.clean.push(good)
   this.passed++
   if(good)this.perfect++
   this.mark=1;this.advised=false
   this.notify(good?'neat':'past',this.x,this.y)
 }
 stepSim(dt,A=idle,B=idle,spin=0){
   if(this.phase!=='run')return
   if(this.duo)spin=0
   if(!this.started&&!(A.x||A.y||this.duo&&(B.x||B.y)||spin||this.queued))return
   this.started=true;this.time+=dt;this.clock+=dt
   this.ready(dt,A,B)
   const u=cos(this.a),v=sin(this.a),kind=this.kind
   let dx=A.x,dy=A.y,turn=spin
   if(this.duo){
     dx=(dx+B.x)/2;dy=(dy+B.y)/2
     turn=((B.x-A.x)*-v+(B.y-A.y)*u)*.5
   }else{
     // Bimo braces the heading chosen by the player. No lateral autopilot,
     // no motion while idle, and no return to a prescribed route angle.
     if(spin){this.turnHold=.37;this.yielding=true;this.aim=this.a}
     else{
       if(this.turnHold>0||this.pressure>.1)this.aim=this.a
       this.turnHold=max(0,this.turnHold-dt)
       this.yielding=this.turnHold>0||dy>.12
       if(!this.yielding&&hypot(dx,dy)>.15)turn=clamp((this.aim-this.a)*2.1,-.4,.4)
     }
     this.assist=abs(turn)>.13&&!spin?{type:'turn',sign:sign(turn)}:null
   }
   const brake=kind==='kulkas'&&this.pulse>0
   const pace=brake?.346:kind==='kasur'?1-this.fold*.275:kind==='akuarium'&&this.pulse>0?.78:1
   const speed=this.cargo.speed*pace/this.route.heavy
   const torque=this.cargo.turn*turn*(kind==='kasur'?1+this.fold*.32:1)
   const inertia=kind==='kulkas'?(brake?12:dx*this.vx+dy*this.vy< -8?4.7:3.3):
     kind==='akuarium'?5.9:kind==='kasur'?10.55:7.64
   const water=kind==='akuarium'?this.water:0
   const lateral=dy*u-dx*v
   const drift=water*14
   const wx=dx*speed+u*drift,wy=dy*speed+v*drift
   const target=torque-(spin?0:water*lateral*.38+(this.wing?this.hinge*.039:0))
   const vx=this.vx,vy=this.vy
   const k=smooth(inertia,dt)
   this.vx+=(wx-this.vx)*k;this.vy+=(wy-this.vy)*k
   this.w+=(target-this.w)*smooth(kind==='kulkas'?(turn?5.2:6.9):13.4,dt)
   const x0=this.x,y0=this.y,a0=this.a
   this.x+=this.vx*dt;this.y+=this.vy*dt;this.a+=dt*this.w
   const c=resolve(this,this.solids,wx,wy,target)
   if(c){
     // When the open plank and a hand brace against opposite corners, the
     // rigid-body iterations can leave the hinge pressing into a jamb.
     // Let the hinge give a little before rejecting any unresolved step.
     let blocked=deepest(this,this.solids)
     if(blocked&&this.wing&&this.open>.01){
        const before=this.open
        this.open=max(0,before-.024)
        if(deepest(this,this.solids))this.open=before
        else{blocked=null;this.hinge=min(0,this.hinge);this.held=true}
     }
     if(blocked){
       this.x=x0;this.y=y0;this.a=a0
       this.vx=this.vy=this.w=0
     }
   }
   const ax=(this.vx-vx)/dt,ay=(this.vy-vy)/dt
   this.tilt+=(clamp((ay*u-ax*v)/560,-2,2)-this.tilt)*smooth(14,dt)
   this.effort+=(clamp(hypot(ax,ay)/360+.4*abs(this.w),0,1)-this.effort)*smooth(14,dt)
   if(kind==='akuarium')this.slosh(dt,(ax*u+ay*v)/133)
   if(this.phase!=='run')return
   this.carriers(dt,A,B,target)
   this.contacts(c,dt)
   if(this.phase!=='run')return
   this.s=clamp(-this.y,0,this.route.finish)
   if(this.gate&&this.s>=this.gate.s)this.cross(this.gate)
   if(this.phase!=='run')return
   if(this.s>=this.route.finish){
      this.phase='done';this.notify('win',this.x,this.y)
   }
 }
}

