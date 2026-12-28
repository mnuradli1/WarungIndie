"use strict";
// A breath source, vibrating fold and three damped resonators per animal.
// Each dry mono call is built once, on demand. Spatial placement, occlusion
// and the limiter stay on the same bus as the footsteps.
const fieldCalls17=(()=>{
  // Seconds, fundamental contour, air, flutter, three resonances (Hz).
  const reeds={
     0:[1.08,56,101,43,.52,17,314,728,1890],
     1:[.87,610,1157,309,.29,36,967,2214,3370],
     2:[1.43,46,207,72,.34,14,431,948,1522],
     3:[1.06,37,65,31,.74,21,139,351,957],
     5:[.91,117,238,104,.41,4,459,1041,1968],
     6:[1.26,241,334,196,.52,9,620,1567,2769],
     7:[1.14,114,219,88,.96,23,836,2271,3606],
     8:[1.54,81,121,44,.39,7,258,837,1244],
    10:[1.02,93,66,52,.71,13,224,655,867],
    12:[.97,68,123,47,.34,16,273,547,1339],
    13:[1.04,81,96,53,.92,42,320,1029,2845],
    14:[1.41,123,233,131,.38,7,493,1057,2101],
    15:[1.39,76,168,89,.65,11,266,517,1428],
    17:[.84,129,234,58,.87,27,947,1477,2646],
    18:[.93,215,462,117,.49,17,728,1137,2433]
  };
  const cache=new Map(),hz=22050;
  const sweep=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
  // Air through a nostril, a caught breath, a dry scrape. Window and
  // retime the park's existing location sounds to keep the attacks organic.
  // Each layer holds sample, in point, onset, rate, weight and low pass.
  const layers={
    0:[["singa",1.91,.02,.98,1.73,.85],["stalk",1.29,.2,.91,.41,.54]],
    1:[["bisik",.27,.06,1.64,.89,.99],["snap",.123,.28,1.76,.42,.92]],
    2:[["singa",1.92,.04,.62,1.63,.58],["sniff",.21,.56,.63,.84,.48]],
    3:[["sump",.24,0,1.44,.89,.48],["stalk",.88,.117,.67,.99,.66]],
    5:[["sniff",.08,0,1.29,.97,.76],["singa",1.96,.41,1.86,1.18,.93]],
    6:[["bisik",1.64,.03,1.11,1.36,.97],["sniff",.34,.28,1.42,.92,.71]],
    7:[["bisik",.151,0,.87,1.84,.96],["mist",.89,.316,1.11,1.35,.88]],
    8:[["stalk",1.78,.07,.54,.56,.59],["singa",2.39,.15,.87,1.56,.69]],
    10:[["sniff",.23,.054,.81,1.24,.55],["stalk",1.22,.541,.83,.81,.53]],
    12:[["stalk",1.48,.016,1.54,.76,.47],["sump",.09,.234,1.36,.62,.65]],
    13:[["mist",.81,.01,1.46,1.31,.88],["bisik",.09,.25,.8,1.02,.93]],
    14:[["singa",1.98,.033,1.26,1.13,.72],["stalk",.55,.041,1.52,.53,.64]],
    15:[["sump",.05,.01,.85,1.27,.62],["bisik",1.43,0,.59,1.13,.74]],
    17:[["snap",.137,.01,1.62,.73,.74],["rattle",.033,.304,1.54,.54,.65]],
    18:[["bisik",.13,.02,1.52,1.17,.91],["sniff",.084,.329,1.45,1.33,.69]]
  };
  const pending=new Map();
  function prepare(id,context,samples){
    if(cache.has(id))return Promise.resolve(cache.get(id));
    if(pending.has(id))return pending.get(id);
    const iterator=build(id,context,samples);
    const job=new Promise((resolve,reject)=>{
      // Work in short slices. Never render a full animal during a combat tick.
      function next(){
        const begin=performance.now();
        try{
          do{
            const s=iterator.next();
            if(s.done){resolve(s.value);return}
          }while(performance.now()-begin<1.35);
          setTimeout(next,6);
        }catch(e){reject(e)}
      }
      setTimeout(next,0);
    }).finally(()=>pending.delete(id));
    pending.set(id,job);
    return job;
  }
  function* build(id,context,samples){
    if(cache.has(id))return cache.get(id);
    const [duration,start,mid,end,air,flutter,f,g,h]=reeds[id];
    const clip=context.createBuffer(1,Math.ceil(duration*hz),hz);
    const signal=clip.getChannelData(0);
    const parts=[];
    for(const [name,offset,delay,rate,volume,filter] of layers[id]){
      const src=samples[name];
      if(!src)continue;
      parts.push({data:src.getChannelData(0),cursor:offset*src.sampleRate,onset:delay*hz,
        rate:rate*src.sampleRate/hz,volume,filter,filtered:0});
    }
    let seed=13279+id*431;
    const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1);
    const reed=(freq,width)=>{
      const r=Math.exp(-pi*width/hz),a=2*r*Math.cos(2*pi*freq/hz),b=r*r;
      const volume=(1-r)*Math.sin(2*pi*freq/hz);
      let prev=0,last=0;
      return value=>{
        const x=volume*value+a*prev-b*last;
        last=prev;prev=x;return x;
      };
    };
    const low=reed(f,f*.38),body=reed(g,g*.25),edge=reed(h,h*.27);
    let phase=0,jitter=0,wind=0,grit=0,top=0,energy=0,pulse=0;
    const double=id===5||id===10||id===18;
    const click=id===17||id===13;
    for(let i=0;i<signal.length;i++){
      if(i%512===0)yield;
      const t=i/hz,x=t/duration;
      const y=double?(x<.418?x/.418:(x-.418)/.582):x;
      const crest=id===2?.62:id===0?.24:.39;
      const pitch=y<crest?sweep(start,mid,y/crest):sweep(mid,end,(y-crest)/(1-crest));
      const upper=double&&x<.418?1.23:1;
      const a=noise();
      wind+=.207*(a-wind);
      jitter+=.017*(a-jitter);
      grit+=.005*(Math.abs(jitter)*17-grit);
      pulse+=2*pi*flutter/hz*(.92+.11*grit+.162*Math.sin(16*t)+.07*x);
      const flutterGain=Math.sin(pulse);
      phase+=2*pi*pitch*(upper+(.055+.21*air)*jitter+.027*flutterGain+.043*Math.sin(22*t))/hz;
      const drive=.58*Math.sin(phase)+.31*Math.sin(2.02*phase)+.17*Math.sin(3*phase+.5)+.23*Math.sin(.499*phase+.63);
      const folds=Math.tanh(2.17*drive+wind*.71);
      const source=(1-air)*folds+air*(a+wind*1.81);
      const env=Math.min(1,y*(click?111:16)) * Math.min(1,(1-y)*4.8)*(1-y*.33);
      const gate=click?.151+.849*Math.max(0,flutterGain)**3:
        (id===7||id===14?.95:.75)+flutterGain*(id===7||id===14?.046:.226);
      let v=low(source)*1.21+body(source)*(.74-.25*x)+edge(source)*(.25+.29*air);
      if(id===6)v+=.087*Math.sin(phase*1.265+.35)*Math.sin(x*pi);
      if(id===3||id===12)v+=.17*Math.sin(.5*phase);
      v=env*gate*(.66+grit*.52)*Math.tanh(2.41*v+.26*source);
      signal[i]=v;
    }
    const band=Math.sin(2*pi*37/hz);
    let bass=0;
    top=energy=0;
    for(let i=0;i<signal.length;i++){
      if(i%1024===0)yield;
      let mix=0;
      for(let j=0;j<parts.length;j++){
        const part=parts[j];
        if(i<part.onset)continue;
        const k=part.cursor|0,f=part.cursor-k;
        if(k+1>=part.data.length)continue;
        const sample=part.data[k]*(1-f)+part.data[k+1]*f;
        part.cursor+=part.rate*(1+.023*Math.sin(.0007*i+j*3));
        part.filtered+=part.filter*(sample-part.filtered);
        mix+=part.filtered*part.volume*Math.min(1,(i-part.onset)/636);
      }
      const v=signal[i];
      const tail=Math.min(1,(signal.length-1-i)/(.208*hz));
      const natural=mix*tail;
      // The call rides the breath's envelope, leaving the original attack.
      let s=natural+v*(.064+Math.min(.61,Math.abs(natural)*1.23))*(id===13?2.3:id===6||id===14||id===12||id===1?1.81:1);
      bass+=band*(s-bass);
      s=Math.tanh(2.13*(s-bass))*Math.min(1,i/50,(signal.length-i-1)/466);
      signal[i]=s;top=Math.max(top,Math.abs(s));energy+=s*s;
    }
    const level=Math.min(.8/Math.max(.0001,top),.154/Math.sqrt(energy/signal.length));
    for(let i=0;i<signal.length;i++){
      if(i%4096===0)yield;
      signal[i]*=level;
    }
    cache.set(id,clip);return clip;
  }
  return {prepare,get:id=>cache.get(id)};
})();

// Audio is decoded from local recordings so file:// and HTTP work identically.
const ambience = (() => {
  let ctx,
    master,
    room,
    send,
    effects,
    damping,
    feedback,
    early,
    late,
    filter,
    lastStep = 0,
    contactCount = 0,
    lastThunder = -1,
    nextCall = 0;
  const tracks = {},
    samples = {},
    decoding = {},
    live = new Set();
  function smooth(param, value, period = 0.07) {
    param.setTargetAtTime(value, ctx.currentTime, period);
  }
  // A menu gesture can request its two small samples before the park loads.
  // Share the pending decode as well as the buffer across both audio contexts.
  function unpack(data) {
    if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data);
    // Avoid an intermediate array of one JS value per compressed byte.
    const bin=atob(data),bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return bytes;
  }
  function decode(name, audio) {
    if (decoding[name]) return decoding[name];
    const bytes = unpack(recordings[name]);
    delete recordings[name];
    decoding[name] = audio.decodeAudioData(bytes.buffer)
      .then((buf) => (samples[name] = buf))
      .catch(() => console.warn("Failed to decode " + name));
    return decoding[name];
  }
  function envelope(audio, src, start, duration, attack) {
    const shape = audio.createGain();
    shape.gain.setValueAtTime(0, start);
    shape.gain.linearRampToValueAtTime(1, start + attack);
    shape.gain.setValueAtTime(1, start + Math.max(attack, duration * .42));
    shape.gain.linearRampToValueAtTime(0, start + duration);
    src.connect(shape);
    return shape;
  }

  // Small, dry cuts of the switch and snapping fibres. Offsets are in the
  // recording, durations on the output timeline. The second click is the die
  // lifting off the ticket. A page has a slower, overlapping double rustle.
  const paperCuts = {
    ticket: [
      ["saklar", .021, .136, .73, 3.6, 0, .002],
      ["snap", .246, .089, 1.32, .22, .026, .005],
      ["saklar", .023, .089, 1.4, 1.6, .12, .002],
    ],
    log: [
      ["snap", .202, .21, .86, .15, 0, .044],
      ["snap", .316, .192, 1.23, .21, .09, .029],
    ],
    contact: [["saklar",.021,.139,.92,3.1,0,.002],["snap",.24,.116,1.11,.19,.03,.005]],
    deny: [["saklar",.043,.11,.65,1.82,0,.006]],
    knock: [["knuckle",0,.275,.84,.57,0,.001]],
    reply: [["knuckle",0,.245,1.07,.67,0,.001]],
    answer: [["knuckle",0,.28,.73,.27,.15,.001]],
    select: [["saklar", .022, .069, 1.46, 2.4, 0, .002]],
  };
  let desk, paperEpoch = 0, lastPaper = -Infinity, preparingPaper = false;
  const cuts = new Set();
  function stopPaper() {
    paperEpoch++;
    preparingPaper = false;
    for (const src of cuts) src.stop();
    cuts.clear();
    if (desk) desk.suspend().catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopPaper();
  });
  async function paper(type = "select") {
    const notes = paperCuts[type], now = performance.now();
    if (!Array.isArray(notes) || muted || document.hidden || !window.AudioContext ||
        navigator.userActivation?.isActive === false || now - lastPaper < 85) return;
    lastPaper = now;
    const id = ++paperEpoch;
    try {
      // Keep the park and any paused tape entirely suspended in menus.
      desk ||= new AudioContext();
      // Schedule cached cuts on the audio clock immediately. A busy render
      // thread can receive the resume callback well after the device starts.
      desk.resume().catch(() => {
        if (id === paperEpoch) stopPaper();
      });
      if(notes[0][0]==="knuckle")samples.knuckle=castMetal("knock",desk);
      preparingPaper = notes.some(([name]) => !samples[name]);
      if (preparingPaper) await Promise.all(notes.map(([name]) => decode(name, desk)));
      if (id !== paperEpoch) return;
      preparingPaper = false;
      if (muted || document.hidden || performance.now() - now > 350) return stopPaper();
      const at = desk.currentTime;
      for (const [name, offset, duration, rate, volume, delay, attack] of notes) {
        if (!samples[name]) continue;
        const src = desk.createBufferSource(), level = desk.createGain();
        src.buffer = samples[name];
        src.playbackRate.value = rate;
        level.gain.value = volume * (line ? .32 : .78);
        const shape = envelope(desk, src, at + delay, duration, attack);
        shape.connect(level).connect(desk.destination);
        cuts.add(src);
        src.onended = () => {
          src.disconnect();
          shape.disconnect();
          level.disconnect();
          if (cuts.delete(src) && !cuts.size && !preparingPaper)
            desk.suspend().catch(() => {});
        };
        src.start(at + delay, offset);
        src.stop(at + delay + duration);
      }
      if (!cuts.size) stopPaper();
    } catch {
      if (id === paperEpoch) stopPaper();
    }
  }
  let ready,
    previewEpoch = 0,
    radioUntil = 0,
    sequence = [],
    nextCage = 0,
    nextGrowl = 0,
    lastArea = null;
  // The listener stays at the origin. Transform the actual world emitter
  // into the listener's coordinate system so camera yaw and pitch both apply.
  function move(item, x, y, z, immediate = false) {
    const a = item.pan;
    if (!a.positionX) {
      a.setPosition(x, y, z);
      return;
    }
    for (const [param, value] of [
      [a.positionX, x],
      [a.positionY, y],
      [a.positionZ, z],
    ]) {
      if (immediate) param.setValueAtTime(value, ctx.currentTime);
      else smooth(param, value, 0.028);
    }
  }
  function place(item, first = false) {
    const q = item.position;
    if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.z)) return;
    const dx = q.x - p.x,
      dz = q.z - p.z,
      d = Math.hypot(dx, dz);
    const height = q === hunter
      ? hunterHeight[species]
      : q === enclosure?.mob
        ? (enclosure.rig?.root.position.y || 0) + (enclosure.rig?.skullRig.position.y ?? 1.06)
        : q.height ?? (q.y > 0 ? q.y : 1.48);
    const dy =
      height +
      expansionY(q.x, q.z) +
      frontierY(q.x, q.z) -
      cam.position.y;
    const lateral = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const depth = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    move(
      item,
      lateral,
      dy * Math.cos(pitch) + depth * Math.sin(pitch),
      depth * Math.cos(pitch) - dy * Math.sin(pitch),
      first,
    );
    if (first || clock >= item.t) {
      item.t = clock + 0.14;
      let wall = false;
      const steps = Math.min(30, Math.ceil(d / 1.2));
      if (d > 2)
        for (let j = 1; j < steps; j++) {
          if (
            blocked(p.x + (dx * j) / steps, p.z + (dz * j) / steps, 0.06, true)
          ) {
            wall = true;
            break;
          }
        }
      const attenuation = 1 / (1 + 0.075 * Math.max(0, d - 3));
      const focus = senses17.focus;
      const level = item.volume * attenuation * (wall ? 0.445 + focus * 0.18 : 1) *
        (item.contact ? 1 + focus * 0.54 : 1);
      const hz = wall ? 1250 : Math.max(2800, 15100 - 320 * d);
      if (first) {
        item.gain.gain.value = level;
        item.occlusion.frequency.value = hz;
      } else {
        smooth(item.gain.gain, level, 0.09);
        smooth(item.occlusion.frequency, hz, 0.083);
      }
    }
  }
  // Model a desk bell, the emergency gong and a knuckle on safety glass.
  // Their partials are deliberately inharmonic. Integrate each damped mode
  // with a two-sample recurrence so no oscillator runs in the frame loop.
  const dies=new Map();
  const strikes={
    bell:[1.31,[1367,.39,.268],[1392,.165,.243],[2711,.212,.121],[3814,.11,.103],[411,.175,.015]],
    gong:[1.18,[633,.37,.28],[653,.24,.25],[1156,.156,.145],[1921,.19,.183],[322,.23,.04]],
    knock:[.29,[214,.46,.031],[441,.284,.021],[974,.22,.038],[2059,.09,.057],[3692,.035,.024]]
  };
  function castMetal(kind,audio=ctx){
    if(dies.has(kind))return dies.get(kind);
    const [seconds,...modes]=strikes[kind],hz=24000;
    const buf=audio.createBuffer(1,Math.ceil(hz*seconds),hz),data=buf.getChannelData(0);
    for(const [pitch,level,decay] of modes){
      const a=Math.exp(-1/(decay*hz)),w=2*Math.PI*pitch/hz;
      const c=2*a*Math.cos(w),d=a*a;
      let last=0,previous=-level*Math.sin(w)/a;
      for(let j=0;j<data.length;j++){
        const x=c*last-d*previous;
        data[j]+=x;
        previous=last;last=x;
      }
    }
    let seed=1719;
    for(let j=0;j<data.length;j++){
      if(j<360){
        seed=Math.imul(seed,48271)>>>0;
        data[j]+=(seed/2147483648-1)*.27*(1-j/360)**3;
      }
      data[j]*=Math.min(1,j/22,(data.length-j-1)/110);
    }
    dies.set(kind,buf);
    return buf;
  }
  function strike(kind,volume,offset=0,rate=1,position=null,side=0){
    if(muted || !ctx || document.hidden || (mode!=="film"&&mode!=="play"))return;
    // Reuse the park's occlusion, limiter and stop-on-pause path.
    const clip=castMetal(kind);
    return sound(kind,volume,position,rate,false,false,{clip,offset:0,delay:offset,side});
  }
  function sound(
    name,
    vol = 1,
    position = null,
    rate = 1,
    loop = false,
    test = false,
    cut = null,
  ) {
    if (!ctx || (!cut?.clip && !samples[name]) || (!test && mode !== "play" && !((cut?.clip||cut?.cinematic) && mode==="film")) || (muted && !loop)) return;
    const at = ctx.currentTime+(cut?.delay||0);
    const src = ctx.createBufferSource(),
      gain = ctx.createGain();
    src.buffer = cut?.clip||samples[name];
    src.loop = loop;
    src.playbackRate.value = rate;
    gain.gain.value =
      vol * ({ saklar: 6.7, bisik: 1.48, guntur: 2.25 }[name] || 1);
    const item = {
      src,
      gain,
      position,
      volume: gain.gain.value,
      name,
      contact: !!cut?.contact || position === hunter || position === enclosure?.mob ||
        name === "hoof" || name === "sniff" || name === "stalk",
      t: 0,
      start: clock,
      test,
    };
    if (cut?.duration) {
      item.shape = envelope(ctx, src, at, cut.duration, cut.attack ?? .006);
      item.shape.connect(gain);
    } else src.connect(gain);
    if (position || test) {
      const pan = (item.pan = ctx.createPanner());
      // Limit convolution to nearby one-shots. Beds keep their original stereo image.
      let count = 0;
      for (const other of live) if (other.pan?.panningModel === "HRTF") count++;
      pan.panningModel = config.binaural && !loop && count < 6 ? "HRTF" : "equalpower";
      pan.rolloffFactor = 0;
      const occlusion = (item.occlusion = ctx.createBiquadFilter());
      occlusion.type = "lowpass";
      occlusion.frequency.value = 15500;
      occlusion.Q.value = 0.42;
      gain
        .connect(occlusion)
        .connect(pan)
        .connect(test ? master : filter);
      if (position) place(item, true);
      if (!test && !loop && name !== "guntur") pan.connect(send);
    } else if ((cut?.side || cut?.foot || /^(sole|soil)/.test(name)) && ctx.createStereoPanner) {
      item.foot = ctx.createStereoPanner();
      item.foot.pan.value = cut?.side || side * 0.135;
      gain.connect(item.foot).connect(filter);
      item.foot.connect(send);
    } else {
      gain.connect(name === "denyut" ? master : filter);
      if (!loop) gain.connect(send);
    }
    live.add(item);
    src.onended = () => {
      live.delete(item);
      src.disconnect();
      item.shape?.disconnect();
      gain.disconnect();
      item.occlusion?.disconnect();
      item.pan?.disconnect();
      item.foot?.disconnect();
    };
    src.start(at, cut?.offset ?? 0);
    if (cut?.duration) src.stop(at + cut.duration);
    return item;
  }
  function learnCall(id){
    if(!ctx || muted || !ready)return Promise.resolve(null);
    return ready.then(()=>fieldCalls17.prepare(id,ctx,samples)).catch(()=>null);
  }
  function hushCall(b){
    if(!ctx)return;
    for(const item of live){
      if(item.name!=="animal" || item.position!==b.mob)continue;
      item.position=null;
      smooth(item.gain.gain,0,.024);
      item.src.stop(ctx.currentTime+.098);
    }
  }
  function animal(b,volume=.55){
    if(!b || b.done || b.listening || !rollCall17.threat(b) || !ctx || muted || mode!=="play")return;
    if(b.lastCry17>time)return true;
    const clip=fieldCalls17.get(b.id);
    if(!clip){learnCall(b.id);return false}
    const speed=.976+.045*Math.sin(b.age*1.31+b.id*1.44);
    const item=sound("animal",volume*((line||time<radioUntil) ? .42 : 1),b.mob,speed,false,false,{clip,contact:true});
    if(!item)return false;
    b.lastCry17=time+6.3;
    b.cryAt17=b.age;
    b.cryLen17=clip.duration/speed;
    nextGrowl=time+10.5;
    return true;
  }
  async function sampleCall(id,button){
    if(button.dataset.testing){
      halt();delete button.dataset.testing;button.textContent="▶ CALL";return;
    }
    if(muted)return;
    const epoch=++previewEpoch;
    button.dataset.testing="1";
    button.textContent="LOADING";
    begin();
    const clip=await learnCall(id);
    if(epoch!==previewEpoch||!button.isConnected||mode!=="book")return;
    const playing=clip && sound("animal",.55,null,1,false,true,{clip});
    if(!playing){
      button.textContent="NO AUDIO";
      delete button.dataset.testing;
      halt();
      return;
    }
    move(playing,0,0,-1,true);
    button.textContent="■ STOP";
    playing.src.addEventListener("ended",()=>{
      if(epoch!==previewEpoch||!button.isConnected)return;
      delete button.dataset.testing;
      button.textContent="▶ CALL";
      halt();
    },{once:true});
  }
  async function preview() {
    const btn = $("card").querySelector(".primary");
    if (!btn) return;
    if (muted) {
      btn.textContent = "MUTED · TURN OFF MUTE";
      return;
    }
    if (!window.AudioContext) {
      btn.textContent = "Web Audio unavailable";
      return;
    }
    if (btn.dataset.testing) {
      halt();
      btn.textContent = "TEST 360°";
      delete btn.dataset.testing;
      return;
    }
    const id = ++previewEpoch;
    btn.dataset.testing = "1";
    btn.textContent = "LOADING…";
    begin();
    await ready;
    if (id !== previewEpoch || !btn.isConnected) return;
    const clip = sound("stalk", 0.45, null, 0.85, false, true);
    if (!clip) {
      btn.textContent = "AUDIO UNAVAILABLE";
      delete btn.dataset.testing;
      halt();
      return;
    }
    const start = ctx.currentTime;
    const labels = ["FRONT", "RIGHT", "BEHIND", "LEFT", "FRONT"];
    function orbit() {
      if (previewEpoch !== id || !btn.isConnected) return;
      const dt = ctx.currentTime - start;
      if (dt > 4.75 || !live.has(clip)) {
        delete btn.dataset.testing;
        btn.textContent = "TEST 360°";
        halt();
        return;
      }
      const progress = Math.min(1, dt / 3.65),
        a = progress * 2 * Math.PI;
      move(clip, Math.sin(a) * 2, 0.22, -Math.cos(a) * 2, dt < 0.01);
      const label = "◉  " + labels[Math.round(progress * 4)] + "  ·  STOP";
      if (btn.textContent !== label) btn.textContent = label;
      requestAnimationFrame(orbit);
    }
    orbit();
  }
  function transmission(stage) {
    radioUntil = time + 5;
    if (![1, 3, 5].includes(stage)) return;
    // Fix these echoes to world locations at the instant the radio opens.
    const side = stage === 3 ? -1 : 1;
    const origin = { x: p.x, z: p.z },
      angle = yaw;
    const path =
      stage === 1
        ? [
            ["rattle", 1.1, side * 5, 4, 0.52],
            ["jejak", 2.7, 2, 4, 0.37],
          ]
        : stage === 3
          ? [
              ["jejak", 0.7, -4, -2, 0.52],
              ["jejak", 1.8, -3, 2, 0.4],
              ["bisik", 3.2, 0, 2, 0.41],
            ]
          : [
              ["rattle", 1, 6, -2, 0.54],
              ["rattle", 1.5, -5, -4, 0.48],
              ["stalk", 2.65, -2, 4, 0.28],
            ];
    sequence = path.map(([name, offset, right, back, volume]) => ({
      at: time + offset,
      name,
      volume,
      pos: {
        x: origin.x + Math.cos(angle) * right + Math.sin(angle) * back,
        z: origin.z - Math.sin(angle) * right + Math.cos(angle) * back,
        height: name === "jejak" ? 0.12 : 1.52,
      },
    }));
  }
  function begin() {
    if (!window.AudioContext) return;
    if (!ctx) {
      try {
        ctx = new AudioContext({ latencyHint: "interactive" });
      } catch {
        // Sandboxed portals can expose the constructor but refuse a context.
        // Standard media playback and captions still work in that case.
        try {ctx = new AudioContext()}catch{return}
      }
      master = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 6;
      limiter.attack.value = 0.006;
      master.connect(limiter).connect(ctx.destination);
      filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 11500;
      effects = ctx.createGain();
      filter.connect(effects).connect(master);
      // Only spot effects excite the room. Fixed tap times avoid pitch
      // sweeps at doorways, and a damped return never feeds the dry mix.
      send = ctx.createGain();
      room = ctx.createGain();
      room.gain.value = 0;
      damping = ctx.createBiquadFilter();
      damping.type = "lowpass";
      damping.frequency.value = 3800;
      feedback = ctx.createGain();
      feedback.gain.value = 0.16;
      send.connect(damping);
      room.connect(filter);
      function reflection(seconds, side) {
        const tap = ctx.createDelay(.22), gain = ctx.createGain();
        tap.delayTime.value = seconds;
        damping.connect(tap).connect(gain);
        if (ctx.createStereoPanner) {
          const spread = ctx.createStereoPanner();
          spread.pan.value = side;
          gain.connect(spread).connect(room);
        } else gain.connect(room);
        return gain;
      }
      early = reflection(.039, -.55);
      late = reflection(.073, .62);
      const tail = reflection(.167, 0);
      tail.gain.value = .51;
      tail.connect(feedback).connect(damping);
      for (const name of Object.keys(recordings)) decode(name, ctx);
      ready = Promise.all(Object.values(decoding));
    }
    ctx.resume().catch(() => {});
    master.gain.value = muted ? 0 : 0.82;
    lastStep = step;
    contactCount=gait17.count;
  }

  // Decode only the current line. Page changes invalidate pending decodes too.
  // Sample one short window of the decoded ticket line per animation frame.
  // Use the audio clock so loading time and pauses cannot move the mouth early.
  let mouthSource=null;
  function mouth(){
    if(!mouthSource)return null;
    const {samples,rate,start}=mouthSource;
    const from=Math.floor((ctx.currentTime-start)*rate);
    let energy=0,n=0;
    for(let i=Math.max(0,from);i<Math.min(samples.length,from+.048*rate);i+=8){
      energy+=samples[i]*samples[i];n++;
    }
    return n?Math.min(1,Math.max(0,(Math.sqrt(energy/n)-.006)*6.8)**.67):0;
  }
  let speaker = null,
    voiceEpoch = 0,
    line = null;
  function stopVoice() {
    voiceEpoch++;
    mouthSource=null;
    line = null;
    if (speaker) {
      speaker.stop();
      speaker = null;
    }
  }
  function speak(key, radio = false) {
    stopVoice();
    const clip = ratriClips[key];
    if (!clip || muted || !config.voice || !window.AudioContext) return;
    begin();
    if(!ctx)return;
    const epoch = voiceEpoch;
    line = key;
    const bytes = unpack(clip.data);
    ctx
      .decodeAudioData(bytes.buffer)
      .then((buf) => {
        if (epoch !== voiceEpoch) return;
        const src = ctx.createBufferSource();
        speaker = src;
        src.buffer = buf;
        const eq = ctx.createBiquadFilter();
        eq.type = "highpass";
        eq.frequency.value = radio ? 145 : 85;
        const air = ctx.createBiquadFilter();
        air.frequency.value = radio ? 5900 : 9800;
        src.connect(eq).connect(air).connect(master);
        src.onended = () => {
          if (epoch !== voiceEpoch) return;
          speaker = line = mouthSource = null;
          if (
            key === "warning" &&
            mode === "play" &&
            !death &&
            !hidden &&
            scare <= 0 &&
            !bossActive()
          ) {
            sound(
              "bisik",
              0.47,
              {
                x: p.x + Math.sin(yaw) * 2,
                z: p.z + Math.cos(yaw) * 2,
                height: 1.55,
              },
              0.88,
            );
          }
        };
        if(key==="chapter0")mouthSource={samples:buf.getChannelData(0),rate:buf.sampleRate,start:ctx.currentTime};
        src.start();
      })
      .catch(() => {
        if (epoch === voiceEpoch) stopVoice();
      });
  }
  // A single reusable noise buffer drives quiet, non-tonal breath and shoe
  // textures. Envelope position follows the chest instead of the audio clock.
  let airBuffer, lungs;
  function airSource(){
    if(!airBuffer){
      airBuffer=ctx.createBuffer(1,16000,16000);
      const data=airBuffer.getChannelData(0);
      let seed=0x17f5;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        data[i]=seed/2147483648-1;
      }
    }
    const source=ctx.createBufferSource();
    source.buffer=airBuffer;
    return source;
  }
  function breathing(hush,quiet){
    const load=gait17.strain;
    if(load<.015||death||muted||holdingBreath()||hush||hidden||inRide()){
      if(lungs){lungs.source.stop();lungs=null}
      return;
    }
    if(!lungs){
      const source=airSource(), band=ctx.createBiquadFilter(), level=ctx.createGain();
      band.type="bandpass";band.Q.value=1.1;
      level.gain.value=0;source.loop=true;
      source.connect(band).connect(level).connect(filter);source.start();
      lungs={source,band,level};
    }
    const a=gait17.air, inhale=a<.37;
    const flow=inhale?Math.sin(pi*a/.37):a<.46?0:Math.sin(pi*(a-.46)/.54);
    smooth(lungs.band.frequency,inhale?1120+flow*390:480+flow*270,.052);
    smooth(lungs.level.gain,(inhale?.107:.154)*flow*flow*load*(quiet?.28:1)*(1-.92*senses17.focus),.036);
  }
  function soleDetail(tile,soft,volume,side){
    const source=airSource(),band=ctx.createBiquadFilter(),level=ctx.createGain();
    const t=ctx.currentTime;
    band.type="bandpass";
    band.frequency.value=tile?2320:soft?510:1040;
    band.Q.value=tile?2.7:.83;
    level.gain.setValueAtTime(.0001,t);
    level.gain.linearRampToValueAtTime(volume*(tile?.18:soft?.12:.08),t+.009);
    level.gain.exponentialRampToValueAtTime(.0001,t+(soft?.16:.086));
    source.connect(band).connect(level);
    if(ctx.createStereoPanner){
      const pan=ctx.createStereoPanner();pan.pan.value=side*.13;
      level.connect(pan).connect(filter);
    }else level.connect(filter);
    source.start(t,(gait17.count%5)*.16,.17);
  }
  function halt() {
    // A paused call will restart from its first word, including its echoes.
    radioUntil = 0;
    sequence = [];
    if(lungs){lungs.source.stop();lungs=null}
    stopVoice();
    previewEpoch++;
    if (!ctx) return;
    room.gain.cancelScheduledValues(ctx.currentTime);
    room.gain.value = 0;
    for (let item of live) item.src.stop();
    live.clear();
    for (let id in tracks) delete tracks[id];
    ctx.suspend().catch(() => {});
  }
  function bed(name, vol, rate, fade = .21) {
    if (!vol && !tracks[name]) return;
    if (!tracks[name]) tracks[name] = sound(name, 0, null, 1, true);
    const clip = tracks[name];
    if (!clip) return;
    if (!vol && clip.gain.gain.value < .0002) {
      clip.src.stop();
      delete tracks[name];
      return;
    }
    smooth(
      clip.gain.gain,
      vol * ({ hujan: 4.35, denyut: 1.88 }[name] || 1) *
        (1 - senses17.focus * (name === "denyut" ? .33 : .77)) *
        (speaker && name === "denyut" ? .52 : 1),
      fade,
    );
    smooth(clip.src.playbackRate, rate);
  }
  // In the north yard the same motor heard below the glass is attached to
  // an actual pipe. Let it fall away before releasing the looping source.
  const pipe = { x: 78, z: -137, height: 1.15 };
  function pump(hush) {
    const range = distance(p, pipe);
    if (!tracks.pipe && range < 21)
      tracks.pipe = sound("sump", 0, pipe, .82, true);
    const motor = tracks.pipe;
    if (!motor) return;
    motor.volume = hush ? 0 : .29 * Math.min(1, Math.max(0, (21 - range) / 13)) *
      (1 - .8 * senses17.focus);
    if (range > 23) {
      motor.position = null;
      smooth(motor.gain.gain, 0, .06);
      motor.src.stop(ctx.currentTime + .42);
      delete tracks.pipe;
    }
  }
  // Use the rigs' actual travel phases. A change of target, stun or a
  // stationary pose must never manufacture a step.
  const hunterHeight = [2.45, .36, 1.84];
  let movingActor = null, lastContact = 0, lastImpact = -1, wasStill = false;
  function movement(who, dist, quiet) {
    const b = enclosure;
    const crawler = !b && species === 1;
    const spectral = !b && species === 2;
    const phase = b ? b.stride+(b.id===5?.63:0) : huntPhase * (crawler ? 1.66 : 1);
    const contact = Math.floor(phase / Math.PI + .5);
    const same = who && movingActor === who;
    const changed = same && contact !== lastContact;
    const released = same && spectral && wasStill && !watching;
    movingActor = who;
    lastContact = contact;
    wasStill = spectral && watching;
    if (!who || dist > 29 || (b && (!b.running||leaping17(b)))) return;
    if (spectral) {
      if (released && !quiet && time >= nextGrowl) {
        sound("bisik", .37, who, .94, false, false,
          { offset: .31, duration: .82, attack: .12 });
        nextGrowl = time + 5;
      }
      return;
    }
    if (!changed) return;
    const wing = b && (b.id === 1 || b.id === 13);
    const claw = crawler || b?.id === 17;
    const water = b?.wet, scales = b?.id === 7;
    const gap = wing || water || scales ? .78 : claw ? .32 : b ? .37 : .2;
    if (time - lastImpact < gap || (quiet && b)) return;
    lastImpact = time;
    const at = { x: who.x, z: who.z, height: .09 };
    const pad=b?.rig?.legs[contact%2?2:0]?.sole17;
    if(pad){
      const yaw=b.rig.root.rotation.y,forward=pad.z+.93/pens17.strideFor(b);
      at.x+=pad.x*Math.cos(yaw)+forward*Math.sin(yaw);
      at.z+=forward*Math.cos(yaw)-pad.x*Math.sin(yaw);
    }
    const variation = .04 * Math.sin(contact * 8.9);
    if (wing || water || scales) {
      sound(water ? "hujan" : "mist", water ? 3.2 : wing ? .45 : .28,
        wing ? who : at, (wing ? .67 : water ? .78 : 1.19) + variation,
        false, false, { offset: (contact % 7) + .18, duration: wing ? .35 : .29,
          attack: wing ? .11 : .041, contact: true });
    } else if (claw) {
      sound("snap", .18, at, (contact % 2 ? 1.5 : 1.18) + variation,
        false, false, { offset: .223, duration: .146, contact: true });
    } else if (!b || b.id === 2 || b.id === 6 || b.id === 8 || b.id === 18) {
      const weight = !b ? 1 : b.id === 2 ? .68 : b.id === 6 ? 1.22 : .88;
      sound("hoof", !b ? .51 : .39, at, weight * (contact % 2 ? .92 : 1.02) + variation,
        false, false, { offset: .161, duration: .49 });
    } else {
      sound("jejak", .48, at, (b.id === 10 ? .71 : 1.12) + variation,
        false, false, { offset: .138, duration: .25, contact: true });
    }
  }
  let previous = -1, side = 1;
  function frame() {
    if (!ctx || muted || mode !== "play") return;
    if (death || bossActive() || scare > 0) sequence = [];
    while (sequence.length && time >= sequence[0].at) {
      const cue = sequence.shift();
      if (!hidden && !inRide())
        sound(cue.name, cue.volume * (line ? 0.42 : 1), cue.pos, 0.9);
    }
    const zone = frontierSection(p.x, p.z)?.id;
    const quarantine = Math.abs(p.x) < 3 && Math.abs(p.z) < 16;
    const clinic = Math.abs(p.z + 80) < 3 && Math.abs(p.x) < 16;
    const indoor = quarantine || clinic || expansionInside(p.x, p.z) || frontierInside(p.x, p.z);
    const actor = enclosure ? (rollCall17.threat(enclosure) ? enclosure.mob : null) : active ? hunter : null;
    const dist = actor ? distance(p, actor) : 100;
    const danger = Math.max(0, 1 - dist / 24),
      pulse = Math.max(danger, 1 - stamina / 100),
      distanceTravelled = Math.max(0, (step - lastStep) / 2.2),
      moving = distanceTravelled > 0;
    lastStep = step;
    // The ramps crossfade the exterior into concrete or glass as you descend.
    const depth = Math.min(1, -(expansionY(p.x, p.z) + frontierY(p.x, p.z)) / 5);
    const below = depth > .06;
    const tile = clinic || zone === 1 || (Math.abs(p.x - 4) < 9 && Math.abs(p.z + 206) < 10);
    const boards = (zone===6&&schoolDeck17(p.x,p.z)>.57) || enclosure?.wet &&
      (Math.abs(p.x - enclosure.x + 5) < 1.91 ||
       (Math.abs(p.z - enclosure.z) < 2 && Math.abs(p.x - enclosure.x + 2.9) < 3.1));
    const pool = zone === 0 && frontierState.pool?.position.y > .1 &&
      Math.abs(p.x - 132) < 9.5 && Math.abs(p.z + 139) < 8.5;
    const wet = (enclosure?.wet && !boards) || (zone===6&&!boards) || pool;
    const quiet = line || time < radioUntil;
    smooth(filter.frequency, hidden ? 620 : indoor ? 8900 - depth * 2500 : 11500, .16);
    smooth(effects.gain, line ? .56 : 1, line ? .052 : .31);
    smooth(room.gain, hidden ? .055 : below ? .18 + .15 * depth :
      tile ? .245 : quarantine ? .215 : indoor ? .18 : boards ? .096 : .048, .2);
    smooth(damping.frequency, below ? 3650 - depth * 1100 : tile ? 5300 :
      quarantine ? 4580 : indoor ? 3650 : 2100, .19);
    smooth(early.gain, below ? .39 : .89);
    smooth(late.gain, below ? .78 : .48);
    smooth(feedback.gain, below ? .64 + .48 * depth : tile ? .89 : indoor ? .64 : .17);
    const day = campaignNight() === -2 || campaignNight() === 0;
    const hush =
      field17.quiet > time + 14 ||
      (time > field17.alarm - 2.6 && time < field17.alarm);
    bed(
      "mist",
      below || hidden || hush
        ? 0.01
        : indoor
          ? 0.07
          : day
            ? 0.16
            : 0.25 * (1 - danger * 0.67),
      1,
    );
    bed("sump", hush ? 0 : depth * (zone === 2 ? .32 : .43), zone === 2 ? .83 : 1);
    pump(hush);
    breathing(hush,quiet);
    bed("hujan", day || hush ? 0 : hidden ? .075 : indoor ? .055 * (1 - depth)
      : wet || boards ? .35 : .255, 1, hush ? .04 : .21);
    const awake = !day && !hidden && !death && !bossActive() && !inRide() && !hush && scare <= 0;
    const who = awake && (enclosure ? enclosure.freeze <= 0 && !enclosure.feint :
      stun <= 0 && grace <= 0 && !senses17.scan) ? actor : null;
    movement(who, dist, quiet);
    if (awake) {
      if (enclosure !== lastArea) {
        lastArea = enclosure;
        if (
          enclosure &&
          rollCall17.threat(enclosure) && !senses17.held &&
          !quiet &&
          time >= nextCage &&
          samples.rattle
        ) {
          sound("rattle", 0.52, {
            x: enclosure.x - 5,
            z: enclosure.z + Math.sign(p.z - enclosure.z) * 16,
            height: 1.85,
          });
          nextCage = time + 13;
        }
      }
      if (
        who &&
        !quiet && !senses17.held &&
        (enclosure || species !== 2 || !watching) &&
        dist < 17 &&
        dist > 2.5 &&
        time >= nextGrowl &&
        samples.stalk
      ) {
        const hiss = enclosure ? enclosure.id === 7 || enclosure.id === 17 : species === 2;
        const sniff = enclosure ? enclosure.id === 10 || enclosure.id === 14 : species === 1;
        if(!enclosure||!animal(enclosure,.41+.085*danger))
          sound(hiss ? "bisik" : sniff ? "sniff" : "stalk", .34 + .15 * danger, who,
          enclosure?.wet ? .78 : enclosure?.id === 2 ? .71 : sniff ? 1.17 : .93);
        nextGrowl = time + 9 + Math.random() * 6;
      }
    }
    bed("denyut", pulse * 0.59, 0.8 + pulse * 0.54);
    // The same contact drives the bootprint, hand settling and sole sample.
    gait17.sample();
    if (gait17.count!==contactCount) {
      contactCount=gait17.count;
      if (!inRide() && !hidden && !death && !hush) {
        const stance=field17.stance, running=!stance&&playerSprinting;
        const soft = wet || (!boards && !indoor && !below && (enclosure || p.z < -119));
        const count = soft ? 3 : 5;
        previous = (previous + 1 + Math.floor(Math.random() * (count - 1))) % count;
        side = gait17.side;
        const volume = (running ? .42 : [.29, .15, .07][stance]) *
          (1 - .78 * senses17.focus) * between(.88, 1.05) * (line ? .62 : 1);
        const rate = (boards ? .8 : wet ? .89 : tile ? 1.1 : 1) +
          (running ? .06 : 0) + side * .024 + between(-.03, .03);
        sound((soft ? "soil" : "sole") + previous, volume, null, rate,
          false, false, { offset: .05, duration: .408 / rate, foot: true });
        if(!quiet&&!boards&&!wet&&!muted)soleDetail(tile,soft,volume,side);
        // Keep the additional surface sound in the same ear as the shoe.
        if (!quiet && (boards || wet)) {
          if (boards)
            sound("saklar", volume * .57, null, .72 + side * .06, false, false,
              { offset: .018, duration: .19, foot: true });
          else
            sound("hujan", volume * 9, null, .86 + side * .09, false, false,
              { offset: 1 + previous * 2.7, duration: .25, attack: .05, foot: true });
        }
      }
    }
    if (
      !day &&
      lightning !== lastThunder &&
      clock >= lightning &&
      clock < lightning + 1
    ) {
      lastThunder = lightning;
      if (!hush) sound("guntur", quiet ? .25 : .52,
        { x: p.x - 24, z: p.z + 14, height: 19 }, between(.85, 1.08));
    }
    if (awake && !quiet && !indoor && !enclosure && !senses17.held &&
        dist > 24 && time > nextCall) {
      nextCall = time + 2;
      let nearest = 36, site = null;
      for (const id of [0, 14, 5]) {
        const range = distance(p, blocks[id]);
        if (range < nearest && !pens.get(id).done) {
          nearest = range;
          site = id;
        }
      }
      if (site !== null) {
        nextCall = time + between(23, 40);
        const den = blocks[site];
        sound(site === 0 ? "singa" : site === 14 ? "stalk" : "rattle", .44,
          { x: den.x, z: den.z, height: site === 5 ? 4.5 : .92 }, between(.86, 1.02));
      }
    }
    for (let item of live) if (item.position) place(item);
  }
  return {
    paper,
    sampleCall,learnCall,animal,hushCall,
    preview,
    begin,
    transmission,
    strike,
    speak,
    stopVoice,
    speaking: () => line,
    mouth,
    duck: () => !!line || time < radioUntil,
    halt,
    frame,
    sound,
    reset() {
      contactCount=0;
      lastImpact=-1;
      movingActor = null;
      wasStill = false;
      lastStep = 0;
      sequence = [];
      radioUntil = 0;
      nextCage = nextGrowl = 0;
      lastArea = null;
      nextCall = 4;
    },
    mute() {
      if (muted) stopPaper();
      if (muted || !config.voice) stopVoice();
      if (master) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        if (muted) master.gain.setValueAtTime(0, ctx.currentTime);
        else smooth(master.gain, .82);
      }
    },
    info() {
      return [ctx?.state, Object.keys(samples).length, live.size];
    },
  };
})();
