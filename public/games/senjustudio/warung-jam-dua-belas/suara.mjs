// Satu bus utama. Pertanda bunyi selalu mengikuti kamera atau giliran, bukan
// jenis tamu. Semua pelanggaran bisa dinilai walau volume nol.
const clips=['musik','hujan','teh','napas','kursi','pagi']
const pathFor=name=>'assets/'+name+'.mp3'
const masterLevel=1.28
const group=key=>key==='musik'||key==='dengung'?'music':key==='napas'?'voice':'fx'
export class Suara {
  constructor(){
    this.muted=false
    this.external={music:1,fx:1,voice:1,muted:false}
    this.memory=null
    try{this.muted=localStorage.getItem('wd12-mute')==='1'}catch{}
    this.buffers={};this.scene='intro';this.level=0;this.oneshots=new Set()
    this.paused=false;this.focus=0;this.quiet=false
  }
  portalMix(opts){
    for(const key of ['music','fx','voice']){
      const n=opts[key]
      if(Number.isFinite(n)&&n>=0&&n<=1)this.external[key]=n
    }
    if(typeof opts.muted==='boolean')this.external.muted=opts.muted
    this.volume()
  }
  volume(){
    if(this.ctx){
      const now=this.ctx.currentTime
      this.master.gain.setTargetAtTime(this.muted||this.external.muted?0:masterLevel,now,.012)
      for(const [name,node] of Object.entries(this.buses))
        node.gain.setTargetAtTime(this.external[name],now,.016)
    }else if(this.media)this.mix()
  }
  start(){
    if(this.ctx){
      if(this.ctx.state!=='running'&&!document.hidden)this.ctx.resume().catch(()=>{})
      return
    }
    if(this.media){this.mix();return}
    const CTX=window.AudioContext||window.webkitAudioContext
    if(CTX){
      try{this.ctx=new CTX()}catch{}
    }
    if(!this.ctx){
      this.media=Object.fromEntries(clips.map(n=>[n,new Audio(pathFor(n))]))
      this.media.hujan.loop=this.media.musik.loop=true
      document.addEventListener('visibilitychange',()=>this.mix())
      this.mix()
      return
    }
    const c=this.ctx
    this.master=c.createGain();this.master.gain.value=this.muted||this.external.muted?0:masterLevel
    this.master.connect(c.destination)
    this.buses={}
    for(const name of ['music','fx','voice']){
      const bus=this.buses[name]=c.createGain()
      bus.gain.value=this.external[name];bus.connect(this.master)
    }
    this.loops={}
    this.foley={}
    this.rainFilter=c.createBiquadFilter()
    this.rainFilter.type='lowpass';this.rainFilter.Q.value=.36
    this.rainFilter.connect(this.buses.fx)
    for(const name of ['teh','napas','kursi','pagi']){
      const g=c.createGain()
      g.connect(this.buses[group(name)]);this.foley[name]=g
    }
    for(const name of clips){
      fetch(pathFor(name)).then(r=>r.arrayBuffer()).then(v=>c.decodeAudioData(v)).then(b=>{
        this.buffers[name]=b
        if(name in this.foley)return
        const track=c.createBufferSource();track.buffer=b;track.loop=true
        const g=c.createGain();g.gain.value=0
        this.loops[name]=g
        if(name==='musik')this.scoreSource=track
        track.connect(g);g.connect(name==='hujan'?this.rainFilter:this.buses.music);track.start()
        this.mix()
      }).catch(()=>console.warn('Suara belum tersedia',name))
    }
    const drone=c.createOscillator();drone.frequency.value=64
    const air=c.createGain();air.gain.value=0
    drone.connect(air);air.connect(this.buses.music);drone.start()
    this.loops.dengung=air
    const lfo=c.createOscillator(),depth=c.createGain()
    lfo.frequency.value=.15;depth.gain.value=.95
    lfo.connect(depth);depth.connect(drone.frequency);lfo.start()
    this.mix()
  }
  mix(scene=this.scene,level=this.level,paused=this.paused,focus=this.focus){
    this.scene=scene;this.level=level;this.paused=paused;this.focus=focus
    const dark=['night','lost','intro','choice'].includes(scene)
    const route=this.memory?.route
    const wet=route==='bayang',warm=route==='pelita'
    const tempo=this.memory?(scene==='choice'?.86:wet?.92:warm?1.025:.97):1
    const gain={
      musik:scene==='lost'?0:dark?(.275+level*.142)*(this.quiet?.06:1):.017,
      hujan:dark?(.22+level*.13)*(focus?.6:1):scene==='lesson'?.045:0,
      dengung:dark?.014+.021*level:0,
      napas:focus===2?.245:focus===3?.132:.078,
      kursi:focus===1?.285:.184,
      teh:focus===4?1.13:.84,pagi:.67
    }
    if(this.memory){
      if(scene==='won'){
        gain.musik=wet?.205:.094;gain.hujan=wet?.27:.068;gain.dengung=wet?.021:.01
      }else if(scene==='choice'){
        gain.musik=.041;gain.hujan=.15;gain.dengung=.018
      }else if(dark){
        gain.hujan*=wet?1.15:warm?.73:1
        gain.dengung*=wet?1.2:warm?.8:1
        if(focus===4)gain.musik*=.65
      }
    }
    if(this.media){
      this.media.musik.playbackRate=tempo
      for(const [name,track] of Object.entries(this.media)){
        const bus=this.external[group(name)]
        track.volume=Math.min(1,(paused?.22:1)*gain[name]*masterLevel*(track.loop?1:(track._scale||1)))*bus
        track.muted=this.muted||this.external.muted||bus===0
        if(this.muted||this.external.muted||document.hidden)track.pause()
        else if(track.loop&&track.paused)track.play().catch(()=>{})
      }
      return
    }
    if(!this.ctx)return
    const now=this.ctx.currentTime
    this.scoreSource?.playbackRate.setTargetAtTime(tempo,now,.73)
    this.rainFilter.frequency.setTargetAtTime(focus?2700:warm?6400:12300,now,.16)
    for(const [name,node] of Object.entries({...this.loops,...this.foley})){
      node.gain.setTargetAtTime((paused?.2:1)*gain[name],now,name==='musik'?.59:.19)
    }
  }
  toggle(){
    this.muted=!this.muted
    this.start()
    this.volume()
    try{localStorage.setItem('wd12-mute',this.muted?'1':'0')}catch{}
  }
  sample(at,length,gain,rate=1,delay=0,name='teh'){
    if(this.media&&!this.muted&&!this.external.muted&&!document.hidden){
      const m=this.media[name]
      m.currentTime=at;m._scale=gain;m.playbackRate=rate;this.mix()
      m.play().catch(()=>{})
      return
    }
    if(!this.buffers[name])return
    const c=this.ctx,src=c.createBufferSource(),g=c.createGain()
    src.buffer=this.buffers[name];src.playbackRate.value=rate
    const t=c.currentTime+delay
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.02)
    g.gain.setValueAtTime(gain,t+length/rate-.08);g.gain.linearRampToValueAtTime(0,t+length/rate)
    src.connect(g);g.connect(this.foley[name])
    src.start(t,at,length)
    this.track(src,g)
  }
  track(s,g){
    s.fade=g.gain;this.oneshots.add(s)
    s.onended=()=>{s.disconnect();g.disconnect();this.oneshots.delete(s)}
  }
  clear(){
    this.quiet=false
    if(this.media)for(const m of Object.values(this.media))if(!m.loop)m.pause()
    for(const src of this.oneshots){
      const t=this.ctx.currentTime,amp=src.fade
      if(amp.cancelAndHoldAtTime)amp.cancelAndHoldAtTime(t)
      else{const v=amp.value;amp.cancelScheduledValues(t);amp.setValueAtTime(v,t)}
      amp.linearRampToValueAtTime(0,t+.026)
      src.stop(t+.03)
    }
    this.oneshots.clear()
  }
  tap(hz,amp,len,delay=0,end=hz){
    if(!this.ctx)return
    const c=this.ctx,s=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay
    s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(end,t+len)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.00001,t+len)
    s.connect(g);g.connect(this.buses.fx);s.start(t);s.stop(t+len+.01);this.track(s,g)
  }
  tick(){
    this.tap(719,.024,.046,0,391);this.tap(1302,.011,.082,.003)
  }
  rustle(delay,duration,level,reverse=false){
    // Gesekan pendek dua lapis dari tekstur hujan atap. Filter naik saat kertas
    // ditarik, turun saat kertas diletakkan. Kanal fx tetap terpisah dari musik.
    if(!this.ctx||!this.buffers.hujan)return
    const c=this.ctx,t=c.currentTime+delay
    const src=c.createBufferSource(),g=c.createGain(),edge=c.createBiquadFilter()
    src.buffer=this.buffers.hujan
    src.playbackRate.value=reverse?.89:1.31
    edge.type='bandpass';edge.Q.value=.94
    edge.frequency.setValueAtTime(reverse?4900:965,t)
    edge.frequency.exponentialRampToValueAtTime(reverse?1240:5600,t+duration)
    g.gain.setValueAtTime(.00001,t)
    g.gain.linearRampToValueAtTime(level,t+duration*.21)
    g.gain.linearRampToValueAtTime(level*.39,t+duration*.54)
    g.gain.linearRampToValueAtTime(level*.59,t+duration*.69)
    g.gain.linearRampToValueAtTime(0,t+duration)
    src.connect(edge);edge.connect(g);g.connect(this.buses.fx)
    src.start(t,reverse?6.18:3.12);src.stop(t+duration+.01);this.track(src,g)
  }
  turnPaper(){
    this.rustle(0,.15,.94);this.rustle(.094,.23,.75,true)
    this.sample(.24,.19,.09,1.75,0,'kursi')
    this.tap(493,.018,.075,.045,117)
  }
  stamp(){
    this.tap(151,.067,.19,0,58);this.tap(382,.024,.08,.035,71)
    this.sample(.57,.22,.17,1.32,.035,'kursi')
    this.rustle(.07,.136,.46,true)
  }
  weather(station){
    if(this.paused||!this.memory||this.scene!=='night')return
    // Bunyi hanya menandai cuaca biasa dan sama untuk kedua kemungkinan.
    if(station==='petir'){
      this.tap(72,.031,1.12,.02,36)
      this.sample(2.59,.29,.1,.91,.15)
      this.sample(2.67,.26,.08,1.03,.26)
    }else if(station==='api'){
      this.tap(167,.024,.23,0,51)
      this.sample(.48,.26,.12,.84,0,'kursi')
    }else{
      this.tap(581,.018,.115,0,997)
      this.tap(468,.014,.16,.21,806)
    }
  }
  arrival(index){
    this.quiet=this.memory?index===1||index===4:index===2||index===5||index===7
    this.mix()
    this.tap(140,.048,.19,0,79);this.tap(132,.046,.18,.23,71)
    if(this.memory&&index>=3){
      this.rustle(.36,.245,.48)
      this.sample(.21,1.15,.63,.84+.054*(index%3),.25,'kursi')
    }else this.sample(0,1.36,.8,.93+.046*(index%4),.18,'kursi')
    this.sample(.05,3,.83,.91+.07*(index%3),1.15,'napas')
  }
  spoon(){
    this.sample(2.63,.46,.17,1.07)
  }
  choose(flip,ok){
    this.clear()
    this.tick()
    // Tuangan pada awal rekaman jauh lebih lembut (puncak −27 dB) daripada denting.
    if(!flip)this.sample(.08,1.49,5.1,1.29)
    else this.tap(250,.06,.27,.12,70)
    if(!this.media||flip)this.sample(2.63,.54,.26,flip?.68:1,.54)
    this.tap(flip?170:284,.078,.27,.65,92)
    if(!ok){
      this.tap(108,.095,1.4,.64,38);this.tap(146,.046,1.6,.71,66)
      this.tap(910,.027,.28,.77,114);this.tap(210,.04,.19,.84,67)
    }
  }
  finish(win){
    this.clear()
    if(win&&this.memory){
      if(this.memory.route==='pelita'){
        this.sample(.6,5.5,.74,.91,.19,'pagi')
        for(let j=0;j<4;j++)this.tap(136-j*9,.052,.29,.45+j*.62,67)
      }else{
        this.sample(2.63,.42,.26,.7,.48)
        this.sample(.12,2.35,1,.79,1.05,'napas')
        this.tap(284,.024,.77,2.35,201)
      }
    }else if(win){
      this.sample(0,9,1,1,.05,'pagi')
      this.sample(2.54,1.25,.24,.87,.18)
    }else{
      this.tap(94,.082,2,0,35);this.tap(81,.065,1.9,.14,46)
      if(this.memory){
        this.rustle(.47,.22,.62);this.rustle(1.64,.24,.51,true)
        this.tap(138,.059,.26,2.38,58)
      }
      for(const d of [.85,1.38,2.5]){
        this.tap(238,.081,.26,d,118);this.tap(365,.052,.21,d+.008,260)
      }
    }
  }
}
