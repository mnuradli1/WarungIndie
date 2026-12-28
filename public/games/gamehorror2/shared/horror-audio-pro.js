/* ============================================================================
   shared/horror-audio-pro.js — HRTF 3D Binaural + Convolver Reverb +
   3-Formant Human Vocal Horror + Vacuum Silence + Infrasound Dread Engine
   Zero external files • Pure Web Audio API • Works on http:// & file://
   Exposes window.HorrorAudioPro
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createEngine(preset) {
    var ctx = null;
    var masterGain = null;
    var spatialReturn = null;
    var speechGain = null;
    var wetReverb = null;
    var reverbGain = null;
    var infraOsc1 = null;
    var infraOsc2 = null;
    var infraGain = null;
    var noiseBuf = null;
    var muted = false;
    var dips = new WeakMap();
    var mix = null;
    var knocks = null;
    var door = null;
    var lastDoor = -Infinity;
    var roomPreset = preset || 'kosan';

    var REVERB_PROFILES = {
      kosan:        { dur: 1.15, decay: 3.1, lp: 2400, wet: 0.34 },
      hospital:     { dur: 2.35, decay: 2.1, lp: 3400, wet: 0.44 },
      bunker:       { dur: 2.85, decay: 1.85, lp: 1850, wet: 0.50 },
      morgue:       { dur: 2.05, decay: 2.3, lp: 3200, wet: 0.42 },
      train:        { dur: 0.85, decay: 3.6, lp: 2100, wet: 0.28 },
      forest_booth: { dur: 1.45, decay: 2.8, lp: 1900, wet: 0.32 },
      alley:        { dur: 1.80, decay: 2.5, lp: 2500, wet: 0.38 }
    };

    function buildNoiseBuffer(ac) {
      var len = Math.floor(ac.sampleRate * 2.5);
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    // Procedurally generate stereo exponential-decay room Impulse Response (0 KB!)
    function buildReverbBuffer(ac, profile) {
      var p = REVERB_PROFILES[profile] || REVERB_PROFILES.kosan;
      var len = Math.floor(ac.sampleRate * p.dur);
      var buf = ac.createBuffer(2, len, ac.sampleRate);
      for (var ch = 0; ch < 2; ch++) {
        var data = buf.getChannelData(ch);
        var last = 0;
        var lpAlpha = clamp(p.lp / ac.sampleRate * 3.2, 0.05, 0.85);
        for (var i = 0; i < len; i++) {
          var t = i / len;
          var env = Math.pow(1 - t, p.decay);
          // Early reflections cluster in first 45ms
          var early = (i < ac.sampleRate * 0.045 && (i % 413 === 0 || i % 677 === 0)) ? 1.55 : 1.0;
          var raw = (Math.random() * 2 - 1) * env * early;
          last = last + lpAlpha * (raw - last);
          data[i] = last;
        }
      }
      return buf;
    }

    function ensure(existingCtx, existingMaster, closeBus) {
      if (ctx) {
        if (ctx.state === 'suspended') {
          try { ctx.resume(); } catch (e) {}
        }
        return true;
      }
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = existingCtx || new AC();
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0.0001 : 0.92;
        masterGain.connect(existingMaster || window.WarungIndieSDK?.output?.(ctx) || ctx.destination);
        // Some rooms physically close over the listener. Keep the direct
        // story line on the same near bus as breathing, still under master
        // mute and compression. Its wall reflections stay inside the room.
        if(closeBus){
          speechGain=ctx.createGain();
          speechGain.gain.value=masterGain.gain.value;
          speechGain.connect(closeBus);
        }
        // One stereo EQ after positioning for all overlapping cues. Leave
        // footfall weight and the high edge of a scrape audible during VO.
        spatialReturn=ctx.createBiquadFilter();
        spatialReturn.type='peaking';
        spatialReturn.frequency.value=2200;
        spatialReturn.Q.value=.86;
        spatialReturn.gain.value=0;
        spatialReturn.connect(masterGain);
        function makeSpace(e){
          spatialReturn.gain.setTargetAtTime(e.detail?-3.6:0,ctx.currentTime,e.detail?.024:.19);
        }
        global.addEventListener('malam:talking',makeSpace);
        ctx.addEventListener('statechange',function(){
          if(ctx.state==='closed')global.removeEventListener('malam:talking',makeSpace);
        });

        noiseBuf = buildNoiseBuffer(ctx);
        // Decode once per engine. Keep the old transients on unsupported devices.
        function decode(encoded, ready) {
          if (!encoded) return;
          // Avoid an intermediate array of boxed bytes on the first input
          // frame. Direct-file playback also works on older mobile browsers.
          var bytes;
          if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(encoded);
          else {
            var raw = atob(encoded);
            bytes = new Uint8Array(raw.length);
            for (var i = 0; i < raw.length; ++i) bytes[i] = raw.charCodeAt(i);
          }
          ctx.decodeAudioData(bytes.buffer, ready, function () {});
        }
        decode(global.AntologiKnocks, function (buffer) { knocks = buffer; });
        decode(global.AntologiDoor, function (buffer) { door = buffer; });

        // Synthetic Convolver Reverb bus
        var prof = REVERB_PROFILES[roomPreset] || REVERB_PROFILES.kosan;
        wetReverb = ctx.createConvolver();
        wetReverb.buffer = buildReverbBuffer(ctx, roomPreset);
        reverbGain = ctx.createGain();
        reverbGain.gain.value = prof.wet;
        wetReverb.connect(reverbGain);
        reverbGain.connect(spatialReturn);

        // Infrasound psychoacoustic beating layer (34 Hz + 37.8 Hz = 3.8 Hz dread throb)
        infraGain = ctx.createGain();
        infraGain.gain.value = 0.0001;
        var infraLP = ctx.createBiquadFilter();
        infraLP.type = 'lowpass';
        infraLP.frequency.value = 72;
        infraOsc1 = ctx.createOscillator();
        infraOsc1.type = 'sine';
        infraOsc1.frequency.value = 34;
        infraOsc2 = ctx.createOscillator();
        infraOsc2.type = 'sine';
        infraOsc2.frequency.value = 37.8;
        infraOsc1.connect(infraLP);
        infraOsc2.connect(infraLP);
        infraLP.connect(infraGain);
        infraGain.connect(masterGain);
        infraOsc1.start();
        infraOsc2.start();

        if (global.AntologiMix && global.AntologiRoom && global.AntologiFoley) {
          mix = global.AntologiMix.create(ctx, masterGain, createSpatialNode, decode, true, speechGain);
          mix.mute(muted);
        }
        if (ctx.state === 'suspended') ctx.resume();
        return true;
      } catch (e) {
        return false;
      }
    }

    // Create true 3D HRTF Binaural PannerNode (x: -1..1 L/R, y: -1..1 down/up, z: -1 front / +1 behind!)
    function createSpatialNode(x, y, z, sendReverb) {
      var out = null;
      try {
        var panner = ctx.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.refDistance = 0.7;
        panner.maxDistance = 12;
        panner.rolloffFactor = 1.25;
        var px = clamp(x || 0, -4, 4);
        var py = clamp(y || 0, -3, 3);
        var pz = z === undefined ? -0.6 : clamp(z, -4, 4);
        if (panner.positionX) {
          panner.positionX.value = px;
          panner.positionY.value = py;
          panner.positionZ.value = pz;
        } else if (panner.setPosition) {
          panner.setPosition(px, py, pz);
        }
        panner.connect(spatialReturn);
        if (sendReverb !== false && wetReverb) panner.connect(wetReverb);
        out = panner;
      } catch (e) {
        // Fallback to StereoPanner or direct masterGain on very old browsers
        if (ctx.createStereoPanner) {
          var sp = ctx.createStereoPanner();
          sp.pan.value = clamp(x || 0, -1, 1);
          sp.connect(spatialReturn);
          if (sendReverb !== false && wetReverb) sp.connect(wetReverb);
          out = sp;
        } else {
          out = spatialReturn;
        }
      }
      return out;
    }

    // ------------------------------------------------------------------------
    // 3-FORMANT HUMAN VOCAL HORROR SYNTHESIZER (0 KB MP3!)
    // Presets: 'whisper_close' | 'kuntilanak_laugh' | 'distant_sob' |
    //          'guttural_groan' | 'shriek_scare'
    // ------------------------------------------------------------------------
    function playVocalHorror(type, x, y, z, intensity) {
      if (!ensure() || muted) return;
      var now = ctx.currentTime;
      if (mix) mix.duck(type === 'shriek_scare' ? 1.5 : 0.8, 0.36);
      var vol = clamp(intensity === undefined ? 0.8 : intensity, 0.1, 1.2);
      if (type === 'shriek_scare') {
        vol *= mix ? mix.capture() : (global.AntologiMix?.impactLevel() ?? 1);
        if (!vol) return;
      }
      var dest = createSpatialNode(x || 0, y || 0, z === undefined ? 0.55 : z, true);

      function makeFormantBank(f1, f2, f3, q, gainAmt) {
        var mix = ctx.createGain();
        mix.gain.value = gainAmt;
        mix.connect(dest);
        var freqs = [f1, f2, f3];
        var filters = [];
        for (var i = 0; i < 3; i++) {
          var bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(freqs[i], now);
          bp.Q.value = q || 8;
          bp.connect(mix);
          filters.push(bp);
        }
        return { filters: filters, mix: mix };
      }

      if (type === 'whisper_close') {
        // Breathy Indonesian sibilant whisper ("sshh... haaa...") 15cm behind ear!
        var dur = 1.45;
        var bank = makeFormantBank(720, 1580, 2950, 7.5, 0.001);
        bank.mix.gain.exponentialRampToValueAtTime(0.32 * vol, now + 0.28);
        bank.mix.gain.exponentialRampToValueAtTime(0.24 * vol, now + 0.85);
        bank.mix.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        // Vowel formant glide ("haaa" -> "sshh")
        bank.filters[0].frequency.exponentialRampToValueAtTime(520, now + dur);
        bank.filters[1].frequency.exponentialRampToValueAtTime(2250, now + dur);

        var src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        src.loop = true;
        // Syllabic modulation
        var am = ctx.createOscillator();
        var amG = ctx.createGain();
        am.frequency.value = 3.2;
        amG.gain.value = 0.12 * vol;
        am.connect(amG);
        amG.connect(bank.mix.gain);

        for (var j = 0; j < 3; j++) src.connect(bank.filters[j]);
        src.start(now); am.start(now);
        src.stop(now + dur + 0.05); am.stop(now + dur + 0.05);

      } else if (type === 'kuntilanak_laugh') {
        // Reverberant descending eerie breathy vocal giggles ("hi... hi... hiiiii...")
        var notes = [620, 585, 540, 495, 430];
        var bankL = makeFormantBank(440, 2180, 2920, 10, 0.22 * vol);
        for (var n = 0; n < notes.length; n++) {
          var t0 = now + n * 0.24;
          var osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(notes[n], t0);
          osc.frequency.exponentialRampToValueAtTime(notes[n] * 0.86, t0 + 0.2);

          var env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.exponentialRampToValueAtTime(0.26, t0 + 0.04);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

          // Breath noise coupled to each syllable
          var ns = ctx.createBufferSource();
          ns.buffer = noiseBuf;
          var nEnv = ctx.createGain();
          nEnv.gain.setValueAtTime(0.0001, t0);
          nEnv.gain.exponentialRampToValueAtTime(0.18, t0 + 0.03);
          nEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.21);

          osc.connect(env); ns.connect(nEnv);
          for (var f = 0; f < 3; f++) {
            env.connect(bankL.filters[f]);
            nEnv.connect(bankL.filters[f]);
          }
          osc.start(t0); ns.start(t0);
          osc.stop(t0 + 0.24); ns.stop(t0 + 0.24);
        }

      } else if (type === 'distant_sob') {
        // Haunting mournful weeping echoing down an empty corridor
        var durS = 2.1;
        var bankS = makeFormantBank(380, 1150, 2600, 9, 0.24 * vol);
        var oS = ctx.createOscillator();
        oS.type = 'triangle';
        oS.frequency.setValueAtTime(365, now);
        oS.frequency.exponentialRampToValueAtTime(325, now + 0.9);
        oS.frequency.exponentialRampToValueAtTime(260, now + durS);
        // Trembling vocal vibrato
        var vib = ctx.createOscillator();
        var vibG = ctx.createGain();
        vib.frequency.value = 5.4;
        vibG.gain.value = 11;
        vib.connect(vibG); vibG.connect(oS.frequency);

        var gS = ctx.createGain();
        gS.gain.setValueAtTime(0.0001, now);
        gS.gain.exponentialRampToValueAtTime(0.28, now + 0.35);
        gS.gain.exponentialRampToValueAtTime(0.18, now + 1.2);
        gS.gain.exponentialRampToValueAtTime(0.0001, now + durS);
        oS.connect(gS);
        for (var fs = 0; fs < 3; fs++) gS.connect(bankS.filters[fs]);
        oS.start(now); vib.start(now);
        oS.stop(now + durS + 0.05); vib.stop(now + durS + 0.05);

      } else if (type === 'guttural_groan') {
        // Low chesty unnatural throat groan right beside player
        var durG = 1.65;
        var bankG = makeFormantBank(280, 690, 2100, 6.5, 0.34 * vol);
        var oG = ctx.createOscillator();
        oG.type = 'sawtooth';
        oG.frequency.setValueAtTime(84, now);
        oG.frequency.exponentialRampToValueAtTime(61, now + durG);
        var gG = ctx.createGain();
        gG.gain.setValueAtTime(0.0001, now);
        gG.gain.exponentialRampToValueAtTime(0.4, now + 0.22);
        gG.gain.exponentialRampToValueAtTime(0.0001, now + durG);
        oG.connect(gG);
        for (var fg = 0; fg < 3; fg++) gG.connect(bankG.filters[fg]);
        oG.start(now); oG.stop(now + durG + 0.05);

      } else if (type === 'shriek_scare') {
        // Cinematic layered jumpscare: sub-bass slam + dissonant shriek + vocal formant burst
        var durK = 0.92;
        // 1. Sub-bass chest punch
        var sub = ctx.createOscillator();
        var subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(115, now);
        sub.frequency.exponentialRampToValueAtTime(28, now + 0.45);
        subG.gain.setValueAtTime(0.62 * vol, now);
        subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        sub.connect(subG); subG.connect(masterGain);
        sub.start(now); sub.stop(now + 0.7);

        // 2. Dissonant formant shriek
        var bankK = makeFormantBank(880, 1950, 3150, 5, 0.44 * vol);
        var k1 = ctx.createOscillator(), k2 = ctx.createOscillator();
        k1.type = 'sawtooth'; k2.type = 'square';
        k1.frequency.setValueAtTime(510, now);
        k1.frequency.exponentialRampToValueAtTime(920, now + 0.14);
        k1.frequency.exponentialRampToValueAtTime(420, now + durK);
        k2.frequency.setValueAtTime(547, now); // harsh tritone/semitone clash
        k2.frequency.exponentialRampToValueAtTime(995, now + 0.16);
        k2.frequency.exponentialRampToValueAtTime(388, now + durK);

        var kG = ctx.createGain();
        kG.gain.setValueAtTime(0.0001, now);
        kG.gain.exponentialRampToValueAtTime(0.5, now + 0.025);
        kG.gain.exponentialRampToValueAtTime(0.0001, now + durK);

        var nSrc = ctx.createBufferSource();
        nSrc.buffer = noiseBuf;
        var nG = ctx.createGain();
        nG.gain.setValueAtTime(0.45 * vol, now);
        nG.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

        k1.connect(kG); k2.connect(kG); nSrc.connect(nG);
        for (var fk = 0; fk < 3; fk++) {
          kG.connect(bankK.filters[fk]);
          nG.connect(bankK.filters[fk]);
        }
        k1.start(now); k2.start(now); nSrc.start(now);
        k1.stop(now + durK + 0.05); k2.stop(now + durK + 0.05); nSrc.stop(now + 0.6);
      }
    }

    // ------------------------------------------------------------------------
    // VACUUM SILENCE ENGINE (Sucks room sound to dead quiet + faint tinnitus!)
    // ------------------------------------------------------------------------
    function triggerVacuumSilence(durationSec, targetGainNode) {
      if (!ensure() || muted) return;
      var dur = clamp(durationSec || 1.4, 0.5, 3.5);
      var now = ctx.currentTime;
      if (mix) mix.duck(dur, 0);
      if (targetGainNode && targetGainNode.gain) {
        // A second scare must not capture the already ducked level. Restore on
        // the audio clock, including after a suspended tab resumes.
        var gain = targetGainNode.gain;
        var dip = dips.get(gain);
        var prev = dip && now < dip.until ? dip.level : gain.value;
        gain.cancelScheduledValues(now);
        gain.setTargetAtTime(Math.min(prev, 0.002), now, 0.08);
        gain.setTargetAtTime(prev, now + dur, 0.25);
        dips.set(gain, {level: prev, until: now + dur + 1.25});
      }
      // Subtle eerie high inner-ear tinnitus tone (4650 Hz) during dead silence
      var tin = ctx.createOscillator();
      var tinG = ctx.createGain();
      tin.type = 'sine';
      tin.frequency.value = 4650;
      tinG.gain.setValueAtTime(0.0001, now);
      tinG.gain.exponentialRampToValueAtTime(0.018, now + 0.3);
      tinG.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      tin.connect(tinG); tinG.connect(global.AntologiMix?.impactBus(masterGain) || masterGain);
      tin.start(now); tin.stop(now + dur + 0.06);
    }

    // ------------------------------------------------------------------------
    // FALSE ACOUSTIC CUES (Paranoia builders behind player's head!)
    // ------------------------------------------------------------------------
    function playFalseCue(kind) {
      if (!ensure() || muted) return;
      var now = ctx.currentTime;
      var side = Math.random() < 0.5 ? -1.1 : 1.1;
      var dest = createSpatialNode(side, 0.1, 0.9, true); // behind shoulder!

      if (kind === 'creak' && door && now - lastDoor > 8) {
        lastDoor = now;
        var source = ctx.createBufferSource();
        source.buffer = door;
        source.playbackRate.value = roomPreset === 'bunker' ? 0.78 : 0.88 + Math.random() * 0.12;
        var level = ctx.createGain();
        level.gain.value = 0.58;
        source.connect(level);
        level.connect(dest);
        source.start(now);
      } else if (kind === 'handle') {
        // Metallic door handle tiny click-turn
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(480, now);
        o.frequency.exponentialRampToValueAtTime(190, now + 0.09);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        o.connect(g); g.connect(dest);
        o.start(now); o.stop(now + 0.14);
      } else if (kind === 'step_behind') {
        // Single soft bare footstep right behind player
        var ns = ctx.createBufferSource();
        ns.buffer = noiseBuf;
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 340;
        var sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.exponentialRampToValueAtTime(0.24, now + 0.03);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        ns.connect(lp); lp.connect(sg); sg.connect(dest);
        ns.start(now); ns.stop(now + 0.22);
      } else {
        // Wooden creak behind back
        var c = ctx.createOscillator();
        var cg = ctx.createGain();
        c.type = 'sawtooth';
        c.frequency.setValueAtTime(145, now);
        c.frequency.exponentialRampToValueAtTime(92, now + 0.42);
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 320;
        bp.Q.value = 5;
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.exponentialRampToValueAtTime(0.12, now + 0.14);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        c.connect(bp); bp.connect(cg); cg.connect(dest);
        c.start(now); c.stop(now + 0.48);
      }
    }

    // HRTF Spatial Knock (can sound behind, above, left, or right!)
    function playSpatialKnock(x, y, z, count, intensity) {
      if (!ensure() || muted) return;
      var n = count || 3;
      if (mix) mix.duck(n * 0.46, 0.42);
      var vol = intensity || 0.75;
      var dest = createSpatialNode(x || 0, y || 0, z === undefined ? 0.4 : z, true);
      var start = ctx.currentTime;
      var offsets = [0, 0.445, 0.86];
      for (var i = 0; i < n; i++) {
        var t0 = start + i * 0.46;
        if (knocks) {
          var hit = ctx.createBufferSource();
          hit.buffer = knocks;
          hit.playbackRate.value = roomPreset === 'bunker' ? 0.83 : (roomPreset === 'train' ? 1.1 : 0.96);
          var level = ctx.createGain();
          level.gain.setValueAtTime(vol * 1.25, t0);
          level.gain.setTargetAtTime(0, t0 + 0.29, 0.025);
          hit.connect(level);
          level.connect(dest);
          hit.start(t0, offsets[i % 3], 0.395);
          continue;
        }
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(155 - i * 8, t0);
        o.frequency.exponentialRampToValueAtTime(58, t0 + 0.11);
        g.gain.setValueAtTime(0.38 * vol, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
        o.connect(g); g.connect(dest);
        o.start(t0); o.stop(t0 + 0.18);
      }
    }

    function setInfrasound(level01) {
      if (!ctx || !infraGain) return;
      if (mix) mix.pressure(clamp(level01 || 0, 0, 1));
      var v = muted ? 0.0001 : clamp(level01 || 0, 0, 1) * 0.14;
      infraGain.gain.setTargetAtTime(Math.max(0.0001, v), ctx.currentTime, 0.35);
    }

    function setMuted(isMuted) {
      muted = !!isMuted;
      if (mix) mix.mute(muted);
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, ctx.currentTime, 0.06);
        if(speechGain)speechGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, ctx.currentTime, 0.06);
      }
    }

    return {
      ensure: ensure,
      get mix() { return mix; },
      playFoley: function (id, volume, pan, rate, delay) {
        if (mix && !muted) mix.play(id, volume, pan, rate, delay);
      },
      createSpatialNode: createSpatialNode,
      playVocalHorror: playVocalHorror,
      triggerVacuumSilence: triggerVacuumSilence,
      playFalseCue: playFalseCue,
      playSpatialKnock: playSpatialKnock,
      setInfrasound: setInfrasound,
      setMuted: setMuted,
      getContext: function () { return ctx; }
    };
  }

  global.HorrorAudioPro = {
    create: createEngine
  };
})(window);
