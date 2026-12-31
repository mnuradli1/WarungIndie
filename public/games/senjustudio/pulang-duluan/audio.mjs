// Musik dan bisik memakai rekaman orisinal lokal. Foley pendek disintesis per aksi.
let ctx,master,filter,track,gain,rustle,noise,loading,media,musicBus,fxBus,voiceBus
const levels={music:1,fx:1,voice:1,muted:false}
const silent=()=>muted||levels.muted
let mood=''
function updateGains(){
 const vol=silent()?0:.8
 if(ctx){
   const time=ctx.currentTime
   for(const [n,v] of [[master,vol],[musicBus,levels.music],[fxBus,levels.fx],[voiceBus,levels.voice]])
     n.gain.setTargetAtTime(v,time,.016)
 }
 if(media){
   media.gossip.volume=silent()?0:levels.voice*.34
   mix(level,paused,mood)
   if(silent()){media.organ.pause();media.gossip.pause()}
   else if(!document.hidden&&media.organ.paused)media.organ.play().catch(()=>{})
 }
 if(silent())cancelEffects()
}
export function portalMix(next){Object.assign(levels,next);updateGains()}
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
function stereo(pan,bus=fxBus){
 if(!ctx.createStereoPanner||Math.abs(pan)<.02)return bus
 const node=ctx.createStereoPanner()
 node.pan.value=Math.max(-.93,Math.min(.93,pan))
 node.connect(bus)
 return node
}
export function quiet(){mix(0,true)}
export function reset(){
 cancelEffects()
 lastWhisper=-5;lastWheel=-1;foot=0;mood=''
}

export function unlock(){
 if(!window.AudioContext&&!window.webkitAudioContext){
   if(!media){
     media={organ:new Audio('assets/organ.mp3'),gossip:new Audio('assets/gosip.mp3')}
     media.organ.loop=true
     media.gossip.volume=levels.voice*.34
     document.addEventListener('visibilitychange',unlock)
   }
   mix(level,paused,mood)
   if(document.hidden||silent()){media.organ.pause();media.gossip.pause()}
   else if(media.organ.paused)media.organ.play().catch(()=>{})
   return
 }
 if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=silent()?0:.8
   const channel=vol=>{const b=ctx.createGain();b.gain.value=vol;b.connect(master);return b}
   musicBus=channel(levels.music);fxBus=channel(levels.fx);voiceBus=channel(levels.voice)
   const comp=ctx.createDynamicsCompressor()
   master.connect(comp);comp.connect(ctx.destination)
   filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1320;filter.Q.value=.12
   gain=ctx.createGain();gain.gain.value=.4;filter.connect(gain).connect(musicBus)
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   const decode=async name=>ctx.decodeAudioData(await (await fetch('./assets/'+name+'.mp3')).arrayBuffer())
   loading=decode('organ').then(b=>{
     track=ctx.createBufferSource();track.buffer=b;track.loop=true
     track.connect(filter);track.start();mix(level,paused,mood)
   }).catch(()=>{})
   decode('gosip').then(b=>rustle=b).catch(()=>{})
 }
 if((ctx.state==='suspended'||ctx.state==='interrupted')&&!document.hidden)ctx.resume().catch(()=>{})
}
export function mute(){
 muted=!muted
 try{localStorage.setItem('pd-muted',muted?'yes':'no')}catch{}
 updateGains()
}
export function background(){cancelEffects();if(media)media.organ.pause();if(ctx)ctx.suspend().catch(()=>{})}
export function mix(danger=0,quiet=false,style=mood){
 level=danger;paused=quiet;mood=style
 const slow=style==='sneak',rush=style==='sawer'
 if(media){
   const vol=silent()?0:levels.music*(quiet?.14:.32+Math.min(1,Math.max(0,danger))*.09)
   if(Math.abs(media.organ.volume-vol)>.002)media.organ.volume=vol
 }
 if(!ctx)return
 const t=ctx.currentTime
 filter.frequency.setTargetAtTime(quiet?580:(slow?880:rush?2980:1220)+danger**1.22*7370,t,.045)
 gain.gain.setTargetAtTime(quiet?.18:(slow?.36:rush?.47:.42)+danger*.085,t,.13)
 if(track)track.playbackRate.setTargetAtTime(quiet?.95:(slow?.976:rush?1.052:1)+danger*.115,t,.09)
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
 playNode(b);b.connect(g).connect(stereo(pan,voiceBus));b.start(t,Math.random()*5,2)
}
let lastWhisper=-5,foot=0
export function cartSound(g){
 const o=g.cart
 if(!ctx||silent()||!o||g.outcome||Math.abs(o.vx)<16)return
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
 if(media&&!silent()&&!document.hidden&&['hide','caught','seen'].includes(id)){
   const now=performance.now()*.001
   if(id==='caught'||now-lastWhisper>1.95){
     lastWhisper=now
     media.gossip.currentTime=0;media.gossip.play().catch(()=>{})
   }
   return
 }
 if(!ctx||silent())return
 const pan=(g?.cause?.x-g?.hero?.x)/185||0
 const wheels=(g?.cart?.x-g?.hero?.x)/210||0
 const coin=(g?.op?.shot?.x-g?.hero?.x)/340||0
 const echo=(g?.op?.reaction?.x-g?.hero?.x)/300||0
 switch(id){
 case 'step':
   foot=1-foot
   if(g?.hero?.sneak){
     grit(640+foot*240,.145,.1,0,1.5)
     beep(109+foot*14,67,.083,.105)
     if(g.hero.tray&&!foot)beep(2160,1800,.12,.024,'sine',.035)
     break
   }
   beep(135+foot*23,58,.085,.19);grit(840+foot*460,.11,.16);grit(3700,.065,.063,.024)
   break
 case 'danu':
   grit(515,.24,.22);beep(870,743,.21,.095,'sine',.07)
   for(let i=0;i<3;i++)beep(1660+i*370,1520+i*350,.34,.058,'sine',.53+i*.073)
   grit(4610,.27,.12,.67);break
 case 'rara':
   grit(630,.22,.19);grit(2700,.091,.45,.29);grit(990,.13,.55,.4)
   beep(1100,1490,.16,.105,'sine',.68);grit(3410,.22,.18,.72);break
 case 'pace':
   grit(g.hero.sneak?430:1340,.14,.15);beep(g.hero.sneak?288:144,g.hero.sneak?129:326,.16,.13);break
 case 'sawer':
   grit(1380,.22,.28,0,1.7,coin);beep(560,1710,.2,.11,'triangle',0,coin);break
 case 'clink':
   for(let j=0;j<3;j++){
     const v=.14/(1+j)
     beep(1774,1750,.34,v,'sine',j*.096,coin)
     beep(3130,2980,.2,v*.65,'sine',j*.096,coin)
     grit(4280,.07,v*1.3,j*.096,1.6,coin)
   }
   break
 case 'relay':
   grit(1320,.16,.15,0,.8,echo)
   beep(383+g.op.echoes*38,762,.18,.075,'triangle',0,echo)
   if(ctx.currentTime-lastWhisper>2){whisper(.57,echo);lastWhisper=ctx.currentTime}
   break
 case 'key':
   for(let j=0;j<4;j++)beep([1810,1430,2720,2310][j],1500,.26,.098,'sine',.055*j)
   grit(3790,.22,.17);break
 case 'order':grit(1850,.14,.11);beep(525,867,.19,.073,'triangle');beep(769,727,.26,.08,'triangle',.14);break
 case 'locked':grit(560,.2,.42);beep(213,105,.24,.24);break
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
