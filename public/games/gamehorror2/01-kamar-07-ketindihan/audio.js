/* =========================================================
   KAMAR 07: KETINDIHAN — Procedural Web Audio Engine
   Zero external audio files • Pure Web Audio API synthesis
   ========================================================= */

(function (global) {
  "use strict";

  class HorrorAudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.compressor = null;
      this.noiseBuffer = null;
      this.muted = false;
      this.running = false;

      // Ambient nodes
      this.rainSource = null;
      this.rainGain = null;
      this.rainFilter = null;
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.droneGain = null;

      // Loops / timers
      this.cricketTimer = null;
      this.cricketsMuted = false;
      this.heartbeatTimer = null;
      this.panicLevel = 0.1;
      this.eyesClosed = false;
      this.onHeartbeatCallback = null;
      this.vacuumUntil = 0;

      // Ringtone & Call Static
      this.ringTimer = null;
      this.callStaticNode = null;
      this.callStaticGain = null;
      this.callLfo = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 8;
        this.compressor.attack.value = 0.005;
        this.compressor.release.value = 0.15;

        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.88;

        this.compressor.connect(this.master);
        this.master.connect(this.ctx.destination);

        this.noiseBuffer = this._createNoiseBuffer(2.0);
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
      return true;
    }

    _createNoiseBuffer(durationSec) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * durationSec);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      // Pink-ish weighted noise for warmer rain & breath textures
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.25) * 0.85));
      }
      return buffer;
    }

    _createPanner(panVal) {
      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, panVal || 0));
        return panner;
      }
      // Fallback gain node for legacy engines without StereoPanner
      return this.ctx.createGain();
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.ctx.currentTime, 0.05);
      }
    }

    vibrate(pattern) {
      if (this.muted) return;
      try {
        if (navigator && typeof navigator.vibrate === "function") {
          navigator.vibrate(pattern);
        }
      } catch (e) {
        // Ignore on unsupported browsers
      }
    }

    tapHaptic() {
      this.vibrate(10);
    }

    /* ==================== AMBIENT BED ==================== */
    startAmbience() {
      if (!this.init()) return;
      this.stopAmbience();
      this.running = true;
      this.cricketsMuted = false;

      const now = this.ctx.currentTime;

      // 1. Rain on tin roof (seng kosan)
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = this.noiseBuffer;
      rainSrc.loop = true;

      const rainBand = this.ctx.createBiquadFilter();
      rainBand.type = "bandpass";
      rainBand.frequency.value = 1150;
      rainBand.Q.value = 0.7;

      const rainHigh = this.ctx.createBiquadFilter();
      rainHigh.type = "highshelf";
      rainHigh.frequency.value = 3400;
      rainHigh.gain.value = 4.5;

      const rainGain = this.ctx.createGain();
      rainGain.gain.setValueAtTime(0.001, now);
      rainGain.gain.linearRampToValueAtTime(0.11, now + 1.4);

      rainSrc.connect(rainBand);
      rainBand.connect(rainHigh);
      rainHigh.connect(rainGain);
      rainGain.connect(this.compressor);
      rainSrc.start(now);

      this.rainSource = rainSrc;
      this.rainFilter = rainBand;
      this.rainGain = rainGain;

      // 2. Sub-bass dread drone (44 Hz + 45.4 Hz beating)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.value = 43.5;
      osc2.frequency.value = 45.1;

      const droneLP = this.ctx.createBiquadFilter();
      droneLP.type = "lowpass";
      droneLP.frequency.value = 92;

      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.001, now);
      droneGain.gain.linearRampToValueAtTime(0.07, now + 2.0);

      osc1.connect(droneLP);
      osc2.connect(droneLP);
      droneLP.connect(droneGain);
      droneGain.connect(this.compressor);

      osc1.start(now);
      osc2.start(now);

      this.droneOsc1 = osc1;
      this.droneOsc2 = osc2;
      this.droneGain = droneGain;

      // 3. Night Crickets loop
      this._scheduleCricket();

      // 4. Dynamic Lub-Dub Heartbeat loop
      this._scheduleHeartbeat();
    }

    stopAmbience() {
      this.running = false;
      this.stopRingtone();
      this.stopCallStatic();

      if (this.cricketTimer) {
        clearTimeout(this.cricketTimer);
        this.cricketTimer = null;
      }
      if (this.heartbeatTimer) {
        clearTimeout(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }

      const nodes = [this.rainSource, this.droneOsc1, this.droneOsc2];
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i]) {
          try {
            nodes[i].stop();
            nodes[i].disconnect();
          } catch (e) {}
        }
      }
      this.rainSource = null;
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.rainGain = null;
      this.droneGain = null;
    }

    setCricketsMuted(muted) {
      this.cricketsMuted = !!muted;
    }

    triggerVacuumDuck(durationSec) {
      if (!this.ctx || !this.running) return;
      const dur = Math.max(0.4, Math.min(3.0, durationSec || 1.3));
      const now = this.ctx.currentTime;
      this.vacuumUntil = now + dur;
      if (this.rainGain) {
        this.rainGain.gain.cancelScheduledValues(now);
        this.rainGain.gain.setTargetAtTime(0.001, now, 0.06);
      }
      if (this.droneGain) {
        this.droneGain.gain.cancelScheduledValues(now);
        this.droneGain.gain.setTargetAtTime(0.001, now, 0.06);
      }
    }

    updateTension(panic01, eyesClosed, ketindihanActive) {
      this.panicLevel = Math.max(0, Math.min(1, panic01));
      this.eyesClosed = !!eyesClosed;
      if (!this.ctx || !this.running) return;

      const now = this.ctx.currentTime;
      if (now < this.vacuumUntil) return;

      if (this.droneGain) {
        const targetDrone = 0.055 + this.panicLevel * 0.22 + (ketindihanActive ? 0.09 : 0);
        this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.25);
      }
      if (this.rainGain && this.rainFilter) {
        const targetRain = this.eyesClosed ? 0.055 : 0.11;
        const targetFreq = this.eyesClosed ? 520 : 1150;
        this.rainGain.gain.setTargetAtTime(targetRain, now, 0.2);
        this.rainFilter.frequency.setTargetAtTime(targetFreq, now, 0.2);
      }
    }

    _scheduleCricket() {
      if (!this.running) return;
      const delay = 1100 + Math.random() * 1400;
      this.cricketTimer = setTimeout(() => {
        if (!this.running) return;
        if (!this.cricketsMuted && this.ctx) {
          this._playCricketChirp();
        }
        this._scheduleCricket();
      }, delay);
    }

    _playCricketChirp() {
      const now = this.ctx.currentTime;
      const pulses = 3 + Math.floor(Math.random() * 2);
      const baseFreq = 4150 + Math.random() * 220;
      const panner = this._createPanner(-0.55 + Math.random() * 0.35);
      panner.connect(this.compressor);

      for (let i = 0; i < pulses; i++) {
        const t = now + i * 0.068;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, t + 0.042);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.022, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);

        osc.connect(g);
        g.connect(panner);
        osc.start(t);
        osc.stop(t + 0.05);
      }
    }

    _scheduleHeartbeat() {
      if (!this.running) return;
      // 62 BPM calm -> 146 BPM extreme panic
      const bpm = 62 + this.panicLevel * 84;
      const intervalMs = Math.round(60000 / bpm);

      this.heartbeatTimer = setTimeout(() => {
        if (!this.running) return;
        if (this.panicLevel > 0.16 && this.ctx) {
          this._playLubDub(this.panicLevel);
        }
        if (typeof this.onHeartbeatCallback === "function") {
          this.onHeartbeatCallback(this.panicLevel);
        }
        this._scheduleHeartbeat();
      }, intervalMs);
    }

    _playLubDub(level) {
      const now = this.ctx.currentTime;
      const vol = 0.05 + level * 0.32;

      const triggerThump = (offset, startFreq, endFreq, gainAmt) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(startFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + 0.12);

        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(gainAmt, now + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);

        osc.connect(g);
        g.connect(this.compressor);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      };

      triggerThump(0, 88, 36, vol);
      triggerThump(0.16, 72, 30, vol * 0.72);
    }

    /* ==================== ONE-SHOT HORROR SFX ==================== */

    // Stereo wooden door knock (pan: -0.85 left / +0.85 right)
    playKnock(panVal, count) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const knocks = count || 3;
      const panner = this._createPanner(panVal);
      panner.connect(this.compressor);

      for (let i = 0; i < knocks; i++) {
        const t = now + i * (0.27 + Math.random() * 0.05);

        // Hollow wooden body
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(168 + Math.random() * 18, t);
        osc.frequency.exponentialRampToValueAtTime(64, t + 0.09);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.42, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

        osc.connect(g);
        g.connect(panner);
        osc.start(t);
        osc.stop(t + 0.13);

        // Wood transient click
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 620;
        bp.Q.value = 2.4;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.28, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

        n.connect(bp);
        bp.connect(ng);
        ng.connect(panner);
        n.start(t, Math.random() * 1.2, 0.05);
      }

      this.vibrate([40, 120, 40]);
    }

    // Sharp fingernails / tap on glass window
    playWindowTap(panVal) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const panner = this._createPanner(panVal !== undefined ? panVal : -0.85);
      panner.connect(this.compressor);

      for (let i = 0; i < 4; i++) {
        const t = now + i * (0.2 + Math.random() * 0.06);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1180 + Math.random() * 140, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.045);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

        osc.connect(g);
        g.connect(panner);
        osc.start(t);
        osc.stop(t + 0.07);
      }
      this.vibrate([25, 90, 25]);
    }

    // Eerie wooden wardrobe creak
    playCreak(panVal) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const panner = this._createPanner(panVal !== undefined ? panVal : -0.2);
      panner.connect(this.compressor);

      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(215, now + 0.35);
      osc.frequency.linearRampToValueAtTime(125, now + 0.72);
      osc.frequency.linearRampToValueAtTime(260, now + 1.05);

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(480, now);
      bp.frequency.linearRampToValueAtTime(760, now + 0.9);
      bp.Q.value = 7.5;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.14);
      g.gain.setValueAtTime(0.18, now + 0.65);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

      osc.connect(bp);
      bp.connect(g);
      g.connect(panner);
      osc.start(now);
      osc.stop(now + 1.2);
    }

    // Detuned Javanese Pelog Gamelan FM Synthesis (Ketindihan cue!)
    playGamelanPelog() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      // Haunting Pelog-inspired frequencies (slightly flat for eerie resonance)
      const motif = [291.5, 314.0, 436.0, 311.5];

      motif.forEach((freq, idx) => {
        const t = now + idx * 0.56;
        const carrier = this.ctx.createOscillator();
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();
        const outGain = this.ctx.createGain();
        const panner = this._createPanner(idx % 2 === 0 ? -0.35 : 0.35);

        carrier.type = "sine";
        mod.type = "sine";
        carrier.frequency.setValueAtTime(freq, t);
        // Metallic bronze saron/bonang inharmonic ratio
        mod.frequency.setValueAtTime(freq * 2.756, t);

        modGain.gain.setValueAtTime(freq * 1.45, t);
        modGain.gain.exponentialRampToValueAtTime(12, t + 1.2);

        outGain.gain.setValueAtTime(0.001, t);
        outGain.gain.linearRampToValueAtTime(0.22, t + 0.012);
        outGain.gain.exponentialRampToValueAtTime(0.0008, t + 1.9);

        mod.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(outGain);
        outGain.connect(panner);
        panner.connect(this.compressor);

        carrier.start(t);
        mod.start(t);
        carrier.stop(t + 2.0);
        mod.stop(t + 2.0);
      });
    }

    // Smartphone camera flash shutter + subtle capacitor whine
    playFlash() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;

      // Crisp noise click
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1800;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      src.connect(hp);
      hp.connect(g);
      g.connect(this.compressor);
      src.start(now, 0.1, 0.07);

      // Faint camera flash capacitor recharge whine
      const whine = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      whine.type = "sine";
      whine.frequency.setValueAtTime(1600, now + 0.04);
      whine.frequency.exponentialRampToValueAtTime(3900, now + 0.85);
      wg.gain.setValueAtTime(0.0001, now + 0.04);
      wg.gain.linearRampToValueAtTime(0.025, now + 0.12);
      wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

      whine.connect(wg);
      wg.connect(this.compressor);
      whine.start(now + 0.04);
      whine.stop(now + 0.95);
    }

    // Smartphone chat notification pop
    playNotification(creepy) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const notes = creepy ? [510, 466] : [660, 880];

      notes.forEach((f, idx) => {
        const t = now + idx * 0.095;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        osc.connect(g);
        g.connect(this.compressor);
        osc.start(t);
        osc.stop(t + 0.16);
      });
      this.vibrate(35);
    }

    // Glitch static burst when Pantangan updates
    playRuleGlitch() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2400;
      bp.Q.value = 1.8;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.setValueAtTime(0.04, now + 0.06);
      g.gain.setValueAtTime(0.28, now + 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.compressor);
      src.start(now, Math.random(), 0.28);
      this.vibrate([45, 45, 70]);
    }

    // Eerie Fake Incoming Call Ringtone loop
    startRingtone() {
      if (!this.init()) return;
      this.stopRingtone();

      const ringOnce = () => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const freqs = [435, 478]; // Slightly unsettling detuned dual-tone
        freqs.forEach((f) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, now);
          osc.frequency.linearRampToValueAtTime(f * 0.985, now + 0.85);

          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.11, now + 0.03);
          g.gain.setValueAtTime(0.11, now + 0.36);
          g.gain.linearRampToValueAtTime(0.002, now + 0.42);
          g.gain.linearRampToValueAtTime(0.11, now + 0.5);
          g.gain.setValueAtTime(0.11, now + 0.85);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.94);

          osc.connect(g);
          g.connect(this.compressor);
          osc.start(now);
          osc.stop(now + 0.98);
        });
        this.vibrate([260, 140, 260]);
      };

      ringOnce();
      this.ringTimer = setInterval(ringOnce, 1850);
    }

    stopRingtone() {
      if (this.ringTimer) {
        clearInterval(this.ringTimer);
        this.ringTimer = null;
      }
    }

    // Creepy static + formant breath when player answers Fake Call
    startCallStatic() {
      if (!this.init()) return;
      this.stopCallStatic();

      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 950;
      bp.Q.value = 3.2;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.75; // Breathing cadence
      lfoGain.gain.value = 420;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.15);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.compressor);

      src.start(now);
      lfo.start(now);

      this.callStaticNode = src;
      this.callLfo = lfo;
      this.callStaticGain = g;
    }

    stopCallStatic() {
      if (this.callStaticNode) {
        try {
          this.callStaticNode.stop();
          this.callStaticNode.disconnect();
        } catch (e) {}
        this.callStaticNode = null;
      }
      if (this.callLfo) {
        try {
          this.callLfo.stop();
          this.callLfo.disconnect();
        } catch (e) {}
        this.callLfo = null;
      }
      this.callStaticGain = null;
    }

    // Entity recoiling/banished by Flash
    playBanish() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2200, now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 0.55);
      bp.Q.value = 2.6;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.34, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.compressor);
      src.start(now, 0, 0.65);

      // Low relief thud
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(110, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.35);
      sg.gain.setValueAtTime(0.28, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      sub.connect(sg);
      sg.connect(this.compressor);
      sub.start(now);
      sub.stop(now + 0.4);
    }

    // Soft whisper breath near ear during Ketindihan (eyes closed)
    playBreathWhisper() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const panner = this._createPanner(Math.random() > 0.5 ? 0.8 : -0.8);
      panner.connect(this.compressor);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1450, now);
      bp.frequency.linearRampToValueAtTime(780, now + 0.9);
      bp.Q.value = 4.2;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.15, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      src.connect(bp);
      bp.connect(g);
      g.connect(panner);
      src.start(now, Math.random() * 0.8, 1.05);
    }

    // Distant howling dog ("lolongan anjing malam") — classic Indonesian midnight omen
    playDogHowl(panVal) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const panner = this._createPanner(panVal !== undefined ? panVal : -0.68);
      panner.connect(this.compressor);

      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      // Mournful canine howl pitch contour: rise -> sustain -> slow droop
      osc.frequency.setValueAtTime(268, now);
      osc.frequency.exponentialRampToValueAtTime(545, now + 0.68);
      osc.frequency.linearRampToValueAtTime(518, now + 1.55);
      osc.frequency.exponentialRampToValueAtTime(325, now + 2.65);

      // Subtle vocal vibrato
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      vib.frequency.value = 5.2;
      vibGain.gain.value = 9.5;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      // Sweeping nasal/throat formant bandpass + distant lowpass warmth
      const formant = this.ctx.createBiquadFilter();
      formant.type = "bandpass";
      formant.frequency.setValueAtTime(560, now);
      formant.frequency.linearRampToValueAtTime(980, now + 0.85);
      formant.frequency.linearRampToValueAtTime(640, now + 2.6);
      formant.Q.value = 4.6;

      const distLP = this.ctx.createBiquadFilter();
      distLP.type = "lowpass";
      distLP.frequency.value = 1350;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.52);
      g.gain.setValueAtTime(0.125, now + 1.55);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 2.85);

      osc.connect(formant);
      formant.connect(distLP);
      distLP.connect(g);
      g.connect(panner);

      osc.start(now);
      vib.start(now);
      osc.stop(now + 2.95);
      vib.stop(now + 2.95);
    }

    // Wooden floorboard creak right behind the bed
    playFloorCreak(panVal) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const panner = this._createPanner(panVal !== undefined ? panVal : (Math.random() > 0.5 ? 0.45 : -0.45));
      panner.connect(this.compressor);

      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(108, now);
      osc.frequency.linearRampToValueAtTime(182, now + 0.24);
      osc.frequency.linearRampToValueAtTime(94, now + 0.58);
      osc.frequency.linearRampToValueAtTime(132, now + 0.78);

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(340, now);
      bp.frequency.linearRampToValueAtTime(520, now + 0.4);
      bp.Q.value = 6.0;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(bp);
      bp.connect(g);
      g.connect(panner);
      osc.start(now);
      osc.stop(now + 0.9);

      // Tiny dry wood weight-shift snap
      const snap = this.ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const snapBP = this.ctx.createBiquadFilter();
      snapBP.type = "bandpass";
      snapBP.frequency.value = 880;
      snapBP.Q.value = 3.0;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.16, now + 0.14);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      snap.connect(snapBP);
      snapBP.connect(sg);
      sg.connect(panner);
      snap.start(now + 0.14, 0.25, 0.07);
    }

    // Slow stereo-panning ear-to-ear whisper during high-panic Ketindihan
    playPanningWhisper() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const dur = 2.25;
      const leftToRight = Math.random() > 0.5;
      const startPan = leftToRight ? -0.92 : 0.92;
      const endPan = -startPan;

      const panner = this._createPanner(startPan);
      if (panner.pan && typeof panner.pan.linearRampToValueAtTime === "function") {
        panner.pan.setValueAtTime(startPan, now);
        panner.pan.linearRampToValueAtTime(endPan, now + dur);
      }
      panner.connect(this.compressor);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      // Vocal whisper formant sweeping sibilantly ear-to-ear
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1650, now);
      bp.frequency.linearRampToValueAtTime(920, now + dur * 0.45);
      bp.frequency.linearRampToValueAtTime(1820, now + dur * 0.8);
      bp.frequency.linearRampToValueAtTime(760, now + dur);
      bp.Q.value = 5.2;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.19, now + 0.45);
      g.gain.setValueAtTime(0.16, now + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(panner);
      src.start(now, Math.random() * 0.5, dur + 0.05);
    }

    // Distant rolling thunder synced to window lightning flashes
    playThunder(distance01) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const dist = Math.max(0, Math.min(1, distance01 || 0.35));
      const vol = 0.24 - dist * 0.1;
      const panner = this._createPanner(-0.55);
      panner.connect(this.compressor);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(210 - dist * 60, now);
      lp.frequency.exponentialRampToValueAtTime(62, now + 2.8);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.16);
      g.gain.linearRampToValueAtTime(vol * 0.52, now + 0.65);
      g.gain.linearRampToValueAtTime(vol * 0.82, now + 1.05);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 3.0);

      src.connect(lp);
      lp.connect(g);
      g.connect(panner);
      src.start(now, Math.random() * 0.6, 3.1);
    }

    // Intense Horror Stinger (used sparingly on fatal errors / jumpscares)
    playStinger(intensity) {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const lvl = Math.max(0.4, Math.min(1, intensity || 0.85));

      // Dissonant tritone shriek cluster
      const freqs = [233, 330, 622, 880];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? "sawtooth" : "square";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * (idx < 2 ? 0.72 : 1.16), now + 0.75);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2600, now);
        lp.frequency.exponentialRampToValueAtTime(420, now + 0.8);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.16 * lvl, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.compressor);
        osc.start(now);
        osc.stop(now + 0.92);
      });

      // Sub-bass impact slam
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(96, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      sg.gain.setValueAtTime(0.45 * lvl, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      sub.connect(sg);
      sg.connect(this.compressor);
      sub.start(now);
      sub.stop(now + 0.65);

      this.vibrate([120, 40, 220]);
    }

    // Peaceful Subuh dawn chord (04:30 Victory)
    playDawn() {
      if (!this.init()) return;
      const now = this.ctx.currentTime;
      const chord = [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9 warm dawn

      chord.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.14);

        g.gain.setValueAtTime(0.0001, now + idx * 0.14);
        g.gain.linearRampToValueAtTime(0.08, now + idx * 0.14 + 0.6);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 4.8);

        osc.connect(g);
        g.connect(this.compressor);
        osc.start(now + idx * 0.14);
        osc.stop(now + 5.0);
      });
    }
  }

  global.HorrorAudio = new HorrorAudioEngine();
})(window);
