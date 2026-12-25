"use strict";
// All city lots have a ground floor. Only the shell is baked into the block.
// Furniture is shared between copies of the same business.
const shops = [
  ["TEGAL DINER", "#ac4926", 0x96502c],
  ["AUTO REPAIR", "#20466b", 0x41607a],
  ["24H PHARMACY", "#147460", 0x287a6c],
  ["TAPE SHOP", "#713945", 0x8b4244],
  ["BETAWI SOUP", "#87502a", 0x96502c],
  ["LAUNDRY", "#126773", 0x408398],
  ["NIGHT CAFÉ", "#784827", 0x73503c],
  ["ELECTRICALS", "#855223", 0x42657a],
];
const furniture = [],
  shopRooms = new Map();
function lot(x, z) {
  return ((x + 220) / 40) * 12 + (z + 220) / 40;
}
function buildShop(root, x, z) {
  const id = lot(x, z);
  let type = (Math.floor(id / 12) * 3 + id * 7 + Math.floor(id / 9)) % shops.length;
  if (x === 60 && z === 100) type = 7;
  let [room, bg] = shops[type];
  const b = { x, z, room, kind: type === 2 ? 0 : type % 2 ? 1 : 2, shop: type };
  buildings.push(b);
  box(root, 0x2d3638, x, 4.84, z, 24, 0.32, 24);
  for (let k = 0; k < 4; k++) {
    const az = (k * PI) / 2,
      axis = k % 2,
      front = k < 2 ? 1 : -1;
    const side = group(root, x, 0, z);
    side.rotation.y = az;
    for (let s of [-1, 1]) {
      box(side, shutter, s * 7.2, 2.5, 12, 9.6, 5, 0.42);
      solid(
        x + (axis ? 12 * front : 7.2 * s),
        z + (axis ? 7.2 * s : 12 * front),
        axis ? 0.42 : 9.6,
        axis ? 9.6 : 0.42,
        5,
      );
      box(side, 0x313e40, s * 2.43, 1.8, 12, 0.22, 3.6, 0.62);
      box(side, "!#5dcbb3", s * 2.43, 1.88, 12.32, 0.06, 3.02, 0.02);
    }
    box(side, 0x343934, 0, 4.2, 12, 24, 1.6, 0.43);
    box(side, 0x252c31, 0, 3.43, 12.51, 13, 0.18, 1.64);
    box(side, "!#ffc285", 0, 3.32, 13.26, 12, 0.045, 0.04);
    sign(side, room, 0, 4.25, 12.24, 8.45, 1.36, bg);
  }
  for (const a of [-1, 1]) for (const s of [-1, 1]) solid(x + a * 6.72, z + s * 6.4, 4.3, 3.32, 1.19);
}
function fixtures(type) {
  const p = new T.Group(),
    accent = shops[type][2];
  shopInterior(p, type);
  box(p, type % 2 ? 0x394347 : 0x53605c, 0, 0.168, 0, 23.8, 0.01, 23.8);
  for (let j = -5; j <= 5; j++) {
    box(p, 0x333b3c, j * 2, 0.179, 0, 0.018, 0.002, 24);
    box(p, 0x333b3c, 0, 0.179, j * 2, 24, 0.002, 0.018);
  }
  for (let a of [-1, 1])
    for (let s of [-1, 1]) {
      const q = group(p, a * 6.72, 0, s * 6.4);
      if (s < 0) q.rotation.y = PI;
      box(q, accent, 0, 4.57, 0, 4.4, 0.15, 0.54);
      box(q, a > 0 ? "!#baffff" : "!#ff9674", 0, 4.48, 0, 4, 0.03, 0.36);
      box(q, 0x242825, 0, 0.185, 0, 4.3, 0.04, 3.32);
      if (type === 1 || type === 5) {
        for (let i = -1; i <= 1; i++) {
          if (type === 5) {
            box(q, 0xb4b3ad, i * 1.24, 0.75, 0, 1.14, 1.12, 1.14);
            cyl(q, 0x142330, i * 1.24, 0.75, 0.58, 0.76, 0.06, 0.76).rotation.x = PI / 2;
          } else
            for (let k = 0; k < 3; k++) {
              cyl(q, 0x181b1e, i * 1.26, 0.36 + k * 0.31, 0, 1.23, 0.3, 1.23);
              cyl(q, 0x4c5152, i * 1.26, 0.52 + k * 0.31, 0, 0.62, 0.04, 0.62);
            }
        }
      } else if (type % 2 === 0 && type !== 2) {
        box(q, 0x824730, 0, 1, 0, 3.92, 0.15, 1.29);
        for (let n of [-1, 1])
          for (let j of [-1, 1]) {
            box(q, 0x332523, n * 1.62, 0.59, j * 0.46, 0.11, 0.92, 0.11);
            box(q, accent, n, 0.43, j * 1.11, 0.74, 0.5, 0.64);
            cyl(q, 0xa39d8e, n, 1.102, j * 0.32, 0.5, 0.05, 0.5);
          }
        tableSetting(q, a, s);
        cyl(q, 0x681d16, 0.32, 1.27, 0.17, 0.14, 0.4, 0.14);
      } else {
        box(q, accent, 0, 0.645, 0, 4.14, 0.92, 2.72);
        box(q, 0xc0bab0, 0, 1.12, 0, 4.23, 0.12, 2.83);
        for (let k = -4; k < 5; k++) {
          const col = [0xb3b6a3, 0x344644, 0xa4452a, 0x473d2c][(k + 4) % 4];
          box(q, col, k * 0.39, 1.35, 0.14, 0.35, 0.32, 0.36);
          if (type === 3) box(q, 0x151a1c, k * 0.39, 1.36, 0.33, 0.23, 0.16, 0.021);
        }
      }
    }
  shopRemnants(p, type);
  return batch(p);
}
function catalogue() {
  for (let b of buildings) {
    b.id = lot(b.x, b.z);
    shopRooms.set(b.id, b);
    if (b.shop !== undefined) {
      const kit = furniture[b.shop] ?? (furniture[b.shop] = fixtures(b.shop));
      b.props = kit.clone();
      b.props.position.set(b.x, 0, b.z);
      scene.add(b.props);
      freezeScenery(b.props);
    }
  }
}
function shopAt(x, z) {
  const cx = Math.floor(x / 40) * 40 + 20,
    cz = Math.floor(z / 40) * 40 + 20;
  if (Math.abs(x - cx) < 12 && Math.abs(z - cz) < 12 && Math.abs(cx) <= 220 && Math.abs(cz) <= 220)
    return shopRooms.get(lot(cx, cz));
}
