/* ============================================================================
   KAMAR 07 — Head-Tracked 3D Binaural & Indonesian Acoustic Foley Engine (10x)
   - Dynamic head-tracked stereo/HRTF panning synced to player look angle
   - 3-layer Indonesian rain + gutter drips + crickets + distant tokek + night bike
   - Corridor footsteps sweep, hollow wood knocks, brass knob twist, bolt slams
   - Authentic inharmonic Javanese bronze Pelog gamelan (1 : 2.76 : 5.40 ombak)
   - Zero external audio files • Pure Web Audio API + HorrorAudioPro
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createKamar07Audio() {
    var ctx = null;
    var master = null;
    var envBus = null;
    var envLP = null;
    var closeBus = null;
    var pro = null;

    var whiteBuf = null;
    var brownBuf = null;

    var rainNodeA = null;
    var rainNodeB = null;
    var rainGainA = null;
    var rainGainB = null;
    var rainBaseVol = 0.22;
    var rainRunning = false;

    var gamelanTimer = null;
    var dripTimer = null;
    var cricketTimer = null;
    var tokekTimer = null;
    var callTimer = null;
    var heartbeatTimer = null;

    var currentBpm = 68;
    var listenerLookX = 0; // -1 (left window) .. 0 (center wardrobe) .. +1 (right door)
    var muted = false;
    var paused = false;
    var eyesClosed = false;
    var silenceUntil = 0;

    function buildNoiseBuffers(ac) {
      var len = Math.floor(ac.sampleRate * 3.0);
      whiteBuf = ac.createBuffer(1, len, ac.sampleRate);
      brownBuf = ac.createBuffer(1, len, ac.sampleRate);
      var w = whiteBuf.getChannelData(0);
      var b = brownBuf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var r = Math.random() * 2 - 1;
        w[i] = r;
        last = (last + 0.025 * r) / 1.025;
        b[i] = clamp(last * 3.4, -1, 1);
      }
    }

    function ensure() {
      if (ctx) {
        if (ctx.state === 'suspended' && !paused) {
          try { ctx.resume(); } catch (e) {}
        }
        return true;
      }
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();

        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 12;
        comp.ratio.value = 4;
        comp.attack.value = 0.004;
        comp.release.value = 0.16;
        comp.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

        master = ctx.createGain();
        master.gain.value = muted ? 0.0001 : 0.92;
        master.connect(comp);

        envLP = ctx.createBiquadFilter();
        envLP.type = 'lowpass';
        envLP.frequency.value = 14000;
        envLP.Q.value = 0.7;

        envBus = ctx.createGain();
        envBus.gain.value = 1.0;
        envBus.connect(envLP);
        envLP.connect(master);

        closeBus = ctx.createGain();
        closeBus.gain.value = 1.0;
        closeBus.connect(master);

        buildNoiseBuffers(ctx);

        if (global.HorrorAudioPro) {
          pro = global.HorrorAudioPro.create('kosan');
          pro.ensure(ctx, envBus, closeBus);
        }

        if (ctx.state === 'suspended') ctx.resume();
        return true;
      } catch (e) {
        return false;
      }
    }

    // Head-tracked world-to-ear spatialization!
    // worldX: -1 = window (left), 0 = wardrobe (center), +1 = door (right)
    function setListenerPan(pan01) {
      listenerLookX = clamp((pan01 - 0.5) * 2.0, -1, 1);
    }

    function relPan(worldX) {
      return clamp((worldX - listenerLookX) * 1.15, -1.6, 1.6);
    }

    function makeSpatial(worldX, y, z, wet) {
      var rx = relPan(worldX || 0);
      if (pro && pro.createSpatialNode) {
        return pro.createSpatialNode(rx, y || 0, z === undefined ? -0.4 : z, wet !== false);
      }
      if (ctx.createStereoPanner) {
        var sp = ctx.createStereoPanner();
        sp.pan.value = clamp(rx, -1, 1);
        sp.connect(envBus);
        return sp;
      }
      return envBus;
    }

    // ------------------------------------------------------------------------
    // 1. INDONESIAN NIGHT RAIN + GUTTER DRIPS + CRICKETS + DISTANT TOKEK
    // ------------------------------------------------------------------------
    function startRain() {
      if (!ensure()) return;
      silenceUntil = 0;
      if (rainRunning) {
        var now = ctx.currentTime;
        if (rainGainA) {
          rainGainA.gain.cancelScheduledValues(now);
          rainGainA.gain.setTargetAtTime(rainBaseVol * 0.65, now, 0.25);
        }
        if (rainGainB) {
          rainGainB.gain.cancelScheduledValues(now);
          rainGainB.gain.setTargetAtTime(rainBaseVol * 0.24, now, 0.25);
        }
        return;
      }
      rainRunning = true;

      rainNodeA = ctx.createBufferSource();
      rainNodeA.buffer = brownBuf;
      rainNodeA.loop = true;
      var lpA = ctx.createBiquadFilter();
      lpA.type = 'lowpass';
      lpA.frequency.value = 410;
      rainGainA = ctx.createGain();
      rainGainA.gain.value = rainBaseVol * 0.65;
      rainNodeA.connect(lpA);
      lpA.connect(rainGainA);
      rainGainA.connect(envBus);
      rainNodeA.start();

      rainNodeB = ctx.createBufferSource();
      rainNodeB.buffer = whiteBuf;
      rainNodeB.loop = true;
      var bpB = ctx.createBiquadFilter();
      bpB.type = 'bandpass';
      bpB.frequency.value = 1520;
      bpB.Q.value = 0.85;
      rainGainB = ctx.createGain();
      rainGainB.gain.value = rainBaseVol * 0.24;
      rainNodeB.connect(bpB);
      bpB.connect(rainGainB);
      rainGainB.connect(envBus);
      rainNodeB.start();

      scheduleDrip();
      scheduleCricket();
      scheduleTokek();
    }

    function scheduleDrip() {
      if (dripTimer) clearTimeout(dripTimer);
      dripTimer = setTimeout(function () {
        if (!rainRunning) return;
        if (!paused && !muted && ctx && ctx.currentTime > silenceUntil) playGutterDrip();
        scheduleDrip();
      }, 1450 + Math.random() * 2800);
    }

    function playGutterDrip() {
      if (!ctx || !rainRunning) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.05, 0.2, -0.5, true);
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      var baseF = 880 + Math.random() * 440;
      o.type = 'sine';
      o.frequency.setValueAtTime(baseF, now);
      o.frequency.exponentialRampToValueAtTime(baseF * 1.72, now + 0.032);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.030 + Math.random() * 0.016, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
      o.connect(g); g.connect(dest);
      o.start(now); o.stop(now + 0.055);
    }

    function scheduleCricket() {
      if (cricketTimer) clearTimeout(cricketTimer);
      cricketTimer = setTimeout(function () {
        if (!rainRunning) return;
        if (!paused && !muted && ctx && ctx.currentTime > silenceUntil && Math.random() < 0.72) {
          playCricketChirp();
        }
        scheduleCricket();
      }, 2800 + Math.random() * 4200);
    }

    function playCricketChirp() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.2, -0.1, -1.2, true);
      var pulses = 3 + Math.floor(Math.random() * 3);
      for (var i = 0; i < pulses; i++) {
        var t0 = now + i * 0.058;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 4150 + (i % 2) * 90;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.011, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);
        o.connect(g); g.connect(dest);
        o.start(t0); o.stop(t0 + 0.048);
      }
    }

    // Authentic distant Indonesian gecko ("to... kek!") echoing faintly from alley outside window
    function scheduleTokek() {
      if (tokekTimer) clearTimeout(tokekTimer);
      tokekTimer = setTimeout(function () {
        if (!rainRunning) return;
        if (!paused && !muted && ctx && ctx.currentTime > silenceUntil && Math.random() < 0.55) {
          playDistantTokek();
        }
        scheduleTokek();
      }, 19000 + Math.random() * 24000);
    }

    function playDistantTokek() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.1, 0.45, -1.6, true);
      var calls = 2 + Math.floor(Math.random() * 2);
      for (var i = 0; i < calls; i++) {
        var t0 = now + i * 0.92;
        // "to-" syllable (short low resonant croak)
        var o1 = ctx.createOscillator();
        var g1 = ctx.createGain();
        var bp1 = ctx.createBiquadFilter();
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(220, t0);
        o1.frequency.exponentialRampToValueAtTime(165, t0 + 0.12);
        bp1.type = 'bandpass'; bp1.frequency.value = 540; bp1.Q.value = 4.5;
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(0.032, t0 + 0.02);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        o1.connect(bp1); bp1.connect(g1); g1.connect(dest);
        o1.start(t0); o1.stop(t0 + 0.16);

        // "-kek!" syllable (sharp rising nasal resonant call)
        var t1 = t0 + 0.17;
        var o2 = ctx.createOscillator();
        var g2 = ctx.createGain();
        var bp2 = ctx.createBiquadFilter();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(340, t1);
        o2.frequency.exponentialRampToValueAtTime(260, t1 + 0.24);
        bp2.type = 'bandpass'; bp2.frequency.value = 1120; bp2.Q.value = 5.0;
        g2.gain.setValueAtTime(0.0001, t1);
        g2.gain.linearRampToValueAtTime(0.044, t1 + 0.015);
        g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.26);
        o2.connect(bp2); bp2.connect(g2); g2.connect(dest);
        o2.start(t1); o2.stop(t1 + 0.28);
      }
    }

    function stopRainSuddenly(durationSec) {
      if (pro && pro.mix) pro.mix.duck(durationSec || 4, 0);
      if (!ctx || !rainRunning) return;
      var dur = durationSec || 4.0;
      var now = ctx.currentTime;
      silenceUntil = now + dur;
      if (rainGainA) {
        rainGainA.gain.cancelScheduledValues(now);
        rainGainA.gain.setTargetAtTime(0.0001, now, 0.05);
        rainGainA.gain.setTargetAtTime(rainBaseVol * 0.65, now + dur, 0.65);
      }
      if (rainGainB) {
        rainGainB.gain.cancelScheduledValues(now);
        rainGainB.gain.setTargetAtTime(0.0001, now, 0.04);
        rainGainB.gain.setTargetAtTime(rainBaseVol * 0.24, now + dur, 0.65);
      }
      if (pro && pro.triggerVacuumSilence) pro.triggerVacuumSilence(dur, []);
    }

    function playThunder() {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('petir', 0.33, relPan(-1));
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.0, 0.7, -1.2, true);
      var src = ctx.createBufferSource();
      src.buffer = brownBuf;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(220, now);
      lp.frequency.exponentialRampToValueAtTime(50, now + 2.6);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.42, now + 0.07);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.75);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      src.connect(lp); lp.connect(g); g.connect(dest);
      src.start(now); src.stop(now + 2.9);
    }

    // ------------------------------------------------------------------------
    // 2. PHYSICAL FOLEY: KNOCK, CORRIDOR FOOTSTEPS, KNOB TWIST, BOLT SLAM, CREAK
    // ------------------------------------------------------------------------
    function playKnock(worldX, count, intensity) {
      if (!ensure() || muted || paused) return;
      var n = count || 3;
      var vol = clamp(intensity || 0.85, 0.25, 1.2);
      var dest = makeSpatial(worldX !== undefined ? worldX : 1.0, 0, -0.35, true);
      var now = ctx.currentTime;

      for (var i = 0; i < n; i++) {
        var t0 = now + i * 0.36 + (i === 2 ? 0.05 : 0) + (Math.random() * 0.024);

        var clickSrc = ctx.createBufferSource();
        clickSrc.buffer = whiteBuf;
        var clickHP = ctx.createBiquadFilter();
        clickHP.type = 'bandpass';
        clickHP.frequency.value = 1650 + Math.random() * 350;
        clickHP.Q.value = 1.6;
        var clickG = ctx.createGain();
        clickG.gain.setValueAtTime(0.28 * vol, t0);
        clickG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.016);
        clickSrc.connect(clickHP); clickHP.connect(clickG); clickG.connect(dest);
        clickSrc.start(t0); clickSrc.stop(t0 + 0.024);

        var bodySrc = ctx.createBufferSource();
        bodySrc.buffer = brownBuf;
        var bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass'; bp1.frequency.value = 148 + i * 5 + Math.random() * 8; bp1.Q.value = 5.5;
        var bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass'; bp2.frequency.value = 318 + Math.random() * 14; bp2.Q.value = 4.2;
        var bodyG = ctx.createGain();
        bodyG.gain.setValueAtTime(0.001, t0);
        bodyG.gain.linearRampToValueAtTime(0.76 * vol, t0 + 0.006);
        bodyG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
        bodySrc.connect(bp1); bodySrc.connect(bp2);
        bp1.connect(bodyG); bp2.connect(bodyG);
        bodyG.connect(dest);
        bodySrc.start(t0); bodySrc.stop(t0 + 0.15);

        var thud = ctx.createOscillator();
        var thudG = ctx.createGain();
        thud.type = 'sine';
        thud.frequency.setValueAtTime(118, t0);
        thud.frequency.exponentialRampToValueAtTime(48, t0 + 0.09);
        thudG.gain.setValueAtTime(0.24 * vol, t0);
        thudG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
        thud.connect(thudG); thudG.connect(dest);
        thud.start(t0); thud.stop(t0 + 0.13);
      }
    }

    // Soft bare/sandal footsteps walking slowly along corridor outside Door 07
    function playCorridorSteps(leaving) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var steps = 4;
      for (var i = 0; i < steps; i++) {
        var t0 = now + i * 0.56 + Math.random() * 0.04;
        var frac = i / (steps - 1);
        var vol = leaving ? (0.30 * (1 - frac * 0.72)) : (0.10 + frac * 0.24);
        var wx = leaving ? (1.0 + frac * 0.65) : (1.55 - frac * 0.55);
        var dest = makeSpatial(wx, -0.3, -0.6, true);

        var ns = ctx.createBufferSource();
        ns.buffer = brownBuf;
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 320;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
        ns.connect(lp); lp.connect(g); g.connect(dest);
        ns.start(t0); ns.stop(t0 + 0.20);
      }
    }

    function playDoorTwist(worldX) {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kunci', 0.2, relPan(worldX === undefined ? 1 : worldX));
      var now = ctx.currentTime;
      var dest = makeSpatial(worldX !== undefined ? worldX : 1.0, -0.05, -0.3, true);
      var clicks = [0.0, 0.16, 0.39, 0.56];
      for (var i = 0; i < clicks.length; i++) {
        var t0 = now + clicks[i];
        var src = ctx.createBufferSource();
        src.buffer = whiteBuf;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = i % 2 === 0 ? 2450 : 3700; bp.Q.value = 6.0;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.22, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.032);
        src.connect(bp); bp.connect(g); g.connect(dest);
        src.start(t0); src.stop(t0 + 0.045);
      }
      var strain = ctx.createBufferSource();
      strain.buffer = brownBuf;
      var slp = ctx.createBiquadFilter();
      slp.type = 'bandpass'; slp.frequency.value = 110; slp.Q.value = 2.4;
      var sg = ctx.createGain();
      sg.gain.setValueAtTime(0.001, now + 0.12);
      sg.gain.linearRampToValueAtTime(0.24, now + 0.34);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      strain.connect(slp); slp.connect(sg); sg.connect(dest);
      strain.start(now + 0.12); strain.stop(now + 0.76);
    }

    // Heavy body push / slam against the braced door while player holds grendel!
    function playDoorSlam() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(1.0, 0, -0.25, true);

      // Deep chest-thumping wood ram
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(98, now);
      o.frequency.exponentialRampToValueAtTime(34, now + 0.22);
      g.gain.setValueAtTime(0.58, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      o.connect(g); g.connect(dest);
      o.start(now); o.stop(now + 0.32);

      // Iron bolt rattle metallic shock
      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 5.0;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.32, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      ns.connect(bp); bp.connect(ng); ng.connect(dest);
      ns.start(now); ns.stop(now + 0.11);
    }

    function playBoltHold() {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kunci', 0.14, relPan(1), 0.82);
      var now = ctx.currentTime;
      var dest = makeSpatial(1.0, -0.05, -0.25, true);

      var o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(980, now);
      o.frequency.exponentialRampToValueAtTime(420, now + 0.055);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      o.connect(g); g.connect(dest);
      o.start(now); o.stop(now + 0.085);

      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 2850; bp.Q.value = 4.5;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.26, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      ns.connect(bp); bp.connect(ng); ng.connect(dest);
      ns.start(now); ns.stop(now + 0.055);
    }

    function playCreak(worldX) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(worldX || 0, 0.05, -0.4, true);

      var dur = 0.85;
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(210, now);
      o.frequency.linearRampToValueAtTime(340, now + 0.28);
      o.frequency.linearRampToValueAtTime(165, now + 0.62);
      o.frequency.linearRampToValueAtTime(255, now + dur);

      var lfo = ctx.createOscillator();
      var lfoG = ctx.createGain();
      lfo.frequency.setValueAtTime(26, now);
      lfo.frequency.linearRampToValueAtTime(13, now + dur);
      lfoG.gain.value = 0.07;

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 640; bp.Q.value = 8.5;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.14);
      g.gain.linearRampToValueAtTime(0.08, now + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      lfo.connect(lfoG); lfoG.connect(g.gain);
      o.connect(bp); bp.connect(g); g.connect(dest);
      o.start(now); lfo.start(now);
      o.stop(now + dur + 0.05); lfo.stop(now + dur + 0.05);
    }

    function playWindowScratch() {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kaca', 0.115, relPan(-1), 0.83);
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.0, 0.15, -0.4, true);
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2800, now);
      bp.frequency.exponentialRampToValueAtTime(4600, now + 0.35);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.65);
      bp.Q.value = 12;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(now); src.stop(now + 0.72);
    }

    // ------------------------------------------------------------------------
    // 3. AUTHENTIC DISTANT JAVANESE BRONZE PELOG GAMELAN
    // ------------------------------------------------------------------------
    var PELOG_NOTES = [293.66, 311.13, 392.0, 415.30, 554.37, 587.33];
    var pelogIdx = 0;

    function playBronzeStrike(freq) {
      if (!ctx || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial((Math.random() - 0.5) * 0.5, 0.9, -0.6, true);
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1350;
      lp.connect(dest);

      var partials = [
        { f: freq, a: 0.068, d: 2.8 },
        { f: freq + 3.4, a: 0.056, d: 2.6 },
        { f: freq * 2.76, a: 0.022, d: 1.35 },
        { f: freq * 5.40, a: 0.008, d: 0.55 }
      ];
      for (var i = 0; i < partials.length; i++) {
        var p = partials[i];
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = p.f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.a, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
        o.connect(g); g.connect(lp);
        o.start(now); o.stop(now + p.d + 0.08);
      }
    }

    function startGamelan() {
      if (!ensure() || gamelanTimer) return;
      var pattern = [0, 3, 2, 4, 1, 0, 5, 3];
      var tick = function () {
        if (!paused && !muted) {
          playBronzeStrike(PELOG_NOTES[pattern[pelogIdx % pattern.length]]);
          pelogIdx++;
        }
        gamelanTimer = setTimeout(tick, 950 + Math.random() * 520);
      };
      tick();
    }

    function stopGamelan() {
      if (gamelanTimer) { clearTimeout(gamelanTimer); gamelanTimer = null; }
    }

    // ------------------------------------------------------------------------
    // 4. PHONE, FLASH, HEARTBEAT, BREATH, VOCAL HORROR, DREAD BEAT, SCARE, DAWN
    // ------------------------------------------------------------------------
    function playNotif(creepy) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var vib = ctx.createOscillator();
      var vg = ctx.createGain();
      vib.type = 'sine';
      vib.frequency.value = creepy ? 118 : 152;
      vg.gain.setValueAtTime(0.0001, now);
      vg.gain.linearRampToValueAtTime(0.085, now + 0.015);
      vg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      vib.connect(vg); vg.connect(closeBus);
      vib.start(now); vib.stop(now + 0.16);

      var pop = ctx.createOscillator();
      var pg = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(creepy ? 460 : 780, now + 0.02);
      pop.frequency.exponentialRampToValueAtTime(creepy ? 330 : 1040, now + 0.085);
      pg.gain.setValueAtTime(0.0001, now + 0.02);
      pg.gain.linearRampToValueAtTime(0.055, now + 0.032);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      pop.connect(pg); pg.connect(closeBus);
      pop.start(now + 0.02); pop.stop(now + 0.15);
    }

    function playFlash() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 1800;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      src.connect(hp); hp.connect(g); g.connect(closeBus);
      src.start(now); src.stop(now + 0.045);

      var cap = ctx.createOscillator();
      var cg = ctx.createGain();
      cap.type = 'sine';
      cap.frequency.setValueAtTime(2400, now + 0.06);
      cap.frequency.exponentialRampToValueAtTime(7200, now + 0.95);
      cg.gain.setValueAtTime(0.0001, now + 0.06);
      cg.gain.linearRampToValueAtTime(0.014, now + 0.22);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
      cap.connect(cg); cg.connect(closeBus);
      cap.start(now + 0.06); cap.stop(now + 1.05);
    }

    function playBreath(worldX) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(worldX || 0, 0.2, 0.45, false);
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass'; bp1.frequency.value = 540; bp1.Q.value = 3.2;
      var bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass'; bp2.frequency.value = 1480; bp2.Q.value = 4.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      src.connect(bp1); src.connect(bp2);
      bp1.connect(g); bp2.connect(g);
      g.connect(dest);
      src.start(now); src.stop(now + 1.12);
    }

    function playWhisper(worldX) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror('whisper_close', relPan(worldX || 0), 0.15, 0.65);
      } else {
        playBreath(worldX);
      }
    }

    function playVocal(preset, worldX, y, z) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror(preset, relPan(worldX || 0), y || 0, z === undefined ? 0.5 : z);
      }
    }

    function playFalseCue(kind) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playFalseCue) pro.playFalseCue(kind);
    }

    function startCallRing() {
      if (!ensure() || callTimer) return;
      var pulse = function () {
        if (!paused && !muted && ctx) {
          var now = ctx.currentTime;
          var vib = ctx.createOscillator();
          var vg = ctx.createGain();
          vib.type = 'sawtooth'; vib.frequency.value = 132;
          var lp = ctx.createBiquadFilter();
          lp.type = 'lowpass'; lp.frequency.value = 260;
          vg.gain.setValueAtTime(0.001, now);
          vg.gain.linearRampToValueAtTime(0.14, now + 0.04);
          vg.gain.setValueAtTime(0.13, now + 0.62);
          vg.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
          vib.connect(lp); lp.connect(vg); vg.connect(closeBus);
          vib.start(now); vib.stop(now + 0.75);

          var tone = ctx.createOscillator();
          var tg = ctx.createGain();
          tone.type = 'sine';
          tone.frequency.setValueAtTime(622, now);
          tone.frequency.setValueAtTime(587, now + 0.22);
          tone.frequency.setValueAtTime(466, now + 0.44);
          tg.gain.setValueAtTime(0.001, now);
          tg.gain.linearRampToValueAtTime(0.045, now + 0.04);
          tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
          tone.connect(tg); tg.connect(closeBus);
          tone.start(now); tone.stop(now + 0.72);
        }
        callTimer = setTimeout(pulse, 1450);
      };
      pulse();
    }

    function stopCallRing() {
      if (callTimer) { clearTimeout(callTimer); callTimer = null; }
    }

    function startHeartbeat() {
      if (!ensure() || heartbeatTimer) return;
      var beat = function () {
        if (!paused && !muted && ctx && (currentBpm > 84 || eyesClosed)) {
          var now = ctx.currentTime;
          var intensity = eyesClosed
            ? Math.max(0.28, (currentBpm - 60) / 85)
            : clamp((currentBpm - 84) / 72, 0.08, 0.55);

          var o1 = ctx.createOscillator();
          var g1 = ctx.createGain();
          o1.type = 'sine';
          o1.frequency.setValueAtTime(68, now);
          o1.frequency.exponentialRampToValueAtTime(34, now + 0.11);
          g1.gain.setValueAtTime(0.001, now);
          g1.gain.linearRampToValueAtTime(intensity * 0.42, now + 0.015);
          g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          o1.connect(g1); g1.connect(closeBus);
          o1.start(now); o1.stop(now + 0.17);

          var o2 = ctx.createOscillator();
          var g2 = ctx.createGain();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(56, now + 0.19);
          o2.frequency.exponentialRampToValueAtTime(28, now + 0.30);
          g2.gain.setValueAtTime(0.001, now + 0.19);
          g2.gain.linearRampToValueAtTime(intensity * 0.28, now + 0.205);
          g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
          o2.connect(g2); g2.connect(closeBus);
          o2.start(now + 0.19); o2.stop(now + 0.36);
        }
        heartbeatTimer = setTimeout(beat, Math.round(60000 / clamp(currentBpm, 58, 165)));
      };
      beat();
    }

    function stopHeartbeat() {
      if (heartbeatTimer) { clearTimeout(heartbeatTimer); heartbeatTimer = null; }
    }

    function stopRain() {
      rainRunning = false;
      if (dripTimer) { clearTimeout(dripTimer); dripTimer = null; }
      if (cricketTimer) { clearTimeout(cricketTimer); cricketTimer = null; }
      if (tokekTimer) { clearTimeout(tokekTimer); tokekTimer = null; }
      if (rainNodeA) { try { rainNodeA.stop(); } catch (e) {} rainNodeA = null; }
      if (rainNodeB) { try { rainNodeB.stop(); } catch (e) {} rainNodeB = null; }
      rainGainA = null;
      rainGainB = null;
    }

    function setHeartbeatBpm(bpm) {
      currentBpm = clamp(bpm || 68, 56, 170);
      if (pro && pro.setInfrasound) pro.setInfrasound(clamp((currentBpm - 78) / 70, 0, 1));
    }

    function setEyesClosed(closed) {
      if (pro && pro.mix) pro.mix.shelter(closed);
      eyesClosed = !!closed;
      if (!ctx || !envLP) return;
      var now = ctx.currentTime;
      envLP.frequency.cancelScheduledValues(now);
      envLP.frequency.setTargetAtTime(eyesClosed ? 360 : 14000, now, 0.12);
    }

    // 0.35s terrifying vacuum dread-beat right before jumpscare erupts!
    function playDreadBeat() {
      if (!ensure()) return;
      stopGamelan();
      stopCallRing();
      stopHeartbeat();
      if (pro && pro.setInfrasound) pro.setInfrasound(0);
      if (muted) return;
      stopRainSuddenly(1.8);
      var now = ctx.currentTime;
      var rise = ctx.createOscillator();
      var rg = ctx.createGain();
      rise.type = 'sine';
      rise.frequency.setValueAtTime(55, now);
      rise.frequency.exponentialRampToValueAtTime(260, now + 0.34);
      rg.gain.setValueAtTime(0.001, now);
      rg.gain.exponentialRampToValueAtTime(0.28, now + 0.33);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      rise.connect(rg); rg.connect(window.AntologiMix.impactBus(closeBus));
      rise.start(now); rise.stop(now + 0.38);
    }

    function playJumpscare() {
      if (!ensure()) return;
      stopGamelan();
      stopCallRing();
      stopHeartbeat();
      if (pro && pro.setInfrasound) pro.setInfrasound(0);
      if (muted) return;
      var now = ctx.currentTime;

      var sub = ctx.createOscillator();
      var subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(115, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.58);
      subG.gain.setValueAtTime(0.78, now);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);
      sub.connect(subG); subG.connect(window.AntologiMix.impactBus(closeBus));
      sub.start(now); sub.stop(now + 0.78);

      var freqs = [311, 444, 622, 879];
      for (var i = 0; i < freqs.length; i++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = i % 2 === 0 ? 'sawtooth' : 'square';
        o.frequency.setValueAtTime(freqs[i], now);
        o.frequency.exponentialRampToValueAtTime(freqs[i] * 0.74, now + 0.85);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.90);
        o.connect(g); g.connect(window.AntologiMix.impactBus(closeBus));
        o.start(now); o.stop(now + 0.94);
      }

      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 1.1;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.46, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      ns.connect(bp); bp.connect(ng); ng.connect(window.AntologiMix.impactBus(closeBus));
      ns.start(now); ns.stop(now + 0.70);

      if (pro && pro.playVocalHorror) pro.playVocalHorror('shriek_scare', 0, 0, -0.1);
    }

    function playDawnRelief() {
      if (!ensure()) return;
      stopGamelan();
      stopCallRing();
      stopHeartbeat();
      setHeartbeatBpm(68);
      if (muted) return;
      var now = ctx.currentTime;
      if (rainGainA) {
        rainGainA.gain.cancelScheduledValues(now);
        rainGainA.gain.setTargetAtTime(0.025, now, 1.4);
      }
      if (rainGainB) {
        rainGainB.gain.cancelScheduledValues(now);
        rainGainB.gain.setTargetAtTime(0.005, now, 1.4);
      }

      var notes = [220, 277.18, 329.63, 440];
      for (var i = 0; i < notes.length; i++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = notes[i];
        g.gain.setValueAtTime(0.0001, now + i * 0.22);
        g.gain.linearRampToValueAtTime(0.036, now + i * 0.22 + 0.65);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        o.connect(g); g.connect(closeBus);
        o.start(now + i * 0.22); o.stop(now + 4.5);
      }
    }

    function setMuted(isMuted) {
      muted = !!isMuted;
      if (ctx && master) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(muted ? 0 : 0.92, ctx.currentTime, 0.03);
      }
      if (pro && pro.setMuted) pro.setMuted(muted);
    }

    function setPaused(isPaused) {
      paused = !!isPaused;
      if (!ctx) return;
      try {
        if (paused && ctx.state === 'running') ctx.suspend();
        else if (!paused && ctx.state === 'suspended') ctx.resume();
      } catch (e) {}
    }

    function stopAllTransient() {
      stopGamelan();
      stopCallRing();
      stopHeartbeat();
      setEyesClosed(false);
      setHeartbeatBpm(68);
    }

    function resetRun() {
      stopAllTransient();
      silenceUntil = 0;
      listenerLookX = 0;
      if (ctx && rainRunning) {
        var now = ctx.currentTime;
        if (rainGainA) {
          rainGainA.gain.cancelScheduledValues(now);
          rainGainA.gain.setTargetAtTime(rainBaseVol * 0.65, now, 0.25);
        }
        if (rainGainB) {
          rainGainB.gain.cancelScheduledValues(now);
          rainGainB.gain.setTargetAtTime(rainBaseVol * 0.24, now, 0.25);
        }
      }
    }

    return {
      ensure: ensure,
      setListenerPan: setListenerPan,
      startRain: startRain,
      stopRain: stopRain,
      stopRainSuddenly: stopRainSuddenly,
      playThunder: playThunder,
      playKnock: playKnock,
      playCorridorSteps: playCorridorSteps,
      playDoorTwist: playDoorTwist,
      playDoorSlam: playDoorSlam,
      playBoltHold: playBoltHold,
      playCreak: playCreak,
      playWindowScratch: playWindowScratch,
      startGamelan: startGamelan,
      stopGamelan: stopGamelan,
      playNotif: playNotif,
      playFlash: playFlash,
      playBreath: playBreath,
      playWhisper: playWhisper,
      playVocal: playVocal,
      playFalseCue: playFalseCue,
      startCallRing: startCallRing,
      stopCallRing: stopCallRing,
      startHeartbeat: startHeartbeat,
      stopHeartbeat: stopHeartbeat,
      setHeartbeatBpm: setHeartbeatBpm,
      setEyesClosed: setEyesClosed,
      playDreadBeat: playDreadBeat,
      playJumpscare: playJumpscare,
      playDawnRelief: playDawnRelief,
      setMuted: setMuted,
      setPaused: setPaused,
      stopAllTransient: stopAllTransient,
      resetRun: resetRun,
      isMuted: function () { return muted; }
    };
  }

  global.Kamar07Audio = createKamar07Audio();
})(window);
