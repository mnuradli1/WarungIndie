"use strict";
let wetLightMap, flagCloth, puddleRings, drizzle;
const footWakes = Array.from({ length: 12 }, () => ({ time: -100 }));
let wakeIndex = 0;
function weatherMotion() {
  // UV row 0 of the street atlas holds just leaves and vines. Keep the
  // poles, roots and all other decals anchored in the merged block.
  streetMat.onBeforeCompile = (shader) => {
    shader.uniforms.gust = breeze;
    shader.vertexShader =
      "uniform float gust;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    if(uv.y>.75){
      float cell=floor(uv.x*4.);
      float edge=fract(uv.y*4.);
      float weight=cell==1.?1.-edge:edge;
      float sway=.075*sin(gust*2.5+position.x*.48+position.z*.38)+.036*sin(gust*5.+position.z*1.36);
      transformed.x+=weight*sway;
      transformed.z+=weight*sway*.51;
      if(cell<.5)transformed.y+=weight*sway*1.64;
    }`,
      );
  };
  // Wrap drops in world space. The two end points use the same origin so
  // crossing a grid edge never produces a streak across the entire viewport.
  const ends = new Float32Array(rainMesh.geometry.attributes.position.count);
  for (let i = 1; i < ends.length; i += 2) ends[i] = 1;
  rainMesh.geometry.setAttribute("lineTip", new T.BufferAttribute(ends, 1));
  rainMesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.gust = breeze;
    shader.vertexShader =
      "attribute float lineTip; uniform float gust;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    float tip=lineTip;
    vec3 p=position-vec3(.05,-.43,0.)*tip;
    p+=vec3(gust*1.95,-gust*15.,gust*.46);
    transformed=mod(p-cameraPosition+vec3(13.,6.,13.),vec3(26.,16.,26.))-vec3(13.,6.,13.)
      +vec3(.061,-.43,.014)*tip;`,
      );
  };
}
function setupRain() {
  weatherMotion();
  const flagGeo = new T.PlaneGeometry(2, 1.12, 10, 2).toNonIndexed();
  const pos = flagGeo.attributes.position,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const tint = i < pos.count / 2 ? new T.Color(0xe63931) : new T.Color(0xece6d7);
    colors.push(tint.r, tint.g, tint.b);
  }
  flagGeo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  flagCloth = fuelPool(
    flagGeo,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    chunks.length,
  );
  flagCloth.material.onBeforeCompile = (shader) => {
    shader.uniforms.gust = breeze;
    shader.vertexShader =
      "uniform float gust;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
   #include <begin_vertex>
   float t=gust*4.8+instanceMatrix[3].z*.3;
   transformed.z+=uv.x*(.25*sin(uv.x*7.-t)+.08*sin(uv.x*14.-t*1.4+uv.y*1.2));
   transformed.y+=uv.x*(.064*sin(uv.x*9.-t+uv.y)-.16);
   transformed.x-=uv.x*.095;`,
      );
  };
  const shape = new T.RingGeometry(0.8, 1, 10);
  puddleRings = fuelPool(
    shape,
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.34,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    96,
  );
  drizzle = Array.from({ length: 74 }, () => ({
    x: grain() * 22,
    z: grain() * 22,
    phase: grain(),
    speed: 1.2 + grain() * 1.33,
  }));
}
function wake(x, z, y, strength) {
  if (opt.calm || (roomAt(x, z) && y < 4) || (y > 0.25 && Math.abs(y - deckHeight) > 0.03)) return;
  Object.assign(footWakes[wakeIndex++ % footWakes.length], {
    x,
    z,
    y: y + 0.046,
    time: elapsed,
    strength,
  });
}
function ringAt(x, y, z, r, amount) {
  if (puddleRings.count >= 96) return;
  fuelInstance(puddleRings, x, y, z, r, r, 1, 0, -PI / 2);
  puddleRings.setColorAt(puddleRings.count - 1, lightTint.setRGB(0.48 * amount, 0.77 * amount, amount));
}
function rainDetail(t) {
  const v = camera.position;
  breeze.value = t;
  flagCloth.count = puddleRings.count = 0;
  for (const q of chunks) if (q.root.visible) fuelInstance(flagCloth, q.x - 12, 5.4, q.z - 11, 1, 1, 1);
  flagCloth.instanceMatrix.needsUpdate = true;

  if (v.y > 4.65 || !roomAt(v.x, v.z)) {
    const count = mobile && autoResolution<.85 ? 22 : opt.quality === 0 ? 32 : 74;
    for (let j = 0; j < count; j++) {
      const d = drizzle[j],
        time = t * d.speed + d.phase,
        k = Math.floor(time);
      const x = d.x + 22 * Math.round((v.x - d.x) / 22) + 0.83 * Math.sin(k * 9.2 + j),
        z = d.z + 22 * Math.round((v.z - d.z) / 22) + 0.7 * Math.cos(j * 8.49 + k);
      const age = time - k,
        cellX = Math.abs(x - 40 * Math.round(x / 40)),
        cellZ = Math.abs(z - 40 * Math.round(z / 40));
      if (Math.min(cellX, cellZ) < 6.34) ringAt(x, 0.039, z, 0.028 + 0.155 * age, (1 - age) * 0.86);
      else if (v.y > 5 && surface(x, z, deckHeight) === deckHeight)
        ringAt(x, deckHeight + 0.038, z, 0.028 + 0.131 * age, (1 - age) * 0.72);
    }
  }
  if (!opt.calm && state !== "film")
    for (const q of footWakes) {
      const a = (t - q.time) * 1.67;
      if (a >= 0 && a < 1) {
        ringAt(q.x, q.y, q.z, 0.077 + a * q.strength, 1.35 * (1 - a));
        if (a > 0.2) ringAt(q.x, q.y, q.z, 0.039 + a * q.strength * 0.63, 1 - a);
      }
    }
  puddleRings.visible = !!puddleRings.count;
  if (puddleRings.visible)
    puddleRings.instanceColor.needsUpdate = puddleRings.instanceMatrix.needsUpdate = true;
}
// Birds leave their perch at a nearby shot or when Raka climbs past them.
// Short, hand-placed routes rise above the wires before crossing the street.
const flocks = [];
let wingMesh;
function setupWildlife() {
  const bird = new T.BufferGeometry();
  bird.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        0, 0.05, -0.21, -0.085, 0, 0.13, 0.085, 0, 0.13, 0, 0.05, -0.21, 0, -0.056, 0.11, 0.085, 0, 0.13,
        0, 0.05, -0.21, 0, -0.056, 0.11, -0.085, 0, 0.13, -0.04, 0.01, 0.1, 0.05, 0.01, 0.1, 0, 0, 0.26,
        -0.03, 0.02, -0.13, -0.322, 0.046, -0.1, -0.205, 0.01, 0.125, -0.322, 0.046, -0.1, -0.205, 0.01,
        0.125, -0.52, 0, 0.1, 0.03, 0.02, -0.13, 0.322, 0.046, -0.1, 0.205, 0.01, 0.125, 0.322, 0.046,
        -0.1, 0.205, 0.01, 0.125, 0.52, 0, 0.1,
      ],
      3,
    ),
  );
  wingMesh = fuelPool(bird, new T.MeshBasicMaterial({ color: 0x0b1419, side: T.DoubleSide }), 48);
  wingMesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.gust = breeze;
    shader.vertexShader =
      "uniform float gust;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
     #include <begin_vertex>
     float outboard=abs(position.x);
     if(outboard>.10){
       float beat=sin(25.*gust+instanceMatrix[3].z*2.1);
       float folded=step(.8,instanceMatrix[1].y);
       transformed.y+=outboard*beat*.68*folded;
       transformed.x*=mix(.16,1.-.24*beat*beat,folded);
       transformed.z+=outboard*.22*(1.-folded);
     }`,
      );
  };
  for (const b of roofLots) {
    if (b.id % 2 === 0 || (b.x === 20 && b.z === 140))
      flocks.push({ x: b.x - 11.47, z: b.z - 8.8, start: null });
  }
}
function unsetStreetMotion() {
  for (const b of flocks) b.start = null;
  for (const q of footWakes) q.time = -100;
}
function scatter(x, z, range) {
  for (const b of flocks)
    if (b.start === null && Math.hypot(b.x - x, b.z - z) < range) b.start = elapsed;
}
function urbanWildlife(t, p) {
  wingMesh.count = 0;
  if (state === "play" && p.y > 2.5) scatter(p.x, p.z, 8.3);
  if (state !== "film")
    for (const b of flocks) {
      if (Math.abs(b.x - p.x) > 58 || Math.abs(b.z - p.z) > 58) continue;
      for (let j = 0; j < 4; j++) {
        const age = b.start === null ? 0 : Math.max(0, t - b.start - j * 0.116);
        if (age > 4.1) continue;
        const flying = age > 0;
        const scale = age < 3.12 ? 1 : Math.max(0.002, 4.12 - age);
        const x = b.x - (1 - Math.exp(-age * 3.2)) * (5.96 + j * 0.65) + 0.6 * Math.sin(age * 2);
        fuelInstance(
          wingMesh,
          x,
          deckHeight + 0.148 + age * (3.8 + j * 0.41) + Math.sin(age * 7) * 0.13,
          b.z + j * 0.76 - age * (7.55 + j),
          scale,
          (flying ? 1 : 0.62) * scale,
          scale,
          flying ? 0.68 * Math.exp(-age * 2) : 0.48 + j * 0.42,
          flying ? 0.3 : 0,
        );
      }
    }
  wingMesh.visible = wingMesh.count > 0;
  if (wingMesh.visible) wingMesh.instanceMatrix.needsUpdate = true;
}
