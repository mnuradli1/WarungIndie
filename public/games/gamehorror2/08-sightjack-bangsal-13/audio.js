/* ==========================================================================
   08-sightjack-bangsal-13/audio.js
   Clinical Indonesian RSUD Hospital Acoustic Foley + HorrorAudioPro('hospital')
   - Wet palms & cloth dragging across ceramic tiles (sreeek... tuk...)
   - Failing neon ballast hum + hollow corridor draft + distant night bleed
   - Analog Sight-Jack radio tuning burst + muffled world bus + link overload
   - 0.35s vacuum dread-beat before 3-frame lunging jumpscare
   - userActivation-guarded haptics
   ========================================================================== */
(function () {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var limiter = null;
  var worldBus = null;
  var worldFilter = null;
  var sjGain = null;
  var sjTinnitusOsc = null;
  var sjTinnitusGain = null;
  var sjNoiseGain = null;
  var droneGain = null;
  var buzzGain = null;
  var nightGain = null;
  var noiseBuffer = null;

  var isInitialized = false;
  var isMuted = false;
  var isPaused = false;
  var isSightJacking = false;
  var lastSightJackActive = false;

  var proAudio = (window.HorrorAudioPro && typeof window.HorrorAudioPro.create === 'function')
    ? window.HorrorAudioPro.create('hospital')
    : null;

  function createNoiseBuffer(audioCtx) {
    var length = Math.floor(audioCtx.sampleRate * 2.5);
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.35) * 0.14;
    }
    return buffer;
  }

  function updateMasterGain() {
    if (!ctx || !masterGain) return;
    var now = ctx.currentTime;
    var target = (isMuted || isPaused) ? 0.0001 : 0.92;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(target, now, 0.04);
  }

  function createPanner(pan) {
    var clamped = Math.max(-1, Math.min(1, pan || 0));
    if (ctx && typeof ctx.createStereoPanner === 'function') {
      var p = ctx.createStereoPanner();
      p.pan.value = clamped;
      return p;
    }
    return ctx.createGain();
  }

  function init() {
    if (isInitialized) {
      if (ctx && ctx.state === 'suspended' && !isPaused) {
        ctx.resume().catch(function () {});
      }
      if (proAudio) {
        proAudio.ensure(ctx, masterGain);
        proAudio.setMuted(isMuted);
      }
      return;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      ctx = new AudioCtx();
    } catch (e) {
      return;
    }

    noiseBuffer = createNoiseBuffer(ctx);

    masterGain = ctx.createGain();
    masterGain.gain.value = (isMuted || isPaused) ? 0.0001 : 0.92;
    if (typeof ctx.createDynamicsCompressor === 'function') {
      limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 12;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.15;
      masterGain.connect(limiter);
      limiter.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
    } else {
      masterGain.connect(window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
    }

    // World ambience & foley bus (muffles deeply during Sight-Jack)
    worldFilter = ctx.createBiquadFilter();
    worldFilter.type = 'lowpass';
    worldFilter.frequency.value = 14000;
    worldFilter.Q.value = 0.7;

    worldBus = ctx.createGain();
    worldBus.gain.value = 1.0;
    worldBus.connect(worldFilter);
    worldFilter.connect(masterGain);

    // 1. Sub-bass clinical dread drone (41Hz + 43.4Hz beating)
    droneGain = ctx.createGain();
    droneGain.gain.value = 0.11;
    var droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 128;

    var osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 41;
    var osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 43.4;

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(worldBus);
    osc1.start();
    osc2.start();

    // 2. Failing RSUD fluorescent ballast hum (100Hz harmonic buzz)
    buzzGain = ctx.createGain();
    buzzGain.gain.value = 0.022;
    var buzzFilter = ctx.createBiquadFilter();
    buzzFilter.type = 'bandpass';
    buzzFilter.frequency.value = 210;
    buzzFilter.Q.value = 3.6;

    var buzzOsc = ctx.createOscillator();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.value = 100;
    buzzOsc.connect(buzzFilter);
    buzzFilter.connect(buzzGain);
    buzzGain.connect(worldBus);
    buzzOsc.start();

    // 3. Hollow hospital corridor air draft & stairwell louver breeze
    var ventSrc = ctx.createBufferSource();
    ventSrc.buffer = noiseBuffer;
    ventSrc.loop = true;
    var ventFilter = ctx.createBiquadFilter();
    ventFilter.type = 'bandpass';
    ventFilter.frequency.value = 310;
    ventFilter.Q.value = 1.8;
    var ventGain = ctx.createGain();
    ventGain.gain.value = 0.05;
    ventSrc.connect(ventFilter);
    ventFilter.connect(ventGain);
    ventGain.connect(worldBus);
    ventSrc.start();

    // 4. Distant humid Indonesian night air hiss through stairwell window
    var nightSrc = ctx.createBufferSource();
    nightSrc.buffer = noiseBuffer;
    nightSrc.loop = true;
    var nightFilter = ctx.createBiquadFilter();
    nightFilter.type = 'bandpass';
    nightFilter.frequency.value = 4100;
    nightFilter.Q.value = 5.5;
    nightGain = ctx.createGain();
    nightGain.gain.value = 0.012;
    nightSrc.connect(nightFilter);
    nightFilter.connect(nightGain);
    nightGain.connect(worldBus);
    nightSrc.start();

    // 5. Sight-Jack dedicated analog static + inner-ear pressure bus
    sjGain = ctx.createGain();
    sjGain.gain.value = 0.0001;
    sjGain.connect(masterGain);

    var sjNoise = ctx.createBufferSource();
    sjNoise.buffer = noiseBuffer;
    sjNoise.loop = true;
    var sjFilter = ctx.createBiquadFilter();
    sjFilter.type = 'bandpass';
    sjFilter.frequency.value = 1350;
    sjFilter.Q.value = 0.95;
    sjNoiseGain = ctx.createGain();
    sjNoiseGain.gain.value = 0.34;
    sjNoise.connect(sjFilter);
    sjFilter.connect(sjNoiseGain);
    sjNoiseGain.connect(sjGain);
    sjNoise.start();

    sjTinnitusOsc = ctx.createOscillator();
    sjTinnitusOsc.type = 'sine';
    sjTinnitusOsc.frequency.value = 3180;
    sjTinnitusGain = ctx.createGain();
    sjTinnitusGain.gain.value = 0.018;
    sjTinnitusOsc.connect(sjTinnitusGain);
    sjTinnitusGain.connect(sjGain);
    sjTinnitusOsc.start();

    isInitialized = true;
    if (proAudio) {
      proAudio.ensure(ctx, masterGain);
      proAudio.setMuted(isMuted);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }

  function setMuted(muted) {
    isMuted = !!muted;
    updateMasterGain();
    if (proAudio) proAudio.setMuted(isMuted);
  }

  function setPaused(paused) {
    isPaused = !!paused;
    updateMasterGain();
    if (proAudio && isPaused) proAudio.setInfrasound(0);
    if (!ctx) return;
    if (isPaused) {
      if (sjGain) {
        sjGain.gain.cancelScheduledValues(ctx.currentTime);
        sjGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
      }
      if (ctx.state === 'running') ctx.suspend().catch(function () {});
    } else {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    }
  }

  function resetMix() {
    isSightJacking = false;
    lastSightJackActive = false;
    if (!isInitialized || !ctx) return;
    var now = ctx.currentTime;
    if (worldBus) {
      worldBus.gain.cancelScheduledValues(now);
      worldBus.gain.setValueAtTime(1.0, now);
    }
    if (worldFilter) {
      worldFilter.frequency.cancelScheduledValues(now);
      worldFilter.frequency.setValueAtTime(14000, now);
    }
    if (sjGain) {
      sjGain.gain.cancelScheduledValues(now);
      sjGain.gain.setValueAtTime(0.0001, now);
    }
    if (droneGain) {
      droneGain.gain.cancelScheduledValues(now);
      droneGain.gain.setTargetAtTime(0.11, now, 0.05);
    }
    if (buzzGain) {
      buzzGain.gain.cancelScheduledValues(now);
      buzzGain.gain.setTargetAtTime(0.022, now, 0.05);
    }
    if (nightGain) {
      nightGain.gain.cancelScheduledValues(now);
      nightGain.gain.setTargetAtTime(0.012, now, 0.05);
    }
    if (proAudio) {
      proAudio.setInfrasound(0);
      proAudio.setMuted(isMuted);
    }
    updateMasterGain();
  }

  function setAmbience(flickerAmount, dangerLevel) {
    if (!isInitialized || !ctx) return;
    var now = ctx.currentTime;
    var fl = Math.max(0, Math.min(1, flickerAmount || 0));
    var dn = Math.max(0, Math.min(1, dangerLevel || 0));
    buzzGain.gain.setTargetAtTime(0.012 + fl * 0.068, now, 0.06);
    droneGain.gain.setTargetAtTime(0.09 + dn * 0.17, now, 0.12);
    if (nightGain) {
      // Distant night crickets drop silent when she gets close
      nightGain.gain.setTargetAtTime(Math.max(0.001, 0.014 * (1 - dn * 0.9)), now, 0.18);
    }
  }

  function playStaticBurst(duration, vol, stinger) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + duration);
    filter.Q.value = 1.3;

    var g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(stinger ? window.AntologiMix.impactBus(masterGain) : masterGain);
    src.start(now, Math.random() * 0.6);
    src.stop(now + duration + 0.02);
  }

  function setSightJack(active, intensity, linkHeat) {
    if (proAudio && proAudio.mix) proAudio.mix.shelter(active);
    isSightJacking = !!active;
    if (!isInitialized || !ctx) return;
    var now = ctx.currentTime;
    var level = Math.max(0, Math.min(1, intensity || 0));
    var heat = Math.max(0, Math.min(1, linkHeat || 0));

    if (isSightJacking !== lastSightJackActive) {
      lastSightJackActive = isSightJacking;
      if (isSightJacking) {
        playStaticBurst(0.18, 0.40);
      } else {
        playStaticBurst(0.09, 0.20);
      }
    }

    if (isSightJacking) {
      worldFilter.frequency.setTargetAtTime(360, now, 0.05);
      sjGain.gain.setTargetAtTime(0.42 + level * 0.30 + heat * 0.22, now, 0.05);
      sjTinnitusOsc.frequency.setTargetAtTime(3100 + level * 420 + heat * 620, now, 0.08);
      sjTinnitusGain.gain.setTargetAtTime(0.015 + level * 0.022 + heat * 0.025, now, 0.08);
    } else {
      worldFilter.frequency.setTargetAtTime(14000, now, 0.07);
      sjGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
  }

  // Physically modeled Suster Ngesot crawl: wet palm slap (tuk) + wet cloth/skin drag on ceramic tiles (sreeek) + rusted IV caster squeak
  // Four staggered nails on a ceramic tile, followed by a palm if she
  // misses. The direction comes from the same wrist as the animation.
  function playNails(pan,miss){
    if(!isInitialized||!ctx||isMuted||isPaused||!noiseBuffer)return;
    const room=createPanner(pan),t=ctx.currentTime;
    room.connect(worldBus);
    for(let i=0;i<(miss?2:4);i++){
      const start=t+i*(miss?.043:.019),length=miss?.154:.09;
      const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),env=ctx.createGain();
      src.buffer=noiseBuffer;
      bp.type='bandpass';bp.Q.value=miss?2.1:6;
      bp.frequency.setValueAtTime(miss?732-i*166:2800+i*295,start);
      bp.frequency.exponentialRampToValueAtTime(miss?164:972+i*58,start+length);
      env.gain.setValueAtTime(.0001,start);
      env.gain.exponentialRampToValueAtTime(miss?.265:.122,start+.005);
      env.gain.exponentialRampToValueAtTime(.0001,start+length);
      src.connect(bp);bp.connect(env);env.connect(room);
      src.start(start,(i+1)*.018);src.stop(start+length+.008);
    }
  }

  function playMonsterStep(pan, proximity) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var prox = Math.max(0.05, Math.min(1, proximity || 0));
    var now = ctx.currentTime;
    var panner = createPanner(pan);
    panner.connect(worldBus);

    // 1. Wet palm slap on cold ceramic tile ("tuk...")
    var slapSrc = ctx.createBufferSource();
    slapSrc.buffer = noiseBuffer;
    var slapBp = ctx.createBiquadFilter();
    slapBp.type = 'bandpass';
    slapBp.frequency.setValueAtTime(540 + prox * 160, now);
    slapBp.Q.value = 2.4;
    var slapG = ctx.createGain();
    slapG.gain.setValueAtTime(0.001, now);
    slapG.gain.linearRampToValueAtTime(0.24 * prox, now + 0.008);
    slapG.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    slapSrc.connect(slapBp);
    slapBp.connect(slapG);
    slapG.connect(panner);
    slapSrc.start(now, Math.random() * 1.1, 0.09);

    var palmBody = ctx.createOscillator();
    palmBody.type = 'sine';
    palmBody.frequency.setValueAtTime(102 + prox * 24, now);
    palmBody.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    var palmG = ctx.createGain();
    palmG.gain.setValueAtTime(0.001, now);
    palmG.gain.linearRampToValueAtTime(0.20 * prox, now + 0.01);
    palmG.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    palmBody.connect(palmG);
    palmG.connect(panner);
    palmBody.start(now);
    palmBody.stop(now + 0.12);

    // 2. Wet cloth & torso dragging across hospital tiles ("sreeek...")
    var dragSrc = ctx.createBufferSource();
    dragSrc.buffer = noiseBuffer;
    var dragBp = ctx.createBiquadFilter();
    dragBp.type = 'bandpass';
    dragBp.frequency.setValueAtTime(1180 + Math.random() * 240, now + 0.04);
    dragBp.frequency.exponentialRampToValueAtTime(640, now + 0.34);
    dragBp.Q.value = 3.2;
    var dragG = ctx.createGain();
    dragG.gain.setValueAtTime(0.0001, now + 0.03);
    dragG.gain.linearRampToValueAtTime(0.20 * prox, now + 0.09);
    dragG.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    dragSrc.connect(dragBp);
    dragBp.connect(dragG);
    dragG.connect(panner);
    dragSrc.start(now + 0.03, Math.random() * 1.1, 0.38);

    // 3. Intermittent rusted IV-pole / caster wheel squeak on tile grout
    if (Math.random() < 0.65) {
      var sqSrc = ctx.createBufferSource();
      sqSrc.buffer = noiseBuffer;
      var sqFilter = ctx.createBiquadFilter();
      sqFilter.type = 'bandpass';
      sqFilter.frequency.setValueAtTime(2250 + Math.random() * 480, now + 0.08);
      sqFilter.frequency.exponentialRampToValueAtTime(1320, now + 0.30);
      sqFilter.Q.value = 14.0;
      var sqG = ctx.createGain();
      sqG.gain.setValueAtTime(0.0001, now + 0.07);
      sqG.gain.linearRampToValueAtTime(0.12 * prox, now + 0.11);
      sqG.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      sqSrc.connect(sqFilter);
      sqFilter.connect(sqG);
      sqG.connect(panner);
      sqSrc.start(now + 0.07, Math.random(), 0.30);
    }
  }

  function playGurneySqueak(pan) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var panner = createPanner(pan || (Math.random() < 0.5 ? -0.75 : 0.75));
    panner.connect(worldBus);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.frequency.linearRampToValueAtTime(1920, now + 0.22);
    bp.frequency.exponentialRampToValueAtTime(1180, now + 0.55);
    bp.Q.value = 18;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    src.connect(bp);
    bp.connect(g);
    g.connect(panner);
    src.start(now, Math.random(), 0.6);
  }

  function playPlayerStep() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 420;
    f.Q.value = 1.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.052, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.068);
    src.connect(f);
    f.connect(g);
    g.connect(worldBus);
    src.start(now, Math.random(), 0.085);
  }

  function playHeartbeat(intensity) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var level = Math.max(0.15, Math.min(1, intensity || 0.4));
    var now = ctx.currentTime;

    function beat(offset, peakFreq, vol) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(peakFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(vol, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.19);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.21);
    }

    beat(0, 62, 0.34 * level);
    beat(0.19, 52, 0.22 * level);
  }

  // A breath through a brass whistle, then a lower, shorter answer.
  function playWardWhistle() {
    if(!isInitialized||!ctx||isMuted||isPaused)return;
    for(var i=0;i<2;i++){
      var t=ctx.currentTime+i*.48, pitch=i?882:1220, duration=i ? .24 : .37;
      var tone=ctx.createOscillator(), breath=ctx.createGain();
      tone.frequency.setValueAtTime(pitch*.74,t);
      tone.frequency.exponentialRampToValueAtTime(pitch,t+.065);
      tone.frequency.linearRampToValueAtTime(pitch*.93,t+duration);
      breath.gain.setValueAtTime(.0001,t);
      var level=(i ? .024 : .043)*(window.NightOptions?.gentle ? .45 : 1);
      breath.gain.exponentialRampToValueAtTime(level,t+.06);
      breath.gain.exponentialRampToValueAtTime(.0001,t+duration);
      tone.connect(breath);breath.connect(worldBus);
      tone.start(t);tone.stop(t+duration+.01);
    }
  }

  function playPagingChime() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    // Distant detuned RSUD hospital PA chime echoing down empty tiled corridors
    var notes = [587.3, 466.1, 341.0];
    notes.forEach(function (freq, idx) {
      var t = now + idx * 0.50;
      var carrier = ctx.createOscillator();
      var mod = ctx.createOscillator();
      var modGain = ctx.createGain();
      var outGain = ctx.createGain();
      var filter = ctx.createBiquadFilter();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, t);
      carrier.frequency.linearRampToValueAtTime(freq * 0.972, t + 1.5);

      mod.type = 'sine';
      mod.frequency.value = freq * 2.71;
      modGain.gain.setValueAtTime(freq * 0.34, t);
      modGain.gain.exponentialRampToValueAtTime(1, t + 1.15);

      filter.type = 'bandpass';
      filter.frequency.value = 920;
      filter.Q.value = 1.6;

      outGain.gain.setValueAtTime(0.001, t);
      outGain.gain.linearRampToValueAtTime(0.068, t + 0.03);
      outGain.gain.exponentialRampToValueAtTime(0.0005, t + 1.7);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(filter);
      filter.connect(outGain);
      outGain.connect(worldBus);

      carrier.start(t);
      mod.start(t);
      carrier.stop(t + 1.75);
      mod.stop(t + 1.75);
    });
  }

  function playSpotScare() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, now);
    bp.frequency.exponentialRampToValueAtTime(2150, now + 0.28);
    bp.frequency.exponentialRampToValueAtTime(490, now + 0.72);
    bp.Q.value = 4.4;

    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.42, now + 0.05);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    src.connect(bp);
    bp.connect(ng);
    ng.connect(window.AntologiMix.impactBus(masterGain));
    src.start(now, 0.1, 0.8);

    // Dissonant metal scrape bow
    [518, 554].forEach(function (f) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.frequency.linearRampToValueAtTime(f * 1.10, now + 0.55);
      var lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 1350;
      lp.Q.value = 2.2;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      o.connect(lp);
      lp.connect(g);
      g.connect(window.AntologiMix.impactBus(masterGain));
      o.start(now);
      o.stop(now + 0.62);
    });
  }

  function playSightJackSelfShock() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    playStaticBurst(0.24, 0.50);

    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(88, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.45);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  function playLinkOverload() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    playStaticBurst(0.30, 0.46);
    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.40);
  }

  // The receiver's relay clicks in the player's ear. It must stay clear
  // through the 360 Hz low-pass on the ward while borrowing her eyes.
  function playLinkReady() {
    if (!isInitialized || !ctx || isMuted || isPaused || !noiseBuffer) return;
    const t=ctx.currentTime, contact=ctx.createBufferSource(), metal=ctx.createBiquadFilter();
    contact.buffer=noiseBuffer;
    metal.type='bandpass';
    metal.frequency.value=2480;
    metal.Q.value=1.7;
    const click=ctx.createGain();
    click.gain.setValueAtTime(.001,t);
    click.gain.linearRampToValueAtTime(.19,t+.002);
    click.gain.exponentialRampToValueAtTime(.0001,t+.033);
    contact.connect(metal);metal.connect(click);click.connect(masterGain);
    contact.start(t,.14,.043);
    const pulse=ctx.createOscillator(), env=ctx.createGain();
    pulse.type='sine';
    pulse.frequency.setValueAtTime(1180,t+.006);
    pulse.frequency.exponentialRampToValueAtTime(904,t+.095);
    env.gain.setValueAtTime(.0001,t+.006);
    env.gain.linearRampToValueAtTime(.076,t+.011);
    env.gain.exponentialRampToValueAtTime(.0001,t+.115);
    pulse.connect(env);env.connect(masterGain);
    pulse.start(t+.006);pulse.stop(t+.12);
    pulse.onended=()=>{contact.disconnect();metal.disconnect();click.disconnect();pulse.disconnect();env.disconnect()};
  }

  function playFuseTick() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2800;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.20, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    src.connect(hp);
    hp.connect(g);
    g.connect(worldBus);
    src.start(now, Math.random(), 0.075);
  }

  function playFuseComplete() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    if (proAudio) proAudio.playFoley('kunci', 0.18);
    var now = ctx.currentTime;
    // Heavy steel breaker clunk
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 320;
    bp.Q.value = 1.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(worldBus);
    src.start(now, 0.1, 0.16);

    // Transformer hum surge
    var hum = ctx.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(68, now + 0.05);
    hum.frequency.exponentialRampToValueAtTime(145, now + 0.45);
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    var hg = ctx.createGain();
    hg.gain.setValueAtTime(0.001, now + 0.05);
    hg.gain.linearRampToValueAtTime(0.13, now + 0.14);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    hum.connect(lp);
    lp.connect(hg);
    hg.connect(worldBus);
    hum.start(now + 0.05);
    hum.stop(now + 0.66);
  }

  function playHideToggle(entering) {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    if (proAudio) proAudio.playFoley('kain', 0.17);
    var now = ctx.currentTime;
    // Hospital privacy curtain rings sliding on aluminum rail
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(entering ? 920 : 1240, now);
    bp.frequency.linearRampToValueAtTime(entering ? 460 : 720, now + 0.24);
    bp.Q.value = 2.0;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    src.connect(bp);
    bp.connect(g);
    g.connect(worldBus);
    src.start(now, Math.random(), 0.28);
  }

  function playPaperRustle() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    if (proAudio) proAudio.playFoley('kertas', 0.18);
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 1.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, 0.4, 0.19);
  }

  function playElevatorReady() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    [987.7, 1975.5].forEach(function (f, i) {
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.20 : 0.07, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 1.8);
      o.connect(g);
      g.connect(masterGain);
      o.start(now);
      o.stop(now + 1.85);
    });
  }

  function playElevatorEscape() {
    playElevatorReady();
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 210;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now + 0.15);
    g.gain.linearRampToValueAtTime(0.28, now + 0.42);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(now + 0.15, 0, 1.4);
  }

  // 0.35s vacuum silence dread-beat right before the lunging jumpscare!
  function playDreadBeat() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    if (proAudio) {
      proAudio.triggerVacuumSilence(0.42, worldBus);
    }
    if (sjGain) {
      sjGain.gain.cancelScheduledValues(now);
      sjGain.gain.setTargetAtTime(0.0001, now, 0.02);
    }
    // Single hollow ear-pressure suction drop
    var osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(76, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.32);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.30, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(g);
    g.connect(window.AntologiMix.impactBus(masterGain));
    osc.start(now);
    osc.stop(now + 0.36);
  }

  function playDeathScare() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    playStaticBurst(0.70, 0.65, true);

    var freqs = [184, 198, 590, 636];
    freqs.forEach(function (f) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 0.58, now + 0.88);
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1850;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.13, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      o.connect(lp);
      lp.connect(g);
      g.connect(window.AntologiMix.impactBus(masterGain));
      o.start(now);
      o.stop(now + 0.96);
    });
  }

  function playTabReturnWhisper() {
    if (!isInitialized || !ctx || isMuted || isPaused) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.linearRampToValueAtTime(680, now + 0.65);
    bp.Q.value = 5.0;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.70);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now, 0.2, 0.74);
  }

  function haptic(pattern, shakeSize) {
    try {
      var canVibe = typeof navigator !== 'undefined' &&
        typeof navigator.vibrate === 'function' &&
        !!(navigator.userActivation && navigator.userActivation.isActive);
      if (canVibe) {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}

    if (shakeSize) {
      var shell = document.getElementById('phone-shell');
      if (shell) {
        var cls = shakeSize === 'lg' ? 'shake-lg' : 'shake-sm';
        shell.classList.remove('shake-sm', 'shake-lg');
        void shell.offsetWidth;
        shell.classList.add(cls);
      }
    }
  }

  function setInfrasound(tension) {
    if (!proAudio || !isInitialized) return;
    proAudio.setInfrasound((isPaused || isMuted) ? 0 : (tension || 0));
  }

  function playVocalHorror(type, relX, relY, relZ, intensity) {
    if (!proAudio || !isInitialized || isMuted || isPaused) return;
    proAudio.playVocalHorror(type, relX, relY, relZ, intensity);
  }

  function triggerVacuumSilence(durationSec) {
    if (!proAudio || !isInitialized || isMuted || isPaused) return;
    proAudio.triggerVacuumSilence(durationSec || 1.2, worldBus);
  }

  function playFalseCue(kind) {
    if (!proAudio || !isInitialized || isMuted || isPaused) return;
    proAudio.playFalseCue(kind);
  }

  function getProAudio() {
    return proAudio;
  }

  window.HospitalAudio = {
    init: init,
    setMuted: setMuted,
    setPaused: setPaused,
    resetMix: resetMix,
    setAmbience: setAmbience,
    setInfrasound: setInfrasound,
    setSightJack: setSightJack,
    playNails: playNails,
    playMonsterStep: playMonsterStep,
    playGurneySqueak: playGurneySqueak,
    playPlayerStep: playPlayerStep,
    playHeartbeat: playHeartbeat,
    playPagingChime: playPagingChime,
    playWardWhistle: playWardWhistle,
    playSpotScare: playSpotScare,
    playSightJackSelfShock: playSightJackSelfShock,
    playLinkOverload: playLinkOverload,
    playLinkReady: playLinkReady,
    playFuseTick: playFuseTick,
    playFuseComplete: playFuseComplete,
    playHideToggle: playHideToggle,
    playPaperRustle: playPaperRustle,
    playElevatorReady: playElevatorReady,
    playElevatorEscape: playElevatorEscape,
    playDreadBeat: playDreadBeat,
    playDeathScare: playDeathScare,
    playTabReturnWhisper: playTabReturnWhisper,
    playVocalHorror: playVocalHorror,
    triggerVacuumSilence: triggerVacuumSilence,
    playFalseCue: playFalseCue,
    getProAudio: getProAudio,
    haptic: haptic
  };
})();
