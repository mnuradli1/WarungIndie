// This is the only transport. Attack timestamps, character poses, music samples
// and input grading share musical seconds, including a slowed practice run.
const files=['kendang.mp3','slap.wav','whip.wav','sandal.wav','mangkuk.wav'];
export const quarterOffset=.47;
const peaks={slap:.11775,whip:.198875,sandal:.141094,mangkuk:.045563};
export function accents(d){
  const list=[];
  for(const n of d.notes){
    const extra=n.manual?{note:n}:{};
    if(n.manual){
      list.push({at:n.start-.45,kind:'groove',...extra});
      if(n.fakeAt!=null)list.push({at:n.fakeAt,kind:'fake',...extra});
      list.push({at:n.open,kind:'open',...extra})
    }
    list.push({at:n.wind,kind:'wind',move:n.move,...extra},{at:n.cue,kind:'cue',move:n.move,...extra},{at:n.hit,kind:'contact',move:n.move,...extra})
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
    this.levels={music:1,fx:1,voice:1,muted:false};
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
    this.media.kendang.loop=true;this.media.kendang.level=.44;this.applyMix()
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
      this.buses={};
      for(const key of ['music','fx','voice']){
        const bus=this.buses[key]=c.createGain();bus.connect(this.out)
      }
      this.applyMix(true);
      this.music=c.createGain();this.music.gain.value=.52;
      this.filter=c.createBiquadFilter();this.filter.type='lowpass';
      this.groove=c.createBiquadFilter();this.groove.type='lowshelf';this.groove.frequency.value=270;
      this.filter.frequency.value=18000;this.filter.connect(this.groove);this.groove.connect(this.music);this.music.connect(this.buses.music);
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
  toggle(){this.muted=!this.muted;this.applyMix()}
  setMix(data={}){
    for(const k of ['music','fx','voice']){
      if(Number.isFinite(data[k]))this.levels[k]=Math.max(0,Math.min(1,data[k]))
    }
    if(typeof data.muted==='boolean')this.levels.muted=data.muted;
    this.applyMix()
  }
  applyMix(initial=false){
    const quiet=this.muted||this.levels.muted;
    if(this.media)for(const [key,m] of Object.entries(this.media)){
      m.muted=quiet;
      m.volume=(m.level??1)*this.levels[key==='kendang'?'music':'fx']
    }
    if(!this.buses)return;
    const set=(gain,v)=>{
      if(initial)gain.value=v;
      else gain.setTargetAtTime(v,this.ctx.currentTime,.011)
    };
    set(this.out.gain,quiet?0:.8);
    for(const [key,bus] of Object.entries(this.buses))set(bus.gain,this.levels[key])
  }
  backing(v){this.media.kendang.level=v;this.media.kendang.volume=v*this.levels.music}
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
      this.pending.length=0;this.restoreVolume=0;this.backing(.44);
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
      for(const [p,v] of [[this.filter.frequency,18000],[this.music.gain,.52],[this.groove.gain,0]]){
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
  route(src,t,dur,v,filter,attack=.004,bus='fx'){
    const c=this.ctx,env=c.createGain();
    t=Math.max(c.currentTime,t);
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(v,t+attack);
    env.gain.exponentialRampToValueAtTime(.0001,t+dur);
    if(filter){
      const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=filter;
      src.connect(f);f.connect(env)
    }else src.connect(env);
    env.connect(this.buses[bus]);this.keep(src);src.start(t);src.stop(t+dur+.02)
  }
  tone(hz,to,dur,v,at=this.ctx?.currentTime,wave='sine'){
    const c=this.ctx;if(!c)return;
    const o=c.createOscillator(),t=Math.max(at,c.currentTime);
    o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+dur*.75);
    this.route(o,t,dur,v)
  }
  rush(hz,dur,v,at=this.ctx?.currentTime,attack=.004,bus='fx'){
    const c=this.ctx;if(!c)return;
    const o=c.createBufferSource();o.buffer=this.noise;this.route(o,at,dur,v,hz,attack,bus)
  }
  sample(key,rate,at,v){
    if(this.media){
      const el=this.media[key];el.level=Math.min(1,v*.8);el.volume=el.level*this.levels.fx;el.playbackRate=rate;
      el.currentTime=Math.max(0,peaks[key]-.008);el.play().catch(()=>{});return
    }
    if(!this.files[key])return;
    const c=this.ctx,src=c.createBufferSource(),env=c.createGain();
    src.buffer=this.files[key];src.playbackRate.value=rate;
    const start=Math.max(at-peaks[key]/rate,c.currentTime);
    const cut=Math.max(0,peaks[key]-(at-start)*rate);
    if(cut>=src.buffer.duration-.02)return;
    env.gain.value=v;src.connect(env);env.connect(this.buses.fx);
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
    const note=e.note;
    if(e.kind==='groove'){
      this.shapeMusic(note,t);return
    }
    if(e.kind==='fake'){
      this.sample('sandal',1.58,t+.044,.34);
      if(this.ctx){
        this.rush(1950,.178,.19,t,.069);
        this.rush(810,.222,.18,t+.056,.078,'voice')
      }
      return
    }
    if(e.kind==='open'){
      if(!note.result||note.result==='miss'||note.answer==='block')return;
      this.sample('mangkuk',1.49,t,.49);
      if(this.ctx){
        const at=Math.max(t,this.ctx.currentTime);
        this.music.gain.setTargetAtTime(.19,Math.max(at-.043,this.ctx.currentTime),.012);
        this.music.gain.setTargetAtTime(.52,at+.31,.081);
        this.tone(672,1344,.116,.23,t);this.tone(1344,1410,.117,.117,t+.061)
      }
      return
    }
    if(this.media){
      if(e.kind==='contact')this.sample('slap',1,0,.75);
      else if(e.kind==='wind')this.sample('sandal',.97,0,.51);
      else if(e.kind==='call'||e.kind==='cue'){
        const call=e.kind==='call';
        this.backing(call?.11:.2);
        this.restoreVolume=e.at+this.first+(call&&!e.last?.68:.19);
        this.sample(['whip','slap','mangkuk'][e.move],[.71,1.44,1.51][e.move],0,call?.75:.62)
      }
      return
    }
    const i=e.move;
    if(e.kind==='cue'||e.kind==='call')this.cue(i,t,e.kind==='call',e.last);
    if(e.kind==='wind'){
      const shift=[1,1.24,.81][wave]*(note?[.97,1.047,.897][note.move]:1);
      this.sample('sandal',shift,t+.076,wave===1?.36:.65);
      this.rush(620*shift,.218,.245,t,.068);
      this.rush(1780*shift,.21,.164,t+.012,.036);
      if(note){
        this.sample('sandal',.75+note.move*.083,t+.25,.51);
        this.tone(116,48,.179,.24,t+.25)
      }
    }
    if(e.kind==='contact'){
      // Short exhalation and a dry contact tick, even when the player is late.
      this.rush([920,1620,730][wave],.194,.31,t-.108,.087,'voice');
      this.rush(2650,.113,.132,t-.046,.036,'voice');
      this.tone(204,95,.164,.285,t);
      if(i===1)this.sample('slap',1.13,t,.75)
    }
  }
  shapeMusic(n,t){
    if(!this.ctx||!n)return;
    const at=Math.max(this.ctx.currentTime,t);
    // Keep one original 120 BPM transport. In the closed guard the upper
    // drum is veiled. The low drum comes forward in the final exchange.
    this.groove.gain.setTargetAtTime([-.8,1.5,3][n.phase],at,.085);
    this.filter.frequency.setTargetAtTime(n.slow?3500:15700,at,.083)
  }
  // Schedule from the shared origin, never from the previous frame. On resume
  // reconstruct only future accents, dropping past call notes and impacts.
  schedule(duel,elapsed){
    if(!this.playing||duel.premium&&duel.stopAt!=null&&duel.t>duel.stopAt)return;
    if(this.waveNotes!==duel.notes){
      this.waveNotes=duel.notes;this.first=elapsed-duel.t;
      this.plan=accents(duel).filter(ev=>ev.at+this.first>=this.position-1e-6);
      this.cursor=0;
      if(duel.premium&&this.position>0){
        const part=duel.notes.findLast(n=>n.start-.45<=duel.t);
        this.shapeMusic(part,this.ctx?.currentTime)
      }
      // A pause can land between the block, the counter and the catch.
      // Restore still-future accents once, never restart the original impact.
      if(this.position>0 && elapsed===this.position && duel.last && duel.last.result!=='miss'){
        this.counter(duel.last,this.first+duel.last.hit,duel.t)
      }
    }
    const horizon=elapsed+(this.media?0:.315*this.rate);
    while(this.cursor<this.plan.length&&this.plan[this.cursor].at+this.first<=horizon){
      const e=this.plan[this.cursor];
      // The opening can still be cancelled by an early, blocked strike.
      // Keep only its final output-latency lead, rather than a full beat.
      if(e.kind==='open'&&!this.media&&e.at+this.first>elapsed+(this.compensation+.016)*this.rate)break;
      this.cursor++;
      if(duel.stopAt==null||e.note===duel.last)this.mark(e,this.absolute(e.at+this.first),duel.wave)
    }
    if(this.media){
      if(this.restoreVolume && elapsed>=this.restoreVolume){
        this.backing(.44);this.restoreVolume=0
      }
      while(this.pending.length&&this.pending[0].at<=elapsed){
        const cue=this.pending.shift();
        this.sample(cue.key,cue.rate??1,0,cue.vol??.82)
      }
    }
  }
  hit(n,elapsed){
    const c=this.ctx;
    if(this.media){
      if(!n.manual&&n.result!=='miss')this.counter(n,elapsed);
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
    if(!n.manual)this.counter(n,elapsed);
    else{
      this.sample('whip',1.31,now+.016,.47);
      if(n.slow){
        this.sample('sandal',.79,now+.25,.52);
        this.tone(121,63,.18,.18,now+.24)
      }
    }
  }
  counter(n,elapsed,from=-Infinity){
    if(n.manual){
      if(!n.answer)return;
      if(n.answer==='late'){
        if(from===-Infinity)this.tone(270,138,.22,.13);
        return
      }
      const when=at=>elapsed+at-n.hit;
      const rate=[.8,1.16,.94][n.move];
      if(this.media){
        if(from<n.counterAt)this.pending.push({key:n.landed?'whip':'slap',rate,at:when(n.counterAt)});
        if(from<n.catchAt)this.pending.push({key:'mangkuk',rate:1.12,at:when(n.catchAt)});
        return
      }
      if(!this.ctx)return;
      const heavy=n.answer==='bull';
      const peak=this.absolute(when(n.counterAt));
      if(from<n.counterAt){
        this.sample('whip',rate,peak,n.landed?1.03:.36);
        this.sample('slap',n.landed?rate*.87:1.53,peak+.009,heavy?.89:.71);
        this.tone(n.landed?151:362,n.landed?39:180,.27,heavy?.423:.275,peak);
        this.rush(n.landed?638:2490,.24,.26,peak);
        if(n.landed){
          this.filter.frequency.setTargetAtTime(heavy?1130:4400,Math.max(this.ctx.currentTime,peak-.06),.031);
          this.filter.frequency.setTargetAtTime(18000,Math.max(this.ctx.currentTime,peak+.17),.07);
          this.rush(880,.41,.19,peak+.047,.105,'voice');
          this.rush(1590,.42,.16,peak+.096,.14,'voice')
        }
      }
      if(from<n.catchAt){
        const ring=this.absolute(when(n.catchAt));
        this.sample('mangkuk',heavy?1.16:1,ring,.77);
        this.tone(441,634,.132,.117,ring+.019)
      }
      return
    }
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
