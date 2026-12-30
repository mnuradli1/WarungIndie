/* ============================================================================
   audio.js — Artisanal Spatial Acoustic Foley Engine for LINGKARAN LILIN (G13)
   Loop 5: HorrorAudioPro('kosan') HRTF 3D + Multi-Candle Crackle + Orbiting
   Cold Draft + Circling Floorboard Footsteps + Match Strike + Wick Hiss +
   Indonesian Night Realism (Crickets & Distant Tokek) + Pelog Bronze +
   0.35s Vacuum Dread-Beat • Zero Electronic Beeps • Zero External Assets
   Exposes window.RitualAudio
   ============================================================================ */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var compressor = null;
  var ambGain = null;
  var droneGain = null;
  var windGain = null;
  var windBp = null;
  var noiseBuf = null;
  var pro = null;

  var initialized = false;
  var muted = false;
  var paused = false;
  var tension = 0.2;
  var litCandlesCount = 3;

  var heartbeatTimer = null;
  var nightLifeTimer = null;
  var crackleTimer = null;
  var pendingTimers = [];
  var wildlifeSilenced = false;

  var holdNoiseSrc = null;
  var holdGain = null;
  var holdFilter = null;

  // Detuned Javanese Pelog bronze frequencies (eerie gamelan tuning)
  var PELOG_FREQS = [218.5, 235.0, 291.5, 327.0, 347.5, 412.0, 441.5];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function scheduleAudio(fn, ms) {
    var id = setTimeout(function () {
      var idx = pendingTimers.indexOf(id);
      if (idx !== -1) pendingTimers.splice(idx, 1);
      if (!paused) fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  }

  function clearPendingTimers() {
    for (var i = 0; i < pendingTimers.length; i++) {
      clearTimeout(pendingTimers[i]);
    }
    pendingTimers = [];
  }

  function makeNoiseBuffer(ac) {
    var len = Math.floor(ac.sampleRate * 2.5);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      // Slight pink-ish warmth
      last = (last + 0.045 * white) / 1.045;
      d[i] = white * 0.65 + last * 1.4;
    }
    return buf;
  }

  function ensure() {
    if (initialized && ctx) {
      if (!paused && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
      return true;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0.0001 : 0.90;

      if (ctx.createDynamicsCompressor) {
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.16;
        masterGain.connect(compressor);
        compressor.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      } else {
        masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
      }

      ambGain = ctx.createGain();
      ambGain.gain.value = 0.62;
      ambGain.connect(masterGain);

      noiseBuf = makeNoiseBuffer(ctx);

      if (global.HorrorAudioPro && global.HorrorAudioPro.create) {
        pro = global.HorrorAudioPro.create('kosan');
        pro.ensure(ctx, masterGain);
        pro.setMuted(muted);
      }

      startRoomSubDrone();
      startNocturnalAir();
      startCandleCrackleLoop();
      startNightLifeLoop();
      startHeartbeatLoop();

      initialized = true;
      if (!paused && ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) {
      return false;
    }
  }

  // Deep acoustic room pressure / wooden house resonance (41Hz + 43.4Hz)
  function startRoomSubDrone() {
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.065;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 105;

    var o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = 41.0;

    var o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = 43.4;

    var o2g = ctx.createGain();
    o2g.gain.value = 0.28;

    o1.connect(lp);
    o2.connect(o2g);
    o2g.connect(lp);
    lp.connect(droneGain);
    droneGain.connect(ambGain);

    o1.start();
    o2.start();
  }

  // Quiet wooden-house night air & distant rain draft
  function startNocturnalAir() {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    windBp = ctx.createBiquadFilter();
    windBp.type = 'bandpass';
    windBp.frequency.value = 340;
    windBp.Q.value = 1.9;

    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    var lfoG = ctx.createGain();
    lfoG.gain.value = 95;
    lfo.connect(lfoG);
    lfoG.connect(windBp.frequency);

    windGain = ctx.createGain();
    windGain.gain.value = 0.048;

    src.connect(windBp);
    windBp.connect(windGain);
    windGain.connect(ambGain);
    src.start();
    lfo.start();
  }

  // Physically-modeled candle wax crackle & soft flame flutter
  function triggerCandlePop() {
    if (!ctx || muted || wildlifeSilenced || litCandlesCount <= 0) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1900 + Math.random() * 2400;
    bp.Q.value = 4.2;

    var g = ctx.createGain();
    var amp = (0.014 + Math.random() * 0.022) * (litCandlesCount / 3);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(amp, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022 + Math.random() * 0.025);

    var out = ambGain;
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = (Math.random() - 0.5) * 0.7;
      sp.connect(ambGain);
      out = sp;
    }

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now, Math.random() * 1.6, 0.06);
  }

  function startCandleCrackleLoop() {
    if (crackleTimer) clearInterval(crackleTimer);
    crackleTimer = setInterval(function () {
      if (!ctx || ctx.state !== 'running' || muted || paused || wildlifeSilenced || litCandlesCount <= 0) return;
      if (Math.random() < 0.58) triggerCandlePop();
    }, 380);
  }

  // Authentic Indonesian night insects (jangkrik) + rare distant tokek
  function chirpCricket() {
    if (!ctx || muted || wildlifeSilenced) return;
    var now = ctx.currentTime;
    var pan = (Math.random() - 0.5) * 1.5;
    var out = ambGain;
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = clamp(pan, -0.92, 0.92);
      sp.connect(ambGain);
      out = sp;
    }

    var pulses = 3 + (Math.random() > 0.5 ? 1 : 0);
    for (var i = 0; i < pulses; i++) {
      var t0 = now + i * 0.056;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = 4200 + Math.random() * 180;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.011, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);
      o.connect(g);
      g.connect(out);
      o.start(t0);
      o.stop(t0 + 0.048);
    }
  }

  function callDistantTokek() {
    if (!ctx || muted || wildlifeSilenced) return;
    var now = ctx.currentTime;
    var out = (pro && pro.createSpatialNode)
      ? pro.createSpatialNode(Math.random() < 0.5 ? -1.4 : 1.4, 0.6, 1.8, true)
      : ambGain;

    // Two-syllable distant Javanese gecko ("to-kek") via filtered formants
    for (var k = 0; k < 2; k++) {
      var t0 = now + k * 0.42;
      var o1 = ctx.createOscillator();
      o1.type = 'sawtooth';
      o1.frequency.setValueAtTime(k === 0 ? 440 : 610, t0);
      o1.frequency.exponentialRampToValueAtTime(k === 0 ? 310 : 370, t0 + 0.14);

      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = k === 0 ? 780 : 1220;
      bp.Q.value = 5.5;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.032, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);

      o1.connect(bp);
      bp.connect(g);
      g.connect(out);
      o1.start(t0);
      o1.stop(t0 + 0.18);
    }
  }

  function startNightLifeLoop() {
    if (nightLifeTimer) clearInterval(nightLifeTimer);
    nightLifeTimer = setInterval(function () {
      if (!ctx || ctx.state !== 'running' || muted || paused || wildlifeSilenced) return;
      var r = Math.random();
      if (r < 0.55) chirpCricket();
      else if (r > 0.93) callDistantTokek();
    }, 1900);
  }

  // Organic lub-dub heartbeat synced to tension
  function playHeartbeatPulse() {
    if (!ctx || muted || tension < 0.30 || wildlifeSilenced) return;
    var now = ctx.currentTime;
    var vol = clamp((tension - 0.24) * 0.44, 0.04, 0.34);

    function beat(offset, fStart, fEnd, amp) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(fStart, now + offset);
      o.frequency.exponentialRampToValueAtTime(fEnd, now + offset + 0.12);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(amp, now + offset + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.17);
      o.connect(g);
      g.connect(masterGain);
      o.start(now + offset);
      o.stop(now + offset + 0.19);
    }

    beat(0, 72, 32, vol);
    beat(0.22, 58, 28, vol * 0.7);
  }

  function startHeartbeatLoop() {
    if (heartbeatTimer) clearTimeout(heartbeatTimer);
    function tick() {
      if (ctx && ctx.state === 'running' && !muted && !paused && tension >= 0.30) {
        playHeartbeatPulse();
      }
      var intervalMs = Math.round(1260 - clamp(tension, 0, 1) * 650);
      heartbeatTimer = setTimeout(tick, Math.max(500, intervalMs));
    }
    tick();
  }

  function setTension(val01) {
    tension = clamp(val01 || 0, 0, 1);
    if (ctx && droneGain) {
      droneGain.gain.setTargetAtTime(0.055 + tension * 0.17, ctx.currentTime, 0.35);
    }
    if (pro && pro.setInfrasound) {
      pro.setInfrasound(tension);
    }
  }

  function setLitCandles(count) {
    litCandlesCount = clamp(count || 0, 0, 6);
  }

  // Sudden vacuum silence before dread reveals or jumpscare
  function triggerVacuum(durSec) {
    if (!ensure() || muted || paused) return;
    var d = clamp(durSec || 1.2, 0.3, 3.2);
    wildlifeSilenced = true;
    if (pro && pro.triggerVacuumSilence) {
      pro.triggerVacuumSilence(d, ambGain);
    } else if (ambGain && ctx) {
      var now = ctx.currentTime;
      ambGain.gain.cancelScheduledValues(now);
      ambGain.gain.setValueAtTime(ambGain.gain.value, now);
      ambGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
      ambGain.gain.setValueAtTime(0.0008, now + d);
      ambGain.gain.exponentialRampToValueAtTime(0.62, now + d + 0.55);
    }
    scheduleAudio(function () {
      wildlifeSilenced = false;
    }, Math.round(d * 1000) + 320);
  }

  // Match strike & flame catch foley
  function playMatchStrike() {
    if (!ensure() || muted) return;
    if (pro) pro.playFoley('korek', 0.19, 0, 0.93);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, now);
    bp.frequency.exponentialRampToValueAtTime(1100, now + 0.14);
    bp.Q.value = 1.8;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, 0.1, 0.19);

    // Soft flame bloom ("fwoom")
    var fl = ctx.createBufferSource();
    fl.buffer = noiseBuf;
    var flBp = ctx.createBiquadFilter();
    flBp.type = 'lowpass';
    flBp.frequency.setValueAtTime(420, now + 0.1);
    flBp.frequency.exponentialRampToValueAtTime(140, now + 0.45);
    var flG = ctx.createGain();
    flG.gain.setValueAtTime(0.0001, now + 0.09);
    flG.gain.exponentialRampToValueAtTime(0.24, now + 0.17);
    flG.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    fl.connect(flBp);
    flBp.connect(flG);
    flG.connect(masterGain);
    fl.start(now + 0.09, 0.4, 0.48);
  }

  // Cold wind draft sweeping behind the circle in 3D stereo
  // Dry leaf across itself and the short pull that closes the knot.
  function tieKnot(side) {
    if(!ensure()||paused||muted||!noiseBuf)return;
    const base=ctx.currentTime,sink=ctx.createStereoPanner?.()||masterGain;
    if(sink!==masterGain){sink.pan.value=side*.76;sink.connect(masterGain)}
    for(let j=0;j<4;j++){
      const t=base+[0,.063,.092,.199][j],len=j===3?.1:.077;
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
      src.buffer=noiseBuf;filter.type='bandpass';filter.Q.value=j===3?3:1.35;
      filter.frequency.setValueAtTime([4100,1780,2600,1075][j],t);
      filter.frequency.exponentialRampToValueAtTime(j===3?349:5350,t+len);
      amp.gain.setValueAtTime(.0001,t);
      amp.gain.exponentialRampToValueAtTime(j===3?.115:.063,t+.012);
      amp.gain.exponentialRampToValueAtTime(.0001,t+len);
      src.connect(filter);filter.connect(amp);amp.connect(sink);src.start(t,j*.088);src.stop(t+len+.024);
    }
  }

  function playColdDraft(startSide) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var dir = startSide || (Math.random() < 0.5 ? -1 : 1);

    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(290, now);
    bp.frequency.exponentialRampToValueAtTime(640, now + 0.55);
    bp.frequency.exponentialRampToValueAtTime(210, now + 1.55);
    bp.Q.value = 3.2;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.34, now + 0.48);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

    var out = masterGain;
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.setValueAtTime(dir * 0.9, now);
      sp.pan.linearRampToValueAtTime(-dir * 0.9, now + 1.55);
      sp.connect(masterGain);
      out = sp;
    }

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now, Math.random() * 0.6, 1.75);
  }

  // Creaking wooden floorboard footsteps circling behind the players in 3D HRTF
  function playCirclingSteps(stepsCount) {
    if (!ensure() || muted || paused) return;
    var count = stepsCount || 4;
    for (var i = 0; i < count; i++) {
      (function (idx) {
        scheduleAudio(function () {
          if (!ctx || muted || paused) return;
          var now = ctx.currentTime;
          var panX = -0.9 + (idx / Math.max(1, count - 1)) * 1.8;
          var dest = (pro && pro.createSpatialNode)
            ? pro.createSpatialNode(panX, -0.3, 0.85, true)
            : masterGain;

          // Hollow wood thump
          var o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(105 + Math.random() * 20, now);
          o.frequency.exponentialRampToValueAtTime(42, now + 0.11);
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          o.connect(g);
          g.connect(dest);
          o.start(now);
          o.stop(now + 0.17);

          // Stick-slip plank creak on alternating steps
          if (idx % 2 === 1) {
            var cr = ctx.createOscillator();
            cr.type = 'sawtooth';
            cr.frequency.setValueAtTime(175, now + 0.04);
            cr.frequency.linearRampToValueAtTime(132, now + 0.24);
            var cf = ctx.createBiquadFilter();
            cf.type = 'bandpass';
            cf.frequency.value = 620;
            cf.Q.value = 8;
            var cg = ctx.createGain();
            cg.gain.setValueAtTime(0.0001, now + 0.04);
            cg.gain.exponentialRampToValueAtTime(0.09, now + 0.09);
            cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
            cr.connect(cf);
            cf.connect(cg);
            cg.connect(dest);
            cr.start(now + 0.04);
            cr.stop(now + 0.28);
          }
        }, idx * 460 + Math.random() * 70);
      })(i);
    }
  }

  // FM-synthesized detuned Javanese Pelog bronze chime
  function playGamelan(noteIndex, intensity, pan) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var idx = Math.abs(noteIndex || 0) % PELOG_FREQS.length;
    var base = PELOG_FREQS[idx];
    var vol = clamp(intensity === undefined ? 0.34 : intensity, 0.05, 0.85);

    var out = masterGain;
    if (ctx.createStereoPanner && pan !== undefined) {
      var sp = ctx.createStereoPanner();
      sp.pan.value = clamp(pan, -1, 1);
      sp.connect(masterGain);
      out = sp;
    }

    var carrier = ctx.createOscillator();
    var mod = ctx.createOscillator();
    var modGain = ctx.createGain();
    var env = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(base, now);
    carrier.frequency.exponentialRampToValueAtTime(base * 0.991, now + 2.5);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(base * 2.76, now);
    modGain.gain.setValueAtTime(base * 0.82, now);
    modGain.gain.exponentialRampToValueAtTime(6, now + 1.15);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(vol * 0.38, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(out);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 2.8);
    mod.stop(now + 2.8);
  }

  // Candle snuff-out: cold breath whoosh + sharp hot wick hiss + low darkness thud
  function playCandleSnuff(panX) {
    if (!ensure() || muted) return;
    if (pro) pro.playFoley('lilinPadam', 0.25, panX);
    var now = ctx.currentTime;
    var dest = (pro && pro.createSpatialNode)
      ? pro.createSpatialNode(panX || 0, 0, -0.35, true)
      : masterGain;

    var blow = ctx.createBufferSource();
    blow.buffer = noiseBuf;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(660, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + 0.44);
    bp.Q.value = 2.5;

    var bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.exponentialRampToValueAtTime(0.46, now + 0.07);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.50);

    blow.connect(bp);
    bp.connect(bg);
    bg.connect(dest);
    blow.start(now);
    blow.stop(now + 0.54);

    // Hot wick sizzle
    var sizz = ctx.createBufferSource();
    sizz.buffer = noiseBuf;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3500;
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, now + 0.14);
    sg.gain.exponentialRampToValueAtTime(0.24, now + 0.18);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

    sizz.connect(hp);
    hp.connect(sg);
    sg.connect(dest);
    sizz.start(now + 0.12);
    sizz.stop(now + 0.82);

    // Sub darkness drop
    var sub = ctx.createOscillator();
    var subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(84, now + 0.15);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.68);
    subG.gain.setValueAtTime(0.0001, now + 0.15);
    subG.gain.exponentialRampToValueAtTime(0.36, now + 0.18);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    sub.connect(subG);
    subG.connect(masterGain);
    sub.start(now + 0.14);
    sub.stop(now + 0.76);
  }

  function playWardBlock() {
    if (!ensure() || muted || paused) return;
    playGamelan(4, 0.42, -0.35);
    scheduleAudio(function () { playGamelan(6, 0.34, 0.35); }, 130);
  }

  // Acoustic wooden talisman knock (zero electronic beep!)
  function playWoodTap(pitch) {
    if (!ensure() || muted) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = (pitch || 260) * 2.2;
    bp.Q.value = 7.5;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, Math.random() * 1.4, 0.06);
  }

  // Organic breathy paper/seal tension hum while holding to unseal or shield flame
  function startHoldHum() {
    if (!ensure() || muted) return;
    stopHoldHum();
    var now = ctx.currentTime;
    holdNoiseSrc = ctx.createBufferSource();
    holdNoiseSrc.buffer = noiseBuf;
    holdNoiseSrc.loop = true;

    holdFilter = ctx.createBiquadFilter();
    holdFilter.type = 'bandpass';
    holdFilter.frequency.setValueAtTime(220, now);
    holdFilter.frequency.exponentialRampToValueAtTime(520, now + 0.55);
    holdFilter.Q.value = 5.0;

    holdGain = ctx.createGain();
    holdGain.gain.setValueAtTime(0.0001, now);
    holdGain.gain.exponentialRampToValueAtTime(0.14, now + 0.38);

    holdNoiseSrc.connect(holdFilter);
    holdFilter.connect(holdGain);
    holdGain.connect(masterGain);
    holdNoiseSrc.start(now);
  }

  function stopHoldHum() {
    if (holdNoiseSrc && ctx) {
      try {
        holdGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        holdNoiseSrc.stop(ctx.currentTime + 0.10);
      } catch (e) {}
    }
    holdNoiseSrc = null;
    holdGain = null;
    holdFilter = null;
  }

  function playWhisper(x, y, z, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('whisper_close', x || 0.7, y || 0, z === undefined ? 0.65 : z, intensity || 0.85);
  }

  function playGroan(x, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('guttural_groan', x || 0, -0.1, 0.4, intensity || 0.85);
  }

  function playLaugh(x, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('kuntilanak_laugh', x || -0.7, 0.2, 0.6, intensity || 0.72);
  }

  function playSob(x, intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('distant_sob', x || 0.6, 0, 0.7, intensity || 0.65);
  }

  function playShriek(intensity) {
    if (!ensure() || muted) return;
    if (pro) pro.playVocalHorror('shriek_scare', 0, 0, -0.2, intensity || 0.98);
    // Low chest impact slam
    var now = ctx.currentTime;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(110, now);
    o.frequency.exponentialRampToValueAtTime(26, now + 0.48);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.55, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
    o.connect(g);
    g.connect(window.AntologiMix.impactBus(masterGain));
    o.start(now);
    o.stop(now + 0.6);
  }

  function playKnock(sideX, count) {
    if (!ensure() || muted) return;
    if (pro) pro.playSpatialKnock(sideX || -0.9, 0, 0.5, count || 3, 0.75);
  }

  function playFalseCue(kind) {
    if (!ensure() || muted) return;
    if (pro) pro.playFalseCue(kind || 'creak');
  }

  function playVictoryChord() {
    if (!ensure() || muted || paused) return;
    playGamelan(0, 0.48, -0.45);
    scheduleAudio(function () { playGamelan(2, 0.42, 0); }, 260);
    scheduleAudio(function () { playGamelan(4, 0.45, 0.45); }, 560);
  }

  function stopTransient() {
    clearPendingTimers();
    stopHoldHum();
    wildlifeSilenced = false;
    if (ctx && ambGain) {
      try {
        var now = ctx.currentTime;
        ambGain.gain.cancelScheduledValues(now);
        ambGain.gain.setTargetAtTime(0.62, now, 0.06);
      } catch (e) {}
    }
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (muted) stopHoldHum();
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.90, ctx.currentTime, 0.05);
    }
    if (pro && pro.setMuted) pro.setMuted(muted);
  }

  function setPaused(isPaused) {
    paused = !!isPaused;
    if (paused) {
      stopHoldHum();
      if (ctx && ctx.state === 'running') {
        try { ctx.suspend(); } catch (e) {}
      }
    } else {
      if (ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
    }
  }

  function isMuted() {
    return muted;
  }

  // Strictly guarded haptic vibration (zero Chrome intervention warnings!)
  function vibrate(pattern, heavyShake) {
    try {
      if (
        navigator.vibrate &&
        navigator.userActivation &&
        navigator.userActivation.isActive
      ) {
        window.NightPulse?.(pattern || 55);
      }
    } catch (e) {}
    var app = document.getElementById('phone-shell');
    if (app) {
      var cls = heavyShake ? 'shake-heavy' : 'shake';
      app.classList.remove('shake', 'shake-heavy');
      void app.offsetWidth;
      app.classList.add(cls);
    }
  }

  global.RitualAudio = {
    ensure: ensure,
    setTension: setTension,
    setLitCandles: setLitCandles,
    triggerVacuum: triggerVacuum,
    playMatchStrike: playMatchStrike,
    tieKnot: tieKnot,
    playColdDraft: playColdDraft,
    playCirclingSteps: playCirclingSteps,
    playGamelan: playGamelan,
    playCandleSnuff: playCandleSnuff,
    playWardBlock: playWardBlock,
    playTap: playWoodTap,
    startHoldHum: startHoldHum,
    stopHoldHum: stopHoldHum,
    playWhisper: playWhisper,
    playGroan: playGroan,
    playLaugh: playLaugh,
    playSob: playSob,
    playShriek: playShriek,
    playKnock: playKnock,
    playFalseCue: playFalseCue,
    playVictoryChord: playVictoryChord,
    stopTransient: stopTransient,
    setMuted: setMuted,
    setPaused: setPaused,
    isMuted: isMuted,
    vibrate: vibrate
  };
})(window);
