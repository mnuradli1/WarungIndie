/* ============================================================================
   GEMA: BUNKER BELANDA 1942 — Physically Modeled Subterranean Acoustic Foley
   - HorrorAudioPro('bunker') HRTF 3D Binaural + Convolver Reverb + 3-Formant Vocal
   - Zero electronic sci-fi beeps: real hand-claps, hollow stone-bang bunker echo,
     flooded puddle drips, rusted Dutch iron door groans, wet shuffling & panting
   ============================================================================ */
(function () {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var masterComp = null;
  var ambientGain = null;
  var echoInput = null;
  var noiseBuffer = null;

  var draftSrc = null;
  var draftGain = null;
  var droneOsc1 = null;
  var droneOsc2 = null;
  var droneFilter = null;
  var droneGain = null;
  var ambStopTimer = null;

  var muted = false;
  var paused = false;
  var ambienceRunning = false;
  var silenceUntil = 0;

  var proAudio = (window.HorrorAudioPro && typeof window.HorrorAudioPro.create === 'function')
    ? window.HorrorAudioPro.create('bunker')
    : null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function getContext() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    masterComp = ctx.createDynamicsCompressor();
    masterComp.threshold.value = -10;
    masterComp.knee.value = 18;
    masterComp.ratio.value = 8;
    masterComp.attack.value = 0.005;
    masterComp.release.value = 0.16;
    masterComp.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0.0001 : 0.92;
    masterGain.connect(masterComp);

    ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.0001;
    ambientGain.connect(masterGain);

    // 2.5s reusable white/pink-ready noise buffer
    var sr = ctx.sampleRate;
    var len = Math.floor(sr * 2.5);
    noiseBuffer = ctx.createBuffer(1, len, sr);
    var data = noiseBuffer.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // 4-tap darkening Dutch concrete tunnel slapback echo network
    echoInput = ctx.createGain();
    echoInput.gain.value = 1.0;

    var taps = [
      { delay: 0.145, gain: 0.36, freq: 1950, pan: -0.58 },
      { delay: 0.310, gain: 0.25, freq: 1350, pan:  0.62 },
      { delay: 0.515, gain: 0.17, freq:  880, pan: -0.46 },
      { delay: 0.760, gain: 0.10, freq:  560, pan:  0.42 }
    ];

    for (var t = 0; t < taps.length; t++) {
      var tap = taps[t];
      var dNode = ctx.createDelay(1.2);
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
    var clamped = clamp(panValue || 0, -1, 1);
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = clamped;
      return p;
    }
    var g = ctx.createGain();
    g.gain.value = 1.0;
    return g;
  }

  function createSpatial(x, y, z) {
    if (proAudio && typeof proAudio.createSpatialNode === 'function') {
      proAudio.ensure(ctx, masterGain);
      var sp = proAudio.createSpatialNode(x || 0, y || 0, z || 0, true);
      if (sp) return sp;
    }
    var p = createPanner(clamp((x || 0) * 0.5, -1, 1));
    p.connect(masterGain);
    return p;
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
    if (proAudio) proAudio.setMuted(muted || paused);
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

  function isMuted() { return muted; }

  function setPaused(p) {
    paused = !!p;
    updateMasterGain();
    if (!ctx) return;
    try {
      if (paused && ctx.state === 'running') {
        ctx.suspend().catch(function () {});
      } else if (!paused && ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
    } catch (e) {}
  }

  function cleanupAmbienceNodes() {
    if (ambStopTimer) {
      clearTimeout(ambStopTimer);
      ambStopTimer = null;
    }
    try {
      if (droneOsc1) { droneOsc1.stop(); droneOsc1.disconnect(); }
    } catch (e) {}
    try {
      if (droneOsc2) { droneOsc2.stop(); droneOsc2.disconnect(); }
    } catch (e) {}
    try {
      if (draftSrc) { draftSrc.stop(); draftSrc.disconnect(); }
    } catch (e) {}
    try {
      if (droneGain) droneGain.disconnect();
      if (draftGain) draftGain.disconnect();
      if (droneFilter) droneFilter.disconnect();
    } catch (e) {}
    droneOsc1 = null;
    droneOsc2 = null;
    draftSrc = null;
    droneGain = null;
    draftGain = null;
    droneFilter = null;
  }

  // 3-Layer Underground Colonial Bunker Ambience (Air-shaft draft + concrete sub-resonance)
  function startAmbience() {
    var c = getContext();
    if (!c) return;
    silenceUntil = 0;
    if (ambienceRunning) return;
    cleanupAmbienceNodes();
    ambienceRunning = true;
    var now = c.currentTime;

    // Layer 1: Hollow tunnel concrete resonance
    droneFilter = c.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 92;
    droneFilter.Q.value = 2.0;

    droneGain = c.createGain();
    droneGain.gain.value = 0.20;

    droneOsc1 = c.createOscillator();
    droneOsc1.type = 'triangle';
    droneOsc1.frequency.value = 41.2;

    droneOsc2 = c.createOscillator();
    droneOsc2.type = 'sawtooth';
    droneOsc2.frequency.value = 42.6;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(ambientGain);

    droneOsc1.start(now);
    droneOsc2.start(now);

    // Layer 2: Damp subterranean ventilation draft
    if (noiseBuffer) {
      draftSrc = c.createBufferSource();
      draftSrc.buffer = noiseBuffer;
      draftSrc.loop = true;

      var bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 215;
      bp.Q.value = 1.9;

      draftGain = c.createGain();
      draftGain.gain.value = 0.055;

      draftSrc.connect(bp);
      bp.connect(draftGain);
      draftGain.connect(ambientGain);
      draftSrc.start(now);
    }

    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setTargetAtTime(0.85, now, 0.7);
  }

  function stopAmbience() {
    silenceUntil = 0;
    if (!ctx || !ambienceRunning) {
      if (proAudio) proAudio.setInfrasound(0);
      return;
    }
    ambienceRunning = false;
    var now = ctx.currentTime;
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(0.0001, now, 0.06);
    }
    var oldO1 = droneOsc1, oldO2 = droneOsc2, oldDr = draftSrc;
    var oldDG = droneGain, oldDraftG = draftGain, oldDF = droneFilter;
    droneOsc1 = null; droneOsc2 = null; draftSrc = null;
    droneGain = null; draftGain = null; droneFilter = null;

    if (ambStopTimer) clearTimeout(ambStopTimer);
    ambStopTimer = setTimeout(function () {
      ambStopTimer = null;
      try { if (oldO1) { oldO1.stop(); oldO1.disconnect(); } } catch (e) {}
      try { if (oldO2) { oldO2.stop(); oldO2.disconnect(); } } catch (e) {}
      try { if (oldDr) { oldDr.stop(); oldDr.disconnect(); } } catch (e) {}
      try { if (oldDG) oldDG.disconnect(); } catch (e) {}
      try { if (oldDraftG) oldDraftG.disconnect(); } catch (e) {}
      try { if (oldDF) oldDF.disconnect(); } catch (e) {}
    }, 180);
    if (proAudio) proAudio.setInfrasound(0);
  }

  function setDreadLevel(level) {
    if (!ctx || !droneFilter || !droneGain) return;
    var now = ctx.currentTime;
    if (now < silenceUntil) {
      droneGain.gain.setTargetAtTime(0.002, now, 0.03);
      if (draftGain) draftGain.gain.setTargetAtTime(0.001, now, 0.03);
      if (proAudio) proAudio.setInfrasound(0);
      return;
    }
    var cl = clamp(level || 0, 0, 1);
    droneFilter.frequency.setTargetAtTime(78 + cl * 85, now, 0.22);
    droneGain.gain.setTargetAtTime(0.15 + cl * 0.22, now, 0.22);
    if (draftGain) draftGain.gain.setTargetAtTime(0.052 + cl * 0.038, now, 0.28);
    if (proAudio) proAudio.setInfrasound(cl);
  }

  function cutSilence(durationSec) {
    if (!ctx) return;
    silenceUntil = ctx.currentTime + (durationSec || 0.45);
    if (droneGain) droneGain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.02);
    if (draftGain) draftGain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.02);
  }

  function triggerVacuumSilence(durationSec) {
    if (!canPlay()) return;
    var dur = durationSec || 1.0;
    cutSilence(dur);
    if (proAudio) {
      proAudio.ensure(ctx, masterGain);
      proAudio.triggerVacuumSilence(dur, ambientGain);
    }
  }

  function playVocalHorror(type, x, y, z, intensity) {
    if (!canPlay() || !proAudio) return;
    proAudio.ensure(ctx, masterGain);
    proAudio.playVocalHorror(type, x, y, z, intensity);
  }

  function playFalseCue(kind) {
    if (!canPlay() || !proAudio) return;
    proAudio.ensure(ctx, masterGain);
    proAudio.playFalseCue(kind || 'step_behind');
  }

  // 1. QUIET HAND-CLAP (Organic fleshy palm slap + subtle damp tunnel reflection)
  function playClapQuiet(cupped) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    // Two micro-layered palm bursts 9ms apart for authentic hand clap transient
    var bursts = [
      { t: 0.000, f: 1180, q: 1.4, v: 0.22, d: 0.042 },
      { t: 0.009, f: 1820, q: 1.9, v: 0.16, d: 0.055 }
    ];
    for (var i = 0; i < bursts.length; i++) {
      var b = bursts[i];
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = b.f*(cupped?.72:1) + (Math.random() - 0.5) * 140;
      bp.Q.value = b.q;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + b.t);
      g.gain.linearRampToValueAtTime(b.v*(cupped?.76:1), now + b.t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.t + b.d);

      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      // Quiet send to tunnel echo
      var sendG = ctx.createGain();
      sendG.gain.value = cupped?.19:.42;
      g.connect(sendG);
      sendG.connect(echoInput);
      src.start(now + b.t, Math.random() * 1.4, b.d + 0.02);
    }
  }

  // 2. LOUD ECHO / HEAVY STONE-ON-CONCRETE & CAVERN CLAP (Reverberates across Sektor IV!)
  function playEchoLoud() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;

    // Sharp dual-cavity acoustic slap
    var bursts = [
      { t: 0.000, f: 980,  q: 1.2, v: 0.42, d: 0.075 },
      { t: 0.011, f: 2100, q: 1.6, v: 0.30, d: 0.095 },
      { t: 0.024, f: 680,  q: 2.1, v: 0.24, d: 0.140 }
    ];
    for (var i = 0; i < bursts.length; i++) {
      var b = bursts[i];
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = b.f + (Math.random() - 0.5) * 120;
      bp.Q.value = b.q;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + b.t);
      g.gain.linearRampToValueAtTime(b.v, now + b.t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.t + b.d);

      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      g.connect(echoInput);
      src.start(now + b.t, Math.random() * 1.4, b.d + 0.02);
    }

    // Hollow concrete tunnel body boom (low acoustic thump, not synth beep)
    var body = ctx.createOscillator();
    var bodyG = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(142, now);
    body.frequency.exponentialRampToValueAtTime(52, now + 0.19);
    bodyG.gain.setValueAtTime(0.28, now);
    bodyG.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    body.connect(bodyG);
    bodyG.connect(masterGain);
    bodyG.connect(echoInput);
    body.start(now);
    body.stop(now + 0.24);
  }

  // 3. WATER DRIP INTO FLOODED BUNKER PUDDLE (Bubble resonance plink + cave echo)
  function playWaterDrip(pan, distNorm) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var vol = Math.max(0.02, (1 - clamp(distNorm || 0, 0, 1)) * 0.16);

    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    var p = createPanner(pan);

    var base = 760 + Math.random() * 440;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.88, now + 0.044);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);

    osc.connect(g);
    g.connect(p);
    p.connect(masterGain);
    g.connect(echoInput);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 4. STONE FOOTSTEP / WET PUDDLE SPLASH
  function playFootstep(quiet, wet) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = wet ? (1250 + Math.random() * 520) : (360 + Math.random() * 190);
    f.Q.value = wet ? 1.1 : 2.3;

    var g = ctx.createGain();
    var peak = quiet ? 0.036 : (wet ? 0.24 : 0.13);
    var dur = wet ? 0.16 : 0.085;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    if (wet) g.connect(echoInput);
    src.start(now, Math.random() * 1.4, dur + 0.02);
  }

  // 5. PEBBLE THROW & MULTI-BOUNCE CONCRETE CLATTER
  function playPebbleThrow() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(750, now);
    f.frequency.exponentialRampToValueAtTime(1900, now + 0.08);
    f.Q.value = 1.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.10);

    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.2, 0.12);
  }

  function playPebbleClatter(pan, distNorm) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var scale = Math.max(0.18, 1 - clamp(distNorm || 0, 0, 1) * 0.68);
    var bounces = [
      { t: 0.000, f: 2350, v: 0.28 * scale },
      { t: 0.092, f: 3050, v: 0.20 * scale },
      { t: 0.172, f: 1850, v: 0.12 * scale }
    ];
    for (var i = 0; i < bounces.length; i++) {
      var b = bounces[i];
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = b.f + (Math.random() - 0.5) * 260;
      bp.Q.value = 5.5;

      var g = ctx.createGain();
      var p = createPanner(pan);
      g.gain.setValueAtTime(0.001, now + b.t);
      g.gain.linearRampToValueAtTime(b.v, now + b.t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.t + 0.042);

      src.connect(bp);
      bp.connect(g);
      g.connect(p);
      p.connect(masterGain);
      g.connect(echoInput);
      src.start(now + b.t, Math.random() * 1.5, 0.05);
    }
  }

  // 6. BLIND PREDATOR WET SHUFFLING, RASPY SNIFFING & CONCRETE CLAW SCRAPE (3D HRTF)
  function playPredatorStep(x, z, intensity, sprinting, covered) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var vol = clamp((intensity || 0.4) * (sprinting ? 0.34 : 0.20), 0.03, 0.36);
    var sp = createSpatial(x, -0.3, z);

    // Heavy dull wet heel thud
    var thud = ctx.createOscillator();
    var thudG = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(sprinting ? 92 : 68, now);
    thud.frequency.exponentialRampToValueAtTime(30, now + 0.11);
    thudG.gain.setValueAtTime(vol * 0.9, now);
    thudG.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    thud.connect(thudG);
    thudG.connect(sp);
    thud.start(now);
    thud.stop(now + 0.13);

    // Wet concrete scuff
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = covered ? 390 : sprinting ? 980 : 620;
    bp.Q.value = 1.8;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(vol * (covered?.24:.65), now + 0.015);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(sp);
    src.start(now, Math.random() * 1.4, 0.16);
  }

  function playPredatorSniff(pan, intensity, spX, spZ, covered) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var vol = clamp((intensity || 0.5) * 0.40, 0.05, 0.42)*(covered?.55:1);
    var dest = (spX !== undefined) ? createSpatial(spX, 0.1, spZ || 0) : (function () {
      var p = createPanner(pan);
      p.connect(masterGain);
      return p;
    })();

    for (var i = 0; i < 2; i++) {
      var t = now + i * (.18 + Math.random()*.054);
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(535 + i * 120, t);
      bp.frequency.linearRampToValueAtTime((covered?795:1360) + i * 190, t + 0.089);
      bp.frequency.linearRampToValueAtTime(615+ i*35, t+.205);
      bp.Q.value = 1.62;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol*(i?.42:.68), t + 0.032);
      g.gain.linearRampToValueAtTime(vol*.23, t+.071);
      g.gain.linearRampToValueAtTime(vol*(i?.42:.27), t+.086);
      g.gain.exponentialRampToValueAtTime(0.001, t + (i?.238:.193));

      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(t, Math.random() * 1.3, 0.24);
    }

    // Wet throat click (blind echolocator click!)
    var clickSrc = ctx.createBufferSource();
    clickSrc.buffer = noiseBuffer;
    var clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    clickBp.frequency.value = covered?720:1650;
    clickBp.Q.value = 4.7;
    var clickG = ctx.createGain();
    clickG.gain.setValueAtTime(0.001, now + 0.44);
    clickG.gain.linearRampToValueAtTime(vol * 0.26, now + 0.445);
    clickG.gain.exponentialRampToValueAtTime(0.001, now + 0.475);
    clickSrc.connect(clickBp);
    clickBp.connect(clickG);
    clickG.connect(dest);
    clickSrc.start(now + 0.44, Math.random() * 1.4, 0.05);
  }

  function playPredatorScrape(pan, intensity, covered) {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var vol = clamp((intensity || 0.4) * 0.30, 0.04, 0.34)*(covered?.49:1);
    var p = createPanner(pan);
    p.connect(masterGain);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(covered?710:1750, now);
    bp.frequency.exponentialRampToValueAtTime(covered?1150:3100, now + 0.17);
    bp.frequency.linearRampToValueAtTime(covered?570:1350, now + 0.32);
    bp.Q.value = 4.6;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    const jitter=.015*Math.random();
    g.gain.linearRampToValueAtTime(vol*.58, now + .017);
    g.gain.linearRampToValueAtTime(vol*.12, now + .046+jitter);
    g.gain.linearRampToValueAtTime(vol*.81, now + .067+jitter);
    g.gain.linearRampToValueAtTime(vol*.22, now + .123);
    g.gain.linearRampToValueAtTime(vol*.30, now + .165+jitter);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    src.connect(bp);
    bp.connect(g);
    g.connect(p);
    g.connect(echoInput);
    src.start(now, Math.random() * 1.2, 0.35);
  }

  function playPredatorAlert(pan, intensity) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var vol = clamp((intensity || 0.7) * 0.38, 0.12, 0.42);
    var p = createPanner(pan);
    p.connect(masterGain);

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var lp = ctx.createBiquadFilter();
    var g = ctx.createGain();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(118, now);
    carrier.frequency.exponentialRampToValueAtTime(56, now + 0.44);

    mod.type = 'sine';
    mod.frequency.value = 31;
    modG.gain.value = 48;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(640, now);
    lp.frequency.exponentialRampToValueAtTime(195, now + 0.46);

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
    carrier.stop(now + 0.50);
    mod.stop(now + 0.50);
  }

  // 7. RUSTED DUTCH IRON DOOR GROAN (Stick-slip metallic resonance)
  function playIronGroan(pan, volScale) {
    if (!canPlay()) return;
    if (proAudio) proAudio.playFoley('gesek', 0.13, pan, 0.74);
    var now = ctx.currentTime;
    var vol = clamp(volScale || 0.22, 0.06, 0.34);
    var p = createPanner(pan || 0);
    p.connect(masterGain);

    var osc = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var bp = ctx.createBiquadFilter();
    var g = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(132, now);
    osc.frequency.linearRampToValueAtTime(94, now + 0.55);
    osc.frequency.linearRampToValueAtTime(114, now + 1.15);

    mod.type = 'sine';
    mod.frequency.value = 18;
    modG.gain.value = 26;

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.linearRampToValueAtTime(290, now + 1.15);
    bp.Q.value = 5.2;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    mod.connect(modG);
    modG.connect(osc.frequency);
    osc.connect(bp);
    bp.connect(g);
    g.connect(p);
    g.connect(echoInput);

    osc.start(now);
    mod.start(now);
    osc.stop(now + 1.28);
    mod.stop(now + 1.28);
  }

  // A short fabric yank and two parts of a brass clasp coming apart. The
  // cable rattle stays off-centre, the last spring trails into the tunnel.
  function playBuckle(opened,side,tearing){
    if(!canPlay()||!noiseBuffer)return;
    const now=ctx.currentTime,p=createPanner((opened?.34:.21)*side);
    p.connect(masterGain);
    const wall=ctx.createGain();
    wall.gain.value=.25;
    wall.connect(echoInput);
    // Webbing dragging over a rough coat. The start and end of the pull
    // catch on the seam. No pitched sweep when the buckle releases.
    function rub(offset,freq,width,attack,tail,gain){
      const t=now+offset,src=ctx.createBufferSource(),amp=ctx.createGain(),band=ctx.createBiquadFilter();
      src.buffer=noiseBuffer;
      band.type='bandpass';band.Q.value=width;
      band.frequency.value=freq*(.97+.06*Math.random());
      amp.gain.setValueAtTime(.0001,t);
      amp.gain.linearRampToValueAtTime(gain,t+attack);
      amp.gain.exponentialRampToValueAtTime(.0001,t+tail);
      src.connect(band);band.connect(amp);amp.connect(p);
      src.start(t,Math.random()*1.5,tail+.002);
    }
    // A loose tongue striking the brass frame. The shortest partial dies
    // first. Only the frame excites the far wall.
    function clasp(offset,strength){
      const t=now+offset,tuning=.99+.02*Math.random();
      rub(offset,2720,1.2,.001,.046,strength*.18);
      for(const [freq,tail,gain] of [[1635,.074,.041],[2773,.052,.029],[4685,.031,.023]]){
        const tone=ctx.createOscillator(),level=ctx.createGain();
        tone.frequency.value=freq*tuning;
        level.gain.setValueAtTime(.0001,t);
        level.gain.linearRampToValueAtTime(gain*strength,t+.0009);
        level.gain.exponentialRampToValueAtTime(.0001,t+tail);
        tone.connect(level);level.connect(p);level.connect(wall);
        tone.start(t);tone.stop(t+tail+.002);
      }
    }
    if(tearing){
      rub(0,650,.72,.04,.28,.076);
      for(const h of [.008,.035,.056,.07,.092,.101,.14]){
        rub(h,1200+Math.random()*1200,1.16,.001,.043,.042+Math.random()*.07);
      }
      rub(.146,430,.56,.005,.14,.19);
      clasp(.162,.19);
    }else if(opened){
      rub(0,540,.82,.003,.115,.21);
      clasp(.011,1);
      clasp(.043,.57);
      rub(.034,1570,.6,.057,.225,.09);
      rub(.146,830,.84,.023,.168,.10);
      rub(.279,210,.68,.006,.185,.26);
      rub(.281,985,.66,.009,.11,.12);
      clasp(.295,.26);
    }else{
      rub(0,270,.62,.006,.18,.26);
      rub(.012,1240,.5,.025,.155,.12);
      clasp(.039,.62);
      rub(.054,570,1.14,.08,.253,.19);
      rub(.084,2100,.81,.043,.149,.052);
      rub(.178,305,.82,.004,.17,.25);
      rub(.197,840,1.2,.017,.143,.13);
      clasp(.19,.4);
    }
  }

  // 8. BREATH HOLD & DESPERATE GASP FOLEY
  function playBreathHold() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.linearRampToValueAtTime(860, now + 0.22);
    bp.Q.value = 2.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.4, 0.28);
  }

  function playBreathGasp() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(740, now);
    bp.frequency.exponentialRampToValueAtTime(1750, now + 0.24);
    bp.Q.value = 2.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    g.connect(echoInput);
    src.start(now, Math.random() * 1.4, 0.36);
  }

  // 9. PAPER RUSTLE (1942 Expedition Note Pickup)
  function playPaperRustle() {
    if (!canPlay() || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('kertas', 0.14);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2600;
    hp.Q.value = 1.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.10, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.4, 0.18);
  }

  // 10. LUB-DUB HEARTBEAT
  function playHeartbeat(intensity) {
    if (!canPlay()) return;
    var now = ctx.currentTime;
    var vol = 0.13 + clamp(intensity || 0.3, 0, 1) * 0.32;
    var beats = [
      { t: 0.00, f1: 64, f2: 32, v: vol },
      { t: 0.15, f1: 54, f2: 28, v: vol * 0.72 }
    ];
    for (var i = 0; i < beats.length; i++) {
      var b = beats[i];
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(b.f1, now + b.t);
      osc.frequency.exponentialRampToValueAtTime(b.f2, now + b.t + 0.11);
      g.gain.setValueAtTime(0.001, now + b.t);
      g.gain.linearRampToValueAtTime(b.v, now + b.t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, now + b.t + 0.14);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + b.t);
      osc.stop(now + b.t + 0.15);
    }
  }

  // 11. RUSTED IRON KEY CLINK (Metallic ring + concrete echo)
  function playKeyPickup() {
    if (!canPlay()) return;
    if (proAudio) proAudio.playFoley('kunci', 0.13, 0, 1.26);
    var now = ctx.currentTime;
    var freqs = [1640, 2280, 3120];
    for (var i = 0; i < freqs.length; i++) {
      var t = now + i * 0.05;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqs[i], t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(masterGain);
      g.connect(echoInput);
      osc.start(t);
      osc.stop(t + 0.30);
    }
  }

  // 12. HEAVY DUTCH BLAST GATE UNLOCK
  function playExitUnlock() {
    playIronGroan(0.3, 0.34);
  }

  // 13. JUMPSCARE STINGER (Post 0.35s Vacuum Dread-Beat!)
  function playScareStinger() {
    if (!canPlay()) return;
    var now = ctx.currentTime;

    // Harsh dissonant brass/metal rip
    var freqs = [185, 196, 370, 587];
    for (var i = 0; i < freqs.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freqs[i], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.68, now + 0.56);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      osc.connect(g);
      g.connect(window.AntologiMix.impactBus(masterGain));
      osc.start(now);
      osc.stop(now + 0.65);
    }

    // Sub impact slam + wet burst
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.44);
    subG.gain.setValueAtTime(0.46, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
    sub.connect(subG);
    subG.connect(window.AntologiMix.impactBus(masterGain));
    sub.start(now);
    sub.stop(now + 0.54);
  }

  // 14. OPEN-AIR NIGHT BREEZE & DISTANT CRICKETS ON ESCAPE
  function playEscapeBreeze() {
    if (!canPlay() || !noiseBuffer) return;
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, now);
    bp.frequency.linearRampToValueAtTime(680, now + 1.5);
    bp.Q.value = 1.1;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.65);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.9);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 3.0);

    // Cold mountain relief hum
    var notes = [220, 261.63, 329.63];
    for (var i = 0; i < notes.length; i++) {
      var o = ctx.createOscillator();
      var og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = notes[i];
      og.gain.setValueAtTime(0.0001, now + 0.2);
      og.gain.linearRampToValueAtTime(0.055, now + 0.8);
      og.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
      o.connect(og);
      og.connect(masterGain);
      o.start(now + 0.2);
      o.stop(now + 2.9);
    }
  }

  function vibrate(pattern, shakeType) {
    try {
      var canVibrate = navigator && typeof navigator.vibrate === 'function' &&
        (!navigator.userActivation || navigator.userActivation.isActive);
      if (canVibrate) {
        window.NightPulse?.(pattern);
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
    cutSilence: cutSilence,
    triggerVacuumSilence: triggerVacuumSilence,
    playVocalHorror: playVocalHorror,
    playFalseCue: playFalseCue,
    playClapQuiet: playClapQuiet,
    playEchoLoud: playEchoLoud,
    playWaterDrip: playWaterDrip,
    playFootstep: playFootstep,
    playPebbleThrow: playPebbleThrow,
    playPebbleClatter: playPebbleClatter,
    playPredatorStep: playPredatorStep,
    playPredatorSniff: playPredatorSniff,
    playPredatorScrape: playPredatorScrape,
    playPredatorAlert: playPredatorAlert,
    playIronGroan: playIronGroan,
    playBuckle: playBuckle,
    playBreathHold: playBreathHold,
    playBreathGasp: playBreathGasp,
    playPaperRustle: playPaperRustle,
    playHeartbeat: playHeartbeat,
    playKeyPickup: playKeyPickup,
    playExitUnlock: playExitUnlock,
    playScareStinger: playScareStinger,
    playEscapeBreeze: playEscapeBreeze,
    vibrate: vibrate
  };
})();
