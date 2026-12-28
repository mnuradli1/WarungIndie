"use strict";
beast.body.traverse((o) => {
  if (o.isMesh) o.castShadow = true;
});
const lowPower = compactGPU;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
torch.castShadow = true;
torch.shadow.mapSize.setScalar(lowPower ? 512 : 1024);
torch.shadow.camera.near = 0.15;
torch.shadow.normalBias = 0.018;
torch.shadow.bias = -0.00038;
ground.receiveShadow = true;

// Tileable multiscale erosion masks for rain, corroded iron and bark.
function field(size, contrast) {
  return texture(size, size, (c) => {
    const img = c.createImageData(size, size),
      data = img.data,
      values = new Float32Array(size * size);
    const fade = (t) => t * t * (3 - 2 * t);
    // A tile has the same interpolation weights on both axes. Reuse
    // them for an octave and keep the original order of random samples.
    const cell=new Uint32Array(size),smooth=new Float64Array(size);
    const grid=new Float32Array(size*size);
    let above=new Float64Array(size),below=new Float64Array(size);
    function trace(row,n,dst){
      const first=row*n;
      for(let x=0;x<size;x++){
        const i=cell[x],u=smooth[x];
        dst[x]=grid[first+i]*(1-u)+grid[first+(i+1)%n]*u;
      }
    }
    for(let n=4;n<=size;n*=2){
      const weight=Math.pow(4/n,.52);
      // The finest grid already lies on the texel centres. Keep the
      // Float32 rounding of the coarse octaves without a second copy.
      if(n===size){
        for(let i=0;i<values.length;i++)values[i]+=Math.fround(rand()-.5)*weight;
        break;
      }
      for(let i=0;i<n*n;i++)grid[i]=rand()-.5;
      for(let i=0;i<size;i++){
        const u=i*n/size;
        cell[i]=u|0;smooth[i]=fade(u-cell[i]);
      }
      // Adjacent rows share the same two lattice lines. Interpolate
      // each line once while preserving the original arithmetic order.
      trace(0,n,below);
      let row=-1;
      for(let z=0;z<size;z++){
        if(row!==cell[z]){
          row=cell[z];
          const prev=above;above=below;below=prev;
          trace((row+1)%n,n,below);
        }
        const Y=smooth[z],offset=z*size;
        for(let x=0;x<size;x++)values[offset+x]+=(above[x]*(1-Y)+below[x]*Y)*weight;
      }
    }
    for(let i=0;i<values.length;i++){
      const k=125+values[i]*contrast;
      data[4*i]=data[4*i+1]=data[4*i+2]=k;
      data[4*i+3]=255;
    }
    c.putImageData(img, 0, 0);
  });
}
let poolsMap = field(512, 620);
poolsMap.wrapS = poolsMap.wrapT = T.RepeatWrapping;
poolsMap.repeat.set(22, 22);
poolsMap.colorSpace = T.NoColorSpace;
dirt.repeat.set(29, 29);
ground.material = new T.MeshPhongMaterial({
  map: dirt,
  bumpMap: dirt,
  bumpScale: 0.045,
  specularMap: poolsMap,
  specular: 0x647584,
  shininess: 42,
});
ground.material.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `
 float sheen = pow(1.0-abs(dot(normal, normalize(vViewPosition))), 3.0);
 outgoingLight += vec3(.05,.098,.124)*sheen*specularStrength;
 #include <opaque_fragment>`,
  );
};
const patina = field(256, 176);
patina.colorSpace = T.NoColorSpace;
staticLit.map = patina;
staticLit.color.multiplyScalar(1.52);
for (let [key, m] of Object.entries(materials)) {
  if (m.isMeshBasicMaterial || Number(key) === leaf) continue;
  m.map = patina;
  m.color.multiplyScalar(1.52);
}
const foliage = texture(512, 512, (c) => {
  function branch(x, y, a, len, level) {
    let u = x + Math.cos(a) * len,
      v = y + Math.sin(a) * len;
    c.lineWidth = level * 1.3;
    c.strokeStyle = "#342f27";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
    if (level > 0) {
      for (let m of [-1, 0, 1])
        branch(
          u,
          v,
          a + m * between(0.4, 1.15),
          len * between(0.52, 0.77),
          level - 1,
        );
    } else
      for (let j = 0; j < 12; j++) {
        c.fillStyle = ["#374d36", "#1b332e", "#40523a", "#627044"][j % 4];
        c.beginPath();
        c.ellipse(
          u + between(-17, 17),
          v + between(-17, 17),
          between(4, 13),
          between(2, 5),
          rand() * pi,
          0,
          7,
        );
        c.fill();
      }
  }
  for (let i = 0; i < 8; i++) branch(256, 256, (i * pi) / 4, 64, 4);
});
const foliageMat = new T.MeshLambertMaterial({
  map: foliage,
  alphaTest: 0.44,
  side: T.DoubleSide,
});
const plane = new T.PlaneGeometry(1, 1);
for (let group of [...scenery]) {
  if (group.material !== materials[leaf]) continue;
  scene.remove(group);
  scenery.splice(scenery.indexOf(group), 1);
  const leaves = new T.InstancedMesh(plane, foliageMat, group.count * 2);
  let mat = new T.Matrix4();
  for (let i = 0; i < group.count; i++) {
    group.getMatrixAt(i, mat);
    mat.scale(new T.Vector3(1.63, 1.45, 1.63));
    leaves.setMatrixAt(i * 2, mat);
    mat.multiply(new T.Matrix4().makeRotationY(pi / 2));
    leaves.setMatrixAt(i * 2 + 1, mat);
  }
  leaves.computeBoundingSphere();
  scenery.push(leaves);
  scene.add(leaves);
}
// Ground contact shadows baked into a single transparent plane.
let occlusion = texture(1024, 1024, (c, w) => {
  c.translate(w / 2, w / 2);
  c.scale(w / 246, w / 246);
  c.fillStyle = "#000";
  c.shadowBlur = 16;
  c.shadowColor = "#000";
  for (let b of blocks) {
    if (b.x === 0 && (b.z === 0 || b.z === -80)) continue;
    c.fillRect(b.x - 16, b.z - 16, 32, 32);
  }
  c.shadowBlur = 6;
  for (let a of [...spots, ...lamps, ...relays])
    c.fillRect(a.x - 0.34, a.z - 0.34, 0.68, 0.68);
});
let contact = new T.Mesh(
  new T.PlaneGeometry(246, 246),
  new T.MeshBasicMaterial({
    map: occlusion,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  }),
);
contact.rotation.x = -pi / 2;
contact.position.y = 0.006;
scene.add(contact);
const rainTime = { value: 0 };
let rainGeo = new T.BufferGeometry(),
  drops = [],
  lengths = [];
for (let i = 0; i < (lowPower ? 850 : 2100); i++) {
  let x = between(-13, 13),
    z = between(-13, 13),
    y = rand() * 16;
  drops.push(x, y, z, x + 0.026, y, z);
  lengths.push(0, between(0.09, 0.36));
}
rainGeo.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
let rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({
    color: 0xa7c9df,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  }),
);
rainGeo.setAttribute("dropLength", new T.Float32BufferAttribute(lengths, 1));
drops.length = lengths.length = 0;
rain.material.onBeforeCompile = (shader) => {
  shader.uniforms.rainTime = rainTime;
  shader.vertexShader =
    "uniform float rainTime; attribute float dropLength;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n transformed.y=mod(position.y-rainTime,16.)-dropLength;",
    );
};
rain.frustumCulled = false;
scene.add(rain);
function mistFade17(s) {
  s.vertexShader = "varying float veil17;\n" + s.vertexShader.replace(
    "#include <project_vertex>",
    `#include <project_vertex>
     float height17=(modelMatrix*vec4(transformed,1.)).y;
     veil17=height17;`,
  );
  s.fragmentShader = "varying float veil17;\n" + s.fragmentShader.replace(
    "#include <alphamap_fragment>",
    `#include <alphamap_fragment>
     diffuseColor.a*=smoothstep(.13,.83,veil17);`,
  );
}
const mistMap = field(128, 220);
const patches = Array.from({ length: 16 }, (_, i) => {
  let m = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: mistMap,
      color: 0x799ba3,
      transparent: true,
      opacity: 0.12,
      blending: T.AdditiveBlending,
      depthWrite: false,
      alphaMap: halo,
    }),
  );
  // Feather the mist at real ground contact. A hard intersection used to
  // read as a straight, moving seam right across the road.
  m.material.onBeforeCompile = mistFade17;
  m.scale.set(38, 5, 1);
  scene.add(m);
  return m;
});
const flashStorm = new T.DirectionalLight(0xd0eaff, 0);
flashStorm.position.set(10, 12, -8);
scene.add(flashStorm);
let lightning = 9;
function weather(t, menu) {
  let inside =
    (expansionInside(cam.position.x, cam.position.z)||frontierInside(cam.position.x, cam.position.z)) ||
    (Math.abs(cam.position.x) < 3 && Math.abs(cam.position.z) < 16) ||
    (Math.abs(cam.position.x) < 16 && Math.abs(cam.position.z + 80) < 3);
  for (let g of scenery) {
    let b = g.boundingSphere;
    const d = b.center.distanceTo(cam.position),
      range =
        window.kalangGrade === 0
          ? 21
          : window.kalangLite
            ? 28
            : lowPower
              ? 35
              : 45;
    if (g.detail) {
      const gap = d - b.radius * 0.52;
      g.count =
        gap > (lowPower ? 26 : 34)
          ? g.detail.far
          : gap > (lowPower ? 13 : 20)
            ? g.detail.mid
            : g.detail.all;
    }
    g.visible = g.count > 0 && d < b.radius + range;
  }
  rainTime.value = (t * 14.56) % 16;
  rain.position.set(cam.position.x, -1, cam.position.z);
  rain.visible = !inside;
  patches.forEach((m, i) => {
    if (i >= (window.kalangLite ? 5 : lowPower ? 9 : 16)) {
      m.visible = false;
      return;
    }
    let a = i * 2.4 + t * 0.018;
    m.position.set(
      cam.position.x + Math.cos(a) * (10 + i),
      0.6 + Math.sin(i + t * 0.2),
      cam.position.z + Math.sin(a) * (10 + i),
    );
    m.quaternion.copy(cam.quaternion);
    m.visible = !inside;
  });
  if (t > lightning + 1) lightning = t + between(14, 31);
  flashStorm.intensity =
    !reduce && t >= lightning ? Math.exp((lightning - t) * 6) * 3.3 : 0;
  if (!menu && scare > 0 && kind === 3) pools.forEach((l) => (l.intensity = 0));
}
