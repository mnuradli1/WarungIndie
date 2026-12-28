"use strict";
const T = THREE,
  PI = Math.PI,
  V = T.Vector3,
  group = (parent, x = 0, y = 0, z = 0) => {
    let g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
const boxG = new T.BoxGeometry(),
  ballG = new T.SphereGeometry(0.5, 10, 8),
  planeG = new T.PlaneGeometry(),
  cylG = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 7 : 10),
  coneG = new T.ConeGeometry(0.5, 1, 8);
const mats = new Map();
function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c))
    mats.set(
      c,
      typeof c === "string" && c[0] === "!"
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshLambertMaterial({ color: c }),
    );
  return mats.get(c);
}
function mesh(parent, geometry, color, x, y, z, w = 1, h = 1, d = 1) {
  const m = new T.Mesh(geometry, mat(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const box = (p, ...args) => mesh(p, boxG, ...args),
  ball = (p, ...args) => mesh(p, ballG, ...args),
  cyl = (p, ...args) => mesh(p, cylG, ...args),
  flat = (p, ...args) => {
    let m = mesh(p, planeG, ...args);
    m.rotation.x = -PI / 2;
    return m;
  };
let seed = 317;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const pick = (a) => a[Math.floor(random() * a.length)];
function texture(w, h, fn, options) {
  let canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  fn(canvas.getContext("2d", options), w, h);
  let t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = mobile ? 1 : 4;
  return t;
}
function grit(c, w, h, count) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = random() < 0.5 ? "#ffffff19" : "#00000045";
    c.fillRect(random() * w, random() * h, random() * 5, random() * 4);
  }
}
function radial(color, opacity = 0.7, add = false) {
  const map = texture(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.2, "#ffffff88");
    g.addColorStop(0.6, "#ffffff28");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  return new T.MeshBasicMaterial({
    map,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: add ? T.AdditiveBlending : T.NormalBlending,
  });
}
// Merge static geometry by surface and bake per-vertex colors to keep draw calls low.
const basicBatch = new T.MeshBasicMaterial({ vertexColors: true }),
  litBatch = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function batch(root) {
  root.updateMatrixWorld(true);
  const groups = new Map(),
    inv = root.matrixWorld.clone().invert(),
    matrix = new T.Matrix4(),
    norm = new T.Matrix3(),
    v = new V();
  // Count first, so each GPU buffer needs only one allocation, even on a dense block.
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const m = obj.material,
      key = m.map ? m : m.isMeshBasicMaterial ? basicBatch : litBatch;
    if (!groups.has(key)) groups.set(key, { parts: [], vertices: 0, indices: 0 });
    const g = groups.get(key),
      count = obj.geometry.attributes.position.count;
    g.parts.push(obj);
    g.vertices += count;
    g.indices += obj.geometry.index?.count ?? count;
  });
  const baked = [];
  for (const [key, { parts, vertices, indices }] of groups) {
    const geo = new T.BufferGeometry();
    const buffer = (name, size) => {
      const a = new Float32Array(vertices * size);
      geo.setAttribute(name, new T.BufferAttribute(a, size));
      return a;
    };
    const pos = buffer("position", 3),
      normals = !key.isMeshBasicMaterial && buffer("normal", 3),
      colors = key.vertexColors && buffer("color", 3),
      uv = key.map && buffer("uv", 2),
      ix = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    let base = 0,
      cursor = 0,
      previousTank,
      panel;
    for (const obj of parts) {
      const { attributes: a, index } = obj.geometry,
        count = a.position.count,
        tint = a.color,
        color = obj.material.color,
        tank = obj.parent.userData.tank;
      if (tank && colors) {
        if (tank !== previousTank) {
          panel = { attr: geo.attributes.color, offset: base * 3 };
          tank.panels.push(panel);
        }
        panel.end = (base + count) * 3;
      }
      previousTank = tank;
      matrix.multiplyMatrices(inv, obj.matrixWorld);
      if (normals) norm.getNormalMatrix(matrix);
      for (let i = 0; i < count; i++) {
        const j = (base + i) * 3;
        v.fromBufferAttribute(a.position, i).applyMatrix4(matrix).toArray(pos, j);
        if (normals) v.fromBufferAttribute(a.normal, i).applyNormalMatrix(norm).toArray(normals, j);
        if (colors) {
          colors[j] = tint ? color.r * tint.getX(i) : color.r;
          colors[j + 1] = tint ? color.g * tint.getY(i) : color.g;
          colors[j + 2] = tint ? color.b * tint.getZ(i) : color.b;
        }
        if (uv) {
          const tile=obj.userData.facade;
          const u=a.uv.getX(i),v=a.uv.getY(i);
          uv[(base+i)*2]=tile?tile.offset+u*(a.normal.getX(i)?tile.side:tile.width):u;
          uv[(base+i)*2+1]=tile?v*tile.height:v;
        }
      }
      const length = index?.count ?? count;
      for (let i = 0; i < length; i++) ix[cursor++] = base + (index ? index.getX(i) : i);
      base += count;
    }
    geo.setIndex(new T.BufferAttribute(ix, 1));
    baked.push(new T.Mesh(geo, key));
  }
  root.clear();
  for (const child of baked) root.add(child);
  return root;
}
const walls = [],
  chunks = [],
  lamps = [],
  blazes = [],
  depots = [],
  points = locations;
let scene,
  camera,
  renderer,
  sky,
  ambient,
  torch,
  flash,
  worldRoot,
  rainMesh,
  glowMap,
  shadow,
  supplyModel;
function solid(x, z, w, d, h) {
  walls.push({ l: x - w / 2, r: x + w / 2, t: z - d / 2, b: z + d / 2, h });
}
function facade(type) {
  return officeGlass(type);
}
let signage = {};
function sign(parent, text, x, y, z, width, height, bg = "#832e22", fg = "#fff1cb") {
  let k = text + bg;
  if (!signage[k]) {
    signage[k] = printedTile((c) => {
      c.scale(1, 128 / 112);
      c.fillStyle = bg;
      c.fillRect(0, 0, 512, 112);
      c.strokeStyle = fg;
      c.lineWidth = 3;
      c.strokeRect(5, 5, 502, 102);
      c.fillStyle = fg;
      c.font = "bold 69px Arial";
      c.textAlign = "center";
      c.fillText(text, 256, 80, 468);
      grit(c, 512, 112, 1600);
    });
  }
  return mesh(parent, signage[k], printMat, x, y, z, width, height);
}
function palm(root, x, z) {
  roadsidePalm(root, x, z);
}
function lamp(root, x, z, s) {
  cyl(root, 0x243034, x, 3.35, z, 0.13, 6.7, 0.13);
  box(root, 0x263035, x + s * 0.86, 6.65, z, 1.82, 0.12, 0.12);
  box(root, "!#ffd898", x + s * 1.8, 6.56, z, 0.95, 0.12, 0.37);
  lamps.push({ x: x + s * 1.8, z, y: 6.5 });
  flat(root, lamps.pool, x + s * 2, 0.022, z, 12, 12);
}
function vehicle(root, x, z, bus, turn, fire) {
  let p = group(root, x, 0, z);
  p.rotation.y = turn ? PI / 2 : 0;
  let w = bus ? 2.8 : 1.93,
    d = bus ? 10 : 4.7,
    col = bus ? 0x3678a7 : pick([0xad4737, 0x416471, 0xd0d3c5, 0x3e4752, 0x968a6b]);
  solid(x, z, turn ? d : w, turn ? w : d, bus ? 3.2 : 1.65);
  if (!fire) mountTank(p, walls.at(-1), x, z, turn, bus);
  flat(p, shadow, 0, 0.014, 0, w * 2.5, d * 1.9);
  vehicleShell(p, col, w, d, bus, fire);
  if (bus) {
    box(p, 0x10202a, 0, 2, -0.13, w * 0.91, 1.8, d * 0.96);
    box(p, col, 0, 2.99, -0.13, w * 0.94, 0.14, d * 0.98);
  } else sedanCabin(p, col, fire);
  carTrim(p, w, d, bus, fire);
  rearWindow(p,w,d,bus);
  const scrape = Math.floor(Math.abs(x + z * 1.7)) % 4;
  for (const sign of [-1, 1]) {
    card(p, 16, sign * (w * 0.5 + 0.001), 0.769, 0.24 + 0.063 * scrape,
      bus ? 3.83 : 2.08, 0.44, sign * PI / 2);
    if (!bus) {
      // Angle the side glass inward to follow the roof and A/B pillars.
      const m = card(p, scrape === 0 && sign === 1 ? 7 : 20, sign * 0.846, 1.43, 0.254, 0.762, 0.498);
      m.rotation.set(-0.335, sign * PI / 2, 0, "YXZ");
    } else {
      for (const offset of [-1.12, 0.88])
        card(p, 20, sign * 1.286, 2.131, offset, 1.86, 1.08, sign * PI / 2);
    }
  }
  for (let a of [-1, 1]) {
    for (let b of [-1, 1]) {
      let wheel = cyl(p, 0x101114, a * w * 0.47, 0.4, b * d * 0.33, 0.82, w * 0.14, 0.82);
      wheel.rotation.z = PI / 2;
      cyl(p, 0x697577, a * w * 0.54, 0.4, b * d * 0.33, 0.42, 0.04, 0.42).rotation.z = PI / 2;
      wheelFace(p, a * (w * 0.54 + 0.022), b * d * 0.33, a);
      box(p, b > 0 ? "!#ffe5a8" : "!#f3351f", a * w * 0.34, 0.84, b * d * 0.501, 0.39, 0.18, 0.04);
    }
    box(p, 0x202426, 0, 0.41, a * d * 0.5, w, 0.19, 0.12);
    if (bus)
      for (let j = 0; j < 8; j++) box(p, col, a * w * 0.46, 2, (j - 3.5) * 1.3 - 0.11, 0.07, 1.8, 0.13);
    if (bus) box(p, 0xcfe3e5, a * w * 0.5, 1.21, 0, 0.02, 0.24, d * 0.98);
  }
  if (bus) sign(p, "ROUTE 1  •  KOTA", 0, 2.56, d * 0.473, 2.32, 0.51, "#0d1518", "#ffb353");
  if (fire) {
    const offset = bus ? 3.77 : 1.83;
    blazes.push({ x: x + (turn ? offset : 0), y: bus ? 2.93 : 1.56, z: z + (turn ? 0 : offset) });
    flat(p, blazes.pool, 0, 0.033, 0, 11, 11);
  }
}
function monasFlame(p){
  cyl(p,0xb19458,0,57.73,0,2.36,.52,2.36);
  for(let i=0;i<3;i++){
    const a=i*PI*2/3;
    for(let j=0;j<6;j++){
      const t=j/6, angle=a+t*2.3, r=.54*(1-t);
      const tongue=mesh(p,new T.CylinderGeometry(.72*(1-t-1/6),.72*(1-t),.81,6),
        ["!#ffb72d","!#ffdf72","!#e98824"][i],
        r*Math.cos(angle)+.33*Math.sin(6*t),58.21+j*.71,r*Math.sin(angle));
      tongue.rotation.z=-.35*Math.cos(t*6);
    }
  }
}
function monas(p) {
  solid(0, 0, 15, 15, 6);
  // The cawan flares above recessed museum doors, lit only along the cornice.
  box(p,0x727b75,0,.63,0,15,1.26,15);
  box(p,0x253333,0,3,0,11.9,3.54,11.9);
  mesh(p,new T.CylinderGeometry(13.43,8.77,2.51,4),0xc3bfa8,0,5.84,0).rotation.y=PI/4;
  box(p,0xdad1b4,0,7.21,0,19.2,.29,19.2);
  box(p,0x6d756c,0,7.43,0,18.54,.17,18.54);
  box(p,0x8f9281,0,7.72,0,5.6,.48,5.6);
  for(let i=0;i<4;i++){
    const face=group(p);
    face.rotation.y=i*PI/2;
    for(let k=-3;k<=3;k++){
      const x=k*1.94;
      box(face,0xb4b29f,x,2.94,6.12,.36,3.53,.43);
      box(face,0x686958,x,4.53,6.12,.56,.22,.57);
      if(k<3)box(face,k===-2||k===1?"!#ffbe6c":0x585841,x+.97,4.1,5.973,1.39,.16,.047);
    }
    box(face,0x414848,0,7.81,9.24,18.59,.06,.064);
    for(let k=-6;k<=6;k++)box(face,0x414848,k*1.54,7.64,9.24,.044,.37,.044);
    for(let s of [-1,1]){
      box(face,"!#ffd386",s*6.42,7.245,9.61,5.89,.078,.039);
      box(face,0x444840,s*4.1,7.64,3.86,.57,.27,.54);
      box(face,"!#ffbf5c",s*4.1,7.81,3.86,.43,.13,.31);
    }
  }
  mesh(p, new T.CylinderGeometry(1.52, 2.85, 48, 4), 0xeeeece, 0, 31, 0).rotation.y = PI / 4;
  mesh(p,new T.CylinderGeometry(4.98,2.21,1.98,4),0xd4cebb,0,54.88,0).rotation.y=PI/4;
  box(p,0x272d31,0,56.51,0,6.26,1.31,6.26);
  for(let s of [-1,1])for(let j=-3;j<=3;j++){
    const glass=(j+s)%3?"!#d49852":0x535652;
    box(p,glass,j*.837,56.57,s*3.14,.63,.51,.05);
    box(p,glass,s*3.14,56.57,j*.837,.05,.51,.63);
  }
  box(p,0xebe6d0,0,57.28,0,7.31,.29,7.31);
  monasFlame(p);
  for (let x of [-23, 23]) for (let z of [-28, -14, 0, 14, 28]) palm(p, x, z);
}
// These meshes only change visibility. Commit their world matrices once.
function freezeScenery(root) {
  root.updateMatrixWorld(true);
  root.updateMatrixWorld = staticWorld;
}
function staticWorld() {}
function makeCity() {
  worldRoot = group(scene);
  shadow = radial(0x000000, 0.98);
  lamps.pool = radial(0xff9935, 0.34, true);
  blazes.pool = radial(0xff450d, 0.66, true);
  cityArt();
  buildCards();
  printSheet();
  let asphalt = cityTiles[3];
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping;
  asphalt.repeat.set(86, 86);
  cityAsphalt = new T.MeshPhongMaterial({
    map: asphalt,
    color: 0xb6c4d1,
    bumpMap: asphalt,
    bumpScale: 0.008,
    shininess: 54,
    specular: 0x435a6c,
  });
  flat(worldRoot, cityAsphalt, 0, 0, 0, 540, 540);
  const fac = [0, 1, 2].map(facade);
  cityFacades = fac;
  let roads = group(worldRoot);
  // Paint lane dashes in one repeating strip per lane instead of several thousand quads.
  const dashMap = texture(8, 64, (c) => {
    c.fillStyle = "#b2b0a0";
    c.fillRect(0, 14, 8, 36);
  });
  function lanes(count) {
    const map = dashMap.clone();
    map.wrapT = T.RepeatWrapping;
    map.repeat.y = count;
    map.needsUpdate = true;
    return new T.MeshLambertMaterial({ map, alphaTest: 0.32 });
  }
  const long = lanes(51),
    short = lanes(22);
  const monument = group(scene);
  monas(monument);
  batch(monument);
  zones.push({ root: monument, x: 0, z: 0, r: 42 });
  for (let i = -6; i <= 6; i++) {
    let a = i * 40;
    for (const s of [-1, 1])
      for (const m of i ? [0] : [-145, 145]) {
        const len = i ? 510 : 220,
          ink = i ? long : short;
        flat(roads, ink, a + s * 0.11, 0.011, m, 0.095, len);
        flat(roads, ink, m, 0.012, a + s * 0.11, 0.095, len).rotation.z = PI / 2;
      }
    for (let s of [-1, 1]) {
      box(roads, fac[0], a, 17, s * 254, 40, 34, 6);
      box(roads, fac[1], s * 254, 16, a, 6, 32, 40);
    }
  }
  for (let s of [-1, 1]) {
    solid(0, s * 254, 520, 6, 34);
    solid(s * 254, 0, 6, 520, 34);
  }
  // Pedestrian crossings, Jakarta street signs and drooping power lines
  for (let [x, z, name] of [
    [0, 121, "↑   Bundaran HI"],
    [0, 66, "Gambir   →"],
    [120, -14, "←   Harmoni"],
    [-80, -65, "Monas   →"],
    [0, 39, "↑   Monas"],
  ]) {
    for (let i = -6; i <= 6; i++) box(roads, 0xb4b4a9, x + i, 0.012, z, 0.49, 0.01, 3.1);
    cyl(roads, 0x667377, x - 6, 3.6, z, 0.19, 7.2, 0.19);
    box(roads, 0x536265, x - 3, 7, z, 6, 0.12, 0.15);
    // Backplate, channel rails and clamps remain visible on the return trip.
    box(roads, 0x424e4f, x - 2.6, 6.5, z + 0.047, 5.76, 1.6, 0.08);
    for (const side of [-1, 1]) {
      box(roads, 0x6d7c7a, x - 2.6, 6.5 + side * 0.46, z - 0.051, 5.54, 0.095, 0.121);
      box(roads, 0x313b3d, x - 2.6 + side * 1.92, 6.55, z - 0.14, 0.071, 1.39, 0.109);
      box(roads, 0x8a928c, x - 6, 6.513 + side * 0.49, z, 0.244, 0.116, 0.26);
    }
    box(roads, 0x3f4b4b, x - 6, 0.317, z, 0.346, 0.63, 0.349);
    box(roads, 0x4a5556, x - 5.31, 6.28, z, 0.085, 1.98, 0.084).rotation.z = -0.78;
    sign(roads, name, x - 2.6, 6.5, z + 0.1, 5.7, 1.54, "#106447", "#effff0");
  }
  batch(roads);
  for (let i = -6; i < 6; i++)
    for (let j = -6; j < 6; j++) {
      let x = i * 40 + 20,
        z = j * 40 + 20;
      if (Math.abs(x) < 30 && Math.abs(z) < 30) continue;
      let root = group(worldRoot),
        w = pick([20, 23, 25]),
        h = pick([11, 15, 21, 30, 46, 57]);
      const site = buildingPlan(i, j, x, z);
      if (site) {
        w = 24;
        furnishedBlock(root, site);
      } else {
        w = 24;
        buildShop(root, x, z);
      }
      box(root, 0x707574, x, 0.08, z, 27, 0.16, 27);

      const streetSeed = seed;
      const deck=roofPlan(i,j),stop=cityStops.find(b=>b.x===x&&b.z===z)?.key;
      const type=blockDesign(x,z,h,stop);
      frontage(root,x,z,type,deck);
      curbDetails(root, x, z, lot(x, z),type);
      streetFront(root, buildings.at(-1));
      streetEscape(root, buildings.at(-1), i, j, h);
      seed = streetSeed;
      if(!deck){
        const ledge=cityProfile(root,x,z,h,fac,type);
        crown(root,x,z,ledge,h,type);
        boardingHouse(root,x,z,h);
      }
      for (let s of [-1, 1]) {
        // Keep the seeded street decoration sequence independent of the shop models.
        if (!site) for (let n = 0; n < 4; n++) random();
        for (let k = 0; k < 13; k++) {
          let c = k % 2 ? 0x161c20 : 0xacae9e;
          flat(root, c, x + k * 2 - 12, 0.201, z + s * 13.5, 2, 0.22);
          mesh(root, planeG, c, x + k * 2 - 12, 0.1, z + s * 13.61, 2, 0.2).rotation.y =
            s === 1 ? 0 : PI;
          flat(root, c, x + s * 13.5, 0.201, z + k * 2 - 12, 0.22, 2);
          mesh(root, planeG, c, x + s * 13.61, 0.1, z + k * 2 - 12, 2, 0.2).rotation.y = (s * PI) / 2;
        }
        if (random() < 0.6) palm(root, x + s * 12.8, z + 12.8);
        lamp(root, x + s * 13.5, z + s * 8, -s);
      }
      if (i % 2 === 0) {
        for (let n = 0; n < 3; n++) {
          let wire = [];
          for (let k = 0; k <= 8; k++)
            wire.push(
              new V(x - 13.5 + n * 0.23, 6.3 - 0.85 * Math.sin((PI * k) / 8) + n * 0.12, z - 8 + k * 5),
            );
          mesh(
            root,
            new T.TubeGeometry(new T.CatmullRomCurve3(wire), 12, 0.026, 3, false),
            0x090c10,
            0,
            0,
            0,
          );
        }
      }
      cyl(root, 0x666d69, x - 13, 3, z - 11, 0.05, 6, 0.05);
      let bus = random() < 0.2;
      if (!site) vehicle(root, x - 16.4, z + 7.7, bus, false, random() < 0.27);
      if (!site && random() < 0.8) vehicle(root, x + 6, z - 16.4, false, true, random() < 0.26);
      if ((i + j) % 2 === 0) depots.push({ x: x + 15, z: z + 5 });
      for (let k = 0; k < 24; k++) {
        let z1 = z + random() * 28 - 14;
        flat(
          root,
          pick([0x959182, 0x1a1614, 0x4b4140]),
          x - 13.6 - random() * 5,
          0.025,
          z1,
          0.19 + random() * 0.18,
          0.13 + random() * 0.16,
        ).rotation.z = random() * 3;
      }
      batch(root);
      for (const m of root.children) m.geometry.computeBoundingBox();
      root.updateMatrixWorld();
      root.traverse((o) => {
        o.matrixAutoUpdate = false;
        o.matrixWorldAutoUpdate = false;
      });
      let proxy = group(worldRoot);
      if(deck)box(proxy,fac[0],x,deckHeight/2,z,w,deckHeight,w);
      else{
        cityProfile(proxy,x,z,h,fac,type,true);
        batch(proxy);
      }
      chunks.push({root,proxy,x,z,type,deck,h,stop});
    }
  depots.push(
    { x: 4, z: 131 },
    { x: -4, z: 92 },
    { x: 42, z: 2 },
    { x: 105, z: 4 },
    { x: -11, z: 17 },
    { x: -75, z: -62 },
  );
  freezeScenery(worldRoot);
  makeAtmosphere();
  landmarks();
  aftermath();
  lastMoments();
  setupFuel();
}

const halos = [];
function sprite(p, map, x, y, z, w, h, color) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.position.set(x, y, z);
  s.scale.set(w, h, 1);
  p.add(s);
  return s;
}
function makeAtmosphere() {
  const skyMap = monsoon();
  sky = new T.Mesh(
    new T.SphereGeometry(256, 44, 18),
    new T.MeshBasicMaterial({ map: skyMap, side: T.BackSide, fog: false }),
  );
  scene.add(sky);
  glowMap = radial(0xffffff).map;
  initMist();
  let geo = new T.BufferGeometry(),
    arr = new Float32Array(760 * 6);
  for (let i = 0; i < arr.length; i += 6) {
    arr[i] = random() * 26 - 13;
    arr[i + 1] = random() * 16;
    arr[i + 2] = random() * 26 - 13;
    arr[i + 3] = arr[i] + 0.05;
    arr[i + 4] = arr[i + 1] - 0.43;
    arr[i + 5] = arr[i + 2];
  }
  geo.setAttribute("position", new T.BufferAttribute(arr, 3));
  rainMesh = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color: 0xc1dfe9, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  rainMesh.frustumCulled = false;
  scene.add(rainMesh);
}
const cityFrustum = new T.Frustum(),
  cityProjection = new T.Matrix4();
function weather(t, p) {
  camera.updateMatrixWorld();
  cityFrustum.setFromProjectionMatrix(
    cityProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  sky.position.copy(camera.position);
  rainMesh.position.copy(camera.position);
  const distance = opt.quality === 0 ? 68 : opt.quality === 1 ? 94 : 124;
  const fullRange = [46, 67, 88][opt.quality];
  for (let o of chunks) {
    const d = Math.hypot(o.x - p.x, o.z - p.z);
    o.root.visible = d < fullRange;
    // Batch vertices here are in world coordinates. Tall towers otherwise cause
    // almost every street-level prop to pass a loose sphere visibility test.
    if (o.root.visible)
      for (const m of o.root.children) {
        m.visible = (m.material!==bayPaint||d<(mobile?36:55))&&cityFrustum.intersectsBox(m.geometry.boundingBox);
      }
    o.proxy.visible = !o.root.visible && d < distance + 28;
  }
  const bodyRange = mobile ? 28 : 38;
  for (let body of remains)
    body.visible = body.position.distanceToSquared(camera.position) < bodyRange * bodyRange;
  for (let zone of zones) zone.root.visible = Math.hypot(p.x - zone.x, p.z - zone.z) < distance + zone.r;
  for (let o of halos) o.visible = o.position.distanceToSquared(camera.position) < 46 * 46;
  driftingSmoke(t);
  let strike = opt.calm
    ? 0
    : Math.max(0, Math.sin(t * 0.54) - 0.989) * 69 * (0.55 + 0.45 * Math.sin(t * 38));
  // A slow brownout before the ambush narrows the visible street to the flashlight.
  const dark = opt.calm ? 0 : clamp(Math.min(p.blackout, 6.5 - p.blackout) * 1.4, 0, 1);
  forkLight.visible = strike > 0.16;
  if (forkLight.visible) {
    forkLight.material.opacity = strike;
    forkLight.position.copy(camera.position);
  }
  ambient.intensity = 0.95 + strike - dark * 0.54;
  sky.material.color.setScalar(1 + strike * 1.8 - dark * 0.85);
  torch.angle = 0.53 - dark * 0.18;
  scene.fog.color.setRGB(0.016, 0.046, 0.054).multiplyScalar(1 - 0.92 * dark);
  scene.fog.density = 1.67 / distance + dark * 0.035;
  emergency(t, p);
  sceneDetail(t, p);
  sinemaFrame(t, p, strike, dark);
  drawRouteCues();
}
function resize() {
  if (!renderer) return;
  renderer.setPixelRatio(
    autoResolution *
      Math.min(
        devicePixelRatio,
        [1, 1.5, 2][opt.quality],
        Math.sqrt([620000, 1450000, 2600000][opt.quality] / (innerWidth * innerHeight)),
      ),
  );
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = weaponCamera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  weaponCamera.updateProjectionMatrix();
}
addEventListener("resize", resize);
function initWorld() {
  renderer = new T.WebGLRenderer({
    antialias: !mobile,
    powerPreference: "high-performance",
    alpha: false,
  });
  renderer.autoClear = false;
  $("game").append(renderer.domElement);
  scene = new T.Scene();
  scene.fog = new T.FogExp2(0x233840, 0.022);
  camera = new T.PerspectiveCamera(70, 1, 0.044, 280);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  ambient = new T.HemisphereLight(0xabdcf3, 0x846763, 1.26);
  scene.add(ambient);
  let sun = new T.DirectionalLight(0xc1e7fd, 1.18);
  sun.position.set(6, 10, -9);
  scene.add(sun);
  torch = new T.SpotLight(0xfff1db, 138, 31, 0.53, 0.74, 1.38);
  torch.position.set(0.17, -0.19, 0);
  torch.target.position.set(0, 0, -9);
  camera.add(torch, torch.target);
  flash = new T.PointLight(0xff963b, 0, 13);
  flash.position.set(0.24, -0.27, -1.1);
  camera.add(flash);
  wetAtlas();
  makeCity();
  catalogue();
  lifeOnTheCurb();
  makeModels();
  setupRouteCues();
  setupSinema(sun);
  setupRainlight();
  setupOptics();
  resize();
}

const strobes = [],
  zones = [];
let siren;
function landmarks() {
  let p = group(scene);
  // Streaks of reflected light on the wet road
  let shimmer = texture(128, 256, (c, w, h) => {
    for (let i = 0; i < 1300; i++) {
      let x = (random() + random() + random()) / 3,
        y = random();
      c.fillStyle = "rgba(255,255,255," + 0.55 * Math.sin(y * PI) + ")";
      c.fillRect(x * w - 9, y * h, 3 + random() * 24, random() * 2.5);
    }
  });
  wetLightMap = shimmer;
  const redStreak = new T.MeshBasicMaterial({
    map: shimmer,
    color: 0xf02410,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  let oil = texture(256, 256, (c, w, h) => {
    for (let i = 0; i < 420; i++) {
      let a = random() * PI * 2,
        r = random() ** 2 * 106;
      c.fillStyle = "#6b0b0b";
      c.beginPath();
      c.arc(128 + Math.sin(a) * r, 128 + Math.cos(a) * r, 1 + random() * (r < 55 ? 15 : 3), 0, 2 * PI);
      c.fill();
    }
  });
  let stain = (scorch = new T.MeshBasicMaterial({
    map: oil,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  }));
  for (let a of lamps) {
    let dir = a.x > 0 ? 1 : -1;

    if (random() > 0.5) flat(p, stain, a.x - dir * 0.9, 0.03, a.z, 3, 5).rotation.z = random() * 4;
  }

  flat(p, stain, -1.5, 0.023, 136, 1.84, 2.42);
  for (let [x, z] of [
    [-4.1, 132],
    [3.7, 83],
    [124, 5],
    [-76, -75],
    [-5.5, 20],
    [4, -36],
    [76, 4],
    [4, -84],
  ]) {
    // Roadblocks and emergency lights
    box(p, 0x454644, x, 0.45, z, 3.61, 0.89, 0.62);
    box(p, 0x272728, x, 0.65, z, 3.7, 0.38, 0.65);
    for (let i = -4; i <= 4; i++)
      box(p, 0xe29835, x + i * 0.41, 0.65, z, 0.17, 0.41, 0.66).rotation.z = -0.38;
    box(p, 0x121719, x, 1, z, 0.32, 0.2, 0.32);
    cyl(p, "!#ff3221", x, 1.2, z, 0.24, 0.3, 0.24);
    solid(x, z, 3.68, 0.73, 0.94);
    let glow = sprite(scene, glowMap, x, 1.33, z, 5.3, 5.3, 0xff2210);
    strobes.push(glow);
    flat(p, redStreak, x, 0.042, z + 3, 4.6, 11);
    flat(p, blazes.pool, x, 0.032, z, 8, 8);
    for (let s of [-1, 1]) {
      mesh(p, coneG, 0xf55619, x + 2 * s, 0.4, z + 0.61, 0.49, 0.82, 0.49);
      cyl(p, 0xffffff, x + 2 * s, 0.42, z + 0.61, 0.29, 0.14, 0.29);
      box(p, 0x171717, x + 2 * s, 0.059, z + 0.61, 0.56, 0.1, 0.56);
    }
  }
  siren = new T.PointLight(0xff2510, 27, 10, 1.34);
  scene.add(siren);
  batch(p);
  p = group(scene);
  zones.push({ root: p, x: 0, z: 74, r: 11 });
  // The Selamat Datang monument and circular fountain at Bundaran HI
  let fountain = group(p, -4, 0, 74);
  cyl(fountain, 0x8d9691, 0, 0.38, 0, 5.6, 0.74, 5.6);
  cyl(fountain, 0x204357, 0, 0.76, 0, 5.21, 0.12, 5.21);
  for (let i = 0; i < 15; i++) {
    let a = (i * PI * 2) / 15;
    cyl(fountain, "!#69a8bc", 2.3 * Math.cos(a), 1, 2.3 * Math.sin(a), 0.05, 0.47, 0.05);
  }
  solid(-4, 74, 5.1, 5.1, 0.94);
  for (let s of [-1, 1]) {
    box(fountain, 0xbab6a5, s * 0.5, 3.72, 0, 0.45, 6, 0.87);
    let statue = group(fountain, s * 0.46, 6.9, 0),
      bronze = 0x94744a;
    for (let leg of [-1, 1])
      cyl(statue, bronze, leg * 0.15, 0.54, 0, 0.17, 1.13, 0.19).rotation.x = 0.25 * leg;
    ball(statue, bronze, 0, 1.39, 0, 0.65, 1.05, 0.52);
    ball(statue, bronze, 0, 2.14, 0.02, 0.465, 0.53, 0.465);
    for (let side of [-1, 1])
      cyl(statue, bronze, s * side * 0.47, 1.76 + side * 0.32, 0, 0.17, 1.05, 0.16).rotation.z =
        -s * 0.73;
  }
  box(fountain, 0xd3c3a6, 0, 6.75, 0, 2.65, 0.29, 1.25);
  batch(p);
  p = group(scene);
  zones.push({ root: p, x: 120, z: 0, r: 51 });
  // A continuous deck avoids a black clipping seam directly under the carriage joints.
  box(p, 0x656767, 120, 8, 0, 8, 1, 100);
  for (let j = 0; j < 5; j++) {
    let z = -40 + j * 20;
    box(p, 0xe9e4cd, 120, 10.17, z, 3.08, 3.2, 19.65);
    box(p, 0xc82f23, 120, 9.2, z, 3.12, 0.41, 19.7);
    for (let k = -4; k <= 4; k++)
      box(p, k % 3 ? 0x1b3038 : "!#e0b878", 120, 10.55, z + k * 2, 3.16, 1.07, 1.48);
    for (let s of [-1, 1]) {
      box(p, 0x7f8076, 120 + s * 3.65, 4, z + 8, 0.92, 8, 1.25);
      solid(120 + s * 3.65, z + 8, 0.92, 1.25, 8);
      box(p, "!#55d7b5", 120 + s * 3.5, 7.43, z, 0.14, 0.09, 16);
    }
  }
  sign(p, "GAMBIR STATION", 120, 6.3, 6, 7.7, 1.8, "#124237");
  batch(p);
  p = group(scene);
  zones.push({ root: p, x: -80, z: -80, r: 17 });
  // Damaged transit shelter
  for (let s of [-1, 1]) {
    let x = -80 + s * 4.85;
    box(p, 0x1b3035, x, 3.86, -80, 2.78, 0.32, 27);
    box(p, "!#ffb339", x, 3.63, -80, 2.64, 0.06, 26);
    for (let i = -2; i <= 2; i++) {
      box(p, 0x3b4e51, x, 1.9, -80 + i * 6, 0.39, 3.8, 0.39);
      solid(x, -80 + i * 6, 0.39, 0.39, 3.8);
    }
    sign(p, "HARMONI", x, 3.04, -66.5, 3.6, 1.17, "#16629e");
  }
  batch(p);
}
function emergency(t, p) {
  let nearest = 999,
    active;
  for (let light of strobes) {
    let d = light.position.distanceTo(camera.position);
    light.visible = d < 47;
    light.material.opacity = opt.calm ? 0.7 : 0.69 + 0.31 * Math.sin(t * 6.8 + light.position.z);
    if (d < nearest) {
      nearest = d;
      active = light;
    }
  }
  siren.position.copy(active.position);
  siren.intensity = nearest < 14 ? active.material.opacity * 38 : 0;
}

// Jakarta frontage kit. Buildings share the city materials and batch per block.
// Upper envelopes never occupy the walkable roof decks.
function blockDesign(x,z,h,stop){
 const landmark={hotel:2,garage:3,market:4,harbor:5,mal:1,apartemen:3,rs:1,masjid:4,gang:0,sekolah:0,spbu:5};
 if(landmark[stop]!=null)return landmark[stop];
 const index=lot(x,z),j=(index*29+Math.floor(index/11)*7)%12;
 return h>=30?[1,2,3,1][j%4]:h>15?[3,1,0,3,5,2][j%6]:[0,4,5,4,0,3][j%6];
}
function cityProfile(root,x,z,h,fac,type,far=false){
 const p=group(root,x,0,z);
 const glass=fac[h<22?0:h<38?1:2];
 const ledge=Math.min(h-2,[8.7,10,9,8.5,8.1,8][type]);
 const cap=0x334249,dark=0x1c2a31;
 const columns=h<22?8:10,rows=h<22?5:h<38?6:12;
 const mass=(bottom,top,w,d,u=0,v=0)=>{
    const m=box(p,glass,u,(top+bottom)*.5,v,w,top-bottom,d);
    m.userData.facade={width:Math.round(w/2.47)/columns,side:Math.round(d/2.47)/columns,
       height:Math.max(1,Math.round((top-bottom)/3.26))/rows,offset:(lot(x,z)%columns)/columns};
 };
 mass(far?0:5,ledge,24,24);
 if(!far)box(p,cap,0,ledge,0,24.5,.3,24.5);
 const rise=h-ledge;
 if(type===0){
   const eave=h-Math.min(2.2,rise*.48);
   mass(ledge,eave,22.6,21.2);
   for(let j=-1;j<=1;j++){
     const y=j===0?h+.47:h-.36,half=(y-eave)*.5;
     const roof=mesh(p,roofSection(),far?glass:j===0?0x673b31:0x543b34,j*7.59,y-half,0,7.81,half*2,22.16);
     if(!far){
       box(p,0x804939,j*7.59,y,0,.211,.131,19.6);
       for(const s of [-1,1]){
         box(p,0x493933,j*7.59,eave,s*10.88,7.83,.21,.36);
         box(p,0x978670,j*7.59,eave+.2,s*11,7.62,.14,.185);
       }
     }
   }
   return ledge;
 }
 if(type===1){
   const bridge=ledge+.48*rise;
   mass(ledge,ledge+.22*rise,21.87,17.9);
   for(const s of [-1,1]){
     const y=s<0?h:ledge+.82*rise,sz=y-ledge;
     mass(ledge,y,9.27,16.8,s*6.18,s*.84);
     if(!far){
       for(const corner of [-1,1]){
         box(p,0x4a595b,s*6.18+corner*4.52,ledge+sz*.5,s*.84,.22,sz+.9,17.03);
         box(p,"!#56878b",s*6.18+corner*4.72,ledge+sz*.53,s*.84+8.52,.063,sz*.91,.089);
       }
       box(p,cap,s*6.18,y+.31,s*.84,9.6,.61,17.47);
       box(p,dark,s*6.18,y+.87,s*.84,5.9,1.36,11.3);
     }
   }
   mass(bridge,bridge+Math.min(2,rise*.12),3.21,7.3);
   if(!far)box(p,0x6e7570,0,bridge-.12,0,3.26,.31,7.67);
   return ledge;
 }
 if(type===2){
   for(let i=0;i<3;i++){
     const y=ledge+rise*[.59,.854,1][i],w=22.1-4*i,d=21.2-4*i;
     mass(ledge+rise*[0,.59,.854][i],y,w,d);
     if(!far)box(p,0x918574,0,y,0,w+.36,.247,d+.39);
   }
   if(!far)for(let i=0;i<4;i++){
     const trim=group(p);
     trim.rotation.y=PI*i/2;
     const depth=i%2?11.06:10.63;
     for(const s of [-1,1]){
       box(trim,0xb5a688,s*5.93,ledge+rise*.29,depth,.638,rise*.61,.53);
       box(trim,0x635244,s*6.22,ledge+rise*.29,depth+.23,.146,rise*.61,.167);
     }
     box(trim,0x847760,0,ledge+rise*.455,depth,2.16,rise*.906,1.03);
     for(let k=-1;k<2;k++)
       box(trim,k===0?"!#edc379":0xbaa789,k*.61,ledge+rise*.46,depth+.557,.17,rise*(k===0?.924:.864),.116);
   }
   return ledge;
 }
 if(type===3){
   mass(ledge,h,20.53,19.22);
   mass(ledge,h+1.08,4.23,22.56,3.71,0);
   if(!far){
     box(p,0x6d6c62,0,h,0,21.66,.37,21.83);
     const floors=Math.min(mobile?4:6,Math.max(1,Math.round(rise/3.4)));
     for(const s of [-1,1]){
       const wing=group(p);
       wing.rotation.y=s*PI/2;
       for(let i=0;i<floors;i++){
         const y=ledge+i*rise/floors;
         box(wing,0x80817a,0,y+.08,10.92,19.56,.21,1.47);
         box(wing,0x414741,0,y+.56,11.57,19.48,.738,.154);
         box(wing,0x93917b,0,y+.992,11.62,19.63,.081,.152);
       }
       for(let j=-2;j<=2;j++)box(wing,0x74746b,j*4.47,ledge+rise/2,11.52,.163,rise,.294);
       cyl(p,s===1?0x77392b:0x38535a,-5,h+1.49,4.7*s,2.32,2.86,2.32);
       cyl(p,0x1c2626,-5,h+2.97,4.7*s,2.45,.249,2.45);
     }
   }
   return ledge;
 }
 if(type===4){
   const height=Math.min(6,Math.max(3,rise*.73));
   if(h-height>ledge)mass(ledge,h-height,21.5,21.5);
   const bottom=Math.max(ledge,h-height);
   for(let level=0;level<2;level++){
     const eave=bottom+level*height*.49,w=level?13.89:24.61;
     mesh(p,hipRoof(level),far?glass:0x394d49,0,eave+height*.256,0,w,height*.512,w);
     if(!far){
       box(p,0x242f30,0,eave-.06,0,w+.31,.26,w+.31);
       box(p,0xbd9563,0,eave-.208,0,w+.28,.071,w+.28);
       box(p,0x563f2e,0,eave-.323,0,w-.25,.157,w-.25);
     }
   }
   if(!far){
     cyl(p,0x997846,0,bottom+height+.48,0,.144,1.12,.144);
     mesh(p,coneG,0xbe9357,0,bottom+height+.96,0,.416,.77,.416);
   }
   return ledge;
 }
 const y=h-Math.min(2.8,rise*.65);
 mass(ledge,y,22.1,21.6);
 for(let k=-1;k<=1;k++){
   const x=k*7.32;
   if(!far){
     const dz=h-y;
     box(p,0x384047,x,y+.5*dz,0,Math.hypot(7.5,dz),.238,22.8).rotation.z=Math.atan2(dz,7.5);
     for(const s of [-1,1]){
       box(p,0x6c6a5f,x-3.54,(y+ledge)*.5,s*10.855,.29,y-ledge+.24,.247);
       box(p,0x7c533b,x,(h+y)*.5,s*11.098,Math.hypot(7.5,dz),.231,.21).rotation.z=Math.atan2(dz,7.5);
     }
   }
   mesh(p,sawRoof(),glass,x,(y+h)*.5,0,7.36,h-y,21.56);
 }
 if(!far)for(const s of [-1,1]){
   const chimney=group(p,s*9.21,h,8.38);
   cyl(chimney,0x594a3b,0,1.06,0,.77,5.81,.77);
   cyl(chimney,0xd8be92,0,3.46,0,.809,.34,.809);
   cyl(chimney,0x343b39,0,3.99,0,.921,.216,.921);
 }
 return ledge;
}
let ridgeSection;
function roofSection(){
 if(ridgeSection)return ridgeSection;
 const shape=new T.BoxGeometry(),v=shape.attributes.position;
 for(let i=0;i<v.count;i++)if(v.getY(i)>0){
   v.setX(i,v.getX(i)*.023);v.setZ(i,v.getZ(i)*.834);
 }
 shape.computeVertexNormals();
 return ridgeSection=shape;
}
const roofTiers=[];
function hipRoof(i){
 if(roofTiers[i])return roofTiers[i];
 const shape=new T.BoxGeometry(),v=shape.attributes.position;
 for(let j=0;j<v.count;j++)if(v.getY(j)>0){
   const scale=i?.028:.51;
   v.setX(j,v.getX(j)*scale);v.setZ(j,v.getZ(j)*scale);
 }
 shape.computeVertexNormals();
 return roofTiers[i]=shape;
}
let monitorSection;
function sawRoof(){
 if(monitorSection)return monitorSection;
 const shape=new T.BoxGeometry(),v=shape.attributes.position;
 for(let i=0;i<v.count;i++)if(v.getX(i)<0&&v.getY(i)>0)v.setY(i,-.478);
 shape.computeVertexNormals();
 return monitorSection=shape;
}

// Six street treatments share a single 1024 x 512 sheet. Use a local seed so
// peeling paint cannot move a spawn, loot case or encounter in a saved game.
let bayPaint;
const bayTiles=[];
function paintBays(){
 let salt=3267;
 const noise=()=>((salt=Math.imul(salt,1664525)+1013904223)>>>0)/4294967296;
 const map=texture(1024,512,(c)=>{
   const rect=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)};
   const dark="#121b20",line="#a8aca6";
   for(let k=0;k<6;k++){
     const x=(k%2)*512,y=Math.floor(k/2)*170;
     const tile=new T.PlaneGeometry(),uv=tile.attributes.uv;
     for(let j=0;j<4;j++)uv.setXY(j,(x+3+506*uv.getX(j))/1024,1-(y+3+164*(1-uv.getY(j)))/512);
     bayTiles.push(tile);
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,512,170);c.clip();
     const stone=["#b59878","#526974","#aa8f64","#808676","#94513a","#a7a79c"][k];
     rect(stone,0,0,512,170);
     if(k===0){
       for(let b=0;b<3;b++){
         const left=12+b*166;
         rect(dark,left,0,154,170);
         for(let j=2;j<160;j+=6){
           rect(b===1?"#595f58":"#7a4837",left+4,j,146,5);
           rect("#ffc79777",left+4,j,146,1);
         }
         for(let j=0;j<8;j++){
           rect("#241915",left+9+j*18,11,14,15);
           rect("#c6b896",left+11+j*18,23,12,2);
         }
         for(let j=-96;j<140;j+=18){
            c.save();c.beginPath();c.rect(left+4,35,146,131);c.clip();
            c.strokeStyle="#161b19";c.lineWidth=2;c.beginPath();
            c.moveTo(left+j,35);c.lineTo(left+j+65,166);c.lineTo(left+j+130,35);c.stroke();c.restore();
         }
       }
     }else if(k===1){
       for(let i=0;i<7;i++){
         const u=4+72*i;
         rect(dark,u,0,71,154);
         const sky=c.createLinearGradient(u,5,u+33,142);
         sky.addColorStop(0,"#7998ac");sky.addColorStop(.53,"#304450");sky.addColorStop(1,"#12222f");
         rect(sky,u+3,0,65,149);
         if(i%5===2)for(let j=0;j<104;j+=5)rect("#bda37f",u+4,j,63,3);
         rect("#b6d9e465",u+3,78,65,11);rect("#adcadd89",u+3,1,1,149);
       }
     }
     if(k===2){
       rect("#726448",0,135,512,35);
       for(let j=0;j<4;j++){
         const u=64+128*j;
         rect("#594535",u-60,0,120,170);
         const arch=(r,color)=>{
           c.beginPath();c.arc(u,65,r,PI,2*PI);c.lineTo(u+r,142);c.lineTo(u-r,142);
           c.closePath();c.fillStyle=color;c.fill();
         };
         arch(54,"#bb9365");arch(50,dark);arch(46,"#593e29");
         for(let b=0;b<=10;b++){
           const a=b*PI/10;
           c.strokeStyle="#e5b776";c.lineWidth=2;c.beginPath();
           c.moveTo(u,65);c.lineTo(u+Math.cos(a)*47,65-Math.sin(a)*47);c.stroke();
         }
         rect("#1a2021",u-46,65,92,75);
         for(let a=-2;a<=2;a++)rect("#c5a16d",u+a*17,65,2,75);
         for(const a of [62,67,106,132,144])rect("#d5af76",u-47,a,94,2);
       }
     }
     if(k===3){
       rect("#595f59",0,0,512,170);
       for(let j=4;j<500;j+=24)for(let a=5;a<115;a+=22){
         rect("#b7b4a3",j,a,23,20);rect(dark,j+3,a+3,17,14);
         rect("#7e7c68",j+4,a+14,16,3);
         rect("#949688",j+10,a,3,19);rect(line,j,a+8,21,2);
       }
       rect("#315d53",0,123,512,32);rect("#d6dbc7",0,120,512,4);
       for(const u of [89,332]){
         rect("#706c60",u-12,0,117,158);rect("#c1bda3",u-8,0,111,151);
         rect("#141e20",u,10,97,121);
         for(let a=0;a<2;a++)for(let j=0;j<8;j++){
           rect(a?"#466064":"#697978",u+3+a*47,13+j*14,44,11);
           rect(line,u+3+a*47,23+j*14,44,2);
         }
         for(let j=5;j<97;j+=15)rect("#242e28",u+j,12,3,117);
       }
     }
     if(k===4){
       rect("#462c22",0,0,512,170);
       for(let i=0;i<4;i++){
         const u=i*128;
         rect("#211711",u+6,0,114,137);
         for(let j=0;j<13;j++)rect(j%3?"#774a29":"#99603b",u+7+j*8.6,0,7.7,124);
         for(let j=0;j<120;j+=5)rect(j%2?"#8e6745":"#b18355",u+7,j,112,3);
         for(const s of [14,43,81,111])rect("#46291b",u+s,0,2,125);
         rect("#b79669",u+2,126,121,5);rect("#201718",u+4,132,120,6);
         for(let j=0;j<4;j++)rect("#916244",u+6+j*28,142,26,21);
       }
     }
     if(k===5){
       rect("#252d31",0,0,512,170);
       for(let i=0;i<20;i++){
         rect("#536266",0,i*8,512,7);rect("#8b9895",0,i*8,512,1);
       }
       for(let j=0;j<3;j++){
         const u=j*166+42;
         rect("#394241",u,24,94,34);
         for(let i=0;i<12;i++){
           rect(dark,u+3+i*7.3,28,5,24);rect(line,u+3+i*7.3,52,5,2);
         }
         rect("#b58b36",u-21,77,131,3);
       }
       for(const u of [13,465]){
         rect("#101419",u,0,34,170);
         for(let j=-24;j<162;j+=34){
           c.fillStyle="#d29b3c";c.beginPath();c.moveTo(u,j);c.lineTo(u+34,j+21);
           c.lineTo(u+34,j+38);c.lineTo(u,j+17);c.fill();
         }
       }
     }
     for(let i=0;i<128;i++)rect("#20140833",512*noise(),0,noise()*4,noise()*noise()*143);
     // Tool marks and road spray.
     for(let i=0;i<2500;i++)rect(i%2?"#fff5d226":"#14131e3d",512*noise(),170*noise(),1+noise()*3,1+noise()*3);
     const shade=c.createLinearGradient(0,0,0,170);
     shade.addColorStop(0,"#0b0a0ac9");shade.addColorStop(.24,"#02030a12");shade.addColorStop(.5,"#080f1003");shade.addColorStop(1,"#081110c7");
     rect(shade,0,0,512,170);c.restore();
   }
 });
 bayPaint=new T.MeshLambertMaterial({map});
}
function frontage(root,x,z,type,deck){
 if(!bayPaint)paintBays();
 for(let i=0;i<4;i++){
   const face=group(root,x,0,z);face.rotation.y=i*PI/2;
   for(const s of [-1,1]){
     mesh(face,bayTiles[type],bayPaint,s*7.2,1.79,12.284,9.44,3.21);
     // Clear the west wall of climbable blocks, including the ladder approach.
     if(deck&&i===3)continue;
     if(type===4||type===0){
       const fabric=type===4?0xa04032:0x32675c;
       const canvas=box(face,fabric,s*9.11,3.38,12.91,5.62,.083,1.68);
       canvas.rotation.x=.284;
       box(face,type===4?0xf8c473:0xb4a48a,s*9.11,3.09,13.7,5.66,.147,.062);
     }else if(type===2){
       box(face,0x977652,s*9.28,3.47,12.59,5.35,.36,.98);
       box(face,"!#c69755",s*9.28,3.36,13.1,5.35,.048,.044);
     }else if(type===1){
       box(face,0x30404a,s*9.43,3.54,12.49,5.09,.28,.59);
       box(face,"!#7ab4c0",s*9.43,3.406,12.8,5.09,.042,.04);
     }
   }
 }
}
