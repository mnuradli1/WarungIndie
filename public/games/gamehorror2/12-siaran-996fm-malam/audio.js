/* ============================================================
   SIARAN 99.6 FM: PEMANCAR MALAM — Procedural Web Audio Engine
   100% Pure Web Audio API • Zero External Audio Files
   ============================================================ */

(function (global) {
  'use strict';

  // Pelog-inspired eerie frequencies (slightly detuned flat for unease)
  const PELOG_NOTES = [273, 291, 326, 411, 436, 546, 582];
  const PELOG_MELODY = [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 4, 3, 2, 0];

  class RadioAudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.initialized = false;
      this.muted = false;
      this.paused = false;

      // Continuous nodes
      this.nodes = {};
      this.shakeCallback = null;
      this.lastDialTickTime = 0;

      // HRTF 3D Forest Booth Reverb + 3-Formant Vocal Horror Engine
      this.proAudio = global.HorrorAudioPro
        ? global.HorrorAudioPro.create('forest_booth')
        : null;
    }

    setShakeCallback(fn) {
      this.shakeCallback = typeof fn === 'function' ? fn : null;
    }

    init() {
      if (this.initialized) {
        this.unlock();
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
      } catch (e) {
        return;
      }

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      this.master.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer(2.0);
      this._buildContinuousBed();
      if (this.proAudio) {
        this.proAudio.ensure(this.ctx, this.master);
        this.proAudio.setMuted(this.muted);
      }
      this.initialized = true;
      this.unlock();
    }

    unlock() {
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended' && !this.paused) {
        this.ctx.resume().catch(function () {});
      }
      if (this.proAudio) {
        this.proAudio.ensure(this.ctx, this.master);
      }
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.master && this.ctx) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.88, now, 0.04);
      }
      if (this.proAudio) {
        this.proAudio.setMuted(this.muted);
      }
    }

    setPaused(paused) {
      this.paused = !!paused;
      if (!this.ctx) return;
      if (this.paused) {
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(function () {});
        }
      } else {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(function () {});
        }
      }
    }

    _createNoiseBuffer(seconds) {
      const length = Math.floor(this.ctx.sampleRate * seconds);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _makePanner(panValue) {
      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, panValue || 0));
        return panner;
      }
      // Fallback gain node if StereoPanner unsupported
      const fallback = this.ctx.createGain();
      fallback.gain.value = 1;
      return fallback;
    }

    _buildContinuousBed() {
      const ctx = this.ctx;

      // 1. FM Radio White-Noise Static
      const staticSrc = ctx.createBufferSource();
      staticSrc.buffer = this.noiseBuffer;
      staticSrc.loop = true;

      const staticBP = ctx.createBiquadFilter();
      staticBP.type = 'bandpass';
      staticBP.frequency.value = 1950;
      staticBP.Q.value = 0.75;

      const staticGain = ctx.createGain();
      staticGain.gain.value = 0.0001;

      staticSrc.connect(staticBP);
      staticBP.connect(staticGain);
      staticGain.connect(this.master);
      staticSrc.start();

      // 2. Heterodyne Analog Tuning Whistle
      const whistleOsc = ctx.createOscillator();
      whistleOsc.type = 'sine';
      whistleOsc.frequency.value = 700;

      const whistleGain = ctx.createGain();
      whistleGain.gain.value = 0.0001;

      whistleOsc.connect(whistleGain);
      whistleGain.connect(this.master);
      whistleOsc.start();

      // 3. Warm Vacuum-Tube Broadcast Hum (55Hz + 110Hz)
      const humOsc = ctx.createOscillator();
      humOsc.type = 'triangle';
      humOsc.frequency.value = 55;

      const humLP = ctx.createBiquadFilter();
      humLP.type = 'lowpass';
      humLP.frequency.value = 160;

      const humGain = ctx.createGain();
      humGain.gain.value = 0.0001;

      humOsc.connect(humLP);
      humLP.connect(humGain);
      humGain.connect(this.master);
      humOsc.start();

      // 4. Studio Fluorescent Lamp Buzz
      const lampOsc = ctx.createOscillator();
      lampOsc.type = 'sawtooth';
      lampOsc.frequency.value = 100;

      const lampBP = ctx.createBiquadFilter();
      lampBP.type = 'bandpass';
      lampBP.frequency.value = 220;
      lampBP.Q.value = 3.5;

      const lampGain = ctx.createGain();
      lampGain.gain.value = 0.0001;

      lampOsc.connect(lampBP);
      lampBP.connect(lampGain);
      lampGain.connect(this.master);
      lampOsc.start();

      // 5. Forest Rain on Tin Roof
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.noiseBuffer;
      rainSrc.loop = true;

      const rainLP = ctx.createBiquadFilter();
      rainLP.type = 'lowpass';
      rainLP.frequency.value = 920;

      const rainHP = ctx.createBiquadFilter();
      rainHP.type = 'highpass';
      rainHP.frequency.value = 240;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.0001;

      rainSrc.connect(rainLP);
      rainLP.connect(rainHP);
      rainHP.connect(rainGain);
      rainGain.connect(this.master);
      rainSrc.start();

      // 6. Javanese Night Crickets (AM modulated high carrier)
      const cricketOsc = ctx.createOscillator();
      cricketOsc.type = 'sine';
      cricketOsc.frequency.value = 4320;

      const cricketChirp = ctx.createOscillator();
      cricketChirp.type = 'square';
      cricketChirp.frequency.value = 16;

      const chirpDepth = ctx.createGain();
      chirpDepth.gain.value = 0.5;

      const cricketAM = ctx.createGain();
      cricketAM.gain.value = 0.5;

      const cricketMaster = ctx.createGain();
      cricketMaster.gain.value = 0.0001;

      cricketChirp.connect(chirpDepth);
      chirpDepth.connect(cricketAM.gain);
      cricketOsc.connect(cricketAM);
      cricketAM.connect(cricketMaster);
      cricketMaster.connect(this.master);

      cricketOsc.start();
      cricketChirp.start();

      // 7. Sub-Bass Dread Drone (43Hz + 45.4Hz)
      const sub1 = ctx.createOscillator();
      sub1.type = 'sine';
      sub1.frequency.value = 43;
      const sub2 = ctx.createOscillator();
      sub2.type = 'sine';
      sub2.frequency.value = 45.4;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.0001;

      sub1.connect(subGain);
      sub2.connect(subGain);
      subGain.connect(this.master);
      sub1.start();
      sub2.start();

      this.nodes = {
        staticBP,
        staticGain,
        whistleOsc,
        whistleGain,
        humGain,
        lampGain,
        rainGain,
        cricketMaster,
        subGain
      };
    }

    /**
     * Smoothly updates all live continuous analog beds every frame
     */
    updateRadioState(state) {
      if (!this.initialized || !this.ctx || this.paused) return;
      const now = this.ctx.currentTime;
      const n = this.nodes;

      if (!state.active) {
        n.staticGain.gain.setTargetAtTime(0.0001, now, 0.15);
        n.whistleGain.gain.setTargetAtTime(0.0001, now, 0.12);
        n.humGain.gain.setTargetAtTime(0.0001, now, 0.15);
        n.lampGain.gain.setTargetAtTime(0.0001, now, 0.12);
        n.rainGain.gain.setTargetAtTime(0.0001, now, 0.2);
        n.cricketMaster.gain.setTargetAtTime(0.0001, now, 0.15);
        n.subGain.gain.setTargetAtTime(0.0001, now, 0.2);
        if (this.proAudio) this.proAudio.setInfrasound(0);
        return;
      }

      const err = Math.max(0, state.tuningError || 0);
      const hijack = Math.max(0, Math.min(1, state.hijackLevel || 0));
      const tension = Math.max(0, Math.min(1, state.tension || 0));
      const lightOn = !!state.lightOn;
      const silenceCut = !!state.silenceCut;

      // Static clears cleanly when locked (<0.35 MHz)
      const staticAmt = err < 0.35
        ? 0.009 + hijack * 0.065
        : Math.min(0.20, 0.03 + err * 0.042 + hijack * 0.06);
      n.staticGain.gain.setTargetAtTime(staticAmt, now, 0.06);
      n.staticBP.frequency.setTargetAtTime(hijack > 0.2 ? 1250 : 1950 + Math.min(err * 220, 900), now, 0.08);

      // Heterodyne whistle peaks on station shoulders (0.28..1.8 MHz off target)
      let whistleAmt = 0.0001;
      if (err >= 0.25 && err <= 1.85) {
        const bell = Math.sin(((err - 0.25) / 1.6) * Math.PI);
        whistleAmt = bell * 0.026;
      }
      if (hijack > 0.3 && err < 0.7) {
        whistleAmt = Math.max(whistleAmt, 0.018 * hijack);
      }
      const whistleFreq = Math.max(260, Math.min(2600, 340 + err * 980 + hijack * 180));
      n.whistleOsc.frequency.setTargetAtTime(whistleFreq, now, 0.04);
      n.whistleGain.gain.setTargetAtTime(whistleAmt, now, 0.05);

      // Warm vacuum-tube hum when transmitter is live & near lock
      const humAmt = err < 0.65 ? 0.055 : 0.02;
      n.humGain.gain.setTargetAtTime(humAmt, now, 0.12);

      // Fluorescent studio light ballast hum
      n.lampGain.gain.setTargetAtTime(lightOn ? 0.014 : 0.0001, now, 0.05);

      // Rain & Crickets — DEAD SILENCE CUT before window scares!
      if (silenceCut) {
        n.rainGain.gain.setTargetAtTime(0.006, now, 0.18);
        n.cricketMaster.gain.setTargetAtTime(0.0001, now, 0.12);
      } else {
        n.rainGain.gain.setTargetAtTime(0.048, now, 0.35);
        // Crickets slightly quieter during heavy hijack
        n.cricketMaster.gain.setTargetAtTime(0.011 * (1 - hijack * 0.5), now, 0.25);
      }

      // Sub-bass dread drone rises with tension or hijack
      const subLevel = 0.012 + Math.max(tension, hijack * 0.85) * 0.11;
      n.subGain.gain.setTargetAtTime(subLevel, now, 0.2);

      // Drive psychoacoustic 34/37.8 Hz infrasound dread bed
      if (this.proAudio) {
        this.proAudio.setInfrasound(Math.max(tension, hijack * 0.75));
      }
    }

    // ==================== PROCEDURAL SFX ====================

    playDialTick() {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      if (now - this.lastDialTickTime < 0.032) return;
      this.lastDialTickTime = now;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.016);

      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.02);
    }

    playSwitchClick(isOn) {
      if (!this.initialized || !this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      // Mechanical Bakelite clack
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isOn ? 1450 : 920;
      bp.Q.value = 2.4;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 0.05);

      // Secondary relay thump
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isOn ? 240 : 165, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.05);
      og.gain.setValueAtTime(0.14, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playPhoneRing() {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;

      // Retro twin-burst Indonesian studio phone ring
      const bursts = [0, 0.42];
      bursts.forEach((offset) => {
        const start = now + offset;
        const dur = 0.30;

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const env = this.ctx.createGain();

        o1.type = 'sine';
        o2.type = 'triangle';
        o1.frequency.value = 440;
        o2.frequency.value = 515;

        lfo.type = 'sine';
        lfo.frequency.value = 22;
        lfoGain.gain.value = 0.07;

        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.11, start + 0.02);
        env.gain.setValueAtTime(0.11, start + dur - 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        lfo.connect(lfoGain);
        lfoGain.connect(env.gain);

        o1.connect(env);
        o2.connect(env);
        env.connect(this.master);

        o1.start(start);
        o2.start(start);
        lfo.start(start);
        o1.stop(start + dur + 0.02);
        o2.stop(start + dur + 0.02);
        lfo.stop(start + dur + 0.02);
      });
    }

    playCallerVoiceBlip(isGhost) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      // Narrow telephony bandpass
      bp.type = 'bandpass';
      bp.frequency.value = isGhost ? 1350 : 980;
      bp.Q.value = isGhost ? 4.2 : 2.1;

      osc.type = isGhost ? 'sawtooth' : 'triangle';
      const base = isGhost ? (170 + Math.random() * 140) : (135 + Math.random() * 95);
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.linearRampToValueAtTime(base * (isGhost ? 0.86 : 1.06), now + 0.065);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(isGhost ? 0.042 : 0.032, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.08);

      // Subtle eerie pelog shimmer bleed for ghost callers occasionally
      if (isGhost && Math.random() < 0.24) {
        const ghostOsc = this.ctx.createOscillator();
        const gg = this.ctx.createGain();
        ghostOsc.type = 'sine';
        ghostOsc.frequency.value = PELOG_NOTES[Math.floor(Math.random() * PELOG_NOTES.length)] * 2;
        gg.gain.setValueAtTime(0.018, now);
        gg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        ghostOsc.connect(gg);
        gg.connect(this.master);
        ghostOsc.start(now);
        ghostOsc.stop(now + 0.3);
      }
    }

    /**
     * FM-Synthesized Javanese Pelog Gamelan + Ghostly Sinden Glide for Broadcast Hijack
     */
    playHijackNote(stepIndex, intensity) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      const vol = Math.max(0.04, Math.min(0.24, (intensity || 0.7) * 0.20));

      const noteIdx = PELOG_MELODY[stepIndex % PELOG_MELODY.length];
      const freq = PELOG_NOTES[noteIdx];

      // FM Metallic Gamelan Strike (carrier + inharmonic modulator 2.76x)
      const carrier = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const outGain = this.ctx.createGain();

      carrier.type = 'sine';
      mod.type = 'sine';
      carrier.frequency.setValueAtTime(freq, now);
      mod.frequency.setValueAtTime(freq * 2.76, now);

      modGain.gain.setValueAtTime(freq * 1.4, now);
      modGain.gain.exponentialRampToValueAtTime(8, now + 0.55);

      outGain.gain.setValueAtTime(0.0001, now);
      outGain.gain.linearRampToValueAtTime(vol, now + 0.012);
      outGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(outGain);
      outGain.connect(this.master);

      carrier.start(now);
      mod.start(now);
      carrier.stop(now + 1.2);
      mod.stop(now + 1.2);

      // Haunting ghostly sinden vibrato every 3rd step
      if (stepIndex % 3 === 0) {
        const sinden = this.ctx.createOscillator();
        const vib = this.ctx.createOscillator();
        const vibGain = this.ctx.createGain();
        const bp = this.ctx.createBiquadFilter();
        const sg = this.ctx.createGain();

        sinden.type = 'sine';
        const sFreq = freq * 1.98;
        sinden.frequency.setValueAtTime(sFreq * 0.94, now);
        sinden.frequency.exponentialRampToValueAtTime(sFreq, now + 0.26);
        sinden.frequency.exponentialRampToValueAtTime(sFreq * 0.96, now + 0.95);

        vib.frequency.value = 5.6;
        vibGain.gain.value = 11;
        vib.connect(vibGain);
        vibGain.connect(sinden.frequency);

        bp.type = 'bandpass';
        bp.frequency.value = 1100;
        bp.Q.value = 3.0;

        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(vol * 0.55, now + 0.22);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

        sinden.connect(bp);
        bp.connect(sg);
        sg.connect(this.master);

        sinden.start(now);
        vib.start(now);
        sinden.stop(now + 1.1);
        vib.stop(now + 1.1);
      }
    }

    playTransmitterPurge() {
      if (!this.initialized || !this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      // High-voltage capacitor discharge sweep
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1600, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.42);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.42);

      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.48);

      // Static purge burst
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.2, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      noise.connect(ng);
      ng.connect(this.master);
      noise.start(now);
      noise.stop(now + 0.27);
    }

    playWindowKnock(side, intensity) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      const panVal = side === 'left' ? -0.88 : (side === 'right' ? 0.88 : 0);
      const gainScale = Math.max(0.45, Math.min(1.1, intensity || 0.85));

      const panner = this._makePanner(panVal);
      panner.connect(this.master);

      // Double or triple heavy knock on wooden booth glass
      const hits = [0, 0.22, 0.48];
      hits.forEach((offset, idx) => {
        const t = now + offset;
        const amp = (idx === 1 ? 0.78 : 1.0) * gainScale;

        // Hollow wooden/glass low resonance
        const osc = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, t);
        osc.frequency.exponentialRampToValueAtTime(48, t + 0.09);

        og.gain.setValueAtTime(0.38 * amp, t);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

        osc.connect(og);
        og.connect(panner);
        osc.start(t);
        osc.stop(t + 0.13);

        // Glass rattle click
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 4.5;

        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.24 * amp, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

        src.connect(bp);
        bp.connect(ng);
        ng.connect(panner);
        src.start(t);
        src.stop(t + 0.07);
      });
    }

    playGlassScratch(side) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      const panVal = side === 'left' ? -0.82 : (side === 'right' ? 0.82 : 0);
      const panner = this._makePanner(panVal);
      panner.connect(this.master);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2900, now);
      bp.frequency.linearRampToValueAtTime(1750, now + 0.55);
      bp.Q.value = 14;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      src.connect(bp);
      bp.connect(g);
      g.connect(panner);
      src.start(now);
      src.stop(now + 0.62);
    }

    playFootstepsRecede(side) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      const panVal = side === 'left' ? -0.75 : (side === 'right' ? 0.75 : 0);
      const panner = this._makePanner(panVal);
      panner.connect(this.master);

      // 4 damp steps on wet forest leaves fading away
      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.42;
        const vol = 0.18 * (1 - i * 0.22);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 480;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

        src.connect(lp);
        lp.connect(g);
        g.connect(panner);
        src.start(t);
        src.stop(t + 0.18);
      }
    }

    playHeartbeat(intensity) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      const vol = Math.max(0.08, Math.min(0.32, (intensity || 0.6) * 0.30));

      [0, 0.21].forEach((offset, idx) => {
        const t = now + offset;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 64 : 54, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.13);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * (idx === 0 ? 1 : 0.72), t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    }

    playEmergencyBeep() {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      const now = this.ctx.currentTime;
      [0, 0.18].forEach((offset) => {
        const t = now + offset;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 880;
        g.gain.setValueAtTime(0.055, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    }

    playStinger(kind) {
      if (!this.initialized || !this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      if (kind === 'whisper') {
        // Cold breathy whisper sweep (used on visibilitychange return)
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1600, now);
        bp.frequency.exponentialRampToValueAtTime(750, now + 0.7);
        bp.Q.value = 6;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.18, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(now);
        src.stop(now + 0.8);
        return;
      }

      // Jarring horror chord stinger (ghost on-air or death)
      const freqs = kind === 'death' ? [110, 117, 233, 466, 622] : [185, 196, 370, 523];
      const dur = kind === 'death' ? 1.35 : 0.75;

      freqs.forEach((f) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = kind === 'death' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.91, now + dur);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(kind === 'death' ? 0.11 : 0.085, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });
    }

    playDawnChime() {
      if (!this.initialized || !this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      // Warm Subuh station bell arpeggio
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((freq, i) => {
        const t = now + i * 0.24;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 1.25);
      });

      // Distant Javanese rooster crow contour ("kukuruyuuuk")
      const rt = now + 1.15;
      const rOsc = this.ctx.createOscillator();
      const rBP = this.ctx.createBiquadFilter();
      const rG = this.ctx.createGain();
      rOsc.type = 'sawtooth';
      rOsc.frequency.setValueAtTime(620, rt);
      rOsc.frequency.linearRampToValueAtTime(890, rt + 0.12);
      rOsc.frequency.linearRampToValueAtTime(760, rt + 0.22);
      rOsc.frequency.linearRampToValueAtTime(1040, rt + 0.42);
      rOsc.frequency.exponentialRampToValueAtTime(640, rt + 1.05);

      rBP.type = 'bandpass';
      rBP.frequency.value = 1500;
      rBP.Q.value = 3.2;

      rG.gain.setValueAtTime(0.0001, rt);
      rG.gain.linearRampToValueAtTime(0.06, rt + 0.08);
      rG.gain.setValueAtTime(0.055, rt + 0.72);
      rG.gain.exponentialRampToValueAtTime(0.0001, rt + 1.08);

      rOsc.connect(rBP);
      rBP.connect(rG);
      rG.connect(this.master);
      rOsc.start(rt);
      rOsc.stop(rt + 1.12);
    }

    vibrate(pattern, shakeStrength) {
      try {
        if (global.navigator && typeof global.navigator.vibrate === 'function') {
          global.navigator.vibrate(pattern);
        }
      } catch (e) {
        // Ignore on unsupported browsers
      }
      if (this.shakeCallback && shakeStrength) {
        this.shakeCallback(shakeStrength);
      }
    }
  }

  global.RadioAudio = new RadioAudioEngine();
})(window);
