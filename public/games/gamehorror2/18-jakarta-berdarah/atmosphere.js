"use strict";
// Visual detail has its own random sequence so scenery never changes a saved route.
let artSeed = 7328;
function grain() {
  artSeed = (Math.imul(artSeed, 1664525) + 1013904223) >>> 0;
  return artSeed / 4294967296;
}
const artPick = (a) => a[Math.floor(grain() * a.length)];
let forkLight;
function monsoon() {
  const w = mobile ? 1280 : 2048,
    h = w / 2;
  const skyMap = texture(w, h, (c) => {
    // Bake a tileable multiscale cloud field once, with low clouds stretched along the horizon.
    const tmp = document.createElement("canvas");
    c.fillStyle = "#000";
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    for (let n = 0; n < 7; n++) {
      const x = 12 << n,
        y = 7 << n;
      tmp.width = x + 1;
      tmp.height = y + 1;
      const tc = tmp.getContext("2d"),
        s = tc.createImageData(x + 1, y + 1);
      for (let j = 0; j <= y; j++)
        for (let i = 0; i <= x; i++) {
          const k = 4 * (i + j * (x + 1));
          s.data[k] = i === x ? s.data[k - 4 * x] : grain() * 255;
          s.data[k + 3] = 255;
        }
      tc.putImageData(s, 0, 0);
      c.globalAlpha = [0.31, 0.234, 0.18, 0.13, 0.08, 0.047, 0.019][n];
      c.drawImage(tmp, 0.5, 0.5, x, y, 0, 0, w, h * 0.51);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    const img = c.getImageData(0, 0, w, Math.ceil(h * 0.51)),
      data = img.data;
    // The city lights on the horizon have the same longitude on every scanline.
    const cityLight = new Float32Array(w),
      amber = new Float32Array(w);
    for (let i = 0; i < w; i++) {
      const u = (i / w) * 2 * PI;
      cityLight[i] = 0.35 + 0.65 * Math.cos(u * 5 + 1) ** 4;
      amber[i] = 0.34 + 0.66 * Math.cos(u * 2.5 - 2) ** 6;
    }
    for (let j = 0; j < img.height; j++) {
      const v = (0.5 - j / h) * PI,
        haze = Math.exp(-v * v * 12),
        low = Math.exp(-v * v * 84);
      for (let i = 0; i < w; i++) {
        const k = (i + j * w) * 4,
          u = (i / w) * 2 * PI;
        const r2 = ((u - 4.7) * 0.92) ** 2 + (v - 0.397) ** 2,
          cloud = data[k] / 255,
          gap = clamp((0.6 - cloud) * 4.3, 0, 1),
          rim = clamp(1 - Math.abs(0.51 - cloud) * 9, 0, 1);
        const halo = 0.012 / (r2 + 0.012),
          light = halo * (0.2 + 0.72 * gap + 0.69 * rim);
        const fleck = grain();
        const core =
          r2 >= 0.0028
            ? 0
            : clamp((0.0028 - r2) * 3000, 0, 1) *
              (0.25 + 0.66 * gap) *
              (0.73 + 0.24 * fleck + 0.05 * Math.sin(u * 480 + v * 250));
        const horizonGlow = cityLight[i] * haze * (0.26 + 0.74 * gap);
        const warm = horizonGlow * amber[i];
        const grainVal = grain() * 4 + 5 * gap;
        const edge = 12 * rim * (haze + halo);
        data[k] = 5 + grainVal + light * 101 + core * 146 + warm * 185 + edge + low * 8;
        data[k + 1] =
          11 + grainVal + light * 131 + core * 123 + horizonGlow * 65 + edge + haze * 18 + 12 * gap;
        data[k + 2] =
          20 + grainVal + light * 141 + core * 93 + horizonGlow * 40 + edge + haze * 23 + 18 * gap;
        data[k + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    // A broken skyline beyond the geometry cutoff, with antennae and individual office floors.
    c.save();
    c.scale(w / 2048, w / 2048);
    for (let layer = 0; layer < 2; layer++) {
      c.globalAlpha = layer ? 0.92 : 0.59;
      for (let x = 0; x < 2048;) {
        const bw = 8 + Math.floor(grain() * 19),
          y = 494 - Math.floor((layer ? 42 : 93) * grain() ** 2);
        c.fillStyle = layer ? "#192833" : "#27333e";
        c.fillRect(x, y, bw, 535 - y);
        c.fillRect(x + bw * 0.17, y - 5, bw * 0.65, 6);
        if (grain() < 0.3) {
          c.fillRect(x + bw / 2, y - 20, 1, 19);
          c.fillStyle = "#ff7251";
          c.fillRect(x + bw / 2, y - 21, 1.7, 1.7);
        }
        for (let a = 2; a < bw - 1; a += 3)
          for (let b = y + 2; b < 511; b += 4)
            if (grain() < 0.18) {
              c.fillStyle = artPick(["#edb77c", "#9ec3c9", "#597d8b"]);
              c.fillRect(x + a, b, 1.65, 1.25);
            }
        x += bw + Math.floor(grain() * 7);
      }
    }
    c.restore();
    const fog = c.createLinearGradient(0, h * 0.405, 0, h * 0.5);
    fog.addColorStop(0, "#24394100");
    fog.addColorStop(1, "#243d42");
    c.fillStyle = fog;
    c.fillRect(0, h * 0.405, w, h);
  });
  skyMap.wrapS = T.RepeatWrapping;
  // Render lightning only during existing weather flashes.
  const branches = [];
  function branch(x, y, z, len, split) {
    for (let i = 0; i < len; i++) {
      const a = x + (grain() - 0.53) * (split ? 6 : 9),
        b = y - 1.3 - grain() * 3;
      branches.push(x, y, z, a, b, z);
      if (split && grain() < 0.19) branch(a, b, z, 6, false);
      x = a;
      y = b;
    }
  }
  for (let a of [-0.16, 1.46, 2.98, 4.28]) {
    const start = branches.length;
    branch(0, 107, -165, 37, true);
    for (let k = start; k < branches.length; k += 3) {
      const x = branches[k],
        z = branches[k + 2];
      branches[k] = x * Math.cos(a) + z * Math.sin(a);
      branches[k + 2] = z * Math.cos(a) - x * Math.sin(a);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(branches, 3));
  forkLight = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ fog: false, transparent: true, depthWrite: false, color: 0xc6edff }),
  );
  forkLight.visible = false;
  scene.add(forkLight);
  return skyMap;
}
function officeGlass(type) {
  // Shared facade variants retain the original local wall surfaces beneath new deep window reveals.
  const map = texture(512, 512, (c, w, h) => {
    c.drawImage(cityTiles[type ? 1 : 0].image, 0, 0);
    const rows = type ? 6 : 5,
      cols = type ? 10 : 8;
    for (let j = 0; j < rows; j++) {
      const y = (j * h) / rows,
        dy = h / rows;
      c.fillStyle = "#0b141a96";
      c.fillRect(0, y, w, dy * 0.1);
      c.fillStyle = "#8e928363";
      c.fillRect(0, y + dy - 2, w, 2);
      const busy = grain() > 0.8;
      for (let i = 0; i < cols; i++) {
        const x = (i * w) / cols,
          dx = w / cols,
          lit = grain() < (busy ? 0.42 : 0.092);
        const warm = grain() > 0.34;
        c.fillStyle = lit ? "#111820" : artPick(["#06101b88", "#0711164d", "#53688226", "#0008166b"]);
        c.fillRect(x + 1, y + 4, dx - 2, dy - 6);
        if (lit) {
          const g = c.createLinearGradient(x, y, x, y + dy);
          g.addColorStop(0, warm ? "#ffd792" : "#c4f2fc");
          g.addColorStop(0.55, warm ? "#b17749" : "#6999ab");
          g.addColorStop(1, "#172932");
          c.globalAlpha = 0.5 + grain() * 0.48;
          c.fillStyle = g;
          c.fillRect(x + 3, y + 9, dx - 6, dy - 15);
          c.fillStyle = warm ? "#fff2bd" : "#d6ffff";
          c.fillRect(x + 8, y + 13, dx * 0.6, 2);
          c.fillStyle = "#132026bc";
          c.fillRect(x + grain() * dx * 0.5 + 3, y + dy * 0.69, dx * 0.34, dy * 0.26);
          if (grain() < 0.6) for (let k = 0; k < 6; k++) c.fillRect(x + 2, y + 10 + k * 5, dx - 4, 2);
          c.globalAlpha = 1;
          // Desks, privacy blinds, one figure in an otherwise quiet office.
          const room = (i * 7 + j * 11 + type) % 5;
          c.fillStyle = "#0c1822d1";
          if (room === 1 || room === 4) {
            c.fillRect(x + dx * 0.38, y + dy * 0.58, dx * 0.37, dy * 0.13);
            c.fillRect(x + dx * 0.54, y + dy * 0.7, dx * 0.055, dy * 0.09);
            c.fillRect(x + dx * 0.24, y + dy * 0.77, dx * 0.66, dy * 0.18);
          } else if (room === 2) {
            c.beginPath();
            c.ellipse(x + dx * 0.37, y + dy * 0.49, dx * 0.063, dy * 0.052, 0, 0, Math.PI * 2);
            c.fill();
            c.beginPath();
            c.ellipse(x + dx * 0.37, y + dy * 0.718, dx * 0.11, dy * 0.19, 0, 0, Math.PI * 2);
            c.fill();
          }
        } else if ((i * 5 + j * 17 + type) % 13 === 0) {
          c.fillStyle = "#141d23";
          c.fillRect(x + 5, y + dy * 0.32, dx * 0.79, dy * 0.43);
          c.fillStyle = "#6a82824d";
          c.fillRect(x + 5, y + dy * 0.72, dx * 0.79, 3);
          c.fillStyle = "#ffa05a8f";
          c.fillRect(x + dx * 0.67, y + dy * 0.44, 3, 2);
        }
        c.fillStyle = "#0e1920bc";
        c.fillRect(x, y, 2, dy);
        c.fillRect(x + dx * 0.56, y, 1, dy);
        c.fillStyle = "#a1b4b754";
        c.fillRect(x + 2, y, 1, dy);
      }
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(1, type === 2 ? 2 : 1);
  return new T.MeshBasicMaterial({ map });
}
function crown(root, x, z, h, top=h, type=0) {
  const metal = artPick([0x454c4c, 0x2b3941, 0x514940]),
    p = group(root, x, 0, z);
  const trim = artPick(["!#dea771", "!#659ca3", "!#943c32", 0x32454b]);
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) box(p, metal, s * 11.95, (h + 5) / 2, q * 11.92, 0.48, h - 5, 0.49);
    if (h > 20) {
      box(p, metal, s * 5, (h + 5) / 2, 12.04, 0.31, h - 5, 0.45);
      box(p, metal, s * 12.04, (h + 5) / 2, 0, 0.45, h - 5, 0.89);
    }
    box(p, trim, 0, h - 0.6, s * 12.13, 23.9, 0.14, 0.2);
    box(p, trim, s * 12.13, h - 0.6, 0, 0.2, 0.14, 23.9);
  }
  // Project the service ledge beyond the glass. These pieces join the
  // existing opaque batches, with the street atlas supplying the fan grille.
  const style = Math.abs(lot(x, z) * 7) % 5;
  for (let side of [-1, 1]) {
    const q = group(p);
    q.rotation.y = (side * PI) / 2;
    const y = 5.6 + (style % 3) * 0.31;
    box(q, 0x20292d, 0, y, 12.21, 23.71, 0.24, 0.73);
    box(q, 0x6d726e, 0, y + 0.132, 12.49, 23.76, 0.061, 0.19);
    if (style === 3 || style === 0) {
      for (let k = 0; k < 2; k++) {
        const u = (style === 3 ? 1 : -1) * (5.41 + 1.64 * k);
        box(q, 0x5b6566, u, y + 0.584, 12.29, 1.43, 0.88, 0.56);
        card(q, 15, u, y + 0.59, 12.58, 1.36, 0.804);
      }
    }
    if (!mobile && h > 15)
      for (let j = -2; j <= 2; j++) {
        box(q, metal, 4.22 * j, (y + h) / 2, 12.175, 0.107, h - y, 0.24);
      }
  }
  if(top>=30){
    const mast=group(p,type===1?-6.18:0,top,type===1?-.84:0);
    if(type!==1){
      box(mast,metal,0,1,0,9,2,7);
      box(mast,0x25313b,0,2,0,7,1,5);
    }
    box(mast,metal,1,6,0,.19,11,.19);
    box(mast,"!#ff3629",1,11.6,0,.48,.55,.48);
    for(let i=0;i<3;i++)box(mast,metal,1,5+i*2,0,3.6-i,.17,.21);
  }else if(type===2){
    cyl(p,0x523a2b,4,top+1.54,4,2.45,3.08,2.45);
    cyl(p,0x292c2d,4,top+3.14,4,2.52,.25,2.52);
  }
}

// Two reusable billboard batches for the entire city. Wind carries ash and smoke in the same direction.
let fireGlints, fireSmoke;
const billboard = new T.Object3D(),
  lightTint = new T.Color(),
  lookToCamera = new T.Quaternion();
function initMist() {
  const soot = texture(128, 128, (c) => {
    for (let j = 0; j < 86; j++) {
      const a = grain() * 2 * PI,
        d = grain() ** 0.6 * 40;
      const x = 64 + Math.sin(a) * d,
        y = 64 + Math.cos(a) * d;
      const grad = c.createRadialGradient(x, y, 1, x, y, 14 + grain() * 10);
      grad.addColorStop(0, "#17181bb3");
      grad.addColorStop(1, "#0e111800");
      c.fillStyle = grad;
      c.fillRect(x - 25, y - 25, 50, 50);
    }
  });
  function pool(map, alpha, blend, count) {
    const m = new T.InstancedMesh(
      planeG,
      new T.MeshBasicMaterial({
        map,
        opacity: alpha,
        transparent: true,
        depthWrite: false,
        blending: blend,
        fog: blend === T.NormalBlending,
      }),
      count,
    );
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.frustumCulled = false;
    scene.add(m);
    return m;
  }
  fireGlints = pool(glowMap, 1, T.AdditiveBlending, lamps.length + blazes.length * 17 + 320);
  fireSmoke = pool(soot, 0.42, T.NormalBlending, blazes.length * 5 + 60);
  fireSmoke.renderOrder = -1;
  for (const b of blazes) b.phase = grain() * 8;
}
function puff(m, x, y, z, w, h, color, energy, angle = 0) {
  if (m.count >= m.instanceMatrix.count) return;
  const index = m.count++;
  billboard.position.set(x, y, z);
  billboard.scale.set(w, h, 1);
  billboard.quaternion.copy(lookToCamera);
  if (angle) billboard.rotateZ(angle);
  billboard.updateMatrix();
  m.setMatrixAt(index, billboard.matrix);
  m.setColorAt(index, lightTint.setHex(color).multiplyScalar(energy));
}
function driftingSmoke(t) {
  fireGlints.count = fireSmoke.count = 0;
  lookToCamera.copy(camera.quaternion);
  const v = camera.position;
  if (streetFog) streetFog.count = 0;
  for (const a of lamps) {
    const d = (a.x - v.x) ** 2 + (a.z - v.z) ** 2;
    if (streetFog && d < 1764)
      streetFog.setMatrixAt(streetFog.count++, fogPlacement.makeTranslation(a.x, a.y - 3.208, a.z));
    if (d < 2116) puff(fireGlints, a.x, a.y, a.z, 4, 4, 0xffac54, Math.min(1, (2116 - d) / 900));
    if (d > 19 && d < (mobile ? 460 : 750)) {
      // Mist caught beneath the lamp, soft enough to preserve enemy contrast.
      const rain = monsoonPhase.value.w;
      puff(fireGlints, a.x, 4.31, a.z, 3.18, 6.85, 0xffb468, 0.1 * rain);
      if (!mobile) puff(fireGlints, a.x, 1.22, a.z, 6.82, 3.25, 0xffcb8e, 0.055 * rain);
    }
  }
  if (streetFog) streetFog.instanceMatrix.needsUpdate = true;
  for (const b of blazes) {
    const d = (b.x - v.x) ** 2 + (b.z - v.z) ** 2;
    if (d > 2304) continue;
    const fade = Math.min(1, (2304 - d) / 950),
      clock = t + b.phase;
    puff(
      fireGlints,
      b.x,
      b.y,
      b.z,
      6.4,
      6.4,
      0xff490c,
      fade * (opt.calm ? 0.81 : 0.83 + 0.14 * Math.sin(clock * 16)),
    );
    const count = opt.quality === 0 ? 5 : 8;
    for (let i = 0; i < count; i++) {
      const u = (clock * 1.24 + i / count) % 1;
      const x = b.x + 0.74 * Math.sin(i * 2.38) + u * 0.22,
        z = b.z + 0.76 * Math.cos(i * 2.38);
      puff(
        fireGlints,
        x,
        b.y - 0.33 + u * 2,
        z,
        1.21,
        3,
        i % 2 ? 0xff560e : 0xffba35,
        fade * (1 - u ** 2) * 1.24,
        0.22 * Math.sin(clock * 6 + i),
      );
      const a = (clock * 0.54 + i * 0.63) % 1;
      puff(fireGlints, x + a * 1.42, b.y + a * 4.5, z, 0.055, 0.186, 0xffad46, fade * (1 - a) * 3, -0.31);
    }
    const wisps = opt.quality === 0 ? 3 : 5;
    for (let i = 0; i < wisps; i++) {
      const u = (clock * 0.22 + i / wisps) % 1,
        scale = (2.39 + u * 4.1) * Math.sin(u * PI) ** 0.46 * fade;
      puff(fireSmoke, b.x + u * u * 2.76, b.y + 0.33 + u * 6, b.z, scale, scale, 0xffffff, 1, u * 3 + i);
    }
  }
  pulseCity(t);
  fuelFrame(t);
  for (const m of [fireSmoke, fireGlints]) {
    m.visible = m.count > 0;
    if (m.visible) {
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
  }
}
