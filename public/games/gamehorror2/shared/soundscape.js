/* All sources are recordings. The location and effect list are selected by each
   game, with no fetch or autoplay required for file://. */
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

  // Some games call the story cue just before creating their audio context.
  // Bind only the gameplay master. A preview or test mixer must not double it.
  var narrator=null, requested=false;
  function narrate(){
    if(narrator)narrator.start();
    else requested=true;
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
  function create(ctx, destination, spatial, decode, gameplay) {
    var prefs=global.NightOptions;
    var impact=prefs ? prefs.scare/100*(prefs.gentle?.38:1):1;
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
    var speech=null, bufferVO=null, waiting=false;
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
    function startSpeech(outcome){
      if(!dialogue || muted || inactive || document.hidden || ctx.state==='closed')return;
      const ambient=outcome>=2;
      if(ambient && (quiet || waiting || ctx.state!=='running' || ctx.currentTime<silenceUntil))return;
      if(speech && speech.ambient && !ambient)stopSpeech();
      if(speech)return;
      var relay=Number.isInteger(outcome),buffer=relay?echoes[outcome]:bufferVO;
      if(!buffer){if(!relay)waiting=true;return}
      waiting=false;
      var source=ctx.createBufferSource(), volume=ctx.createGain();
      var id=Number(entry.dataset.encounter), remote=relay||id!==recording.game;
      source.buffer=buffer;
      // Radio and intercom are bandwidth limited. Keep direct whispers clear.
      var tone=ctx.createBiquadFilter();
      tone.type='lowpass';
      tone.frequency.value=ambient?(sheltered?2600:[3,4,12,14].includes(id)?5200:9800):remote?4100:[3,4,12,14].includes(id)?5800:11000;
      tone.Q.value=.4;
      volume.gain.value=dialogue*(remote ? .86 : .95);
      source.connect(tone);tone.connect(volume);
      var pan=remote && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if(pan){
        var side=(ambient?(outcome%2?1:-1):id===5||id===15?-1:1)*(prefs?.phone?.24:1);
        pan.pan.setValueAtTime((outcome===1?.84:.42)*side,ctx.currentTime);
        pan.pan.linearRampToValueAtTime((id===6||outcome===1?-.32:.12)*side,ctx.currentTime+buffer.duration);
        volume.connect(pan);pan.connect(visibility);
      }else volume.connect(visibility);
      speech={source:source,volume:volume,ambient};
      global.dispatchEvent(new CustomEvent('malam:talking',{detail:true}));
      source.onended=function(){
        source.disconnect();tone.disconnect();volume.disconnect();
        if(pan)pan.disconnect();
        if(speech && speech.source===source){
          speech=null;update();
          global.dispatchEvent(new CustomEvent('malam:talking',{detail:false}));
        }
      };
      update();
      source.start();
      return true;
    }

    // Keep fine detail when calm. Leave room for directional warnings under pressure.
    var lastLevel = -1;
    function update() {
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
    }
    var observer = new MutationObserver(syncVisibility);
    results.forEach(function (el) { observer.observe(el, { attributes:true, attributeFilter:['class','hidden','style'] }); });
    document.addEventListener('visibilitychange', syncVisibility);
    syncVisibility();
    if(gameplay && recording && entry){
      var owner={start:startSpeech,stop:stopSpeech};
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
        if(waiting && narrator===owner)startSpeech();
      });
      if(requested){requested=false;startSpeech()}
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
        if (!signature || !clips[signature[0]] || !clips[config.presence]) return 1;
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
  global.AntologiMix = { create: create, narrate: narrate, cut: cut, dialogueBed: dialogueBed,relay:i=>narrator?.start(i) };
})(window);
