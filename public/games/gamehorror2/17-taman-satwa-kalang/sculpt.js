"use strict";
// Smooth anatomical cross sections and tapering curves. Each rigid part is
// merged by material so that animated bones stay independent.
const tissue = field(512, 230);
tissue.colorSpace = T.NoColorSpace;
const surface = (color, gloss = 0x191818, depth = 0.003, map = tissue) =>
  new T.MeshPhongMaterial({
    color,
    map,
    bumpMap: tissue,
    bumpScale: depth,
    specular: gloss,
    shininess: 29,
    side: T.DoubleSide,
  });
const chalk = surface(0xe1d2b1, 0x392f23, 0.004),
  ivory = surface(0xf9e4ba, 0x544f47, 0.002),
  hideMat = surface(0x392422, 0x2e2623, 0.005),
  horn = surface(0x584236, 0x262524, 0.01),
  pitchMat = surface(0x080609, 0x040404),
  gums = surface(0x651e1a, 0x72453e),
  mane = surface(0x110e13, 0x252128, 0.002),
  pale = surface(0xe3cfb9, 0x262220),
  vitreous = surface(0x080305, 0x5f403c, 0.0003),
  silk = surface(0xb3a089, 0x101011),
  lampEye = new T.MeshBasicMaterial({ color: 0xffdb85 }),
  pin = new T.MeshBasicMaterial({ color: 0xfffbee });
function piece(g, m, geo) {
  let o = new T.Mesh(geo, m);
  g.add(o);
  o.castShadow = true;
  return o;
}
const pearl = new T.SphereGeometry(
  1,
  compactGPU ? 14 : 20,
  compactGPU ? 10 : 14,
);
const smallPearl = new T.SphereGeometry(
  1,
  compactGPU ? 8 : 12,
  compactGPU ? 6 : 8,
);
function mass(g, m, x, y, z, w, h, d, tilt = 0) {
  const o = piece(g, m, Math.max(w, h, d) < 0.136 ? smallPearl : pearl);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.z = tilt;
  return o;
}
function sinew(g, m, coords, radii, res = 12, sides = 8) {
  return piece(g,m,taper17(coords,radii,res,sides));
}
function taper17(coords,radii,res,sides){
  const curve = new T.CatmullRomCurve3(coords.map((p) => new T.Vector3(...p)));
  // Preserve the tapered centreline even when the control points are
  // unevenly spaced. Size the lookup table for the number of actual rings.
  curve.arcLengthDivisions = Math.min(200,Math.max(24,res*4,(coords.length-1)*14));
  const geo = new T.TubeGeometry(curve, res, 1, sides, false),
    a = geo.attributes.position;
  for (let i = 0; i <= res; i++) {
    const t = i / res,
      c = curve.getPointAt(t),
      f = t * (radii.length - 1),
      k = Math.min(radii.length - 2, Math.floor(f)),
      r = T.MathUtils.lerp(radii[k], radii[k + 1], f - k);
    for (let j = 0; j <= sides; j++) {
      let q = i * (sides + 1) + j;
      a.setXYZ(
        q,
        c.x + (a.getX(q) - c.x) * r,
        c.y + (a.getY(q) - c.y) * r,
        c.z + (a.getZ(q) - c.z) * r,
      );
    }
  }
  geo.computeVertexNormals();
  return geo;
}
function profile(g, m, rows, warp, segments = 56) {
  let coords = [],
    uv = [],
    idx = [];
  for (let i = 0; i < rows.length; i++) {
    let [y, w, d, z = 0] = rows[i];
    for (let j = 0; j <= segments; j++) {
      const u = j / segments,
        a = (u - 0.5) * 2 * pi,
        x = w * Math.sin(a),
        front = Math.cos(a);
      let v = [x, y, z + front * d];
      if (warp) warp(v, a, i, front);
      coords.push(...v);
      uv.push(u, i / (rows.length - 1));
      let k = i * (segments + 1) + j;
      if (i && j)
        idx.push(
          k - segments - 2,
          k - segments - 1,
          k,
          k - segments - 2,
          k,
          k - 1,
        );
    }
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return piece(g, m, geo);
}
// Bake straight into the destination attributes. Cloning a SphereGeometry
// first would construct a second sphere for every toe, pupil and eyelash.
const appendSurface17=(()=>{
  const v=new T.Vector3();
  return function(template,part,tint,pos,nor,uv,colors,indices,start=pos.length/3,offset=indices.length){
    part.updateMatrix();
    const normal=part.normalMatrix.getNormalMatrix(part.matrix);
    const a=template.attributes,count=a.position.count;
    let k=start*3,h=start*2;
    for(let i=0;i<count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(part.matrix);
      pos[k]=v.x;pos[k+1]=v.y;pos[k+2]=v.z;
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      nor[k]=v.x;nor[k+1]=v.y;nor[k+2]=v.z;
      uv[h++]=a.uv.getX(i);uv[h++]=a.uv.getY(i);
      if(colors){
        colors[k]=tint.r;colors[k+1]=tint.g;colors[k+2]=tint.b;
      }
      k+=3;
    }
    const src=template.index.array;
    for(let i=0;i<src.length;i++)indices[offset++]=start+src[i];
    return start+count;
  };
})();
function compact(g,blend=null) {
  const groups = new Map();
  for (const o of g.children)
    if (o.isMesh && !o.isInstancedMesh) {
      const m = blend?.swatches?.has(o.material) ? blend.material : o.material;
      if (!groups.has(m)) groups.set(m, []);
      groups.get(m).push(o);
    }
  for (const [m,parts] of groups) {
    if (parts.length < 2) continue;
    const count=parts.reduce((n,p)=>n+p.geometry.attributes.position.count,0);
    // Leave 0xffff free for primitive restart. Avoid a growing JS array
    // and a second copy of every tooth, thread and hair at upload.
    const target=new T.BufferGeometry();
    const length=parts.reduce((n,p)=>n+p.geometry.index.count,0);
    const indices=count>65535?new Uint32Array(length):new Uint16Array(length);
    function buffer(name,width){
      const attr=new T.Float32BufferAttribute(count*width,width);
      target.setAttribute(name,attr);
      return attr.array;
    }
    const pos=buffer("position",3),nor=buffer("normal",3),uv=buffer("uv",2);
    const colors=m===blend?.material?buffer("color",3):null;
    let at=0,offset=0;
    for(const part of parts){
      at=appendSurface17(part.geometry,part,part.material.color,pos,nor,uv,colors,indices,at,offset);
      offset+=part.geometry.index.count;
      g.remove(part);
    }
    const Attribute=Object.getPrototypeOf(T.Float32BufferAttribute);
    target.setIndex(new Attribute(indices,1));
    piece(g,m,target);
  }
}
function skull(rig) {
  const { head, jaw, body, legs } = rig;
  rig.shoulders = [];
  rig.knees = [];
  jaw.position.set(0, -0.21, 0.06);

  profile(
    head,
    chalk,
    [
      [-0.26, 0.15, 0.13, 0.36],
      [-0.22, 0.19, 0.19, 0.35],
      [-0.14, 0.157, 0.2, 0.34],
      [-0.045, 0.19, 0.18, 0.25],
      [0.04, 0.29, 0.22, 0.12],
      [0.16, 0.383, 0.29, 0.03],
      [0.28, 0.37, 0.29, 0],
      [0.39, 0.28, 0.24, 0],
      [0.44, 0.12, 0.13, 0],
      [0.46, 0, 0, 0],
    ],
    (v, a) => {
      v[2] += 0.009 * Math.cos(14 * a);
    },
  );
  // Fused nasal bridge, weathered sutures and a dark roof behind the incisors.
  profile(
    head,
    chalk,
    [
      [-0.162, 0.014, 0.021, 0.509],
      [-0.068, 0.063, 0.039, 0.441],
      [0.036, 0.069, 0.047, 0.337],
      [0.17, 0.043, 0.041, 0.312],
      [0.234, 0.006, 0.022, 0.28],
    ],
    null,
    12,
  );
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const y = 0.326 - j * 0.021;
      sinew(
        head,
        horn,
        [
          [side * (0.021 + 0.018 * j), y, 0.291 + j * 0.008],
          [side * (0.056 + 0.015 * j), y + 0.013, 0.287 + j * 0.009],
          [side * (0.094 + 0.018 * j), y - 0.006, 0.272 + j * 0.008],
        ],
        [0.001, 0.004, 0.0002],
        6,
        4,
      );
    }
    sinew(
      jaw,
      hideMat,
      [
        [side * 0.183, 0.09, 0.104],
        [side * 0.166, -0.093, 0.178],
        [side * 0.143, -0.161, 0.323],
      ],
      [0.06, 0.044, 0.024],
    );
    mass(head, vitreous, side * 0.11, -0.278, 0.321, 0.077, 0.123, 0.083);
  }
  mass(head, pitchMat, 0, -0.33, 0.22, 0.173, 0.13, 0.159);
  mass(jaw, chalk, 0, -0.233, 0.337, 0.172, 0.055, 0.176);
  mass(jaw, gums, 0, -0.186, 0.33, 0.155, 0.045, 0.168);
  for (let s of [-1, 1]) {
    // Zygomatic arch, split nasal cavity and recessed eye with a fine pupil.
    sinew(
      head,
      chalk,
      [
        [s * 0.13, -0.16, 0.38],
        [s * 0.312, -0.078, 0.27],
        [s * 0.379, 0.06, 0.136],
        [s * 0.31, 0.21, 0.045],
      ],
      [0.041, 0.062, 0.052, 0.082],
    );
    sinew(
      head,
      chalk,
      [
        [s * 0.04, 0.17, 0.326],
        [s * 0.21, 0.26, 0.294],
        [s * 0.35, 0.24, 0.17],
      ],
      [0.069, 0.076, 0.044],
    );
    mass(
      head,
      pitchMat,
      s * 0.195,
      0.088,
      0.294,
      0.159,
      0.148,
      0.089,
      s * 0.31,
    );
    // Broken orbital ridges, tendons and fine roots interrupt the perfect
    // symmetry of the old mask. Batched into the existing head materials.
    mass(head, vitreous, s * 0.19, 0.078, 0.35, 0.074, 0.058, 0.056);
    sinew(
      head,
      hideMat,
      [
        [s * 0.07, 0.115, 0.363],
        [s * 0.126, 0.146, 0.387],
        [s * 0.24, 0.16, 0.382],
        [s * 0.317, 0.089, 0.303],
      ],
      [0.009, 0.033, 0.019, 0.001],
    );
    sinew(
      head,
      horn,
      [
        [s * 0.05, 0.218, 0.328],
        [s * 0.105, 0.182, 0.368],
        [s * 0.27, 0.218, 0.29],
        [s * 0.356, 0.318, 0.123],
      ],
      [0.001, 0.025, 0.043, 0.002],
    );
    sinew(
      head,
      gums,
      [
        [s * 0.078, 0.078, 0.351],
        [s * 0.17, 0.016, 0.397],
        [s * 0.249, 0.026, 0.375],
        [s * 0.32, 0.064, 0.312],
      ],
      [0.001, 0.009, 0.014, 0.002],
    );
    // Weather cracks running from the brow to each orbit.
    for (let j = 0; j < 6; j++) {
      let u = (j + 1) / 7;
      const x0 = s * (0.117 + 0.144 * u);
      sinew(
        head,
        j % 2 ? hideMat : horn,
        [
          [x0, 0.036, 0.37],
          [x0 + s * 0.011, -0.023, 0.355],
          [s * (0.126 + u * 0.074), -0.07, 0.37],
          [
            s * (0.128 + u * 0.043),
            -0.137 - 0.026 * Math.sin(j * 5 + s),
            0.427,
          ],
        ],
        [0.003, 0.007, 0.004, 0.00045],
        6,
        4,
      );
    }
    for (let j = 0; j < 13; j++) {
      const k = Math.cos(3 * j + s),
        x = s * (0.28 + 0.11 * Math.sin(j * 17));
      const end = -0.16 - 0.22 * (1 + k);
      sinew(
        head,
        j % 4 ? mane : gums,
        [
          [x, 0.275, 0.061],
          [x * 1.12, 0.077, 0.143],
          [x * 1.13, -0.063, 0.234],
          [x * 1.02, end, 0.217 + k * 0.14],
        ],
        [0.012, 0.014, 0.007, 0.00025],
        8,
        4,
      );
    }
    mass(head, lampEye, s * 0.19, 0.078, 0.412, 0.021, 0.023, 0.008);
    mass(head, pitchMat, s * 0.19, 0.078, 0.42, 0.006, 0.017, 0.004);
    mass(head, pin, s * 0.183, 0.09, 0.425, 0.005, 0.005, 0.003);
    glow(s * 0.19, 0.078, 0.44, 0xff4809, 0.34, 0.46, head);
    mass(
      head,
      pitchMat,
      s * 0.04,
      -0.159,
      0.53,
      0.029,
      0.081,
      0.014,
      -s * 0.31,
    );
    sinew(
      jaw,
      chalk,
      [
        [s * 0.27, 0.119, 0.02],
        [s * 0.207, -0.163, 0.1],
        [s * 0.106, -0.229, 0.39],
      ],
      [0.055, 0.046, 0.045],
    );
    for (let i = 0; i < 9; i++) {
      let x = s * (0.014 + i * 0.018),
        z = 0.511 - 0.0027 * i * i,
        l = between(0.063, 0.119) + (i === 6 ? 0.092 : 0);
      sinew(
        head,
        ivory,
        [
          [x, -0.215, z - 0.012],
          [x, -0.258, z],
          [x * 0.89, -0.23 - l, z - 0.025],
        ],
        [0.021, 0.018, 0.001],
        7,
      );
      sinew(
        jaw,
        ivory,
        [
          [x, -0.205, z - 0.051],
          [x, -0.161, z - 0.034],
          [x * 0.91, -between(0.02, 0.106), z - 0.04],
        ],
        [0.018, 0.014, 0.001],
        6,
      );
    }
    sinew(
      head,
      horn,
      [
        [s * 0.22, 0.29, 0],
        [s * 0.36, 0.56, -0.05],
        [s * 0.88, 0.8, -0.25],
        [s * 1.12, 1.23, -0.37],
        [s * 0.94, 1.73, -0.46],
      ],
      [0.126, 0.091, 0.074, 0.047, 0.001],
      28,
      13,
    );
    for (let j = 0; j < 5; j++) {
      let x = 0.4 + j * 0.165,
        y = 0.57 + j * 0.105,
        z = -0.08 - 0.056 * j;
      sinew(
        head,
        horn,
        [
          [s * x, y, z],
          [s * (x - 0.07), y + 0.22, z + 0.02],
          [s * (x - 0.12), y + between(0.48, 0.74), z + 0.12],
        ],
        [0.055, 0.037, 0.001],
      );
      if (j % 2 === 0)
        sinew(
          head,
          gums,
          [
            [s * x, y, z],
            [s * x, y - 0.24, z],
            [s * x, -rand() * 0.31, z + 0.03],
          ],
          [0.014, 0.008, 0.001],
        );
    }
    const shoulder = new T.Group(),
      arm = new T.Group();
    body.add(shoulder);
    shoulder.add(arm);
    rig.shoulders.push(shoulder);
    shoulder.position.set(s * 0.407, 2.24, 0);
    arm.position.copy(shoulder.position).multiplyScalar(-1);
    sinew(
      arm,
      hideMat,
      [
        [s * 0.31, 2.29, 0],
        [s * 0.61, 2.16, 0],
        [s * 0.83, 1.62, -0.17],
        [s * 0.89, 1.18, 0.14],
        [s * 0.94, 0.72, 0.32],
      ],
      [0.21, 0.153, 0.073, 0.114, 0.052],
      26,
    );
    mass(arm, hideMat, s * 0.94, 0.66, 0.34, 0.084, 0.136, 0.095);
    for (let i = 0; i < 5; i++) {
      let k = i - 2;
      sinew(
        arm,
        i === 0 ? chalk : horn,
        [
          [s * (0.94 + 0.026 * k), 0.68, 0.36],
          [s * (0.96 + 0.06 * k), 0.434, 0.41],
          [s * (0.92 + 0.073 * k), 0.31, 0.53],
          [s * (0.87 + 0.08 * k), 0.28, 0.607],
        ],
        [0.028, 0.021, 0.013, 0.001],
      );
    }
    sinew(
      arm,
      horn,
      [
        [s * 0.46, 2.236, 0.094],
        [s * 0.677, 2.019, 0.081],
        [s * 0.751, 1.764, -0.043],
        [s * 0.836, 1.599, -0.097],
      ],
      [0.067, 0.041, 0.024, 0.005],
    );
    sinew(
      arm,
      hideMat,
      [
        [s * 0.87, 1.513, -0.115],
        [s * 0.962, 1.22, 0.102],
        [s * 0.993, 0.833, 0.265],
      ],
      [0.038, 0.084, 0.009],
    );
    compact(arm);
    for (let i = 0; i < 7; i++) {
      let y = 2.31 - i * 0.102,
        w = 0.49 - i * 0.033;
      sinew(
        body,
        horn,
        [
          [s * 0.01, y - 0.044, 0.246 - i * 0.011],
          [s * w * 0.69, y, 0.209 - i * 0.012],
          [s * w, y + 0.04, 0],
          [s * 0.12, y + 0.02, -0.19],
        ],
        [0.025, 0.033, 0.03, 0.025],
      );
    }
    for (let i = 0; i < 110; i++) {
      let x = between(0.2, 0.59),
        z = between(-0.22, 0.19);
      sinew(
        body,
        mane,
        [
          [s * x, 2.45 - x * 0.21, z],
          [s * (x + 0.11), 2.31, z + 0.067],
          [s * (x + 0.12), between(1.73, 2.32), z + 0.11],
        ],
        [0.031, 0.021, 0.001],
        5,
        4,
      );
    }
  }
  // Stringy abdominal wall continues into the pelvic girdle below the ribs.
  for (const s of [-1,1]) {
    mass(body,hideMat,s*.177,1.49,.012,.197,.18,.205);
    sinew(body,hideMat,[[s*.23,1.46,.11],[s*.14,1.65,.154],[s*.19,1.87,.156],[s*.27,2.04,.105]],[.092,.066,.052,.04],12,6);
    for (let i=0;i<3;i++){
      const h=1.54+i*.064;
      sinew(body,horn,[[s*.04,h-.032,.181],[s*.19,h,.155],[s*.253,h+.071,.068]],[.009,.018,.003],6,4);
    }
  }
  profile(body, hideMat, [
    [1.19, 0, 0],
    [1.4, 0.354, 0.24],
    [1.64, 0.216, 0.15],
    [2, 0.344, 0.214],
    [2.28, 0.469, 0.246],
    [2.38, 0.395, 0.187],
    [2.49, 0.148, 0.136, 0.079],
    [2.69, 0.114, 0.11, 0.161],
  ]);
  for (let [i, l] of legs.entries()) {
    let s = i ? 1 : -1;
    l.clear();
    const knee = new T.Group();
    l.add(knee);
    rig.knees.push(knee);
    knee.position.set(s * 0.15, -0.72, 0.26);
    sinew(
      l,
      hideMat,
      [
        [0, 0.07, 0],
        [s * 0.074, -0.171, 0.026],
        [s * 0.11, -0.36, 0.1],
        [s * 0.136, -0.511, 0.21],
        [s * 0.15, -0.72, 0.26],
      ],
      [0.167, 0.165, 0.138, 0.108, 0.071],
      14,
    );
    mass(l, horn, s * 0.15, -0.72, 0.275, 0.088, 0.105, 0.082);
    sinew(
      knee,
      hideMat,
      [
        [0, 0.018, 0],
        [0.024 * s, -0.216, -0.133],
        [0.05 * s, -0.37, -0.28],
        [0.058 * s, -0.53, -0.297],
        [s * 0.05, -0.703, -0.251],
      ],
      [0.073, 0.093, 0.077, 0.042, 0.057],
      15,
    );
    for (let k of [-1, 1])
      mass(
        knee,
        horn,
        s * 0.05 + k * 0.046,
        -0.703,
        -0.19,
        0.048,
        0.091,
        0.134,
        -k * 0.12,
      );
    compact(knee);
  }
  compact(body);
  compact(head);
  compact(jaw);
}
skull(beast);
// The vision is this animal at arm's length. The same teeth and antler
// branches must appear in both views, with independent joints and poses.
{
  const joints=new Map();
  function attach(a,b){
    joints.set(a,b);
    a.children.forEach((child,i)=>attach(child,b.children[i]));
  }
  attach(beast.body,ghost.body.clear().copy(beast.body));
  ghost.head=joints.get(beast.head);
  ghost.jaw=joints.get(beast.jaw);
  for(const key of ["legs","knees","shoulders"])ghost[key]=beast[key].map(o=>joints.get(o));
  // Keep subsequent scenery in place. Each side used two rows of nine
  // teeth, five tines, three hanging strands and 110 tufts (three draws each).
  for(let i=0;i<2*(18+5+3+110*3);i++)rand();
}

// The face is a continuous mesh sculpted around the orbital ridges,
// eyelids, cheek hollows, nasal bridge, and a deep open mouth.
function veil(rig) {
  const { body, head, arms } = rig;
  const tresses = (rig.tresses = new T.Group());
  head.clear();
  head.add(tresses);
  for (let o of [...body.children]) if (o.isMesh) body.remove(o);
  let rings = [];
  const ringsY = compactGPU ? 38 : 58;
  for (let i = 0; i <= ringsY; i++) {
    const a = pi * (i / ringsY - 0.5),
      y = 0.46 * Math.sin(a);
    rings.push([
      y,
      Math.cos(a) * (0.333 + Math.min(0, y) * 0.153),
      Math.cos(a) * 0.326,
      0.026,
    ]);
  }
  profile(
    head,
    pale,
    rings,
    (v, a, i, f) => {
      if (f < 0) return;
      let x = Math.abs(v[0]),
        y = v[1],
        gauss = (u, w, h, k) =>
          Math.exp(-(((x - u) / w) ** 2 + ((y - h) / k) ** 2));
      v[2] +=
        f *
        (0.056 * gauss(0.138, 0.111, 0.156, 0.044) -
          0.069 * gauss(0.136, 0.082, 0.087, 0.06) +
          0.056 * gauss(0.178, 0.082, -0.005, 0.047) +
          0.075 * gauss(0, 0.042, 0.028, 0.13) +
          0.071 * gauss(0, 0.055, -0.022, 0.037) -
          0.056 * gauss(0.168, 0.057, -0.14, 0.128) -
          0.13 * gauss(0, 0.105, -0.234, 0.136));
    },
    compactGPU ? 54 : 76,
  );
  mass(head, pitchMat, 0, -0.228, 0.273, 0.128, 0.195, 0.055);
  for (let s of [-1, 1]) {
    mass(
      head,
      pitchMat,
      s * 0.132,
      0.084,
      0.293,
      0.111,
      0.071,
      0.043,
      s * 0.15,
    );
    mass(head, pitchMat, s * 0.13, 0.085, 0.328, 0.058, 0.057, 0.035);
    mass(head, vitreous, s * 0.131, 0.078, 0.335, 0.045, 0.048, 0.041);
    mass(head, pin, s * 0.132, 0.085, 0.377, 0.011, 0.011, 0.006);
    sinew(
      head,
      pale,
      [
        [s * 0.033, 0.091, 0.333],
        [s * 0.069, 0.132, 0.338],
        [s * 0.165, 0.151, 0.321],
        [s * 0.236, 0.117, 0.257],
      ],
      [0.012, 0.021, 0.026, 0.001],
    );
    sinew(
      head,
      hideMat,
      [
        [s * 0.042, 0.063, 0.346],
        [s * 0.115, 0.023, 0.337],
        [s * 0.194, 0.029, 0.309],
        [s * 0.226, 0.078, 0.272],
      ],
      [0.004, 0.016, 0.013, 0.003],
    );
    sinew(
      head,
      pale,
      [
        [s * 0.061, -0.026, 0.381],
        [s * 0.129, -0.102, 0.321],
        [s * 0.158, -0.207, 0.254],
        [s * 0.12, -0.32, 0.208],
      ],
      [0.009, 0.021, 0.012, 0.001],
    );
    for (let i = 0; i < 5; i++)
      sinew(
        head,
        gums,
        [
          [s * (0.068 + i * 0.009), -0.103 - i * 0.016, 0.333 - i * 0.006],
          [s * (0.083 + i * 0.011), -0.197, 0.306],
          [s * (0.078 + i * 0.01), -0.318 + i * 0.021, 0.282],
        ],
        [0.002, 0.004, 0.0005],
        8,
        4,
      );
    mass(head, gums, s * 0.041, -0.031, 0.407, 0.015, 0.008, 0.009);
    sinew(
      head,
      hideMat,
      [
        [s * 0.041, 0.114, 0.355],
        [s * 0.128, 0.157, 0.329],
        [s * 0.231, 0.131, 0.234],
      ],
      [0.003, 0.012, 0.001],
    );
    for (let j = 0; j < 9; j++) {
      let u = between(0.086, 0.189),
        v = between(-0.23, -0.047);
      sinew(
        head,
        j % 2 ? gums : pitchMat,
        [
          [s * u, 0.06, 0.33],
          [s * (u + 0.018), 0.002, 0.347 - u * 0.2],
          [s * (u + 0.02), v * 0.5, 0.321 - u * 0.22],
          [s * (u + 0.031), v, 0.291 - u * 0.27],
        ],
        [0.006, 0.004, 0.003, 0.0001],
        9,
        5,
      );
    }
    sinew(
      head,
      gums,
      [
        [0, -0.063, 0.373],
        [s * 0.088, -0.094, 0.341],
        [s * 0.126, -0.235, 0.285],
        [s * 0.081, -0.368, 0.264],
        [0, -0.411, 0.245],
      ],
      [0.013, 0.019, 0.018, 0.016, 0.011],
      24,
    );
    for (let j = 0; j < 7; j++) {
      let x = s * (0.008 + j * 0.015),
        y = -0.076 - j * j * 0.00165;
      sinew(
        head,
        ivory,
        [
          [x, y, 0.351 - j * 0.005],
          [x, y - 0.027, 0.355 - j * 0.005],
          [x * 0.96, y - between(0.038, 0.063), 0.346 - j * 0.005],
        ],
        [0.011, 0.01, 0.002],
        6,
      );
      sinew(
        head,
        ivory,
        [
          [x, -0.392 + j * j * 0.001, 0.257],
          [x, -0.343 + j * j * 0.001, 0.291],
          [x * 0.93, -0.33 + j * j * 0.001, 0.309],
        ],
        [0.012, 0.009, 0.001],
        6,
      );
    }
  }
  mass(head, mane, 0, 0.031, -0.121, 0.389, 0.499, 0.323);
  for (let i = 0; i < 320; i++) {
    let s = i % 2 ? 1 : -1,
      u = between(0.253, 0.441),
      d = between(-0.29, 0.204),
      front = i < 55;
    if (front) {
      u = between(0.175, 0.34);
      d = between(0.205, 0.284);
    }
    let r = between(0.007, 0.03),
      y = between(-1.36, -0.42);
    if (i > (compactGPU ? 147 : 221)) continue;
    sinew(
      tresses,
      i % 7 ? mane : hideMat,
      [
        [s * 0.022, 0.484, 0.055],
        [s * (u * 0.65), 0.407, d + 0.05],
        [s * u, 0.172, d],
        [s * u * 1.07, -0.167, d + 0.041],
        [s * u * 1.22, y * 0.75, d + 0.084],
        [s * u * 1.38, y, d + 0.167],
      ],
      [r, r, r * 0.91, r * 0.8, r * 0.55, 0.0005],
      13,
      4,
    );
  }
  compact(tresses);
  let dress = [];
  for (let i = 0; i <= 32; i++) {
    let v = i / 32;
    dress.push([
      0.046 + v * 1.45,
      0.273 + 0.24 * (1 - v) ** 1.5,
      0.19 + 0.188 * (1 - v),
      -0.106 * (1 - v),
    ]);
  }
  profile(
    body,
    silk,
    dress,
    (v, a, i) => {
      let k = 1 - i / 32,
        w = 1 + (0.04 + k * 0.08) * Math.sin(21 * a + 2 * k);
      v[0] *= w;
      v[2] *= w;
      v[1] += (Math.sin(19 * a) + 0.55 * Math.sin(43 * a)) * 0.115 * k ** 7;
    },
    compactGPU ? 48 : 76,
  );
  profile(body, silk, [
    [1.3, 0.263, 0.178],
    [1.54, 0.308, 0.218],
    [1.72, 0.352, 0.196],
    [1.817, 0.335, 0.153],
    [1.88, 0.158, 0.114],
    [1.93, 0.108, 0.096],
  ]);
  mass(body, pale, 0, 1.957, 0, 0.106, 0.226, 0.102);
  for (let [i, arm] of arms.entries()) {
    arm.clear();
    let s = i ? 1 : -1;
    sinew(
      arm,
      silk,
      [
        [0, 0, 0],
        [s * 0.151, -0.34, 0.043],
        [s * 0.23, -0.625, 0.18],
      ],
      [0.128, 0.092, 0.143],
    );
    sinew(
      arm,
      pale,
      [
        [s * 0.23, -0.603, 0.14],
        [s * 0.322, -0.825, 0.33],
        [s * 0.393, -1.067, 0.568],
      ],
      [0.071, 0.066, 0.035],
    );
    mass(arm, pale, s * 0.414, -1.094, 0.633, 0.072, 0.081, 0.066);
    for (let j = -2; j <= 2; j++)
      sinew(
        arm,
        pale,
        [
          [s * (0.409 + 0.026 * j), -1.117, 0.641],
          [s * (0.442 + 0.041 * j), -1.215, 0.751],
          [s * (0.43 + 0.051 * j), -1.265, 0.851],
          [s * (0.41 + 0.049 * j), -1.215, 0.92],
        ],
        [0.016, 0.014, 0.011, 0.001],
        10,
        6,
      );
    compact(arm);
  }
  compact(head);
  compact(body);
}
function chitin(rig) {
  const { body, head, arms } = rig;
  rig.fangs = [];
  rig.tarsi = [];
  head.clear();
  mass(head, hideMat, 0, 0, 0, 0.537, 0.427, 0.499);
  mass(head, gums, 0, -0.209, 0.433, 0.266, 0.19, 0.079);
  mass(head, pitchMat, 0, -0.21, 0.482, 0.217, 0.144, 0.054);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let x = s * (0.114 + i * 0.09),
        y = 0.087 + 0.132 * Math.sin(i * 1.23),
        z = 0.46 - 0.016 * i * i,
        r = i === 0 ? 0.11 : 0.074;
      mass(head, vitreous, x, y, z, r, r, r);
      mass(head, lampEye, x, y, z + r * 0.92, r * 0.32, r * 0.34, r * 0.11);
      mass(head, pitchMat, x, y, z + r, r * 0.15, r * 0.4, r * 0.065);
      mass(
        head,
        pin,
        x - r * 0.29,
        y + r * 0.32,
        z + r,
        r * 0.105,
        r * 0.105,
        r * 0.072,
      );
    }
    const fang = new T.Group();
    rig.fangs.push(fang);
    head.add(fang);
    fang.position.set(0.28 * s, -0.11, 0.28);
    sinew(
      fang,
      horn,
      [
        [0, 0, 0],
        [s * 0.11, -0.11, 0.13],
        [s * 0.071, -0.321, 0.292],
        [-s * 0.157, -0.416, 0.343],
      ],
      [0.121, 0.122, 0.071, 0.001],
      18,
    );
    for (let k = 0; k < 5; k++) {
      const v = k / 4;
      sinew(
        fang,
        ivory,
        [
          [s * (0.069 - v * 0.083), -0.182 - 0.18 * v, 0.209 + 0.119 * v],
          [s * (0.042 - v * 0.105), -0.197 - 0.18 * v, 0.242 + 0.089 * v],
          [s * (0.01 - v * 0.11), -0.205 - 0.18 * v, 0.277 + 0.077 * v],
        ],
        [0.015, 0.009, 0.001],
        5,
        5,
      );
    }
    compact(fang);
    for (let k = 0; k < 4; k++) {
      const x = 0.114 + k * 0.09,
        y = 0.087 + 0.132 * Math.sin(k * 1.23),
        z = 0.46 - 0.016 * k * k;
      sinew(
        head,
        horn,
        [
          [s * (x - 0.067), y + 0.041, z + 0.018],
          [s * x, y + 0.089, z + 0.024],
          [s * (x + 0.067), y + 0.064, z - 0.038],
        ],
        [0.004, 0.029, 0.009],
        8,
        5,
      );
    }
    for (let i = 0; i < 9; i++) {
      let x = s * (i + 0.5) * 0.021;
      sinew(
        head,
        ivory,
        [
          [x, -0.119, 0.496],
          [x, -0.174, 0.553],
          [x * 0.87, -between(0.188, 0.264), 0.541],
        ],
        [0.018, 0.013, 0.001],
        6,
      );
      sinew(
        head,
        ivory,
        [
          [x, -0.327, 0.484],
          [x, -0.297, 0.546],
          [x * 0.81, -0.26, 0.528],
        ],
        [0.018, 0.011, 0.001],
        6,
      );
    }
    for (let j = 0; j < 130; j++) {
      let x = rand() * 0.5,
        y = rand() * 0.37,
        z =
          0.49 * Math.sqrt(Math.max(0, 1 - (x / 0.52) ** 2 - (y / 0.42) ** 2));
      sinew(
        head,
        mane,
        [
          [s * x, y, z],
          [s * x * 1.18, y * 1.18, z + 0.028],
          [s * x * 1.24, y * 1.3, z + 0.04],
        ],
        [0.008, 0.004, 0.001],
        4,
        4,
      );
    }
  }
  const bristle=taper17([[0,0,0],[0,.121,.03]],[.014,.001],3,4);
  for (let [i, leg] of arms.entries()) {
    let k = i % 4,
      s = i < 4 ? -1 : 1,
      x = s * (1.03 + 0.25 * Math.sin(k)),
      z = (1.5 - k) * 0.55;
    leg.clear();
    sinew(
      leg,
      hideMat,
      [
        [0, 0, 0],
        [x * 0.38, 0.218, z * 0.47],
        [x, 0.8, z],
      ],
      [0.122, 0.08, 0.108],
    );
    const foot = new T.Group();
    rig.tarsi.push(foot);
    leg.add(foot);
    foot.position.set(x, 0.8, z);
    sinew(
      foot,
      mane,
      [
        [0, 0, 0],
        [x * 0.22, -0.34, z * 0.34],
        [x * 0.37, -1.23, z * 0.66],
        [x * 0.39, -1.5, z * 0.73],
      ],
      [0.101, 0.076, 0.032, 0.001],
    );
    mass(leg, horn, x, 0.8, z, 0.102, 0.119, 0.119);
    for (let j = 0; j < 32; j++) {
      const u=rand();
      piece(leg,horn,bristle).position.set(x*u,.8*u,z*u);
    }
    compact(leg);
  }
  compact(head);
}

// Fur flows back from the muzzle along the cheeks and neck.
// The dog can cock either ear and snap the lower teeth up behind the
// upper canines. Only rigid pieces move. The teeth stay in their sockets.
function houndMouth17(head) {
  const hinge=new T.Group(),lower=new T.Group();
  head.add(hinge);
  hinge.name="lower jaw";hinge.position.set(0,-.236,.138);
  hinge.add(lower);lower.position.copy(hinge.position).negate();
  const enamel=surface(0xb99869,0x3f332a,.001);
  mass(head,pitchMat,0,-.195,.299,.207,.181,.197);
  mass(head,gums,0,-.173,.446,.179,.060,.134);
  mass(lower,hideMat,0,-.402,.352,.188,.081,.235);
  mass(lower,pitchMat,0,-.366,.375,.183,.059,.202);
  mass(lower,gums,0,-.337,.452,.113,.038,.084);
  for(const s of [-1,1]){
    sinew(lower,hideMat,[[s*.12,-.24,.113],[s*.174,-.332,.3],[s*.104,-.423,.493]],[.067,.073,.04],7,7);
    sinew(head,pitchMat,[[s*.011,-.15,.591],[s*.118,-.176,.572],[s*.19,-.172,.442],[s*.208,-.208,.297]],[.018,.03,.024,.012],8,6);
    // A broken corner of the right fang and three incisors on each side.
    for(let i=0;i<6;i++){
      const canine=i===3;
      const x=s*[.016,.048,.082,.135,.16,.163][i];
      const z=[.57,.564,.556,.531,.462,.394][i];
      const width=canine?.03:i<3?.014+i*.002:.021;
      const tip=canine?(s<0?-.365:-.32):-.248-.018*Math.sin(4*i+s);
      sinew(head,enamel,[[x,-.161,z-.022],[x*1.045,-.215,z],[x*.95,tip,z-(canine?.042:.012)]],
        [width,width*.92,canine&&s>0?.009:.002],canine?6:4,6);
      const u=x*(canine?.73:1),v=z-(canine?.023:.035);
      sinew(lower,enamel,[[u,-.372,v-.018],[u,-.335,v],[u*.96,canine?-.239:-.308+.012*Math.cos(i+s),v-.012]],
        [width*.77,width*.71,.002],canine?6:4,6);
    }
    // Nostrils, tear ducts and whisker roots break up the torchlight.
    mass(head,pitchMat,s*.059,-.042,.657,.029,.022,.012,-s*.4);
    for(let i=0;i<6;i++){
      const x=.094+(i%3)*.039,y=-.1-.026*(i%2);
      mass(head,pitchMat,s*x,y,.598-(x-.12)**2*3,.007,.005,.007);
    }
    const ear=new T.Group();head.add(ear);
    ear.position.set(s*.224,.23,-.034);
    ear.name=s<0?"left ear":"right ear";
    profile(ear,mane,[
      [-.1,.10,.09],[-.024,.14,.116],[.076,.12,.085],[.19,.086,.052],
      [.269,.048,.029],[.365,.002,.002]
    ],(v,a,i)=>{v[0]+=s*(.014+i*.022);v[2]-=i*i*.004},10);
    profile(ear,hideMat,[
      [.018,.016,.005,.102],[.058,.079,.013,.078],[.15,.055,.01,.036],[.26,.003,.003,-.03]
    ],(v,a,i)=>v[0]+=s*(.054+i*.018),8);
  }
  compact(lower);
  return hinge;
}
function predator(head, tiger = false) {
  const coat = tiger ? surface(0xd78241, 0x18100b) : mane,
    beard = tiger ? chalk : hideMat;
  mass(head, coat, 0, 0.012, -0.022, 0.384, 0.39, 0.449);
  const hinge=tiger?null:houndMouth17(head);
  if(tiger)mass(head, pitchMat, 0, -0.226, 0.339, 0.218, 0.244, 0.241);
  mass(head, coat, 0, -0.048, 0.267, 0.214, 0.202, 0.328);
  if(tiger)mass(head, beard, 0, -0.405, 0.348, 0.203, 0.089, 0.249);
  mass(head, vitreous, 0, -0.041, 0.598, 0.122, 0.077, 0.068);
  for (let s of [-1, 1]) {
    mass(head, beard, s * 0.122, -0.116, 0.453, 0.139, 0.106, 0.144);
    mass(
      head,
      pitchMat,
      s * 0.176,
      0.082,
      0.352,
      0.102,
      0.055,
      0.038,
      s * 0.31,
    );
    mass(head, lampEye, s * 0.175, 0.078, 0.39, 0.04, 0.026, 0.014, s * 0.22);
    mass(head, pitchMat, s * 0.175, 0.078, 0.404, 0.008, 0.024, 0.006);
    mass(head, pin, s * 0.16, 0.084, 0.41, 0.008, 0.008, 0.005);
    glow(s * 0.176, 0.079, 0.412, 0xff570e, 0.33, 0.75, head);
    sinew(
      head,
      coat,
      [
        [s * 0.086, 0.141, 0.34],
        [s * 0.218, 0.18, 0.294],
        [s * 0.321, 0.162, 0.164],
      ],
      [0.044, 0.059, 0.017],
    );
    if(tiger){
      sinew(
        head,
        coat,
        [
          [s * 0.222, 0.184, 0],
          [s * 0.301, 0.342, -0.056],
          [s * 0.361, 0.421, -0.141],
        ],
        [0.166, 0.123, 0.072],
      );
      mass(
        head,
        hideMat,
        s * 0.298,
        0.344,
        0.018,
        0.074,
        0.105,
        0.066,
        -s * 0.36,
      );
      for (let i = 0; i < 8; i++) {
        let x = s * (0.012 + i * 0.021),
          z = 0.57 - i * i * 0.0012;
        sinew(
          head,
          ivory,
          [
            [x, -0.162, z],
            [x, -0.224, z + 0.007],
            [x * 0.9, i === 6 ? -0.362 : -0.262, z - 0.018],
          ],
          [0.024, 0.016, 0.001],
          7,
        );
        sinew(
          head,
          ivory,
          [
            [x, -0.379, z - 0.044],
            [x, -0.337, z - 0.022],
            [x * 0.99, i === 5 ? -0.256 : -0.307, z - 0.014],
          ],
          [0.021, 0.016, 0.001],
          7,
        );
      }
    }
    for (let j = 0; j < 14; j++) {
      let h = between(-0.187, -0.086);
      sinew(
        head,
        beard,
        [
          [s * 0.167, h, 0.526],
          [s * 0.32, h + 0.035, 0.551],
          [s * between(0.4, 0.57), h - 0.064, 0.51],
        ],
        [0.0025, 0.0018, 0.0001],
        6,
        3,
      );
    }
    // Tufts and leg bristles differ only in their roots. Bend one copy
    // per side, then bake every root into the original material group.
    const tuft=taper17([[0,0,0],[s*.102,-.04,-.057],[s*.164,-.141,-.17]],[.025,.017,.001],5,4);
    for (let i=0;i<162;i++){
      const y=between(-.29,.24),x=between(.199,.33),z=between(.032,.206);
      piece(head,tiger&&Math.sin(y*43)>0?mane:i%4?coat:beard,tuft).position.set(s*x,y,z);
    }
    if (tiger)
      for (let i = 0; i < 4; i++)
        sinew(
          head,
          mane,
          [
            [s * 0.236, 0.264 + i * 0.024, 0.18],
            [s * 0.134, 0.207 + i * 0.047, 0.312 - i * 0.035],
            [0, 0.168 + i * 0.053, 0.379 - i * 0.031],
          ],
          [0.001, 0.023, 0.001],
        );
  }
  compact(head);
  return hinge;
}
