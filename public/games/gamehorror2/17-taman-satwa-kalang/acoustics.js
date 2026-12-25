"use strict";
// Audio is decoded from local recordings so file:// and HTTP work identically.
const ambience = (() => {
  let ctx,
    master,
    room,
    send,
    effects,
    damping,
    feedback,
    early,
    late,
    filter,
    lastStep = 0,
    lastThunder = -1,
    nextBreath = 0,
    nextCall = 0;
  const tracks = {},
    samples = {},
    live = new Set();
  function smooth(param, value, period = 0.07) {
    param.setTargetAtTime(value, ctx.currentTime, period);
  }
  let ready,
    previewEpoch = 0,
    radioUntil = 0,
    sequence = [],
    nextCage = 0,
    nextGrowl = 0,
    lastArea = null;
  // The listener stays at the origin. Transform the actual world emitter
  // into the listener's coordinate system so camera yaw and pitch both apply.
  function move(item, x, y, z, immediate = false) {
    const a = item.pan;
    if (!a.positionX) {
      a.setPosition(x, y, z);
      return;
    }
    for (const [param, value] of [
      [a.positionX, x],
      [a.positionY, y],
      [a.positionZ, z],
    ]) {
      if (immediate) param.setValueAtTime(value, ctx.currentTime);
      else smooth(param, value, 0.028);
    }
  }
  function place(item, first = false) {
    const q = item.position;
    if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.z)) return;
    const dx = q.x - p.x,
      dz = q.z - p.z,
      d = Math.hypot(dx, dz);
    const dy =
      (q.height ?? (q.y > 0 ? q.y : 1.48)) +
      expansionY(q.x, q.z) +
      frontierY(q.x, q.z) -
      cam.position.y;
    const lateral = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const depth = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    move(
      item,
      lateral,
      dy * Math.cos(pitch) + depth * Math.sin(pitch),
      depth * Math.cos(pitch) - dy * Math.sin(pitch),
      first,
    );
    if (first || clock >= item.t) {
      item.t = clock + 0.14;
      let wall = false;
      const steps = Math.min(30, Math.ceil(d / 1.2));
      if (d > 2)
        for (let j = 1; j < steps; j++) {
          if (
            blocked(p.x + (dx * j) / steps, p.z + (dz * j) / steps, 0.06, true)
          ) {
            wall = true;
            break;
          }
        }
      const attenuation = 1 / (1 + 0.075 * Math.max(0, d - 3));
      const focus = senses17.focus;
      const level = item.volume * attenuation * (wall ? 0.445 + focus * 0.18 : 1) *
        (item.name === "hoof" || item.name === "sniff" || item.name === "stalk" ? 1 + focus * 0.54 : 1);
      const hz = wall ? 1250 : Math.max(2800, 15100 - 320 * d);
      if (first) {
        item.gain.gain.value = level;
        item.occlusion.frequency.value = hz;
      } else {
        smooth(item.gain.gain, level, 0.09);
        smooth(item.occlusion.frequency, hz, 0.083);
      }
    }
  }
  function sound(
    name,
    vol = 1,
    position = null,
    rate = 1,
    loop = false,
    test = false,
  ) {
    if (!ctx || !samples[name] || (!test && mode !== "play")) return;
    const src = ctx.createBufferSource(),
      gain = ctx.createGain();
    src.buffer = samples[name];
    src.loop = loop;
    src.playbackRate.value = rate;
    gain.gain.value =
      vol * ({ saklar: 6.7, bisik: 1.48, guntur: 2.25 }[name] || 1);
    const item = {
      src,
      gain,
      position,
      volume: gain.gain.value,
      name,
      t: 0,
      start: clock,
      test,
    };
    src.connect(gain);
    if (position || test) {
      const pan = (item.pan = ctx.createPanner());
      // Limit convolution to nearby one-shots. Beds keep their original stereo image.
      const count = [...live].filter(
        (i) => i.pan?.panningModel === "HRTF",
      ).length;
      pan.panningModel = config.binaural && count < 6 ? "HRTF" : "equalpower";
      pan.rolloffFactor = 0;
      const occlusion = (item.occlusion = ctx.createBiquadFilter());
      occlusion.type = "lowpass";
      occlusion.frequency.value = 15500;
      occlusion.Q.value = 0.42;
      gain
        .connect(occlusion)
        .connect(pan)
        .connect(test ? master : filter);
      if (position) place(item, true);
      if (!test && !loop && name !== "guntur") pan.connect(send);
    } else if (/^(sole|soil)/.test(name) && ctx.createStereoPanner) {
      item.foot = ctx.createStereoPanner();
      item.foot.pan.value = side * 0.135;
      gain.connect(item.foot).connect(filter);
      item.foot.connect(send);
    } else {
      gain.connect(name === "denyut" ? master : filter);
      if (!loop) gain.connect(send);
    }
    live.add(item);
    src.onended = () => {
      live.delete(item);
      src.disconnect();
      gain.disconnect();
      item.occlusion?.disconnect();
      item.pan?.disconnect();
      item.foot?.disconnect();
    };
    src.start();
    return item;
  }
  async function preview() {
    const btn = $("card").querySelector(".primary");
    if (!btn) return;
    if (muted) {
      btn.textContent = "MUTED · TURN OFF MUTE";
      return;
    }
    if (!window.AudioContext) {
      btn.textContent = "Web Audio unavailable";
      return;
    }
    if (btn.dataset.testing) {
      halt();
      btn.textContent = "TEST 360°";
      delete btn.dataset.testing;
      return;
    }
    const id = ++previewEpoch;
    btn.dataset.testing = "1";
    btn.textContent = "LOADING…";
    begin();
    await ready;
    if (id !== previewEpoch || !btn.isConnected) return;
    const clip = sound("stalk", 0.45, null, 0.85, false, true);
    if (!clip) {
      btn.textContent = "AUDIO UNAVAILABLE";
      delete btn.dataset.testing;
      halt();
      return;
    }
    const start = ctx.currentTime;
    const labels = ["FRONT", "RIGHT", "BEHIND", "LEFT", "FRONT"];
    function orbit() {
      if (previewEpoch !== id || !btn.isConnected) return;
      const dt = ctx.currentTime - start;
      if (dt > 4.75 || !live.has(clip)) {
        delete btn.dataset.testing;
        btn.textContent = "TEST 360°";
        halt();
        return;
      }
      const progress = Math.min(1, dt / 3.65),
        a = progress * 2 * Math.PI;
      move(clip, Math.sin(a) * 2, 0.22, -Math.cos(a) * 2, dt < 0.01);
      const label = "◉  " + labels[Math.round(progress * 4)] + "  ·  STOP";
      if (btn.textContent !== label) btn.textContent = label;
      requestAnimationFrame(orbit);
    }
    orbit();
  }
  function transmission(stage) {
    radioUntil = time + 5;
    if (![1, 3, 5].includes(stage)) return;
    // Fix these echoes to world locations at the instant the radio opens.
    const side = stage === 3 ? -1 : 1;
    const origin = { x: p.x, z: p.z },
      angle = yaw;
    const path =
      stage === 1
        ? [
            ["rattle", 1.1, side * 5, 4, 0.52],
            ["jejak", 2.7, 2, 4, 0.37],
          ]
        : stage === 3
          ? [
              ["jejak", 0.7, -4, -2, 0.52],
              ["jejak", 1.8, -3, 2, 0.4],
              ["bisik", 3.2, 0, 2, 0.41],
            ]
          : [
              ["rattle", 1, 6, -2, 0.54],
              ["rattle", 1.5, -5, -4, 0.48],
              ["stalk", 2.65, -2, 4, 0.28],
            ];
    sequence = path.map(([name, offset, right, back, volume]) => ({
      at: time + offset,
      name,
      volume,
      pos: {
        x: origin.x + Math.cos(angle) * right + Math.sin(angle) * back,
        z: origin.z - Math.sin(angle) * right + Math.cos(angle) * back,
        height: name === "jejak" ? 0.12 : 1.52,
      },
    }));
  }
  function begin() {
    if (!window.AudioContext) return;
    if (!ctx) {
      try {
        ctx = new AudioContext({ latencyHint: "interactive" });
      } catch {
        ctx = new AudioContext();
      }
      master = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 6;
      limiter.attack.value = 0.006;
      master.connect(limiter).connect(ctx.destination);
      filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 11500;
      effects = ctx.createGain();
      filter.connect(effects).connect(master);
      // Only spot effects excite the room. Fixed tap times avoid pitch
      // sweeps at doorways, and a damped return never feeds the dry mix.
      send = ctx.createGain();
      room = ctx.createGain();
      room.gain.value = 0;
      damping = ctx.createBiquadFilter();
      damping.type = "lowpass";
      damping.frequency.value = 3800;
      feedback = ctx.createGain();
      feedback.gain.value = 0.16;
      send.connect(damping);
      room.connect(filter);
      function reflection(seconds, side) {
        const tap = ctx.createDelay(.22), gain = ctx.createGain();
        tap.delayTime.value = seconds;
        damping.connect(tap).connect(gain);
        if (ctx.createStereoPanner) {
          const spread = ctx.createStereoPanner();
          spread.pan.value = side;
          gain.connect(spread).connect(room);
        } else gain.connect(room);
        return gain;
      }
      early = reflection(.039, -.55);
      late = reflection(.073, .62);
      const tail = reflection(.167, 0);
      tail.gain.value = .51;
      tail.connect(feedback).connect(damping);
      const pending = [];
      for (let [name, bytes] of Object.entries(recordings)) {
        delete recordings[name];
        const arr = Uint8Array.from(atob(bytes), (a) => a.charCodeAt(0));
        pending.push(
          ctx
            .decodeAudioData(arr.buffer)
            .then((buf) => {
              samples[name] = buf;
            })
            .catch(() => console.warn("Failed to decode " + name)),
        );
      }
      ready = Promise.all(pending);
    }
    ctx.resume().catch(() => {});
    master.gain.value = muted ? 0 : 0.82;
    lastStep = step;
  }

  // Decode only the current line. Page changes invalidate pending decodes too.
  let speaker = null,
    voiceEpoch = 0,
    line = null;
  function stopVoice() {
    voiceEpoch++;
    line = null;
    if (speaker) {
      speaker.stop();
      speaker = null;
    }
  }
  function speak(key, radio = false) {
    stopVoice();
    const clip = ratriClips[key];
    if (!clip || muted || !config.voice || !window.AudioContext) return;
    begin();
    const epoch = voiceEpoch;
    line = key;
    const bytes = Uint8Array.from(atob(clip.data), (c) => c.charCodeAt(0));
    ctx
      .decodeAudioData(bytes.buffer)
      .then((buf) => {
        if (epoch !== voiceEpoch) return;
        const src = ctx.createBufferSource();
        speaker = src;
        src.buffer = buf;
        const eq = ctx.createBiquadFilter();
        eq.type = "highpass";
        eq.frequency.value = radio ? 145 : 85;
        const air = ctx.createBiquadFilter();
        air.frequency.value = radio ? 5900 : 9800;
        src.connect(eq).connect(air).connect(master);
        src.onended = () => {
          if (epoch !== voiceEpoch) return;
          speaker = line = null;
          if (
            key === "warning" &&
            mode === "play" &&
            !death &&
            !hidden &&
            scare <= 0 &&
            !bossActive()
          ) {
            sound(
              "bisik",
              0.47,
              {
                x: p.x + Math.sin(yaw) * 2,
                z: p.z + Math.cos(yaw) * 2,
                height: 1.55,
              },
              0.88,
            );
          }
        };
        src.start();
      })
      .catch(() => {
        if (epoch === voiceEpoch) stopVoice();
      });
  }
  function halt() {
    stopVoice();
    previewEpoch++;
    if (!ctx) return;
    room.gain.cancelScheduledValues(ctx.currentTime);
    room.gain.value = 0;
    for (let item of live) item.src.stop();
    live.clear();
    for (let id in tracks) delete tracks[id];
    ctx.suspend().catch(() => {});
  }
  function bed(name, vol, rate) {
    if (!tracks[name]) tracks[name] = sound(name, 0, null, 1, true);
    let clip = tracks[name];
    if (!clip) return;
    smooth(
      clip.gain.gain,
      vol * ({ hujan: 4.35, denyut: 1.88 }[name] || 1) *
        (1 - senses17.focus * (name === "denyut" ? .33 : .77)) *
        (speaker && name === "denyut" ? .52 : 1),
      0.21,
    );
    smooth(clip.src.playbackRate, rate);
  }
  let lastContact = 0, lastImpact = -1;
  let stride = 0, lastFoot = -1, previous = -1, side = 1;
  function frame() {
    if (!ctx || mode !== "play") return;
    if (death || bossActive() || scare > 0) sequence = [];
    while (sequence.length && time >= sequence[0].at) {
      const cue = sequence.shift();
      if (!hidden && !inRide())
        sound(cue.name, cue.volume * (line ? 0.42 : 1), cue.pos, 0.9);
    }
    const indoor =
        expansionInside(p.x, p.z) ||
        frontierInside(p.x, p.z) ||
        (Math.abs(p.x) < 3 && Math.abs(p.z) < 16) ||
        (Math.abs(p.z + 80) < 3 && Math.abs(p.x) < 16),
      dist =
        enclosure && !enclosure.done
          ? distance(p, enclosure.mob)
          : active
            ? distance(p, hunter)
            : 100;
    let danger = Math.max(0, 1 - dist / 24),
      pulse = Math.max(danger, 1 - stamina / 100),
      distanceTravelled = Math.max(0, (step - lastStep) / 2.2),
      moving = distanceTravelled > 0;
    lastStep = step;
    smooth(filter.frequency, hidden ? 620 : indoor ? 8900 : 11500, 0.16);
    const below = expansionY(p.x, p.z) + frontierY(p.x, p.z) < -1;
    const tile = Math.abs(p.x - 4) < 9 && Math.abs(p.z + 206) < 10;
    const wet = frontierSection(p.x, p.z)?.id === 6;
    const grass = Math.abs(p.x % 40) !== 20 && !!enclosure;
    smooth(effects.gain, speaker ? .59 : 1, speaker ? .052 : .31);
    smooth(room.gain, hidden ? .055 : below ? .33 : tile ? .245 : indoor ? .18 : .048, .2);
    smooth(damping.frequency, below ? 2550 : tile ? 5300 : indoor ? 3650 : 2100, .19);
    smooth(early.gain, below ? .39 : .89);
    smooth(late.gain, below ? .78 : .48);
    smooth(feedback.gain, below ? 1.12 : tile ? .89 : indoor ? .64 : .17);
    const day = campaignNight() === -2 || campaignNight() === 0;
    const hush =
      field17.quiet > time + 14 ||
      (time > field17.alarm - 2.6 && time < field17.alarm);
    bed(
      "mist",
      below || hidden || hush
        ? 0.01
        : indoor
          ? 0.07
          : day
            ? 0.16
            : 0.25 * (1 - danger * 0.67),
      1,
    );
    if (below || tracks.sump) bed("sump", below ? 0.43 : 0, 1);
    bed("hujan", day ? 0 : indoor ? 0.055 : hidden ? 0.075 : 0.255, 1);
    // Contact on each planted hoof, including when the hunter is out of view.
    const contact = Math.floor((huntPhase + Math.PI / 2) / Math.PI);
    if (contact !== lastContact && !day && active && species === 0 && !enclosure &&
        !hidden && !death && !bossActive() && stun <= 0 && dist < 29 && time - lastImpact > .2) {
      sound("hoof", .51, {x:hunter.x, z:hunter.z, height:.08},
        (contact % 2 ? .92 : 1.02) + .04 * Math.sin(contact * 8.9));
      lastImpact = time;
    }
    lastContact = contact;
    if (!day && !hidden && !death && !bossActive() && !inRide()) {
      if (enclosure !== lastArea) {
        lastArea = enclosure;
        if (
          enclosure &&
          !enclosure.done &&
          time >= nextCage &&
          samples.rattle
        ) {
          sound("rattle", 0.52, {
            x: enclosure.x - 5,
            z: enclosure.z + Math.sign(p.z - enclosure.z) * 16,
            height: 1.85,
          });
          nextCage = time + 13;
        }
      }
      const who =
        enclosure && !enclosure.done
          ? enclosure.mob
          : active && stun <= 0
            ? hunter
            : null;
      if (
        who &&
        dist < 17 &&
        dist > 2.5 &&
        time >= nextGrowl &&
        samples.stalk
      ) {
        sound(
          "stalk",
          0.37 + 0.17 * danger,
          who,
          enclosure?.wet ? 0.78 : species === 1 ? 1.15 : 0.93,
        );
        nextGrowl = time + 12 + Math.random() * 7;
      }
    }
    bed("denyut", pulse * 0.59, 0.8 + pulse * 0.54);
    // Integrate actual displacement. Pause or teleport without banking extra steps.
    if (!moving || distanceTravelled > 1.5 || inRide() || hidden || death || hush) {
      stride = 0;
    } else {
      const stance = field17.stance;
      const running = !stance && playerSprinting;
      const interval = running ? 2.36 : [2.04, 1.64, 1.13][stance];
      if (!stride && time - lastFoot > 0.5) stride = 0.64;
      stride += distanceTravelled / interval;
      if (stride >= 1 && time - lastFoot > (running ? 0.23 : 0.34)) {
        stride %= 1;
        lastFoot = time;
        const soft = wet || below || (!tile && !indoor && (grass || p.z < -119));
        const count = soft ? 3 : 5;
        previous = (previous + 1 + Math.floor(Math.random() * (count - 1))) % count;
        side *= -1;
        const volume = running ? 0.42 : [0.29, 0.15, 0.07][stance];
        sound((soft ? "soil" : "sole") + previous,
          volume * (1 - .78 * senses17.focus) * between(0.88, 1.05) * (line ? 0.62 : 1), null,
          (running ? 1.06 : wet ? 0.89 : 1) + side * 0.024 + between(-0.03, 0.03));
      }
    }
    if (
      field17.quiet > time + 14 ||
      (time > field17.alarm - 2.6 && time < field17.alarm)
    ) {
      if (tracks.hujan) smooth(tracks.hujan.gain.gain, 0.006, 0.04);

    }
    if (
      !day &&
      lightning !== lastThunder &&
      clock >= lightning &&
      clock < lightning + 1
    ) {
      lastThunder = lightning;
      sound("guntur", 0.52, { x: p.x - 24, z: p.z + 14 }, between(0.85, 1.08));
    }
    if (!hidden && active && !enclosure && dist < 19 && time > nextBreath) {
      nextBreath = time + between(4.3, 8.1);
      sound(
        "bisik",
        (0.26 + danger * 0.48) * (clear(p, hunter) ? 1 : 0.48),
        hunter,
        species === 2 ? 1.1 : 0.79,
      );
    }
    if (!day && time > nextCall && !hidden) {
      let den = [blocks[0], blocks[14], blocks[5]].sort(
        (a, b) => distance(a, p) - distance(b, p),
      )[0];
      if (distance(p, den) < 36) {
        nextCall = time + between(21, 40);
        sound("singa", 0.42, den, between(0.86, 1.02));
      }
    }
    for (let item of live) if (item.position) place(item);
  }
  return {
    preview,
    begin,
    transmission,
    speak,
    stopVoice,
    speaking: () => line,
    duck: () => !!line || time < radioUntil,
    halt,
    frame,
    sound,
    reset() {
      stride = 0;
      lastImpact = lastFoot = -1;
      lastContact = Math.floor((huntPhase + Math.PI / 2) / Math.PI);
      lastStep = 0;
      sequence = [];
      radioUntil = 0;
      nextCage = nextGrowl = 0;
      lastArea = null;
      nextBreath = 0;
      nextCall = 4;
    },
    mute() {
      if (muted || !config.voice) stopVoice();
      if (master) smooth(master.gain, muted ? 0 : 0.82);
    },
    info() {
      return [ctx?.state, Object.keys(samples).length, live.size];
    },
  };
})();
