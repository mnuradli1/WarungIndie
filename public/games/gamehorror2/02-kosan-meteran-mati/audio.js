/* ============================================================================
   KOSAN 02:00: METERAN MATI — 3D Binaural & Physical Acoustic Foley Engine
   - Spatial HRTF via HorrorAudioPro('kosan') + synthetic room reverb
   - Authentic Indonesian PLN low-credit piezo beep ("tit... tit...") in corridor
   - 50Hz fluorescent tube hum & dying ballast sputter
   - Physical MCB breaker snap clack, ceramic footsteps, wet dragging steps
   - 3-layer rain + bathroom drips + crickets + distant tokek + wooden knocks
   - Vacuum silence & 0.35s dread-beat before jumpscare
   Zero external files • Pure Web Audio API
   ============================================================================ */
(function (global) {
  'use strict';

  var MUTE_KEY = 'kosan02_muted_v1';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createKosanAudio() {
    var ctx = null;
    var master = null;
    var envBus = null;
    var envLP = null;
    var closeBus = null;
    var pro = null;

    var whiteBuf = null;
    var brownBuf = null;

    var ambRunning = false;
    var rainNodeA = null;
    var rainNodeB = null;
    var rainGainA = null;
    var rainGainB = null;
    var humOsc1 = null;
    var humOsc2 = null;
    var humGain = null;

    var dripTimer = null;
    var cricketTimer = null;
    var tokekTimer = null;
    var heartbeatTimer = null;

    var muted = false;
    var paused = false;
    var crouched = false;
    var currentBpm = 68;
    var silenceUntil = 0;
    var shakeCb = null;

    try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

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

    function applyMaster() {
      if (!ctx || !master) return;
      var target = (muted || paused) ? 0.0001 : 0.90;
      master.gain.setTargetAtTime(target, ctx.currentTime, 0.05);
      if (pro && pro.setMuted) pro.setMuted(muted || paused);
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
        comp.threshold.value = -11;
        comp.knee.value = 14;
        comp.ratio.value = 4.5;
        comp.attack.value = 0.004;
        comp.release.value = 0.16;
        comp.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

        master = ctx.createGain();
        master.gain.value = (muted || paused) ? 0.0001 : 0.90;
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

        if (global.HorrorAudioPro && global.HorrorAudioPro.create) {
          pro = global.HorrorAudioPro.create('kosan');
          pro.ensure(ctx, envBus, closeBus);
          if (pro.setMuted) pro.setMuted(muted || paused);
        }

        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        return true;
      } catch (e) {
        return false;
      }
    }

    // Spatial node helper: x (-1.5 left .. +1.5 right), y, z (-2 ahead .. +1.5 behind)
    function makeSpatial(x, y, z, wet) {
      var px = clamp(x || 0, -1.8, 1.8);
      var py = clamp(y || 0, -1.2, 1.2);
      var pz = clamp(z === undefined ? -0.6 : z, -3.0, 2.0);
      if (pro && pro.createSpatialNode) {
        return pro.createSpatialNode(px, py, pz, wet !== false);
      }
      if (ctx.createStereoPanner) {
        var sp = ctx.createStereoPanner();
        sp.pan.value = clamp(px, -1, 1);
        sp.connect(envBus);
        return sp;
      }
      return envBus;
    }

    function haptic(pattern, shakeKind) {
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.isActive)) {
        try { window.NightPulse?.(pattern); } catch (e) {}
      }
      if (shakeKind && typeof shakeCb === 'function') {
        shakeCb(shakeKind);
      }
    }

    // ------------------------------------------------------------------------
    // 1. CORRIDOR AMBIENCE: RAIN + 50HZ FLUORESCENT HUM + DRIPS + CRICKETS + TOKEK
    // ------------------------------------------------------------------------
    function startAmbience() {
      if (!ensure() || ambRunning) return;
      ambRunning = true;
      var now = ctx.currentTime;

      // Low muffled tin-roof rain
      rainNodeA = ctx.createBufferSource();
      rainNodeA.buffer = brownBuf;
      rainNodeA.loop = true;
      var lpA = ctx.createBiquadFilter();
      lpA.type = 'lowpass';
      lpA.frequency.value = 390;
      rainGainA = ctx.createGain();
      rainGainA.gain.setValueAtTime(0.11, now);
      rainNodeA.connect(lpA);
      lpA.connect(rainGainA);
      rainGainA.connect(envBus);
      rainNodeA.start(now);

      // High rain drizzle through corridor bovenlicht
      rainNodeB = ctx.createBufferSource();
      rainNodeB.buffer = whiteBuf;
      rainNodeB.loop = true;
      var bpB = ctx.createBiquadFilter();
      bpB.type = 'bandpass';
      bpB.frequency.value = 1480;
      bpB.Q.value = 0.75;
      rainGainB = ctx.createGain();
      rainGainB.gain.setValueAtTime(0.036, now);
      rainNodeB.connect(bpB);
      bpB.connect(rainGainB);
      rainGainB.connect(envBus);
      rainNodeB.start(now);

      // Overhead 50Hz Indonesian PLN fluorescent TL tube hum (50Hz + 100Hz harmonics)
      humGain = ctx.createGain();
      humGain.gain.setValueAtTime(0.018, now);
      var humBP = ctx.createBiquadFilter();
      humBP.type = 'bandpass';
      humBP.frequency.value = 110;
      humBP.Q.value = 1.8;

      humOsc1 = ctx.createOscillator();
      humOsc1.type = 'sawtooth';
      humOsc1.frequency.value = 50;
      humOsc2 = ctx.createOscillator();
      humOsc2.type = 'sine';
      humOsc2.frequency.value = 100.4;

      humOsc1.connect(humBP);
      humOsc2.connect(humBP);
      humBP.connect(humGain);
      humGain.connect(envBus);
      humOsc1.start(now);
      humOsc2.start(now);

      scheduleDrip();
      scheduleCricket();
      scheduleTokek();
      startHeartbeat();
    }

    function stopAmbience() {
      ambRunning = false;
      if (dripTimer) { clearTimeout(dripTimer); dripTimer = null; }
      if (cricketTimer) { clearTimeout(cricketTimer); cricketTimer = null; }
      if (tokekTimer) { clearTimeout(tokekTimer); tokekTimer = null; }
      if (heartbeatTimer) { clearTimeout(heartbeatTimer); heartbeatTimer = null; }

      var nodes = [rainNodeA, rainNodeB, humOsc1, humOsc2];
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i]) {
          try { nodes[i].stop(); } catch (e) {}
          try { nodes[i].disconnect(); } catch (e) {}
        }
      }
      rainNodeA = null; rainNodeB = null;
      rainGainA = null; rainGainB = null;
      humOsc1 = null; humOsc2 = null; humGain = null;

      crouched = false;
      currentBpm = 68;
      silenceUntil = 0;
      if (ctx && envLP) {
        try {
          envLP.frequency.cancelScheduledValues(ctx.currentTime);
          envLP.frequency.setValueAtTime(14000, ctx.currentTime);
        } catch (e) {}
      }
      if (pro && pro.setInfrasound) pro.setInfrasound(0);
    }

    function setFluorescentHum(level01) {
      if (!ctx || !humGain) return;
      var v = clamp(level01, 0, 1) * 0.024;
      humGain.gain.setTargetAtTime(v, ctx.currentTime, 0.04);
    }

    function playBallastBuzz() {
      if (!ctx || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(0, 0.9, -0.4, true);
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 4.2;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.048, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(now); src.stop(now + 0.13);
    }

    function scheduleDrip() {
      if (dripTimer) clearTimeout(dripTimer);
      dripTimer = setTimeout(function () {
        if (!ambRunning) return;
        if (!paused && !muted && ctx && ctx.currentTime > silenceUntil) {
          playBathroomDrip((Math.random() - 0.5) * 0.8);
        }
        scheduleDrip();
      }, 1700 + Math.random() * 2900);
    }

    function playBathroomDrip(panX) {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(panX || -0.5, -0.2, -0.9, true);
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      var f = 780 + Math.random() * 380;
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.9, now + 0.036);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.026 + Math.random() * 0.014, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      o.connect(g); g.connect(dest);
      o.start(now); o.stop(now + 0.065);
    }

    function scheduleCricket() {
      if (cricketTimer) clearTimeout(cricketTimer);
      cricketTimer = setTimeout(function () {
        if (!ambRunning) return;
        if (!paused && !muted && ctx && ctx.currentTime > silenceUntil && Math.random() < 0.72) {
          var now = ctx.currentTime;
          var dest = makeSpatial(Math.random() > 0.5 ? 1.1 : -1.1, 0.3, -1.5, true);
          var pulses = 3 + Math.floor(Math.random() * 2);
          for (var i = 0; i < pulses; i++) {
            var t0 = now + i * 0.062;
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = 4180 + (i % 2) * 85;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.010, t0 + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
            o.connect(g); g.connect(dest);
            o.start(t0); o.stop(t0 + 0.05);
          }
        }
        scheduleCricket();
      }, 2400 + Math.random() * 3600);
    }

    function scheduleTokek() {
      if (tokekTimer) clearTimeout(tokekTimer);
      tokekTimer = setTimeout(function () {
        if (!ambRunning) return;
        if (!paused && !muted && ctx && ctx.currentTime > silenceUntil && Math.random() < 0.45) {
          playTokek();
        }
        scheduleTokek();
      }, 22000 + Math.random() * 26000);
    }

    function playTokek() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(0.95, 0.5, -1.8, true);
      for (var i = 0; i < 2; i++) {
        var t0 = now + i * 0.94;
        var o1 = ctx.createOscillator();
        var g1 = ctx.createGain();
        var bp1 = ctx.createBiquadFilter();
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(215, t0);
        o1.frequency.exponentialRampToValueAtTime(160, t0 + 0.12);
        bp1.type = 'bandpass'; bp1.frequency.value = 520; bp1.Q.value = 4.4;
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(0.028, t0 + 0.02);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        o1.connect(bp1); bp1.connect(g1); g1.connect(dest);
        o1.start(t0); o1.stop(t0 + 0.16);

        var t1 = t0 + 0.17;
        var o2 = ctx.createOscillator();
        var g2 = ctx.createGain();
        var bp2 = ctx.createBiquadFilter();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(335, t1);
        o2.frequency.exponentialRampToValueAtTime(255, t1 + 0.24);
        bp2.type = 'bandpass'; bp2.frequency.value = 1100; bp2.Q.value = 5.0;
        g2.gain.setValueAtTime(0.0001, t1);
        g2.gain.linearRampToValueAtTime(0.038, t1 + 0.015);
        g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.26);
        o2.connect(bp2); bp2.connect(g2); g2.connect(dest);
        o2.start(t1); o2.stop(t1 + 0.28);
      }
    }

    function triggerVacuumSilence(durSec) {
      if (!ctx) return;
      var dur = durSec || 3.2;
      var now = ctx.currentTime;
      silenceUntil = now + dur;
      if (rainGainA) {
        rainGainA.gain.cancelScheduledValues(now);
        rainGainA.gain.setTargetAtTime(0.0001, now, 0.04);
        rainGainA.gain.setTargetAtTime(0.11, now + dur, 0.6);
      }
      if (rainGainB) {
        rainGainB.gain.cancelScheduledValues(now);
        rainGainB.gain.setTargetAtTime(0.0001, now, 0.04);
        rainGainB.gain.setTargetAtTime(0.036, now + dur, 0.6);
      }
      if (pro && pro.triggerVacuumSilence) {
        pro.triggerVacuumSilence(dur, []);
      }
    }

    // ------------------------------------------------------------------------
    // 2. PLN PREPAID METER PIEZO BEEP ("TIT... TIT...") & MCB BREAKER FOLEY
    // ------------------------------------------------------------------------
    function playMeterBeep(dist01, behind, critical) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      // dist01: 0 = right next to meter, 1 = far end at Kamar 04
      var proximity = clamp(1 - dist01 * 0.72, 0.22, 1.0);
      var z = behind ? (0.4 + dist01 * 1.4) : -(0.2 + dist01 * 1.8);
      var dest = makeSpatial(0.06, 0.15, z, true);

      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      o1.type = 'square';
      o1.frequency.value = critical ? 3120 : 2940;
      o2.type = 'sine';
      o2.frequency.value = critical ? 6240 : 5880;

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = behind ? 2100 : 3000;
      bp.Q.value = 3.5;

      var dur = critical ? 0.085 : 0.115;
      var vol = (critical ? 0.095 : 0.062) * proximity;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.004);
      g.gain.setValueAtTime(vol, now + dur - 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      o1.connect(bp); o2.connect(bp);
      bp.connect(g); g.connect(dest);
      o1.start(now); o2.start(now);
      o1.stop(now + dur + 0.02); o2.stop(now + dur + 0.02);
    }

    // Physical spring-loaded plastic MCB breaker snap ("KLEK-TAK!")
    function playMcbFlip(isOn, isCursed) {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kunci', 0.19, 0, isOn ? 1.3 : 1.05);
      var now = ctx.currentTime;

      // Sharp plastic spring release click
      var n1 = ctx.createBufferSource();
      n1.buffer = whiteBuf;
      var bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = isOn ? 2450 : 1850;
      bp1.Q.value = 3.2;
      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.32, now);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
      n1.connect(bp1); bp1.connect(g1); g1.connect(closeBus);
      n1.start(now); n1.stop(now + 0.032);

      // Heavy mechanical latch bottom-out 18ms later
      var t2 = now + 0.018;
      var th = ctx.createOscillator();
      var thG = ctx.createGain();
      th.type = 'triangle';
      th.frequency.setValueAtTime(isOn ? 380 : 260, t2);
      th.frequency.exponentialRampToValueAtTime(95, t2 + 0.042);
      thG.gain.setValueAtTime(0.28, t2);
      thG.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.052);
      th.connect(thG); thG.connect(closeBus);
      th.start(t2); th.stop(t2 + 0.06);

      // Subtle electrical arc/buzz if cursed Kamar 05 breaker snaps
      if (isCursed) {
        var arc = ctx.createOscillator();
        var ag = ctx.createGain();
        arc.type = 'sawtooth';
        arc.frequency.value = 100;
        ag.gain.setValueAtTime(0.065, t2);
        ag.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.24);
        arc.connect(ag); ag.connect(closeBus);
        arc.start(t2); arc.stop(t2 + 0.26);
      }

      haptic(18, null);
    }

    function playTokenKey(stepIdx) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 1620 + (stepIdx % 4) * 140;
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      o.connect(g); g.connect(closeBus);
      o.start(now); o.stop(now + 0.055);
    }

    function playPowerRestore() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      // Relay clunk + rising PLN accept chirp
      playMcbFlip(true, false);
      var freqs = [1760, 2349];
      for (var i = 0; i < freqs.length; i++) {
        var t0 = now + 0.06 + i * 0.095;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freqs[i];
        g.gain.setValueAtTime(0.085, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
        o.connect(g); g.connect(closeBus);
        o.start(t0); o.stop(t0 + 0.13);
      }
      haptic([25, 30, 35], 'mild');
    }

    function playPowerTrip() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      // Heavy relay trip drop + dying transformer pitch
      var o = ctx.createOscillator();
      var lp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(110, now);
      o.frequency.exponentialRampToValueAtTime(26, now + 0.72);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.exponentialRampToValueAtTime(65, now + 0.72);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      o.connect(lp); lp.connect(g); g.connect(envBus);
      o.start(now); o.stop(now + 0.82);
      haptic([65, 35, 95], 'mild');
    }

    // ------------------------------------------------------------------------
    // 3. FOOTSTEPS, KNOCKS, DOOR CREAK, CLOTH RUSTLE, FLASHLIGHT, THUNDER
    // ------------------------------------------------------------------------
    function playPlayerStep(wetFloor) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var ns = ctx.createBufferSource();
      ns.buffer = brownBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = wetFloor ? (540 + Math.random() * 140) : (260 + Math.random() * 70);
      bp.Q.value = 1.6;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(wetFloor ? 0.13 : 0.095, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      ns.connect(bp); bp.connect(g); g.connect(closeBus);
      ns.start(now); ns.stop(now + 0.11);

      if (wetFloor) {
        var sl = ctx.createBufferSource();
        sl.buffer = whiteBuf;
        var hp = ctx.createBiquadFilter();
        hp.type = 'bandpass'; hp.frequency.value = 1850; hp.Q.value = 2.0;
        var sg = ctx.createGain();
        sg.gain.setValueAtTime(0.045, now + 0.008);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        sl.connect(hp); hp.connect(sg); sg.connect(closeBus);
        sl.start(now + 0.008); sl.stop(now + 0.065);
      }
    }

    // Heavy wet barefoot stalker step (spatial front/back & left/right!)
    function playStalkerStep(panX, dist01, behind) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var att = clamp(1.0 - dist01 * 0.78, 0.14, 1.0);
      var z = behind ? (0.35 + dist01 * 1.4) : -(0.35 + dist01 * 1.6);
      var dest = makeSpatial(panX || 0, -0.35, z, true);

      // Low heavy heel thud on hollow ceramic floor
      var th = ctx.createOscillator();
      var thG = ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(84, now);
      th.frequency.exponentialRampToValueAtTime(32, now + 0.12);
      thG.gain.setValueAtTime(0.32 * att, now);
      thG.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      th.connect(thG); thG.connect(dest);
      th.start(now); th.stop(now + 0.17);

      // Wet skin slap / dragging shroud
      var sl = ctx.createBufferSource();
      sl.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = behind ? 920 : 1280;
      bp.Q.value = 2.2;
      var sG = ctx.createGain();
      sG.gain.setValueAtTime(0.095 * att, now + 0.015);
      sG.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      sl.connect(bp); bp.connect(sG); sG.connect(dest);
      sl.start(now + 0.015); sl.stop(now + 0.095);

      if (att > 0.72) haptic(20, null);
    }

    function playDoorKnock(panX, count, intensity) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var n = count || 3;
      var vol = clamp(intensity || 0.8, 0.25, 1.2);
      var dest = makeSpatial(panX || -0.7, 0.05, -0.5, true);

      for (var i = 0; i < n; i++) {
        var t0 = now + i * 0.35 + (i === 2 ? 0.05 : 0) + Math.random() * 0.02;

        // Sharp knuckle tap
        var cl = ctx.createBufferSource();
        cl.buffer = whiteBuf;
        var clBP = ctx.createBiquadFilter();
        clBP.type = 'bandpass'; clBP.frequency.value = 1600 + Math.random() * 300; clBP.Q.value = 1.8;
        var clG = ctx.createGain();
        clG.gain.setValueAtTime(0.24 * vol, t0);
        clG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.018);
        cl.connect(clBP); clBP.connect(clG); clG.connect(dest);
        cl.start(t0); cl.stop(t0 + 0.025);

        // Dual hollow plywood cavity resonance
        var bd = ctx.createBufferSource();
        bd.buffer = brownBuf;
        var bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass'; bp1.frequency.value = 144 + i * 6; bp1.Q.value = 5.4;
        var bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass'; bp2.frequency.value = 312; bp2.Q.value = 4.2;
        var bdG = ctx.createGain();
        bdG.gain.setValueAtTime(0.001, t0);
        bdG.gain.linearRampToValueAtTime(0.68 * vol, t0 + 0.006);
        bdG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
        bd.connect(bp1); bd.connect(bp2);
        bp1.connect(bdG); bp2.connect(bdG);
        bdG.connect(dest);
        bd.start(t0); bd.stop(t0 + 0.15);
      }
      if (vol > 0.7) haptic(32, 'mild');
    }

    function playDoorCreak(panX) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(panX || -0.65, 0.05, -0.6, true);
      var dur = 0.78;
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(195, now);
      o.frequency.linearRampToValueAtTime(325, now + 0.28);
      o.frequency.linearRampToValueAtTime(170, now + 0.58);
      o.frequency.linearRampToValueAtTime(240, now + dur);

      var lfo = ctx.createOscillator();
      var lfoG = ctx.createGain();
      lfo.frequency.setValueAtTime(24, now);
      lfo.frequency.linearRampToValueAtTime(12, now + dur);
      lfoG.gain.value = 0.06;

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 8.0;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.10, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      lfo.connect(lfoG); lfoG.connect(g.gain);
      o.connect(bp); bp.connect(g); g.connect(dest);
      o.start(now); lfo.start(now);
      o.stop(now + dur + 0.04); lfo.stop(now + dur + 0.04);
    }

    function playFlashClick(isOn) {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('radio', 0.13);
      var now = ctx.currentTime;
      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = isOn ? 2700 : 1900;
      hp.Q.value = 2.6;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      ns.connect(hp); hp.connect(g); g.connect(closeBus);
      ns.start(now); ns.stop(now + 0.03);
    }

    function playTurnRustle() {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kain', 0.1);
      var now = ctx.currentTime;
      var ns = ctx.createBufferSource();
      ns.buffer = brownBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 720; bp.Q.value = 1.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      ns.connect(bp); bp.connect(g); g.connect(closeBus);
      ns.start(now); ns.stop(now + 0.20);
    }

    function playPaperRustle() {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kertas', 0.24);
      var now = ctx.currentTime;
      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 1.2;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      ns.connect(bp); bp.connect(g); g.connect(closeBus);
      ns.start(now); ns.stop(now + 0.26);
    }

    function playGasp() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620, now);
      bp.frequency.exponentialRampToValueAtTime(1480, now + 0.16);
      bp.Q.value = 2.8;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      ns.connect(bp); bp.connect(g); g.connect(closeBus);
      ns.start(now); ns.stop(now + 0.38);
      haptic([35, 30, 35], 'mild');
    }

    function playThunder() {
      if (!ensure() || muted || paused) return;
      var stormPan = (Math.random() - 0.5) * 1.2;
      if (pro) pro.playFoley('petir', 0.26, stormPan);
      var now = ctx.currentTime;
      var dest = makeSpatial(stormPan, 0.8, -1.6, true);
      var src = ctx.createBufferSource();
      src.buffer = brownBuf;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(210, now);
      lp.frequency.exponentialRampToValueAtTime(48, now + 2.5);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.38, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.12, now + 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
      src.connect(lp); lp.connect(g); g.connect(dest);
      src.start(now); src.stop(now + 2.8);
    }

    function playVocal(preset, panX, y, z) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror(preset || 'whisper_close', panX || 0, y || 0, z === undefined ? 0.5 : z);
      }
    }

    function playFalseCue(kind) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playFalseCue) pro.playFalseCue(kind);
    }

    // ------------------------------------------------------------------------
    // 4. HEARTBEAT, CROUCH MUFFLE, DREAD BEAT, JUMPSCARE, DAWN
    // ------------------------------------------------------------------------
    function startHeartbeat() {
      if (!ensure() || heartbeatTimer) return;
      var beat = function () {
        if (!paused && !muted && ctx && (currentBpm > 82 || crouched)) {
          var now = ctx.currentTime;
          var inten = crouched
            ? Math.max(0.24, (currentBpm - 60) / 85)
            : clamp((currentBpm - 82) / 72, 0.08, 0.55);

          var o1 = ctx.createOscillator();
          var g1 = ctx.createGain();
          o1.type = 'sine';
          o1.frequency.setValueAtTime(66, now);
          o1.frequency.exponentialRampToValueAtTime(34, now + 0.11);
          g1.gain.setValueAtTime(0.001, now);
          g1.gain.linearRampToValueAtTime(inten * 0.40, now + 0.014);
          g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          o1.connect(g1); g1.connect(closeBus);
          o1.start(now); o1.stop(now + 0.17);

          var o2 = ctx.createOscillator();
          var g2 = ctx.createGain();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(54, now + 0.18);
          o2.frequency.exponentialRampToValueAtTime(28, now + 0.29);
          g2.gain.setValueAtTime(0.001, now + 0.18);
          g2.gain.linearRampToValueAtTime(inten * 0.26, now + 0.195);
          g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.33);
          o2.connect(g2); g2.connect(closeBus);
          o2.start(now + 0.18); o2.stop(now + 0.35);
        }
        heartbeatTimer = setTimeout(beat, Math.round(60000 / clamp(currentBpm, 58, 165)));
      };
      beat();
    }

    function setBpm(bpm) {
      currentBpm = clamp(bpm || 68, 56, 170);
      if (pro && pro.setInfrasound) {
        pro.setInfrasound(clamp((currentBpm - 80) / 72, 0, 1));
      }
    }

    function setCrouched(isC) {
      if (pro && pro.mix) pro.mix.shelter(isC);
      crouched = !!isC;
      if (!ctx || !envLP) return;
      var now = ctx.currentTime;
      envLP.frequency.cancelScheduledValues(now);
      envLP.frequency.setTargetAtTime(crouched ? 520 : 14000, now, 0.11);
    }

    // 0.35s terrifying vacuum dread-beat right before jumpscare erupts
    function playDreadBeat() {
      if (!ensure() || muted || paused) return;
      triggerVacuumSilence(1.9);
      setFluorescentHum(0);
      var now = ctx.currentTime;
      var rise = ctx.createOscillator();
      var rg = ctx.createGain();
      rise.type = 'sine';
      rise.frequency.setValueAtTime(52, now);
      rise.frequency.exponentialRampToValueAtTime(275, now + 0.34);
      rg.gain.setValueAtTime(0.001, now);
      rg.gain.exponentialRampToValueAtTime(0.28, now + 0.33);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      rise.connect(rg); rg.connect(window.AntologiMix.impactBus(closeBus));
      rise.start(now); rise.stop(now + 0.38);
    }

    function playJumpscare() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;

      var sub = ctx.createOscillator();
      var subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(118, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.62);
      subG.gain.setValueAtTime(0.76, now);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      sub.connect(subG); subG.connect(window.AntologiMix.impactBus(closeBus));
      sub.start(now); sub.stop(now + 0.72);

      var scream = ctx.createBufferSource();
      scream.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1420; bp.Q.value = 1.1;
      var sg = ctx.createGain();
      sg.gain.setValueAtTime(0.62, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      scream.connect(bp); bp.connect(sg); sg.connect(window.AntologiMix.impactBus(closeBus));
      scream.start(now); scream.stop(now + 0.82);

      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror('shriek_scare', 0, 0.1, 0.25);
      }
      haptic([110, 40, 150, 40, 210], 'hard');
    }

    function playDawn() {
      if (!ensure() || muted || paused) return;
      setFluorescentHum(0);
      var now = ctx.currentTime;
      var chord = [220, 277.18, 329.63, 440];
      for (var i = 0; i < chord.length; i++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = chord[i];
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.036, now + 1.1);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        o.connect(g); g.connect(closeBus);
        o.start(now); o.stop(now + 4.6);
      }
    }

    function setPaused(p) {
      paused = !!p;
      applyMaster();
      if (ctx) {
        if (paused && ctx.state === 'running') {
          try { ctx.suspend().catch(function () {}); } catch (e) {}
        } else if (!paused && ctx.state === 'suspended') {
          try { ctx.resume().catch(function () {}); } catch (e) {}
        }
      }
    }

    function setMuted(m) {
      muted = !!m;
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
      applyMaster();
      return muted;
    }

    function toggleMute() { return setMuted(!muted); }
    function isMuted() { return muted; }
    function setShakeCallback(fn) { shakeCb = fn; }

    return {
      ensure: ensure,
      startAmbience: startAmbience,
      stopAmbience: stopAmbience,
      setFluorescentHum: setFluorescentHum,
      playBallastBuzz: playBallastBuzz,
      triggerVacuumSilence: triggerVacuumSilence,
      playMeterBeep: playMeterBeep,
      playMcbFlip: playMcbFlip,
      playTokenKey: playTokenKey,
      playPowerRestore: playPowerRestore,
      playPowerTrip: playPowerTrip,
      playPlayerStep: playPlayerStep,
      playStalkerStep: playStalkerStep,
      playDoorKnock: playDoorKnock,
      playDoorCreak: playDoorCreak,
      playFlashClick: playFlashClick,
      playTurnRustle: playTurnRustle,
      playPaperRustle: playPaperRustle,
      playGasp: playGasp,
      playThunder: playThunder,
      playVocal: playVocal,
      playFalseCue: playFalseCue,
      setBpm: setBpm,
      setCrouched: setCrouched,
      playDreadBeat: playDreadBeat,
      playJumpscare: playJumpscare,
      playDawn: playDawn,
      setPaused: setPaused,
      setMuted: setMuted,
      toggleMute: toggleMute,
      isMuted: isMuted,
      setShakeCallback: setShakeCallback
    };
  }

  global.KosanAudio = createKosanAudio();
})(window);
