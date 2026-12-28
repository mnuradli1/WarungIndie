"use strict";

// Reuse ground-floor lots, their doors, lockers and navigation cells. The
// extra geometry is local to each block. Nothing here consumes the city seed.
const districtSites = [
  [
    "mini",
    20,
    60,
    "24H MART",
    "CHECKOUT • DAILY ESSENTIALS",
    "#9d2725",
    "Pick up supplies at the checkout. Disable the alarm at the blue box first or the horde will come.",
  ],
  [
    "gang",
    -60,
    140,
    "MELATI ALLEY",
    "NEIGHBORHOOD • RT 04 / RW 08",
    "#744129",
    "Search the alley for the toolbox key on the clothesline. Open the box at the far end.",
  ],
  [
    "masjid",
    -20,
    60,
    "AN NUR MOSQUE",
    "FIRST AID • SHELTER",
    "#195346",
    "Find the medical kit. Recover and take shelter for 12 seconds without firing.",
  ],
  [
    "apartemen",
    140,
    100,
    "CEMPAKA FLATS",
    "BLOCK C • UNIT 02",
    "#334877",
    "Take the stairs in Block C. Check the emergency suitcase on the second floor.",
  ],
  [
    "loket",
    60,
    20,
    "MRT • DUKUH",
    "GATE B • LOWER PLATFORM",
    "#095176",
    "Go through the east ticket gate to reach the lower platform.",
  ],
  [
    "mrt",
    60,
    -20,
    "LOWER PLATFORM",
    "MRT • EXIT VIA GATE B",
    "#0e415c",
    "Sneak to the power panel. Gunfire and fast footsteps wake the Blind One.",
  ],
  [
    "rs",
    100,
    20,
    "MERDEKA HOSPITAL",
    "FORENSICS • LABORATORY",
    "#186a67",
    "Take the patient wristband from the morgue and match it in the lab to get the serum.",
  ],
  [
    "mal",
    140,
    20,
    "NUSANTARA PLAZA",
    "ATRIUM • LEVEL 2",
    "#802454",
    "Fight through the horde in the atrium. Take the escalator to the supplies on the second floor.",
  ],
  [
    "spbu",
    -100,
    20,
    "GAS STATION 31",
    "DANGER • NO OPEN FLAMES",
    "#a7261d",
    "Lure the horde to the fuel drums and shoot them from a distance. Wait for the fire to die before checking the pump.",
  ],
  [
    "sekolah",
    100,
    100,
    "SCHOOL 04",
    "EVACUATION POINT • GRADE 6",
    "#224f75",
    "Read the evacuation list in the classroom. If the bell rings, break line of sight and hide in the green locker.",
  ],
].map(([key, x, z, name, sub, color, hint]) => ({ key, x, z, name, sub, color, hint, actions: [] }));
let districtNow = null,
  districtClock = 0;
function districtLabel(title, sub, bg) {
  return new T.MeshBasicMaterial({
    map: texture(384, 96, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 384, 96);
      c.strokeStyle = "#fff5d288";
      c.lineWidth = 2;
      c.strokeRect(5, 5, 374, 86);
      c.textAlign = "center";
      c.fillStyle = "#fff9de";
      c.font = "900 43px Arial";
      c.fillText(title, 192, 52, 348);
      c.fillStyle = "#ffe199";
      c.font = "bold 19px Arial";
      c.fillText(sub, 192, 78, 348);
    }),
  });
}
function setupDistricts() {
  for (const site of cityStops) {
    const b = (site.b = shopRooms.get(lot(site.x, site.z)));
    b.district = site.key;
    b.room = site.name;
    // Replace only the shared furniture of non-mission shops without existing pickups.
    if (b.props) {
      scene.remove(b.props);
      b.props = null;
    }
    const outer = (site.outer = group(scene, b.x, 0, b.z));
    const facade = districtLabel(site.name, site.sub, site.color);
    for (let i = 0; i < 4; i++) {
      const front = group(outer);
      front.rotation.y = (i * PI) / 2;
      mesh(front, planeG, facade, 0, 4.23, 12.28, 8.84, 1.48);
      box(front, "!#ffe6a6", 0, 3.455, 12.63, 8.54, 0.045, 0.09);
      for (const s of [-1, 1]) box(front, site.color, s * 4.7, 4.165, 12.28, 0.43, 1.54, 0.12);
    }
    batch(outer);
    freezeScenery(outer);
    outer.visible = false;
    districtInterior(site);
    site.inner.visible = false;
  }
}
function districtInterior(site) {
  const { b, key } = site,
    p = (site.inner = group(scene, b.x, 0, b.z));
  const metal = 0x31393b,
    ivory = 0xc2bba3,
    teal = 0x27716b,
    ink = 0x171b21;
  const A = [-1, 1],
    rack = (x, z, y = 0) => group(p, x, y, z);
  // Counter blocks already have solid bounds from buildShop. Most new
  // furniture fits inside those bounds and keeps the four aisles open.
  function signAt(text, sub, x, y, z, w, angle = 0, color = site.color) {
    const m = districtLabel(text, sub, color);
    const tag = group(p, x, y, z);
    tag.rotation.y = angle;
    box(tag, ink, 0, 0, 0, w + 0.13, w * 0.25 + 0.105, 0.09);
    for (const s of A) {
      const suspension = (y > 5 ? deckHeight + 3.45 : 4.62) - y;
      box(tag, metal, s * w * 0.39, suspension / 2, 0, 0.047, suspension, 0.047);
    }
    for (const s of A) mesh(tag, planeG, m, 0, 0, s * 0.05, w, w * 0.25).rotation.y = s < 0 ? PI : 0;
  }
  function switchBox(x, z, side) {
    const q = rack(x, z);
    box(q, 0x205373, 0, 1.299, 0, 0.83, 0.962, 0.37);
    box(q, 0x121e2a, 0, 1.38, 0.205 * side, 0.647, 0.374, 0.064);
    for (let j = -1; j <= 1; j++)
      box(q, j === -1 ? "!#ff4331" : "!#ffd66a", j * 0.166, 1.393, 0.263 * side, 0.106, 0.229, 0.071);
    box(q, 0xe8c379, 0, 0.992, 0.214 * side, 0.61, 0.092, 0.033);
  }
  function marker(id, x, z, y = 0) {
    const obj = group(scene, b.x + x, y + 1.77, b.z + z);
    box(obj, "!#65f8df", 0, 0, 0, 0.144, 0.144, 0.144).rotation.z = PI / 4;
    box(obj, "!#edfff5", 0, -0.195, 0, 0.032, 0.116, 0.032);
    batch(obj);
    obj.visible = false;
    site.actions.push({ id, x: b.x + x, z: b.z + z, y, obj });
  }
  const cabinet = (x, z, tint, h = 1.22) => {
    const q = rack(x, z);
    box(q, tint, 0, 0.17 + h * 0.5, 0, 4.22, h, 3.26);
    box(q, ivory, 0, 0.19 + h, 0, 4.27, 0.068, 3.29);
    for (const s of A) box(q, metal, 0, 0.24, s * 1.64, 4.15, 0.086, 0.023);
    return q;
  };
  const crate = (x, y, z) => {
    box(p, 0x735d38, x, y + 0.32, z, 1.06, 0.64, 0.8);
    for (const s of A) box(p, ink, x + s * 0.342, y + 0.332, z, 0.09, 0.682, 0.819);
    box(p, "!#5ef4c1", x, y + 0.678, z, 0.54, 0.04, 0.32);
  };
  flat(p, key === "masjid" ? 0x265849 : key === "mrt" ? 0x18252d : 0x505857, 0, 0.172, 0, 23.6, 23.6);
  for (let j = -5; j <= 5; j++) {
    flat(
      p,
      key === "masjid" ? 0xcca655 : 0x30373a,
      j * 2,
      0.184,
      0,
      key === "masjid" ? 0.079 : 0.021,
      23.6,
    );
    if (key !== "masjid") flat(p, 0x30373a, 0, 0.185, j * 2, 23.6, 0.021);
  }
  for (const s of A)
    for (const a of A) {
      const x = a * 6.72,
        z = s * 6.4;
      flat(p,indoorShadow,x,.214,z,8.35,7.83);
      box(p, metal, x, 4.555, z, 3.51, 0.131, 0.435);
      box(
        p,
        key === "mrt" ? "!#327672" : key === "masjid" ? "!#ffe5a7" : "!#b6ddd8",
        x,
        4.48,
        z,
        3.33,
        0.034,
        0.38,
      );
      if (key === "mini") {
        if (a === 1 && s === -1) {
          const q = cabinet(x, z, 0x9a2621, 1.03);
          box(q, ink, -1.1, 1.44, 0.83, 0.65, 0.43, 0.83);
          box(q, "!#8ffeee", -1.435, 1.5, 0.84, 0.042, 0.21, 0.56);
          box(q, 0xf6ca46, -0.96, 1.253, -0.27, 1.48, 0.045, 0.94);
        } else {
          const q = cabinet(x, z, 0x303f46, 0.32);
          for (let tier = 0; tier < 4; tier++) {
            box(q, ivory, 0, 0.54 + tier * 0.561, 0, 4.23, 0.078, 3.23);
            for (let k = 0; k < 8; k++)
              for (const side of A)
                box(
                  q,
                  [0x8c2819, 0xb78927, 0x356f68, 0xa5afa3, 0x6b3257][(k + tier) % 5],
                  k * 0.487 - 1.7,
                  0.805 + tier * 0.561,
                  side * 1.313,
                  0.416,
                  0.46,
                  0.47,
                );
          }
          for (const side of A) box(q, 0xc93523, side * 2, 1.44, 0, 0.18, 2.47, 3.21);
        }
      } else if (key === "gang") {
        const q = cabinet(x, z, a === s ? 0x874d39 : 0x3d7059, 3.93);
        for (const side of A) {
          box(q, 0x33221a, side * 2.134, 1.4, 0.38, 0.058, 2.42, 1.03);
          for (let k = -1; k <= 1; k++)
            box(q, 0x886044, side * 2.168, 1.48, 0.38 + k * 0.287, 0.04, 1.93, 0.22);
          box(q, ink, 0, 1.85, side * 1.664, 2.31, 1.53, 0.055);
          for (let k = -3; k <= 3; k++)
            box(q, k === 1 ? "!#c29f60" : 0x4e6860, k * 0.307, 1.85, side * 1.71, 0.244, 1.38, 0.042);
        }
        box(q, 0x7f3522, 0, 3.31, 0, 4.98, 0.185, 4.26);
        for (let k = -2; k <= 2; k++)
          cyl(q, 0x945438, k * 0.592, 3.415, 0, 0.123, 4.22, 0.123).rotation.x = PI / 2;
      } else if (key === "masjid") {
        const q = cabinet(x, z, 0x7f4e2f, 0.63);
        for (const k of [-1.4, 0, 1.4]) {
          cyl(q, 0xb39959, k, 1.21, 0, 0.48, 0.78, 0.48);
          cyl(q, 0xdac499, k, 3.029, 0, 0.22, 3.16, 0.22);
          for (const h of [1.68, 4.31]) cyl(q, 0xaa862e, k, h, 0, 0.41, 0.21, 0.41);
        }
        for (const side of A)
          for (let l = -2; l <= 2; l++)
            box(q, side === s ? teal : 0x9c6831, l * 0.66, 0.995, side, 0.58, 0.33, 0.39);
        for (let row = 0; row < 4; row++) {
          flat(p, 0xc6a15a, a * (row * 2 + 1), 0.198, s * 2, 1.78, 2.6);
          flat(p, 0x1d503a, a * (row * 2 + 1), 0.202, s * 2, 1.674, 2.48);
        }
      } else if (key === "apartemen" || key === "mal") {
        if (a === 1 && s === -1) {
          const q = rack(x, z);
          for (let k = 0; k < 13; k++) {
            const h = 0.26 + k * 0.321;
            box(q, metal, k * 0.325 - 1.942, 0.16 + h * 0.5, 0, 0.34, h, 3.15);
            box(
              q,
              k % 3 || key === "mal" ? 0xb3a789 : 0xf5a83a,
              k * 0.325 - 1.942,
              0.17 + h,
              0,
              0.33,
              0.028,
              3.16,
            );
          }
          for (const side of A) {
            box(q, 0x3c5158, 0, 2.633, side * 1.57, 5.74, 0.71, 0.109).rotation.z = 0.785;
            box(q, "!#63d6d3", 0, 3.07, side * 1.575, 5.78, 0.055, 0.121).rotation.z = 0.785;
          }
        } else if (key === "mal") {
          const q = cabinet(x, z, a === 1 ? 0x8c3768 : teal, 0.91);
          for (const k of [-1, 0, 1]) {
            cyl(q, metal, k, 1.78, 0, 0.069, 1.42, 0.069);
            box(q, [0xa7342a, 0x3c4d65, ivory][k + 1], k, 2.03, 0, 0.68, 0.846, 0.348);
            ball(q, 0xa5a197, k, 2.748, 0, 0.436, 0.535, 0.422);
          }
          box(q, 0x74203a, 0, 3.446, 0, 4.31, 0.27, 3.34);
        } else {
          const q = cabinet(x, z, 0x835c3d, 0.51);
          box(q, 0x687776, 0, 0.855, 0, 3.74, 0.26, 2.918);
          box(q, ivory, -1.26, 1.079, 0, 0.739, 0.236, 2.615);
          box(q, 0x7f2924, 0.761, 0.994, 0, 1.86, 0.04, 2.786);
        }
      } else if (key === "loket" || key === "mrt") {
        const q = cabinet(x, z, 0x253746, 0.8);
        if (key === "loket") {
          for (const k of [-1.5, 0, 1.5]) {
            box(q, 0x707d84, k, 1.257, 0, 0.498, 0.57, 2.78);
            box(q, "!#6ee0aa", k, 1.534, -s * 1.19, 0.312, 0.04, 0.191);
            box(q, 0x284753, k + 0.5, 1.68, 0, 0.645, 0.95, 0.079);
          }
        } else {
          box(q, 0x9da9a7, 0, 2.11, 0, 4.16, 2.731, 3.212);
          for (const side of A) {
            box(q, 0x115c6b, 0, 1.408, side * 1.635, 4.12, 0.29, 0.043);
            for (const k of [-1.22, 0, 1.22]) {
              box(q, 0x142b32, k, 2.35, side * 1.645, 1.029, 1.184, 0.048);
              box(q, 0x293e46, k, 2.788, side * 1.675, 0.86, 0.058, 0.015);
            }
            box(q, ink, side * 2.099, 2.33, 0, 0.06, 1.34, 2.65);
            for (const u of A) box(q, "!#a7311d", side * 2.129, 1.375, u * 0.987, 0.079, 0.197, 0.218);
          }
          for (const edge of A) flat(p, 0xc79125, x, 0.202, z + edge * 2.04, 4.7, 0.175);
        }
      } else if (key === "rs") {
        const q = cabinet(x, z, s < 0 ? 0x6c797e : 0x30585b, s < 0 ? 2.42 : 0.981);
        if (s < 0) {
          for (const side of A)
            for (const i of [-1, 1])
              for (let k = 0; k < 3; k++) {
                box(q, 0x273034, i, 0.65 + k * 0.734, side * 1.665, 1.878, 0.684, 0.041);
                box(q, 0x768683, i, 0.656 + k * 0.734, side * 1.697, 1.804, 0.607, 0.031);
                box(q, metal, i, 0.649 + k * 0.734, side * 1.739, 0.483, 0.067, 0.067);
                box(q, ivory, i + 0.64, 0.806 + k * 0.734, side * 1.733, 0.408, 0.129, 0.029);
              }
        } else {
          for (let k = 0; k < 6; k++) {
            cyl(q, k % 2 ? "!#58bb9d" : "!#863d3a", -1.46 + k * 0.476, 1.581, 0.45, 0.211, 0.792, 0.211);
            cyl(q, metal, -1.46 + k * 0.476, 2.032, 0.45, 0.246, 0.132, 0.246);
          }
          box(q, ink, 0, 1.761, -0.714, 1.42, 1.136, 0.26);
          box(q, "!#46a395", 0, 1.811, -0.86, 1.183, 0.817, 0.047);
        }
      } else if (key === "spbu") {
        const q = cabinet(x, z, 0x435958, 0.21);
        for (const side of A) {
          box(q, 0xaf2517, side * 0.897, 1.443, 0, 1.193, 2.14, 0.971);
          for (const face of A) {
            box(q, ivory, side * 0.897, 1.931, face * 0.507, 1.087, 0.894, 0.068);
            box(q, "!#80eaaa", side * 0.897, 2.087, face * 0.548, 0.838, 0.252, 0.044);
            box(q, metal, side * 0.897, 1.711, face * 0.548, 0.838, 0.185, 0.044);
          }
          box(q, ink, side * 1.611, 1.398, 0, 0.094, 1.853, 0.162);
        }
        box(q, 0xc5371b, 0, 3.559, 0, 5.21, 0.47, 3.88);
        box(q, "!#f7cda3", 0, 3.282, 0, 4.62, 0.088, 2.794);
      } else if (key === "sekolah") {
        const q = rack(x, z);
        for (const i of A)
          for (const j of A) {
            box(q, 0x99662f, i * 0.987, 1.024, j * 0.779, 1.802, 0.131, 0.719);
            for (const l of A)
              box(q, metal, i * 0.987 + l * 0.727, 0.583, j * 0.779, 0.099, 0.812, 0.127);
            box(q, 0x825129, i * 0.987, 0.493, j * 0.779 + 0.472, 1.562, 0.637, 0.428);
            box(q, ivory, i * 0.93, 1.1, j * 0.719, 0.563, 0.012, 0.392).rotation.y = 0.31 * i * j;
          }
        box(q, 0x684221, 0, 2.52, s * 1.57, 4.12, 1.707, 0.102);
        box(q, 0x174234, 0, 2.52, s * 1.497, 3.98, 1.561, 0.062);
        for (let k = 0; k < 7; k++)
          box(
            q,
            ivory,
            -0.58 + k * 0.11,
            3 - k * 0.161,
            s * 1.453,
            1.35 + (k % 3) * 0.415,
            0.022,
            0.011,
          );
      }
    }

  if (key === "mini") {
    switchBox(-5.5, -4.575, 1);
    signAt("CHECKOUT 01", "PAY HERE", 6.4, 2.922, -5.42, 3.41);
    signAt("ALARM", "DISABLE HERE", -5.5, 3, -4.591, 2.72, 0, "#125479");
    marker("alarm", -5.5, -4.05);
    marker("kasir", 5.69, -4.09);
  } else if (key === "gang") {
    for (const z of [-6.5, 6.5]) {
      box(p, ink, 0, 3.29, z, 11, 0.028, 0.029);
      for (let i = -4; i <= 4; i++)
        box(
          p,
          [teal, 0xa56d37, 0x7c323b, ivory][Math.abs(i) % 4],
          i,
          2.921,
          z,
          0.66,
          0.79,
          0.032,
        ).rotation.z = 0.134 * Math.sin(i);
      for (const a of A) {
        const x = a * 3.09;
        box(p, 0x604431, x, 1.78, z, 0.278, 3.38, 4.13);
        solid(b.x + x, b.z + z, 0.278, 4.13, 3.47);
        for (let j = -2; j <= 2; j++)
          box(p, 0x8a7258, x - a * 0.167, 1.72, z + j * 0.8, 0.05, 3.023, 0.67);
      }
    }
    crate(2.37, 0.166, 7.53);
    marker("kunci", -1.78, -7.23);
    marker("alat", 1.42, 7.53);
    solid(b.x + 2.37, b.z + 7.53, 1.07, 0.82, 0.87);
  } else if (key === "masjid") {
    box(p, teal, 5.83, 1.207, -4.971, 0.739, 0.719, 0.64);
    for (const j of [0, 1])
      box(p, "!#fcffee", 5.83, 1.207, -4.643, j ? 0.478 : 0.131, j ? 0.131 : 0.478, 0.052);
    signAt("FIRST AID", "AN NUR VOLUNTEERS", 6.65, 2.647, -4.51, 3.58);
    marker("rest", 5.83, -4.04);
    for (const side of A) {
      ball(p, 0xe8b24a, side * 4.32, 3.73, 0, 0.633, 0.912, 0.633);
      cyl(p, metal, side * 4.32, 4.346, 0, 0.071, 0.8, 0.071);
    }
  } else if (key === "apartemen" || key === "mal") {
    const apt = key === "apartemen";
    signAt(apt ? "STAIRS C" : "ESCALATOR", "UP TO LEVEL 2", 6.36, 3.37, -4.06, 3.69);
    marker("naik", 6.354, -3.78);
    // An enclosed second level on a real walkable roof. Preserve the western
    // fire escape, the antenna, and the connection to the sky bridges.
    const h = deckHeight;
    for (const s of A) {
      for (const k of A) {
        if (k < 0 && s === (apt ? 1 : -1)) continue;
        const x = k * 4.953,
          z = s * 9.052;
        box(p, 0x4c5c65, x, h + 1.67, z, 6.64, 3.34, 0.223);
        walls.push({
          l: b.x + x - 3.32,
          r: b.x + x + 3.32,
          t: b.z + z - 0.122,
          b: b.z + z + 0.122,
          h: h + 3.34,
          base: h - 0.018,
        });
        box(p, 0x142028, x, h + 1.91, z - s * 0.142, 5.61, 1.628, 0.056);
        for (let j = -2; j <= 2; j++)
          box(
            p,
            j % 3 ? 0x205260 : "!#93753d",
            x + j * 1.01,
            h + 1.91,
            z - s * 0.189,
            0.92,
            1.452,
            0.035,
          );
      }
      box(p, 0x414849, s * 4.56, h + 3.55, 0, 8.62, 0.212, 18.47);
      box(p, "!#ffe6b8", s * 4.56, h + 3.41, 0, 0.178, 0.07, 14.63);
    }
    districtUpper(site, p, apt);
    signAt(apt ? "UNIT C 02" : "LEVEL 2", "SUPPLIES", 4.96, h + 2.279, -8.74, 3.92);
    signAt("DOWN", "GROUND FLOOR", -0.01, h + 2.51, 8.807, 2.947);
    marker("turun", 0, 7.7, h);
    crate(4.84, h, -7.49);
    walls.push({
      l: b.x + 4.31,
      r: b.x + 5.37,
      t: b.z - 7.9,
      b: b.z - 7.08,
      h: h + 0.677,
      base: h - 0.016,
    });
    marker(apt ? "koper" : "paket", 4.84, -6.51, h);
  } else if (key === "mrt" || key === "loket") {
    const underground = key === "mrt";
    signAt(
      underground ? "EXIT" : "LOWER PLATFORM",
      underground ? "TO TICKET HALL" : "DOWN HERE",
      6.61,
      3.26,
      -4.272,
      3.3,
    );
    marker(underground ? "keluar" : "peron", 6.41, -3.75);
    if (underground) {
      marker("daya", -7.44, 4.04);
      signAt("PANEL", "EMERGENCY POWER", -7.44, 3.14, 4.46, 3.05, PI);
      switchBox(-7.44, 4.564, -1);
      districtTunnel(site, p);
      for (let j = -5; j <= 5; j++) {
        box(p, metal, 0, 3.985, j * 2, 23.72, 0.159, 0.172);
        for (const s of A) box(p, "!#344c57", s * 2.27, 3.806, j * 2, 0.047, 0.106, 2);
      }
    }
  } else if (key === "rs") {
    signAt("MORGUE", "IDENTIFICATION", 6.44, 3.26, -4.47, 4.154);
    signAt("LAB 04", "SAMPLE ANALYSIS", -7.44, 3.26, 4.47, 3.5, PI);
    marker("gelang", 6.41, -4.07);
    marker("lab", -7.44, 4.07);
  } else if (key === "sekolah") {
    signAt("CLASS ROSTER", "CLASS 6B", 6.66, 2.27, -4.43, 3.35);
    marker("absen", 6.39, -4.05);
    // The extra meal from the night bus, waiting beside the glass doors.
    const parcel = group(p, 2.92, 0.19, -11.19);
    parcel.rotation.y = -0.34;
    box(parcel, 0x997b43, 0, 0.109, 0, 0.554, 0.216, 0.399);
    box(parcel, 0x3e5b36, 0, 0.231, 0, 0.571, 0.046, 0.414);
    box(parcel, 0xb77a51, 0, 0.264, 0, 0.047, 0.025, 0.423);
    for (const z of [-0.208, 0.208]) box(parcel, 0xb77a51, 0, 0.134, z, 0.047, 0.262, 0.025);
  } else if (key === "spbu") {
    site.drums = [];
    for (const x of [-6, -2, 2, 6]) {
      solid(b.x + x, b.z - 3.5, 0.8, 0.8, 1.18);
      site.drums.push(fuelSite(walls.at(-1), b.x + x, b.z - 3.5, false, false, true));
    }
    signAt("PUMP 04", "EMERGENCY", 6.76, 2.933, 4.51, 3.44, PI);
    marker("pompa", 6.7, 4.155);
  }
  if(site.ferry)ferryRoom(site,p,marker,signAt);
  livedIn(site,p);
  blockTrim(site,p);
  batch(p);
  freezeScenery(p);
}
function resetDistricts(cp) {
  g.field.district = { ...cp?.field?.district };
  g.sheltered = 0;
  districtNow = null;
  districtClock = 0;
  for (const site of cityStops){site.delay=0;site.slide=0}
}
function districtVisual(t) {
  const v = camera.position;
  for (const site of cityStops) {
    const d = (site.x - v.x) ** 2 + (site.z - v.z) ** 2;
    site.outer.visible = d < 2500;
    site.inner.visible = d < 1050;
    if (site.warning)
      site.warning.visible = site === districtNow && (districtClock > 0.8 || site.delay > 12.4);
    for (const a of site.actions) {
      a.obj.visible = d < 470 && (!g.field.district?.[a.id] || a.id === "absen");
      if (a.obj.visible) {
        a.obj.rotation.y = t * 2;
        a.obj.position.y = a.y + 1.737 + (opt.calm ? 0 : 0.073 * Math.sin(t * 3));
      }
    }
  }
  localLight(t);
  dockProps(t);
  if (districtNow?.key === "mrt" && !g.field.district?.daya) {
    indoorLamp.intensity = 2;
    ambient.intensity *= 0.22;
    scene.fog.density = 0.109;
    scene.fog.color.setRGB(0.001, 0.008, 0.012);
  }
  if (
    g.y >= deckHeight &&
    (districtNow?.key === "apartemen" || districtNow?.key === "mal") &&
    Math.abs(g.x - districtNow.x) < 8.38 &&
    Math.abs(g.z - districtNow.z) < 9.04
  )
    rainMesh.visible = false;
}
function districtRush(n, buta = false) {
  if (g.runMode === "horde") return;
  for (let j = 0; j < n && enemies.length < (mobile ? 22 : 30); j++) {
    if (buta && typeof terrorSpawn === "function") {
      const s = g.z < districtNow.z ? 1 : -1;
      terrorSpawn("buta", districtNow.x + (j ? 1 : -1), districtNow.z + 9 * s);
    } else spawn(true, j % 2);
  }
}
function districtTick(dt) {
  const b = roomAt(g.x, g.z);
  const s = b?.district ? cityStops.find((a) => a.b === b) : null;
  const f = (g.field.district ??= {});
  if (districtNow !== s) {
    districtNow = s;
    districtClock = 0;
    if (s) {
      if(s.ferry){note(districtTask(s.b),3);if(s.key==="garage"&&!f.garageA)s.delay=3}
      else if (!g.radio) radio(s.name + " · " + s.hint, 5);
      if (s.key === "mal" && !f.rush) {
        f.rush = 1;
        districtRush(5);
        play("roar", 0.78, 0.73);
        note("Horde in the atrium!", 2);
      }
    }
  }
  if (g.sheltered) {
    g.sheltered = s?.key === "masjid" && !g.kick && !g.slash ? Math.max(0, g.sheltered - dt) : 0;
    if (g.sheltered) {
      g.safe = Math.max(g.safe, 0.25);
      g.noise = 0;
    }
  }
  if (!s) return;
  s.delay = Math.max(0, s.delay - dt);
  if(s.key==="hotel"&&f.hotelA&&s.slide<1){
    if(!s.slide)foley("relay",.48,terrorPan(s.actions[1]),.87);
    s.slide=Math.min(1,s.slide+dt*.81);
  }
  if(s.key==="garage"&&!f.garageA&&!s.delay){
    s.delay=7;play("clang",.37,.77);g.noise=Math.max(g.noise,24);
    for(const dt of [0,.54,1.08])foley("horn",.56,terrorPan(s.actions[0]),1,dt);
    note("Car alarm · use or shoot the red switch southwest",3.2);
  }
  if (s.key === "mrt" && !s.delay) {
    if (g.kick > 0.2 || g.dash || g.noise >= 40) districtClock = 1.8;
    else if (!g.sneak && g.bob !== s.lastBob) {
      if (districtClock < 0.8 && districtClock + dt >= 0.8)
        note("Your footsteps echo · sneak", 1.25);
      districtClock += dt;
    } else districtClock = Math.max(0, districtClock - dt * 0.75);
    s.lastBob = g.bob;
    if (districtClock >= 1.78) {
      districtClock = 0;
      s.delay = 16;
      play("stalker", 0.76, 0.91);
      note("The Blind One heard you!", 2);
      districtRush(2, true);
    }
  }
}
const districtLabels = {
  alarm: "Disable alarm",
  kasir: "Take supplies",
  kunci: "Take key",
  alat: "Open toolbox",
  rest: "Restore HP & cure infection",
  naik: "Go up to level 2",
  turun: "Return to lobby",
  koper: "Open suitcase",
  paket: "Take supplies",
  keluar: "Return to ticket hall",
  peron: "Go down to platform",
  daya: "Restore power",
  gelang: "Search body",
  lab: "Run lab test",
  absen: "Read roster",
  pompa: "Check pump",
};
function districtAction() {
  if (g.hiding || g.climbing || g.shock || g.air) return null;
  const b = roomAt(g.x, g.z);
  if (!b?.district) return null;
  const site = cityStops.find((s) => s.b === b);
  const item = site.actions.find(
    (a) =>
      Math.abs(g.y - a.y) < 0.3 &&
      delta(a.x, a.z) < 2.63 &&
      (!g.field.district?.[a.id] || a.id === "absen"),
  );
  if (!item) return null;
  return { label: districtLabels[item.id], run: () => useDistrict(site, item.id) };
}
function useDistrict(site, id) {
  if(site.ferry)return ferryAction(site,id);
  const f = (g.field.district ??= {});
  if (["naik", "turun", "keluar", "peron"].includes(id)) {
  if (typeof escort !== "undefined" && escort) return note("Escort the survivor to Safe Camp 04 first");
    const up = id === "naik",
      down = id === "turun";
    const target =
      up || down ? site : districtSites.find((s) => s.key === (id === "keluar" ? "loket" : "mrt"));
    const x = target.x + (up ? 0.08 : down ? 3.1 : 2.24),
      z = target.z + (up ? 4.22 : down ? -2.35 : -2.54),
      y = up ? deckHeight : 0;
    if (collides(x, z, 0.36, y)) return note("Path blocked");
    Object.assign(g, { x, z, y, vy: 0, pitch: 0, yaw: up ? -0.22 : down ? PI : 2.21, safe: 1.24 });
    if (g.field.track === "b" + site.b.id) g.field.track = "b" + target.b.id;
    lastCell = -1;
    field();
    if (up || down || !objectSound("fare", 0.39)) play("steps", 0.44, 0.89);
    return note(up ? "Level 2 · check the green case" : down ? "Ground floor" : target.name, 2);
  }
  if (id === "absen" && f.absen)
    return radio(
      "TEACHER · 31 children got on the bus. There are still 32 faces in the class photo. The last one's in the locker.",
      6,
    );
  if (f[id]) return;
  if (id === "alat" && !f.kunci) return note("Find the key by the clothesline opposite");
  if (id === "lab" && !f.gelang) return note("Search the morgue first");
  if (id === "pompa" && !site.drums.every((d) => d.spent && !d.burn))
    return note("Blow up all drums and wait for the fire to die out", 2);
  f[id] = 1;
  const fx =
    id === "alarm" || id === "daya"
      ? "breaker"
      : ["rest", "lab", "koper", "paket", "alat", "kasir"].includes(id)
        ? "pack"
        : null;
  if (!fx || !objectSound(fx, 0.54)) play("reload", 0.35, 1.23);
  let text = "";
  if (id === "alarm") text = "Checkout alarm disabled";
  if (id === "kunci") text = "Key found · check the toolbox at the alley’s end";
  if (id === "gelang") text = "Wristband 217 · take it to Lab 04";
  if (id === "rest") {
    g.sheltered = 12;
    g.hp = g.stamina = 100;
    g.noise = 0;
    g.safe = 1;
    if (g.field.survival) g.field.survival.infection = 0;
    text = "Healed · stay here and hold fire for 12s";
  }
  if (id === "kasir" && !f.alarm) {
    g.noise = 100;
    play("radiofx", 0.73, 1.76);
    districtRush(3);
    text = "Alarm triggered!";
  }
  if (id === "lab") {
    text = "ID match · antiviral +1";
    const bag = g.field.survival?.stash;
    if (!bag) g.med = Math.min(5, g.med + 1);
    else if (typeof packLoad !== "function" || packLoad({ ...bag, serum: bag.serum + 1 }) <= 8)
      bag.serum++;
    else {
      g.field.survival.infection = 0;
      text = "Bag full · antiviral used";
    }
  }
  if (id === "absen") {
    radio(
      "TEACHER · 31 children got on the bus. There are still 32 faces in the class photo. The last one's in the locker.",
      6,
    );
    if (!objectSound("bell", 0.39)) play("clang", 0.76, 1.79);
    districtRush(3);
    text = "The bell rang · hide in a locker";
  }
  if (id === "daya") {
    if (g.field.survival) g.field.survival.battery = 100;
    text = "Platform power restored";
  }
  if (["pompa", "kasir", "alat", "koper", "paket"].includes(id)) {
    resupply(0.56);
    g.field.parts++;
    const count = typeof addSupply === "function" ? addSupply(2) : 0;
    text = (text ? text + " · " : "") + "Ammo & 1 part" + (count ? " · scrap +" + count : "");
  }
  if (g.field.track === "b" + site.b.id && districtDone(site.key)) {
    g.field.track = null;
    plotRoute();
  }
  if (!g.runMode || g.runMode === "story" || g.runMode === "nightmare") saveProgress(site.b);
  note(text, 2.55);
}
const districtFinish = {
  mini: "kasir",
  gang: "alat",
  masjid: "rest",
  apartemen: "koper",
  loket: "daya",
  mrt: "daya",
  rs: "lab",
  mal: "paket",
  spbu: "pompa",
  sekolah: "absen",
};
function districtDone(key) {
  return !!g.field.district?.[districtFinish[key]];
}
function districtTask(b) {
  const key = b.district;
  if (Math.max(Math.abs(g.x - b.x), Math.abs(g.z - b.z)) > 12) return "Enter " + b.room;
  const f = g.field.district || {};
  if(key==="harbor"&&!g.field.night.clues.market&&f.harborA)return "Find the ice parcel at Pasar Subuh";
  if (districtDone(key)) return g.y >= 4 ? "Return to lobby" : "Check the central crate";
  if(ferryStops.some(s=>s.key===key))return districtLabels[key+(f[key+"A"]?"B":"A")]+(f[key+"A"]?" · northeast":" · southwest");
  switch (key) {
    case "mini":
      return f.alarm ? "Take supplies at checkout" : "Find the blue alarm panel";
    case "gang":
      return f.kunci ? "Open the toolbox" : "Find the key by the clothesline";
    case "masjid":
      return "Go to the first aid station";
    case "mal":
      return g.y >= 4 ? "Open the crate on level 2" : "Take the escalator";
    case "apartemen":
      return g.y >= 4 ? "Find the suitcase in Unit C 02" : "Find stairs C";
    case "loket":
      return "Go down through the ticket gate";
    case "mrt":
      return "Sneak to the power panel";
    case "rs":
      return f.gelang ? "Take the wristband to Lab 04" : "Find the morgue";
    case "spbu": {
      const { drums } = districtSites.find((s) => s.key === key);
      return drums.some((d) => !d.spent)
        ? "Shoot the drums from a distance"
        : drums.some((d) => d.burn)
          ? "Wait for the fire to die out"
          : "Check pump 04";
    }
    case "sekolah":
      return "Read the Class 6B roster";
    default:
      return "Search " + b.room;
  }
}
function districtLeads() {
  return cityStops
    .filter((s) => s.key !== "mrt")
    .map(
      (s) =>
        (s===ferryStops[0]?'<div class="leadLabel">The Last Ferry　/　'+ferryStops.filter(o=>districtDone(o.key)).length+' of 4</div>':"") +
        '<button data-go="b' +
        s.b.id +
        '" class="' +
        (g.field.track === "b" + s.b.id ? "active" : "") +
        '"><span>' +
        (districtDone(s.key) ? "COMPLETE" : "EXPLORE") +
        "　/　" +
        Math.round(delta(s.x, s.z)) +
        " m</span>" +
        s.name +
        "<small>" +
        s.hint +
        "</small></button>",
    )
    .join("");
}
const districtShort = {
  mini: "STORE",
  gang: "ALLEY",
  masjid: "MOSQUE",
  apartemen: "FLATS",
  loket: "MRT",
  mrt: "PLATFORM",
  rs: "HOSPITAL",
  mal: "MALL",
  spbu: "GAS",
  sekolah: "SCHOOL",
};
function mapDistricts(c, big) {
  c.save();
  c.fillStyle = "#80dafa";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "bold 7px Arial";
  c.strokeStyle = "#0c191b";
  c.lineWidth = 2;
  for (const s of cityStops) {
    if (!big && delta(s.x, s.z) > 43) continue;
    if (big) {
      const label = districtShort[s.key],
        z = s.z - (s.key === "mini" || s.key === "masjid" ? 3 : 0);
      c.strokeText(label, s.x, z, 29);
      c.fillText(label, s.x, z, 29);
    } else c.fillRect(s.x - 1.3, s.z - 1.3, 2.6, 2.6);
  }
  c.restore();
}

function districtUpper(site, p, apt) {
  const q = group(p, 0, deckHeight, 0);
  function raised(x, z, w, d, h) {
    walls.push({
      l: site.x + x - w / 2,
      r: site.x + x + w / 2,
      t: site.z + z - d / 2,
      b: site.z + z + d / 2,
      h: deckHeight + h,
      base: deckHeight - 0.02,
    });
  }
  flat(q, apt ? 0x82472a : 0x586565, 1, 0.032, 0, 14, 16.9);
  for (let i = -7; i <= 7; i++) flat(q, 0x21272a, 1, 0.042, i, 14, 0.023);
  // Balconies leave both the ladder approach and the emergency footbridge clear.
  for (const side of [-1, 1]) {
    const x = 8.32 * side;
    for (let j = -3; j <= 3; j++) {
      if (side < 0 && j === -2) continue;
      box(q, 0x293943, x, 1.63, j * 2.59, 0.182, 3.31, 0.17);
      box(q, 0x3d5358, x, 0.462, j * 2.59, 0.233, 0.924, 2.61);
      box(q, 0xa5a29b, x, 1.06, j * 2.59, 0.201, 0.116, 2.61);
      box(q, 0x304253, x, 3.132, j * 2.59, 0.265, 0.547, 2.61);
      raised(x, j * 2.59, 0.248, 2.61, 1.11);
    }
    const unit = group(q, side * 4.94, 0, -2.6);
    if (apt) {
      box(unit, 0x844e2e, 0, 0.314, 0, 3.6, 0.524, 2.81);
      box(unit, 0xb0a695, 0, 0.661, 0, 3.4, 0.19, 2.698);
      for (const k of [-1, 1]) box(unit, 0xeae0bf, side * 1.214, 0.825, k * 0.646, 0.68, 0.156, 1.147);
      box(unit, side === 1 ? 0x29495c : 0x803f32, -side * 0.62, 0.814, 0, 2.22, 0.14, 2.751);
      for (let j = -3; j <= 3; j++)
        box(unit, 0xd4bb88, -side * 0.62, 0.89, j * 0.374, 2.214, 0.029, 0.052);
      box(unit, 0x5e3826, side * 1.74, 0.677, 0, 0.176, 1.37, 2.891);
      raised(side * 4.94, -2.6, 3.63, 2.81, 0.881);
    } else {
      box(unit, 0x713545, 0, 0.481, 0, 3.472, 0.89, 2.031);
      box(unit, 0xbaab80, 0, 0.993, 0, 3.62, 0.093, 2.13);
      for (const k of [-1, 1]) box(unit, 0x313948, k * 1.51, 1.84, 0, 0.113, 1.87, 0.126);
      for (let j = -4; j <= 4; j++) {
        box(unit, j % 2 ? 0x782746 : 0xe9cb83, j * 0.431, 2.763, 0, 0.434, 0.17, 2.58);
        cyl(unit, j % 3 ? 0xac6f34 : 0xa39b87, j * 0.323, 1.177, 0.49, 0.18, 0.33, 0.18);
      }
      raised(side * 4.94, -2.6, 3.57, 2.1, 1.07);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (1.31 + i * 0.79);
      box(q, 0xbeb191, x, 1.445, 2.278, 0.156, 2.852, 0.365);
      box(q, apt ? 0x42625c : 0x6d3849, x, 2.88, 2.278, 0.811, 0.395, 0.42);
      raised(x, 2.278, 0.164, 0.383, 2.88);
    }
  }
}
function districtTunnel(site, p) {
  // A ribbed tunnel with suspended cables, edge lights, a line diagram and
  // rails buried underneath the trains. Leave the central corridor walkable.
  const line = districtLabel("MRT • PLATFORM 2", "BLOK M     ●━━●━━●     DUKUH", "#124059");
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const z = j * 7.8;
      box(p, 0x23343c, side * 9.8, 1.7, z, 0.417, 3.42, 0.451);
      box(p, 0x537381, side * 9.027, 3.645, z, 2.396, 0.232, 0.493).rotation.z = -0.782 * side;
    }
    for (let n = 0; n < 4; n++)
      cyl(
        p,
        n === 1 ? 0x754428 : 0x17202a,
        side * 3 + n * 0.213,
        3.838,
        0,
        0.102,
        23.52,
        0.102,
      ).rotation.x = PI / 2;
    for (const i of [-1, 1]) {
      const x = i * 6.72,
        z = side * 6.4;
      for (const k of [-1, 1]) box(p, 0x898880, x, 0.225, z + k * 1.72, 8.118, 0.125, 0.103);
      for (let j = -5; j <= 5; j++) box(p, 0x312525, x + j * 0.604, 0.19, z, 0.208, 0.094, 3.79);
      for (let j = -2; j <= 2; j++)
        box(p, "!#eea83a", x + j * 0.86, 0.201, z - side * 2.33, 0.504, 0.024, 0.065);
      box(p, 0x153e4d, x, 2.972, z - side * 1.688, 4.215, 0.187, 0.063);
      mesh(p, planeG, line, x, 3.251, z - side * 1.76, 2.045, 0.501).rotation.y = side === 1 ? PI : 0;
      for (let j = -1; j < 2; j++) {
        const dx = x + 1.22 * j;
        box(p, 0x0c1218, dx, 2.294, z - side * 1.685, 0.556, 0.751, 0.059);
        ball(p, 0x111722, dx, 2.701, z - side * 1.699, 0.338, 0.397, 0.133);
      }
    }
    flat(p, 0xd09735, side * 3.072, 0.191, 0, 0.218, 23.12);
    for (let n = -4; n <= 4; n++) flat(p, 0x80551e, side * 3.072, 0.197, n * 2.518, 0.24, 0.106);
  }
  // Amber strips turn red as the player's footsteps build up, before a hunt.
  const warning = (site.warning = group(scene, site.x, 0, site.z));
  for (const side of [-1, 1])
    for (let n = -4; n <= 4; n++)
      box(warning, "!#e33122", side * 2.213, 3.64, n * 2.51, 0.137, 0.093, 1.945);
  batch(warning);
  freezeScenery(warning);
  warning.visible = false;
}
