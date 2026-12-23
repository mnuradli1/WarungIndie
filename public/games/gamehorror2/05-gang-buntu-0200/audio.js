/* GANG BUNTU 02:00 — Procedural Web Audio Engine (Zero External Files) */
(function () {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var ambienceGain = null;
  var noiseBuffer = null;
  var proAudio = window.HorrorAudioPro ? window.HorrorAudioPro.create('alley') : null;
  var vacuumUntil = 0;
  var MUTE_KEY = 'gang_buntu_0200_mute';
  var initialized = false;
  var muted = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch (e) {}

  // Continuous ambience nodes
  var droneOsc1 = null;
  var droneOsc2 = null;
  var droneGain = null;
  var rainSource = null;
  var rainGain = null;

  // Schedulers
  var cricketTimer = null;
  var cricketsSilent = false;
  var tension = 0.15;

  // Pelog-like eerie Javanese scale (slightly detuned for horror)
  var PELOG_NOTES = [293.66, 316.5, 349.23, 438.0, 469.5, 551.0, 587.33];

  function createNoiseBuffer(audioCtx) {
    var sr = audioCtx.sampleRate;
    var len = Math.floor(sr * 2.0);
    var buf = audioCtx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function makePanner(panVal) {
    if (ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, panVal || 0));
      return p;
    }
    var g = ctx.createGain();
    g.gain.value = 1;
    return g;
  }

  function init() {
    if (initialized) {
      resume();
      return true;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      ctx = new AudioCtx();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.18;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.85;

      ambienceGain = ctx.createGain();
      ambienceGain.gain.value = 1.0;

      ambienceGain.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      noiseBuffer = createNoiseBuffer(ctx);
      if (!proAudio && window.HorrorAudioPro) {
        proAudio = window.HorrorAudioPro.create('alley');
      }
      if (proAudio) {
        proAudio.ensure(ctx, compressor);
        proAudio.setMuted(muted);
        proAudio.setInfrasound(tension);
      }
      initialized = true;
      startAmbience();
      return true;
    } catch (e) {
      return false;
    }
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    if (proAudio && ctx) {
      proAudio.ensure(ctx, compressor);
      proAudio.setMuted(muted);
    }
  }

  function startAmbience() {
    if (!ctx || droneOsc1) return;
    var now = ctx.currentTime;

    // 1. Sub-bass dread drone (43 Hz + 45.3 Hz beating)
    var droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 125;

    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, now);
    droneGain.gain.linearRampToValueAtTime(0.14, now + 2.0);

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sine';
    droneOsc1.frequency.value = 43.0;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = 45.3;

    var osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.4;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(osc2Gain);
    osc2Gain.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(ambienceGain || compressor);

    droneOsc1.start(now);
    droneOsc2.start(now);

    // 2. Distant rain on tin roof & night alley wind
    rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    var rainBP = ctx.createBiquadFilter();
    rainBP.type = 'bandpass';
    rainBP.frequency.value = 1050;
    rainBP.Q.value = 0.55;

    var rainLP = ctx.createBiquadFilter();
    rainLP.type = 'lowpass';
    rainLP.frequency.value = 2600;

    rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.001, now);
    rainGain.gain.linearRampToValueAtTime(0.065, now + 1.8);

    rainSource.connect(rainBP);
    rainBP.connect(rainLP);
    rainLP.connect(rainGain);
    rainGain.connect(ambienceGain || compressor);
    rainSource.start(now);

    // 3. Night crickets loop
    scheduleCricket();
  }

  function scheduleCricket() {
    if (cricketTimer) clearTimeout(cricketTimer);
    var delay = 1400 + Math.random() * 2300;
    cricketTimer = setTimeout(function () {
      if (ctx && ctx.state === 'running' && !cricketsSilent && !muted && performance.now() >= vacuumUntil) {
        playCricketBurst();
      }
      scheduleCricket();
    }, delay);
  }

  function playCricketBurst() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var pan = (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.45);
    var panner = makePanner(pan);
    panner.connect(compressor);

    var pulses = 3 + Math.floor(Math.random() * 3);
    var baseFreq = 4050 + Math.random() * 380;

    for (var i = 0; i < pulses; i++) {
      var t = now + i * 0.085;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.linearRampToValueAtTime(baseFreq + 90, t + 0.045);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.018, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

      osc.connect(g);
      g.connect(panner);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  function setCricketsSilent(silent) {
    cricketsSilent = !!silent;
  }

  function setTension(val) {
    tension = Math.max(0, Math.min(1, val));
    if (proAudio) {
      proAudio.setInfrasound(tension);
    }
    if (!ctx || !droneGain || !rainGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.11 + tension * 0.22, now, 0.35);
    rainGain.gain.setTargetAtTime(0.068 - tension * 0.025, now, 0.4);
  }

  function setDawnAmbience(active) {
    if (proAudio) {
      proAudio.setInfrasound(active ? 0 : tension);
    }
    if (!ctx || !droneGain || !rainGain) return;
    var now = ctx.currentTime;
    if (active) {
      setCricketsSilent(true);
      droneGain.gain.setTargetAtTime(0.02, now, 0.6);
      rainGain.gain.setTargetAtTime(0.025, now, 0.6);
    } else {
      droneGain.gain.setTargetAtTime(0.13, now, 0.4);
      rainGain.gain.setTargetAtTime(0.065, now, 0.4);
    }
  }

  function playStep(wet) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;

    // Soft heel thud on wet alley concrete
    var thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(105 + Math.random() * 18, now);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.075);

    var tg = ctx.createGain();
    tg.gain.setValueAtTime(0.16, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    thud.connect(tg);
    tg.connect(compressor);
    thud.start(now);
    thud.stop(now + 0.09);

    // Wet grit/puddle splash
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = wet ? 1750 + Math.random() * 450 : 1200 + Math.random() * 300;
    bp.Q.value = 1.6;

    var ng = ctx.createGain();
    ng.gain.setValueAtTime(wet ? 0.095 : 0.06, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    src.connect(bp);
    bp.connect(ng);
    ng.connect(compressor);
    src.start(now, Math.random() * 1.5, 0.09);
  }

  function playDragStep(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var panner = makePanner(pan || 0);
    panner.connect(compressor);

    // Heavy wet dragging scrape right behind player
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.linearRampToValueAtTime(380, now + 0.34);
    bp.Q.value = 2.4;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    src.connect(bp);
    bp.connect(g);
    g.connect(panner);
    src.start(now, Math.random() * 1.2, 0.4);

    // Dull heavy foot drop at end of drag
    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(74, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.29);

    var og = ctx.createGain();
    og.gain.setValueAtTime(0.001, now + 0.15);
    og.gain.linearRampToValueAtTime(0.22, now + 0.17);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.31);

    osc.connect(og);
    og.connect(panner);
    osc.start(now + 0.15);
    osc.stop(now + 0.32);
  }

  function playWhisper(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var p = typeof pan === 'number' ? pan : (Math.random() > 0.5 ? 0.8 : -0.8);
    var panner = makePanner(p);
    panner.connect(compressor);

    var dur = 0.85 + Math.random() * 0.45;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(850, now);
    f1.frequency.exponentialRampToValueAtTime(2100, now + dur * 0.55);
    f1.frequency.exponentialRampToValueAtTime(950, now + dur);
    f1.Q.value = 5.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.17, now + 0.14);
    g.gain.linearRampToValueAtTime(0.07, now + dur * 0.5);
    g.gain.linearRampToValueAtTime(0.15, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(f1);
    f1.connect(g);
    g.connect(panner);
    src.start(now, Math.random() * 0.5, dur + 0.05);
  }

  function playTorchClick() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;

    // Crisp phone tap + switch snap
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    src.connect(hp);
    hp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random(), 0.05);

    var osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.03);

    var og = ctx.createGain();
    og.gain.setValueAtTime(0.11, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(og);
    og.connect(compressor);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  function playFlickerBuzz() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 110;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 900;
    bp.Q.value = 3;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(bp);
    bp.connect(g);
    g.connect(compressor);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playTurnWhoosh() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(320, now);
    lp.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    lp.frequency.exponentialRampToValueAtTime(280, now + 0.28);
    lp.Q.value = 1.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.29);

    src.connect(lp);
    lp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random() * 1.2, 0.3);
  }

  function playPelogNote(pan, volume) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var freq = PELOG_NOTES[Math.floor(Math.random() * PELOG_NOTES.length)];
    // Slight ghostly detune
    freq *= (0.988 + Math.random() * 0.024);

    var panner = makePanner(pan || 0);
    panner.connect(compressor);

    // Metallic bronze FM synthesis (saron/gender gamelan feel)
    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modGain = ctx.createGain();
    var outGain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, now);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.756, now);

    modGain.gain.setValueAtTime(freq * 1.8, now);
    modGain.gain.exponentialRampToValueAtTime(12, now + 1.5);

    var vol = Math.max(0.04, Math.min(0.28, volume || 0.16));
    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.linearRampToValueAtTime(vol, now + 0.015);
    outGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

    // Muffled wooden-door filter
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1850;

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(lp);
    lp.connect(outGain);
    outGain.connect(panner);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.7);
    mod.stop(now + 2.7);
  }

  function playHeartbeat(intensity) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var vol = 0.12 + (intensity || 0.5) * 0.2;

    function beat(offset, peakFreq, gainAmt) {
      var t = now + offset;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(peakFreq, t);
      osc.frequency.exponentialRampToValueAtTime(32, t + 0.13);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gainAmt, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(g);
      g.connect(compressor);
      osc.start(t);
      osc.stop(t + 0.17);
    }

    beat(0, 74, vol);
    beat(0.19, 62, vol * 0.72);
  }

  function playDoorCreak(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var panner = makePanner(pan || 0);
    panner.connect(compressor);

    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(295, now + 0.25);
    osc.frequency.linearRampToValueAtTime(140, now + 0.55);

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 480;
    bp.Q.value = 8;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(bp);
    bp.connect(g);
    g.connect(panner);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  function playClothFlap(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var panner = makePanner(pan || 0);
    panner.connect(compressor);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(360, now);
    bp.frequency.exponentialRampToValueAtTime(190, now + 0.22);
    bp.Q.value = 1.8;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    src.connect(bp);
    bp.connect(g);
    g.connect(panner);
    src.start(now, Math.random() * 1.4, 0.26);
  }

  function playMasonryScrape() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.linearRampToValueAtTime(180, now + 0.85);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    src.connect(lp);
    lp.connect(g);
    g.connect(compressor);
    src.start(now, 0.2, 0.95);
  }

  function playWaterDrip(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var panner = makePanner(pan || 0);
    panner.connect(compressor);

    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680 + Math.random() * 220, now);
    osc.frequency.exponentialRampToValueAtTime(1450, now + 0.055);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(g);
    g.connect(panner);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playAdvanceCue() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.22);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(g);
    g.connect(compressor);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  function playResetStinger() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;

    // 1. Sub-bass slam
    var sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.55);

    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.55, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    sub.connect(sg);
    sg.connect(compressor);
    sub.start(now);
    sub.stop(now + 0.68);

    // 2. Dissonant metallic screech (FM)
    var freqs = [311, 329, 622, 659];
    for (var i = 0; i < freqs.length; i++) {
      var osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freqs[i], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.62, now + 0.72);

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400;
      bp.Q.value = 2.2;

      var og = ctx.createGain();
      og.gain.setValueAtTime(0.11, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

      osc.connect(bp);
      bp.connect(og);
      og.connect(compressor);
      osc.start(now);
      osc.stop(now + 0.78);
    }

    // 3. Static burst
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2200;
    hp.Q.value = 0.8;

    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.32, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    src.connect(hp);
    hp.connect(ng);
    ng.connect(compressor);
    src.start(now, 0, 0.58);
  }

  function playBaksoChime(pan, volume) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var panner = makePanner(pan || 0);
    panner.connect(compressor);

    // Classic Indonesian midnight bakso bowl-and-spoon "ting... ting... ting..."
    var strikes = [0, 0.21, 0.43];
    var vol = Math.max(0.05, Math.min(0.28, volume || 0.18));

    for (var i = 0; i < strikes.length; i++) {
      var t = now + strikes[i];
      var baseF = 2480 + (i === 2 ? 28 : 0) + (Math.random() - 0.5) * 24;

      // Primary ceramic porcelain ring + metallic spoon FM overtone
      var car = ctx.createOscillator();
      var mod = ctx.createOscillator();
      var modG = ctx.createGain();
      var bp = ctx.createBiquadFilter();
      var out = ctx.createGain();

      car.type = 'sine';
      car.frequency.setValueAtTime(baseF, t);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(baseF * 2.13, t);

      modG.gain.setValueAtTime(baseF * 0.65, t);
      modG.gain.exponentialRampToValueAtTime(14, t + 0.16);

      bp.type = 'bandpass';
      bp.frequency.value = baseF;
      bp.Q.value = 6.5;

      var hitVol = vol * (i === 1 ? 0.92 : 1.0);
      out.gain.setValueAtTime(0.0005, t);
      out.gain.linearRampToValueAtTime(hitVol, t + 0.004);
      out.gain.exponentialRampToValueAtTime(0.0005, t + 0.42);

      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(bp);
      bp.connect(out);
      out.connect(panner);

      car.start(t);
      mod.start(t);
      car.stop(t + 0.44);
      mod.stop(t + 0.44);

      // Subtle high metallic ping partial
      var ping = ctx.createOscillator();
      var pg = ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(baseF * 1.54, t);
      pg.gain.setValueAtTime(hitVol * 0.28, t);
      pg.gain.exponentialRampToValueAtTime(0.0005, t + 0.14);
      ping.connect(pg);
      pg.connect(panner);
      ping.start(t);
      ping.stop(t + 0.16);
    }
  }

  function playDogHowl(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var p = typeof pan === 'number' ? pan : (Math.random() > 0.5 ? 0.65 : -0.65);
    var panner = makePanner(p);
    panner.connect(compressor);

    var dur = 2.5 + Math.random() * 0.7;
    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(610, now + 0.65);
    osc.frequency.linearRampToValueAtTime(565, now + dur * 0.68);
    osc.frequency.exponentialRampToValueAtTime(310, now + dur);

    // Subtle vocal vibrato
    var lfo = ctx.createOscillator();
    var lfoG = ctx.createGain();
    lfo.frequency.value = 5.4;
    lfoG.gain.value = 11;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);

    // Distant rooftop muffling + howl formant
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(580, now);
    bp.frequency.linearRampToValueAtTime(760, now + 0.8);
    bp.frequency.linearRampToValueAtTime(480, now + dur);
    bp.Q.value = 3.6;

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1350;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.55);
    g.gain.linearRampToValueAtTime(0.055, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(bp);
    bp.connect(lp);
    lp.connect(g);
    g.connect(panner);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }

  function playThunderRumble() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dur = 2.3;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(210, now);
    lp.frequency.exponentialRampToValueAtTime(62, now + dur);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.16);
    g.gain.linearRampToValueAtTime(0.11, now + 0.65);
    g.gain.linearRampToValueAtTime(0.19, now + 1.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(lp);
    lp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random() * 0.5, dur + 0.05);

    var sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(52, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 1.4);

    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.2, now + 0.12);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    sub.connect(sg);
    sg.connect(compressor);
    sub.start(now);
    sub.stop(now + 1.55);
  }

  function playReverseSwell(pan, volume) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dur = 1.38;
    var panner = makePanner(pan || 0);
    panner.connect(compressor);
    var vol = Math.max(0.06, Math.min(0.26, volume || 0.19));

    // 1. Reverse-envelope detuned Pelog FM swell with abrupt tape cut
    var freq = PELOG_NOTES[Math.floor(Math.random() * PELOG_NOTES.length)] * 0.99;
    var car = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var g = ctx.createGain();

    car.type = 'sine';
    car.frequency.setValueAtTime(freq * 0.92, now);
    car.frequency.exponentialRampToValueAtTime(freq * 1.03, now + dur);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.74, now);

    modG.gain.setValueAtTime(14, now);
    modG.gain.exponentialRampToValueAtTime(freq * 2.1, now + dur);

    g.gain.setValueAtTime(0.0008, now);
    g.gain.exponentialRampToValueAtTime(vol, now + dur - 0.02);
    g.gain.linearRampToValueAtTime(0.0005, now + dur);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(g);
    g.connect(panner);

    car.start(now);
    mod.start(now);
    car.stop(now + dur + 0.02);
    mod.stop(now + dur + 0.02);

    // 2. Rising reversed breath whisper sucking inward then cutting dead
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(2250, now + dur);
    bp.Q.value = 5.0;

    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0008, now);
    ng.gain.exponentialRampToValueAtTime(vol * 0.85, now + dur - 0.02);
    ng.gain.linearRampToValueAtTime(0.0005, now + dur);

    src.connect(bp);
    bp.connect(ng);
    ng.connect(panner);
    src.start(now, Math.random() * 0.5, dur + 0.03);
  }

  function playVictoryDawn() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    setDawnAmbience(true);

    // Warm peaceful Subuh chord (C4, G4, D5, E5)
    var notes = [261.63, 392.0, 493.88, 523.25];
    for (var i = 0; i < notes.length; i++) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = notes[i];

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.12);
      g.gain.linearRampToValueAtTime(0.08, now + i * 0.12 + 0.6);
      g.gain.exponentialRampToValueAtTime(0.001, now + 4.0);

      osc.connect(g);
      g.connect(compressor);
      osc.start(now + i * 0.12);
      osc.stop(now + 4.1);
    }
  }

  function toggleMute() {
    muted = !muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch (e) {}
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.05);
    }
    if (proAudio) {
      proAudio.setMuted(muted);
    }
    return muted;
  }

  function playVocalHorror(type, x, y, z, intensity) {
    if (muted || !proAudio) return;
    if (ctx) proAudio.ensure(ctx, compressor);
    proAudio.playVocalHorror(type, x, y, z, intensity);
  }

  function triggerVacuumSilence(durationSec) {
    if (muted || !proAudio) return;
    var dur = durationSec || 1.2;
    vacuumUntil = performance.now() + dur * 1000;
    if (ctx) proAudio.ensure(ctx, compressor);
    proAudio.triggerVacuumSilence(dur, ambienceGain);
  }

  function playFalseCue(kind) {
    if (muted || !proAudio) return;
    if (ctx) proAudio.ensure(ctx, compressor);
    proAudio.playFalseCue(kind || 'step_behind');
  }

  function setInfrasound(level) {
    if (proAudio) proAudio.setInfrasound(level);
  }

  function getPro() {
    if (!proAudio && window.HorrorAudioPro) {
      proAudio = window.HorrorAudioPro.create('alley');
    }
    return proAudio;
  }

  function isMuted() {
    return muted;
  }

  function vibrate(pattern, shakeEl, hard) {
    try {
      if (navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}

    if (shakeEl) {
      var cls = hard ? 'shake-hard' : 'shake-light';
      shakeEl.classList.remove('shake-light', 'shake-hard');
      void shakeEl.offsetWidth;
      shakeEl.classList.add(cls);
      setTimeout(function () {
        shakeEl.classList.remove(cls);
      }, hard ? 480 : 250);
    }
  }

  window.GangAudio = {
    init: init,
    resume: resume,
    setCricketsSilent: setCricketsSilent,
    setTension: setTension,
    setDawnAmbience: setDawnAmbience,
    playStep: playStep,
    playDragStep: playDragStep,
    playWhisper: playWhisper,
    playTorchClick: playTorchClick,
    playFlickerBuzz: playFlickerBuzz,
    playTurnWhoosh: playTurnWhoosh,
    playPelogNote: playPelogNote,
    playBaksoChime: playBaksoChime,
    playDogHowl: playDogHowl,
    playThunderRumble: playThunderRumble,
    playReverseSwell: playReverseSwell,
    playHeartbeat: playHeartbeat,
    playDoorCreak: playDoorCreak,
    playClothFlap: playClothFlap,
    playMasonryScrape: playMasonryScrape,
    playWaterDrip: playWaterDrip,
    playAdvanceCue: playAdvanceCue,
    playResetStinger: playResetStinger,
    playVictoryDawn: playVictoryDawn,
    toggleMute: toggleMute,
    isMuted: isMuted,
    vibrate: vibrate,
    playVocalHorror: playVocalHorror,
    triggerVacuumSilence: triggerVacuumSilence,
    playFalseCue: playFalseCue,
    setInfrasound: setInfrasound,
    getPro: getPro
  };
})();
