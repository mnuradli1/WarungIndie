"use strict";
// Audio is decoded from local recordings so file:// and HTTP work identically.
const ambience = (() => {
  let ctx,
    master,
    room,
    delay,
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
      const level = item.volume * attenuation * (wall ? 0.445 : 1);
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
    } else gain.connect(name === "denyut" ? master : filter);
    live.add(item);
    src.onended = () => {
      live.delete(item);
      src.disconnect();
      gain.disconnect();
      item.occlusion?.disconnect();
      item.pan?.disconnect();
    };
    src.start();
    return item;
  }
  async function preview() {
    const en = config.lang === "en",
      btn = $("card").querySelector(".primary");
    if (!btn) return;
    if (muted) {
      btn.textContent = en ? "MUTED · TURN OFF MUTE" : "NONAKTIFKAN HENING";
      return;
    }
    if (!window.AudioContext) {
      btn.textContent = "Web Audio unavailable";
      return;
    }
    if (btn.dataset.testing) {
      halt();
      btn.textContent = en ? "TEST 360°" : "UJI SUARA 360°";
      delete btn.dataset.testing;
      return;
    }
    const id = ++previewEpoch;
    btn.dataset.testing = "1";
    btn.textContent = en ? "LOADING…" : "MEMUAT…";
    begin();
    await ready;
    if (id !== previewEpoch || !btn.isConnected) return;
    const clip = sound("stalk", 0.45, null, 0.85, false, true);
    if (!clip) {
      btn.textContent = en ? "AUDIO UNAVAILABLE" : "AUDIO GAGAL";
      delete btn.dataset.testing;
      halt();
      return;
    }
    const start = ctx.currentTime;
    const labels = en
      ? ["FRONT", "RIGHT", "BEHIND", "LEFT", "FRONT"]
      : ["DEPAN", "KANAN", "BELAKANG", "KIRI", "DEPAN"];
    function orbit() {
      if (previewEpoch !== id || !btn.isConnected) return;
      const dt = ctx.currentTime - start;
      if (dt > 4.75 || !live.has(clip)) {
        delete btn.dataset.testing;
        btn.textContent = en ? "TEST 360°" : "UJI SUARA 360°";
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
      filter.connect(master);
      room = ctx.createGain();
      room.gain.value = 0;
      delay = ctx.createDelay();
      delay.delayTime.value = 0.132;
      filter.connect(delay).connect(room).connect(master);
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
            .catch(() => console.warn("Gagal membuka " + name)),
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
      vol * ({ hujan: 4.35, denyut: 1.88, jejak: 2.35 }[name] || 1),
      name === "jejak" ? 0.031 : 0.21,
    );
    smooth(clip.src.playbackRate, rate);
  }
  let bootStep = 0;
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
      moving = step !== lastStep;
    lastStep = step;
    smooth(filter.frequency, hidden ? 620 : indoor ? 8900 : 11500, 0.16);
    const below = expansionY(p.x, p.z) + frontierY(p.x, p.z) < -1;
    const tile = Math.abs(p.x - 4) < 9 && Math.abs(p.z + 206) < 10;
    const wet = frontierSection(p.x, p.z)?.id === 6;
    const grass = Math.abs(p.x % 40) !== 20 && !!enclosure;
    smooth(room.gain, below ? 0.43 : tile ? 0.34 : indoor ? 0.22 : 0.025);
    smooth(delay.delayTime, below ? 0.217 : tile ? 0.068 : 0.132, 0.18);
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
    const surface =
      wet || below
        ? "puddle"
        : tile || indoor
          ? "grate"
          : grass
            ? "leaves"
            : p.z < -119
              ? "mud"
              : null;
    if (step < bootStep) bootStep = 0;
    if (
      surface &&
      moving &&
      !inRide() &&
      !hidden &&
      !death &&
      !hush &&
      step - bootStep > 2.05
    ) {
      bootStep = step;
      sound(
        surface,
        [0.34, 0.18, 0.075][field17.stance],
        null,
        between(0.93, 1.07),
      );
    }
    bed(
      "jejak",
      moving && !inRide() && !hidden && !death
        ? (surface ? 0.095 : 0.41) * [1, 0.54, 0.21][field17.stance]
        : 0,
      field17.noise > 0.86
        ? 1.58
        : field17.stance
          ? 0.7
          : tile
            ? 1.15
            : grass
              ? 0.88
              : 1,
    );
    if (wet && moving && !tracks.splash)
      tracks.splash = sound("hujan", 0, null, 1.6, true);
    if (tracks.splash)
      smooth(tracks.splash.gain.gain, wet && moving ? 0.82 : 0);
    if (
      field17.quiet > time + 14 ||
      (time > field17.alarm - 2.6 && time < field17.alarm)
    ) {
      if (tracks.hujan) smooth(tracks.hujan.gain.gain, 0.006, 0.04);
      if (tracks.jejak) smooth(tracks.jejak.gain.gain, 0, 0.04);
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
