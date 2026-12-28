/* ==========================================================================
   16-petak-umpet-boneka/audio.js — Physically Modeled Acoustic Foley + HRTF 3D
   Intimate dark empty Indonesian house (HorrorAudioPro 'kosan'):
   - 3-layer midnight house bed (tin roof draft/rain, sub-bass room mode, CRT TV static)
   - Indonesian nocturnal realism (crickets + distant tokek that die on high dread)
   - 3D HRTF tiny doll footsteps (tile slap vs hollow wood), scissor/blade wall scrape,
     dripping bathroom faucet, stick-slip stair & wardrobe slat creak, detuned pelog
     music-box lullaby, 3-formant vocal giggles/whispers, 0.35s vacuum dread-beat.
   Zero external audio • Pure Web Audio API • Exposes window.BonekaAudio
   ========================================================================== */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var ambientGain = null;
  var tvGain = null;
  var cricketGain = null;
  var droneGain = null;
  var rainGain = null;
  var noiseBuf = null;
  var pro = null;

  var initialized = false;
  var muted = false;
  var paused = false;
  var nightLifeTimer = null;
  var dripTimer = null;
  var currentTension = 0;
  var currentRoom = 'tamu';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function buildNoiseBuffer(ac) {
    var len = Math.floor(ac.sampleRate * 2.5);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function unlock() {
    if (initialized) {
      if (ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
      if (pro) pro.ensure(ctx, masterGain);
      return true;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;

    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0.0001 : 0.92;

      if (ctx.createDynamicsCompressor) {
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 12;
        compressor.ratio.value = 8;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.18;
        masterGain.connect(compressor);
        compressor.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      } else {
        masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      }

      noiseBuf = buildNoiseBuffer(ctx);

      if (global.HorrorAudioPro) {
        pro = global.HorrorAudioPro.create('kosan');
        pro.ensure(ctx, masterGain);
        pro.setMuted(muted);
      }

      // Ambient bed container (ducked cleanly during vacuum silence)
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.86;
      ambientGain.connect(masterGain);

      // 1. Sub-bass empty-house room resonance (41 Hz + 44.3 Hz slow beat)
      droneGain = ctx.createGain();
      droneGain.gain.value = 0.048;
      var droneLP = ctx.createBiquadFilter();
      droneLP.type = 'lowpass';
      droneLP.frequency.value = 110;

      var d1 = ctx.createOscillator();
      d1.type = 'sine';
      d1.frequency.value = 41;
      var d2 = ctx.createOscillator();
      d2.type = 'triangle';
      d2.frequency.value = 44.3;

      d1.connect(droneLP);
      d2.connect(droneLP);
      droneLP.connect(droneGain);
      droneGain.connect(ambientGain);
      d1.start();
      d2.start();

      // 2. 2-layer nocturnal house draft + distant tin-roof drizzle
      rainGain = ctx.createGain();
      rainGain.gain.value = 0.042;
      rainGain.connect(ambientGain);

      var rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;
      var rainBP = ctx.createBiquadFilter();
      rainBP.type = 'bandpass';
      rainBP.frequency.value = 880;
      rainBP.Q.value = 0.7;
      rainSrc.connect(rainBP);
      rainBP.connect(rainGain);
      rainSrc.start();

      var draftSrc = ctx.createBufferSource();
      draftSrc.buffer = noiseBuf;
      draftSrc.loop = true;
      var draftLP = ctx.createBiquadFilter();
      draftLP.type = 'lowpass';
      draftLP.frequency.value = 240;
      var draftG = ctx.createGain();
      draftG.gain.value = 0.42;
      draftSrc.connect(draftLP);
      draftLP.connect(draftG);
      draftG.connect(rainGain);
      draftSrc.start();

      // 3. Old CRT TV static snow hiss + 100Hz mains hum (loudest in Ruang Tamu)
      tvGain = ctx.createGain();
      tvGain.gain.value = 0.05;
      var tvSrc = ctx.createBufferSource();
      tvSrc.buffer = noiseBuf;
      tvSrc.loop = true;
      var tvBP = ctx.createBiquadFilter();
      tvBP.type = 'bandpass';
      tvBP.frequency.value = 2900;
      tvBP.Q.value = 1.2;

      var tvFlyback = ctx.createOscillator();
      tvFlyback.type = 'sine';
      tvFlyback.frequency.value = 100;
      var tvFlyG = ctx.createGain();
      tvFlyG.gain.value = 0.24;

      tvSrc.connect(tvBP);
      tvBP.connect(tvGain);
      tvFlyback.connect(tvFlyG);
      tvFlyG.connect(tvGain);
      tvGain.connect(ambientGain);
      tvSrc.start();
      tvFlyback.start();

      // 4. Indonesian night wildlife bed (crickets + rare distant tokek)
      cricketGain = ctx.createGain();
      cricketGain.gain.value = 0.028;
      cricketGain.connect(ambientGain);
      startNightLife();

      if (ctx.state === 'suspended') ctx.resume();
      initialized = true;
      return true;
    } catch (e) {
      return false;
    }
  }

  function startNightLife() {
    if (nightLifeTimer) clearInterval(nightLifeTimer);
    nightLifeTimer = setInterval(function () {
      if (!ctx || muted || paused || !cricketGain || currentTension > 0.56) return;
      var r = Math.random();
      var now = ctx.currentTime;
      if (r < 0.58) {
        // Subtle Indonesian night cricket chirp
        var pulses = 3 + Math.floor(Math.random() * 2);
        for (var i = 0; i < pulses; i++) {
          var t0 = now + i * 0.066;
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 4120 + Math.random() * 130;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
          osc.connect(g);
          g.connect(cricketGain);
          osc.start(t0);
          osc.stop(t0 + 0.052);
        }
      } else if (r > 0.94 && currentTension < 0.34) {
        // Distant muffled house gecko ("to... kek!")
        playDistantTokek();
      }
    }, 1250);

    if (dripTimer) clearInterval(dripTimer);
    dripTimer = setInterval(function () {
      if (!ctx || muted || paused || currentTension > 0.78) return;
      if (currentRoom === 'mandi' || (currentRoom === 'dapur' && Math.random() < 0.45)) {
        playWaterDrip(currentRoom === 'mandi' ? 0.55 : 0.24);
      }
    }, 1900);
  }

  function playDistantTokek() {
    if (!ctx || muted || !cricketGain) return;
    var now = ctx.currentTime;
    var dest = spatialDest(Math.random() < 0.5 ? -1.8 : 1.8, 0.9, -1.6, true);
    var calls = [
      { t: 0, f1: 520, f2: 370, dur: 0.14 },
      { t: 0.22, f1: 790, f2: 420, dur: 0.19 }
    ];
    for (var i = 0; i < calls.length; i++) {
      var c = calls[i];
      var o = ctx.createOscillator();
      var bp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(c.f1, now + c.t);
      o.frequency.exponentialRampToValueAtTime(c.f2, now + c.t + c.dur);
      bp.type = 'bandpass';
      bp.frequency.value = 680;
      bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.0001, now + c.t);
      g.gain.exponentialRampToValueAtTime(0.045, now + c.t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + c.t + c.dur);
      o.connect(bp);
      bp.connect(g);
      g.connect(dest);
      o.start(now + c.t);
      o.stop(now + c.t + c.dur + 0.04);
    }
  }

  function spatialDest(x, y, z, reverb) {
    if (pro && pro.createSpatialNode) {
      return pro.createSpatialNode(x || 0, y || 0, z === undefined ? -0.4 : z, reverb !== false);
    }
    return masterGain;
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, ctx.currentTime, 0.06);
    }
    if (pro) pro.setMuted(muted);
  }

  function isMuted() {
    return muted;
  }

  function setPaused(isPaused) {
    paused = !!isPaused;
    if (!ctx || !initialized) return;
    try {
      if (paused) {
        if (ctx.state === 'running') ctx.suspend();
      } else {
        if (ctx.state === 'suspended') ctx.resume();
        if (masterGain) {
          masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, ctx.currentTime, 0.05);
        }
        if (pro) pro.setMuted(muted);
      }
    } catch (e) {}
  }

  function stopAtmosphereForEnd(isVictory) {
    if (!ctx || !initialized) return;
    var now = ctx.currentTime;
    currentTension = 0;
    if (pro && pro.setInfrasound) pro.setInfrasound(0);
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(isVictory ? 0.52 : 0.44, now, 0.25);
    }
    if (tvGain) {
      tvGain.gain.setTargetAtTime(isVictory ? 0.0005 : 0.012, now, 0.25);
    }
    if (droneGain) {
      droneGain.gain.setTargetAtTime(isVictory ? 0.014 : 0.032, now, 0.3);
    }
    if (cricketGain) {
      cricketGain.gain.setTargetAtTime(isVictory ? 0.034 : 0.006, now, 0.3);
    }
  }

  function resetRun() {
    paused = false;
    currentTension = 0.16;
    currentRoom = 'tamu';
    if (!ctx || !initialized) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {}
    var now = ctx.currentTime;
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(0.86, now, 0.12);
    }
    if (pro) {
      if (pro.setInfrasound) pro.setInfrasound(0);
      pro.setMuted(muted);
    }
    if (masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, now, 0.06);
    }
  }

  function setRoomAtmosphere(roomId, tension01, hiding) {
    if (pro && pro.mix) pro.mix.shelter(hiding);
    currentTension = clamp(tension01 || 0, 0, 1);
    currentRoom = roomId || 'tamu';
    if (!ctx || !initialized) return;
    var now = ctx.currentTime;
    var hideMuffle = hiding ? 0.56 : 1.0;

    if (tvGain) {
      var tvBase = currentRoom === 'tamu'
        ? (0.064 + currentTension * 0.036)
        : (currentRoom === 'dapur' || currentRoom === 'kamar' ? 0.016 : 0.005);
      tvGain.gain.setTargetAtTime(tvBase * hideMuffle, now, 0.22);
    }
    if (droneGain) {
      droneGain.gain.setTargetAtTime((0.046 + currentTension * 0.105) * hideMuffle, now, 0.28);
    }
    if (cricketGain) {
      var cLvl = (currentRoom === 'loteng' || currentRoom === 'kamar') ? 0.038 : 0.022;
      if (currentTension > 0.52) cLvl *= 0.08;
      cricketGain.gain.setTargetAtTime(cLvl * hideMuffle, now, 0.24);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(currentTension > 0.26 ? (currentTension - 0.2) * 1.05 : 0);
    }
  }

  // Bathroom tub water drip (pitch-rising bubble pop)
  function playWaterDrip(intensity) {
    if (!ctx || !initialized || muted) return;
    var now = ctx.currentTime;
    var vol = clamp(intensity || 0.45, 0.08, 0.85);
    var dest = spatialDest(-0.35, -0.2, -0.5, true);

    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(980 + Math.random() * 180, now);
    o.frequency.exponentialRampToValueAtTime(2150 + Math.random() * 240, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11 * vol, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    o.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + 0.08);
  }

  // Tiny fast doll footsteps pattering across tiled/wooden hallway in 3D HRTF
  function playDollSteps(x, y, z, count, intensity, isWood) {
    if (!unlock() || muted) return;
    var n = count || 5;
    var vol = clamp(intensity === undefined ? 0.72 : intensity, 0.12, 1.15);
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;

    for (var i = 0; i < n; i++) {
      var t0 = now + i * (0.118 + (i % 2) * 0.019);

      // Dual-cavity foot impact (crisp cold tile vs hollow wood)
      var osc = ctx.createOscillator();
      var og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime((isWood ? 195 : 285) + (i % 3) * 28, t0);
      osc.frequency.exponentialRampToValueAtTime(isWood ? 74 : 112, t0 + 0.042);
      og.gain.setValueAtTime(0.0001, t0);
      og.gain.exponentialRampToValueAtTime(0.24 * vol, t0 + 0.005);
      og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.056);
      osc.connect(og);
      og.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.064);

      // Barefoot/cloth pat transient
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = (isWood ? 920 : 1480) + (i % 2) * 240;
      bp.Q.value = 1.9;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.15 * vol, t0 + 0.006);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.044);
      ns.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      ns.start(t0);
      ns.stop(t0 + 0.052);
    }
  }

  // Metallic scissor / kitchen blade scraping along wooden hallway wall
  function playBladeScrape(x, y, z, intensity) {
    if (!unlock() || muted) return;
    var vol = clamp(intensity === undefined ? 0.55 : intensity, 0.12, 1.0);
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;
    var dur = 0.72;

    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.setValueAtTime(2450, now);
    bp1.frequency.linearRampToValueAtTime(3420, now + dur * 0.65);
    bp1.frequency.exponentialRampToValueAtTime(1900, now + dur);
    bp1.Q.value = 14;

    var bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.setValueAtTime(4180, now);
    bp2.frequency.linearRampToValueAtTime(5120, now + dur);
    bp2.Q.value = 18;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.2 * vol, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.14 * vol, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    ns.connect(bp1);
    ns.connect(bp2);
    bp1.connect(g);
    bp2.connect(g);
    g.connect(dest);
    ns.start(now);
    ns.stop(now + dur + 0.05);
  }

  // Stick-slip wooden attic stairs / wardrobe door hinge creak
  function playStairCreak(x, y, z, intensity) {
    if (!unlock() || muted) return;
    var vol = clamp(intensity === undefined ? 0.62 : intensity, 0.15, 1.0);
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(158, now);
    osc.frequency.linearRampToValueAtTime(106, now + 0.34);
    osc.frequency.linearRampToValueAtTime(134, now + 0.56);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.88);

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 370;
    bp.Q.value = 6.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.2 * vol, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.15 * vol, now + 0.52);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.94);
  }

  // Eerie detuned music-box / pelog-tinged lullaby chime
  function playLullabyChime(x, y, z, urgent) {
    if (!unlock() || muted) return;
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;
    var seq = urgent
      ? [659.2, 698.5, 622.3, 523.3, 493.9]
      : [523.3, 622.3, 587.3, 493.9];
    var step = urgent ? 0.23 : 0.44;

    for (var i = 0; i < seq.length; i++) {
      var t0 = now + i * step;
      var baseF = seq[i] * (1 + (Math.random() - 0.5) * 0.02);

      var car = ctx.createOscillator();
      var mod = ctx.createOscillator();
      var modG = ctx.createGain();
      var env = ctx.createGain();

      car.type = 'sine';
      mod.type = 'sine';
      car.frequency.setValueAtTime(baseF, t0);
      mod.frequency.setValueAtTime(baseF * 2.756, t0);
      modG.gain.setValueAtTime(baseF * 0.82, t0);
      modG.gain.exponentialRampToValueAtTime(1, t0 + 0.42);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(urgent ? 0.14 : 0.1, t0 + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + (urgent ? 0.68 : 1.0));

      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(env);
      env.connect(dest);
      car.start(t0);
      mod.start(t0);
      car.stop(t0 + 1.05);
      mod.stop(t0 + 1.05);
    }
  }

  function playDollVocal(type, x, y, z, intensity) {
    if (!unlock() || muted) return;
    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror(type, x, y, z, intensity);
    }
  }

  function triggerVacuumSilence(durSec) {
    if (!unlock() || muted) return;
    if (pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(durSec || 1.35, ambientGain);
    }
  }

  // Hard 0.35s dread-beat before jumpscare: vacuum silence + sharp close ceramic click
  function playDreadBeat() {
    if (!unlock() || muted) return;
    if (pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(0.42, ambientGain);
    }
    var now = ctx.currentTime;
    // Sudden tiny porcelain crack right beside ear
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3100;
    bp.Q.value = 3.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.28, now + 0.092);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    ns.connect(bp);
    bp.connect(g);
    g.connect(window.AntologiMix.impactBus(masterGain));
    ns.start(now + 0.08);
    ns.stop(now + 0.15);
  }

  function playFalseCue(kind) {
    if (!unlock() || muted) return;
    if (pro && pro.playFalseCue) {
      pro.playFalseCue(kind || 'step_behind');
    }
  }

  function playSpatialKnock(x, y, z, count, intensity) {
    if (!unlock() || muted) return;
    if (pro && pro.playSpatialKnock) {
      pro.playSpatialKnock(x, y, z, count, intensity);
    }
  }

  function playHeartbeat(intensity) {
    if (!unlock() || muted) return;
    var vol = clamp(intensity === undefined ? 0.5 : intensity, 0.1, 1.0);
    var now = ctx.currentTime;

    function thump(offset, pitch, amp) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(pitch, now + offset);
      o.frequency.exponentialRampToValueAtTime(31, now + offset + 0.13);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(amp * vol, now + offset + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.17);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.19);
    }
    thump(0, 66, 0.36);
    thump(0.18, 54, 0.24);
  }

  function playMoveRoom() {
    if (!unlock() || muted) return;
    if (pro) pro.playFoley('kunci', 0.12, 0.6, 0.83);
    var now = ctx.currentTime;
    for (var i = 0; i < 2; i++) {
      var t0 = now + i * 0.16;
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuf;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 390;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.024);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      ns.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      ns.start(t0);
      ns.stop(t0 + 0.15);
    }
  }

  // Wardrobe slat / cloth hide rustle + held-breath hush
  function playHideRustle(entering) {
    if (!unlock() || muted) return;
    if (pro) pro.playFoley('kain', 0.2);
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(entering ? 580 : 840, now);
    bp.frequency.exponentialRampToValueAtTime(entering ? 290 : 500, now + 0.22);
    bp.Q.value = 1.25;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.038);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    ns.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.26);
  }

  // The TV lead twangs against its staple, then the glass answers.
  function playTightLine(){
    if(muted||paused||!ctx||!masterGain)return;
    var now=ctx.currentTime;
    function ring(at,hz,bend,level,decay){
      var osc=ctx.createOscillator(),env=ctx.createGain();
      osc.frequency.setValueAtTime(hz,at);
      osc.frequency.exponentialRampToValueAtTime(bend,at+.062);
      env.gain.setValueAtTime(.0001,at);
      env.gain.exponentialRampToValueAtTime(level,at+.005);
      env.gain.exponentialRampToValueAtTime(.0001,at+decay);
      osc.connect(env);env.connect(masterGain);
      osc.start(at);osc.stop(at+decay+.018);
    }
    ring(now,334,465,.065,.34);
    ring(now+.002,973,1460,.029,.15);
    ring(now+.047,747,693,.042,.37);
  }

  // Coarse salt plastic packet crinkle
  function playSaltGrab() {
    if (!unlock() || muted) return;
    if (pro) pro.playFoley('kertas', 0.13);
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3200;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    ns.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.36);

    var ns2 = ctx.createBufferSource();
    ns2.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 5400;
    bp.Q.value = 1.5;
    var g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now + 0.14);
    g2.gain.exponentialRampToValueAtTime(0.13, now + 0.18);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    ns2.connect(bp);
    bp.connect(g2);
    g2.connect(masterGain);
    ns2.start(now + 0.14);
    ns2.stop(now + 0.45);
  }

  function playGasp() {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(1620, now + 0.3);
    bp.Q.value = 2.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.075);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    ns.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.43);
  }

  // Climax: splash salt water + hiss/sizzle + doll fading cry + CRT power-off thump
  function playSaltSplash() {
    if (!unlock() || muted) return;
    if (pro) pro.playFoley('air', 0.35);
    var now = ctx.currentTime;

    var sp = ctx.createBufferSource();
    sp.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1680, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + 0.45);
    bp.Q.value = 0.85;
    var spG = ctx.createGain();
    spG.gain.setValueAtTime(0.001, now);
    spG.gain.exponentialRampToValueAtTime(0.48, now + 0.03);
    spG.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
    sp.connect(bp);
    bp.connect(spG);
    spG.connect(masterGain);
    sp.start(now);
    sp.stop(now + 0.6);

    var sz = ctx.createBufferSource();
    sz.buffer = noiseBuf;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3500;
    var szG = ctx.createGain();
    szG.gain.setValueAtTime(0.0001, now + 0.1);
    szG.gain.exponentialRampToValueAtTime(0.28, now + 0.25);
    szG.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    sz.connect(hp);
    hp.connect(szG);
    szG.connect(masterGain);
    sz.start(now + 0.1);
    sz.stop(now + 1.6);

    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror('distant_sob', 0, 0, -0.3, 0.92);
    }

    // Old CRT TV switching off relay click + low relief hum fading out
    var th = ctx.createOscillator();
    var thG = ctx.createGain();
    th.type = 'sine';
    th.frequency.setValueAtTime(140, now + 0.85);
    th.frequency.exponentialRampToValueAtTime(36, now + 1.15);
    thG.gain.setValueAtTime(0.0001, now + 0.85);
    thG.gain.exponentialRampToValueAtTime(0.22, now + 0.87);
    thG.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
    th.connect(thG);
    thG.connect(masterGain);
    th.start(now + 0.85);
    th.stop(now + 1.3);
  }

  function playThunder() {
    if (!unlock() || muted) return;
    if (pro) pro.playFoley('petir', 0.33, -1);
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(210, now);
    lp.frequency.exponentialRampToValueAtTime(54, now + 1.8);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    ns.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 2.1);
  }

  function playScareStinger() {
    if (!unlock() || muted) return;
    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror('shriek_scare', 0, 0, 0, 1.05);
    }
    var now = ctx.currentTime;
    // Harsh dissonant brass/string stab + porcelain shatter impact
    var freqs = [184, 196, 311, 587];
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = freqs[i];
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      o.connect(g);
      g.connect(window.AntologiMix.impactBus(masterGain));
      o.start(now);
      o.stop(now + 0.76);
    }
  }

  // Strictly userActivation.isActive guarded vibrate (zero Chrome intervention warnings!)
  function vibrate(pattern) {
    try {
      if (navigator && navigator.vibrate) {
        if (!navigator.userActivation || !navigator.userActivation.isActive) return;
        window.NightPulse?.(pattern);
      }
    } catch (e) {}
  }

  global.BonekaAudio = {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    setPaused: setPaused,
    stopAtmosphereForEnd: stopAtmosphereForEnd,
    resetRun: resetRun,
    setRoomAtmosphere: setRoomAtmosphere,
    playWaterDrip: playWaterDrip,
    playDollSteps: playDollSteps,
    playBladeScrape: playBladeScrape,
    playStairCreak: playStairCreak,
    playCeiling: function(){if(pro&&!muted)pro.playFoley('kayu',.52,.48,.68);},
    playLullabyChime: playLullabyChime,
    playDollVocal: playDollVocal,
    triggerVacuumSilence: triggerVacuumSilence,
    playDreadBeat: playDreadBeat,
    playFalseCue: playFalseCue,
    playSpatialKnock: playSpatialKnock,
    playHeartbeat: playHeartbeat,
    playMoveRoom: playMoveRoom,
    playHideRustle: playHideRustle,
    playTightLine: playTightLine,
    playSaltGrab: playSaltGrab,
    playGasp: playGasp,
    playSaltSplash: playSaltSplash,
    playThunder: playThunder,
    playScareStinger: playScareStinger,
    vibrate: vibrate
  };
})(window);
