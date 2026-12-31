// Musik dan bisik memakai rekaman orisinal lokal. Foley pendek disintesis per aksi.
let ctx,master,filter,track,gain,rustle,noise,loading,media
export let muted=false
try{muted=localStorage.getItem('pd-muted')==='yes'}catch{}
let level=0,paused=false
let lastWheel=-1
const effects=new Set()
function playNode(b){
 effects.add(b)
 b.onended=()=>{effects.delete(b);b.disconnect()}
}
function cancelEffects(){
 if(media)media.gossip.pause()
 if(!ctx)return
 for(const b of effects){try{b.stop()}catch{}}
 effects.clear()
}
function stereo(pan){
 if(!ctx.createStereoPanner||Math.abs(pan)<.02)return master
 const node=ctx.createStereoPanner()
 node.pan.value=Math.max(-.93,Math.min(.93,pan))
 node.connect(master)
 return node
}
export function quiet(){mix(0,true)}
export function reset(){
 cancelEffects()
 lastWhisper=-5;lastWheel=-1;foot=0
}

export function unlock(){
 if(!window.AudioContext&&!window.webkitAudioContext){
   if(!media){
     media={organ:new Audio('assets/organ.mp3'),gossip:new Audio('assets/gosip.mp3')}
     media.organ.loop=true
     media.gossip.volume=.34
     document.addEventListener('visibilitychange',unlock)
   }
   mix(level,paused)
   if(document.hidden||muted){media.organ.pause();media.gossip.pause()}
   else if(media.organ.paused)media.organ.play().catch(()=>{})
   return
 }
 if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=muted?0:.8
   const comp=ctx.createDynamicsCompressor()
   master.connect(comp);comp.connect(ctx.destination)
   filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1320;filter.Q.value=.12
   gain=ctx.createGain();gain.gain.value=.4;filter.connect(gain).connect(master)
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   const decode=async name=>ctx.decodeAudioData(await (await fetch('./assets/'+name+'.mp3')).arrayBuffer())
   loading=decode('organ').then(b=>{
     track=ctx.createBufferSource();track.buffer=b;track.loop=true
     track.connect(filter);track.start();mix(level,paused)
   }).catch(()=>{})
   decode('gosip').then(b=>rustle=b).catch(()=>{})
 }
 if((ctx.state==='suspended'||ctx.state==='interrupted')&&!document.hidden)ctx.resume().catch(()=>{})
}
export function mute(){
 muted=!muted
 if(media)unlock()
 try{localStorage.setItem('pd-muted',muted?'yes':'no')}catch{}
 if(muted)cancelEffects()
 if(master)master.gain.setTargetAtTime(muted?0:.8,ctx.currentTime,.025)
}
export function background(){cancelEffects();if(media)media.organ.pause();if(ctx)ctx.suspend().catch(()=>{})}
export function mix(danger=0,quiet=false){
 level=danger;paused=quiet
 if(media){
   const vol=quiet?.14:.32+Math.min(1,Math.max(0,danger))*.09
   if(Math.abs(media.organ.volume-vol)>.002)media.organ.volume=vol
 }
 if(!ctx)return
 const t=ctx.currentTime
 filter.frequency.setTargetAtTime(quiet?580:1220+danger**1.22*7370,t,.045)
 gain.gain.setTargetAtTime(quiet?.18:.42+danger*.085,t,.13)
 if(track)track.playbackRate.setTargetAtTime(quiet?.95:1+danger*.115,t,.09)
}
function beep(f,end,duration,vol,kind='sine',delay=0,pan=0){
 const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 osc.type=kind;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 playNode(osc);osc.connect(g).connect(stereo(pan));osc.start(t);osc.stop(t+duration+.01)
}
function grit(freq,duration,vol,delay=0,q=.7,pan=0){
 const t=ctx.currentTime+delay,b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 b.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 playNode(b);b.connect(f).connect(g).connect(stereo(pan));b.start(t,Math.random()*.4,duration)
}
function whisper(vol,pan=0){
 if(!rustle)return
 const b=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime
 b.buffer=rustle;b.playbackRate.value=.91+Math.random()*.13
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.12);g.gain.linearRampToValueAtTime(0,t+1.85)
 playNode(b);b.connect(g).connect(stereo(pan));b.start(t,Math.random()*5,2)
}
let lastWhisper=-5,foot=0
export function cartSound(g){
 const o=g.cart
 if(!ctx||muted||!o||g.outcome||Math.abs(o.vx)<16)return
 const k=Math.floor(o.wheel*1.1)
 if(k===lastWheel)return
 lastWheel=k
 const dx=o.x-g.hero.x,dy=o.y-g.hero.y
 const pan=dx/230,vol=Math.min(1,Math.abs(o.vx)/110)*(.09+.91/(1+Math.hypot(dx,dy)/180))
 // Small caster clacking over tile joints, plus a loose metal lid once per turn.
 grit(780,.092,.105*vol,0,1.3,pan)
 beep(173,90,.085,.078*vol,'sine',.01,pan)
 if(k%4===0){
   beep(1210,1160,.13,.039*vol,'sine',.024,pan)
   beep(1710,1630,.15,.026*vol,'sine',.045,pan)
 }
}
export function sound(id,g){
 if(media&&!muted&&!document.hidden&&['hide','caught','seen'].includes(id)){
   const now=performance.now()*.001
   if(id==='caught'||now-lastWhisper>1.95){
     lastWhisper=now
     media.gossip.currentTime=0;media.gossip.play().catch(()=>{})
   }
   return
 }
 if(!ctx||muted)return
 const pan=(g?.cause?.x-g?.hero?.x)/185||0
 const wheels=(g?.cart?.x-g?.hero?.x)/210||0
 switch(id){
 case 'step':
   foot=1-foot
   beep(135+foot*23,58,.085,.19);grit(840+foot*460,.11,.16);grit(3700,.065,.063,.024)
   break
 case 'tap':beep(450,810,.075,.08);break
 case 'ui':grit(1800,.095,.15);beep(640,410,.115,.19,'triangle');break
 case 'hide':grit(2200,.33,.09);grit(3000,.09,.22,.15);beep(1660,1660,.11,.075,'triangle',.17);break
 case 'bag':beep(890,1320,.21,.16);beep(1580,1610,.35,.11,'sine',.066);break
 case 'photo':
   grit(2400,.065,.85);grit(970,.12,.7,.095);beep(1020,430,.16,.18,'triangle',.09);beep(1930,1930,.075,.1,'sine',.18);break
 case 'seen':
   if(ctx.currentTime-lastWhisper>1.95){lastWhisper=ctx.currentTime;whisper(.66,pan)}
   beep(365,1020,.25,.17,'triangle',0,pan);grit(620,.24,.14,0,.7,pan);break
 case 'caught':
   grit(720,.45,.6);beep(186,56,.66,.42);beep(990,129,.59,.23,'sawtooth');if(ctx.currentTime-lastWhisper>1.85)whisper(.55,pan);break
 case 'shake':
   grit(810,.15,.73);grit(3000,.14,.36,.03);beep(340,97,.15,.34);break
 case 'join':
   beep(560,735,.14,.17,'triangle',0,wheels);grit(1350,.1,.11,.01,1,wheels);break
 case 'brake':
   beep(1390,570,.41,.11,'triangle',0,wheels);grit(3200,.3,.12,0,1.6,wheels)
   beep(1640,1630,.24,.12,'sine',.19,wheels);beep(2200,2130,.28,.06,'sine',.2,wheels);break
 case 'alight':
   beep(155,65,.18,.29,'triangle',0,wheels);grit(960,.17,.23,.03,.7,wheels);break
 case 'escape':
   grit(1580,.48,.27,0,.89);beep(720,244,.32,.11,'sine',.01);break
 case 'won':
   grit(6500,.54,.18)
   for(let i=0;i<4;i++)beep(530+i*195,680+i*258,.35,.15,'sine',i*.092)
   break
 }
}
