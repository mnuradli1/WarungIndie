/* =========================================================
   SHIFT KAMAR JENAZAH — Procedural Web Audio Engine
   Zero external assets. Pure Web Audio API + Haptics fallback.
   ========================================================= */

(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var ambientGain = null;
  var droneGain = null;
  var buzzGain = null;
  var compressorGain = null;
  var noiseBuffer = null;

  var isUnlocked = false;
  var isMuted = false;
  var ambientStarted = false;
  var currentDread = 0;

  var proAudio = (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
    ? global.HorrorAudioPro.create('morgue')
    : null;

  function ensureContext() {
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.88;
      masterGain.connect(ctx.destination);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 1;
      ambientGain.connect(masterGain);

      buildNoiseBuffer();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function buildNoiseBuffer() {
    if (!ctx) return;
    var length = ctx.sampleRate * 2;
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = noiseBuffer.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
    }
  }

  function createPanner(panValue) {
    if (!ctx) return masterGain;
    if (typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, panValue || 0));
      p.connect(masterGain);
      return p;
    }
    return masterGain;
  }

  function startAmbientLayers() {
    if (ambientStarted || !ctx) return;
    ambientStarted = true;
    var now = ctx.currentTime;

    // 1. Cold Morgue Refrigerator Compressor Hum (48 Hz + 96.3 Hz + low rumble)
    compressorGain = ctx.createGain();
    compressorGain.gain.setValueAtTime(0.001, now);
    compressorGain.gain.linearRampToValueAtTime(0.16, now + 1.4);
    compressorGain.connect(ambientGain);

    var compOsc1 = ctx.createOscillator();
    compOsc1.type = 'triangle';
    compOsc1.frequency.value = 48;
    var compFilter = ctx.createBiquadFilter();
    compFilter.type = 'lowpass';
    compFilter.frequency.value = 135;
    compOsc1.connect(compFilter);
    compFilter.connect(compressorGain);
    compOsc1.start(now);

    var compOsc2 = ctx.createOscillator();
    compOsc2.type = 'sine';
    compOsc2.frequency.value = 96.3;
    var compSubGain = ctx.createGain();
    compSubGain.gain.value = 0.32;
    compOsc2.connect(compSubGain);
    compSubGain.connect(compressorGain);
    compOsc2.start(now);

    // Subtle cold air vent hiss
    if (noiseBuffer) {
      var ventSrc = ctx.createBufferSource();
      ventSrc.buffer = noiseBuffer;
      ventSrc.loop = true;
      var ventFilter = ctx.createBiquadFilter();
      ventFilter.type = 'bandpass';
      ventFilter.frequency.value = 320;
      ventFilter.Q.value = 1.4;
      var ventGain = ctx.createGain();
      ventGain.gain.value = 0.08;
      ventSrc.connect(ventFilter);
      ventFilter.connect(ventGain);
      ventGain.connect(compressorGain);
      ventSrc.start(now);
    }

    // 2. Fluorescent Neon Ballast Buzz (100 Hz sawtooth bandpass)
    buzzGain = ctx.createGain();
    buzzGain.gain.setValueAtTime(0.022, now);
    buzzGain.connect(ambientGain);

    var buzzOsc = ctx.createOscillator();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.value = 100;
    var buzzFilter = ctx.createBiquadFilter();
    buzzFilter.type = 'bandpass';
    buzzFilter.frequency.value = 300;
    buzzFilter.Q.value = 5;
    buzzOsc.connect(buzzFilter);
    buzzFilter.connect(buzzGain);
    buzzOsc.start(now);

    // 3. Sub-Bass Dread Drone (42 Hz + 43.3 Hz beating)
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.015, now);
    droneGain.connect(ambientGain);

    var drone1 = ctx.createOscillator();
    drone1.type = 'sine';
    drone1.frequency.value = 42;
    var drone2 = ctx.createOscillator();
    drone2.type = 'sine';
    drone2.frequency.value = 43.35;
    drone1.connect(droneGain);
    drone2.connect(droneGain);
    drone1.start(now);
    drone2.start(now);
  }

  function unlock() {
    var c = ensureContext();
    if (!c) return;
    isUnlocked = true;
    startAmbientLayers();
    if (proAudio) {
      proAudio.ensure(c);
      proAudio.setMuted(isMuted);
      proAudio.setInfrasound(currentDread);
    }
  }

  function setMuted(muted) {
    isMuted = !!muted;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.88, ctx.currentTime, 0.04);
    }
    if (proAudio) {
      proAudio.setMuted(isMuted);
    }
  }

  function getMuted() {
    return isMuted;
  }

  function setDreadLevel(level) {
    currentDread = Math.max(0, Math.min(1, level));
    if (proAudio && isUnlocked) {
      proAudio.setInfrasound(currentDread);
    }
    if (!ctx || !droneGain || !buzzGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.015 + currentDread * 0.24, now, 0.35);
    buzzGain.gain.setTargetAtTime(0.02 + currentDread * 0.045, now, 0.2);
  }

  function pulseNeonBuzz(strength) {
    if (!ctx || !buzzGain || isMuted) return;
    var now = ctx.currentTime;
    var peak = 0.065 + (strength || 0.5) * 0.08;
    buzzGain.gain.cancelScheduledValues(now);
    buzzGain.gain.setValueAtTime(peak, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.008, now + 0.06);
    buzzGain.gain.setValueAtTime(peak * 0.85, now + 0.09);
    buzzGain.gain.exponentialRampToValueAtTime(0.022 + currentDread * 0.04, now + 0.24);
  }

  function triggerDeadSilence(durationSec) {
    if (!ctx || !ambientGain) return;
    var dur = durationSec || 1.4;
    var now = ctx.currentTime;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setValueAtTime(ambientGain.gain.value, now);
    ambientGain.gain.linearRampToValueAtTime(0.005, now + 0.09);
    ambientGain.gain.setValueAtTime(0.005, now + dur);
    ambientGain.gain.linearRampToValueAtTime(1.0, now + dur + 0.45);
    if (proAudio && !isMuted) {
      proAudio.triggerVacuumSilence(dur, ambientGain);
    }
  }

  // Stainless steel tray / gurney clink
  function playTrayClink() {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var freqs = [1180, 1790, 2640, 3920];
    for (var i = 0; i < freqs.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i] * (0.98 + Math.random() * 0.04), now);
      g.gain.setValueAtTime(0.08 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.14 + i * 0.03);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  // Latex glove snap
  function playGloveSnap() {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.065);
    bp.Q.value = 3.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 0.5, 0.09);
  }

  // Digital IR Thermometer beep (normal vs eerie anomaly glitch)
  function playThermometerBeep(isAnomaly) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sine';
    if (!isAnomaly) {
      osc.frequency.setValueAtTime(2150, now);
      g.gain.setValueAtTime(0.09, now);
      g.gain.setValueAtTime(0.001, now + 0.07);
      g.gain.setValueAtTime(0.09, now + 0.11);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.22);
    } else {
      osc.frequency.setValueAtTime(2150, now);
      osc.frequency.setValueAtTime(1740, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.52);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.58);
    }
  }

  // Stiff cotton shroud rustle
  function playClothRustle() {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(850, now);
    bp.frequency.linearRampToValueAtTime(1450, now + 0.18);
    bp.frequency.linearRampToValueAtTime(620, now + 0.42);
    bp.Q.value = 1.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 0.4, 0.48);
  }

  // Eerie slow wet breathing under shroud
  function playWetBreath(pan) {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var dest = createPanner(pan || 0);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(420, now);
    f1.frequency.linearRampToValueAtTime(760, now + 0.55);
    f1.frequency.linearRampToValueAtTime(340, now + 1.35);
    f1.Q.value = 5.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    // Subtle vocal cord rasp
    var rasp = ctx.createOscillator();
    rasp.type = 'sawtooth';
    rasp.frequency.setValueAtTime(92, now);
    rasp.frequency.linearRampToValueAtTime(74, now + 1.3);
    var raspFilter = ctx.createBiquadFilter();
    raspFilter.type = 'bandpass';
    raspFilter.frequency.value = 310;
    raspFilter.Q.value = 4;
    var raspGain = ctx.createGain();
    raspGain.gain.setValueAtTime(0.001, now);
    raspGain.gain.linearRampToValueAtTime(0.045, now + 0.5);
    raspGain.gain.exponentialRampToValueAtTime(0.0005, now + 1.35);

    src.connect(f1);
    f1.connect(g);
    g.connect(dest);

    rasp.connect(raspFilter);
    raspFilter.connect(raspGain);
    raspGain.connect(dest);

    src.start(now, 0, 1.45);
    rasp.start(now);
    rasp.stop(now + 1.4);
  }

  // Heavy hollow cold-storage locker metal bang / creak (stereo panned)
  function playLockerBang(pan) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var dest = createPanner(pan || 0);

    // Low hollow metal thud
    var thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.24);
    var thudG = ctx.createGain();
    thudG.gain.setValueAtTime(0.45, now);
    thudG.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    thud.connect(thudG);
    thudG.connect(dest);
    thud.start(now);
    thud.stop(now + 0.38);

    // Metallic ring partials
    var partials = [285, 512, 875, 1340];
    for (var i = 0; i < partials.length; i++) {
      var o = ctx.createOscillator();
      var og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = partials[i] * (0.97 + Math.random() * 0.06);
      og.gain.setValueAtTime(0.11 / (i + 1), now);
      og.gain.exponentialRampToValueAtTime(0.0008, now + 0.55 - i * 0.08);
      o.connect(og);
      og.connect(dest);
      o.start(now);
      o.stop(now + 0.6);
    }

    // Impact transient noise
    if (noiseBuffer) {
      var n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      var hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 920;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.35, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      n.connect(hp);
      hp.connect(ng);
      ng.connect(dest);
      n.start(now, 0, 0.16);
    }
  }

  // Detuned Javanese Pelog FM Chime
  function playPelogChime(detuned, pan) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var dest = createPanner(pan || 0);
    // Authentic Pelog approximate scale Hz
    var scale = [277, 298, 330, 415, 444, 524];
    var base = scale[Math.floor(Math.random() * scale.length)];
    if (detuned) base *= 0.94 + Math.random() * 0.04;

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modGain = ctx.createGain();
    var env = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(base, now);
    if (detuned) {
      carrier.frequency.linearRampToValueAtTime(base * 0.96, now + 1.6);
    }

    mod.type = 'sine';
    mod.frequency.value = base * 2.76;
    modGain.gain.setValueAtTime(base * 1.15, now);
    modGain.gain.exponentialRampToValueAtTime(12, now + 0.9);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 2.1);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(dest);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.15);
    mod.stop(now + 2.15);
  }

  // Eerie formant whisper
  function playWhisper(pan) {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var dest = createPanner(pan || 0);

    var bursts = [0, 0.24, 0.52];
    for (var i = 0; i < bursts.length; i++) {
      var t = now + bursts[i];
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1150 + i * 240, t);
      f.frequency.linearRampToValueAtTime(1950 - i * 180, t + 0.2);
      f.Q.value = 6.5;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      src.connect(f);
      f.connect(g);
      g.connect(dest);
      src.start(t, Math.random() * 0.6, 0.24);
    }
  }

  // Kamper & Air Bunga sprinkle + soothing shimmer (or sharp banish hiss)
  function playKamperSprinkle(banished) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;

    if (noiseBuffer) {
      var n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = banished ? 1600 : 2200;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(banished ? 0.28 : 0.16, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      n.connect(hp);
      hp.connect(ng);
      ng.connect(masterGain);
      n.start(now, 0, 0.55);
    }

    // Calming harmonic bell
    var notes = banished ? [444, 666, 888] : [330, 495];
    for (var i = 0; i < notes.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = notes[i];
      g.gain.setValueAtTime(0.001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(0.075 / (i + 1), now + i * 0.04 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 1.15);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + i * 0.04);
      o.stop(now + 1.2);
    }
  }

  // Lub-dub heartbeat synced with tension
  function playHeartbeat(intensity) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var amp = 0.14 + Math.max(0, Math.min(1, intensity || 0.5)) * 0.24;

    function beat(offset, freqStart, gainScale) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freqStart, now + offset);
      o.frequency.exponentialRampToValueAtTime(34, now + offset + 0.12);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(amp * gainScale, now + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.16);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.18);
    }

    beat(0, 62, 1.0);
    beat(0.19, 52, 0.72);
  }

  // Victory Banishment Chord (warm resonant pelog fifths)
  function playBanishmentChord() {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var freqs = [220, 330, 440, 524, 660];
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = i < 2 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(freqs[i], now + i * 0.06);
      g.gain.setValueAtTime(0.001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.095 / (1 + i * 0.3), now + i * 0.06 + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 3.2);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + i * 0.06);
      o.stop(now + 3.3);
    }
  }

  // Jumpscare stinger (used sparingly on death / wrong seal)
  function playJumpscareStinger() {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;

    // Sub impact
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(98, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.75);
    subG.gain.setValueAtTime(0.5, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    sub.connect(subG);
    subG.connect(masterGain);
    sub.start(now);
    sub.stop(now + 0.9);

    // Dissonant metallic screech cluster
    var dissonant = [587, 622, 831, 1175, 1661];
    for (var i = 0; i < dissonant.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(dissonant[i], now);
      o.frequency.linearRampToValueAtTime(dissonant[i] * 0.91, now + 0.9);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      o.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 1.0);
    }

    if (noiseBuffer) {
      var n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.45, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      n.connect(ng);
      ng.connect(masterGain);
      n.start(now, 0, 0.7);
    }
  }

  // Safe haptics + iOS visual screen-shake fallback
  function vibrate(pattern, shakeEl, intensity) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}

    if (shakeEl) {
      var cls = intensity === 'lg' ? 'shake-lg' : intensity === 'md' ? 'shake-md' : 'shake-sm';
      shakeEl.classList.remove('shake-sm', 'shake-md', 'shake-lg');
      void shakeEl.offsetWidth;
      shakeEl.classList.add(cls);
      setTimeout(function () {
        shakeEl.classList.remove(cls);
      }, 700);
    }
  }

  global.MorgueAudio = {
    pro: proAudio,
    getAmbientGain: function () { return ambientGain; },
    unlock: unlock,
    setMuted: setMuted,
    getMuted: getMuted,
    setDreadLevel: setDreadLevel,
    pulseNeonBuzz: pulseNeonBuzz,
    triggerDeadSilence: triggerDeadSilence,
    playTrayClink: playTrayClink,
    playGloveSnap: playGloveSnap,
    playThermometerBeep: playThermometerBeep,
    playClothRustle: playClothRustle,
    playWetBreath: playWetBreath,
    playLockerBang: playLockerBang,
    playPelogChime: playPelogChime,
    playWhisper: playWhisper,
    playKamperSprinkle: playKamperSprinkle,
    playHeartbeat: playHeartbeat,
    playBanishmentChord: playBanishmentChord,
    playJumpscareStinger: playJumpscareStinger,
    vibrate: vibrate
  };
})(window);
