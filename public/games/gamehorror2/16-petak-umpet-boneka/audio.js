/* ==========================================================================
   16-petak-umpet-boneka/audio.js — Procedural Web Audio + HorrorAudioPro
   HRTF 3D doll footsteps, stair creaks, detuned music-box lullaby, TV static,
   vacuum silence, false cues, heartbeat, infrasound. Zero external audio!
   Exposes window.BonekaAudio
   ========================================================================== */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var ambientGain = null;
  var tvGain = null;
  var cricketGain = null;
  var droneGain = null;
  var noiseBuf = null;
  var pro = null;

  var initialized = false;
  var muted = false;
  var cricketTimer = null;
  var currentTension = 0;
  var inTamu = true;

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
      masterGain.connect(ctx.destination);

      noiseBuf = buildNoiseBuffer(ctx);

      if (global.HorrorAudioPro) {
        pro = global.HorrorAudioPro.create('kosan');
        pro.ensure(ctx, masterGain);
        pro.setMuted(muted);
      }

      // Ambient bed container (ducked cleanly during triggerVacuumSilence)
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.85;
      ambientGain.connect(masterGain);

      // 1. Sub-bass midnight house dread drone (43 Hz + 46.2 Hz)
      droneGain = ctx.createGain();
      droneGain.gain.value = 0.055;
      var droneLP = ctx.createBiquadFilter();
      droneLP.type = 'lowpass';
      droneLP.frequency.value = 115;

      var d1 = ctx.createOscillator();
      d1.type = 'sine';
      d1.frequency.value = 43;
      var d2 = ctx.createOscillator();
      d2.type = 'triangle';
      d2.frequency.value = 46.2;

      d1.connect(droneLP);
      d2.connect(droneLP);
      droneLP.connect(droneGain);
      droneGain.connect(ambientGain);
      d1.start();
      d2.start();

      // 2. Soft midnight rain on tin roof / nocturnal draft
      var rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;
      var rainBP = ctx.createBiquadFilter();
      rainBP.type = 'bandpass';
      rainBP.frequency.value = 920;
      rainBP.Q.value = 0.65;
      var rainG = ctx.createGain();
      rainG.gain.value = 0.042;
      rainSrc.connect(rainBP);
      rainBP.connect(rainG);
      rainG.connect(ambientGain);
      rainSrc.start();

      // 3. Old CRT TV electrical hum + static crackle (louder in Ruang Tamu)
      tvGain = ctx.createGain();
      tvGain.gain.value = 0.045;
      var tvSrc = ctx.createBufferSource();
      tvSrc.buffer = noiseBuf;
      tvSrc.loop = true;
      var tvHP = ctx.createBiquadFilter();
      tvHP.type = 'bandpass';
      tvHP.frequency.value = 2650;
      tvHP.Q.value = 1.4;

      var tvHum = ctx.createOscillator();
      tvHum.type = 'sawtooth';
      tvHum.frequency.value = 100;
      var tvHumLP = ctx.createBiquadFilter();
      tvHumLP.type = 'lowpass';
      tvHumLP.frequency.value = 210;
      var tvHumG = ctx.createGain();
      tvHumG.gain.value = 0.28;

      tvSrc.connect(tvHP);
      tvHP.connect(tvGain);
      tvHum.connect(tvHumLP);
      tvHumLP.connect(tvHumG);
      tvHumG.connect(tvGain);
      tvGain.connect(ambientGain);
      tvSrc.start();
      tvHum.start();

      // 4. Night crickets channel
      cricketGain = ctx.createGain();
      cricketGain.gain.value = 0.032;
      cricketGain.connect(ambientGain);
      startCrickets();

      if (ctx.state === 'suspended') ctx.resume();
      initialized = true;
      return true;
    } catch (e) {
      return false;
    }
  }

  function startCrickets() {
    if (cricketTimer) clearInterval(cricketTimer);
    cricketTimer = setInterval(function () {
      if (!ctx || muted || !cricketGain || currentTension > 0.62) return;
      if (Math.random() > 0.64) return;
      var now = ctx.currentTime;
      var pulses = 3 + Math.floor(Math.random() * 2);
      for (var i = 0; i < pulses; i++) {
        var t0 = now + i * 0.068;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 4150 + Math.random() * 140;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.048);
        osc.connect(g);
        g.connect(cricketGain);
        osc.start(t0);
        osc.stop(t0 + 0.055);
      }
    }, 1150);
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

  function setRoomAtmosphere(roomId, tension01, hiding) {
    currentTension = clamp(tension01 || 0, 0, 1);
    inTamu = (roomId === 'tamu');
    if (!ctx || !initialized) return;
    var now = ctx.currentTime;
    var hideMuffle = hiding ? 0.58 : 1.0;

    if (tvGain) {
      var tvLvl = inTamu ? 0.068 : (roomId === 'dapur' || roomId === 'kamar' ? 0.018 : 0.006);
      tvGain.gain.setTargetAtTime(tvLvl * hideMuffle, now, 0.25);
    }
    if (droneGain) {
      droneGain.gain.setTargetAtTime((0.05 + currentTension * 0.11) * hideMuffle, now, 0.3);
    }
    if (cricketGain) {
      var cLvl = (roomId === 'loteng' || roomId === 'kamar') ? 0.042 : 0.022;
      if (currentTension > 0.55) cLvl *= 0.12;
      cricketGain.gain.setTargetAtTime(cLvl * hideMuffle, now, 0.25);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(currentTension > 0.25 ? (currentTension - 0.2) * 1.1 : 0);
    }
  }

  // Tiny rapid doll barefoot/cloth footsteps (tap-tap-tap-tap) in 3D HRTF!
  function playDollSteps(x, y, z, count, intensity) {
    if (!unlock() || muted) return;
    var n = count || 5;
    var vol = clamp(intensity === undefined ? 0.72 : intensity, 0.12, 1.15);
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;

    for (var i = 0; i < n; i++) {
      var t0 = now + i * (0.125 + (i % 2) * 0.018);

      // Soft rapid slap (small feet on cold tile/wood)
      var osc = ctx.createOscillator();
      var og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240 + (i % 3) * 24, t0);
      osc.frequency.exponentialRampToValueAtTime(92, t0 + 0.045);
      og.gain.setValueAtTime(0.0001, t0);
      og.gain.exponentialRampToValueAtTime(0.26 * vol, t0 + 0.006);
      og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.062);
      osc.connect(og);
      og.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.07);

      // Cloth drag / pat noise transient
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150 + (i % 2) * 260;
      bp.Q.value = 1.6;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.16 * vol, t0 + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.052);
      ns.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      ns.start(t0);
      ns.stop(t0 + 0.06);
    }
  }

  // Creaking wooden attic stairs
  function playStairCreak(x, y, z, intensity) {
    if (!unlock() || muted) return;
    var vol = clamp(intensity === undefined ? 0.65 : intensity, 0.15, 1.0);
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(168, now);
    osc.frequency.linearRampToValueAtTime(112, now + 0.34);
    osc.frequency.linearRampToValueAtTime(138, now + 0.56);
    osc.frequency.exponentialRampToValueAtTime(76, now + 0.88);

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 390;
    bp.Q.value = 6.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22 * vol, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.16 * vol, now + 0.52);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.96);
  }

  // Eerie detuned music-box / Javanese pelog-tinged lullaby chime
  function playLullabyChime(x, y, z, urgent) {
    if (!unlock() || muted) return;
    var dest = spatialDest(x, y, z, true);
    var now = ctx.currentTime;
    // Slightly detuned eerie lullaby motif (Indonesian pelog-minor minor 2nd tension)
    var seq = urgent
      ? [659.2, 698.5, 622.3, 523.3, 493.9]
      : [523.3, 622.3, 587.3, 493.9];
    var step = urgent ? 0.24 : 0.42;

    for (var i = 0; i < seq.length; i++) {
      var t0 = now + i * step;
      var baseF = seq[i] * (1 + (Math.random() - 0.5) * 0.018);

      // FM metallic chime tine
      var car = ctx.createOscillator();
      var mod = ctx.createOscillator();
      var modG = ctx.createGain();
      var env = ctx.createGain();

      car.type = 'sine';
      mod.type = 'sine';
      car.frequency.setValueAtTime(baseF, t0);
      mod.frequency.setValueAtTime(baseF * 2.756, t0);
      modG.gain.setValueAtTime(baseF * 0.85, t0);
      modG.gain.exponentialRampToValueAtTime(1, t0 + 0.45);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(urgent ? 0.16 : 0.11, t0 + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + (urgent ? 0.72 : 1.05));

      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(env);
      env.connect(dest);
      car.start(t0);
      mod.start(t0);
      car.stop(t0 + 1.1);
      mod.stop(t0 + 1.1);
    }
  }

  // Wrapper for HorrorAudioPro 3-formant HRTF vocals
  function playDollVocal(type, x, y, z, intensity) {
    if (!unlock() || muted) return;
    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror(type, x, y, z, intensity);
    }
  }

  function triggerVacuumSilence(durSec) {
    if (!unlock() || muted) return;
    if (pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(durSec || 1.45, ambientGain);
    }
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

  // Lub-dub heartbeat synced to tension
  function playHeartbeat(intensity) {
    if (!unlock() || muted) return;
    var vol = clamp(intensity === undefined ? 0.5 : intensity, 0.1, 1.0);
    var now = ctx.currentTime;

    function thump(offset, pitch, amp) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(pitch, now + offset);
      o.frequency.exponentialRampToValueAtTime(32, now + offset + 0.13);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(amp * vol, now + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.2);
    }
    thump(0, 68, 0.38);
    thump(0.18, 56, 0.26);
  }

  // Player moves between rooms (cautious step + faint wooden doorway creak)
  function playMoveRoom() {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;
    for (var i = 0; i < 2; i++) {
      var t0 = now + i * 0.17;
      var ns = ctx.createBufferSource();
      ns.buffer = noiseBuf;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      ns.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      ns.start(t0);
      ns.stop(t0 + 0.16);
    }
  }

  // Ducking into/out of hiding spot
  function playHideRustle(entering) {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(entering ? 620 : 880, now);
    bp.frequency.exponentialRampToValueAtTime(entering ? 320 : 540, now + 0.22);
    bp.Q.value = 1.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    ns.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.26);
  }

  // Grabbing coarse salt crystal packet
  function playSaltGrab() {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;
    // Granular high-freq salt crinkle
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

    // Subtle crystalline shimmer chime
    var o = ctx.createOscillator();
    var og = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1180, now + 0.06);
    o.frequency.exponentialRampToValueAtTime(1560, now + 0.28);
    og.gain.setValueAtTime(0.0001, now + 0.06);
    og.gain.exponentialRampToValueAtTime(0.12, now + 0.09);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    o.connect(og);
    og.connect(masterGain);
    o.start(now + 0.06);
    o.stop(now + 0.45);
  }

  // Breath ran out — loud panicked gasp!
  function playGasp() {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(950, now);
    bp.frequency.exponentialRampToValueAtTime(1650, now + 0.32);
    bp.Q.value = 2.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    ns.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    ns.start(now);
    ns.stop(now + 0.45);
  }

  // Climax: SIRAM AIR GARAM — splash + ritual sizzle + doll shriek + curse break!
  function playSaltSplash() {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;

    // 1. Water splash burst
    var sp = ctx.createBufferSource();
    sp.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.45);
    bp.Q.value = 0.8;
    var spG = ctx.createGain();
    spG.gain.setValueAtTime(0.001, now);
    spG.gain.exponentialRampToValueAtTime(0.5, now + 0.03);
    spG.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    sp.connect(bp);
    bp.connect(spG);
    spG.connect(masterGain);
    sp.start(now);
    sp.stop(now + 0.58);

    // 2. Burning cursed sizzle
    var sz = ctx.createBufferSource();
    sz.buffer = noiseBuf;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3400;
    var szG = ctx.createGain();
    szG.gain.setValueAtTime(0.0001, now + 0.1);
    szG.gain.exponentialRampToValueAtTime(0.28, now + 0.25);
    szG.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    sz.connect(hp);
    hp.connect(szG);
    szG.connect(masterGain);
    sz.start(now + 0.1);
    sz.stop(now + 1.6);

    // 3. Doll agonized fading cry
    if (pro && pro.playVocalHorror) {
      pro.playVocalHorror('distant_sob', 0, 0, -0.3, 0.95);
    }

    // 4. Warm resonant relief chord after sizzle
    var chord = [261.6, 329.6, 392.0, 523.3];
    for (var i = 0; i < chord.length; i++) {
      var o = ctx.createOscillator();
      var og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = chord[i];
      og.gain.setValueAtTime(0.0001, now + 0.75);
      og.gain.exponentialRampToValueAtTime(0.075, now + 1.25);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);
      o.connect(og);
      og.connect(masterGain);
      o.start(now + 0.75);
      o.stop(now + 3.2);
    }
  }

  // Distant thunder rumble for lightning flash dark-adaptation
  function playThunder() {
    if (!unlock() || muted) return;
    var now = ctx.currentTime;
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuf;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(220, now);
    lp.frequency.exponentialRampToValueAtTime(58, now + 1.8);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.34, now + 0.12);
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
  }

  function vibrate(pattern) {
    try {
      if (navigator && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  global.BonekaAudio = {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    setRoomAtmosphere: setRoomAtmosphere,
    playDollSteps: playDollSteps,
    playStairCreak: playStairCreak,
    playLullabyChime: playLullabyChime,
    playDollVocal: playDollVocal,
    triggerVacuumSilence: triggerVacuumSilence,
    playFalseCue: playFalseCue,
    playSpatialKnock: playSpatialKnock,
    playHeartbeat: playHeartbeat,
    playMoveRoom: playMoveRoom,
    playHideRustle: playHideRustle,
    playSaltGrab: playSaltGrab,
    playGasp: playGasp,
    playSaltSplash: playSaltSplash,
    playThunder: playThunder,
    playScareStinger: playScareStinger,
    vibrate: vibrate
  };
})(window);
