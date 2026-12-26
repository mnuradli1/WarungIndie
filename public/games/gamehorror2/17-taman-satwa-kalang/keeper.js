"use strict";
// Anchor the rig in projected space, independently of the world camera pitch.
const keeperBody = groupIn(scene),
  boots17 = [];
mass(keeperBody, coat17, 0, 1.01, 0.29, 0.231, 0.25, 0.14);
mass(keeperBody, leather, 0, 0.94, 0.248, 0.25, 0.061, 0.135);
mass(keeperBody, hem17, 0, 0.94, 0.106, 0.058, 0.041, 0.022);
for (const side of [-1, 1]) {
  const leg = groupIn(keeperBody, 0.127 * side, 0.9, 0.056);
  sinew(
    leg,
    coat17,
    [
      [0, 0.09, 0.187],
      [0, -0.08, 0.065],
      [0, -0.3, -0.021],
      [0, -0.43, -0.03],
    ],
    [0.114, 0.118, 0.115, 0.094],
  );
  mass(leg, coat17, 0.061 * side, -0.196, 0.035, 0.085, 0.13, 0.111);
  mass(leg, hem17, 0.092 * side, -0.143, 0.02, 0.055, 0.025, 0.093);
  const knee = groupIn(leg, 0, -0.43, -0.03),
    shin = groupIn(knee, 0, 0.43, 0.03);
  mass(shin, coat17, 0, -0.55, -0.026, 0.087, 0.258, 0.098);
  mass(shin, leather, 0, -0.43, -0.113, 0.09, 0.124, 0.052);
  const ankle = groupIn(shin, 0, -0.776, -0.046),
    foot = groupIn(ankle, 0, 0.776, 0.046);
  mass(foot, leather, 0, -0.72, -0.034, 0.094, 0.147, 0.108);
  mass(foot, blackSteel, 0, -0.816, -0.174, 0.1, 0.087, 0.205);
  for (let i = 0; i < 4; i++)
    mass(
      foot,
      hem17,
      0,
      -0.733 - i * 0.006,
      -0.094 - i * 0.023,
      0.061,
      0.008,
      0.008,
    );
  for (const k of [-1, 1]) {
    sinew(
      foot,
      hem17,
      [
        [k * 0.066, -0.763, -0.115],
        [k * 0.07, -0.779, -0.24],
        [k * 0.04, -0.793, -0.329],
      ],
      [0.006, 0.005, 0.003],
      6,
      4,
    );
    mass(shin, hem17, k * 0.071, -0.46, -0.111, 0.011, 0.017, 0.008);
  }
  mass(foot, leather, 0, -0.855, -0.168, 0.105, 0.041, 0.211);
  compact(leg);
  compact(shin);
  compact(foot);
  boots17.push({ leg, knee, ankle });
}
keeperBody.visible = false;
for (const rig of [keeperBody])
  rig.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    if (o.material.specular) {
      o.material = o.material.clone();
      o.material.color.multiplyScalar(rig === instrument ? 0.12 : 0.48);
      o.material.specular.multiplyScalar(0.085);
      o.material.emissive.setHex(0x101514);
    }
  });
function adaptView(menu) {
  const v = config.view,
    portrait = Math.min(1, Math.max(0, (1.3 - cam.aspect) / 0.84));
  const f = menu ? 72 : 72 + 22 * portrait + (v === "wide" ? 10 : 0);
  if (cam.fov !== f) {
    cam.fov = f;
    cam.updateProjectionMatrix();
  }
}
function keeperView(t, menu) {
  const mini = config.view === "minimal";
  keeperBody.visible =
    !menu &&
    mode === "play" &&
    !hidden &&
    !inRide() &&
    pitch < -0.49 &&
    field17.stance !== 2 &&
    !mini;
  if (keeperBody.visible) {
    keeperBody.position.set(p.x, cam.position.y - 1.65 - gait17.rise, p.z);
    keeperBody.rotation.y = yaw;
    boots17.forEach(({ leg, knee, ankle }, i) => {
      const side = i ? 1 : -1;
      const reach = -side * Math.cos(gait17.phase) * gait17.weight;
      const lift = Math.max(0, side * Math.sin(gait17.phase)) * gait17.weight;
      const fold = lift * (0.54 + 0.46 * gait17.run);
      leg.rotation.x =
        reach * gait17.forward * (0.32 + 0.14 * gait17.run) + fold * 0.47;
      leg.rotation.z = reach * gait17.lateral * 0.23;
      knee.rotation.x = -fold;
      ankle.rotation.x = fold - leg.rotation.x - lift * 0.19;
      leg.position.y = 0.9 - 0.04 * reach * reach + lift * 0.025;
    });
  }
  fieldHands.left.visible = false;
  if (!instrument.visible) return;
  if (mini) {
    instrument.visible = false;
    return;
  }
  const h = 0.4 * Math.tan((cam.fov * pi) / 360),
    w = h * cam.aspect;
  // Reserve both outer edges for the thumb controls on landscape touchscreens.
  const touchWidth =
    mobile && cam.aspect > 1
      ? w * Math.max(0.31, 0.87 - 439 / innerWidth)
      : Infinity;
  const s = Math.min(0.97, h * 3.45, w * 3.74, touchWidth * 5.4),
    stride = gait17.sway;
  const breath = reduce
    ? 0
    : Math.sin(t * 2.25) * (0.0025 + 0.0025 * (1 - stamina / 100));
  const sway17 = breath + gait17.rise * 0.27 - 0.005 * gait17.impact;
  instrument.scale.setScalar(s);
  instrument.position.set(
    Math.min(w * 0.46, 0.19, touchWidth * 0.69) +
      stride * 0.007 -
      0.01 * gait17.lateral * gait17.weight,
    -h *
      (cam.aspect <= 1
        ? T.MathUtils.clamp(0.83 - 310 / innerHeight, 0.278, 0.45)
        : 0.58) +
      sway17,
    -0.4,
  );
  instrument.rotation.set(
    -0.12 + sway17 * 2 + 0.057 * gait17.brake,
    Math.min(0.42, cam.aspect * 0.31 + 0.18) + stride * 0.025,
    0.28 + stride * 0.026 + 0.08 * gait17.lateral * gait17.weight,
  );
  fieldHands.pose(t, h, w, s, stride, touchWidth);
}

const splash17 = new T.Mesh(
  new T.RingGeometry(0.93, 1, 28),
  new T.MeshBasicMaterial({
    color: 0xbcdce8,
    transparent: true,
    depthWrite: false,
  }),
);
splash17.rotation.x = -pi / 2;
splash17.visible = false;
scene.add(splash17);
const motes17 = new T.BufferGeometry();
const dust17 = [];
for (let i = 0; i < 90; i++) {
  const z = 0.4 + Math.random() * 4.6,
    a = i * 2.4,
    r = z * Math.random() * 0.39;
  dust17.push(Math.sin(a) * r, Math.cos(a) * r, -z);
}
motes17.setAttribute("position", new T.Float32BufferAttribute(dust17, 3));
const dustCloud17 = new T.Points(
  motes17,
  new T.PointsMaterial({
    map: halo,
    size: 0.022,
    color: 0xffedd3,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  }),
);
cam.add(dustCloud17);
function keeperEffects(t, menu) {
  if (menu || !instrument.visible) fieldHands.left.visible = false;
  dustCloud17.visible =
    !menu &&
    mode === "play" &&
    !reduce &&
    config.grade >= 2 &&
    torch.intensity > 20 &&
    field17.cam < 0;
  dustCloud17.rotation.z = t * 0.092;
  const boot = boots[(printIndex + boots.length - 1) % boots.length],
    age = time - boot.stamp;
  splash17.visible =
    mode === "play" &&
    boot.visible &&
    age >= 0 &&
    age < 0.86 &&
    puddles.some((o) => distance(o.position, boot.position) < 1.9);
  if (splash17.visible) {
    splash17.position.copy(boot.position);
    splash17.scale.setScalar(0.13 + age * 0.62);
    splash17.material.opacity = (0.86 - age) * 0.6;
  }
}
