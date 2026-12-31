let ac,noise,master,dialog,loaded=false,playing=true
const mix={music:1,fx:1,voice:1,muted:false}
let bed=.44
const audible=()=>playing&&!mix.muted&&!document.hidden
function levels(){
 const allow=audible()
 music.volume=allow?bed*mix.music:0
 if(!master||!dialog)return
 // Static bus controls must also update while every sample on that bus
 // is idle. Schedule envelopes on the individual sources, never here.
 master.gain.value=allow?.72*mix.fx:0
 dialog.gain.value=allow?.72*mix.voice:0
}
export function setMix(values){
 const quiet=mix.muted
 Object.assign(mix,values);levels()
 if(!quiet&&mix.muted)silent()
 else if(quiet&&!mix.muted&&loaded)begin()
}
const samples={}
const active=new Set(),sceneFx=new Map()
let meowAt=-10
let grill=null,fireNoise=null,hush=0
const music=new Audio('./media/irama.mp3')
music.preload='auto';music.loop=true;music.volume=bed
export function soundOn(){return playing}
try{playing=localStorage.getItem('cekrek:audio')!=='off'}catch{}
function init(){
  if(ac)return
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)()
    master=ac.createGain();master.connect(ac.destination)
    dialog=ac.createGain();dialog.connect(ac.destination);levels()
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
    const d=noise.getChannelData(0)
    let seed=12549
    const dice=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let i=0;i<d.length;i++)d[i]=dice()*2-1
    for(const key of ['kamera','tamu','gaduh','riang']){
      fetch('./media/'+key+'.mp3').then(r=>r.arrayBuffer())
        .then(bytes=>ac.decodeAudioData(bytes))
        .then(buffer=>samples[key]=buffer).catch(()=>{})
    }
  }catch{}
}
export function begin(){
  loaded=true
  if(!audible())return
  init()
  hush++
  levels()
  if(ac?.state==='suspended')ac.resume().catch(()=>{})
  if(music.paused)music.play().catch(()=>{})
}
export function clear(){
  // An interrupted gag must not bleed into the next take or resume after mute.
  for(const src of active){try{src.stop(ac.currentTime)}catch{}}
  active.clear()
  sceneFx.clear()
  grill=null
}
function track(src,...nodes){
  active.add(src)
  src.onended=()=>{
    active.delete(src)
    src.disconnect()
    for(const n of nodes)n.disconnect()
  }
}
export function silent(){
  clear()
  music.pause()
  if(!ac||!master)return
  const epoch=++hush
  master.gain.value=0
  if(dialog)dialog.gain.value=0
  // Let the audio thread process stop() before freezing its timeline. A
  // synchronous suspend would keep the old looping buffer alive until unmute.
  setTimeout(()=>{
    if(hush===epoch&&ac.state==='running')ac.suspend().catch(()=>{})
  },70)
}
export function toggle(){
  playing=!playing
  try{localStorage.setItem('cekrek:audio',playing?'on':'off')}catch{}
  if(playing)begin()
  else silent()
}
export function restore(){if(loaded)begin()}
export function duck(x){bed=x?.19:.45;levels()}
export function energy(cue){
  // The same keroncong continues under the clue, intake of breath and reward.
  bed=[.42,.31,.18,.49][cue]??.42
  levels()
}
function sample(key,offset,gain,fade) {
  if(!audible()||!ac||!samples[key])return false
  const node=ac.createBufferSource(),amp=ac.createGain()
  node.buffer=samples[key]
  if(key==='tamu')node.playbackRate.value=.985+.065*Math.sin(ac.currentTime*7)
  const t=ac.currentTime,len=node.buffer.duration-offset
  amp.gain.setValueAtTime(gain,t)
  amp.gain.setValueAtTime(gain,t+len-fade)
  amp.gain.linearRampToValueAtTime(0,t+len-.01)
  node.connect(amp);amp.connect(key==='tamu'?dialog:master)
  track(node,amp)
  node.start(t,offset)
  return true
}
function voice(type,f,end,volume,duration,delay=0,quality=1){
  if(!audible()||!ac||ac.state==='closed')return
  let src,out
  const t=ac.currentTime+delay,g=ac.createGain()
  if(type==='noise'){
    src=ac.createBufferSource();src.buffer=noise
    out=ac.createBiquadFilter();out.type='bandpass';out.Q.value=quality
    src.connect(out)
  }else{
    src=ac.createOscillator();src.type=type;out=src
  }
  out.frequency.setValueAtTime(f,t)
  out.frequency.exponentialRampToValueAtTime(end,t+duration*.84)
  g.gain.setValueAtTime(.0001,t)
  g.gain.linearRampToValueAtTime(volume,t+.004)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  out.connect(g);g.connect(master)
  track(src,out,g)
  src.start(t);src.stop(t+duration+.03)
}
export function snap(){
  clear()
  voice('noise',6400,3250,.25,.041,0,.57)
  if(sample('kamera',.208,1.45,.55)){
    voice('triangle',168,54,.28,.17,.027)
    voice('noise',2800,860,.11,.1,.029)
    voice('noise',570,2200,.14,.47,.3,2)
    return
  }
  for(const [at,k] of [[0,1],[.067,.72]]){
    voice('noise',5900*k,1560,.78,.109,at,.6)
    voice('noise',440*k,130,.62,.09,at+.008,.65)
    voice('triangle',202*k,77,.43,.13,at)
    voice('noise',9400,3100,.22,.15,at+.018,2)
  }
  voice('noise',620,2040,.32,.36,.19,1.6)
  voice('triangle',165,720,.06,.28,.16)
}
export function pop(i=0){
  const tone=[280,515,723,381,423][i]
  voice('sine',tone*.71,tone*1.7,.41,.14)
  voice('triangle',tone,tone*1.35,.18,.1,.08)
  voice('noise',4800,900,.12,.07,.035)
}
export function tick(){voice('sine',1020,540,.18,.14)}
export function chime(){
  voice('sine',1240,1260,.15,.086);voice('sine',1850,1930,.114,.127,.062);voice('noise',2900,1600,.08,.07)
}
export function reaction(win,level,comic=false){
  if(win){
    if(samples.riang&&(comic||level!==4))return
    if(sample('tamu',.6,.58,.76)){
      voice('sine',1220,2100,.132,.2,.08)
      return
    }
    // Distant short applause with individual randomized claps.
    for(let j=0;j<46;j++){
      const freq=630+Math.random()*1300
      voice('noise',freq,freq*.65,.12+Math.random()*.18,.13,.015+j*.02+Math.random()*.042,1.2)
    }
    voice('noise',680,1170,.22,.82,.06,1.1)
    voice('sine',840,1920,.069,.52,.16)
    voice('triangle',830,1150,.1,.36,.45)
  }else{
    voice('triangle',427,200,.24,.3);voice('triangle',280,89,.25,.62,.18)
    voice('noise',880,170,.17,.34,.2)
  }
}

export function cue(i){
  if(!audible()||!ac||!samples.gaduh)return
  if(i===2){
    if(ac.currentTime-meowAt<1.23)return
    meowAt=ac.currentTime
  }
  const previous=sceneFx.get(i)
  if(previous){try{previous.stop(ac.currentTime)}catch{}}
  const b=ac.createBufferSource(),g=ac.createGain()
  b.buffer=samples.gaduh;b.connect(g);g.connect(master)
  const t=ac.currentTime,length=[1.21,1.55,1.09,1.92,2.4][i]
  const gain=[.45,.82,.54,.74,.66][i]
  g.gain.setValueAtTime(gain,t)
  g.gain.setValueAtTime(gain,t+length-.19)
  g.gain.linearRampToValueAtTime(0,t+length)
  track(b,g);sceneFx.set(i,b)
  b.start(t,[0,2.48,5.06,7.46,10][i],length)
  if(i===4){
    voice('sine',514,1470,.18,.56)
    for(let j=0;j<3;j++){
      voice('noise',180,52,.66,.73,.52+j*.54,.4)
      voice('triangle',133,41,.4,.56,.52+j*.54)
    }
  }
}
export function roll(){
  for(let j=0;j<6;j++)voice('noise',1000+200*j,380,.1,.076,j*.052)
}


// Dry charcoal grill with continuous hiss under short irregular fat pops.
// The one mono buffer is reused for the third location and both comic panels.
export function sate(on){
  if(!on){
    if(grill)try{grill.stop(ac.currentTime)}catch{}
    grill=null;return
  }
  if(!audible()||!ac||grill)return
  if(!fireNoise){
    const length=ac.sampleRate*3
    fireNoise=ac.createBuffer(1,length,ac.sampleRate)
    const f=fireNoise.getChannelData(0)
    let seed=597419,last=0,burst=0
    const random=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let i=0;i<f.length;i++){
      if(random()<32/ac.sampleRate)burst=.14+random()*.65
      burst*=.997
      const n=random()*2-1
      f[i]=(n-last)*(.081+.023*Math.sin(2*Math.PI*i/length*7)+burst)*.71
      last=n
    }
  }
  const src=grill=ac.createBufferSource(),filter=ac.createBiquadFilter(),vol=ac.createGain()
  src.buffer=fireNoise;src.loop=true;filter.type='bandpass';filter.frequency.value=4280;filter.Q.value=.48
  const t=ac.currentTime
  vol.gain.setValueAtTime(0,t)
  vol.gain.linearRampToValueAtTime(.235,t+.13)
  src.connect(filter);filter.connect(vol);vol.connect(master);track(src,filter,vol);src.start(t)
}
export function lure(){
  voice('noise',1630,260,.19,.12)
  voice('triangle',682,1040,.16,.1,.02)
  voice('triangle',840,1320,.13,.12,.147)
}
export function tug(){
  voice('triangle',318,1010,.24,.21)
  voice('noise',2200,430,.23,.21,.05)
  voice('sine',513,132,.27,.23,.174)
  cue(2)
}

export function laugh(level,comic){
  const take=comic?2:[0,2,1,2,-1][level]
  if(take<0||!ac||!audible()||!samples.riang)return
  const b=ac.createBufferSource(),g=ac.createGain()
  b.buffer=samples.riang
  const t=ac.currentTime+(comic?.38:.41)
  const gain=[.65,2.2,1.79][take]
  const len=[1.36,1.34,1.58][take]
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(gain,t+.027)
  g.gain.setValueAtTime(gain,t+len-.25)
  g.gain.linearRampToValueAtTime(0,t+len)
  b.playbackRate.value=level===1?1.051:level===3?.97:1
  b.connect(g);g.connect(dialog);track(b,g)
  b.start(t,[0,2.585,4.952][take],len)
}
// Short original foley for an optical focus pull and the four commissions.
export function lens(locked,side){
  const a=side%3
  voice('noise',410+a*65,1370,locked?.2:.09,.108,0,.81)
  voice('triangle',660+a*33,locked?1540:212,.1,.142,.015)
  voice('noise',3170,2490,.19,.057,.104,.91)
  if(locked)voice('sine',1110,1160,.085,.066,.116)
}
export function anticipation(job){
  if(job===0){
    for(let i=0;i<3;i++)voice('noise',3600-i*180,1120,.19,.064,i*.068,.56)
    voice('triangle',757,208,.09,.21,.04)
  }else if(job===1){
    voice('noise',1450,8320,.36,.39,.015,1.22)
    voice('triangle',284,106,.13,.135)
  }else if(job===2){
    for(let j=0;j<3;j++){
      voice('sine',1834+j*160,1748+j*183,.09,.235,.074*j)
      voice('noise',3840,3104,.165,.08,.074*j)
    }
  }else{
    voice('noise',4190,893,.11,.15)
    voice('triangle',207,138,.135,.16,.075)
  }
}
export function action(job){
  if(job===0){
    for(let j=0;j<5;j++){
      voice('noise',6800,2900,.12,.046,j*.087,.42)
      voice('sine',1470-j*67,733,.065,.067,j*.087)
    }
  }else if(job===1){
    voice('noise',312,3700,.57,.22,0,.42)
    voice('sine',433,1590,.14,.34)
    voice('noise',4730,950,.15,.5,.06,1.4)
  }else if(job===2){
    cue(3)
    voice('noise',948,3054,.1,.27,.01)
  }else cue(2)
}
export function page(){
  voice('noise',3590,623,.22,.28,0,.66)
  voice('noise',580,2900,.19,.162,.085,1.6)
  voice('triangle',159,78,.12,.129,.172)
}
