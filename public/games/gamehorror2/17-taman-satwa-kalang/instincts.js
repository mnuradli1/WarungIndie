"use strict";

// Only a few counters live in the save. Do not serialize meshes or references to the player.
const instincts = (() => {
  let current = null,
    lastTime = -1,
    watcher = null,
    event = null,
    next = 0,
    entered = false,
    vx = 0,
    vz = 0,
    prevX = 0,
    prevZ = 0,
    flankUntil = 0,
    nextFlank = 0,
    feedUntil = 0;
  const cut = { x: 0, z: 0 };
  function sentinel() {
    const root = groupIn(scene),
      face = groupIn(root, 0, 2.19, 0);
    const bone = surface(0x958771, 0x2c241c, 0.005);
    const twig = (g, m, v, r) => sinew(g, m, v, r, 8, 5);
    const lens = new T.MeshBasicMaterial({ color: 0xecc978 });
    mass(face, bone, 0, 0.02, 0.016, 0.223, 0.301, 0.211);
    mass(face, mane, 0, -0.11, 0.197, 0.103, 0.166, 0.071);
    for (const s of [-1, 1]) {
      mass(face, pitchMat, 0.091 * s, 0.091, 0.174, 0.078, 0.099, 0.065);
      mass(face, lens, 0.09 * s, 0.09, 0.233, 0.022, 0.009, 0.013);
      twig(
        face,
        horn,
        [
          [0.13 * s, 0.19, 0],
          [0.46 * s, 0.43, -0.045],
          [0.53 * s, 0.78, -0.16],
          [0.41 * s, 1.11, -0.07],
        ],
        [0.083, 0.057, 0.032, 0.001],
      );
      for (let j = 0; j < 3; j++) {
        const a = 0.35 + 0.072 * j,
          b = 0.35 + 0.16 * j;
        twig(
          face,
          horn,
          [
            [a * s, b, -0.08],
            [s * (a + 0.23), b + 0.17, 0.02],
            [s * (a + 0.23 + 0.09 * j), b + 0.39, 0.115],
          ],
          [0.047, 0.025, 0.001],
        );
      }
      twig(
        root,
        mane,
        [
          [0.1 * s, 1.92, 0],
          [0.36 * s, 1.68, 0],
          [0.45 * s, 1.04, -0.1],
          [0.56 * s, 0.52, 0.24],
        ],
        [0.19, 0.106, 0.079, 0.033],
      );
      twig(
        root,
        mane,
        [
          [0.16 * s, 1.07, 0],
          [0.25 * s, 0.61, 0.09],
          [0.211 * s, 0.14, -0.08],
          [0.15 * s, 0, 0.197],
        ],
        [0.119, 0.094, 0.043, 0.051],
      );
      for (let j = -1; j <= 1; j++)
        twig(
          root,
          mane,
          [
            [0.56 * s, 0.54, 0.235],
            [0.56 * s + j * 0.03, 0.39, 0.28],
            [0.52 * s + j * 0.061, 0.287, 0.189],
          ],
          [0.022, 0.017, 0.002],
        );
      for (let i = 0; i < 6; i++) {
        const y = 1.72 - i * 0.094;
        twig(
          root,
          horn,
          [
            [0, y, 0.1],
            [s * 0.192, y - 0.016, 0.11],
            [s * (0.272 - 0.017 * i), y - 0.086, 0.014],
          ],
          [0.023, 0.018, 0.002],
        );
      }
    }
    twig(
      root,
      mane,
      [
        [0, 2.24, 0],
        [0, 1.83, 0],
        [0, 1.42, 0],
        [0, 1.04, 0],
      ],
      [0.115, 0.237, 0.156, 0.174],
    );
    compact(root);
    compact(face);
    root.visible = false;
    return { root, face, lens };
  }
  function reset() {
    current = run;
    event = null;
    next = time + 26;
    nextFlank = time + 12;
    flankUntil = feedUntil = vx = vz = 0;
    prevX = p.x;
    prevZ = p.z;
    entered = false;
    run.pursuitMemory ??= { loud: 0, hides: 0, den: null, spotted: 0 };
  }
  function tick(dt) {
    if (mode !== "play" || death) return;
    if (current !== run || time < lastTime) reset();
    lastTime = time;
    const mem = run.pursuitMemory;
    const blend = 1 - Math.exp(-dt * 6);
    vx += ((p.x - prevX) / Math.max(dt, 0.001) - vx) * blend;
    vz += ((p.z - prevZ) / Math.max(dt, 0.001) - vz) * blend;
    prevX = p.x;
    prevZ = p.z;
    if (field17.noise > 0.81 && active) mem.loud = Math.min(25, mem.loud + dt);
    if (hidden && !entered) {
      mem.hides =
        mem.den && distance(p, mem.den) < 5 ? Math.min(4, mem.hides + 1) : 1;
      mem.den = { x: p.x, z: p.z };
    }
    entered = hidden;
    if (
      campaignNight() === -2 ||
      bossActive() ||
      hidden ||
      enclosure ||
      inRide() ||
      field17.cam >= 0 ||
      scare > 0
    ) {
      event = null;
      next = Math.max(next, time + 6);
      return;
    }
    const range = active ? distance(hunter, p) : Infinity;
    if (
      active &&
      species === 0 &&
      stun <= 0 &&
      dogTimer > 0 &&
      range > 7 &&
      distance(hunter, dog.body.position) < 2.7 &&
      clear(hunter, dog.body.position)
    ) {
      dogTimer = 0;
      feedUntil = time + 1.55;
      stun = 1.55;
      ambience.sound("stalk", 0.66, hunter, 0.7);
      notify(
        config.lang === "en"
          ? "The stag caught the hound. Move!"
          : "Si Tanduk menerkam anjing itu. Lari!",
        2.1,
      );
    }
    if (range < 11 || dogTimer > 0 || ambush > 0 || grace > 0 || reduce) {
      event = null;
      next = Math.max(next, time + 5);
      return;
    }
    if (!event) {
      if (time < next || ambience.duck()) return;
      next = time + 4;
      const sign = mem.spotted % 2 ? -1 : 1;
      for (const a of [0.44 * sign, -0.44 * sign, 0.17 * sign, 0]) {
        const pos = {
          x: p.x - 13 * Math.sin(yaw + a),
          z: p.z - 13 * Math.cos(yaw + a),
        };
        if (blocked(pos.x, pos.z) || !clear(p, pos)) continue;
        watcher ??= sentinel();
        event = { ...pos, start: time, looked: false, moved: 0 };
        next = time + 72;
        ambience.sound("jejak", 0.48, pos, 0.76);
        break;
      }
      return;
    }
    const d = distance(event, p),
      seen = facing(event) > 0.72 && Math.abs(pitch) < 0.69;
    if (d < 2.55 || d > 22 || time - event.start > 12 || !clear(p, event)) {
      if (d < 2.55) ambience.sound("bisik", 0.55, event, 0.77);
      event = null;
      return;
    }
    if (seen && !event.looked) {
      event.looked = true;
      mem.spotted++;
      logCreature(
        "Penunggu Gerbang",
        "Tanduk kering di ujung jalan. Hanya bergerak ketika luput dari pandangan.",
      );
    }
    // The figure advances only beyond the widest camera field and stops short of contact.
    if (event.looked && facing(event) < -0.18 && d > 3.25) {
      const k = Math.min((d - 3.25) / d, (dt * 6) / d);
      const pos = {
        x: event.x + (p.x - event.x) * k,
        z: event.z + (p.z - event.z) * k,
      };
      if (!blocked(pos.x, pos.z)) {
        event.x = pos.x;
        event.z = pos.z;
        event.moved += d * k;
        if (event.moved > 2) {
          ambience.sound("jejak", 0.34, event, 0.86);
          event.moved = 0;
        }
      }
    }
  }
  function goal() {
    const mem = run?.pursuitMemory;
    if (
      !mem ||
      current !== run ||
      time < lastTime ||
      species === 2 ||
      distance(p, hunter) < 7 ||
      distance(p, hunter) > 33
    )
      return p;
    if (time < flankUntil) return cut;
    if (time < nextFlank) return p;
    const speed = Math.hypot(vx, vz);
    let aim = null;
    if (
      mem.hides >= 2 &&
      mem.den &&
      distance(p, mem.den) < 12 &&
      distance(p, mem.den) > 3 &&
      (mem.den.x - p.x) * vx + (mem.den.z - p.z) * vz > 1
    ) {
      aim = mem.den;
    } else if (
      mem.loud > 6 &&
      speed > 2 &&
      speed < 10 &&
      facing(hunter) < 0.32
    ) {
      const lead = Math.min(7, speed * (0.72 + mem.loud * 0.027));
      aim = { x: p.x + (vx * lead) / speed, z: p.z + (vz * lead) / speed };
    }
    if (!aim || blocked(aim.x, aim.z) || !clear(aim, p)) return p;
    cut.x = aim.x;
    cut.z = aim.z;
    nextFlank = time + 13;
    flankUntil = time + 1.7;
    ambience.sound("stalk", 0.42, hunter, 0.89);
    return cut;
  }
  function frame(t, menu) {
    if (watcher) {
      watcher.root.visible =
        !!event && mode === "play" && !menu && !death && scare <= 0;
      if (watcher.root.visible) {
        watcher.root.position.set(event.x, 0, event.z);
        watcher.root.rotation.y = Math.atan2(p.x - event.x, p.z - event.z);
        watcher.face.rotation.z = event.looked
          ? 0.37 + 0.027 * Math.sin(t * 2.1)
          : -0.16;
        watcher.face.position.y = 2.19 + 0.012 * Math.sin(t * 2);
        watcher.lens.color.setHex(
          Math.sin(t * 2) < -0.97 ? 0x201414 : 0xecc978,
        );
      }
    }
    if (menu || mode !== "play" || !active || death) return;
    if (species === 0 && time < feedUntil && current === run) {
      const f = Math.sin(((feedUntil - time) * Math.PI) / 1.55);
      beast.body.position.y = -0.29 * f;
      beast.head.rotation.x = 0.32 + 0.66 * f;
      beast.jaw.rotation.x = 0.24 + 0.48 * Math.abs(Math.sin(t * 10));
    }
  }
  return { frame, tick, goal };
})();
function instinctsFrame(t, menu) {
  instincts.frame(t, menu);
}
function instinctsTick(dt) {
  instincts.tick(dt);
}
function instinctsTarget() {
  return instincts.goal();
}
