"use strict";
function sedanCabin(p, col, burnt) {
  const glass = burnt ? 0x121719 : 0x13272d;
  // Unequal upper and lower contours keep the rear slope shorter than the windshield.
  const shell = new T.BoxGeometry(1, 1, 1),
    pos = shell.attributes.position;
  for (let j = 0; j < pos.count; j++) {
    const top = pos.getY(j) > 0;
    pos.setXYZ(
      j,
      pos.getX(j) * (top ? 1.49 : 1.86),
      top ? 1.696 : 1.165,
      pos.getZ(j) > 0 ? (top ? 0.68 : 1.37) : top ? -1.07 : -1.63,
    );
  }
  shell.computeVertexNormals();
  mesh(p, shell, glass, 0, 0, 0);
  box(p, burnt ? 0x353237 : col, 0, 1.71, -0.2, 1.57, 0.07, 1.79);
  const pane = card(p, 11, 0, 1.44, 1.034, 1.57, 0.835);
  pane.rotation.x = -0.916;
  card(p, 7, -0.22, 1.448, 1.047, 0.74, 0.66).rotation.x = -0.916;
  for (const s of [-1, 1]) {
    const post = box(p, col, s * 0.835, 1.43, 1.025, 0.075, 0.88, 0.085);
    post.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(-s * 0.18, 0.53, -0.69).normalize());
    const rear = box(p, col, s * 0.836, 1.43, -1.35, 0.081, 0.81, 0.13);
    rear.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(-s * 0.18, 0.53, 0.56).normalize());
    box(p, 0x16181c, s * 0.84, 1.43, -0.19, 0.06, 0.6, 0.145).rotation.z = s * 0.33;
    box(p, 0x889191, s * 0.945, 1.174, -0.13, 0.045, 0.04, 2.93);
    box(p, 0x161c21, s * 1.023, 1.215, 0.945, 0.25, 0.13, 0.21);
    box(p, 0x1d2326, s * 0.969, 0.75, -0.18, 0.012, 0.84, 0.018);
    for (let n of [-0.95, 0.01]) box(p, 0x636866, s * 0.984, 1.04, n, 0.043, 0.04, 0.21);
  }
  if (burnt) box(p, 0x3f3e3b, 0, 1.41, 1.86, 1.78, 0.064, 1.05).rotation.x = -0.51;
}
function carTrim(p, w, d, bus, burnt) {
  const f = d * 0.5;
  for (const s of [-1, 1]) {
    card(p, 8, 0, !bus && s < 0 ? .811 : .516, s * (f + .072), .48, .149, s < 0 ? PI : 0);
    box(p, 0x181d21, s * w * 0.502, 0.56, 0, 0.043, 0.105, d * 0.97);
    box(p, 0x1e2529, s * w * 0.34, 0.858, f + 0.01, 0.527, 0.294, 0.022);
    box(p, "!#ff962c", s * (w * 0.34 + 0.22), 0.834, f + 0.054, 0.061, 0.181, 0.04);
    if (bus) {
      box(p, "!#f3aa3d", s * w * 0.502, 0.765, 0, 0.026, 0.091, d * 0.95);
      box(p, 0x182226, s * 1.53, 2.16, 4.61, 0.21, 0.45, 0.16);
      for (let z of [-2.79, 2.68]) {
        box(p, 0x19252b, s * 1.42, 1.41, z, 0.064, 2.28, 1.26);
        box(p, 0x809193, s * 1.46, 1.4, z, 0.02, 2.28, 0.033);
      }
    }
  }
  box(p, 0x181c21, 0, 0.852, f + 0.014, w * 0.367, 0.342, 0.031);
  for (let j = 0; j < 4; j++) box(p, 0x727c7a, 0, 0.739 + j * 0.072, f + 0.04, w * 0.35, 0.023, 0.021);
  if (bus) {
    card(p, 11, 0, 1.94, 4.685, 2.43, 1.42);
    card(p, 7, 0.56, 1.83, 4.71, 1.1, 1.05);
    card(p, 14, 0, 0.801, -5.05, 2.79, 0.28, PI);
    box(p, 0x737777, 0, 3.19, -1.35, 1.89, 0.324, 3.66);
  }
  card(p, 6, w * 0.509, 0.91, burnt ? -1 : 0.6, 1.68, 0.64, PI / 2);
}
function detailVan(m, damaged) {
  card(m, 9, 0, 1.283, 2.869, 1.87, 0.29);
  const windowFrame=group(m,0,1.83,2.206);
  windowFrame.rotation.x=-.637;
  card(windowFrame,11,0,0,0,1.97,.963);
  for(const s of [-1,1]){
    box(windowFrame,0xa9baba,s*1.026,0,0,.09,1.061,.098);
    box(windowFrame,0x11171c,s*.49,-.312,.047,.816,.023,.028).rotation.z=.14;
    box(windowFrame,0x22282d,s*.49+.138,-.416,.041,.375,.029,.03).rotation.z=-.54;
    box(m,0x292e31,1.126*s,1.714,1.89,.266,.044,.054);
    box(m,0x354349,s*1.089,.487,0,.049,.116,2.66);
    box(m,0x778682,s*1.12,.431,.239,.104,.035,2.12);
    box(m,0x4e5255,s*1.085,1.55,.59,.021,1.844,.027);
    box(m,0x30383a,s*1.089,1.607,-.62,.029,.046,2.22);
    box(m,0x9ba7a5,s*1.111,1.61,-.62,.017,.024,2.225);
    box(m,0x924338,s*1.089,2.297,-.924,.028,.061,3.74);
    for(let i=0;i<3;i++){
      box(m,"!#ffb047",s*1.092,2.487,-2.54+i*1.61,.035,.066,.14);
      box(m,0x3a4043,s*1.095,1.78+i*.079,-2.39,.031,.039,.569);
    }
    for(let i=0;i<8;i++){
      const a=(i-3.5)*.39;
      const r=.489;
      for(const z of [-1.82,1.85]){
        box(m,0x282d32,s*1.102,.43+r*Math.cos(a),z+r*Math.sin(a),.104,.078,.206).rotation.x=a;
      }
    }
    box(m,0x252934,s*.81,.951,2.854,.522,.32,.045);
    box(m,"!#ffa943",s*.994,.752,2.868,.093,.048,.033);
    box(m,0x252930,s*.78,.518,2.954,.412,.125,.02);
    box(m,0xb6bdba,s*.78,.519,2.969,.296,.064,.018);
    box(m,0xb2c1bd,s*.651,2.68,-1.052,.069,.121,3.293);
    for(let i=0;i<6;i++)box(m,"!#ff3922",s*(.384+.091*i),2.387,1.869,.044,.096,.012);
  }
  for(let i=0;i<6;i++)box(m,0x445258,0,2.76,-1.384+i*.147,.98,.061,.065);
  box(m,0x79827d,0,2.694,-1.012,1.158,.104,1.101);
  for(let i=0;i<13;i++)box(m,0x788284,(i-6)*.067,.903,2.892,.009,.312,.018);
  card(m, 8, 0, 0.53, 2.967, 0.55, 0.149);
  for (let s of [-1, 1]) {

    box(m, 0x27333a, s * 1.091, 1.31, 0.918, 0.033, 1.76, 0.042);
    box(m, 0x11222b, s * 1.09, 1.043, 1.225, 0.047, 0.052, 0.251);
    box(m, 0x1e2327, s * 0.543, 1.91, -2.89, 0.89, 0.814, 0.105);
    box(m, 0x991e1b, s * 0.59, 1.08, -2.879, 0.933, 0.19, 0.092);
    box(m, 0x9ca3a4, s * 0.82, 0.804, -2.881, 0.1, 0.319, 0.115);
    box(m, 0x121a1b, s * 0.23, 1.35, -2.886, 0.126, 0.064, 0.064);
    box(m, "!#bf120c", s * 0.943, 0.886, -2.912, 0.145, 0.354, 0.075);
    box(m, 0x1c2531, s * 0.61, 2.306, 1.72, 0.65, 0.074, 0.321);
    wardWindow(m,s,damaged);
    card(m, 9, s * 1.101, 2.44, -1.22, 1.94, 0.27, (s * PI) / 2);
    card(m, 14, s * 1.1, 0.738, -0.37, 2.17, 0.176, (s * PI) / 2);
  }
  for (let s of [-1, 1])
    for (let a of [-1, 1]) {
      const wx = s * 1.248,
        wz = a > 0 ? 1.85 : -1.82;
      cyl(m, 0x292f33, wx, 0.43, wz, 0.35, 0.026, 0.35).rotation.z = PI / 2;
      cyl(m, 0x81847c, wx + s * 0.023, 0.43, wz, 0.173, 0.041, 0.173).rotation.z = PI / 2;
      for (let j = 0; j < 6; j++)
        box(
          m,
          0x9a998d,
          wx + s * 0.018,
          0.43 + Math.cos((j * PI) / 3) * 0.178,
          wz + Math.sin((j * PI) / 3) * 0.178,
          0.018,
          0.143,
          0.034,
        ).rotation.x = (j * PI) / 3;
    }
  if (damaged) {
    card(windowFrame,7,.24,.03,.015,1.29,.86);
    card(windowFrame,6,-.55,-.269,.02,.77,.49);
    card(m, 6, 1.118, 1.31, -0.602, 2.26, 1.37, PI / 2);
    card(m, 6, -0.39, 1.65, -2.961, 1.41, 1.56, PI);
    box(m, 0x242b2e, 0, 2.37, 1.73, 0.58, 0.164, 0.28);
    groundArt(m, 13, 0.92, 0.044, 2.69, 1.43, 2.57, -0.4);
  }
}
// A passenger has a hand against the glass, visible from the street.
function wardPrint(m,s){
  const skin="!#372920", x=s*1.144;
  ball(m,skin,x,1.877,.234,.017,.168,.129);
  box(m,skin,x,1.702,.256,.018,.222,.093).rotation.x=-.17;
  for(let i=-2;i<=2;i++){
    const length=i===2?.084:.157-.015*Math.abs(i);
    const finger=box(m,skin,x,i===2?1.922:1.941+length*.372,.234+i*.047,.016,length,.024);
    finger.rotation.x=i===2?.83:i*.206;
  }
}
function wardWindow(m,s,damaged){
  if(!damaged)wardPrint(m,s);
  box(m,0x213033,s*1.087,1.932,-.089,.05,.774,1.66);
  box(m,damaged?0x172122:"!#897656",s*1.113,1.941,-.089,.013,.667,1.551);
  for(let k=0;k<6;k++){
    const h=1.686+k*.099;
    box(m,damaged?0x354246:"!#635947",s*1.123,h,-.089,.012,.018,1.55);
    box(m,0x545a51,s*1.136,h+.009,-.614,.013,.094,.489);
  }
  box(m,0x8f9386,s*1.147,1.921,-.361,.032,.664,.036);
  box(m,0x182125,s*1.101,1.491,.603,.034,.079,.298);
  box(m,0xa2aaa4,s*1.123,1.503,.604,.027,.034,.196);
}
function aftermath() {
  const root = group(scene);
  zones.push({ root, x: -4, z: 136, r: 2 });
  const van = group(root, -4.67, 0, 135.39);
  medicalVan(van, true);
  van.rotation.y = 0.17;
  solid(-4.67, 135.39, 2.72, 5.86, 2.68);
  flat(van, shadow, 0, 0.042, 0, 4.6, 9.6);
  flat(van, lamps.pool, 0, 0.046, 3.1, 4.9, 6.1);
  batch(root);
  const glow = sprite(scene, glowMap, -3.75, 2.43, 137.02, 3.9, 2.79, 0xff2911);
  strobes.push(glow);
  halos.push(sprite(scene, glowMap, -3.36, 1, 138.13, 2.68, 2.16, 0xffc888));
}

// Static victims are scenery. They never enter the living enemy list, use a rig or block a route.
const remains = [];
const simpleRound = new T.SphereGeometry(0.5, 7, 5);
function fallenAdult(p, kind, pose) {
  const skin = kind === 2 ? 0x936951 : 0xae836c,
    coat = [0xb54b25, 0x406479, 0x9a9180][kind],
    jeans = kind ? 0x2e353d : 0x283334;
  const rubber = 0x191a20,
    scuff = 0x454442;
  const round = (c, ...args) => mesh(p, simpleRound, c, ...args);
  function limb(a, b, r1, r2, col, depth = 1) {
    const dir = b.clone().sub(a),
      length = dir.length(),
      m = a.clone().lerp(b, 0.5);
    const geo = new T.CylinderGeometry(r2, r1, length + 0.016, 7);
    const part = mesh(p, geo, col, m.x, m.y, m.z, 1, 1, depth);
    part.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.normalize());
    return part;
  }
  // Long axis points from the head (-z) toward the feet (+z).
  const waist = new V(0, 0.134, 0.01),
    hips = new V(0.015, 0.134, 0.136),
    neck = new V(-0.02, 0.148, -0.53);
  limb(hips, waist, 0.175, 0.154, jeans, 0.81);
  limb(waist, new V(-0.025, 0.15, -0.433), 0.151, 0.212, coat, 0.68);
  round(coat, -0.029, 0.146, -0.414, 0.465, 0.243, 0.209);
  limb(waist, new V(0, 0.137, -0.023), 0.157, 0.157, rubber, 0.81);
  limb(neck, new V(-0.032, 0.13, -0.65), 0.071, 0.068, skin);
  const head = group(p, -0.045, 0.134, -0.688);
  head.rotation.z = pose === 1 ? -1.09 : 0.95;
  head.rotation.y = pose === 1 ? -0.29 : 0.2;
  mesh(head, simpleRound, skin, 0, 0, 0, 0.194, 0.222, 0.268);
  mesh(head, simpleRound, 0x1a1819, 0, 0.054, -0.032, 0.215, 0.165, 0.236);
  mesh(head, simpleRound, skin, 0, -0.109, 0.024, 0.038, 0.04, 0.056);
  mesh(head, simpleRound, 0x5e4238, 0, -0.099, 0.068, 0.055, 0.009, 0.009);
  for (const side of [-1, 1]) {
    mesh(head, simpleRound, skin, 0.094 * side, -0.004, 0, 0.041, 0.059, 0.061);
    box(head, 0x39241e, side * 0.045, -0.096, -0.009, 0.038, 0.008, 0.008);
    const s = side * (pose === 1 ? -1 : 1);
    const joint = new V(s * 0.093, 0.144, 0.1),
      knee = new V(s * (s > 0 ? 0.224 : 0.132), 0.091, s < 0 ? 0.55 : 0.506);
    const ankle = new V(s * (s > 0 ? 0.41 : pose === 2 ? 0.06 : 0.09), 0.088, s > 0 ? 0.873 : 0.998);
    limb(joint, knee, 0.099, 0.074, jeans);
    limb(knee, ankle, 0.076, 0.057, jeans);
    round(jeans, knee.x, knee.y, knee.z, 0.15, 0.158, 0.15);
    if (!kind)
      limb(knee.clone().lerp(ankle, 0.62), knee.clone().lerp(ankle, 0.7), 0.072, 0.07, 0xb3b688);
    const foot = group(p, ankle.x, ankle.y, ankle.z);
    foot.rotation.y = s * (s === 1 ? 0.96 : -0.35);
    mesh(foot, simpleRound, rubber, 0.03 * s, 0, 0.034, 0.154, 0.152, 0.25);
    box(foot, scuff, 0.036 * s, 0.002, 0.13, 0.123, 0.121, 0.046);
    const shoulder = new V(s * 0.195 - 0.024, 0.141, -0.391);
    const elbow = new V(s < 0 ? -0.442 : 0.394, 0.074, s < 0 ? -0.197 : -0.566);
    const wrist =
      s < 0
        ? new V(-0.348, 0.048, 0.051)
        : pose === 2
          ? new V(0.613, 0.052, -0.408)
          : new V(0.283, 0.051, -0.831);
    limb(shoulder, elbow, 0.083, 0.06, coat);
    round(coat, elbow.x, elbow.y, elbow.z, 0.133, 0.12, 0.131);
    limb(elbow, wrist, 0.061, 0.037, kind ? skin : coat);
    if (!kind)
      limb(
        shoulder.clone().lerp(elbow, 0.57),
        shoulder.clone().lerp(elbow, 0.71),
        0.076,
        0.072,
        0xd9da9d,
      );
    const hand = group(p, wrist.x, wrist.y, wrist.z);
    hand.rotation.y = Math.atan2(wrist.x - elbow.x, wrist.z - elbow.z);
    mesh(hand, simpleRound, skin, 0, -0.007, 0.043, 0.084, 0.048, 0.134);
    for (let i = 0; i < 4; i++)
      box(
        hand,
        skin,
        (i - 1.5) * 0.018,
        -0.022,
        0.116,
        0.016,
        0.019,
        0.065 - Math.abs(i - 1) * 0.009,
      ).rotation.y = (i - 1.4) * 0.085;
    box(hand, skin, 0.046, -0.014, 0.06, 0.021, 0.022, 0.074).rotation.y = 0.59;
  }
  if (!kind) {
    for (let s of [-1, 1])
      box(p, 0xd4d987, s * 0.112 - 0.02, 0.252, -0.328, 0.055, 0.022, 0.212).rotation.x = -0.16;
    box(p, 0xc9ceae, -0.018, 0.256, -0.181, 0.335, 0.024, 0.058);
    box(p, 0x463c30, -0.107, 0.277, -0.351, 0.082, 0.042, 0.158);
    box(p, 0x151d22, -0.107, 0.296, -0.467, 0.012, 0.013, 0.122);
  } else {
    box(p, 0x272f30, 0.008, 0.271, -0.295, 0.048, 0.032, 0.457).rotation.y = 0.67;
    round(0x582322, -0.098, 0.271, -0.39, 0.134, 0.022, 0.147);
  }
  flat(p, shadow, 0, 0.013, 0.11, 1.37, 3.36);
  flat(p, shadow, 0, 0.011, -0.4, 1.45, 1.15);
  groundArt(p, 13, -0.04, 0.022, -0.56, 1.33, 1.49, 0.28);
  groundArt(p, 6, 0.142, 0.025, -0.61, 1.58, 1.33, -0.63);
}
function casualtyScene(x, y, z, rotation, kind, pose, props) {
  const root = group(scene, x, y, z);
  root.rotation.y = rotation;
  fallenAdult(root, kind, pose);
  if (props === "medic") {
    const bag = group(root, -1.09, 0.02, -0.49);
    bag.rotation.y = -0.77;
    box(bag, 0x742d1b, 0, 0.12, 0, 0.46, 0.24, 0.31);
    for (const s of [-1, 1]) box(bag, 0x251d18, 0.156 * s, 0.125, 0, 0.03, 0.264, 0.322);
    for (const w of [0.145, 0.042]) box(bag, 0xdccfaf, 0, 0.245, 0, w, 0.012, 0.0059 / w);
    for (let i = 0; i < 3; i++)
      groundArt(root, 12, -0.81 - i * 0.24, 0.031, 0.31 - 0.17 * i, 0.51, 0.52, i * 1.88);
    for (let j = 0; j < 6; j++)
      groundArt(root, 6, -0.03 + j * 0.22, 0.027, -1.35 - j * 0.315, 0.51, 0.44, 0.38 * j);
  } else if (props === "bag") {
    const bag = group(root, 0.71, 0.012, 0.12);
    bag.rotation.y = 0.95;
    box(bag, 0x6d4331, 0, 0.111, 0, 0.44, 0.21, 0.61);
    for (let i = -2; i <= 2; i++) box(bag, 0x392d24, i * 0.073, 0.221, 0, 0.013, 0.015, 0.507);
    for (let a of [-1, 1]) box(bag, 0x7e7e70, a * 0.116, 0.11, -0.45, 0.023, 0.035, 0.32);
    box(bag, 0x1a2022, 0, 0.11, -0.612, 0.28, 0.057, 0.061);
    groundArt(root, 12, 0.66, 0.023, -0.61, 0.91, 0.86, -0.38);
  }
  batch(root);
  freezeScenery(root);
  remains.push(root);
}
function lastMoments() {
  casualtyScene(-1.12, 0.011, 136.57, 1.13, 0, 0, "medic");
  casualtyScene(5.12, 0.013, 115.36, -0.4, 1, 1, "bag");
  casualtyScene(-3.04, 0.012, 88.4, 2.15, 2, 2);
  casualtyScene(16.1, deckHeight + 0.014, 132.42, -0.52, 1, 1, "bag");
  casualtyScene(-10.3, 0.012, 78.4, 0.83, 0, 0);
  casualtyScene(95.4, 0.171, 68.7, 2.71, 0, 1, "medic");
  casualtyScene(117.7, 0.014, 15.6, 0.68, 2, 2, "bag");
  casualtyScene(121.75, 0.014, -9.45, -0.48, 1, 0);
  casualtyScene(157.4, 0.012, -67.5, -0.28, 2, 2, "bag");
  casualtyScene(213.41, 0.012, -124, 2.5, 0, 0);
  casualtyScene(2.74, 0.013, -201.35, -1.7, 1, 1);
  casualtyScene(-156.73, 0.013, -145.8, 0.53, 1, 1);
  casualtyScene(-75.07, 0.013, -69.8, 1.14, 2, 0, "bag");
  casualtyScene(-85.23, 0.013, -75.7, -1.29, 0, 2);
  casualtyScene(-52.8, 0.014, -5.7, -0.54, 1, 1);
  casualtyScene(3.1, 0.013, 23.21, 1.98, 0, 2, "medic");
  casualtyScene(4.5, 0.014, -34.5, 2.44, 2, 1, "bag");
}

// Chamfered sheet metal with dark rocker panels, rolled shoulders and a lower bonnet.
function vehicleShell(p, col, w, d, bus, burnt) {
  const hw = w / 2,
    hd = d / 2;
  const outline = [
    [-hw + 0.18, -hd],
    [hw - 0.18, -hd],
    [hw, -hd + 0.17],
    [hw, hd - 0.17],
    [hw - 0.18, hd],
    [-hw + 0.18, hd],
    [-hw, hd - 0.17],
    [-hw, -hd + 0.17],
  ];
  const vertices = [],
    indices = [],
    shade = [];
  for (const [height, factor, exposure] of [
    [0.285, 0.955, 0.29],
    [0.59, 1, 0.61],
    [0.954, 1, 0.93],
    [1.175, 0.972, 0.66],
  ]) {
    for (const [x, z] of outline) {
      const y = !bus && z > 0 ? height - Math.max(0, height - 0.96) * 0.64 : height;
      vertices.push(x * factor, y, z);
      const c = exposure * (burnt ? 0.41 : 1);
      shade.push(c, c, c);
    }
  }
  for (let n = 0; n < 24; n++) {
    const next = n % 8 === 7 ? n - 7 : n + 1;
    indices.push(n, n + 8, next, next, n + 8, next + 8);
  }
  for (let i = 1; i < 7; i++) indices.push(24, 25 + i, 24 + i);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(shade, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  mesh(p, geo, col, 0, 0, 0);
  if (!bus) {
    for (const s of [-1, 1]) {
      box(p, 0x444642, s * 0.64, 1.121, 1.78, 0.016, 0.019, 1.03).rotation.x = 0.058;
      box(p, 0x282e35, s * 0.963, 0.844, 1.04, 0.017, 0.575, 0.023);
      box(p, 0x2b3234, s * 0.963, 0.826, -1.102, 0.018, 0.61, 0.021);
      box(p, 0x181d22, s * 0.964, 0.776, 0.26, 0.026, 0.045, 2.1);
    }
    box(p, col, 0, 1.12, 0.03, 1.81, 0.102, 2.71);
  }
}
function wheelFace(p, x, z, s) {
  const ring = mesh(p, hubDisk, 0x272930, x, 0.4, z, 0.31, 0.31, 1);
  ring.rotation.y = (s * PI) / 2;
  for (let j = 0; j < 3; j++) {
    const spoke = mesh(p, planeG, 0x97938c, x + s * 0.005, 0.4, z, 0.04, 0.33);
    spoke.rotation.order = "YXZ";
    spoke.rotation.y = (s * PI) / 2;
    spoke.rotation.z = (j * PI) / 3;
  }
}
const hubDisk = new T.CircleGeometry(0.5, 10);
