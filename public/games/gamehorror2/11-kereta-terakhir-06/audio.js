/* ============================================================
   KERETA TERAKHIR: GERBONG 06 — Procedural Web Audio Engine
   Pure Web Audio API (Zero external MP3/WAV files).
   ============================================================ */

(function (global) {
  'use strict';

  var AudioCtx = global.AudioContext || global.webkitAudioContext;
  var proAudio = (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
    ? global.HorrorAudioPro.create('train')
    : null;

  var TrainAudio = {
    proAudio: proAudio,
    ctx: null,
    masterGain: null,
    ambienceGain: null,
    sfxGain: null,
    noiseBuffer: null,
    brownBuffer: null,

    // Continuous ambience nodes
    rumbleSrc: null,
    rumbleFilter: null,
    rumbleGain: null,
    droneOsc1: null,
    droneOsc2: null,
    droneGain: null,
    buzzOsc: null,
    buzzFilter: null,
    buzzGain: null,

    initialized: false,
    running: false,
    muted: false,
    paused: false,

    // Dynamic ambience state
    inTunnel: false,
    isDucking: false,
    dreadLevel: 0,      // 0..1
    trainSpeed: 1.0,    // 0..1.5
    clackTimer: 0,
    heartTimer: 0,
    breathTimer: 0,
    breathPhase: 0,

    // Shake element reference
    shellEl: null,
    shakeTimeout: null,

    init: function (shellEl) {
      if (shellEl) this.shellEl = shellEl;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return false;
        }

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.ambienceGain = this.ctx.createGain();
        this.ambienceGain.gain.value = 0.0001;
        this.ambienceGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.95;
        this.sfxGain.connect(this.masterGain);

        this._buildNoiseBuffers();
        this.initialized = true;
      }

      if (this.ctx.state === 'suspended') {
        try {
          this.ctx.resume();
        } catch (e) {}
      }

      if (this.proAudio) {
        this.proAudio.ensure(this.ctx, this.masterGain);
        this.proAudio.setMuted(this.muted || this.paused);
      }
      return true;
    },

    _buildNoiseBuffers: function () {
      var sr = this.ctx.sampleRate;
      var len = Math.floor(sr * 2.5);

      // White noise
      var white = this.ctx.createBuffer(1, len, sr);
      var wData = white.getChannelData(0);
      for (var i = 0; i < len; i++) {
        wData[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = white;

      // Brown / iron-wheel rumble noise
      var brown = this.ctx.createBuffer(1, len, sr);
      var bData = brown.getChannelData(0);
      var last = 0;
      for (var j = 0; j < len; j++) {
        var r = Math.random() * 2 - 1;
        last = (last + 0.025 * r) / 1.025;
        bData[j] = Math.max(-1, Math.min(1, last * 3.2));
      }
      this.brownBuffer = brown;
    },

    _makePanner: function (pan) {
      var clamped = Math.max(-1, Math.min(1, pan || 0));
      if (this.ctx && typeof this.ctx.createStereoPanner === 'function') {
        var p = this.ctx.createStereoPanner();
        p.pan.value = clamped;
        return p;
      }
      var fallback = this.ctx.createGain();
      fallback.gain.value = 1;
      return fallback;
    },

    setMuted: function (flag) {
      this.muted = !!flag;
      if (this.masterGain && this.ctx) {
        var now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted || this.paused ? 0 : 0.85, now, 0.04);
      }
      if (this.proAudio) {
        this.proAudio.setMuted(this.muted || this.paused);
      }
    },

    setPaused: function (flag) {
      this.paused = !!flag;
      if (this.proAudio) {
        this.proAudio.setMuted(this.muted || this.paused);
      }
      if (!this.ctx || !this.masterGain) return;
      var now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      if (this.paused) {
        this.masterGain.gain.setTargetAtTime(0, now, 0.05);
      } else {
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (e) {}
        }
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.06);
      }
    },

    startAmbience: function () {
      if (!this.init()) return;
      if (this.running) {
        var now0 = this.ctx.currentTime;
        this.ambienceGain.gain.setTargetAtTime(1.0, now0, 0.25);
        return;
      }

      var now = this.ctx.currentTime;

      // 1. Iron wheel continuous rumble
      this.rumbleSrc = this.ctx.createBufferSource();
      this.rumbleSrc.buffer = this.brownBuffer;
      this.rumbleSrc.loop = true;

      this.rumbleFilter = this.ctx.createBiquadFilter();
      this.rumbleFilter.type = 'lowpass';
      this.rumbleFilter.frequency.value = 180;
      this.rumbleFilter.Q.value = 1.6;

      this.rumbleGain = this.ctx.createGain();
      this.rumbleGain.gain.value = 0.28;

      this.rumbleSrc.connect(this.rumbleFilter);
      this.rumbleFilter.connect(this.rumbleGain);
      this.rumbleGain.connect(this.ambienceGain);
      this.rumbleSrc.start(now);

      // 2. Sub-bass dread drone (43 Hz + 51.5 Hz beating)
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sine';
      this.droneOsc2.type = 'triangle';
      this.droneOsc1.frequency.value = 43.5;
      this.droneOsc2.frequency.value = 51.2;

      var droneLp = this.ctx.createBiquadFilter();
      droneLp.type = 'lowpass';
      droneLp.frequency.value = 110;

      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.06;

      this.droneOsc1.connect(droneLp);
      this.droneOsc2.connect(droneLp);
      droneLp.connect(this.droneGain);
      this.droneGain.connect(this.ambienceGain);

      this.droneOsc1.start(now);
      this.droneOsc2.start(now);

      // 3. Fluorescent tube hum (100 Hz buzz)
      this.buzzOsc = this.ctx.createOscillator();
      this.buzzOsc.type = 'sawtooth';
      this.buzzOsc.frequency.value = 100;

      this.buzzFilter = this.ctx.createBiquadFilter();
      this.buzzFilter.type = 'bandpass';
      this.buzzFilter.frequency.value = 320;
      this.buzzFilter.Q.value = 4.5;

      this.buzzGain = this.ctx.createGain();
      this.buzzGain.gain.value = 0.018;

      this.buzzOsc.connect(this.buzzFilter);
      this.buzzFilter.connect(this.buzzGain);
      this.buzzGain.connect(this.ambienceGain);
      this.buzzOsc.start(now);

      this.ambienceGain.gain.setTargetAtTime(1.0, now, 0.35);
      this.running = true;
      this.clackTimer = 0.35;
      this.heartTimer = 0.8;
      this.breathTimer = 0.4;
    },

    stopAmbience: function () {
      if (this.proAudio) {
        this.proAudio.setInfrasound(0);
      }
      if (!this.running || !this.ctx) return;
      var now = this.ctx.currentTime;
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setTargetAtTime(0.0001, now, 0.2);
    },

    // Called every frame from game loop with clamped dt
    update: function (dt, state) {
      if (!this.running || !this.ctx || this.paused) return;

      this.inTunnel = !!(state && state.inTunnel);
      this.isDucking = !!(state && state.isDucking);
      this.dreadLevel = state ? Math.max(0, Math.min(1, state.dread || 0)) : 0;
      this.trainSpeed = state && typeof state.speed === 'number' ? state.speed : 1.0;

      var now = this.ctx.currentTime;

      // Dynamically shape iron wheel rumble for tunnel & ducking
      var targetCutoff = 185;
      var targetRumble = 0.24 * Math.max(0.15, this.trainSpeed);
      if (this.inTunnel) {
        targetCutoff = this.isDucking ? 150 : 340;
        targetRumble = this.isDucking ? 0.38 : 0.56;
      } else if (this.isDucking) {
        targetCutoff = 115;
        targetRumble = 0.20;
      }
      if (this.rumbleFilter && this.rumbleGain) {
        this.rumbleFilter.frequency.setTargetAtTime(targetCutoff, now, 0.14);
        this.rumbleGain.gain.setTargetAtTime(targetRumble, now, 0.14);
      }

      // Dread drone swells with tension and tunnel darkness
      if (this.droneGain) {
        var droneTarget = 0.05 + this.dreadLevel * 0.18 + (this.inTunnel ? 0.08 : 0);
        this.droneGain.gain.setTargetAtTime(droneTarget, now, 0.18);
      }
      if (this.proAudio) {
        this.proAudio.setInfrasound(this.dreadLevel);
      }

      // Fluorescent buzz cuts out during tunnel blackout, sputters on warning
      if (this.buzzGain) {
        var buzzTarget = 0.017;
        if (this.inTunnel) {
          buzzTarget = 0.0001;
        } else if (state && state.tunnelWarning) {
          buzzTarget = Math.random() < 0.35 ? 0.048 : 0.004;
        } else if (state && state.lightFlicker) {
          buzzTarget = 0.036;
        }
        this.buzzGain.gain.setTargetAtTime(buzzTarget, now, 0.04);
      }

      // Rhythmic hypnotic rail clack (dug-dug... dug-dug...)
      if (this.trainSpeed > 0.12) {
        this.clackTimer -= dt * this.trainSpeed;
        if (this.clackTimer <= 0) {
          this._playRailClack(this.inTunnel, this.isDucking);
          // Natural cadence (~0.88s normal, faster at high speed)
          this.clackTimer = 0.82 + Math.random() * 0.08;
        }
      }

      // Lub-dub heartbeat when dread > 0.25 or inside blackout
      var heartIntensity = Math.max(this.dreadLevel, this.inTunnel ? 0.62 : 0);
      if (heartIntensity > 0.22) {
        this.heartTimer -= dt;
        if (this.heartTimer <= 0) {
          this._playHeartbeat(heartIntensity);
          this.heartTimer = Math.max(0.42, 1.08 - heartIntensity * 0.62);
        }
      }

      // Heavy restrained breathing while ducking or in blackout
      if (this.isDucking) {
        this.breathTimer -= dt;
        if (this.breathTimer <= 0) {
          this.breathPhase = 1 - this.breathPhase;
          this._playBreath(this.breathPhase === 0);
          this.breathTimer = this.breathPhase === 0 ? 0.92 : 1.05;
        }
      } else {
        this.breathTimer = 0.25;
      }
    },

    _playRailClack: function (inTunnel, isDucking) {
      if (!this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var vol = (inTunnel ? 0.24 : 0.14) * (isDucking ? 0.72 : 1.0);

      // Double clack: bogie front wheel + rear wheel (0.14s apart)
      var offsets = [0, 0.145];
      for (var i = 0; i < offsets.length; i++) {
        var t = now + offsets[i];

        // Low metallic thud
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(inTunnel ? 74 : 88, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.075);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);

        osc.connect(g);
        g.connect(this.ambienceGain);
        osc.start(t);
        osc.stop(t + 0.095);

        // Short iron click transient
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = inTunnel ? 520 : 920;
        bp.Q.value = 3.2;

        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(vol * 0.45, t);
        ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.045);

        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.ambienceGain);
        src.start(t, Math.random() * 1.5, 0.055);
      }
    },

    _playHeartbeat: function (intensity) {
      if (!this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var vol = 0.09 + intensity * 0.22;

      var beats = [
        { dt: 0, freq: 56, gain: vol },
        { dt: 0.17, freq: 47, gain: vol * 0.72 }
      ];
      for (var i = 0; i < beats.length; i++) {
        var b = beats[i];
        var t = now + b.dt;
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(b.freq, t);
        osc.frequency.exponentialRampToValueAtTime(28, t + 0.12);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(b.gain, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.14);

        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.15);
      }
    },

    _playBreath: function (inhale) {
      if (!this.ctx || this.muted || this.paused || !this.noiseBuffer) return;
      var now = this.ctx.currentTime;
      var dur = inhale ? 0.65 : 0.78;

      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(inhale ? 620 : 460, now);
      bp.frequency.linearRampToValueAtTime(inhale ? 840 : 320, now + dur);
      bp.Q.value = 3.6;

      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random() * 1.2, dur + 0.05);
    },

    // Stereo-panned ghostly passenger whisper (-1 left .. +1 right)
    playWhisper: function (pan) {
      if (!this.init() || this.muted || this.paused || !this.noiseBuffer) return;
      var now = this.ctx.currentTime;
      var panner = this._makePanner(pan);
      panner.connect(this.sfxGain);

      var syllables = 3;
      for (var i = 0; i < syllables; i++) {
        var t = now + i * 0.24 + Math.random() * 0.05;
        var dur = 0.22 + Math.random() * 0.14;

        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        var f1 = this.ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.setValueAtTime(1150 + Math.random() * 650, t);
        f1.frequency.exponentialRampToValueAtTime(720 + Math.random() * 400, t + dur);
        f1.Q.value = 6.5;

        var g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + dur * 0.3);
        g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        src.connect(f1);
        f1.connect(g);
        g.connect(panner);
        src.start(t, Math.random() * 1.4, dur + 0.04);
      }
    },

    // Detuned Javanese Pelog FM dread note
    playPelogNote: function (noteIndex, pan) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      // Eerie slightly detuned Pelog scale frequencies (Hz)
      var pelog = [261.6, 281.5, 315.0, 391.0, 418.0, 521.0];
      var base = pelog[(noteIndex || 0) % pelog.length] * (0.985 + Math.random() * 0.02);

      var carrier = this.ctx.createOscillator();
      var mod = this.ctx.createOscillator();
      var modGain = this.ctx.createGain();
      var env = this.ctx.createGain();
      var panner = this._makePanner(pan || 0);

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(base, now);
      carrier.frequency.linearRampToValueAtTime(base * 0.992, now + 1.8);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(base * 2.41, now); // Inharmonic bronze gamelan ratio
      modGain.gain.setValueAtTime(base * 1.15, now);
      modGain.gain.exponentialRampToValueAtTime(8, now + 1.4);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.16, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0006, now + 1.9);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      env.connect(panner);
      panner.connect(this.sfxGain);

      carrier.start(now);
      mod.start(now);
      carrier.stop(now + 1.95);
      mod.stop(now + 1.95);
    },

    // Eerie distorted Indonesian station chime + PA static
    playStationChime: function (cursed) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;

      // PA static burst
      if (this.noiseBuffer) {
        var staticSrc = this.ctx.createBufferSource();
        staticSrc.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1900;
        bp.Q.value = 2.0;
        var sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.07, now + 0.04);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
        staticSrc.connect(bp);
        bp.connect(sg);
        sg.connect(this.sfxGain);
        staticSrc.start(now, Math.random(), 1.5);
      }

      // 3-note commuter PA chime (detuned downward if cursed)
      var notes = cursed ? [587, 466, 369] : [659, 523, 392];
      for (var i = 0; i < notes.length; i++) {
        var t = now + 0.08 + i * 0.27;
        var osc = this.ctx.createOscillator();
        var f = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t);
        if (cursed) {
          osc.frequency.linearRampToValueAtTime(notes[i] * 0.91, t + 0.42);
        }

        f.type = 'bandpass';
        f.frequency.value = 1400;
        f.Q.value = 1.8;

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.46);

        osc.connect(f);
        f.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.48);
      }
    },

    // Metallic sliding carriage door clank
    playDoorSlide: function () {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;

      // Latch metallic clank
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);

      // Sliding rail friction
      if (this.noiseBuffer) {
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400, now + 0.07);
        bp.frequency.linearRampToValueAtTime(860, now + 0.65);
        bp.Q.value = 4.2;

        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.001, now + 0.05);
        ng.gain.linearRampToValueAtTime(0.13, now + 0.14);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.sfxGain);
        src.start(now + 0.05, Math.random(), 0.72);
      }

      // Heavy door slam stop
      var t2 = now + 0.64;
      var osc2 = this.ctx.createOscillator();
      var g2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(125, t2);
      osc2.frequency.exponentialRampToValueAtTime(38, t2 + 0.14);
      g2.gain.setValueAtTime(0.24, t2);
      g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.16);
      osc2.connect(g2);
      g2.connect(this.sfxGain);
      osc2.start(t2);
      osc2.stop(t2 + 0.17);
    },

    // Tunnel approach low roar + fluorescent arc snap
    playTunnelApproach: function () {
      if (!this.init() || this.muted || this.paused || !this.brownBuffer) return;
      var now = this.ctx.currentTime;
      var src = this.ctx.createBufferSource();
      src.buffer = this.brownBuffer;

      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(110, now);
      bp.frequency.exponentialRampToValueAtTime(360, now + 1.6);
      bp.Q.value = 2.4;

      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.26, now + 1.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, 0, 1.85);
    },

    // High-voltage fluorescent light death / spark crack
    playLightSpark: function () {
      if (!this.init() || this.muted || this.paused || !this.noiseBuffer) return;
      var now = this.ctx.currentTime;
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      var hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2400;

      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      src.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random(), 0.1);
    },

    // Soft glass focus toggle tick
    playFocusClick: function (on) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(on ? 440 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(on ? 620 : 210, now + 0.06);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    },

    // Emergency brake pressurized air hiss + wheel screech + dawn relief chord
    playEmergencyBrake: function () {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;

      // Pressurized pneumatic air hiss
      if (this.noiseBuffer) {
        var hiss = this.ctx.createBufferSource();
        hiss.buffer = this.noiseBuffer;
        hiss.loop = true;

        var hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(3400, now);
        hp.frequency.exponentialRampToValueAtTime(1100, now + 2.4);
        hp.Q.value = 1.4;

        var hg = this.ctx.createGain();
        hg.gain.setValueAtTime(0.001, now);
        hg.gain.linearRampToValueAtTime(0.28, now + 0.08);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

        hiss.connect(hp);
        hp.connect(hg);
        hg.connect(this.sfxGain);
        hiss.start(now);
        hiss.stop(now + 2.55);
      }

      // Metallic wheel brake screech slowing down
      var screech = this.ctx.createOscillator();
      var sf = this.ctx.createBiquadFilter();
      var sg = this.ctx.createGain();
      screech.type = 'sawtooth';
      screech.frequency.setValueAtTime(1480, now);
      screech.frequency.exponentialRampToValueAtTime(310, now + 2.2);
      sf.type = 'bandpass';
      sf.frequency.value = 1200;
      sf.Q.value = 6;
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.11, now + 0.12);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 2.25);

      screech.connect(sf);
      sf.connect(sg);
      sg.connect(this.sfxGain);
      screech.start(now);
      screech.stop(now + 2.3);

      // Warm Subuh dawn relief pad after stop
      var chord = [261.6, 329.6, 392.0];
      for (var i = 0; i < chord.length; i++) {
        var t = now + 1.85;
        var o = this.ctx.createOscillator();
        var og = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.value = chord[i];
        og.gain.setValueAtTime(0.0005, t);
        og.gain.linearRampToValueAtTime(0.065, t + 0.9);
        og.gain.exponentialRampToValueAtTime(0.0008, t + 3.4);
        o.connect(og);
        og.connect(this.sfxGain);
        o.start(t);
        o.stop(t + 3.5);
      }
    },

    // Dissonant scare stinger (volume-clamped so it's sharp, not clipping)
    playStinger: function (heavy) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var dur = heavy ? 0.95 : 0.48;
      var freqs = heavy ? [118, 167, 466, 659] : [185, 262, 554];

      for (var i = 0; i < freqs.length; i++) {
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(freqs[i], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.65, now + dur);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(heavy ? 0.14 : 0.09, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      }

      if (this.noiseBuffer) {
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(heavy ? 0.24 : 0.12, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);
        src.connect(ng);
        ng.connect(this.sfxGain);
        src.start(now, Math.random(), dur);
      }
    },

    // HRTF 3D Pro Audio wrappers (Convolver Train Reverb + 3-Formant Vocals + Vacuum Silence)
    playVocalHorror: function (type, x, y, z, intensity) {
      if (!this.init() || this.muted || this.paused || !this.proAudio) return;
      this.proAudio.playVocalHorror(type, x, y, z, intensity);
    },

    triggerVacuumSilence: function (durationSec) {
      if (!this.init() || this.muted || this.paused || !this.proAudio) return;
      this.proAudio.triggerVacuumSilence(durationSec || 1.1, this.ambienceGain);
    },

    playFalseCue: function (kind) {
      if (!this.init() || this.muted || this.paused || !this.proAudio) return;
      this.proAudio.playFalseCue(kind);
    },

    setInfrasound: function (level) {
      if (!this.proAudio) return;
      this.proAudio.setInfrasound(this.muted || this.paused ? 0 : level);
    },

    // Safe Haptics + Screen-Shake fallback for iOS/Desktop
    vibrate: function (pattern, shakeLevel) {
      try {
        if (global.navigator && typeof global.navigator.vibrate === 'function') {
          global.navigator.vibrate(pattern);
        }
      } catch (e) {}

      if (this.shellEl && shakeLevel) {
        var cls = shakeLevel === 'heavy' ? 'shake-heavy' : 'shake-light';
        this.shellEl.classList.remove('shake-light', 'shake-heavy');
        void this.shellEl.offsetWidth;
        this.shellEl.classList.add(cls);
        if (this.shakeTimeout) clearTimeout(this.shakeTimeout);
        var self = this;
        this.shakeTimeout = setTimeout(function () {
          if (self.shellEl) self.shellEl.classList.remove('shake-light', 'shake-heavy');
        }, 480);
      }
    },

    flashRed: function () {
      if (!this.shellEl) return;
      this.shellEl.classList.remove('flash-red');
      void this.shellEl.offsetWidth;
      this.shellEl.classList.add('flash-red');
      var self = this;
      setTimeout(function () {
        if (self.shellEl) self.shellEl.classList.remove('flash-red');
      }, 480);
    }
  };

  global.TrainAudio = TrainAudio;
})(window);
