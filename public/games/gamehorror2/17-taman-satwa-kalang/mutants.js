"use strict";
let enclosure = null,
  casualty = null,
  expedition = false,
  completed = 0,
  impactRig = null;
const orb = new T.SphereGeometry(1, compactGPU ? 10 : 14, compactGPU ? 7 : 9);
const clawOrb = new T.SphereGeometry(1, compactGPU ? 7 : 9, compactGPU ? 5 : 6);
const warning = new T.Mesh(
  new T.RingGeometry(1.31, 1.42, 36),
  new T.MeshBasicMaterial({
    color: 0xff4824,
    transparent: true,
    opacity: 0.83,
    depthWrite: false,
    side: T.DoubleSide,
  }),
);
warning.rotation.x = -pi / 2;
warning.visible = false;
scene.add(warning);
// The floor ring sits below a standing player's feet when the attack locks.
// Show the sides of the actual swept hit area out towards the creature too.
// One strip is reused across the entire zoo, including short strikes.
const rush17 = (() => {
  let band;
  const radius = 1.42;
  function stripes() {
    const map = texture(128,384,c=>{
      for(let i=0;i<6;i++){
        const y=i*64;
        c.fillStyle="#fff";
        for(const x of [0,125])c.fillRect(x,y,3,46);
        c.fillStyle="#ffe9bb88";
        for(const s of [-1,1]){
          const x=s<0?2:126;
          c.beginPath();
          c.moveTo(x,y+48);
          c.lineTo(x-s*14,y+22);
          c.lineTo(x,y+9);
          c.fill();
        }
      }
      const glow=c.createLinearGradient(0,0,128,0);
      glow.addColorStop(0,"#ffc37564");glow.addColorStop(.23,"#ff542f03");
      glow.addColorStop(.77,"#ff542f03");glow.addColorStop(1,"#ffc37564");
      c.fillStyle=glow;c.fillRect(0,0,128,384);
    });
    band=new T.Mesh(plane,new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,color:0xff6731
    }));
    band.name="Charge / locked path";
    warning.add(band);
  }
  function telegraph(b) {
    const a=b.aim;
    const dx=b.mob.x-a.x,dz=b.mob.z-a.z,d=Math.hypot(dx,dz);
    const k=T.MathUtils.clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(d*d||1),0,1);
    const width=Math.hypot(p.x-a.x-k*dx,p.z-a.z-k*dz);
    // Hysteresis prevents a one-pixel twitch from alternating the prompt.
    b.outside=width>radius+(b.outside?.07:.21);
    const left=(b.phase-b.age)/b.windup;
    const ring=1+(reduce?0:.18*left);
    warning.position.set(a.x,.202,a.z);
    warning.scale.setScalar(ring);
    warning.visible=true;
    warning.material.opacity=b.outside?.48:.94-.38*left;
    warning.material.color.setHex(b.outside?0xda9a55:0xff4824);
    if(!band)stripes();
    band.visible=d>.6;
    band.position.set(dx*.5/ring,-dz*.5/ring,.002);
    band.rotation.z=Math.atan2(-dx,-dz);
    band.scale.set(radius*2/ring,d/ring,1);
    band.material.opacity=b.outside?.29:reduce?.75:.92-.44*left;
  }
  function prompt(b) {
    if(b.cleanUntil>b.age)return b.cleanText;
    if(b.aim&&b.age<b.phase)return b.outside?"STAY CLEAR":b.id===12?"REVERSE!":"SIDESTEP!";
    if(rollCall17.threat(b)&&distance(p,b.mob)<4&&cool<=0)
      return facing(b.mob)>.55 ? "FLASH NOW" : bearing(b.mob)+"  TURN TO FLASH";
    return rollCall17.prompt(b);
  }
  return {radius,telegraph,prompt};
})();

// The same small tiled relief maps cover all fifteen rigs. Separate RNG keeps
// visual fur and scale detail independent of mission randomization.
const coatBank = new Map();
function animalCoat(id) {
  const style = [3, 7, 15].includes(id)
    ? "scales"
    : [2, 12, 17].includes(id)
      ? "hide"
      : "fur";
  const motif = [0, 6, 7, 8,12].includes(id) ? id : style;
  if (coatBank.has(motif)) return coatBank.get(motif);
  let seed = 271;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const map = texture(256, 256, (c) => {
    c.fillStyle = "#cdcbc5";
    c.fillRect(0, 0, 256, 256);
    if (style === "scales") {
      for (let row = -2; row <= 24; row++)
        for (let col = -1; col <= 16; col++) {
          const x = col * 16 + (row % 2) * 8,
            y = (row * 256) / 22;
          c.fillStyle = "#4c4943";
          c.beginPath();
          c.ellipse(x, y, 8.1, 9, 0, 0, 2 * pi);
          c.fill();
          const g = c.createLinearGradient(x - 3, y - 7, x + 3, y + 8);
          g.addColorStop(0, "#807e72");
          g.addColorStop(0.72, rand() < 0.5 ? "#e3decf" : "#faf6eb");
          g.addColorStop(1, "#8b867c");
          c.fillStyle = g;
          c.beginPath();
          c.ellipse(x, y, 7.3, 8, 0, 0, 2 * pi);
          c.fill();
        }
    }
    if (style === "hide") {
      for (let i = 0; i < 2400; i++) {
        const x = rand() * 256,
          y = rand() * 256,
          r = rand() * 4;
        c.fillStyle = "rgba(78,62,53,.24)";
        c.beginPath();
        c.arc(x, y, r, 0, 2 * pi);
        c.fill();
        c.fillStyle = "rgba(248,237,199,.69)";
        c.beginPath();
        c.arc(x - 0.4, y - 0.4, r * 0.87, 0, 2 * pi);
        c.fill();
      }
    }
    if (style==="hide" || style==="scales") {
      // Irregular pigment under the top layer, then fine fissures and pores.
      c.save();
      c.globalCompositeOperation="multiply";
      const amphibian=id===12;
      for(let i=0;i<132;i++){
        const x=rand()*256,y=rand()*256,r=2+rand()**3*(amphibian?17:12);
        c.fillStyle=amphibian?"#293c2a9b":"#57342d44";
        c.beginPath();
        for(let k=0;k<11;k++){
          const rad=r*(.54+.62*rand());
          c.lineTo(x+Math.cos(k*.571)*rad,y+Math.sin(k*.571)*rad*.72);
        }
        c.fill();
      }
      for(let i=0;i<30;i++){
        let x=rand()*256,y=rand()*256;
        c.strokeStyle=amphibian?"#48191272":"#321e1558";c.lineWidth=.7;
        c.beginPath();c.moveTo(x,y);
        for(let j=0;j<9;j++){x+=rand()*8-4;y+=rand()*6;c.lineTo(x,y);}
        c.stroke();
      }
      c.restore();
    }
    for (let i = 0; i < 8000; i++) {
      const x = rand() * 256,
        y = rand() * 256;
      c.strokeStyle =
        rand() < 0.38 ? "rgba(43,30,23,.28)" : "rgba(255,253,242,.59)";
      c.lineWidth = 0.4 + rand() * 0.65;
      c.beginPath();
      c.moveTo(x, y);
      if (style === "fur") {
        const a =
            0.43 * Math.sin(y * 0.073 + x * 0.024) +
            0.26 * Math.cos(x * 0.049) +
            0.28 * (rand() - 0.5),
          l = 3 + rand() * 14;
        c.quadraticCurveTo(
          x + a * l * 0.44,
          y + l * 0.4,
          x + (a + 0.15) * l,
          y + l,
        );
      } else c.lineTo(x + 0.7, y + 0.88);
      c.stroke();
    }
    // Coat markings follow the UV meridians of each anatomical mass.
    if (id === 0 || id === 7) {
      c.globalCompositeOperation = "multiply";
      c.fillStyle = id === 0 ? "#16140f" : "#40361b";
      for (let i = 0; i < 9; i++) {
        const x = 14 + i * 28,
          tip = 80 + rand() * 126;
        c.beginPath();
        c.moveTo(x - 8, 0);
        c.bezierCurveTo(x + 20, 51, x - 24, tip * 0.7, x + 7, tip);
        c.bezierCurveTo(x - 5, tip * 0.64, x + 25, tip * 0.49, x + 6, 0);
        c.fill();
        if (i % 2) {
          c.beginPath();
          c.moveTo(x, 54);
          c.quadraticCurveTo(x + 20, 29, x + 19, 12);
          c.quadraticCurveTo(x + 25, 32, x, 72);
          c.fill();
        }
      }
    } else if (id === 8 || id === 6) {
      c.globalCompositeOperation = id === 8 ? "multiply" : "screen";
      c.fillStyle = id === 8 ? "#4a3020" : "#efe1c2";
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const x = 16 + i * 32 + rand() * 4,
            y = 16 + j * 32 + rand() * 4;
          c.beginPath();
          for (let v = 0; v < 8; v++) {
            const a = ((v + 0.2 * rand()) * pi) / 4,
              r = (id === 8 ? 15 : 4) * (0.78 + 0.36 * rand());
            c.lineTo(x + r * Math.sin(a), y + r * Math.cos(a));
          }
          c.closePath();
          c.fill();
        }
    }
  });
  map.colorSpace = T.NoColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(style === "fur" ? 2 : 1.5, 1);
  coatBank.set(motif, map);
  return map;
}
function organism(b) {
  const id = b.id,
    root = groupIn(scene),
    torso = groupIn(root),
    legs = [],
    wings = [];
  const skin = surface(
    [
      0xaa4b23, 0x241729, 0x605962, 0x3a5645, 0, 0x503128, 0x7d5442, 0x51653c,
      0xba8537, 0, 0xc7bcbc, 0, 0x445939, 0x543465, 0x474046, 0x375e71, 0,
      0x4d2327, 0x543a3d,
    ][id],
  );
  skin.map = skin.bumpMap = animalCoat(id);
  skin.bumpScale = b.wet ? 0.0045 : 0.0021;
  skin.shininess = b.wet ? 62 : 16;
  if (b.wet) skin.specular.setHex(0x423e30);
  else skin.specular.setHex(0x231e1a);
  const eyes = new T.MeshBasicMaterial({ color: b.color });
  function ell(g, m, x, y, z, w, h, d, tilt = 0) {
    let o = piece(g, m, Math.max(w, h, d) < 0.22 ? clawOrb : orb);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.z = tilt;
    return o;
  }
  const tube = (g, m, points, r) =>
    sinew(
      g,
      m,
      points,
      r,
      points.length === 2 ? 3 : compactGPU ? 5 : 7,
      compactGPU ? 5 : 6,
    );
  if(id===6||id===8)return hoofStock17(id,root,torso,skin,eyes,ell,tube);
  const bird = id === 1 || id === 13,
    flat = id === 3 || id === 15,
    insect = id === 17;
  const height =
    {
      1: 1.93,
      2: 1.95,
      3: 0.47,
      5: 1.41,
      7: 0.31,
      10: 1.26,
      12: 0.57,
      13: 1.84,
      15: 0.45,
      17: 0.57,
    }[id] || 1.09;
  let width =
    id === 2 ? 0.96 : flat ? 0.89 : bird ? 0.37 : id === 7 ? 0.32 : 0.61;
  const length = flat ? 1.64 : id === 2 ? 1.48 : bird ? 0.62 : 1.11;
  // Horizontal girths along the spine: pelvis, tucked flank, deep chest, withers.
  const quadruped = !bird && !flat && !insect && ![7, 12].includes(id);
  if (quadruped) {
    const barrel = profile(
      torso,
      skin,
      [
        [-1, 0, 0, -0.08],
        [-0.9, 0.56, 0.57, -0.04],
        [-0.67, 0.92, 0.91, -0.04],
        [-0.4, 0.87, 0.86, -0.06],
        [-0.18, 0.8, 0.79, -0.09],
        [0.03, 0.91, 0.94, 0],
        [0.34, 1.02, 1.09, 0],
        [0.56, 0.93, 1.05, -0.06],
        [0.74, 0.78, 0.86, -0.16],
        [0.94, 0.37, 0.49, -0.21],
        [1, 0, 0, -0.23],
      ].map(([z, w, d, y]) => [z * length, w * width, d * width, y * width]),
      null,
      compactGPU ? 14 : 22,
    );
    barrel.rotation.x = pi / 2;
    barrel.position.y = height;
  } else ell(torso, skin, 0, height, 0, width, flat ? 0.295 : width, length);
  let H =
    id === 7
        ? 1.59
        : height + (flat ? 0.08 : insect ? 0.14 : bird ? 0.16 : 0.49);
  let Z = length * 0.86;
  tube(
    torso,
    skin,
    [
      [0, height, 0.22],
      [0, (height + H) * 0.5, Z * 0.68],
      [0, H, Z],
    ],
    [width * 0.66, id === 7 ? 0.19 : 0.31, 0.29],
  );
  const skullRig = groupIn(root, 0, H, Z);
  if (id === 7) {
    for (let j = 0; j < 13; j++) {
      const u = j / 12;
      ell(
        torso,
        j % 3 === 0 ? horn : skin,
        0.018 * Math.sin(u * 8),
        height + (H - height) * u,
        Z * u + 0.165,
        0.224 + 0.055 * u,
        0.073,
        0.11,
      );
    }
  }

  const jaw = groupIn(skullRig, 0, -0.12, 0.23);
  jaw.name = "mandible";
  if(id===0||id===5||id===10){
    ell(jaw, hideMat, 0, -0.16, 0.12, 0.3, 0.104, 0.25);
    ell(jaw, gums, 0, -0.117, 0.22, 0.26, 0.048, 0.16);
  }
  const muzzle = [0, 14, 18].includes(id);
  const dome = profile(
    skullRig,
    skin,
    [
      [-0.36, 0.116, 0.112, -0.068],
      [-0.26, 0.271, 0.234, -0.073],
      [-0.143, 0.361, 0.316, -0.016],
      [-0.038, 0.393, 0.429, 0.022],
      [0.047, 0.445, 0.444, 0.013],
      [0.13, 0.441, 0.437, 0],
      [0.192, 0.402, 0.404, 0],
      [0.262, 0.39, 0.383, 0.004],
      [0.348, 0.301, 0.266, -0.047],
      [0.419, 0.172, 0.152, -0.079],
      [0.445, 0, 0, -0.088],
    ],
    (v, a, i, f) => {
      if (f <= 0) return;
      const x = Math.abs(v[0]),
        y = v[1];
      const curve = (u, w, j, h) =>
        Math.exp(-(((x - u) / w) ** 2 + ((y - j) / h) ** 2));
      v[2] +=
        f *
        (0.078 * curve(0.161, 0.159, 0.251, 0.043) -
          0.077 * curve(0.164, 0.103, 0.149, 0.059) +
          0.088 * curve(0.271, 0.098, 0.051, 0.068) +
          (muzzle ? 0.147 : 0.063) * curve(0, 0.095, 0.086, 0.149));
    },
    compactGPU ? 20 : 34,
  );
  if ([3, 7, 12, 15].includes(id)) dome.scale.y = id === 7 ? 0.83 : 0.69;
  ell(skullRig, pitchMat, 0, -0.154, 0.332, 0.292, 0.196, 0.173);
  // A soft palate and two corner ligaments keep the mouth joined in a lunge.
  if(![13,17,15,1].includes(id))ell(skullRig, gums, 0, -0.104, 0.41, 0.264, 0.047, 0.131);
  const gaze = groupIn(skullRig, 0, 0.152, 0.419);
  for (let s of [-1, 1]) {
    tube(
      jaw,
      hideMat,
      [
        [s * 0.18, 0.096, -0.108],
        [s * 0.243, -0.101, 0.041],
        [s * 0.183, -0.157, 0.281],
      ],
      [0.068, 0.061, 0.038],
    );
    if (![3, 5, 10, 12].includes(id)) {
      const pairs = insect ? 4 : [1, 2, 14, 15, 18].includes(id) ? 1 : 2;
      for (let k = 0; k < pairs; k++) {
        const broad=id===1 || id===2,
          x = s * ((broad?.25:.166) + k * .095),
          y = (broad?.18:.151) + k * .052,
          z = (broad?.367:.426) - k * .07,
          r = k === 0 ? 0.087 : 0.048;
        ell(skullRig, vitreous, x, y, z, r, r * 0.86, r * 0.81, 0.21 * s);
        const z1 = z - 0.419 + r * 0.795,
          y1 = y - 0.152;
        ell(gaze, eyes, x, y1, z1, r * 0.422, r * 0.45, r * 0.16);
        ell(
          gaze,
          pitchMat,
          x,
          y1,
          z1 + r * 0.16,
          r * (id === 7 ? 0.068 : 0.21),
          r * 0.34,
          r * 0.06,
        );
        ell(
          gaze,
          pin,
          x - 0.012,
          y1 + 0.011,
          z1 + r * 0.23,
          r * 0.081,
          r * 0.08,
          r * 0.038,
        );
        tube(
          skullRig,
          skin,
          [
            [x - s * r, y + 0.006, z + 0.02],
            [x, y + r * 0.74, z + r * 0.56],
            [x + s * r * 1.11, y + r * 0.41, z - 0.012],
          ],
          [0.011, r * 0.33, 0.009],
        );
        tube(
          skullRig,
          hideMat,
          [
            [x - s * r * 0.87, y - 0.014, z + 0.023],
            [x, y - r * 0.65, z + r * 0.53],
            [x + s * r * 0.91, y - 0.02, z],
          ],
          [0.01, 0.013, 0.003],
        );
      }
      tube(
        skullRig,
        skin,
        [
          [s * 0.035, 0.222, 0.474],
          [s * 0.153, 0.263, 0.453],
          [s * 0.318, 0.308, 0.31],
          [s * 0.424, 0.194, 0.107],
        ],
        [0.021, 0.047, 0.055, 0.01],
      );
      for (let j = 0; j < 3; j++)
        tube(
          skullRig,
          gums,
          [
            [s * (0.129 + j * 0.031), 0.091, 0.468],
            [s * (0.122 + j * 0.049), 0.052, 0.479 - j * 0.015],
            [s * (0.158 + j * 0.052), -0.068 - 0.028 * j, 0.462 - j * 0.031],
          ],
          [0.009, 0.005, 0.001],
        );
    }
    if (id === 3) {
      if (s === 1) {
        ell(skullRig, skin, 0, -0.021, 0.785, 0.354, 0.137, 0.688);
        ell(jaw, skin, 0, -0.155, 0.55, 0.32, 0.095, 0.665);
        ell(jaw, gums, 0, -0.106, 0.557, 0.291, 0.066, 0.619);
      }
      ell(skullRig, skin, 0.109 * s, 0.042, 1.303, 0.112, 0.066, 0.108);
      ell(skullRig, vitreous, 0.114 * s, 0.075, 1.359, 0.061, 0.025, 0.042);
      for (let j = 0; j < 12; j++) {
        const x = s * (0.326 - 0.205 * (j / 11) ** 4),
          z = 0.419 + 0.089 * j,
          y = 0.127 + 0.046 * Math.sin(j * 2.41);
        tube(
          skullRig,
          ivory,
          [
            [x, -0.057, z],
            [x, -0.099, z + 0.019],
            [x * 0.91, -y - 0.061, z - 0.014],
          ],
          [0.031, 0.021, 0.001],
        );
        tube(
          jaw,
          ivory,
          [
            [x * 0.88, -0.134, z - 0.269],
            [x * 0.92, -0.076, z - 0.251],
            [x * 0.96, y - 0.15, z - 0.263],
          ],
          [0.024, 0.017, 0.001],
        );
      }
    }
    if (id === 10 || id === 5) {
      ell(torso, mane, 0, height, 0.38, width * 1.06, width * 1.04, 0.355);
    }
    if (id === 7 || id === 12)
      ell(
        skullRig,
        id === 7 ? skin : gums,
        s * 0.411,
        -0.072,
        -0.18,
        0.25,
        id === 7 ? 0.641 : 0.32,
        0.313,
        s * -0.22,
      );
    if (bird || id === 15) {
      let wing = groupIn(root, 0, height, 0);
      wings.push(wing);
      let span = id === 15 ? 2.12 : 1.89;
      ell(wing, skin, s * 0.882, 0, 0, 1.071, 0.091, 0.68);
      if (id === 13) {
        ell(wing, skin, s * 1.14, 0.42, 0.031, 1.16, 0.79, 0.102, s * 0.51);
        ell(wing, eyes, s * 1.38, 0.52, 0.148, 0.46, 0.39, 0.042);
        ell(wing, mane, s * 1.38, 0.52, 0.185, 0.353, 0.301, 0.048);
        ell(wing, eyes, s * 1.38, 0.52, 0.239, 0.118, 0.149, 0.021);
      }
      for (let j = 0; j < 11; j++) {
        let z = (j - 5) * 0.128;
        tube(
          wing,
          j % 3 ? skin : mane,
          [
            [s * 0.2, 0, z * 0.5],
            [s * 1.28, 0.116, z],
            [s * (span + 0.34 * Math.cos(j * 0.48)), 0.052, z * 1.5 - 0.51],
          ],
          [0.133, 0.11, 0.001],
        );
      }
      ell(wing, eyes, s * 1.17, 0.127, 0.008, 0.29, 0.029, 0.202);
      ell(wing, pitchMat, s * 1.17, 0.153, 0.008, 0.164, 0.027, 0.138);
      if (id === 13)
        tube(
          skullRig,
          ivory,
          [
            [s * 0.22, 0.21, 0.15],
            [s * 0.52, 0.61, 0.171],
            [s * 0.633, 0.91, 0],
          ],
          [0.058, 0.036, 0.001],
        );
    } else if (id !== 7) {
      for (let k = 0; k < (insect ? 4 : 2); k++) {
        let front = k === 0,
          reach = insect
            ? 1.61
            : id === 5 && front
              ? 1.12
              : id === 12
                ? 0.94
                : 0.25;
        let arm = groupIn(
          root,
          s * width * 0.49,
          height,
          insect ? 0.67 - k * 0.46 : front ? 0.57 : -0.56,
        );
        legs.push(arm);

        const rootX = s * reach,
          kneeX = rootX * 0.74,
          kneeY = insect ? 0.91 : -height * 0.54,
          kneeZ = front ? 0.22 : -0.27,
          footZ = insect ? (1.5 - k) * 0.61 : 0.12;
        const shank = groupIn(arm, kneeX, kneeY, kneeZ);
        arm.userData.lowerIndex = 0;
        const thigh =
          id === 2 ? 0.32 : insect ? 0.14 : id === 12 ? 0.24 : 0.205;
        tube(
          arm,
          skin,
          [
            [0, 0, 0],
            [kneeX * 0.57, kneeY * 0.52, kneeZ * 0.77],
            [kneeX, kneeY, kneeZ],
          ],
          [thigh, thigh * 1.08, thigh * 0.67],
        );
        ell(
          arm,
          skin,
          kneeX,
          kneeY,
          kneeZ,
          thigh * 0.74,
          thigh * 0.77,
          thigh * 0.76,
        );
        const dx = rootX - kneeX,
          dy = 0.157 - height - kneeY,
          dz = footZ - kneeZ;
        tube(
          shank,
          skin,
          [
            [0, 0, 0],
            [dx * 0.65, dy * 0.54, dz * 0.64 - (insect ? 0 : 0.099)],
            [dx, dy, dz],
          ],
          [thigh * 0.68, thigh * 0.53, insect ? 0.005 : thigh * 0.44],
        );
        if (!insect) {
          ell(shank, mane, dx, dy + 0.025, dz + 0.05, 0.145, 0.113, 0.217);
          for (let claw = -1; claw <= 1; claw++) {
            const cx = dx + claw * 0.073;
            ell(shank, mane, cx, dy - 0.005, dz + 0.181, 0.06, 0.073, 0.109);
            tube(
              shank,
              skin,
              [
                [cx, dy + 0.024, dz + 0.205],
                [cx + claw * 0.011, dy + 0.012, dz + 0.288],
                [cx + claw * 0.018, dy - 0.032, dz + 0.328],
              ],
              [0.031, 0.021, 0.002],
            );
          }
        } else {
          for (let j = 0; j < 4; j++) {
            let v = j / 7;
            tube(
              arm,
              skin,
              [
                [kneeX * v, kneeY * v, kneeZ * v],
                [kneeX * v - 0.03 * s, kneeY * v + 0.14, kneeZ * v - 0.03],
                [kneeX * v - 0.063 * s, kneeY * v + 0.29, kneeZ * v - 0.11],
              ],
              [0.033, 0.022, 0.001],
            );
          }
        }
        stockPart17(shank);
      }
    }
    if (insect)
      tube(
        skullRig,
        ivory,
        [
          [s * 0.28, -0.06, 0.245],
          [s * 0.421, -0.39, 0.535],
          [s * 0.12, -0.49, 0.71],
        ],
        [0.106, 0.075, 0.001],
      );
    for (let j = 0; j < 9; j++) {
      let z = length * (0.7 - j * 0.19),
        y = height + width * 0.72;
      tube(
        torso,
        j % 3 ? horn : eyes,
        [
          [s * 0.18, y - 0.22, z],
          [s * width * 0.52, y + 0.082, z - 0.11],
          [s * width * 0.69, y + 0.25 + 0.21 * Math.sin(j * 0.53), z - 0.394],
        ],
        [0.081, 0.062, 0.001],
      );
    }
  }
  let tail = null;
  if ([3, 7, 15, 5, 14].includes(id)) {
    tail = groupIn(root, 0, height, -0.69);
    tube(
      tail,
      skin,
      [
        [0, 0, 0],
        [0.27, -height * 0.2, -0.66],
        [0.56, 0.36 - height, -1.48],
        [-0.71, 0.37 - height, -2.55],
      ],
      [0.31, 0.223, 0.151, 0.015],
    );
  }

  // Bony arches sit on the rib cage. One moving organ tracks respiration.
  const growth = groupIn(torso, 0, height, 0);
  const depth = flat ? 0.295 : width;
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const f = 0.54 - j * 0.201,
        z = f * length,
        k = Math.sqrt(1 - f * f);
      const point = (a, shift) => [
        side * width * k * Math.cos(a),
        height + depth * k * Math.sin(a),
        z + shift,
      ];
      tube(
        torso,
        skin,
        [
          point(1.08, 0),
          point(0.47, -0.048),
          point(-0.14, -0.074),
          point(-0.81, -0.023),
        ],
        [0.058, 0.047, 0.039, 0.018],
      );
      if (j % 2 === 0) {
        const x = side * width * k * 0.91,
          y = depth * k * 0.4;
        tube(
          growth,
          ivory,
          [
            [x * 0.79, y, z],
            [x * 1.14, y + 0.08, z - 0.064],
            [x * 1.36, y + 0.26, z - 0.28],
          ],
          [0.064, 0.041, 0.001],
        );
        tube(
          growth,
          eyes,
          [
            [x * 0.96, y - 0.05, z],
            [x * 1.05, y - 0.15, z + 0.043],
            [x * 0.91, y - 0.28, z],
          ],
          [0.011, 0.022, 0.003],
        );
      }
    }
    if (!bird && !flat && !insect && id !== 7) {
      ell(
        torso,
        skin,
        side * width * 0.51,
        height + 0.025,
        length * 0.5,
        width * 0.58,
        width * 0.79,
        length * 0.42,
        side * 0.12,
      );
      ell(
        torso,
        skin,
        side * width * 0.49,
        height - 0.039,
        -length * 0.59,
        width * 0.55,
        width * 0.68,
        length * 0.36,
        side * 0.21,
      );
    }
  }
  const react=face17(id,skullRig,jaw,gaze,torso,wings,skin,eyes,ell,tube);
  stockPart17(jaw);
  stockPart17(gaze);
  stockPart17(growth);
  wings.forEach(stockPart17);
  legs.forEach(stockPart17);
  traits(id, skullRig, torso, skin, eyes, ell, tube, H);
  stockPart17(skullRig);
  stockPart17(torso);
  const contact=shadow(0, 0, 3, 4, root);
  return {
    root,contact,react,
    skullRig,
    gaze,
    legs,
    wings,
    H,
    Z,
    jaw,
    tail,
    torso,
    eyes,
    growth,
    pose: 0,
  };
}
function resetPens(retry) {
  doorway = null;
  casualty = null;
  enclosure = null;
  warning.visible = false;
  if (impactRig) {
    visions.remove(impactRig);
    impactRig = null;
  }
  for(const b of pens.values()){
    b.patrol=null;
    rollCall17.enter(b); b.quietAgain=0;
    b.freeze=0;
    if(b.rig){
      // Reusing a rig must not carry a half-shut gaze or a bent neck
      // into the next shift, even if it was hidden for several minutes.
      b.rig.lastPose=null;
      b.rig.resting17=0;
      b.rig.pose=Number(b.done);
    }
  }
  if (retry) return;
  completed = 0;
  for (let b of pens.values()) {
    b.done = false;
    b.rest = null;
    if (b.rig) b.rig.pose = 0;
    b.puzzle = null;
    b.beacon.material.color.setHex(0xff9c24);
    b.bulb.material = materials["#ffaf39"];
  }
}
function changePen(next) {
  if (enclosure === next) return;
  if (enclosure) {
    pens17.leave(enclosure);
    doorway = null;
    grace = Math.max(grace, 4);
    think = 0;
    nextEvent = time + 9;
    if (active && distance(hunter, p) < 14) spawn(32);
  }
  enclosure = next;
  warning.visible = false;
  if (!next) return;
  dogTimer = ambush = 0;
  pens17.enter(next);
  rollCall17.enter(next);
  if(!next.done)ambience.learnCall(next.id);
  notify(next.done ? "Habitat secured." : next.title + " • " + next.tip, 5);
}
function bearing(where) {
  const angle = Math.atan2(p.x - where.x, p.z - where.z) - yaw;
  return ["↑", "↖", "←", "↙", "↓", "↘", "→", "↗"][
    ((Math.round((angle * 4) / pi) % 8) + 8) % 8
  ];
}
function penUV() {
  let b = enclosure;
  if (!b || b.done) return false;
  rollCall17.cancel(b);
  if (facing(b.mob) > 0.55 && distance(p, b.mob) < 16) {
    const range = distance(b.mob, p);
    b.recoil = {
      angle: Math.atan2(b.mob.x - p.x, b.mob.z - p.z),
      left: Math.max(0.35, 4.6 - range),
    };
    b.freeze = 4.8;
    ambience.hushCall(b);b.cryLen17=0;
    pens17.interrupt(b);
    b.feintUsed = true;
    cue(5, 1.34);
    if (!counterFlash(b.mob))
      notify("Mutant stunned. Find the yellow terminal!", 2);
  } else notify(distance(p,b.mob)>=16 ? "Too far. Get within 16 m." : "Missed. Face the mutant before firing.", 2);
  return true;
}
function localHunt(dt, dx, dz, sprint, backwards) {
  const b = enclosure;
  warning.visible = false;
  if (!b || b.done) return;
  b.age += dt;
  b.freeze -= dt;
  if (b.freeze>0 && (!b.wasFrozen||b.aim||b.feint)) pens17.interrupt(b);
  if (b.wasFrozen && b.freeze<=0) {
    b.wasFrozen=false;
    b.recoil=null;
    b.restUntil=b.age+.46;
    pens17.call(b);
  }
  if (!rollCall17.calm(b)&&!b.listening&&b.age > 1 && b.freeze <= 0 && distance(p, b.mob) < 9 && !b.heard) {
    b.heard = true;
    pens17.call(b);
  }
  const m = b.mob,
    t = b.age,
    d = distance(p, m),
    moving = Math.hypot(dx, dz) > 0.001;
  breath.volume = rollCall17.threat(b)?Math.max(0, 1 - d / 22) * 0.67:0;
  if (b.freeze > 0 && b.recoil?.left > 0.005) {
    const push = b.recoil,
      travel = push.left * (1 - Math.exp(-dt * 11));
    const x = m.x + Math.sin(push.angle) * travel,
      z = m.z + Math.cos(push.angle) * travel;
    if (Math.hypot(x - b.x, z - b.z) > 1.4) {
      m.x = T.MathUtils.clamp(x, b.x - 9.7, b.x + 9.7);
      m.z = T.MathUtils.clamp(z, b.z - 14.5, b.z + 14.5);
    }
    push.left -= travel;
  }
  b.running=false;
  if(rollCall17.tick(b,dt,dx,dz))return;
  if (t < 1 || b.freeze > 0 || t<b.restUntil) return;
  const bait=pens17.decoy(b,d);
  b.stopped=moving?0:b.stopped+dt;
  const watched=facing(m);


  if (
    !bait && !b.feintUsed && !b.aim &&
    [3, 10, 18].includes(b.id) &&
    !sprint &&
    t > 1.36 &&
    d > 5.1 &&
    d < 14 &&
    facing(m) > 0.63
  ) {
    b.feintUsed = true;
    b.feint = { until: t + 3.8, rise: 0 };
    b.running = false;
    ambience.sound("jejak", 0.48, m, 0.68);
  }
  if (b.feint) {
    const f = b.feint;
    if (!f.rise && (d < 5.3 || sprint || t > f.until || facing(m) < -0.4)) {
      f.rise = t;
      ambience.sound("rattle", 0.51, m, 0.74);
    }
    if (!f.rise || t - f.rise < 0.69) return;
    b.feint = null;
  }
  let speed = 3.38,
    goal = p;
  // Each telegraphed lunge commits to its target even if the player dodges.
  function strike(gap, delay, velocity, predict = 0, trigger=true) {
    if (!b.aim && trigger && t>=b.cycle) {
      const lead=predict/Math.max(dt,.001);
      b.aim = {
        x:T.MathUtils.clamp(p.x+dx*lead,b.x-9.7,b.x+9.7),
        z:T.MathUtils.clamp(p.z+dz*lead,b.z-14.5,b.z+14.5),
      };
      b.evadeFrom={x:p.x,z:p.z};
      b.outside=false;
      b.windup=delay;
      b.rushTime=Math.min(1.46,distance(m,b.aim)/(velocity*duty17.pen)+.1);
      b.cycle = t + gap;
      b.phase = t + delay;
      ambience.sound(b.id===7||b.id===1?"rattle":b.wet?"mist":"sniff",.76,m,b.id===2?.61:1.14);
    }
    if (!b.aim) return;
    goal = b.aim;
    if (t < b.phase) {
      rush17.telegraph(b);
      speed = 0;
    } else {
      speed = velocity;
      if(t-dt<b.phase) {
        ambience.sound(b.wet?"mist":"stalk",.62,m,b.id===2?.72:1.17);
        if(b.wet)ecosystem.ripple(m.x,m.z,2);
      }
    }
  }
  if (bait) {
    goal=bait;
    speed=distance(m,bait)<.59?0:b.id===10?4.8:3.8;
  } else switch (b.id) {
    case 0:
      strike(4.4, 0.88, 13);
      break;
    case 1:
      goal = { x: b.x + 7 * Math.sin(t), z: b.z + 7 * Math.cos(t) };
      speed = 6;
      strike(5, 1.24, 15);
      break;
    case 2:
      speed = 1.4;
      strike(5.6, 1.66, 18);
      break;
    case 3:
      speed = moving ? 2.1 : 3.5;
      strike(3,.53,10.5,0,b.stopped>.26&&d<9);
      break;
    case 5:
      speed = moving ? 2 : 4.1;
      strike(3.2,.59,12,0,b.stopped>.26&&d<12);
      break;
    case 6:
      speed = watched > .42 ? 7.3 : .92;
      break;
    case 7:
      goal = { x: p.x + Math.sin(t * 4) * Math.min(d * 0.42, 3), z: p.z };
      speed = 3.32;
      strike(2.7,.51,10.8,0,d<5.5);
      break;
    case 8:
      speed =
        Math.min(Math.abs(p.x - m.x), Math.abs(p.z - m.z)) < 2.1 ? 7.81 : 1.89;
      break;
    case 10:
      if(sprint && moving)b.alertAt=t+1.4;
      speed = b.alertAt>t ? 9.8 : moving ? 1.7 : .39;
      if(!b.wasAlert&&b.alertAt>t)pens17.call(b);
      b.wasAlert=b.alertAt>t;
      break;
    case 12:
      strike(3.83, 0.73, 10, 0.58);
      break;
    case 13:
      goal = {
        x: b.x + Math.cos(t * 1.6) * 3.62,
        z: b.z + Math.sin(t * 1.6) * 3.62,
      };
      speed = 7.31;
      break;
    case 14:
      // Commit briefly to an interception instead of mirroring every reversal.
      if(!b.evade||t>=b.evade.until) b.evade={
        x:p.x+dx*.78/Math.max(dt,.001),z:p.z+dz*.78/Math.max(dt,.001),until:t+.56
      };
      goal=b.evade;
      speed = 4.95;
      break;
    case 15:
      goal = {
        x: b.x + Math.sin(t * 0.91) * 9,
        z: b.z + Math.sin(t * 1.76) * 11,
      };
      speed = 9.2;
      break;
    case 17:
      speed = watched > .72 && Math.abs(pitch)<.79 ? 0 : 6.6;
      break;
    case 18:
      speed = 3.03;
      strike(3.25,.55,13,0,backwards && moving && d<14);
      break;
  }
  // Keep ground animals on the outside of the steel terminal.
  // Choose a tangent when a straight charge would cross its footprint.
  if (!b.aim && ![1, 13].includes(b.id)) {
    const vx = m.x - b.x,
      vz = m.z - b.z,
      r = Math.hypot(vx, vz);
    if (r < 3.5 && r > 0.001) {
      const tx = goal.x - m.x,
        tz = goal.z - m.z;
      const toward = -(tx * vx + tz * vz) / r,
        side = (vx * tz - vz * tx) / r;
      if (
        toward > 0 &&
        Math.abs(side) * r < 1.5 * Math.hypot(tx, tz) &&
        distance(goal, b) > 1.3
      ) {
        const turn = side < 0 ? -1 : 1;
        goal = {
          x: b.x + vx * 0.53 - vz * turn * 0.86,
          z: b.z + vz * 0.53 + vx * turn * 0.86,
        };
      }
    }
  }
  speed *= duty17.pen;
  const k = Math.min(1, (speed * dt) / Math.max(0.01, distance(m, goal)));
  const oldX = m.x,
    oldZ = m.z;
  m.x = T.MathUtils.clamp(m.x + (goal.x - m.x) * k, b.x - 9.7, b.x + 9.7);
  m.z = T.MathUtils.clamp(m.z + (goal.z - m.z) * k, b.z - 14.5, b.z + 14.5);
  const launched=b.aim && t>=b.phase;
  let stopped=false;
  if (![1, 13].includes(b.id) && distance(m, b) < 1.42) {
    stopped=true;
    const angle = Math.atan2(m.x - b.x, m.z - b.z);
    m.x = b.x + 1.42 * Math.sin(angle);
    m.z = b.z + 1.42 * Math.cos(angle);
  }
  let travel = Math.hypot(m.x - oldX, m.z - oldZ);
  b.running = travel > 0.0001;
  if (b.running) b.motionAngle = Math.atan2(m.x - oldX, m.z - oldZ);
  b.stride += travel*pens17.strideFor(b);
  // Test the whole travelled segment, including a full frame of a Hard charge.
  const sx=m.x-oldX,sz=m.z-oldZ;
  const u=T.MathUtils.clamp(((p.x-oldX)*sx+(p.z-oldZ)*sz)/(travel*travel||1),0,1);
  const hit=Math.hypot(p.x-oldX-u*sx,p.z-oldZ-u*sz)<rush17.radius;
  if(launched && (stopped||k===1||t-b.phase>=b.rushTime)){
    const clean=!hit && !stopped && k===1 && b.evadeFrom &&
      distance(p,b.evadeFrom)>=rush17.radius && distance(p,m)<5;
    pens17.finish(b,clean);
  }
  if (hit) {
    if (run.difficulty==="easy" && (time<hurtUntil || run.bag.hp>54)) {
      hurt(90,b.title+" struck you");
      b.freeze=3.6;
      pens17.interrupt(b);
      b.recoil={angle:Math.atan2(m.x-p.x,m.z-p.z),left:3.4};
      cool=0;
      return;
    }
    casualty = b;
    fright(4, 1.31);
    death = true;
    $("hud").hidden = true;
    $("note").textContent = $("hint").textContent = "";
    b.rig ??= organism(b);
    impactRig = b.rig.skullRig.clone();
    const shoulders = b.rig.torso.clone();
    shoulders.position.set(0, -b.rig.H, -b.rig.Z);
    impactRig.add(shoulders);
    visions.add(impactRig);
  }
}
function drawPens(t, menu) {
  penLamp.intensity = 0;
  if (enclosure && !menu) {
    penLamp.color.setHex(enclosure.done ? 0x27efab : 0xff9428);
    penLamp.position.set(enclosure.x, 2.26, enclosure.z);
    penLamp.intensity = 11 + Math.sin(4 * t);
  }
  const closed=campaignNight()===-2;
  for (let b of pens.values()) {
    const near = !closed && distance(cam.position, b) < (lowPower ? 25 : 32);
    if (!near || menu || (death && b === casualty)) {
      if (b.rig) b.rig.root.visible = false;
      continue;
    }
    const r = (b.rig ??= organism(b)),
      on = enclosure === b && !b.done;
    let m = on
      ? b.mob
      : b.done
        ? (b.rest ?? { x: b.x + 4, z: b.z - 3 })
        : pens17.sample(b);
    const patrol=!on&&!b.done;
    const settled=on&&rollCall17.calm(b);
    const stunned=!b.done&&(on?b.freeze>0:m.freeze>0);
    const rest=on && b.restUntil>b.age ? Math.min(1,(b.restUntil-b.age)*1.9):0;
    // A dormant animal ducks away instead of letting its head fill the camera.
    r.root.visible = !(
      (b.done || stunned || settled) &&
      distance(m, cam.position) < 1.36
    );
    r.root.position.set(m.x, 0.036, m.z);
    if (b.id===5 && on && b.aim && b.age>b.phase)
      r.root.position.y+=Math.max(0,Math.sin(Math.PI*(b.age-b.phase)/b.rushTime))*.72;
    // Turn into the committed strike. A successful sidestep no longer causes
    // the entire animal to turn around while its feet slide backwards.
    const focus = on && b.aim ? b.aim : on && b.distracted ? b.lure : p;
    const heading = patrol ? m.heading :
      on && !b.aim && (b.running||rest) && b.motionAngle!=null ?
        b.motionAngle : Math.atan2(focus.x-m.x,focus.z-m.z);
    const delta = Math.min(0.1, Math.max(0, t - (r.lastPose ?? t)));
    let gap = heading - r.root.rotation.y;
    gap = Math.atan2(Math.sin(gap), Math.cos(gap));
    if (r.lastPose == null || t - r.lastPose > 0.35)
      r.root.rotation.y = heading;
    else if (!stunned && !b.done)
      r.root.rotation.y += gap * (1 - Math.exp(-delta * (b.aim ? 17 : 10)));
    const feigning = on && b.feint && !b.feint.rise;
    const gait = (patrol || on && b.running) && !stunned;
    const windup = on && b.aim && b.age < b.phase;
    const reach = on && !stunned && !settled ? Math.max(0, 1 - distance(p, m) / 7) : 0;
    const pace = gait ? (patrol ? m.stride : b.stride) : t * 1.4,
      breath = Math.sin(t * 2.4 + b.id);
    r.lastPose = t;
    r.pose +=
      ((b.done || stunned || feigning ? 1 : 0) - r.pose) *
      (1 - Math.exp(-delta * 7));
    const brace = windup ? 1 - Math.min(1, (b.phase - b.age) * 1.55) : 0;
    const lunge =
      on && !stunned && b.aim && !windup
        ? Math.max(0, 1 - (b.age - b.phase) * 3.2)
        : 0;
    const slump = r.pose,
      arch = b.id === 7 ? Math.sin(t * 4) * 0.22 : 0;
    const stage = Math.min(
      1,
      Math.max(count() / 6, (run?.route?.chapter || 0) / 7),
    );
    r.growth.visible = !lowPower && stage > 0.05 && !b.done;
    if (r.growth.visible)
      r.growth.scale.set(
        0.87 + 0.22 * stage + 0.025 * breath,
        0.66 + 0.54 * stage,
        1,
      );
    const collapse = on && b.feint ? slump : 0;
    r.root.position.y -= r.growth.position.y * 0.38 * collapse;

    r.torso.scale.y =
      1 + 0.014 * breath - 0.06 * slump - 0.09 * brace + 0.045 * lunge;
    r.torso.rotation.x = 0.072 * brace - 0.076 * lunge + .092*rest;
    r.root.position.y += gait
      ? 0.048 * Math.abs(Math.sin(pace))
      : 0.009 * breath;
    r.root.rotation.z = .51*collapse+(gait
      ? 0.042 * Math.sin(pace) + 0.081 * Math.sin(gap)
      : 0.012 * breath);
    r.root.position.y-=.105*rest+.086*brace;
    const prey=Math.atan2(focus.x-m.x,focus.z-m.z)-r.root.rotation.y;
    const gaze=on && !stunned && !feigning && !b.aim ?
      T.MathUtils.clamp(Math.atan2(Math.sin(prey),Math.cos(prey)),-.52,.52)*(1-rest):0;
    const retract = Math.min(
      0.76,
      Math.max(0, r.Z + 1.75 - distance(m, cam.position)),
    );
    r.skullRig.position.set(
      arch,
      r.H - 0.16 * slump + (windup ? 0.11 : 0) + breath * 0.021,
      r.Z + (windup ? -0.16 : 0.13 * reach) - retract + 0.14 * lunge,
    );
    r.skullRig.rotation.z =
      collapse * 0.61 + slump * 0.61 + Math.sin(t * 1.8) * 0.095;
    r.skullRig.rotation.y =
      arch + gaze +
      (gait ? 0.19 * Math.sin(gap) : 0) +
      0.11 * Math.sin(t * 1.57) * (1 - reach);
    r.skullRig.rotation.x =
      Math.atan2(r.H - 1.54, Math.max(1, distance(cam.position, m))) * 0.75 +
      slump * 0.33 + rest*.29 -
      (windup ? 0.22 : 0);
    // Brief, offset nictitation. The eye shine is still visible during a tell.
    const blink =
      reduce || windup || gait
        ? 0
        : T.MathUtils.smoothstep(Math.sin(t * 1.56 + b.id * 9), 0.988, 1);
    r.gaze.scale.y = 1 - 0.92 * blink;
    r.gaze.rotation.y = reduce
      ? 0
      : 0.019 * Math.sin(t * 2.8 + b.id) * (1 - reach);
    r.jaw.rotation.x =
      (b.id === 3 ? 0.058 : 0.12) +
      0.031 * Math.sin(t * 5.7 + b.id) * reach +
      0.05 * breath +
      reach * 0.57 +
      (windup ? 0.32 + 0.18 * brace : -0.19 * lunge) + .16*rest;
    if(on && b.cryLen17 && !stunned && !windup && !settled && !b.beats){
      const u=(b.age-b.cryAt17)/b.cryLen17;
      if(u>=0 && u<=1){
        const voice=Math.min(1,u*11,(1-u)*3.6);
        r.jaw.rotation.x+=voice*(.203+.055*Math.sin(u*16));
        r.skullRig.rotation.x-=voice*.098;
      }
    }
    // Each knock travels down the neck. The animal leans in on the
    // first beat and answers with a deeper nod on the second.
    const listening=on && b.listening && b.beats>0;
    if(listening){
      const high=b.beats===2;
      const beat=reduce?0:Math.sin(pi*T.MathUtils.clamp((b.age-b.tapAge17)/.37,0,1));
      r.skullRig.rotation.x+=beat*(high?.31:.21);
      r.skullRig.rotation.z+=(high?-.093:.079)*beat;
      r.skullRig.position.y-=Math.min(.105,r.H*.1)*beat;
      r.skullRig.position.z+=beat*.085;
      r.gaze.scale.y*=1-.48*beat;
      r.jaw.rotation.x*=.46;
    }
    const easeDown=settled?Math.min(1,(b.settled-b.age)*1.6):0;
    r.resting17=(r.resting17||0)+(easeDown-(r.resting17||0))*(1-Math.exp(-delta*7));
    if(r.resting17>.001){
      r.skullRig.position.y-=Math.min(.34,r.H*.31)*r.resting17;
      r.skullRig.rotation.x+=.313*r.resting17;
      r.skullRig.rotation.z*=1-r.resting17;
      r.jaw.rotation.x*=1-.86*r.resting17;
      r.gaze.scale.y*=1-.8*r.resting17;
    }
    r.eyes.color
      .setHex(settled?0xa7efcc:listening?0xffcf88:b.color)
      .multiplyScalar(
        feigning
          ? 0.025
          : b.done
            ? 0.16
            : stunned
              ? 0.38
              : 1 + 0.15 * breath + reach * 0.4,
      );
    if (r.tail)
      r.tail.rotation.y =
        Math.sin(pace - 1.1) * (gait ? 0.4 : 0.13) * (1 - slump * 0.75);
    r.legs.forEach((leg, i) => {
      const phase =
        pace +
        ((i % 2) ^ Number(i >= r.legs.length / 2)) * pi +
        (b.id === 17
          ? 0.31 * (i % 4)
          : b.id === 5 && leg.position.z > 0
            ? 0.63
            : 0);

      const jump=on && (b.id===5||b.id===12) && b.aim && b.age>=b.phase
        ? Math.max(0,Math.sin(Math.PI*(b.age-b.phase)/b.rushTime)):0;
      const lift = gait ? Math.max(0, Math.cos(phase))*(1-jump) : 0;
      const fold =
        (b.id === 17 ? 0.19 : 0.6) * lift + 0.31 * slump + 0.19 * brace;
      const fore = leg.position.z > 0;
      const lower = leg.children[leg.userData.lowerIndex];
      if (lower) lower.rotation.x = (fore ? 1 : -1) * fold;
      leg.rotation.x =
        Math.sin(phase) * (gait ? 0.43*(1-jump) : 0.022) - (fore ? 1 : -1) * (fold*.34+jump*.82);
      const height = r.growth.position.y;
      const plant =
        gait && b.id !== 17 ? 0.086 * height * Math.sin(phase) ** 2 : 0;
      leg.position.y = height + lift * 0.058 - 0.086 * slump - plant;
      leg.rotation.z =
        (leg.position.x < 0 ? -1 : 1) *
        (0.22 * slump +
          0.13 * brace +
          (gait ? 0.1 * Math.max(0, Math.sin(phase)) : 0.01));
    });
    r.wings.forEach(
      (l, i) =>
        (l.rotation.z =
          (i ? 1 : -1) *
          (Math.sin(t * (b.id === 15 ? 3 : 9)) * 0.5 * (1 - slump) -
            0.5 * slump)),
    );
    if (b.id === 3 && on && !stunned)
      r.root.position.y -= .39*T.MathUtils.smoothstep(distance(m,p),3,6)*(1-brace);
    if (b.id === 1 && on && b.aim)
      r.root.position.y += Math.min(1, Math.max(-0.5, b.phase - b.age));
    if (b.id === 12 && on && b.aim && b.age>b.phase)
      r.root.position.y+=Math.max(0,Math.sin(((b.age-b.phase)*pi)/b.rushTime))*1.5;
    if(r.react)r.react(t,listening,r.resting17,windup||lunge>.1);
    if(r.connect)r.connect(t,r.resting17,listening);
    seatShadow17(r.contact,r.root,.157);
  }
}

// Two small tiled surfaces cover the habitat pads. Weathering, seams and
// footprints are generated once; the console rings share a single geometry.
function penSurface(water) {
  const map = texture(512, 512, (c) => {
    c.fillStyle = water ? "#25494a" : "#50503c";
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 42000; j++) {
      const x = rand() * 512,
        z = rand() * 512,
        w = j < 1100 ? between(8, 50) : between(0.5, 3.8);
      c.fillStyle =
        j < 1100
          ? rand() < 0.5
            ? "#090e1316"
            : "#86836513"
          : rand() < 0.57
            ? "#0d0a0944"
            : "#aba76b39";
      c.beginPath();
      c.ellipse(
        x,
        z,
        water ? w * 2 : w,
        water ? w * 0.09 : w * 0.41,
        water ? 0 : rand() * pi,
        0,
        pi * 2,
      );
      c.fill();
    }
    if (!water)
      for (let j = 0; j < 210; j++) {
        c.save();
        c.translate(rand() * 512, rand() * 512);
        c.rotate(rand() * pi);
        c.fillStyle = ["#312a20", "#615437", "#303c29"][j % 3];
        c.beginPath();
        c.ellipse(0, 0, 4.6, 1.71, 0, 0, pi * 2);
        c.fill();
        c.restore();
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4, 4);
  return new T.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: water ? 0.011 : 0.033,
    specular: water ? 0x557b8e : 0x181612,
    shininess: water ? 31 : 17,
  });
}
const mud = penSurface(false),
  pond = penSurface(true);
const pad = new T.PlaneGeometry(31.84, 31.84);
const marker = texture(256, 256, (c) => {
  c.translate(128, 128);
  c.fillStyle = "#efb44c";
  c.strokeStyle = "#efb44c";
  c.lineWidth = 2;
  for (let j = 0; j < 44; j++) {
    c.rotate(pi / 22);
    c.fillRect(102, 0, 15, 8);
  }
  for (let r of [96, 121]) {
    c.beginPath();
    c.arc(0, 0, r, 0, pi * 2);
    c.stroke();
  }
});
const rimPaint = new T.MeshBasicMaterial({
  map: marker,
  transparent: true,
  opacity: 0.71,
  depthWrite: false,
});
for (let b of pens.values()) {
  let land = new T.Mesh(pad, b.wet ? pond : mud);
  land.rotation.x = -pi / 2;
  // Separate the lake bed from the translucent surface at shallow angles.
  land.position.set(b.x, b.wet ? .079 : .118, b.z);
  land.receiveShadow = true;
  scene.add(land);
  let ring = new T.Mesh(plane, rimPaint);
  ring.scale.set(5, 5, 1);
  ring.rotation.x = -pi / 2;
  ring.position.set(b.x, 0.153, b.z);
  scene.add(ring);
}
const penLamp = new T.PointLight(0xff9428, 0, 7, 1.65);
scene.add(penLamp);
function traits(id, head, torso, skin, eyes, ell, tube, H) {
  const snout = id===0;
  for (let s of [-1, 1]) {
    if (snout) {
      ell(
        head,
        chalk,
        s * 0.114,
        -0.054,
        0.493,
        0.153,
        0.099,
        0.157,
        -s * 0.17,
      );
      if (s === 1) {
        const nose = profile(
          head,
          vitreous,
          [
            [-0.052, 0.018, 0.024, 0.643],
            [-0.029, 0.066, 0.051, 0.644],
            [0.026, 0.118, 0.064, 0.621],
            [0.057, 0.081, 0.059, 0.607],
            [0.063, 0.011, 0.018, 0.593],
          ],
          null,
          14,
        );
        nose.rotation.x = -0.014;
      }
      ell(
        head,
        pitchMat,
        s * 0.059,
        0.017,
        0.674,
        0.026,
        0.017,
        0.014,
        0.45 * s,
      );
      tube(
        head,
        hideMat,
        [
          [s * 0.009, -0.036, 0.656],
          [s * 0.033, -0.102, 0.636],
          [s * 0.151, -0.14, 0.55],
          [s * 0.237, -0.09, 0.46],
        ],
        [0.007, 0.013, 0.008, 0.001],
      );
      for (let j = 0; j < 7; j++)
        ell(
          head,
          mane,
          s * (0.076 + 0.037 * (j % 4)),
          -0.037 - 0.036 * (j % 2),
          0.647 - 0.003 * (j % 4) ** 2,
          0.006,
          0.006,
          0.005,
        );
    }
    if (id === 0 || id === 14) {
      for (let i = 0; i < (compactGPU ? 16 : 27); i++) {
        let y = between(-0.22, 0.23),
          x = between(0.281, 0.354);
        tube(
          head,
          i % 3 ? skin : mane,
          [
            [s * x, y, 0.116],
            [s * (x + 0.153), y - 0.061, 0.038],
            [s * (x + 0.279), y - 0.318, -0.16],
          ],
          [0.049, 0.027, 0.001],
        );
      }
      if (id === 0)
        for (let i = 0; i < 10; i++)
          tube(
            torso,
            mane,
            [
              [0, 1.74, 0.75 - i * 0.15],
              [s * 0.55, 1.307, 0.79 - i * 0.15],
              [s * 0.57, 0.98, 0.68 - i * 0.15],
            ],
            [0.02, 0.061, 0.001],
          );
    }
    if (id === 7) {
      for (let j = 0; j < 9; j++) {
        const a = 0.1 + j * 0.105,
          x = s * (0.24 + 0.29 * Math.sin(a * 2.8));
        tube(
          head,
          skin,
          [
            [s * 0.19, 0.21 - j * 0.066, 0.24],
            [x, 0.29 - j * 0.075, 0.205],
            [x + s * 0.095, 0.29 - j * 0.085, 0.09],
          ],
          [0.06, 0.052, 0.004],
        );
      }
      tube(
        head,
        chalk,
        [
          [s * 0.192, 0.016, 0.461],
          [s * 0.257, -0.19, 0.63],
          [s * 0.113, -0.441, 0.624],
        ],
        [0.079, 0.063, 0.003],
      );
      for (let j = 0; j < 7; j++)
        tube(
          head,
          mane,
          [
            [s * 0.253, 0.324 - j * 0.101, 0.128],
            [s * 0.439, 0.302 - j * 0.101, 0.161],
            [s * 0.609, 0.24 - j * 0.101, 0.076],
          ],
          [0.012, 0.024, 0.001],
        );
      let pts = [],
        widths = [];
      for (let j = 0; j < 19; j++) {
        pts.push([Math.sin(j * 0.54) * 0.72, 0.225, 1 - j * 0.26]);
        widths.push(0.282 - j * 0.014);
      }
      if (s === 1) tube(torso, skin, pts, widths);
    }
    if (id === 1 || id === 13 || id === 15) {
      for (let j = 0; j < 6; j++)
        tube(
          head,
          id === 1 ? mane : skin,
          [
            [s * 0.163, 0.234, 0.181],
            [s * (0.31 + j * 0.038), 0.468, -0.087],
            [s * (0.41 + j * 0.062), 0.82 - j * 0.071, -0.34],
          ],
          [0.068, 0.048, 0.002],
        );
      if (id === 13)
        for (let j = 0; j < 9; j++) {
          let x = (0.11 + j * 0.047) * s;
          tube(
            head,
            j % 3 ? chalk : eyes,
            [
              [x, 0.15, 0],
              [x * 1.3, 0.052, 0.112],
              [x * 1.76, -0.38, 0.239],
            ],
            [0.032, 0.021, 0.001],
          );
        }
    }
    if (id === 12 || id === 3) {
      ell(head, skin, s * 0.294, 0.297, 0.118, 0.227, 0.222, 0.238);
      ell(head, vitreous, s * 0.294, 0.318, 0.292, 0.134, 0.113, 0.104);
      tube(
        head,
        skin,
        [
          [s * 0.144, 0.32, 0.282],
          [s * 0.276, 0.417, 0.336],
          [s * 0.421, 0.373, 0.245],
          [s * 0.439, 0.25, 0.108],
        ],
        [0.049, 0.056, 0.058, 0.011],
      );
    }
  }
}
