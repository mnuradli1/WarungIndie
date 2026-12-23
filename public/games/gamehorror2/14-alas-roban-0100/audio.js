/* ============================================================================
   ALAS ROBAN 01:00 — audio.js
   Pure Web Audio API Engine + HorrorAudioPro('forest_booth') HRTF Integration
   Zero external audio files • Works offline & on local servers
   Exposes window.AlasRobanAudio
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  var ctx = null;
  var masterGain = null;
  var ambBedGain = null;
  var noiseBuf = null;
  var pro = null;

  // Continuous driving nodes
  var driveActive = false;
  var engOsc1 = null;
  var engOsc2 = null;
  var engLP = null;
  var engGain = null;
  var rainSrc = null;
  var rainBP = null;
  var rainGain = null;
  var tireSrc = null;
  var tireBP = null;
  var tireGain = null;
  var droneOsc = null;
  var droneGain = null;

  // Periodic timers for crickets & heartbeat
  var cricketTimer = null;
  var heartbeatTimer = null;
  var currentTension = 0;
  var currentStalled = false;
  var cricketsSilencedUntil = 0;
  var muted = false;

  // Javanese Pelog scale frequencies (slightly detuned for haunted forest dread)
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
      if (ctx.state === 'suspended') {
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
      masterGain.connect(ctx.destination);

      ambBedGain = ctx.createGain();
      ambBedGain.gain.value = 1.0;
      ambBedGain.connect(masterGain);

      noiseBuf = createNoiseBuffer(ctx);

      if (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function') {
        pro = global.HorrorAudioPro.create('forest_booth');
        pro.ensure(ctx, masterGain);
        pro.setMuted(muted);
      }

      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function scheduleCricketChirp() {
    if (!driveActive || !ctx || muted) return;
    var nowMs = performance.now();
    if (nowMs < cricketsSilencedUntil || currentStalled) {
      cricketTimer = setTimeout(scheduleCricketChirp, 600);
      return;
    }
    try {
      var now = ctx.currentTime;
      var pan = (Math.random() < 0.5 ? -0.75 : 0.75);
      var out = ambBedGain;
      if (ctx.createStereoPanner) {
        var sp = ctx.createStereoPanner();
        sp.pan.value = pan;
        sp.connect(ambBedGain);
        out = sp;
      }
      var pulses = 2 + Math.floor(Math.random() * 3);
      var baseFreq = 4150 + Math.random() * 480;
      for (var i = 0; i < pulses; i++) {
        var t0 = now + i * 0.085;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(baseFreq, t0);
        o.frequency.exponentialRampToValueAtTime(baseFreq * 1.06, t0 + 0.045);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.015, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
        o.connect(g);
        g.connect(out);
        o.start(t0);
        o.stop(t0 + 0.065);
      }
    } catch (e) {}
    cricketTimer = setTimeout(scheduleCricketChirp, 950 + Math.random() * 1400);
  }

  function scheduleHeartbeat() {
    if (!driveActive || !ctx) return;
    if (!muted && currentTension > 0.24) {
      try {
        var now = ctx.currentTime;
        var vol = clamp((currentTension - 0.2) * 0.42, 0.04, 0.34);
        // Lub
        var o1 = ctx.createOscillator();
        var g1 = ctx.createGain();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(64, now);
        o1.frequency.exponentialRampToValueAtTime(34, now + 0.13);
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
        o2.frequency.setValueAtTime(54, t2);
        o2.frequency.exponentialRampToValueAtTime(30, t2 + 0.11);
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

    // 1. Vintage Indonesian car engine purr (dual slightly detuned oscillators + warm LP)
    engLP = ctx.createBiquadFilter();
    engLP.type = 'lowpass';
    engLP.frequency.value = 185;
    engLP.Q.value = 1.6;

    engGain = ctx.createGain();
    engGain.gain.value = 0.095;

    engOsc1 = ctx.createOscillator();
    engOsc1.type = 'sawtooth';
    engOsc1.frequency.value = 54;

    engOsc2 = ctx.createOscillator();
    engOsc2.type = 'triangle';
    engOsc2.frequency.value = 108.5;

    engOsc1.connect(engLP);
    engOsc2.connect(engLP);
    engLP.connect(engGain);
    engGain.connect(ambBedGain);
    engOsc1.start(now);
    engOsc2.start(now);

    // 2. Rain on car roof & windshield
    rainSrc = ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    rainBP = ctx.createBiquadFilter();
    rainBP.type = 'bandpass';
    rainBP.frequency.value = 1450;
    rainBP.Q.value = 0.75;
    rainGain = ctx.createGain();
    rainGain.gain.value = 0.055;
    rainSrc.connect(rainBP);
    rainBP.connect(rainGain);
    rainGain.connect(ambBedGain);
    rainSrc.start(now);

    // 3. Wet tire road hiss
    tireSrc = ctx.createBufferSource();
    tireSrc.buffer = noiseBuf;
    tireSrc.loop = true;
    tireBP = ctx.createBiquadFilter();
    tireBP.type = 'bandpass';
    tireBP.frequency.value = 520;
    tireBP.Q.value = 1.1;
    tireGain = ctx.createGain();
    tireGain.gain.value = 0.065;
    tireSrc.connect(tireBP);
    tireBP.connect(tireGain);
    tireGain.connect(ambBedGain);
    tireSrc.start(now);

    // 4. Low sub-bass forest dread drone (45 Hz)
    droneOsc = ctx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = 45;
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.025;
    droneOsc.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc.start(now);

    scheduleCricketChirp();
    scheduleHeartbeat();
  }

  function stopDriveLoop() {
    driveActive = false;
    if (cricketTimer) { clearTimeout(cricketTimer); cricketTimer = null; }
    if (heartbeatTimer) { clearTimeout(heartbeatTimer); heartbeatTimer = null; }
    var nodes = [engOsc1, engOsc2, rainSrc, tireSrc, droneOsc];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i]) {
        try { nodes[i].stop(); } catch (e) {}
        try { nodes[i].disconnect(); } catch (e) {}
      }
    }
    engOsc1 = engOsc2 = rainSrc = tireSrc = droneOsc = null;
    engLP = engGain = rainBP = rainGain = tireBP = tireGain = droneGain = null;
    if (pro) pro.setInfrasound(0);
  }

  function updateDrive(speed01, rainLevel, tension, stalled) {
    currentTension = clamp(tension || 0, 0, 1);
    currentStalled = !!stalled;
    if (!driveActive || !ctx) return;
    var now = ctx.currentTime;
    var spd = clamp(speed01 || 0, 0, 1.3);

    if (engOsc1 && engOsc2 && engGain && engLP) {
      if (stalled) {
        engGain.gain.setTargetAtTime(0.0001, now, 0.08);
      } else {
        var baseHz = 38 + spd * 34;
        engOsc1.frequency.setTargetAtTime(baseHz, now, 0.12);
        engOsc2.frequency.setTargetAtTime(baseHz * 2.01, now, 0.12);
        engLP.frequency.setTargetAtTime(140 + spd * 115, now, 0.12);
        engGain.gain.setTargetAtTime(0.075 + spd * 0.045, now, 0.12);
      }
    }

    if (tireGain && tireBP) {
      tireGain.gain.setTargetAtTime(0.008 + spd * 0.075, now, 0.15);
      tireBP.frequency.setTargetAtTime(360 + spd * 380, now, 0.15);
    }

    if (rainGain) {
      var r = clamp(rainLevel === undefined ? 0.5 : rainLevel, 0.15, 1);
      rainGain.gain.setTargetAtTime(0.032 + r * 0.055, now, 0.25);
    }

    if (droneGain) {
      droneGain.gain.setTargetAtTime(0.02 + currentTension * 0.08, now, 0.25);
    }

    if (pro) {
      pro.setInfrasound(currentTension * 0.95);
    }
  }

  // Soft wet rubber windshield wiper sweep
  function playWiperSwish(dir) {
    if (!ensureAudio() || muted || !driveActive) return;
    if (performance.now() < cricketsSilencedUntil) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(dir > 0 ? 780 : 960, now);
    bp.frequency.exponentialRampToValueAtTime(dir > 0 ? 1240 : 620, now + 0.16);
    bp.Q.value = 3.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.038, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    src.connect(bp); bp.connect(g); g.connect(ambBedGain);
    src.start(now); src.stop(now + 0.2);
  }

  function playBeamToggle(isHigh) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(isHigh ? 920 : 620, now);
    o.frequency.exponentialRampToValueAtTime(isHigh ? 480 : 320, now + 0.045);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    o.connect(g); g.connect(masterGain);
    o.start(now); o.stop(now + 0.065);
  }

  function playCabinLight(banished) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    // Switch click
    var clk = ctx.createOscillator();
    var cg = ctx.createGain();
    clk.type = 'triangle';
    clk.frequency.setValueAtTime(1150, now);
    clk.frequency.exponentialRampToValueAtTime(340, now + 0.04);
    cg.gain.setValueAtTime(0.14, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    clk.connect(cg); cg.connect(masterGain);
    clk.start(now); clk.stop(now + 0.06);

    if (banished) {
      // Warm soothing doa harmonic chime + hiss recoil
      var freqs = [330, 495, 660];
      for (var i = 0; i < freqs.length; i++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freqs[i], now + i * 0.04);
        g.gain.setValueAtTime(0.0001, now + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.09, now + i * 0.04 + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
        o.connect(g); g.connect(masterGain);
        o.start(now + i * 0.04); o.stop(now + 1.0);
      }
      if (pro) pro.playVocalHorror('whisper_close', 0, 0.2, 1.4, 0.55);
    } else {
      // Faint electrical dome buzz
      var bz = ctx.createOscillator();
      var bg = ctx.createGain();
      bz.type = 'sawtooth';
      bz.frequency.value = 100;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      bg.gain.setValueAtTime(0.04, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      bz.connect(lp); lp.connect(bg); bg.connect(masterGain);
      bz.start(now); bz.stop(now + 0.48);
    }
  }

  function playEngineStall() {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    // Coughing RPM drop + electrical relay pop
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 220;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(78, now);
    o.frequency.setValueAtTime(52, now + 0.14);
    o.frequency.setValueAtTime(64, now + 0.22);
    o.frequency.exponentialRampToValueAtTime(19, now + 0.65);

    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    o.connect(lp); lp.connect(g); g.connect(masterGain);
    o.start(now); o.stop(now + 0.72);
  }

  function playStarterCrank(step, ignited) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    // Electric starter solenoid chug ("ngik-ngik-ngik")
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 320 + (step || 1) * 55;
    bp.Q.value = 2.6;

    o.type = 'sawtooth';
    o.frequency.setValueAtTime(88, now);
    o.frequency.linearRampToValueAtTime(128, now + 0.09);
    o.frequency.linearRampToValueAtTime(76, now + 0.17);
    o.frequency.linearRampToValueAtTime(132, now + 0.25);

    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    o.connect(bp); bp.connect(g); g.connect(masterGain);
    o.start(now); o.stop(now + 0.32);

    if (ignited) {
      // Engine catches with throaty roar!
      var r = ctx.createOscillator();
      var rg = ctx.createGain();
      var rlp = ctx.createBiquadFilter();
      rlp.type = 'lowpass';
      rlp.frequency.value = 310;
      r.type = 'sawtooth';
      r.frequency.setValueAtTime(48, now + 0.15);
      r.frequency.exponentialRampToValueAtTime(118, now + 0.36);
      r.frequency.exponentialRampToValueAtTime(64, now + 0.75);
      rg.gain.setValueAtTime(0.0001, now + 0.14);
      rg.gain.exponentialRampToValueAtTime(0.26, now + 0.28);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      r.connect(rlp); rlp.connect(rg); rg.connect(masterGain);
      r.start(now + 0.14); r.stop(now + 0.84);
    }
  }

  function playPotholeHit(heavy) {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    // Heavy suspension thump
    var sub = ctx.createOscillator();
    var sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(heavy ? 110 : 92, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.24);
    sg.gain.setValueAtTime(heavy ? 0.48 : 0.34, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    sub.connect(sg); sg.connect(masterGain);
    sub.start(now); sub.stop(now + 0.3);

    // Metallic undercarriage rattle
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 820;
    bp.Q.value = 2.2;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    ns.connect(bp); bp.connect(ng); ng.connect(masterGain);
    ns.start(now); ns.stop(now + 0.24);
  }

  // Haunted Javanese Pelog FM gamelan note from the roadside jungle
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
    mod.frequency.value = f * 2.41; // inharmonic metallic bronze ratio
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
    var d = clamp(durSec || 1.8, 0.6, 3.4);
    cricketsSilencedUntil = performance.now() + d * 1000;
    if (pro) {
      pro.triggerVacuumSilence(d, ambBedGain);
    }
  }

  function playBackseatBreath(intensity) {
    if (!ensureAudio() || muted) return;
    if (pro) {
      var side = (Math.random() - 0.5) * 0.45;
      pro.playVocalHorror('whisper_close', side, 0.1, 0.8, intensity || 0.85);
    }
  }

  function playKuntilanakLaugh(side, z) {
    if (!ensureAudio() || muted) return;
    if (pro) {
      pro.playVocalHorror('kuntilanak_laugh', side || 0, 0.2, z === undefined ? 0.75 : z, 0.72);
    }
  }

  function playBackseatGroan() {
    if (!ensureAudio() || muted) return;
    if (pro) {
      pro.playVocalHorror('guttural_groan', 0, 0.1, 0.72, 0.92);
    }
  }

  function playFalseCue() {
    if (!ensureAudio() || muted || !pro) return;
    var r = Math.random();
    if (r < 0.42) {
      pro.playFalseCue('handle');
    } else if (r < 0.72) {
      pro.playSpatialKnock(Math.random() < 0.5 ? -1.1 : 1.1, 0.15, 0.5, 2, 0.42);
    } else {
      pro.playFalseCue('creak');
    }
  }

  function playThunder() {
    if (!ensureAudio() || muted) return;
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(190, now);
    lp.frequency.exponentialRampToValueAtTime(48, now + 1.8);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    ns.connect(lp); lp.connect(g); g.connect(masterGain);
    ns.start(now); ns.stop(now + 2.2);
  }

  function playScare() {
    if (!ensureAudio() || muted) return;
    if (pro) {
      pro.playVocalHorror('shriek_scare', 0, 0, 0.25, 1.05);
    }
    playPotholeHit(true);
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
      g.gain.exponentialRampToValueAtTime(0.065, now + i * 0.14 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      o.connect(g); g.connect(masterGain);
      o.start(now + i * 0.14); o.stop(now + 3.3);
    }
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, ctx.currentTime, 0.05);
    }
    if (pro) pro.setMuted(muted);
  }

  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) {}
  }

  global.AlasRobanAudio = {
    unlock: ensureAudio,
    startDriveLoop: startDriveLoop,
    stopDriveLoop: stopDriveLoop,
    updateDrive: updateDrive,
    playWiperSwish: playWiperSwish,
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
    vibrate: vibrate
  };
})(window);
