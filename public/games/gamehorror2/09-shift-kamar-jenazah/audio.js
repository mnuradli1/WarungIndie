/* ============================================================================
   SHIFT KAMAR JENAZAH — Physically Modeled Mortuary Acoustic Foley & 3D Audio
   Powered by HorrorAudioPro ('morgue') + Web Audio API • Zero External Files
   ============================================================================ */

(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var limiter = null;
  var ambientGain = null;
  var compressorGain = null;
  var buzzGain = null;
  var droneGain = null;
  var noiseBuffer = null;
  var isUnlocked = false;
  var isMuted = false;
  var isPaused = false;
  var ambientStarted = false;
  var currentDread = 0;
  var shakeTimer = null;
  var shakeTarget = null;

  var proAudio = (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
    ? global.HorrorAudioPro.create('morgue')
    : null;

  function ensureContext() {
    if (!ctx) {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.90;

      if (typeof ctx.createDynamicsCompressor === 'function') {
        limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -8;
        limiter.knee.value = 12;
        limiter.ratio.value = 8;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.14;
        masterGain.connect(limiter);
        limiter.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      } else {
        masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      }

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 1.0;
      ambientGain.connect(masterGain);

      buildNoiseBuffer();
    }
    if (!isPaused && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function buildNoiseBuffer() {
    if (!ctx) return;
    var len = Math.floor(ctx.sampleRate * 2.5);
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuffer.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + w * 0.032;
      b1 = 0.982 * b1 + w * 0.038;
      b2 = 0.945 * b2 + w * 0.052;
      d[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.22) * 1.35));
    }
  }

  function routeSpatial(pan, y, z, reverb) {
    if (!ctx) return masterGain;
    if (proAudio && typeof proAudio.createSpatialNode === 'function') {
      return proAudio.createSpatialNode((pan || 0) * 1.6, y || 0, z === undefined ? -0.45 : z, reverb !== false);
    }
    if (typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      p.connect(masterGain);
      return p;
    }
    return masterGain;
  }

  function startAmbientLayers() {
    if (ambientStarted || !ctx) return;
    ambientStarted = true;
    var now = ctx.currentTime;

    // 1. Industrial Freezer Compressor Hum (48 Hz + 96.2 Hz + frosty air duct hiss)
    compressorGain = ctx.createGain();
    compressorGain.gain.setValueAtTime(0.001, now);
    compressorGain.gain.linearRampToValueAtTime(0.15, now + 1.5);
    compressorGain.connect(ambientGain);

    var c1 = ctx.createOscillator();
    c1.type = 'triangle';
    c1.frequency.value = 48.0;
    var cLP = ctx.createBiquadFilter();
    cLP.type = 'lowpass';
    cLP.frequency.value = 128;
    c1.connect(cLP);
    cLP.connect(compressorGain);
    c1.start(now);

    var c2 = ctx.createOscillator();
    c2.type = 'sine';
    c2.frequency.value = 96.2;
    var c2g = ctx.createGain();
    c2g.gain.value = 0.28;
    c2.connect(c2g);
    c2g.connect(compressorGain);
    c2.start(now);

    if (noiseBuffer) {
      var vent = ctx.createBufferSource();
      vent.buffer = noiseBuffer;
      vent.loop = true;
      var vBP = ctx.createBiquadFilter();
      vBP.type = 'bandpass';
      vBP.frequency.value = 280;
      vBP.Q.value = 1.3;
      var vG = ctx.createGain();
      vG.gain.value = 0.085;
      vent.connect(vBP);
      vBP.connect(vG);
      vG.connect(compressorGain);
      vent.start(now);

      // Distant muted night rain on high frosted transom window
      var rain = ctx.createBufferSource();
      rain.buffer = noiseBuffer;
      rain.loop = true;
      var rBP = ctx.createBiquadFilter();
      rBP.type = 'bandpass';
      rBP.frequency.value = 1180;
      rBP.Q.value = 0.85;
      var rG = ctx.createGain();
      rG.gain.value = 0.022;
      rain.connect(rBP);
      rBP.connect(rG);
      rG.connect(ambientGain);
      rain.start(now);
    }

    // 2. Cold Fluorescent Tube Ballast Buzz (100 Hz narrow resonant hum)
    buzzGain = ctx.createGain();
    buzzGain.gain.setValueAtTime(0.018, now);
    buzzGain.connect(ambientGain);

    var buzz = ctx.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.value = 100;
    var bBP = ctx.createBiquadFilter();
    bBP.type = 'bandpass';
    bBP.frequency.value = 300;
    bBP.Q.value = 5.5;
    buzz.connect(bBP);
    bBP.connect(buzzGain);
    buzz.start(now);

    // 3. Sub-Bass Beating Dread Floor (39 Hz + 40.4 Hz)
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.012, now);
    droneGain.connect(ambientGain);

    var d1 = ctx.createOscillator();
    d1.type = 'sine';
    d1.frequency.value = 39;
    var d2 = ctx.createOscillator();
    d2.type = 'sine';
    d2.frequency.value = 40.4;
    d1.connect(droneGain);
    d2.connect(droneGain);
    d1.start(now);
    d2.start(now);
  }

  function unlock() {
    var c = ensureContext();
    if (!c) return;
    isUnlocked = true;
    startAmbientLayers();
    if (proAudio) {
      proAudio.ensure(c, masterGain);
      proAudio.setMuted(isMuted);
      proAudio.setInfrasound(currentDread);
    }
  }

  function setMuted(muted) {
    isMuted = !!muted;
    if (masterGain && ctx) {
      var now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.90, now, 0.03);
    }
    if (proAudio) proAudio.setMuted(isMuted);
  }

  function getMuted() { return isMuted; }

  function setPaused(paused) {
    isPaused = !!paused;
    if (!ctx) return;
    if (isPaused) {
      if (ctx.state === 'running' && typeof ctx.suspend === 'function') {
        ctx.suspend().catch(function () {});
      }
    } else {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(function () {});
      }
    }
  }

  function resetForNewShift() {
    isPaused = false;
    currentDread = 0.08;
    if (shakeTimer) {
      clearTimeout(shakeTimer);
      shakeTimer = null;
    }
    if (shakeTarget) {
      shakeTarget.classList.remove('shake-sm', 'shake-md', 'shake-lg');
      shakeTarget = null;
    }
    if (!ctx) return;
    var now = ctx.currentTime;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(function () {});
    }
    if (ambientGain) {
      ambientGain.gain.cancelScheduledValues(now);
      ambientGain.gain.setTargetAtTime(1.0, now, 0.08);
    }
    if (buzzGain) {
      buzzGain.gain.cancelScheduledValues(now);
      buzzGain.gain.setTargetAtTime(0.018, now, 0.08);
    }
    if (droneGain) {
      droneGain.gain.cancelScheduledValues(now);
      droneGain.gain.setTargetAtTime(0.018, now, 0.10);
    }
    if (proAudio && isUnlocked) {
      proAudio.setMuted(isMuted);
      proAudio.setInfrasound(0.08);
    }
  }

  function setDreadLevel(level) {
    currentDread = Math.max(0, Math.min(1, level || 0));
    if (proAudio && isUnlocked) proAudio.setInfrasound(currentDread);
    if (!ctx || !droneGain || !buzzGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.012 + currentDread * 0.22, now, 0.35);
    buzzGain.gain.setTargetAtTime(0.018 + currentDread * 0.042, now, 0.22);
  }

  // Metallic sink water drip echoing in cold tiled mortuary
  function playSinkDrip(pan) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var dest = routeSpatial(pan !== undefined ? pan : 0.65, -0.3, -0.5, true);
    var baseF = 1120 + Math.random() * 280;

    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(baseF, now);
    o.frequency.exponentialRampToValueAtTime(baseF * 1.48, now + 0.032);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.075);
    o.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + 0.09);
  }

  // Heavy stainless-steel freezer drawer rail screech & roller slide
  function playDrawerSlide(opening, pan) {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('gesek', 0.18, pan, opening ? 1.1 : 1.29);
    var now = ctx.currentTime;
    var dur = opening ? 0.62 : 0.44;
    var dest = routeSpatial(pan || 0, -0.1, -0.4, true);

    // Roller rumble
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(opening ? 240 : 320, now);
    lp.frequency.linearRampToValueAtTime(opening ? 380 : 190, now + dur);
    lp.Q.value = 1.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp);
    lp.connect(g);
    g.connect(dest);
    src.start(now, Math.random() * 0.4, dur + 0.05);

    // Stick-slip metallic rail screech
    var sc = ctx.createOscillator();
    var scBP = ctx.createBiquadFilter();
    var scG = ctx.createGain();
    sc.type = 'sawtooth';
    sc.frequency.setValueAtTime(opening ? 580 : 740, now);
    sc.frequency.exponentialRampToValueAtTime(opening ? 890 : 410, now + dur * 0.85);
    scBP.type = 'bandpass';
    scBP.frequency.value = 1480;
    scBP.Q.value = 8.5;
    scG.gain.setValueAtTime(0.0005, now);
    scG.gain.linearRampToValueAtTime(0.065, now + 0.08);
    scG.gain.exponentialRampToValueAtTime(0.0005, now + dur * 0.9);
    sc.connect(scBP);
    scBP.connect(scG);
    scG.connect(dest);
    sc.start(now);
    sc.stop(now + dur);

    // End-stop metallic clunk
    var clunkT = now + dur * 0.86;
    var th = ctx.createOscillator();
    var thG = ctx.createGain();
    th.type = 'triangle';
    th.frequency.setValueAtTime(165, clunkT);
    th.frequency.exponentialRampToValueAtTime(52, clunkT + 0.09);
    thG.gain.setValueAtTime(opening ? 0.16 : 0.36, clunkT);
    thG.gain.exponentialRampToValueAtTime(0.0008, clunkT + 0.12);
    th.connect(thG);
    thG.connect(dest);
    th.start(clunkT);
    th.stop(clunkT + 0.14);
  }

  // Muffled fingernails scraping inside stainless-steel cold locker
  function playNailScrape(pan) {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var dest = routeSpatial(pan || 0, 0.05, -0.35, true);
    var strokes = [0, 0.32, 0.72];

    for (var i = 0; i < strokes.length; i++) {
      var t = now + strokes[i];
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1750 + i * 220, t);
      bp.frequency.exponentialRampToValueAtTime(980, t + 0.24);
      bp.Q.value = 12;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.26);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(t, Math.random() * 0.6, 0.28);
    }
  }

  // Heavy hollow metallic banging from inside a closed cold-storage locker
  function playLockerBang(pan, intensity) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var vol = Math.max(0.35, Math.min(1.2, intensity || 0.9));
    var dest = routeSpatial(pan || 0, 0, -0.4, true);

    // Dual-cavity steel resonance thud
    var thud = ctx.createOscillator();
    var thudG = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(142, now);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.24);
    thudG.gain.setValueAtTime(0.46 * vol, now);
    thudG.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    thud.connect(thudG);
    thudG.connect(dest);
    thud.start(now);
    thud.stop(now + 0.36);

    // Hollow steel door panel rattle partials
    var partials = [268, 494, 835, 1290];
    for (var i = 0; i < partials.length; i++) {
      var o = ctx.createOscillator();
      var og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = partials[i] * (0.97 + Math.random() * 0.06);
      og.gain.setValueAtTime((0.11 * vol) / (i + 1), now);
      og.gain.exponentialRampToValueAtTime(0.0006, now + 0.48 - i * 0.07);
      o.connect(og);
      og.connect(dest);
      o.start(now);
      o.stop(now + 0.52);
    }

    if (noiseBuffer) {
      var n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 860;
      bp.Q.value = 1.4;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.34 * vol, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(dest);
      n.start(now, Math.random() * 0.5, 0.15);
    }
  }

  // Heavy latch slam & iron bolt lock clank when KUNCI PAKSA locks shut
  function playLatchLock(pan) {
    if (!isUnlocked || isMuted || !ctx) return;
    if (proAudio) proAudio.playFoley('kunci', 0.26, pan);
    var now = ctx.currentTime;
    var dest = routeSpatial(pan || 0, 0, -0.35, true);

    var clicks = [0, 0.095];
    for (var i = 0; i < clicks.length; i++) {
      var t = now + clicks[i];
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(i === 0 ? 440 : 720, t);
      o.frequency.exponentialRampToValueAtTime(i === 0 ? 110 : 210, t + 0.075);
      g.gain.setValueAtTime(i === 0 ? 0.34 : 0.24, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 0.11);
    }
  }

  // Metallic brace stress creak while holding KUNCI PAKSA
  function playBraceStrain(pan) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var dest = routeSpatial(pan || 0, 0, -0.35, true);
    var o = ctx.createOscillator();
    var bp = ctx.createBiquadFilter();
    var g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(118, now);
    o.frequency.linearRampToValueAtTime(86, now + 0.18);
    bp.type = 'bandpass';
    bp.frequency.value = 420;
    bp.Q.value = 5.0;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.20);
    o.connect(bp);
    bp.connect(g);
    g.connect(dest);
    o.start(now);
    o.stop(now + 0.22);
  }

  // Sudden wet inhale / rasp right from under the white shroud
  function playWetInhale(pan) {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var dest = routeSpatial(pan || 0, -0.15, -0.25, true);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(360, now);
    bp.frequency.exponentialRampToValueAtTime(920, now + 0.42);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.95);
    bp.Q.value = 5.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.26);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(now, 0, 1.1);

    // Subtle cold vocal cord rattle
    var rasp = ctx.createOscillator();
    var rBP = ctx.createBiquadFilter();
    var rG = ctx.createGain();
    rasp.type = 'sawtooth';
    rasp.frequency.setValueAtTime(82, now);
    rasp.frequency.linearRampToValueAtTime(64, now + 0.95);
    rBP.type = 'bandpass';
    rBP.frequency.value = 285;
    rBP.Q.value = 4.5;
    rG.gain.setValueAtTime(0.001, now);
    rG.gain.linearRampToValueAtTime(0.055, now + 0.3);
    rG.gain.exponentialRampToValueAtTime(0.0006, now + 0.98);
    rasp.connect(rBP);
    rBP.connect(rG);
    rG.connect(dest);
    rasp.start(now);
    rasp.stop(now + 1.02);
  }

  // Stiff damp shroud peel / cotton rustle
  function playClothPeel() {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('kain', 0.24, 0, 0.82);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(780, now);
    bp.frequency.linearRampToValueAtTime(1420, now + 0.16);
    bp.frequency.linearRampToValueAtTime(580, now + 0.40);
    bp.Q.value = 1.5;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 0.5, 0.48);
  }

  // Latex glove snap
  function playGloveSnap() {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('kain', 0.11, 0, 1.51);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    bp.Q.value = 3.0;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 0.5, 0.085);
  }

  // Clinical IR thermometer mechanical relay click (no arcade beep!)
  function playThermometerClick(isAnomaly) {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    // Soft mechanical trigger click
    var n = ctx.createBufferSource();
    n.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isAnomaly ? 1280 : 2100;
    bp.Q.value = 4.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    n.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    n.start(now, 0, 0.055);

    if (isAnomaly) {
      // Malfunctioning sensor static crackle + low sag
      var sag = ctx.createOscillator();
      var sg = ctx.createGain();
      sag.type = 'triangle';
      sag.frequency.setValueAtTime(480, now + 0.05);
      sag.frequency.exponentialRampToValueAtTime(115, now + 0.36);
      sg.gain.setValueAtTime(0.065, now + 0.05);
      sg.gain.exponentialRampToValueAtTime(0.0006, now + 0.38);
      sag.connect(sg);
      sg.connect(masterGain);
      sag.start(now + 0.05);
      sag.stop(now + 0.40);
    }
  }

  // Stainless tray / clipboard paper flip
  function playPaperFlip() {
    if (!isUnlocked || isMuted || !ctx || !noiseBuffer) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1650, now);
    hp.frequency.linearRampToValueAtTime(950, now + 0.14);
    hp.Q.value = 1.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 0.4, 0.18);
  }

  // Stainless steel light click (selecting locker)
  function playSteelTap() {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var freqs = [1120, 1740, 2580];
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freqs[i] * (0.98 + Math.random() * 0.04);
      g.gain.setValueAtTime(0.055 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0004, now + 0.09 + i * 0.02);
      o.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 0.15);
    }
  }

  // Fluorescent starter relay flicker
  function playRelayFlicker(strength) {
    if (!isUnlocked || isMuted || !ctx || !buzzGain) return;
    var now = ctx.currentTime;
    var peak = 0.055 + (strength || 0.5) * 0.075;
    buzzGain.gain.cancelScheduledValues(now);
    buzzGain.gain.setValueAtTime(peak, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.006, now + 0.05);
    buzzGain.gain.setValueAtTime(peak * 0.85, now + 0.085);
    buzzGain.gain.exponentialRampToValueAtTime(0.018 + currentDread * 0.04, now + 0.22);
  }

  // Kamper & Air Melati sprinkle
  function playKamperSprinkle(banished) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    if (noiseBuffer) {
      var n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = banished ? 1550 : 2100;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(banished ? 0.26 : 0.17, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      n.connect(hp);
      hp.connect(ng);
      ng.connect(masterGain);
      n.start(now, 0, 0.52);
    }
    var notes = banished ? [392, 588] : [330, 495];
    for (var i = 0; i < notes.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = notes[i];
      g.gain.setValueAtTime(0.001, now + i * 0.045);
      g.gain.linearRampToValueAtTime(0.055 / (i + 1), now + i * 0.045 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.95);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + i * 0.045);
      o.stop(now + 1.0);
    }
  }

  // Detuned Javanese Pelog FM resonance
  function playPelogChime(detuned, pan) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var dest = routeSpatial(pan || 0, 0.1, -0.5, true);
    var scale = [277, 298, 330, 415, 444];
    var base = scale[Math.floor(Math.random() * scale.length)];
    if (detuned) base *= 0.94 + Math.random() * 0.03;

    var car = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modG = ctx.createGain();
    var env = ctx.createGain();
    car.type = 'sine';
    car.frequency.setValueAtTime(base, now);
    if (detuned) car.frequency.linearRampToValueAtTime(base * 0.95, now + 1.4);
    mod.type = 'sine';
    mod.frequency.value = base * 2.76;
    modG.gain.setValueAtTime(base * 1.1, now);
    modG.gain.exponentialRampToValueAtTime(10, now + 0.85);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0006, now + 1.85);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(env);
    env.connect(dest);
    car.start(now);
    mod.start(now);
    car.stop(now + 1.9);
    mod.stop(now + 1.9);
  }

  // Deep chest lub-dub heartbeat
  function playHeartbeat(intensity) {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var amp = 0.13 + Math.max(0, Math.min(1, intensity || 0.5)) * 0.22;
    function beat(off, f0, sc) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, now + off);
      o.frequency.exponentialRampToValueAtTime(32, now + off + 0.11);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(amp * sc, now + off + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.15);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + off);
      o.stop(now + off + 0.17);
    }
    beat(0, 60, 1.0);
    beat(0.18, 50, 0.7);
  }

  // 0.35s Vacuum Silence Dread-Beat before Jumpscare
  function triggerDreadBeat(durSec) {
    if (!isUnlocked || !ctx || !ambientGain) return;
    var dur = durSec || 0.45;
    var now = ctx.currentTime;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setValueAtTime(ambientGain.gain.value, now);
    ambientGain.gain.linearRampToValueAtTime(0.002, now + 0.04);
    ambientGain.gain.setValueAtTime(0.002, now + dur + 0.8);
    ambientGain.gain.linearRampToValueAtTime(1.0, now + dur + 1.6);
    if (proAudio && !isMuted) {
      proAudio.triggerVacuumSilence(dur + 0.4, ambientGain);
    }
  }

  // Jumpscare acoustic impact + vocal shriek
  function playJumpscareStinger() {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;

    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(102, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.72);
    subG.gain.setValueAtTime(0.52, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.84);
    sub.connect(subG);
    subG.connect(window.AntologiMix.impactBus(masterGain));
    sub.start(now);
    sub.stop(now + 0.88);

    var cluster = [554, 587, 830, 1174, 1568];
    for (var i = 0; i < cluster.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(cluster[i], now);
      o.frequency.linearRampToValueAtTime(cluster[i] * 0.90, now + 0.85);
      g.gain.setValueAtTime(0.095, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.90);
      o.connect(g);
      g.connect(window.AntologiMix.impactBus(masterGain));
      o.start(now);
      o.stop(now + 0.94);
    }

    if (noiseBuffer) {
      var n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.42, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.60);
      n.connect(ng);
      ng.connect(window.AntologiMix.impactBus(masterGain));
      n.start(now, 0, 0.65);
    }

    if (proAudio) {
      proAudio.playVocalHorror('shriek_scare', 0, 0.06, -0.2, 1.08);
    }
  }

  // Serene Dawn / Banishment Chord
  function playDawnChord() {
    if (!isUnlocked || isMuted || !ctx) return;
    var now = ctx.currentTime;
    var freqs = [220, 330, 440, 524, 660];
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = i < 2 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(freqs[i], now + i * 0.07);
      g.gain.setValueAtTime(0.001, now + i * 0.07);
      g.gain.linearRampToValueAtTime(0.085 / (1 + i * 0.3), now + i * 0.07 + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 3.0);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + i * 0.07);
      o.stop(now + 3.1);
    }
  }

  // Guarded haptics (strictly requires active userActivation) + visual shake fallback
  function vibrate(pattern, shakeEl, intensity) {
    try {
      var activated = !!(navigator.userActivation && navigator.userActivation.isActive);
      if (activated && navigator && typeof navigator.vibrate === 'function') {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}

    if (shakeEl) {
      if (shakeTimer) {
        clearTimeout(shakeTimer);
        shakeTimer = null;
      }
      var cls = intensity === 'lg' ? 'shake-lg' : intensity === 'md' ? 'shake-md' : 'shake-sm';
      shakeEl.classList.remove('shake-sm', 'shake-md', 'shake-lg');
      void shakeEl.offsetWidth;
      shakeEl.classList.add(cls);
      shakeTarget = shakeEl;
      shakeTimer = setTimeout(function () {
        shakeEl.classList.remove('shake-sm', 'shake-md', 'shake-lg');
        shakeTimer = null;
      }, 520);
    }
  }

  global.MorgueAudio = {
    pro: proAudio,
    getAmbientGain: function () { return ambientGain; },
    unlock: unlock,
    setMuted: setMuted,
    getMuted: getMuted,
    setPaused: setPaused,
    resetForNewShift: resetForNewShift,
    setDreadLevel: setDreadLevel,
    playSinkDrip: playSinkDrip,
    playDrawerSlide: playDrawerSlide,
    playNailScrape: playNailScrape,
    playLockerBang: playLockerBang,
    playLatchLock: playLatchLock,
    playBraceStrain: playBraceStrain,
    playWetInhale: playWetInhale,
    playClothPeel: playClothPeel,
    playGloveSnap: playGloveSnap,
    playThermometerClick: playThermometerClick,
    playPaperFlip: playPaperFlip,
    playSteelTap: playSteelTap,
    playRelayFlicker: playRelayFlicker,
    playKamperSprinkle: playKamperSprinkle,
    playPelogChime: playPelogChime,
    playHeartbeat: playHeartbeat,
    triggerDreadBeat: triggerDreadBeat,
    playJumpscareStinger: playJumpscareStinger,
    playDawnChord: playDawnChord,
    vibrate: vibrate
  };
})(window);
