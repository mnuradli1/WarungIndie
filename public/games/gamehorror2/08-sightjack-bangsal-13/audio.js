(function () {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var worldBus = null;
  var worldFilter = null;
  var sjGain = null;
  var sjTinnitusOsc = null;
  var sjTinnitusGain = null;
  var sjNoiseGain = null;
  var droneGain = null;
  var buzzGain = null;
  var noiseBuffer = null;

  var isInitialized = false;
  var isMuted = false;
  var isPaused = false;
  var isSightJacking = false;
  var lastSightJackActive = false;

  // HRTF 3D Hospital Reverb + 3-Formant Vocal Horror Engine
  var proAudio = (window.HorrorAudioPro && typeof window.HorrorAudioPro.create === 'function')
    ? window.HorrorAudioPro.create('hospital')
    : null;

  function createNoiseBuffer(audioCtx) {
    var length = Math.floor(audioCtx.sampleRate * 2);
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var b0 = 0;
    var b1 = 0;
    var b2 = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.35) * 0.14;
    }
    return buffer;
  }

  function updateMasterGain() {
    if (!ctx || !masterGain) return;
    var now = ctx.currentTime;
    var target = (isMuted || isPaused) ? 0.0001 : 0.9;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(target, now, 0.04);
  }

  function createPanner(pan) {
    var clamped = Math.max(-1, Math.min(1, pan || 0));
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = clamped;
      return p;
    }
    return ctx.createGain();
  }

  function init() {
    if (isInitialized) {
      if (ctx && ctx.state === 'suspended' && !isPaused) {
        ctx.resume().catch(function () {});
      }
      if (proAudio) {
        proAudio.ensure(ctx, masterGain);
        proAudio.setMuted(isMuted);
      }
      return;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      ctx = new AudioCtx();
    } catch (e) {
      return;
    }

    noiseBuffer = createNoiseBuffer(ctx);

    masterGain = ctx.createGain();
    masterGain.gain.value = (isMuted || isPaused) ? 0.0001 : 0.9;
    masterGain.connect(ctx.destination);

    // World ambience & SFX bus (muffles when Sight-Jacking)
    worldFilter = ctx.createBiquadFilter();
    worldFilter.type = 'lowpass';
    worldFilter.frequency.value = 14000;
    worldFilter.Q.value = 0.7;

    worldBus = ctx.createGain();
    worldBus.gain.value = 1.0;
    worldBus.connect(worldFilter);
    worldFilter.connect(masterGain);

    // 1. Sub-bass dread drone (43Hz + 45.5Hz beating)
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.12;
    var droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 135;

    var osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 43;
    var osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 45.6;

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(worldBus);
    osc1.start();
    osc2.start();

    // 2. Fluorescent hospital bulb buzz (100Hz + 200Hz)
    buzzGain = ctx.createGain();
    buzzGain.gain.value = 0.025;
    var buzzFilter = ctx.createBiquadFilter();
    buzzFilter.type = 'bandpass';
    buzzFilter.frequency.value = 220;
    buzzFilter.Q.value = 3.2;

    var buzzOsc = ctx.createOscillator();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.value = 100;
    buzzOsc.connect(buzzFilter);
    buzzFilter.connect(buzzGain);
    buzzGain.connect(worldBus);
    buzzOsc.start();

    // 3. Hollow corridor air / vent hiss
    var ventSrc = ctx.createBufferSource();
    ventSrc.buffer = noiseBuffer;
    ventSrc.loop = true;
    var ventFilter = ctx.createBiquadFilter();
    ventFilter.type = 'bandpass';
    ventFilter.frequency.value = 340;
    ventFilter.Q.value = 1.6;
    var ventGain = ctx.createGain();
    ventGain.gain.value = 0.055;
    ventSrc.connect(ventFilter);
    ventFilter.connect(ventGain);
    ventGain.connect(worldBus);
    ventSrc.start();

    // 4. Sight-Jack dedicated static + tinnitus hum bus
    sjGain = ctx.createGain();
    sjGain.gain.value = 0.0001;
    sjGain.connect(masterGain);

    var sjNoise = ctx.createBufferSource();
    sjNoise.buffer = noiseBuffer;
    sjNoise.loop = true;
    var sjFilter = ctx.createBiquadFilter();
    sjFilter.type = 'bandpass';
    sjFilter.frequency.value = 1450;
    sjFilter.Q.value = 0.9;
    sjNoiseGain = ctx.createGain();
    sjNoiseGain.gain.value = 0.36;
    sjNoise.connect(sjFilter);
    sjFilter.connect(sjNoiseGain);
    sjNoiseGain.connect(sjGain);
    sjNoise.start();

    sjTinnitusOsc = ctx.createOscillator();
    sjTinnitusOsc.type = 'sine';
    sjTinnitusOsc.frequency.value = 3380;
    sjTinnitusGain = ctx.createGain();
    sjTinnitusGain.gain.value = 0.022;
    sjTinnitusOsc.connect(sjTinnitusGain);
    sjTinnitusGain.connect(sjGain);
    sjTinnitusOsc.start();

    isInitialized = true;
    if (proAudio) {
      proAudio.ensure(ctx, masterGain);
      proAudio.setMuted(isMuted);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }

  function setMuted(muted) {
    isMuted = !!muted;
    updateMasterGain();
    if (proAudio) {
      proAudio.setMuted(isMuted);
    }
  }

  function setPaused(paused) {
    isPaused = !!paused;
    updateMasterGain();
    if (!ctx) return;
    if (isPaused) {
      if (ctx.state === 'running') {
        ctx.suspend().catch(function () {});
      }
    } else {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
    }
  }

  function setAmbience(flickerAmount, dangerLevel) {
    if (!isInitialized || !ctx) return;
    var now = ctx.currentTime;
    var buzzTarget = 0.015 + Math.max(0, Math.min(1, flickerAmount)) * 0.065;
    var droneTarget = 0.1 + Math.max(0, Math.min(1, dangerLevel)) * 0.16;
    buzzGain.gain.setTargetAtTime(buzzTarget, now, 0.06);
    droneGain.gain.setTargetAtTime(droneTarget, now, 0.12);
  }

  function playStaticBurst(duration, vol) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + duration);
    filter.Q.value = 1.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  function setSightJack(active, intensity) {
    isSightJacking = !!active;
    if (!isInitialized || !ctx) return;
    var now = ctx.currentTime;
    var level = Math.max(0, Math.min(1, intensity || 0));

    if (isSightJacking !== lastSightJackActive) {
      lastSightJackActive = isSightJacking;
      if (isSightJacking) {
        playStaticBurst(0.18, 0.42);
      } else {
        playStaticBurst(0.09, 0.22);
      }
    }

    if (isSightJacking) {
      worldFilter.frequency.setTargetAtTime(420, now, 0.05);
      sjGain.gain.setTargetAtTime(0.45 + level * 0.35, now, 0.05);
      sjTinnitusOsc.frequency.setTargetAtTime(3250 + level * 650, now, 0.08);
      sjTinnitusGain.gain.setTargetAtTime(0.018 + level * 0.032, now, 0.08);
    } else {
      worldFilter.frequency.setTargetAtTime(14000, now, 0.07);
      sjGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
  }

  function playMonsterStep(pan, proximity) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var prox = Math.max(0.05, Math.min(1, proximity || 0));
    var now = ctx.currentTime;
    var panner = createPanner(pan);
    panner.connect(worldBus);

    // 1. Wet heeled footstep thud
    var thudOsc = ctx.createOscillator();
    thudOsc.type = 'sine';
    thudOsc.frequency.setValueAtTime(115 + prox * 35, now);
    thudOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);

    var thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.001, now);
    thudGain.gain.linearRampToValueAtTime(0.28 * prox, now + 0.015);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    thudOsc.connect(thudGain);
    thudGain.connect(panner);
    thudOsc.start(now);
    thudOsc.stop(now + 0.19);

    // 2. Dragging rusted IV-pole metallic scrape
    var scrapeSrc = ctx.createBufferSource();
    scrapeSrc.buffer = noiseBuffer;
    var scrapeFilter = ctx.createBiquadFilter();
    scrapeFilter.type = 'bandpass';
    scrapeFilter.frequency.setValueAtTime(2100 + Math.random() * 500, now + 0.03);
    scrapeFilter.frequency.exponentialRampToValueAtTime(1150, now + 0.28);
    scrapeFilter.Q.value = 9.5;

    var scrapeGain = ctx.createGain();
    scrapeGain.gain.setValueAtTime(0.0001, now);
    scrapeGain.gain.linearRampToValueAtTime(0.18 * prox, now + 0.05);
    scrapeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);

    scrapeSrc.connect(scrapeFilter);
    scrapeFilter.connect(scrapeGain);
    scrapeGain.connect(panner);
    scrapeSrc.start(now, Math.random() * 1.2, 0.33);
  }

  function playPlayerStep() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 320;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    src.connect(f);
    f.connect(g);
    g.connect(worldBus);
    src.start(now, Math.random(), 0.09);
  }

  function playHeartbeat(intensity) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var level = Math.max(0.15, Math.min(1, intensity || 0.4));
    var now = ctx.currentTime;

    function beat(offset, peakFreq, vol) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(peakFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(vol, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.19);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.21);
    }

    beat(0, 62, 0.36 * level);
    beat(0.19, 52, 0.24 * level);
  }

  function playPagingChime() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    // Distant detuned Indonesian hospital PA chime (pelog-ish eerie minor drop)
    var notes = [587.3, 466.1, 341.0];
    notes.forEach(function (freq, idx) {
      var t = now + idx * 0.48;
      var carrier = ctx.createOscillator();
      var mod = ctx.createOscillator();
      var modGain = ctx.createGain();
      var outGain = ctx.createGain();
      var filter = ctx.createBiquadFilter();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, t);
      carrier.frequency.linearRampToValueAtTime(freq * 0.975, t + 1.4);

      mod.type = 'sine';
      mod.frequency.value = freq * 2.71;
      modGain.gain.setValueAtTime(freq * 0.35, t);
      modGain.gain.exponentialRampToValueAtTime(1, t + 1.1);

      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 1.4;

      outGain.gain.setValueAtTime(0.001, t);
      outGain.gain.linearRampToValueAtTime(0.075, t + 0.03);
      outGain.gain.exponentialRampToValueAtTime(0.0005, t + 1.65);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(filter);
      filter.connect(outGain);
      outGain.connect(worldBus);

      carrier.start(t);
      mod.start(t);
      carrier.stop(t + 1.7);
      mod.stop(t + 1.7);
    });
  }

  function playSpotScare() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;

    // Raspy wet breathing shriek
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(720, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.28);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.72);
    bp.Q.value = 4.2;

    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.45, now + 0.05);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    src.connect(bp);
    bp.connect(ng);
    ng.connect(masterGain);
    src.start(now, 0.1, 0.8);

    // Dissonant stinger violin/metal bow
    [524, 559].forEach(function (f) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.frequency.linearRampToValueAtTime(f * 1.12, now + 0.55);
      var lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 1400;
      lp.Q.value = 2.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      o.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 0.65);
    });
  }

  function playSightJackSelfShock() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    playStaticBurst(0.25, 0.52);

    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.45);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  function playFuseTick() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(hp);
    hp.connect(g);
    g.connect(worldBus);
    src.start(now, Math.random(), 0.08);
  }

  function playFuseComplete() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    // Heavy breaker clunk
    var o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(160, now);
    o.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    o.connect(g);
    g.connect(worldBus);
    o.start(now);
    o.stop(now + 0.2);

    // Power hum surge
    var hum = ctx.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(75, now + 0.06);
    hum.frequency.exponentialRampToValueAtTime(150, now + 0.45);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    var hg = ctx.createGain();
    hg.gain.setValueAtTime(0.001, now + 0.06);
    hg.gain.linearRampToValueAtTime(0.14, now + 0.15);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    hum.connect(lp);
    lp.connect(hg);
    hg.connect(worldBus);
    hum.start(now + 0.06);
    hum.stop(now + 0.65);
  }

  function playHideToggle(entering) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(entering ? 820 : 1150, now);
    bp.frequency.linearRampToValueAtTime(entering ? 420 : 680, now + 0.22);
    bp.Q.value = 1.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(bp);
    bp.connect(g);
    g.connect(worldBus);
    src.start(now, Math.random(), 0.26);
  }

  function playPaperRustle() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2800;
    hp.Q.value = 1.1;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(now, 0.4, 0.18);
  }

  function playElevatorReady() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    // Crisp hospital elevator DING!
    [987.7, 1975.5].forEach(function (f, i) {
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.22 : 0.08, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 1.8);
      o.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 1.85);
    });
  }

  function playElevatorEscape() {
    playElevatorReady();
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    // Mechanical door closing rumble
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 220;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now + 0.15);
    g.gain.linearRampToValueAtTime(0.28, now + 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(now + 0.15, 0, 1.35);
  }

  function playDeathScare() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    playStaticBurst(0.65, 0.65);

    var freqs = [190, 203, 610, 648];
    freqs.forEach(function (f) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 0.62, now + 0.9);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      o.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 1.0);
    });
  }

  function playTabReturnWhisper() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.linearRampToValueAtTime(700, now + 0.65);
    bp.Q.value = 5.0;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, 0.2, 0.75);
  }

  function haptic(pattern, shakeSize) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}

    if (shakeSize) {
      var shell = document.getElementById('phone-shell');
      if (shell) {
        var cls = shakeSize === 'lg' ? 'shake-lg' : 'shake-sm';
        shell.classList.remove('shake-sm', 'shake-lg');
        // Force reflow so rapid shakes retrigger
        void shell.offsetWidth;
        shell.classList.add(cls);
      }
    }
  }

  function setInfrasound(tension) {
    if (!proAudio || !isInitialized) return;
    proAudio.setInfrasound((isPaused || isMuted) ? 0 : (tension || 0));
  }

  function playVocalHorror(type, relX, relY, relZ, intensity) {
    if (!proAudio || !isInitialized || isMuted || isPaused) return;
    proAudio.playVocalHorror(type, relX, relY, relZ, intensity);
  }

  function triggerVacuumSilence(durationSec) {
    if (!proAudio || !isInitialized || isMuted || isPaused) return;
    proAudio.triggerVacuumSilence(durationSec || 1.2, worldBus);
  }

  function playFalseCue(kind) {
    if (!proAudio || !isInitialized || isMuted || isPaused) return;
    proAudio.playFalseCue(kind);
  }

  function getProAudio() {
    return proAudio;
  }

  window.HospitalAudio = {
    init: init,
    setMuted: setMuted,
    setPaused: setPaused,
    setAmbience: setAmbience,
    setInfrasound: setInfrasound,
    setSightJack: setSightJack,
    playMonsterStep: playMonsterStep,
    playPlayerStep: playPlayerStep,
    playHeartbeat: playHeartbeat,
    playPagingChime: playPagingChime,
    playSpotScare: playSpotScare,
    playSightJackSelfShock: playSightJackSelfShock,
    playFuseTick: playFuseTick,
    playFuseComplete: playFuseComplete,
    playHideToggle: playHideToggle,
    playPaperRustle: playPaperRustle,
    playElevatorReady: playElevatorReady,
    playElevatorEscape: playElevatorEscape,
    playDeathScare: playDeathScare,
    playTabReturnWhisper: playTabReturnWhisper,
    playVocalHorror: playVocalHorror,
    triggerVacuumSilence: triggerVacuumSilence,
    playFalseCue: playFalseCue,
    getProAudio: getProAudio,
    haptic: haptic
  };
})();
