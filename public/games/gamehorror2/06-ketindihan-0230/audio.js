/* KETINDIHAN 02:30 — Procedural Stereo Web Audio Engine (Zero External Files) */
(function (global) {
  'use strict';
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  class KetindihanAudio {
    constructor() {
      this.ctx = null; this.master = null; this.muffle = null; this.compressor = null;
      this.muted = false; this.running = false;
      this.whiteBuf = null; this.brownBuf = null;
      this.droneOscA = null; this.droneOscB = null; this.droneGain = null;
      this.rainGain = null; this.rainPanner = null;
      this.cricketGain = null; this.cricketPanner = null;
      this.tinnitusGain = null;
      this.cricketsSilent = false; this.currentGaze = 1.0; this.dawnNodes = [];
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
        return true;
      }
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      try { this.ctx = new AudioCtx(); } catch (e) { return false; }

      this.muffle = this.ctx.createBiquadFilter();
      this.muffle.type = 'lowpass'; this.muffle.frequency.value = 18000; this.muffle.Q.value = 0.8;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14; this.compressor.knee.value = 16;
      this.compressor.ratio.value = 6; this.compressor.attack.value = 0.006; this.compressor.release.value = 0.18;

      this.muffle.connect(this.master);
      this.master.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      this._buildNoiseBuffers();
      this._startAmbience();
      this.running = true;
      return true;
    }

    _buildNoiseBuffers() {
      var sr = this.ctx.sampleRate, len = sr * 3;
      this.whiteBuf = this.ctx.createBuffer(1, len, sr);
      this.brownBuf = this.ctx.createBuffer(1, len, sr);
      var w = this.whiteBuf.getChannelData(0), b = this.brownBuf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) {
        var n = Math.random() * 2 - 1;
        w[i] = n; last = (last + 0.035 * n) / 1.035; b[i] = clamp(last * 3.2, -1, 1);
      }
    }

    _makePanner(pan) {
      if (typeof this.ctx.createStereoPanner === 'function') {
        var p = this.ctx.createStereoPanner();
        p.pan.value = clamp(pan || 0, -1, 1);
        return p;
      }
      var fb = this.ctx.createGain();
      fb.pan = { value: 0, setTargetAtTime: function () {}, linearRampToValueAtTime: function () {}, setValueAtTime: function () {} };
      return fb;
    }

    zoneToPan(zone, gaze) {
      var g = typeof gaze === 'number' ? gaze : this.currentGaze;
      return clamp((zone - g) * 0.72, -0.95, 0.95);
    }

    _startAmbience() {
      var ctx = this.ctx, now = ctx.currentTime;

      // 1. Sub-bass dread drone (43 Hz + 44.6 Hz)
      this.droneOscA = ctx.createOscillator(); this.droneOscB = ctx.createOscillator();
      this.droneOscA.type = 'sine'; this.droneOscB.type = 'triangle';
      this.droneOscA.frequency.value = 43; this.droneOscB.frequency.value = 44.6;
      var df = ctx.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 105;
      this.droneGain = ctx.createGain(); this.droneGain.gain.value = 0.06;
      this.droneOscA.connect(df); this.droneOscB.connect(df); df.connect(this.droneGain); this.droneGain.connect(this.muffle);
      this.droneOscA.start(now); this.droneOscB.start(now);

      // 2. Soft rain on tin roof & night wind (panned toward Window Zone 2)
      var rainSrc = ctx.createBufferSource(); rainSrc.buffer = this.brownBuf; rainSrc.loop = true;
      var rf = ctx.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 680; rf.Q.value = 0.55;
      this.rainGain = ctx.createGain(); this.rainGain.gain.value = 0.095;
      this.rainPanner = this._makePanner(0.35);
      rainSrc.connect(rf); rf.connect(this.rainGain); this.rainGain.connect(this.rainPanner); this.rainPanner.connect(this.muffle);
      rainSrc.start(now);

      // 3. Night Crickets (Jangkrik Malam — cuts to DEAD SILENCE before scares)
      var cA = ctx.createOscillator(), cB = ctx.createOscillator();
      cA.type = 'sine'; cB.type = 'sine'; cA.frequency.value = 4120; cB.frequency.value = 4390;
      var cAM = ctx.createGain(); cAM.gain.value = 0.5;
      var cLfo = ctx.createOscillator(); cLfo.type = 'square'; cLfo.frequency.value = 16.5;
      var cLD = ctx.createGain(); cLD.gain.value = 0.5; cLfo.connect(cLD); cLD.connect(cAM.gain);
      var cP = ctx.createGain(); cP.gain.value = 0.5;
      var sLfo = ctx.createOscillator(); sLfo.type = 'sine'; sLfo.frequency.value = 1.15;
      var sLD = ctx.createGain(); sLD.gain.value = 0.5; sLfo.connect(sLD); sLD.connect(cP.gain);
      this.cricketGain = ctx.createGain(); this.cricketGain.gain.value = 0.014;
      this.cricketPanner = this._makePanner(0.45);
      cA.connect(cAM); cB.connect(cAM); cAM.connect(cP); cP.connect(this.cricketGain);
      this.cricketGain.connect(this.cricketPanner); this.cricketPanner.connect(this.muffle);
      cA.start(now); cB.start(now); cLfo.start(now); sLfo.start(now);

      // 4. Subtle Ketindihan ear-ringing tinnitus
      var tOsc = ctx.createOscillator(); tOsc.type = 'sine'; tOsc.frequency.value = 2640;
      this.tinnitusGain = ctx.createGain(); this.tinnitusGain.gain.value = 0.0001;
      tOsc.connect(this.tinnitusGain); this.tinnitusGain.connect(this.master); tOsc.start(now);
    }

    setMuted(flag) {
      this.muted = !!flag;
      if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime, 0.04);
    }

    setPaused(paused) {
      if (!this.ctx) return;
      try {
        if (paused && this.ctx.state === 'running') this.ctx.suspend().catch(function () {});
        else if (!paused && this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
      } catch (e) {}
    }

    setCricketsSilent(silent) {
      this.cricketsSilent = !!silent;
      if (!this.ctx || !this.cricketGain) return;
      this.cricketGain.gain.setTargetAtTime(this.cricketsSilent ? 0.0001 : 0.015, this.ctx.currentTime, this.cricketsSilent ? 0.035 : 0.6);
    }

    updateMix(st) {
      if (!this.ctx || !this.running) return;
      var now = this.ctx.currentTime;
      var tension = clamp(st.tension || 0, 0, 1), chest = clamp(st.chestPressure || 0, 0, 1), eyes = clamp(st.eyelidClose || 0, 0, 1);
      var gaze = typeof st.gaze === 'number' ? st.gaze : 1;
      this.currentGaze = gaze;

      var wp = this.zoneToPan(2, gaze);
      if (this.rainPanner && this.rainPanner.pan) this.rainPanner.pan.setTargetAtTime(wp * 0.8, now, 0.12);
      if (this.cricketPanner && this.cricketPanner.pan) this.cricketPanner.pan.setTargetAtTime(wp * 0.9, now, 0.12);

      this.droneGain.gain.setTargetAtTime(0.055 + tension * 0.16 + chest * 0.14, now, 0.2);
      this.droneOscA.frequency.setTargetAtTime(43 + tension * 7, now, 0.3);
      this.droneOscB.frequency.setTargetAtTime(44.6 + tension * 8.5, now, 0.3);
      this.rainGain.gain.setTargetAtTime(Math.max(0.02, this.cricketsSilent ? 0.032 : (0.095 - tension * 0.035)), now, 0.25);

      var cutoff = chest > 0.05 ? 16000 * Math.pow(0.022, chest) : (eyes > 0.2 ? 18000 - eyes * 13800 : 18000);
      this.muffle.frequency.setTargetAtTime(clamp(cutoff, 280, 18000), now, 0.12);
      this.tinnitusGain.gain.setTargetAtTime(chest > 0.2 ? (chest - 0.2) * 0.018 : 0.00001, now, 0.15);
    }

    playHeartbeat(intensity) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, lvl = clamp(0.14 + intensity * 0.38, 0.12, 0.55), self = this;
      var thump = function (off, f0, f1, gv) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f0, now + off); o.frequency.exponentialRampToValueAtTime(f1, now + off + 0.11);
        g.gain.setValueAtTime(0.0001, now + off); g.gain.linearRampToValueAtTime(gv, now + off + 0.016); g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.16);
        o.connect(g); g.connect(self.master); o.start(now + off); o.stop(now + off + 0.18);
      };
      thump(0, 62, 34, lvl); thump(0.155, 50, 29, lvl * 0.72);
    }

    playDoorRattle(gaze, intensity) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, p = this._makePanner(this.zoneToPan(0, gaze)); p.connect(this.muffle);
      var bursts = 4 + Math.floor((intensity || 0.4) * 3);
      for (var i = 0; i < bursts; i++) {
        var t = now + i * (0.075 + Math.random() * 0.04);
        var src = ctx.createBufferSource(); src.buffer = this.whiteBuf;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950 + Math.random() * 1150; bp.Q.value = 6.5;
        var g = ctx.createGain(), vol = (0.16 + (intensity || 0.4) * 0.22) * (0.7 + Math.random() * 0.3);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
        src.connect(bp); bp.connect(g); g.connect(p); src.start(t, Math.random() * 1.5, 0.08);
      }
    }

    playDoorKnock(gaze, intensity) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, p = this._makePanner(this.zoneToPan(0, gaze)); p.connect(this.muffle);
      for (var i = 0; i < 3; i++) {
        var t = now + i * 0.24, vol = 0.28 + (intensity || 0.5) * 0.22;
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(165 - i * 8, t); o.frequency.exponentialRampToValueAtTime(72, t + 0.09);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        o.connect(g); g.connect(p); o.start(t); o.stop(t + 0.14);

        var cl = ctx.createBufferSource(); cl.buffer = this.whiteBuf;
        var cf = ctx.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 620; cf.Q.value = 3;
        var cg = ctx.createGain(); cg.gain.setValueAtTime(vol * 0.55, t); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
        cl.connect(cf); cf.connect(cg); cg.connect(p); cl.start(t, Math.random(), 0.04);
      }
    }

    playWardrobeCreak(gaze, intensity) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, dur = 1.05 + Math.random() * 0.55;
      var p = this._makePanner(this.zoneToPan(1, gaze)); p.connect(this.muffle);
      var o = ctx.createOscillator(), base = 115 + Math.random() * 35;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(base, now);
      o.frequency.linearRampToValueAtTime(base * 0.72, now + dur * 0.35);
      o.frequency.linearRampToValueAtTime(base * 1.38, now + dur * 0.72);
      o.frequency.linearRampToValueAtTime(base * 0.88, now + dur);

      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.setValueAtTime(14, now); lfo.frequency.linearRampToValueAtTime(7, now + dur); lg.gain.value = 26;
      lfo.connect(lg); lg.connect(o.frequency);

      var bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.value = 540; bp1.Q.value = 5.2;
      var bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 1280; bp2.Q.value = 7.0;
      var g = ctx.createGain(), vol = 0.18 + (intensity || 0.5) * 0.24;
      g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(vol, now + 0.14);
      g.gain.linearRampToValueAtTime(vol * 0.75, now + dur * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      o.connect(bp1); o.connect(bp2); bp1.connect(g); bp2.connect(g); g.connect(p);
      o.start(now); lfo.start(now); o.stop(now + dur + 0.04); lfo.stop(now + dur + 0.04);
    }

    playWindowScratch(gaze, intensity) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, dur = 0.78;
      var p = this._makePanner(this.zoneToPan(2, gaze)); p.connect(this.muffle);
      var src = ctx.createBufferSource(); src.buffer = this.whiteBuf;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 11;
      bp.frequency.setValueAtTime(2700, now); bp.frequency.linearRampToValueAtTime(4400, now + dur * 0.55); bp.frequency.linearRampToValueAtTime(2200, now + dur);
      var g = ctx.createGain(), vol = 0.14 + (intensity || 0.4) * 0.2;
      g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(vol, now + 0.09); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp); bp.connect(g); g.connect(p); src.start(now, Math.random() * 1.2, dur + 0.05);
    }

    playWindowTap(gaze) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, p = this._makePanner(this.zoneToPan(2, gaze)); p.connect(this.muffle);
      var offs = [0, 0.19, 0.41];
      for (var i = 0; i < offs.length; i++) {
        var t = now + offs[i], o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(1950 + i * 110, t); o.frequency.exponentialRampToValueAtTime(1320, t + 0.045);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
        o.connect(g); g.connect(p); o.start(t); o.stop(t + 0.08);
      }
    }

    playGamelanWarning(gaze, angry) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, p = this._makePanner(this.zoneToPan(3, gaze) * 0.85); p.connect(this.muffle);
      var notes = angry ? [468, 314, 293.6] : [293.66, 315.5, 438.0], sp = angry ? 0.16 : 0.44;
      for (var i = 0; i < notes.length; i++) {
        var t = now + i * sp, freq = notes[i] * (angry ? 0.94 : 0.985);
        var car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), env = ctx.createGain();
        car.frequency.setValueAtTime(freq, t); car.frequency.exponentialRampToValueAtTime(freq * 0.968, t + 2.2);
        mod.frequency.setValueAtTime(freq * 2.756, t);
        mg.gain.setValueAtTime(freq * (angry ? 1.9 : 1.15), t); mg.gain.exponentialRampToValueAtTime(12, t + 1.8);
        env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(angry ? 0.26 : 0.16, t + 0.014); env.gain.exponentialRampToValueAtTime(0.0001, t + 2.35);
        mod.connect(mg); mg.connect(car.frequency); car.connect(env); env.connect(p);
        car.start(t); mod.start(t); car.stop(t + 2.45); mod.stop(t + 2.45);
      }
    }

    playPlafonBreath(gaze, intensity) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, dur = 1.45;
      var p = this._makePanner(this.zoneToPan(3, gaze) * 0.65); p.connect(this.muffle);
      var src = ctx.createBufferSource(); src.buffer = this.brownBuf;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.6;
      bp.frequency.setValueAtTime(340, now); bp.frequency.linearRampToValueAtTime(620, now + dur * 0.45); bp.frequency.linearRampToValueAtTime(260, now + dur);
      var g = ctx.createGain(), vol = 0.22 + (intensity || 0.4) * 0.28;
      g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(vol, now + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp); bp.connect(g); g.connect(p); src.start(now, Math.random(), dur + 0.05);
    }

    playWhisperPan(direction) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, dur = 2.35, dir = direction >= 0 ? 1 : -1;
      var p = this._makePanner(-0.95 * dir);
      if (p.pan && p.pan.linearRampToValueAtTime) { p.pan.setValueAtTime(-0.95 * dir, now); p.pan.linearRampToValueAtTime(0.95 * dir, now + dur); }
      p.connect(this.muffle);
      var src = ctx.createBufferSource(); src.buffer = this.whiteBuf;
      var f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 7.5;
      f1.frequency.setValueAtTime(1150, now); f1.frequency.linearRampToValueAtTime(1850, now + dur * 0.5); f1.frequency.linearRampToValueAtTime(980, now + dur);
      var f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2850; f2.Q.value = 9.0;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.16, now + 0.55);
      g.gain.linearRampToValueAtTime(0.11, now + 1.25); g.gain.linearRampToValueAtTime(0.18, now + 1.7); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(f1); src.connect(f2); f1.connect(g); f2.connect(g); g.connect(p);
      src.start(now, Math.random() * 0.4, dur + 0.05);
    }

    playPhoneFlash(hitShadow, angeredPlafon) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(1480, now); o.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.07);

      var hum = ctx.createOscillator(), hg = ctx.createGain();
      hum.type = 'triangle'; hum.frequency.value = 1040;
      hg.gain.setValueAtTime(0.0001, now); hg.gain.linearRampToValueAtTime(0.025, now + 0.04); hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      hum.connect(hg); hg.connect(this.master); hum.start(now); hum.stop(now + 0.95);

      if (hitShadow) {
        var th = ctx.createOscillator(), tg = ctx.createGain();
        th.frequency.setValueAtTime(135, now + 0.06); th.frequency.exponentialRampToValueAtTime(38, now + 0.34);
        tg.gain.setValueAtTime(0.32, now + 0.06); tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
        th.connect(tg); tg.connect(this.muffle); th.start(now + 0.06); th.stop(now + 0.4);
      }
      if (angeredPlafon) this.playGamelanWarning(this.currentGaze, true);
    }

    playBreathPulse(calm) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime;
      if (calm) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(196, now + 0.55);
        g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.11, now + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.7);
      } else {
        var src = ctx.createBufferSource(); src.buffer = this.whiteBuf;
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 3;
        var ng = ctx.createGain(); ng.gain.setValueAtTime(0.09, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        src.connect(bp); bp.connect(ng); ng.connect(this.master); src.start(now, Math.random(), 0.16);
      }
    }

    // Antique wall-clock pendulum ("tik... tok...") — slows eerily & stops before Ketindihan / Plafon!
    playClockTick(isTok, gaze, slowFactor) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, sf = clamp(slowFactor || 0, 0, 1);
      var p = this._makePanner(this.zoneToPan(1.62, gaze) * 0.85);
      p.connect(this.muffle);

      // Sharp escapement woody click
      var src = ctx.createBufferSource(); src.buffer = this.whiteBuf;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.value = (isTok ? 1480 : 1840) * (1 - sf * 0.28);
      bp.Q.value = 9.5;
      var cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, now);
      cg.gain.linearRampToValueAtTime(0.085 + sf * 0.04, now + 0.002);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      src.connect(bp); bp.connect(cg); cg.connect(p);
      src.start(now, Math.random() * 1.4, 0.045);

      // Hollow antique wooden pendulum case knock
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'triangle';
      var base = (isTok ? 245 : 295) * (1 - sf * 0.24);
      o.frequency.setValueAtTime(base, now);
      o.frequency.exponentialRampToValueAtTime(base * 0.62, now + 0.055);
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.048 + sf * 0.025, now + 0.003);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      o.connect(og); og.connect(p); o.start(now); o.stop(now + 0.08);
    }

    // Distant night dog howl (Lolongan Anjing Malam outside the window — Indonesian omen!)
    playDogHowl(gaze) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, dur = 3.1;
      var p = this._makePanner(this.zoneToPan(2.1, gaze) * 0.88);
      p.connect(this.muffle);

      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sine'; o2.type = 'triangle';
      o1.frequency.setValueAtTime(265, now);
      o1.frequency.exponentialRampToValueAtTime(422, now + 0.85);
      o1.frequency.linearRampToValueAtTime(408, now + 1.85);
      o1.frequency.exponentialRampToValueAtTime(238, now + dur);

      o2.frequency.setValueAtTime(530, now);
      o2.frequency.exponentialRampToValueAtTime(844, now + 0.85);
      o2.frequency.exponentialRampToValueAtTime(476, now + dur);

      // Subtle mournful howl vibrato
      var vib = ctx.createOscillator(), vg = ctx.createGain();
      vib.frequency.value = 4.6; vg.gain.value = 7.5;
      vib.connect(vg); vg.connect(o1.frequency);

      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 540; bp.Q.value = 1.9;
      var g = ctx.createGain(), g2 = ctx.createGain();
      g2.gain.value = 0.22;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.55);
      g.gain.linearRampToValueAtTime(0.085, now + 1.95);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      o1.connect(bp); o2.connect(g2); g2.connect(bp); bp.connect(g); g.connect(p);
      o1.start(now); o2.start(now); vib.start(now);
      o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05); vib.stop(now + dur + 0.05);
    }

    // Creaking iron bed springs right beneath/beside the player when something sits on the bed!
    playBedSpringCreak(sidePan) {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, dur = 1.25;
      var p = this._makePanner(clamp(sidePan || 0.62, -0.92, 0.92));
      p.connect(this.master); // Felt directly under your body even when room is muffled!

      // Metallic coiled spring groan (FM pitch-warping twang)
      var car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
      car.type = 'sawtooth'; mod.type = 'sine';
      car.frequency.setValueAtTime(295, now);
      car.frequency.linearRampToValueAtTime(168, now + 0.36);
      car.frequency.linearRampToValueAtTime(228, now + 0.72);
      car.frequency.exponentialRampToValueAtTime(118, now + dur);
      mod.frequency.setValueAtTime(510, now);
      mod.frequency.linearRampToValueAtTime(340, now + dur);
      mg.gain.setValueAtTime(120, now); mg.gain.exponentialRampToValueAtTime(18, now + dur);

      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 920; bp.Q.value = 6.5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.08);
      g.gain.linearRampToValueAtTime(0.13, now + 0.68);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      mod.connect(mg); mg.connect(car.frequency); car.connect(bp); bp.connect(g); g.connect(p);
      car.start(now); mod.start(now); car.stop(now + dur + 0.04); mod.stop(now + dur + 0.04);

      // Heavy mattress compression thump as unseen weight settles beside pillow
      var sub = ctx.createOscillator(), sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(76, now + 0.04);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.55);
      sg.gain.setValueAtTime(0.0001, now + 0.04);
      sg.gain.linearRampToValueAtTime(0.32, now + 0.14);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      sub.connect(sg); sg.connect(p); sub.start(now + 0.04); sub.stop(now + 0.66);
    }

    playStinger() {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime;
      var sub = ctx.createOscillator(), sg = ctx.createGain();
      sub.frequency.setValueAtTime(110, now); sub.frequency.exponentialRampToValueAtTime(24, now + 0.85);
      sg.gain.setValueAtTime(0.62, now); sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      sub.connect(sg); sg.connect(this.master); sub.start(now); sub.stop(now + 1.0);

      var freqs = [311, 329, 622, 879];
      for (var i = 0; i < freqs.length; i++) {
        var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), og = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(freqs[i], now); o.frequency.exponentialRampToValueAtTime(freqs[i] * 0.84, now + 0.9);
        f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 2.2;
        og.gain.setValueAtTime(0.14, now); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
        o.connect(f); f.connect(og); og.connect(this.master); o.start(now); o.stop(now + 1.0);
      }
      var ns = ctx.createBufferSource(); ns.buffer = this.whiteBuf;
      var ng = ctx.createGain(); ng.gain.setValueAtTime(0.32, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      ns.connect(ng); ng.connect(this.master); ns.start(now, 0, 0.5);
    }

    playSubuhDawn() {
      if (!this.ctx || !this.running) return;
      var ctx = this.ctx, now = ctx.currentTime, self = this;
      this.setCricketsSilent(true);
      this.droneGain.gain.setTargetAtTime(0.0001, now, 0.8);
      this.rainGain.gain.setTargetAtTime(0.025, now, 1.0);
      this.tinnitusGain.gain.setTargetAtTime(0.0001, now, 0.3);
      this.muffle.frequency.setTargetAtTime(18000, now, 0.6);
      this.stopDawn();

      [146.83, 220.0, 293.66, 369.99].forEach(function (hz) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = hz; g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.045, now + 2.4);
        o.connect(g); g.connect(self.master); o.start(now); self.dawnNodes.push({ osc: o, gain: g });
      });

      [[0.7, 2450, 0.45], [1.9, 2820, -0.35], [3.1, 2320, 0.55], [4.4, 2950, -0.2], [5.8, 2600, 0.3]].forEach(function (b) {
        var t = now + b[0], p = self._makePanner(b[2]); p.connect(self.master);
        for (var k = 0; k < 2; k++) {
          var bt = t + k * 0.16, bo = ctx.createOscillator(), bg = ctx.createGain();
          bo.frequency.setValueAtTime(b[1], bt); bo.frequency.exponentialRampToValueAtTime(b[1] * 1.38, bt + 0.055); bo.frequency.exponentialRampToValueAtTime(b[1] * 0.92, bt + 0.11);
          bg.gain.setValueAtTime(0.0001, bt); bg.gain.linearRampToValueAtTime(0.06, bt + 0.018); bg.gain.exponentialRampToValueAtTime(0.0001, bt + 0.125);
          bo.connect(bg); bg.connect(p); bo.start(bt); bo.stop(bt + 0.14);
        }
      });
    }

    stopDawn() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      for (var i = 0; i < this.dawnNodes.length; i++) {
        try { this.dawnNodes[i].gain.gain.setTargetAtTime(0.0001, now, 0.2); this.dawnNodes[i].osc.stop(now + 0.7); } catch (e) {}
      }
      this.dawnNodes = [];
    }

    resetForRun() {
      if (!this.ctx) return;
      this.stopDawn(); this.setCricketsSilent(false);
      var now = this.ctx.currentTime;
      this.muffle.frequency.setTargetAtTime(18000, now, 0.15);
      this.droneGain.gain.setTargetAtTime(0.06, now, 0.3);
      this.tinnitusGain.gain.setTargetAtTime(0.0001, now, 0.1);
    }
  }

  global.KetindihanAudio = KetindihanAudio;
})(window);
