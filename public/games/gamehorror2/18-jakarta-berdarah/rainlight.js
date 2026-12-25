"use strict";
// Reuse the rain tile on batched geometry, including cars and hospital interiors.
// No screen capture, secondary camera or additional shadow maps.
function wetSurfaces(tile) {
  citySurface(
    litBatch,
    tile,
    `
   vec3 n=abs(normalize(cross(dFdx(vCity),dFdy(vCity))));
   vec2 uv=vec2(mix(vCity.x,vCity.z,step(n.z,n.x)),vCity.y);
   uv=mix(uv,vCity.xz,step(.62,n.y));
   vec3 scaleNoise=texture2D(uGrain,uv*.41).rgb;
   vec3 fine=${mobile ? "scaleNoise" : "texture2D(uGrain,uv*1.62).rgb"};
   float facing=abs(dot(normal,normalize(vViewPosition)));
   float edge=pow(max(0.,1.-facing),3.);
   float patina=smoothstep(.28,.69,scaleNoise.r);
   float streak=smoothstep(.39,.73,scaleNoise.b);
   float dirt=.6+.23*patina+.1*streak+.31*(fine.g-.4);
   float contact=smoothstep(.01,.77,vCity.y);
   vec3 c=outgoingLight*dirt*(.64+.36*contact);
   // Bounce from the pavement under concrete ledges.
   c+=vec3(.012,.021,.024)*n.y*(.48+patina)*step(3.,vCity.y)*step(.0,-normal.y);
   // Shoulder on the flashlight, so white paint keeps its scratches.
   float hi=max(c.x,max(c.y,c.z));
   c*=1./(1.+max(0.,hi-.29)*1.18);
   vec3 refl=vec3(.044,.091,.127)*(.3+.7*scaleNoise.r);
   float damp=uStorm.w*(.41+.59*streak)*(.52+fine.g);
   c+=refl*edge*damp;
   float floorMask=step(.8,n.y)*(1.-step(.159,vCity.y))*step(.14,vCity.y);
   c+=floorMask*vec3(.012,.047,.04)*edge*(.5+fine.g);
   outgoingLight=c;
 `,
  );
  litBatch.customProgramCacheKey = () => "weatheredPaint";
}
let rainAtlas, patientShadow, shadowSpill;
const strips = [];
function ink(parent, id, x, y, z, w, h, angle = 0) {
  const m = mesh(parent, strips[id], rainAtlas, x, y, z, w, h);
  m.rotation.y = angle;
  return m;
}
function wetAtlas() {
  let seed = 729;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const map = texture(512, 1024, (c) => {
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(0, i * 128);
      c.beginPath();
      c.rect(0, 0, 512, 128);
      c.clip();
      const g = c.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, "#0a141a");
      g.addColorStop(0.52, "#415861");
      g.addColorStop(1, "#0b1719");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 128);
      if (i < 2) {
        for (let j = 0; j < 14; j++) {
          const y = 18 + Math.floor(r() * 74),
            x = j * 40;
          c.fillStyle = "#0d1c24ae";
          c.fillRect(x, y, 42, 128 - y);
          for (let k = 0; k < 5; k++)
            for (let a = 0; a < 4; a++)
              if (r() < 0.38) {
                c.fillStyle = r() < 0.4 ? "#f2bc743a" : "#97c1d332";
                c.fillRect(x + a * 9 + 2, y + 4 + k * 11, 5, 6);
              }
        }
        c.fillStyle = "#040d13bb";
        for (const x of [94, 358]) {
          c.beginPath();
          c.roundRect(x, 76, 65, 50, 10);
          c.fill();
        }
        if (i === 0)
          for (let j = 0; j < 10; j++) {
            c.fillStyle = "#80513699";
            c.fillRect(0, 5 + j * 12, 512, 1);
          }
        c.save();
        c.rotate(-0.23);
        c.fillStyle = "#bce4ee1a";
        c.fillRect(-50, 99, 690, 25);
        c.fillRect(-50, 128, 690, 6);
        c.restore();
        for (let j = 0; j < 370; j++) {
          const x = 512 * r(),
            y = 128 * r(),
            size = 0.6 + 1.3 * r();
          c.fillStyle = "#0307189c";
          c.fillRect(x, y, size, 1 + r() * 5);
          c.fillStyle = "#cefcff75";
          c.fillRect(x, y, size, 1);
        }
      } else if (i === 2) {
        c.fillStyle = "#9f1812";
        c.fillRect(0, 0, 512, 128);
        for (let j = 0; j < 5; j++) {
          c.fillStyle = j === 4 ? "#e57728" : "#ef3524";
          c.fillRect(8 + j * 101, 14, 94, 79);
          c.fillStyle = "#ffb592";
          c.fillRect(13 + j * 101, 22, 83, 12);
        }
        for (let j = 0; j < 125; j++) {
          c.fillStyle = "#38151566";
          c.fillRect(4 * j, 0, 2, 128);
        }
      } else {
        const labels = [
          ["A   /   93 FM", "#ffd679"],
          ["B   /   93 FM", "#ffd679"],
          ["GAMBIR    •    PLATFORM  02", "#cbf4e9"],
          ["EMERGENCY   /   119", "#e55745"],
          ["TRIAGE     •     ISOLATION", "#99ebdb"],
        ];
        const [str, col] = labels[i - 3];
        c.fillStyle = "#071819";
        c.fillRect(0, 0, 512, 128);
        c.fillStyle = col;
        c.font = "bold 78px Arial";
        c.textAlign = "center";
        c.fillText(str, 256, 91, 477);
        for (const y of [5, 119]) c.fillRect(6, y, 500, 3);
        for (let j = 0; j < 128; j += 4) {
          c.fillStyle = "#07121a44";
          c.fillRect(0, j, 512, 1);
        }
      }
      for (let j = 0; j < 2100; j++) {
        c.fillStyle = j % 2 ? "#d5ffff23" : "#03081748";
        c.fillRect(r() * 512, r() * 128, r() * 4, 1);
      }
      c.restore();
    }
  });
  rainAtlas = new T.MeshBasicMaterial({ map });
  for (let i = 0; i < 8; i++) {
    const geo = new T.PlaneGeometry(),
      uv = geo.attributes.uv;
    for (let k = 0; k < 4; k++) uv.setY(k, (7 - i + 0.018 + 0.964 * uv.getY(k)) / 8);
    strips.push(geo);
  }
}
function rearWindow(p, w, d, bus) {
  const z = -d * 0.5;
  if (!bus) {
    ink(p, 0, 0, 1.439, -1.364, 1.55, 0.763, PI).rotateX(-0.812);
    for (let k = 0; k < 2; k++)
      box(p, 0x181d21, 0, 1.23 + k * 0.423, -1.594 + 0.435 * k, 1.57, 0.04, 0.042);
    box(p, 0x12171a, 0.11, 1.276, -1.565, 0.71, 0.04, 0.032).rotation.z = 0.088;
    box(p, 0x101b23, 0, 0.81, z - 0.021, 0.73, 0.284, 0.045);
    box(p, 0xa9a193, 0, 0.97, z - 0.036, 1.58, 0.025, 0.055);
    box(p, 0x414d53, 0, 1.12, z - 0.023, 1.78, 0.049, 0.071);
    box(p, 0xaeb6ae, 0, 1.062, z - 0.055, 0.106, 0.053, 0.022);
    box(p, 0x1e252a, 0, 1.062, z - 0.069, 0.062, 0.028, 0.013);
    box(p, 0xa9b3b2, 0.584, 1.056, z - 0.044, 0.221, 0.027, 0.019);
    box(p, 0x262f33, -0.53, 1.81, -0.74, 0.018, 0.35, 0.018).rotation.x = -0.43;
  }
  for (const s of [-1, 1]) ink(p, 2, s * w * 0.34, 0.84, z - 0.035, 0.47, 0.19, PI);
}
function setupRainlight() {
  printEvidence();
  const root = group(scene);
  zones.push({ root, x: -4.67, z: 135.39, r: 5 });
  const van = group(root, -4.67, 0, 135.39);
  van.rotation.y = 0.17;
  ink(van, 1, 0, 1.831, 2.212, 1.97, 0.946).rotation.x = -0.637;
  ink(van, 1, 1.052, 1.827, 1.55, 1.17, 0.72, PI / 2);
  ink(van, 6, 1.101, 0.883, -0.45, 1.64, 0.229, PI / 2);
  for (const s of [-1, 1]) {
    box(van, 0x434849, s * 1.078, 1.403, -0.94, 0.024, 0.055, 3.74);
    for (let k = 0; k < 3; k++)
      box(van, 0x44494a, s * 1.087, 1.389, -2.62 + k * 1.51, 0.026, 1.98, 0.025);
    box(van, 0x252e2e, s * 1.087, 0.402, 0, 0.093, 0.087, 2.81);
    for (let j = 0; j < 7; j++)
      box(van, 0x817969, s * 0.8 + 0.054 * (j - 3), 0.974, 2.909, 0.012, 0.244, 0.01);
  }
  streetEvidence(root);
  batch(root);
  // A figure inside the front cab, mirrored on the wet road before it rises.
  const shade = group(scene);
  const material = "!#080f13";
  const contour = (m, ...args) => mesh(m, simpleRound, ...args);
  for (const side of [-1, 1]) {
    contour(shade, "!#c0dbd4", side * 0.057, 0.211, 0.11, 0.02, 0.011, 0.016);
    contour(shade, material, side * 0.123, 0.179, 0, 0.063, 0.091, 0.064);
  }
  contour(shade, material, 0.265, 0.119, 0.026, 0.123, 0.153, 0.074);
  for (let i = 0; i < 5; i++) {
    const angle = (i - 2) * 0.225;
    box(
      shade,
      material,
      0.263 + Math.sin(angle) * 0.156,
      0.19 + 0.045 * Math.cos(angle),
      0.021,
      0.023,
      0.113 + 0.039 * Math.cos(angle),
      0.028,
    ).rotation.z = -angle;
  }
  box(shade, material, 0.226, -0.018, 0.023, 0.079, 0.25, 0.075).rotation.z = 0.31;
  contour(shade, material, 0, 0.19, 0, 0.285, 0.37, 0.24);
  contour(shade, material, 0, -0.088, 0, 0.56, 0.32, 0.25);
  box(shade, material, 0.12, -0.024, 0, 0.23, 0.156, 0.14);
  batch(shade);
  patientShadow = shade;
  shadowSpill = shade.clone();
  scene.add(shadowSpill);
  shadowSpill.scale.set(1.16, -2.82, 0.035);
  shadowSpill.rotation.x = PI / 2;
  const opacity = (shadowSpill.children[0].material = basicBatch.clone());
  opacity.transparent = true;
  opacity.opacity = 0.48;
  opacity.depthWrite = false;
  opacity.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
  float broken=fract(sin(dot(floor(gl_FragCoord.xy*vec2(.083,.72)),vec2(17.21,35.11)))*765.32);
  diffuseColor.a*=.35+.65*broken;
  #include <opaque_fragment>`,
    );
  };
  const station = group(scene, 120, 0, 0);
  // Segmented soffit at the transfer concourse with recessed service lights.
  for (let j = -5; j <= 5; j++) {
    const z = j * 3.2;
    box(station, j % 2 ? 0x43575d : 0x344850, 0, 7.414, z, 7.84, 0.088, 3.14);
    box(station, 0x131e25, 0, 7.24, z, 1.17, 0.17, 1.3);
    if (j % 3 !== 1) {
      box(station, "!#93cbbd", 0, 7.14, z, 1, 0.039, 1.12);
      for (let v = -1; v <= 1; v++) box(station, 0x334342, 0, 7.11, z + v * 0.31, 1.02, 0.029, 0.037);
    }
  }
  zones.push({ root: station, x: 120, z: 0, r: 13 });
  for (const s of [-1, 1]) {
    const x = s * 5.4;
    solid(120 + x, 0, 1.12, 0.5, 2.7);
    // Rail service conduits, braces and hazard stripes under the viaduct.
    for (let j = 0; j < (mobile ? 1 : 3); j++)
      box(station, 0x55676b, s * (1.55 + 0.24 * j), 7.295, -2, 0.133, 0.196, 52);
    for (let j = -1; j <= 1; j++) {
      const z = j * 10;
      box(station, 0x203942, s * 2.2, 7.065, z, 4.41, 0.3, 0.393);
      box(station, 0x132f34, s * 3.42, 6.915, z, 0.52, 0.18, 5.54);
      box(station, "!#92dcc7", s * 3.42, 6.817, z, 0.27, 0.057, 5.12);
    }
    for (let k = -1; k <= 0; k++) {
      const z = 8 + k * 20;
      for (let j = 0; j < 7; j++)
        box(station, j % 2 ? 0xb58234 : 0x1c2424, s * 3.65, 0.28 + j * 0.176, z, 0.947, 0.18, 1.268);
    }
    box(station, 0x233032, x, 1.15, 0, 0.49, 2.3, 0.38);
    box(station, 0x4b6567, x, 1.436, 0, 1.13, 0.936, 0.49);
    box(station, 0x202b2f, x, 2.36, 0, 1.98, 0.73, 0.36);
    box(station, 0x344343, x, 2.94, 0, 0.072, 1.25, 0.072);
    for (let j = 0; j < 8; j++) box(station, 0x0a1114, x, 1.19 + j * 0.052, 0, 1.03, 0.024, 0.54);
    for (const side of [-1, 1]) {
      ink(station, s < 0 ? 3 : 4, x, 2.36, side * 0.19, 1.87, 0.64, side < 0 ? PI : 0);
      box(station, "!#80ffc7", x, 1.72, side * 0.253, 0.85, 0.084, 0.021);
    }
    for (let j = 0; j < 12; j++) flat(station, 0xac8742, s * (j * 0.41 + 0.6), 0.029, 0, 0.295, 0.11);
    box(station, 0x293836, x, 3.9, 0, 0.065, 2.7, 0.065);
    box(station, 0x304140, x * 0.6, 3.64, 0, 4.42, 0.13, 0.2);
  }
  for (const s of [-1, 1]) ink(station, 5, 0, 3.62, s * 0.17, 6.57, 0.94, s < 0 ? PI : 0);
  failedTransfer(station);
  batch(station);

  const ward = group(scene, 100, 0, 60);
  zones.push({ root: ward, x: 100, z: 60, r: 15 });
  for (let j = -1; j <= 1; j++) {
    for (let k = 0; k < 4; k++) box(ward, 0x313b3b, j * 3 + k * 0.17, 4.415, 0, 0.09, 0.105, 22);
    for (let k = -2; k <= 2; k++) {
      box(ward, 0x293736, j * 3, 4.233, k * 4, 1.81, 0.168, 0.51);
      if (k !== -1 || j === 1)
        for (let s of [-1, 1]) box(ward, "!#9cccc5", j * 3, 4.145, k * 4 + s * 0.115, 1.63, 0.04, 0.06);
    }
  }
  for (let j = 0; j < 2; j++) {
    const x = j ? 4.6 : -4.6;
    solid(100 + x, 55, 2.91, 0.12, 2.52);
    ink(ward, 7, x, 2.72, -5, 3.29, 0.63);
    for (let s of [-1, 1]) box(ward, 0x343532, x + s * 1.47, 3.59, -5, 0.039, 1.78, 0.041);
    // Corrugated curtain folded from one continuous strip.
    const curtain = new T.PlaneGeometry(2.94, 1.91, 16, 1);
    const positions = curtain.attributes.position;
    for (let k = 0; k < positions.count; k++) positions.setZ(k, (k % 17) % 2 ? 0.087 : 0);
    curtain.computeVertexNormals();
    mesh(ward, curtain, 0x416964, x, 1.569, -5);
    mesh(ward, curtain, 0x2a4949, x, 1.569, -5.015).rotation.y = PI;
  }
  isolationDressing(ward);
  batch(ward);
  for (const set of [ward, station, root]) {
    set.updateMatrixWorld(true);
    for (const part of set.children) {
      part.geometry.computeBoundingBox();
      part.userData.frustum = part.geometry.boundingBox.clone().applyMatrix4(part.matrixWorld);
    }
  }
  rainlightGroups = [ward, station, root];
}
let rainlightGroups;
function rainlightFrame() {
  for (const set of rainlightGroups)
    if (set.visible)
      for (const part of set.children) part.visible = cityFrustum.intersectsBox(part.userData.frustum);
  const t = g.time;
  const inShot = g.stage === 0 && t < 6.3 && delta(-4.3, 137) < 17;
  patientShadow.visible = shadowSpill.visible = inShot;
  if (!inShot) return;
  const motion = smooth01((t - 1.35) / 1.1) - smooth01((t - 4.25) / 0.43);
  const x = -3.92 + 0.26 * motion;
  patientShadow.position.set(x, 1.169 + motion * 0.49, 137.636 - 0.17 * (x + 4.04));
  patientShadow.rotation.y = 0.38;
  patientShadow.rotation.z = -0.09 - motion * 0.29;
  shadowSpill.position.set(x * 0.5, 0.065, 138.24);
  shadowSpill.children[0].material.opacity =
    0.52 * smooth01((t - 0.1) / 0.5) * (1 - smooth01((t - 3.69) / 0.82));
  shadowSpill.visible = t > 0.15 && t < 4.55;
}
