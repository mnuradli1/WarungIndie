"use strict";
let weaponScene, weaponCamera, gun, muzzle, knife, beacon, chopper, rotor;
const zombies = [],
  guns = [],
  flares = [];
function makeGun(type) {
  let p = group(gun),
    rifle = type !== 1 && type !== 2,
    pump = type === 1;
  const steel = 0x374148,
    black = 0x15191e,
    metal = 0x657079,
    olive = 0x544c39;
  let len = [0.88, 1.02, 0.54, 0.78, 1.27, 0.96][type];
  // Chamfered receiver catches glancing light without another material.
  const profile = new T.Shape(
    [
      [-0.072, -0.072],
      [-0.072, 0.042],
      [-0.047, 0.087],
      [0.047, 0.087],
      [0.072, 0.042],
      [0.072, -0.072],
      [0.056, -0.084],
      [-0.056, -0.084],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  mesh(
    p,
    new T.ExtrudeGeometry(profile, {
      depth: 0.483,
      bevelSegments: 1,
      bevelThickness: 0.004,
      bevelSize: 0.003,
    }),
    black,
    0,
    0,
    -0.504,
  );
  box(p, steel, 0, 0.055, -0.285, 0.126, 0.083, 0.486);
  for (const side of [-1, 1]) {
    box(p, 0x212929, side * 0.072, 0.005, -0.22, 0.009, 0.068, 0.31);
    box(p, 0x788684, side * 0.071, 0.079, -0.285, 0.006, 0.006, 0.422);
    for (let i = 0; i < 3; i++) {
      cyl(p, 0x768280, side * 0.078, 0.019, -0.1 - i * 0.11, 0.017, 0.006, 0.017).rotation.z = PI / 2;
      cyl(p, black, side * 0.082, 0.019, -0.1 - i * 0.11, 0.008, 0.002, 0.008).rotation.z = PI / 2;
    }
  }
  box(p, 0x0f1014, -0.079, -0.003, -0.29, 0.006, 0.047, 0.151);
  box(p, 0x99562e, -0.084, -0.002, -0.234, 0.009, 0.009, 0.035);
  for (let s of [-1, 1]) {
    box(p, metal, s * 0.074, 0.052, -0.27, 0.008, 0.018, 0.433);
    for (let j = 0; j < 7; j++)
      box(p, black, s * 0.078, 0.035, -0.16 - j * 0.025, 0.01, 0.067, 0.015).rotation.x = -0.26;
  }
  if (type === 5) {
    cyl(p, 0x3e4535, 0, -0.097, -0.48, 0.345, 0.37, 0.345).rotation.x = PI / 2;
    for (let i = 0; i < 8; i++) {
      let a = (i * PI) / 4;
      cyl(
        p,
        0x1b2422,
        0.119 * Math.cos(a),
        -0.097 + 0.119 * Math.sin(a),
        -0.48,
        0.085,
        0.39,
        0.085,
      ).rotation.x = PI / 2;
    }
    cyl(p, 0x4b5144, 0, 0.038, -0.784, 0.148, 0.52, 0.148).rotation.x = PI / 2;
    for (let i = 0; i < 3; i++)
      cyl(p, 0xcc9434, 0, 0.038, -0.87 + i * 0.04, 0.162, 0.018, 0.162).rotation.x = PI / 2;
  } else if (type === 3) {
    cyl(p, black, 0, 0.021, -0.685, 0.074, 0.45, 0.074).rotation.x = PI / 2;
    for (let i = 0; i < 7; i++) box(p, 0x284646, 0, 0.021, -0.49 - i * 0.021, 0.12, 0.116, 0.011);
    box(p, 0x1b2425, 0, -0.189, -0.36, 0.077, 0.36, 0.102).rotation.x = -0.14;
    box(p, 0x1d2222, 0, 0.118, -0.26, 0.16, 0.032, 0.08);
    for (let s of [-1, 1]) box(p, metal, s * 0.062, 0.144, -0.26, 0.026, 0.068, 0.079);
    box(p, "!#4cffcf", 0, 0.152, -0.53, 0.014, 0.029, 0.027);
  } else if (rifle || pump) {
    box(p, black, 0, -0.115, -0.31, 0.11, 0.23, 0.15).rotation.x = 0.16;
    box(p, pump ? 0x784533 : olive, 0, 0, -0.603, 0.128, 0.138, 0.244);
    for (let i = 0; i < 9; i++) box(p, black, 0, 0.004, -0.5 - i * 0.026, 0.138, 0.144, 0.012);
    cyl(p, steel, 0, 0.042, -0.738, 0.061, (len - 0.55) * 1.31, 0.061).rotation.x = PI / 2;
    cyl(p, black, 0, 0.042, -len, 0.09, 0.152, 0.09).rotation.x = PI / 2;
    if (pump) cyl(p, steel, 0, -0.041, -0.783, 0.061, 0.3, 0.061).rotation.x = PI / 2;
    box(p, black, 0, 0.04, -0.35, 0.108, 0.17, 0.63);
    for (let i = 0; i < 20; i++) {
      const z = -0.08 - 0.028 * i;
      box(p, 0x353c40, 0, 0.129, z, 0.102, 0.013, 0.015);
      box(p, 0x536062, 0, 0.136, z - 0.002, 0.087, 0.004, 0.012);
    }
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 5; k++)
        box(
          p,
          0x181d20,
          -0.128 + j * 0.012,
          -0.05 - j * 0.029,
          -0.516 - k * 0.042,
          0.036,
          0.026,
          0.029,
        ).rotation.z = 0.26;
    cyl(p, 0x262723, -0.139, -0.131, -0.481, 0.182, 0.066, 0.162).rotation.x = 0.9;
    if (type === 4) {
      for (let s of [-1, 1]) box(p, steel, 0, 0.159, -0.36 + s * 0.17, 0.09, 0.073, 0.06);
      cyl(p, 0x161f24, 0, 0.224, -0.379, 0.163, 0.578, 0.163).rotation.x = PI / 2;
      for (let i = 0; i < 5; i++)
        cyl(p, 0x393d37, 0, 0.224, -0.096 - i * 0.022, 0.184, 0.012, 0.184).rotation.x = PI / 2;
      cyl(p, 0x183c41, 0, 0.224, -0.085, 0.142, 0.011, 0.142).rotation.x = PI / 2;
      cyl(p, metal, 0, 0.308, -0.36, 0.077, 0.072, 0.077);
      for (let i = 0; i < 6; i++)
        cyl(p, black, 0, 0.042, -1.14 - i * 0.03, 0.084, 0.019, 0.084).rotation.x = PI / 2;
    } else {
      // Recessed sight mount, rear fasteners and worn steel on exposed rail edges.
      for(let side of [-1,1]){
       box(p,0x8a9891,.049*side,.134,-.253,.002,.005,.36);
       box(p,0x677373,.039*side,.104,-.043,.022,.032,.013);
       cyl(p,0x21272a,.039*side,.104,-.034,.015,.009,.015).rotation.x=PI/2;
       box(p,0x121816,.039*side,.104,-.027,.012,.002,.002).rotation.z=side*.49;
       box(p,0x303a3d,.056*side,.105,-.245,.007,.038,.177);
       for(let i=0;i<6;i++)box(p,0x131817,.06*side,.104,-.195-i*.019,.004,.025,.006).rotation.x=.24;
      }
      const ring = new T.TorusGeometry(0.052, 0.009, 6, 20);
      mesh(p, ring, 0x222b31, 0, 0.194, -0.45);
      mesh(p, ring, 0x4a5152, 0, 0.194, -0.443, 0.96, 0.96, 0.6);
      box(p, black, 0, 0.141, -0.45, 0.112, 0.03, 0.076);
      for (let s of [-1, 1]) {
        cyl(p, 0x293031, s * 0.062, 0.174, -0.45, 0.041, 0.028, 0.041).rotation.z = PI / 2;
        box(p, 0x1f2222, s * 0.045, 0.156, -0.45, 0.019, 0.064, 0.044).rotation.z = -0.26 * s;
        box(p, "!#8ed8b1", s * 0.046, 0.179, -0.425, 0.006, 0.006, 0.004);
      }
      box(p, black, 0, 0.143, -0.747, 0.013, 0.079, 0.031);
      box(p, "!#ff754c", 0, 0.184, -0.729, 0.007, 0.013, 0.009);
    }
    ball(p, 0x24211c, -0.076, -0.084, -0.571, 0.175, 0.195, 0.223);
    for (let i = 0; i < 4; i++)
      ball(p, 0x443b31, -0.089, -0.023, -0.517 - 0.043 * i, 0.074, 0.14, 0.056);
    let sleeve = ball(p, 0x343f38, -0.25, -0.275, -0.379, 0.217, 0.232, 0.66);
    sleeve.rotation.set(0.68, -0.72, 0);
  } else {
    box(p, black, 0, 0.114, -0.44, 0.03, 0.05, 0.04);
    box(p, "!#89ffc2", 0, 0.14, -0.419, 0.012, 0.012, 0.009);
    for (let s of [-1, 1]) box(p, metal, 0.045 * s, 0.111, -0.12, 0.027, 0.031, 0.034);
  }
  box(p, black, 0, -0.166, -0.118, 0.105, 0.29, 0.15).rotation.x = 0.27;
  ball(p, 0x302922, 0.032, -0.18, -0.096, 0.212, 0.195, 0.25);
  ball(p, 0x292e2f, 0.118, -0.28, 0.022, 0.254, 0.266, 0.49).rotation.x = 0.63;
  box(p, 0x16181b, 0, 0.005, -0.013, 0.125, 0.111, 0.032);
  for (let s of [-1, 1]) box(p, metal, s * 0.04, 0.025, 0.006, 0.008, 0.008, 0.009);
  for (let i = 0; i < 4; i++) {
    let x = (i % 2 ? 1 : -1) * 0.047,
      y = i < 2 ? 0.06 : -0.031;
    cyl(p, metal, x, y, 0.004, 0.016, 0.01, 0.016).rotation.x = PI / 2;
    box(p, black, x, y, 0.011, 0.011, 0.003, 0.003).rotation.z = 0.62;
  }
  box(p, 0x111517, 0, 0.026, 0.013, 0.053, 0.026, 0.009);
  for (let i = 0; i < 5; i++) box(p, 0x9a936c, i * 0.008 - 0.016, 0.027, 0.018, 0.004, 0.012, 0.002);
  if(rifle && type!==5){
    for(let i=0;i<8;i++){
      box(p,0x95a3a6,-.037+i*.0105,.092,-.033,.006,.006,.007);
    }
    cyl(p,0x20282e,-.079,.023,-.14,.044,.038,.044).rotation.z=PI/2;
    cyl(p,0x879396,-.10,.023,-.14,.029,.004,.029).rotation.z=PI/2;
    box(p,0x25282a,-.104,.023,-.14,.006,.006,.022).rotation.x=.8;
    box(p,0xd4b579,-.089,-.004,-.115,.006,.008,.011);
  }
  batch(p);
  for (let part of p.children)
    if (part.material === litBatch) {
      let a = part.geometry.attributes.position,
        uv = [];
      for (let i = 0; i < a.count; i++)
        uv.push(a.getX(i) * 3.83 + a.getZ(i) * 0.24, a.getZ(i) * 2 + a.getY(i) * 1.8);
      part.geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      part.material = weaponMetal;
    }
  guns.push(p);
  let f = sprite(gun, glowMap, 0, 0.045, -len - 0.115, 0.86, 0.86, 0xffae3a);
  f.visible = false;
  flares.push(f);
}
// Beveled silhouettes are built once and baked into a single textured draw per weapon.
function makeBlade(i) {
  const m = group(knife),
    steel = 0x7d8992,
    edge = 0xe2eded,
    brass = 0xb0834a;
  function forge(points, depth, color, z = 0) {
    let shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    let geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.004,
      bevelSize: 0.002,
      bevelSegments: 1,
    });
    mesh(m, geo, color, 0, 0, z - depth / 2);
  }
  if (i >= 3) {
    const staff = i === 6,
      crow = i === 5;
    cyl(
      m,
      staff ? 0xa48a48 : crow ? 0x922e1c : 0x563226,
      0,
      staff ? 0.07 : -0.122,
      0,
      0.063,
      staff ? 1.43 : 0.336,
      0.069,
    );
    if (i === 3) {
      forge(
        [
          [-0.037, 0],
          [-0.082, 0.33],
          [-0.07, 0.496],
          [0.076, 0.566],
          [0.032, 0.054],
        ],
        0.037,
        steel,
      );
      forge(
        [
          [-0.037, 0.016],
          [-0.082, 0.33],
          [-0.07, 0.496],
          [0.076, 0.566],
          [-0.048, 0.488],
          [-0.055, 0.33],
        ],
        0.041,
        edge,
      );
    } else if (i === 4) {
      const crescent = [];
      for (let j = 0; j <= 18; j++) {
        let a = (PI * j) / 18;
        crescent.push([-0.135 + 0.231 * Math.sin(a), 0.287 - 0.274 * Math.cos(a)]);
      }
      for (let j = 18; j >= 0; j--) {
        let a = (PI * j) / 18;
        crescent.push([-0.135 + 0.153 * Math.sin(a), 0.287 - 0.274 * Math.cos(a)]);
      }
      forge(crescent, 0.032, edge);
      forge(
        [
          [-0.031, 0],
          [-0.018, 0.25],
          [0.059, 0.209],
          [0.027, 0.01],
        ],
        0.034,
        steel,
      );
    } else if (crow) {
      forge(
        [
          [-0.026, 0],
          [-0.028, 0.47],
          [-0.059, 0.5],
          [-0.16, 0.425],
          [-0.119, 0.515],
          [-0.05, 0.56],
          [0.026, 0.513],
          [0.028, 0],
        ],
        0.058,
        0xa03222,
      );
      forge(
        [
          [-0.159, 0.425],
          [-0.119, 0.515],
          [-0.074, 0.501],
        ],
        0.061,
        steel,
      );
    } else {
      forge(
        [
          [-0.031, 0.772],
          [0.032, 0.932],
          [0.031, 0.77],
        ],
        0.043,
        0xdac384,
      );
      for (let j = 0; j < 5; j++) cyl(m, 0x5c5727, 0, 0.083 + j * 0.158, 0, 0.072, 0.017, 0.074);
    }
    for (let j = 0; j < 5; j++) cyl(m, j === 0 ? brass : 0x242226, 0, j * 0.014, 0, 0.084, 0.012, 0.084);
  } else if (i === 2) {
    cyl(m, 0x864329, 0, 0.065, 0, 0.067, 0.81, 0.059);
    for (let j = 0; j < 4; j++) cyl(m, 0x281817, 0, 0.2 + j * 0.026, 0, 0.072, 0.015, 0.068);
    forge(
      [
        [-0.186, 0.52],
        [-0.052, 0.488],
        [0.057, 0.49],
        [0.204, 0.389],
        [0.083, 0.397],
        [0.036, 0.36],
        [-0.071, 0.357],
        [-0.18, 0.304],
      ],
      0.069,
      0xba2a1e,
    );
    forge(
      [
        [-0.182, 0.52],
        [-0.223, 0.531],
        [-0.235, 0.452],
        [-0.232, 0.367],
        [-0.205, 0.285],
        [-0.175, 0.303],
        [-0.189, 0.382],
        [-0.19, 0.448],
      ],
      0.049,
      edge,
    );
    box(m, 0x53241a, 0, 0.42, 0, 0.081, 0.166, 0.088);
    for (let y of [0.377, 0.451]) cyl(m, steel, 0, y, 0.045, 0.025, 0.009, 0.025).rotation.x = PI / 2;
    forge(
      [
        [-0.171, 0.485],
        [-0.058, 0.463],
        [-0.058, 0.449],
        [-0.17, 0.466],
      ],
      0.004,
      0xedbe75,
      0.038,
    );
  } else {
    const h = i ? 0.79 : 0.41;
    forge(
      [
        [-0.044, 0.001],
        [0.038, 0.001],
        [0.038, 0.72 * h],
        [0.055, 0.9 * h],
        [0.043, h],
        [-0.019, 0.868 * h],
        [-0.045, 0.71 * h],
      ],
      0.023,
      steel,
    );
    forge(
      [
        [-0.042, 0.045],
        [-0.021, 0.066],
        [-0.02, 0.71 * h],
        [-0.006, 0.855 * h],
        [0.043, h],
        [-0.02, 0.868 * h],
        [-0.045, 0.71 * h],
      ],
      0.002,
      edge,
      0.013,
    );
    forge(
      [
        [0.005, 0.048],
        [0.021, 0.048],
        [0.021, 0.7 * h],
        [0.027, 0.84 * h],
        [0.006, 0.741 * h],
      ],
      0.002,
      0x36424a,
      0.013,
    );
    if (!i)
      for (let j = 0; j < 8; j++)
        box(m, 0x1f292e, 0.034, 0.07 + j * 0.017, 0, 0.015, 0.006, 0.03).rotation.z = -0.3;
    else
      for (let j = 0; j < 3; j++)
        box(m, brass, 0.014, 0.092 + j * 0.026, 0.019, 0.009, 0.009, 0.004).rotation.z = 0.77;
    cyl(m, 0x272025, 0, -0.145, 0, 0.068, 0.29, 0.07);
    box(m, i ? brass : 0x303538, 0, 0, 0, i ? 0.263 : 0.174, 0.028, 0.075);
    box(m, i ? 0x412726 : 0x161c1e, 0, -0.02, 0, 0.13, 0.014, 0.081);
    if (i) for (let s of [-1, 1]) ball(m, brass, s * 0.127, 0.003, 0, 0.042, 0.047, 0.085);
    cyl(m, i ? brass : steel, 0, 0.017, 0, 0.093, 0.022, 0.05);
  }
  for (let j = 0; j < 10; j++)
    cyl(m, j % 2 ? 0x362c27 : 0x141517, 0, -0.28 + j * 0.026, 0, 0.077, 0.024, 0.077).rotation.z = 0.14;
  // Leather cuff, individual bent fingers and thumb.
  ball(m, 0x242420, 0.048, -0.132, 0.015, 0.144, 0.203, 0.15);
  for (let j = 0; j < 4; j++) {
    const y = -0.06 - 0.043 * j;
    ball(m, 0x403933, -0.004, y, 0.041, 0.126, 0.054, 0.075).rotation.z = 0.08;
    ball(m, 0x211e1f, -0.047, y, -0.003, 0.053, 0.047, 0.098);
  }
  ball(m, 0x5b4d3f, 0.044, -0.093, 0.082, 0.069, 0.145, 0.06).rotation.z = -0.74;
  cyl(m, 0x14171a, 0.061, -0.238, 0.029, 0.182, 0.073, 0.165);
  ball(m, 0x343533, 0.106, -0.365, 0.082, 0.219, 0.344, 0.21).rotation.z = 0.32;
  batch(m);
  let part = m.children[0],
    pos = part.geometry.attributes.position,
    uv = [];
  for (let k = 0; k < pos.count; k++) uv.push(pos.getX(k) * 4 + pos.getZ(k), pos.getY(k) * 2);
  part.geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  part.material = weaponMetal;
}
let weaponMetal;
function makeModels() {
  let wear = texture(256, 256, (c) => {
    c.fillStyle = "#d6d8da";
    c.fillRect(0, 0, 256, 256);
    grit(c, 256, 256, 6700);
    for (let i = 0; i < 760; i++) {
      c.fillStyle = i % 6 ? "#10121620" : "#ffffff83";
      c.fillRect(random() * 256, random() * 256, 0.6, random() * 35);
    }
  });
  wear.wrapS = wear.wrapT = T.RepeatWrapping;
  weaponMetal = new T.MeshPhongMaterial({
    map: wear,
    bumpMap: wear,
    bumpScale: 0.004,
    vertexColors: true,
    shininess: 23,
    specular: 0x484545,
  });
  polishSteel();
  createSkin();
  for (let i = 0; i < 11; i++) zombies.push([infected(i), infected(i, 1), infected(i, 2)]);
  weaponScene = new T.Scene();
  weaponCamera = new T.PerspectiveCamera(60, 1, 0.01, 5);
  weaponScene.add(new T.HemisphereLight(0xcee6f4, 0xbb9272, 1.9));
  let light = new T.DirectionalLight(0xffe7bd, 1.7);
  light.position.set(-1, 3, 1);
  weaponScene.add(light);
  const rim = new T.DirectionalLight(0x95c8d6, 1.12);
  rim.position.set(1, 2, -2);
  weaponScene.add(rim);
  muzzle = new T.PointLight(0xff8a26, 0, 1.65);
  weaponScene.add(muzzle);
  gun = group(weaponScene);
  for (let i = 0; i < 6; i++) makeGun(i);
  buildRewards();
  knife = group(weaponScene);
  for (let i = 0; i < 3; i++) makeBlade(i);
  supplyModel = new T.Group();
  box(supplyModel, 0x385741, 0, 0.33, 0, 1.13, 0.64, 0.77);
  for (let a of [-1, 1]) box(supplyModel, 0x161f21, a * 0.4, 0.34, 0, 0.082, 0.69, 0.81);
  for (let i = 0; i < 2; i++)
    box(supplyModel, "!#86ffd0", 0, 0.35, 0, i ? 0.33 : 0.09, i ? 0.09 : 0.33, 0.795);
  box(supplyModel, "!#78ffc4", 0, 0.69, 0, 1.12, 0.045, 0.78);
  batch(supplyModel);
  sprite(supplyModel, glowMap, 0, 0.84, 0, 2, 2, 0x1cd987);
  beacon = group(scene);
  cyl(beacon, 0x212e31, 0, 0.69, 0, 0.89, 1.36, 0.89);
  cyl(beacon, "!#ffc331", 0, 1.43, 0, 0.7, 0.27, 0.7);
  cyl(beacon, 0x424646, 0, 2, 0, 0.086, 3.62, 0.086);
  let ring = new T.Mesh(new T.RingGeometry(7.88, 8, 74), mat("!#f9bf51"));
  ring.rotation.x = -PI / 2;
  ring.position.y = 0.041;
  beacon.add(ring);
  sprite(beacon, glowMap, 0, 1.79, 0, 4, 4, 0xffaa1b);
  sprite(beacon, glowMap, 0, 6, 0, 1.8, 22, 0xffc927);
  buildAmbulance();
  chopper = group(scene);
  ball(chopper, 0x38433c, 0, 0, 0, 3.4, 3.3, 6.2);
  ball(chopper, 0x0b1921, 0, 0.27, 1.42, 3.23, 2.58, 4.14);
  box(chopper, 0x333c35, 0, 0.4, -4.8, 0.76, 0.8, 6);
  box(chopper, 0x414b43, 0, 1, -7, 0.39, 2.4, 1);
  for (let s of [-1, 1]) {
    box(chopper, 0x181a1b, s * 1.3, -1.75, 0, 0.17, 0.18, 5);
    box(chopper, 0x242623, s * 1.3, -1.1, 0, 0.16, 1.34, 0.19);
  }
  box(chopper, "!#f43616", 0, 2.26, -7, 0.28, 0.25, 0.26);
  rotor = group(chopper, 0, 1.9, 0);
  box(rotor, 0x101315, 0, 0, 0, 13, 0.077, 0.35);
  box(rotor, 0x101315, 0, 0, 0, 0.35, 0.077, 13);
}
function animateWeapon(g, t) {
  let aiming = g.zoom,
    fire = g.kick,
    sl = Math.sin((g.slash * PI) / blades[g.edge].delay),
    load = isBlade(g.slot) ? 0 : g.reload ? Math.sin((PI * g.reload) / g.loadDuration) : 0;
  let offset = Math.min(1, camera.aspect * 1.37);
  const narrow = Math.max(0, 1 - camera.aspect);
  gun.scale.setScalar(1 - 0.43 * narrow);
  gun.visible = !((g.slot === 4 || equippedMod("scope")) && aiming > 0.76);
  $("scope").hidden = gun.visible;
  gun.position.set(
    (0.247 - aiming * 0.247) * offset + Math.sin(g.bob) * 0.012 * (1 - aiming),
    -0.294 +
      aiming * (g.slot === 2 ? 0.123 : g.slot === 3 ? 0.102 : g.slot === 5 ? 0.112 : 0.077) -
      Math.abs(Math.cos(g.bob)) * 0.015 * (1 - aiming) -
      load * 0.32 -
      sl * 0.42,
    -0.436 + fire * 0.066 - load * 0.064,
  );
  gun.rotation.set(0.04 + fire * 0.14 + load * 0.47, 0.102 * (1 - aiming), -0.02 + load * 0.87);
  guns.forEach((m, i) => {
    m.visible = i === g.slot;
    flares[i].visible = i === g.slot && fire > 0.59 && !opt.calm;
  });
  rewardModels.forEach((m, i) => (m.visible = g.slot === i + 9));
  drawArc();
  knife.visible = isBlade(g.slot) || g.slash > 0;
  if (knife.visible) {
    const i = g.slash ? g.edge : g.slot - 6;
    knife.children.forEach((m, j) => (m.visible = j === (!i && kit().tool ? kit().tool + 2 : i)));
    let w = blades[i],
      phase = g.slash ? 1 - g.slash / w.delay : 0,
      block = Math.min(1, g.guard * 10);
    // Contact uses the same timestamp as damage. Carry each swing past its target.
    const time = phase * w.delay,
      wind = smooth01(time / (w.wind * 0.61)),
      contact = smooth01((time - w.wind * 0.54) / (w.wind * 0.46)),
      follow = smooth01((time - w.wind) / (0.24 * w.delay)),
      returning = smooth01((phase - 0.62) / 0.38);
    const prepare = wind * (1 - contact),
      cut = contact * (1 - returning),
      exit = follow * (1 - returning);
    const dir = i === 1 && g.reverse ? -1 : 1;
    let swing = 0,
      x = 0.364 + (i === 2 ? 0.044 - 0.103 * narrow : 0) - 0.12 * block;
    let y = -0.281 + (i === 2 ? 0.092 * narrow : 0) + Math.sin(g.bob) * 0.012 + 0.14 * block,
      z = -0.65,
      pitch = -[0.54, 0.88, 0.51][i];
    if (i === 0) {
      x += 0.061 * prepare - 0.264 * cut;
      y += 0.14 * cut - 0.042 * exit;
      z += 0.069 * prepare - 0.18 * cut;
      pitch -= 0.72 * cut;
      swing = -0.21 * prepare + 0.26 * cut;
    } else if (i === 1) {
      x += dir * 0.079 * prepare - 0.32 * cut - 0.266 * exit * dir;
      y += 0.125 * prepare + 0.155 * cut - 0.18 * exit;
      z += 0.065 * prepare - 0.086 * cut;
      swing = dir * (-1.03 * prepare + 0.39 * cut + 1.18 * exit);
      pitch += 0.21 * prepare - 0.34 * cut;
    } else {
      x += 0.076 * prepare - 0.305 * cut - 0.11 * exit;
      y += 0.23 * prepare + 0.139 * cut - 0.306 * exit;
      z += 0.122 * prepare - 0.133 * cut;
      pitch += 0.82 * prepare - 0.65 * cut - 0.44 * exit;
      swing = -0.58 * prepare + 0.27 * cut + 0.14 * exit;
    }
    knife.scale.setScalar((1 - 0.37 * narrow) * (i === 2 ? 0.74 : 1));
    knife.position.set(
      x * offset,
      y * (1 - 0.18 * narrow) - (!isBlade(g.slot) ? 0.52 * (1 - sl) : 0),
      z,
    );
    knife.rotation.set(
      pitch + 0.38 * block + Math.sin(t * 1.5) * 0.026,
      -0.33 + 0.31 * cut,
      0.25 + swing + 1.02 * block + Math.sin(g.bob) * 0.026,
      "ZXY",
    );
  }
  animateMechanism(g, t, load);
  const inspection = opt.calm ? 0 : Math.sin((PI * g.examine) / 1.65);
  const held = knife.visible ? knife : gun;
  if(!opt.calm && !inspection){
    const relax=(1-aiming)*(1-load)*(1-Math.abs(sl));
    const inertia=(g.sway||0)*relax, run=(g.running||0)*relax;
    held.position.x+=inertia*.049-run*.038;
    held.position.y+=.029*(g.tilt||0)*relax-run*.046;
    held.rotation.y+=run*.31-inertia*.083;
    held.rotation.z-=run*.24+inertia*.087;
    held.rotation.x-=run*.094;
  }
  held.position.y += inspection * 0.117 + (opt.calm ? 0 : Math.sin(t * 2.13) * 0.004);
  held.position.x -= 0.18 * inspection;
  held.rotation.y -= inspection * 0.87;
  held.rotation.z += inspection * 0.31;
  for (const p of gun.children) {
    const key = p.userData.attachment;
    if (!key) continue;
    p.visible = equippedMod(key);
    if (key === "silencer") p.position.z = -[1.095, 1.24, 0.76, 1, 1.49][g.slot] || 0;
    if (key === "scope") p.position.z = -0.49;
    if (key === "mag") p.position.y = -load * 0.2;
  }
  muzzle.position.copy(gun.position);
  muzzle.position.z -= 0.56;
  muzzle.intensity = opt.calm || g.slot >= 6 || g.slash ? 0 : fire * 1.55;
  flash.intensity = opt.calm || g.slot >= 6 || g.slash ? 0 : fire * 36;
  rotor.rotation.y = t * 26;
  const pickup = g.runMode === "extraction" && g.trial?.pack === 3;
  chopper.visible = pickup || !!points[g.stage].exit;
  if (pickup)
    chopper.position.set(
      g.trial.post.x,
      7.4 + Math.max(0, 8 - g.trial.hold) * 1.9 + Math.sin(t * 2) * 0.19,
      g.trial.post.z - 3,
    );
  else chopper.position.set(0, 4.68 + Math.sin(t * 2) * 0.19, -40);
  chopper.rotation.y = 0.53;
}

let ambulance, ambulanceGlow;
function medicalVan(m, damaged) {
  const body = 0xcdd4cb,
    glass = 0x10202a;
  // Forged corners and a raked windscreen instead of stacked cubes.
  function shell(w,h,d,y,z,r){
    const shape=new T.Shape();
    shape.moveTo(-w/2+r,0); shape.lineTo(w/2-r,0);
    shape.quadraticCurveTo(w/2,0,w/2,r); shape.lineTo(w/2,h-r);
    shape.quadraticCurveTo(w/2,h,w/2-r,h); shape.lineTo(-w/2+r,h);
    shape.quadraticCurveTo(-w/2,h,-w/2,h-r); shape.lineTo(-w/2,r);
    shape.quadraticCurveTo(-w/2,0,-w/2+r,0);
    mesh(m,new T.ExtrudeGeometry(shape,{depth:d-.08,bevelThickness:.04,bevelSize:.035,bevelSegments:2,curveSegments:3}),body,0,y,z-d*.5+.04);
  }
  shell(2.10,1.09,5.70,.333,0,.105);
  shell(2.09,1.48,3.91,1.16,-.91,.173);
  const windshield=new T.BoxGeometry(2.09,.84,1.29);
  const pos=windshield.attributes.position;
  for(let i=0;i<pos.count;i++) if(pos.getZ(i)>0)pos.setZ(i,pos.getZ(i)-pos.getY(i)*.74);
  windshield.computeVertexNormals();
  mesh(m,windshield,glass,0,1.83,1.55);
  shell(2.07,.095,1.18,2.23,1.38,.045);
  box(m, 0x191d20, 0, 0.51, 2.86, 2.2, 0.24, 0.18);
  for (let j = 0; j < 4; j++) box(m, 0x172024, 0, 0.76 + j * 0.092, 2.86, 0.95, 0.052, 0.04);
  for (let s of [-1, 1]) {
    for (let z of [-1.82, 1.85]) {
      cyl(m, 0x111215, s * 1.04, 0.43, z, 0.9, 0.32, 0.9).rotation.z = PI / 2;
      cyl(m, 0x898c88, s * 1.215, 0.43, z, 0.52, 0.05, 0.52).rotation.z = PI / 2;
    }
    box(m, 0xad231d, s * 1.086, 1.19, 0, 0.022, 0.31, 5.6);
    box(m, 0x191d20, s * 1.21, 1.8, 1.9, 0.21, 0.31, 0.17);
    box(m, "!#ffe1ba", s * 0.8, 0.96, 2.89, 0.46, 0.26, 0.03);
    box(m, "!#d82217", s * 0.61, 2.38, 1.72, 0.58, 0.16, 0.29);
    for (let k = 0; k < 2; k++)
      box(m, 0xbd2c18, s * 1.083, 1.99, -1.46, 0.023, k ? 0.21 : 0.77, k ? 0.77 : 0.21);
  }
  detailVan(m, damaged);
}
function buildAmbulance() {
  const m = (ambulance = group(scene));
  medicalVan(m, false);
  batch(m);
  flat(m, shadow, 0, 0.035, 0, 4, 8);
  ambulanceGlow = sprite(m, glowMap, 0, 2.51, 1.89, 5, 3, 0xff2014);
  for (let s of [-1, 1]) sprite(m, glowMap, s * 0.8, 0.96, 2.94, 3.1, 2.3, 0xffdbab);
  m.visible = false;
}
function rescue() {
  const m = ambulance;
  m.visible = g.convoy && g.stage === 10 && g.zone;
  if (!m.visible) return;
  m.position.set(-3.5, 0, -49.8 - 31 * Math.pow(Math.max(0, 1 - g.progress / 14), 1.45));
  ambulanceGlow.material.opacity = opt.calm ? 0.45 : 0.55 + 0.42 * Math.sin(elapsed * 10);
  for (let e of enemies) if (!e.dead && inVan(e.x, e.z, 0.28)) strike(e, 500, false);
}
function inVan(x, z, r) {
  return (
    ambulance?.visible && Math.abs(x + 3.5) < 1.1 + r && Math.abs(z - ambulance.position.z) < 2.92 + r
  );
}

// Shared moving parts use the weapon camera. Spent brass follows a ballistic arc.
let rifleBolt, spareMag, shellBatch;
function setupMechanism() {
  rifleBolt = group(gun);
  box(rifleBolt, 0x0d1215, 0, 0, 0, 0.106, 0.007, 0.121);
  box(rifleBolt, 0x3d474d, -0.063, 0, 0.048, 0.049, 0.026, 0.041);
  cyl(rifleBolt, 0x25282b, -0.106, 0, 0.048, 0.031, 0.064, 0.031).rotation.z = PI / 2;
  for (let n = 0; n < 3; n++)
    cyl(rifleBolt, 0x62686b, -0.128 + n * 0.012, 0, 0.048, 0.034, 0.005, 0.034).rotation.z = PI / 2;
  batch(rifleBolt);
  spareMag = group(weaponScene);
  box(spareMag, 0x282d2c, 0, 0.03, 0, 0.086, 0.266, 0.124);
  for (const s of [-1, 1]) {
    cyl(spareMag, 0xe6ae65, s * 0.013, 0.154, 0, 0.024, 0.115, 0.024).rotation.x = PI / 2;
    cyl(spareMag, 0x7c4b25, s * 0.013, 0.154, -0.066, 0.022, 0.025, 0.004).rotation.x = PI / 2;
    for (let j = 0; j < 3; j++)
      box(spareMag, 0x4b5354, s * 0.043, 0.026, -0.033 + j * 0.033, 0.007, 0.218, 0.014);
  }
  ball(spareMag, 0x322e29, -0.04, -0.05, -0.02, 0.14, 0.148, 0.18);
  for (let j = 0; j < 4; j++)
    ball(spareMag, 0x51473c, 0, 0.01 - j * 0.034, 0.049, 0.124, 0.044, 0.068).rotation.z = 0.23;
  ball(spareMag, 0x283136, -0.094, -0.189, 0.044, 0.134, 0.27, 0.19).rotation.z = -0.34;
  batch(spareMag);
  shellBatch = new T.InstancedMesh(
    cylG,
    new T.MeshPhongMaterial({ color: 0xb8833c, shininess: 53, specular: 0xefda94 }),
    6,
  );
  shellBatch.count = 0;
  shellBatch.frustumCulled = false;
  weaponScene.add(shellBatch);
}
function animateMechanism(g, t, load) {
  const gunType = g.slot,
    reload = g.reload ? 1 - g.reload / g.loadDuration : 0;
  const slide = Math.sin(PI * clamp((reload - 0.72) * 5, 0, 1));
  rifleBolt.visible = gunType === 0 || gunType === 1 || gunType === 4;
  rifleBolt.position.set(0, 0.139, -0.255 + 0.113 * slide + 0.089 * g.kick * g.kick);
  spareMag.visible = reload > 0.14 && reload < 0.79 && [0, 2, 3, 4].includes(gunType);
  if (spareMag.visible) {
    const q = (reload - 0.14) / 0.65,
      lift = Math.sin(PI * q);
    spareMag.position.set(-0.19 - 0.15 * lift + 0.28 * q, -0.76 + 0.56 * lift, -0.58 - 0.12 * q);
    spareMag.rotation.set(-0.62 + 0.88 * q, 0.72 - 0.53 * q, 0.49 - 0.52 * q);
  }
  if (!opt.calm && load) {
    gun.rotation.y -= 0.67 * load;
    gun.position.y += 0.24 * load;
    gun.rotation.z -= 0.21 * slide;
    gun.position.z -= slide * 0.04;
  }
  shellBatch.count = 0;
  for (let i = g.casings.length - 1; i >= 0; i--) {
    const a = g.casings[i],
      s = t - a.t;
    if (s > 0.56) {
      g.casings.splice(i, 1);
      continue;
    }
    if (opt.calm || s < 0.019) continue;
    fuelInstance(
      shellBatch,
      0.19 * (1 - g.zoom) + s * 0.78,
      -0.16 + 1.12 * s - 4.86 * s * s,
      -0.65 + 0.87 * s,
      0.018,
      0.049,
      0.018,
      s * 23,
      a.spin + s * 18,
      s * 29,
    );
  }
  shellBatch.visible = !!shellBatch.count;
  if (shellBatch.visible) shellBatch.instanceMatrix.needsUpdate = true;
}
