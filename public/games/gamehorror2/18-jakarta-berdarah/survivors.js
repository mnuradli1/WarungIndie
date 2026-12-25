"use strict";

// Build the survivors in three rigid sections so head and forearm movement remain independent.
function survivor(id, walker = false) {
  const legs = [];
  const root = group(scene),
    body = group(root),
    head = group(root, 0, 1.56, 0),
    arm = group(root, -0.263, 1.41, 0);
  const skin = [0xac694b, 0xd59b73, 0x985038][id],
    coat = (walker ? [0x287354, 0xb85456, 0xc59236] : [0xb26324, 0x417e80, 0x424659])[id],
    dark = 0x1a1c20;
  function tube(p, c, x, y, z, top, base, h, depth = 1) {
    const o = mesh(p, new T.CylinderGeometry(top, base, h, 12), c, x, y, z);
    o.scale.z = depth;
    return o;
  }
  for (const s of [-1, 1]) {
    const leg = walker ? group(root, 0, 0.91, 0) : body;
    const lower = walker ? new T.Group() : body;
    if (walker) {
      leg.knee = lower;
      legs.push(leg);
    }
    tube(leg, 0x293137, s * 0.114, 0.695, 0, 0.119, 0.094, 0.456, 0.97);
    tube(lower, 0x24292c, s * 0.115, 0.326, 0, 0.102, 0.086, 0.4);
    ball(lower, 0x161719, s * 0.116, 0.096, 0.048, 0.2, 0.19, 0.39);
    box(lower, dark, s * 0.116, 0.048, 0.06, 0.2, 0.061, 0.36);
    box(leg, 0x394043, s * 0.205, 0.626, 0, 0.051, 0.19, 0.15);
  }
  if (walker) {
    for (const leg of legs) {
      for (const obj of leg.children) obj.position.y -= 0.91;
      batch(leg);
      const lower = leg.knee;
      for (const obj of lower.children) obj.position.y -= 0.48;
      batch(lower);
      lower.position.y = -0.43;
      leg.add(lower);
    }
    box(body, coat, 0, 1.21, -0.233, 0.47, 0.595, 0.29);
    box(body, 0xe7e1a1, 0, 1.295, -0.383, 0.428, 0.059, 0.023);
    box(body, 0x252c2e, 0, 1.072, -0.383, 0.36, 0.196, 0.06);
  }
  tube(body, coat, 0, 1.185, 0, 0.261, 0.204, 0.61, 0.68);
  tube(body, dark, 0, 0.957, 0, 0.222, 0.22, 0.09, 0.73);
  tube(body, skin, 0, 1.516, 0, 0.085, 0.094, 0.172);
  box(body, 0x353633, 0, 1.23, -0.163, 0.398, 0.47, 0.21);
  for (let s of [-1, 1]) {
    box(body, 0x2a2522, s * 0.159, 1.283, 0.13, 0.055, 0.429, 0.049).rotation.z = s * -0.08;
    box(body, 0xb6b99f, s * 0.157, 1.32, 0.163, 0.047, 0.062, 0.011);
    box(body, coat, s * 0.11, 1.163, 0.145, 0.13, 0.128, 0.033);
    box(body, 0x332921, s * 0.11, 1.192, 0.167, 0.12, 0.01, 0.01);
  }
  box(body, dark, 0, 1.224, 0.17, 0.016, 0.497, 0.024);
  box(body, 0xded8bc, 0.085, 1.338, 0.169, 0.088, 0.062, 0.015);
  if (id === 1)
    for (let k = 0; k < 2; k++)
      box(body, 0xb2291b, 0.085, 1.338, 0.18, k ? 0.05 : 0.014, k ? 0.014 : 0.049, 0.01);
  for (let s of [-1, 1]) {
    let p = s === 1 ? body : arm,
      x = s === 1 ? 0.259 : 0,
      y = s === 1 ? 1.41 : 0;
    ball(p, coat, x, y, 0, 0.187, 0.197, 0.206);
    tube(p, coat, x, y - 0.135, 0, 0.091, 0.079, 0.278);
    tube(p, id ? 0x21343d : 0xe2bb6b, x, y - 0.212, 0, 0.091, 0.091, 0.06);
    const fore = group(p, x, y - 0.265, 0);
    fore.rotation.x = s === 1 ? -0.35 : -1.91;
    tube(fore, skin, 0, -0.113, 0, 0.069, 0.042, 0.251);
    ball(fore, id === 1 ? 0xbfd9d7 : skin, 0, -0.275, 0, 0.117, 0.141, 0.119);
    if (s < 0) {
      box(fore, dark, 0, -0.293, -0.052, 0.096, 0.09, 0.19);
      box(fore, "!#79ffe1", 0, -0.34, -0.098, 0.06, 0.005, 0.026);
      cyl(fore, dark, 0.032, -0.294, -0.217, 0.016, 0.19, 0.016).rotation.x = PI / 2;
    }
  }
  ball(head, skin, 0, 0.126, 0.017, 0.259, 0.337, 0.282);
  tube(head, skin, 0, 0.064, 0.041, 0.122, 0.074, 0.16, 0.98);
  ball(head, dark, 0, 0.205, -0.009, 0.28, 0.235, 0.292);
  for (let s of [-1, 1]) {
    ball(head, skin, s * 0.123, 0.108, 0.005, 0.046, 0.081, 0.042);
    ball(head, 0xeee5ce, s * 0.053, 0.132, 0.144, 0.055, 0.021, 0.011);
    ball(head, 0x211815, s * 0.053, 0.132, 0.15, 0.02, 0.022, 0.009);
    box(head, dark, s * 0.051, 0.158, 0.148, 0.069, 0.012, 0.012).rotation.z = s * 0.12;
    ball(head, 0x39251e, s * 0.049, 0.033, 0.122, 0.053, 0.011, 0.015);
  }
  ball(head, skin, 0, 0.097, 0.15, 0.047, 0.068, 0.053);
  if (id === 0) {
    tube(head, 0xd18a31, 0, 0.238, 0, 0.127, 0.157, 0.123);
    cyl(head, 0xde9232, 0, 0.186, 0.043, 0.343, 0.018, 0.38);
    box(head, 0x29291f, 0, 0.24, 0.142, 0.123, 0.062, 0.04);
    box(head, "!#fff6cb", 0, 0.24, 0.165, 0.095, 0.038, 0.009);
    ball(head, 0x302322, 0, 0.014, 0.089, 0.166, 0.074, 0.111);
  } else if (id === 1) {
    ball(head, 0x9acac7, 0, 0.056, 0.119, 0.226, 0.136, 0.132);
    for (let i = 0; i < 3; i++) box(head, 0x538a86, 0, 0.028 + i * 0.024, 0.183, 0.152, 0.006, 0.009);
    ball(head, dark, 0, 0.194, -0.14, 0.197, 0.177, 0.184);
  } else {
    for (let s of [-1, 1]) {
      ball(head, 0x17171d, s * 0.115, 0.074, -0.046, 0.089, 0.485, 0.254);
      cyl(head, 0x91613b, s * 0.148, 0.128, 0.012, 0.145, 0.054, 0.145).rotation.z = PI / 2;
    }
    ball(head, 0x4f3630, 0, 0.258, 0, 0.305, 0.185, 0.289);
  }
  batch(head);
  batch(body);
  batch(arm);
  return { root, head, arm, legs };
}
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
    root.rotation.y += angleDiff(a, root.rotation.y) * 0.18;
    head.rotation.y = angleDiff(a, root.rotation.y) * 0.45 + 0.08 * Math.cos(t);
    head.rotation.x = 0.05 * Math.sin(t * 3) + 0.09;
    arm.rotation.x = -0.14 + 0.09 * Math.cos(t * 2.2);
    arm.rotation.z = 0.25;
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
