/* ============================================================================
   HP HILANG: KAMAR NO. 7 — Artisanal 3D Binaural Foley & Found-Phone Audio
   - Zero cheap electronic beeps: tactile membrane clicks, real 145Hz buzz motor
   - 3-layer Indonesian kosan night: muffled tin-roof rain, gutter drips,
     crickets, distant alley tokek ("to... kek!")
   - Spatial HRTF 3D + synthetic room reverb + 3-formant vocal horror via
     HorrorAudioPro('kosan') + vacuum silence dread-beat (0.35s pre-scare)
   - Physical foley: dual-cavity wood knocks, door claw scratches, rusty iron
     padlock click, mechanical camera shutter + xenon flash capacitor whine,
     corrupted voice-note tape hiss & muffled room bleed
   ============================================================================ */
(function (global) {
  'use strict';

  var PELOG_HZ = [261.6, 287.0, 315.5, 408.0, 442.5, 520.0, 568.0];
  var MUTE_KEY = 'hp_hilang_k07_muted';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  class FoundPhoneAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.envBus = null;
      this.noiseBuf = null;
      this.brownBuf = null;
      this.muted = false;
      this.paused = false;
      try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (_) {}
      this.started = false;
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.droneGain = null;
      this.rainGainA = null;
      this.rainGainB = null;
      this.tapeGain = null;
      this.tension = 0.1;
      this.cricketsOn = true;
      this.silenceUntil = 0;
      this.cricketTimer = null;
      this.dripTimer = null;
      this.tokekTimer = null;
      this.heartTimer = null;
      this.ringTimer = null;
      this.voiceLevel = 0;
      this.pro = null;
    }

    attachPro(proEngine) {
      this.pro = proEngine || null;
      if (this.pro) {
        this.pro.setMuted(this.muted);
        if (this.ctx) this.pro.ensure(this.ctx, this.envBus || this.master);
      }
    }

    init() {
      if (this.started && this.ctx) {
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (_) {}
        }
        if (this.pro) {
          this.pro.ensure(this.ctx, this.envBus || this.master);
          this.pro.setMuted(this.muted);
        }
        return;
      }
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;

      this.ctx = new AC();
      var comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -11;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;
      comp.connect(window.WarungIndieSDK?.output?.(this.ctx) || this.ctx.destination);

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0.0001 : 0.88;
      this.master.connect(comp);

      this.envBus = this.ctx.createGain();
      this.envBus.gain.value = 1.0;
      this.envBus.connect(this.master);

      this._buildNoiseBuffers();
      this._startAmbience();
      this._scheduleCricket();
      this._scheduleDrip();
      this._scheduleTokek();
      this._scheduleHeartbeat();

      if (this.pro) {
        this.pro.ensure(this.ctx, this.envBus);
        this.pro.setMuted(this.muted);
      }
      this.started = true;
    }

    _buildNoiseBuffers() {
      var rate = this.ctx.sampleRate;
      var len = Math.floor(rate * 3.0);
      this.noiseBuf = this.ctx.createBuffer(1, len, rate);
      this.brownBuf = this.ctx.createBuffer(1, len, rate);
      var w = this.noiseBuf.getChannelData(0);
      var b = this.brownBuf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var r = Math.random() * 2 - 1;
        w[i] = r;
        last = (last + 0.026 * r) / 1.026;
        b[i] = clamp(last * 3.3, -1, 1);
      }
    }

    _makeSpatial(panVal, zDepth) {
      var x = clamp(panVal || 0, -1.4, 1.4);
      if (this.pro && typeof this.pro.createSpatialNode === 'function') {
        return this.pro.createSpatialNode(x, 0, zDepth !== undefined ? zDepth : -0.45, true);
      }
      if (typeof this.ctx.createStereoPanner === 'function') {
        var p = this.ctx.createStereoPanner();
        p.pan.value = clamp(x, -1, 1);
        p.connect(this.envBus);
        return p;
      }
      return this.envBus;
    }

    _startAmbience() {
      // Deep damp room resonance drone
      var droneLP = this.ctx.createBiquadFilter();
      droneLP.type = 'lowpass';
      droneLP.frequency.value = 108;
      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.036;

      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sine';
      this.droneOsc1.frequency.value = 41.5;

      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.value = 43.8;

      this.droneOsc1.connect(droneLP);
      this.droneOsc2.connect(droneLP);
      droneLP.connect(this.droneGain);
      this.droneGain.connect(this.envBus);
      this.droneOsc1.start();
      this.droneOsc2.start();

      // Layer 1: Muffled rain on kosan tin roof (brown noise lowpassed)
      var rainA = this.ctx.createBufferSource();
      rainA.buffer = this.brownBuf;
      rainA.loop = true;
      var lpA = this.ctx.createBiquadFilter();
      lpA.type = 'lowpass';
      lpA.frequency.value = 390;
      this.rainGainA = this.ctx.createGain();
      this.rainGainA.gain.value = 0.095;
      rainA.connect(lpA);
      lpA.connect(this.rainGainA);
      this.rainGainA.connect(this.envBus);
      rainA.start();

      // Layer 2: Soft window rain patter (bandpassed white noise)
      var rainB = this.ctx.createBufferSource();
      rainB.buffer = this.noiseBuf;
      rainB.loop = true;
      var bpB = this.ctx.createBiquadFilter();
      bpB.type = 'bandpass';
      bpB.frequency.value = 1380;
      bpB.Q.value = 0.85;
      this.rainGainB = this.ctx.createGain();
      this.rainGainB.gain.value = 0.022;
      rainB.connect(bpB);
      bpB.connect(this.rainGainB);
      this.rainGainB.connect(this.envBus);
      rainB.start();

      // Continuous subtle voice-note tape hiss channel (muted unless playing)
      var tape = this.ctx.createBufferSource();
      tape.buffer = this.noiseBuf;
      tape.loop = true;
      var tapeBP = this.ctx.createBiquadFilter();
      tapeBP.type = 'bandpass';
      tapeBP.frequency.value = 2650;
      tapeBP.Q.value = 0.9;
      this.tapeGain = this.ctx.createGain();
      this.tapeGain.gain.value = 0.0001;
      tape.connect(tapeBP);
      tapeBP.connect(this.tapeGain);
      this.tapeGain.connect(this.master);
      tape.start();
    }

    setTapeHiss(active) {
      if (!this.ctx || !this.tapeGain) return;
      var now = this.ctx.currentTime;
      this.tapeGain.gain.setTargetAtTime(active ? 0.036 : 0.0001, now, 0.08);
    }

    setMuted(muted) {
      this.muted = !!muted;
      try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch (_) {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime((this.muted || this.paused) ? 0.0001 : 0.88, this.ctx.currentTime, 0.04);
      }
      if (this.pro) this.pro.setMuted(this.muted || this.paused);
      return this.muted;
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    setPaused(paused) {
      this.paused = !!paused;
      if (this.ctx) {
        if (this.paused) {
          if (this.master) this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
          try { if (this.ctx.state === 'running') this.ctx.suspend(); } catch (_) {}
        } else {
          try { if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (_) {}
          if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.88, this.ctx.currentTime, 0.04);
        }
      }
      if (this.pro) this.pro.setMuted(this.muted || this.paused);
      return this.paused;
    }

    resetForNewRun() {
      this.stopRingtone();
      this.setTapeHiss(false);
      this.silenceUntil = 0;
      this.voiceLevel = 0;
      if (this.ctx && this.envBus) {
        var now = this.ctx.currentTime;
        this.envBus.gain.cancelScheduledValues(now);
        this.envBus.gain.setTargetAtTime(1.0, now, 0.05);
      }
      this.setCrickets(true);
      this.setTension(0.1);
    }

    setTension(val) {
      this.tension = clamp(val, 0, 1);
      if (!this.ctx || !this.droneGain) return;
      var now = this.ctx.currentTime;
      this.droneGain.gain.setTargetAtTime(0.032 + this.tension * 0.14, now, 0.35);
      this._updateRainLevel();
    }

    _updateRainLevel() {
      if (!this.ctx || !this.rainGainA || !this.rainGainB) return;
      var now = this.ctx.currentTime;
      if (now < this.silenceUntil) return;
      var a = this.cricketsOn ? 0.095 : 0.018;
      var b = this.cricketsOn ? 0.022 : 0.004;
      this.rainGainA.gain.setTargetAtTime(a, now, 0.22);
      this.rainGainB.gain.setTargetAtTime(b, now, 0.22);
    }

    setCrickets(enabled) {
      if (this.pro && this.pro.mix) this.pro.mix.quiet(!enabled);
      this.cricketsOn = !!enabled;
      this._updateRainLevel();
    }

    triggerVacuumSilence(durationSec) {
      if (!this.ctx) return;
      var dur = durationSec || 1.1;
      var now = this.ctx.currentTime;
      this.silenceUntil = now + dur;
      if (this.envBus) {
        this.envBus.gain.cancelScheduledValues(now);
        this.envBus.gain.setTargetAtTime(0.0001, now, 0.025);
        this.envBus.gain.setTargetAtTime(1.0, now + dur, 0.45);
      }
      if (this.pro && typeof this.pro.triggerVacuumSilence === 'function') {
        this.pro.triggerVacuumSilence(dur, []);
      }
    }

    _scheduleCricket() {
      clearTimeout(this.cricketTimer);
      var nextMs = 1500 + Math.random() * 2200;
      this.cricketTimer = setTimeout(() => {
        if (this.ctx && this.ctx.state === 'running' && this.cricketsOn && !this.muted && !this.paused && this.ctx.currentTime > this.silenceUntil) {
          this._playCricketChirp();
        }
        this._scheduleCricket();
      }, nextMs);
    }

    _playCricketChirp() {
      var now = this.ctx.currentTime;
      var pulses = 3 + Math.floor(Math.random() * 3);
      var dest = this._makeSpatial(-0.9 + Math.random() * 0.6, -1.1);
      for (var i = 0; i < pulses; i++) {
        var t = now + i * 0.062;
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(4180 + Math.random() * 140, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.011, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.05);
      }
    }

    _scheduleDrip() {
      clearTimeout(this.dripTimer);
      this.dripTimer = setTimeout(() => {
        if (this.ctx && this.ctx.state === 'running' && this.cricketsOn && !this.muted && !this.paused && this.ctx.currentTime > this.silenceUntil) {
          this._playGutterDrip();
        }
        this._scheduleDrip();
      }, 2200 + Math.random() * 3400);
    }

    _playGutterDrip() {
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(-0.85, -0.8);
      var o = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      var f = 920 + Math.random() * 420;
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.68, now + 0.03);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.044);
      o.connect(g);
      g.connect(dest);
      o.start(now);
      o.stop(now + 0.05);
    }

    _scheduleTokek() {
      clearTimeout(this.tokekTimer);
      this.tokekTimer = setTimeout(() => {
        if (this.ctx && this.ctx.state === 'running' && this.cricketsOn && !this.muted && !this.paused && this.ctx.currentTime > this.silenceUntil && Math.random() < 0.55) {
          this.playDistantTokek();
        }
        this._scheduleTokek();
      }, 18000 + Math.random() * 24000);
    }

    playDistantTokek() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(-1.05, -1.5);
      var calls = 2 + Math.floor(Math.random() * 2);
      for (var i = 0; i < calls; i++) {
        var t0 = now + i * 0.92;
        var o1 = this.ctx.createOscillator();
        var bp1 = this.ctx.createBiquadFilter();
        var g1 = this.ctx.createGain();
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(215, t0);
        o1.frequency.exponentialRampToValueAtTime(160, t0 + 0.12);
        bp1.type = 'bandpass'; bp1.frequency.value = 540; bp1.Q.value = 4.5;
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(0.024, t0 + 0.02);
        g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        o1.connect(bp1); bp1.connect(g1); g1.connect(dest);
        o1.start(t0); o1.stop(t0 + 0.16);

        var t1 = t0 + 0.17;
        var o2 = this.ctx.createOscillator();
        var bp2 = this.ctx.createBiquadFilter();
        var g2 = this.ctx.createGain();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(335, t1);
        o2.frequency.exponentialRampToValueAtTime(255, t1 + 0.24);
        bp2.type = 'bandpass'; bp2.frequency.value = 1120; bp2.Q.value = 5.0;
        g2.gain.setValueAtTime(0.0001, t1);
        g2.gain.linearRampToValueAtTime(0.032, t1 + 0.015);
        g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.26);
        o2.connect(bp2); bp2.connect(g2); g2.connect(dest);
        o2.start(t1); o2.stop(t1 + 0.28);
      }
    }

    _scheduleHeartbeat() {
      clearTimeout(this.heartTimer);
      var interval = Math.max(430, 1240 - this.tension * 760);
      this.heartTimer = setTimeout(() => {
        if (this.ctx && this.ctx.state === 'running' && this.tension > 0.28 && !this.muted && !this.paused) {
          this.playHeartbeat(0.07 + this.tension * 0.24);
        }
        this._scheduleHeartbeat();
      }, interval);
    }

    playHeartbeat(vol) {
      if (!this.ctx) return;
      var v = vol !== undefined ? vol : 0.22;
      var now = this.ctx.currentTime;
      var beat = (offset, freq, amp) => {
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(27, now + offset + 0.14);
        g.gain.setValueAtTime(0.0008, now + offset);
        g.gain.linearRampToValueAtTime(amp, now + offset + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0006, now + offset + 0.17);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.19);
      };
      beat(0, 64, v);
      beat(0.18, 52, v * 0.7);
    }

    // Tactile glass / Android screen haptic tap (no arcade beep!)
    playClick(tone) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = tone ? clamp(tone * 2.2, 900, 2600) : 1450;
      bp.Q.value = 3.2;
      var ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.055, now);
      ng.gain.exponentialRampToValueAtTime(0.0005, now + 0.016);
      ns.connect(bp); bp.connect(ng); ng.connect(this.master);
      ns.start(now); ns.stop(now + 0.02);

      var th = this.ctx.createOscillator();
      var tg = this.ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(160, now);
      th.frequency.exponentialRampToValueAtTime(75, now + 0.022);
      tg.gain.setValueAtTime(0.045, now);
      tg.gain.exponentialRampToValueAtTime(0.0005, now + 0.024);
      th.connect(tg); tg.connect(this.master);
      th.start(now); th.stop(now + 0.028);
    }

    playPinKey(digit) {
      this.playClick(460 + (Number(digit) || 0) * 35);
    }

    playError() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      // Double muted haptic error buzz
      for (var i = 0; i < 2; i++) {
        var t = now + i * 0.11;
        var osc = this.ctx.createOscillator();
        var lp = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(145 - i * 18, t);
        lp.type = 'lowpass'; lp.frequency.value = 340;
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);
        osc.connect(lp); lp.connect(g); g.connect(this.master);
        osc.start(t); osc.stop(t + 0.095);
      }
    }

    // Mechanical lock / unlock subtle acoustic latch
    playUnlock() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var clicks = [0, 0.065];
      clicks.forEach((off, idx) => {
        var t = now + off;
        var ns = this.ctx.createBufferSource();
        ns.buffer = this.noiseBuf;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = idx === 0 ? 1800 : 2800;
        bp.Q.value = 4.5;
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.032);
        ns.connect(bp); bp.connect(g); g.connect(this.master);
        ns.start(t); ns.stop(t + 0.04);
      });
    }

    // Padlock heavy brass shackle release + chain clink
    playPadlockOpen() {
      if (!this.ctx) return;
      if (this.pro) this.pro.playFoley('kunci', 0.31);
      var now = this.ctx.currentTime;
      [0, 0.08, 0.19, 0.31].forEach((off, idx) => {
        var t = now + off;
        var ns = this.ctx.createBufferSource();
        ns.buffer = this.noiseBuf;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = idx === 0 ? 1450 : 2900 + idx * 450;
        bp.Q.value = 7.5;
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(idx === 0 ? 0.28 : 0.16, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.065);
        ns.connect(bp); bp.connect(g); g.connect(this.master);
        ns.start(t); ns.stop(t + 0.08);
      });
    }

    // Soft glass wiping friction foley
    playWipeRustle() {
      if (!this.ctx || this.muted) return;
      if (this.pro) this.pro.playFoley('kain', 0.07, 0, 1.35);
      var now = this.ctx.currentTime;
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150 + Math.random() * 450;
      bp.Q.value = 2.0;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.09);
      ns.connect(bp); bp.connect(g); g.connect(this.master);
      ns.start(now); ns.stop(now + 0.1);
    }

    // Realistic muted WA notification pop (or warped pitch-droop when creepy)
    playNotif(distorted) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var notes = distorted ? [580, 415] : [660, 880];
      notes.forEach((hz, i) => {
        var t = now + i * 0.085;
        var osc = this.ctx.createOscillator();
        var lp = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();
        osc.type = distorted ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, t);
        if (distorted) {
          osc.frequency.exponentialRampToValueAtTime(hz * 0.74, t + 0.26);
        }
        lp.type = 'lowpass';
        lp.frequency.value = distorted ? 950 : 1800;
        g.gain.setValueAtTime(distorted ? 0.09 : 0.065, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + (distorted ? 0.28 : 0.16));
        osc.connect(lp); lp.connect(g); g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.3);
      });
      if (distorted) this.playPhoneBuzz('single');
    }

    // Muffled dark Android marimba ringtone drooping flat
    startRingtone() {
      this.stopRingtone();
      var playPhrase = () => {
        if (!this.ctx || this.paused) return;
        if (this.muted) return;
        var now = this.ctx.currentTime;
        var seq = [523.25, 493.88, 440.0, 392.0, 440.0, 349.23];
        seq.forEach((hz, i) => {
          var t = now + i * 0.175;
          var osc = this.ctx.createOscillator();
          var lp = this.ctx.createBiquadFilter();
          var g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(hz, t);
          osc.frequency.linearRampToValueAtTime(hz * 0.965, t + 0.15);
          lp.type = 'lowpass'; lp.frequency.value = 1200;
          g.gain.setValueAtTime(0.095, t);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
          osc.connect(lp); lp.connect(g); g.connect(this.master);
          osc.start(t);
          osc.stop(t + 0.17);
        });
        this.playPhoneBuzz('call');
      };
      playPhrase();
      this.ringTimer = setInterval(playPhrase, 2250);
    }

    stopRingtone() {
      if (this.ringTimer) {
        clearInterval(this.ringTimer);
        this.ringTimer = null;
      }
    }

    // Dual-cavity realistic hollow kosan wood door knocks
    playKnock(pan, count, gap) {
      if (!this.ctx) return;
      var n = count || 3;
      var gStep = gap || 0.30;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan || 0, -0.35);

      for (var i = 0; i < n; i++) {
        var t = now + i * gStep + Math.random() * 0.022;

        // Knuckle impact click
        var cSrc = this.ctx.createBufferSource();
        cSrc.buffer = this.noiseBuf;
        var cBP = this.ctx.createBiquadFilter();
        cBP.type = 'bandpass'; cBP.frequency.value = 1600 + Math.random() * 280; cBP.Q.value = 1.8;
        var cG = this.ctx.createGain();
        cG.gain.setValueAtTime(0.24, t);
        cG.gain.exponentialRampToValueAtTime(0.0005, t + 0.018);
        cSrc.connect(cBP); cBP.connect(cG); cG.connect(dest);
        cSrc.start(t); cSrc.stop(t + 0.026);

        // Dual hollow wood cavity resonances
        var bSrc = this.ctx.createBufferSource();
        bSrc.buffer = this.brownBuf;
        var bp1 = this.ctx.createBiquadFilter();
        bp1.type = 'bandpass'; bp1.frequency.value = 152 + i * 4; bp1.Q.value = 5.4;
        var bp2 = this.ctx.createBiquadFilter();
        bp2.type = 'bandpass'; bp2.frequency.value = 324; bp2.Q.value = 4.2;
        var bG = this.ctx.createGain();
        bG.gain.setValueAtTime(0.001, t);
        bG.gain.linearRampToValueAtTime(0.68, t + 0.006);
        bG.gain.exponentialRampToValueAtTime(0.0005, t + 0.13);
        bSrc.connect(bp1); bSrc.connect(bp2);
        bp1.connect(bG); bp2.connect(bG);
        bG.connect(dest);
        bSrc.start(t); bSrc.stop(t + 0.15);

        // Low wood thud
        var th = this.ctx.createOscillator();
        var thG = this.ctx.createGain();
        th.type = 'sine';
        th.frequency.setValueAtTime(122, t);
        th.frequency.exponentialRampToValueAtTime(52, t + 0.085);
        thG.gain.setValueAtTime(0.26, t);
        thG.gain.exponentialRampToValueAtTime(0.0005, t + 0.1);
        th.connect(thG); thG.connect(dest);
        th.start(t); th.stop(t + 0.12);
      }
      this.voiceLevel = 0.9;
    }

    playFootstep(pan, vol) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan || 0, -0.55);
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.brownBuf;
      var lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 310;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol || 0.24, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      ns.connect(lp); lp.connect(g); g.connect(dest);
      ns.start(now); ns.stop(now + 0.18);
      this.voiceLevel = Math.max(this.voiceLevel, 0.58);
    }

    playWhisper(pan, duration) {
      if (!this.ctx) return;
      var dur = duration || 1.15;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan || 0, 0.25);
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      ns.loop = true;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1350, now);
      bp.frequency.linearRampToValueAtTime(2180, now + dur * 0.45);
      bp.frequency.linearRampToValueAtTime(1020, now + dur);
      bp.Q.value = 5.8;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.15, now + dur * 0.24);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      ns.connect(bp); bp.connect(g); g.connect(dest);
      ns.start(now); ns.stop(now + dur + 0.05);
      this.voiceLevel = 0.76;
    }

    // Authentic inharmonic Javanese bronze Pelog gamelan strike (1 : 2.76 ombak)
    playPelog(noteIdx, pan, vol) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var base = PELOG_HZ[(noteIdx || 0) % PELOG_HZ.length] * (0.988 + Math.random() * 0.022);
      var v = vol !== undefined ? vol : 0.12;
      var dest = this._makeSpatial(pan || 0, -0.8);

      var carrier = this.ctx.createOscillator();
      var ombak = this.ctx.createOscillator();
      var mod = this.ctx.createOscillator();
      var modGain = this.ctx.createGain();
      var env = this.ctx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(base, now);
      ombak.type = 'sine';
      ombak.frequency.setValueAtTime(base + 3.2, now);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(base * 2.76, now);
      modGain.gain.setValueAtTime(base * 0.85, now);
      modGain.gain.exponentialRampToValueAtTime(1, now + 0.48);

      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(v, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0006, now + 2.5);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      ombak.connect(env);
      env.connect(dest);
      carrier.start(now);
      ombak.start(now);
      mod.start(now);
      carrier.stop(now + 2.6);
      ombak.stop(now + 2.6);
      mod.stop(now + 2.6);
      this.voiceLevel = 0.82;
    }

    playStatic(duration, vol, stinger) {
      if (!this.ctx) return;
      var dur = duration || 0.35;
      var v = vol !== undefined ? vol : 0.16;
      var now = this.ctx.currentTime;
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      ns.loop = true;
      var hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1850;
      hp.Q.value = 0.8;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(v, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      ns.connect(hp); hp.connect(g); g.connect(stinger ? window.AntologiMix.impactBus(this.master) : this.master);
      ns.start(now); ns.stop(now + dur + 0.03);
      this.voiceLevel = 0.94;
    }

    // Mechanical shutter click + xenon capacitor recharge whine
    playFlash() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.6;
      var ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.38, now);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
      ns.connect(bp); bp.connect(ng); ng.connect(this.master);
      ns.start(now); ns.stop(now + 0.065);

      var osc = this.ctx.createOscillator();
      var wg = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1950, now + 0.05);
      osc.frequency.exponentialRampToValueAtTime(6200, now + 1.15);
      wg.gain.setValueAtTime(0.0008, now + 0.05);
      wg.gain.linearRampToValueAtTime(0.032, now + 0.18);
      wg.gain.exponentialRampToValueAtTime(0.0004, now + 1.2);
      osc.connect(wg); wg.connect(this.master);
      osc.start(now + 0.05); osc.stop(now + 1.24);
    }

    playRecoil() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 0.55);
      bp.Q.value = 4.2;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.58);
      ns.connect(bp); bp.connect(g); g.connect(this.master);
      ns.start(now); ns.stop(now + 0.6);
    }

    // 0.35s dread-beat then visceral non-arcade metallic/sub-bass impact
    playScareImpact() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      // Sub-bass chest slam
      var sub = this.ctx.createOscillator();
      var subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      subG.gain.setValueAtTime(0.55, now);
      subG.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      sub.connect(subG); subG.connect(window.AntologiMix.impactBus(this.master));
      sub.start(now); sub.stop(now + 0.7);

      // Harsh bowed dissonant cluster
      [138.6, 146.8, 415.3, 587.3].forEach((hz) => {
        var osc = this.ctx.createOscillator();
        var lp = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(hz, now);
        osc.frequency.exponentialRampToValueAtTime(hz * 0.86, now + 0.85);
        lp.type = 'lowpass'; lp.frequency.value = 1900;
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
        osc.connect(lp); lp.connect(g); g.connect(window.AntologiMix.impactBus(this.master));
        osc.start(now); osc.stop(now + 0.92);
      });
      this.playStatic(0.45, 0.26, true);
      this.vibrate([120, 40, 260], 'hard');
    }

    playStinger() {
      this.playScareImpact();
    }

    playDawnChord() {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      [220.0, 277.18, 329.63, 440.0].forEach((hz) => {
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, now);
        g.gain.setValueAtTime(0.0008, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0006, now + 3.6);
        osc.connect(g); g.connect(this.master);
        osc.start(now); osc.stop(now + 3.7);
      });
    }

    playDogHowl(pan) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan !== undefined ? pan : -0.7, -1.2);
      var osc = this.ctx.createOscillator();
      var vib = this.ctx.createOscillator();
      var vibG = this.ctx.createGain();
      var bp = this.ctx.createBiquadFilter();
      var g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(485, now + 0.72);
      osc.frequency.linearRampToValueAtTime(455, now + 1.55);
      osc.frequency.exponentialRampToValueAtTime(280, now + 2.55);
      vib.type = 'sine'; vib.frequency.value = 5.2;
      vibG.gain.value = 10;
      vib.connect(vibG); vibG.connect(osc.frequency);
      bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 3.0;
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.65);
      g.gain.setValueAtTime(0.088, now + 1.45);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 2.6);
      osc.connect(bp); bp.connect(g); g.connect(dest);
      osc.start(now); vib.start(now);
      osc.stop(now + 2.65); vib.stop(now + 2.65);
      this.voiceLevel = Math.max(this.voiceLevel, 0.75);
    }

    playDoorScratch(pan) {
      if (!this.ctx) return;
      if (this.pro) this.pro.playFoley('gesek', 0.1, pan, 1.14);
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan || 0, -0.35);
      for (var i = 0; i < 3; i++) {
        var t = now + i * 0.25;
        var ns = this.ctx.createBufferSource();
        ns.buffer = this.noiseBuf;
        ns.loop = true;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(640 + i * 110, t);
        bp.frequency.exponentialRampToValueAtTime(1920, t + 0.19);
        bp.Q.value = 6.5;
        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0008, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.21);
        ns.connect(bp); bp.connect(g); g.connect(dest);
        ns.start(t); ns.stop(t + 0.22);

        var wood = this.ctx.createOscillator();
        var wg = this.ctx.createGain();
        wood.type = 'triangle';
        wood.frequency.setValueAtTime(188, t);
        wood.frequency.linearRampToValueAtTime(136, t + 0.18);
        wg.gain.setValueAtTime(0.068, t);
        wg.gain.exponentialRampToValueAtTime(0.0008, t + 0.19);
        wood.connect(wg); wg.connect(dest);
        wood.start(t); wood.stop(t + 0.2);
      }
      this.voiceLevel = 0.88;
    }

    playBedCreak(pan) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan !== undefined ? pan : 0.45, -0.45);
      var osc = this.ctx.createOscillator();
      var am = this.ctx.createOscillator();
      var amG = this.ctx.createGain();
      var bp = this.ctx.createBiquadFilter();
      var g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(510, now + 0.42);
      osc.frequency.linearRampToValueAtTime(235, now + 0.95);
      am.type = 'square'; am.frequency.value = 24;
      amG.gain.value = 0.055;
      bp.type = 'bandpass'; bp.frequency.value = 880; bp.Q.value = 4.4;
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 1.0);
      am.connect(amG); amG.connect(g.gain);
      osc.connect(bp); bp.connect(g); g.connect(dest);
      osc.start(now); am.start(now);
      osc.stop(now + 1.04); am.stop(now + 1.04);
      this.voiceLevel = Math.max(this.voiceLevel, 0.72);
    }

    playMusicBox(pan) {
      if (!this.ctx) return;
      var now = this.ctx.currentTime;
      var dest = this._makeSpatial(pan || 0, -0.6);
      var notes = [659.2, 622.2, 523.2, 415.3];
      notes.forEach((hz, i) => {
        var t = now + i * 0.54;
        var osc = this.ctx.createOscillator();
        var over = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        over.type = 'triangle';
        osc.frequency.setValueAtTime(hz, t);
        osc.frequency.linearRampToValueAtTime(hz * 0.966, t + 1.15);
        over.frequency.setValueAtTime(hz * 2.98, t);
        g.gain.setValueAtTime(0.0008, t);
        g.gain.linearRampToValueAtTime(0.075, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 1.35);
        osc.connect(g); over.connect(g); g.connect(dest);
        osc.start(t); over.start(t);
        osc.stop(t + 1.4); over.stop(t + 1.4);
      });
      this.voiceLevel = Math.max(this.voiceLevel, 0.78);
    }

    playLowBattery() {
      this.playPhoneBuzz('triple');
    }

    // Authentic 145Hz phone vibration motor buzz on wooden table
    playPhoneBuzz(mode) {
      if (this.paused) return;
      var patterns = {
        single: [95],
        double: [90, 65, 110],
        triple: [70, 55, 70, 55, 140],
        call: [280, 120, 280, 140, 180]
      };
      var pat = patterns[mode || 'double'] || patterns.double;
      if (!this.muted) this.vibrate(pat, mode === 'call' ? 'light' : undefined);
      if (!this.ctx || this.muted) return;
      var now = this.ctx.currentTime;
      var offset = 0;
      pat.forEach((ms, idx) => {
        if (idx % 2 === 0) {
          var dur = ms / 1000;
          var osc = this.ctx.createOscillator();
          var lp = this.ctx.createBiquadFilter();
          var g = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(142, now + offset);
          lp.type = 'lowpass'; lp.frequency.value = 290;
          g.gain.setValueAtTime(0.048, now + offset);
          g.gain.exponentialRampToValueAtTime(0.0008, now + offset + dur);
          osc.connect(lp); lp.connect(g); g.connect(this.master);
          osc.start(now + offset);
          osc.stop(now + offset + dur + 0.015);
        }
        offset += ms / 1000;
      });
    }

    vibrate(pattern, shakeMode) {
      try {
        if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.isActive)) {
          window.NightPulse?.(pattern);
        }
      } catch (_) {}
      if (shakeMode) {
        var frame = document.getElementById('phone-frame');
        if (frame) {
          var cls = shakeMode === 'hard' ? 'shake-hard' : 'shake-light';
          frame.classList.remove('shake-light', 'shake-hard');
          void frame.offsetWidth;
          frame.classList.add(cls);
          setTimeout(() => frame.classList.remove(cls), 480);
        }
      }
    }
  }

  global.HorrorAudio = new FoundPhoneAudio();
})(window);
