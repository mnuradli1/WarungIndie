/* ============================================================================
   SHIFT MALAM: CCTV POS RONDA — Physically Modeled Kampung Foley & 3D Audio
   Powered by HorrorAudioPro (HRTF 3D + Convolver Reverb + 3-Formant Vocals)
   Zero External Assets • Zero Electronic Beeps • Vacuum Silence Dread-Beat
   ============================================================================ */
(function (global) {
  'use strict';

  var AudioCtx = global.AudioContext || global.webkitAudioContext;

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var noiseBuffer = null;
  var brownBuffer = null;
  var pinkBuffer = null;

  var isReady = false;
  var isMuted = false;
  var isPaused = false;
  var proAudio = global.HorrorAudioPro ? global.HorrorAudioPro.create('forest_booth') : null;

  // Continuous ambient nodes
  var droneOsc1 = null;
  var droneOsc2 = null;
  var droneGain = null;
  var humOsc = null;
  var humGain = null;
  var staticGain = null;
  var whineOsc = null;
  var whineGain = null;
  var rainRoofGain = null;
  var windGain = null;

  // Dynamic state
  var wildlifeSilent = false;
  var monitorOn = true;
  var wildlifeTimer = null;
  var tokekTimer = null;
  var tensionLevel = 0;
  var interferenceLevel = 0;

  function createNoiseBuffers(audioCtx) {
    var rate = audioCtx.sampleRate;
    var len = rate * 2;

    var wBuf = audioCtx.createBuffer(1, len, rate);
    var wData = wBuf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    var bBuf = audioCtx.createBuffer(1, len, rate);
    var bData = bBuf.getChannelData(0);
    var last = 0;
    for (var j = 0; j < len; j++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.032 * white) / 1.032;
      bData[j] = last * 3.2;
    }

    var pBuf = audioCtx.createBuffer(1, len, rate);
    var pData = pBuf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var k = 0; k < len; k++) {
      var w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      pData[k] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }

    noiseBuffer = wBuf;
    brownBuffer = bBuf;
    pinkBuffer = pBuf;
  }

  function makePanner(panVal) {
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, panVal || 0));
      return p;
    }
    return ctx.createGain();
  }

  function startAmbience() {
    if (!ctx) return;
    var now = ctx.currentTime;

    // 1. Sub-bass dread floor (42 Hz + 44.1 Hz slow beating)
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.048, now);

    var droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(108, now);

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sine';
    droneOsc1.frequency.setValueAtTime(42, now);

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.setValueAtTime(44.1, now);

    var osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.26;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(osc2Gain);
    osc2Gain.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);

    droneOsc1.start(now);
    droneOsc2.start(now);

    // 2. CRT transformer 50Hz/100Hz electrical hum + analog tape hiss
    humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.019, now);

    humOsc = ctx.createOscillator();
    humOsc.type = 'sawtooth';
    humOsc.frequency.setValueAtTime(100, now);

    var humFilter = ctx.createBiquadFilter();
    humFilter.type = 'bandpass';
    humFilter.frequency.setValueAtTime(112, now);
    humFilter.Q.setValueAtTime(3.6, now);

    humOsc.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(masterGain);
    humOsc.start(now);

    var staticSrc = ctx.createBufferSource();
    staticSrc.buffer = noiseBuffer;
    staticSrc.loop = true;

    var staticFilter = ctx.createBiquadFilter();
    staticFilter.type = 'bandpass';
    staticFilter.frequency.setValueAtTime(2600, now);
    staticFilter.Q.setValueAtTime(0.8, now);

    staticGain = ctx.createGain();
    staticGain.gain.setValueAtTime(0.011, now);

    staticSrc.connect(staticFilter);
    staticFilter.connect(staticGain);
    staticGain.connect(masterGain);
    staticSrc.start(now);

    // 3. Entity-on-camera high-frequency CRT interference whine
    whineGain = ctx.createGain();
    whineGain.gain.setValueAtTime(0.0001, now);

    whineOsc = ctx.createOscillator();
    whineOsc.type = 'sawtooth';
    whineOsc.frequency.setValueAtTime(3120, now);

    var whineFilter = ctx.createBiquadFilter();
    whineFilter.type = 'bandpass';
    whineFilter.frequency.setValueAtTime(3120, now);
    whineFilter.Q.setValueAtTime(14, now);

    whineOsc.connect(whineFilter);
    whineFilter.connect(whineGain);
    whineGain.connect(masterGain);
    whineOsc.start(now);

    // 4. 3-Layer Kampung Rain: Corrugated Tin Roof Drizzle + Low Wet Wind
    var rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuffer;
    rainSrc.loop = true;

    var rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.setValueAtTime(1450, now);
    rainFilter.Q.setValueAtTime(0.65, now);

    rainRoofGain = ctx.createGain();
    rainRoofGain.gain.setValueAtTime(0.048, now);

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainRoofGain);
    rainRoofGain.connect(masterGain);
    rainSrc.start(now);

    var windSrc = ctx.createBufferSource();
    windSrc.buffer = brownBuffer;
    windSrc.loop = true;

    var windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(310, now);
    windFilter.Q.setValueAtTime(1.1, now);

    windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.052, now);

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSrc.start(now);

    scheduleCrickets();
    scheduleTokek();
  }

  function scheduleCrickets() {
    if (wildlifeTimer) clearTimeout(wildlifeTimer);
    var delay = 720 + Math.random() * 1550;
    wildlifeTimer = setTimeout(function () {
      if (isReady && !isMuted && !isPaused && !wildlifeSilent && ctx && ctx.state === 'running') {
        playCricketChirp();
      }
      scheduleCrickets();
    }, delay);
  }

  function scheduleTokek() {
    if (tokekTimer) clearTimeout(tokekTimer);
    var delay = 19000 + Math.random() * 24000;
    tokekTimer = setTimeout(function () {
      if (isReady && !isMuted && !isPaused && !wildlifeSilent && ctx && ctx.state === 'running') {
        playDistantTokek();
      }
      scheduleTokek();
    }, delay);
  }

  function playCricketChirp() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var pan = makePanner((Math.random() * 1.4) - 0.7);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);

    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(4180 + Math.random() * 340, now);

    var pulses = 2 + Math.floor(Math.random() * 2);
    for (var i = 0; i < pulses; i++) {
      var t = now + i * 0.056;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.013, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.044);
    }

    osc.connect(g);
    g.connect(pan);
    pan.connect(masterGain);

    osc.start(now);
    osc.stop(now + pulses * 0.056 + 0.06);
  }

  // Authentic Javanese night tokek call ("to-keeek") filtered in damp distance
  function playDistantTokek() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var pan = makePanner(Math.random() < 0.5 ? -0.7 : 0.7);
    pan.connect(masterGain);

    var reps = 2 + Math.floor(Math.random() * 2);
    for (var i = 0; i < reps; i++) {
      var t = now + i * 0.88;
      // "to"
      var o1 = ctx.createOscillator();
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(340, t);
      o1.frequency.exponentialRampToValueAtTime(215, t + 0.14);
      var f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(580, t);
      f1.Q.setValueAtTime(3.2, t);
      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.linearRampToValueAtTime(0.036, t + 0.02);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o1.connect(f1); f1.connect(g1); g1.connect(pan);
      o1.start(t); o1.stop(t + 0.17);

      // "kek"
      var t2 = t + 0.21;
      var o2 = ctx.createOscillator();
      o2.type = 'sawtooth';
      o2.frequency.setValueAtTime(510, t2);
      o2.frequency.exponentialRampToValueAtTime(295, t2 + 0.24);
      var f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(860, t2);
      f2.Q.setValueAtTime(3.8, t2);
      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, t2);
      g2.gain.linearRampToValueAtTime(0.044, t2 + 0.025);
      g2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.26);
      o2.connect(f2); f2.connect(g2); g2.connect(pan);
      o2.start(t2); o2.stop(t2 + 0.28);
    }
  }

  function init() {
    if (!AudioCtx) return false;
    if (!ctx) {
      ctx = new AudioCtx();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(16, ctx.currentTime);
      compressor.ratio.setValueAtTime(8, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.15, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.88, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

      createNoiseBuffers(ctx);
      startAmbience();
      if (proAudio) {
        proAudio.ensure(ctx, compressor);
        proAudio.setMuted(isMuted || isPaused);
      }
      isReady = true;
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    if (proAudio) {
      proAudio.ensure(ctx, compressor);
    }
    return true;
  }

  function setMuted(muted) {
    isMuted = !!muted;
    if (masterGain && ctx) {
      var now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime((isMuted || isPaused) ? 0 : 0.88, now, 0.04);
    }
    if (proAudio) {
      proAudio.setMuted(isMuted || isPaused);
    }
    return isMuted;
  }

  function getMuted() {
    return isMuted;
  }

  function setPaused(paused) {
    isPaused = !!paused;
    if (masterGain && ctx) {
      var now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime((isMuted || isPaused) ? 0 : 0.88, now, 0.04);
    }
    if (proAudio) {
      proAudio.setMuted(isMuted || isPaused);
    }
    if (ctx) {
      try {
        if (isPaused) {
          if (ctx.state === 'running' && typeof ctx.suspend === 'function') {
            var sp = ctx.suspend();
            if (sp && sp.catch) sp.catch(function () {});
          }
        } else {
          if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            var rp = ctx.resume();
            if (rp && rp.catch) rp.catch(function () {});
          }
        }
      } catch (e) {}
    }
  }

  function stopAmbientTimers() {
    if (wildlifeTimer) {
      clearTimeout(wildlifeTimer);
      wildlifeTimer = null;
    }
    if (tokekTimer) {
      clearTimeout(tokekTimer);
      tokekTimer = null;
    }
  }

  function resetForRun() {
    isPaused = false;
    wildlifeSilent = false;
    monitorOn = true;
    tensionLevel = 0;
    interferenceLevel = 0;
    if (ctx) {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try {
          var rp = ctx.resume();
          if (rp && rp.catch) rp.catch(function () {});
        } catch (e) {}
      }
      var now = ctx.currentTime;
      if (masterGain) {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(isMuted ? 0 : 0.88, now);
      }
      if (humGain) humGain.gain.setTargetAtTime(0.019, now, 0.05);
      if (staticGain) staticGain.gain.setTargetAtTime(0.011, now, 0.05);
      if (whineGain) whineGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (droneGain) droneGain.gain.setTargetAtTime(0.048, now, 0.08);
    }
    if (proAudio) {
      proAudio.setMuted(isMuted);
      proAudio.setInfrasound(0);
    }
    if (isReady) {
      scheduleCrickets();
      scheduleTokek();
    }
  }

  function cleanupForEnd() {
    wildlifeSilent = true;
    interferenceLevel = 0;
    tensionLevel = 0;
    stopAmbientTimers();
    if (ctx) {
      var now = ctx.currentTime;
      if (masterGain) {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime((isMuted || isPaused) ? 0 : 0.88, now, 0.08);
      }
      if (whineGain) whineGain.gain.setTargetAtTime(0.0001, now, 0.08);
      if (droneGain) droneGain.gain.setTargetAtTime(0.032, now, 0.25);
    }
    if (proAudio) {
      proAudio.setInfrasound(0);
    }
  }

  function setMonitorPower(isOn) {
    monitorOn = !!isOn;
    if (!ctx || !humGain || !staticGain) return;
    var now = ctx.currentTime;
    humGain.gain.setTargetAtTime(monitorOn ? 0.019 : 0.0001, now, 0.06);
    staticGain.gain.setTargetAtTime(monitorOn ? (0.011 + tensionLevel * 0.025) : 0.0001, now, 0.06);
    if (whineGain) {
      whineGain.gain.setTargetAtTime(monitorOn ? interferenceLevel * 0.032 : 0.0001, now, 0.08);
    }
  }

  function setTension(level) {
    tensionLevel = Math.max(0, Math.min(1, level));
    if (proAudio) {
      proAudio.setInfrasound(tensionLevel);
    }
    if (!ctx || !droneGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.045 + tensionLevel * 0.14, now, 0.25);
    if (staticGain && monitorOn) {
      staticGain.gain.setTargetAtTime(0.011 + tensionLevel * 0.032, now, 0.2);
    }
  }

  function setInterference(level) {
    interferenceLevel = Math.max(0, Math.min(1, level));
    if (!ctx || !whineGain || !whineOsc) return;
    var now = ctx.currentTime;
    var targetGain = monitorOn ? (0.0001 + interferenceLevel * 0.036) : 0.0001;
    whineGain.gain.setTargetAtTime(targetGain, now, 0.08);
    whineOsc.frequency.setTargetAtTime(2800 + interferenceLevel * 980, now, 0.12);
  }

  function triggerVacuumSilence(durationSec) {
    if (!isReady || isMuted || isPaused) return;
    if (proAudio) {
      proAudio.triggerVacuumSilence(durationSec || 1.3, masterGain);
    }
  }

  // 0.35s dread-beat: sharp drop to near-silence with low sub thump before jumpscare
  function playDreadBeat() {
    if (!isReady || isMuted || isPaused || !ctx) return;
    var now = ctx.currentTime;
    if (masterGain) {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(0.04, now);
      masterGain.gain.setValueAtTime(0.04, now + 0.34);
      masterGain.gain.linearRampToValueAtTime(0.88, now + 0.36);
    }
    // Single muffled chest thump inside the vacuum
    var th = ctx.createOscillator();
    th.type = 'sine';
    th.frequency.setValueAtTime(52, now + 0.04);
    th.frequency.exponentialRampToValueAtTime(26, now + 0.22);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.28, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    th.connect(g);
    g.connect(window.AntologiMix.impactBus(compressor));
    th.start(now + 0.04);
    th.stop(now + 0.26);
  }

  function setCricketsSilent(silent) {
    if (proAudio && proAudio.mix) proAudio.mix.quiet(silent);
    wildlifeSilent = !!silent;
  }

  // Authentic BNC analog switcher relay click + snow pop
  function playCamSwitch() {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('radio', 0.15);
    var now = ctx.currentTime;

    // Sharp mechanical spring relay click (noise impulse through resonant metal filter)
    var clkSrc = ctx.createBufferSource();
    clkSrc.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(4.5, now);
    var cg = ctx.createGain();
    cg.gain.setValueAtTime(0.32, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
    clkSrc.connect(bp); bp.connect(cg); cg.connect(masterGain);
    clkSrc.start(now, Math.random() * 0.8, 0.028);

    // Low console chassis thud
    var th = ctx.createOscillator();
    th.type = 'triangle';
    th.frequency.setValueAtTime(165, now);
    th.frequency.exponentialRampToValueAtTime(58, now + 0.03);
    var tg = ctx.createGain();
    tg.gain.setValueAtTime(0.16, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    th.connect(tg); tg.connect(masterGain);
    th.start(now); th.stop(now + 0.04);

    // Brief analog static snow pop
    playStaticBurst(0.09, 0.13);
  }

  function playStaticBurst(duration, level, stinger) {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    var now = ctx.currentTime;
    var dur = duration || 0.14;
    var lvl = level || 0.15;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650 + Math.random() * 1400, now);
    filter.Q.setValueAtTime(0.65, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(lvl, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(stinger ? window.AntologiMix.impactBus(masterGain) : masterGain);
    src.start(now, Math.random() * 1.2, dur + 0.02);
  }

  // Heavy relay clack + halogen floodlight discharge hum
  function playFloodlight() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.068);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.34, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + 0.1);

    var z = ctx.createOscillator();
    z.type = 'sawtooth';
    z.frequency.setValueAtTime(178, now + 0.015);
    z.frequency.exponentialRampToValueAtTime(88, now + 0.42);
    var zf = ctx.createBiquadFilter();
    zf.type = 'bandpass';
    zf.frequency.setValueAtTime(880, now);
    var zg = ctx.createGain();
    zg.gain.setValueAtTime(0.14, now + 0.015);
    zg.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    z.connect(zf); zf.connect(zg); zg.connect(masterGain);
    z.start(now + 0.015); z.stop(now + 0.48);
  }

  // Player-struck Pos Ronda hollow bamboo KENTONGAN (strong dual-cavity + wet kampung echoes)
  function playPlayerKentongan() {
    if (!isReady || isMuted || isPaused || !ctx) return;
    var now = ctx.currentTime;
    var hits = [0, 0.22, 0.44];
    for (var i = 0; i < hits.length; i++) {
      var t = now + hits[i];
      var pitch = i === 1 ? 1.04 : 1.0;

      // Primary hollow bamboo slit resonance (~268 Hz)
      var o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(274 * pitch, t);
      o1.frequency.exponentialRampToValueAtTime(244 * pitch, t + 0.22);

      // Upper wood cavity harmonic (~564 Hz)
      var o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(568 * pitch, t);
      o2.frequency.exponentialRampToValueAtTime(510 * pitch, t + 0.14);

      // Mallet wood impact click (noise impulse)
      var nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuffer;
      var nf = ctx.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.setValueAtTime(1280, t);
      nf.Q.setValueAtTime(3.2, t);
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.34, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
      nSrc.connect(nf); nf.connect(ng); ng.connect(masterGain);
      nSrc.start(t, Math.random() * 0.8, 0.04);

      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.42, t);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.18, t);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

      o1.connect(g1); g1.connect(masterGain);
      o2.connect(g2); g2.connect(masterGain);
      o1.start(t); o2.start(t);
      o1.stop(t + 0.28); o2.stop(t + 0.17);

      // Slap-back kampung alley echo (+240ms left, +460ms right)
      var echoes = [{ d: 0.24, pan: -0.58, amp: 0.11 }, { d: 0.46, pan: 0.58, amp: 0.05 }];
      for (var e = 0; e < echoes.length; e++) {
        var eT = t + echoes[e].d;
        var p = makePanner(echoes[e].pan);
        p.connect(masterGain);
        var oe = ctx.createOscillator();
        oe.type = 'sine';
        oe.frequency.setValueAtTime(258 * pitch, eT);
        oe.frequency.exponentialRampToValueAtTime(232 * pitch, eT + 0.18);
        var ge = ctx.createGain();
        ge.gain.setValueAtTime(echoes[e].amp, eT);
        ge.gain.exponentialRampToValueAtTime(0.0001, eT + 0.20);
        oe.connect(ge); ge.connect(p);
        oe.start(eT); oe.stop(eT + 0.22);
      }
    }
  }

  // Analog RF frequency resync burst (filtered noise sweep, no electronic beep!)
  function playResetSignal() {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(480, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.22);
    bp.frequency.exponentialRampToValueAtTime(820, now + 0.48);
    bp.Q.setValueAtTime(3.2, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    src.connect(bp); bp.connect(g); g.connect(masterGain);
    src.start(now, Math.random() * 0.6, 0.55);

    playCamSwitch();
  }

  function playPowerToggle(turningOn) {
    if (!isReady || isMuted || isPaused) return;
    if (proAudio) proAudio.playFoley('kunci', 0.18);
    var now = ctx.currentTime;

    // Heavy bakelite breaker clunk
    var thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(turningOn ? 115 : 150, now);
    thump.frequency.exponentialRampToValueAtTime(38, now + 0.12);
    var tg = ctx.createGain();
    tg.gain.setValueAtTime(0.30, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    thump.connect(tg); tg.connect(masterGain);
    thump.start(now); thump.stop(now + 0.15);

    // Subtle CRT flyback capacitor discharge
    var crt = ctx.createOscillator();
    crt.type = 'sine';
    if (turningOn) {
      crt.frequency.setValueAtTime(1100, now);
      crt.frequency.exponentialRampToValueAtTime(6200, now + 0.26);
    } else {
      crt.frequency.setValueAtTime(5400, now);
      crt.frequency.exponentialRampToValueAtTime(240, now + 0.28);
    }
    var cg = ctx.createGain();
    cg.gain.setValueAtTime(0.036, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
    crt.connect(cg); cg.connect(masterGain);
    crt.start(now); crt.stop(now + 0.32);
  }

  function playCurtain(closing) {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('kain', 0.24, 0.8);
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(closing ? 1350 : 820, now);
    filter.frequency.linearRampToValueAtTime(closing ? 620 : 1480, now + 0.28);
    filter.Q.setValueAtTime(1.5, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    src.connect(filter); filter.connect(g); g.connect(masterGain);
    src.start(now, 0.2, 0.35);

    // Wooden latch bolt click when sealing
    if (closing) {
      var bolt = ctx.createOscillator();
      bolt.type = 'triangle';
      bolt.frequency.setValueAtTime(290, now + 0.16);
      bolt.frequency.exponentialRampToValueAtTime(95, now + 0.22);
      var bg = ctx.createGain();
      bg.gain.setValueAtTime(0.22, now + 0.16);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      bolt.connect(bg); bg.connect(masterGain);
      bolt.start(now + 0.16); bolt.stop(now + 0.25);
    }
  }

  // Stick-slip wood creak (rocking chair / rusted gate / well pulley)
  function playRockingCreak() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(112, now);
    osc.frequency.linearRampToValueAtTime(86, now + 0.35);
    osc.frequency.linearRampToValueAtTime(126, now + 0.65);

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.Q.setValueAtTime(8.0, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.088, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc.connect(filter); filter.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + 0.72);
  }

  // Binaural left/right glass & wooden frame knocking
  function playWindowKnock(panVal, urgent) {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var pan = makePanner(panVal || 0);
    pan.connect(masterGain);

    var knocks = proAudio ? [0, 0.44, 0.88] : (urgent ? [0, 0.16, 0.31] : [0, 0.24, 0.46]);
    for (var i = 0; i < knocks.length; i++) {
      var t = now + knocks[i];

      if (!proAudio) {
        var osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(urgent ? 250 : 205, t);
        osc.frequency.exponentialRampToValueAtTime(75, t + 0.065);
        var g = ctx.createGain();
        g.gain.setValueAtTime(urgent ? 0.44 : 0.34, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        osc.connect(g); g.connect(pan);
        osc.start(t); osc.stop(t + 0.09);
      }

      // Cold pane glass rattle transient
      var glass = ctx.createOscillator();
      glass.type = 'sine';
      glass.frequency.setValueAtTime(1240 + i * 75, t);
      var gg = ctx.createGain();
      gg.gain.setValueAtTime(urgent ? 0.13 : 0.09, t);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      glass.connect(gg); gg.connect(pan);
      glass.start(t); glass.stop(t + 0.055);
    }
  }

  function playFootstepsLeave(startPan) {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    var now = ctx.currentTime;
    var steps = 5;
    for (var i = 0; i < steps; i++) {
      var t = now + i * 0.44;
      var vol = 0.24 * Math.pow(0.68, i);
      var pan = makePanner((startPan || 0) * (1 - i * 0.12));
      pan.connect(masterGain);

      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(460 + (i % 2) * 140, t);
      f.Q.setValueAtTime(1.8, t);

      var g = ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      src.connect(f); f.connect(g); g.connect(pan);
      src.start(t, (i * 0.23) % 1.4, 0.18);
    }
  }

  // Distant eerie unexplained kampung kentongan (when threat arrives)
  function playKentongan() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var hits = [0, 0.56, 0.84, 1.6];
    for (var i = 0; i < hits.length; i++) {
      var t = now + hits[i];
      var panVal = i % 2 === 0 ? -0.55 : 0.55;
      var pan = makePanner(panVal);
      pan.connect(masterGain);

      var o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(236, t);
      o1.frequency.exponentialRampToValueAtTime(210, t + 0.22);

      var o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(492, t);
      o2.frequency.exponentialRampToValueAtTime(448, t + 0.14);

      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.30, t);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.14, t);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

      o1.connect(g1); o2.connect(g2);
      g1.connect(pan); g2.connect(pan);
      o1.start(t); o2.start(t);
      o1.stop(t + 0.28); o2.stop(t + 0.17);
    }
  }

  // Authentic walkie-talkie HT squelch crackle (no synthetic alarm beep)
  function playRadioSquelch(eerie) {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    if (proAudio) proAudio.playFoley('radio', 0.13, -0.4, 0.85);
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(eerie ? 1480 : 2100, now);
    bp.Q.setValueAtTime(2.6, now);

    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.18, now + 0.014);
    sg.gain.setValueAtTime(0.13, now + 0.11);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    src.connect(bp); bp.connect(sg); sg.connect(masterGain);
    src.start(now, Math.random() * 1.1, 0.22);

    // Physical PTT mic button click
    var click = ctx.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(eerie ? 380 : 540, now + 0.02);
    click.frequency.exponentialRampToValueAtTime(120, now + 0.055);
    var cg = ctx.createGain();
    cg.gain.setValueAtTime(0.12, now + 0.02);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    click.connect(cg); cg.connect(masterGain);
    click.start(now + 0.02); click.stop(now + 0.065);
  }

  function playDogHowl() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var pan = makePanner(Math.random() < 0.5 ? -0.68 : 0.68);
    pan.connect(masterGain);

    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(295, now);
    osc.frequency.exponentialRampToValueAtTime(530, now + 0.65);
    osc.frequency.linearRampToValueAtTime(500, now + 1.45);
    osc.frequency.exponentialRampToValueAtTime(260, now + 2.45);

    var lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.4, now);
    var lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(9, now);
    lfo.connect(lfoGain); lfoGain.connect(osc.frequency);

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(2.6, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.10, now + 0.55);
    g.gain.setValueAtTime(0.088, now + 1.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.55);

    osc.connect(filter); filter.connect(g); g.connect(pan);
    osc.start(now); lfo.start(now);
    osc.stop(now + 2.6); lfo.stop(now + 2.6);
  }

  function playThunder(intensity) {
    if (!isReady || isMuted || isPaused || !brownBuffer) return;
    if (proAudio) proAudio.playFoley('petir', 0.28, -0.9);
    var now = ctx.currentTime;
    var lvl = 0.22 + (intensity || 0.6) * 0.22;

    var src = ctx.createBufferSource();
    src.buffer = brownBuffer;
    src.loop = true;

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, now);
    lp.frequency.exponentialRampToValueAtTime(58, now + 2.2);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(lvl, now + 0.14);
    g.gain.linearRampToValueAtTime(lvl * 0.68, now + 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.45);

    src.connect(lp); lp.connect(g); g.connect(masterGain);
    src.start(now, Math.random() * 0.8, 2.5);
  }

  function playGamelanPelog() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var notes = [311.1, 293.7, 466.2, 349.2, 291.5];
    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.72;
      var freq = notes[i] + (Math.random() * 4 - 2);
      var pan = makePanner(Math.sin(i * 1.4) * 0.65);
      pan.connect(masterGain);

      var carrier = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, t);

      var mod = ctx.createOscillator();
      mod.type = 'sine';
      mod.frequency.setValueAtTime(freq * 2.76, t);

      var modGain = ctx.createGain();
      modGain.gain.setValueAtTime(freq * 1.4, t);
      modGain.gain.exponentialRampToValueAtTime(12, t + 0.9);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(0.19, t + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);

      mod.connect(modGain); modGain.connect(carrier.frequency);
      carrier.connect(env); env.connect(pan);
      carrier.start(t); mod.start(t);
      carrier.stop(t + 1.6); mod.stop(t + 1.6);
    }
  }

  function playHeartbeat(intensity) {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var lvl = 0.14 + (intensity || 0.5) * 0.24;

    var beats = [0, 0.2];
    for (var i = 0; i < beats.length; i++) {
      var t = now + beats[i];
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 56 : 47, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.14);

      var g = ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? lvl : lvl * 0.72, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(g); g.connect(masterGain);
      osc.start(t); osc.stop(t + 0.18);
    }
  }

  function playWhisper() {
    if (!isReady || isMuted || isPaused || !noiseBuffer) return;
    var now = ctx.currentTime;
    var pan = makePanner(Math.random() < 0.5 ? -0.75 : 0.75);
    pan.connect(masterGain);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1380, now);
    f.frequency.linearRampToValueAtTime(2150, now + 0.45);
    f.frequency.linearRampToValueAtTime(920, now + 0.95);
    f.Q.setValueAtTime(6.8, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    src.connect(f); f.connect(g); g.connect(pan);
    src.start(now, Math.random() * 0.8, 1.05);
  }

  function playJumpscare() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;

    var sub = ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(108, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.65);
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.56, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    sub.connect(sg); sg.connect(window.AntologiMix.impactBus(masterGain));
    sub.start(now); sub.stop(now + 0.74);

    var freqs = [570, 612, 1160, 1680];
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      o.type = i % 2 === 0 ? 'sawtooth' : 'square';
      o.frequency.setValueAtTime(freqs[i], now);
      o.frequency.linearRampToValueAtTime(freqs[i] * 0.80, now + 0.75);
      var og = ctx.createGain();
      og.gain.setValueAtTime(0.14, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      o.connect(og); og.connect(window.AntologiMix.impactBus(masterGain));
      o.start(now); o.stop(now + 0.8);
    }

    playStaticBurst(0.76, 0.34, true);
  }

  function playDawnChime() {
    if (!isReady || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var chord = [261.63, 329.63, 392.0, 523.25];
    for (var i = 0; i < chord.length; i++) {
      var t = now + i * 0.16;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(chord[i], t);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g); g.connect(masterGain);
      o.start(t); o.stop(t + 2.5);
    }
  }

  function haptic(pattern, shakeType) {
    try {
      var canVib = global.navigator && typeof global.navigator.vibrate === 'function' &&
        !!(global.navigator.userActivation && global.navigator.userActivation.isActive);
      if (canVib) {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}
    if (shakeType) {
      var shell = document.getElementById('phone-shell');
      if (shell) {
        var cls = shakeType === 'heavy' ? 'shake-heavy' : 'shake-light';
        shell.classList.remove('shake-light', 'shake-heavy');
        void shell.offsetWidth;
        shell.classList.add(cls);
      }
    }
  }

  global.PosAudio = {
    pro: proAudio,
    init: init,
    setMuted: setMuted,
    getMuted: getMuted,
    setPaused: setPaused,
    resetForRun: resetForRun,
    cleanupForEnd: cleanupForEnd,
    setMonitorPower: setMonitorPower,
    setTension: setTension,
    setInterference: setInterference,
    triggerVacuumSilence: triggerVacuumSilence,
    playDreadBeat: playDreadBeat,
    setCricketsSilent: setCricketsSilent,
    playCamSwitch: playCamSwitch,
    playStaticBurst: playStaticBurst,
    playFloodlight: playFloodlight,
    playPlayerKentongan: playPlayerKentongan,
    playResetSignal: playResetSignal,
    playPowerToggle: playPowerToggle,
    playCurtain: playCurtain,
    playRockingCreak: playRockingCreak,
    playWindowKnock: playWindowKnock,
    playFootstepsLeave: playFootstepsLeave,
    playKentongan: playKentongan,
    playRadioSquelch: playRadioSquelch,
    playDogHowl: playDogHowl,
    playThunder: playThunder,
    playGamelanPelog: playGamelanPelog,
    playHeartbeat: playHeartbeat,
    playWhisper: playWhisper,
    playJumpscare: playJumpscare,
    playDawnChime: playDawnChime,
    haptic: haptic
  };
})(window);
