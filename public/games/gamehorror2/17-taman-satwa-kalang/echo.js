"use strict";
// Three witnesses, each with a different rule for opening the shutter.
wings.forEach(compact);
const witnesses = [
  {
    x: -62,
    z: -125,
    label: "Utility pole",
    rule: "Hold still and aim until the bar fills",
    note: "“They told me to write down the names of the missing. I found just one name, written over and over.”",
  },
  {
    x: -60,
    z: -60,
    label: "Tiger junction",
    rule: "Aim when its eyes are closed",
    note: "“Keeper 18 brings the same photo every night. On the back is tomorrow’s date.”",
  },
  {
    x: 20,
    z: 20,
    label: "Reptile junction",
    rule: "Back away while aiming",
    note: "“Listen. That phone remembers your voice. Answer again and you’ll be the one waiting on the other end.”",
  },
];
let witness,
  nearEcho = -1,
  focusTime = 0,
  echoReady = false;
function nextWitness() {
  return closest(witnesses.filter((w, i) => !run.traces.includes(i)));
}
function makeWitness() {
  const coat = surface(0x394944),
    rusty = surface(0x98502c),
    eyes = new T.MeshBasicMaterial({ color: 0xff421d });
  const root = groupIn(scene),
    head = groupIn(root),
    coatRig = groupIn(root),
    gaze = groupIn(head),
    arms = [],
    elbows = [],
    wrists = [];
  head.position.y = 2.12;
  profile(
    coatRig,
    coat,
    [
      [0.22, 0.44, 0.33],
      [0.34, 0.45, 0.33],
      [1.02, 0.24, 0.16],
      [1.42, 0.25, 0.18],
      [1.78, 0.35, 0.22],
      [1.89, 0.26, 0.17],
      [1.92, 0.09, 0.12],
    ],
    (v, a, i) => {
      v[2] += 0.021 * Math.sin(a * 13);
      if (!i) v[1] += 0.09 * Math.sin(9 * a);
    },
    36,
  );
  for (let y = 0.58; y < 1.8; y += 0.17)
    mass(coatRig, rusty, 0.01, y, y < 0.93 ? 0.26 : 0.19, 0.019, 0.018, 0.012);
  mass(head, coat, 0, 0.03, -0.06, 0.26, 0.34, 0.26);
  const mask = groupIn(head, 0, 0.021, 0.11);
  mask.scale.set(2.05, 1.95, 1.94);
  const face = portrait17(mask, 8, 0xd4c6ac, 17);
  for (let s of [-1, 1]) {
    mass(gaze, eyes, s * 0.064, 0.02, 0.291, 0.012, 0.013, 0.006);
    sinew(
      head,
      coat,
      [
        [s * 0.068, 0.236, 0.17],
        [s * 0.169, 0.135, 0.204],
        [s * 0.178, -0.02, 0.17],
        [s * 0.107, -0.199, 0.101],
        [0, -0.225, 0.081],
      ],
      [0.051, 0.065, 0.047, 0.051, 0.034],
    );
    sinew(
      coatRig,
      coat,
      [
        [s * 0.083, 1.898, 0.063],
        [s * 0.195, 1.819, 0.147],
        [s * 0.061, 1.52, 0.19],
      ],
      [0.063, 0.05, 0.012],
    );
    mass(coatRig, coat, s * 0.289, 1.752, 0, 0.122, 0.125, 0.126);
    sinew(
      head,
      horn,
      [
        [s * 0.14, 0.13, 0.02],
        [s * 0.27, 0.38, -0.09],
        [s * 0.19, 0.61, 0],
      ],
      [0.068, 0.04, 0.002],
    );
    let arm = groupIn(root);
    arm.position.set(s * 0.3, 1.74, 0);
    arms.push(arm);
    const elbow = groupIn(arm, s * 0.11, -0.42, -0.047);
    const wrist = groupIn(elbow, 0, -0.47, 0.106);
    elbows.push(elbow);
    wrists.push(wrist);
    sinew(
      arm,
      coat,
      [
        [0, 0, 0],
        [s * 0.064, -0.186, -0.03],
        [s * 0.11, -0.42, -0.047],
      ],
      [0.12, 0.112, 0.094],
    );
    mass(elbow, coat, 0, 0, 0, 0.094, 0.106, 0.098);
    sinew(
      elbow,
      coat,
      [
        [0, 0, 0],
        [0, -0.145, 0.038],
        [0, -0.396, 0.092],
        [0, -0.478, 0.106],
      ],
      [0.093, 0.101, 0.066, 0.081],
    );
    sinew(
      elbow,
      rusty,
      [
        [0, -0.427, 0.095],
        [0, -0.446, 0.1],
        [0, -0.454, 0.102],
      ],
      [0.074, 0.079, 0.078],
      10,
      4,
    );
    mass(wrist, chalk, 0, -0.083, 0.006, 0.073, 0.128, 0.047);
    sinew(
      wrist,
      chalk,
      [
        [-s * 0.044, -0.063, 0.019],
        [-s * 0.094, -0.13, 0.046],
        [-s * 0.077, -0.178, 0.089],
      ],
      [0.027, 0.022, 0.013],
      7,
      5,
    );
    for (let j = 0; j < 4; j++) {
      const a = s * (j - 1.5),
        drop = 0.355 - 0.044 * Math.abs(j - 1);
      sinew(
        wrist,
        chalk,
        [
          [a * 0.027, -0.129, 0.012],
          [a * 0.038, -0.211, 0.031],
          [a * 0.043, -drop, 0.074],
          [a * 0.037, -drop - 0.049, 0.138],
        ],
        [0.021, 0.018, 0.013, 0.004],
        6,
        6,
      );
      mass(wrist, chalk, a * 0.038, -0.21, 0.031, 0.019, 0.022, 0.02);
      sinew(
        wrist,
        rusty,
        [
          [a * 0.037, -drop - 0.04, 0.125],
          [a * 0.035, -drop - 0.054, 0.15],
          [a * 0.032, -drop - 0.048, 0.171],
        ],
        [0.009, 0.007, 0.001],
        5,
        3,
      );
    }
    compact(wrist);
    compact(elbow);
    compact(arm);
  }
  compact(coatRig);
  // Keep the eye lights separate so the shutter puzzle is readable.
  head.remove(gaze);
  compact(head);
  head.add(gaze);
  glow(0, 1.4, -0.35, 0x69bbae, 4, 0.45, root);
  return { root, head, gaze, arms, elbows, wrists, coatRig, face };
}
function poseWitness(w, t, i, open) {
  let model = (witness ??= makeWitness());
  let { root, head, gaze, arms } = model;
  root.visible = true;
  const beat = reduce ? 0 : Math.sin(t * 1.83 + i * 1.1);
  const reaction = nearEcho === i ? T.MathUtils.smoothstep(focusTime, 0, 1) : 0;
  const reach = i === 2 ? 0.65 + 0.35 * reaction : reaction;
  root.position.set(w.x, 0.044 + 0.042 * beat, w.z);
  root.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
  // The three stills have different physical tells. Keep the pupil lights
  // unobstructed even with the arm raised and preserve the shutter window.
  model.coatRig.rotation.z = 0.016 * beat - 0.024 * reach;
  head.rotation.z =
    0.09 * beat + [0.22, -0.32, 0.53][i] * (1 - 0.65 * reaction);
  head.rotation.x = 0.086 * beat + 0.147 * reaction;
  head.rotation.y = reduce ? 0 : 0.1 * Math.sin(t * 1.22) * (1 - reaction);
  gaze.visible = open;
  const near = distance(cam.position, w) < 7;
  model.face.detail(near);
  if (near)
    model.face.express(
      open ? 0 : 1,
      reduce ? 0 : 1.7 + 1.46 * beat + 3.4 * reaction,
      0,
    );
  for (let j = 0; j < 2; j++) {
    const side = j ? 1 : -1,
      arm = arms[j],
      elbow = model.elbows[j],
      wrist = model.wrists[j];
    const intent = j ? reach : i === 1 && !open ? 0.65 : reaction * 0.33;
    arm.rotation.x = -0.16 - 0.87 * intent + 0.117 * side * beat;
    arm.rotation.z = side * (0.12 + 0.099 * intent);
    elbow.rotation.x = -0.23 - 0.38 * intent - 0.12 * beat;
    wrist.rotation.set(
      -0.16 - 0.26 * intent,
      side * (0.25 + 0.3 * intent),
      side * 0.103 * beat,
    );
    if (i === 0 && j === 1) wrist.rotation.x -= 0.75 * reaction;
  }
}
function hideEcho() {
  if (witness) witness.root.visible = false;
  $("finder").hidden = true;
  nearEcho = -1;
  focusTime = 0;
  echoReady = false;
}
function echoFrame(dt, dx, dz) {
  if (!run.phone || run.traces.length === 3 || hidden || enclosure || death) {
    if (nearEcho !== -1) hideEcho();
    return;
  }
  let w = nextWitness(),
    dist = distance(w, p);
  if (dist > 15 || !clear(p, w)) {
    if (nearEcho !== -1) hideEcho();
    return;
  }
  let i = witnesses.indexOf(w);
  if (nearEcho !== i) {
    hideEcho();
    nearEcho = i;
    ambience.sound("bisik", 0.53, w, 0.72);
    if (!events.has("witness" + i)) {
      grace = Math.max(grace, 4);
      events.add("witness" + i);
    }
  }
  let point = new T.Vector3(w.x, 1.74, w.z).project(cam);
  let aimed =
    point.z < 1 &&
    point.z > 0 &&
    Math.abs(point.x) < 0.32 &&
    Math.abs(point.y) < 0.38;
  let open = i !== 1 || time % 4 < 1.8;
  let correct =
    i === 0
      ? Math.hypot(dx, dz) < 0.002
      : i === 1
        ? !open
        : dx * Math.sin(yaw) + dz * Math.cos(yaw) > dt;
  if (!aimed || dist < 2) focusTime = 0;
  else if (correct) focusTime = Math.min(1, focusTime + dt * 1.05);
  else if (i === 1 || focusTime < 1) focusTime = 0;
  echoReady = focusTime >= 1;
  $("finder").hidden = false;
  $("focusbar").style.width = focusTime * 100 + "%";
  $("instruction").textContent = echoReady
    ? mobile
      ? "TAKE PHOTO NOW"
      : "[ F ] TAKE PHOTO NOW"
    : dist < 2
      ? "Too close · back up"
      : !aimed
        ? bearing(w) + " Center the dot on the witness"
        : w.rule + (i === 1 ? (open ? " · OPEN" : " · CLOSED") : "");
}
function captureWitness() {
  if (!echoReady)
    return notify("Keep aiming at the witness until the focus bar fills.", 2);
  let i = nearEcho;
  run.traces.push(i);
  hideEcho();
  ambience.sound("saklar", 0.56, null, 1.3);
  effect(radioFX);
  stun = 6;
  grace = 7;
  cool = 0;
  if (run.traces.length === 3) {
    earn("negative");
    notify(
      "All negatives collected. Return to the phone at the west end of the tracks.",
      6,
    );
  } else notify(witnesses[i].note, 6);
  saveShift(true);
}
function answerAgain() {
  sheet(
    "02.00 / CHANNEL 18",
    "Your voice on the other end",
    "<p>“I can’t go home until someone takes my place.”</p><p>Connect the three witness recordings to unlock a new choice at the gate. The voice on the phone will follow your footsteps.</p>",
    [
      [
        "CONNECT",
        () => {
          run.loop = true;
          run.pin = "main";
          resume();
          effect(radioFX);
          fright(6, 0.72);
          saveShift(true);
          notify("Channel open. Choose who takes phone duty at the gate.", 6);
        },
      ],
      ["HANG UP", resume],
    ],
  );
}

// Keep the sunrise isolated to the final shot. Restore the night on skip too.
const morning = new T.Color(0xf8be88),
  nightSky = scene.background.clone(),
  blueMoon = moon.color.clone();
function gateScene(open, light) {
  wings[0].position.x = -open * 4.75;
  wings[1].position.x = open * 4.75;
  gatePlate.position.x = -open * 4.75;
  scene.background.copy(nightSky).lerp(morning, light);
  scene.fog.color.copy(scene.background);
  moon.color.copy(blueMoon).lerp(morning, light);
  moon.intensity = 1.13 + light * 3.1;
  hemi.intensity = 0.58 + light * 1.44;
  if (light > 0.25) {
    rain.visible = false;
    flashStorm.intensity = 0;
  }
}
