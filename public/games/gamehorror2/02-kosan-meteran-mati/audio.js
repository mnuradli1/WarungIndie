/* KOSAN 02:00: METERAN MATI — Pure Procedural Web Audio Engine */
(function () {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var masterFilter = null;
  var compressor = null;
  var noiseBuffer = null;
  var pinkBuffer = null;

  var ambRunning = false;
  var droneOsc1 = null;
  var droneOsc2 = null;
  var droneGain = null;
  var rainSrc = null;
  var rainGain = null;
  var ambienceGain = null;

  var cricketsSilent = false;
  var cricketTimer = null;
  var tensionLevel = 0;
  var shakeCallback = null;
  var MUTE_KEY = 'kosan02_muted_v1';
  var muted = false;
  var pausedState = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch (e) {}

  function applyMasterGain() {
    if (!ctx || !masterGain) return;
    var now = ctx.currentTime;
    var target = (muted || pausedState) ? 0.0001 : 0.85;
    masterGain.gain.setTargetAtTime(target, now, 0.06);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function createNoiseBuffers(audioCtx) {
    var sr = audioCtx.sampleRate;
    var len = sr * 2;
    var wBuf = audioCtx.createBuffer(1, len, sr);
    var pBuf = audioCtx.createBuffer(1, len, sr);
    var wData = wBuf.getChannelData(0);
    var pData = pBuf.getChannelData(0);

    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      wData[i] = white;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
      b6 = white * 0.115926;
    }
    noiseBuffer = wBuf;
    pinkBuffer = pBuf;
  }

  function makePanner(pan) {
    var p = clamp(pan || 0, -1, 1);
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = p;
      return sp;
    }
    var g = ctx.createGain();
    return g;
  }

  function connectOut(node, pan) {
    if (!ctx || !masterFilter) return;
    if (typeof pan === 'number' && Math.abs(pan) > 0.01) {
      var p = makePanner(pan);
      node.connect(p);
      p.connect(masterFilter);
    } else {
      node.connect(masterFilter);
    }
  }

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return true;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();
    createNoiseBuffers(ctx);

    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.15;

    masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 16000;
    masterFilter.Q.value = 0.7;

    masterGain = ctx.createGain();
    masterGain.gain.value = (muted || pausedState) ? 0.0001 : 0.85;

    masterFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    ambienceGain = ctx.createGain();
    ambienceGain.gain.value = 1.0;
    ambienceGain.connect(masterFilter);

    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return true;
  }

  function scheduleCricket() {
    if (!ambRunning || !ctx) return;
    var delay = 850 + Math.random() * 1400;
    cricketTimer = setTimeout(function () {
      if (ambRunning && !cricketsSilent && ctx && ctx.state === 'running') {
        playCricketChirp();
      }
      scheduleCricket();
    }, delay);
  }

  function playCricketChirp() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var pulses = 3 + Math.floor(Math.random() * 2);
    var pan = (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.45);
    var freq = 4250 + Math.random() * 320;

    for (var i = 0; i < pulses; i++) {
      var t = now + i * 0.068;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.015, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(g);
      connectOut(g, pan);
      osc.start(t);
      osc.stop(t + 0.055);
    }
  }

  function startAmbience() {
    if (!init() || ambRunning) return;
    ambRunning = true;
    var now = ctx.currentTime;

    // Sub-bass dread drone (44Hz & 44.75Hz beating)
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.035, now);

    var droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 115;

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sine';
    droneOsc1.frequency.value = 44;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = 44.75;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(ambienceGain || masterFilter);

    droneOsc1.start(now);
    droneOsc2.start(now);

    // Night rain on tin roof (filtered pink noise)
    rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuffer;
    rainSrc.loop = true;

    var rainBand = ctx.createBiquadFilter();
    rainBand.type = 'bandpass';
    rainBand.frequency.value = 1050;
    rainBand.Q.value = 0.55;

    rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.065, now);

    rainSrc.connect(rainBand);
    rainBand.connect(rainGain);
    rainGain.connect(ambienceGain || masterFilter);
    rainSrc.start(now);

    scheduleCricket();
  }

  function stopAmbience() {
    ambRunning = false;
    if (cricketTimer) {
      clearTimeout(cricketTimer);
      cricketTimer = null;
    }
    try {
      if (droneOsc1) droneOsc1.stop();
      if (droneOsc2) droneOsc2.stop();
      if (rainSrc) rainSrc.stop();
    } catch (e) {}
    droneOsc1 = null;
    droneOsc2 = null;
    rainSrc = null;
  }

  function setCricketsSilent(silent) {
    cricketsSilent = !!silent;
    if (ctx && rainGain) {
      var now = ctx.currentTime;
      rainGain.gain.setTargetAtTime(silent ? 0.032 : 0.065, now, 0.25);
    }
  }

  function setTension(t) {
    tensionLevel = clamp(t, 0, 1);
    if (!ctx || !droneGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.035 + tensionLevel * 0.145, now, 0.2);
  }

  function setMuffled(muffled) {
    if (!ctx || !masterFilter) return;
    var now = ctx.currentTime;
    masterFilter.frequency.setTargetAtTime(muffled ? 480 : 16000, now, 0.12);
  }

  function setPaused(paused) {
    pausedState = !!paused;
    applyMasterGain();
  }

  function setMuted(isM) {
    muted = !!isM;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch (e) {}
    applyMasterGain();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  // Iconic Indonesian Prepaid Meter Beep ("TIT... TIT...")
  function playMeterBeep(pan, critical) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var g = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(critical ? 3050 : 2920, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(critical ? 6100 : 5840, now);

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3000;
    filter.Q.value = 3.2;

    var dur = critical ? 0.085 : 0.11;
    var vol = critical ? 0.14 : 0.095;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.005);
    g.gain.setValueAtTime(vol, now + dur - 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    connectOut(g, pan);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
  }

  function playMeterKeypad(completed) {
    if (!ctx) return;
    var now = ctx.currentTime;
    if (!completed) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1450 + Math.random() * 140, now);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(g);
      connectOut(g, 0);
      osc.start(now);
      osc.stop(now + 0.06);
      return;
    }
    // Success double chirp + electrical relay clack
    var freqs = [1560, 2080];
    for (var i = 0; i < freqs.length; i++) {
      var t = now + i * 0.09;
      var o = ctx.createOscillator();
      var gn = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freqs[i], t);
      gn.gain.setValueAtTime(0.11, t);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(gn);
      connectOut(gn, 0);
      o.start(t);
      o.stop(t + 0.12);
    }
  }

  function playPowerOut() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.85);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(70, now + 0.85);

    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc.connect(lp);
    lp.connect(g);
    connectOut(g, 0);
    osc.start(now);
    osc.stop(now + 0.95);
    haptic([80, 40, 120], 'hard');
  }

  // Bathroom faucet drip ("pluk...")
  function playWaterDrip(pan, distFactor) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var att = clamp(distFactor || 0.7, 0.15, 1);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();

    var base = 540 + Math.random() * 140;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 2.35, now + 0.055);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11 * att, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(g);
    connectOut(g, pan);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  // Wooden door knock (stereo panned)
  function playDoorKnock(pan, heavy) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var body = ctx.createOscillator();
    var bodyG = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(heavy ? 125 : 148, now);
    body.frequency.exponentialRampToValueAtTime(52, now + 0.09);

    bodyG.gain.setValueAtTime(heavy ? 0.36 : 0.25, now);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    body.connect(bodyG);
    connectOut(bodyG, pan);
    body.start(now);
    body.stop(now + 0.13);

    var nSrc = ctx.createBufferSource();
    nSrc.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = heavy ? 520 : 720;
    bp.Q.value = 3.5;

    var nG = ctx.createGain();
    nG.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
    nG.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    nSrc.connect(bp);
    bp.connect(nG);
    connectOut(nG, pan);
    nSrc.start(now);
    nSrc.stop(now + 0.075);

    if (heavy) haptic(45, 'mild');
  }

  // Footsteps (player vs heavy wet entity step)
  function playFootstep(pan, isEntity, distFactor) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var att = clamp(distFactor == null ? 0.8 : distFactor, 0.12, 1);

    if (isEntity) {
      var thump = ctx.createOscillator();
      var tG = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(86, now);
      thump.frequency.exponentialRampToValueAtTime(34, now + 0.11);
      tG.gain.setValueAtTime(0.28 * att, now);
      tG.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      thump.connect(tG);
      connectOut(tG, pan);
      thump.start(now);
      thump.stop(now + 0.14);

      // Wet barefoot slap
      var slap = ctx.createBufferSource();
      slap.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 2.0;
      var sG = ctx.createGain();
      sG.gain.setValueAtTime(0.1 * att, now);
      sG.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      slap.connect(bp);
      bp.connect(sG);
      connectOut(sG, pan);
      slap.start(now);
      slap.stop(now + 0.06);
    } else {
      var step = ctx.createBufferSource();
      step.buffer = pinkBuffer;
      var lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 340 + Math.random() * 80;
      lp.Q.value = 1.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.08 * att, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      step.connect(lp);
      lp.connect(g);
      connectOut(g, 0);
      step.start(now);
      step.stop(now + 0.06);
    }
  }

  // Lub-dub heartbeat synced with fear
  function playHeartbeat(intensity) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var vol = clamp(intensity || 0.5, 0.15, 1) * 0.28;

    function beat(offset, f1, f2, gainScale) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f1, now + offset);
      o.frequency.exponentialRampToValueAtTime(f2, now + offset + 0.095);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(vol * gainScale, now + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.13);
      o.connect(g);
      connectOut(g, 0);
      o.start(now + offset);
      o.stop(now + offset + 0.14);
    }

    beat(0, 66, 38, 1.0);
    beat(0.17, 56, 33, 0.72);
    if (intensity > 0.72) haptic(22, null);
  }

  // Detuned Javanese Pelog FM Gamelan note
  function playGamelanWarning(pan) {
    if (!ctx) return;
    var now = ctx.currentTime;
    // Pelog-inspired detuned pitch set
    var notes = [293.66, 319.5, 436.0, 520.0];
    var f = notes[Math.floor(Math.random() * notes.length)] * (0.985 + Math.random() * 0.03);

    var car = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modGain = ctx.createGain();
    var outG = ctx.createGain();

    car.type = 'sine';
    car.frequency.setValueAtTime(f, now);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(f * 2.756, now); // Inharmonic bronze ratio
    modGain.gain.setValueAtTime(f * 1.4, now);
    modGain.gain.exponentialRampToValueAtTime(12, now + 2.2);

    outG.gain.setValueAtTime(0.0001, now);
    outG.gain.linearRampToValueAtTime(0.11, now + 0.018);
    outG.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);

    mod.connect(modGain);
    modGain.connect(car.frequency);
    car.connect(outG);
    connectOut(outG, pan);

    car.start(now);
    mod.start(now);
    car.stop(now + 2.8);
    mod.stop(now + 2.8);
  }

  // Eerie airy breath / whisper for peripheral shadows
  function playWhisper(pan) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1300, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.25);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.6);
    bp.Q.value = 5.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    src.connect(bp);
    bp.connect(g);
    connectOut(g, pan);
    src.start(now);
    src.stop(now + 0.68);
  }

  function playFlashlightClick(on) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = on ? 2200 : 1500;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    src.connect(hp);
    hp.connect(g);
    connectOut(g, 0);
    src.start(now);
    src.stop(now + 0.032);
  }

  function playInteract(type) {
    if (!ctx) return;
    var now = ctx.currentTime;
    if (type === 'lock') {
      // Metallic bolt clack
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(420, now);
      o.frequency.exponentialRampToValueAtTime(180, now + 0.07);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      o.connect(g);
      connectOut(g, 0);
      o.start(now);
      o.stop(now + 0.085);
    } else if (type === 'curtain' || type === 'paper') {
      var src = ctx.createBufferSource();
      src.buffer = pinkBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = type === 'paper' ? 1900 : 850;
      bp.Q.value = 1.2;
      var gn = ctx.createGain();
      gn.gain.setValueAtTime(0.0001, now);
      gn.gain.linearRampToValueAtTime(0.14, now + 0.07);
      gn.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      src.connect(bp);
      bp.connect(gn);
      connectOut(gn, 0);
      src.start(now);
      src.stop(now + 0.3);
    } else {
      // Faucet squeak-turn
      var osc = ctx.createOscillator();
      var fg = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(510, now + 0.11);
      fg.gain.setValueAtTime(0.08, now);
      fg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(fg);
      connectOut(fg, 0);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  }

  function playBreathGasp() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = pinkBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(650, now);
    bp.frequency.exponentialRampToValueAtTime(1450, now + 0.18);
    bp.Q.value = 2.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    src.connect(bp);
    bp.connect(g);
    connectOut(g, 0);
    src.start(now);
    src.stop(now + 0.4);
    haptic([40, 30, 40], 'mild');
  }

  // Jarring horror stinger (used sparingly on chase trigger or jumpscare)
  function playStinger(lethal) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var dur = lethal ? 1.15 : 0.65;
    var freqs = lethal ? [196, 207.6, 554.4, 784] : [233, 246.9, 622];

    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = i % 2 === 0 ? 'sawtooth' : 'square';
      o.frequency.setValueAtTime(freqs[i], now);
      o.frequency.exponentialRampToValueAtTime(freqs[i] * 0.86, now + dur);

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1200;
      bp.Q.value = 0.8;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(lethal ? 0.14 : 0.095, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      o.connect(bp);
      bp.connect(g);
      connectOut(g, (i % 2 === 0 ? -0.35 : 0.35));
      o.start(now);
      o.stop(now + dur + 0.04);
    }

    // Sub impact drop
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.55);
    subG.gain.setValueAtTime(lethal ? 0.42 : 0.28, now);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    sub.connect(subG);
    connectOut(subG, 0);
    sub.start(now);
    sub.stop(now + 0.65);

    haptic(lethal ? [120, 40, 160, 40, 220] : [70, 30, 90], 'hard');
  }

  // Distant Indonesian night dog howl ("lolongan anjing") via dual sweeping vocal formants
  function playDogHowl(pan) {
    if (!ctx) return;
    var now = ctx.currentTime;
    var dur = 2.45;
    var pitchScale = 0.92 + Math.random() * 0.16;

    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280 * pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(515 * pitchScale, now + 0.55);
    osc.frequency.exponentialRampToValueAtTime(465 * pitchScale, now + 1.55);
    osc.frequency.exponentialRampToValueAtTime(240 * pitchScale, now + dur);

    // Subtle vocal vibrato
    var vib = ctx.createOscillator();
    var vibG = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.value = 5.2;
    vibG.gain.value = 9;
    vib.connect(vibG);
    vibG.connect(osc.frequency);

    // Sweeping formant bandpass filters (hollow canine "awooo")
    var f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(620, now);
    f1.frequency.linearRampToValueAtTime(840, now + 0.6);
    f1.frequency.linearRampToValueAtTime(520, now + dur);
    f1.Q.value = 4.8;

    var f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1350, now);
    f2.frequency.linearRampToValueAtTime(1620, now + 0.6);
    f2.frequency.linearRampToValueAtTime(1050, now + dur);
    f2.Q.value = 5.5;

    var distLP = ctx.createBiquadFilter();
    distLP.type = 'lowpass';
    distLP.frequency.value = 1750;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.42);
    g.gain.setValueAtTime(0.075, now + 1.4);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(distLP);
    f2.connect(distLP);
    distLP.connect(g);
    connectOut(g, pan != null ? pan : (Math.random() > 0.5 ? 0.65 : -0.65));

    osc.start(now);
    vib.start(now);
    osc.stop(now + dur + 0.05);
    vib.stop(now + dur + 0.05);
  }

  // Distant rainstorm thunder rumble
  function playThunder(pan) {
    if (!ctx || !pinkBuffer) return;
    var now = ctx.currentTime;
    var dur = 3.3;

    var src = ctx.createBufferSource();
    src.buffer = pinkBuffer;
    src.loop = true;

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, now);
    lp.frequency.exponentialRampToValueAtTime(88, now + 1.1);
    lp.frequency.linearRampToValueAtTime(135, now + 1.65);
    lp.frequency.exponentialRampToValueAtTime(48, now + dur);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.14);
    g.gain.linearRampToValueAtTime(0.11, now + 0.95);
    g.gain.linearRampToValueAtTime(0.2, now + 1.48);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(lp);
    lp.connect(g);
    connectOut(g, pan || 0);
    src.start(now);
    src.stop(now + dur + 0.08);

    haptic([35, 60, 45], 'mild');
  }

  // Eerie soft window whisper + hollow Kuntilanak giggle ("hi... hi... hi...")
  function playWindowGiggle(pan, intense) {
    if (!ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var p = pan != null ? pan : -0.75;
    var pulses = intense ? 4 : 3;

    // Airy cold window whisper bed
    var wSrc = ctx.createBufferSource();
    wSrc.buffer = noiseBuffer;
    var wBp = ctx.createBiquadFilter();
    wBp.type = 'bandpass';
    wBp.frequency.setValueAtTime(1650, now);
    wBp.frequency.exponentialRampToValueAtTime(2550, now + 0.45);
    wBp.frequency.exponentialRampToValueAtTime(1100, now + 1.15);
    wBp.Q.value = 5.2;

    var wG = ctx.createGain();
    wG.gain.setValueAtTime(0.0001, now);
    wG.gain.linearRampToValueAtTime(intense ? 0.095 : 0.06, now + 0.18);
    wG.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    wSrc.connect(wBp);
    wBp.connect(wG);
    connectOut(wG, p);
    wSrc.start(now);
    wSrc.stop(now + 1.3);

    // Ghostly hollow descending giggle syllables
    for (var i = 0; i < pulses; i++) {
      var t = now + 0.14 + i * (intense ? 0.19 : 0.24);
      var fStart = (930 - i * 52) * (0.97 + Math.random() * 0.06);

      var o = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var bp = ctx.createBiquadFilter();
      var gn = ctx.createGain();

      o.type = 'sine';
      o.frequency.setValueAtTime(fStart, t);
      o.frequency.exponentialRampToValueAtTime(fStart * 0.74, t + 0.16);

      o2.type = 'triangle';
      o2.frequency.setValueAtTime(fStart * 1.51, t);
      o2.frequency.exponentialRampToValueAtTime(fStart * 1.12, t + 0.16);

      bp.type = 'bandpass';
      bp.frequency.value = 1750;
      bp.Q.value = 3.2;

      var peak = intense ? 0.068 : 0.042;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(peak, t + 0.025);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

      o.connect(bp);
      o2.connect(bp);
      bp.connect(gn);
      connectOut(gn, p);

      o.start(t);
      o2.start(t);
      o.stop(t + 0.2);
      o2.stop(t + 0.2);
    }
  }

  function playDawnRelief() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var chord = [261.63, 329.63, 392.0, 523.25];
    for (var i = 0; i < chord.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(chord[i], now + i * 0.18);
      g.gain.setValueAtTime(0.0001, now + i * 0.18);
      g.gain.linearRampToValueAtTime(0.06, now + i * 0.18 + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      o.connect(g);
      connectOut(g, (i - 1.5) * 0.2);
      o.start(now + i * 0.18);
      o.stop(now + 3.3);
    }
  }

  function haptic(pattern, shakeLevel) {
    try {
      if (navigator.vibrate && pattern) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
    if (shakeLevel && typeof shakeCallback === 'function') {
      shakeCallback(shakeLevel);
    }
  }

  function setShakeHandler(fn) {
    shakeCallback = fn;
  }

  window.KosanAudio = {
    init: init,
    startAmbience: startAmbience,
    stopAmbience: stopAmbience,
    setCricketsSilent: setCricketsSilent,
    setTension: setTension,
    setMuffled: setMuffled,
    setPaused: setPaused,
    setMuted: setMuted,
    toggleMute: toggleMute,
    isMuted: isMuted,
    playMeterBeep: playMeterBeep,
    playMeterKeypad: playMeterKeypad,
    playPowerOut: playPowerOut,
    playWaterDrip: playWaterDrip,
    playDoorKnock: playDoorKnock,
    playFootstep: playFootstep,
    playHeartbeat: playHeartbeat,
    playGamelanWarning: playGamelanWarning,
    playWhisper: playWhisper,
    playFlashlightClick: playFlashlightClick,
    playInteract: playInteract,
    playBreathGasp: playBreathGasp,
    playStinger: playStinger,
    playDogHowl: playDogHowl,
    playThunder: playThunder,
    playWindowGiggle: playWindowGiggle,
    playDawnRelief: playDawnRelief,
    haptic: haptic,
    setShakeHandler: setShakeHandler,
    getContext: function () { return ctx; },
    getMasterGain: function () { return masterGain; },
    getAmbienceGain: function () { return ambienceGain; }
  };
})();
