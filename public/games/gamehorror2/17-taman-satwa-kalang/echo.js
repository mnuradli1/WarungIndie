"use strict";
// Three witnesses, each with a different rule for opening the shutter.
wings.forEach(compact);
const witnesses = [
  {
    x: -62,
    z: -125,
    label: "Tiang listrik",
    rule: "Diam dan bidik sampai penuh",
    note: "“Mereka menyuruhku mencatat nama yang hilang. Aku cuma menemukan satu nama, ditulis berulang kali.”",
  },
  {
    x: -60,
    z: -60,
    label: "Simpang Harimau",
    rule: "Bidik saat matanya tertutup",
    note: "“Penjaga 18 datang setiap malam membawa foto yang sama. Di belakangnya tertulis tanggal besok.”",
  },
  {
    x: 20,
    z: 20,
    label: "Simpang Reptil",
    rule: "Mundur sambil membidik",
    note: "“Dik, dengar. Telepon itu menyimpan suaramu. Kalau kau menjawab lagi, giliranmu yang menunggu di seberang.”",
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
    arms = [];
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
  mass(head, ivory, 0, -0.012, 0.094, 0.193, 0.26, 0.155);
  mass(head, pitchMat, 0, -0.126, 0.215, 0.069, 0.095, 0.03);
  for (let s of [-1, 1]) {
    mass(head, pitchMat, s * 0.08, 0.039, 0.231, 0.066, 0.047, 0.024, s * 0.17);
    mass(gaze, eyes, s * 0.08, 0.039, 0.256, 0.014, 0.017, 0.01);
    for (let j = 0; j < 3; j++)
      sinew(
        head,
        hideMat,
        [
          [s * (0.08 + 0.014 * j), 0.018, 0.25],
          [s * (0.08 + 0.01 * j), -0.036, 0.244],
          [s * 0.103, -0.097 - j * 0.025, 0.206],
        ],
        [0.007, 0.005, 0.001],
        6,
        5,
      );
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
    sinew(
      arm,
      coat,
      [
        [0, 0, 0],
        [s * 0.11, -0.42, -0.047],
        [s * 0.11, -0.9, 0.06],
      ],
      [0.12, 0.096, 0.067],
    );
    mass(arm, chalk, s * 0.11, -0.96, 0.06, 0.069, 0.141, 0.06);
    for (let j = 0; j < 5; j++)
      sinew(
        arm,
        chalk,
        [
          [s * 0.11 + 0.019 * (j - 2), -1, 0.07],
          [s * 0.12 + 0.032 * (j - 2), -1.15, 0.13],
          [s * 0.12 + 0.045 * (j - 2), -1.29 + 0.029 * Math.abs(j - 2), 0.22],
        ],
        [0.016, 0.012, 0.003],
        6,
        5,
      );
    compact(arm);
  }
  compact(coatRig);
  // Keep the eye lights separate so the shutter puzzle is readable.
  head.remove(gaze);
  compact(head);
  head.add(gaze);
  glow(0, 1.4, -0.35, 0x69bbae, 4, 0.45, root);
  return { root, head, gaze, arms };
}
function poseWitness(w, t, i, open) {
  let model = (witness ??= makeWitness());
  let { root, head, gaze, arms } = model;
  root.visible = true;
  root.position.set(w.x, 0.04 + Math.sin(t * 2) * 0.06, w.z);
  root.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
  head.rotation.z = 0.15 * Math.sin(1.7 * t) + [0.22, -0.32, 0.53][i];
  head.rotation.x = 0.14 * Math.cos(t * 2);
  gaze.visible = open;
  arms[0].rotation.x = -0.25 + 0.17 * Math.sin(t);
  arms[1].rotation.x = i === 2 ? -1.42 : -0.71 + Math.sin(t * 1.5) * 0.38;
  arms[1].rotation.z = 0.15 * Math.cos(t);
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
      ? "FOTO SEKARANG"
      : "[ F ] FOTO SEKARANG"
    : dist < 2
      ? "Terlalu dekat · mundur"
      : !aimed
        ? bearing(w) + " Arahkan titik ke saksi"
        : w.rule + (i === 1 ? (open ? " · BUKA" : " · TUTUP") : "");
}
function captureWitness() {
  if (!echoReady) return notify("Bidik saksi sampai garis fokus penuh.", 2);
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
    notify("Negatif lengkap. Kembali ke telepon di ujung barat rel.", 6);
  } else notify(witnesses[i].note, 6);
  saveShift(true);
}
function answerAgain() {
  sheet(
    "02.00 / SALURAN 18",
    "Suaramu di seberang",
    "<p>“Aku tak bisa pulang sebelum ada yang menggantikan aku.”</p><p>Sambungkan rekaman ketiga saksi untuk membuka pilihan baru di gerbang. Suara di telepon akan mengikuti langkahmu.</p>",
    [
      [
        "SAMBUNGKAN",
        () => {
          run.loop = true;
          run.pin = "main";
          resume();
          effect(radioFX);
          fright(6, 0.72);
          saveShift(true);
          notify(
            "Saluran terbuka. Pilih siapa yang menjaga telepon di gerbang.",
            6,
          );
        },
      ],
      ["TUTUP TELEPON", resume],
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
