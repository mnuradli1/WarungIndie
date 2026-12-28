/* ============================================================================
   KETINDIHAN 02:30 — Claustrophobic Skull-Interior 3D Binaural Audio Engine
   - Powered by HorrorAudioPro('kosan') + physically modeled Web Audio foley
   - Muffled cranial tinnitus drone, slow ceiling fan blade whoosh, mattress
     spring creaks, wet close-face raspy breathing, Javanese Pelog lullaby,
     rain/crickets/tokek/dog howl, 0.35s vacuum dread-beat + jumpscare
   - Zero external audio files • Pure Web Audio API
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function createKetindihanAudio() {
    var ctx = null;
    var comp = null;
    var master = null;
    var envBus = null;
    var envLP = null;
    var skullBus = null;
    var pro = null;

    var whiteBuf = null;
    var brownBuf = null;

    var rainNodeA = null;
    var rainNodeB = null;
    var rainGainA = null;
    var rainGainB = null;
    var tinnitusOsc = null;
    var tinnitusGain = null;
    var droneOscA = null;
    var droneOscB = null;
    var droneGain = null;

    var running = false;
    var muted = false;
    var paused = false;
    var cricketsSilent = false;
    var silenceUntil = 0;
    var lookX = 0; // -1 (window) .. 0 (bed foot) .. +1 (wardrobe/clock)

    var cricketTimer = null;
    var tokekTimer = null;
    var lullabyTimer = null;
    var wakeNodes = [];

    function buildBuffers(ac) {
      var len = Math.floor(ac.sampleRate * 3.0);
      whiteBuf = ac.createBuffer(1, len, ac.sampleRate);
      brownBuf = ac.createBuffer(1, len, ac.sampleRate);
      var w = whiteBuf.getChannelData(0);
      var b = brownBuf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var r = Math.random() * 2 - 1;
        w[i] = r;
        last = (last + 0.028 * r) / 1.028;
        b[i] = clamp(last * 3.3, -1, 1);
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

        comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -11;
        comp.knee.value = 14;
        comp.ratio.value = 5;
        comp.attack.value = 0.005;
        comp.release.value = 0.16;
        comp.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.9;
        master.connect(comp);

        envLP = ctx.createBiquadFilter();
        envLP.type = 'lowpass';
        envLP.frequency.value = 14000;
        envLP.Q.value = 0.7;

        envBus = ctx.createGain();
        envBus.gain.value = 1.0;
        envBus.connect(envLP);
        envLP.connect(master);

        // Skull-interior bus bypasses room lowpass (heartbeat, tinnitus, bed springs, chest crush)
        skullBus = ctx.createGain();
        skullBus.gain.value = 1.0;
        skullBus.connect(master);

        buildBuffers(ctx);

        if (global.HorrorAudioPro) {
          pro = global.HorrorAudioPro.create('kosan');
          pro.ensure(ctx, envBus, skullBus);
          pro.setMuted(muted);
        }

        startAmbience();
        running = true;
        if (ctx.state === 'suspended') ctx.resume();
        return true;
      } catch (e) {
        return false;
      }
    }

    function relPan(worldX) {
      return clamp(((worldX || 0) - lookX) * 1.1, -1.5, 1.5);
    }

    function makeSpatial(worldX, y, z, wet) {
      var rx = relPan(worldX);
      if (pro && pro.createSpatialNode) {
        return pro.createSpatialNode(rx, y || 0, z === undefined ? -0.35 : z, wet !== false);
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
    // 1. AMBIENCE: NIGHT RAIN, CRICKETS, TOKEK, SKULL TINNITUS & SUB-DRONE
    // ------------------------------------------------------------------------
    function startAmbience() {
      var now = ctx.currentTime;

      // Soft nocturnal rain outside louvered window (left)
      var rainPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (rainPan) { rainPan.pan.value = -0.35; rainPan.connect(envBus); }
      var rDest = rainPan || envBus;

      rainNodeA = ctx.createBufferSource();
      rainNodeA.buffer = brownBuf;
      rainNodeA.loop = true;
      var lpA = ctx.createBiquadFilter();
      lpA.type = 'lowpass'; lpA.frequency.value = 390;
      rainGainA = ctx.createGain();
      rainGainA.gain.value = 0.085;
      rainNodeA.connect(lpA); lpA.connect(rainGainA); rainGainA.connect(rDest);
      rainNodeA.start(now);

      rainNodeB = ctx.createBufferSource();
      rainNodeB.buffer = whiteBuf;
      rainNodeB.loop = true;
      var bpB = ctx.createBiquadFilter();
      bpB.type = 'bandpass'; bpB.frequency.value = 1480; bpB.Q.value = 0.9;
      rainGainB = ctx.createGain();
      rainGainB.gain.value = 0.022;
      rainNodeB.connect(bpB); bpB.connect(rainGainB); rainGainB.connect(rDest);
      rainNodeB.start(now);

      // Sleep-paralysis cranial sub-bass pressure drone (41Hz + 42.4Hz beating)
      droneOscA = ctx.createOscillator();
      droneOscB = ctx.createOscillator();
      droneOscA.type = 'sine';
      droneOscB.type = 'triangle';
      droneOscA.frequency.value = 41.0;
      droneOscB.frequency.value = 42.4;
      var dlp = ctx.createBiquadFilter();
      dlp.type = 'lowpass'; dlp.frequency.value = 96;
      droneGain = ctx.createGain();
      droneGain.gain.value = 0.045;
      droneOscA.connect(dlp); droneOscB.connect(dlp);
      dlp.connect(droneGain); droneGain.connect(skullBus);
      droneOscA.start(now); droneOscB.start(now);

      // Muffled sleep-paralysis inner-ear tinnitus (rises during chest press / stare!)
      tinnitusOsc = ctx.createOscillator();
      tinnitusOsc.type = 'sine';
      tinnitusOsc.frequency.value = 2820;
      tinnitusGain = ctx.createGain();
      tinnitusGain.gain.value = 0.0001;
      tinnitusOsc.connect(tinnitusGain);
      tinnitusGain.connect(skullBus);
      tinnitusOsc.start(now);

      scheduleCricket();
      scheduleTokek();
    }

    function scheduleCricket() {
      if (cricketTimer) clearTimeout(cricketTimer);
      cricketTimer = setTimeout(function () {
        if (!running) return;
        if (!paused && !muted && !cricketsSilent && ctx && ctx.currentTime > silenceUntil && Math.random() < 0.72) {
          playCricketChirp();
        }
        scheduleCricket();
      }, 2400 + Math.random() * 3400);
    }

    function playCricketChirp() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.15, -0.05, -1.0, true);
      var pulses = 3 + Math.floor(Math.random() * 3);
      for (var i = 0; i < pulses; i++) {
        var t0 = now + i * 0.056;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 4180 + (i % 2) * 85;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.011, t0 + 0.009);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
        o.connect(g); g.connect(dest);
        o.start(t0); o.stop(t0 + 0.046);
      }
    }

    function scheduleTokek() {
      if (tokekTimer) clearTimeout(tokekTimer);
      tokekTimer = setTimeout(function () {
        if (!running) return;
        if (!paused && !muted && !cricketsSilent && ctx && ctx.currentTime > silenceUntil && Math.random() < 0.52) {
          playDistantTokek();
        }
        scheduleTokek();
      }, 17000 + Math.random() * 20000);
    }

    function playDistantTokek() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.1, 0.4, -1.5, true);
      var calls = 2 + Math.floor(Math.random() * 2);
      for (var i = 0; i < calls; i++) {
        var t0 = now + i * 0.9;
        var o1 = ctx.createOscillator(), g1 = ctx.createGain(), bp1 = ctx.createBiquadFilter();
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(220, t0);
        o1.frequency.exponentialRampToValueAtTime(165, t0 + 0.12);
        bp1.type = 'bandpass'; bp1.frequency.value = 540; bp1.Q.value = 4.5;
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(0.028, t0 + 0.02);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        o1.connect(bp1); bp1.connect(g1); g1.connect(dest);
        o1.start(t0); o1.stop(t0 + 0.16);

        var t1 = t0 + 0.17;
        var o2 = ctx.createOscillator(), g2 = ctx.createGain(), bp2 = ctx.createBiquadFilter();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(340, t1);
        o2.frequency.exponentialRampToValueAtTime(255, t1 + 0.24);
        bp2.type = 'bandpass'; bp2.frequency.value = 1120; bp2.Q.value = 5.0;
        g2.gain.setValueAtTime(0.0001, t1);
        g2.gain.linearRampToValueAtTime(0.036, t1 + 0.015);
        g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.26);
        o2.connect(bp2); bp2.connect(g2); g2.connect(dest);
        o2.start(t1); o2.stop(t1 + 0.28);
      }
    }

    // ------------------------------------------------------------------------
    // 2. CEILING FAN WHOOSH, MATTRESS SPRINGS, WET FACE BREATH, FOLEY
    // ------------------------------------------------------------------------
    function playFanWhoosh(intensity) {
      if (!ctx || !running || muted || paused || ctx.currentTime < silenceUntil) return;
      var now = ctx.currentTime;
      var vol = clamp(0.024 + (intensity || 0) * 0.022, 0.01, 0.06);
      var src = ctx.createBufferSource();
      src.buffer = brownBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(165, now);
      bp.frequency.linearRampToValueAtTime(220, now + 0.16);
      bp.frequency.linearRampToValueAtTime(140, now + 0.36);
      bp.Q.value = 1.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      var dest = makeSpatial(0, 1.0, 0.0, true);
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(now, Math.random() * 1.4, 0.42);
    }

    function playMattressCreak(worldX, heavy) {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kain', heavy ? 0.21 : 0.09, relPan(worldX), 0.85);
      var now = ctx.currentTime;
      var dur = heavy ? 1.35 : 0.85;
      var p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (p) { p.pan.value = clamp(relPan(worldX || 0), -0.85, 0.85); p.connect(skullBus); }
      var dest = p || skullBus;

      // Coiled metallic bed spring groan (FM pitch warp)
      var car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
      car.type = 'sawtooth'; mod.type = 'sine';
      car.frequency.setValueAtTime(heavy ? 245 : 310, now);
      car.frequency.linearRampToValueAtTime(heavy ? 132 : 195, now + dur * 0.38);
      car.frequency.linearRampToValueAtTime(heavy ? 186 : 240, now + dur * 0.72);
      car.frequency.exponentialRampToValueAtTime(98, now + dur);
      mod.frequency.setValueAtTime(460, now);
      mod.frequency.linearRampToValueAtTime(280, now + dur);
      mg.gain.setValueAtTime(heavy ? 135 : 85, now);
      mg.gain.exponentialRampToValueAtTime(16, now + dur);

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 840; bp.Q.value = 6.2;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(heavy ? 0.22 : 0.13, now + 0.08);
      g.gain.linearRampToValueAtTime(heavy ? 0.15 : 0.08, now + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      mod.connect(mg); mg.connect(car.frequency);
      car.connect(bp); bp.connect(g); g.connect(dest);
      car.start(now); mod.start(now);
      car.stop(now + dur + 0.04); mod.stop(now + dur + 0.04);

      // Deep mattress compression thump felt right through your spine
      var sub = ctx.createOscillator(), sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(heavy ? 82 : 68, now + 0.03);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.56);
      sg.gain.setValueAtTime(0.0001, now + 0.03);
      sg.gain.linearRampToValueAtTime(heavy ? 0.42 : 0.22, now + 0.12);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);
      sub.connect(sg); sg.connect(dest);
      sub.start(now + 0.03); sub.stop(now + 0.68);
    }

    function playRaspyFaceBreath(worldX, intensity) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var vol = clamp(0.14 + (intensity || 0.5) * 0.22, 0.1, 0.38);
      var dur = 1.25;
      var dest = makeSpatial(worldX || 0, 0.15, 0.55, false);

      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.setValueAtTime(480, now);
      bp1.frequency.linearRampToValueAtTime(760, now + 0.45);
      bp1.frequency.linearRampToValueAtTime(380, now + dur);
      bp1.Q.value = 4.2;

      var bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass'; bp2.frequency.value = 1620; bp2.Q.value = 5.5;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.34);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp1); src.connect(bp2);
      bp1.connect(g); bp2.connect(g); g.connect(dest);
      src.start(now, Math.random() * 0.8, dur + 0.05);

      if (pro && pro.playVocalHorror && Math.random() < 0.6) {
        pro.playVocalHorror(intensity > 0.65 ? 'guttural_groan' : 'whisper_close', relPan(worldX || 0), 0.1, 0.5, 0.72);
      }
    }

    function playWindowTap() {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(-1.1, 0.1, -0.45, true);
      var offs = [0, 0.21, 0.46];
      for (var i = 0; i < offs.length; i++) {
        var t0 = now + offs[i];
        var src = ctx.createBufferSource();
        src.buffer = whiteBuf;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1950 + i * 180; bp.Q.value = 8.0;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.18, t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
        src.connect(bp); bp.connect(g); g.connect(dest);
        src.start(t0, Math.random(), 0.06);
      }
    }

    function playWardrobeCreak() {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kunci', 0.12, relPan(1.05), 0.71);
      var now = ctx.currentTime;
      var dur = 0.92;
      var dest = makeSpatial(1.05, 0.0, -0.4, true);
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(185, now);
      o.frequency.linearRampToValueAtTime(290, now + 0.34);
      o.frequency.linearRampToValueAtTime(148, now + 0.68);
      o.frequency.linearRampToValueAtTime(220, now + dur);

      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.setValueAtTime(20, now); lfo.frequency.linearRampToValueAtTime(10, now + dur);
      lg.gain.value = 0.05;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 580; bp.Q.value = 7.5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      lfo.connect(lg); lg.connect(g.gain);
      o.connect(bp); bp.connect(g); g.connect(dest);
      o.start(now); lfo.start(now);
      o.stop(now + dur + 0.05); lfo.stop(now + dur + 0.05);
    }

    function playClockTick(isTok, slowFactor) {
      if (!ctx || !running || muted || paused || ctx.currentTime < silenceUntil) return;
      var now = ctx.currentTime;
      var sf = clamp(slowFactor || 0, 0, 1);
      var dest = makeSpatial(-0.78, 0.12, -0.5, true);
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = (isTok ? 1420 : 1780) * (1 - sf * 0.25);
      bp.Q.value = 9.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055 + sf * 0.03, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(now, Math.random(), 0.04);
    }

    // Distant muffled Javanese Pelog bronze lullaby strike
    var PELOG = [293.66, 311.13, 392.0, 415.30, 554.37, 587.33];
    var pelogIdx = 0;

    function playPelogNote(angry) {
      if (!ctx || !running || muted || paused) return;
      var now = ctx.currentTime;
      var freq = PELOG[pelogIdx++ % PELOG.length] * (angry ? 0.94 : 0.99);
      var dest = makeSpatial((Math.random() - 0.5) * 0.4, 0.6, -0.6, true);
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = angry ? 1550 : 1080;
      lp.connect(dest);

      var parts = [
        { f: freq, a: angry ? 0.08 : 0.05, d: 2.5 },
        { f: freq + 3.2, a: angry ? 0.065 : 0.042, d: 2.3 },
        { f: freq * 2.76, a: 0.018, d: 1.1 }
      ];
      for (var i = 0; i < parts.length; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = parts[i].f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(parts[i].a, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + parts[i].d);
        o.connect(g); g.connect(lp);
        o.start(now); o.stop(now + parts[i].d + 0.06);
      }
    }

    function startLullaby() {
      if (!ensure() || lullabyTimer) return;
      var step = function () {
        if (!paused && !muted) playPelogNote(false);
        lullabyTimer = setTimeout(step, 1150 + Math.random() * 550);
      };
      step();
    }

    function stopLullaby() {
      if (lullabyTimer) { clearTimeout(lullabyTimer); lullabyTimer = null; }
    }

    // ------------------------------------------------------------------------
    // 3. PLAYER TACTILE FOLEY: FINGER TWITCH, BREATH, HEARTBEAT, DREAD, SCARE
    // ------------------------------------------------------------------------
    function playFingerTwitch(progress01, caught) {
      if (!ensure() || muted || paused) return;
      if (pro) pro.playFoley('kain', 0.055, 0.4, 1.3);
      var now = ctx.currentTime;
      // Soft physical blanket rustle + micro-nerve impulse
      var ns = ctx.createBufferSource();
      ns.buffer = brownBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 540 + (progress01 || 0) * 320; bp.Q.value = 2.6;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(caught ? 0.16 : 0.095, now + 0.012);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      ns.connect(bp); bp.connect(ng); ng.connect(skullBus);
      ns.start(now, Math.random() * 1.2, 0.14);

      if (caught) {
        // Sudden cold drop thud when caught moving under stare
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(98, now);
        o.frequency.exponentialRampToValueAtTime(34, now + 0.28);
        og.gain.setValueAtTime(0.45, now);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        o.connect(og); og.connect(skullBus);
        o.start(now); o.stop(now + 0.36);
      }
    }

    function playBreathAction(calm) {
      if (!ensure() || muted || paused) return;
      var now = ctx.currentTime;
      var dur = calm ? 0.85 : 0.22;
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(calm ? 460 : 1250, now);
      bp.frequency.exponentialRampToValueAtTime(calm ? 310 : 780, now + dur);
      bp.Q.value = calm ? 2.4 : 4.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(calm ? 0.11 : 0.14, now + (calm ? 0.18 : 0.02));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp); bp.connect(g); g.connect(skullBus);
      src.start(now, Math.random(), dur + 0.05);
    }

    function playHeartbeat(intensity) {
      if (!ctx || !running || muted || paused) return;
      var now = ctx.currentTime;
      var lvl = clamp(0.16 + (intensity || 0) * 0.42, 0.14, 0.58);
      var hit = function (off, f0, f1, gv) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, now + off);
        o.frequency.exponentialRampToValueAtTime(f1, now + off + 0.11);
        g.gain.setValueAtTime(0.0001, now + off);
        g.gain.linearRampToValueAtTime(gv, now + off + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.16);
        o.connect(g); g.connect(skullBus);
        o.start(now + off); o.stop(now + off + 0.18);
      };
      hit(0, 66, 32, lvl);
      hit(0.16, 52, 26, lvl * 0.72);
    }

    function playVocal(preset, worldX, y, z) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror(preset, relPan(worldX || 0), y || 0, z === undefined ? 0.5 : z, 0.85);
      }
    }

    function playFalseCue(kind) {
      if (!ensure() || muted || paused) return;
      if (pro && pro.playFalseCue) pro.playFalseCue(kind);
    }

    function triggerVacuumSilence(durSec) {
      if (!ctx || !running) return;
      var dur = durSec || 2.0;
      var now = ctx.currentTime;
      silenceUntil = now + dur;
      if (rainGainA) {
        rainGainA.gain.cancelScheduledValues(now);
        rainGainA.gain.setTargetAtTime(0.0001, now, 0.04);
        rainGainA.gain.setTargetAtTime(0.085, now + dur, 0.6);
      }
      if (rainGainB) {
        rainGainB.gain.cancelScheduledValues(now);
        rainGainB.gain.setTargetAtTime(0.0001, now, 0.04);
        rainGainB.gain.setTargetAtTime(0.022, now + dur, 0.6);
      }
      if (pro && pro.triggerVacuumSilence) pro.triggerVacuumSilence(dur, []);
    }

    // 0.35s terrifying vacuum dread-beat right before jumpscare erupts!
    function playDreadBeat() {
      if (!ensure() || muted) return;
      stopLullaby();
      triggerVacuumSilence(1.8);
      var now = ctx.currentTime;
      var rise = ctx.createOscillator(), rg = ctx.createGain();
      rise.type = 'sine';
      rise.frequency.setValueAtTime(52, now);
      rise.frequency.exponentialRampToValueAtTime(248, now + 0.34);
      rg.gain.setValueAtTime(0.001, now);
      rg.gain.exponentialRampToValueAtTime(0.32, now + 0.33);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      rise.connect(rg); rg.connect(window.AntologiMix.impactBus(skullBus));
      rise.start(now); rise.stop(now + 0.38);
    }

    function playJumpscare() {
      if (!ensure() || muted) return;
      stopLullaby();
      var now = ctx.currentTime;

      var sub = ctx.createOscillator(), sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(118, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.65);
      sg.gain.setValueAtTime(0.75, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      sub.connect(sg); sg.connect(window.AntologiMix.impactBus(skullBus));
      sub.start(now); sub.stop(now + 0.76);

      var freqs = [295, 316, 610, 865];
      for (var i = 0; i < freqs.length; i++) {
        var o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), og = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freqs[i], now);
        o.frequency.exponentialRampToValueAtTime(freqs[i] * 0.78, now + 0.78);
        bp.type = 'bandpass'; bp.frequency.value = 1480; bp.Q.value = 2.0;
        og.gain.setValueAtTime(0.15, now);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.82);
        o.connect(bp); bp.connect(og); og.connect(window.AntologiMix.impactBus(skullBus));
        o.start(now); o.stop(now + 0.86);
      }

      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.36, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      ns.connect(ng); ng.connect(window.AntologiMix.impactBus(skullBus));
      ns.start(now, 0, 0.5);

      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror('shriek_scare', 0, 0.15, 0.25, 0.96);
      }
    }

    function playWakeUp(isFalseAwake) {
      if (!ensure() || muted) return;
      stopLullaby();
      stopWakeNodes();
      var now = ctx.currentTime;
      cricketsSilent = true;
      if (droneGain) {
        droneGain.gain.cancelScheduledValues(now);
        droneGain.gain.setTargetAtTime(0.0001, now, 0.5);
      }
      if (tinnitusGain) {
        tinnitusGain.gain.cancelScheduledValues(now);
        tinnitusGain.gain.setTargetAtTime(0.0001, now, 0.2);
      }
      if (envLP) {
        envLP.frequency.cancelScheduledValues(now);
        envLP.frequency.setTargetAtTime(16000, now, 0.35);
      }
      if (pro && pro.setInfrasound) pro.setInfrasound(0);

      // Sharp gasp of air as lungs finally expand!
      var gasp = ctx.createBufferSource();
      gasp.buffer = whiteBuf;
      var gbp = ctx.createBiquadFilter();
      gbp.type = 'bandpass';
      gbp.frequency.setValueAtTime(620, now);
      gbp.frequency.exponentialRampToValueAtTime(1450, now + 0.32);
      gbp.Q.value = 2.2;
      var gg = ctx.createGain();
      gg.gain.setValueAtTime(0.001, now);
      gg.gain.linearRampToValueAtTime(0.24, now + 0.08);
      gg.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      gasp.connect(gbp); gbp.connect(gg); gg.connect(skullBus);
      gasp.start(now, 0, 0.52);

      var chord = isFalseAwake ? [146.83, 155.56, 220.0] : [146.83, 220.0, 293.66, 369.99];
      for (var i = 0; i < chord.length; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = chord[i];
        g.gain.setValueAtTime(0.0001, now + 0.2);
        g.gain.linearRampToValueAtTime(isFalseAwake ? 0.032 : 0.042, now + 1.8);
        o.connect(g); g.connect(skullBus);
        o.start(now + 0.2);
        wakeNodes.push({ osc: o, gain: g });
      }
    }

    function stopWakeNodes() {
      if (!ctx) return;
      var now = ctx.currentTime;
      for (var i = 0; i < wakeNodes.length; i++) {
        try {
          wakeNodes[i].gain.gain.setTargetAtTime(0.0001, now, 0.15);
          wakeNodes[i].osc.stop(now + 0.5);
        } catch (e) {}
      }
      wakeNodes = [];
    }

    // ------------------------------------------------------------------------
    // 4. REAL-TIME MIX & STATE CONTROLS
    // ------------------------------------------------------------------------
    function updateMix(st) {
      if (!ctx || !running) return;
      var now = ctx.currentTime;
      var tension = clamp(st.tension || 0, 0, 1);
      var chest = clamp(st.chest || 0, 0, 1);
      var lid = clamp(st.lid || 0, 0, 1);
      lookX = clamp(st.lookX || 0, -1, 1);

      if (droneGain) {
        droneGain.gain.setTargetAtTime(0.04 + tension * 0.14 + chest * 0.18, now, 0.18);
        droneOscA.frequency.setValueAtTime(41 + tension * 6, now);
        droneOscB.frequency.setValueAtTime(42.4 + tension * 7.8, now);
      }

      if (tinnitusGain) {
        var tin = clamp((chest * 0.8 + Math.max(0, tension - 0.35) * 0.55) * 0.018, 0.00005, 0.022);
        tinnitusGain.gain.setTargetAtTime(tin, now, 0.16);
      }

      if (envLP) {
        var cutoff = chest > 0.15
          ? 14000 * Math.pow(0.024, chest)
          : (lid > 0.15 ? 14000 - lid * 12400 : 14000);
        envLP.frequency.setTargetAtTime(clamp(cutoff, 280, 14000), now, 0.1);
      }

      if (pro && pro.setInfrasound) {
        pro.setInfrasound(clamp(tension * 0.75 + chest * 0.5, 0, 1));
      }
    }

    function setCricketsSilent(flag) {
      if (pro && pro.mix) pro.mix.quiet(flag);
      cricketsSilent = !!flag;
    }

    function setMuted(flag) {
      muted = !!flag;
      if (master && ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03);
      }
      if (pro && pro.setMuted) pro.setMuted(muted);
      if (muted && pro && pro.setInfrasound) pro.setInfrasound(0);
    }

    function setPaused(flag) {
      paused = !!flag;
      if (!ctx) return;
      try {
        if (paused && ctx.state === 'running') ctx.suspend();
        else if (!paused && ctx.state === 'suspended') ctx.resume();
      } catch (e) {}
    }

    function stopRunAudio() {
      stopLullaby();
      stopWakeNodes();
      cricketsSilent = true;
      silenceUntil = 0;
      if (pro && pro.setInfrasound) pro.setInfrasound(0);
      if (!ctx) return;
      var now = ctx.currentTime;
      if (droneGain) {
        droneGain.gain.cancelScheduledValues(now);
        droneGain.gain.setTargetAtTime(0.0001, now, 0.15);
      }
      if (tinnitusGain) {
        tinnitusGain.gain.cancelScheduledValues(now);
        tinnitusGain.gain.setTargetAtTime(0.0001, now, 0.1);
      }
      if (envLP) {
        envLP.frequency.cancelScheduledValues(now);
        envLP.frequency.setTargetAtTime(14000, now, 0.15);
      }
    }

    function resetForRun() {
      stopLullaby();
      stopWakeNodes();
      cricketsSilent = false;
      silenceUntil = 0;
      if (pro && pro.setInfrasound) pro.setInfrasound(0);
      if (!ctx) return;
      var now = ctx.currentTime;
      if (envLP) {
        envLP.frequency.cancelScheduledValues(now);
        envLP.frequency.setTargetAtTime(14000, now, 0.12);
      }
      if (droneGain) {
        droneGain.gain.cancelScheduledValues(now);
        droneGain.gain.setTargetAtTime(0.045, now, 0.2);
      }
      if (tinnitusGain) {
        tinnitusGain.gain.cancelScheduledValues(now);
        tinnitusGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      if (rainGainA) {
        rainGainA.gain.cancelScheduledValues(now);
        rainGainA.gain.setTargetAtTime(0.085, now, 0.2);
      }
      if (rainGainB) {
        rainGainB.gain.cancelScheduledValues(now);
        rainGainB.gain.setTargetAtTime(0.022, now, 0.2);
      }
      if (running) {
        if (!cricketTimer) scheduleCricket();
        if (!tokekTimer) scheduleTokek();
      }
    }

    return {
      ensure: ensure,
      updateMix: updateMix,
      setCricketsSilent: setCricketsSilent,
      setMuted: setMuted,
      setPaused: setPaused,
      stopRunAudio: stopRunAudio,
      resetForRun: resetForRun,
      playFanWhoosh: playFanWhoosh,
      playMattressCreak: playMattressCreak,
      playRaspyFaceBreath: playRaspyFaceBreath,
      playWindowTap: playWindowTap,
      playWardrobeCreak: playWardrobeCreak,
      playClockTick: playClockTick,
      playPelogNote: playPelogNote,
      startLullaby: startLullaby,
      stopLullaby: stopLullaby,
      playFingerTwitch: playFingerTwitch,
      playBreathAction: playBreathAction,
      playHeartbeat: playHeartbeat,
      playVocal: playVocal,
      playFalseCue: playFalseCue,
      triggerVacuumSilence: triggerVacuumSilence,
      playDreadBeat: playDreadBeat,
      playJumpscare: playJumpscare,
      playWakeUp: playWakeUp
    };
  }

  global.KetindihanAudio = createKetindihanAudio;
})(window);
