/* =========================================================
   MEJA JELANGKUNG: TARUHAN LILIN — Procedural Web Audio Engine
   100% Pure Web Audio API | Zero External Audio Assets
   ========================================================= */

(function (global) {
  'use strict';

  const AudioCtx = global.AudioContext || global.webkitAudioContext;

  class RitualAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.muted = false;
      this.unlocked = false;
      this.ambientRunning = false;
      this.ambientNodes = [];
      this.crackleTimer = null;
      this.cricketTimer = null;
      this.silenceUntil = 0;

      // Javanese Pelog-inspired frequency ratios (detuned slightly for eeriness)
      this.pelogHz = [220.0, 237.5, 278.0, 329.0, 353.0, 442.0, 476.0];

      // Shared HRTF 3D Room Reverb + 3-Formant Vocal Horror Engine ('kosan' wooden room)
      this.pro = (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
        ? global.HorrorAudioPro.create('kosan')
        : null;
    }

    init() {
      if (this.ctx || !AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 1.0;
        this.ambientGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.masterGain);

        this.noiseBuffer = this._createNoiseBuffer(2.0);
      } catch (e) {
        this.ctx = null;
      }
    }

    unlock() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      if (this.pro) {
        this.pro.ensure(this.ctx);
        this.pro.setMuted(this.muted);
      }
      this.unlocked = true;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.03);
      }
      if (this.pro) {
        this.pro.setMuted(this.muted);
      }
    }

    isMuted() {
      return this.muted;
    }

    _createNoiseBuffer(seconds) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const buf = this.ctx.createBuffer(1, length, rate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    _makePanner(pan) {
      if (typeof this.ctx.createStereoPanner === 'function') {
        const p = this.ctx.createStereoPanner();
        p.pan.value = Math.max(-1, Math.min(1, pan || 0));
        return p;
      }
      const fallback = this.ctx.createGain();
      return fallback;
    }

    /* ---------------- AMBIENT LAYER ---------------- */

    startAmbient() {
      this.unlock();
      if (!this.ctx || this.ambientRunning) return;
      this.ambientRunning = true;

      const now = this.ctx.currentTime;

      // 1. Sub-bass dread drone (44 Hz + 45.4 Hz gentle interference beat)
      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.linearRampToValueAtTime(0.11, now + 1.8);
      droneGain.connect(this.ambientGain);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 44.0;

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 45.4;

      const droneLP = this.ctx.createBiquadFilter();
      droneLP.type = 'lowpass';
      droneLP.frequency.value = 115;

      osc1.connect(droneLP);
      osc2.connect(droneLP);
      droneLP.connect(droneGain);
      osc1.start(now);
      osc2.start(now);

      // 2. Night wind through wooden house planks
      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;

      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 340;
      windFilter.Q.value = 2.8;

      const windLfo = this.ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.value = 0.14;
      const windLfoGain = this.ctx.createGain();
      windLfoGain.gain.value = 140;
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);

      const windGain = this.ctx.createGain();
      windGain.gain.setValueAtTime(0.0001, now);
      windGain.gain.linearRampToValueAtTime(0.055, now + 2.0);

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this.ambientGain);
      windSrc.start(now);
      windLfo.start(now);

      this.ambientNodes = [osc1, osc2, windSrc, windLfo, droneGain, windGain];

      this._scheduleCandleCrackle();
      this._scheduleCrickets();
    }

    stopAmbient() {
      this.ambientRunning = false;
      if (this.crackleTimer) {
        clearTimeout(this.crackleTimer);
        this.crackleTimer = null;
      }
      if (this.cricketTimer) {
        clearTimeout(this.cricketTimer);
        this.cricketTimer = null;
      }
      for (let i = 0; i < this.ambientNodes.length; i++) {
        const node = this.ambientNodes[i];
        try {
          if (typeof node.stop === 'function') node.stop();
          node.disconnect();
        } catch (e) { /* ignore */ }
      }
      this.ambientNodes = [];
    }

    // Sudden dead silence right before scares/high-tension flips
    cutAmbientSilence(durationMs) {
      if (!this.ctx || !this.ambientGain) return;
      const now = this.ctx.currentTime;
      const dur = Math.max(0.25, (durationMs || 900) / 1000);
      this.silenceUntil = now + dur;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(0.001, now, 0.025);
      this.ambientGain.gain.setTargetAtTime(1.0, now + dur, 0.35);
    }

    _scheduleCandleCrackle() {
      if (!this.ambientRunning) return;
      const delay = 450 + Math.random() * 1400;
      this.crackleTimer = setTimeout(() => {
        if (!this.ambientRunning) return;
        if (this.ctx && !this.muted && this.ctx.currentTime >= this.silenceUntil) {
          this._playCandlePop();
        }
        this._scheduleCandleCrackle();
      }, delay);
    }

    _playCandlePop() {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2600 + Math.random() * 2200;

      const gain = this.ctx.createGain();
      const peak = 0.018 + Math.random() * 0.028;
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018 + Math.random() * 0.02);

      const panner = this._makePanner((Math.random() - 0.5) * 0.6);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(panner);
      panner.connect(this.ambientGain);
      src.start(now, Math.random() * 1.4, 0.045);
    }

    _scheduleCrickets() {
      if (!this.ambientRunning) return;
      const delay = 1800 + Math.random() * 2600;
      this.cricketTimer = setTimeout(() => {
        if (!this.ambientRunning) return;
        if (this.ctx && !this.muted && this.ctx.currentTime >= this.silenceUntil) {
          this._playCricketChirp();
        }
        this._scheduleCrickets();
      }, delay);
    }

    _playCricketChirp() {
      const now = this.ctx.currentTime;
      const pulses = 2 + Math.floor(Math.random() * 3);
      const panner = this._makePanner(Math.random() > 0.5 ? 0.65 : -0.65);
      panner.connect(this.ambientGain);

      for (let i = 0; i < pulses; i++) {
        const t = now + i * 0.065;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(4150 + Math.random() * 180, t);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.014, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);

        osc.connect(g);
        g.connect(panner);
        osc.start(t);
        osc.stop(t + 0.052);
      }
    }

    /* ---------------- TABLETOP & RITUAL SFX ---------------- */

    // Skeletal finger tap / wooden knock on weathered teak table
    playWoodTap(pan, heavy) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const panner = this._makePanner(pan || 0);
      panner.connect(this.sfxGain);

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const baseHz = heavy ? 135 : 210 + Math.random() * 55;
      osc.frequency.setValueAtTime(baseHz * 1.45, now);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.55, now + (heavy ? 0.14 : 0.075));

      const og = this.ctx.createGain();
      og.gain.setValueAtTime(heavy ? 0.42 : 0.2, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.16 : 0.085));
      osc.connect(og);
      og.connect(panner);
      osc.start(now);
      osc.stop(now + 0.18);

      // Dry surface knock transient
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = heavy ? 680 : 1200;
      bp.Q.value = 3.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.34 : 0.16, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      n.connect(bp);
      bp.connect(ng);
      ng.connect(panner);
      n.start(now, Math.random(), 0.05);
    }

    // Dry bamboo slip sliding across rough wood
    playSlipSlide() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(950, now);
      bp.frequency.exponentialRampToValueAtTime(1900, now + 0.18);
      bp.Q.value = 2.2;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random() * 0.8, 0.24);
    }

    // Sharp bamboo flip snap + outcome sting
    playSlipReveal(isKutukan) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      // Crisp bamboo snap
      const snap = this.ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400;
      bp.Q.value = 4.0;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.32, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      snap.connect(bp);
      bp.connect(sg);
      sg.connect(this.sfxGain);
      snap.start(now, Math.random() * 0.5, 0.05);

      if (!isKutukan) {
        // Suci: warm hollow bamboo chime / breath of relief
        this._fmNote(528, 2.0, 1.2, 0.14, 0.65, now + 0.03);
        this._fmNote(792, 1.5, 0.6, 0.08, 0.5, now + 0.08);
      } else {
        // Kutukan: sinister dissonant pelog metallic strike + low dread thump
        this._fmNote(237.5, 2.76, 4.5, 0.28, 1.1, now + 0.02);
        this._fmNote(220.0, 2.41, 3.8, 0.24, 1.2, now + 0.05);
      }
    }

    // Candle flame snuffed out + deep bass impact
    playCandleSnuff(heavy) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      // Air whoosh + wick sizzle
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1600, now);
      f.frequency.exponentialRampToValueAtTime(320, now + 0.42);
      f.Q.value = 1.4;

      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(heavy ? 0.36 : 0.26, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      n.connect(f);
      f.connect(ng);
      ng.connect(this.sfxGain);
      n.start(now, 0.1, 0.52);

      // Sub-bass boom drop
      const sub = this.ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(heavy ? 78 : 62, now);
      sub.frequency.exponentialRampToValueAtTime(22, now + (heavy ? 0.72 : 0.48));

      const subG = this.ctx.createGain();
      subG.gain.setValueAtTime(heavy ? 0.58 : 0.4, now);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.78 : 0.52));

      sub.connect(subG);
      subG.connect(this.sfxGain);
      sub.start(now);
      sub.stop(now + 0.82);
    }

    // Kemenyan: ember sizzle + mystical Javanese chime
    playIncense() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3800;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.12, now + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      n.connect(hp);
      hp.connect(ng);
      ng.connect(this.sfxGain);
      n.start(now, 0.2, 0.6);

      this._fmNote(353.0, 2.0, 1.5, 0.14, 0.9, now + 0.04);
      this._fmNote(476.0, 2.0, 1.1, 0.11, 1.0, now + 0.19);
    }

    // Garam Kasar: gritty crystalline salt crunch scatter
    playSalt() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const t = now + i * 0.045 + Math.random() * 0.015;
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 4200 + Math.random() * 2400;
        hp.Q.value = 1.6;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

        const p = this._makePanner((i / 5) * 1.2 - 0.6);
        n.connect(hp);
        hp.connect(g);
        g.connect(p);
        p.connect(this.sfxGain);
        n.start(t, Math.random() * 1.2, 0.065);
      }
    }

    // Cermin Retak: sharp glass fracture + eerie reverse shimmer
    playMirror() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      const freqs = [2850, 3620, 4490, 5210];
      for (let i = 0; i < freqs.length; i++) {
        const t = now + i * 0.022;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freqs[i], t);
        osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.88, t + 0.14);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.18);
      }

      // Eerie upward inversion swell
      const rev = this.ctx.createOscillator();
      rev.type = 'triangle';
      rev.frequency.setValueAtTime(260, now + 0.06);
      rev.frequency.exponentialRampToValueAtTime(640, now + 0.42);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.001, now + 0.06);
      rg.gain.linearRampToValueAtTime(0.15, now + 0.34);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
      rev.connect(rg);
      rg.connect(this.sfxGain);
      rev.start(now + 0.06);
      rev.stop(now + 0.48);
    }

    // Mantra Lilin: deep dark gong + flame roar
    playMantra() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      this._fmNote(110.0, 1.414, 5.2, 0.3, 1.35, now);

      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(280, now);
      bp.frequency.exponentialRampToValueAtTime(860, now + 0.35);
      bp.Q.value = 3.0;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

      n.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      n.start(now, 0.3, 0.65);
    }

    // Entity low vocal-formant groan / recoil
    playEntityGroan(angry) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      const startF = angry ? 102 : 76;
      const endF = angry ? 58 : 64;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(endF, now + (angry ? 0.65 : 0.48));

      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(angry ? 480 : 320, now);
      f1.frequency.linearRampToValueAtTime(angry ? 260 : 210, now + 0.55);
      f1.Q.value = 4.5;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(angry ? 0.34 : 0.2, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (angry ? 0.7 : 0.52));

      osc.connect(f1);
      f1.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.74);
    }

    // FM Javanese Pelog Gamelan motifs
    playGamelanSting(type) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const p = this.pelogHz;

      if (type === 'deal') {
        this._fmNote(p[0], 2.75, 2.2, 0.15, 0.9, now);
        this._fmNote(p[1], 2.75, 2.2, 0.13, 0.9, now + 0.17);
        this._fmNote(p[4], 2.75, 2.4, 0.16, 1.2, now + 0.34);
      } else if (type === 'victory') {
        this._fmNote(p[0], 2.0, 1.4, 0.16, 1.1, now);
        this._fmNote(p[2], 2.0, 1.4, 0.16, 1.1, now + 0.22);
        this._fmNote(p[3], 2.0, 1.3, 0.18, 1.3, now + 0.44);
        this._fmNote(p[5], 2.0, 1.2, 0.2, 1.8, now + 0.68);
      } else if (type === 'gameover') {
        this._fmNote(p[4], 2.81, 4.0, 0.22, 1.3, now);
        this._fmNote(p[1], 2.81, 4.4, 0.24, 1.4, now + 0.28);
        this._fmNote(p[0] * 0.5, 1.41, 5.0, 0.34, 2.2, now + 0.56);
      } else {
        // 'scare' / return tab sting
        this._fmNote(p[1] * 2, 2.83, 4.8, 0.2, 0.9, now);
        this._fmNote(p[0], 2.83, 5.0, 0.22, 1.1, now + 0.1);
      }
    }

    // Lub-dub heartbeat when down to 1 Lilin Nyawa
    playHeartbeat(intensity) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const vol = Math.min(0.42, 0.18 + (intensity || 0.5) * 0.22);

      const thump = (offset, freq, gainPeak) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.14);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(gainPeak, now + offset + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);

        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      };

      thump(0, 62, vol);
      thump(0.19, 52, vol * 0.72);
    }

    // Reusable FM metallic percussion synthesizer (gamelan / bonang / kenong timbre)
    _fmNote(carrierHz, modRatio, modIndex, peakGain, duration, startTime) {
      const car = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const outGain = this.ctx.createGain();

      car.type = 'sine';
      mod.type = 'sine';
      car.frequency.setValueAtTime(carrierHz, startTime);
      mod.frequency.setValueAtTime(carrierHz * modRatio, startTime);

      modGain.gain.setValueAtTime(carrierHz * modIndex, startTime);
      modGain.gain.exponentialRampToValueAtTime(0.5, startTime + duration * 0.75);

      outGain.gain.setValueAtTime(0.0001, startTime);
      outGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
      outGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      mod.connect(modGain);
      modGain.connect(car.frequency);
      car.connect(outGain);
      outGain.connect(this.sfxGain);

      car.start(startTime);
      mod.start(startTime);
      car.stop(startTime + duration + 0.03);
      mod.stop(startTime + duration + 0.03);
    }

    // Safe Haptics with visual shake fallback
    vibrate(pattern, fallbackShake) {
      let vibrated = false;
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          vibrated = navigator.vibrate(pattern);
        }
      } catch (e) {
        vibrated = false;
      }
      if (typeof fallbackShake === 'function') {
        fallbackShake(vibrated);
      }
    }

    /* ---------------- PRO HRTF / VOCAL / VACUUM BRIDGES ---------------- */

    setInfrasound(level01) {
      if (this.pro) {
        this.pro.setInfrasound(level01);
      }
    }

    playVocalHorror(type, x, y, z, intensity) {
      if (this.muted) return;
      this.unlock();
      if (this.pro) {
        this.pro.playVocalHorror(type, x, y, z, intensity);
      }
    }

    triggerVacuumSilence(durationSec) {
      if (this.muted) return;
      this.unlock();
      const dur = durationSec || 1.2;
      this.cutAmbientSilence(dur * 1000);
      if (this.pro) {
        this.pro.triggerVacuumSilence(dur, this.ambientGain);
      }
    }

    playFalseCue(kind) {
      if (this.muted) return;
      this.unlock();
      if (this.pro) {
        this.pro.playFalseCue(kind);
      }
    }

    playSpatialKnock(x, y, z, count, intensity) {
      if (this.muted) return;
      this.unlock();
      if (this.pro) {
        this.pro.playSpatialKnock(x, y, z, count, intensity);
      }
    }
  }

  global.RitualAudio = new RitualAudioEngine();
})(window);
