// Two continuous sources (rain and current score), independent cue groups.
// The tape voice uses a single looped source throughout a drag.
let ctx,bus,noise,music,roof,media,tapeStop,ambienceOutside=false,cinema=false,readyAt=0
const clips={},waiting=new Map(),voices=new Set()
let muted=false,score='gang',tape=null,latest=-1,serial=0,unfocused=false,lastCut=-1
let channels,colour,zone='rekam',premium=false,paused=false
const portal={music:1,fx:1,voice:1,muted:false}
const silenced=()=>muted||portal.muted
const fields=['fx','music','voice']
export function applyMix(payload){
 for(const key of fields)if(Number.isFinite(payload[key])&&payload[key]>=0&&payload[key]<=1)portal[key]=payload[key]
 if(typeof payload.muted==='boolean')portal.muted=payload.muted
 if(silenced()||portal.fx===0)stopSounds()
 if(media)fallback()
 if(!ctx)return
 const at=ctx.currentTime
 for(const key of fields){
  const level=channels[key].gain
  level.cancelScheduledValues(at)
  level.setTargetAtTime(portal[key],at,.006)
 }
 setVolume()
}
export function mood(where='rekam',pause=false){
 const same=zone===where&&paused===pause
 zone=where;paused=pause
 if(!same)ambience(ambienceOutside,cinema)
}
function gain(v,parent=channels.fx){
 const node=ctx.createGain()
 node.gain.value=v;node.connect(parent)
 return node
}
function stopSource(src,duration=.018){
 if(!src||src.ending)return
 src.ending=true
 const at=ctx.currentTime
 const volume=src.fader?.gain
 if(volume){
  if(volume.cancelAndHoldAtTime)volume.cancelAndHoldAtTime(at)
  else{volume.cancelScheduledValues(at);volume.setValueAtTime(volume.value,at)}
  volume.linearRampToValueAtTime(0,at+duration)
 }
 try{src.stop(at+duration+.003)}catch{}
 voices.delete(src)
}
function attach(src,g,channel){
 src.fader=g;src.group=channel
 if(channel!=='base')voices.add(src)
 src.onended=()=>{voices.delete(src);src.disconnect();g.disconnect();if(src===tape)tape=null}
}
// Some output devices emit a short prefill and then stop their clock
// while the driver opens. Schedule the sources past that first block.
// The master itself starts at its real level even when no source is live.
function soundTime(){return Math.max(ctx.currentTime,readyAt)}
function sample(key,vol,rate=1,from=0,len,channel='effect'){
 if(!clips[key])return null
 const src=ctx.createBufferSource(),g=gain(vol,channel==='base'&&key!=='atap'?colour:channel==='voice'?channels.voice:channels.fx)
 src.buffer=clips[key];src.playbackRate.value=rate
 src.loop=channel==='base'||channel==='tape'
 if(channel==='tape'){src.loopStart=.88;src.loopEnd=3.22}
 src.connect(g);attach(src,g,channel)
 if(len){
  const dur=len/rate,at=soundTime()
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.009)
  g.gain.setValueAtTime(vol,at+dur-.028);g.gain.linearRampToValueAtTime(0,at+dur)
  src.start(at,from,len)
 }else src.start(soundTime(),from)
 return src
}
// Give the mechanical belt a little pitch wander without scheduling new
// nodes during a drag. Only the loop portion of the local effect is coloured.
function belt(buf){
 const rate=buf.sampleRate,begin=Math.round(.88*rate),end=Math.min(buf.length,Math.round(3.22*rate))
 const x=buf.getChannelData(0),y=buf.numberOfChannels>1?buf.getChannelData(1):null
 const tau=2*Math.PI
 for(let i=begin;i<end;i++){
  const f=(i-begin)/(end-begin),p=tau*f
  const wobble=p*747+5*Math.sin(4*p)+.78*Math.sin(27*p)+.15*Math.sin(96*p)
  const fade=Math.min(1,f*60,(1-f)*60)
  const rub=(Math.sin(wobble)+.43*Math.sin(wobble*2)+.17*Math.sin(wobble*5))*fade*(.0062+.00097*Math.sin(p*85))
  x[i]+=rub
  if(y)y[i]+=rub*.93
 }
 return buf
}
async function fetchClip(key){
 if(clips[key])return clips[key]
 if(!waiting.has(key))waiting.set(key,(async()=>{
  try{
   const f=await fetch('audio/'+key+'.mp3')
   if(!f.ok)throw Error(f.status)
   const buf=await ctx.decodeAudioData(await f.arrayBuffer())
   clips[key]=key==='pita'?belt(buf):buf
   return clips[key]
  }catch(err){console.warn('Audio tidak tersedia',key,err)}
  finally{waiting.delete(key)}
 })())
 return waiting.get(key)
}
function startBeds(){
 const id=++serial,track=score
 if(!roof)fetchClip('atap').then(()=>{
  if(!roof){roof=sample('atap',0,1,0,0,'base');ambience(ambienceOutside,cinema)}
 })
 if(!music||music.track!==track)fetchClip(track).then(buf=>{
  if(id!==serial||!buf)return
  if(music)stopSource(music,.22)
  music=sample(track,0,1,0,0,'base');music.track=track
  ambience(ambienceOutside,cinema)
 })
 fetchClip('pita');fetchClip('motor')
}
function fallback(){
 if(!media){
  media={song:new Audio('audio/'+score+'.mp3'),rain:new Audio('audio/atap.mp3'),tape:new Audio('audio/pita.mp3'),motor:new Audio('audio/motor.mp3')}
  media.song.loop=media.rain.loop=true
 }
 if(!media.song.src.endsWith('/'+score+'.mp3')){
  media.song.pause();media.song.src='audio/'+score+'.mp3'
 }
 ambience(ambienceOutside,cinema)
 if(silenced()||document.hidden||unfocused)for(const a of Object.values(media))a.pause()
 else for(const a of [media.song,media.rain])if(a.paused)a.play().catch(()=>{})
}
function setVolume(){
 const now=ctx.currentTime,level=bus.gain,target=silenced()?0:.85
 const held=level.value
 level.cancelScheduledValues(now)
 if(now<readyAt){level.value=target;return}
 level.setValueAtTime(held,now)
 level.linearRampToValueAtTime(target,now+(silenced()?.012:.022))
}
export function unlock(silent,id=1){
 premium=id===3
 score=id===2?'karcis':'gang';muted=silent
 if(muted)stopSounds()
 if(media){fallback();return}
 const first=!ctx
 if(!ctx){
  const Engine=window.AudioContext||window.webkitAudioContext
  if(!Engine){fallback();return}
  try{ctx=new Engine()}catch{fallback();return}
  bus=ctx.createGain();bus.gain.value=silenced()?0:.85;bus.connect(ctx.destination)
  channels=Object.fromEntries(fields.map(key=>[key,gain(portal[key],bus)]))
  colour=ctx.createBiquadFilter();colour.type='lowpass';colour.frequency.value=21000;colour.Q.value=-4;colour.connect(channels.music)
  readyAt=ctx.currentTime+Math.max(.06,Math.min(.14,(ctx.baseLatency||0)*2))
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{})
 if(!first)setVolume()
 startBeds()
}
export function audible(){
 return {state:ctx?.state||(media?'media':'locked'),muted,clips:Object.keys(clips),volume:bus?.gain.value,
  score:music?.track,beds:ctx?[roof,music].filter(s=>s&&!s.ending).length:0,voices:voices.size,
  portal:{...portal},levels:channels?Object.fromEntries(fields.map(key=>[key,channels[key].gain.value])):null,
  musicRate:music?.playbackRate.value,filter:colour?.frequency.value,zone,paused,
  bedGains:{music:music?.fader.gain.value,roof:roof?.fader.gain.value},
  tapeVoices:[...voices].filter(v=>v.group==='tape').length}
}
export function ambience(outside=false,film=false){
 ambienceOutside=outside;cinema=film
 const damp=premium&&paused?.22:1
 const ambient=(outside?1.5:premium&&zone==='saksi'?.59:.89)*damp
 const song=(film?.85:premium&&zone==='saksi'?.48:premium&&zone==='papan'?.77:.64)*damp
 const rate=!premium?1:film?1.035:zone==='saksi'?.955:zone==='papan'?1.025:1
 if(media){
  media.rain.volume=Math.min(1,ambient*.7*portal.fx)
  media.song.volume=song*.938*portal.music
  media.song.playbackRate=rate
  media.motor.volume=.55*portal.fx;media.tape.volume=.76*portal.fx
 }
 if(!ctx)return
 const cutoff=!premium||film?21000:paused?680:zone==='saksi'?2850:zone==='papan'?11200:7050
 colour.frequency.setTargetAtTime(cutoff,ctx.currentTime,.2)
 roof?.fader.gain.setTargetAtTime(ambient,ctx.currentTime,.14)
 music?.fader.gain.setTargetAtTime(song,ctx.currentTime,.24)
 music?.playbackRate.setTargetAtTime(rate,ctx.currentTime,.38)
}
function strike(start,end,duration,v,type='sine',delay=0){
 const at=soundTime()+delay
 const src=ctx.createOscillator(),g=gain(.0001)
 src.type=type;src.frequency.setValueAtTime(start,at)
 src.frequency.exponentialRampToValueAtTime(end,at+duration)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.004)
 g.gain.exponentialRampToValueAtTime(.0001,at+duration)
 src.connect(g);attach(src,g,'impact');src.start(at);src.stop(at+duration)
}
function rustle(freq,dur,vol){
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=gain(vol)
 f.type='bandpass';f.frequency.value=freq
 src.buffer=noise;src.connect(f);f.connect(g);attach(src,g,'noise')
 const at=soundTime()
 g.gain.setValueAtTime(vol,at)
 g.gain.exponentialRampToValueAtTime(.0001,at+dur)
 src.start(at);src.stop(at+dur)
}
export function stopSounds(keepTape=false){
 if(!keepTape)clearTimeout(tapeStop)
 if(media){media.motor.pause();if(!keepTape)media.tape.pause()}
 if(!ctx)return
 for(const src of voices)if(!keepTape||src.group!=='tape')stopSource(src)
 if(!keepTape)tape=null
}
function reel(forward){
 const at=ctx.currentTime
 const rate=forward?1.52:1.04
 if(!tape){
  tape=sample('pita',0,rate,.92,0,'tape')
  if(!tape)return
  tape.fader.gain.linearRampToValueAtTime(1.85,at+.016)
  strike(forward?270:860,forward?880:195,.115,.029,'triangle')
 }else tape.playbackRate.setTargetAtTime(rate+.04*Math.cos(at*15),at,.023)
 clearTimeout(tapeStop)
 tapeStop=setTimeout(()=>{stopSource(tape,.045);tape=null},152)
}
export function sfx(name){
 if(silenced()||!portal.fx||document.hidden||unfocused)return
 if(media){
  if(name==='motor'){
   media.motor.currentTime=0;media.motor.volume=.55*portal.fx
   media.motor.play().catch(()=>{})
  }
  if(['cut','tape','forward'].includes(name)){
   const now=performance.now()*.001
   if(now-latest>.11){
    latest=now
    const a=media.tape
    a.volume=(name==='cut'?.38:.76)*portal.fx;a.playbackRate=name==='forward'?1.64:1.14
    if(a.paused||a.currentTime>3.2)a.currentTime=name==='cut'?0:.84
    a.play().catch(()=>{});clearTimeout(tapeStop)
    tapeStop=setTimeout(()=>a.pause(),205)
   }
  }
  return
 }
 if(!ctx)return
 if(name==='tape'||name==='forward'){reel(name==='forward');return}
 if(name==='cut'){
  if(ctx.currentTime-lastCut<.075)return
  lastCut=ctx.currentTime
 }
 if(voices.size>26)stopSounds()
 switch(name){
  case 'motor':
   for(const v of voices)if(v.group==='motor')stopSource(v)
   sample('motor',.67,.96,0,0,'motor');break
  case 'bell':
   // One metal strike and spray of water, no timed music.
   rustle(1840,.087,.21);strike(880,874,1.75,.101);strike(1731,1726,1.3,.052)
   strike(2551,2542,.86,.026);strike(4381,4372,.45,.016)
   rustle(3350,.6,.096);strike(225,109,.18,.085,'sine',.01)
   break
  case 'stamp':
   rustle(1090,.085,.29);strike(217,59,.155,.33,'triangle')
   strike(111,57,.31,.18);strike(490,164,.107,.076,'triangle',.09);break
  case 'glass':strike(1922,1905,.52,.063);strike(3520,3410,.25,.027);rustle(970,.19,.07);break
  case 'wrapper':rustle(4800,.27,.176);strike(1800,740,.095,.041,'triangle',.034);break
  case 'tear':rustle(3200,.31,.17);rustle(730,.22,.11);strike(535,123,.117,.034,'triangle');break
  case 'bracelet':rustle(560,.28,.095);strike(966,954,.22,.055);strike(1488,1451,.218,.029,'sine',.067);break
  case 'knot':strike(472,127,.084,.14,'triangle');rustle(1854,.119,.09);strike(156,120,.157,.071,'sine',.043);break
  case 'question':strike(193,88,.08,.122);rustle(1370,.17,.072);strike(191,82,.15,.09,'triangle',.089);break
  case 'paper':rustle(1210,.18,.12);rustle(6700,.12,.036);strike(183,94,.085,.065,'triangle');break
  case 'cut':rustle(1620,.17,.17);sample('pita',.43,1.2,0,.17);break
  case 'zoom':strike(260,1070,.16,.051);rustle(4200,.07,.13);break
  case 'found':rustle(920,.12,.22);strike(148,38,.2,.24);strike(1560,1540,.5,.069,'sine',.08);strike(2950,2920,.33,.03,'sine',.08);break
  case 'wrong':strike(173,81,.34,.107,'triangle');rustle(300,.27,.11);break
  case 'tin':strike(1131,1140,.21,.063);strike(2089,2065,.31,.023);strike(709,711,.22,.053,'sine',.063);break
  case 'snap':rustle(3800,.12,.24);strike(255,72,.11,.14,'triangle',.04);break
  case 'pass':rustle(800,.53,.15);break
  default:strike(491,185,.061,.086,'triangle');sample('pita',.32,1.42,.012,.17)
 }
}
function visibility(){
 if(media)fallback()
 if(!ctx)return
 if(document.hidden||unfocused){stopSounds();ctx.suspend().catch(()=>{})}
 else ctx.resume().catch(()=>{})
}
document.addEventListener('visibilitychange',visibility)
window.addEventListener('blur',()=>{unfocused=true;visibility()})
window.addEventListener('focus',()=>{unfocused=false;visibility()})
