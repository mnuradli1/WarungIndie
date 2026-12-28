/* ==========================================================================
   SIARAN 99.6 FM: PEMANCAR MALAM — Physically Modeled Radio & Booth Foley
   Pure Web Audio API + HorrorAudioPro ('forest_booth' HRTF 3D & Convolver)
   Zero External Audio Files • Zero Electronic Beeps • UserActivation-Safe
   ========================================================================== */

(function (global) {
  'use strict';

  // Slightly detuned flat Javanese Pelog intervals for nocturnal unease
  var PELOG_NOTES = [271, 289, 324, 409, 434, 543, 579];
  var PELOG_MELODY = [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 4, 3, 2, 0];

  function canVibrate() {
    if (!global.navigator || typeof global.navigator.vibrate !== 'function') return false;
    if (!global.navigator.userActivation || !global.navigator.userActivation.isActive) return false;
    return true;
  }

  class RadioAudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.pinkBuffer = null;
      this.initialized = false;
      this.muted = false;
      this.paused = false;

      this.nodes = {};
      this.shakeCallback = null;
      this.lastDialTickTime = 0;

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
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
      } catch (e) {
        return;
      }

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -10;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 6;
        this.compressor.attack.value = 0.005;
        this.compressor.release.value = 0.15;
        this.master.connect(this.compressor);
        this.compressor.connect(window.WarungIndieSDK?.output?.(this.ctx) || this.ctx.destination);
      } else {
        this.master.connect(window.WarungIndieSDK?.output?.(this.ctx) || this.ctx.destination);
      }

      this.noiseBuffer = this._createNoiseBuffer(2.4, false);
      this.pinkBuffer = this._createNoiseBuffer(3.0, true);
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
        var now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(this.master.gain.value, now);
        this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.88, now + 0.03);
      }
      if (this.proAudio) {
        this.proAudio.setMuted(this.muted);
      }
    }

    reset() {
      if (!this.initialized || !this.ctx) return;
      var now = this.ctx.currentTime;
      this.lastDialTickTime = 0;
      var n = this.nodes;
      if (n && n.staticGain) {
        var beds = [
          n.staticGain, n.whistleGain, n.humGain, n.lampGain,
          n.rainGain, n.windGain, n.cricketMaster, n.subGain
        ];
        for (var i = 0; i < beds.length; i++) {
          if (!beds[i]) continue;
          beds[i].gain.cancelScheduledValues(now);
          beds[i].gain.setValueAtTime(0.0001, now);
        }
      }
      if (this.master) {
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(this.muted ? 0 : 0.88, now);
      }
      if (this.proAudio) {
        this.proAudio.setInfrasound(0);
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

    _createNoiseBuffer(seconds, pink) {
      var length = Math.floor(this.ctx.sampleRate * seconds);
      var buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      var data = buffer.getChannelData(0);
      var b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < length; i++) {
        var w = Math.random() * 2 - 1;
        if (pink) {
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.14) * 1.9));
        } else {
          data[i] = w;
        }
      }
      return buffer;
    }

    _makePanner(panValue) {
      if (typeof this.ctx.createStereoPanner === 'function') {
        var panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, panValue || 0));
        return panner;
      }
      var fallback = this.ctx.createGain();
      fallback.gain.value = 1;
      return fallback;
    }

    _buildContinuousBed() {
      var ctx = this.ctx;

      // 1. FM Radio Analog Static (warm bandpassed hiss)
      var staticSrc = ctx.createBufferSource();
      staticSrc.buffer = this.noiseBuffer;
      staticSrc.loop = true;
      var staticBP = ctx.createBiquadFilter();
      staticBP.type = 'bandpass';
      staticBP.frequency.value = 1850;
      staticBP.Q.value = 0.85;
      var staticGain = ctx.createGain();
      staticGain.gain.value = 0.0001;
      staticSrc.connect(staticBP);
      staticBP.connect(staticGain);
      staticGain.connect(this.master);
      staticSrc.start();

      // 2. Heterodyne Analog Tuning Whistle
      var whistleOsc = ctx.createOscillator();
      whistleOsc.type = 'sine';
      whistleOsc.frequency.value = 680;
      var whistleGain = ctx.createGain();
      whistleGain.gain.value = 0.0001;
      whistleOsc.connect(whistleGain);
      whistleGain.connect(this.master);
      whistleOsc.start();

      // 3. Warm Vacuum-Tube Transformer Hum (50Hz Indonesian mains + 100Hz harmonic)
      var humOsc = ctx.createOscillator();
      humOsc.type = 'triangle';
      humOsc.frequency.value = 50;
      var humLP = ctx.createBiquadFilter();
      humLP.type = 'lowpass';
      humLP.frequency.value = 145;
      var humGain = ctx.createGain();
      humGain.gain.value = 0.0001;
      humOsc.connect(humLP);
      humLP.connect(humGain);
      humGain.connect(this.master);
      humOsc.start();

      // 4. Studio Fluorescent Lamp Ballast Buzz
      var lampOsc = ctx.createOscillator();
      lampOsc.type = 'sawtooth';
      lampOsc.frequency.value = 100;
      var lampBP = ctx.createBiquadFilter();
      lampBP.type = 'bandpass';
      lampBP.frequency.value = 215;
      lampBP.Q.value = 4.2;
      var lampGain = ctx.createGain();
      lampGain.gain.value = 0.0001;
      lampOsc.connect(lampBP);
      lampBP.connect(lampGain);
      lampGain.connect(this.master);
      lampOsc.start();

      // 5. Layer A: Hilltop Rain on Tin Roof (pink noise)
      var rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.pinkBuffer;
      rainSrc.loop = true;
      var rainLP = ctx.createBiquadFilter();
      rainLP.type = 'lowpass';
      rainLP.frequency.value = 960;
      var rainHP = ctx.createBiquadFilter();
      rainHP.type = 'highpass';
      rainHP.frequency.value = 220;
      var rainGain = ctx.createGain();
      rainGain.gain.value = 0.0001;
      rainSrc.connect(rainLP);
      rainLP.connect(rainHP);
      rainHP.connect(rainGain);
      rainGain.connect(this.master);
      rainSrc.start();

      // 6. Layer B: Hilltop Tower Wind Howl (resonant modulated bandpass)
      var windSrc = ctx.createBufferSource();
      windSrc.buffer = this.pinkBuffer;
      windSrc.loop = true;
      var windBP = ctx.createBiquadFilter();
      windBP.type = 'bandpass';
      windBP.frequency.value = 280;
      windBP.Q.value = 3.8;
      var windLfo = ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.value = 0.14;
      var windLfoG = ctx.createGain();
      windLfoG.gain.value = 95;
      windLfo.connect(windLfoG);
      windLfoG.connect(windBP.frequency);
      var windGain = ctx.createGain();
      windGain.gain.value = 0.0001;
      windSrc.connect(windBP);
      windBP.connect(windGain);
      windGain.connect(this.master);
      windSrc.start();
      windLfo.start();

      // 7. Layer C: Indonesian Night Crickets (soft distant pulse)
      var cricketOsc = ctx.createOscillator();
      cricketOsc.type = 'sine';
      cricketOsc.frequency.value = 4280;
      var cricketChirp = ctx.createOscillator();
      cricketChirp.type = 'triangle';
      cricketChirp.frequency.value = 14.5;
      var chirpDepth = ctx.createGain();
      chirpDepth.gain.value = 0.45;
      var cricketAM = ctx.createGain();
      cricketAM.gain.value = 0.5;
      var cricketMaster = ctx.createGain();
      cricketMaster.gain.value = 0.0001;
      cricketChirp.connect(chirpDepth);
      chirpDepth.connect(cricketAM.gain);
      cricketOsc.connect(cricketAM);
      cricketAM.connect(cricketMaster);
      cricketMaster.connect(this.master);
      cricketOsc.start();
      cricketChirp.start();

      // 8. Sub-Bass Dread Bed (41Hz + 43.3Hz acoustic room pressure)
      var sub1 = ctx.createOscillator();
      sub1.type = 'sine';
      sub1.frequency.value = 41;
      var sub2 = ctx.createOscillator();
      sub2.type = 'sine';
      sub2.frequency.value = 43.3;
      var subGain = ctx.createGain();
      subGain.gain.value = 0.0001;
      sub1.connect(subGain);
      sub2.connect(subGain);
      subGain.connect(this.master);
      sub1.start();
      sub2.start();

      this.nodes = {
        staticBP: staticBP,
        staticGain: staticGain,
        whistleOsc: whistleOsc,
        whistleGain: whistleGain,
        humGain: humGain,
        lampGain: lampGain,
        rainGain: rainGain,
        windGain: windGain,
        cricketMaster: cricketMaster,
        subGain: subGain
      };
    }

    updateRadioState(state) {
      if (!this.initialized || !this.ctx || this.paused) return;
      var now = this.ctx.currentTime;
      var n = this.nodes;

      if (!state.active) {
        n.staticGain.gain.setTargetAtTime(0.0001, now, 0.14);
        n.whistleGain.gain.setTargetAtTime(0.0001, now, 0.12);
        n.humGain.gain.setTargetAtTime(0.0001, now, 0.14);
        n.lampGain.gain.setTargetAtTime(0.0001, now, 0.10);
        n.rainGain.gain.setTargetAtTime(0.0001, now, 0.18);
        n.windGain.gain.setTargetAtTime(0.0001, now, 0.18);
        n.cricketMaster.gain.setTargetAtTime(0.0001, now, 0.14);
        n.subGain.gain.setTargetAtTime(0.0001, now, 0.18);
        if (this.proAudio) this.proAudio.setInfrasound(0);
        return;
      }

      var err = Math.max(0, state.tuningError || 0);
      var hijack = Math.max(0, Math.min(1, state.hijackLevel || 0));
      var forbidden = Math.max(0, Math.min(1, state.forbiddenLevel || 0));
      var tension = Math.max(0, Math.min(1, state.tension || 0));
      var lightOn = !!state.lightOn;
      var spotOn = !!state.spotOn;
      var silenceCut = !!state.silenceCut;

      // Static clears cleanly when locked (<0.38 MHz)
      var staticAmt = err < 0.38
        ? 0.008 + hijack * 0.055 + forbidden * 0.048
        : Math.min(0.18, 0.026 + err * 0.036 + hijack * 0.05);
      n.staticGain.gain.setTargetAtTime(staticAmt, now, 0.06);
      n.staticBP.frequency.setTargetAtTime(
        (hijack > 0.2 || forbidden > 0.2) ? 1150 : 1850 + Math.min(err * 210, 820),
        now, 0.08
      );

      // Heterodyne whistle peaks on station shoulders
      var whistleAmt = 0.0001;
      if (err >= 0.24 && err <= 1.9) {
        var bell = Math.sin(((err - 0.24) / 1.66) * Math.PI);
        whistleAmt = bell * 0.022;
      }
      if (forbidden > 0.25) {
        whistleAmt = Math.max(whistleAmt, 0.016 * forbidden);
      }
      var whistleFreq = Math.max(240, Math.min(2400, 320 + err * 920 + hijack * 160 - forbidden * 120));
      n.whistleOsc.frequency.setTargetAtTime(whistleFreq, now, 0.04);
      n.whistleGain.gain.setTargetAtTime(whistleAmt, now, 0.05);

      // Warm vacuum-tube transformer hum
      n.humGain.gain.setTargetAtTime(err < 0.65 ? 0.046 : 0.018, now, 0.12);

      // Studio light + floodlight ballast buzz
      var ballast = (lightOn ? 0.011 : 0.0001) + (spotOn ? 0.016 : 0);
      n.lampGain.gain.setTargetAtTime(ballast, now, 0.05);

      // Hilltop Storm + Night Crickets — DEAD VACUUM SILENCE before glass encounters!
      if (silenceCut) {
        n.rainGain.gain.setTargetAtTime(0.004, now, 0.14);
        n.windGain.gain.setTargetAtTime(0.006, now, 0.16);
        n.cricketMaster.gain.setTargetAtTime(0.0001, now, 0.10);
      } else {
        n.rainGain.gain.setTargetAtTime(0.052, now, 0.35);
        n.windGain.gain.setTargetAtTime(0.042 + tension * 0.028, now, 0.35);
        n.cricketMaster.gain.setTargetAtTime(0.0085 * (1 - hijack * 0.6), now, 0.25);
      }

      // Sub-bass room dread
      var subLevel = 0.010 + Math.max(tension, hijack * 0.8, forbidden * 0.7) * 0.105;
      n.subGain.gain.setTargetAtTime(subLevel, now, 0.18);

      if (this.proAudio) {
        this.proAudio.setInfrasound(Math.max(tension, hijack * 0.72, forbidden * 0.65));
      }
    }

    // ==================== PHYSICALLY MODELED FOLEY ====================

    playDialTick() {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      if (now - this.lastDialTickTime < 0.032) return;
      this.lastDialTickTime = now;

      // Soft mechanical detent tick (short filtered impulse, no harsh beep)
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 3.2;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 0.018);
    }

    playSwitchClick(isOn) {
      if (!this.initialized || !this.ctx || this.muted) return;
      if (this.proAudio) this.proAudio.playFoley('radio', 0.2);
      var now = this.ctx.currentTime;

      // Mechanical Bakelite toggle clack
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isOn ? 1520 : 940;
      bp.Q.value = 2.6;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 0.048);

      // Chassis relay thump
      var osc = this.ctx.createOscillator();
      var og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isOn ? 210 : 148, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.048);
      og.gain.setValueAtTime(0.14, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playThunder() {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      if (this.proAudio) this.proAudio.playFoley('petir', 0.31, 0.94);
      var now = this.ctx.currentTime;
      var src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuffer;
      var lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(190, now);
      lp.frequency.exponentialRampToValueAtTime(54, now + 2.2);
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.85);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.35);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 2.4);
    }

    playTokek() {
      // Distant Indonesian tokek gecko call outside hilltop tower
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var pan = this._makePanner(Math.random() < 0.5 ? -0.7 : 0.7);
      pan.connect(this.master);

      // "to... kek!" two-syllable resonant croak
      var hits = [
        { t: 0.0, f0: 520, f1: 390, d: 0.11, v: 0.028 },
        { t: 0.22, f0: 660, f1: 420, d: 0.18, v: 0.036 }
      ];
      hits.forEach(function (h) {
        var st = now + h.t;
        var osc = this.ctx.createOscillator();
        var bp = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(h.f0, st);
        osc.frequency.exponentialRampToValueAtTime(h.f1, st + h.d);
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 4.5;
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(h.v, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, st + h.d);
        osc.connect(bp);
        bp.connect(g);
        g.connect(pan);
        osc.start(st);
        osc.stop(st + h.d + 0.02);
      }, this);
    }

    playPhoneRing() {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      // Retro studio telephone twin mechanical bell trills
      var bursts = [0, 0.44];
      bursts.forEach(function (offset) {
        var start = now + offset;
        var dur = 0.30;
        var o1 = this.ctx.createOscillator();
        var o2 = this.ctx.createOscillator();
        var lfo = this.ctx.createOscillator();
        var lfoG = this.ctx.createGain();
        var bp = this.ctx.createBiquadFilter();
        var env = this.ctx.createGain();

        o1.type = 'triangle';
        o2.type = 'sine';
        o1.frequency.value = 435;
        o2.frequency.value = 512;
        lfo.type = 'sine';
        lfo.frequency.value = 21;
        lfoG.gain.value = 0.055;

        bp.type = 'bandpass';
        bp.frequency.value = 920;
        bp.Q.value = 1.6;

        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.095, start + 0.02);
        env.gain.setValueAtTime(0.095, start + dur - 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        lfo.connect(lfoG);
        lfoG.connect(env.gain);
        o1.connect(bp);
        o2.connect(bp);
        bp.connect(env);
        env.connect(this.master);

        o1.start(start); o2.start(start); lfo.start(start);
        o1.stop(start + dur + 0.02); o2.stop(start + dur + 0.02); lfo.stop(start + dur + 0.02);
      }, this);
    }

    playCallerVoiceBlip(isGhost) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;

      // Telephone 300-2800Hz dual-formant voice cadence
      var osc = this.ctx.createOscillator();
      var f1 = this.ctx.createBiquadFilter();
      var f2 = this.ctx.createBiquadFilter();
      var g = this.ctx.createGain();

      osc.type = isGhost ? 'sawtooth' : 'triangle';
      var base = isGhost ? (158 + Math.random() * 115) : (128 + Math.random() * 88);
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.linearRampToValueAtTime(base * (isGhost ? 0.84 : 1.07), now + 0.068);

      f1.type = 'bandpass';
      f1.frequency.value = isGhost ? 740 : 620;
      f1.Q.value = isGhost ? 4.4 : 2.2;

      f2.type = 'bandpass';
      f2.frequency.value = isGhost ? 1980 : 1480;
      f2.Q.value = 3.2;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(isGhost ? 0.038 : 0.028, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(f1);
      osc.connect(f2);
      f1.connect(g);
      f2.connect(g);
      g.connect(this.master);

      osc.start(now);
      osc.stop(now + 0.08);

      // Subtle backwards pelog shimmer bleed on ghost lines
      if (isGhost && Math.random() < 0.22) {
        var go = this.ctx.createOscillator();
        var gg = this.ctx.createGain();
        go.type = 'sine';
        go.frequency.value = PELOG_NOTES[Math.floor(Math.random() * PELOG_NOTES.length)] * 2;
        gg.gain.setValueAtTime(0.0001, now);
        gg.gain.linearRampToValueAtTime(0.016, now + 0.22);
        gg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        go.connect(gg);
        gg.connect(this.master);
        go.start(now);
        go.stop(now + 0.28);
      }
    }

    playNumbersStationPulse() {
      // Haunting backwards-envelope Javanese numbers-station formant transmission (99.9 FM)
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var dur = 0.55;

      var src = this.ctx.createOscillator();
      src.type = 'sawtooth';
      var f0 = 132 + Math.random() * 44;
      src.frequency.setValueAtTime(f0 * 0.92, now);
      src.frequency.linearRampToValueAtTime(f0 * 1.05, now + dur * 0.82);

      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 980 + Math.random() * 520;
      bp.Q.value = 6.5;

      // Reversed envelope (swells slowly then cuts abruptly like backwards tape!)
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.055, now + dur * 0.86);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + dur + 0.02);
    }

    playHijackNote(stepIndex, intensity) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var vol = Math.max(0.04, Math.min(0.22, (intensity || 0.7) * 0.18));

      var noteIdx = PELOG_MELODY[stepIndex % PELOG_MELODY.length];
      var freq = PELOG_NOTES[noteIdx];

      // FM Metallic Gamelan Strike
      var carrier = this.ctx.createOscillator();
      var mod = this.ctx.createOscillator();
      var modGain = this.ctx.createGain();
      var outGain = this.ctx.createGain();

      carrier.type = 'sine';
      mod.type = 'sine';
      carrier.frequency.setValueAtTime(freq, now);
      mod.frequency.setValueAtTime(freq * 2.76, now);

      modGain.gain.setValueAtTime(freq * 1.35, now);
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

      // Haunting sinden glide every 3rd beat
      if (stepIndex % 3 === 0) {
        var sinden = this.ctx.createOscillator();
        var vib = this.ctx.createOscillator();
        var vibGain = this.ctx.createGain();
        var bp = this.ctx.createBiquadFilter();
        var sg = this.ctx.createGain();

        sinden.type = 'sine';
        var sFreq = freq * 1.98;
        sinden.frequency.setValueAtTime(sFreq * 0.94, now);
        sinden.frequency.exponentialRampToValueAtTime(sFreq, now + 0.26);
        sinden.frequency.exponentialRampToValueAtTime(sFreq * 0.96, now + 0.95);

        vib.frequency.value = 5.4;
        vibGain.gain.value = 10;
        vib.connect(vibGain);
        vibGain.connect(sinden.frequency);

        bp.type = 'bandpass';
        bp.frequency.value = 1080;
        bp.Q.value = 3.2;

        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(vol * 0.50, now + 0.22);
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
      if (this.proAudio) this.proAudio.playFoley('kunci', 0.18);
      var now = this.ctx.currentTime;

      // High-voltage tube capacitor discharge thump + filtered static flush
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.42);
      var lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, now);
      lp.frequency.exponentialRampToValueAtTime(180, now + 0.42);
      g.gain.setValueAtTime(0.20, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.46);

      var noise = this.ctx.createBufferSource();
      noise.buffer = this.pinkBuffer;
      var ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.22, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      noise.connect(ng);
      ng.connect(this.master);
      noise.start(now);
      noise.stop(now + 0.30);
    }

    playWindowKnock(side, intensity) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var panVal = side === 'left' ? -0.84 : (side === 'right' ? 0.84 : 0);
      var gainScale = Math.max(0.45, Math.min(1.1, intensity || 0.85));

      var panner = this._makePanner(panVal);
      panner.connect(this.master);

      // Dual-cavity thick acoustic glass thud + high pane rattle
      var hits = [0, 0.24, 0.50];
      hits.forEach(function (offset, idx) {
        var t = now + offset;
        var amp = (idx === 1 ? 0.78 : 1.0) * gainScale;

        var osc = this.ctx.createOscillator();
        var og = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(132, t);
        osc.frequency.exponentialRampToValueAtTime(44, t + 0.095);
        og.gain.setValueAtTime(0.40 * amp, t);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        osc.connect(og);
        og.connect(panner);
        osc.start(t);
        osc.stop(t + 0.14);

        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1280;
        bp.Q.value = 5.2;
        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.24 * amp, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(panner);
        src.start(t);
        src.stop(t + 0.065);
      }, this);
    }

    playGlassScratch(side) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var panVal = side === 'left' ? -0.78 : (side === 'right' ? 0.78 : 0);
      if (this.proAudio) this.proAudio.playFoley('kaca', 0.11, panVal, 0.88);
      var panner = this._makePanner(panVal);
      panner.connect(this.master);

      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2850, now);
      bp.frequency.linearRampToValueAtTime(1680, now + 0.56);
      bp.Q.value = 15;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.15, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      src.connect(bp);
      bp.connect(g);
      g.connect(panner);
      src.start(now);
      src.stop(now + 0.64);
    }

    playFootstepsRecede(side) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var panVal = side === 'left' ? -0.72 : (side === 'right' ? 0.72 : 0);
      var panner = this._makePanner(panVal);
      panner.connect(this.master);

      for (var i = 0; i < 4; i++) {
        var t = now + i * 0.44;
        var vol = 0.17 * (1 - i * 0.21);
        var src = this.ctx.createBufferSource();
        src.buffer = this.pinkBuffer;
        var lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        src.connect(lp);
        lp.connect(g);
        g.connect(panner);
        src.start(t);
        src.stop(t + 0.19);
      }
    }

    playHeartbeat(intensity) {
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var vol = Math.max(0.08, Math.min(0.30, (intensity || 0.6) * 0.28));

      [0, 0.21].forEach(function (offset, idx) {
        var t = now + offset;
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 62 : 52, t);
        osc.frequency.exponentialRampToValueAtTime(29, t + 0.13);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * (idx === 0 ? 1 : 0.72), t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.18);
      }, this);
    }

    playConfirmChime() {
      // Warm low-key studio tube relay confirmation (no harsh electronic beep)
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var freqs = [330, 440];
      freqs.forEach(function (f, i) {
        var t = now + i * 0.075;
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.24);
      }, this);
    }

    playRelayWarning() {
      // Subtle acoustic relay double-click + low transformer dip (ZERO electronic square beeps!)
      if (!this.initialized || !this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      [0, 0.16].forEach(function (offset) {
        var t = now + offset;
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1120;
        bp.Q.value = 4.0;
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(t);
        src.stop(t + 0.05);
      }, this);
    }

    playDreadBeat() {
      // 0.35s vacuum silence drop + sub-bass chest thump right before jumpscare erupts!
      if (!this.initialized || !this.ctx || this.muted) return;
      var now = this.ctx.currentTime;
      if (this.proAudio) this.proAudio.triggerVacuumSilence(0.42);
      this.updateRadioState({ active: false });

      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(68, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 0.32);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(g);
      g.connect(window.AntologiMix.impactBus(this.master));
      osc.start(now);
      osc.stop(now + 0.36);
    }

    playStinger(kind) {
      if (!this.initialized || !this.ctx || this.muted) return;
      var now = this.ctx.currentTime;

      if (kind === 'whisper') {
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1550, now);
        bp.frequency.exponentialRampToValueAtTime(720, now + 0.72);
        bp.Q.value = 6.2;
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.17, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(now);
        src.stop(now + 0.80);
        return;
      }

      // Acoustic glass shatter + dissonant horror chord on death / ghost breach
      if (kind === 'death') {
        var shSrc = this.ctx.createBufferSource();
        shSrc.buffer = this.noiseBuffer;
        var shHP = this.ctx.createBiquadFilter();
        shHP.type = 'highpass';
        shHP.frequency.value = 1800;
        var shG = this.ctx.createGain();
        shG.gain.setValueAtTime(0.28, now);
        shG.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        shSrc.connect(shHP);
        shHP.connect(shG);
        shG.connect(window.AntologiMix.impactBus(this.master));
        shSrc.start(now);
        shSrc.stop(now + 0.58);
      }

      var freqs = kind === 'death' ? [98, 104, 220, 466, 618] : [182, 193, 368, 518];
      var dur = kind === 'death' ? 1.25 : 0.72;
      freqs.forEach(function (f) {
        var osc = this.ctx.createOscillator();
        var lp = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();
        osc.type = kind === 'death' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.90, now + dur);
        lp.type = 'lowpass';
        lp.frequency.value = 1900;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(kind === 'death' ? 0.095 : 0.075, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(window.AntologiMix.impactBus(this.master));
        osc.start(now);
        osc.stop(now + dur + 0.04);
      }, this);
    }

    playDawnChime() {
      if (!this.initialized || !this.ctx || this.muted) return;
      var now = this.ctx.currentTime;

      var notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach(function (freq, i) {
        var t = now + i * 0.25;
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.09, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 1.4);
      }, this);

      // Distant Javanese rooster crow contour
      var rt = now + 1.15;
      var rOsc = this.ctx.createOscillator();
      var rBP = this.ctx.createBiquadFilter();
      var rG = this.ctx.createGain();
      rOsc.type = 'sawtooth';
      rOsc.frequency.setValueAtTime(610, rt);
      rOsc.frequency.linearRampToValueAtTime(880, rt + 0.13);
      rOsc.frequency.linearRampToValueAtTime(750, rt + 0.24);
      rOsc.frequency.linearRampToValueAtTime(1020, rt + 0.44);
      rOsc.frequency.exponentialRampToValueAtTime(620, rt + 1.08);
      rBP.type = 'bandpass';
      rBP.frequency.value = 1480;
      rBP.Q.value = 3.4;
      rG.gain.setValueAtTime(0.0001, rt);
      rG.gain.linearRampToValueAtTime(0.052, rt + 0.08);
      rG.gain.setValueAtTime(0.048, rt + 0.70);
      rG.gain.exponentialRampToValueAtTime(0.0001, rt + 1.10);
      rOsc.connect(rBP);
      rBP.connect(rG);
      rG.connect(this.master);
      rOsc.start(rt);
      rOsc.stop(rt + 1.14);
    }

    vibrate(pattern, shakeStrength) {
      if (canVibrate()) {
        try {
          window.NightPulse?.(pattern);
        } catch (e) {}
      }
      if (this.shakeCallback && shakeStrength) {
        this.shakeCallback(shakeStrength);
      }
    }
  }

  global.RadioAudio = new RadioAudioEngine();
})(window);
