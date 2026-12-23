/* ============================================================================
   audio.js — Procedural Web Audio Engine for LINGKARAN LILIN (Game 13)
   Integrates HorrorAudioPro.create('kosan') + Pelog Gamelan + Crickets +
   Candle Snuff + Lub-Dub Heartbeat + Sub-Bass Dread Drone (0 KB external)
   Exposes window.RitualAudio
   ============================================================================ */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var ambGain = null;
  var droneGain = null;
  var noiseBuf = null;
  var pro = null;

  var initialized = false;
  var muted = false;
  var tension = 0.2;

  var heartbeatTimer = null;
  var cricketTimer = null;
  var cricketSilenced = false;
  var holdOsc = null;
  var holdGain = null;

  // Detuned Javanese Pelog scale frequencies (eerie bronze tuning)
  var PELOG_FREQS = [220.0, 236.5, 293.0, 329.5, 349.0, 415.0, 444.0];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function makeNoiseBuffer(ac) {
    var len = Math.floor(ac.sampleRate * 2.2);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function ensure() {
    if (initialized && ctx) {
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
      masterGain.gain.value = muted ? 0.0001 : 0.88;
      masterGain.connect(ctx.destination);

      ambGain = ctx.createGain();
      ambGain.gain.value = 0.55;
      ambGain.connect(masterGain);

      noiseBuf = makeNoiseBuffer(ctx);

      // Attach HorrorAudioPro ('kosan' wooden room reverb + HRTF + vocal horror)
      if (global.HorrorAudioPro && global.HorrorAudioPro.create) {
        pro = global.HorrorAudioPro.create('kosan');
        pro.ensure(ctx, masterGain);
        pro.setMuted(muted);
      }

      startDreadDrone();
      startNightWind();
      startCricketLoop();
      startHeartbeatLoop();

      initialized = true;
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) {
      return false;
    }
  }

  // Low sub-bass beating ritual drone (43 Hz + 45.8 Hz)
  function startDreadDrone() {
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.08;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 115;

    var o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = 43.0;

    var o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = 45.8;

    var o2g = ctx.createGain();
    o2g.gain.value = 0.35;

    o1.connect(lp);
    o2.connect(o2g);
    o2g.connect(lp);
    lp.connect(droneGain);
    droneGain.connect(ambGain);

    o1.start();
    o2.start();
  }

  // Soft nocturnal wind / rain hiss outside wooden house
  function startNightWind() {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 390;
    bp.Q.value = 1.6;

    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    var lfoG = ctx.createGain();
    lfoG.gain.value = 130;
    lfo.connect(lfoG);
    lfoG.connect(bp.frequency);

    var g = ctx.createGain();
    g.gain.value = 0.055;

    src.connect(bp);
    bp.connect(g);
    g.connect(ambGain);
    src.start();
    lfo.start();
  }

  // Night crickets (suddenly cut out before scares!)
  function chirpCricket() {
    if (!ctx || muted || cricketSilenced) return;
    var now = ctx.currentTime;
    var pan = (Math.random() - 0.5) * 1.4;
    var out = ambGain;
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = clamp(pan, -0.9, 0.9);
      sp.connect(ambGain);
      out = sp;
    }

    var pulses = 3 + (Math.random() > 0.5 ? 1 : 0);
    for (var i = 0; i < pulses; i++) {
      var t0 = now + i * 0.058;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = 4150 + Math.random() * 240;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.016, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.044);
      o.connect(g);
      g.connect(out);
      o.start(t0);
      o.stop(t0 + 0.05);
    }
  }

  function startCricketLoop() {
    if (cricketTimer) clearInterval(cricketTimer);
    cricketTimer = setInterval(function () {
      if (!ctx || ctx.state !== 'running' || muted || cricketSilenced) return;
      if (Math.random() < 0.65) chirpCricket();
    }, 1650);
  }

  // Tension-synced Lub-Dub Heartbeat
  function playHeartbeatPulse() {
    if (!ctx || muted || tension < 0.28) return;
    var now = ctx.currentTime;
    var vol = clamp((tension - 0.22) * 0.48, 0.04, 0.36);

    function beat(offset, fStart, fEnd, amp) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(fStart, now + offset);
      o.frequency.exponentialRampToValueAtTime(fEnd, now + offset + 0.11);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(amp, now + offset + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.18);
    }

    beat(0, 74, 34, vol);
    beat(0.21, 62, 30, vol * 0.72);
  }

  function startHeartbeatLoop() {
    if (heartbeatTimer) clearTimeout(heartbeatTimer);
    function tick() {
      if (ctx && ctx.state === 'running' && !muted && tension >= 0.3) {
        playHeartbeatPulse();
      }
      var intervalMs = Math.round(1250 - clamp(tension, 0, 1) * 620);
      heartbeatTimer = setTimeout(tick, Math.max(540, intervalMs));
    }
    tick();
  }

  function setTension(val01) {
    tension = clamp(val01 || 0, 0, 1);
    if (ctx && droneGain) {
      droneGain.gain.setTargetAtTime(0.06 + tension * 0.16, ctx.currentTime, 0.4);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(tension);
    }
  }

  // Cut crickets + drop ambience into eerie vacuum silence before a reveal/scare
  function triggerVacuum(durSec) {
    if (!ensure() || muted) return;
    var d = clamp(durSec || 1.5, 0.6, 3.2);
    cricketSilenced = true;
    if (pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(d, ambGain);
    }
    setTimeout(function () {
      cricketSilenced = false;
    }, Math.round(d * 1000) + 350);
  }

  // FM-synthesized detuned Javanese Pelog gamelan bronze strike
  function playGamelan(noteIndex, intensity, pan) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var idx = Math.abs(noteIndex || 0) % PELOG_FREQS.length;
    var base = PELOG_FREQS[idx];
    var vol = clamp(intensity === undefined ? 0.35 : intensity, 0.05, 0.85);

    var out = masterGain;
    if (ctx.createStereoPanner && pan !== undefined) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = clamp(pan, -1, 1);
      sp.connect(masterGain);
      out = sp;
    }

    // Metallic inharmonic FM modulator
    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modGain = ctx.createGain();
    var env = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(base, now);
    carrier.frequency.exponentialRampToValueAtTime(base * 0.992, now + 2.4);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(base * 2.76, now); // bronze overtone ratio
    modGain.gain.setValueAtTime(base * 0.85, now);
    modGain.gain.exponentialRampToValueAtTime(8, now + 1.1);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(vol * 0.42, now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(out);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.7);
    mod.stop(now + 2.7);
  }

  // Candle snuff-out: cold breath whoosh + sharp wick sizzle + vacuum drop
  function playCandleSnuff(panX) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var dest = (pro && pro.createSpatialNode)
      ? pro.createSpatialNode(panX || 0, 0, -0.35, true)
      : masterGain;

    // 1. Cold breath blow
    var blow = ctx.createBufferSource();
    blow.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + 0.42);
    bp.Q.value = 2.4;

    var bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.exponentialRampToValueAtTime(0.45, now + 0.07);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    blow.connect(bp);
    bp.connect(bg);
    bg.connect(dest);
    blow.start(now);
    blow.stop(now + 0.52);

    // 2. High-pitched hot wick sizzle ("tsssh...")
    var sizz = ctx.createBufferSource();
    sizz.buffer = noiseBuf;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3400;
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, now + 0.14);
    sg.gain.exponentialRampToValueAtTime(0.24, now + 0.18);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    sizz.connect(hp);
    hp.connect(sg);
    sg.connect(dest);
    sizz.start(now + 0.12);
    sizz.stop(now + 0.78);

    // 3. Sub thud of sudden darkness
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(86, now + 0.15);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.65);
    subG.gain.setValueAtTime(0.0001, now + 0.15);
    subG.gain.exponentialRampToValueAtTime(0.36, now + 0.18);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    sub.connect(subG);
    subG.connect(masterGain);
    sub.start(now + 0.14);
    sub.stop(now + 0.75);
  }

  // Candle guarded flare / protective ward chime
  function playWardBlock() {
    if (!ensure() || muted) return;
    playGamelan(4, 0.45, -0.3);
    setTimeout(function () { playGamelan(6, 0.35, 0.3); }, 110);
  }

  // Subtle tactile UI click / wooden talisman tap
  function playTap(pitch) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(pitch || 260, now);
    o.frequency.exponentialRampToValueAtTime((pitch || 260) * 0.55, now + 0.055);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    o.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + 0.08);
  }

  // Hold-to-reveal rising ritual hum
  function startHoldHum() {
    if (!ensure() || muted) return;
    stopHoldHum();
    var now = ctx.currentTime;
    holdOsc = ctx.createOscillator();
    holdGain = ctx.createGain();
    holdOsc.type = 'sine';
    holdOsc.frequency.setValueAtTime(110, now);
    holdOsc.frequency.exponentialRampToValueAtTime(220, now + 0.55);
    holdGain.gain.setValueAtTime(0.0001, now);
    holdGain.gain.exponentialRampToValueAtTime(0.14, now + 0.45);
    holdOsc.connect(holdGain);
    holdGain.connect(masterGain);
    holdOsc.start(now);
  }

  function stopHoldHum() {
    if (holdOsc && ctx) {
      try {
        holdGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        holdOsc.stop(ctx.currentTime + 0.09);
      } catch (e) {}
    }
    holdOsc = null;
    holdGain = null;
  }

  // Delegate HRTF 3D vocal horror, knocks & false cues to HorrorAudioPro
  function playWhisper(x, y, z, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('whisper_close', x || 0.7, y || 0, z === undefined ? 0.65 : z, intensity || 0.85);
  }

  function playGroan(x, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('guttural_groan', x || 0, -0.1, 0.4, intensity || 0.85);
  }

  function playLaugh(x, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('kuntilanak_laugh', x || -0.7, 0.2, 0.6, intensity || 0.7);
  }

  function playSob(x, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('distant_sob', x || 0.6, 0, 0.7, intensity || 0.65);
  }

  function playShriek(intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('shriek_scare', 0, 0, -0.2, intensity || 0.95);
  }

  function playKnock(sideX, count) {
    if (!ensure() || muted) return;
    if (pro) pro.playSpatialKnock(sideX || -0.9, 0, 0.5, count || 3, 0.75);
  }

  function playFalseCue(kind) {
    if (!ensure() || muted) return;
    if (pro) pro.playFalseCue(kind || 'creak');
  }

  function playVictoryChord() {
    if (!ensure() || muted) return;
    playGamelan(0, 0.5, -0.4);
    setTimeout(function () { playGamelan(2, 0.45, 0); }, 240);
    setTimeout(function () { playGamelan(4, 0.48, 0.4); }, 520);
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.88, ctx.currentTime, 0.05);
    }
    if (pro && pro.setMuted) pro.setMuted(muted);
  }

  function isMuted() {
    return muted;
  }

  // Safe haptic vibration with visual screen shake fallback
  function vibrate(pattern, heavyShake) {
    try {
      if (navigator.vibrate) {
        navigator.vibrate(pattern || 60);
      }
    } catch (e) {}
    var app = document.getElementById('app');
    if (app) {
      var cls = heavyShake ? 'shake-heavy' : 'shake';
      app.classList.remove('shake', 'shake-heavy');
      void app.offsetWidth;
      app.classList.add(cls);
    }
  }

  global.RitualAudio = {
    ensure: ensure,
    setTension: setTension,
    triggerVacuum: triggerVacuum,
    playGamelan: playGamelan,
    playCandleSnuff: playCandleSnuff,
    playWardBlock: playWardBlock,
    playTap: playTap,
    startHoldHum: startHoldHum,
    stopHoldHum: stopHoldHum,
    playWhisper: playWhisper,
    playGroan: playGroan,
    playLaugh: playLaugh,
    playSob: playSob,
    playShriek: playShriek,
    playKnock: playKnock,
    playFalseCue: playFalseCue,
    playVictoryChord: playVictoryChord,
    setMuted: setMuted,
    isMuted: isMuted,
    vibrate: vibrate
  };
})(window);
