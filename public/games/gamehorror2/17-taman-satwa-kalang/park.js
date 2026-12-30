"use strict";
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.035, 64);
document.body.prepend(renderer.domElement);
cam.rotation.order = "YXZ";
scene.add(cam);
let resolutionFactor = 1,
  sampleSeconds = 0,
  sampleFrames = 0;
// Adapt only after sustained slow frames. Keep native UI resolution.
function monitorFrames(dt) {
  if (!compactGPU || mode !== "play" || document.hidden || dt > 0.75) return;
  sampleFrames++;
  sampleSeconds += dt;
  if (sampleSeconds < 2.5) return;
  const fps = sampleFrames / sampleSeconds;
  sampleFrames = sampleSeconds = 0;
  const next =
    fps < 29
      ? Math.max(0.68, resolutionFactor - 0.12)
      : fps > 48
        ? Math.min(1, resolutionFactor + 0.06)
        : resolutionFactor;
  if (Math.abs(next - resolutionFactor) > 0.01) {
    resolutionFactor = next;
    resize();
  }
}
// setPixelRatio calls setSize internally. A second allocation after the
// canvas work can stall an entire queued frame, including on Settings.
let bufferW17=0,bufferH17=0,bufferRatio17=0;
function resize(force=false) {
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  let grade=window.kalangGrade;
  if(grade===undefined){
    let first;
    try{first=JSON.parse(localStorage.getItem("kalang.preferences"))}catch{}
    const n=first?.grade;
    grade=Number.isInteger(n)&&n>=0&&n<=3?n:first?.lite?1:2;
  }
  const ratio=resolutionFactor*Math.min(
    devicePixelRatio||1,
    Math.sqrt([240000,390000,760000,1880000][grade]/(w*h)),
    grade===3?1.6:compactGPU?1.12:1.25
  );
  cam.aspect=w/h;
  cam.updateProjectionMatrix();
  if(force!==true && bufferW17===w && bufferH17===h && bufferRatio17===ratio)return;
  renderer.setDrawingBufferSize(w,h,ratio);
  renderer.domElement.style.width=w+"px";
  renderer.domElement.style.height=h+"px";
  bufferW17=w;bufferH17=h;bufferRatio17=ratio;
}
onresize=resize;
resize();
scene.background = new T.Color(0x253b46);
scene.fog = new T.FogExp2(0x253b46, 0.046);
const hemi = new T.HemisphereLight(0xbbdfef, 0x453b47, 0.58),
  moon = new T.DirectionalLight(0x91dfff, 1.13);
moon.position.set(-6, 10, 4);
scene.add(moon, hemi);
const torch = new T.SpotLight(0xffecd1, 58, 28, 0.55, 0.8, 1.4);
cam.add(torch, torch.target);
torch.position.set(0.18, -0.14, 0);
torch.target.position.set(0, -0.25, -6);
let seed = 877;
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const between = (a, b) => a + rand() * (b - a);
function texture(w, h, draw, readPixels=false) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  // Only the few surfaces that immediately export pixels need a CPU canvas.
  draw(c.getContext("2d",readPixels?{willReadFrequently:true}:undefined), w, h);
  let m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  return m;
}
const grain = texture(240, 240, (c) => {
  const pixels=c.createImageData(240,240);
  const bits=new Uint32Array(pixels.data.buffer);
  for (let i=0;i<bits.length;i++) bits[i]=rand()<.5?0xff000000:0xffffffff;
  c.putImageData(pixels,0,0);
},true);
$("grain").style.backgroundImage = "url(" + grain.image.toDataURL() + ")";
const halo = texture(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [v, a] of [
    [0, 1],
    [0.09, 0.65],
    [0.25, 0.25],
    [0.6, 0.07],
    [1, 0],
  ])
    g.addColorStop(v, "rgba(255,255,255," + a + ")");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
function glow(x, y, z, color, size, opacity = 0.7, parent = scene) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  parent.add(s);
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  return s;
}
const geometries = {
  box: new T.BoxGeometry(),
  rock: new T.DodecahedronGeometry(0.5, 0),
  pole: new T.CylinderGeometry(0.38, 0.5, 1, 7),
  tip: new T.ConeGeometry(0.5, 1, compactGPU ? 4 : 6, 1, compactGPU),
};
const batches = {},
  materials = {};
function shape(
  type,
  color,
  x,
  y,
  z,
  w,
  h,
  d,
  rx = 0,
  ry = 0,
  rz = 0,
  parent = null,
) {
  const key =
      type +
      (color === leaf ? "leaves" : typeof color) +
      ":" +
      Math.floor(x / 24) +
      ":" +
      Math.floor(z / 24),
    mat = (materials[color] ??=
      typeof color === "string"
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshLambertMaterial({ color }));
  // Static fixtures are written straight to instance buffers below.
  // A position, rotation and scale are all that survive until that pass.
  // Reserve full scene nodes for moving doors, switches and other actors.
  if(!parent){
    const record={
      x,y,z,w,h,d,rx,ry,rz,size:Math.max(w,h,d),tint:mat.color,
      quaternion:null
    };
    (batches[key]??={type,mat,list:[]}).list.push(record);
    return record;
  }
  const o=new T.Mesh(geometries[type],mat);
  o.position.set(x,y,z);
  o.scale.set(w,h,d);
  o.rotation.set(rx,ry,rz);
  parent.add(o);
  return o;
}
const box = (...a) => shape("box", ...a),
  rock = (...a) => shape("rock", ...a);
function limb(color, a, b, w, parent = null, type = "pole") {
  let v = new T.Vector3(...a),
    u = new T.Vector3(...b),
    m = v.clone().lerp(u, 0.5);
  let o = shape(
    type,
    color,
    ...m.toArray(),
    w,
    v.distanceTo(u),
    w,
    0,
    0,
    0,
    parent,
  );
  if(!parent)o.quaternion=new T.Quaternion();
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u.sub(v).normalize());
  return o;
}
const signs = new Map();
// Reuse the pitting layer at the three label resolutions. A full sign used
// five random draws per chip. Preserve the park's layout stream on reuse.
const enamelWear17=new Map();
// With a reused plate we still owe the layout stream five draws per
// chip. Compose that fixed affine step once for every sign in the park.
const reusePlate17=(()=>{
  let a=1,b=0;
  for(let i=0;i<3400*5;i++){
    a=Math.imul(1664525,a);
    b=(Math.imul(1664525,b)+1013904223)|0;
  }
  return value=>(Math.imul(a,value)+b)>>>0;
})();
function wallFlakes17(c,scale){
  let plate=enamelWear17.get(scale);
  const turn=seed>>>30;
  if(!plate){
    plate=document.createElement("canvas");
    plate.width=1024*scale;plate.height=192*scale;
    const g=plate.getContext("2d");
    g.scale(scale,scale);
    for(let i=0;i<3400;i++){
      g.fillStyle=rand()<.5?"#0005":"#a7785022";
      g.fillRect(rand()*1024,rand()*192,rand()*6,rand()*6);
    }
    // Rain tracks below the upper lip and two pairs of recessed fixings.
    for(let j=0;j<23;j++){
      const x=j*571%1010;
      g.fillStyle="#975b3419";g.fillRect(x,2,2+(j*17)%9,15+(j*67)%140);
    }
    for(const x of [32,992])for(const y of [31,161]){
      for(const [d,r,col] of [[2,9,"#100c09c4"],[0,7,"#897e66"],[-2,4,"#bfb59a"]]){
        g.fillStyle=col;g.beginPath();g.arc(x,y+d,r,0,2*pi);g.fill();
      }
      g.fillStyle="#2d251e";g.fillRect(x-5,y,10,2);
    }
    enamelWear17.set(scale,plate);
  }else{
    seed=reusePlate17(seed);
  }
  c.save();
  if(turn&1){c.translate(1024,0);c.scale(-1,1)}
  if(turn&2){c.translate(0,192);c.scale(1,-1)}
  c.drawImage(plate,0,0,1024,192);c.restore();
}
function sign(label, x, y, z, w, h, rot = 0, bg = "#192321", ink = "#e9d9ac") {
  let key = label + bg + ink,
    scale = w > 7 ? 1 : w >= 3 ? 0.5 : 0.375;
  let map =
    signs.get(key) ??
    texture(1024 * scale, 192 * scale, (c) => {
      const W = 1024,
        H = 192;
      c.scale(scale, scale);
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.strokeRect(12, 12, W - 24, H - 24);
      c.fillStyle = ink;
      c.font = "bold 112px Georgia";
      c.textAlign = "center";
      c.fillText(label, 512, 135, 940);
      wallFlakes17(c,scale);
    });
  signs.set(key, map);
  let o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
  o.position.set(x, y, z);
  o.rotation.y = rot;
  scene.add(o);
  return o;
}
const dirt = texture(1024, 1024, (c, w) => {
  // Mix 145,000 wet patches and stone chips in a single opaque tile.
  // The random sequence also positions the rest of the park.
  const image = c.createImageData(w,w), px = image.data;
  new Uint32Array(px.buffer).fill(0xff444544);
  for (let i = 0; i < 145000; i++) {
    const large=i<3000, r=rand()*(large?36:3), dark=rand()<(large?0.5:0.55);
    const x=rand()*w, y=rand()*w, right=Math.min(w,x+r);
    const bottom=Math.min(w,y+r*between(0.2,1.2));
    const opacity=(large?(dark?17:9):(dark?85:48))/255;
    const red=dark?0:large?195:255, green=dark?0:large?170:228, blue=dark?0:large?136:197;
    for (let iy=y|0; iy<bottom; iy++) {
      const a=opacity*(Math.min(bottom,iy+1)-Math.max(y,iy));
      for (let ix=x|0; ix<right; ix++) {
        const alpha=a*(Math.min(right,ix+1)-Math.max(x,ix)), k=(iy*w+ix)*4;
        px[k]+=(red-px[k])*alpha;
        px[k+1]+=(green-px[k+1])*alpha;
        px[k+2]+=(blue-px[k+2])*alpha;
      }
    }
  }
  c.putImageData(image,0,0);
  for (let i = 0; i < 290; i++) {
    c.fillStyle = "#1b19157a";
    c.beginPath();
    c.ellipse(rand() * w, rand() * w, between(2, 10), 2, rand() * pi, 0, 7);
    c.fill();
  }
});
dirt.wrapS = dirt.wrapT = T.RepeatWrapping;
dirt.repeat.set(16, 16);
dirt.anisotropy = 4;
let ground = new T.Mesh(
  new T.PlaneGeometry(550, 402),
  new T.MeshLambertMaterial({ map: dirt }),
);
ground.rotation.x = -pi / 2;
ground.position.z = -103;
scene.add(ground);
// @yield-park
const iron = 0x201f20,
  bark = 0x282123,
  leaf = 0x182c29,
  grass = 0x394333,
  bone = 0xb5a98e;
function tree(x, z, h) {
  let a = between(-1.5, 1.5),
    b = between(-1, 1);
  limb(bark, [x, -0.4, z], [x + a, h, z + b], h * 0.053);
  for (let i = 0; i < 6; i++) {
    let X = x + between(-3, 3),
      Z = z + between(-3, 3),
      H = h * between(0.68, 1.13);
    limb(
      bark,
      [x + a * 0.42, h * 0.4, z + b * 0.42],
      [X, H, Z],
      h * 0.024,
      null,
      "tip",
    );
    if (i < 4)
      rock(
        leaf,
        X,
        H,
        Z,
        between(3, 7),
        between(3, 6),
        between(3, 7),
        rand(),
        rand(),
      );
  }
}
function fence(x, z, len, axis, height = 3.1) {
  for (let i = 0; i <= len * 2; i++) {
    let dx = axis ? 0 : i / 2,
      dz = axis ? i / 2 : 0,
      r = i % 8 === 0 ? 0.17 : 0.046;
    box(iron, x + dx, height / 2, z + dz, r, height, r);
    if (i % 4 === 0)
      shape("tip", iron, x + dx, height + 0.15, z + dz, 0.18, 0.35, 0.18);
  }
  for (let y of [0.25, height - 0.2])
    box(
      iron,
      x + (axis ? 0 : len / 2),
      y,
      z + (axis ? len / 2 : 0),
      axis ? 0.1 : len,
      0.12,
      axis ? len : 0.1,
    );
}
for (let s of [-1, 1]) {
  fence(s * 108, -108, 176, true, 4);
  fence(s < 0 ? -108 : 5, 68, 103, false, 4);
  for (let i = 0; i < 75; i++) {
    tree(s * between(110, 127), between(-111, 75), between(10, 22));
    if (s > 0)
      tree(between(-112, 112), s * between(90, 107) - 20, between(10, 22));
  }
}
const lamps = [];
function lamp(x, z, color = 0xff6124, h = 3.7) {
  box(iron, x, h * 0.5, z, 0.12, h, 0.12);
  box(iron, x, h + 0.26, z, 0.62, 0.1, 0.62);
  box("#ffcf90", x, h, z, 0.28, 0.44, 0.28);
  const aura = glow(x, h, z, color, 5);
  lamps.push({ x, z, h, color, aura });
}
for (let s of [-1, 1]) {
  box(0x3c3631, s * 5, 2.85, 67, 1, 5.7, 1);
  box(iron, s * 5, 5.7, 67, 1.5, 0.25, 1.5);
  lamp(s * 4.35, 66, 0xff4312, 4);
}
box(iron, 0, 5.55, 67, 11, 1.75, 1);
sign("KALANG ZOO", 0, 5.55, 66.48, 10.7, 1.56, pi, "#361c16");
const gatePlate = sign("EXIT", 0, 2.3, 66.65, 3, 0.58, pi);
const wings = [-1, 1].map((side) => {
  const wing = new T.Group();
  scene.add(wing);
  wing.position.z = 66.8;
  const bar = (x, y, w, h, d = 0.1, angle = 0) =>
    box(iron, side * x, y, 0, w, h, d, 0, 0, angle * side, wing);
  for (let i = 0; i <= 14; i++) {
    const x = 0.06 + i * 0.35;
    bar(x, 2.22, i % 7 ? 0.051 : 0.12, 4.4);
    if (i % 2 === 0)
      shape("tip", iron, x * side, 4.54, 0, 0.16, 0.31, 0.16, 0, 0, 0, wing);
  }
  for (let y of [0.21, 0.54, 3.94, 4.28]) bar(2.5, y, 5, 0.11);
  bar(2.5, 2.25, 5.95, 0.075, 0.11, 0.59);
  bar(2.5, 2.25, 5.95, 0.075, 0.11, -0.59);
  return wing;
});
const blocks = [],
  relays = [],
  spots = [],
  roads = [-100, -60, -20, 20, 60, 100],
  lanes = roads.slice(0, -1);
const names = [
  "TIGER",
  "AVIARY",
  "ELEPHANT",
  "CROCODILE",
  "QUARANTINE",
  "PRIMATES",
  "DEER",
  "REPTILES",
  "GIRAFFE",
];
// @yield-park
for (let id = 0; id < 9; id++) {
  let x = (id % 3) * 40 - 40,
    z = Math.floor(id / 3) * 40 - 40;
  blocks.push({ x, z, r: 16 });
  box(id === 3 ? 0x1e3b3e : 0x253328, x, 0.04, z, 32, 0.13, 32);
  if (id === 4) {
    for (let s of [-1, 1]) {
      fence(x - 16, z + s * 16, 13, false);
      fence(x + 3, z + s * 16, 13, false);
      fence(s * 16, -16, 32, true);
      box(0x423d39, s * 9.5, 3, 0, 13, 6, 32);
      box(iron, 0, 5.3, s * 16, 32, 0.5, 0.6);
      sign(
        "04  /  QUARANTINE",
        0,
        4.25,
        s * 16.32,
        6,
        1,
        s === 1 ? 0 : pi,
        "#551f17",
      );
      for (let i = -3; i <= 3; i++) {
        box(iron, s * 2.94, 2, i * 4, 0.15, 4, 0.25);
        box(0x08090b, s * 2.88, 1.9, i * 4 + 2, 0.1, 1.6, 2.8);
        if (i % 2)
          for (let side of [-1, 1])
            rock(
              "#ff5a31",
              s * 2.82,
              1.86,
              i * 4 + 2 + side * 0.15,
              0.06,
              0.06,
              0.07,
            );
        for (let k = -4; k < 5; k++)
          box(iron, s * 2.8, 1.9, i * 4 + 2 + k * 0.29, 0.09, 1.7, 0.08);
      }
      lamp(s * 2.54, s * 14, 0xff1010, 3.3);
    }
    box(iron, 0, 4, 0, 6, 0.18, 32);
    for (let i = -2; i <= 2; i++) {
      box("#bf3622", 0, 3.84, i * 6, 1.5, 0.08, 0.24);
      glow(0, 3.7, i * 6, 0xff2112, 4);
    }
    box(iron, 1.55, 0.62, 0, 1.8, 1.24, 1.2);
    box("#ffdd66", 1.55, 1.3, 0, 0.56, 0.09, 0.35);
    sign("KEYCARD", 1.55, 1, 0.63, 1.7, 0.34);
    sign("KEYCARD", 1.55, 1, -0.63, 1.7, 0.34, pi);
    continue;
  }
  buildPen(id, x, z);
}
// @yield-park
expandPark();
for (let x of roads)
  for (let z of lanes) {
    let s = Math.sign(x);
    if (Math.abs(x) === 100) tree(x + s * 5, z, 12);
    lamp(x + 3.25, z - 3.25, 0xffae54, 4.4);
  }
for (let [id, x, z] of [
  [0, -80, -63],
  [1, 0, -97],
  [2, 40, -23],
  [3, -40, 17],
  [5, 80, 17],
  [7, 0, 57],
]) {
  let a = z === -97 ? pi : 0;
  box(iron, x, 1.1, z, 1.15, 2.2, 0.55);
  box(0x865027, x, 1.24, z, 1, 0.96, 0.6);
  for (let i = -1; i < 2; i++)
    box(iron, x + i * 0.25, 1.25, z, 0.12, 0.62, 0.7);
  let light = glow(x, 2.55, z, 0xff2b16, 5);
  let bulb = rock("#ff4222", x, 2.37, z, 0.44, 0.46, 0.44, 0, 0, 0, scene);
  sign(
    "RELAY  0" + (relays.length + 1),
    x,
    1.96,
    z + 0.31 * Math.cos(a),
    1,
    0.25,
    a,
  );
  relays.push({ x, z, id, light, bulb, done: false });
}
for (let x of [-97, -57, 57, 97])
  for (let z of [-80, -40, 0, 40]) {
    box(0x254548, x, 1.25, z, 1.35, 2.5, 1.65);
    box(iron, x, 2.55, z, 1.6, 0.17, 1.84);
    for (let i = -3; i <= 3; i++)
      box(iron, x, 1.8 + i * 0.065, z, 1.4, 0.032, 1);
    glow(x, 2.7, z, 0x41ffff, 3);
    spots.push({ x, z });
  }
const nodes = roads.flatMap((x) => lanes.map((z) => ({ x, z })));
// Traces on the service roads, and staff benches against the perimeter.
const benchRows17=[-49,-30,-9,10,31,49];
// Keep the seat and back local to the old fence. The park now extends
// well past its east perimeter, across the village and Sector 0.
function benchSolid17(x,z,r){
  if(Math.abs(Math.abs(x)-106.284)>.36+r)return false;
  return benchRows17.some(row=>Math.abs(row-z)<1.5+r);
}
for (let s of [-1, 1])
  for (let z of benchRows17) {
    let x = s * 106;
    for (let i = 0; i < 4; i++)
      box(bark, x + i * 0.16 * s, 0.56, z, 0.145, 0.08, 3);
    for (let i = 0; i < 3; i++)
      box(bark, x + s * 0.6, 0.8 + i * 0.19, z, 0.08, 0.16, 3);
    for (let a of [-1, 1])
      box(iron, x + s * 0.24, 0.28, z + a, 0.56, 0.56, 0.12);
  }
for (let n of nodes) {
  let dir = rand() < 0.5 ? 1 : -1;
  for (let i = 0; i < 20; i++) {
    let x = n.x + Math.sin(i * 0.26) + 0.22 * (-1) ** i,
      z = n.z + i * 0.76 * dir;
    rock(0x401613, x, 0.007, z, 0.23, 0.012, 0.41, 0, rand() * 0.5);
    for (let k = 0; k < 3; k++)
      rock(
        0x401613,
        x + rand() * 0.45,
        0.007,
        z + rand() * 0.4,
        0.09,
        0.014,
        0.1,
      );
  }
}
// @yield-park
annex();
// @yield-park
buildExpansion();
// @yield-park
buildFrontier();
// @yield-park
buildDetail();
// @yield-park
const scenery = [],
  staticLit = new T.MeshLambertMaterial(),
  staticUnlit = new T.MeshBasicMaterial();
// All grass in a batch bends away from the nearest moving predator.
const blades = new T.MeshLambertMaterial(),
  windClock = { value: 0 },
  hunterFoot = { value: new T.Vector3(500, 0, 500) };
blades.onBeforeCompile = (shader) => {
  shader.uniforms.kWind = windClock;
  shader.uniforms.kFoot = hunterFoot;
  shader.vertexShader =
    "uniform float kWind;uniform vec3 kFoot;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `
 vec3 anchor=instanceMatrix[3].xyz;
 vec2 delta=anchor.xz-kFoot.xz;
 vec4 mvPosition=instanceMatrix*vec4(transformed,1.0);
 float tip=smoothstep(-0.48,0.5,transformed.y);
 float bend=1.0-smoothstep(0.0,2.3,length(delta));
 mvPosition.xz+=tip*(vec2(.08,.03)*sin(kWind+dot(anchor.xz,vec2(.53,.34)))+delta*bend*.72);
 mvPosition.y-=tip*bend*.22;
 mvPosition=modelViewMatrix*mvPosition;
 gl_Position=projectionMatrix*mvPosition;`,
    );
};
const packing17=new T.Object3D();
for (let { type, mat, list } of Object.values(batches)) {
  let group = new T.InstancedMesh(
    geometries[type],
    type === "tip" && mat === materials[grass]
      ? blades
      : mat === materials[leaf]
        ? mat
        : mat.isMeshBasicMaterial
          ? staticUnlit
          : staticLit,
    list.length,
  );
  // Keep the largest objects first. Reduce distant ground clutter without reallocating instance buffers.
  if (mat !== materials[leaf]) {
    const size = o=>o.size;
    list.sort((a, b) => size(b) - size(a));
    group.detail = {
      all: list.length,
      mid: list.filter((o) => size(o) > 0.45).length,
      far: list.filter((o) => size(o) > 1.55).length,
    };
  }
  list.forEach((o, i) => {
    packing17.position.set(o.x,o.y,o.z);
    if(o.quaternion)packing17.quaternion.copy(o.quaternion);
    else packing17.rotation.set(o.rx,o.ry,o.rz);
    packing17.scale.set(o.w,o.h,o.d);
    packing17.updateMatrix();
    group.setMatrixAt(i,packing17.matrix);
    group.setColorAt(i, o.tint);
  });
  list.length = 0;
  group.matrixAutoUpdate = false;
  group.computeBoundingSphere();
  group.castShadow =
    !(compactGPU && type === "tip") &&
    !mat.isMeshBasicMaterial &&
    mat !== materials[leaf];
  group.receiveShadow = true;
  scenery.push(group);
  scene.add(group);
}
for (let k in batches) delete batches[k];
const pools = Array.from({ length: 4 }, () => {
  let l = new T.PointLight(0xff8822, 26, 11, 1.6);
  scene.add(l);
  return l;
});
function illuminate(p) {
  lamps.sort((a, b) => distance(a, p) - distance(b, p));
  pools.forEach((l, i) => {
    let a = lamps[i];
    l.position.set(a.x, a.h - 0.47, a.z);
    l.color.setHex(a.color);
    l.intensity = 33 * Math.max(0, 1 - distance(a, p) / 35);
  });
}

// The keeper wears a split deer skull.
function keeper() {
  let body = new T.Group(),
    head = new T.Group(),
    legs = [],
    jaw = new T.Group();
  scene.add(body);
  body.add(head);
  head.position.set(0, 2.67, 0.24);
  head.add(jaw);
  jaw.position.set(0, -0.12, 0.08);
  for (let s of [-1, 1]) {
    let leg = new T.Group();
    leg.position.set(s * 0.22, 1.5, 0);
    body.add(leg);
    legs.push(leg);
  }
  return { body, head, jaw, legs };
}
const beast = keeper(),
  ghost = keeper();
function shadow(x, z, w, d, parent = scene) {
  let o = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      color: 0x000000,
      map: halo,
      transparent: true,
      depthWrite: false,
      opacity: 0.98,
    }),
  );
  o.rotation.x = -pi / 2;
  o.position.set(x, 0.018, z);
  parent.add(o);
  return o;
}
beast.contact = shadow(0, 0, 4, 3, beast.body);
for (let a of [...relays, ...spots]) shadow(a.x, a.z, 6, 4);

const motes = new T.BufferGeometry(),
  dust = [];
for (let i = 0; i < 2700; i++)
  dust.push(between(-19, 19), between(-6, 11), between(-19, 19));
motes.setAttribute("position", new T.Float32BufferAttribute(dust, 3));
let ash = new T.Points(
  motes,
  new T.PointsMaterial({
    map: halo,
    depthWrite: false,
    size: 0.088,
    color: 0xdddcc2,
    transparent: true,
    opacity: 0.44,
  }),
);
scene.add(ash);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
nodes.push(
  { x: 20, z: -80 },
  { x: -20, z: -80 },
  { x: 0, z: 20 },
  { x: 0, z: -20 },
);
const exit = { x: 0, z: 66 },
  keyDesk = { x: 1.55, z: 0 };
const passGlow = glow(1.55, 1.55, 0, 0xffc941, 3);
const shutters = [-1, 1].map((s) =>
  box(0x51201a, 0, 1.92, s * 16, 6, 4, 0.19, 0, 0, 0, scene),
);
function blocked(x, z, r = 0.36, visitor = false) {
  return (
    (Math.abs(x - 102) < 5 + r &&
      Math.abs(z + 145) < 1.06 + r &&
      (!visitor || field17.stance !== 2 || Math.abs(z + 145) > 0.94 - r)) ||
    (visitor && tanksSolid(x, z, r)) ||
    x < -107.4 ||
    frontierBlocked(x, z, r) ||
    (typeof campaignSolid === "function" && campaignSolid(x, z)) ||
    z > 67.4 ||
    z < -275.4 ||
    expansionBlocked(x, z, r) ||
    northBlocked(x, z, r) ||
    blocks.some((b, i) =>
      visitor && b.pen
        ? penBlocked(b, x, z, r)
        : !(i === 11 && Math.abs(z + 80) < 2.75 - r) &&
          !(i === 4 && relays.every((a) => a.done) && Math.abs(x) < 3 - r) &&
          Math.max(Math.abs(x - b.x), Math.abs(z - b.z)) < 16 + r,
    )
  );
}
function clear(a, b) {
  let n = Math.ceil(distance(a, b) * 2);
  for (let i = 1; i < n; i++)
    if (blocked(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, 0.23))
      return false;
  return true;
}
// The first street pursuit may start while the next district is loading.
// Survey the road network in small slices from the first step of a shift.
// Never route a hunter on a partly solved or obsolete table.
const hunterRoads17=(()=>{
  let size=0, access, walls, progress, table, near, lastLeg;
  // Probe every twelfth sample first. A long line across an enclosure can
  // usually be rejected at once. The remaining probes keep the half-metre
  // spacing and identical endpoints used by clear(), even on diagonal paths.
  function sight(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(distance(a,b)*2);
    for(let i=6;i<n;i+=12)if(blocked(a.x+dx*i/n,a.z+dz*i/n,.23))return false;
    for(let i=1;i<n;i++)if(i%12!==6 && blocked(a.x+dx*i/n,a.z+dz*i/n,.23))return false;
    return true;
  }
  function doors(){
    return (relays.every(r=>r.done)?1:0) | (oldPark.doorOpen?2:0) |
      (frontierState.perimeter?4:0);
  }
  function reset(next,w){
    access=next;walls=w;progress=0;
    if(size!==nodes.length){
      size=nodes.length;
      near=new Int32Array(size);lastLeg=new Float64Array(size);
      table=Array.from({length:size},()=>new Float64Array(size));
    }
  }
  function survey(){
    const next=doors(),w=runWall?run.route.walls:null;
    if(next!==access || w!==walls || size!==nodes.length)reset(next,w);
    const cells=size*size;
    if(progress>=2*cells)return;
    const until=performance.now()+.86;
    let budget=128;
    do{
      if(progress<cells){
        const i=Math.floor(progress/size),j=progress%size;
        const a=nodes[i],b=nodes[j];
        table[i][j]=i===j?0:sight(a,b)?distance(a,b):Infinity;
      }else{
        // One row of a Floyd-Warshall pass. The pivot must not change
        // until every row has used the previous pass.
        const k=Math.floor(progress/size)-size,i=progress%size;
        const row=table[i],d=row[k],via=table[k];
        if(d!==Infinity)for(let j=0;j<size;j++){
          const candidate=d+via[j];
          if(candidate<row[j])row[j]=candidate;
        }
      }
      progress++;
    }while(progress<2*cells && --budget && (budget%4 || performance.now()<until));
  }
  function aim(a,b){
    if(clear(a,b))return b;
    const ready=progress===2*size*size;
    let end=0;
    if(ready)for(let i=0;i<size;i++){
      if(!sight(nodes[i],b))continue;
      near[end++]=i;
      lastLeg[i]=distance(nodes[i],b);
    }
    let best=Infinity,choice,nearest,closest=Infinity;
    for(let i=0;i<size;i++){
      const n=nodes[i],d=distance(a,n);
      if(d<closest){nearest=n;closest=d}
      if(d<=.55||d>=best||!sight(a,n))continue;
      // A cold Continue or a newly opened door can precede the first
      // full solve. Take a visible junction while the survey catches up.
      if(!ready){
        const cost=d+distance(n,b);
        if(cost<best){best=cost;choice=n}
        continue;
      }
      for(let j=0;j<end;j++){
        const m=near[j],cost=d+table[i][m]+lastLeg[m];
        if(cost<best){best=cost;choice=n}
      }
    }
    return choice||nearest;
  }
  return {survey,aim,get ready(){return !!size&&progress===2*size*size}};
})();

// Camera-space apparitions stay visible even beside a switch cabinet.
const visions = new T.Scene(),
  lens = new T.PerspectiveCamera(72, cam.aspect, 0.03, 32);
visions.add(ghost.body, new T.HemisphereLight(0xe2d9cf, 0x751a16, 1.05));
const alarm = new T.PointLight(0xff592b, 2.6, 5);
alarm.position.set(0.7, -0.3, 0);
visions.add(alarm);
const flock = Array.from({ length: 19 }, (_, i) => {
  let bat = new T.Group();
  visions.add(bat);
  rock(0x080808, 0, 0, 0, 0.22, 0.17, 0.4, 0, 0, 0, bat);
  for (let s of [-1, 1])
    limb(0x080808, [0, 0, 0], [s * 0.68, 0.18, 0.21], 0.29, bat, "tip");
  return bat;
});
function apparition(t) {
  const progress = 1 - scare / Math.max(0.01, startleLength);
  const rush = reduce ? 1 : Math.min(1, progress * 2.6);
  const bite = reduce
    ? 0
    : Math.pow(Math.sin(Math.max(0, progress - 0.39) * pi * 1.64), 2);
  alarm.color.setHex(
    impactRig ? casualty.color : kind === 6 ? 0x9acaff : 0xff592b,
  );
  alarm.intensity = reduce ? 2.2 : 1.3 + 1.8 * rush + 1.4 * bite;
  alarm.position.x = 0.65 * scareSide;
  lens.aspect = cam.aspect;
  lens.updateProjectionMatrix();
  ghost.body.visible = kind !== 2;
  let z =
    (kind === 1 ? 1.24 + scare * 6 : 1.25 + scare * 0.19) *
    (cam.aspect < 0.8 ? 1.36 : 1);
  if (death && !reduce) z += Math.pow(1 - rush, 2) * 2.6 - 0.08 * bite;
  ghost.body.position.set(death ? (1 - rush) * 0.62 * scareSide : 0, -2.55, -z);
  ghost.body.rotation.y = 0;
  ghost.head.rotation.set(0.05, 0, Math.sin(t * 17) * 0.18);
  ghost.jaw.rotation.x = 0.28 + 0.4 * bite + Math.sin(t * 18) * 0.19;
  flock.forEach((bat, i) => {
    bat.visible = kind === 2;
    if (!bat.visible) return;
    let v = scare * 16 - i * 0.34;
    bat.position.set(
      Math.sin(i * 13) * (0.25 + Math.abs(v) * 0.43),
      Math.cos(i * 5) * 0.72 + v * 0.15,
      -v,
    );
    bat.rotation.z = Math.sin(t * 9 + i) * 0.6;
    bat.children[1].rotation.z = Math.sin(t * 33 + i) * 0.96;
    bat.children[2].rotation.z = -bat.children[1].rotation.z;
  });
  visionMonster(t);
  if (impactRig) {
    ghost.body.visible = false;
    const slide = (1 - rush) ** 2;
    const depth = cam.aspect < 0.8 ? 1.88 : 1.28;
    const longFace = [2, 3, 5, 8, 12].includes(casualty.id) ? 0.4 : 0;
    impactRig.position.set(
      slide * scareSide * 1.21,
      0.066 - slide * 0.37,
      -depth - longFace - slide * 2.8 + bite * 0.19,
    );
    impactRig.rotation.set(
      -0.04 + slide * 0.31,
      -scareSide * 0.36 * slide + 0.07 * Math.sin(t * 8),
      scareSide * (slide * 0.51 + 0.18 * bite),
    );
    const mouth = impactRig.getObjectByName("mandible");
    if (mouth) mouth.rotation.x = 0.21 + 0.78 * rush - 0.82 * bite;
  }
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(visions, lens);
  renderer.autoClear = true;
}
