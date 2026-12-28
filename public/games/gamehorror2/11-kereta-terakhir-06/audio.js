/* ============================================================================
   KERETA TERAKHIR: GERBONG 06 — Physically Modeled Acoustic Train Audio Engine
   - Metallic train cabin Convolver reverb & HRTF 3D via HorrorAudioPro('train')
   - 3-layer continuous ambience: bogie iron rumble, rain on glass, ballast hum
   - Dual-bogie rail-joint clacks (dug-dug...) + tunnel resonance + chassis creak
   - Indonesian commuter PA chime + muffled conductor formant + pneumatic doors
   - 0.35s vacuum dread-beat before jumpscare shriek
   - navigator.vibrate strictly guarded on navigator.userActivation
   Zero external audio assets • 100% Web Audio API
   ============================================================================ */

(function (global) {
  'use strict';

  var AudioCtx = global.AudioContext || global.webkitAudioContext;
  var proAudio = (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
    ? global.HorrorAudioPro.create('train')
    : null;

  var TrainAudio = {
    proAudio: proAudio,
    ctx: null,
    compressor: null,
    masterGain: null,
    ambienceGain: null,
    sfxGain: null,
    noiseBuffer: null,
    brownBuffer: null,

    // Continuous 3-layer train ambience nodes
    rumbleSrc: null,
    rumbleFilter: null,
    rumbleGain: null,
    rainSrc: null,
    rainFilter: null,
    rainGain: null,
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

    // Dynamic state
    inTunnel: false,
    isDucking: false,
    dreadLevel: 0,
    trainSpeed: 1.0,
    clackTimer: 0,
    creakTimer: 2.2,
    heartTimer: 0.8,
    breathTimer: 0.4,
    breathPhase: 0,

    shellEl: null,
    shakeTimeout: null,
    flashTimeout: null,
    pauseSuspendTimeout: null,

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
        this.masterGain.gain.value = (this.muted || this.paused) ? 0 : 0.88;

        if (typeof this.ctx.createDynamicsCompressor === 'function') {
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.value = -12;
          this.compressor.knee.value = 18;
          this.compressor.ratio.value = 6;
          this.compressor.attack.value = 0.004;
          this.compressor.release.value = 0.18;
          this.masterGain.connect(this.compressor);
          this.compressor.connect(window.WarungIndieSDK?.output?.(this.ctx) || this.ctx.destination);
        } else {
          this.masterGain.connect(window.WarungIndieSDK?.output?.(this.ctx) || this.ctx.destination);
        }

        this.ambienceGain = this.ctx.createGain();
        this.ambienceGain.gain.value = 0.0001;
        this.ambienceGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.96;
        this.sfxGain.connect(this.masterGain);

        this._buildNoiseBuffers();
        this.initialized = true;
      }

      if (!this.paused && this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) {}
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

      var white = this.ctx.createBuffer(1, len, sr);
      var wData = white.getChannelData(0);
      for (var i = 0; i < len; i++) {
        wData[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = white;

      var brown = this.ctx.createBuffer(1, len, sr);
      var bData = brown.getChannelData(0);
      var last = 0;
      for (var j = 0; j < len; j++) {
        var r = Math.random() * 2 - 1;
        last = (last + 0.024 * r) / 1.024;
        bData[j] = Math.max(-1, Math.min(1, last * 3.3));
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
        this.masterGain.gain.setTargetAtTime(this.muted || this.paused ? 0 : 0.88, now, 0.04);
      }
      if (this.proAudio) {
        this.proAudio.setMuted(this.muted || this.paused);
      }
    },

    setPaused: function (flag) {
      this.paused = !!flag;
      if (this.pauseSuspendTimeout) {
        clearTimeout(this.pauseSuspendTimeout);
        this.pauseSuspendTimeout = null;
      }
      if (this.proAudio) {
        this.proAudio.setMuted(this.muted || this.paused);
      }
      if (!this.ctx || !this.masterGain) return;
      var now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      if (this.paused) {
        this.masterGain.gain.setTargetAtTime(0, now, 0.03);
        var self = this;
        this.pauseSuspendTimeout = setTimeout(function () {
          self.pauseSuspendTimeout = null;
          if (self.paused && self.ctx && self.ctx.state === 'running') {
            try { self.ctx.suspend(); } catch (e) {}
          }
        }, 80);
      } else {
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (e) {}
        }
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.88, now, 0.05);
      }
    },

    startAmbience: function () {
      if (!this.init()) return;
      if (this.running) {
        var now0 = this.ctx.currentTime;
        this.ambienceGain.gain.cancelScheduledValues(now0);
        this.ambienceGain.gain.setTargetAtTime(1.0, now0, 0.25);
        return;
      }

      var now = this.ctx.currentTime;

      // Layer 1: Steel bogie iron-wheel rumble
      this.rumbleSrc = this.ctx.createBufferSource();
      this.rumbleSrc.buffer = this.brownBuffer;
      this.rumbleSrc.loop = true;

      this.rumbleFilter = this.ctx.createBiquadFilter();
      this.rumbleFilter.type = 'lowpass';
      this.rumbleFilter.frequency.value = 175;
      this.rumbleFilter.Q.value = 1.8;

      this.rumbleGain = this.ctx.createGain();
      this.rumbleGain.gain.value = 0.28;

      this.rumbleSrc.connect(this.rumbleFilter);
      this.rumbleFilter.connect(this.rumbleGain);
      this.rumbleGain.connect(this.ambienceGain);
      this.rumbleSrc.start(now);

      // Layer 2: Midnight rain pelting cold train window glass
      this.rainSrc = this.ctx.createBufferSource();
      this.rainSrc.buffer = this.noiseBuffer;
      this.rainSrc.loop = true;

      this.rainFilter = this.ctx.createBiquadFilter();
      this.rainFilter.type = 'bandpass';
      this.rainFilter.frequency.value = 2150;
      this.rainFilter.Q.value = 1.1;

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0.032;

      this.rainSrc.connect(this.rainFilter);
      this.rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.ambienceGain);
      this.rainSrc.start(now);

      // Layer 3: Sub-bass cabin resonance drone (41 Hz + 48.5 Hz beating)
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sine';
      this.droneOsc2.type = 'triangle';
      this.droneOsc1.frequency.value = 41.2;
      this.droneOsc2.frequency.value = 48.7;

      var droneLp = this.ctx.createBiquadFilter();
      droneLp.type = 'lowpass';
      droneLp.frequency.value = 105;

      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.055;

      this.droneOsc1.connect(droneLp);
      this.droneOsc2.connect(droneLp);
      droneLp.connect(this.droneGain);
      this.droneGain.connect(this.ambienceGain);
      this.droneOsc1.start(now);
      this.droneOsc2.start(now);

      // Layer 4: Aging fluorescent tube ballast hum (100 Hz)
      this.buzzOsc = this.ctx.createOscillator();
      this.buzzOsc.type = 'sawtooth';
      this.buzzOsc.frequency.value = 100;

      this.buzzFilter = this.ctx.createBiquadFilter();
      this.buzzFilter.type = 'bandpass';
      this.buzzFilter.frequency.value = 310;
      this.buzzFilter.Q.value = 5.0;

      this.buzzGain = this.ctx.createGain();
      this.buzzGain.gain.value = 0.016;

      this.buzzOsc.connect(this.buzzFilter);
      this.buzzFilter.connect(this.buzzGain);
      this.buzzGain.connect(this.ambienceGain);
      this.buzzOsc.start(now);

      this.ambienceGain.gain.setTargetAtTime(1.0, now, 0.35);
      this.running = true;
      this.clackTimer = 0.35;
      this.creakTimer = 2.4;
      this.heartTimer = 0.8;
      this.breathTimer = 0.4;
    },

    cleanup: function () {
      if (this.shakeTimeout) {
        clearTimeout(this.shakeTimeout);
        this.shakeTimeout = null;
      }
      if (this.flashTimeout) {
        clearTimeout(this.flashTimeout);
        this.flashTimeout = null;
      }
      if (this.pauseSuspendTimeout) {
        clearTimeout(this.pauseSuspendTimeout);
        this.pauseSuspendTimeout = null;
      }
      if (this.shellEl) {
        this.shellEl.classList.remove('shake-light', 'shake-heavy', 'flash-red');
      }
      if (this.proAudio) {
        this.proAudio.setInfrasound(0);
      }
    },

    stopAmbience: function () {
      this.cleanup();
      if (!this.running || !this.ctx || !this.ambienceGain) return;
      var now = this.ctx.currentTime;
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setTargetAtTime(0.0001, now, 0.16);
    },

    update: function (dt, state) {
      if (!this.running || !this.ctx || this.paused) return;

      this.inTunnel = !!(state && state.inTunnel);
      this.isDucking = !!(state && state.isDucking);
      this.dreadLevel = state ? Math.max(0, Math.min(1, state.dread || 0)) : 0;
      this.trainSpeed = state && typeof state.speed === 'number' ? state.speed : 1.0;

      var now = this.ctx.currentTime;

      // Dynamic bogie rumble & tunnel wall echo
      var targetCutoff = 175;
      var targetRumble = 0.24 * Math.max(0.14, this.trainSpeed);
      if (this.inTunnel) {
        targetCutoff = this.isDucking ? 145 : 350;
        targetRumble = this.isDucking ? 0.34 : 0.54;
      } else if (this.isDucking) {
        targetCutoff = 110;
        targetRumble = 0.19;
      }
      if (this.rumbleFilter && this.rumbleGain) {
        this.rumbleFilter.frequency.setTargetAtTime(targetCutoff, now, 0.14);
        this.rumbleGain.gain.setTargetAtTime(targetRumble, now, 0.14);
      }

      // Rain cuts off inside concrete tunnel!
      if (this.rainGain) {
        var rainTarget = this.inTunnel ? 0.002 : (this.isDucking ? 0.015 : 0.036);
        this.rainGain.gain.setTargetAtTime(rainTarget, now, 0.16);
      }

      // Dread drone swells with tension
      if (this.droneGain) {
        var droneTarget = 0.045 + this.dreadLevel * 0.17 + (this.inTunnel ? 0.08 : 0);
        this.droneGain.gain.setTargetAtTime(droneTarget, now, 0.18);
      }
      if (this.proAudio) {
        this.proAudio.setInfrasound(this.dreadLevel);
      }

      // Ballast hum drops out in blackout, sputters on flicker
      if (this.buzzGain) {
        var buzzTarget = 0.015;
        if (this.inTunnel) {
          buzzTarget = 0.0001;
        } else if (state && state.tunnelWarning) {
          buzzTarget = Math.random() < 0.38 ? 0.045 : 0.003;
        } else if (state && state.lightFlicker) {
          buzzTarget = 0.032;
        }
        this.buzzGain.gain.setTargetAtTime(buzzTarget, now, 0.04);
      }

      // Rhythmic bogie clack (dug-dug... dug-dug...)
      if (this.trainSpeed > 0.12) {
        this.clackTimer -= dt * this.trainSpeed;
        if (this.clackTimer <= 0) {
          this._playRailClack(this.inTunnel, this.isDucking);
          this.clackTimer = 0.80 + Math.random() * 0.09;
        }

        // Occasional metallic carriage chassis rattle / coupling creak
        this.creakTimer -= dt;
        if (this.creakTimer <= 0) {
          this._playChassisCreak((Math.random() - 0.5) * 1.4);
          this.creakTimer = 3.2 + Math.random() * 4.0;
        }
      }

      // Lub-dub heartbeat under dread
      var heartIntensity = Math.max(this.dreadLevel, this.inTunnel ? 0.65 : 0);
      if (heartIntensity > 0.24) {
        this.heartTimer -= dt;
        if (this.heartTimer <= 0) {
          this._playHeartbeat(heartIntensity);
          this.heartTimer = Math.max(0.40, 1.06 - heartIntensity * 0.62);
        }
      }

      // Restrained breath when ducking
      if (this.isDucking) {
        this.breathTimer -= dt;
        if (this.breathTimer <= 0) {
          this.breathPhase = 1 - this.breathPhase;
          this._playBreath(this.breathPhase === 0);
          this.breathTimer = this.breathPhase === 0 ? 0.90 : 1.02;
        }
      } else {
        this.breathTimer = 0.22;
      }
    },

    _playRailClack: function (inTunnel, isDucking) {
      if (!this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var vol = (inTunnel ? 0.24 : 0.14) * (isDucking ? 0.72 : 1.0);
      var offsets = [0, 0.142];

      for (var i = 0; i < offsets.length; i++) {
        var t = now + offsets[i];

        // Dual-cavity bogie iron thump
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(inTunnel ? 72 : 86, t);
        osc.frequency.exponentialRampToValueAtTime(32, t + 0.075);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.088);

        osc.connect(g);
        g.connect(this.ambienceGain);
        osc.start(t);
        osc.stop(t + 0.098);

        // Rail joint metallic impulse
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = inTunnel ? 480 : 940;
        bp.Q.value = 3.5;

        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(vol * 0.44, t);
        ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.042);

        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.ambienceGain);
        src.start(t, Math.random() * 1.5, 0.052);
      }
    },

    _playChassisCreak: function (pan) {
      if (!this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var panner = this._makePanner(pan);
      panner.connect(this.ambienceGain);

      var osc = this.ctx.createOscillator();
      var bp = this.ctx.createBiquadFilter();
      var g = this.ctx.createGain();

      osc.type = 'sawtooth';
      var f0 = 180 + Math.random() * 110;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.linearRampToValueAtTime(f0 * 0.78, now + 0.32);

      bp.type = 'bandpass';
      bp.frequency.value = 620 + Math.random() * 280;
      bp.Q.value = 8.0;

      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0004, now + 0.34);

      osc.connect(bp);
      bp.connect(g);
      g.connect(panner);
      osc.start(now);
      osc.stop(now + 0.36);
    },

    _playHeartbeat: function (intensity) {
      if (!this.ctx || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var vol = 0.08 + intensity * 0.22;

      var beats = [
        { dt: 0, freq: 54, gain: vol },
        { dt: 0.165, freq: 45, gain: vol * 0.72 }
      ];
      for (var i = 0; i < beats.length; i++) {
        var b = beats[i];
        var t = now + b.dt;
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(b.freq, t);
        osc.frequency.exponentialRampToValueAtTime(26, t + 0.12);

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(b.gain, t + 0.014);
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
      var dur = inhale ? 0.62 : 0.76;

      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(inhale ? 600 : 450, now);
      bp.frequency.linearRampToValueAtTime(inhale ? 820 : 300, now + dur);
      bp.Q.value = 3.8;

      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.072, now + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random() * 1.2, dur + 0.05);
    },

    // Stereo-panned passenger whisper + optional 3D formant
    playWhisper: function (pan) {
      if (!this.init() || this.muted || this.paused || !this.noiseBuffer) return;
      var now = this.ctx.currentTime;
      var panner = this._makePanner(pan);
      panner.connect(this.sfxGain);

      for (var i = 0; i < 3; i++) {
        var t = now + i * 0.23 + Math.random() * 0.05;
        var dur = 0.21 + Math.random() * 0.14;

        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        var f1 = this.ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.setValueAtTime(1120 + Math.random() * 620, t);
        f1.frequency.exponentialRampToValueAtTime(680 + Math.random() * 380, t + dur);
        f1.Q.value = 6.8;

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

    // Hollow knock on carriage window glass
    playGlassKnock: function (pan) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var panner = this._makePanner(pan || 0);
      panner.connect(this.sfxGain);

      var taps = [0, 0.19, 0.42];
      for (var i = 0; i < taps.length; i++) {
        var t = now + taps[i];
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520 - i * 18, t);
        osc.frequency.exponentialRampToValueAtTime(190, t + 0.06);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0006, t + 0.075);
        osc.connect(g);
        g.connect(panner);
        osc.start(t);
        osc.stop(t + 0.085);
      }
    },

    // Detuned Javanese Pelog bronze FM dread tone
    playPelogNote: function (noteIndex, pan) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var pelog = [261.6, 281.5, 315.0, 391.0, 418.0, 521.0];
      var base = pelog[(noteIndex || 0) % pelog.length] * (0.985 + Math.random() * 0.02);

      var carrier = this.ctx.createOscillator();
      var mod = this.ctx.createOscillator();
      var modGain = this.ctx.createGain();
      var env = this.ctx.createGain();
      var panner = this._makePanner(pan || 0);

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(base, now);
      carrier.frequency.linearRampToValueAtTime(base * 0.99, now + 1.85);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(base * 2.41, now);
      modGain.gain.setValueAtTime(base * 1.15, now);
      modGain.gain.exponentialRampToValueAtTime(7, now + 1.4);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.15, now + 0.012);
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

    // Muffled Indonesian commuter station PA chime + static burst
    playStationChime: function (cursed) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;

      if (this.noiseBuffer) {
        var staticSrc = this.ctx.createBufferSource();
        staticSrc.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1850;
        bp.Q.value = 2.2;
        var sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.075, now + 0.04);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        staticSrc.connect(bp);
        bp.connect(sg);
        sg.connect(this.sfxGain);
        staticSrc.start(now, Math.random(), 1.55);
      }

      var notes = cursed ? [587, 466, 369] : [659, 523, 392];
      for (var i = 0; i < notes.length; i++) {
        var t = now + 0.08 + i * 0.27;
        var osc = this.ctx.createOscillator();
        var f = this.ctx.createBiquadFilter();
        var g = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t);
        if (cursed) {
          osc.frequency.linearRampToValueAtTime(notes[i] * 0.89, t + 0.44);
        }

        f.type = 'bandpass';
        f.frequency.value = 1350;
        f.Q.value = 2.0;

        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.48);

        osc.connect(f);
        f.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.50);
      }
    },

    // Pneumatic sliding carriage door clank + air hiss + ribbed floor steps
    playDoorSlide: function () {
      if (!this.init() || this.muted || this.paused) return;
      if (this.proAudio) this.proAudio.playFoley('gesek', 0.17, 0.4);
      var now = this.ctx.currentTime;

      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);

      if (this.noiseBuffer) {
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1600, now + 0.06);
        bp.frequency.linearRampToValueAtTime(840, now + 0.68);
        bp.Q.value = 3.8;

        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.001, now + 0.04);
        ng.gain.linearRampToValueAtTime(0.14, now + 0.13);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.74);

        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.sfxGain);
        src.start(now + 0.04, Math.random(), 0.74);
      }

      var t2 = now + 0.64;
      var osc2 = this.ctx.createOscillator();
      var g2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(118, t2);
      osc2.frequency.exponentialRampToValueAtTime(36, t2 + 0.14);
      g2.gain.setValueAtTime(0.24, t2);
      g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.16);
      osc2.connect(g2);
      g2.connect(this.sfxGain);
      osc2.start(t2);
      osc2.stop(t2 + 0.17);
    },

    // Tunnel mouth low air-pressure boom
    playTunnelApproach: function () {
      if (!this.init() || this.muted || this.paused || !this.brownBuffer) return;
      var now = this.ctx.currentTime;
      var src = this.ctx.createBufferSource();
      src.buffer = this.brownBuffer;

      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(105, now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 1.6);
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

    // High-voltage ballast relay snap / arc crack
    playLightSpark: function () {
      if (!this.init() || this.muted || this.paused || !this.noiseBuffer) return;
      var now = this.ctx.currentTime;
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      var hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2500;

      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      src.connect(hp);
      hp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random(), 0.095);
    },

    // Soft tactile relay click (replaces electronic beep)
    playFocusClick: function (on) {
      if (!this.init() || this.muted || this.paused || !this.noiseBuffer) return;
      if (this.proAudio) this.proAudio.playFoley('radio', 0.08);
      var now = this.ctx.currentTime;
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      var bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = on ? 1650 : 980;
      bp.Q.value = 5.0;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.085, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now, Math.random(), 0.04);
    },

    // Pressurized emergency brake hiss + steel wheel screech + Subuh relief
    playEmergencyBrake: function () {
      if (!this.init() || this.muted || this.paused) return;
      if (this.proAudio) this.proAudio.playFoley('kunci', 0.31, -0.5, 0.79);
      var now = this.ctx.currentTime;

      if (this.noiseBuffer) {
        var hiss = this.ctx.createBufferSource();
        hiss.buffer = this.noiseBuffer;
        hiss.loop = true;

        var hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(3400, now);
        hp.frequency.exponentialRampToValueAtTime(1050, now + 2.4);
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

      var screech = this.ctx.createOscillator();
      var sf = this.ctx.createBiquadFilter();
      var sg = this.ctx.createGain();
      screech.type = 'sawtooth';
      screech.frequency.setValueAtTime(1440, now);
      screech.frequency.exponentialRampToValueAtTime(290, now + 2.2);
      sf.type = 'bandpass';
      sf.frequency.value = 1180;
      sf.Q.value = 6.5;
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.11, now + 0.12);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 2.25);

      screech.connect(sf);
      sf.connect(sg);
      sg.connect(this.sfxGain);
      screech.start(now);
      screech.stop(now + 2.3);

      // Warm Subuh dawn relief chord
      var chord = [261.6, 329.6, 392.0];
      for (var i = 0; i < chord.length; i++) {
        var t = now + 1.85;
        var o = this.ctx.createOscillator();
        var og = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.value = chord[i];
        og.gain.setValueAtTime(0.0005, t);
        og.gain.linearRampToValueAtTime(0.06, t + 0.9);
        og.gain.exponentialRampToValueAtTime(0.0008, t + 3.4);
        o.connect(og);
        og.connect(this.sfxGain);
        o.start(t);
        o.stop(t + 3.5);
      }
    },

    // Dissonant metallic rail-crash scare stinger
    playStinger: function (heavy) {
      if (!this.init() || this.muted || this.paused) return;
      var now = this.ctx.currentTime;
      var dur = heavy ? 0.95 : 0.48;
      var freqs = heavy ? [112, 163, 458, 648] : [182, 258, 544];

      for (var i = 0; i < freqs.length; i++) {
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freqs[i], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.62, now + dur);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(heavy ? 0.14 : 0.09, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

        osc.connect(g);
        g.connect(window.AntologiMix.impactBus(this.sfxGain));
        osc.start(now);
        osc.stop(now + dur + 0.03);
      }

      if (this.noiseBuffer) {
        var src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        var ng = this.ctx.createGain();
        ng.gain.setValueAtTime(heavy ? 0.25 : 0.12, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);
        src.connect(ng);
        ng.connect(window.AntologiMix.impactBus(this.sfxGain));
        src.start(now, Math.random(), dur);
      }
    },

    // HRTF 3D Pro Audio wrappers
    playVocalHorror: function (type, x, y, z, intensity) {
      if (!this.init() || this.muted || this.paused || !this.proAudio) return;
      this.proAudio.playVocalHorror(type, x, y, z, intensity);
    },

    triggerVacuumSilence: function (durationSec) {
      if (!this.init() || this.muted || this.paused) return;
      if (this.proAudio) {
        this.proAudio.triggerVacuumSilence(durationSec || 0.35, this.ambienceGain);
      } else if (this.ambienceGain && this.ctx) {
        var now = this.ctx.currentTime;
        this.ambienceGain.gain.cancelScheduledValues(now);
        this.ambienceGain.gain.setValueAtTime(0.0001, now);
        this.ambienceGain.gain.setTargetAtTime(1.0, now + (durationSec || 0.35), 0.12);
      }
    },

    playFalseCue: function (kind) {
      if (!this.init() || this.muted || this.paused || !this.proAudio) return;
      this.proAudio.playFalseCue(kind);
    },

    setInfrasound: function (level) {
      if (!this.proAudio) return;
      this.proAudio.setInfrasound(this.muted || this.paused ? 0 : level);
    },

    // Strictly guarded haptics (navigator.userActivation.isActive) + CSS screen shake fallback
    vibrate: function (pattern, shakeLevel) {
      try {
        var active = !!(global.navigator && global.navigator.userActivation && global.navigator.userActivation.isActive);
        if (active && typeof global.navigator.vibrate === 'function') {
          window.NightPulse?.(pattern);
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
        }, shakeLevel === 'heavy' ? 460 : 280);
      }
    },

    flashRed: function () {
      if (!this.shellEl) return;
      this.shellEl.classList.remove('flash-red');
      void this.shellEl.offsetWidth;
      this.shellEl.classList.add('flash-red');
      if (this.flashTimeout) clearTimeout(this.flashTimeout);
      var self = this;
      this.flashTimeout = setTimeout(function () {
        if (self.shellEl) self.shellEl.classList.remove('flash-red');
      }, 460);
    }
  };

  global.TrainAudio = TrainAudio;
})(window);
