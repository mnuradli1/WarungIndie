"use strict";
// Short-lived impressions and pooled scenery. No per-frame geometry allocation.
const printInk = texture(96, 160, (c) => {
  c.fillStyle = "#2a180d";
  c.beginPath();
  c.ellipse(46, 52, 34, 43, -0.14, 0, 7);
  c.fill();
  c.fillRect(21, 98, 54, 45);
  c.globalCompositeOperation = "destination-out";
  for (let y = 11; y < 150; y += 11) {
    c.beginPath();
    c.moveTo(8, y);
    c.lineTo(48, y + 9);
    c.lineTo(86, y);
    c.lineWidth = 5;
    c.stroke();
  }
});
const boots = Array.from({ length: 16 }, () => {
  const o = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: printInk,
      transparent: true,
      depthWrite: false,
    }),
  );
  o.visible = false;
  o.rotation.order = "YXZ";
  o.rotation.x = -pi / 2;
  o.scale.set(0.24, 0.42, 1);
  scene.add(o);
  return o;
});
let printIndex = 0,
  walkSpan = 0;
function leavePrint(dx, dz) {
  if (inRide() || enclosure || expansionInside(p.x, p.z) || !config.grade)
    return;
  walkSpan += Math.hypot(dx, dz);
  if (walkSpan < 0.85) return;
  walkSpan = 0;
  let o = boots[printIndex++ % boots.length],
    a = Math.atan2(-dx, -dz),
    side = printIndex % 2 ? 0.117 : -0.117;
  o.position.set(p.x + side * Math.cos(a), 0.022, p.z - side * Math.sin(a));
  o.rotation.y = a;
  o.visible = true;
  o.stamp = time;
}
const poolMask = texture(256, 256, (c) => {
  c.translate(128, 128);
  for (let j = 0; j < 33; j++) {
    c.beginPath();
    c.ellipse(
      Math.sin(j * 1.56) * 73,
      Math.cos(j * 2.39) * 67,
      22 + 24 * Math.sin(j * 0.7) ** 2,
      30,
      0.5 * j,
      0,
      pi * 2,
    );
    c.fillStyle = "#fff";
    c.fill();
  }
});
const waterFilm = new T.MeshPhongMaterial({
  color: 0x122432,
  alphaMap: poolMask,
  transparent: true,
  opacity: 0.78,
  depthWrite: false,
  specular: 0xe3edf4,
  shininess: 44,
  bumpMap: tissue,
  bumpScale: 0.006,
});
const puddles = [];
for (const [x, z] of [
  [-3, 59],
  [17, 20],
  [-22, 18],
  [20, -24],
  [-58, 18],
  [-19, -60],
  [59, -60],
  [-61, -101],
  [12, -115],
  [4, -133],
  [42, -166],
  [-21, -183],
  [35, -225],
  [1, -238],
  [74, -222],
]) {
  let patch = new T.Mesh(plane, waterFilm);
  patch.position.set(x, 0.016, z);
  patch.rotation.x = -pi / 2;
  patch.scale.set(4.7, 3.2, 1);
  scene.add(patch);
  puddles.push(patch);
}
// Project the nearest post's lamp across each puddle at the mirrored viewing angle.
const streak = texture(64, 256, (c) => {
  for (let i = 0; i < 230; i++) {
    const v = (i - 115) / 115,
      r = 1 + Math.sin(i * 193) ** 4 * 17 * (1 - v * v);
    c.fillStyle = "rgba(255,255,255," + 0.76 * (1 - v * v) + ")";
    c.fillRect(32 - r + Math.sin(i) * 6, i, r * 2, 0.83);
  }
});
for (let o of puddles) {
  o.lamp = lamps.reduce((u, v) =>
    distance(v, o.position) < distance(u, o.position) ? v : u,
  );
  o.ref = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: streak,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      color: o.lamp.color,
    }),
  );
  scene.add(o.ref);
  o.ref.rotation.x = -pi / 2;
  o.ref.scale.set(0.64, 2.23, 1);
}
const mistDrops = texture(512, 512, (c) => {
  for (let i = 0; i < 210; i++) {
    const x = Math.random() * 512,
      y = Math.random() * 512;
    if (Math.hypot(x - 256, y - 256) < 155) continue;
    let r = 1 + Math.random() ** 3 * 6;
    c.beginPath();
    c.ellipse(x, y, r * 0.72, r, 0.2, 0, 7);
    let g = c.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, "#cefffe72");
    g.addColorStop(0.2, "#0210157d");
    g.addColorStop(0.84, "#091a200a");
    g.addColorStop(1, "#bceef5a8");
    c.fillStyle = g;
    c.fill();
  }
});
$("rainGlass").style.backgroundImage =
  "url(" + mistDrops.image.toDataURL() + ")";
const flareBody = groupIn(scene);
box("#ff8855", 0, 0, 0, 0.065, 0.19, 0.1, 0, 0, 0.6, flareBody);
glow(0, 0.19, 0, 0xff4217, 4, 0.88, flareBody);
const flareLamp = new T.PointLight(0xff4912, 0, 13, 1.45);
scene.add(flareLamp);
const reaching = groupIn(cam),
  digits = [];
sinew(
  reaching,
  leather,
  [
    [-0.105, -0.24, 0.19],
    [-0.044, -0.08, 0.067],
    [0, 0, 0],
  ],
  [0.055, 0.038, 0.038],
);
mass(reaching, leather, 0, 0.024, -0.034, 0.046, 0.039, 0.071);
mass(reaching, rim, -0.031, -0.046, 0.024, 0.054, 0.021, 0.053, 0.3);
for (let i = 0; i < 5; i++) {
  let digit = groupIn(
    reaching,
    i === 4 ? 0.045 : (i - 1.5) * 0.019,
    0.023,
    i === 4 ? -0.028 : -0.078,
  );
  let d = i === 4 ? 0.059 : 0.081 - 0.005 * Math.abs(i - 1);
  sinew(
    digit,
    leather,
    [
      [0, 0, 0],
      [0, 0.012, -d * 0.51],
      [0, -0.001, -d],
      [0, -0.024, -d * 1.06],
    ],
    [0.013, 0.011, 0.01, 0.006],
    7,
    6,
  );
  if (i === 4) digit.rotation.y = -0.76;
  digits.push(digit);
}
compact(reaching);
reaching.traverse((o) => (o.castShadow = false));
function clearWeathering() {
  flareBody.visible = reaching.visible = false;
  flareLamp.intensity = 0;
  $("rainGlass").hidden = true;
  document.body.classList.remove("nv");
  for (let a of crates) a.root.visible = false;
  for (let o of puddles) o.visible = o.ref.visible = false;
  for (let o of boots) o.visible = false;
  hemi.intensity = 0.58;
  scene.background.copy(nightSky);
  scene.fog.color.copy(nightSky);
}
function resetWeathering() {
  clearWeathering();
  walkSpan = 0;
  printIndex = 0;
}
function weathering(t, menu) {
  windClock.value = reduce ? 0 : t * 1.9;
  const mover =
    enclosure && !enclosure.done ? enclosure.mob : active ? hunter : null;
  if (mover && !menu) hunterFoot.value.set(mover.x, 0, mover.z);
  else hunterFoot.value.set(500, 0, 500);
  const playing = !menu && mode === "play";
  if (menu) {
    hemi.intensity = 0.58;
    scene.background.copy(nightSky);
    scene.fog.color.copy(nightSky);
  }
  for (let a of crates)
    a.root.visible =
      playing && distance(p, a) < 35 && !run.crates.includes(a.id);
  for (let o of boots)
    if (o.visible) {
      const fade = 1 - (time - o.stamp) / 24;
      o.material.opacity = 0.66 * Math.max(0, fade);
      o.visible = playing && fade > 0;
    }
  const pos = cam.position;
  for (let o of puddles) {
    let d = distance(pos, o.position);
    o.visible = d < 25 && !!config.grade;
    o.ref.visible = false;
    if (!o.visible) continue;
    const lamp = o.lamp,
      k = pos.y / (pos.y + lamp.h),
      x = pos.x + (lamp.x - pos.x) * k,
      z = pos.z + (lamp.z - pos.z) * k;
    const dx = x - o.position.x,
      dz = z - o.position.z;
    const f = Math.max(0, 1 - Math.hypot(dx / 5, dz / 4));
    if (f > 0) {
      o.ref.visible = true;
      o.ref.position.set(
        o.position.x + dx * 0.24,
        0.03,
        o.position.z + dz * 0.17,
      );
      o.ref.rotation.order = "YXZ";
      o.ref.rotation.y = Math.atan2(pos.x - lamp.x, pos.z - lamp.z);
      o.ref.material.opacity = f * (0.63 + 0.1 * Math.sin(t * 9));
    }
  }
  flareBody.visible = playing && flareActive();
  flareLamp.intensity = 0;
  if (flareBody.visible) {
    flareBody.position.set(
      flare.x,
      0.32 + expansionY(flare.x, flare.z),
      flare.z,
    );
    flareLamp.position.copy(flareBody.position);
    flareLamp.position.y += 0.5;
    flareLamp.intensity =
      (57 + Math.sin(t * 12) * 7) * Math.min(1, flare.until - time);
  }
  reaching.visible =
    playing &&
    !reduce &&
    time - handTime < 0.65 &&
    time >= handTime &&
    !inRide();
  if (reaching.visible) {
    const u = (time - handTime) / 0.65,
      k = Math.sin(pi * u);
    reaching.position.set(
      (-0.12 * cam.aspect) / (1 + cam.aspect),
      -0.45 + 0.37 * k,
      -0.29 - 0.22 * k,
    );
    reaching.rotation.set(0.32, -0.31, 0.3 * k);
    digits.forEach(
      (d, i) =>
        (d.rotation.x =
          -0.15 - 0.93 * Math.sin(Math.max(0, u - 0.32) * 4.6 + i * 0.035)),
    );
  }
  if (!playing) return;
  const nv = nightVision(),
    inside =
      expansionInside(p.x, p.z) ||
      (Math.abs(p.x) < 3 && Math.abs(p.z) < 16) ||
      (Math.abs(p.x) < 16 && Math.abs(p.z + 80) < 3);
  const dawn = Math.min(0.64, Math.max(0, (time - 390) / 300)),
    storm = Math.sin(time * 0.054) * 0.5 + 0.5;
  hemi.intensity = nv ? 2.2 : 0.57 + dawn * 0.84 - 0.08 * storm;
  scene.background.copy(nightSky).lerp(morning, dawn);
  scene.fog.color.copy(scene.background);
  if (!inside && !hidden) scene.fog.density += storm * 0.007;
  if ((!run.bag.lit || nv) && cool <= 13.6 && time > uvLightUntil)
    torch.intensity = nv ? 16 : 0;
  document.body.classList.toggle("nv", nv);
  $("rainGlass").hidden =
    inside || hidden || config.grade < 2 || !config.grade || reduce;
  if (!$("rainGlass").hidden)
    $("rainGlass").style.opacity = (0.28 + 0.24 * storm).toFixed(2);
}
clearWeathering();
