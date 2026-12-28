"use strict";
// Nearby fittings share an instance buffer. A second skin follows the existing
// locker shell, leaving the original steel louvers and blue beacon exposed.
const propFinish17 = (() => {
  const sides = [-1, 1],
    steel = 0x596267,
    nickel = 0xaca893,
    oxide = 0x82442a,
    black = 0x172327,
    teal = 0x32616f;

  // Door and end panel share one enamel sheet. Keep corrosion independent of
  // the park seed so the positions of pickups and wildlife remain repeatable.
  const enamel = texture(768, 576, (c) => {
    let state = 17193;
    const noise = () => (state = (state * 16807) % 2147483647) / 2147483647;
    const paint = c.createLinearGradient(0, 0, 0, 576);
    for (const [stop, col] of [
      [0, "#162932"],
      [0.1, "#376a79"],
      [0.7, "#225160"],
      [0.91, "#25434a"],
      [1, "#302d27"],
    ])
      paint.addColorStop(stop, col);
    c.fillStyle = paint;
    c.fillRect(0, 0, 768, 576);
    for (let i = 0; i < 650; i++) {
      c.fillStyle = i % 3 ? "#0e1a2012" : "#d4f3f50b";
      c.fillRect(noise() * 768, noise() * 430, 1 + noise() * 9, noise() * 220);
    }
    // Rolled bead, vent recess and the old screen-printed keeper marking.
    c.strokeStyle = "#102429";
    c.lineWidth = 6;
    c.strokeRect(27, 28, 330, 520);
    c.strokeStyle = "#78a2a3";
    c.lineWidth = 2;
    c.strokeRect(32, 33, 320, 510);
    c.fillStyle = "#09151c";
    c.fillRect(74, 106, 236, 109);
    c.fillStyle = "#b8cfc5";
    c.font = "bold 26px monospace";
    c.textAlign = "center";
    c.fillText("S T A F F", 192, 80);
    c.fillRect(71, 66, 34, 4);
    c.fillRect(279, 66, 34, 4);
    // Hooked claw scrapes, with a sliver of exposed metal on the cut edge.
    for (let i = 0; i < 3; i++) {
      const x = 93 + i * 27,
        y = 262 - i * 6;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 12, y + 59, x + 92, y + 144 - i * 8);
      c.quadraticCurveTo(x + 7, y + 74, x, y);
      c.fillStyle = "#aca384";
      c.fill();
      c.save();
      c.translate(-2, 1);
      c.fillStyle = "#241911";
      c.fill();
      c.restore();
    }
    for (let i = 0; i < 160; i++) {
      const x = noise() * 768,
        y = i < 85 ? 575 - noise() ** 3 * 71 : noise() * 576;
      c.fillStyle = "#7a402679";
      c.fillRect(x, y, noise() * 4, noise() ** 3 * 85);
      for (let j = 0; j < 16; j++) {
        c.fillStyle = j % 3 ? "#643924bd" : "#b562318a";
        c.fillRect(
          x + noise() * 12 - 6,
          y + noise() * 9,
          noise() * 5,
          noise() * 4,
        );
      }
    }
    for (let i = 0; i < 16000; i++) {
      c.fillStyle = i % 2 ? "#d8cead29" : "#08131751";
      c.fillRect(noise() * 768, noise() * 576, noise() * 4, noise() * 2);
    }
  });
  const shell = new T.BoxGeometry(1.359, 2.49, 1.659),
    uv = shell.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setX(i, (i < 8 ? 0 : 0.5) + 0.005 + uv.getX(i) * 0.49);
  const skins = new T.InstancedMesh(
    shell,
    new T.MeshPhongMaterial({
      map: enamel,
      specular: 0x333d3e,
      shininess: 23,
    }),
    spots.length,
  );

  const fittings = [],
    models = new Map();
  function model(key, build) {
    if (models.has(key)) return models.get(key);
    const parts = [],
      o = new T.Object3D();
    function piece(color, x, y, z, w, h, d) {
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      o.updateMatrix();
      parts.push({ matrix: o.matrix.clone(), tint: new T.Color(color) });
    }
    build(piece);
    models.set(key, parts);
    return parts;
  }
  const locker = model("locker", (part) => {
    part(black, 0, 0.08, 0, 1.4, 0.16, 1.71);
    part(steel, 0, 2.465, 0, 1.49, 0.05, 1.78);
    for (const s of sides) {
      // Mount the pull on short steel returns above a recessed backplate.
      part(black, 0.685 * s, 1.16, -0.49 * s, 0.02, 0.46, 0.174);
      part(nickel, 0.769 * s, 1.16, -0.49 * s, 0.042, 0.262, 0.043);
      for (const k of sides) {
        part(
          steel,
          0.731 * s,
          1.16 + k * 0.135,
          -0.49 * s,
          0.098,
          0.039,
          0.046,
        );
        part(
          nickel,
          0.699 * s,
          1.16 + k * 0.191,
          -0.49 * s,
          0.015,
          0.023,
          0.023,
        );
        part(teal, 0.695 * s, 1.8 + k * 0.248, 0, 0.042, 0.047, 1.094);
      }
      for (const y of [0.45, 1.23, 2.1]) {
        part(steel, 0.692 * s, y, 0.663 * s, 0.033, 0.122, 0.173);
        part(oxide, 0.716 * s, y, 0.707 * s, 0.043, 0.156, 0.05);
        part(nickel, 0.718 * s, y, 0.602 * s, 0.02, 0.029, 0.029);
      }
      part(steel, 0.69 * s, 0.287, 0, 0.021, 0.166, 1.311);
      for (const x of [-0.44, 0, 0.44]) {
        part(black, x, 1.28, 0.834 * s, 0.108, 1.887, 0.015);
        part(teal, x, 1.29, 0.847 * s, 0.079, 1.823, 0.032);
      }
    }
  });
  const medical = model("crate", (part) => {
    part(black, 0, 0.786, 0, 1.252, 0.021, 0.836);
    for (const s of sides) {
      part(steel, s * 0.49, 0.949, 0, 0.059, 0.017, 0.89);
      part(black, s * 0.44, 0.039, 0, 0.14, 0.072, 0.854);
      part(steel, 0.624 * s, 0.52, 0, 0.026, 0.212, 0.474);
      part(black, 0.646 * s, 0.512, 0, 0.02, 0.144, 0.392);
      part(nickel, 0.687 * s, 0.517, 0, 0.032, 0.037, 0.315);
      for (const k of sides) {
        part(steel, 0.656 * s, 0.517, 0.159 * k, 0.087, 0.063, 0.036);
        part(steel, 0.49 * s, 0.76, 0.459 * k, 0.115, 0.234, 0.036);
        part(black, 0.49 * s, 0.745, 0.481 * k, 0.081, 0.151, 0.018);
        part(nickel, 0.49 * s, 0.736, 0.497 * k, 0.053, 0.131, 0.019);
        part(oxide, 0.49 * s, 0.801, 0.501 * k, 0.101, 0.034, 0.024);
      }
    }
  });
  function post(h) {
    return model(h, (part) => {
      part(black, 0, 0.065, 0, 0.392, 0.13, 0.392);
      part(steel, 0, 0.31, 0, 0.207, 0.404, 0.207);
      part(oxide, 0, 0.534, 0, 0.235, 0.053, 0.235);
      part(steel, 0, h - 0.246, 0, 0.429, 0.065, 0.429);
      part(black, 0, h - 0.317, 0, 0.246, 0.084, 0.246);
      part(steel, 0, h + 0.349, 0, 0.408, 0.082, 0.408);
      part(oxide, 0, h + 0.415, 0, 0.16, 0.055, 0.16);
      for (const s of sides) {
        part(0xb29254, 0, 0.82 + s * 0.052, 0, 0.128, 0.058, 0.128);
        for (const k of sides) {
          part(steel, 0.173 * s, h, 0.173 * k, 0.025, 0.431, 0.025);
          part(oxide, 0.145 * s, 0.147, 0.145 * k, 0.044, 0.035, 0.044);
        }
      }
    });
  }
  for (const item of spots) fittings.push({ item, parts: locker });
  for (const item of crates) fittings.push({ item, parts: medical });
  for (const item of lamps)
    if (item.aura && item.h <= 6) fittings.push({ item, parts: post(item.h) });

  // Every visible group is within two radii of every other one. This gives
  // a safe upper bound on simultaneous instances without storing the whole park.
  const range = compactGPU ? 12 : 16;
  let capacity = 0;
  for (const { item } of fittings) {
    let count = 0;
    for (const { item: b, parts } of fittings)
      if ((item.x - b.x) ** 2 + (item.z - b.z) ** 2 <= 4 * range * range)
        count += parts.length;
    capacity = Math.max(capacity, count);
  }
  const metal = new T.InstancedMesh(geometries.box, staticLit, capacity),
    matrix = new T.Matrix4();
  for (const mesh of [metal, skins]) {
    mesh.visible = mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  function frame() {
    const eye = cam.position;
    let changed = false;
    for (const f of fittings) {
      const { x, z, root } = f.item;
      const near =
        (!root || root.visible) &&
        (x - eye.x) ** 2 + (z - eye.z) ** 2 < range * range;
      if (near !== f.active) {
        f.active = near;
        changed = true;
      }
    }
    if (!changed) return;
    metal.count = skins.count = 0;
    for (const f of fittings) {
      if (!f.active) continue;
      const { x, z } = f.item;
      if (f.parts === locker)
        skins.setMatrixAt(skins.count++, matrix.makeTranslation(x, 1.25, z));
      for (const part of f.parts) {
        matrix.copy(part.matrix);
        matrix.elements[12] += x;
        matrix.elements[14] += z;
        metal.setMatrixAt(metal.count, matrix);
        metal.setColorAt(metal.count++, part.tint);
      }
    }
    for (const mesh of [metal, skins]) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
    if (metal.visible) metal.instanceColor.needsUpdate = true;
  }
  return { frame, door:skins };
})();
