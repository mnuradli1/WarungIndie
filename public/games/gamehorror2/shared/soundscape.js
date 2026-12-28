/* Recorded room beds and voices, plus short procedural contact sounds.
   No fetch or autoplay required for file://. */
(function (global) {
  'use strict';

  var config = document.currentScript.dataset;
  var entry = document.querySelector('script[data-encounter]');
  // Physical contact, speed, direction, delay before the second impact,
  // and the amount of the legacy scream left under the recordings.
  var signature = entry && [
    null,
    ['kaca', 0.78, 0.68, 0.30, 0.35],       // mirror
    ['radio', 0.70, -0.28, 0.19, 0.24],     // breaker
    ['gesek', 1.42, 0.12, 0.32, 0.08],      // phone screen
    ['radio', 1.29, -0.81, 0.12, 0],        // camera relay
    ['kain', 0.71, 0.89, 0.38, 0.52],
    ['kain', 0.55, -0.33, 0.23, 0.06],      // sheets
    ['gesek', 0.61, 0.35, 0.21, 0],
    ['kunci', 1.34, -0.50, 0.18, 0.31],
    ['gesek', 0.84, 0.09, 0.46, 0.14],     // steel tray
    ['lilinPadam', 0.68, 0.62, 0.35, 0.18],
    ['kunci', 0.63, -0.68, 0.29, 0.11],
    ['kaca', 1.19, 0.18, 0.15, 0],
    ['lilinPadam', 1.32, -0.86, 0.51, 0.32],
    ['petir', 1.22, 0.47, 0.39, 0.42],
    ['porselen', 0.76, -0.19, 0.25, 0],
    ['kunci', 1.51, 0.55, 0.43, 0.23]
  ][Number(entry.dataset.encounter)];
  var profile = {
    volume: Number(config.volume),
    rate: Number(config.rate),
    cutoff: Number(config.cutoff),
    clips: config.clips.split(' ')
  };
  // The early reflections carry the scale of the room. Delays in ms,
  // absorption cutoff and send level. No feedback or always-on convolution.
  const reflections=entry&&[
    null,[13,23,2200,.099],[27,54,3900,.14],[7,15,2600,.056],[11,24,3000,.078],
    [31,64,2100,.094],[9,17,1350,.08],[41,78,3200,.17],[23,46,4600,.13],
    [18,39,5000,.14],[19,34,2150,.10],[14,36,4050,.115],[8,16,1600,.055],
    [26,43,2700,.136],[6,13,1900,.083],[17,49,2400,.078],[12,27,2300,.096]
  ][Number(entry.dataset.encounter)];
  function reflectSpeech(ctx,input,output,send,narrow){
    if(!send||!reflections||!ctx.createStereoPanner)return;
    const [first,second,hz,level]=reflections;
    const wall=ctx.createBiquadFilter();
    wall.type='lowpass';wall.frequency.value=hz;wall.Q.value=.4;
    input.connect(wall);
    const nodes=[wall];
    for(const late of [false,true]){
      const tap=ctx.createDelay(.1),trim=ctx.createGain(),pan=ctx.createStereoPanner();
      tap.delayTime.value=(late?second:first)/1000;
      trim.gain.value=level*send*(late?.49:1);
      pan.pan.value=(late?-.76:.64)*(narrow?.25:1);
      wall.connect(tap);tap.connect(trim);trim.connect(pan);pan.connect(output);
      nodes.push(tap,trim,pan);
    }
    return ()=>nodes.forEach(node=>node.disconnect());
  }

  // Each control has a physical material. Each burst specifies offset (ms),
  // resonant frequency, decay (ms), resonance and relative force. These are
  // deliberately irregular pairs, e.g. a moving bolt followed by its stop.
  const contacts = entry && [
    null,
    [
      ['#take-key,#key-left,#key-right,#btn-bolt', [0,1060,78,8,.6],[30,3410,86,25,.29],[64,485,75,15,.88]],
      ['#btn-eyes,#btn-pan-left,#btn-pan-right', [0,820,148,1,.35],[55,420,171,1,.5]],
      ['#btn-flash,#switch-hp', [0,1900,21,4,.58],[11,380,36,5,.63]]
    ],
    [
      ['.mcb-unit,#btn-token-hold,#btn-context', [0,280,61,8,1],[18,1300,39,6,.6],[31,3150,63,2,.34]],
      ['#btn-turn,#btn-step,#btn-crouch', [0,373,91,3,.64],[43,1860,120,1,.37]],
      ['#btn-torch,#btn-meter-peek', [0,1230,27,4,.5],[9,2300,23,5,.45]]
    ],
    [
      ['.pin-key,.app-tile,.nav-btn,#haunt-strip', [0,211,35,10,.56],[8,1850,16,2,.22]],
      ['#btn-cam-flip,#btn-cam-flash,#btn-choice-flash', [0,3220,27,6,.38],[24,1050,32,4,.53],[48,2370,19,4,.27]],
      ['#btn-open-door,#btn-call-accept,#btn-call-decline', [0,167,58,16,.7],[49,165,32,8,.37]]
    ],
    [
      ['.cam-btn,#btn-flood,#btn-power', [0,910,41,3,.72],[14,305,38,6,.65],[24,4180,56,1,.22]],
      ['#vhs-decoy,#btn-reset', [0,201,122,8,.75],[68,1450,140,3,.48],[165,431,57,7,.69]],
      ['#btn-curtain,#btn-window', [0,2320,167,2,.41],[57,701,155,4,.53]]
    ],
    [
      ['#btn-walk,#route-left,#route-right', [0,239,84,3,.83],[25,2300,138,1,.33],[76,908,85,7,.27]],
      ['#btn-lookback,#btn-hold', [0,1530,125,1,.43],[58,723,160,2,.33]],
      ['#btn-torch', [0,540,45,4,.82],[22,2650,50,6,.4]]
    ],
    [
      ['#btn-finger,#btn-eyes', [0,1230,95,1,.29],[40,608,116,1,.47],[75,294,112,3,.32]],
      ['#btn-glance-left,#btn-glance-right,#btn-breath', [0,305,170,4,.51],[65,680,235,2,.41]]
    ],
    [
      ['#btn-pebble,#wire-join', [0,1440,63,18,.6],[53,2570,78,28,.38],[99,761,110,15,.48]],
      ['#pump,#btn-sonar', [0,218,86,5,.94],[26,1190,94,24,.38],[103,233,70,8,.34]],
      ['#btn-sneak,#btn-clap', [0,342,137,3,.64],[113,406,189,4,.22]]
    ],
    [
      ['#btn-sightjack', [0,3570,45,2,.31],[25,1100,106,3,.45],[75,163,169,8,.71]],
      ['#btn-action,#dispatch-go', [0,847,57,12,.68],[18,2791,115,33,.29],[38,525,66,8,.4]]
    ],
    [
      ['.locker-tab,#btn-toggle-drawer,#btn-brace-lock', [0,655,127,32,.55],[35,1570,172,18,.31],[82,241,119,10,.77]],
      ['#slide-open,#slide-plane,#slide-light', [0,3010,94,26,.31],[21,2090,144,36,.39]],
      ['#btn-kamper,#btn-seal,#btn-confirm-seal', [0,2320,116,1,.45],[51,790,93,4,.48]]
    ],
    [
      ['#btn-draw-self,#btn-draw-entity,#bargain', [0,2910,94,1,.38],[34,1310,135,1,.51],[98,570,38,6,.63]],
      ['#btn-ask-doll,#btn-ritual-hold', [0,431,102,9,.83],[56,785,85,12,.42],[129,392,63,6,.27]]
    ],
    [
      ['#ticket-open,#carbon-copy,#identity-compare', [0,2700,110,1,.44],[46,1420,81,2,.5],[72,510,54,7,.61]],
      ['#btn-advance,#btn-duck,#btn-wait-station', [0,193,140,6,.87],[65,762,120,17,.48],[112,246,121,10,.44]],
      ['#btn-reflect,#era-open,#era-leave', [0,1810,75,9,.39],[22,941,172,22,.32]]
    ],
    [
      ['#band-minus,#band-plus,#band-lock', [0,1740,22,5,.58],[15,770,36,7,.5],[27,4210,73,1,.24]],
      ['#btn-caller-air,#btn-caller-cut,#btn-jam,#btn-spot,#btn-booth-light', [0,457,56,5,.79],[15,2140,36,4,.55],[49,319,62,7,.31]]
    ],
    [
      ['#btn-hold-flame', [0,3510,52,1,.33],[21,1800,105,1,.38],[51,554,215,2,.52]],
      ['#tie-cloth,#btn-to-discuss', [0,1810,123,2,.39],[61,772,131,1,.43]]
    ],
    [
      ['#btn-gear,#btn-brake,#service-stop', [0,181,79,7,.96],[33,1130,101,4,.42],[79,324,88,7,.76]],
      ['#btn-highbeam,#btn-mirror,#btn-cabin-light', [0,631,41,6,.7],[19,1860,48,4,.47]],
      ['#btn-steer-left,#btn-steer-right', [0,400,89,2,.4],[34,1031,91,3,.25]]
    ],
    [
      ['#pour,.tac-menu', [0,2083,158,42,.41],[18,3370,151,33,.21],[29,755,91,9,.56]],
      ['#hand-over,#btn-check-money,#undo-note,#reset-cash', [0,2440,122,1,.4],[47,1360,97,1,.47]],
      ['#btn-salt,#btn-banish', [0,4320,42,1,.35],[34,2620,79,2,.43],[94,1710,104,2,.3]]
    ],
    [
      ['#btn-hide,#footprint', [0,285,116,9,.74],[42,1170,144,14,.35],[93,407,129,7,.42]],
      ['#btn-grab', [0,2790,68,25,.31],[26,1240,118,21,.5],[64,622,71,9,.39]],
      ['#btn-salt-splash', [0,3700,66,1,.39],[18,2600,121,1,.37],[83,1920,117,3,.27]]
    ]
  ][Number(entry.dataset.encounter)];

  // Render damped resonators once on first use, not on the animation clock.
  // A private PRNG keeps sound variations from changing gameplay RNG.
  function contactBuffer(ctx,parts) {
    const rate=22050, length=Math.max(...parts.map(([delay,,ms])=>delay+ms));
    const buf=ctx.createBuffer(1,Math.ceil(rate*length/1000),rate);
    const samples=buf.getChannelData(0);
    let seed=93017;
    for(const [delay,hz,ms,q,force] of parts){
      const offset=Math.floor(delay*rate/1000), count=Math.floor(ms*rate/1000);
      const w=2*Math.PI*hz/rate, r=Math.exp(-w/(2*q));
      const a=2*r*Math.cos(w), b=r*r;
      let prev=0,older=0,peak=0;
      const layer=new Float32Array(count);
      for(let i=0;i<count;i++){
        seed=Math.imul(1664525,seed)+1013904223|0;
        const value=seed/2147483648+a*prev-b*older;
        older=prev;prev=value;
        const envelope=Math.min(1,i/(q>3?12:130))*(1-i/count)**3;
        layer[i]=value*envelope;
        peak=Math.max(peak,Math.abs(layer[i]));
      }
      for(let i=0;i<count;i++)samples[offset+i]+=layer[i]*force/peak;
    }
    return buf;
  }

  // One physical accent follows a visible change in each capture. These
  // normalized cue points follow the animation even when the frame rate drops.
  // [pose, stereo position, peak trim, ...damped resonator layers]
  const impacts=entry&&[
    null,
    [.34,-.57,.13,[0,297,94,9,.79],[13,1356,127,17,.4],[65,2230,168,33,.22]], // tag on brass
    [.20,-.26,.10,[0,517,53,7,.7],[34,607,46,6,.7],[68,679,38,5,.6],[102,490,42,5,.65],[131,265,87,6,.74]],
    [.32,.43,.105,[0,850,68,8,.54],[7,3760,122,32,.46],[29,5071,159,25,.23],[51,1921,88,13,.4]], // glass
    [.47,0,.085,[0,1360,67,1,.47],[31,311,58,7,.75],[37,3230,168,1,.42]],
    [.39,-.28,.135,[0,149,176,5,.97],[13,698,117,1,.38],[42,2976,156,1,.32],[75,1202,92,2,.21]], // wet heel
    [.44,.37,.12,[0,457,207,1,.37],[18,2060,195,1,.48],[46,167,188,4,.8]],
    [.33,-.65,.125,[0,914,54,14,.7],[8,2991,149,60,.33],[68,751,114,19,.41]], // needle stop
    [.41,-.56,.105,[0,3640,91,46,.31],[12,2210,114,37,.4],[67,613,84,5,.63]],
    [.43,.47,.135,[0,243,159,14,.84],[16,840,112,22,.35],[27,3330,214,45,.21],[90,271,98,11,.38]],
    [.28,-.24,.135,[0,587,64,12,.68],[53,709,66,12,.62],[108,638,72,10,.55],[154,3190,118,1,.21]], // tiles and salt
    [.32,-.54,.12,[0,754,122,11,.44],[13,1633,161,25,.53],[62,320,146,6,.65]],
    [.48,.23,.085,[0,3532,163,1,.44],[11,2290,71,1,.46],[73,584,61,4,.68]],
    [.47,.39,.125,[0,2800,108,1,.26],[13,1560,218,2,.45],[42,477,235,1,.51]],
    [.41,-.09,.125,[0,217,106,10,.75],[33,1204,97,26,.33],[45,2118,110,17,.41]],
    [.55,.66,.135,[0,335,98,6,.66],[11,2268,190,43,.42],[26,3437,165,53,.31],[94,750,116,11,.36]],
    [.43,.25,.117,[0,2751,59,5,.36],[6,1023,66,31,.8],[41,574,85,7,.43],[79,4121,106,22,.24]]
  ][Number(entry.dataset.encounter)];
  let stageVoice=null;
  function stage(pose){stageVoice?.(pose)}

  // Some games call the story cue just before creating their audio context.
  // Bind only the gameplay master. A preview or test mixer must not double it.
  // In dB, measured on decoded mono clips. Main or partner, both calls,
  // the three local roles, and a separate local opening where applicable.
  // Regenerate with node tests/studio-loudness.cjs --print after recasting.
  const speechTrim=[
    [0.3,-1.1,-0.4,-0.5,-1.4,-0.4,0],
    [-0.2,-2.7,-0.2,0.1,-0.5,-0.2,1],
    [-0.6,-1.8,-0.9,0.7,-2.3,0.6,0],
    [-0.2,-2.7,-0.2,0.1,-0.5,1,0],
    [1.2,-0.4,-0.1,0.1,0.3,-0.6,0.5],
    [0,-1.9,-0.6,-0.9,-0.4,-0.9,0.8],
    [0.7,-1.7,-0.1,-0.1,-2,-1.3,0],
    [0.1,-1.7,-0.1,0.4,-2.7,-0.7,0],
    [-0.4,-1.8,-0.9,-0.1,-0.4,-0.6,0],
    [-1,-1.9,-0.1,-0.1,-1.9,-1.3,0],
    [1.2,-0.4,-0.1,0,0,-0.1,0],
    [0.1,-1.1,-0.4,0.1,-0.5,-1.6,0],
    [0.6,-1.9,-0.1,1,-1,-0.4,0],
    [0.5,-1,-0.6,-1.5,-1.4,-0.1,0],
    [0.5,-1,-0.6,-0.5,-1.3,-0.5,0.4],
    [0,-1.9,-0.6,-0.4,0.2,-0.4,0]
  ];
  var narrator=null, requested=false;
  function narrate(which){
    const cue=which==='opening'?'opening':'recording';
    if(narrator)narrator.start(cue);
    else requested=cue;
  }
  function cut(){
    requested=false;
    if(narrator)narrator.stop();
  }
  // Separate faders preserve the game's own scheduled silences and fades.
  function dialogueBed(ctx,input,output){
    var trim=ctx.createGain();
    input.connect(trim);trim.connect(output);
    function adjust(e){
      trim.gain.setTargetAtTime(e.detail ? .48 : 1,ctx.currentTime,e.detail ? .06 : .35);
    }
    global.addEventListener('malam:talking',adjust);
    ctx.addEventListener('statechange',function(){
      if(ctx.state==='closed')global.removeEventListener('malam:talking',adjust);
    });
  }
  const impactSends=new WeakMap();
  function impactLevel(){
    const opt=global.NightOptions;
    return Math.max(0,Math.min(1,(opt?.scare??100)/100))*(opt?.gentle?.38:1);
  }
  // Share a gain per destination. A layer of synthesized bass, static or
  // ringing must obey the same slider as the creature and captured foley.
  function impactBus(destination){
    let send=impactSends.get(destination);
    if(!send){
      send=destination.context.createGain();
      send.connect(destination);impactSends.set(destination,send);
    }
    send.gain.value=impactLevel();
    return send;
  }
  function create(ctx, destination, spatial, decode, gameplay, closeSpeech) {
    var prefs=global.NightOptions;
    var ambience=prefs ? prefs.ambience/100:1;
    var clips = Object.create(null);
    var lastHit = Object.create(null);
    var tension = 0, sheltered = false, quiet = false;
    var level = ctx.createGain();
    var focus = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    var visibility = ctx.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = profile.cutoff;
    filter.Q.value = 0.4;
    level.gain.value = 0;
    visibility.gain.value = document.hidden ? 0 : 1;
    filter.connect(level);
    level.connect(focus);
    focus.connect(visibility);
    visibility.connect(destination);
    // Optional dry dialogue return before the game's output limiter.
    var speechOut=visibility;
    if(closeSpeech){
      speechOut=ctx.createGain();
      speechOut.gain.value=visibility.gain.value;
      speechOut.connect(closeSpeech);
    }
    var speech=null, bufferVO=null, bufferOpen=null, waiting=false,listening=false;
    var dialogue=prefs ? prefs.voice/100 : 1;
    var recording=global.MalamRecording;
    function stopSpeech(){
      waiting=false;
      if(!speech)return;
      var old=speech;
      speech=null;
      global.dispatchEvent(new CustomEvent('malam:talking',{detail:false}));
      old.volume.gain.setTargetAtTime(0,ctx.currentTime,.009);
      old.source.stop(ctx.currentTime+.05);
      update();
    }
    var echoes=[],scoreGain=ctx.createGain();
    scoreGain.gain.value=0;
    scoreGain.connect(focus);
    // When a useful footstep or attack begins under an incidental line, give
    // back the centre of the mix quickly and keep its subtitle for the reader.
    function makeSpace(){
      if(!speech?.ambient)return;
      var soft=quiet||listening||tension >= (speech.soft ? .57 : .76);
      if(soft===speech.soft)return;
      speech.soft=soft;
      var gain=speech.volume.gain,now=ctx.currentTime;
      if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
      else{
        const level=gain.value;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(level,now);
      }
      gain.setTargetAtTime(speech.level*(soft ? .19 : 1),now,soft ? .041 : .24);
      global.dispatchEvent(new CustomEvent('malam:talking',{detail:!soft}));
    }
    function startSpeech(outcome,placement){
      if(!dialogue || muted || inactive || document.hidden || ctx.state==='closed')return;
      const ambient=outcome>=2;
      if(ambient && (quiet || listening || waiting || ctx.state!=='running' || ctx.currentTime<silenceUntil))return;
      if(speech && speech.ambient && !ambient)stopSpeech();
      // A local line that has actually started owns the channel until it
      // finishes. The scene checks this before cueing the other location.
      if(speech)return;
      var relay=Number.isInteger(outcome),opening=outcome==='opening';
      var buffer=relay?echoes[outcome]:opening?bufferOpen:bufferVO;
      if(!buffer){if(!relay)waiting=opening?'opening':'recording';return}
      waiting=false;
      var source=ctx.createBufferSource(), volume=ctx.createGain();
      var id=Number(entry.dataset.encounter), remote=relay||(!opening&&id!==recording.game);
      source.buffer=buffer;
      // Radio and intercom are bandwidth limited. Keep direct whispers clear.
      var tone=ctx.createBiquadFilter();
      tone.type='lowpass';
      tone.frequency.value=ambient?(sheltered?2600:[3,4,12,14].includes(id)?5200:9800):remote?4100:[3,4,12,14].includes(id)?5800:11000;
      tone.Q.value=.4;
      const slot=opening?6:relay?outcome+1:0;
      const trim=speechTrim[id-1]?.[slot]||0;
      volume.gain.value=dialogue*(remote ? .86 : .95)*Math.pow(10,trim/20);
      source.connect(tone);tone.connect(volume);
      const clearRoom=reflectSpeech(ctx,volume,visibility,ambience*(remote?.57:sheltered?.36:1),prefs?.phone);
      var pan=(remote||opening) && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if(pan&&opening){
        // Kos door, voice crossing the alley, mother at the bedside, stall.
        var move=({2:[.42,.31],5:[-.52,.26],6:[.28,.08],15:[-.27,-.32]})[id];
        var width=prefs?.phone?.24:1;
        pan.pan.setValueAtTime(move[0]*width,ctx.currentTime);
        pan.pan.linearRampToValueAtTime(move[1]*width,ctx.currentTime+buffer.duration);
        volume.connect(pan);pan.connect(speechOut);
      }else if(pan){
        var placed=ambient&&Number.isFinite(placement);
        var side=placed ? placement : ambient ? (outcome%2?1:-1) : id===5||id===15 ? -1 : 1;
        if(prefs?.phone)side*=.24;
        pan.pan.setValueAtTime((placed ? .64 : outcome===1 ? .84 : .42)*side,ctx.currentTime);
        pan.pan.linearRampToValueAtTime((placed ? .45 : id===6||outcome===1 ? -.32 : .12)*side,ctx.currentTime+buffer.duration);
        volume.connect(pan);pan.connect(speechOut);
      }else volume.connect(speechOut);
      speech={source:source,volume:volume,ambient,opening,level:volume.gain.value,soft:false};
      global.dispatchEvent(new CustomEvent('malam:talking',{detail:true}));
      source.onended=function(){
        source.disconnect();tone.disconnect();volume.disconnect();
        if(pan)pan.disconnect();
        clearRoom?.();
        if(speech && speech.source===source){
          speech=null;update();
          global.dispatchEvent(new CustomEvent('malam:talking',{detail:false}));
        }
      };
      update();
      source.start();
      if(opening)global.dispatchEvent(new CustomEvent('malam:opening',{detail:buffer.duration}));
      return true;
    }

    // Keep fine detail when calm. Leave room for directional warnings under pressure.
    var lastLevel = -1;
    function update() {
      makeSpace();
      var target = quiet ? 0 : ambience * profile.volume * (1 - tension * 0.72) * (sheltered ? 0.54 : 1);
      if(speech)target*=.29;
      var intensity=Math.max(tension,global.Malam?.pressure||0);
      var music=muted||quiet||inactive||!global.Malam?.active?0:(prefs?.music??100)/100*(speech?.04:sheltered?.08:.36)*Math.max(0,intensity-.15);
      if(music!==lastMusic){
        scoreGain.gain.setTargetAtTime(music,ctx.currentTime,music<lastMusic?.08:.95);
        lastMusic=music;
      }
      if (target === lastLevel) return;
      var now = ctx.currentTime;
      level.gain.setTargetAtTime(target, now, target < lastLevel ? 0.065 : 0.55);
      filter.frequency.setTargetAtTime(sheltered ? 720 : profile.cutoff * (1 - tension * 0.5), now, 0.18);
      lastLevel = target;
    }

    // Do not leave a running engine or train audible on the result screen.
    var results = document.querySelectorAll('#screen-victory,#screen-gameover,#screen-ending,#end-screen');
    var inactive = false, muted = false,lastMusic=-1;
    function syncVisibility() {
      var ended = Array.prototype.some.call(results, function (el) {
        return !el.hidden && !el.classList.contains('hidden') && getComputedStyle(el).display !== 'none';
      });
      inactive = document.hidden || ended;
      if (inactive) {fadePresence();stopSpeech()}
      visibility.gain.setTargetAtTime(inactive ? 0 : 1, ctx.currentTime, document.hidden ? 0.015 : 0.18);
      if(closeSpeech)speechOut.gain.setTargetAtTime(inactive ? 0 : 1, ctx.currentTime, document.hidden ? 0.015 : 0.18);
    }
    var observer = new MutationObserver(syncVisibility);
    results.forEach(function (el) { observer.observe(el, { attributes:true, attributeFilter:['class','hidden','style'] }); });
    document.addEventListener('visibilitychange', syncVisibility);
    syncVisibility();
    if(gameplay && impacts){
      const [mark,pan,trim,...parts]=impacts;
      const detail=impactLevel()&&!prefs?.gentle?contactBuffer(ctx,parts):null;
      let last=-1;
      const soundAt=pose=>{
        const prior=last;last=pose;
        if(!detail||prior<0||prior>=mark||pose<mark||pose>mark+.16||
           muted||inactive||quiet||document.hidden||prefs?.gentle||!impactLevel()||
           ctx.state!=='running'||!global.Malam?.active)return;
        const src=ctx.createBufferSource(),gain=ctx.createGain(),spread=ctx.createStereoPanner?.();
        src.buffer=detail;gain.gain.value=trim;src.connect(gain);
        const out=impactBus(visibility);
        if(spread){
          spread.pan.value=pan*(prefs?.phone?.3:1);gain.connect(spread);spread.connect(out);
        }else gain.connect(out);
        src.onended=()=>{src.disconnect();gain.disconnect();spread?.disconnect()};
        src.start();
      };
      stageVoice=soundAt;
      ctx.addEventListener('statechange',()=>{
        if(ctx.state==='closed' && stageVoice===soundAt)stageVoice=null;
      });
    }
    if(gameplay && recording && entry){
      var owner={start:startSpeech,stop:stopSpeech,
        get openingActive(){return !!speech?.opening&&ctx.state!=='closed'},
        get voiceless(){return muted||!dialogue},
        listening(value){listening=value;makeSpace()}
      };
      narrator=owner;
      if(dialogue)global.PatrolLines?.forEach((line,i)=>decode(line.data,b=>echoes[i]=b));
      if(dialogue)global.NightTakes?.[entry.dataset.encounter*1]?.forEach((line,i)=>decode(line.data,b=>echoes[2+i]=b));
      if(global.PatrolTape){
        var room=+entry.dataset.encounter;
        if(prefs?.music!==0)decode(global.PatrolTape.score,function(buffer){
          var score=ctx.createBufferSource();
          score.buffer=buffer;score.loop=true;score.connect(scoreGain);
          score.start(0,room*7%20);
        });
        var floor=[0,0,3,3,1,1,0,2,3,3,0,0,2,0,1,1,0][room];
        if(ambience)decode(global.PatrolTape.steps[floor],b=>clips.walk=b);
      }
      const refreshScore=()=>update();
      global.addEventListener('malam:pulse',refreshScore);
      ctx.addEventListener('statechange',()=>{if(ctx.state==='closed')global.removeEventListener('malam:pulse',refreshScore)});
      if(dialogue)decode(recording.data,function(buffer){
        bufferVO=buffer;
        if(waiting==='recording' && narrator===owner)startSpeech('recording');
      });
      if(dialogue && global.MalamOpening?.game===Number(entry.dataset.encounter))
        decode(global.MalamOpening.data,function(buffer){
          bufferOpen=buffer;
          if(waiting==='opening' && narrator===owner)startSpeech('opening');
        });
      if(requested){const cue=requested;requested=false;startSpeech(cue)}
      ctx.addEventListener('statechange',function(){
        if(ctx.state==='closed' && narrator===owner)narrator=null;
      });
    }

    profile.clips.forEach(function (id) {
      decode(global.AntologiFoley[id], function (buffer) { clips[id] = buffer; });
    });
    if (global.AntologiPresence) [config.presence, 'napas'].forEach(function (id) {
      decode(global.AntologiPresence[id], function (buffer) { clips[id] = buffer; });
    });
    decode(global.AntologiRoom, function (buffer) {
      var loop = ctx.createBufferSource();
      loop.buffer = buffer;
      loop.loop = true;
      loop.playbackRate.value = profile.rate;
      loop.connect(filter);
      loop.start(0, Math.random() * buffer.duration);
      update();
    });

    // A distant disturbance precedes a much closer breath. Hysteresis prevents
    // heartbeat jitter triggering the same warning on successive frames.
    var stage = 0, nextCue = 0, side = Math.random() < 0.5 ? -1 : 1;
    var active, silenceUntil = 0;
    function fadePresence() {
      if (!active) return;
      var now = ctx.currentTime;
      active.gain.cancelScheduledValues(now);
      active.gain.setTargetAtTime(0, now, 0.035);
      active = null;
    }
    function approach() {
      if (tension < 0.23) stage = 0;
      else if (tension < 0.51 && stage === 2) stage = 1;
      var near = tension >= 0.69;
      var id = near ? 'napas' : config.presence;
      var now = ctx.currentTime;
      if (stage >= (near ? 2 : 1) || tension < 0.36 || !clips[id] ||
          muted || quiet || inactive || now < nextCue || now < silenceUntil || ctx.state !== 'running') return;
      stage = near ? 2 : 1;
      if (!near) side *= -1;
      nextCue = now + (near ? 10 : 4.6);
      var src = ctx.createBufferSource(), tone = ctx.createBiquadFilter();
      var amp = ctx.createGain(), height = id === 'plafon' ? 1.05 : id === 'seret' ? -0.64 : 0.07;
      var width=prefs?.phone?.35:1;
      var pos = spatial(side * width * (near ? 0.85 : 1.3), height, near ? 0.84 : -0.85, true);
      src.buffer = clips[id];
      src.playbackRate.value = (near ? 0.91 : profile.rate) * (0.94 + Math.random() * 0.1);
      var end = now + 2 / src.playbackRate.value;
      if (pos.positionX) {
        pos.positionX.linearRampToValueAtTime(side * width * (near ? 0.26 : 0.67), end);
        pos.positionZ.linearRampToValueAtTime(near ? 0.18 : -0.58, end);
      }
      tone.type = 'lowpass';
      tone.frequency.setValueAtTime(sheltered ? 690 : 1600, now);
      tone.frequency.exponentialRampToValueAtTime(sheltered ? 1150 : near ? 9400 : 4900, end);
      amp.gain.value = (sheltered ? 0.42 : 1) * (near ? 0.23 : id === 'sinyal' ? 0.16 : 0.3);
      active = amp;
      src.onended = function () { if (active === amp) active = null; };
      src.connect(tone); tone.connect(amp); amp.connect(pos);
      src.start(now);
      duck(1.6, 0.49);
    }
    var until = 0;
    function duck(seconds, floor) {
      var now = ctx.currentTime;
      if (floor === 0) {
        silenceUntil = Math.max(silenceUntil, now + seconds);
        fadePresence();
      }
      if (until > now && floor >= focus.gain.value && now + seconds <= until) return;
      until = Math.max(until, now + seconds);
      focus.gain.cancelScheduledValues(now);
      focus.gain.setTargetAtTime(Math.min(floor, focus.gain.value), now, 0.035);
      focus.gain.setTargetAtTime(1, until, 0.34);
    }

    function play(id, volume, pan, rate, delay) {
      var buffer = clips[id];
      if (!buffer || document.hidden || ctx.state !== 'running') return;
      var now = ctx.currentTime;
      var gap = id === 'petir' ? 6 : id === 'gesek' ? 0.85 : id === 'radio' ? 0.085 : 0.22;
      if (now - lastHit[id] < gap) return;
      lastHit[id] = now;
      var source = ctx.createBufferSource();
      var gain = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = (rate || 1) * (0.975 + Math.random() * 0.05);
      gain.gain.value = volume;
      source.connect(gain);
      gain.connect(spatial((pan || 0)*(prefs?.phone?.34:1), 0, -0.68, true));
      source.start(now + (delay || 0));
      if (id !== 'petir') duck(Math.min(buffer.duration, 0.5), 0.65);
    }

    // Dry mechanical contact follows the hand. In haunted rooms, occasionally
    // answer the last gesture from the opposite wall, only during a real lull.
    // Use the existing focus and visibility chain, never a second audio context.
    if(gameplay && contacts && ambience){
      const cache=new Map(), room=Number(entry.dataset.encounter);
      let last=-1, serial=0, answer=null, after=0;
      function audible(){
        return !muted && !inactive && !quiet && !document.hidden && global.Malam?.active &&
          ctx.state==='running' && ctx.currentTime>=silenceUntil;
      }
      function contact(buffer,pan,reply){
        const src=ctx.createBufferSource(), gain=ctx.createGain();
        const spread=ctx.createStereoPanner?.();
        src.buffer=buffer;
        src.playbackRate.value=reply ? .68 : 1.03-.016*(serial%5);
        gain.gain.value=ambience*(prefs?.gentle ? .67 : 1)*(speech ? .3 : 1)*
          (sheltered ? .46 : 1)*(reply ? .076 : .19-.07*tension);
        src.connect(gain);
        if(spread){
          spread.pan.value=pan*(prefs?.phone ? .3 : 1);
          gain.connect(spread);spread.connect(focus);
        }else gain.connect(focus);
        src.onended=()=>{src.disconnect();gain.disconnect();spread?.disconnect()};
        src.start();
      }
      function touch(e){
        if(e.type==='click' && e.detail!==0)return;
        if(e.button>0 || !audible() || ctx.currentTime-last<.095)return;
        const button=e.target.closest?.('button:enabled');
        if(!button || button.getAttribute('aria-disabled')==='true')return;
        const key=contacts.find(([selector])=>button.matches(selector));
        if(!key)return;
        if(!cache.has(key))cache.set(key,contactBuffer(ctx,key.slice(1)));
        const buffer=cache.get(key), bounds=button.getBoundingClientRect();
        if(!bounds.width)return;
        const center=bounds.left+bounds.width/2;
        const pan=Math.max(-.65,Math.min(.65,.8*(global.Malam.axisX?.(center)??(2*center/innerWidth-1))));
        last=ctx.currentTime;serial++;
        contact(buffer,pan,false);
        if(room!==13 && !prefs?.gentle && last>=after &&
            (global.Malam.haunted || global.Malam.pressure>.36)){
          answer={buffer,pan:pan>0?-.75:.75,at:last+1.7};
        }
      }
      function respond(){
        if(!answer)return;
        if(!audible()){answer=null;return}
        const now=ctx.currentTime;
        if(now<answer.at)return;
        if(now<answer.at+1.1 && !speech && !sheltered && !active && now>=nextCue && tension<.5){
          contact(answer.buffer,answer.pan,true);
          after=now+23;
        }
        answer=null;
      }
      document.addEventListener('pointerdown',touch,true);
      document.addEventListener('click',touch,true);
      global.addEventListener('malam:pulse',respond);
      ctx.addEventListener('statechange',()=>{
        if(ctx.state!=='closed')return;
        document.removeEventListener('pointerdown',touch,true);
        document.removeEventListener('click',touch,true);
        global.removeEventListener('malam:pulse',respond);
        cache.clear();
      });
    }

    // Never cover a real warning, a scripted silence or a hidden handoff.
    function incident(e) {
      if (muted || inactive || quiet || sheltered || speech || tension>.58 || document.hidden ||
          ctx.state!=='running' || ctx.currentTime<Math.max(nextCue,silenceUntil)) return;
      var beat=e.detail, group=Math.floor(beat.index/5);
      if(beat.stalk && !speech && clips.walk){
        play('walk',.22*ambience,beat.side*.8,profile.rate);return;
      }
      var clip=beat.rare ? config.presence : profile.clips[group%profile.clips.length];
      if (!clips[clip] || clip==='petir') return;
      play(clip,beat.rare ? .14 : .075,beat.side*(.44+.11*(beat.index%5)),profile.rate*(.8+.09*(beat.index%5)));
    }
    global.addEventListener('malam:incident',incident);
    ctx.addEventListener('statechange',function(){
      if(ctx.state==='closed')global.removeEventListener('malam:incident',incident);
    });
    return {
      play: play,
      capture: function () {
        stopSpeech();
        const impact=impactLevel();
        if (!impact || muted || inactive || document.hidden) return 0;
        if (!signature || !clips[signature[0]] || !clips[config.presence]) return impact;
        fadePresence();
        nextCue = ctx.currentTime + 6;
        var side = signature[2];
        play(config.presence, 0.35*impact, side, profile.rate * 0.86);
        play(signature[0], 0.28*impact, -side, signature[1], signature[3]);
        return signature[4]*impact;
      },
      duck: duck,
      pressure: function (value) {
        if (Math.abs(tension - value) >= 0.025 || value === 0 || value === 1 ||
            (value >= 0.69 && tension < 0.69) || (value >= 0.36 && tension < 0.36)) {
          tension = value;
          update();
        }
        approach();
      },
      mute: function (flag) { muted = !!flag; if (muted) {fadePresence();stopSpeech()} update(); },
      quiet: function (flag) { quiet = !!flag; if (quiet) fadePresence(); update(); },
      shelter: function (flag) {
        if (sheltered === !!flag) return;
        sheltered = !!flag;
        update();
      }
    };
  }
  global.AntologiMix = {create,impactBus,impactLevel,stage,narrate,cut,dialogueBed,
    relay:(i,pan)=>narrator?.start(i,pan),
    get openingActive(){return !!narrator?.openingActive},
    get voiceless(){return narrator?.voiceless},
    listening:value=>narrator?.listening(value)
  };
})(window);
