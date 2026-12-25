"use strict";
// These are excerpts from the existing local recordings, in seconds.
// Alternate the onset as well as the take so a pack doesn't sound synchronized.
const threatTakes = [
  [
    ["stalker", 0.55, 1.12, 0.88],
    ["roar", 0.57, 1.38, 0.94],
    ["stalker", 1.99, 0.68, 0.87],
  ],
  [
    ["stalker", 0.14, 0.77, 1.16],
    ["scream", 0.55, 0.91, 1.07],
    ["roar", 0.17, 0.82, 1.18],
  ],
  [
    ["titan", 0.18, 1.72, 0.82],
    ["roar", 0.06, 1.5, 0.72],
    ["titan", 0.74, 1.52, 0.88],
  ],
  [
    ["scream", 0.07, 1.28, 0.91],
    ["stalker", 0.18, 1.27, 1.03],
    ["scream", 0.38, 1.19, 0.78],
  ],
];
const liveThreats = new Set();
function stopThreat(v) {
  if (!liveThreats.delete(v)) return;
  const now = audioCtx.currentTime;
  v.level.gain.setTargetAtTime(0, now, 0.012);
  v.source.stop(now + 0.055);
}
function hushThreats() {
  for (const v of liveThreats) stopThreat(v);
}
function positionThreat(v, now) {
  const e = v.actor;
  if (!e || e.dead || e.sleep || !enemies.includes(e)) return stopThreat(v);
  const d = Math.max(0.01, delta(e.x, e.z));
  if (d > 30) return stopThreat(v);
  const blocked = !!g.hiding || !terrorClear(e, d);
  const off = g.yaw - Math.atan2(g.x - e.x, g.z - e.z);
  const rear = Math.max(0, -Math.cos(off));
  v.pan?.pan.setTargetAtTime(Math.sin(off) * 0.91, now, 0.038);
  v.filter.frequency.setTargetAtTime(
    blocked ? 810 : Math.max(2700, 11500 - d * 320 - rear * 4200),
    now,
    0.044,
  );
  v.level.gain.setTargetAtTime((v.volume * (blocked ? 0.4 : 1)) / (1 + 0.026 * d * d), now, 0.037);
}
function updateThreats() {
  if (!liveThreats.size || g.hearingAt > g.time) return;
  g.hearingAt = g.time + 0.095;
  for (const v of liveThreats) if (v.actor) positionThreat(v, audioCtx.currentTime);
}
function threatClip(actor, take, volume, pan = 0, delay = 0, priority = 0) {
  const [name, offset, duration, speed] = take,
    buffer = sounds[name];
  if (!buffer || !opt.sound || state !== "play" || document.hidden) return;
  const limit = mobile ? 3 : 5;
  if (liveThreats.size >= limit) {
    let first;
    for (const v of liveThreats) if (!first || v.priority < first.priority) first = v;
    if (first.priority > priority) return;
    stopThreat(first);
  }
  const source = audioCtx.createBufferSource(),
    shape = audioCtx.createGain(),
    level = audioCtx.createGain();
  const v = { source, level, actor, volume, priority },
    now = audioCtx.currentTime,
    start = now + delay;
  source.buffer = buffer;
  source.playbackRate.value = speed;
  const length = Math.min(duration, buffer.duration - offset);
  if (length <= 0) return;
  const end = start + length / speed;
  shape.gain.setValueAtTime(0, start);
  shape.gain.linearRampToValueAtTime(1, start + 0.009);
  shape.gain.setValueAtTime(1, end - Math.min(0.24, (length / speed) * 0.37));
  shape.gain.linearRampToValueAtTime(0, end);
  source.connect(shape);
  if (actor) {
    v.filter = audioCtx.createBiquadFilter();
    v.filter.type = "lowpass";
    v.filter.Q.value = 0.42;
    shape.connect(v.filter);
    v.filter.connect(level);
  } else shape.connect(level);
  level.gain.value = actor ? 0 : volume;
  if (audioCtx.createStereoPanner) {
    v.pan = audioCtx.createStereoPanner();
    v.pan.pan.value = pan;
    level.connect(v.pan);
    v.pan.connect(duckBus);
  } else level.connect(duckBus);
  if (g.room) level.connect(roomSend);
  liveThreats.add(v);
  source.onended = () => liveThreats.delete(v);
  source.start(start, offset, length);
  if (actor) positionThreat(v, now);
}
function enemyVoice(e, attack = false) {
  const profile = e.type === 4 ? 3 : e.type >= 2 ? 2 : e.type;
  const takes = threatTakes[profile];
  g.take = (g.take ?? Math.floor(Math.random() * 3)) + 1 + Math.floor(Math.random() * 2);
  const [name, offset, length, speed] = takes[g.take % 3];
  const rate = speed * (0.95 + Math.random() * 0.1);
  const seconds = attack ? Math.min(length, rate * (e.windTime + 0.1)) : length;
  threatClip(e, [name, offset, seconds, rate], attack ? 0.46 : 0.57, 0, 0, attack ? 1 : 0);
}
function shockSound(visitor) {
  if (!opt.scares || !opt.sound) return;
  hushThreats();
  const side = Math.random() > 0.5 ? 0.68 : -0.68;
  // The impact, vocal onset and receding tail follow the apparition's lunge.
  const takes = [
    [
      ["stalker", 0.18, 1.22, 1.04],
      ["roar", 0.64, 1.41, 0.76],
    ],
    [
      ["scream", 0.06, 1.47, 1.06],
      ["stalker", 1.96, 0.72, 0.89],
    ],
    [
      ["titan", 0.23, 1.92, 0.81],
      ["scream", 0.34, 1.16, 0.74],
    ],
  ][visitor];
  threatClip(null, ["thump", 0, 0.49, 0.82], 0.43, side, 0, 2);
  threatClip(null, takes[0], 0.72, side * 0.24, 0.041, 2);
  threatClip(null, takes[1], 0.39, -side, 0.26, 2);
}
