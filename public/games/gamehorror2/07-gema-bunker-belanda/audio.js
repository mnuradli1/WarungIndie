/* GEMA: BUNKER BELANDA — Pure Procedural Web Audio Engine */
(function () {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var ambientGain = null;
  var echoInput = null;
  var noiseBuffer = null;

  var droneOsc1 = null;
  var droneOsc2 = null;
  var droneFilter = null;
  var droneGain = null;

  var muted = false;
  var paused = false;
  var ambienceRunning = false;
  var silenceUntil = 0;
  var proAudio = (window.HorrorAudioPro && typeof window.HorrorAudioPro.create === 'function')
    ? window.HorrorAudioPro.create('bunker')
    : null;

  function getContext() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.92;
    masterGain.connect(ctx.destination);

    ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.0001;
    ambientGain.connect(masterGain);

    // Pre-generate 2s white noise buffer (reused across all SFX for potato-phone efficiency)
    var sampleRate = ctx.sampleRate;
    var length = sampleRate * 2;
    noiseBuffer = ctx.createBuffer(1, length, sampleRate);
    var data = noiseBuffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Build 4-tap darkening cave reverb/echo network
    echoInput = ctx.createGain();
    echoInput.gain.value = 1.0;

    var taps = [
      { delay: 0.125, gain: 0.34, freq: 2400, pan: -0.55 },
      { delay: 0.265, gain: 0.24, freq: 1650, pan: 0.6 },
      { delay: 0.435, gain: 0.16, freq: 1100, pan: -0.45 },
      { delay: 0.640, gain: 0.09, freq: 720, pan: 0.4 }
    ];

    for (var t = 0; t < taps.length; t++) {
      var tap = taps[t];
      var dNode = ctx.createDelay(1.0);
      dNode.delayTime.value = tap.delay;

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = tap.freq;

      var gNode = ctx.createGain();
      gNode.gain.value = tap.gain;

      var pNode = createPanner(tap.pan);

      echoInput.connect(dNode);
      dNode.connect(lp);
      lp.connect(gNode);
      gNode.connect(pNode);
      pNode.connect(masterGain);
    }

    return ctx;
  }

  function createPanner(panValue) {
    var clamped = Math.max(-1, Math.min(1, panValue || 0));
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = clamped;
      return p;
    }
    var g = ctx.createGain();
    g.gain.value = 1.0;
    return g;
  }

  function canPlay() {
    if (!ctx || muted || paused) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return true;
  }

  function unlock() {
    var c = getContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(function () {});
    }
    if (proAudio) {
      proAudio.ensure(c, masterGain);
      proAudio.setMuted(muted || paused);
    }
  }

  function updateMasterGain() {
    if (proAudio) {
      proAudio.setMuted(muted || paused);
    }
    if (!ctx || !masterGain) return;
    var now = ctx.currentTime;
    var target = (muted || paused) ? 0.0001 : 0.92;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(target, now, 0.04);
  }

  function setMuted(m) {
    muted = !!m;
    updateMasterGain();
  }

  function isMuted() {
    return muted;
  }

  function setPaused(p) {
    paused = !!p;
    updateMasterGain();
  }

  function startAmbience() {
    var c = getContext();
    if (!c || ambienceRunning) return;
    ambienceRunning = true;

    var now = c.currentTime;

    droneFilter = c.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 105;
    droneFilter.Q.value = 1.8;

    droneGain = c.createGain();
    droneGain.gain.value = 0.24;

    droneOsc1 = c.createOscillator();
    droneOsc1.type = 'sawtooth';
    droneOsc1.frequency.value = 43.5;

    droneOsc2 = c.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = 45.1;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(ambientGain);

    droneOsc1.start(now);
    droneOsc2.start(now);

    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setTargetAtTime(0.85, now, 0.8);
  }

  function stopAmbience() {
    if (!ctx || !ambienceRunning) return;
    ambienceRunning = false;
    var now = ctx.currentTime;
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
    try {
      if (droneOsc1) { droneOsc1.stop(now + 0.6); droneOsc1 = null; }
      if (droneOsc2) { droneOsc2.stop(now + 0.6); droneOsc2 = null; }
    } catch (e) {}
    if (proAudio) proAudio.setInfrasound(0);
  }

  function setDreadLevel(level) {
    if (!ctx || !droneFilter || !droneGain) return;
    var now = ctx.currentTime;
    if (now < silenceUntil) {
      droneGain.gain.setTargetAtTime(0.005, now, 0.08);
      if (proAudio) proAudio.setInfrasound(0);
      return;
    }
    var cl = Math.max(0, Math.min(1, level));
    droneFilter.frequency.setTargetAtTime(88 + cl * 95, now, 0.25);
    droneGain.gain.setTargetAtTime(0.18 + cl * 0.24, now, 0.25);
    if (proAudio) proAudio.setInfrasound(cl);
  }

  function cutSilence(durationSec) {
    if (!ctx) return;
    silenceUntil = ctx.currentTime + (durationSec || 1.2);
    if (droneGain) {
      droneGain.gain.setTargetAtTime(0.003, ctx.currentTime, 0.04);
    }
  }

  // HRTF 3D Bunker Reverb + 3-Formant Vocal Horror + Vacuum Silence + False Cues
  function setInfrasound(level) {
    if (!proAudio) return;
    if (ctx && masterGain) proAudio.ensure(ctx, masterGain);
    proAudio.setInfrasound(Math.max(0, Math.min(1, level || 0)));
  }

  function playVocalHorror(type, x, y, z, intensity) {
    if (!canPlay() || !proAudio) return;
    proAudio.ensure(ctx, masterGain);
    proAudio.playVocalHorror(type, x, y, z, intensity);
  }

  function triggerVacuumSilence(durationSec) {
    if (!canPlay()) return;
    var dur = durationSec || 1.2;
    cutSilence(dur);
    if (proAudio) {
      proAudio.ensure(ctx, masterGain);
      proAudio.triggerVacuumSilence(dur, ambientGain);
    }
  }

  function playFalseCue(kind) {
    if (!canPlay() || !proAudio) return;
    proAudio.ensure(ctx, masterGain);
    proAudio.playFalseCue(kind || 'step_behind');
  }

  // 1. Crisp Sonar Ping + Multi-Tap Cave Echo
  function playSonarPing() {
    if (!canPlay()) return;
    var now = ctx.currentTime;

    // Metallic sonar tone
    var osc = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var g = ctx.createGain();
    var bp = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1190, now);
    osc.frequency.exponentialRampToValueAtTime(1135, now + 0.24);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(2380, now);
    osc2.frequency.exponentialRampToValueAtTime(1780, now + 0.18);

    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 1.4;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);

    osc.connect(bp);
    osc2.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    g.connect(echoInput);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.36);
    osc2.stop(now + 0.36);

    // Subtle acoustic thump
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(135, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    subG.gain.setValueAtTime(0.22, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    sub.connect(subG);
    subG.connect(masterGain);
    sub.start(now);
    sub.stop(now + 0.18);
  }

  // 2. Cavern Water Drip with Stereo Echo
  function playWaterDrip(pan, distNorm) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var vol = Math.max(0.02, (1 - (distNorm || 0)) * 0.16);

    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    var p = createPanner(pan);

    var base = 820 + Math.random() * 480;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.75, now + 0.048);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

    osc.connect(g);
    g.connect(p);
    p.connect(masterGain);
    g.connect(echoInput);

    osc.start(now);
    osc.stop(now + 0.085);
  }

  // 3. Stone Footstep (or Wet Puddle Splash)
  function playFootstep(quiet, wet) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = wet ? (1150 + Math.random() * 450) : (420 + Math.random() * 220);
    f.Q.value = wet ? 1.2 : 2.1;

    var g = ctx.createGain();
    var peak = quiet ? 0.04 : (wet ? 0.24 : 0.14);
    var dur = wet ? 0.15 : 0.085;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    if (wet) g.connect(echoInput);

    src.start(now, Math.random() * 1.2, dur + 0.02);
  }

  // 4. Pebble Throw & Multi-Bounce Clatter Decoy
  function playPebbleThrow() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(900, now);
    f.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
    f.Q.value = 1.6;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.0, 0.13);
  }

  function playPebbleClatter(pan, distNorm) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var scale = Math.max(0.18, 1 - (distNorm || 0) * 0.68);
    var bounces = [
      { t: 0.0, f: 2450, v: 0.26 * scale },
      { t: 0.095, f: 3120, v: 0.19 * scale },
      { t: 0.175, f: 2050, v: 0.11 * scale }
    ];

    for (var i = 0; i < bounces.length; i++) {
      var b = bounces[i];
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var p = createPanner(pan);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(b.f + (Math.random() - 0.5) * 240, now + b.t);
      osc.frequency.exponentialRampToValueAtTime(b.f * 0.52, now + b.t + 0.045);

      g.gain.setValueAtTime(0.0001, now + b.t);
      g.gain.linearRampToValueAtTime(b.v, now + b.t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, now + b.t + 0.055);

      osc.connect(g);
      g.connect(p);
      p.connect(masterGain);
      g.connect(echoInput);

      osc.start(now + b.t);
      osc.stop(now + b.t + 0.065);
    }
  }

  // 5. Blind Predator Raspy Sniffing & Clicking (Stereo-Panned)
  function playPredatorSniff(pan, intensity) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var vol = Math.max(0.05, Math.min(0.45, (intensity || 0.5) * 0.42));
    var p = createPanner(pan);
    p.connect(masterGain);

    // Two sharp raspy inhales
    for (var i = 0; i < 2; i++) {
      var t = now + i * 0.21;
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620 + i * 160, t);
      bp.frequency.linearRampToValueAtTime(1450 + i * 240, t + 0.14);
      bp.Q.value = 3.8;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      src.connect(bp);
      bp.connect(g);
      g.connect(p);
      src.start(t, Math.random() * 1.2, 0.18);
    }

    // Dry predator throat click
    var clickOsc = ctx.createOscillator();
    var clickG = ctx.createGain();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(180, now + 0.44);
    clickOsc.frequency.exponentialRampToValueAtTime(70, now + 0.49);
    clickG.gain.setValueAtTime(vol * 0.35, now + 0.44);
    clickG.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
    clickOsc.connect(clickG);
    clickG.connect(p);
    clickOsc.start(now + 0.44);
    clickOsc.stop(now + 0.52);
  }

  // 6. Predator Concrete Claw-Scrape (Stereo-Panned)
  function playPredatorScrape(pan, intensity) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var vol = Math.max(0.04, Math.min(0.38, (intensity || 0.4) * 0.34));
    var p = createPanner(pan);
    p.connect(masterGain);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1950, now);
    bp.frequency.exponentialRampToValueAtTime(3250, now + 0.24);
    bp.Q.value = 7.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    src.connect(bp);
    bp.connect(g);
    g.connect(p);
    g.connect(echoInput);
    src.start(now, Math.random() * 1.1, 0.3);
  }

  // 7. Predator Alert Snarl (Locked onto Echo!)
  function playPredatorAlert(pan, intensity) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var vol = Math.max(0.12, Math.min(0.45, (intensity || 0.7) * 0.4));
    var p = createPanner(pan);
    p.connect(masterGain);

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var lp = ctx.createBiquadFilter();
    var g = ctx.createGain();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(125, now);
    carrier.frequency.exponentialRampToValueAtTime(62, now + 0.42);

    mod.type = 'sine';
    mod.frequency.value = 34;
    modG.gain.value = 55;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.45);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    mod.connect(modG);
    modG.connect(carrier.frequency);
    carrier.connect(lp);
    lp.connect(g);
    g.connect(p);
    g.connect(echoInput);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 0.5);
    mod.stop(now + 0.5);
  }

  // 8. Lub-Dub Heartbeat
  function playHeartbeat(intensity) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var vol = 0.14 + Math.max(0, Math.min(1, intensity || 0.3)) * 0.34;

    var beats = [
      { t: 0.0, f1: 66, f2: 34, v: vol },
      { t: 0.15, f1: 56, f2: 30, v: vol * 0.72 }
    ];

    for (var i = 0; i < beats.length; i++) {
      var b = beats[i];
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(b.f1, now + b.t);
      osc.frequency.exponentialRampToValueAtTime(b.f2, now + b.t + 0.11);

      g.gain.setValueAtTime(0.001, now + b.t);
      g.gain.linearRampToValueAtTime(b.v, now + b.t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.t + 0.14);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + b.t);
      osc.stop(now + b.t + 0.15);
    }
  }

  // 9. Detuned Javanese Pelog FM Dread Note
  function playPelogDread() {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    // Pelog-like eerie ratios around D#4/E4/G#4
    var notes = [293.66, 316.0, 419.0];
    var freq = notes[Math.floor(Math.random() * notes.length)];

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var g = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, now);
    carrier.frequency.linearRampToValueAtTime(freq * 0.985, now + 2.2);

    mod.type = 'sine';
    mod.frequency.value = freq * 2.41;
    modG.gain.setValueAtTime(95, now);
    modG.gain.exponentialRampToValueAtTime(6, now + 1.8);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 2.3);

    mod.connect(modG);
    modG.connect(carrier.frequency);
    carrier.connect(g);
    g.connect(masterGain);
    g.connect(echoInput);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.4);
    mod.stop(now + 2.4);
  }

  // 10. Rusted Iron Key Pickup
  function playKeyPickup() {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var freqs = [1560, 2090, 2640];
    for (var i = 0; i < freqs.length; i++) {
      var t = now + i * 0.055;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqs[i], t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(g);
      g.connect(masterGain);
      g.connect(echoInput);
      osc.start(t);
      osc.stop(t + 0.35);
    }
  }

  // 11. Heavy Steel Exit Gate Unlock
  function playExitUnlock() {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.65);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    g.connect(echoInput);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  // 12. Capture Scare Stinger (Used ONLY on capture)
  function playScareStinger() {
    if (!canPlay()) return;
    var now = ctx.currentTime;

    var freqs = [440, 466.16, 622.25, 932.33];
    for (var i = 0; i < freqs.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freqs[i], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.74, now + 0.55);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.64);
    }

    // Sub impact slam
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.45);
    subG.gain.setValueAtTime(0.45, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    sub.connect(subG);
    subG.connect(masterGain);
    sub.start(now);
    sub.stop(now + 0.55);
  }

  // 13. Dawn / Night Escape Open-Air Breeze
  function playEscapeBreeze() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, now);
    bp.frequency.linearRampToValueAtTime(640, now + 1.4);
    bp.Q.value = 1.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 2.9);

    // Warm relief chord
    var chord = [261.63, 329.63, 392.0];
    for (var i = 0; i < chord.length; i++) {
      var o = ctx.createOscillator();
      var og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = chord[i];
      og.gain.setValueAtTime(0.0001, now + 0.15);
      og.gain.linearRampToValueAtTime(0.07, now + 0.7);
      og.gain.exponentialRampToValueAtTime(0.0008, now + 2.7);
      o.connect(og);
      og.connect(masterGain);
      o.start(now + 0.15);
      o.stop(now + 2.8);
    }
  }

  // 14. Safe Haptics + Screen-Shake Fallback (for iOS / Desktop)
  function vibrate(pattern, shakeType) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}

    if (shakeType) {
      var shell = document.getElementById('phone-shell');
      if (!shell) return;
      var cls = shakeType === 'heavy' ? 'shake-heavy' : 'shake-light';
      shell.classList.remove('shake-light', 'shake-heavy');
      void shell.offsetWidth;
      shell.classList.add(cls);
    }
  }

  window.BunkerAudio = {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    setPaused: setPaused,
    startAmbience: startAmbience,
    stopAmbience: stopAmbience,
    setDreadLevel: setDreadLevel,
    setInfrasound: setInfrasound,
    cutSilence: cutSilence,
    triggerVacuumSilence: triggerVacuumSilence,
    playVocalHorror: playVocalHorror,
    playFalseCue: playFalseCue,
    getProAudio: function () { return proAudio; },
    playSonarPing: playSonarPing,
    playWaterDrip: playWaterDrip,
    playFootstep: playFootstep,
    playPebbleThrow: playPebbleThrow,
    playPebbleClatter: playPebbleClatter,
    playPredatorSniff: playPredatorSniff,
    playPredatorScrape: playPredatorScrape,
    playPredatorAlert: playPredatorAlert,
    playHeartbeat: playHeartbeat,
    playPelogDread: playPelogDread,
    playKeyPickup: playKeyPickup,
    playExitUnlock: playExitUnlock,
    playScareStinger: playScareStinger,
    playEscapeBreeze: playEscapeBreeze,
    vibrate: vibrate
  };
})();
