// This is the only transport. Attack timestamps, character poses, music samples
// and input grading share musical seconds, including a slowed practice run.
const files=['kendang.mp3','slap.wav','whip.wav','sandal.wav','mangkuk.wav'];
export const quarterOffset=.47;
const peaks={slap:.11775,whip:.198875,sandal:.141094,mangkuk:.045563};
export function accents(d){
  const list=[];
  for(const n of d.notes){
    list.push({at:n.wind,kind:'wind',move:n.move},{at:n.cue,kind:'cue',move:n.move},{at:n.hit,kind:'contact',move:n.move})
  }
  for(const call of d.calls)call.taps.forEach((tap,i)=>list.push({...tap,kind:'call',last:i===call.taps.length-1}));
  return list.sort((a,b)=>a.at-b.at)
}
const mod32=v=>((v%32)+32)%32;
const context=()=>window.AudioContext||window.webkitAudioContext;
// Account for dispatch stalls, including a slow frame on touch devices.
// This never expands either scoring window, and tick never rewinds a verdict.
export function eventDelay(stamp,now){
  return stamp>0?Math.min(.35,Math.max(0,(now-stamp)*.001)):0
}
export class Mix {
  constructor(muted){
    this.muted=muted;this.files={};this.playing=false;this.rate=1;this.compensation=0;
    this.scheduled=new Set();this.origin=this.position=0;
    if(!context()){this.legacy();return}
    this.tracks=files.map(f=>[f.split('.')[0],fetch('assets/'+f).then(r=>r.arrayBuffer()).catch(()=>null)])
  }
  legacy(){
    this.media={};this.pending=[];
    for(const name of files){
      const el=new Audio('assets/'+name);el.muted=this.muted;
      this.media[name.split('.')[0]]=el
    }
    this.media.kendang.loop=true;this.media.kendang.volume=.44
  }
  get time(){
    const active=this.ctx?.state==='running',now=performance.now()/1000;
    if(active!==this.activeClock){
      this.activeClock=active;
      this.bias=active?now-this.ctx.currentTime:0
    }
    return active?this.ctx.currentTime+this.bias:now
  }
  unlock(){
    if(this.media)return;
    if(!this.ctx){
      const C=context();
      try{this.ctx=new C({latencyHint:'interactive'})}catch{this.legacy();return}
      const c=this.ctx;
      this.out=c.createGain();this.out.connect(c.destination);
      this.out.gain.value=this.muted?0:.8;
      this.music=c.createGain();this.music.gain.value=.52;
      this.filter=c.createBiquadFilter();this.filter.type='lowpass';
      this.filter.frequency.value=18000;this.filter.connect(this.music);this.music.connect(this.out);
      for(const [key,data] of this.tracks)data.then(async bytes=>{
        if(!bytes)return;
        this.files[key]=await c.decodeAudioData(bytes);
        if(key==='kendang'&&this.playing)this.startTrack()
      }).catch(()=>{});
      const noise=this.noise=c.createBuffer(1,c.sampleRate*.48,c.sampleRate);
      const x=noise.getChannelData(0);
      for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1
    }
    if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
  }
  toggle(){
    this.muted=!this.muted;
    if(this.media)for(const m of Object.values(this.media))m.muted=this.muted;
    if(this.ctx)this.out.gain.setTargetAtTime(this.muted?0:.8,this.ctx.currentTime,.011)
  }
  startTrack(){
    const c=this.ctx;
    if(!c||!this.files.kendang)return;
    this.track?.stop();
    const src=c.createBufferSource();
    src.buffer=this.files.kendang;src.loop=true;src.loopEnd=Math.min(32,src.buffer.duration);
    src.connect(this.filter);src.playbackRate.value=this.rate;
    const start=Math.max(this.origin,c.currentTime);
    src.start(start,mod32(this.position+(start-this.origin)*this.rate+quarterOffset));
    this.track=src
  }
  run(t=0,rate=1){
    this.playing=true;this.position=t;this.rate=rate;this.waveNotes=null;
    const c=this.ctx;
    // Measured in Chrome: presentation ran 33–40 ms ahead of playout.
    // Estimate per audio device, reserve one half frame for presentation.
    // Freeze the estimate for each uninterrupted run, avoiding speed changes.
    const latency=c?.outputLatency||0;
    this.compensation=Math.max(0,Math.min(.135,latency-.013));
    this.pendingEstimate=!!c && !latency;
    this.origin=(c?.currentTime||0)+.018;
    this.wall=this.time+(c?.state==='running'?.018+this.compensation:0);
    if(this.media){
      const track=this.media.kendang;
      this.pending.length=0;this.restoreVolume=0;track.volume=.44;
      track.currentTime=mod32(t+quarterOffset);
      track.playbackRate=rate;
      track.play().catch(()=>{});return
    }
    this.startTrack()
  }
  positionAt(stamp){
    if(this.pendingEstimate && this.ctx.outputLatency>0 && this.time-this.wall<.52){
      this.pendingEstimate=false;
      this.compensation=Math.max(0,Math.min(.135,this.ctx.outputLatency-.013));
      this.wall+=this.compensation;
    }
    const delay=stamp>0?eventDelay(stamp,performance.now()):0;
    return this.position+Math.max(0,this.time-this.wall-delay)*this.rate
  }
  absolute(t){return this.origin+(t-this.position)/this.rate}
  stop(){
    this.playing=false;this.track?.stop();this.track=null;this.waveNotes=null;
    if(this.media)for(const track of Object.values(this.media))track.pause();
    const c=this.ctx;
    if(c){
      for(const [p,v] of [[this.filter.frequency,18000],[this.music.gain,.52]]){
        p.cancelScheduledValues(c.currentTime);p.setValueAtTime(v,c.currentTime)
      }
      for(const src of this.scheduled)try{src.stop()}catch{}
      this.scheduled.clear()
    }
  }
  keep(src){
    this.scheduled.add(src);
    src.onended=()=>this.scheduled.delete(src)
  }
  route(src,t,dur,v,filter,attack=.004){
    const c=this.ctx,env=c.createGain();
    t=Math.max(c.currentTime,t);
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(v,t+attack);
    env.gain.exponentialRampToValueAtTime(.0001,t+dur);
    if(filter){
      const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=filter;
      src.connect(f);f.connect(env)
    }else src.connect(env);
    env.connect(this.out);this.keep(src);src.start(t);src.stop(t+dur+.02)
  }
  tone(hz,to,dur,v,at=this.ctx?.currentTime,wave='sine'){
    const c=this.ctx;if(!c)return;
    const o=c.createOscillator(),t=Math.max(at,c.currentTime);
    o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+dur*.75);
    this.route(o,t,dur,v)
  }
  rush(hz,dur,v,at=this.ctx?.currentTime,attack=.004){
    const c=this.ctx;if(!c)return;
    const o=c.createBufferSource();o.buffer=this.noise;this.route(o,at,dur,v,hz,attack)
  }
  sample(key,rate,at,v){
    if(this.media){
      const el=this.media[key];el.volume=Math.min(1,v*.8);el.playbackRate=rate;
      el.currentTime=Math.max(0,peaks[key]-.008);el.play().catch(()=>{});return
    }
    if(!this.files[key])return;
    const c=this.ctx,src=c.createBufferSource(),env=c.createGain();
    src.buffer=this.files[key];src.playbackRate.value=rate;
    const start=Math.max(at-peaks[key]/rate,c.currentTime);
    const cut=Math.max(0,peaks[key]-(at-start)*rate);
    if(cut>=src.buffer.duration-.02)return;
    env.gain.value=v;src.connect(env);env.connect(this.out);
    this.keep(src);src.start(start,cut)
  }
  tap(){this.tone(820,620,.085,.16);this.rush(2300,.055,.19)}
  chime(t=this.ctx?.currentTime){
    if(this.media||this.files.mangkuk)this.sample('mangkuk',1,t,.75);
    else {this.tone(1472,1462,.43,.12,t);this.tone(2920,2890,.18,.058,t)}
  }
  cue(i,t,call=false,last=false){
    const c=this.ctx;if(!c)return;
    const gain=this.music.gain;
    const duck=Math.max(c.currentTime,t-.045);
    // Keep the backing drums low for the whole three-hit demonstration.
    gain.setTargetAtTime(call?.124:.221,duck,.012);
    if(!call||last)gain.setTargetAtTime(.52,Math.max(c.currentTime,t+(call?.175:.132)),.063);
    // Dung (low membrane), pak (dry slap), tik (wooden rim).
    if(i===0){
      this.tone(188,78,.28,.41,t);this.tone(357,149,.18,.205,t,'triangle');this.rush(720,.127,.24,t)
    }else if(i===1){
      this.tone(475,217,.156,.35,t,'triangle');this.rush(1740,.142,.49,t);
      this.tone(797,501,.094,.22,t+.013);
      this.sample('slap',1.57,t,call?.48:.35)
    }else{
      this.tone(1150,885,.129,.284,t);this.tone(1814,1600,.082,.114,t);this.rush(3500,.083,.285,t)
    }
  }
  mark(e,t,wave){
    if(this.media){
      if(e.kind==='contact')this.sample('slap',1,0,.75);
      else if(e.kind==='wind')this.sample('sandal',.97,0,.51);
      else if(e.kind==='call'||e.kind==='cue'){
        const call=e.kind==='call';
        this.media.kendang.volume=call?.11:.2;
        this.restoreVolume=e.at+this.first+(call&&!e.last?.68:.19);
        this.sample(['whip','slap','mangkuk'][e.move],[.71,1.44,1.51][e.move],0,call?.75:.62)
      }
      return
    }
    const i=e.move;
    if(e.kind==='cue'||e.kind==='call')this.cue(i,t,e.kind==='call',e.last);
    if(e.kind==='wind'){
      const shift=[1,1.24,.81][wave];
      this.sample('sandal',shift,t+.076,wave===1?.36:.65);
      this.rush(620*shift,.218,.245,t,.068);
      this.rush(1780*shift,.21,.164,t+.012,.036)
    }
    if(e.kind==='contact'){
      // Short exhalation and a dry contact tick, even when the player is late.
      this.rush([920,1620,730][wave],.194,.31,t-.108,.087);
      this.rush(2650,.113,.132,t-.046,.036);
      this.tone(204,95,.164,.285,t);
      if(i===1)this.sample('slap',1.13,t,.75)
    }
  }
  // Schedule from the shared origin, never from the previous frame. On resume
  // reconstruct only future accents, dropping past call notes and impacts.
  schedule(duel,elapsed){
    if(!this.playing)return;
    if(this.waveNotes!==duel.notes){
      this.waveNotes=duel.notes;this.first=elapsed-duel.t;
      this.plan=accents(duel).filter(ev=>ev.at+this.first>=this.position-1e-6);
      this.cursor=0;
      // A pause can land between the block, the counter and the catch.
      // Restore still-future accents once, never restart the original impact.
      if(this.position>0 && elapsed===this.position && duel.last && duel.last.result!=='miss'){
        this.counter(duel.last,this.first+duel.last.hit,duel.t)
      }
    }
    const horizon=elapsed+(this.media?0:.315*this.rate);
    while(this.cursor<this.plan.length&&this.plan[this.cursor].at+this.first<=horizon){
      const e=this.plan[this.cursor++];
      this.mark(e,this.absolute(e.at+this.first),duel.wave)
    }
    if(this.media){
      if(this.restoreVolume && elapsed>=this.restoreVolume){
        this.media.kendang.volume=.44;this.restoreVolume=0
      }
      while(this.pending.length&&this.pending[0].at<=elapsed){
        const cue=this.pending.shift();
        this.sample(cue.key,1,0,.82)
      }
    }
  }
  hit(n,elapsed){
    const c=this.ctx;
    if(this.media){
      if(n.result!=='miss')this.counter(n,elapsed);
      return
    }
    if(!c)return;
    const now=c.currentTime;
    if(n.result==='miss'){
      if(n.move!==1)this.sample('slap',.78,now+.011,.89);
      this.tone(145,37,.35,.38,now);this.rush(425,.42,.53,now);
      for(let i=0;i<6;i++)this.tone(255+i*41,540+i*95,.082,.091,now+.048+i*.034);
      return
    }
    this.rush(1300,.21,.21);
    this.counter(n,elapsed)
  }
  counter(n,elapsed,from=-Infinity){
    if(this.media){
      if(from<n.counterAt)this.pending.push({key:'whip',at:elapsed+n.counterAt-n.hit});
      if(n.result==='perfect'&&from<n.catchAt)this.pending.push({key:'mangkuk',at:elapsed+n.catchAt-n.hit});
      return
    }
    const now=this.ctx.currentTime;
    if(from<n.counterAt){
      const peak=this.absolute(elapsed+n.counterAt-n.hit);
      this.sample('whip',[.83,1.07,.95][n.move],peak,1.11);
      this.tone(172,43,.33,.36,peak);this.rush(645,.22,.29,peak)
    }
    if(n.result==='perfect'&&from<n.catchAt){
      const ring=this.absolute(elapsed+n.catchAt-n.hit);
      if(n.cinema && ring>now+.093){
        this.filter.frequency.setTargetAtTime(1140,now,.046);
        this.filter.frequency.setTargetAtTime(18000,ring-.093,.039)
      }
      if(from<n.hit+.09)this.tone(772,1567,.24,.065,Math.max(this.absolute(elapsed+.09),now));
      this.chime(ring);this.tone(421,758,.105,.155,ring+.006)
    }
  }
  finish(won){
    this.stop();
    const t=this.ctx?.currentTime??0;
    if(won){
      this.chime(t+.042);if(!this.media)this.chime(t+.194);
      this.tone(250,73,1,.33);this.rush(3500,.38,.17,t+.13)
    }else{this.tone(235,50,.62,.26,t,'triangle');this.rush(450,.32,.23)}
  }
}
