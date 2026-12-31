
let ctx,master,theme,bus,noise,media,soft=false
const buffers={},voices=new Set(),cooldown=new Map()
export let muted=false
try{muted=localStorage.getItem('kos11-senyap')==='ya'}catch{}
const asset=n=>globalThis.kosSounds?.[n]||'./assets/'+n+'.mp3'
function volume(){
 if(media){
   media.gang.volume=soft?.2:.58
   if(muted||document.hidden)Object.values(media).forEach(track=>track.pause())
   else if(media.gang.paused)media.gang.play().catch(()=>{})
 }
 if(!ctx)return
 master.gain.setTargetAtTime(muted||document.hidden?0:.91,ctx.currentTime,.011)
 theme.gain.setTargetAtTime(soft?.22:.59,ctx.currentTime,.12)
}
export function quiet(value){soft=value;volume()}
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
 if(!ctx)return
 const now=ctx.currentTime
 if(bus)bus.gain.setTargetAtTime(0,now,.003)
 for(const v of voices){
   try{v.stop(now+.013)}catch{}
 }
 voices.clear()
 bus=ctx.createGain();bus.connect(master)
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
   master=ctx.createGain();master.gain.value=muted?0:.91;master.connect(ctx.destination)
   theme=ctx.createGain();theme.connect(master)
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
         s.connect(theme);s.start()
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
function output(pan){
 if(!ctx.createStereoPanner||Math.abs(pan)<.02)return bus
 const channel=ctx.createStereoPanner()
 channel.pan.value=pan;channel.connect(bus)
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
const spacing={tap:.06,step:.049,cloth:.45,rustle:.26,grunt:.88,wood:1.1,near:.68,meow:1.3,scrape:.22}
export function sfx(which,pan=0,side=0){
 if(muted||document.hidden)return
 if(media){
   const cat=which==='meow'
   if(cat||['start','wood','bonk','fall'].includes(which)){
     const sound=cat?media.oyen:media.kriuk
     sound.volume=cat?.55:which==='fall'?.65:.29
     sound.currentTime=0
     sound.play().catch(()=>{})
   }
   return
 }
 if(!ctx)return
 const t=ctx.currentTime
 if(t<(cooldown.get(which)||0))return
 cooldown.set(which,t+(spacing[which]||.08))
 const out=output(pan)
 switch(which){
 case 'tap':swoop(out,420,880,.105,.11);friction(out,1550,590,.05,.11);break
 case 'start':puff(out);sample(out,'kriuk',.95,.27);break
 case 'grunt':puff(out,side===1);break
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
