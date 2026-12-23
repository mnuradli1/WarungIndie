/* SHIFT MALAM: CCTV POS RONDA — Pure Procedural Web Audio Engine */
(function (global) {
  'use strict';

  var AudioCtx = global.AudioContext || global.webkitAudioContext;

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var noiseBuffer = null;
  var brownBuffer = null;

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
  var windGain = null;

  // Dynamic state
  var cricketsSilent = false;
  var monitorOn = true;
  var cricketTimer = null;
  var tensionLevel = 0; // 0..1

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
      last = (last + 0.035 * white) / 1.035;
      bData[j] = last * 3.1;
    }

    noiseBuffer = wBuf;
    brownBuffer = bBuf;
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

    // 1. Sub-bass dread drone (45 Hz + 47.4 Hz beating)
    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.055, now);

    var droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(115, now);

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sine';
    droneOsc1.frequency.setValueAtTime(45, now);

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.setValueAtTime(47.3, now);

    var osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.28;

    droneOsc1.connect(droneFilter);
    droneOsc2.connect(osc2Gain);
    osc2Gain.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);

    droneOsc1.start(now);
    droneOsc2.start(now);

    // 2. CRT / CCTV electrical hum + faint static floor
    humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.022, now);

    humOsc = ctx.createOscillator();
    humOsc.type = 'sawtooth';
    humOsc.frequency.setValueAtTime(100, now);

    var humFilter = ctx.createBiquadFilter();
    humFilter.type = 'bandpass';
    humFilter.frequency.setValueAtTime(120, now);
    humFilter.Q.setValueAtTime(3.2, now);

    humOsc.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(masterGain);
    humOsc.start(now);

    var staticSrc = ctx.createBufferSource();
    staticSrc.buffer = noiseBuffer;
    staticSrc.loop = true;

    var staticFilter = ctx.createBiquadFilter();
    staticFilter.type = 'bandpass';
    staticFilter.frequency.setValueAtTime(2800, now);
    staticFilter.Q.setValueAtTime(0.7, now);

    staticGain = ctx.createGain();
    staticGain.gain.setValueAtTime(0.012, now);

    staticSrc.connect(staticFilter);
    staticFilter.connect(staticGain);
    staticGain.connect(masterGain);
    staticSrc.start(now);

    // 3. Night wind & drizzle outside tin roof
    var windSrc = ctx.createBufferSource();
    windSrc.buffer = brownBuffer;
    windSrc.loop = true;

    var windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(420, now);
    windFilter.Q.setValueAtTime(0.9, now);

    windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.055, now);

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSrc.start(now);

    scheduleCrickets();
  }

  function scheduleCrickets() {
    if (cricketTimer) clearTimeout(cricketTimer);
    var delay = 650 + Math.random() * 1450;
    cricketTimer = setTimeout(function () {
      if (isReady && !isMuted && !isPaused && !cricketsSilent && ctx && ctx.state === 'running') {
        playCricketChirp();
      }
      scheduleCrickets();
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
    var baseFreq = 4150 + Math.random() * 380;
    osc.frequency.setValueAtTime(baseFreq, now);

    // 3 quick insect pulses
    var pulses = 2 + Math.floor(Math.random() * 2);
    for (var i = 0; i < pulses; i++) {
      var t = now + i * 0.055;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.016, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.044);
    }

    osc.connect(g);
    g.connect(pan);
    pan.connect(masterGain);

    osc.start(now);
    osc.stop(now + pulses * 0.055 + 0.06);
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
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.85, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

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
      masterGain.gain.setTargetAtTime((isMuted || isPaused) ? 0 : 0.85, ctx.currentTime, 0.04);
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
      masterGain.gain.setTargetAtTime((isMuted || isPaused) ? 0 : 0.85, ctx.currentTime, 0.05);
    }
    if (proAudio) {
      proAudio.setMuted(isMuted || isPaused);
    }
  }

  function setMonitorPower(isOn) {
    monitorOn = !!isOn;
    if (!ctx || !humGain || !staticGain) return;
    var now = ctx.currentTime;
    humGain.gain.setTargetAtTime(monitorOn ? 0.022 : 0.0001, now, 0.06);
    staticGain.gain.setTargetAtTime(monitorOn ? (0.012 + tensionLevel * 0.028) : 0.0001, now, 0.06);
  }

  function setTension(level) {
    tensionLevel = Math.max(0, Math.min(1, level));
    if (proAudio) {
      proAudio.setInfrasound(tensionLevel);
    }
    if (!ctx || !droneGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.05 + tensionLevel * 0.14, now, 0.25);
    if (staticGain && monitorOn) {
      staticGain.gain.setTargetAtTime(0.012 + tensionLevel * 0.035, now, 0.2);
    }
  }

  function triggerVacuumSilence(durationSec) {
    if (!isReady || isMuted || isPaused) return;
    if (proAudio) {
      proAudio.triggerVacuumSilence(durationSec || 1.3, masterGain);
    }
  }

  function setCricketsSilent(silent) {
    cricketsSilent = !!silent;
  }

  function playCamSwitch() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;

    // Mechanical relay click
    var osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.032);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.045);

    // Brief analog static pop
    playStaticBurst(0.08, 0.12);
  }

  function playStaticBurst(duration, level) {
    if (!isReady || isMuted || !noiseBuffer) return;
    var now = ctx.currentTime;
    var dur = duration || 0.14;
    var lvl = level || 0.15;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600 + Math.random() * 1400, now);
    filter.Q.setValueAtTime(0.6, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(lvl, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.2, dur + 0.02);
  }

  function playFloodlight() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;

    // Heavy relay CLACK
    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.07);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.1);

    // High-voltage xenon/halogen discharge hum
    var z = ctx.createOscillator();
    z.type = 'sawtooth';
    z.frequency.setValueAtTime(185, now + 0.015);
    z.frequency.exponentialRampToValueAtTime(92, now + 0.42);
    var zf = ctx.createBiquadFilter();
    zf.type = 'bandpass';
    zf.frequency.setValueAtTime(900, now);
    var zg = ctx.createGain();
    zg.gain.setValueAtTime(0.14, now + 0.015);
    zg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    z.connect(zf);
    zf.connect(zg);
    zg.connect(masterGain);
    z.start(now + 0.015);
    z.stop(now + 0.46);
  }

  function playResetSignal() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.45);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.5);

    playStaticBurst(0.36, 0.18);
  }

  function playPowerToggle(turningOn) {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;

    // Physical switch clunk
    var thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(turningOn ? 110 : 145, now);
    thump.frequency.exponentialRampToValueAtTime(40, now + 0.12);
    var tg = ctx.createGain();
    tg.gain.setValueAtTime(0.28, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    thump.connect(tg);
    tg.connect(masterGain);
    thump.start(now);
    thump.stop(now + 0.15);

    // CRT flyback whine up or down
    var crt = ctx.createOscillator();
    crt.type = 'sine';
    if (turningOn) {
      crt.frequency.setValueAtTime(900, now);
      crt.frequency.exponentialRampToValueAtTime(5800, now + 0.28);
    } else {
      crt.frequency.setValueAtTime(5200, now);
      crt.frequency.exponentialRampToValueAtTime(220, now + 0.3);
    }
    var cg = ctx.createGain();
    cg.gain.setValueAtTime(0.045, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    crt.connect(cg);
    cg.connect(masterGain);
    crt.start(now);
    crt.stop(now + 0.34);
  }

  function playCurtain(closing) {
    if (!isReady || isMuted || !noiseBuffer) return;
    var now = ctx.currentTime;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(closing ? 1300 : 850, now);
    filter.frequency.linearRampToValueAtTime(closing ? 650 : 1450, now + 0.28);
    filter.Q.setValueAtTime(1.4, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now, 0.2, 0.35);
  }

  function playRockingCreak() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.35);
    osc.frequency.linearRampToValueAtTime(132, now + 0.65);

    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(540, now);
    filter.Q.setValueAtTime(7.5, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  function playWindowKnock(panVal, urgent) {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    var pan = makePanner(panVal || 0);
    pan.connect(masterGain);

    // Sync glass transient with HorrorAudioPro HRTF spatial knock spacing (0.46s)
    var knocks = proAudio ? [0, 0.46, 0.92] : (urgent ? [0, 0.16, 0.31] : [0, 0.24, 0.46]);
    for (var i = 0; i < knocks.length; i++) {
      var t = now + knocks[i];

      if (!proAudio) {
        // Fallback wood/glass tap resonance when proAudio is unavailable
        var osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(urgent ? 255 : 210, t);
        osc.frequency.exponentialRampToValueAtTime(78, t + 0.065);

        var g = ctx.createGain();
        g.gain.setValueAtTime(urgent ? 0.44 : 0.34, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

        osc.connect(g);
        g.connect(pan);
        osc.start(t);
        osc.stop(t + 0.09);
      }

      // Sharp glass rattle transient layered cleanly on top of 3D HRTF wood knock
      var glass = ctx.createOscillator();
      glass.type = 'sine';
      glass.frequency.setValueAtTime(1280 + i * 70, t);
      var gg = ctx.createGain();
      gg.gain.setValueAtTime(urgent ? 0.12 : 0.09, t);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      glass.connect(gg);
      gg.connect(pan);
      glass.start(t);
      glass.stop(t + 0.055);
    }
  }

  function playFootstepsLeave(startPan) {
    if (!isReady || isMuted || !noiseBuffer) return;
    var now = ctx.currentTime;
    var steps = 5;
    for (var i = 0; i < steps; i++) {
      var t = now + i * 0.44;
      var vol = 0.22 * Math.pow(0.68, i);
      var pan = makePanner((startPan || 0) * (1 - i * 0.12));
      pan.connect(masterGain);

      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(480 + (i % 2) * 140, t);
      f.Q.setValueAtTime(1.8, t);

      var g = ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      src.connect(f);
      f.connect(g);
      g.connect(pan);
      src.start(t, (i * 0.23) % 1.4, 0.18);
    }
  }

  function playKentongan() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    // Deep hollow Indonesian bamboo slit-drum kentongan rhythm: tok ... tok-tok ... tok
    var hits = [0, 0.56, 0.84, 1.6];
    for (var i = 0; i < hits.length; i++) {
      var t = now + hits[i];
      var panVal = i % 2 === 0 ? -0.45 : 0.45;
      var pan = makePanner(panVal);
      pan.connect(masterGain);

      // Mode 1: Deep hollow bamboo body (~238 Hz)
      var o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(244, t);
      o1.frequency.exponentialRampToValueAtTime(218, t + 0.22);

      // Mode 2: Hollow slit cavity harmonic (~496 Hz)
      var o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(508, t);
      o2.frequency.exponentialRampToValueAtTime(462, t + 0.14);

      // Mode 3: Sharp woody mallet knock transient (~1140 Hz)
      var o3 = ctx.createOscillator();
      o3.type = 'square';
      o3.frequency.setValueAtTime(1140, t);
      o3.frequency.exponentialRampToValueAtTime(520, t + 0.032);
      var f3 = ctx.createBiquadFilter();
      f3.type = 'bandpass';
      f3.frequency.setValueAtTime(980, t);
      f3.Q.setValueAtTime(2.6, t);

      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.34, t);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);

      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.15, t);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

      var g3 = ctx.createGain();
      g3.gain.setValueAtTime(0.12, t);
      g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

      o1.connect(g1);
      o2.connect(g2);
      o3.connect(f3);
      f3.connect(g3);
      g1.connect(pan);
      g2.connect(pan);
      g3.connect(pan);

      o1.start(t);
      o2.start(t);
      o3.start(t);
      o1.stop(t + 0.28);
      o2.stop(t + 0.17);
      o3.stop(t + 0.05);

      // Faint outdoor alleyway slap-back echo (+210ms)
      var eT = t + 0.21;
      var oe = ctx.createOscillator();
      oe.type = 'sine';
      oe.frequency.setValueAtTime(232, eT);
      oe.frequency.exponentialRampToValueAtTime(210, eT + 0.16);
      var ge = ctx.createGain();
      ge.gain.setValueAtTime(0.065, eT);
      ge.gain.exponentialRampToValueAtTime(0.0001, eT + 0.18);
      oe.connect(ge);
      ge.connect(pan);
      oe.start(eT);
      oe.stop(eT + 0.2);
    }
  }

  function playRadioSquelch(eerie) {
    if (!isReady || isMuted || !noiseBuffer) return;
    var now = ctx.currentTime;

    // Bandpass radio static squelch burst (walkie-talkie HT crackle)
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(eerie ? 1550 : 2150, now);
    bp.Q.setValueAtTime(2.4, now);

    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.18, now + 0.015);
    sg.gain.setValueAtTime(0.14, now + 0.11);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    src.connect(bp);
    bp.connect(sg);
    sg.connect(masterGain);
    src.start(now, Math.random() * 1.1, 0.22);

    // Classic HT PTT click + roger beep chirp
    var beep = ctx.createOscillator();
    beep.type = eerie ? 'sawtooth' : 'sine';
    beep.frequency.setValueAtTime(eerie ? 1320 : 1860, now + 0.03);
    if (eerie) {
      beep.frequency.exponentialRampToValueAtTime(640, now + 0.16);
    }
    var bg = ctx.createGain();
    bg.gain.setValueAtTime(0.08, now + 0.03);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + (eerie ? 0.18 : 0.085));
    beep.connect(bg);
    bg.connect(masterGain);
    beep.start(now + 0.03);
    beep.stop(now + 0.2);
  }

  function playDogHowl() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    var pan = makePanner(Math.random() < 0.5 ? -0.68 : 0.68);
    pan.connect(masterGain);

    // Distant mournful village night dog howl (lolongan anjing)
    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(295, now);
    osc.frequency.exponentialRampToValueAtTime(535, now + 0.65);
    osc.frequency.linearRampToValueAtTime(505, now + 1.45);
    osc.frequency.exponentialRampToValueAtTime(265, now + 2.45);

    // Subtle organic throat vibrato
    var lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.4, now);
    var lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(9, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Distant outdoor lowpass + formant resonance
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.setValueAtTime(2.6, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.55);
    g.gain.setValueAtTime(0.095, now + 1.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.55);

    osc.connect(filter);
    filter.connect(g);
    g.connect(pan);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 2.6);
    lfo.stop(now + 2.6);
  }

  function playThunder(intensity) {
    if (!isReady || isMuted || !brownBuffer) return;
    var now = ctx.currentTime;
    var lvl = 0.22 + (intensity || 0.6) * 0.22;

    var src = ctx.createBufferSource();
    src.buffer = brownBuffer;
    src.loop = true;

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(210, now);
    lp.frequency.exponentialRampToValueAtTime(62, now + 2.2);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(lvl, now + 0.14);
    g.gain.linearRampToValueAtTime(lvl * 0.68, now + 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.45);

    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 0.8, 2.5);
  }

  function playGamelanPelog() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    // Detuned Javanese Pelog scale frequencies (haunting phrase)
    var notes = [311.1, 293.7, 466.2, 349.2, 291.5];
    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.72;
      var freq = notes[i] + (Math.random() * 4 - 2);
      var pan = makePanner(Math.sin(i * 1.4) * 0.65);
      pan.connect(masterGain);

      // FM bronze saron / bonang shimmer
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
      env.gain.linearRampToValueAtTime(0.2, t + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      env.connect(pan);

      carrier.start(t);
      mod.start(t);
      carrier.stop(t + 1.6);
      mod.stop(t + 1.6);
    }
  }

  function playHeartbeat(intensity) {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    var lvl = 0.14 + (intensity || 0.5) * 0.24;

    var beats = [0, 0.2];
    for (var i = 0; i < beats.length; i++) {
      var t = now + beats[i];
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 58 : 49, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.14);

      var g = ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? lvl : lvl * 0.72, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.18);
    }
  }

  function playWhisper() {
    if (!isReady || isMuted || !noiseBuffer) return;
    var now = ctx.currentTime;
    var pan = makePanner(Math.random() < 0.5 ? -0.75 : 0.75);
    pan.connect(masterGain);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1400, now);
    f.frequency.linearRampToValueAtTime(2200, now + 0.45);
    f.frequency.linearRampToValueAtTime(950, now + 0.95);
    f.Q.setValueAtTime(6.5, now);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    src.connect(f);
    f.connect(g);
    g.connect(pan);
    src.start(now, Math.random() * 0.8, 1.05);
  }

  function playJumpscare() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;

    // Sub slam
    var sub = ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.65);
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.55, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    sub.connect(sg);
    sg.connect(masterGain);
    sub.start(now);
    sub.stop(now + 0.72);

    // Dissonant shrieking cluster
    var freqs = [585, 622, 1175, 1690];
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      o.type = i % 2 === 0 ? 'sawtooth' : 'square';
      o.frequency.setValueAtTime(freqs[i], now);
      o.frequency.linearRampToValueAtTime(freqs[i] * 0.82, now + 0.75);
      var og = ctx.createGain();
      og.gain.setValueAtTime(0.14, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      o.connect(og);
      og.connect(masterGain);
      o.start(now);
      o.stop(now + 0.8);
    }

    playStaticBurst(0.75, 0.34);
  }

  function playDawnChime() {
    if (!isReady || isMuted) return;
    var now = ctx.currentTime;
    var chord = [261.63, 329.63, 392.0, 523.25];
    for (var i = 0; i < chord.length; i++) {
      var t = now + i * 0.14;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(chord[i], t);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      o.connect(g);
      g.connect(masterGain);
      o.start(t);
      o.stop(t + 2.3);
    }
  }

  function haptic(pattern, shakeType) {
    try {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(pattern);
      }
    } catch (e) {
      // Ignore vibrate errors on restricted webviews
    }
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
    setMonitorPower: setMonitorPower,
    setTension: setTension,
    triggerVacuumSilence: triggerVacuumSilence,
    setCricketsSilent: setCricketsSilent,
    playCamSwitch: playCamSwitch,
    playStaticBurst: playStaticBurst,
    playFloodlight: playFloodlight,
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
