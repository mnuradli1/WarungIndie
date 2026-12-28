/* ============================================================================
   GANG BUNTU 02:00 — Spatial 3D Binaural Alleyway Acoustic Foley Engine
   HRTF 3D + Convolver Alley Reverb + 3-Layer Rain + Trailing Footsteps +
   Sodium Lamp Ballast Hum + Tokek + Vacuum Silence + 0.35s Dread-Beat
   Zero external audio files • Pure Web Audio API
   ============================================================================ */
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
  var paused = false;
  var shakeTimer = null;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

  // Continuous ambience layers
  var droneOsc1 = null, droneOsc2 = null, droneGain = null;
  var rainTinGain = null, rainAsphaltGain = null, windGain = null;
  var lampOsc = null, lampGain = null;
  var roadOsc = null, roadGain = null;

  var cricketTimer = null;
  var cricketsSilent = false;
  var tension = 0.12;
  var PELOG_NOTES = [293.66, 316.5, 349.23, 438.0, 469.5, 551.0, 587.33];

  function createNoiseBuffer(audioCtx) {
    var sr = audioCtx.sampleRate;
    var len = Math.floor(sr * 2.5);
    var buf = audioCtx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function makeSpatial(x, y, z, sendReverb) {
    if (proAudio && proAudio.createSpatialNode) {
      return proAudio.createSpatialNode(x || 0, y || 0, z === undefined ? -0.5 : z, sendReverb !== false);
    }
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = Math.max(-1, Math.min(1, x || 0));
      sp.connect(compressor);
      return sp;
    }
    return compressor;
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
      masterGain.gain.value = muted ? 0.0001 : 0.88;

      ambienceGain = ctx.createGain();
      ambienceGain.gain.value = 1.0;

      ambienceGain.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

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

    // 1. Sub-bass nocturnal alley dread drone (41 Hz + 43.2 Hz)
    var droneLP = ctx.createBiquadFilter();
    droneLP.type = 'lowpass';
    droneLP.frequency.value = 115;

    droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0005, now);
    droneGain.gain.linearRampToValueAtTime(0.11, now + 2.2);

    droneOsc1 = ctx.createOscillator();
    droneOsc1.type = 'sine';
    droneOsc1.frequency.value = 41.0;

    droneOsc2 = ctx.createOscillator();
    droneOsc2.type = 'triangle';
    droneOsc2.frequency.value = 43.2;
    var o2g = ctx.createGain();
    o2g.gain.value = 0.35;

    droneOsc1.connect(droneLP);
    droneOsc2.connect(o2g);
    o2g.connect(droneLP);
    droneLP.connect(droneGain);
    droneGain.connect(ambienceGain);
    droneOsc1.start(now);
    droneOsc2.start(now);

    // 2. Rain Layer A — Corrugated tin roof drizzle (kanopi seng)
    var rainA = ctx.createBufferSource();
    rainA.buffer = noiseBuffer;
    rainA.loop = true;
    var bpA = ctx.createBiquadFilter();
    bpA.type = 'bandpass';
    bpA.frequency.value = 980;
    bpA.Q.value = 0.65;
    rainTinGain = ctx.createGain();
    rainTinGain.gain.setValueAtTime(0.0005, now);
    rainTinGain.gain.linearRampToValueAtTime(0.055, now + 1.8);
    rainA.connect(bpA);
    bpA.connect(rainTinGain);
    rainTinGain.connect(ambienceGain);
    rainA.start(now);

    // 3. Rain Layer B — Fine wet asphalt mist hiss
    var rainB = ctx.createBufferSource();
    rainB.buffer = noiseBuffer;
    rainB.loop = true;
    var hpB = ctx.createBiquadFilter();
    hpB.type = 'highpass';
    hpB.frequency.value = 2400;
    var lpB = ctx.createBiquadFilter();
    lpB.type = 'lowpass';
    lpB.frequency.value = 4800;
    rainAsphaltGain = ctx.createGain();
    rainAsphaltGain.gain.setValueAtTime(0.0005, now);
    rainAsphaltGain.gain.linearRampToValueAtTime(0.022, now + 2.0);
    rainB.connect(hpB);
    hpB.connect(lpB);
    lpB.connect(rainAsphaltGain);
    rainAsphaltGain.connect(ambienceGain);
    rainB.start(now, 0.7);

    // 4. Rain Layer C — Narrow alleyway low wind draft
    var windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;
    var lpW = ctx.createBiquadFilter();
    lpW.type = 'lowpass';
    lpW.frequency.value = 230;
    windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0005, now);
    windGain.gain.linearRampToValueAtTime(0.048, now + 2.5);
    windSrc.connect(lpW);
    lpW.connect(windGain);
    windGain.connect(ambienceGain);
    windSrc.start(now, 1.3);

    // 5. Sodium streetlamp 100Hz ballast hum (modulates as player walks under lamps)
    lampOsc = ctx.createOscillator();
    lampOsc.type = 'sawtooth';
    lampOsc.frequency.value = 100;
    var lampBP = ctx.createBiquadFilter();
    lampBP.type = 'bandpass';
    lampBP.frequency.value = 200;
    lampBP.Q.value = 3.2;
    lampGain = ctx.createGain();
    lampGain.gain.value = 0.006;
    lampOsc.connect(lampBP);
    lampBP.connect(lampGain);
    lampGain.connect(ambienceGain);
    lampOsc.start(now);

    // 6. Distant highway Subuh hum (fades in as you approach Gang 8)
    roadOsc = ctx.createOscillator();
    roadOsc.type = 'triangle';
    roadOsc.frequency.value = 68;
    var roadLP = ctx.createBiquadFilter();
    roadLP.type = 'lowpass';
    roadLP.frequency.value = 160;
    roadGain = ctx.createGain();
    roadGain.gain.value = 0.0001;
    roadOsc.connect(roadLP);
    roadLP.connect(roadGain);
    roadGain.connect(ambienceGain);
    roadOsc.start(now);

    scheduleCricket();
  }

  function scheduleCricket() {
    if (cricketTimer) {
      clearTimeout(cricketTimer);
      cricketTimer = null;
    }
    if (paused) return;
    var delay = 1500 + Math.random() * 2400;
    cricketTimer = setTimeout(function () {
      cricketTimer = null;
      if (paused) return;
      if (ctx && ctx.state === 'running' && !cricketsSilent && !muted && performance.now() >= vacuumUntil) {
        playCricketBurst();
      }
      scheduleCricket();
    }, delay);
  }

  function playCricketBurst() {
    if (!ctx) return;
    var now = ctx.currentTime;
    var side = (Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.45);
    var dest = makeSpatial(side, 0.2, -0.4, false);
    var pulses = 3 + Math.floor(Math.random() * 3);
    var baseFreq = 4120 + Math.random() * 340;

    for (var i = 0; i < pulses; i++) {
      var t = now + i * 0.082;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.linearRampToValueAtTime(baseFreq + 75, t + 0.042);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.015, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.052);

      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.056);
    }
  }

  function setCricketsSilent(silent) {
    if (proAudio && proAudio.mix) proAudio.mix.quiet(silent);
    cricketsSilent = !!silent;
  }

  function setLampHum(level, flickered) {
    if (!ctx || !lampGain) return;
    var v = Math.max(0.0002, Math.min(0.042, (level || 0) * 0.032));
    lampGain.gain.setTargetAtTime(v, ctx.currentTime, 0.12);
    if (flickered && !muted) playLampSputter();
  }

  function setRoadProximity(p01) {
    if (!ctx || !roadGain) return;
    var v = Math.max(0.0001, Math.min(0.055, (p01 || 0) * 0.045));
    roadGain.gain.setTargetAtTime(v, ctx.currentTime, 0.4);
  }

  function setTension(val) {
    tension = Math.max(0, Math.min(1, val || 0));
    if (proAudio) proAudio.setInfrasound(tension);
    if (!ctx || !droneGain || !rainTinGain) return;
    var now = ctx.currentTime;
    droneGain.gain.setTargetAtTime(0.08 + tension * 0.22, now, 0.35);
    rainTinGain.gain.setTargetAtTime(0.058 - tension * 0.022, now, 0.4);
  }

  function setDawnAmbience(active) {
    if (proAudio) proAudio.setInfrasound(active ? 0 : tension);
    if (!ctx || !droneGain || !rainTinGain) return;
    var now = ctx.currentTime;
    if (active) {
      setCricketsSilent(true);
      droneGain.gain.setTargetAtTime(0.012, now, 0.7);
      rainTinGain.gain.setTargetAtTime(0.018, now, 0.7);
      if (rainAsphaltGain) rainAsphaltGain.gain.setTargetAtTime(0.008, now, 0.7);
    } else {
      droneGain.gain.setTargetAtTime(0.11, now, 0.4);
      rainTinGain.gain.setTargetAtTime(0.055, now, 0.4);
    }
  }

  // Player's wet shoe step on alley asphalt/puddle
  function playStep(puddle, sideSign) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial((sideSign || 0) * 0.18, -0.8, -0.1, true);

    // Rubber heel impact (low thud)
    var thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(98 + Math.random() * 16, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.075);

    var tg = ctx.createGain();
    tg.gain.setValueAtTime(0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
    thud.connect(tg);
    tg.connect(dest);
    thud.start(now);
    thud.stop(now + 0.09);

    // Grit / puddle splash
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = puddle ? 1950 + Math.random() * 520 : 1280 + Math.random() * 340;
    bp.Q.value = puddle ? 1.2 : 1.8;

    var ng = ctx.createGain();
    ng.gain.setValueAtTime(puddle ? 0.13 : 0.065, now);
    ng.gain.exponentialRampToValueAtTime(0.0008, now + (puddle ? 0.12 : 0.075));
    src.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    src.start(now, Math.random() * 1.6, 0.14);
  }

  // Signature Stalker Trailing Footstep (HRTF 3D behind your neck, or in front if looking back!)
  function playStalkerStep(distMeters, lookingBack, dragging) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var d = Math.max(0.8, Math.min(18, distMeters || 6));
    var proximity = Math.max(0.16, Math.min(1.0, 1.0 - (d / 18)));
    var zPos = (lookingBack ? -1 : 1) * Math.max(0.45, Math.min(3.2, d * 0.26));
    var xPos = (Math.random() - 0.5) * 0.42;
    var dest = makeSpatial(xPos, -0.5, zPos, true);

    // Wet barefoot slap on damp asphalt
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(dragging ? 560 : 880, now);
    bp.frequency.exponentialRampToValueAtTime(dragging ? 310 : 520, now + (dragging ? 0.34 : 0.14));
    bp.Q.value = dragging ? 2.2 : 1.7;

    var ng = ctx.createGain();
    var dur = dragging ? 0.38 : 0.16;
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime((dragging ? 0.24 : 0.19) * proximity, now + 0.025);
    ng.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    src.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    src.start(now, Math.random() * 1.4, dur + 0.04);

    // Heavy low footfall thud
    var thud = ctx.createOscillator();
    thud.type = 'triangle';
    var tHit = dragging ? now + 0.15 : now + 0.015;
    thud.frequency.setValueAtTime(76 + proximity * 14, tHit);
    thud.frequency.exponentialRampToValueAtTime(28, tHit + 0.14);

    var tg = ctx.createGain();
    tg.gain.setValueAtTime(0.001, tHit);
    tg.gain.linearRampToValueAtTime(0.28 * proximity, tHit + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.0008, tHit + 0.16);

    thud.connect(tg);
    tg.connect(dest);
    thud.start(tHit);
    thud.stop(tHit + 0.17);
  }

  // Authentic Indonesian midnight gecko ("to... kek!")
  function playTokek(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial(pan || (Math.random() < 0.5 ? -1.4 : 1.4), 0.7, -0.8, true);

    function syllable(t, fStart, fEnd, dur, vol) {
      var osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = fStart * 1.35;
      bp.Q.value = 5.2;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      osc.connect(bp);
      bp.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }

    // "to..." then "...kek!"
    syllable(now, 430, 310, 0.14, 0.085);
    syllable(now + 0.24, 620, 390, 0.21, 0.11);
  }

  // Startled stray cat puddle dash (fake-out)
  function playCatSplash(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial(pan || 0.6, -0.6, -1.0, true);

    for (var i = 0; i < 3; i++) {
      var t = now + i * 0.085;
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2100 + i * 240;
      bp.Q.value = 1.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(t, Math.random(), 0.1);
    }
  }

  function playLampSputter() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 100;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    bp.Q.value = 3.5;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(bp);
    bp.connect(g);
    g.connect(compressor);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playTorchClick(on) {
    if (!ctx || muted) return;
    if (proAudio) proAudio.playFoley('radio', 0.14);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = on ? 2200 : 1550;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);
    src.connect(hp);
    hp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random(), 0.04);

    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(on ? 540 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.024);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.08, now);
    og.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
    osc.connect(og);
    og.connect(compressor);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  function playTurnRustle() {
    if (!ctx || muted) return;
    if (proAudio) proAudio.playFoley('kain', 0.1);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, now);
    bp.frequency.exponentialRampToValueAtTime(780, now + 0.11);
    bp.frequency.exponentialRampToValueAtTime(280, now + 0.22);
    bp.Q.value = 1.3;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    src.connect(bp);
    bp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random(), 0.25);
  }

  function playBreathHold() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.linearRampToValueAtTime(980, now + 0.24);
    bp.Q.value = 4.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
    src.connect(bp);
    bp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random(), 0.28);
  }

  function playBreathGasp() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1180, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.36);
    bp.Q.value = 3.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
    src.connect(bp);
    bp.connect(g);
    g.connect(compressor);
    src.start(now, Math.random(), 0.4);
  }

  function playHeartbeat(intensity) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var vol = 0.1 + (intensity || 0.5) * 0.22;
    function beat(off, f, gainAmt) {
      var t = now + off;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.12);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gainAmt, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.15);
      osc.connect(g);
      g.connect(compressor);
      osc.start(t);
      osc.stop(t + 0.16);
    }
    beat(0, 72, vol);
    beat(0.18, 58, vol * 0.72);
  }

  function playPelogNote(pan, volume) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var freq = PELOG_NOTES[Math.floor(Math.random() * PELOG_NOTES.length)] * (0.988 + Math.random() * 0.024);
    var dest = makeSpatial(pan || -0.8, 0.1, -0.5, true);
    var car = ctx.createOscillator(), mod = ctx.createOscillator();
    var modG = ctx.createGain(), out = ctx.createGain();
    var lp = ctx.createBiquadFilter();
    car.type = 'sine'; car.frequency.setValueAtTime(freq, now);
    mod.type = 'sine'; mod.frequency.setValueAtTime(freq * 2.756, now);
    modG.gain.setValueAtTime(freq * 1.7, now);
    modG.gain.exponentialRampToValueAtTime(12, now + 1.4);
    lp.type = 'lowpass'; lp.frequency.value = 1750;
    var vol = Math.max(0.04, Math.min(0.24, volume || 0.14));
    out.gain.setValueAtTime(0.001, now);
    out.gain.linearRampToValueAtTime(vol, now + 0.015);
    out.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);
    mod.connect(modG); modG.connect(car.frequency);
    car.connect(lp); lp.connect(out); out.connect(dest);
    car.start(now); mod.start(now);
    car.stop(now + 2.5); mod.stop(now + 2.5);
  }

  function playBaksoChime(pan, volume) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial(pan || 0.3, 0, -0.9, true);
    var strikes = [0, 0.21, 0.43];
    var vol = Math.max(0.05, Math.min(0.22, volume || 0.14));
    for (var i = 0; i < strikes.length; i++) {
      var t = now + strikes[i];
      var f = 2480 + (i === 2 ? 24 : 0);
      var car = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      car.type = 'sine'; car.frequency.setValueAtTime(f, t);
      bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 7;
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.38);
      car.connect(bp); bp.connect(g); g.connect(dest);
      car.start(t); car.stop(t + 0.4);
    }
  }

  function playDoorCreak(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial(pan || -0.9, 0.1, -0.4, true);
    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(280, now + 0.24);
    osc.frequency.linearRampToValueAtTime(132, now + 0.54);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 460; bp.Q.value = 8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.56);
    osc.connect(bp); bp.connect(g); g.connect(dest);
    osc.start(now); osc.stop(now + 0.58);
  }

  function playWaterDrip(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial(pan || (Math.random() - 0.5), 0.3, -0.4, true);
    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(700 + Math.random() * 240, now);
    osc.frequency.exponentialRampToValueAtTime(1520, now + 0.05);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    osc.connect(g); g.connect(dest);
    osc.start(now); osc.stop(now + 0.075);
  }

  function playDogHowl(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dest = makeSpatial(pan || 0.9, 0.4, -1.6, true);
    var dur = 2.4;
    var osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.62);
    osc.frequency.linearRampToValueAtTime(540, now + dur * 0.68);
    osc.frequency.exponentialRampToValueAtTime(300, now + dur);
    var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    lfo.frequency.value = 5.2; lfoG.gain.value = 10;
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 3.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(bp); bp.connect(g); g.connect(dest);
    osc.start(now); lfo.start(now);
    osc.stop(now + dur + 0.04); lfo.stop(now + dur + 0.04);
  }

  function playThunderRumble() {
    if (!ctx || muted) return;
    if (proAudio) proAudio.playFoley('petir', 0.39, 0.7, 0.87);
    var now = ctx.currentTime;
    var dur = 2.2;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer; src.loop = true;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, now);
    lp.frequency.exponentialRampToValueAtTime(58, now + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.16);
    g.gain.linearRampToValueAtTime(0.15, now + 0.9);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp); lp.connect(g); g.connect(compressor);
    src.start(now, Math.random() * 0.5, dur + 0.04);
  }

  function playReverseSwell(pan) {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var dur = 1.25;
    var dest = makeSpatial(pan || -0.7, 0.1, 0.7, true);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(580, now);
    bp.frequency.exponentialRampToValueAtTime(2300, now + dur);
    bp.Q.value = 5.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, now);
    g.gain.exponentialRampToValueAtTime(0.2, now + dur - 0.02);
    g.gain.linearRampToValueAtTime(0.0005, now + dur);
    src.connect(bp); bp.connect(g); g.connect(dest);
    src.start(now, Math.random() * 0.5, dur + 0.03);
  }

  // 0.35s Dread-Beat right before jumpscare: vacuum silence + single deep chest thud
  function playDreadBeat() {
    if (!ctx || muted) return;
    triggerVacuumSilence(0.5);
    var now = ctx.currentTime;
    var sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(64, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.28);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    sub.connect(g); g.connect(window.AntologiMix.impactBus(compressor));
    sub.start(now); sub.stop(now + 0.34);
  }

  function playScare() {
    if (!ctx || muted) return;
    if (proAudio) {
      proAudio.playVocalHorror('shriek_scare', 0, 0, 0.2, 1.0);
    }
    var now = ctx.currentTime;
    var sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.58, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    sub.connect(sg); sg.connect(window.AntologiMix.impactBus(compressor));
    sub.start(now); sub.stop(now + 0.65);
  }

  function playHitStinger() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    var sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.42);
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(sg); sg.connect(window.AntologiMix.impactBus(compressor));
    sub.start(now); sub.stop(now + 0.5);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 1.1;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    src.connect(bp); bp.connect(ng); ng.connect(window.AntologiMix.impactBus(compressor));
    src.start(now, 0, 0.38);
  }

  function playVictoryDawn() {
    if (!ctx || muted) return;
    var now = ctx.currentTime;
    setDawnAmbience(true);
    var notes = [261.63, 392.0, 493.88, 523.25];
    for (var i = 0; i < notes.length; i++) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = notes[i];
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.14);
      g.gain.linearRampToValueAtTime(0.075, now + i * 0.14 + 0.65);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 4.2);
      osc.connect(g); g.connect(compressor);
      osc.start(now + i * 0.14);
      osc.stop(now + 4.3);
    }
  }

  function playVocalHorror(type, x, y, z, intensity) {
    if (muted || !proAudio) return;
    if (ctx) proAudio.ensure(ctx, compressor);
    proAudio.playVocalHorror(type, x, y, z, intensity);
  }

  function triggerVacuumSilence(durationSec) {
    if (muted || !proAudio) return;
    var dur = durationSec || 1.4;
    vacuumUntil = performance.now() + dur * 1000;
    if (ctx) proAudio.ensure(ctx, compressor);
    proAudio.triggerVacuumSilence(dur, ambienceGain);
  }

  function playFalseCue(kind) {
    if (muted || !proAudio) return;
    if (ctx) proAudio.ensure(ctx, compressor);
    proAudio.playFalseCue(kind || 'step_behind');
  }

  function setMuted(isMuted, persist) {
    muted = !!isMuted;
    if (persist !== false) {
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    }
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.88, ctx.currentTime, 0.05);
    }
    if (proAudio) proAudio.setMuted(muted);
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted, true);
  }

  function setPaused(isPaused) {
    paused = !!isPaused;
    if (paused) {
      if (cricketTimer) {
        clearTimeout(cricketTimer);
        cricketTimer = null;
      }
      if (ctx && ctx.state === 'running') {
        ctx.suspend().catch(function () {});
      }
    } else {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      if (initialized && !cricketTimer) {
        scheduleCricket();
      }
    }
  }

  function resetRun() {
    vacuumUntil = 0;
    cricketsSilent = false;
    tension = 0.14;
    if (shakeTimer) {
      clearTimeout(shakeTimer);
      shakeTimer = null;
    }
    if (ctx && ambienceGain) {
      var now = ctx.currentTime;
      ambienceGain.gain.cancelScheduledValues(now);
      ambienceGain.gain.setTargetAtTime(1.0, now, 0.06);
    }
    setDawnAmbience(false);
    setTension(0.14);
    setRoadProximity(0);
    setLampHum(0.1, false);
    if (initialized && !paused && !cricketTimer) {
      scheduleCricket();
    }
  }

  function cleanup() {
    resetRun();
    if (cricketTimer) {
      clearTimeout(cricketTimer);
      cricketTimer = null;
    }
  }

  function isMuted() { return muted; }

  function vibrate(pattern, shakeEl, hard) {
    try {
      if (navigator.vibrate && navigator.userActivation && navigator.userActivation.isActive) {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}
    if (shakeEl) {
      var cls = hard ? 'shake-hard' : 'shake-light';
      shakeEl.classList.remove('shake-light', 'shake-hard');
      void shakeEl.offsetWidth;
      shakeEl.classList.add(cls);
      if (shakeTimer) clearTimeout(shakeTimer);
      shakeTimer = setTimeout(function () {
        shakeTimer = null;
        shakeEl.classList.remove('shake-light', 'shake-hard');
      }, hard ? 480 : 250);
    }
  }

  window.GangAudio = {
    init: init,
    resume: resume,
    setCricketsSilent: setCricketsSilent,
    setLampHum: setLampHum,
    setRoadProximity: setRoadProximity,
    setTension: setTension,
    setDawnAmbience: setDawnAmbience,
    playStep: playStep,
    playStalkerStep: playStalkerStep,
    playTokek: playTokek,
    playCatSplash: playCatSplash,
    playLampSputter: playLampSputter,
    playTorchClick: playTorchClick,
    playTurnRustle: playTurnRustle,
    playBreathHold: playBreathHold,
    playBreathGasp: playBreathGasp,
    playHeartbeat: playHeartbeat,
    playPelogNote: playPelogNote,
    playBaksoChime: playBaksoChime,
    playDoorCreak: playDoorCreak,
    playWaterDrip: playWaterDrip,
    playDogHowl: playDogHowl,
    playThunderRumble: playThunderRumble,
    playReverseSwell: playReverseSwell,
    playDreadBeat: playDreadBeat,
    playScare: playScare,
    playHitStinger: playHitStinger,
    playVictoryDawn: playVictoryDawn,
    playVocalHorror: playVocalHorror,
    triggerVacuumSilence: triggerVacuumSilence,
    playFalseCue: playFalseCue,
    setMuted: setMuted,
    toggleMute: toggleMute,
    setPaused: setPaused,
    resetRun: resetRun,
    cleanup: cleanup,
    isMuted: isMuted,
    vibrate: vibrate
  };
})();
