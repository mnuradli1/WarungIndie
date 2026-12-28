"use strict";

function fieldCase() {
  const p = new T.Group();
  box(p, 0x363f3f, 0, 0.495, 0, 0.88, 0.96, 0.64);
  box(p, 0x181d22, 0, 1, 0, 0.94, 0.098, 0.7);
  box(p, "!#64ffe1", 0, 1.065, 0, 0.794, 0.026, 0.5);
  box(p, 0x211918, 0, 1.144, 0, 0.49, 0.155, 0.31);
  for (let i = 0; i < 2; i++) box(p, 0xbd945e, 0.32 - i * 0.64, 0.53, 0, 0.039, 0.99, 0.67);
  return batch(p);
}
function survivorProps() {
  powerUnit();
  const kit = fieldCase();
  for (const b of buildings) {
    b.cache = kit.clone();
    b.cache.visible = false;
    b.cache.position.set(b.x + 2, 0.165, b.z + 2);
    scene.add(b.cache);
    freezeScenery(b.cache);
  }
  for (let i = 0; i < people.length; i++) {
    const n = people[i];
    n.rig = survivor(i);
    n.rig.root.position.set(n.x - 2, 0.165, n.z - 1);
    n.rig.root.visible = false;
    n.marker = sprite(n.rig.root, glowMap, 0, 2.17, 0, 0.62, 0.62, 0x40ffd1);
    const pin = box(n.rig.root, "!#64ffdc", 0, 2.15, 0, 0.115, 0.115, 0.115);
    pin.rotation.z = PI / 4;
  }
}
function animateLocals(t) {
  updatePower(t);
  for (const b of buildings)
    b.cache.visible = !g.field.checked[b.id] && Math.abs(b.x - g.x) < 17 && Math.abs(b.z - g.z) < 17;
  for (let n of people) {
    const { root, head, arm } = n.rig,
      d = delta(n.x, n.z);
    root.visible = d < 26;
    if (!root.visible) continue;
    const a = Math.atan2(g.x - root.position.x, g.z - root.position.z);
    const dt = clamp(t - (n.rig.lastT ?? t - 0.025), 0, 0.1);
    n.rig.lastT = t;
    root.rotation.y += angleDiff(a, root.rotation.y) * (1 - Math.exp(-dt * 6.4));
    head.rotation.y = angleDiff(a, root.rotation.y) * 0.45 + 0.08 * Math.cos(t);
    head.rotation.x = 0.05 * Math.sin(t * 3) + 0.09;
    arm.rotation.x = -0.14 + 0.09 * Math.cos(t * 2.2);
    const rig=n.rig;
    rig.attention=angleDiff(a,root.rotation.y);
    rig.relief=g.field.quests[rig.id]===2?.72:0;
    rig.stress=(g.hunt||g.boss)?.8:g.noise>27?.56:g.hp<35?.33:0;
    actSurvivor(rig,t,d);
    n.marker.material.opacity = 0.56 + 0.23 * Math.sin(t * 4);
  }
}

const rewardModels = [],
  arcs = [];
function rail(parent, a, b, r, c) {
  const delta = new V().subVectors(b, a),
    mid = a.clone().lerp(b, 0.5);
  const bar = cyl(parent, c, mid.x, mid.y, mid.z, r, delta.length(), r);
  bar.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize());
  return bar;
}
function buildRewards() {
  for (let i = 0; i < 2; i++) {
    const gunBody = group(gun),
      black = 0x1a1b1c,
      steel = 0x565c5b;
    box(gunBody, black, 0, -0.019, -0.28, 0.14, 0.15, 0.67);
    box(gunBody, i ? 0x754a29 : 0x74442a, 0, 0.048, -0.32, 0.11, 0.09, 0.61);
    for (let k = 0; k < 5; k++) box(gunBody, steel, 0, 0.085, -0.03 - 0.025 * k, 0.129, 0.019, 0.012);
    ball(gunBody, 0x242429, 0.03, -0.161, -0.077, 0.23, 0.27, 0.24);
    ball(gunBody, 0x242c2c, 0.078, -0.27, 0.062, 0.27, 0.23, 0.48).rotation.x = 0.68;
    if (i === 0) {
      for (let s of [-1, 1]) {
        const pin = new V(s * 0.48, 0.021, -0.566);
        rail(gunBody, new V(0, 0, -0.788), pin, 0.057, black);
        rail(gunBody, pin, new V(0, 0.087, -0.19), 0.007, 0xb9b192);
        cyl(gunBody, 0x8b4727, pin.x, pin.y, pin.z, 0.122, 0.048, 0.122);
        for (let k = 0; k < 3; k++)
          box(
            gunBody,
            0xbf853c,
            s * (0.136 + 0.035 * k),
            0.02,
            -0.725 + k * 0.016,
            0.012,
            0.067,
            0.081,
          ).rotation.y = -s * 0.41;
      }
      rail(gunBody, new V(0, 0.11, -0.17), new V(0, 0.11, -0.98), 0.017, 0xaab8bf);
      box(gunBody, 0xb63924, 0, 0.122, -0.247, 0.042, 0.019, 0.11);
    } else {
      for (const s of [-1, 1]) {
        const x = s * 0.079;
        cyl(gunBody, steel, x, 0, -0.57, 0.064, 0.71, 0.064).rotation.x = PI / 2;
        for (let k = 0; k < 13; k++)
          cyl(
            gunBody,
            k % 3 ? 0xbc663e : "!#69f7fe",
            x,
            0,
            -0.26 - 0.04 * k,
            0.107,
            0.023,
            0.107,
          ).rotation.x = PI / 2;
      }
      box(gunBody, black, 0, 0.094, -0.175, 0.126, 0.085, 0.087);
      for (let k = 0; k < 4; k++)
        box(gunBody, "!#60ffff", -0.036 + k * 0.024, 0.096, -0.129, 0.014, 0.043, 0.006);
    }
    batch(gunBody);
    rewardModels.push(gunBody);
  }
  const lineMat = new T.LineBasicMaterial({ color: 0x7bfaff, transparent: true, opacity: 0.97 });
  for (let i = 0; i < 5; i++) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(new Float32Array(33), 3));
    const l = new T.Line(geo, lineMat);
    l.visible = l.frustumCulled = false;
    arcs.push(l);
    scene.add(l);
  }
}
function zapRay(i, x, y, z, u, v, w) {
  const p = arcs[i].geometry.attributes.position;
  for (let k = 0; k <= 10; k++) {
    const f = k / 10,
      amp = k === 0 || k === 10 ? 0 : 0.22;
    p.setXYZ(
      k,
      x + (u - x) * f + (rnd() - 0.5) * amp,
      y + (v - y) * f + (rnd() - 0.5) * amp,
      z + (w - z) * f + (rnd() - 0.5) * amp,
    );
  }
  p.needsUpdate = true;
  g.beam = i + 1;
  g.glint = 0.13;
}
function drawArc() {
  arcs.forEach((arc, i) => (arc.visible = !opt.calm && g.glint > 0 && i < g.beam));
}
function chainShock(victim, dx, dz, max, slope) {
  let x = g.x + dx * max,
    z = g.z + dz * max,
    y = 1.56 + g.y + slope * max;
  zapRay(0, g.x + dx * 0.67 - dz * 0.22, g.y + 1.29, g.z + dz * 0.67 + dx * 0.22, x, y, z);
  if (!victim) return;
  const hit = [victim];
  if (victim.type < 3) victim.stagger = 0.73;
  for (let i = 1; i <= 4; i++) {
    let best = 6.4,
      next;
    for (let e of enemies) {
      if (e.dead || hit.includes(e)) continue;
      let d = delta(x, z, e);
      if (
        Math.abs(e.floor - victim.floor) < 2 &&
        d < best &&
        d > 0.01 &&
        wallDist(x, z, (e.x - x) / d, (e.z - z) / d, d, 0, 1.45 + e.floor) >= d - 0.1
      ) {
        best = d;
        next = e;
      }
    }
    if (!next) return;
    hit.push(next);
    zapRay(i, x, y, z, next.x, next.floor + 1.3 * next.model.scale.x, next.z);
    x = next.x;
    z = next.z;
    y = next.floor + 1.3 * next.model.scale.x;
    strike(next, 91 - i * 8, false, false, 10);
    if (next.type < 3) next.stagger = 0.65;
  }
}

let genset, pilotLamp;
function powerUnit() {
  const unit = (genset = group(scene, 58, 0.165, 99));
  const steel = 0x293133;
  for (let x of [-0.78, 0.78])
    for (let z of [-0.43, 0.43]) {
      cyl(unit, steel, x, 0.646, z, 0.085, 1.25, 0.085);
      box(unit, steel, x, 1.26, 0, 0.083, 0.083, 0.91);
      box(unit, steel, 0, 0.07, z, 1.63, 0.12, 0.12);
    }
  box(unit, 0x774428, 0, 0.59, 0, 1.45, 0.91, 0.78);
  box(unit, 0xd27722, 0, 1.13, 0, 1.52, 0.21, 0.82);
  cyl(unit, steel, 0.47, 1.28, 0, 0.19, 0.084, 0.19);
  box(unit, steel, 0.4, 0.661, 0.41, 0.55, 0.6, 0.05);
  for (let j = 0; j < 7; j++) box(unit, 0x15191d, -0.29, 0.28 + 0.089 * j, 0.41, 0.6, 0.034, 0.065);
  for (let j = 0; j < 2; j++)
    cyl(unit, 0xb5ad86, 0.28 + j * 0.235, 0.57, 0.46, 0.169, 0.112, 0.169).rotation.x = PI / 2;
  sign(unit, "GENERATOR 02", 0, 1.129, 0.425, 1.08, 0.196, "#683911");
  batch(unit);
  pilotLamp = box(unit, "!#ff3d21", 0.41, 0.817, 0.466, 0.38, 0.117, 0.016);
  unit.visible = false;
}
function updatePower(t) {
  genset.visible = delta(60, 100) < 23;
  const on = g.field.quests[0] === 2;
  pilotLamp.material = mat(on ? "!#5bffb5" : "!#ff3d21");
  if (!opt.calm && g.generator > 0) genset.position.y = 0.174 + 0.008 * Math.sin(t * 51);
  else genset.position.y = 0.165;
}
