"use strict";
// All portrait dimensions below are millimetres, measured from the eye line.
// Only expression ranges change after the initial build.
const portrait17 = (() => {
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    specular: 0x141111,
    shininess: 24,
    side: T.DoubleSide,
  });
  const { abs, sin, cos, exp, pow, sqrt, max, min } = Math,
    tau = 2 * pi;
  const g = (x, w) => exp(-(x * x) / (w * w)),
    clamp = (x) => max(0, min(1, x));
  const palette = new Map();
  function tint(hex) {
    if (!palette.has(hex)) palette.set(hex, new T.Color(hex));
    return palette.get(hex);
  }
  // Shared, linear-colour skin washes. Keep non-skin vertices on the white border.
  const faces = new Map();
  function skinMaterial(type) {
    if (faces.has(type)) return faces.get(type);
    const copy = material.clone();
    copy.map = texture(256, 256, (c) => {
      let salt = 193;
      const next = () => (salt = Math.imul(salt, 16807) >>> 0) / 4294967296;
      c.fillStyle = "#fff";
      c.fillRect(0, 0, 256, 256);
      c.translate(128, 128);
      c.scale(1.39, -1);
      function stain(x, y, w, h, tint) {
        c.save();
        c.translate(x, y);
        c.scale(w, h);
        const d = c.createRadialGradient(0, 0, 0.07, 0, 0, 1);
        d.addColorStop(0, tint);
        d.addColorStop(1, "rgba(139,57,40,0)");
        c.fillStyle = d;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      for (const s of [-1, 1]) {
        stain(31 * s, -8, 22, 7, "#58283046");
        stain(44 * s, -20, 22, 14, "#b32a2540");
        stain(12 * s, -38, 6, 6, "#6d292245");
        stain(6 * s, -50, 2, 8, "#822a202f");
        stain(31 * s, 15, 22, 6, "#5d281839");
        stain(23 * s, -63, 4, 5, "#6d29194a");
        if (type !== "child") {
          c.strokeStyle = "#54201526";
          c.lineWidth = 0.65;
          c.beginPath();
          c.moveTo(s * 14, -41);
          c.bezierCurveTo(s * 21, -44, s * 26, -56, s * 26, -64);
          c.stroke();
          c.beginPath();
          c.moveTo(s * 18, -6);
          c.quadraticCurveTo(s * 28, -13, s * 42, -9);
          c.stroke();
        }
      }
      stain(0, -74, 17, 6, "#68342661");
      stain(0, -36, 13, 8, "#b22d2633");
      c.fillStyle = "#66331f18";
      for (let i = 0; i < 3200; i++)
        c.fillRect(128 * next() - 64, 154 * next() - 100, 0.54, 0.78);
      for (let i = 0; i < 82; i++) {
        const x = (next() - 0.5) * 111;
        stain(
          x,
          -12 - 20 * next(),
          0.4 + 0.98 * next(),
          0.6 + next(),
          "#81361866",
        );
      }
      if (type === "ratri") stain(44, -35, 1.55, 1.75, "#431a18e0");
      if (type === "stubble") {
        stain(0, -94, 64, 36, "#252330a8");
        stain(0, -53, 23, 7, "#32232a99");
        c.fillStyle = "#281b2359";
        for (let j = 0; j < 2600; j++) {
          const x = 124 * next() - 62,
            y = 38 + 70 * next();
          if (
            y > 81 - 35 * (x / 60) ** 2 ||
            (y > 47 + abs(x) * 0.22 && y < 54 + abs(x) * 0.19 && abs(x) < 22)
          )
            c.fillRect(x, -y, 0.51, 0.92);
        }
      }
      // Reserve the top edge of the face wash for fibres. Hair cards
      // sample the grain lengthwise without an alpha layer or extra texture.
      if (type !== "child") {
        c.setTransform(1,0,0,1,0,0);
        c.fillStyle="#d7d3d0";
        c.fillRect(2,1,252,46);
        c.lineWidth=.85;
        for(let j=0;j<432;j++){
          c.strokeStyle=j%4===0?"#ffffffcf":j%3===2?"#492c249e":"#6c48432e";
          const y=2+next()*43;
          const bend=next()*2.3-1.15;
          c.beginPath();c.moveTo(3,y);
          c.bezierCurveTo(61,y+bend,122,y-bend,250,y+.38*bend);
          c.stroke();
        }
      }
    });
    copy.map.colorSpace = T.NoColorSpace;
    faces.set(type, copy);
    return copy;
  }
  // Horizontal skull sections: height, temple width, front and back extents.
  const skull = [
    [-110, 1, 62, 60],
    [-108, 17, 78, 43],
    [-102, 29, 85, 24],
    [-93, 39, 86, 3],
    [-80, 52, 85, -23],
    [-64, 60, 87, -58],
    [-47, 65, 88, -77],
    [-27, 70, 89, -89],
    [-13, 72, 89, -95],
    [0, 73, 88, -99],
    [17, 73, 91, -102],
    [41, 74, 90, -103],
    [61, 75, 84, -101],
    [80, 70, 74, -95],
    [97, 57, 57, -81],
    [111, 38, 37, -58],
    [120, 17, 11, -37],
    [122, 0, -14, -14],
  ];
  function section(y) {
    let i = 1;
    while (i < skull.length - 1 && y > skull[i][0]) i++;
    const a = skull[i - 1],
      b = skull[i],
      t = clamp((y - a[0]) / (b[0] - a[0]));
    return [
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
      a[3] + (b[3] - a[3]) * t,
    ];
  }
  return function portrait(parent, style, skin, seed = 0) {
    const npc = typeof style === "string",
      woman = style === "ratri",
      kid = style === "child" || style === "stare",
      man = style === "guest",
      haunted = !npc,
      hero = woman || style === "stare",
      longHair = woman || style === "friend" || style === 6,
      lean = haunted ? 1 : man ? 0.24 : 0,
      fine = hero || (haunted && !compactGPU),
      low = compactGPU || config.grade === 0;
    const pos = [],
      rgb = [],
      idx = [],
      distant = [],
      range = [],
      brows = [];
    let salt = 17 + seed * 37;
    const rnd = () => {
      salt = (Math.imul(salt, 1664525) + 1013904223) >>> 0;
      return salt / 4294967296;
    };
    function patch(cols, rows, fn, flip = false) {
      const base = pos.length / 3;
      // Faces beyond a few metres use alternate indices over the same vertices.
      const strideX = cols > 15 ? 3 : cols > 5 ? 2 : 1,
        strideY = rows > 14 ? 3 : rows > 3 ? 2 : 1;
      for (let y = 0; y < rows; y += strideY)
        for (let x = 0; x < cols; x += strideX) {
          const a = base + y * (cols + 1) + x,
            b = a + min(strideX, cols - x),
            c = a + min(strideY, rows - y) * (cols + 1),
            d = c + b - a;
          if (flip) distant.push(a, d, b, a, c, d);
          else distant.push(a, b, d, a, d, c);
        }
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          const [x, y, z, c, k = 1, flush = 0] = fn(i / cols, j / rows, j, i);
          pos.push(x, y, z);
          const col = tint(c);
          rgb.push(
            col.r * k * (1 + 0.065 * flush),
            col.g * k * (1 - 0.17 * flush),
            col.b * k * (1 - 0.09 * flush),
          );
          const b = base + j * (cols + 1) + i;
          if (i && j) {
            let a = b - cols - 2;
            if (flip) idx.push(a, b, a + 1, a, b - 1, b);
            else idx.push(a, a + 1, b, a, b, b - 1);
          }
        }
    }
    function oval(c, x, y, z, w, h, d, rot = 0, n = 9) {
      patch(n, 6, (u, v) => {
        const a = tau * (u - 0.5),
          b = pi * (v - 0.5),
          dx = sin(a) * cos(b) * w,
          dy = sin(b) * h;
        return [
          x + dx * cos(rot) - dy * sin(rot),
          y + dx * sin(rot) + dy * cos(rot),
          z + d * cos(a) * cos(b),
          c,
        ];
      });
    }
    function relief(x, y) {
      const q = abs(x),
        socket = g(q - 31, 19) * g(y - 1, 12),
        under = g(q - 34, 22) * g(y + 9, 10),
        cheek = g(q - 42, 22) * g(y + 23, 16);
      return (
        (7 + 2 * lean) * g(q - 30, 26) * g(y - 15, 10) -
        (5 + 11 * lean) * socket +
        ((kid?13:10) + 2 * lean) * cheek -
        ((kid?.9:4) + 11 * lean) * g(q - 47, 16) * g(y + 53, 26) +
        (kid ? 5 : 10) * g(x, 10) * g(y + 14, 31) +
        (kid ? 7.4 : woman?12.9:14) * g(x, 11) * g(y + 33, 10) +
        (kid ? 6 : 9) * g(q - 11, 6) * g(y + 37, 5.5) -
        3.3 * g(x, 13) * g(y + 44, 3.3) +
        1.8 * g(q - 4, 2.6) * g(y + 50, 6) +
        5 * g(x, 27) * g(y + 60, 14) -
        3 * g(x, 18) * g(y + 75, 5) +
        4 * g(x, 24) * g(y + 90, 12) -
        (1 + 3 * lean) * g(q - 17 + (y + 39) * 0.38, 3) * g(y + 49, 14) -
        (1 + lean) * g(q - 34, 19) * g(y + 12, 2) -
        3 * lean * under
      );
    }
    function depth(x, y, row = section(y)) {
      const [w, z] = row,
        q = min(1, abs(x) / max(0.00001, w)),
        c = sqrt(1 - q * q);
      return z * (0.13 + 0.87 * pow(c, 0.81)) + relief(x, y) * c;
    }
    // Queue visitors and the staff at the south gate have fixed marks.
    // Keep each silhouette stable across save slots and shifts.
    const guest = seed<0?0:seed===106?3:seed<200?1:2;
    const hair = man ? [0x281c17,0x211615,0x3d2b23,0x211d1b][guest] : 0x251817;
    // Sweep the locks along an ellipsoid to keep their roots on the head.
    const fringe=(side,lane,v,lift)=>{
      const sweep=sin(pi*v),
        arc=1.218-.91*lane+v*(side<0?.768:.621)+sweep*(side<0?.128:-.177),
        azimuth=side*v*(1.394+.14*lane),
        bend=sin(1.1*lane+4.5*v)*sweep*2.7;
      return [
        (19-5.2*lane)*(1-v)**2+(95+lift)*sin(azimuth)*sin(arc),
        5+(131+lift)*cos(arc)+bend,
        -8+(126+lift)*cos(azimuth)*sin(arc)+.32*bend,
      ];
    };
    const levels = fine ? (low ? 40 : 58) : haunted ? 32 : low ? 26 : 38;
    const slices = fine ? (low ? 36 : 50) : haunted ? 30 : low ? 24 : 32;
    const rows = Array.from({ length: levels + 1 }, (_, i) => {
      const v = i / levels,
        y = -110 + (v < 0.75 ? v * 180 : 135 + (v - 0.75) * 388);
      const row = section(y);
      if (man) row[0] *= 1 + (0.074 + 0.029 * cos(seed)) * g(y + 75, 29);
      if (kid) row[0] *= 1 + .088*g(y+44,39)+.118*g(y+89,16);
      return [y, row];
    });
    // Put the vertices where the nose, eyelids and lips change curvature fastest.
    patch(slices, levels, (u, v, j) => {
      const [y, row] = rows[j],
        q = u * 2 - 1,
        x = row[0] * (q * 0.7 + q * q * q * 0.3),
        a = abs(x),
        shadow = g(a - 31, 20) * g(y, 13),
        hollow = g(a - 49, 16) * g(y + 54, 27),
        cheek = g(a - 37, 19) * g(y + 25, 15);
      const tone =
        1 -
        0.24 * pow(abs(q), 4) -
        (kid ? .28*g(y-34,27) : 0) -
        ((kid?.098:.18) + 0.62 * lean) * shadow -
        ((kid?.036:.1) + 0.42 * lean) * hollow -
        0.28 * g(y + 43, 4) * g(x, 14) -
        0.14 * g(y + 75, 5) * g(x, 19) -
        0.2 * g(y + 105, 7) -
        (haunted ? 0.41 : 0.1) * g(y - 63, 18) +
        (rnd() - 0.5) * (haunted ? 0.135 : 0.027);
      return [
        x,
        y,
        depth(x, y, row),
        skin,
        tone,
        haunted ? 0 : cheek * (man ? 0.27 : 0.72),
      ];
    });
    patch(10, levels, (u, v, j) => {
      const [y, [w, z, b]] = rows[j],
        a = pi * u;
      return [cos(a) * w, y, 0.13 * z + (b - 0.13 * z) * sin(a), skin, 0.84];
    });
    for (const side of [-1, 1]) {
      oval(skin, side * 71, -11, 4, 12, 30, 12, -side * 0.13);
      oval(
        haunted ? 0x513837 : 0x9c5140,
        side * 75,
        -8,
        10,
        5.4,
        18,
        7,
        -side * 0.18,
      );
      oval(skin, side * 72, -16, 14, 4.6, 9, 5);
      oval(
        haunted ? 0x160f13 : 0x653333,
        side * 10,
        -40,
        kid ? 94 : 98.8,
        4.1,
        1.64,
        3,
        0.25 * side,
      );
      if (woman) {
        oval(0xc2945e, side * 77, -32, 9, 3.1, 3.4, 4);
        oval(0xffe29b, side * 77, -31, 12, 0.94, 0.9, 1.5);
      }
      const startBrow = pos.length;
      // Brow arch and a shorter soft shadow under it.
      patch(
        12,
        3,
        (u, v) => {
          const x = side * (11 + (kid?40:46) * u),
            y =
              14.1 +
              (kid?3.1:man?2.8+.97*sin(guest*2.41):4.6) * sin(u * 3.3) -
              3 * u +
              side * 1.0 +
              (v - 0.45) * (man ? 5.6+1.06*cos(guest*3.21) : kid?3.1:4.3)
                * pow(sin(pi * u), 0.46)*(npc?1.16-.39*u+.07*sin(u*31):1);
          return [
            x,
            y,
            depth(x, y) + 0.86 + sin(pi * v) * 0.77,
            kid?0x563429:hair,
            .49+.36*abs(v-.5)+.065*sin(u*39),
          ];
        },
        side < 0,
      );
      if (npc) {
        // Fade the tops, tails and inner ends of each arch into the skin.
        // Use the existing four rows so expressions need no extra uploads.
        const skinTint=tint(skin);
        for(let i=startBrow,j=0;i<pos.length;i+=3,j++){
          const u=(j%13)/12,edge=Math.floor(j/13);
          const fade=.028+(edge===0?.24:edge===3?.18:0)+.17*(1-sin(pi*u))**4;
          rgb[i]+=fade*skinTint.r;
          rgb[i+1]+=fade*skinTint.g;
          rgb[i+2]+=fade*skinTint.b;
        }
        brows.push({
          start: startBrow,
          rest: new Float32Array(pos.slice(startBrow)),
        });
      }
      if (haunted) {
        // Dry tracks branch from each socket and conform to the cheek surface.
        for (let j = 0; j < (style === 5 ? 2 : 5); j++) {
          const start = 18 + j * 6,
            drop = 14 + 39 * rnd(),
            w = 0.55 + 2.6 * rnd();
          patch(
            2,
            10,
            (u, v) => {
              const x =
                  side *
                  (start +
                    (u - 0.5) * w * (1 - v * 0.91) +
                    1.6 * sin(v * 9 + j) +
                    4 * v +
                    sin(j * 5 + seed)),
                y = -6 - drop * v;
              return [
                x,
                y,
                depth(x, y) + 0.98,
                style === 3 ? 0x102d28 : 0x461816,
                0.51 + 0.86 * v,
              ];
            },
            side > 0,
          );
        }
      }
    }
    const sections=[];
    function lock(cols,rows,fn,flip) {
      if (npc) sections.push([pos.length/3,cols,rows]);
      patch(cols,rows,fn,flip);
    }
    if (npc || longHair) {
      // Hairline wraps over the ears into the occiput. Fluted locks follow the part.
      const strands = longHair ? (low ? 32 : 46) : 26,
        part = woman ? 20 : 4;
      patch(strands, 10, (u, v) => {
        const a = (u - 0.5) * tau,
          f = cos(a),
          front = pow(max(0, f), 1.05),
          b =
            pi / 2 -
            v * (1.94 - 0.72 * front - 0.08 * max(0, f) + 0.042 * sin(a * 3)) +
            (man?front*v**4*(.047*sin(a*8+seed*.07)+.028*cos(17*a)-.064*cos(a*3)+.046*cos(guest*2)):0),
          r = sin(v * 10 + u * strands * 3) * 1.4;
        return [
          (91 + r) * sin(a) * cos(b) + part * (1 - v) ** 4,
          6 + 129 * sin(b),
          -8 + (122 + r) * f * cos(b),
          hair,
          0.86 + 0.14 * sin(u * strands * 7),
        ];
      });
      if (longHair) {
        if(npc){
          // A continuous nape under the long, tapered sections avoids
          // seeing the neck through the hair in a rear shot.
          lock(low?16:24,6,(u,v)=>{
            const a=1.13+u*(tau-2.26)+.024*sin(v*6+u*8),
              spread=1+.056*v+.015*sin(u*31-v*4);
            return [83*sin(a)*spread,44-v*((woman?184:149)+10*sin(19*a)+7*cos(7*a)),
              -7+109*cos(a)*spread-3*sin(v*5),hair,.7+.11*sin(21*a)];
          });
        }
        const n = low ? 22 : 34;
        for (let j = 0; j < n; j++) {
          const s = j % 2 ? 1 : -1,
            f = (j - (j % 2)) / (n - 2),
            a = ((woman?.913:.83) + f * (woman?2.35:2.44)) * s,
            x = sin(a),
            z = cos(a),
            end =
              -(woman ? 131 : style === "friend" ? 98 : 265) -
              (woman ? 77 : 42) * rnd(),
            w = 0.077 + rnd() * 0.121,
            k = 0.58 + rnd() * 0.56,
            front = clamp(z * 2),
            wave = rnd() * 6;
          lock(3, 10, (u, v) => {
            const t = v * 2,
              arc = min(1, t),
              b = arc * 1.41,
              down = max(0, t - 1),
              flick =
                ((woman?10:7)*sin(t*4+wave*.74)+7*sin(down*6+wave*.27))*down,
              // Reduce the thickness and the width together. Otherwise the
              // final row forms a flat blade in profile as the head turns.
              taper = npc ? .022+.978*(1-down**1.68) : 1,
              rib = (1 - abs(2 * u - 1) ** 2) * 6 - 2,
              r = rib*taper + (npc ? down**2*(4.6*sin(wave)+3.6*sin(down*6.1+j)) : 0),
              dir = a + (u-.5)*w*2.14*(npc?taper:1-down**1.94)+.044*s*sin(v*5+wave*.61)
                + (npc ? .035*down**2*cos(down*7.96+wave) : 0);
            return [
              part * (1 - arc) ** 2 +
                (91 + r + down * 7 - 6 * sin(down * 6)) * sin(dir) * sin(b) +
                flick,
              14 + 122 * cos(b) + (end - 33 + 3 * (u - 0.5)*taper) * down,
              -11 +
                (123 + r) * cos(dir) * sin(b) +
                front * 12 * sin(arc * pi) -
                down * 12 * sin(4 * down + wave) + (woman?11*down:0),
              j % 5 === 0 ? 0x38231f : woman ? 0x2b1b18 : hair,
              k * (0.75 + 0.34 * sin(u * pi)) * (1 - 0.21 * down),
            ];
          });
        }
        for(let j=0;j<20;j++){
          const side=j<12?-1:1,h=j%12,span=side<0?12:8;
          lock(3,low?9:13,(u,v)=>{
            const f=(h+u*1.54)/span+.019*sin(5*v+j*.72)*v+(npc?.013*sin(j*.83+v*5.25):0),
              lift=.8+2.3*sin(pi*u)+.71*sin(j*6.81+v*8);
            return [...fringe(side,f,v,lift),j%4?0x2a1b18:0x35201b,.82+.41*sin(pi*u)+.17*sin(v*4.1+j*.419)];
          },side>0);
        }
      }
      if (man) {
        const dir = guest===0||guest===2 ? 1 : -1;
        for (const side of [-1, 1]) {
          patch(
            4,
            8,
            (u, v) => {
              const x = side * (68.5 + 4 * u - 2.4*v + 1.7*sin(pi*u));
              return [
                x,
                55 - (63+7*cos(guest*1.7)+5*sin(u*3))*v + 4*sin(u*4),
                22 + u * (24-11*v*v) - 10 * v,
                hair,
                0.73 + 0.19 * sin(13 * u),
              ];
            },
            side > 0,
          );
        }
        // From behind the part to the temple. Stagger the ends so a
        // close-up never sees horizontal steps where the cap meets the brow.
        for (let j = 0; j < 9; j++) {
          lock(3,6,(u,v)=>{
            const f=j/8,d=.017+.983*(1-(1-v)**1.79),
              a=dir*((.66+f*.98-.175*d*u)+v*(.44-.58*f)),
              b=.04+.274*(1-f)+.07*sin(j*9.8+seed)*(1-v)+1.16*v,
              h=d*(2.4*sin(pi*u)+1.9*sin(pi*v));
            return [
              (93+h)*sin(a)*cos(b),7+(130+h)*sin(b),
              -7+(123+h)*cos(a)*cos(b),j%3?hair:0x36231d,
              .72+.37*sin(pi*u)-.09*v
            ];
          },dir>0);
        }
      }
      if (man) {
        // Short irregular tufts swept away from the forehead.
        for (let k = 0; k < (low ? 10 : 20); k++) {
          const n = k / (low ? 9 : 19),
            s = guest===0||guest===2 ? 1 : -1,
            tip = rnd() * 15;
          lock(3, 8, (u, v) => {
            // The root is at the crown and the free tip is on the forehead.
            // Blend into the cap above the part instead of a strip of bangs.
            const tipWidth=.023+.977*(1-(1-v)**2.16);
            const a=(n-.5)*2.11 + s*(.315*v-.082*sin(v*4.51+seed*.03)-.094*(1-v)**4) +
              (.5-u)*(low?.369:.263)*tipWidth*(1-v*.29);
            const b=.201+.991*v+.152*(s>0?n:1-n)+(.068*sin(k*8.18+seed*.21)+.045*cos(guest*2.11)+.059*cos(k*.92))*(1-v);
            return [
              (92 + tip * 0.34 + tipWidth*1.44*sin(u*pi)) * sin(a) * cos(b),
              10 + (126 + tip * 0.28) * sin(b),
              -6 + (124 + 3.2 * sin(pi * u)*tipWidth + 1.4*sin(pi*v)) * cos(a) * cos(b),
              k % 3 ? hair : 0x33231e,
              0.64 + 0.5 * sin(pi * u),
            ];
          });
        }
      }
      if (kid) {
        // Six stitched canvas panels, turned brim and the embroidered
        // yellow paw on the cap Bima is wearing in the queue.
        const hat=(a,v,seam=0)=>{
          const angle=v*pi/2,r=cos(angle);
          return [sin(a)*(93+seam)*r,38+114*sin(angle)-2.5*cos(a)*r,
            -8+(126+seam)*cos(a)*r];
        };
        for(let j=0;j<6;j++){
          const offset=(j-.5)*tau/6;
          patch(low?3:6,8,(u,v)=>{
            const a=offset+u*tau/6;
            return [...hat(a,v,sin(pi*u)*2),j%2?0xb33c2b:0xc34531,.88+.11*sin(pi*u)];
          });
          if(!low)patch(2,9,(u,v)=>[...hat(offset+(u-.5)*.022,v,1.9),0x863322]);
        }
        patch(30,3,(u,v)=>[...hat(u*tau,v*.038,1.44),0x8e2e21,.71+.26*sin(v*pi)]);
        oval(0x9a2920,0,148,-8,9,6,9);
        // The visor leaves the band along its ellipse. Top, underside
        // and piping all sample the same curved edge down to the two tips.
        const brim=(u,v,side)=>{
          const a=(u-.5)*2.56, f=max(0,cos((u-.5)*pi)),
            rim=hat(a,0,.63);
          const width=f**.66;
          return [rim[0]+sin(a)*v*8*width,
            rim[1]+3.75+v*(4.6*width-5)-6.8*v*v+side*(.74+1.45*width),
            rim[2]-1+width*(56*v+1.6*sin(pi*v))];
        };
        const steps=low?14:24;
        for(let side of [-1,1])patch(steps,4,(u,v)=>[
          ...brim(u,v,side), side<0?0x6c201b:0xc94532, .81+.21*v
        ],side>0);
        patch(steps,2,(u,v)=>[
          ...brim(u,1,v*2-1), v<.5?0x681e1a:0xa03225
        ]);
        if(!low)patch(steps,1,(u,v)=>{
          const q=brim(u,.843+v*.021,1);
          q[1]+=.55;
          return [...q,0xe4764e];
        });
        for(const s of [-1,1]){
          const p=hat(s*.405,.548,2.51);
          oval(0x7f2820,...p,3.36,3.1,2.9,0,6);
        }
        oval(0x83231b,0,71,114,10.9,7.3,3);
        oval(0xeac78c,0,72,115,10.5,6.6,3);
        for(let i=-1;i<=1;i++)oval(0xf6d29b,10*i,83-abs(i)*3.4,111+abs(i)*1.6,3.4,4.6,3.1,-i*.28);
      }
    }
    if(longHair){
      for(let i=0;i<15;i++){
        const side=i<9?-1:1,h=i%9;
        patch(1,12,(u,v)=>{
          const lane=(h+u*.126)*.084-(npc?.009+.018*sin(v*7+side):.046);
          return [...fringe(side,lane,v,3+sin(v*5.8+i*.411)*2.18),i%3?hair:0x4c3127,.81];
        },side>0);
      }
    }
    if (woman || style === "friend") {
      for (const side of [-1, 1])
        for (let k = 0; k < 7; k++) {
          const drift = rnd() * 6,
            fall = 91 + rnd() * 103;
          patch(
            2,
            13,
            (u, v) => {
              const w = (u - 0.5) * (1 - v) ** 1.4;
              const a = v * 1.48;
              return [
                18 * cos(a) +
                  side * (79 + drift + 1.94 * w - 6 * sin(v * 12+k*.31)) * sin(a),
                62 + k * 1.9 - 24 * sin(a * 2) - fall * v ** 2.7,
                103 + 6 * sin(3 * v) - 41 * v ** 2 + 1.4 * sin(pi * u) + drift,
                hair,
                0.89 + 0.65 * sin(pi * u),
              ];
            },
            side < 0,
          );
        }
    }
    const from = pos.length;
    // Store the displacement for a blink or jaw opening on each moving vertex.
    function motion(blink = 0, speak = 0, eye = 0) {
      range.push(blink, speak, eye);
    }
    for (const s of [-1, 1]) {
      const eyeX = 31 * s,
        wide = haunted ? 17 : man ? 14 : 14.2,
        h = haunted ? 9.4 : kid ? 4.92 : man ? 3.56 : 3.88;
      const arc = (x) => 1 - (x / wide) ** 2,
        mid = (x) => (kid?.047:.077) * x * s + .345 * s;
      const base = (x, y) => {
        const cornea=82.8-x*s*.365+.21*s+4.1*arc(x)-.038*y*y;
        // Tuck the inner and outer corners back into the cheek.
        if(!npc||arc(x)>.38)return cornea;
        const k=clamp(arc(x)/.38);
        return k*cornea+(1-k)*(depth(x+eyeX,mid(x)+y)+.42);
      };
      const curve = (x, y, c, t, k = 1, gaze = 0) => {
        motion(t, 0, gaze);
        return [eyeX + x, mid(x) + y, base(x, y) + (gaze ? 1 : 0), c, k];
      };
      const n = fine ? 20 : 12;
      patch(n, 5, (u, v) => {
        const x = (2 * u - 1) * wide,
          b = arc(x) * h,
          y = (2 * v - 0.81) * b;
        return curve(
          x,
          y,
          haunted ? 0x130f12 : kid?0xc4b8a2:0xb8aea1,
          -y - 0.33 * b,
          0.94 - 0.32 * v ** 3 - 0.25 * (1 - arc(x)),
        );
      });
      // Iris, limbal ring, pupil and corneal catchlight inside the lids.
      const iris = haunted ? 0xdcb274 : kid?0x59301b : man ? 0x473027 : 0x5c331d;
      patch(16, 5, (u, v, j) => {
        const a = tau * u,
          r = [0, 0.46, 0.59, 0.75, 0.91, 1][j] * (haunted ? 4.3 : kid?6.91:6.21),
          x = r * sin(a) - s * (haunted?.26:.73),
          b = arc(x) * h,
          y = min(1.1 * b, max(-0.795 * b, cos(a) * r + 1.05));
        return curve(
          x,
          y,
          j < 2 || j === 5 ? 0x100b0b : iris,
          -y - 0.33 * b,
          0.64 + 0.32 * v + 0.19 * sin(41 * u) - 0.11 * cos(a),
          1,
        );
      });
      patch(
        7,
        1,
        (u, v) => {
          const x = -1.57 - .51*s + v * cos(tau * u) * .96,
            y = 2 + v * sin(tau * u) * .97;
          motion(-y - 0.33 * h, 0, 1);
          return [eyeX + x, mid(x) + y, base(x, y) + 1.53, 0xfff9e6, 1.23];
        },
        true,
      );
      for (const up of [-1, 1]) {
        patch(
          n,
          5,
          (u, v, j) => {
            const x = (2 * u - 1) * wide,
              b = h * arc(x),
              a = up === 1 ? 1.19 : -0.81,
              y = a * b + up * v * (haunted ? 8 : (1.1+4.6*sqrt(max(0,arc(x))))),
              X = x + eyeX,
              Y = mid(x) + y;
            motion((-a - 0.33) * b * (1 - v));
            return [
              X,
              Y,
              (base(x, a * b) + 1.42) * (1 - v) +
                (depth(X, Y) + 0.65) * v +
                1.2 * sin(v * pi),
              j === 0
                ? (up < 0 && npc ? (kid ? 0x945543 : 0x753938) : hair)
                : j === 1
                  ? up === 1
                    ? hair
                    : haunted
                      ? 0x39222a
                      : 0xa1584c
                  : skin,
              haunted ? 0.22 + 0.47 * v : 0.78 + 0.22 * v,
            ];
          },
          up < 0,
        );
        if (npc && up === 1)
          for (let k = 0; k < (fine ? 12 : 7); k++) {
            const x = wide * s * (0.93 - (1.56 * k) / (fine ? 12 : 7));
            const bound = 1.19 * arc(x) * h;
            patch(1, 2, (u, v) => {
              const y = bound + (woman ? 2.33 : 1.42) * v;
              motion(-1.52 * arc(x) * h);
              return [
                eyeX + x + s * (v * 1.63 + u * (1 - v) * 0.86),
                mid(x) + y,
                base(x, bound) + 1.7 + v * 1.8,
                hair,
                0.68,
              ];
            });
          }
        if (up > 0)
          patch(n, 1, (u, v) => {
            const x = (2 * u - 1) * wide,
              y = 1.19 * arc(x) * h + (3.7 + v * 0.59)*(npc?sqrt(max(0,arc(x))):1),
              Y = mid(x) + y;
            motion(-0.55 * h * arc(x));
            return [
              eyeX + x,
              Y,
              base(x, 1.19 * arc(x) * h) + 1.47,
              haunted ? 0x170e15 : kid?0xba7957:0x98543c,
              0.9,
            ];
          });
      }
    }
    // Continuous curved lips and mouth interior, with a lower lip that follows the jaw.
    const lipStart=pos.length, incisors=[];
    const lip = haunted ? 0x582129 : kid?0xb06c53:man ? 0x824134 : 0xad5846,
      mw = haunted ? (style === 1 ? 34 : style === 5 ? 23 : 28) : kid?18:man ? 25 : 23;
    const seam = (q) =>
      -61 +
      (haunted ? (style === 1 ? 10 : style === 5 ? -4 : 3) : woman ? 1.3 : .78) *
        q *
        q -
      0.64 * cos(2 * pi * q) +
      q * 0.81;
    for (const up of [0, 1, -1]) {
      patch(
        fine ? 24 : 16,
        up === 0 ? 5 : 4,
        (u, v, j) => {
          const q = u * 2 - 1,
            x = q * mw,
            edge = max(0, 1 - q * q),
            open = haunted ? (style === 6 ? 22 : style === 5 ? 9 : 16) : 0.91,
            h = up === 1 ? 5 + 2.3 * g(abs(q) - 0.26, 0.2) : 6.4;
          const dy = up === 0 ? -v * open : up > 0 ? h * v : -open - h * v;
          const y = seam(q) + edge * dy;
          if(npc && up===0 && j===1 && abs(q)<.67)incisors.push(pos.length/3);
          motion(0, -edge * (up === 0 ? v : up === 1 ? 0 : 1 - 0.23 * v));
          const z =
            depth(x, y) +
            1.07 +
            edge * (up === 0 ? 0.97 : 2.25 + sin(pi * v) * 1.1 - 2.33 * v);
          return [
            x,
            y,
            z,
            up === 0
              ? 0x220d13
              : j === 4
                ? skin
                : lip,
            npc && up ? (up===1?.82:.99)*(.49+.51*min(1,v*3)) : up === 1 ? 0.73 : 1,
          ];
        },
        up <= 0,
      );
    }
    if (haunted)
      for (let i = -5; i <= 5; i++) {
        const x = i * 3.65,
          y = seam(x / mw),
          z = depth(x, y) + 3.5;
        const h = 3.4 + 2.75 * rnd() + (Math.abs(i) === 4 ? 2.8 : 0);
        patch(
          4,
          3,
          (u, v) => {
            motion();
            return [
              x + (u - 0.5) * (3.61 - v * v),
              y - 0.6 - h * v,
              z + sin(u * pi) * 0.73 - 0.83 * v,
              0xcab691,
              0.56 + 0.35 * v,
            ];
          },
          true,
        );
      }
    if(kid){
      // Keep the eyes and cap at the same height. A child's midface
      // and chin are shorter, with less projection below the mouth.
      for(let i=0;i<pos.length;i+=3){
        const y=pos[i+1];
        if(y<-7){
          pos[i+1]=-7+(y+7)*.902;
          if(pos[i+2]>0)pos[i+2]-=3.26*g(y+87,18);
        }
      }
    }
    if(man){
      // Fit the entire assembled surface. The eyelids, lip corners and
      // nostrils travel with the underlying face at both viewing distances.
      const [width,chin,bridge,span,brow]=[
        [.034,-3.3,2.8,-.045,.9], [-.084,5.7,-2.4,.064,-1.35],
        [.119,4.1,3.8,.018,2.7], [-.042,-4.7,-.5,-.071,-.9]
      ][guest];
      for(let i=0;i<pos.length;i+=3){
        const x=pos[i],y=pos[i+1],z=pos[i+2];
        if(y>38||y< -116||z< -90)continue;
        const face=clamp((z-18)/44),side=abs(x);
        const orbit=clamp((38-abs(y-5))/22)*face;
        const jaw=clamp((-y-30)/48);
        const nose=clamp((28-side)/14)*clamp((24-abs(y+29))/14)*face;
        pos[i]*=1+width*jaw+span*orbit;
        pos[i+1]+=chin*jaw*jaw+brow*orbit*clamp((y-5)/8);
        pos[i+2]+=bridge*nose-1.6*width*jaw;
      }
      for(const {start,rest} of brows)for(let i=0;i<rest.length;i++)rest[i]=pos[start+i];
    }
    const geo = new T.BufferGeometry(),
      position = new T.Float32BufferAttribute(pos, 3);
    geo.setIndex(idx);
    geo.setAttribute("position", position);
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    geo.computeVertexNormals();
    if (npc) {
      const uv = new Float32Array(position.count * 2);
      for (let i = 0; i < (slices + 1) * (levels + 1); i++) {
        uv[i * 2] = 0.5 + (pos[3 * i] * 1.39) / 256;
        uv[i * 2 + 1] = min(.79,0.5 + pos[3 * i + 1] / 256);
      }
      for(const [start,cols,rows] of sections){
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
          const k=(start+j*(cols+1)+i)*2;
          uv[k]=.034+.932*j/rows;
          uv[k+1]=.836+.144*i/cols;
        }
      }
      // UV seam down the temples. The front rows and the occiput
      // meet here, so the colour and shading normals must agree.
      const normal=geo.attributes.normal, colour=geo.attributes.color;
      const back=(slices+1)*(levels+1);
      for(let row=0;row<=levels;row++){
        for(let side=0;side<2;side++){
          const a=row*(slices+1)+side*slices;
          const b=back+11*row+(1-side)*10;
          const x=normal.getX(a)+normal.getX(b),
            y=normal.getY(a)+normal.getY(b),
            z=normal.getZ(a)+normal.getZ(b);
          const n=Math.hypot(x,y,z)||1;
          normal.setXYZ(a,x/n,y/n,z/n);
          normal.setXYZ(b,x/n,y/n,z/n);
          colour.copyAt(b,colour,a);
          uv[b*2]=uv[a*2];uv[b*2+1]=uv[a*2+1];
        }
      }
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    }
    const mesh = piece(
      parent,
      npc
        ? skinMaterial(
            kid
              ? "child"
              : woman
                ? "ratri"
                : man && seed < 200
                  ? "stubble"
                  : "adult",
          )
        : material,
      geo,
    );
    mesh.name = "portrait";
    mesh.scale.setScalar(0.001);
    mesh.castShadow = false;
    const coarse = new T.BufferGeometry();
    coarse.setIndex(distant);
    for (const attr in geo.attributes)
      coarse.setAttribute(attr, geo.attributes[attr]);
    function detail(near) {
      if (!near && mesh.geometry === geo) express(0, 0, 0);
      mesh.geometry = near ? geo : coarse;
    }
    const original = position.array.slice(from),
      weights = new Float32Array(range);
    // The lower face is an independent, compact range at the start
    // of the same mesh. Build weights only when a close actor speaks.
    let jaw,lastMouth=0;
    function emote(open,smile) {
      if (!jaw) {
        const n=rows.findIndex(row=>row[0]>-11)*(slices+1);
        jaw=new Float32Array(n*4);
        for(let j=0;j<n;j++){
          const x=pos[j*3], y=pos[j*3+1], z=pos[j*3+2];
          const front=clamp((z-19)/51);
          const hinge=clamp((-y-50)/34);
          jaw[j*4]=y;
          jaw[j*4+1]=z;
          jaw[j*4+2]=front*hinge*hinge*(3-2*hinge);
          jaw[j*4+3]=front*g(abs(x)-34,17)*g(y+39,18);
        }
      }
      for(let j=0,i=1;j<jaw.length;j+=4,i+=3){
        const down=open*jaw[j+2], up=smile*jaw[j+3];
        position.array[i]=jaw[j]-.61*down+1.36*up;
        position.array[i+1]=jaw[j+1]-.14*down+.86*up;
      }
      position.addUpdateRange(0,3*jaw.length/4);
    }
    // The back of a closed mouth should stay dark. Reveal only the
    // small central row that catches light when the upper lip rises.
    let enamelLight=0;
    function expose(open){
      const k=clamp((open-.72)/3.72);
      if(k===enamelLight || !incisors.length)return;
      enamelLight=k;
      const a=geo.attributes.color, gum=tint(0x220d13), tooth=tint(0xe2c4ab);
      for(let i=0;i<incisors.length;i++){
        const v=k*(.34+.49*sin(pi*i/(incisors.length-1)));
        a.setXYZ(incisors[i],gum.r+(tooth.r-gum.r)*v,gum.g+(tooth.g-gum.g)*v,gum.b+(tooth.b-gum.b)*v);
      }
      a.clearUpdateRanges();
      a.addUpdateRange(incisors[0]*3,incisors.length*3);
      a.needsUpdate=true;
    }
    let last = -1;
    function express(blink, open, gaze, tension = 0, smile=0, lookDown=0) {
      const b = Math.round(blink * 20),
        m = Math.round(open * 20),
        e = Math.round(gaze * 8),
        code = b * 1e11 + m * 1e8 + e * 1e6 + Math.round(tension*14)*1e4 + Math.round(smile*16)*100 + Math.round(lookDown*8);
      if (last === code) return;
      last = code;
      const a = position.array;
      for (let i = 0; i < weights.length; i += 3) {
        a[from + i] = original[i] + weights[i + 2] * gaze;
        a[from + i + 1] =
          original[i + 1] + weights[i] * blink + weights[i + 1] * open;
        if (weights[i + 1])
          a[from + i + 2] = original[i + 2] - weights[i + 1] * open * 0.33;
        if(weights[i+2]){
          a[from+i+1]-=(1-blink)*lookDown;
          a[from+i+2]=original[i+2]-blink*blink*3;
        }
        if(npc && from+i>=lipStart){
          // Raise the mouth corners independently of lip sync.
          const q=original[i]/mw;
          a[from+i]+=smile*q*1.21;
          a[from+i+1]+=smile*q*q*(3.32+.62*q);
          // The corners pull back when smiling and part when frightened.
          a[from+i+2]=original[i+2]-weights[i+1]*open*.22-1.3*smile*q*q;
        }
      }
      position.clearUpdateRanges();
      const mouth=m*100+Math.round(smile*16);
      if (npc && mouth!==lastMouth) {
        lastMouth=mouth;
        emote(m/20,Math.round(smile*16)/16);
        expose(m/20);
      }
      for (const { start, rest } of brows) {
        const amount = 2.9 * tension - 1.6 * blink;
        for (let j = 0; j < rest.length; j += 3) {
          const lift = amount * (1.18 - abs(rest[j]) / 49);
          a[start + j + 1] = rest[j + 1] + lift;
          a[start + j + 2] = rest[j + 2] + lift * 0.13;
        }
        position.addUpdateRange(start, rest.length);
      }
      position.addUpdateRange(from, weights.length);
      position.needsUpdate = true;
    }
    return { mesh, express, detail };
  };
})();
