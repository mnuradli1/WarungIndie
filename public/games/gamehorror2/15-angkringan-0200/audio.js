/* ============================================================================
   ANGKRINGAN 02:00 — Artisanal Acoustic Foley & Spatial 3D Audio Engine
   Uses HorrorAudioPro ('alley') HRTF 3D + Convolver Reverb + 3-Formant Vocals
   Physically-modeled: Drizzle on plastic tarpaulin, sizzling charcoal anglo,
   boiling kettle steam, crickets (vacuum-cut), distant tokek, muffled pelog
   gamelan, wooden bench stick-slip creak, salt hiss, 0.35s vacuum dread-beat!
   Zero external files • Pure Web Audio API • Guarded vibration
   Exposes window.WarungAudio
   ============================================================================ */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var ambientGain = null;
  var noiseBuffer = null;
  var pro = null;

  // Continuous acoustic beds
  var droneGain = null;
  var rainGain = null;
  var kettleGain = null;
  var cricketGain = null;

  var started = false;
  var muted = false;
  var paused = false;
  var cricketsSilent = false;
  var cricketTimer = null;
  var crackleTimer = null;
  var tokekTimer = null;
  var tarpVocalTimer = null;
  var hbAccum = 0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function makeNoiseBuffer(ac) {
    var len = Math.floor(ac.sampleRate * 3.0);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var ch = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      // Slightly pinked organic noise floor
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      ch[i] = clamp((b0 + b1 + b2 + w * 0.42) * 0.72, -1, 1);
    }
    return buf;
  }

  function ensure() {
    if (ctx) {
      if (!paused && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
      return true;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;

    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0.0001 : 0.92;

      if (typeof ctx.createDynamicsCompressor === 'function') {
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -12;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.15;
        masterGain.connect(compressor);
        compressor.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      } else {
        masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      }

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 1.0;
      if(window.AntologiMix?.dialogueBed)window.AntologiMix.dialogueBed(ctx,ambientGain,masterGain);
      else ambientGain.connect(masterGain);

      noiseBuffer = makeNoiseBuffer(ctx);

      if (global.HorrorAudioPro && global.HorrorAudioPro.create) {
        pro = global.HorrorAudioPro.create('alley');
        pro.ensure(ctx, masterGain);
        if (muted && pro.setMuted) pro.setMuted(true);
      }

      setupAmbientLayers();
      if (!paused && ctx.state === 'suspended') ctx.resume();
      started = true;
      return true;
    } catch (e) {
      return false;
    }
  }

  function setupAmbientLayers() {
    // 1. Sub-bass cemetery night hum
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.028;
    var droneLP = ctx.createBiquadFilter();
    droneLP.type = 'lowpass';
    droneLP.frequency.value = 96;

    var d1 = ctx.createOscillator();
    var d2 = ctx.createOscillator();
    d1.type = 'sine';
    d2.type = 'triangle';
    d1.frequency.value = 41.8;
    d2.frequency.value = 47.2;
    d1.connect(droneLP);
    d2.connect(droneLP);
    droneLP.connect(droneGain);
    droneGain.connect(ambientGain);
    d1.start();
    d2.start();

    // 2. 3-Layer Drizzle on Plastic Tarpaulin (Terpal) & Wet Roadside Mist
    rainGain = ctx.createGain();
    rainGain.gain.value = 0.09;
    rainGain.connect(ambientGain);

    // Layer A: Soft tarp pattering midrange
    var rainSrcA = ctx.createBufferSource();
    rainSrcA.buffer = noiseBuffer;
    rainSrcA.loop = true;
    var bpA = ctx.createBiquadFilter();
    bpA.type = 'bandpass';
    bpA.frequency.value = 680;
    bpA.Q.value = 0.9;
    rainSrcA.connect(bpA);
    bpA.connect(rainGain);
    rainSrcA.start();

    // Layer B: Fine drizzle hiss on asphalt
    var rainSrcB = ctx.createBufferSource();
    rainSrcB.buffer = noiseBuffer;
    rainSrcB.loop = true;
    var hpB = ctx.createBiquadFilter();
    hpB.type = 'highpass';
    hpB.frequency.value = 2800;
    var gB = ctx.createGain();
    gB.gain.value = 0.34;
    rainSrcB.connect(hpB);
    hpB.connect(gB);
    gB.connect(rainGain);
    rainSrcB.start(0, 0.7);

    // 3. Boiling aluminum kettle (Ceret) steam hiss + charcoal heat
    kettleGain = ctx.createGain();
    kettleGain.gain.value = 0.052;
    var kettleSrc = ctx.createBufferSource();
    kettleSrc.buffer = noiseBuffer;
    kettleSrc.loop = true;
    var kettleBP = ctx.createBiquadFilter();
    kettleBP.type = 'bandpass';
    kettleBP.frequency.value = 1880;
    kettleBP.Q.value = 2.1;
    kettleSrc.connect(kettleBP);
    kettleBP.connect(kettleGain);
    kettleGain.connect(ambientGain);
    kettleSrc.start(0, 1.3);

    // 4. Night crickets channel (can be cut dead-silent instantly)
    cricketGain = ctx.createGain();
    cricketGain.gain.value = 0.062;
    cricketGain.connect(ambientGain);

    scheduleCricketPulse();
    scheduleEmberCrackle();
    scheduleDistantTokek();
  }

  function scheduleCricketPulse() {
    if (cricketTimer) clearTimeout(cricketTimer);
    var nextMs = 560 + Math.random() * 720;
    cricketTimer = setTimeout(function () {
      if (ctx && started && !muted && !paused && !cricketsSilent && ctx.state === 'running') {
        playSingleCricketChirp();
      }
      scheduleCricketPulse();
    }, nextMs);
  }

  function playSingleCricketChirp() {
    var now = ctx.currentTime;
    var pulses = 2 + Math.floor(Math.random() * 2);
    var dest = cricketGain;
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = (Math.random() * 1.5) - 0.75;
      sp.connect(cricketGain);
      dest = sp;
    }
    var baseFreq = 4180 + Math.random() * 340;
    for (var i = 0; i < pulses; i++) {
      var t0 = now + i * 0.066;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t0);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, t0 + 0.046);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.24, t0 + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.055);
    }
  }

  // Sizzling charcoal anglo embers + occasional vinyl raindrop ping
  function scheduleEmberCrackle() {
    if (crackleTimer) clearTimeout(crackleTimer);
    var nextMs = 420 + Math.random() * 1100;
    crackleTimer = setTimeout(function () {
      if (ctx && started && !muted && !paused && ctx.state === 'running') {
        var now = ctx.currentTime;
        var ns = ctx.createBufferSource();
        ns.buffer = noiseBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = Math.random() < 0.6 ? (2600 + Math.random() * 1800) : (480 + Math.random() * 260);
        bp.Q.value = 4.2;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.045, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
        var dest = ambientGain;
        if (ctx.createStereoPanner) {
          var sp = ctx.createStereoPanner();
          sp.pan.value = -0.45 + Math.random() * 0.3; // left side anglo!
          sp.connect(ambientGain);
          dest = sp;
        }
        ns.connect(bp);
        bp.connect(g);
        g.connect(dest);
        ns.start(now, Math.random() * 1.5, 0.035);
      }
      scheduleEmberCrackle();
    }, nextMs);
  }

  // Authentic distant Javanese gecko ("to-kek") call when crickets are alive
  function scheduleDistantTokek() {
    if (tokekTimer) clearTimeout(tokekTimer);
    var nextMs = 15000 + Math.random() * 18000;
    tokekTimer = setTimeout(function () {
      if (ctx && started && !muted && !paused && !cricketsSilent && ctx.state === 'running') {
        playTokekCall();
      }
      scheduleDistantTokek();
    }, nextMs);
  }

  function playTokekCall() {
    var now = ctx.currentTime;
    var dest = pro && pro.createSpatialNode
      ? pro.createSpatialNode(Math.random() < 0.5 ? -2.2 : 2.2, 0.8, -2.5, true)
      : ambientGain;
    // Two-syllable resonant croak: "to... kek!"
    var calls = [
      { t: 0.0, f0: 420, f1: 310, dur: 0.14, amp: 0.06 },
      { t: 0.24, f0: 720, f1: 360, dur: 0.22, amp: 0.085 }
    ];
    for (var i = 0; i < calls.length; i++) {
      var c = calls[i];
      var osc = ctx.createOscillator();
      var bp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(c.f0, now + c.t);
      osc.frequency.exponentialRampToValueAtTime(c.f1, now + c.t + c.dur);
      bp.type = 'bandpass';
      bp.frequency.value = 820;
      bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.0001, now + c.t);
      g.gain.exponentialRampToValueAtTime(c.amp, now + c.t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + c.t + c.dur);
      osc.connect(bp);
      bp.connect(g);
      g.connect(dest);
      osc.start(now + c.t);
      osc.stop(now + c.t + c.dur + 0.02);
    }
  }

  function setCricketsSilent(silent, useVacuum) {
    if (pro && pro.mix) pro.mix.quiet(silent);
    cricketsSilent = !!silent;
    if (!ctx || !cricketGain) return;
    var now = ctx.currentTime;
    cricketGain.gain.cancelScheduledValues(now);
    cricketGain.gain.setTargetAtTime(cricketsSilent ? 0.0001 : 0.062, now, cricketsSilent ? 0.035 : 0.35);
    if (cricketsSilent && useVacuum && pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(1.3, ambientGain);
    }
  }

  function setTension(level01) {
    if (!ctx || !started) return;
    var t = clamp(level01 || 0, 0, 1);
    var now = ctx.currentTime;
    if (droneGain) {
      droneGain.gain.setTargetAtTime(0.026 + t * 0.13, now, 0.35);
    }
    if (rainGain) {
      rainGain.gain.setTargetAtTime(0.095 - t * 0.035, now, 0.4);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(t);
    }
  }

  function updateHeartbeat(dt, tension) {
    if (!ctx || !started || muted || tension < 0.30) {
      hbAccum = 0;
      return;
    }
    var interval = 1.12 - clamp(tension, 0, 1) * 0.58;
    hbAccum += dt;
    if (hbAccum >= interval) {
      hbAccum = 0;
      playHeartbeat(tension);
    }
  }

  function playHeartbeat(tension) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var vol = 0.10 + clamp(tension, 0, 1) * 0.22;
    function thump(offset, freq, amp) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + offset);
      o.frequency.exponentialRampToValueAtTime(28, now + offset + 0.14);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(amp, now + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.17);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.19);
    }
    thump(0, 62, vol);
    thump(0.18, 52, vol * 0.72);
  }

  // Short material responses share the same limiter, mute and pause graph.
  // A double rattle marks the usable heat band even when the eye is on the fence.
  function worktop(action, value, gear, second) {
    if(muted||paused||!ctx||!masterGain||!noiseBuffer)return;
    var at=ctx.currentTime;
    function strike(hz,delay,duration,amp,pan,noise) {
      var node=noise?ctx.createBufferSource():ctx.createOscillator();
      var env=ctx.createGain(),start=at+delay;
      if(noise) {
        node.buffer=noiseBuffer;
        var band=ctx.createBiquadFilter();band.type='bandpass';band.Q.value=1.9;
        band.frequency.setValueAtTime(hz,start);
        band.frequency.exponentialRampToValueAtTime(hz*.42,start+duration);
        node.connect(band);band.connect(env);
      }else {
        node.type='sine';
        node.frequency.setValueAtTime(hz,start);
        node.frequency.exponentialRampToValueAtTime(hz*.85,start+duration);
        node.connect(env);
      }
      env.gain.setValueAtTime(.0001,start);
      env.gain.exponentialRampToValueAtTime(amp,start+.004);
      env.gain.exponentialRampToValueAtTime(.0001,start+duration);
      var p=ctx.createStereoPanner?.();
      if(p){p.pan.value=pan;env.connect(p);p.connect(masterGain)}else env.connect(masterGain);
      node.start(start);node.stop(start+duration+.012);
      node.onended=function(){node.disconnect();env.disconnect();band?.disconnect();p?.disconnect()};
    }
    if(action==='simmer'){
      var ratio=1+Math.min(4,Math.max(0,value||0))*.037;
      for(var i=0;i<2;i++){
        strike(1534*ratio,.069*i,.122,.035,-.51);
        strike(576*ratio,.069*i,.16,.046,-.42);
        strike(3730,.069*i,.055,.11,-.53,true);
      }
    }else if(action==='freewheel'){
      for(var k=0;k<7;k++)strike(1970-k*34,k*.056+k*k*.004,.083,.055,.76,true);
      strike(466,.138,.53,.03,.61,true);
    }else if(action==='bell'){
      for(var turn=0;turn<value;turn++){
        var when=turn*.34;
        strike(3409,when,.078,.072,.73,true);
        strike(1442,when+.006,.47,.039,.72);
        strike(1450,when+.007,.38,.035,.7);
        strike(3643,when+.011,.232,.013,.66);
      }
    }else if(action==='truck'){
      for(var j=0;j<6;j++)strike(179-j*7,.058*j+.008*j*j,.184,.26,-.79,true);
      strike(202,.21,1,.043,-.62);strike(157,.19,1.53,.045,-.71);
      strike(719,.79,.219,.079,-.57,true);
    }else if(action==='whistle'){
      strike(2630,0,.291,.027,.32);strike(2651,.04,.215,.032,.23);
      strike(4121,0,.218,.115,.21,true);
      strike(2617,.63,.41,.02,-.72);strike(3498,.68,.34,.05,-.69,true);
    }else if(action==='scratch'){
      for(var j=0;j<4;j++){
        strike(3125-j*172,.125*j,.168,.137,.75-j*.136,true);
        strike(419-j*21,.125*j,.108,.035,.72-j*.11);
      }
    }else if(action==='slip'){
      strike(341,0,.12,.074,-.45);strike(1290,.027,.151,.12,-.41,true);
      strike(876,.096,.128,.024,-.49);
    }else if(action==='knuckle'){
      var hand=value===1?.64:-.64;
      // The board is thinner and more resonant on the kettle side.
      strike(hand<0?203:158,0,.151,.082,hand);
      strike(hand<0?509:427,.004,.083,.04,hand);
      const keys=gear==='helmet'||gear==='broken_helmet'||gear==='cap';
      const sleeve=gear==='shroud_hood'||gear==='hoodie';
      strike(second?1525:1651,0,.049,sleeve?.083:.177,hand,true);
      // A second transient belongs to an object, never to the opposite
      // side. A copy carries the same keys tucked inside the same jacket.
      if(keys&&second){
        strike(2340,.012,.074,.016,hand);
        strike(3310,.034,.067,.011,hand);
      }else if(sleeve){
        strike(534,.018,.102,.052,hand,true);
      }else if(gear==='tilted_bun'||gear==='long_hair'||gear==='kerudung'){
        strike(second?1860:2143,.007,.092,.014,hand);
      }else if(gear==='peci'||gear==='towel'){
        strike(117,0,.127,.036,hand);
      }else if(gear==='hijab_neat'&&second){
        strike(2521,.031,.048,.049,hand,true);
      }
    }else if(action==='call'){
      for(var i=0;i<(value?3:2);i++){
        var gap=i===2?.49:i*.172;
        strike(119+18*i,gap,.186,.133,-.65);
        strike(488,gap,.122,.027,-.72);
        strike(1465,gap,.087,.19,-.61,true);
      }
    }else if(action==='refill'){
      for(var n=0;n<8;n++){
        strike(520+n*69,n*.04,.15,.166,-.54,true);
        strike(148+n*44,n*.042,.091,.034,-.46);
      }
    }
  }

  // Physical liquid pouring + ceramic glass/bowl clink
  function playServeSound(menuId) {
    if (!ensure() || muted) return;
    if (pro) {
      pro.playFoley('air', 0.09, -0.34, 0.89);
      pro.playFoley('porselen', 0.22, 0.21, menuId === 'mie' ? 0.82 : 1, 0.32);
    }
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(560, now);
    bp.frequency.exponentialRampToValueAtTime(1920, now + 0.48);
    bp.Q.value = 3.4;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.07);
    g.gain.exponentialRampToValueAtTime(0.14, now + 0.38);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 0.58);

    // Ceramic glass tap + spoon clink (inharmonic resonant body, not a beep)
    var clinkBase = menuId === 'mie' ? 1320 : 2040;
    for (var i = 0; i < 2; i++) {
      var t0 = now + 0.32 + i * 0.13;
      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var cg = ctx.createGain();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(clinkBase + i * 160, t0);
      o2.frequency.setValueAtTime((clinkBase + i * 160) * 2.38, t0);
      cg.gain.setValueAtTime(0.085, t0);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      o1.connect(cg);
      o2.connect(cg);
      cg.connect(masterGain);
      o1.start(t0);
      o2.start(t0);
      o1.stop(t0 + 0.12);
      o2.stop(t0 + 0.12);
    }
  }

  // Subtle paper/coin settle on saucer (no arcade coin chime!)
  function playCashSettle() {
    if (!ensure() || muted) return;
    if (pro) pro.playFoley('kertas', 0.21);
    var now = ctx.currentTime;
    // Soft metallic rupiah coin clink + bill tap
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3400;
    bp.Q.value = 6.0;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    ns.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    ns.start(now, 0.3, 0.16);
  }

  // Granular sea salt (garam krosok) scatter + spiritual ember hiss
  function playSaltScatter(hitGhost) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = hitGhost ? 2200 : 3600;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(hitGhost ? 0.28 : 0.14, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (hitGhost ? 0.48 : 0.24));
    ns.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    ns.start(now, 0.1, 0.52);

    if (hitGhost && pro && pro.playVocalHorror) {
      pro.playVocalHorror('guttural_groan', 0, 0.1, -0.8, 0.62);
    }
  }

  // Inspect foley: stick-slip wooden bench creak (kolong) or crisp leaf/paper rustle (bayar)
  function playInspectSound(mode, isUncanny) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    if (mode === 'feet') {
      // Stick-slip wooden stool creak
      var o = ctx.createOscillator();
      var lfo = ctx.createOscillator();
      var lfoG = ctx.createGain();
      var bp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(118, now);
      o.frequency.exponentialRampToValueAtTime(72, now + 0.26);
      lfo.frequency.value = 26;
      lfoG.gain.value = 18;
      lfo.connect(lfoG);
      lfoG.connect(o.frequency);
      bp.type = 'bandpass';
      bp.frequency.value = 290;
      bp.Q.value = 5.0;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.11, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      o.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      o.start(now);
      lfo.start(now);
      o.stop(now + 0.30);
      lfo.stop(now + 0.30);
    } else {
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuffer;
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = isUncanny ? 3100 : 1850;
      f.Q.value = 2.6;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.exponentialRampToValueAtTime(0.15, now + 0.025);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.20);
      ns.connect(f);
      f.connect(ng);
      ng.connect(masterGain);
      ns.start(now, 0.2, 0.22);
    }

    if (isUncanny) {
      playChillSting();
    }
  }

  function playChillSting() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var o1 = ctx.createOscillator();
    var o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter();
    var g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(196, now);
    o1.frequency.exponentialRampToValueAtTime(182, now + 0.72);
    o2.frequency.setValueAtTime(208, now);
    o2.frequency.exponentialRampToValueAtTime(192, now + 0.72);
    lp.type = 'lowpass';
    lp.frequency.value = 460;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.82);
    o2.stop(now + 0.82);
  }

  // Hanging 5W tungsten bulb filament buzz/flicker (50Hz mains harmonic)
  function playBulbFlicker(heavy) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var dur = heavy ? 0.30 : 0.13;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 100;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = heavy ? 640 : 410;
    bp.Q.value = 3.8;
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(heavy ? 0.18 : 0.075, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + dur + 0.03);
  }

  // 0.35s Vacuum Silence Dread-Beat before Jumpscare!
  function playDreadBeat() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setValueAtTime(0.0001, now);
      ambientGain.gain.setValueAtTime(0.0001, now + 0.36);
      ambientGain.gain.exponentialRampToValueAtTime(1.0, now + 1.8);
    }
    // Single hollow bulb filament pop + deep sub thud
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(78, now);
    o.frequency.exponentialRampToValueAtTime(24, now + 0.32);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    o.connect(g);
    g.connect(window.AntologiMix.impactBus(masterGain));
    o.start(now);
    o.stop(now + 0.35);
  }

  // Bulb glass shatter + 3-formant horror lunge scare
  function playBulbBurstScare() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;

    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2500;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.42, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    ns.connect(hp);
    hp.connect(ng);
    ng.connect(window.AntologiMix.impactBus(masterGain));
    ns.start(now);
    ns.stop(now + 0.22);

    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror('shriek_scare', 0, 0.1, -0.2, 0.92);
    }
  }

  // Muffled distant Javanese Pelog Gamelan bronze chime drifting from cemetery
  function playGamelanNote(panX) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var pelog = [277.18, 293.66, 329.63, 415.30, 440.0, 523.25];
    var f = pelog[Math.floor(Math.random() * pelog.length)] * (0.985 + Math.random() * 0.03);

    var dest = pro && pro.createSpatialNode
      ? pro.createSpatialNode(panX || (Math.random() < 0.5 ? -1.6 : 1.6), 0.2, -1.8, true)
      : masterGain;

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var env = ctx.createGain();
    var lp = ctx.createBiquadFilter();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(f, now);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(f * 2.74, now);
    modG.gain.setValueAtTime(f * 0.65, now);
    modG.gain.exponentialRampToValueAtTime(4, now + 1.8);
    lp.type = 'lowpass';
    lp.frequency.value = 1350;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.11, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    mod.connect(modG);
    modG.connect(carrier.frequency);
    carrier.connect(lp);
    lp.connect(env);
    env.connect(dest);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.5);
    mod.stop(now + 2.5);
  }

  // Heavy blue tarpaulin drop + wooden dowel thud
  function playTarpBanish(wasGhost) {
    if (!ensure() || muted) return;
    if (pro) pro.playFoley('kain', 0.25, 0.7, 0.73);
    var now = ctx.currentTime;

    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, now);
    lp.frequency.exponentialRampToValueAtTime(190, now + 0.46);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.055);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    ns.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.56);

    // Wooden bottom rod thud against cart rail
    var th = ctx.createOscillator();
    var tg = ctx.createGain();
    th.type = 'triangle';
    th.frequency.setValueAtTime(124, now + 0.24);
    th.frequency.exponentialRampToValueAtTime(48, now + 0.38);
    tg.gain.setValueAtTime(0.001, now + 0.24);
    tg.gain.exponentialRampToValueAtTime(0.22, now + 0.25);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.40);
    th.connect(tg);
    tg.connect(masterGain);
    th.start(now + 0.24);
    th.stop(now + 0.42);

    if (wasGhost && pro && pro.playVocalHorror) {
      var side = Math.random() < 0.5 ? -1.8 : 1.8;
      if (tarpVocalTimer) clearTimeout(tarpVocalTimer);
      tarpVocalTimer = setTimeout(function () {
        tarpVocalTimer = null;
        if (!muted && !paused && pro) {
          pro.playVocalHorror(Math.random() < 0.5 ? 'whisper_close' : 'distant_sob', side, 0.2, -1.8, 0.62);
        }
      }, 220);
    }
  }

  // Approaching wet gravel footsteps vs weightless cloth drag
  function playApproachFootsteps(isGhost) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var steps = isGhost ? 2 : 4;
    for (var i = 0; i < steps; i++) {
      var t0 = now + i * (isGhost ? 0.54 : 0.34);
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isGhost ? 260 : 960;
      bp.Q.value = isGhost ? 3.0 : 1.5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(isGhost ? 0.055 : 0.13, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (isGhost ? 0.34 : 0.14));

      var dest = masterGain;
      if (ctx.createStereoPanner) {
        var sp = ctx.createStereoPanner();
        sp.pan.value = -0.68 + (i / Math.max(1, steps - 1)) * 0.68;
        sp.connect(masterGain);
        dest = sp;
      }
      ns.connect(bp);
      bp.connect(g);
      g.connect(dest);
      ns.start(t0, Math.random() * 1.2, 0.38);
    }
  }

  function playVocal(kind, x, y, z, intensity) {
    if (!ensure() || muted || !pro) return;
    pro.playVocalHorror(kind, x, y, z, intensity);
  }

  function playFalseCue(kind) {
    if (!ensure() || muted || !pro) return;
    pro.playFalseCue(kind);
  }

  function playSubuhRelief() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    setCricketsSilent(false, false);
    if (rainGain) rainGain.gain.setTargetAtTime(0.02, now, 1.2);
    // Warm soft predawn pad
    var chord = [220.0, 277.18, 329.63, 440.0];
    for (var i = 0; i < chord.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = chord[i];
      g.gain.setValueAtTime(0.0001, now + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.18 + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + i * 0.18);
      o.stop(now + 3.8);
    }
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (muted && tarpVocalTimer) {
      clearTimeout(tarpVocalTimer);
      tarpVocalTimer = null;
    }
    if (ctx && masterGain) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, ctx.currentTime, 0.04);
    }
    if (pro && pro.setMuted) {
      pro.setMuted(muted);
    }
  }

  function setPaused(isPaused) {
    paused = !!isPaused;
    if (paused && tarpVocalTimer) {
      clearTimeout(tarpVocalTimer);
      tarpVocalTimer = null;
    }
    if (!ctx) return;
    try {
      if (paused && ctx.state === 'running') {
        ctx.suspend();
      } else if (!paused && ctx.state === 'suspended') {
        ctx.resume();
      }
    } catch (e) {}
  }

  function resetRun() {
    if (tarpVocalTimer) {
      clearTimeout(tarpVocalTimer);
      tarpVocalTimer = null;
    }
    hbAccum = 0;
    cricketsSilent = false;
    if (!ctx) return;
    var now = ctx.currentTime;
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(1.0, now, 0.08);
    }
    if (rainGain) {
      rainGain.gain.cancelScheduledValues(now);
      rainGain.gain.setTargetAtTime(0.09, now, 0.12);
    }
    if (kettleGain) {
      kettleGain.gain.cancelScheduledValues(now);
      kettleGain.gain.setTargetAtTime(0.052, now, 0.12);
    }
    if (cricketGain) {
      cricketGain.gain.cancelScheduledValues(now);
      cricketGain.gain.setTargetAtTime(0.062, now, 0.12);
    }
    if (droneGain) {
      droneGain.gain.cancelScheduledValues(now);
      droneGain.gain.setTargetAtTime(0.028, now, 0.12);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(0.14);
    }
  }

  function isMuted() {
    return muted;
  }

  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function' &&
          navigator.userActivation && navigator.userActivation.isActive) {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}
  }

  global.WarungAudio = {
    ensure: ensure,
    setCricketsSilent: setCricketsSilent,
    setTension: setTension,
    updateHeartbeat: updateHeartbeat,
    playServeSound: playServeSound,
    worktop:worktop,
    playCashSettle: playCashSettle,
    playLastOrders: function(){if(pro&&!muted)pro.playFoley('gelas',.52,-.4,.94);},
    playSaltScatter: playSaltScatter,
    playInspectSound: playInspectSound,
    playBulbFlicker: playBulbFlicker,
    playDreadBeat: playDreadBeat,
    playBulbBurstScare: playBulbBurstScare,
    playGamelanNote: playGamelanNote,
    playTarpBanish: playTarpBanish,
    playApproachFootsteps: playApproachFootsteps,
    playVocal: playVocal,
    playFalseCue: playFalseCue,
    playSubuhRelief: playSubuhRelief,
    setMuted: setMuted,
    setPaused: setPaused,
    resetRun: resetRun,
    isMuted: isMuted,
    vibrate: vibrate
  };
})(window);
