"use strict";
// A small atlas for surface wear, evidence and wayfinding. Generated in memory.
let evidenceMat;
const evidenceTiles = [];
function printEvidence() {
  let seed = 8432;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const map = texture(1024, 512, (c) => {
    function rect(color, ...v) {
      c.fillStyle = color;
      c.fillRect(...v);
    }
    function text(s, x, y, size, color = "#f1e8c8") {
      c.fillStyle = color;
      c.font = "bold " + size + "px Arial";
      c.fillText(s, x, y, 238 - x);
    }
    for (let k = 0; k < 8; k++) {
      c.save();
      c.translate((k % 4) * 256, Math.floor(k / 4) * 256);
      c.beginPath();
      c.rect(1, 1, 254, 254);
      c.clip();
      if (k === 0) {
        // A staggered trail of partial shoe prints.
        for (let j = 0; j < 6; j++) {
          c.save();
          c.translate(114 + 28 * (j % 2) + 7 * Math.sin(j), 23 + j * 41);
          c.rotate(0.27 * (j % 2 ? 1 : -1));
          for (let m = 0; m < 100; m++) rect("#44080bbc", r() * 15 - 7, r() * 27 - 16, r() * 3, r() * 6);
          for (let m = 0; m < 17; m++) rect("#611910a0", r() * 72 - 38, r() * 44 - 19, 1.4, 1.9);
          c.restore();
        }
      } else if (k === 1) {
        for (let j = 0; j < 14; j++) {
          c.save();
          c.translate(16 + r() * 225, 17 + r() * 226);
          c.rotate(r() * 5.5);
          rect("#11141399", -11, -14, 24, 34);
          rect(j % 3 ? "#aaaa98" : "#897d6a", -12, -17, 24, 34);
          rect("#502921", -9, -13, 14, 3);
          for (let m = 0; m < 7; m++) rect("#4a5453", -9, -6 + m * 2, 7 + r() * 12, 0.8);
          c.restore();
        }
      } else if (k === 2) {
        for (let j = 0; j < 4; j++) {
          let x = 40 + r() * 170,
            y = 30 + r() * 176,
            a = r() * 6;
          for (let m = 0; m < 62; m++) {
            rect("#1a1b1bda", x, y, 2, 1.6);
            x += 2 * Math.cos(a);
            y += 2 * Math.sin(a);
            a += r() - 0.5;
            rect("#99aaa452", x + 0.5, y + 1, 2, 1.5);
          }
        }
      } else if (k === 3) {
        rect("#172528", 0, 0, 256, 256);
        rect("#bd632e", 0, 4, 256, 45);
        text("GAMBIR    /    02", 12, 36, 30);
        text("DEPARTURES", 12, 82, 23);
        for (let j = 0; j < 4; j++) {
          rect("#354445", 12, 93 + j * 36, 228, 2);
          text(
            ["02:20   CIKINI", "02:35   KOTA", "02:52   JATINEGARA", "03:18   BEKASI"][j],
            12,
            119 + 36 * j,
            15,
          );
          text("CLOSED", 174, 119 + 36 * j, 16, "#ff7453");
        }
        for (let j = 0; j < 120; j++) rect("#0013155e", 0, j * 2, 256, 0.8);
      } else if (k === 4) {
        rect("#c6cabc", 0, 0, 256, 256);
        rect("#743632", 5, 6, 246, 62);
        text("C I K I N I", 22, 49, 36);
        text("EMERGENCY", 13, 104, 30, "#2e3c43");
        text("ISOLATION", 15, 144, 32, "#742a20");
        rect("#434c48", 15, 157, 224, 3);
        text("PPE REQUIRED", 14, 191, 25, "#33383e");
        text("RESTRICTED", 14, 226, 25, "#33383e");
      } else if (k === 5) {
        rect("#c9a560", 0, 0, 256, 256);
        rect("#1f211c", 0, 14, 256, 11);
        rect("#1f211c", 0, 230, 256, 11);
        c.save();
        c.scale(1, 4);
        text("POLICE LINE", 11, 42, 33, "#191c18");
        c.restore();
      } else if (k === 6) {
        // Service hatch with louvres, screws and a worn inventory stencil.
        rect("#171f22", 0, 0, 256, 256);
        rect("#364045", 5, 5, 246, 246);
        for (let j = 0; j < 8; j++) {
          rect("#182025", 25, 126 + j * 13, 207, 9);
          rect("#687271", 25, 126 + j * 13, 207, 2);
        }
        rect("#768384", 24, 23, 205, 79);
        rect("#242a28", 28, 26, 197, 72);
        text("JKT  /  04", 42, 76, 38);
        for (const x of [12, 235]) for (const y of [12, 236]) rect("#828c8a", x, y, 7, 7);
      } else {
        for (let j = 0; j < 900; j++) {
          const x = 128 + (r() + r() + r() - 1.5) * 73,
            y = 110 + (r() + r() - 1) * 43;
          rect(r() < 0.6 ? "#381617aa" : "#591814bc", x, y, 1 + r() * 6, r() ** 6 * 94 + 2);
        }
      }
      c.globalCompositeOperation = "source-atop";
      for (let i = 0; i < 1300; i++)
        rect(i % 4 ? "#22222154" : "#cfa88646", r() * 256, r() * 256, r() * 3, r() * 5);
      c.restore();
      const geo = new T.PlaneGeometry(),
        uv = geo.attributes.uv;
      for (let i = 0; i < 4; i++)
        uv.setXY(
          i,
          ((k % 4) + 0.012 + 0.976 * uv.getX(i)) / 4,
          (1 - Math.floor(k / 4) + 0.012 + 0.976 * uv.getY(i)) / 2,
        );
      evidenceTiles.push(geo);
    }
  });
  evidenceMat = new T.MeshBasicMaterial({ map, alphaTest: 0.31, side: T.DoubleSide });
}
function evidence(p, k, x, y, z, w, h, angle = 0, floor = false) {
  const m = mesh(p, evidenceTiles[k], evidenceMat, x, y, z, w, h);
  if (floor) m.rotation.set(-PI / 2, 0, angle);
  else m.rotation.y = angle;
  return m;
}
function failedTransfer(p) {
  triageChair(p, 4.67,0,1.14,-.84);
  // Slack service lines anchored to the concrete viaduct, well above the route.
  for (let s of [-1, 1]) {
    const x = 3.33 * s;
    box(p, 0x242a30, x, 4.933, 0.06, 2.08, 1.38, 0.154);
    evidence(p, 3, x, 4.93, 0.142, 1.96, 1.26);
    for (let i of [-1, 1]) box(p, 0x3b4444, x + i * 0.82, 6.2, 0, 0.053, 1.42, 0.053);
    for (let i = 0; i < 2; i++) {
      const cable = new T.CatmullRomCurve3([
        new V(0, 7.05, -0.34),
        new V(x * 0.74, 5.77 + i * 0.26, -0.1),
        new V(5.4 * s, 6.63, 0.21),
      ]);
      mesh(p, new T.TubeGeometry(cable, 9, 0.032, 4, false), 0x1b2022, 0, 0, 0);
    }
    const u = 5.4 * s;
    box(p, 0x1c2426, u, 0.4, 0, 0.9, 0.75, 0.45);
    evidence(p, 6, u, 0.52, 0.232, 0.75, 0.56);
    for (let j = 0; j < 4; j++)
      box(p, j === 1 ? "!#ffd16c" : 0x162023, u - 0.36 + j * 0.206, 1.59, 0.255, 0.122, 0.052, 0.024);
    evidence(p, 1, 3.29 * s, 0.048, 3.4, 3.6, 3.5, 0.18 * s, true);
    evidence(p, 2, 1.57 * s, 0.042, 6.4, 3.63, 4.12, 0.43 * s, true);
    // Platform edge line and alternating tactile panels.
    for (let j = -4; j <= 4; j++)
      flat(p, j % 3 ? 0x967742 : 0x7b653e, s * 3.61, 0.042, j * 2, 0.21, 1.91);
  }
}
function isolationDressing(p) {
  triageChair(p, -2.87,.167,3.83,.73);
  for (const s of [-1, 1]) {
    const x = 3.88 * s;
    box(p, 0x687a78, x, 1.95, 0.369, 0.6, 0.892, 0.055);
    evidence(p, 4, x, 1.95, 0.401, 0.553, 0.809);
    box(p, 0x131c23, x, 0.63, 0.354, 0.633, 0.855, 0.042);
    evidence(p, 6, x, 0.645, 0.381, 0.61, 0.778);
    for (const dx of [-0.27, 0.27]) box(p, 0x697574, x + dx, 3.66, 0.36, 0.037, 1.28, 0.061);
    box(p, 0x161f22, s * 1.55, 4.122, -3.1, 0.043, 0.72, 0.051);
    // Rails and safety panels stay inside the existing partition outlines.
    for (let i of [-1, 1]) {
      box(p, 0x859696, 3.45 * s, 1.24, i * 8, 0.07, 0.13, 6.62);
      box(p, 0x263538, 3.46 * s, 0.297, i * 8, 0.053, 0.206, 6.64);
      evidence(p, 4, s * 3.453, 2.38, i * 6, 0.737, 1, (-s * PI) / 2);
    }
    evidence(p, 1, s * 2.48, 0.196, 2.91 + s, 2.28, 2.23, s * 0.319, true);
    evidence(p, 2, s * 1.476, 0.194, 3.17, 2.97, 3.48, s * 0.76, true);
    if (s < 0) evidence(p, 7, x, 1.05, 0.397, 0.63, 1.62);
    if (s < 0) groundArt(p, 13, x * 0.76, 0.193, 1.35, 2.76, 2.24, s * 0.24);
  }
  evidence(p, 0, -0.917, 0.197, 2.67, 1.63, 5.22, 0.32, true);
  evidence(p, 0, 0.917, 0.197, 7.53, 1.63, 5.22, 0.4, true);
  for (let j = 0; j < 5; j++) {
    const item = group(p, 1.824 + 0.39 * Math.cos(7 * j), 0.226, 3.1 + 0.73 * Math.sin(j * 2));
    item.rotation.z = PI / 2;
    item.rotation.y = j * 1.71;
    cyl(item, 0x8caba9, 0, 0, 0, 0.06, 0.223, 0.06);
    cyl(item, 0x8e302b, 0, 0.118, 0, 0.061, 0.047, 0.061);
  }
}
function streetEvidence(p) {
  triageChair(p, -2.72,0,137.63,-.69,true);
  const ambulance = group(p, -4.67, 0, 135.39);
  ambulance.rotation.y = 0.17;
  card(ambulance, 16, 1.104, 0.829, -0.1, 2.65, 0.91, PI / 2);
  card(ambulance, 16, 0.19, 0.516, 2.956, 1.72, 0.257);
  // Tow hooks, a bent number plate bracket, and a form under the wiper.
  for (const s of [-1, 1]) {
    box(ambulance, 0x24292e, s * 0.48, 0.376, 2.844, 0.147, 0.126, 0.082);
    box(ambulance, 0x9e6f48, s * 0.48, 0.302, 2.858, 0.098, 0.048, 0.124);
    box(ambulance, 0x202326, s * 0.245, 0.624, 2.953, 0.051, 0.028, 0.025);
  }
  const windscreen = group(ambulance, 0, 1.83, 2.206);
  windscreen.rotation.x = -0.637;
  card(windscreen, 19, 0.645, -0.218, 0.023, 0.236, 0.34).rotation.z = -0.347;
  groundArt(p, 18, -0.893, 0.019, 137.882, 1.113, 1.113, -0.261);
  // A courier's cracked half helmet and torn strap, abandoned in the gutter.
  const helmet = group(p, 2.37, 0.148, 137.636);
  helmet.rotation.set(0.48, 0.73, -1.42);
  mesh(helmet, new T.SphereGeometry(0.167, 11, 6, 0, PI * 2, 0, 1.943), 0x44876c, 0, 0, 0);
  mesh(helmet, new T.SphereGeometry(0.157, 11, 5, 0, PI * 2, 0, 1.945).scale(1, 1, -1),
    0x192127, 0, -0.015, 0);
  box(helmet, 0x1d262a, 0, 0.052, 0.146, 0.237, 0.022, 0.173).rotation.x = 0.21;
  box(helmet, 0xd6c899, 0, 0.051, -0.155, 0.081, 0.023, 0.012).rotation.x = -0.32;
  box(p, 0x181c1d, 2.16, 0.036, 137.692, 0.224, 0.014, 0.036).rotation.y = 0.37;
  box(p, 0x9c382b, 2.046, 0.041, 137.736, 0.043, 0.02, 0.056).rotation.y = 0.37;
  flat(p, shadow, 2.366, 0.018, 137.636, 0.665, 0.58);
  for (let s of [-1, 1]) {
    evidence(p, 1, 2.96 * s, 0.045, 136.14 + s * 2.2, 3.1, 3.45, s * 1.21, true);
    evidence(p, 2, s * 1.72, 0.04, 138.1, 3.95, 4.31, s * 0.98, true);
    evidence(p, 2, s * 2.16, 0.04, 130.45, 3.73, 3.47, s * 0.57, true);
  }
  // Damaged red-and-white pennants at the entrance to the evacuation route.
  for (let j = 0; j < 3; j++) {
    const points = [];
    for (let i = -6; i <= 6; i++)
      points.push(
        new V(i * 1.35, 5.79 + j * 0.235 + 0.043 * i * i, 128.1 + j * 0.51 + 0.19 * Math.sin(i)),
      );
    mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points), 19, 0.019, 4, false), 0x181d22, 0, 0, 0);
    if (!j)
      for (let i = -12; i <= 12; i++) {
        if ((i > -3 && i < 4) || i === 8 || i === -7) continue;
        const x = i * 0.624,
          y = 5.79 + 0.043 * (x / 1.35) ** 2,
          z = 128.1 + 0.19 * Math.sin(x / 1.35);
        const flag = group(p, x, y, z);
        flag.rotation.set(0.38 * Math.sin(i * 2.43), 0.42 * Math.sin(i), 0.08 * i);
        for (const k of [0, 1])
          box(flag, k ? 0xa39e91 : 0x8b2123, 0, -0.105 - 0.201 * k, 0, 0.325, 0.205, 0.017);
      }
  }
  evidence(p, 5, -3.113, 0.767, 131.82, 2.84, 0.104).rotation.z = -0.099;
  evidence(p, 0, -1, 0.049, 134.86, 1.87, 4.6, 0.74, true);
}

// Abandoned evacuation kit. Use the existing city batches so each piece shares light and culling.
function triageChair(root,x,y,z,angle,fallen=false) {
  const base=group(root,x,y,z);
  base.rotation.y=angle;
  const seat=group(base);
  if(fallen){seat.rotation.z=-PI/2;seat.position.set(-.48,.354,0);}
  const tube=0x89928e,canvas=0x213c3e,rubber=0x191e22;
  const tyre=new T.TorusGeometry(.293,.026,4,mobile?14:22);
  box(seat,canvas,0,.485,0,.49,.053,.475);
  box(seat,canvas,0,.721,-.22,.474,.379,.042).rotation.x=-.09;
  box(seat,0x9c9881,0,.747,-.19,.37,.062,.014);
  box(seat,0x8b2920,0,.747,-.181,.059,.172,.011);
  box(seat,0x8b2920,0,.747,-.18,.161,.058,.011);
  for(const side of [-1,1]){
    const x=.248*side;
    box(seat,tube,x,.61,-.227,.027,.744,.027).rotation.x=-.072;
    box(seat,rubber,x,.974,-.319,.036,.036,.159);
    box(seat,tube,x,.44,0,.037,.032,.552);
    box(seat,tube,x,.426,.215,.022,.479,.031);
    box(seat,tube,x,.282,.017,.024,.027,.518);
    box(seat,rubber,x,.673,.012,.049,.049,.43);
    box(seat,tube,x,.208,.316,.025,.317,.025).rotation.x=-.65;
    box(seat,rubber,x*.68,.085,.443,.169,.025,.195);
    mesh(seat,tyre,rubber,.316*side,.321,-.135).rotation.y=PI/2;
    cyl(seat,tube,x,.32,-.135,.086,.16,.086).rotation.z=PI/2;
    for(let k=0;k<7;k++)
      box(seat,tube,.316*side,.321,-.135,.008,.571,.007).rotation.x=k*PI/7;
    cyl(seat,rubber,x,.083,.166,.156,.056,.156).rotation.z=PI/2;
    box(seat,tube,x,.166,.166,.034,.188,.022);
    box(seat,tube,0,.332,side*.16,.561,.023,.024).rotation.z=side*.46;
  }
  const bottle=group(base,.59,.102,.374);
  bottle.rotation.set(.3,.21,PI/2);
  cyl(bottle,0x3d6b66,0,0,0,.181,.679,.181);
  cyl(bottle,0xd4cfbe,0,.238,0,.185,.118,.185);
  cyl(bottle,0x172e30,0,-.334,0,.198,.036,.198);
  cyl(bottle,0x926b3e,0,.393,0,.045,.118,.045);
  cyl(bottle,0x808988,0,.422,0,.106,.021,.106);
  const line=new T.CatmullRomCurve3([new V(.17,.158,.367),new V(.18,.045,.55),new V(.38,.049,.91),new V(.26,.045,1.19),new V(-.26,.047,.86)]);
  mesh(base,new T.TubeGeometry(line,14,.009,4,false),0x6f8d83,0,0,0);
  flat(base,shadow,0,.028,.015,2.17,1.73);
  evidence(base,7,-.17,.039,.775,.57,.84,-.38,true);
}

