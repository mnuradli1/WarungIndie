/* ============================================================================
   ALAS ROBAN 01:00 — audio.js (Loop 5 Binaural Cabin & Night Forest Foley)
   Pure Web Audio API + HorrorAudioPro('forest_booth') HRTF 3D Integration
   Zero external audio files • Guarded navigator.vibrate • Zero electronic beeps
   Exposes window.AlasRobanAudio
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var ambBedGain = null;
  var noiseBuf = null;
  var pro = null;

  // Continuous enclosed cabin driving nodes
  var driveActive = false;
  var engOsc1 = null;
  var engOsc2 = null;
  var engRattleSrc = null;
  var engRattleBP = null;
  var engRattleGain = null;
  var engLP = null;
  var engGain = null;

  var rainRoofSrc = null;
  var rainRoofBP = null;
  var rainRoofGain = null;
  var rainGlassSrc = null;
  var rainGlassHP = null;
  var rainGlassGain = null;

  var tireSrc = null;
  var tireBP = null;
  var tireGain = null;

  var gravelSrc = null;
  var gravelBP = null;
  var gravelGain = null;

  var droneOsc = null;
  var droneGain = null;

  // Periodic realistic nocturnal Java forest timers
  var cricketTimer = null;
  var tokekTimer = null;
  var heartbeatTimer = null;
  var currentTension = 0;
  var currentStalled = false;
  var cricketsSilencedUntil = 0;
  var muted = false;
  var paused = false;

  // Javanese Pelog scale (slightly detuned for misty midnight teak forest)
  var PELOG_NOTES = [261.6, 281.0, 314.5, 391.2, 418.4, 524.0];

  function createNoiseBuffer(ac) {
    var len = Math.floor(ac.sampleRate * 2.5);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function ensureAudio() {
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
      masterGain.gain.value = muted ? 0 : 0.92;

      if (ctx.createDynamicsCompressor) {
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -12;
        compressor.knee.value = 18;
        compressor.ratio.value = 8;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.16;
        masterGain.connect(compressor);
        compressor.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      } else {
        masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      }

      ambBedGain = ctx.createGain();
      ambBedGain.gain.value = 1.0;
      if(global.AntologiMix?.dialogueBed)global.AntologiMix.dialogueBed(ctx,ambBedGain,masterGain);
      else ambBedGain.connect(masterGain);

      noiseBuf = createNoiseBuffer(ctx);

      if (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function') {
        pro = global.HorrorAudioPro.create('forest_booth');
        pro.ensure(ctx, masterGain);
        pro.setMuted(muted);
      }

      if (!paused && ctx.state === 'suspended') {
        ctx.resume();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function scheduleCricketChirp() {
    if (!driveActive || !ctx) return;
    var nowMs = performance.now();
    if (muted || paused || nowMs < cricketsSilencedUntil || currentStalled) {
      cricketTimer = setTimeout(scheduleCricketChirp, 650);
      return;
    }
    try {
      var now = ctx.currentTime;
      var pan = (Math.random() < 0.5 ? -0.78 : 0.78);
      var out = ambBedGain;
      if (ctx.createStereoPanner) {
        var sp = ctx.createStereoPanner();
        sp.pan.value = pan;
        sp.connect(ambBedGain);
        out = sp;
      }
      var pulses = 2 + Math.floor(Math.random() * 3);
      var baseFreq = 4180 + Math.random() * 440;
      for (var i = 0; i < pulses; i++) {
        var t0 = now + i * 0.088;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(baseFreq, t0);
        o.frequency.exponentialRampToValueAtTime(baseFreq * 1.05, t0 + 0.042);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.013, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.056);
        o.connect(g);
        g.connect(out);
        o.start(t0);
        o.stop(t0 + 0.065);
      }
    } catch (e) {}
    cricketTimer = setTimeout(scheduleCricketChirp, 920 + Math.random() * 1450);
  }

  // Distant Indonesian teak-forest tokek (gecko) call — haunting nocturnal realism
  function scheduleTokek() {
    if (!driveActive || !ctx) return;
    var nowMs = performance.now();
    if (!muted && !paused && nowMs >= cricketsSilencedUntil && !currentStalled && Math.random() < 0.45) {
      try {
        var now = ctx.currentTime;
        var side = Math.random() < 0.5 ? -1.3 : 1.3;
        var dest = pro ? pro.createSpatialNode(side, 0.35, -0.5, true) : ambBedGain;
        var calls = 2 + Math.floor(Math.random() * 2);
        for (var i = 0; i < calls; i++) {
          var t0 = now + i * 0.56;
          // "To-"
          var o1 = ctx.createOscillator();
          var g1 = ctx.createGain();
          var bp1 = ctx.createBiquadFilter();
          bp1.type = 'bandpass';
          bp1.frequency.value = 690;
          bp1.Q.value = 3.2;
          o1.type = 'sawtooth';
          o1.frequency.setValueAtTime(340, t0);
          o1.frequency.exponentialRampToValueAtTime(510, t0 + 0.09);
          g1.gain.setValueAtTime(0.0001, t0);
          g1.gain.exponentialRampToValueAtTime(0.022, t0 + 0.025);
          g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
          o1.connect(bp1); bp1.connect(g1); g1.connect(dest);
          o1.start(t0); o1.stop(t0 + 0.14);

          // "-kek!"
          var t1 = t0 + 0.17;
          var o2 = ctx.createOscillator();
          var g2 = ctx.createGain();
          var bp2 = ctx.createBiquadFilter();
          bp2.type = 'bandpass';
          bp2.frequency.value = 920;
          bp2.Q.value = 2.8;
          o2.type = 'sawtooth';
          o2.frequency.setValueAtTime(480, t1);
          o2.frequency.exponentialRampToValueAtTime(290, t1 + 0.15);
          g2.gain.setValueAtTime(0.0001, t1);
          g2.gain.exponentialRampToValueAtTime(0.028, t1 + 0.02);
          g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.19);
          o2.connect(bp2); bp2.connect(g2); g2.connect(dest);
          o2.start(t1); o2.stop(t1 + 0.2);
        }
      } catch (e) {}
    }
    tokekTimer = setTimeout(scheduleTokek, 11000 + Math.random() * 14000);
  }

  function scheduleHeartbeat() {
    if (!driveActive || !ctx) return;
    if (!muted && !paused && currentTension > 0.25) {
      try {
        var now = ctx.currentTime;
        var vol = clamp((currentTension - 0.22) * 0.44, 0.04, 0.34);
        // Lub
        var o1 = ctx.createOscillator();
        var g1 = ctx.createGain();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(62, now);
        o1.frequency.exponentialRampToValueAtTime(32, now + 0.13);
        g1.gain.setValueAtTime(0.0001, now);
        g1.gain.exponentialRampToValueAtTime(vol, now + 0.02);
        g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        o1.connect(g1); g1.connect(masterGain);
        o1.start(now); o1.stop(now + 0.2);

        // Dub
        var t2 = now + 0.19;
        var o2 = ctx.createOscillator();
        var g2 = ctx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(52, t2);
        o2.frequency.exponentialRampToValueAtTime(28, t2 + 0.11);
        g2.gain.setValueAtTime(0.0001, t2);
        g2.gain.exponentialRampToValueAtTime(vol * 0.72, t2 + 0.02);
        g2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.16);
        o2.connect(g2); g2.connect(masterGain);
        o2.start(t2); o2.stop(t2 + 0.18);
      } catch (e) {}
    }
    var delayMs = Math.round(980 - clamp(currentTension, 0, 1) * 560);
    heartbeatTimer = setTimeout(scheduleHeartbeat, Math.max(380, delayMs));
  }

  function startDriveLoop() {
    if (!ensureAudio()) return;
    stopDriveLoop();
    driveActive = true;
    var now = ctx.currentTime;
    ambBedGain.gain.cancelScheduledValues(now);
    ambBedGain.gain.setValueAtTime(1.0, now);

    // 1. 1990s Indonesian Kijang/sedan engine purr + valve cabin rattle
    engLP = ctx.createBiquadFilter();
    engLP.type = 'lowpass';
    engLP.frequency.value = 175;
    engLP.Q.value = 1.7;

    engGain = ctx.createGain();
    engGain.gain.value = 0.095;

    engOsc1 = ctx.createOscillator();
    engOsc1.type = 'sawtooth';
    engOsc1.frequency.value = 52;

    engOsc2 = ctx.createOscillator();
    engOsc2.type = 'triangle';
    engOsc2.frequency.value = 104.5;

    engOsc1.connect(engLP);
    engOsc2.connect(engLP);
    engLP.connect(engGain);
    engGain.connect(ambBedGain);
    engOsc1.start(now);
    engOsc2.start(now);

    engRattleSrc = ctx.createBufferSource();
    engRattleSrc.buffer = noiseBuf;
    engRattleSrc.loop = true;
    engRattleBP = ctx.createBiquadFilter();
    engRattleBP.type = 'bandpass';
    engRattleBP.frequency.value = 140;
    engRattleBP.Q.value = 2.4;
    engRattleGain = ctx.createGain();
    engRattleGain.gain.value = 0.024;
    engRattleSrc.connect(engRattleBP);
    engRattleBP.connect(engRattleGain);
    engRattleGain.connect(ambBedGain);
    engRattleSrc.start(now);

    // 2. Dual-layer rain: muffled sheet-metal roof drum + bright glass patter
    rainRoofSrc = ctx.createBufferSource();
    rainRoofSrc.buffer = noiseBuf;
    rainRoofSrc.loop = true;
    rainRoofBP = ctx.createBiquadFilter();
    rainRoofBP.type = 'bandpass';
    rainRoofBP.frequency.value = 880;
    rainRoofBP.Q.value = 0.8;
    rainRoofGain = ctx.createGain();
    rainRoofGain.gain.value = 0.048;
    rainRoofSrc.connect(rainRoofBP);
    rainRoofBP.connect(rainRoofGain);
    rainRoofGain.connect(ambBedGain);
    rainRoofSrc.start(now);

    rainGlassSrc = ctx.createBufferSource();
    rainGlassSrc.buffer = noiseBuf;
    rainGlassSrc.loop = true;
    rainGlassHP = ctx.createBiquadFilter();
    rainGlassHP.type = 'highpass';
    rainGlassHP.frequency.value = 2600;
    rainGlassGain = ctx.createGain();
    rainGlassGain.gain.value = 0.016;
    rainGlassSrc.connect(rainGlassHP);
    rainGlassHP.connect(rainGlassGain);
    rainGlassGain.connect(ambBedGain);
    rainGlassSrc.start(now);

    // 3. Wet asphalt tire hiss
    tireSrc = ctx.createBufferSource();
    tireSrc.buffer = noiseBuf;
    tireSrc.loop = true;
    tireBP = ctx.createBiquadFilter();
    tireBP.type = 'bandpass';
    tireBP.frequency.value = 480;
    tireBP.Q.value = 1.05;
    tireGain = ctx.createGain();
    tireGain.gain.value = 0.062;
    tireSrc.connect(tireBP);
    tireBP.connect(tireGain);
    tireGain.connect(ambBedGain);
    tireSrc.start(now);

    // 4. Shoulder gravel crunch (modulated when car drifts onto road edge)
    gravelSrc = ctx.createBufferSource();
    gravelSrc.buffer = noiseBuf;
    gravelSrc.loop = true;
    gravelBP = ctx.createBiquadFilter();
    gravelBP.type = 'bandpass';
    gravelBP.frequency.value = 1150;
    gravelBP.Q.value = 1.4;
    gravelGain = ctx.createGain();
    gravelGain.gain.value = 0.0001;
    gravelSrc.connect(gravelBP);
    gravelBP.connect(gravelGain);
    gravelGain.connect(ambBedGain);
    gravelSrc.start(now);

    // 5. Sub-bass forest dread drone (43 Hz)
    droneOsc = ctx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = 43;
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.024;
    droneOsc.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc.start(now);

    scheduleCricketChirp();
    scheduleTokek();
    scheduleHeartbeat();
  }

  function stopDriveLoop() {
    driveActive = false;
    currentTension = 0;
    currentStalled = false;
    cricketsSilencedUntil = 0;
    if (cricketTimer) { clearTimeout(cricketTimer); cricketTimer = null; }
    if (tokekTimer) { clearTimeout(tokekTimer); tokekTimer = null; }
    if (heartbeatTimer) { clearTimeout(heartbeatTimer); heartbeatTimer = null; }
    var nodes = [engOsc1, engOsc2, engRattleSrc, rainRoofSrc, rainGlassSrc, tireSrc, gravelSrc, droneOsc];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i]) {
        try { nodes[i].stop(); } catch (e) {}
        try { nodes[i].disconnect(); } catch (e) {}
      }
    }
    engOsc1 = engOsc2 = engRattleSrc = rainRoofSrc = rainGlassSrc = tireSrc = gravelSrc = droneOsc = null;
    engLP = engGain = engRattleBP = engRattleGain = null;
    rainRoofBP = rainRoofGain = rainGlassHP = rainGlassGain = null;
    tireBP = tireGain = gravelBP = gravelGain = droneGain = null;
    if (pro) pro.setInfrasound(0);
  }

  function updateDrive(speed01, rainLevel, tension, stalled, shoulderAmt) {
    if (pro && pro.mix) pro.mix.quiet(stalled || speed01 < 0.02);
    currentTension = clamp(tension || 0, 0, 1);
    currentStalled = !!stalled;
    if (!driveActive || !ctx) return;
    var now = ctx.currentTime;
    var spd = clamp(speed01 || 0, 0, 1.3);
    var sh = clamp(shoulderAmt || 0, 0, 1);

    if (engOsc1 && engOsc2 && engGain && engLP) {
      if (stalled) {
        engGain.gain.setTargetAtTime(0.0001, now, 0.07);
        if (engRattleGain) engRattleGain.gain.setTargetAtTime(0.0001, now, 0.07);
      } else {
        var baseHz = 36 + spd * 33;
        engOsc1.frequency.setTargetAtTime(baseHz, now, 0.12);
        engOsc2.frequency.setTargetAtTime(baseHz * 2.01, now, 0.12);
        engLP.frequency.setTargetAtTime(135 + spd * 115, now, 0.12);
        engGain.gain.setTargetAtTime(0.07 + spd * 0.045, now, 0.12);
        if (engRattleGain) engRattleGain.gain.setTargetAtTime(0.015 + spd * 0.02, now, 0.12);
      }
    }

    if (tireGain && tireBP) {
      tireGain.gain.setTargetAtTime(0.006 + spd * 0.072, now, 0.15);
      tireBP.frequency.setTargetAtTime(340 + spd * 380, now, 0.15);
    }

    if (gravelGain) {
      gravelGain.gain.setTargetAtTime(stalled ? 0.0001 : (0.0001 + sh * spd * 0.095), now, 0.08);
    }

    if (rainRoofGain && rainGlassGain) {
      var r = clamp(rainLevel === undefined ? 0.5 : rainLevel, 0.15, 1);
      rainRoofGain.gain.setTargetAtTime(0.028 + r * 0.052, now, 0.25);
      rainGlassGain.gain.setTargetAtTime(0.008 + r * 0.022, now, 0.25);
    }

    if (droneGain) {
      droneGain.gain.setTargetAtTime(0.018 + currentTension * 0.085, now, 0.25);
    }

    if (pro) {
      pro.setInfrasound(currentTension * 0.95);
    }
  }

  // Front and rear tyres crossing one raised road stud. Keep the low thunk
  // underneath the hazard horn, even when steering back over the same line.
  var lastStud=-1;
  function playRoadStud(side,speed) {
    if(!ensureAudio()||muted||!driveActive||!noiseBuf||!ambBedGain)return;
    var now=ctx.currentTime;
    if(now>=lastStud&&now-lastStud<.26)return;
    lastStud=now;
    var src=ctx.createBufferSource(),body=ctx.createBiquadFilter(),g=ctx.createGain();
    src.buffer=noiseBuf;
    body.type='bandpass';body.frequency.setValueAtTime(212,now);
    body.frequency.exponentialRampToValueAtTime(122,now+.22);body.Q.value=1.8;
    src.connect(body);body.connect(g);
    if(ctx.createStereoPanner){
      var pan=ctx.createStereoPanner();pan.pan.value=side*.62;
      g.connect(pan);pan.connect(ambBedGain);
    }else g.connect(ambBedGain);
    var rear=clamp(9/Math.max(1,speed),.10,.21);
    for(var n=0;n<2;n++){
      var start=now+n*rear;
      g.gain.setValueAtTime(.0001,start);
      g.gain.exponentialRampToValueAtTime(n?.13:.21,start+.006);
      g.gain.exponentialRampToValueAtTime(.0001,start+.094);
    }
    src.start(now);src.stop(now+rear+.11);
  }

  // Stick-slip wet rubber windshield wiper sweep
  function playWiperSwish(dir) {
    if (!ensureAudio() || muted || !driveActive) return;
    if (performance.now() < cricketsSilencedUntil) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(dir > 0 ? 740 : 940, now);
    bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 1280 : 580, now + 0.17);
    bp.Q.value = 3.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.036, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    src.connect(bp); bp.connect(g); g.connect(ambBedGain);
    src.start(now); src.stop(now + 0.21);
  }

  // Authentic dual-tone Indonesian Pantura courtesy car horn ("KLAKSON — permisi")
  function playHorn(isDouble) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var pulses = isDouble ? [0, 0.24] : [0];
    var dest = pro ? pro.createSpatialNode(0, -0.05, -0.75, true) : masterGain;

    for (var p = 0; p < pulses.length; p++) {
      var t0 = now + pulses[p];
      var dur = isDouble ? 0.17 : 0.28;
      var freqs = [408, 514];
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 840;
      bp.Q.value = 1.4;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1950;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.16, t0 + 0.018);
      g.gain.setValueAtTime(0.15, t0 + dur - 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.06);

      bp.connect(lp); lp.connect(g); g.connect(dest);

      for (var i = 0; i < freqs.length; i++) {
        var o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freqs[i], t0);
        o.frequency.linearRampToValueAtTime(freqs[i] * 0.992, t0 + dur);
        o.connect(bp);
        o.start(t0);
        o.stop(t0 + dur + 0.08);
      }
    }
  }

  // Phantom oncoming Pantura truck air-horn doppler sweep
  function playPhantomTruckHorn(side) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var dest = pro ? pro.createSpatialNode((side || -0.5) * 1.1, 0, -0.8, true) : masterGain;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + 1.15);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    lp.connect(g); g.connect(dest);

    var tones = [184, 232];
    for (var i = 0; i < tones.length; i++) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(tones[i] * 1.07, now);
      o.frequency.exponentialRampToValueAtTime(tones[i] * 0.86, now + 1.18);
      o.connect(lp);
      o.start(now);
      o.stop(now + 1.3);
    }
  }

  // Mechanical plastic steering-column stalk click
  function playBeamToggle(isHigh) {
    if (!ensureAudio() || muted) return;
    if (pro) pro.playFoley('radio', 0.19);
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isHigh ? 1680 : 1180;
    bp.Q.value = 3.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    ns.connect(bp); bp.connect(g); g.connect(masterGain);
    ns.start(now); ns.stop(now + 0.04);
  }

  // Overhead cabin dome-light switch + warm acoustic release on banish
  function playCabinLight(banished) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    // Physical toggle snap
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1950;
    bp.Q.value = 4.0;
    var cg = ctx.createGain();
    cg.gain.setValueAtTime(0.22, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    ns.connect(bp); bp.connect(cg); cg.connect(masterGain);
    ns.start(now); ns.stop(now + 0.038);

    if (banished) {
      // Soft receding gasp behind headrest + gentle warm resonance
      if (pro) pro.playVocalHorror('whisper_close', 0, 0.25, 1.45, 0.55);
      var freqs = [293.7, 440.0];
      for (var i = 0; i < freqs.length; i++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freqs[i], now + i * 0.05);
        g.gain.setValueAtTime(0.0001, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(0.065, now + i * 0.05 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        o.connect(g); g.connect(masterGain);
        o.start(now + i * 0.05); o.stop(now + 0.96);
      }
    } else {
      // Faint warm tungsten relay hum
      var bz = ctx.createOscillator();
      var bg = ctx.createGain();
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;
      bz.type = 'triangle';
      bz.frequency.value = 100;
      bg.gain.setValueAtTime(0.032, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      bz.connect(lp); lp.connect(bg); bg.connect(masterGain);
      bz.start(now); bz.stop(now + 0.45);
    }
  }

  function playEngineStall() {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 210;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(76, now);
    o.frequency.setValueAtTime(50, now + 0.14);
    o.frequency.setValueAtTime(62, now + 0.23);
    o.frequency.exponentialRampToValueAtTime(17, now + 0.68);

    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    o.connect(lp); lp.connect(g); g.connect(masterGain);
    o.start(now); o.stop(now + 0.75);
  }

  function playStarterCrank(step, ignited) {
    if (!ensureAudio() || muted) return;
    if (pro) pro.playFoley('kunci', 0.18, 0.42);
    var now = ctx.currentTime;
    // Solenoid chug ("ngik-ngik-ngik")
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 310 + (step || 1) * 58;
    bp.Q.value = 2.6;

    o.type = 'sawtooth';
    o.frequency.setValueAtTime(86, now);
    o.frequency.linearRampToValueAtTime(126, now + 0.09);
    o.frequency.linearRampToValueAtTime(74, now + 0.17);
    o.frequency.linearRampToValueAtTime(132, now + 0.25);

    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    o.connect(bp); bp.connect(g); g.connect(masterGain);
    o.start(now); o.stop(now + 0.32);

    if (ignited) {
      var r = ctx.createOscillator();
      var rg = ctx.createGain();
      var rlp = ctx.createBiquadFilter();
      rlp.type = 'lowpass';
      rlp.frequency.value = 310;
      r.type = 'sawtooth';
      r.frequency.setValueAtTime(46, now + 0.14);
      r.frequency.exponentialRampToValueAtTime(116, now + 0.35);
      r.frequency.exponentialRampToValueAtTime(62, now + 0.76);
      rg.gain.setValueAtTime(0.0001, now + 0.14);
      rg.gain.exponentialRampToValueAtTime(0.26, now + 0.28);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.82);
      r.connect(rlp); rlp.connect(rg); rg.connect(masterGain);
      r.start(now + 0.14); r.stop(now + 0.86);
    }
  }

  function playPotholeHit(heavy, stinger) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var sub = ctx.createOscillator();
    var sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(heavy ? 108 : 90, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.25);
    sg.gain.setValueAtTime(heavy ? 0.50 : 0.36, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);
    sub.connect(sg); sg.connect(stinger ? window.AntologiMix.impactBus(masterGain) : masterGain);
    sub.start(now); sub.stop(now + 0.31);

    // Chassis undercarriage clank
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = heavy ? 680 : 840;
    bp.Q.value = 2.4;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.30 : 0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
    ns.connect(bp); bp.connect(ng); ng.connect(stinger ? window.AntologiMix.impactBus(masterGain) : masterGain);
    ns.start(now); ns.stop(now + 0.25);
  }

  // Haunted Javanese Pelog FM gamelan note drifting from teak trees
  function playRoadsideGamelan(side) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var f = PELOG_NOTES[Math.floor(Math.random() * PELOG_NOTES.length)];
    var dest = pro ? pro.createSpatialNode((side || 1) * 1.4, 0.2, -0.4, true) : masterGain;

    var car = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var g = ctx.createGain();

    car.type = 'sine';
    car.frequency.value = f;
    mod.type = 'sine';
    mod.frequency.value = f * 2.41;
    modG.gain.setValueAtTime(f * 0.85, now);
    modG.gain.exponentialRampToValueAtTime(12, now + 1.8);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(g);
    g.connect(dest);
    car.start(now); mod.start(now);
    car.stop(now + 2.3); mod.stop(now + 2.3);
  }

  function playVacuumSilence(durSec) {
    if (!ensureAudio()) return;
    var d = clamp(durSec || 1.8, 0.35, 3.4);
    cricketsSilencedUntil = performance.now() + d * 1000;
    if (pro) {
      pro.triggerVacuumSilence(d, ambBedGain);
    } else if (ambBedGain && ctx) {
      var now = ctx.currentTime;
      ambBedGain.gain.cancelScheduledValues(now);
      ambBedGain.gain.setTargetAtTime(0.0001, now, 0.03);
      ambBedGain.gain.setTargetAtTime(1.0, now + d, 0.25);
    }
  }

  function playBackseatBreath(intensity) {
    if (!ensureAudio() || muted) return;
    if (pro) {
      var side = (Math.random() - 0.5) * 0.42;
      pro.playVocalHorror('whisper_close', side, 0.1, 0.85, intensity || 0.88);
    }
  }

  function playKuntilanakLaugh(side, z) {
    if (!ensureAudio() || muted) return;
    if (pro) {
      pro.playVocalHorror('kuntilanak_laugh', side || 0, 0.2, z === undefined ? 0.75 : z, 0.74);
    }
  }

  function playBackseatGroan() {
    if (!ensureAudio() || muted) return;
    if (pro) {
      pro.playVocalHorror('guttural_groan', 0, 0.1, 0.78, 0.94);
    }
  }

  function playFalseCue() {
    if (!ensureAudio() || muted || !pro) return;
    var r = Math.random();
    if (r < 0.38) {
      pro.playFalseCue('handle');
    } else if (r < 0.74) {
      // Knuckle tap on side car glass!
      pro.playSpatialKnock(Math.random() < 0.5 ? -1.15 : 1.15, 0.18, 0.45, 2, 0.46);
    } else {
      pro.playFalseCue('creak');
    }
  }

  function playThunder() {
    if (!ensureAudio() || muted) return;
    if (pro) pro.playFoley('petir', 0.28, -1);
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(185, now);
    lp.frequency.exponentialRampToValueAtTime(44, now + 1.85);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.15);
    ns.connect(lp); lp.connect(g); g.connect(masterGain);
    ns.start(now); ns.stop(now + 2.25);
  }

  function playScare() {
    if (!ensureAudio() || muted) return;
    if (pro) {
      pro.playVocalHorror('shriek_scare', 0, 0, 0.22, 1.05);
    }
    playPotholeHit(true, true);
  }

  function playVictoryDawn() {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var chord = [261.6, 329.6, 392.0, 523.2];
    for (var i = 0; i < chord.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = chord[i];
      g.gain.setValueAtTime(0.0001, now + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.14 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      o.connect(g); g.connect(masterGain);
      o.start(now + i * 0.14); o.stop(now + 3.3);
    }
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, ctx.currentTime, 0.03);
    }
    if (pro) pro.setMuted(muted);
  }

  function setPaused(isPaused) {
    paused = !!isPaused;
    if (!ctx) return;
    try {
      if (paused) {
        if (ctx.state === 'running') ctx.suspend();
      } else {
        if (ctx.state === 'suspended') ctx.resume();
      }
    } catch (e) {}
  }

  function vibrate(pattern) {
    try {
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.isActive)) {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}
  }

  global.AlasRobanAudio = {
    unlock: ensureAudio,
    startDriveLoop: startDriveLoop,
    stopDriveLoop: stopDriveLoop,
    updateDrive: updateDrive,
    playWiperSwish: playWiperSwish,
    playRoadStud: playRoadStud,
    playHorn: playHorn,
    playPhantomTruckHorn: playPhantomTruckHorn,
    playBeamToggle: playBeamToggle,
    playCabinLight: playCabinLight,
    playEngineStall: playEngineStall,
    playStarterCrank: playStarterCrank,
    playPotholeHit: playPotholeHit,
    playRoadsideGamelan: playRoadsideGamelan,
    playVacuumSilence: playVacuumSilence,
    playBackseatBreath: playBackseatBreath,
    playKuntilanakLaugh: playKuntilanakLaugh,
    playBackseatGroan: playBackseatGroan,
    playFalseCue: playFalseCue,
    playThunder: playThunder,
    playScare: playScare,
    playVictoryDawn: playVictoryDawn,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    setPaused: setPaused,
    isPaused: function () { return paused; },
    vibrate: vibrate
  };
})(window);
