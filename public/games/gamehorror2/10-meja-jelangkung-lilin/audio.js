/* ============================================================================
   MEJA JELANGKUNG: TARUHAN LILIN — Artisanal Binaural & Acoustic Foley Engine
   - Intimate Javanese teak room reverb via HorrorAudioPro('kosan')
   - Crackling candle wick, blowing cold draft gusts, wood-on-paper Jelangkung
     doll slides, opposite wooden chair creak, dual-cavity teak knocks
   - Inharmonic Javanese bronze Pelog gamelan (1 : 2.76 : 5.40 ombak) + faint
     haunting sinden vocal hum + crickets + distant tokek
   - 0.35s vacuum dread-beat + visceral jumpscare + userActivation-safe vibrate
   Zero external audio assets • Pure Web Audio API
   ============================================================================ */
(function (global) {
  'use strict';

  var AudioCtx = global.AudioContext || global.webkitAudioContext;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createRitualAudio() {
    var ctx = null;
    var master = null;
    var envBus = null;
    var envLP = null;
    var sfxBus = null;
    var whiteBuf = null;
    var brownBuf = null;

    var muted = false;
    var paused = false;
    var unlocked = false;
    var ambientRunning = false;
    var ambientNodes = [];
    var crackleTimer = null;
    var cricketTimer = null;
    var tokekTimer = null;
    var silenceUntil = 0;

    // Javanese Pelog frequencies (slight ombak beat detuning)
    var PELOG = [220.0, 237.5, 293.66, 329.63, 353.0, 442.0, 476.0];

    var pro = (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
      ? global.HorrorAudioPro.create('kosan')
      : null;

    function buildBuffers(ac) {
      var len = Math.floor(ac.sampleRate * 2.5);
      whiteBuf = ac.createBuffer(1, len, ac.sampleRate);
      brownBuf = ac.createBuffer(1, len, ac.sampleRate);
      var w = whiteBuf.getChannelData(0);
      var b = brownBuf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var r = Math.random() * 2 - 1;
        w[i] = r;
        last = (last + 0.024 * r) / 1.024;
        b[i] = clamp(last * 3.4, -1, 1);
      }
    }

    function init() {
      if (ctx || !AudioCtx) return;
      try {
        ctx = new AudioCtx();
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -11;
        comp.knee.value = 12;
        comp.ratio.value = 4;
        comp.attack.value = 0.004;
        comp.release.value = 0.16;
        comp.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);

        master = ctx.createGain();
        master.gain.value = muted ? 0.0001 : 0.88;
        master.connect(comp);

        envLP = ctx.createBiquadFilter();
        envLP.type = 'lowpass';
        envLP.frequency.value = 14000;
        envLP.Q.value = 0.7;

        envBus = ctx.createGain();
        envBus.gain.value = 1.0;
        envBus.connect(envLP);
        envLP.connect(master);

        sfxBus = ctx.createGain();
        sfxBus.gain.value = 1.0;
        sfxBus.connect(master);

        buildBuffers(ctx);
      } catch (e) {
        ctx = null;
      }
    }

    function unlock() {
      init();
      if (!ctx) return;
      if (!paused && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
      if (pro) {
        pro.ensure(ctx, sfxBus);
        pro.setMuted(muted);
      }
      unlocked = true;
    }

    function setMuted(flag) {
      muted = !!flag;
      if (master && ctx) {
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(muted ? 0.0001 : 0.88, now, 0.03);
      }
      if (pro) {
        pro.setMuted(muted);
        if (muted && pro.setInfrasound) pro.setInfrasound(0);
      }
    }

    function setPaused(flag) {
      paused = !!flag;
      if (!ctx) return;
      if (paused) {
        if (pro && pro.setInfrasound) pro.setInfrasound(0);
        if (ctx.state === 'running') {
          try { ctx.suspend(); } catch (e) {}
        }
      } else {
        if (ctx.state === 'suspended') {
          try { ctx.resume(); } catch (e) {}
        }
      }
    }

    function resetForNewRun() {
      paused = false;
      silenceUntil = 0;
      if (ctx) {
        var now = ctx.currentTime;
        if (envBus) {
          envBus.gain.cancelScheduledValues(now);
          envBus.gain.setValueAtTime(1.0, now);
        }
        if (envLP) {
          envLP.frequency.cancelScheduledValues(now);
          envLP.frequency.setValueAtTime(14000, now);
        }
        if (ctx.state === 'suspended') {
          try { ctx.resume(); } catch (e) {}
        }
      }
      if (pro && pro.setInfrasound) pro.setInfrasound(0);
    }

    function makeSpatial(x, y, z, wet) {
      if (pro && pro.createSpatialNode) {
        return pro.createSpatialNode(clamp(x || 0, -1.5, 1.5), y || 0, z === undefined ? -0.4 : z, wet !== false);
      }
      if (ctx && typeof ctx.createStereoPanner === 'function') {
        var p = ctx.createStereoPanner();
        p.pan.value = clamp(x || 0, -1, 1);
        p.connect(sfxBus);
        return p;
      }
      return sfxBus;
    }

    function setShielding(active) {
      if (pro && pro.mix) pro.mix.shelter(active);
      if (!ctx || !envLP) return;
      var now = ctx.currentTime;
      envLP.frequency.cancelScheduledValues(now);
      envLP.frequency.setTargetAtTime(active ? 540 : 14000, now, 0.10);
    }

    // ------------------------------------------------------------------------
    // 1. AMBIENT PENDOPO LAYER (Candle Crackle + Wind + Crickets + Tokek)
    // ------------------------------------------------------------------------
    function startAmbient() {
      unlock();
      if (!ctx || ambientRunning) return;
      ambientRunning = true;
      var now = ctx.currentTime;

      // Subtle room-tone dread resonance (43 Hz + 44.5 Hz)
      var droneG = ctx.createGain();
      droneG.gain.setValueAtTime(0.0001, now);
      droneG.gain.linearRampToValueAtTime(0.085, now + 1.8);
      droneG.connect(envBus);

      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var lp = ctx.createBiquadFilter();
      o1.type = 'sine'; o1.frequency.value = 43.0;
      o2.type = 'triangle'; o2.frequency.value = 44.5;
      lp.type = 'lowpass'; lp.frequency.value = 110;
      o1.connect(lp); o2.connect(lp); lp.connect(droneG);
      o1.start(now); o2.start(now);

      // Night breeze filtering through wooden Javanese pendopo slats
      var wind = ctx.createBufferSource();
      wind.buffer = brownBuf;
      wind.loop = true;
      var wbp = ctx.createBiquadFilter();
      wbp.type = 'bandpass'; wbp.frequency.value = 280; wbp.Q.value = 2.6;
      var wlfo = ctx.createOscillator();
      var wlfoG = ctx.createGain();
      wlfo.frequency.value = 0.13; wlfoG.gain.value = 110;
      wlfo.connect(wlfoG); wlfoG.connect(wbp.frequency);
      var wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0001, now);
      wg.gain.linearRampToValueAtTime(0.065, now + 2.0);
      wind.connect(wbp); wbp.connect(wg); wg.connect(envBus);
      wind.start(now); wlfo.start(now);

      ambientNodes = [o1, o2, wind, wlfo, droneG, wg];
      scheduleCrackle();
      scheduleCricket();
      scheduleTokek();
    }

    function stopAmbient() {
      ambientRunning = false;
      if (crackleTimer) { clearTimeout(crackleTimer); crackleTimer = null; }
      if (cricketTimer) { clearTimeout(cricketTimer); cricketTimer = null; }
      if (tokekTimer) { clearTimeout(tokekTimer); tokekTimer = null; }
      for (var i = 0; i < ambientNodes.length; i++) {
        try {
          if (typeof ambientNodes[i].stop === 'function') ambientNodes[i].stop();
          ambientNodes[i].disconnect();
        } catch (e) {}
      }
      ambientNodes = [];
    }

    function cutAmbientSilence(durationMs) {
      if (!ctx || !envBus) return;
      var now = ctx.currentTime;
      var dur = Math.max(0.25, (durationMs || 900) / 1000);
      silenceUntil = now + dur;
      envBus.gain.cancelScheduledValues(now);
      envBus.gain.setTargetAtTime(0.0008, now, 0.025);
      envBus.gain.setTargetAtTime(1.0, now + dur, 0.35);
    }

    function scheduleCrackle() {
      if (!ambientRunning) return;
      crackleTimer = setTimeout(function () {
        if (!ambientRunning) return;
        if (ctx && !muted && !paused && ctx.currentTime >= silenceUntil) playCandlePop();
        scheduleCrackle();
      }, 420 + Math.random() * 1350);
    }

    function playCandlePop() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 2800 + Math.random() * 2000;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.016 + Math.random() * 0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018 + Math.random() * 0.02);
      var dest = makeSpatial((Math.random() - 0.5) * 0.7, -0.1, 0.2, false);
      src.connect(hp); hp.connect(g); g.connect(dest);
      src.start(now, Math.random() * 1.4, 0.045);
    }

    function scheduleCricket() {
      if (!ambientRunning) return;
      cricketTimer = setTimeout(function () {
        if (!ambientRunning) return;
        if (ctx && !muted && !paused && ctx.currentTime >= silenceUntil) playCricket();
        scheduleCricket();
      }, 2200 + Math.random() * 3200);
    }

    function playCricket() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(Math.random() > 0.5 ? 0.95 : -0.95, 0.1, -1.1, true);
      var pulses = 2 + Math.floor(Math.random() * 3);
      for (var i = 0; i < pulses; i++) {
        var t0 = now + i * 0.062;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 4120 + (i % 2) * 85;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.011, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.044);
        o.connect(g); g.connect(dest);
        o.start(t0); o.stop(t0 + 0.05);
      }
    }

    function scheduleTokek() {
      if (!ambientRunning) return;
      tokekTimer = setTimeout(function () {
        if (!ambientRunning) return;
        if (ctx && !muted && !paused && ctx.currentTime >= silenceUntil && Math.random() < 0.55) playTokek();
        scheduleTokek();
      }, 21000 + Math.random() * 24000);
    }

    function playTokek() {
      if (!ctx) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(Math.random() > 0.5 ? -1.1 : 1.1, 0.5, -1.5, true);
      for (var i = 0; i < 2; i++) {
        var t0 = now + i * 0.88;
        var o1 = ctx.createOscillator();
        var bp1 = ctx.createBiquadFilter();
        var g1 = ctx.createGain();
        o1.type = 'sawtooth'; o1.frequency.setValueAtTime(220, t0); o1.frequency.exponentialRampToValueAtTime(160, t0 + 0.12);
        bp1.type = 'bandpass'; bp1.frequency.value = 540; bp1.Q.value = 4.5;
        g1.gain.setValueAtTime(0.0001, t0); g1.gain.linearRampToValueAtTime(0.025, t0 + 0.02); g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        o1.connect(bp1); bp1.connect(g1); g1.connect(dest);
        o1.start(t0); o1.stop(t0 + 0.16);

        var t1 = t0 + 0.17;
        var o2 = ctx.createOscillator();
        var bp2 = ctx.createBiquadFilter();
        var g2 = ctx.createGain();
        o2.type = 'sawtooth'; o2.frequency.setValueAtTime(340, t1); o2.frequency.exponentialRampToValueAtTime(255, t1 + 0.22);
        bp2.type = 'bandpass'; bp2.frequency.value = 1120; bp2.Q.value = 5.0;
        g2.gain.setValueAtTime(0.0001, t1); g2.gain.linearRampToValueAtTime(0.036, t1 + 0.015); g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.25);
        o2.connect(bp2); bp2.connect(g2); g2.connect(dest);
        o2.start(t1); o2.stop(t1 + 0.28);
      }
    }

    // ------------------------------------------------------------------------
    // 2. SEANCE TABLE FOLEY (Jelangkung Slide, Chair Creak, Cold Draft, Knocks)
    // ------------------------------------------------------------------------
    // Wood-on-paper scraping as Jelangkung doll glides to a letter!
    function playDollSlide(panX) {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(panX || 0, -0.2, 0.1, true);

      // Dry paper friction
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400 + Math.random() * 500, now);
      bp.frequency.exponentialRampToValueAtTime(860, now + 0.22);
      bp.Q.value = 3.6;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(now, Math.random() * 0.9, 0.26);

      // Hollow coconut/bamboo rattle tap at destination letter
      var tap = ctx.createOscillator();
      var tg = ctx.createGain();
      tap.type = 'triangle';
      tap.frequency.setValueAtTime(380 + Math.random() * 70, now + 0.16);
      tap.frequency.exponentialRampToValueAtTime(170, now + 0.22);
      tg.gain.setValueAtTime(0.0001, now + 0.16);
      tg.gain.linearRampToValueAtTime(0.14, now + 0.168);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
      tap.connect(tg); tg.connect(dest);
      tap.start(now + 0.16); tap.stop(now + 0.25);
    }

    // Opposite antique teak chair creaking as the entity leans forward!
    function playChairCreak() {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var dest = makeSpatial((Math.random() - 0.5) * 0.3, -0.1, -0.85, true);
      var dur = 0.72;
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(175, now);
      o.frequency.linearRampToValueAtTime(285, now + 0.24);
      o.frequency.linearRampToValueAtTime(142, now + 0.54);
      o.frequency.linearRampToValueAtTime(210, now + dur);

      var lfo = ctx.createOscillator();
      var lfoG = ctx.createGain();
      lfo.frequency.setValueAtTime(24, now);
      lfo.frequency.linearRampToValueAtTime(11, now + dur);
      lfoG.gain.value = 0.06;

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 540; bp.Q.value = 8.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.10, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      lfo.connect(lfoG); lfoG.connect(g.gain);
      o.connect(bp); bp.connect(g); g.connect(dest);
      o.start(now); lfo.start(now);
      o.stop(now + dur + 0.05); lfo.stop(now + dur + 0.05);
    }

    // Freezing cold draft gust rushing across the candles
    function playDraftGust(durationSec) {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var dur = durationSec || 2.6;
      var src = ctx.createBufferSource();
      src.buffer = brownBuf;
      src.loop = true;

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(240, now);
      bp.frequency.exponentialRampToValueAtTime(680, now + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(210, now + dur);
      bp.Q.value = 3.2;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.45);
      g.gain.setValueAtTime(0.25, now + dur - 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      var dest = makeSpatial(-0.6, 0.15, -0.3, true);
      src.connect(bp); bp.connect(g); g.connect(dest);
      src.start(now); src.stop(now + dur + 0.08);
    }

    // Faint haunting Javanese sinden vocal hum in the distant dark
    function playSindenHum() {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var dest = makeSpatial((Math.random() - 0.5) * 1.1, 0.2, -1.2, true);
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(353.0, now);
      o.frequency.linearRampToValueAtTime(329.6, now + 0.8);
      o.frequency.linearRampToValueAtTime(293.66, now + 1.8);

      var vib = ctx.createOscillator();
      var vibG = ctx.createGain();
      vib.frequency.value = 5.4; vibG.gain.value = 5.2;
      vib.connect(vibG); vibG.connect(o.frequency);

      var f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass'; f1.frequency.value = 740; f1.Q.value = 6.5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.048, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      o.connect(f1); f1.connect(g); g.connect(dest);
      o.start(now); vib.start(now);
      o.stop(now + 2.3); vib.stop(now + 2.3);
    }

    // Dual-cavity teak table wood knock
    function playWoodTap(pan, heavy) {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var dest = makeSpatial(pan || 0, -0.1, -0.35, true);

      var click = ctx.createBufferSource();
      click.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = heavy ? 860 : 1450; bp.Q.value = 2.6;
      var cg = ctx.createGain();
      cg.gain.setValueAtTime(heavy ? 0.32 : 0.16, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      click.connect(bp); bp.connect(cg); cg.connect(dest);
      click.start(now, Math.random(), 0.045);

      var body = ctx.createOscillator();
      body.type = 'triangle';
      var base = heavy ? 128 : 205 + Math.random() * 45;
      body.frequency.setValueAtTime(base * 1.4, now);
      body.frequency.exponentialRampToValueAtTime(base * 0.52, now + (heavy ? 0.14 : 0.075));
      var bg = ctx.createGain();
      bg.gain.setValueAtTime(heavy ? 0.44 : 0.20, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.17 : 0.09));
      body.connect(bg); bg.connect(dest);
      body.start(now); body.stop(now + 0.19);
    }

    function playSlipSlide() {
      if (!ctx || muted) return;
      if (pro) pro.playFoley('kertas', 0.12, 0, 1.26);
      var now = ctx.currentTime;
      var src = ctx.createBufferSource();
      src.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(920, now);
      bp.frequency.exponentialRampToValueAtTime(1850, now + 0.18);
      bp.Q.value = 2.3;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      src.connect(bp); bp.connect(g); g.connect(sfxBus);
      src.start(now, Math.random() * 0.8, 0.23);
    }

    function playBronzeStrike(freq, peak, dur, startTime, pan) {
      var now = startTime || ctx.currentTime;
      var dest = makeSpatial(pan || 0, 0.2, -0.6, true);
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1550;
      lp.connect(dest);
      var partials = [
        { f: freq, a: peak, d: dur },
        { f: freq + 3.2, a: peak * 0.82, d: dur * 0.92 },
        { f: freq * 2.76, a: peak * 0.34, d: dur * 0.52 },
        { f: freq * 5.40, a: peak * 0.12, d: dur * 0.24 }
      ];
      for (var i = 0; i < partials.length; i++) {
        var p = partials[i];
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = p.f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.a, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
        o.connect(g); g.connect(lp);
        o.start(now); o.stop(now + p.d + 0.05);
      }
    }

    function playSlipReveal(isKutukan) {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var snap = ctx.createBufferSource();
      snap.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 4.0;
      var sg = ctx.createGain();
      sg.gain.setValueAtTime(0.30, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      snap.connect(bp); bp.connect(sg); sg.connect(sfxBus);
      snap.start(now, Math.random() * 0.5, 0.05);

      if (!isKutukan) {
        playBronzeStrike(442.0, 0.09, 0.85, now + 0.02, 0);
      } else {
        playBronzeStrike(237.5, 0.16, 1.35, now + 0.02, -0.2);
        playBronzeStrike(220.0, 0.14, 1.45, now + 0.05, 0.2);
      }
    }

    function playCandleSnuff(heavy) {
      if (!ctx || muted) return;
      if (pro) pro.playFoley('lilinPadam', heavy ? 0.32 : 0.21);
      var now = ctx.currentTime;
      var n = ctx.createBufferSource();
      n.buffer = whiteBuf;
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1600, now);
      f.frequency.exponentialRampToValueAtTime(300, now + 0.42);
      f.Q.value = 1.4;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(heavy ? 0.36 : 0.26, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      n.connect(f); f.connect(ng); ng.connect(sfxBus);
      n.start(now, 0.1, 0.52);

      var sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(heavy ? 76 : 62, now);
      sub.frequency.exponentialRampToValueAtTime(22, now + (heavy ? 0.72 : 0.46));
      var subG = ctx.createGain();
      subG.gain.setValueAtTime(heavy ? 0.56 : 0.38, now);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.78 : 0.50));
      sub.connect(subG); subG.connect(sfxBus);
      sub.start(now); sub.stop(now + 0.82);
    }

    function playIncense() {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var n = ctx.createBufferSource();
      n.buffer = whiteBuf;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 3800;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.11, now + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      n.connect(hp); hp.connect(ng); ng.connect(sfxBus);
      n.start(now, 0.2, 0.6);
      playBronzeStrike(353.0, 0.09, 1.0, now + 0.04, -0.25);
      playBronzeStrike(476.0, 0.07, 1.1, now + 0.20, 0.25);
    }

    function playSalt() {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      for (var i = 0; i < 6; i++) {
        var t = now + i * 0.045 + Math.random() * 0.015;
        var n = ctx.createBufferSource();
        n.buffer = whiteBuf;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 4200 + Math.random() * 2400; bp.Q.value = 1.6;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.15, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        var dest = makeSpatial((i / 5) * 1.1 - 0.55, -0.1, 0, false);
        n.connect(bp); bp.connect(g); g.connect(dest);
        n.start(t, Math.random() * 1.1, 0.065);
      }
    }

    function playMirror() {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var freqs = [2850, 3620, 4490, 5210];
      for (var i = 0; i < freqs.length; i++) {
        var t = now + i * 0.022;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freqs[i], t);
        o.frequency.exponentialRampToValueAtTime(freqs[i] * 0.88, t + 0.14);
        g.gain.setValueAtTime(0.10, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g); g.connect(sfxBus);
        o.start(t); o.stop(t + 0.18);
      }
    }

    function playMantra() {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      playBronzeStrike(110.0, 0.22, 1.5, now, 0);
      var n = ctx.createBufferSource();
      n.buffer = brownBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(840, now + 0.35);
      bp.Q.value = 3.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      n.connect(bp); bp.connect(g); g.connect(sfxBus);
      n.start(now, 0.2, 0.65);
    }

    function playEntityGroan(angry) {
      if (!ctx || muted) return;
      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror(angry ? 'guttural_groan' : 'whisper_close', 0, 0.05, -0.5, angry ? 0.95 : 0.78);
        return;
      }
      var now = ctx.currentTime;
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(angry ? 98 : 74, now);
      o.frequency.exponentialRampToValueAtTime(56, now + 0.55);
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 4.5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.26, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      o.connect(bp); bp.connect(g); g.connect(sfxBus);
      o.start(now); o.stop(now + 0.65);
    }

    function playGamelanSting(type) {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      if (type === 'deal') {
        playBronzeStrike(PELOG[0], 0.10, 1.1, now, -0.2);
        playBronzeStrike(PELOG[1], 0.09, 1.1, now + 0.18, 0.15);
        playBronzeStrike(PELOG[4], 0.11, 1.4, now + 0.36, 0);
      } else if (type === 'victory') {
        playBronzeStrike(PELOG[0], 0.10, 1.3, now, -0.25);
        playBronzeStrike(PELOG[2], 0.10, 1.4, now + 0.24, 0);
        playBronzeStrike(PELOG[3], 0.12, 1.6, now + 0.48, 0.25);
        playBronzeStrike(PELOG[5], 0.14, 2.2, now + 0.74, 0);
      } else if (type === 'gameover') {
        playBronzeStrike(PELOG[4], 0.15, 1.4, now, -0.2);
        playBronzeStrike(PELOG[1], 0.16, 1.5, now + 0.26, 0.2);
        playBronzeStrike(PELOG[0] * 0.5, 0.24, 2.4, now + 0.54, 0);
      } else {
        playBronzeStrike(PELOG[1] * 2, 0.12, 0.9, now, -0.4);
        playBronzeStrike(PELOG[0], 0.14, 1.1, now + 0.12, 0.4);
      }
    }

    function playHeartbeat(intensity) {
      if (!ctx || muted) return;
      var now = ctx.currentTime;
      var vol = clamp(0.16 + (intensity || 0.5) * 0.24, 0.12, 0.42);
      var beats = [[0, 62, vol], [0.19, 52, vol * 0.72]];
      for (var i = 0; i < beats.length; i++) {
        var t0 = now + beats[i][0];
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(beats[i][1], t0);
        o.frequency.exponentialRampToValueAtTime(28, t0 + 0.14);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(beats[i][2], t0 + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        o.connect(g); g.connect(sfxBus);
        o.start(t0); o.stop(t0 + 0.18);
      }
    }

    // 0.35s vacuum dread-beat right before jumpscare erupts
    function playDreadBeat() {
      unlock();
      if (!ctx || muted) return;
      cutAmbientSilence(1800);
      if (pro && pro.triggerVacuumSilence) pro.triggerVacuumSilence(1.8, envBus);
      var now = ctx.currentTime;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(52, now);
      o.frequency.exponentialRampToValueAtTime(240, now + 0.34);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.26, now + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      o.connect(g); g.connect(window.AntologiMix.impactBus(sfxBus));
      o.start(now); o.stop(now + 0.38);
    }

    function playJumpscare() {
      unlock();
      if (!ctx || muted) return;
      var now = ctx.currentTime;

      var sub = ctx.createOscillator();
      var subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(112, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 0.62);
      subG.gain.setValueAtTime(0.74, now);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
      sub.connect(subG); subG.connect(window.AntologiMix.impactBus(sfxBus));
      sub.start(now); sub.stop(now + 0.72);

      var ns = ctx.createBufferSource();
      ns.buffer = whiteBuf;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1650; bp.Q.value = 1.4;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.42, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      ns.connect(bp); bp.connect(ng); ng.connect(window.AntologiMix.impactBus(sfxBus));
      ns.start(now); ns.stop(now + 0.62);

      if (pro && pro.playVocalHorror) {
        pro.playVocalHorror('shriek_scare', 0, 0, -0.15, 1.0);
      }
    }

    // Strict userActivation.isActive-guarded vibrate (zero Chrome Intervention warnings!)
    function vibrate(pattern, fallbackShake) {
      var vibrated = false;
      try {
        var active = !!(typeof navigator !== 'undefined' && navigator.userActivation && navigator.userActivation.isActive);
        if (active && typeof navigator.vibrate === 'function') {
          vibrated = !!window.NightPulse?.(pattern);
        }
      } catch (e) {
        vibrated = false;
      }
      if (typeof fallbackShake === 'function') fallbackShake(vibrated);
    }

    function setInfrasound(level01) {
      if (pro && pro.setInfrasound) pro.setInfrasound(level01);
    }

    function playVocalHorror(type, x, y, z, intensity) {
      if (muted) return;
      unlock();
      if (pro && pro.playVocalHorror) pro.playVocalHorror(type, x, y, z, intensity);
    }

    function triggerVacuumSilence(durationSec) {
      if (muted) return;
      unlock();
      var dur = durationSec || 1.2;
      cutAmbientSilence(dur * 1000);
      if (pro && pro.triggerVacuumSilence) pro.triggerVacuumSilence(dur, envBus);
    }

    function playFalseCue(kind) {
      if (muted) return;
      unlock();
      if (pro && pro.playFalseCue) pro.playFalseCue(kind);
    }

    function playSpatialKnock(x, y, z, count, intensity) {
      if (muted) return;
      unlock();
      if (pro && pro.playSpatialKnock) pro.playSpatialKnock(x, y, z, count, intensity);
    }

    return {
      get ctx() { return ctx; },
      get ambientGain() { return envBus; },
      pro: pro,
      unlock: unlock,
      setMuted: setMuted,
      isMuted: function () { return muted; },
      setPaused: setPaused,
      resetForNewRun: resetForNewRun,
      setShielding: setShielding,
      startAmbient: startAmbient,
      stopAmbient: stopAmbient,
      cutAmbientSilence: cutAmbientSilence,
      playDollSlide: playDollSlide,
      playChairCreak: playChairCreak,
      playDraftGust: playDraftGust,
      playSindenHum: playSindenHum,
      playWoodTap: playWoodTap,
      playSlipSlide: playSlipSlide,
      playSlipReveal: playSlipReveal,
      playCandleSnuff: playCandleSnuff,
      playIncense: playIncense,
      playSalt: playSalt,
      playMirror: playMirror,
      playMantra: playMantra,
      playEntityGroan: playEntityGroan,
      playGamelanSting: playGamelanSting,
      playHeartbeat: playHeartbeat,
      playDreadBeat: playDreadBeat,
      playJumpscare: playJumpscare,
      vibrate: vibrate,
      setInfrasound: setInfrasound,
      playVocalHorror: playVocalHorror,
      triggerVacuumSilence: triggerVacuumSilence,
      playFalseCue: playFalseCue,
      playSpatialKnock: playSpatialKnock
    };
  }

  global.RitualAudio = createRitualAudio();
})(window);
