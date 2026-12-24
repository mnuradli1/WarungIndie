"use strict";
// Audio is decoded from local recordings so file:// and HTTP work identically.
const ambience = (() => {
  let ctx,
    master,
    room,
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
  function sound(name, vol = 1, position = null, rate = 1, loop = false) {
    if (!ctx || !samples[name] || mode !== "play") return;
    let src = ctx.createBufferSource(),
      gain = ctx.createGain(),
      pan = ctx.createStereoPanner();
    src.buffer = samples[name];
    src.loop = loop;
    src.playbackRate.value = rate;
    gain.gain.value =
      vol * ({ saklar: 6.7, bisik: 1.48, guntur: 2.25 }[name] || 1);
    src
      .connect(gain)
      .connect(pan)
      .connect(name === "denyut" ? master : filter);
    let item = { src, gain, pan, position };
    live.add(item);
    src.onended = () => {
      live.delete(item);
      src.disconnect();
      gain.disconnect();
      pan.disconnect();
    };
    src.start();
    return item;
  }
  function begin() {
    if (!window.AudioContext) return;
    if (!ctx) {
      try {
        ctx = new AudioContext({ sampleRate: 24000 });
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
      let delay = ctx.createDelay();
      delay.delayTime.value = 0.132;
      filter.connect(delay).connect(room).connect(master);
      for (let [name, bytes] of Object.entries(recordings)) {
        delete recordings[name];
        const arr = Uint8Array.from(atob(bytes), (a) => a.charCodeAt(0));
        ctx
          .decodeAudioData(arr.buffer)
          .then((buf) => {
            samples[name] = buf;
          })
          .catch(() => console.warn("Gagal membuka " + name));
      }
    }
    ctx.resume().catch(() => {});
    master.gain.value = muted ? 0 : 0.82;
    lastStep = step;
  }
  function halt() {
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
  function frame() {
    if (!ctx || mode !== "play") return;
    const indoor =
        expansionInside(p.x, p.z) ||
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
    smooth(room.gain, indoor ? 0.32 : 0.026);
    bed("hujan", indoor ? 0.078 : hidden ? 0.09 : 0.33, 1);
    bed("denyut", pulse * 0.59, 0.8 + pulse * 0.54);
    bed(
      "jejak",
      moving && !inRide() && !hidden && !death ? 0.44 : 0,
      stamina > 0 && (keys.ShiftLeft || keys.ShiftRight) ? 1.58 : 1,
    );
    if (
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
    if (time > nextCall && !hidden) {
      let den = [blocks[0], blocks[14], blocks[5]].sort(
        (a, b) => distance(a, p) - distance(b, p),
      )[0];
      if (distance(p, den) < 36) {
        nextCall = time + between(21, 40);
        sound("singa", 0.42, den, between(0.86, 1.02));
      }
    }
    for (let item of live)
      if (item.position) {
        let q = item.position,
          d = distance(p, q) || 1;
        smooth(
          item.pan.pan,
          Math.max(
            -1,
            Math.min(
              1,
              ((q.x - p.x) * Math.cos(yaw) - (q.z - p.z) * Math.sin(yaw)) / d,
            ),
          ) * 0.94,
        );
      }
  }
  return {
    begin,
    halt,
    frame,
    sound,
    reset() {
      nextBreath = 0;
      nextCall = 4;
    },
    mute() {
      if (master) smooth(master.gain, muted ? 0 : 0.82);
    },
    info() {
      return [ctx?.state, Object.keys(samples).length, live.size];
    },
  };
})();
