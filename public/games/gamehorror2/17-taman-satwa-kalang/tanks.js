"use strict";
// One shared model per fixture, one recycled blast and one water jet. The
// persistent state is just a list of fixture IDs, independent of mesh lifetime.
const pressureWorks = (() => {
  const tanks = [
    [-1.85, 57.55],
    [-17.45, 32],
    [18, 44],
    [9, 21.9],
    [-32, 18],
    [-57.8, 8],
    [-62, 46],
    [57.8, 5],
    [72, 22],
    [-83, -18],
    [-22, -11],
    [21.7, -29],
    [47, -18],
    [-14, -57.8],
    [-59, -50],
    [61.8, -76],
    [-46, -98],
    [17.8, -87],
    [94, -127],
    [-50, -139],
    [62, -159],
    [-58, -184],
    [19, -186],
    [100, -219],
    [-62, -235],
    [121, -121],
    [184, -118],
    [147, -68],
    [216, -69],
  ];
  const nozzles = [
    [-18, 52],
    [26, 58],
    [21.8, 5],
    [-30, -22],
    [-72, -58],
    [55, -58],
    [-18, -70],
    [30, -102],
    [-19, -138],
    [25, -173],
    [-97, -222],
    [152, -119],
    [194, -65],
  ];
  const points = tanks
    .concat(nozzles)
    .map(([x, z], id) => ({ x, z, id, water: id >= tanks.length }));
  const en = () => config.lang === "en";
  let pulse,
    spray,
    target,
    hydrant,
    blastModel,
    jetModel,
    template,
    ruined,
    tap;
  const badge = document.createElement("div");
  badge.style.cssText =
    "position:absolute;left:50%;top:43%;transform:translate(-50%,-100%);font:bold clamp(10px,1.45vmin,14px) monospace;letter-spacing:.04em;line-height:1.35;text-align:center;max-width:86vw;white-space:pre;width:max-content;padding:4px 9px;background:#031116dc;border-bottom:2px solid;pointer-events:none";
  badge.hidden = true;
  $("hud").append(badge);
  const steel = 0x283438,
    edge = 0x97a1a1,
    paint = 0xb73418,
    cyan = "#5ffbff";
  function cylinder(parent, color, r, h, y, x = 0, z = 0, angle = 0) {
    const o = shape("pole", color, x, y, z, 1, h, 1, 0, 0, angle, parent);
    o.geometry = new T.CylinderGeometry(r, r, 1, 14);
    return o;
  }
  function fixture(water, spent = false) {
    const g = new T.Group();
    cylinder(g, steel, 0.49, 0.12, 0.06);
    cylinder(g, edge, 0.43, 0.057, 0.13);
    if (spent) {
      cylinder(g, steel, 0.38, 0.2, 0.24);
      for (let i = 0; i < 10; i++) {
        let a = (i * pi) / 5;
        box(
          i % 3 ? steel : paint,
          Math.sin(a) * 0.33,
          0.3,
          Math.cos(a) * 0.33,
          0.19,
          0.33 + 0.08 * Math.sin(7 * i),
          0.045,
          0.75 * Math.cos(i),
          a,
          0,
          g,
        );
      }
      compact(g);
      return g;
    }
    if (water) {
      cylinder(g, paint, 0.23, 1, 0.63);
      for (let y of [0.28, 0.4, 0.88, 1.18]) cylinder(g, steel, 0.29, 0.07, y);
      cylinder(g, cyan, 0.24, 0.068, 0.72);
      for (let s of [-1, 1]) {
        cylinder(g, paint, 0.14, 0.38, 0.9, s * 0.32, 0, pi / 2);
        cylinder(g, edge, 0.18, 0.08, 0.9, s * 0.5, 0, pi / 2);
        cylinder(g, steel, 0.12, 0.093, 0.9, s * 0.51, 0, pi / 2);
      }
      cylinder(g, edge, 0.085, 0.28, 1.3);
      for (let i = 0; i < 8; i++) {
        let a = (i * pi) / 4,
          b = a + pi / 4;
        limb(
          cyan,
          [0.32 * Math.cos(a), 1.45, 0.32 * Math.sin(a)],
          [0.32 * Math.cos(b), 1.45, 0.32 * Math.sin(b)],
          0.047,
          g,
        );
        if (i % 2 === 0)
          limb(
            steel,
            [0, 1.45, 0],
            [0.32 * Math.cos(a), 1.45, 0.32 * Math.sin(a)],
            0.045,
            g,
          );
      }
    } else {
      cylinder(g, paint, 0.386, 1.36, 0.86);
      cylinder(g, steel, 0.32, 0.23, 1.63);
      cylinder(g, edge, 0.12, 0.22, 1.79);
      cylinder(g, paint, 0.18, 0.06, 1.92);
      for (let y of [0.22, 0.52, 1.36, 1.62])
        cylinder(g, steel, 0.418, 0.08, y);
      for (let y of [0.46, 1.43, 1.56]) cylinder(g, "#ff8127", 0.404, 0.043, y);
      for (let i = 0; i < 8; i++) {
        const a = (i * pi) / 4;
        box(
          steel,
          Math.sin(a) * 0.398,
          0.94,
          Math.cos(a) * 0.398,
          0.12,
          0.81,
          0.055,
          0,
          a,
          0,
          g,
        );
        box(
          "#ba89ff",
          Math.sin(a) * 0.43,
          0.94,
          Math.cos(a) * 0.43,
          0.035,
          0.66,
          0.018,
          0,
          a,
          0,
          g,
        );
        box(
          edge,
          Math.sin(a) * 0.42,
          1.36,
          Math.cos(a) * 0.42,
          0.04,
          0.04,
          0.026,
          0,
          a,
          0,
          g,
        );
      }
      for (let s of [-1, 1]) {
        box(steel, s * 0.31, 1.78, 0, 0.061, 0.42, 0.12, 0, 0, 0, g);
        box(steel, s * 0.24, 1.97, 0, 0.18, 0.061, 0.12, 0, 0, 0, g);
      }
    }
    compact(g);
    if (!water) {
      const decal = texture(256, 256, (c) => {
        c.fillStyle = "#17161d";
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = "#ffd261";
        for (let i = -1; i < 8; i++)
          for (let y of [0, 226]) {
            c.beginPath();
            c.moveTo(i * 48, y);
            c.lineTo(i * 48 + 23, y);
            c.lineTo(i * 48 + 42, y + 30);
            c.lineTo(i * 48 + 19, y + 30);
            c.fill();
          }
        c.beginPath();
        c.moveTo(128, 42);
        c.lineTo(188, 139);
        c.lineTo(68, 139);
        c.fill();
        c.fillStyle = "#201f26";
        c.font = "bold 76px monospace";
        c.textAlign = "center";
        c.fillText("!", 128, 130);
        c.fillStyle = "#ffd261";
        c.font = "bold 60px monospace";
        c.fillText("UV-17", 128, 202);
      });
      const mat = new T.MeshBasicMaterial({ map: decal });
      for (let i = 0; i < 4; i++) {
        const a = (i * pi) / 2;
        box(
          steel,
          0.45 * Math.sin(a),
          0.97,
          0.45 * Math.cos(a),
          0.4,
          0.46,
          0.018,
          0,
          a,
          0,
          g,
        ).material = mat;
      }
    }
    glow(
      0,
      water ? 1.45 : 1.56,
      0,
      water ? 0x4ffeff : 0xff5724,
      water ? 1.5 : 2.5,
      0.43,
      g,
    );
    return g;
  }
  function reset() {
    run.spentTanks ??= [];
    pulse = spray = target = hydrant = null;
    if (blastModel) blastModel.g.visible = false;
    if (jetModel) jetModel.g.visible = false;
    badge.hidden = true;
    for (const q of points) {
      q.spent = run.spentTanks.includes(q.id);
      if (q.rig) q.rig.visible = false;
    }
  }
  function solid(x, z, r = 0.36) {
    const radius = r + 0.435;
    for (const q of points) {
      const dx = x - q.x;
      if (Math.abs(dx) > radius || q.spent) continue;
      const dz = z - q.z;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
  }
  function blockedShot(q, d) {
    for (let i = 0.5; i < d - 0.7; i += 0.5) {
      const a = i / d;
      if (blocked(p.x + (q.x - p.x) * a, p.z + (q.z - p.z) * a, 0.035, true))
        return true;
    }
    return false;
  }
  function aim() {
    if (hidden || death || bossActive() || inRide() || field17.cam >= 0)
      return null;
    let hit = null,
      range = 23;
    const si = Math.sin(yaw),
      co = Math.cos(yaw);
    for (const q of points) {
      if (q.water || q.spent) continue;
      const dx = (field17.tip ? cam.position.x : p.x) - q.x,
        dz = (field17.tip ? cam.position.z : p.z) - q.z,
        d = dx * si + dz * co;
      if (d <= 0 || d >= range) continue;
      const slack = Math.min(0.32, d * (mobile ? 0.026 : 0.011));
      if (Math.abs(dx * co - dz * si) > 0.465 + slack) continue;
      const y = cam.position.y + Math.tan(pitch) * d;
      if (y < 0.12 - slack || y > 1.93 + slack || blockedShot(q, d)) continue;
      hit = q;
      range = d;
    }
    return hit;
  }
  function disarm(q) {
    q.spent = true;
    run.spentTanks.push(q.id);
    if (q.rig) q.rig.visible = false;
    if (typeof wildlifeStartle === "function") wildlifeStartle(q.x, q.z);
    badge.hidden = true;
  }
  function shock(q, r, duration) {
    let hits = 0;
    if (active && distance(q, hunter) < r) {
      stun = Math.max(stun, duration);
      charge = ambush = 0;
      hits++;
    }
    if (dogTimer > 0 && distance(q, dog.body.position) < r) {
      dogTimer = 0;
      hits++;
    }
    const b = enclosure;
    if (b && !b.done && b.mob && distance(q, b.mob) < r) {
      b.freeze = Math.max(b.freeze || 0, duration);
      b.phase = 0;
      b.aim = null;
      b.cycle = b.age + duration + 1;
      warning.visible = false;
      hits++;
    }
    return hits;
  }
  function fire() {
    if (mode !== "play" || cool > 0) return false;
    const q = aim();
    if (!q) return false;
    disarm(q);
    cool = 8;
    run.stats.uv++;
    uvLightUntil = time + (reduce ? 0.055 : 0.17);
    animateHand();
    pulse = { q, start: time };ecosystem.surge(q);
    sfx("giant", 0.56, 1.42);
    sfx("glass", 0.39, 0.76);
    sfx("flare", 0.37, 1.31);
    const hits = shock(q, 12, 8),
      d = distance(p, q),
      hp = run.bag.hp;
    if (d < 5.5 && hp > 1)
      hurt(
        Math.min(
          20 * (1 - d / 5.5) + 3,
          (hp - 1) / (run.nightmare ? 1.42 : 1) - 0.001,
        ),
        "UV-17",
      );
    const loss = hp - run.bag.hp;
    notify(
      (hits
        ? en()
          ? "Stunned · 8 s"
          : "Lumpuh · 8 dtk"
        : en()
          ? "UV blast"
          : "Ledakan UV") + (loss ? " · −" + loss + " HP" : ""),
      2.7,
    );
    saveShift(true);
    return true;
  }
  function valve() {
    if (hidden || death || bossActive() || inRide() || field17.cam >= 0)
      return null;
    return points.find(
      (q) =>
        q.water &&
        !q.spent &&
        distance(p, q) < 2.5 &&
        facing(q) > 0.32 &&
        !blockedShot(q, distance(p, q)),
    );
  }
  function activate() {
    const q = valve();
    if (!q) return false;
    disarm(q);
    animateHand();
    spray = { q, start: time };ecosystem.spill(q);
    stamina = 100;
    winded = false;
    cool = 0;
    sfx("lock", 0.38, 0.92);
    sfx("flare", 0.35, 0.68);
    notify(
      en()
        ? "UV ready · Sprint through the spray"
        : "UV siap · Lari melewati semburan",
      3,
    );
    saveShift(true);
    return true;
  }
  function tick() {
    if (mode !== "play" || death) {
      badge.hidden = true;
      return;
    }
    if (pulse && time - pulse.start > 2.35) pulse = null;
    if (spray) {
      if (time - spray.start > 8) spray = null;
      else shock(spray.q, 4, 1.5);
    }
    target = aim();
    hydrant = valve();
    let label = "",
      danger = target && distance(target, p) < 5.5;
    if (target)
      label =
        (cool > 0
          ? "UV · " + Math.ceil(cool) + "s"
          : en()
            ? "UV · DETONATE"
            : "UV · LEDAKKAN") +
        (danger ? (en() ? "\n⚠ BACK UP 6 m" : "\n⚠ MUNDUR 6 m") : "");
    else if (hydrant)
      label =
        (mobile ? (en() ? "ACT" : "AKSI") : "[E]") +
        (en() ? " · HYDRANT / UV + SPRINT" : " · HIDRAN / UV + NAPAS");
    badge.hidden = !label;
    if (label && badge.textContent !== label) {
      badge.textContent = label;
      badge.style.color = danger ? "#ff7453" : target ? "#ffe283" : "#79eaff";
    }
  }
  function particles(water) {
    const g = groupIn(scene),
      n = water ? (compactGPU ? 100 : 180) : compactGPU ? 34 : 66;
    const streak = new T.InstancedMesh(
      geometries.box,
      new T.MeshBasicMaterial({ color: water ? 0x84e4ff : 0xffbd69 }),
      n,
    );
    streak.frustumCulled = false;
    g.add(streak);
    const puff = Array.from({ length: water ? 3 : 7 }, (_, i) =>
      glow(0, 1, 0, water ? 0x6fd2ff : i % 2 ? 0xb663ff : 0xff660a, 3, 0.5, g),
    );
    const core = glow(0, 1, 0, water ? 0x73e7ff : 0xffdb88, 4, 0.55, g);
    const ringMap = texture(256, 256, (c) => {
      c.strokeStyle = "#fff";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(128, 128, 120, 0, pi * 2);
      c.stroke();
      c.lineWidth = 1;
      c.beginPath();
      c.arc(128, 128, 114, 0, pi * 2);
      c.stroke();
    });
    const ring = box(steel, 0, 0.087, 0, 1, 0.011, 1, 0, 0, 0, g);
    ring.material = new T.MeshBasicMaterial({
      map: ringMap,
      color: water ? 0x7edfff : 0xe89eff,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    return { g, n, streak, puff, core, ring, dummy: new T.Object3D() };
  }
  function display(m, state, water) {
    let { g, n, streak, puff, core, ring, dummy: o } = m;
    g.visible = true;
    g.position.set(state.q.x, 0, state.q.z);
    const age = time - state.start,
      phase = water ? age % 1 : Math.min(1, age / 0.7),
      energy = water ? Math.min(1, 8 - age) : Math.max(0, 1 - age / 2.35);
    ring.scale.set(1, 1, 1);
    ring.scale.x = ring.scale.z = (water ? 8 : 24) * (1 - (1 - phase) ** 2);
    ring.material.opacity = (1 - phase) * 0.76;
    const flash = water ? 1 : Math.max(0, 1 - age * 1.8);
    core.scale.setScalar(water ? 3 : 8 + age * 15);
    core.material.opacity = flash * (reduce ? 0.29 : 0.88);
    for (let i = 0; i < puff.length; i++) {
      const s = puff[i],
        a = i * 2.4,
        d = water ? 1 : age * (0.65 + i * 0.21);
      s.position.set(
        Math.sin(a) * d,
        0.95 + age * (water ? 0 : 1.3) + Math.sin(a * 3 + age) * 0.52,
        Math.cos(a) * d,
      );
      s.scale.setScalar(water ? 4 : 3 + age * 4);
      s.material.opacity = energy * (water ? 0.28 : 0.42);
    }
    for (let i = 0; i < n; i++) {
      const u = water ? (age * 1.17 + i / n) % 1 : age;
      const a = water
          ? ((i % 6) * pi) / 3 + Math.sin(age * 9 + i) * 0.06
          : i * 2.4,
        r = (water ? 4 : 3 + (i % 10)) * u;
      const v = water ? 5.2 + Math.sin(i) * 0.6 : 3 + (i % 8);
      const h = (water ? 0.4 : 1) + v * u - 10 * u * u;
      if (h <= 0) o.scale.setScalar(0);
      else {
        o.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
        if (water)
          o.scale.set(0.012, 0.09 + 0.14 * Math.abs(Math.cos(a)), 0.012);
        else o.scale.set(0.026, 0.19 + 0.17 * Math.abs(Math.cos(a)), 0.023);
        o.rotation.set(
          0,
          -a,
          Math.atan2(-(water ? 4 : 3 + (i % 10)), v - 20 * u),
          "YXZ",
        );
      }
      o.updateMatrix();
      streak.setMatrixAt(i, o.matrix);
    }
    streak.instanceMatrix.needsUpdate = true;
    if (!water && !reduce && age < 0.38) {
      let power = (1 - age / 0.38) * Math.max(0, 1 - distance(p, state.q) / 23);
      cam.rotation.z += Math.sin(age * 62) * power * 0.04;
      cam.rotation.x += Math.sin(age * 35) * power * 0.027;
    }
  }
  function frame(t, menu) {
    if (blastModel) blastModel.g.visible = false;
    if (jetModel) jetModel.g.visible = false;
    for (const q of points) {
      if (menu || !run || distance(p, q) > 36) {
        if (q.rig) q.rig.visible = false;
        continue;
      }
      if (!q.rig || q.wasSpent !== q.spent) {
        if (q.rig) scene.remove(q.rig);
        const model = q.spent
          ? (ruined ??= fixture(false, true))
          : q.water
            ? (tap ??= fixture(true))
            : (template ??= fixture(false));
        q.rig = model.clone();
        q.wasSpent = q.spent;
        q.rig.position.set(q.x, 0, q.z);
        scene.add(q.rig);
      }
      q.rig.visible = true;
    }
    if (menu) return;
    if (pulse) display((blastModel ??= particles(false)), pulse, false);
    if (spray) display((jetModel ??= particles(true)), spray, true);
  }
  return { reset, frame, tick, fire, activate, solid, points };
})();
function tanksReset() {
  pressureWorks.reset();
}
function tanksFrame(t, menu) {
  pressureWorks.frame(t, menu);
}
function tanksTick(dt) {
  pressureWorks.tick(dt);
}
function tanksUV() {
  return pressureWorks.fire();
}
function tanksAct() {
  return pressureWorks.activate();
}
function tanksSolid(x, z, r) {
  return pressureWorks.solid(x, z, r);
}
