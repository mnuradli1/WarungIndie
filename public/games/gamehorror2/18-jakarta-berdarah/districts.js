"use strict";
const buildings = [],
  cityTiles = [];
let shutter,
  indoorLamp,
  indoorShadow,
  autoResolution = 1,
  perfTimer = 0,
  perfSum = 0;
const locations = [
  { x: 0, z: 80, name: "Bundaran HI", hold: 12, task: "Activate transmitter 1/3" },
  { x: 100, z: 60, name: "Cikini Hospital", room: "CIKINI ER", kind: 0, task: "Collect the serum in the ER" },
  { x: 120, z: 0, name: "Gambir", task: "Compare the two signals" },
  { x: 160, z: -80, name: "Pasar Baru", boss: 4, task: "Silence the Screamer" },
  { x: 220, z: -140, name: "Kemayoran", room: "DEPOT 17", kind: 1, task: "Find the fuse in Depot 17" },
  {
    x: 20,
    z: -220,
    name: "Kota Tua",
    room: "CITY ARCHIVES",
    kind: 2,
    hold: 10,
    task: "Copy Patient Zero’s records",
  },
  { x: -160, z: -160, name: "Glodok", boss: 5, task: "Kill the Butcher" },
  { x: -80, z: -80, name: "Harmoni", task: "Cut the false signal" },
  { x: -60, z: -20, name: "Tanah Abang", room: "93 FM STUDIO", kind: 2, task: "Broadcast the evac code" },
  { x: 0, z: 16, name: "Monas", boss: 3, task: "Kill the Broodmother" },
  { x: 0, z: -40, name: "Evac Zone", exit: true, task: "Board the helicopter" },
];
function cityArt() {
  const src = sourceArt.street;
  for (let i = 0; i < 4; i++) {
    let tile = texture(512, 512, (c, w, h) =>
      c.drawImage(
        src,
        ((i % 2) * src.width) / 2 + 6,
        (Math.floor(i / 2) * src.height) / 2 + 6,
        src.width / 2 - 12,
        src.height / 2 - 12,
        0,
        0,
        w,
        h,
      ),
    );
    tile.wrapS = tile.wrapT = T.RepeatWrapping;
    cityTiles.push(tile);
  }

  shutter = new T.MeshLambertMaterial({ map: cityTiles[2], color: 0xc4cfdf });
  indoorShadow = radial(0, 0.93);
  indoorLamp = new T.PointLight(0x84ffe4, 0, 15, 1.5);
  scene.add(indoorLamp);
}
function buildingPlan(i, j, x, z) {
  const site = locations.find((o) => o.room && o.x === x && o.z === z);
  if (site) return site;
  if ((i * 7 + j * 3) % 6 === 0 || (x === 20 && z === 140) || (x === -20 && z === 100)) {
    const kind = Math.abs(i - 2 * j) % 3;
    return { x, z, kind, room: ["24H CLINIC", "WAREHOUSE", "POST OFFICE"][kind] };
  }
}
function furnishedBlock(root, site) {
  let { x, z, room, kind } = site;
  let p = group(root, x, 0, z),
    clinic = kind === 0,
    warehouse = kind === 1;
  buildings.push(site);
  // Scattered discharge papers and faded grime between the treatment bays.
  for (let n = 0; n < 22; n++) {
    const a = 2.4 * Math.sin(n * 37 + x),
      b = 9.4 * Math.sin(n * 113 + z);
    if (n % 4) flat(p, n % 2 ? 0x8d8b7d : 0x605b54, a, 0.167 + n * 0.0002, b, 0.24, 0.33).rotation.z = n;
    else flat(p, indoorShadow, a, 0.164, b, 3, 5);
  }
  let tile = clinic ? 0x697774 : warehouse ? 0x383b3e : 0x495055;
  function part(col, px, py, pz, w, h, d, block = true) {
    if (block) solid(x + px, z + pz, w, d, py + h * 0.5);
    return box(p, col, px, py, pz, w, h, d);
  }
  part(tile, 0, 0.13, 0, 24, 0.05, 24, false);
  part(0x202728, 0, 4.82, 0, 24, 0.35, 24, false);
  for (let i = -11; i < 12; i++) {
    flat(p, 0x282d2b, i, 0.161, 0, 0.021, 24);
    flat(p, 0x282d2b, 0, 0.161, i, 24, 0.021);
  }
  for (let side of [-1, 1]) {
    for (let axis of [0, 1]) {
      const entrance = group(p);
      entrance.rotation.y = (side < 0 ? PI : 0) + (axis * PI) / 2;
      const trim = clinic ? "#116f64" : warehouse ? "#89512c" : "#273f57";
      sign(entrance, room, 0, 4, 12.29, 9, 1.51, trim);
      sign(entrance, "EXIT", 0, 3.42, 11.55, 2.23, 0.61, "#12684b").rotation.y = PI;
      box(entrance, 0x42494a, 0, 4, 12, 5, 1.6, 0.55);
      box(entrance, "!#76ffe0", 0, 3.16, 12, 4.9, 0.08, 0.58);
      for (let s of [-1, 1]) {
        box(entrance, shutter, s * 7.2, 2.45, 12, 9.6, 4.9, 0.52);
        solid(
          x + (axis ? side * 12 : s * 7.2),
          z + (axis ? s * 7.2 : side * 12),
          axis ? 0.52 : 9.6,
          axis ? 9.6 : 0.52,
          5,
        );
        box(entrance, 0x375255, s * 2.36, 1.6, 12, 0.14, 3.2, 0.62);
        box(entrance, "!#50d9b9", s * 2.36, 1.65, 12.32, 0.06, 2.95, 0.026);
      }
    }
    for (let a of [-1, 1]) {
      let cx = side * 6.5,
        cz = a * 6;
      part(0x363e40, side * 3.64, 2.17, a * 8, 0.32, 4.34, 6.9);
      part(clinic ? 0x297171 : 0x814b28, side * 3.64, 1.74, a * 8, 0.36, 0.19, 6.9, false);
      part(0x263138, cx, 4.51, cz, 4, 0.12, 0.58, false);
      part(side > 0 ? "!#f47344" : "!#c1fffd", cx, 4.435, cz, 3.8, 0.07, 0.36, false);
      flat(p, indoorShadow, cx, 0.169, cz, 8, 9);
      if (clinic) {
        part(0x222c32, cx, 0.56, cz, 1.53, 0.19, 3.17);
        part(0x869b99, cx, 0.77, cz, 1.5, 0.23, 3.11, false);
        part(0xa8b2a9, cx, 0.97, cz + a * 1.15, 1.24, 0.15, 0.6, false);
        for (let sx of [-1, 1])
          for (let sz of [-1, 1])
            part(0x121e22, cx + sx * 0.61, 0.37, cz + sz * 1.28, 0.11, 0.52, 0.11, false);
        part(0x41231f, cx + 0.11, 0.896, cz, 0.88, 0.011, 0.73, false);
        cyl(p, 0x586a6b, cx + 1.14, 1.3, cz, 0.055, 2.3, 0.055);
        part(0xa4b7a6, cx + 1.15, 2.13, cz, 0.27, 0.47, 0.13, false);
        // Drip chamber and tubing lead to the patient rail. Keep the aisle clear.
        part(0x366566, cx + 1.15, 2.04, cz, 0.279, 0.117, 0.135, false);
        part(0x9ac0b3, cx + 1.096, 1.816, cz, 0.057, 0.152, 0.053, false);
        part(0x9caea5, cx + 0.938, 1.438, cz, 0.018, 0.696, 0.021, false).rotation.z = -0.47;
        for (const s of [-1, 1]) {
          part(0x688481, cx + s * 0.752, 1.094, cz, 0.048, 0.052, 1.85, false);
          for (const end of [-1, 1])
            part(0x53615e, cx + s * 0.752, 0.871, cz + end * 0.882, 0.046, 0.465, 0.042, false);
        }
        if (side === a) {
          const cuff = group(p, cx - 0.263, 0.902, cz - a * 0.796);
          cuff.rotation.y = -a * 0.408;
          flat(cuff, 0xcdc0ab, 0, 0, 0, 0.53, 0.246);
          flat(cuff, 0xb13e28, -0.145, 0.004, 0, 0.075, 0.243);
          for (let k = 0; k < 4; k++) flat(cuff, 0x4e4b45, 0.07, 0.005, k * 0.042 - 0.066, 0.216, 0.015);
        }
      } else if (warehouse) {
        part(shutter, cx, 1.28, cz, 3.6, 2.56, 3.4);
        for (let k of [-1, 1]) part(0x222a2c, cx + k, 1.3, cz, 0.18, 2.61, 3.46, false);
        part(0x65503b, cx, 0.269, cz, 3.66, 0.158, 3.48, false);
        part(0x1c2728, cx, 1.317, cz, 3.625, 0.089, 3.45, false);
        const stencil = group(p, cx, 1.974, cz - a * 1.715);
        if (a > 0) stencil.rotation.y = PI;
        box(stencil, 0xc8ba95, 0, 0, 0, 0.894, 0.543, 0.02);
        for (let k = 0; k < 11; k++)
          box(stencil, 0x393c34, 0.066 * k - 0.331, 0.029, 0.019, k % 3 ? 0.024 : 0.051, 0.334, 0.014);
      } else {
        part(0x4c3930, cx, 0.58, cz, 4, 1, 1.55);
        part(0x19282d, cx, 1.61, cz, 1.2, 0.93, 0.2, false);
        part("!#53898e", cx, 1.61, cz - a * 0.11, 1.07, 0.72, 0.04, false);
        for (let k = 0; k < 5; k++)
          part(0x244544, cx - 0.14, 1.853 - k * 0.096, cz - a * 0.137, k % 2 ? 0.668 : 0.411, 0.043, 0.014, false);
        part(0x283635, cx + 1.44, 1.289, cz - a * 0.18, 0.62, 0.419, 0.585, false);
        for (let k = 0; k < 4; k++)
          part(0x796f52, cx + 1.44, 1.193 + k * 0.072, cz - a * 0.482, 0.447, 0.036, 0.028, false);
        for (let i = -2; i <= 2; i++)
          part(0xb8b8ac, cx + 0.61 * i, 1.107, cz + 0.42, 0.49, 0.04, 0.26, false).rotation.y = i * 0.36;
      }
    }
    part(0x333e3d, side * 3.88, 2.4, 0, 0.69, 4.8, 0.69);
    part("!#f73622", side * 3.88, 2.95, 0, 0.74, 0.11, 0.74, false);
  }
  sign(p, clinic ? "ISOLATION" : warehouse ? "DANGER" : "SERVER ROOM", 0, 3.43, -3.1, 4, 0.85, "#651810");
  if (!site.task) depots.push({ x, z });
  else depots.push({ x: x + 7, z });
}
function roomAt(x, z) {
  return shopAt(x, z);
}
// Furniture only appears through a doorway. Keep a small margin for the jambs.
const doorwayBounds = new THREE.Box3();
function shopInView(b, p) {
  const dx = p.x - b.x,
    dz = p.z - b.z;
  if (Math.abs(dx) >= 26 || Math.abs(dz) >= 26) return false;
  if (Math.abs(dx) < 12.6 && Math.abs(dz) < 12.6) return true;
  const sees = (x, z, w, d) => {
    doorwayBounds.min.set(x - w, 0, z - d);
    doorwayBounds.max.set(x + w, 3.6, z + d);
    return cityFrustum.intersectsBox(doorwayBounds);
  };
  return (
    (Math.abs(dx) >= 11.6 && sees(b.x + 12 * Math.sign(dx), b.z, 0.4, 2.5)) ||
    (Math.abs(dz) >= 11.6 && sees(b.x, b.z + 12 * Math.sign(dz), 2.5, 0.4))
  );
}
function sceneDetail(t, p) {
  let room = p.y >= 4 ? null : roomAt(p.x, p.z);
  for (const b of buildings) if (b.props) b.props.visible = shopInView(b, p);
  spinFans(t, p.blackout);
  renderShops();
  p.room = room;
  rainMesh.visible = !room;
  if (room) {
    indoorLamp.color.setHex(room.kind === 0 ? 0x79ffe8 : room.kind === 1 ? 0xff8244 : 0x88ccff);
    indoorLamp.position.set(room.x, 3.76, room.z);
    indoorLamp.intensity = 32 + (opt.calm ? 0 : Math.sin(t * 5) * 4);
    ambient.intensity *= 0.39;
  } else indoorLamp.intensity = 0;
  let nearest = 14;
  for (let e of enemies) if (!e.dead) nearest = Math.min(nearest, Math.hypot(e.x - p.x, e.z - p.z));
  torch.intensity = p.hiding ? 0 : clamp(nearest * nearest * 3.55, 12, 97);
  torch.angle += clamp((5 - nearest) * 0.073, 0, 0.28);
}
// Hysteresis keeps the back buffer stable under transient load.
function adjustResolution(ms) {
  if (!mobile || ms > 250) return;
  perfSum += ms;
  // React to sustained slow frames sooner. Require a longer run of fast frames to upscale.
  if (++perfTimer < 36 || (perfTimer < 90 && perfSum / perfTimer < 33)) return;
  let avg = perfSum / perfTimer,
    prior = autoResolution;
  if (avg > 32) autoResolution = Math.max(0.68, prior - (avg > 46 ? 0.16 : 0.1));
  if (avg < 20) autoResolution = Math.min(1, prior + 0.06);
  perfTimer = perfSum = 0;
  if (prior !== autoResolution) resize();
}
