/* ============================================================================
   ANGKRINGAN 02:00 — Procedural Web Audio Engine (audio.js)
   Integrates HorrorAudioPro ('forest_booth') + Kettle Steam, Night Crickets
   Silence-Cut, Pouring Hot Water, Pelog Gamelan FM, Bulb Buzz, Heartbeat
   Zero external files • Pure Web Audio API
   Exposes window.WarungAudio
   ============================================================================ */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var ambientGain = null;
  var noiseBuffer = null;
  var pro = null;

  // Continuous ambient nodes
  var droneGain = null;
  var kettleGain = null;
  var cricketGain = null;
  var windGain = null;

  var started = false;
  var muted = false;
  var cricketsSilent = false;
  var cricketTimer = null;
  var hbAccum = 0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function makeNoiseBuffer(ac) {
    var len = Math.floor(ac.sampleRate * 2.5);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function ensure() {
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
      masterGain.gain.value = muted ? 0.0001 : 0.9;
      masterGain.connect(ctx.destination);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 1.0;
      ambientGain.connect(masterGain);

      noiseBuffer = makeNoiseBuffer(ctx);

      if (global.HorrorAudioPro && global.HorrorAudioPro.create) {
        pro = global.HorrorAudioPro.create('forest_booth');
        pro.ensure(ctx, masterGain);
      }

      setupAmbientLayers();
      if (ctx.state === 'suspended') ctx.resume();
      started = true;
      return true;
    } catch (e) {
      return false;
    }
  }

  function setupAmbientLayers() {
    // 1. Sub-bass cemetery dread drone (43 Hz + 49.5 Hz)
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.035;
    var droneLP = ctx.createBiquadFilter();
    droneLP.type = 'lowpass';
    droneLP.frequency.value = 105;

    var d1 = ctx.createOscillator();
    var d2 = ctx.createOscillator();
    d1.type = 'sine';
    d2.type = 'triangle';
    d1.frequency.value = 43.2;
    d2.frequency.value = 49.6;
    d1.connect(droneLP);
    d2.connect(droneLP);
    droneLP.connect(droneGain);
    droneGain.connect(ambientGain);
    d1.start();
    d2.start();

    // 2. Boiling aluminum kettle steam (ceret di atas anglo)
    kettleGain = ctx.createGain();
    kettleGain.gain.value = 0.05;
    var kettleSrc = ctx.createBufferSource();
    kettleSrc.buffer = noiseBuffer;
    kettleSrc.loop = true;

    var kettleBP = ctx.createBiquadFilter();
    kettleBP.type = 'bandpass';
    kettleBP.frequency.value = 1750;
    kettleBP.Q.value = 1.8;

    var kettleHP = ctx.createBiquadFilter();
    kettleHP.type = 'highpass';
    kettleHP.frequency.value = 780;

    kettleSrc.connect(kettleHP);
    kettleHP.connect(kettleBP);
    kettleBP.connect(kettleGain);
    kettleGain.connect(ambientGain);
    kettleSrc.start();

    // 3. Soft roadside night breeze through cemetery trees
    windGain = ctx.createGain();
    windGain.gain.value = 0.04;
    var windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;
    var windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = 340;
    windBP.Q.value = 1.4;
    var windLFO = ctx.createOscillator();
    var windLFOG = ctx.createGain();
    windLFO.frequency.value = 0.14;
    windLFOG.gain.value = 120;
    windLFO.connect(windLFOG);
    windLFOG.connect(windBP.frequency);
    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(ambientGain);
    windSrc.start();
    windLFO.start();

    // 4. Night crickets channel (pulsed via lightweight timer so it can cut dead-silent!)
    cricketGain = ctx.createGain();
    cricketGain.gain.value = 0.065;
    cricketGain.connect(ambientGain);
    scheduleCricketPulse();
  }

  function scheduleCricketPulse() {
    if (cricketTimer) clearTimeout(cricketTimer);
    var nextMs = 520 + Math.random() * 680;
    cricketTimer = setTimeout(function () {
      if (ctx && started && !muted && !cricketsSilent && ctx.state === 'running') {
        playSingleCricketChirp();
      }
      scheduleCricketPulse();
    }, nextMs);
  }

  function playSingleCricketChirp() {
    var now = ctx.currentTime;
    var pulses = 2 + Math.floor(Math.random() * 2);
    var panVal = (Math.random() * 1.4) - 0.7;
    var dest = cricketGain;
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = panVal;
      sp.connect(cricketGain);
      dest = sp;
    }
    var baseFreq = 4150 + Math.random() * 380;
    for (var i = 0; i < pulses; i++) {
      var t0 = now + i * 0.068;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t0);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, t0 + 0.048);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.28, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.052);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.058);
    }
  }

  function setCricketsSilent(silent, useVacuum) {
    cricketsSilent = !!silent;
    if (!ctx || !cricketGain) return;
    var now = ctx.currentTime;
    cricketGain.gain.cancelScheduledValues(now);
    cricketGain.gain.setTargetAtTime(cricketsSilent ? 0.0001 : 0.065, now, cricketsSilent ? 0.04 : 0.35);
    if (cricketsSilent && useVacuum && pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(1.6, ambientGain);
    }
  }

  function setTension(level01) {
    if (!ctx || !started) return;
    var t = clamp(level01 || 0, 0, 1);
    var now = ctx.currentTime;
    if (droneGain) {
      droneGain.gain.setTargetAtTime(0.03 + t * 0.14, now, 0.35);
    }
    if (windGain) {
      windGain.gain.setTargetAtTime(0.035 + t * 0.06, now, 0.4);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(t);
    }
  }

  function updateHeartbeat(dt, tension) {
    if (!ctx || !started || muted || tension < 0.28) {
      hbAccum = 0;
      return;
    }
    var interval = 1.15 - clamp(tension, 0, 1) * 0.62;
    hbAccum += dt;
    if (hbAccum >= interval) {
      hbAccum = 0;
      playHeartbeat(tension);
    }
  }

  function playHeartbeat(tension) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var vol = 0.12 + clamp(tension, 0, 1) * 0.24;
    function thump(offset, freq, amp) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + offset);
      o.frequency.exponentialRampToValueAtTime(30, now + offset + 0.14);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(amp, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.17);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.19);
    }
    thump(0, 66, vol);
    thump(0.18, 55, vol * 0.72);
  }

  // Pouring hot water from kettle + glass/bowl clink
  function playServeSound(menuId) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;

    // 1. Hot water pour (rising bandpass noise)
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(1950, now + 0.52);
    bp.Q.value = 3.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.24, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 0.62);

    // 2. Spoon/glass ceramic clink
    var clinkFreq = menuId === 'mie' ? 1420 : 2180;
    for (var i = 0; i < 2; i++) {
      var t0 = now + 0.34 + i * 0.14;
      var o = ctx.createOscillator();
      var cg = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(clinkFreq + i * 190, t0);
      cg.gain.setValueAtTime(0.11, t0);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      o.connect(cg);
      cg.connect(masterGain);
      o.start(t0);
      o.stop(t0 + 0.15);
    }
  }

  // Coin/rupiah reward chime
  function playCashChime() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var freqs = [880, 1175];
    for (var i = 0; i < freqs.length; i++) {
      var t0 = now + i * 0.08;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freqs[i], t0);
      g.gain.setValueAtTime(0.09, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g);
      g.connect(masterGain);
      o.start(t0);
      o.stop(t0 + 0.24);
    }
  }

  // Inspect sound: wood bench creak (feet) or paper/leaf rustle (money)
  function playInspectSound(mode, isUncanny) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    if (mode === 'feet') {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(125, now);
      o.frequency.exponentialRampToValueAtTime(78, now + 0.22);
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 260;
      bp.Q.value = 4.5;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      o.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 0.26);
    } else {
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuffer;
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = isUncanny ? 2800 : 1900;
      f.Q.value = 2.4;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      ns.connect(f);
      f.connect(ng);
      ng.connect(masterGain);
      ns.start(now);
      ns.stop(now + 0.2);
    }

    // Subtle chill sting when spotting an uncanny tell for the first time
    if (isUncanny) {
      playChillSting();
    }
  }

  function playChillSting() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var o1 = ctx.createOscillator();
    var o2 = ctx.createOscillator();
    var g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(246, now);
    o1.frequency.exponentialRampToValueAtTime(232, now + 0.65);
    o2.frequency.setValueAtTime(261, now); // minor second unease
    o2.frequency.exponentialRampToValueAtTime(244, now + 0.65);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    o1.connect(g);
    o2.connect(g);
    g.connect(masterGain);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.76);
    o2.stop(now + 0.76);
  }

  // Hanging tungsten bulb electrical buzz/flicker
  function playBulbFlicker(heavy) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var dur = heavy ? 0.34 : 0.14;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 100; // 50Hz Indonesian mains 2nd harmonic buzz
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = heavy ? 680 : 420;
    bp.Q.value = 3.5;
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(heavy ? 0.22 : 0.08, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + dur + 0.03);
  }

  // Bulb glass burst + ghost lunge scare
  function playBulbBurstScare() {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;

    // Glass pop transient
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2400;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.45, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    ns.connect(hp);
    hp.connect(ng);
    ng.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.22);

    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror('shriek_scare', 0, 0.1, -0.25, 0.92);
    }
  }

  // Detuned Javanese Pelog Gamelan FM chime drifting from cemetery
  function playGamelanNote(panX) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var pelog = [277.18, 293.66, 329.63, 415.30, 440.0, 523.25];
    var f = pelog[Math.floor(Math.random() * pelog.length)] * (0.985 + Math.random() * 0.03);

    var dest = pro && pro.createSpatialNode
      ? pro.createSpatialNode(panX || (Math.random() < 0.5 ? -1.4 : 1.4), 0.2, -1.6, true)
      : masterGain;

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var env = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(f, now);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(f * 2.74, now); // metallic bronze inharmonic ratio
    modG.gain.setValueAtTime(f * 0.72, now);
    modG.gain.exponentialRampToValueAtTime(4, now + 1.8);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.14, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    mod.connect(modG);
    modG.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(dest);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.5);
    mod.stop(now + 2.5);
  }

  // Tarp drop & banish prayer sweep
  function playTarpBanish(wasGhost) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;

    // Heavy plastic tarp flap/drop
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.45);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    ns.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.55);

    if (wasGhost && pro && pro.playVocalHorror) {
      // Receding eerie whisper from the cemetery side!
      var side = Math.random() < 0.5 ? -1.8 : 1.8;
      setTimeout(function () {
        if (!muted && pro) {
          pro.playVocalHorror(Math.random() < 0.5 ? 'whisper_close' : 'distant_sob', side, 0.2, -1.8, 0.65);
        }
      }, 210);
    }
  }

  // Approaching footsteps on roadside gravel (ghosts barely make sound or drag softly!)
  function playApproachFootsteps(isGhost) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var steps = isGhost ? 2 : 4;
    for (var i = 0; i < steps; i++) {
      var t0 = now + i * (isGhost ? 0.52 : 0.34);
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isGhost ? 280 : 920;
      bp.Q.value = isGhost ? 2.8 : 1.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(isGhost ? 0.06 : 0.14, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (isGhost ? 0.32 : 0.14));

      var dest = masterGain;
      if (ctx.createStereoPanner) {
        var sp = ctx.createStereoPanner();
        sp.pan.value = -0.65 + (i / Math.max(1, steps - 1)) * 0.65;
        sp.connect(masterGain);
        dest = sp;
      }
      ns.connect(bp);
      bp.connect(g);
      g.connect(dest);
      ns.start(t0);
      ns.stop(t0 + 0.36);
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
    var chord = [261.63, 329.63, 392.0, 523.25];
    for (var i = 0; i < chord.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = chord[i];
      g.gain.setValueAtTime(0.0001, now + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.08, now + i * 0.14 + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + i * 0.14);
      o.stop(now + 3.3);
    }
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.9, ctx.currentTime, 0.05);
    }
    if (pro && pro.setMuted) {
      pro.setMuted(muted);
    }
  }

  function isMuted() {
    return muted;
  }

  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  global.WarungAudio = {
    ensure: ensure,
    setCricketsSilent: setCricketsSilent,
    setTension: setTension,
    updateHeartbeat: updateHeartbeat,
    playServeSound: playServeSound,
    playCashChime: playCashChime,
    playInspectSound: playInspectSound,
    playBulbFlicker: playBulbFlicker,
    playBulbBurstScare: playBulbBurstScare,
    playGamelanNote: playGamelanNote,
    playTarpBanish: playTarpBanish,
    playApproachFootsteps: playApproachFootsteps,
    playVocal: playVocal,
    playFalseCue: playFalseCue,
    playSubuhRelief: playSubuhRelief,
    setMuted: setMuted,
    isMuted: isMuted,
    vibrate: vibrate
  };
})(window);
