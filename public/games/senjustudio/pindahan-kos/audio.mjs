
let ctx,master,theme,bus,vox,effects,speech,bed,loop,noise,media,soft=false
let tension=0,adapted=0,hitDuck=0,paused=false
const mix={music:1,fx:1,voice:1,muted:false}
const quietNow=()=>muted||mix.muted||document.hidden
export function portalMix(message){
 for(const key of ['music','fx','voice']){
   if(Number.isFinite(message[key]))mix[key]=Math.max(0,Math.min(1,message[key]))
 }
 if(typeof message.muted==='boolean')mix.muted=message.muted
 if(mix.muted)resetSounds()
 volume()
}
// Live filtering and tempo changes on the existing local recording. One
// transport for the entire page, independent buses for voices and foley.
function score(){
 const now=ctx.currentTime
 const p=soft?0:tension
 bed.frequency.setTargetAtTime(soft?2800:11900+4100*p,now,.11)
 if(loop){
   const rate=loop.playbackRate
   if(paused){
     rate.cancelScheduledValues(now)
     rate.setValueAtTime(0,now+.08)
   }else{
     if(rate.value<.5)rate.setValueAtTime(.993,now)
     rate.setTargetAtTime(soft?.966:.993+.051*p,now,.22)
   }
 }
 const gain=paused?0:(soft?.22:.59+p*.051)*mix.music*(now<hitDuck?.56:1)
 theme.gain.setTargetAtTime(gain,now,paused||!mix.music?.007:now<hitDuck?.042:.147)
}
export function adapt(g){
 if(!ctx||soft)return
 if(ctx.currentTime<adapted)return
 adapted=ctx.currentTime+.112
 const cargo=g.cargo
 const p=cargo?Math.min(1,Math.max(0,(204-g.gap)/170))*Number(g.passed<3)
   :g.door?g.pivot?.95:.37:g.cp?Math.max(.22,g.hop):0
 const effort=Math.min(1,Math.hypot(g.vx,g.vy)/140+Math.abs(g.w)*.18)
 const want=Math.max(g.pressure,(100-g.health)/100,p*.68+effort*.32)
 tension+=(want-tension)*.52
 score()
}
const buffers={},voices=new Set(),cooldown=new Map()
export let muted=false
try{muted=localStorage.getItem('kos11-senyap')==='ya'}catch{}
const asset=n=>globalThis.kosSounds?.[n]||'./assets/'+n+'.mp3'
function volume(){
 if(media){
   media.gang.volume=(soft?.2:.58)*mix.music
   for(const track of [media.oyen,media.kriuk])track.volume=(track.baseLevel||.38)*mix.fx
   if(paused||quietNow())Object.values(media).forEach(track=>track.pause())
   else if(media.gang.paused)media.gang.play().catch(()=>{})
 }
 if(!ctx)return
 master.gain.setTargetAtTime(quietNow()?0:.91,ctx.currentTime,.011)
 effects.gain.setTargetAtTime(mix.fx,ctx.currentTime,.009)
 speech.gain.setTargetAtTime(mix.voice,ctx.currentTime,.009)
 score()
}
export function quiet(value,freeze=false){
 soft=value
 if(freeze&&!paused)resetSounds()
 if(!freeze&&paused&&loop)loop.playbackRate.cancelScheduledValues(ctx.currentTime)
 paused=freeze
 volume()
}
export function mute(){
 muted=!muted
 try{localStorage.setItem('kos11-senyap',muted?'ya':'tidak')}catch{}
 if(muted)resetSounds()
 volume()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)resetSounds()
 volume()
 if(!ctx)return
 if(document.hidden)ctx.suspend().catch(()=>{})
 else ctx.resume().catch(()=>{})
})
export function resetSounds(){
 if(media){media.oyen.pause();media.kriuk.pause()}
 cooldown.clear()
 tension=adapted=hitDuck=0
 if(!ctx)return
 const now=ctx.currentTime
 if(bus)bus.gain.setTargetAtTime(0,now,.003)
 if(vox)vox.gain.setTargetAtTime(0,now,.003)
 for(const v of voices){
   try{v.stop(now+.013)}catch{}
 }
 voices.clear()
 bus=ctx.createGain();bus.connect(effects)
 vox=ctx.createGain();vox.connect(speech)
}
function htmlFallback(){
 if(!media){
   media=Object.fromEntries(['gang','kriuk','oyen'].map(n=>[n,new Audio(asset(n))]))
   media.gang.loop=true
 }
 volume()
}
export function unlock(){
 if(!ctx){
   const Api=window.AudioContext||window.webkitAudioContext
   if(!Api||media)return htmlFallback()
   try{ctx=new Api()}catch{return htmlFallback()}
   master=ctx.createGain();master.gain.value=quietNow()?0:.91;master.connect(ctx.destination)
   theme=ctx.createGain();theme.gain.value=0;theme.connect(master)
   effects=ctx.createGain();effects.gain.value=mix.fx;effects.connect(master)
   speech=ctx.createGain();speech.gain.value=mix.voice;speech.connect(master)
   bed=ctx.createBiquadFilter();bed.type='lowpass';bed.Q.value=-2;bed.connect(theme)
   resetSounds();volume()
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const data=noise.getChannelData(0)
   for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1
   for(let n of ['oyen','kriuk','gang']){
     const read=typeof ggClip==='function'?ggClip:fetch
     read(asset(n)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
       buffers[n]=b
       if(n==='gang'){
         const s=ctx.createBufferSource();s.buffer=b;s.loop=true
         loop=s;s.connect(bed);s.start();score()
       }
     }).catch(()=>{})
   }
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function play(node,when,span=0,offset=0){
 voices.add(node)
 node.onended=()=>{voices.delete(node);node.disconnect()}
 if(offset)node.start(when,offset)
 else node.start(when)
 if(span)node.stop(when+span)
}
function output(pan,route=bus){
 if(!ctx.createStereoPanner||Math.abs(pan)<.02)return route
 const channel=ctx.createStereoPanner()
 channel.pan.value=Math.max(-1,Math.min(1,pan));channel.connect(route)
 return channel
}
function sample(out,name,rate,level){
 if(!buffers[name])return
 const src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=buffers[name];src.playbackRate.value=rate;g.gain.value=level
 src.connect(g).connect(out)
 play(src,ctx.currentTime)
}
function swoop(out,start,end,len,level,type='sine',delay=0){
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.011)
 g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(out)
 play(o,t,len+.02)
}
function friction(out,freq,end,len,level,delay=0,type='lowpass',attack=.004){
 const t=ctx.currentTime+delay,o=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter()
 o.buffer=noise;f.type=type;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+attack)
 g.gain.exponentialRampToValueAtTime(.0002,t+len)
 o.connect(f).connect(g).connect(out);play(o,t,len+.002,Math.random()*.3)
}
// A pitched, vowel-shaped exertion sound. No recorded voice.
function puff(out,low=false){
 const t=ctx.currentTime,src=ctx.createOscillator(),gain=ctx.createGain()
 const base=low?109:149
 src.type='sawtooth';src.frequency.setValueAtTime(base*.76,t)
 src.frequency.exponentialRampToValueAtTime(base*1.55,t+.11)
 src.frequency.exponentialRampToValueAtTime(base*.82,t+.32)
 for(const n of [490,1120,2420]){
   let f=ctx.createBiquadFilter()
   f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(n*.72,t)
   f.frequency.linearRampToValueAtTime(n,t+.16);f.frequency.linearRampToValueAtTime(n*.6,t+.32)
   src.connect(f).connect(gain)
 }
 gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.21,t+.045)
 gain.gain.linearRampToValueAtTime(.33,t+.18);gain.gain.exponentialRampToValueAtTime(.001,t+.32)
 gain.connect(out);play(src,t,.33)
}
const spacing={hinge:.62,slosh:.43,rattle:.35,brake:.52,spring:.52,latch:.52,water:.52,wheel:.2,fan:1.1,tap:.06,step:.049,cloth:.45,rustle:.26,grunt:.88,wood:1.1,near:.68,meow:1.3,scrape:.22}
export function sfx(which,pan=0,side=0){
 if(quietNow())return
 if(media){
   const cat=which==='meow'
   if(cat||['start','wood','bonk','fall'].includes(which)){
     const sound=cat?media.oyen:media.kriuk
     sound.baseLevel=cat?.55:which==='fall'?.65:.29
     sound.volume=sound.baseLevel*mix.fx
     sound.currentTime=0
     sound.play().catch(()=>{})
   }
   return
 }
 if(!ctx)return
 const t=ctx.currentTime
 if(t<(cooldown.get(which)||0))return
 cooldown.set(which,t+(spacing[which]||.08))
 if(['fall','spill','rattle','win','meow','grunt','neat'].includes(which)){
   hitDuck=t+(which==='win'?.68:.37);score()
 }
 const out=output(pan)
 switch(which){
 case 'brake':
   friction(out,4200,640,.42,.32,0,'bandpass',.063)
   friction(out,800,190,.25,.38,.09)
   swoop(out,1100,415,.46,.067,'triangle')
   swoop(out,116,52,.26,.17,'sine',.19)
   break
 case 'wheel':
   for(const t of [0,.117]){friction(out,900,160,.13,.34,t);swoop(out,142,75,.12,.17,'triangle',t)}
   break
 case 'rattle':
   friction(out,1330,200,.39,.49);swoop(out,133,48,.42,.36,'triangle')
   for(const [i,hz] of [1280,1160,2030,1610,780].entries())swoop(out,hz,hz*.72,.17,.082,'sine',.12+i*.062)
   break
 case 'spring':
   friction(out,2950,430,.37,.25)
   for(const [i,hz] of [168,256,185,220].entries())swoop(out,hz,hz*(i%2?.61:2.28),.195,.135/(1+i*.48),'triangle',i*.09)
   break
 case 'fan':
   friction(out,360,2600,.64,.33,0,'bandpass',.22)
   friction(out,1030,280,.71,.24,.26,'bandpass',.13)
   break
 case 'hinge':
   sample(out,'kriuk',1.32,.33)
   swoop(out,536,343,.43,.058,'sawtooth',.04)
   break
 case 'latch':
   friction(out,2700,480,.18,.45)
   swoop(out,367,182,.25,.14,'triangle');swoop(out,1320,830,.08,.08,'sine',.094)
   break
 case 'snap':
   friction(out,4750,1300,.12,.4);swoop(out,223,90,.17,.13,'triangle')
   break
 case 'water':{
   // A net drops in, followed by three resonant bubbles returning upward.
   friction(out,2260,280,.31,.19,0,'bandpass',.026)
   for(const [j,f] of [315,531,388].entries()){
      const offset=.034+j*.108
      swoop(out,f*.87,f*2.15,.129,.168-j*.018,'sine',offset)
      swoop(out,f*2.2,f*3.4,.088,.047,'sine',offset+.014)
   }
   break
 }
 case 'drain':case 'slosh':case 'spill':{
   const spill=which==='spill',small=which==='drain'
   friction(out,small?1800:940,4500,spill?.69:.38,spill?.34:small?.14:.2,0,'bandpass',.081)
   if(spill)friction(out,3730,530,.63,.26,.17,'lowpass',.07)
   for(let j=0;j<(spill?9:small?2:4);j++){
      const f=(small?160:360)+j*63+84*Math.cos(j*1.41)
      swoop(out,f,f*1.7,.077+j*.009,.09/(1+j*.25),'sine',.045*j)
   }
   break
 }
 case 'neat':
   swoop(out,776,806,.18,.075);swoop(out,1140,1170,.23,.065,'sine',.062)
   break
 case 'past':friction(out,640,1940,.19,.19,.025,'bandpass',.04);break
 case 'tap':swoop(out,420,880,.105,.11);friction(out,1550,590,.05,.11);break
 case 'start':puff(output(pan,vox));sample(out,'kriuk',.95,.27);break
 case 'grunt':puff(output(pan,vox),side===1);break
 case 'step':
   friction(out,side===1?790:1150,280,.115,.185)
   friction(out,side===1?1870:2450,1260,.056,.073,.041)
   swoop(out,side===1?137:174,77,.095,.054,'triangle')
   break
 case 'wood':sample(out,'kriuk',.71+Math.random()*.2,.29);break
 case 'meow':sample(out,'oyen',.93+Math.random()*.17,.42);break
 case 'land':
   friction(out,540,154,.16,.35);swoop(out,305,112,.21,.148,'triangle')
   swoop(out,124,247,.09,.067,'sine',.12)
   break
 case 'bonk':
   friction(out,1120,340,.26,.56);swoop(out,185,52,.34,.32,'triangle')
   sample(out,'kriuk',.85,.35);cooldown.set('wood',t+1.14);break
 case 'scrape':
   friction(out,800,320,.29,.31,.01,'bandpass',.095)
   friction(out,1620,940,.21,.153,.055,'bandpass',.071)
   for(let k=0;k<6;k++)friction(out,1180,340,.046,.144,.014+k*.031)
   swoop(out,246,123,.26,.037,'sawtooth',.029)
   break
 case 'cloth':
   cooldown.set('rustle',t+.37)
   friction(out,5100,890,.38,.204,.02,'bandpass',.028)
   friction(out,1800,4600,.23,.175,.116,'bandpass',.07)
   swoop(out,530,171,.29,.128,'triangle')
   friction(out,3500,1510,.08,.24,.154)
   break
 case 'rustle':friction(out,3710,1640,.38,.14,0,'bandpass',.047);break
 case 'freed':case 'near':
   friction(out,510,2450,.33,.156,0,'bandpass',.103)
   swoop(out,480,1040,.21,.116,'sine',.05)
   break
 case 'pivot':
   friction(out,2300,740,.17,.34)
   swoop(out,211,120,.19,.16)
   swoop(out,760,1020,.28,.123,'sine',.07)
   break
 case 'unpin':swoop(out,515,224,.19,.115);break
 case 'save':case 'win':{
   for(const [i,hz] of (which==='win'?[523,659,784,1046]:[659,988]).entries()){
     swoop(out,hz,hz,.54,.115,'sine',i*.103);swoop(out,hz*2,hz*2,.195,.026,'sine',i*.103)
   }
   break
 }
 case 'fall':
   friction(out,1200,530,.48,.65);friction(out,690,217,.45,.47,.16)
   swoop(out,208,43,.57,.36,'triangle');sample(out,'kriuk',.6,.55);break
 }
}
