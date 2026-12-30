"use strict";
// The atlas is embedded to support file:// WebGL texture uploads.
const sourceArt = {};
const artReady = Promise.all(
  Object.entries(sheets).map(async ([key, url]) => {
    let img = new Image();
    img.src = url;
    await img.decode();
    sourceArt[key] = img;
  }),
);
let skinMaterial;
function createSkin() {
  let atlas = texture(
    2048,
    1024,
    (c) => {
      c.drawImage(sourceArt.faces, 0, 0, 1024, 1024);
      c.drawImage(sourceArt.cloth, 1024, 0, 1024, 1024);
      pathology(c);
    },
    { willReadFrequently: true },
  );
  skinMaterial = new T.MeshPhongMaterial({
    map: atlas,
    vertexColors: true,
    bumpMap: mobile ? null : atlas,
    bumpScale: 0.0025,
    shininess: 18,
    specular: 0x151315,
  });
  // Eye masks occupy UV space rather than floating in front of the face.
  skinMaterial.onBeforeCompile = (shader) => {
    // The blue sign tags hair in the existing vertex stream. Restore its
    // magnitude before lighting so the shared atlas stays usable for clothing.
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\n diffuseColor.b=abs(diffuseColor.b);",
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `
 #include <emissivemap_fragment>
 if (vMapUv.x < .5) {
 vec2 f = fract(vMapUv*vec2(4.,2.));
 float eyeY = vMapUv.x < .25 && vMapUv.y > .5 ? .664 : .702;
 float span = vMapUv.y < .5 ? .19 : .171;
 vec2 at = vec2(abs(f.x-.5)-span, f.y-eyeY);
 at.y+=at.x*.105;
 bool damaged=(f.x>.5)==((vMapUv.x>.25)==(vMapUv.y>.5));
 float socket=length(at*vec2(1.,damaged?2.85:1.94));
 float lid=1.-smoothstep(.038,.057,socket);
 float r=length(at*vec2(1.,1.12));
 float iris=1.-smoothstep(.019,.029,r);
 float ring=1.-smoothstep(.001,.004,abs(r-.018));
 float glint=1.-smoothstep(.001,.005,length(at-vec2(.008,.009)));
 vec3 glow=vMapUv.y>.5 ? vec3(.41,.56,.51):vec3(.9,.26,.038);
 float pupil=smoothstep(.008,.013,r);
 float fibres=.77+.22*sin(atan(at.y,at.x)*22.);
 diffuseColor.rgb*=1.-lid*iris*(1.-pupil)*.82;
 totalEmissiveRadiance+=lid*(glow*iris*(.004+.26*pupil*fibres+.10*ring)+vec3(glint*.98+.037*(1.-iris)))*(damaged?.44:1.);
 }
 `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      vec3 shade=outgoingLight;
      float lit=length(reflectedLight.directDiffuse)/(.002+length(diffuseColor.rgb));
      shade-=reflectedLight.directDiffuse*(1.-1./(1.+lit*.225));
      float peak=max(shade.r,max(shade.g,shade.b));
      shade*=1./(1.+max(0.,peak-.3)*.77);
      shade+=vec3(.044,.103,.125)*rim*rim*(.37+.63*max(0.,normal.y));
      float blood=smoothstep(.025,.15,diffuseColor.r-diffuseColor.g*1.43);
      vec3 halfLight=normalize(normalize(vViewPosition)+vec3(.38,.75,.42));
      shade+=vec3(.33,.41,.48)*pow(max(0.,dot(normal,halfLight)),29.)*(.14+blood);
      shade*=.82+.22*smoothstep(-.5,.28,normal.y);
      // Moisture collects in cuts, while the surrounding tissue stays matte.
      float closeSkin=1.-smoothstep(2.,9.,length(vViewPosition));
      if(vMapUv.x<.5 && closeSkin>.0){
        float pores=texture2D(map,vMapUv*6.73).g;
        float moisture=smoothstep(.025,.27,pores)*(.16+.84*blood);
        vec3 facing=normalize(vViewPosition);
        vec3 bounce=reflect(-facing,normal);
        float sheen=pow(max(0.,dot(bounce,normalize(vec3(-.19,.62,.68)))),18.);
        shade*=1.+closeSkin*((pores-.17)*.19-.08*blood);
        shade+=closeSkin*moisture*(vec3(.48,.57,.56)*sheen+vec3(.13,.045,.019)*rim);
      }
      if(vColor.b < 0.){
        // Soften the hard skin rim. Strand glints follow each lock from root
        // to tip. At gameplay distances use a soft, uniform highlight.
        vec2 uvHair=fract(vMapUv*vec2(4.,2.));
        float phase=uvHair.x*44.+.31*sin(uvHair.y*10.);
        float strand=sin(phase)*.5+.5;
        float fibre=smoothstep(.67,1.,strand)*(.46+.54*pow(strand,6.));
        float damp=1.-smoothstep(.65,3.,length(vViewPosition));
        float streak=(.54+.46*sin(phase*1.81+uvHair.y*4.))*fibre;
        shade=shade*(.23+.42*mix(.12,streak,damp))+vec3(.012,.009,.007)*(.59+(strand-.5)*.6*damp);
      }
      outgoingLight=shade*vec3(.96,.926,.893);
      #include <opaque_fragment>
    `,
    );
  };
}
// Each template is built once in bind space. One skinned draw per infected, including hands.
// Attach behind the ear, with the base anchored to the upper chest.
function sleeveRoll(x,upper,side) {
  return [
    [1.246,.064,.062,.003,x+.011*side,upper,.04],
    [1.259,.078,.073,.006,x+.009*side,upper,.07],
    [1.275,.079,.068,.004,x+.008*side,upper,.1],
    [1.284,.071,.068,.006,x+.007*side,upper,.13],
    [1.303,.083,.082,.009,x+.004*side,upper,.18],
    [1.342,.069,.072,.01,x,upper,.27]
  ];
}
function brokenTooth(i,sign,look,x,z,root,end) {
  const tilt=.0019*Math.sin(i*2.9+look+sign);
  const enamel=Math.abs(i)<2?.0053:.0045;
  const tip=end+sign*(.004+.0028*Math.sin(2.4*i+sign+look));
  const point=Math.abs(i)===3?.27:.71;
  const rows=[
    [root,.0051,.0059,z-.001,x],
    [root*.8+tip*.2,enamel+.0004,.0056,z+.001,x+tilt*.34],
    [root*.24+tip*.76,enamel,.0049,z+.002,x+tilt*.71],
    [tip,enamel*point,.0028,z+.0015,x+tilt]
  ];
  return sign>0?rows.reverse():rows;
}
function throatContour(neck){
  return [
    [1.432,.121,.085,.042],
    [1.492,.093,.082,.065,0,neck,.88],
    [1.535,.078,.081,.077,0,neck,.61],
    [1.566,.079,.075,.085,0,neck,.23],
    [1.598,.081,.079,.093,0,neck],
    [1.646,.069,.068,.094,0,neck]
  ];
}
function neckBand(side, neck) {
  return [
    [1.449, .006, .005, .123, .021*side],
    [1.512, .013, .010, .143, .038*side, neck, .89],
    [1.563, .015, .012, .131, .061*side, neck, .42],
    [1.614, .011, .012, .103, .079*side, neck],
    [1.659, .006, .008, .083, .09*side, neck],
  ];
}
function jawUV(fy){
  // Reserve a strip of the cheek texture for the curved underside of the jaw.
  return clamp(fy<.86 ? fy : .86+(fy-.86)*.61,.014,.978);
}
function skullProfile(row,type,strain) {
  const [y,w,d,z] = row;
  const cheek = Math.exp(-(((y-1.687)/.055)**2));
  const lower = Math.exp(-(((y-1.617)/.077)**2));
  const heavy = type===2 || type===5, fast = type===1 || type===4;
  const width = heavy ? 1 + .19*lower + .07*cheek : fast ? 1 - .13*lower - .065*cheek : 1;
  const shift = strain==="peniru" ? -.008 : fast ? .004 : heavy ? -.003 : .002;
  return [y,w*width,d, z + (heavy?.005:fast?-.004:0)*cheek, lower*shift];
}
function infected(look, detail = 0, kind = "", alternate=false) {
  const low = detail > 0,
    far = detail === 2;
  let jaw, hairRoot;
  const type = look === 9 ? 5 : look === 10 ? 4 : look >= 6 ? look - 6 : look;
  const runner = type === 1 || type === 4,
    tank = type === 2 || type === 5,
    giant = type >= 3,
    queen = type === 3;
  const face = alternate ? (runner?0:4) : [0, 1, 4, 5, 1, 4][type],
    shirt = runner ? 3 : 2,
    cloth = 6,
    skin = 7;
  const scale = [1, 0.955, 1.17, 2.14, 1.35, 1.82][type];
  const width = tank ? 1.28 : runner ? (alternate?.98:.88) : queen ? 1.13 : alternate?1.12:1;
  let p = [],
    indices = [],
    uv = [],
    col = [],
    boneIds = [],
    weights = [],
    joints = [];
  function joint(parent, x, y, z) {
    joints.push({ parent, x, y, z });
    return joints.length - 1;
  }
  let hip = joint(-1, 0, 0.893, 0),
    spine = joint(hip, 0, 1.018, 0),
    neck = joint(spine, 0, 1.515, 0.078);
  const arms = [],
    legs = [];
  const tones = { white: 0xffffff, skin: 0xb8a99c, dark: 0x413938, hair: 0x201917, boot: 0x494242 };
  // Rows are height, horizontal and depth radii, fore/aft and lateral center offsets, bone and blend.
  function loft(b, tile, tint, rows, steps = low ? 6 : 10, kind = "", rough = 0.025) {
    if (far) {
      steps = kind === "face" ? 10 : kind === "shirt" ? 8 : 5;
      if (kind === "face") rows = rows.filter((row, i) => i !== 1 && i !== 7);
      if (rows.length >= 5 && kind !== "face")
        rows = rows.filter((r, i) => !i || i % 2 || i === rows.length - 1);
    }
    let start = p.length / 3,
      color = new T.Color(tint),
      last = rows.length - 1;
    for (let i = 0; i <= last; i++) {
      let [y, rx, rz, z = 0, x = 0, bone = b, blend = 0] = rows[i],
        h = (y - rows[0][0]) / (rows[last][0] - rows[0][0]);
      const primary = bone,
        weight = blend,
        baseY = y;
      for (let j = 0; j <= steps; j++) {
        bone = primary;
        blend = weight;
        y = baseY;
        const a = ((2 * j) / steps - 1) * PI,
          sn = Math.sin(a),
          cs = Math.cos(a);
        let r = 1 + rough * (Math.sin(5 * a + 13 * y) * 0.6 + Math.sin(7 * a - 5 * y) * 0.4);
        let xx = rx * sn * r,
          zz = rz * cs * r,
          light = 0.86 + 0.14 * cs;
        let u = j / steps,
          v = 1 - h;
        let tileId = tile;
        if (kind === "face") {
          // Hand shaped skull, cheekbones, recessed eyes, nose bridge, lip and jaw profiles.
          let front = cs > 0,
            fx = xx / 0.292,
            fy = (1.841 - y) / 0.276;
          u = clamp(0.5 + fx, 0.08, 0.92);
          v = jawUV(fy);
          if(fy>.86)light*=1-.66*smooth01((fy-.86)/.187);
          const lump = (cx, cy, w, d) =>
            Math.exp(-(((Math.abs(fx) - cx) / w) ** 2 + ((fy - cy) / d) ** 2));
          if (front) {
            zz +=
              cs *
              (0.047 * lump(0, 0.486, 0.094, 0.124) +
                0.021 * lump(0, 0.345, 0.065, 0.18) -
                0.015 * lump(0.17, 0.31, 0.088, 0.059) +
                0.012 * lump(0.22, 0.45, 0.105, 0.103) +
                0.014 * lump(0.15, 0.223, 0.152, 0.088) -
                0.019 * lump(0, 0.718, 0.128, 0.074));
          } else {
            tileId = skin;
            light *= runner ? 0.039 : 0.38;
            u = j / steps;
          }
          if (fy < 0) light *= runner ? 0.12 : 0.53;
          if (front) {
            const mouth = Math.max(0, 1 - (fx / 0.293) ** 2);
            const lower = clamp((fy - 0.68) * 12, 0, 1) * clamp(cs * 2.1, 0, 1);
            // Pull skin into the mouth behind both rows of teeth.
            zz -= 0.021 * mouth * Math.exp(-(((fy - 0.73) / 0.105) ** 2));
            xx += (runner ? -0.01 : 0.006) * Math.sin(fy * 11) * lower;
            light *= 1 - 0.59 * mouth * Math.exp(-(((fy - 0.724) / 0.081) ** 2));
            if (fy > 0.55) xx *= 1 - (runner ? 0.11 : 0.04) * lower;
            if (fy > 0.78) zz -= 0.013 * lower;
            if (lower > 0) {
              bone = jaw;
              blend = 1 - lower;
            }
            // Compressed folds beneath the eyes and beside the nasolabial crease.
            const fold = Math.abs(fx) - 0.088 - 0.44 * (fy - 0.48);
            const ridge = Math.exp(-(((fy - 0.591) / 0.103) ** 2 + (fold / 0.028) ** 2));
            zz += cs * (0.007 * lump(0.123, 0.555, 0.086, 0.117) - 0.006 * ridge);
            light *=
              (1 - 0.19 * Math.abs(fx)) * (1 - 0.37 * ridge - 0.22 * lump(0.164, 0.329, 0.085, 0.064));
          }
        } else if (kind === "shirt") {
          u = 0.5 + 0.405 * sn;
          v = clamp((1.54 - y) / 0.635, 0.005, 0.991);
          if (cs < -0.01) {
            tileId = cloth;
            light *= 0.83;
          }
        }
        if (kind === "gum") {
          y += (b === jaw ? 1 : -1) * xx * xx * 4.2;
          y += 0.002 * Math.sin(11 * a + look);
        }
        if (kind === "shirt") {
          const fold = Math.sin(11 * a + 21 * y) + 0.65 * Math.sin(6 * a - 33 * y);
          zz += cs * 0.006 * fold;
          light *= 0.86 + 0.105 * fold;
          light *= 0.54 + 0.46 * smooth01((y - 0.91) * 6.4);
          if (y > 1.421) light *= 0.58 + Math.min(0.42, Math.abs(xx) * 3.4);
        }
        if (kind === "locks") {
          light *= 0.6 + 0.27 * Math.sin(9 * a + y * 18);
          bone = hairRoot;
          blend = 1 - smooth01((1.843 - y) / 0.182);
        }
        let fray =
          (kind === "rag" || kind === "scalp") && h < 0.01
            ? (b === neck ? 0.011 : 0.024) * (1 + Math.cos(7 * a + x * 4)) + 0.008 * Math.sin(15 * a)
            : 0;
        if(kind==="throat"){
          // Bake the soft cast shadow from the jaw and the rim of the collar.
          light*=.38+.53*Math.sin(.08+2.88*h);
        }
        if (kind === "leg") {
          light *= 0.65 + 0.3 * Math.sin(22 * y + sn) * Math.sin(14 * y);
        }
        p.push(x + xx, y - fray, z + zz);
        uv.push(
          ((tileId % 4) + 0.026 + 0.948 * u) / 4,
          1 - (Math.floor(tileId / 4) + 0.022 + 0.956 * v) / 2,
        );
        const hair = kind === "locks" || kind === "scalp";
        col.push(color.r * light, color.g * light, color.b * light * (hair ? -1 : 1));
        boneIds.push(bone, b, 0, 0);
        weights.push(1 - blend, blend, 0, 0);
        if (i && j) {
          let k = start + i * (steps + 1) + j;
          indices.push(k - steps - 2, k - steps - 1, k, k - steps - 2, k, k - 1);
        }
      }
    }
  }
  function spike(b, ax, ay, az, bx, by, bz, r, color, material = skin) {
    let a = new V(ax, ay, az),
      dir = new V(bx, by, bz).sub(a),
      right = (Math.abs(dir.z) > 0.94 * dir.length() ? new V(0, 1, 0) : new V(0, 0, 1))
        .cross(dir)
        .normalize(),
      up = dir.clone().cross(right).normalize();
    let start = p.length / 3,
      c = new T.Color(color);
    // Hair, nails and spurs are cones. A single tip replaces the redundant rings.
    const sides = far || (low && mobile) ? 3 : low ? 4 : 5;
    for (let j = 0; j <= sides; j++) {
      const tip = j === sides,
        ang = (j * 2 * PI) / sides;
      const point = tip
        ? a.clone().add(dir)
        : a
            .clone()
            .addScaledVector(right, r * Math.cos(ang))
            .addScaledVector(up, r * Math.sin(ang));
      p.push(point.x, point.y, point.z);
      col.push(c.r, c.g, c.b);
      boneIds.push(b, 0, 0, 0);
      weights.push(1, 0, 0, 0);
      uv.push(
        ((material % 4) + 0.45 + (tip ? 0 : 0.35 * Math.cos(ang))) / 4,
        1 - (Math.floor(material / 4) + 0.1 + (tip ? 0.8 : 0)) / 2,
      );
      if (!tip) indices.push(start + j, start + ((j + 1) % sides), start + sides);
    }
  }
  loft(hip, cloth, 0xb7b2af, [
    [0.788, 0.14, 0.092],
    [0.873, 0.186, 0.128],
    [0.986, 0.159, 0.107],
    [1.026, 0.137, 0.094],
  ]);
  loft(hip, cloth, 0x443c34, [
    [0.939, 0.173, 0.125],
    [0.992, 0.175, 0.126],
  ]);
  loft(
    spine,
    queen ? skin : shirt,
    alternate ? (runner?0xe2aa72:0x718b87) : queen
      ? 0x977966
      : type === 5
        ? 0xae683e
        : type === 4
          ? 0xaa4853
          : look === 1
            ? 0x76c0c3
            : look === 2
              ? 0xce7952
              : 0xe9e0cd,
    [
      [0.93, 0.171, 0.129, 0, 0, hip],
      [0.994, 0.19, 0.139, 0, 0, hip, 0.36],
      [1.024, 0.187 * width, 0.129],
      [1.047, 0.17 * width, 0.125],
      [1.105, 0.172 * width, 0.126],
      [1.132, 0.161 * width, 0.112],
      [1.206, 0.187 * width, 0.128],
      [1.31, 0.214 * width, 0.145, 0.012],
      [1.388, 0.224 * width, 0.144, 0.02],
      [1.45, 0.248 * width, 0.125, 0.021],
      [1.49, 0.188 * width, 0.107, 0.036],
      [1.534, 0.085, 0.072, 0.054],
    ],
    low ? 10 : 20,
    "shirt",
    0.054,
  );
  loft(spine, skin, tones.skin, throatContour(neck),low?6:10,"throat");
  for (let side of [-1, 1]) {
    let x = side * 0.103,
      thigh = joint(hip, x, 0.889, 0),
      knee = joint(thigh, x, 0.492, 0.024),
      ankle = joint(knee, x, 0.11, 0);
    legs.push([thigh, knee, ankle]);
    loft(
      thigh,
      cloth,
      look === 1 ? 0x80acba : look === 2 ? 0x786964 : 0x968886,
      [
        [0.085, 0.065, 0.086, 0, x, ankle],
        [0.169, 0.063, 0.069, -0.006, x, knee],
        [0.238, 0.069, 0.079, -0.014, x, knee],
        [0.31, 0.085, 0.097, -0.015, x, knee],
        [0.397, 0.088, 0.089, -0.004, x, knee],
        [0.469, 0.078, 0.089, 0.018, x, knee, 0.35],
        [0.514, 0.082, 0.094, 0.023, x, knee, 0.68],
        [0.548, 0.082, 0.088, 0.014, x],
        [0.625, 0.091, 0.108, 0.009, x],
        [0.78, 0.103, 0.126, 0, x],
        [0.87, 0.102, 0.12, 0, x],
        [0.92, 0.078, 0.097, 0, x],
      ],
      low ? 6 : 10,
      "leg",
      0.069,
    );
    loft(ankle, cloth, tones.boot, [
      [0.008, 0.068, 0.142, 0.057, x],
      [0.054, 0.078, 0.159, 0.058, x],
      [0.084, 0.079, 0.151, 0.06, x],
      [0.128, 0.073, 0.094, -0.003, x],
      [0.185, 0.067, 0.077, -0.009, x],
    ]);
    if(!low){
      // Separate tread, raised toe guard, torn hems and compressed knee folds.
      loft(ankle,cloth,0x29242a,[
        [.005,.068,.144,.057,x],[.016,.078,.161,.058,x],[.037,.081,.164,.056,x],
        [.043,.079,.16,.056,x]],12);
      loft(ankle,cloth,0x6d5c50,[
        [.041,.078,.153,.064,x],[.056,.079,.156,.063,x],[.074,.075,.142,.069,x]],10);
      for(let j=0;j<3;j++){
        const h=.088+j*.014, z=.135-.024*j;
        for(const d of [-1,1]) spike(ankle,x-.04*d,h,z,x+.037*d,h+.012,z-.021,.006,0xb3a893,cloth);
      }
      loft(knee,cloth,look===1?0x6d848a:0x75645e,[
        [.183,.073,.082,0,x],[.21,.081,.087,-.004,x],[.231,.069,.074,-.007,x],
        [.241,.078,.087,-.006,x],[.259,.071,.079,-.012,x]],10,"rag",.084);
      for(let j=0;j<3;j++){
        const h=.306+j*.044;
        loft(knee,cloth,look===1?0x799099:0x7f736f,[
          [h,.08,.088,-.011,x],[h+.016,.096,.101,-.008,x],
          [h+.036,.082,.087,-.004,x]],9,"leg",.1);
      }
      const split=side===(look%2?1:-1);
      if(split){
        loft(thigh,skin,0x9c402e,[[.559,.013,.01,.096,x],[.591,.043,.018,.098,x],
          [.633,.035,.015,.098,x+.015],[.66,.007,.008,.105,x+.027]],7);
        for(let j=0;j<6;j++) spike(thigh,x-.036+j*.014,.644,.117,
          x-.051+j*.016,.55+.062*Math.sin(j*1.39),.129,.008,0x706862,cloth);
      }
    }
    let sx = 0.229 * side * width,
      el = sx + 0.05 * side,
      wx = el + 0.028 * side;
    let shoulder = joint(spine, sx, 1.421, 0.005),
      elbow = joint(shoulder, el, 1.107, 0.004),
      wrist = joint(elbow, wx, 0.83, 0.017);
    arms.push([shoulder, elbow, wrist]);
    let m = tank ? 1.35 : 1;
    loft(shoulder, skin, tones.skin, [
      [0.789, 0.042, 0.033, 0.015, wx, wrist],
      [0.867, 0.039, 0.048, 0.015, wx, elbow],
      [0.944, 0.052 * m, 0.057 * m, 0.013, el, elbow],
      [1.024, 0.068 * m, 0.072 * m, 0.008, el, elbow],
      [1.095, 0.052 * m, 0.051 * m, 0, el, elbow, 0.32],
      [1.135, 0.055 * m, 0.061 * m, 0, el],
      [1.24, 0.071 * m, 0.08 * m, 0, sx + 0.029 * side],
      [1.354, 0.074 * m, 0.078 * m, 0.01, sx],
      [1.423, 0.063 * m, 0.061 * m, 0.01, sx],
    ]);
    loft(
      shoulder,
      queen ? skin : cloth,
      alternate ? (runner?0xca8451:0x607775) : queen ? 0xab725a : look === 0 ? 0xb4a997 : look === 1 ? 0x78a5aa : look === 2 ? 0xe08345 : 0xa39a8e,
      [
        [1.207, 0.09 * m, 0.096 * m, 0.001, el],
        [1.24, 0.084 * m, 0.098 * m, 0, el],
        [1.35, 0.087 * m, 0.104 * m, 0.003, sx + 0.01 * side],
        [1.438, 0.087 * m, 0.108 * m, 0.005, sx],
        [1.498, 0.04, 0.066, 0.008, sx - 0.02 * side],
        [1.503, 0.01, 0.01, 0, sx],
      ],
      low ? 6 : 12,
      "rag",
      0.087,
    );
    loft(wrist, skin, 0x998679, [
      [0.726, 0.049, 0.027, 0.028, wx],
      [0.767, 0.053, 0.032, 0.015, wx],
      [0.837, 0.036, 0.037, 0.014, wx],
    ]);
    if (!far)
      for (let j = -2; j <= 2; j++) {
        // Staggered phalanges, opposing thumb and hooked nails.
        let thumb = j === -2,
          dx = side * j * 0.021,
          y = 0.749 + (thumb ? 0.048 : 0);
        let tipX = wx + dx * (thumb ? 1.84 : 1.47),
          len = (giant ? 0.138 : 0.095) - Math.abs(j) * 0.012;
        if (low) {
          spike(wrist, wx + dx, y, 0.023, tipX, y - len, 0.089, 0.016, 0x9d766b);
          continue;
        }
        loft(
          wrist,
          skin,
          0xad817a,
          [
            [y - len, 0.007, 0.009, 0.085, tipX - side * 0.009],
            [y - len * 0.87, 0.011, 0.014, 0.056, tipX],
            [y - len * 0.48, 0.013, 0.013, 0.023, tipX],
            [y, 0.014, 0.018, 0.024, wx + dx],
          ],
          5,
        );
        spike(
          wrist,
          tipX,
          y - len * 0.91,
          0.065,
          tipX - side * 0.018,
          y - len - 0.006,
          giant ? 0.16 : 0.108,
          0.011,
          0xebb99a,
        );
      }
    if (!low) {
      // Ripped cuffs, tendons and protruding muscle along the ulna.
      for (let j = 0; j < 5; j++) {
        let f = (j - 2) * 0.024;
        spike(
          shoulder,
          el + f,
          1.233,
          0.07,
          el + f + side * 0.01,
          1.14 + 0.033 * Math.sin(j * 4),
          0.058,
          0.017,
          0x74594b,
          cloth,
        );
      }
      for (let j = -1; j <= 1; j++)
        spike(elbow, el + j * 0.016, 1.022, 0.068 * m, wx + j * 0.012, 0.848, 0.055, 0.009, 0xa05541);
    }
    if (type === 5) {
      // The butcher's asymmetric plated forearm and hooks follow his striking hand.
      const size = side < 0 ? 1.05 : 1.43;
      loft(elbow, skin, 0x9d5142, [
        [0.739, 0.054, 0.04, 0.02, wx],
        [0.82, 0.092 * size, 0.087 * size, 0, wx],
        [0.957, 0.128 * size, 0.129 * size, 0, el],
        [1.06, 0.092, 0.102, 0, el],
        [1.16, 0.065, 0.065, 0, el],
      ]);
      for (let j = 0; j < 5; j++) {
        let y = 0.814 + j * 0.061;
        spike(
          elbow,
          el + side * 0.072,
          y,
          0,
          el + side * (0.375 - j * 0.026),
          y + 0.09,
          -0.065,
          0.058,
          0xe2be8f,
        );
      }
      for (let j = 0; j < 3; j++)
        spike(
          wrist,
          wx + side * 0.03 * j,
          0.78,
          0.008,
          wx + 0.084 * j * side,
          0.41 + j * 0.044,
          0.123,
          0.042,
          0xffd9aa,
        );
    }
    if (type === 4 || queen) {
      // Segmented spurs on the back grow into four moving, hooked limbs.
      for (let j = 0; j < 2; j++) {
        let base = joint(spine, 0.13 * side, 1.39 - j * 0.123, -0.086);
        let tip = joint(base, 0.49 * side, 1.72 - j * 0.45, -0.21);
        let cy = 1.72 - j * 0.45;
        let shade = queen ? 0xdbbd8b : 0x994238;
        spike(base, 0.13 * side, 1.39 - j * 0.123, -0.086, 0.551 * side, cy + 0.049, -0.21, 0.074, shade);
        spike(tip, 0.47 * side, cy, -0.21, 0.785 * side, cy + 0.19 - j * 0.28, 0.134, 0.056, shade);
        spike(
          tip,
          0.75 * side,
          cy + 0.171 - j * 0.28,
          0.092,
          0.828 * side,
          cy - 0.142 - j * 0.28,
          0.378,
          0.029,
          0xd1af83,
        );
      }
      for (let j = 0; j < 5; j++) {
        let y = 1.12 + j * 0.056;
        spike(
          spine,
          side * (0.126 + j * 0.012),
          y,
          0.067,
          0.016 * side,
          y + 0.05,
          0.182,
          0.029,
          queen ? 0xfde0aa : 0x994438,
        );
      }
    }
    if (giant || tank)
      for (let j = 0; j < (queen ? 12 : 5); j++) {
        let k = j / (queen ? 12 : 5),
          ox = side * (0.12 + 0.184 * k);
        spike(
          spine,
          ox,
          1.431,
          -0.03,
          ox + side * (0.047 + 0.205 * k),
          1.56 + (queen ? 0.26 : 0.06) * Math.sin(k * PI),
          -0.17 + 0.09 * Math.sin(j * 13),
          0.066,
          queen ? 0xfcd8a0 : 0x786153,
        );
      }
  }
  if (look === 9) {
    loft(
      neck,
      cloth,
      0x2c3e4b,
      [
        [1.804, 0.166, 0.165, 0.118],
        [1.825, 0.17, 0.175, 0.121],
        [1.844, 0.156, 0.153, 0.083],
        [1.934, 0.18, 0.16, 0.088],
        [1.96, 0.01, 0.01, 0.09],
      ],
      12,
    );
    loft(
      neck,
      skin,
      0xffaa28,
      [
        [1.845, 0.164, 0.16, 0.088],
        [1.874, 0.165, 0.165, 0.089],
      ],
      12,
    );
    loft(
      spine,
      cloth,
      0xd4691b,
      [
        [1.03, 0.265, 0.197, 0.027],
        [1.416, 0.353, 0.213, 0.036],
        [1.49, 0.236, 0.19, 0.065],
      ],
      12,
    );
    for (let h of [1.1, 1.35])
      loft(
        spine,
        skin,
        0xffee99,
        [
          [h, 0.343, 0.232, 0.038],
          [h + 0.042, 0.349, 0.23, 0.038],
        ],
        12,
      );
    loft(
      spine,
      cloth,
      0x372f32,
      [
        [1.12, 0.15, 0.074, 0.218],
        [1.15, 0.191, 0.093, 0.22],
        [1.32, 0.18, 0.091, 0.224],
        [1.34, 0.12, 0.07, 0.22],
      ],
      8,
    );
  }
  if (look === 10) {
    for (let side of [-1, 1]) {
      loft(
        neck,
        cloth,
        0x472751,
        [
          [1.57, 0.021, 0.027, 0.03, side * 0.13],
          [1.65, 0.096, 0.133, 0.06, side * 0.151],
          [1.779, 0.079, 0.122, 0.068, side * 0.155],
          [1.814, 0.022, 0.03, 0.08, side * 0.15],
        ],
        10,
      );
      for (let j = 0; j < 5; j++)
        spike(
          neck,
          side * 0.137,
          1.728,
          0.04,
          side * (0.093 + 0.086 * j),
          2.19 - j * 0.069,
          -0.15,
          0.036,
          j % 2 ? 0xcc8bbc : 0x928188,
        );
      for (let j = 0; j < 6; j++)
        spike(
          spine,
          side * 0.25,
          1.41,
          0.02,
          side * (0.42 + 0.14 * Math.sin(j)),
          1.21 + j * 0.132,
          0.25,
          0.054,
          0xc25eae,
        );
    }
  }
  jaw = joint(neck, 0, 1.681, 0.08);
  hairRoot = joint(neck, 0, 1.832, 0.087);
  // Closed head contour from chin to crown.
  let rows = [];
  let skull = [
    [1.552, 0.024, 0.036, 0.141],
    [1.566, 0.054, 0.068, 0.141],
    [1.584, 0.072, 0.087, 0.14],
    [1.613, 0.087, 0.112, 0.112],
    [1.669, 0.101, 0.128, 0.093],
    [1.717, 0.119, 0.137, 0.084],
    [1.767, 0.12, 0.134, 0.089],
    [1.804, 0.119, 0.126, 0.084],
    [1.839, 0.103, 0.115, 0.078],
    [1.871, 0.067, 0.084, 0.077],
    [1.884, 0.003, 0.004, 0.07],
  ];
  skull = skull.map(row => skullProfile(row, type, kind));
  for (let i = 1; i < skull.length; i++)
    for (let j = 0, n = low ? 1 : i === 3 ? 5 : i >= 7 || i < 3 ? 2 : 4; j < n; j++)
      rows.push(skull[i - 1].map((a, k) => a + ((skull[i][k] - a) * j) / n));
  rows.push(skull.at(-1));
  loft(neck, face, 0xe2ded4, rows, low ? 16 : mobile ? 28 : 36, "face", 0.009);
  if (!far) {
    // The mandibular hinge, upper teeth and lower teeth use the same rig at every LOD.
    for (let s of [-1, 1]) {
      loft(
        neck,
        skin,
        0x996b60,
        [
          [1.656, 0.009, 0.011, 0.071, 0.111 * s],
          [1.697, 0.023, 0.031, 0.071, 0.115 * s],
          [1.737, 0.013, 0.017, 0.071, 0.113 * s],
        ],
        6,
      );
      if (!low) loft(spine, skin, s < 0 ? 0x975547 : 0xb4866c, neckBand(s, neck), 4);
      if (!low) {
        for (let j = 0; j < 4; j++)
          spike(
            spine,
            0.02 * s,
            1.48 - j * 0.017,
            0.139,
            0.188 * s,
            1.458 - j * 0.033,
            0.117,
            0.013,
            j === 0 ? 0xb5a291 : 0x8c392d,
          );
        for (let j = 0; j < 3; j++)
          spike(
            neck,
            0.049 * s,
            1.666,
            0.205,
            0.06 * s,
            1.588 - j * 0.012,
            0.201 - j * 0.005,
            0.005,
            0x731417,
          );
      }
    }
    if (!low) {
      for (let s of [-1, 1]) {
        let base = 1.641 + s * 0.026;
        loft(
          s === 1 ? neck : jaw,
          skin,
          0x641619,
          [
            [base - 0.01, 0.051, 0.021, 0.197],
            [base, 0.051, 0.029, 0.198],
            [base + 0.009, 0.046, 0.016, 0.197],
          ],
          14,
          "gum",
        );
      }
      loft(
        neck,
        skin,
        0x180306,
        [
          [1.575, 0.039, 0.011, 0.179],
          [1.632, 0.058, 0.018, 0.179],
          [1.666, 0.045, 0.012, 0.191],
        ],
        12,
      );
      for (let j = -4; j <= 4; j++) {
        let x = j * 0.0105 + 0.0011 * Math.sin(j * 11 + look),
          z = 0.22 - x * x * 9.5 + 0.0018 * Math.sin(j * 13 + look),
          dy = j * j * 0.00036 + 0.0016 * Math.cos(j * 4 + look);
        for (let sign of [-1, 1]) {
          if ((j === (runner ? 1 : 3) && sign === 1) || (j === (runner ? -4 : -2) && sign === -1))
            continue;
          const y = 1.641 + sign * (0.027 - dy),
            end = y - sign * (0.019 + 0.005 * Math.cos(3 * j + sign + look) + 0.004 * (j === -3));
          const seed=look+(alternate?9:0);
          const enamel=[0xe8d6ae,0xded2b2,0xb2865d,0xd5bd8b,0x997658];
          loft(sign>0?neck:jaw,skin,enamel[(j+7+sign+seed)%5],brokenTooth(j,sign,seed,x,z,y,end),5);
        }
      }
    }
    if (!tank && !queen && (!alternate || runner)) infectedHair(loft, neck, low, runner && !alternate, alternate?6:look);
  }
  // Pustules and plates deform with the torso, using the existing skin atlas.
  if (look === 6 || look === 7) {
    let acid = look === 6,
      tint = acid ? 0xc6ff41 : 0xff4621;
    for (let j = 0; j < (low ? 5 : 12); j++) {
      let side = j % 2 ? 1 : -1,
        x = side * (0.07 + Math.sin(2.47 * j) * 0.06),
        z = 0.165 + 0.041 * Math.cos(j * 2),
        y = (acid ? 1.48 : 1.27) - j * 0.023 + 0.09 * Math.sin(j * 3.6);
      const r = j < 3 ? 0.119 : 0.063;
      loft(
        spine,
        skin,
        j % 3 ? tint : acid ? 0xa3bc3c : 0xe13218,
        [
          [y - r, 0.01, 0.01, z, x],
          [y - r * 0.53, r * 0.85, r * 0.81, z, x],
          [y, r, r, z, x],
          [y + r * 0.81, r * 0.7, r * 0.7, z, x],
          [y + r, 0.01, 0.01, z, x],
        ],
        low ? 5 : 9,
      );
    }
    for (let side of [-1, 1])
      for (let k = 0; k < 4; k++) {
        let x = side * (0.144 + k * 0.046);
        spike(spine, x, 1.39, 0.05, x * 1.72, 1.72 - 0.046 * k, 0.15, 0.061, tint);
        if (!acid) spike(spine, x, 1.29, 0.07, x * 1.76, 1.05 - 0.059 * k, 0.24, 0.053, 0xdfc994);
      }
  }
  if (look === 8) {
    for (let j = 0; j < 4; j++) {
      let y = 1.033 + j * 0.105,
        w = 0.245 + j * 0.027;
      loft(
        spine,
        cloth,
        0x94a8b6,
        [
          [y, w * 0.94, 0.18, 0.028],
          [y + 0.03, w, 0.204, 0.03],
          [y + 0.103, w, 0.199, 0.03],
          [y + 0.114, w * 0.89, 0.169, 0.03],
        ],
        10,
      );
      loft(
        spine,
        skin,
        0xffc956,
        [
          [y + 0.069, w * 1.02, 0.21, 0.03],
          [y + 0.088, w * 1.02, 0.21, 0.03],
        ],
        10,
      );
    }
  }
  if (queen)
    for (let i = 0; i < 17; i++) {
      let a = i * 2.4;
      spike(
        neck,
        0.105 * Math.sin(a),
        1.78,
        0.079 + 0.093 * Math.cos(a),
        0.203 * Math.sin(a),
        1.94 + 0.081 * Math.cos(a * 3),
        0.08 + 0.154 * Math.cos(a),
        0.054,
        0xeacc91,
      );
    }
  if(!low&&look<3){
    for(const ids of arms){
      const arm=ids[0],x=joints[arm].x, side=Math.sign(x);
      if(side<0 && !alternate)continue;
      const tone=alternate ? (runner?0xc99158:0x5d6a67) : runner?0x719a92:tank?0xaf6c41:0x9b8a74;
      loft(spine,cloth,tone,sleeveRoll(x,arm,side),mobile?6:9,"rag",.08);
    }
  }
  if (!far && look < 3) outbreakWardrobe(look, loft, spike, spine, hip, arms, width, low);
  if (kind) strainAnatomy(kind, loft, spike, joints, arms, neck, jaw, spine, hip, low, far);
  // Additional cuts share the skeleton and appear only where the infected was hit.
  const skullCut = joint(neck, 0.046, 1.785, 0.202),
    chestCut = joint(spine, -0.063, 1.338, 0.17);
  // Keep the joint layout identical across all LODs. At street distance the
  // torn cloth disappears while the asymmetric gait remains visible.
  const kneeCuts = legs.map(([, knee], i) => {
    const x = i ? .103 : -.103;
    const patch = joint(knee, x, .49, .108);
    if (!detail) {
      loft(patch, cloth, 0x480e0a, [
        [.401,.009,.006,.089,x+.018],
        [.46,.048,.014,.105,x-.004],
        [.492,.058,.017,.108,x+.003],
        [.535,.039,.015,.104,x-.009],
        [.551,.007,.005,.1,x-.017],
      ], 7);
      for (let n=0;n<4;n++) {
        const u=x-.036+.023*n;
        spike(patch,u,.504,.118,u+.011,.456-.033*(n%3),.109,.009,n===2?0xba6251:0x721c14);
      }
    }
    return patch;
  });
  if (detail === 0) {
    for (const j of [skullCut, chestCut]) {
      const { x, y, z } = joints[j],
        size = j === skullCut ? 0.037 : 0.089;
      loft(
        j,
        skin,
        0x540508,
        [
          [y - size, 0.005, 0.004, z, x],
          [y - size * 0.34, size * 0.74, size * 0.39, z, x + size * 0.22],
          [y + 0.001, size * 0.91, size * 0.45, z, x],
          [y + size * 0.64, size * 0.58, size * 0.33, z, x - size * 0.32],
          [y + size, 0.009, 0.004, z, x - size * 0.22],
        ],
        10,
        "",
        0.32,
      );
      for (let i = 0; i < 6; i++) {
        const u = x + Math.cos(i * 8.7) * size * 0.71;
        spike(
          j,
          u,
          y + size * 0.36,
          z + size * 0.24,
          u + size * 0.41,
          y - size * (0.62 + 0.92 * Math.abs(Math.sin(i))),
          z + size * 0.44,
          size * 0.163,
          i === 3 ? 0xc85235 : 0x6f0a0c,
        );
      }
    }
    // The tongue follows the mandible. Ragged tissue stretches between cheek and chin.
    loft(
      jaw,
      skin,
      0x89212a,
      [
        [1.597, 0.025, 0.012, 0.192],
        [1.619, 0.034, 0.015, 0.198],
        [1.628, 0.026, 0.013, 0.195, 0.005],
        [1.634, 0.011, 0.009, 0.19, 0.007],
      ],
      9,
    );
    for (let s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const x = s * (0.032 + 0.005 * k),
          z = 0.221 - 0.007 * k;
        const edge = [];
        for (let i = 0; i <= 7; i++) {
          const q = i / 7,
            stretch = Math.sin(PI * q),
            bulge = 1 + 0.36 * Math.sin(23 * q + 8 * k + s);
          const tendon = (0.0081 - 0.0038 * stretch) * bulge * (s < 0 ? 0.62 : 1);
          edge.push([
            1.599 + 0.074 * q + 0.003 * s * stretch,
            tendon,
            tendon * 0.83,
            z - 0.024 * (1 - q) ** 3 + 0.003 * Math.sin(i * 4 + k),
            x * (0.7 + 0.59 * stretch + 0.089 * Math.sin(k + i * 1.4 + s)),
            jaw,
            smooth01(q),
          ]);
        }
        loft(neck, skin, [0x921a1e, 0x5f1315, 0xb25642][k], edge, 5);
      }
      for (let k = 0; k < 2; k++) {
        let x = s * (0.031 + 0.007 * k);
        loft(
          neck,
          skin,
          k ? 0x982d25 : 0xa87864,
          [
            [1.616, 0.002, 0.002, 0.211, x, jaw],
            [1.643, 0.0007, 0.0008, 0.213, x * 0.81, jaw, 0.48],
            [1.661, 0.002, 0.002, 0.219, x * 1.14],
          ],
          4,
        );
      }
    }
  }
  let geo = new T.BufferGeometry();
  geo.setIndex(indices);
  for (let [k, array, size] of [
    ["position", p, 3],
    ["uv", uv, 2],
    ["color", col, 3],
    ["skinWeight", weights, 4],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(array, size));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(boneIds, 4));
  geo.computeVertexNormals();
  geo.boundingSphere = new T.Sphere(new V(0, 1, 0), 1.73);
  return { geo, joints, arms, legs, scale, jaw, hairRoot, skullCut, chestCut, kneeCuts };
}

const retiredRigs = [];
// Specialized bind geometry is generated only on first sight and shared per LOD.
const strainMeshes = new Map();
// Reuse the same rig and atlas. Keep two shared alternate templates for
// ordinary survivors, with the lightest silhouette still used in the distance.
const civilianMeshes=[[],[]];
function actorSurface(e, lod) {
  if(!e.terror && e.look<=1 && e.phase>=4 && lod<2) {
    const variants=civilianMeshes[e.look];
    return variants[lod]??(variants[lod]=infected(e.look,lod,"",true));
  }
  if (!e.terror) return zombies[e.look === 8 && !e.armor ? 2 : e.look][lod];
  let levels = strainMeshes.get(e.terror);
  if (!levels) strainMeshes.set(e.terror, (levels = []));
  return levels[lod] ?? (levels[lod] = infected(e.look, lod, e.terror));
}
function newActor(type) {
  const spare = retiredRigs.findIndex((m) => m.userData.look === type);
  if (spare >= 0) {
    const reused = retiredRigs.splice(spare, 1)[0];
    reused.children[1].visible = true;
    return reused;
  }
  const { geo, joints, scale } = zombies[type][0],
    root = new T.Group();
  const model = new T.SkinnedMesh(geo, skinMaterial);
  root.userData.look = type;
  // Three traverses hidden skeletons during world matrix updates by default.
  root.updateMatrixWorld = function (force) {
    if (this.visible) T.Group.prototype.updateMatrixWorld.call(this, force);
  };
  root.add(model);
  let rig = joints.map(() => new T.Bone());
  joints.forEach(({ parent, x, y, z }, i) => {
    let par = joints[parent];
    if (par) {
      rig[parent].add(rig[i]);
      rig[i].position.set(x - par.x, y - par.y, z - par.z);
    } else {
      model.add(rig[i]);
      rig[i].position.set(x, y, z);
    }
  });
  model.bind(new T.Skeleton(rig));
  model.boundingSphere = geo.boundingSphere;
  root.scale.setScalar(scale);
  flat(root, shadow, 0, 0.039, 0, 2.22, 1.65);
  return root;
}
function retire(o) {
  scene.remove(o.model);
  if (o.type !== undefined) {
    if (retiredRigs.length < (mobile ? 9 : 14)) retiredRigs.push(o.model);
    else o.model.children[0].skeleton.dispose();
  }
}

// Solve in the pelvis' frame so a planted shoe stays put through hip yaw,
// lateral weight transfer and the lean of a turn. Scratch objects are shared.
const legTarget = new THREE.Vector3(), legFrame = new THREE.Quaternion(),
  soleFrame = new THREE.Euler();
function plantLeg(thigh, knee, shoe, x, height, z, roll, yaw, fall=0, back=0) {
  const hip = thigh.parent, side = Math.sign(thigh.position.x);
  legFrame.copy(hip.quaternion).invert();
  const p = legTarget.set(x - hip.position.x, height - hip.position.y, z - hip.position.z)
    .applyQuaternion(legFrame).sub(thigh.position);
  const leg = thigh.userData;
  if (!leg.upper) {
    leg.upper = knee.position.length();
    leg.lower = shoe.position.length();
    leg.kneeOffset = Math.atan2(knee.position.z, -knee.position.y);
    leg.heelOffset = Math.atan2(shoe.position.z, -shoe.position.y);
  }
  const {upper,lower,kneeOffset,heelOffset}=leg;
  const flex=Math.acos(clamp((p.lengthSq()-upper*upper-lower*lower)/(2*upper*lower),-.999,.9995));
  const angle=kneeOffset - Math.atan2(p.z,Math.hypot(p.x,p.y)) -
    Math.atan2(lower*Math.sin(flex),upper+lower*Math.cos(flex));
  const live=1-fall;
  thigh.rotation.set(angle*live + (back>0?-.22-.084*side:.073)*fall, 0,
    Math.atan2(p.x,-p.y)*live + side*.257*fall,"ZXY");
  knee.rotation.set((flex+heelOffset-kneeOffset)*live + (back>0?.44+.168*side:.07)*fall,0,0);
  // Cancel the full parent transform. A rolling heel lifts the toe first.
  legFrame.copy(hip.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert();
  shoe.quaternion.setFromEuler(soleFrame.set(roll,yaw,0,"YXZ")).premultiply(legFrame);
  if (fall) shoe.quaternion.slerp(legFrame.setFromEuler(soleFrame.set(back>0?.25:-.94,side*.3,0)),fall);
}
// The swing leaves and arrives at ground speed, easing out of toe-off.
function footArc(phase, stance, swing) {
  return stance * .5 - phase + smooth01(swing);
}
function legDirection(actor, dx, dz, yaw, dt) {
  const d=Math.hypot(dx,dz);
  if(d<.00001)return;
  const k=1-Math.exp(-dt*16);
  const x=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d;
  const z=(dz*Math.cos(yaw)+dx*Math.sin(yaw))/d;
  actor.lateral=(actor.lateral||0)*(1-k)+x*k;
  actor.forward=(actor.forward??1)*(1-k)+z*k;
}
// Root motion follows the distance actually travelled, including when blocked by scenery.
function gaitLength(e, fast) {
  const base = fast ? (e.speed < 2.8 ? 1.62 : 2.37) : e.speed > 2.5 ? 1.76 : 1.31;
  return base * (e.crippled ? .52 : e.limp > 0 ? .81 : 1);
}
function gait(e, dt, distance, dx=0, dz=0) {
  legDirection(e,dx,dz,e.yaw,dt);
  const fast = e.type === 1 || e.type === 4;
  // A slow shamble has a short step. Use its actual length for phase and
  // for the planted ankle so a walking runner doesn't skate down the street.
  const stride = gaitLength(e, fast) * e.model.scale.x;
  const previousStep = Math.floor((e.stride + e.phase) / PI);
  e.stride += (Math.min(distance, dt * 5.8) * 2 * PI) / stride;
  if (Math.floor((e.stride + e.phase) / PI) !== previousStep) footfall(e, previousStep+1);
  const fraction = Math.min(1, distance / (dt * (e.crippled ? .14 : fast ? 1.22 : .42)));
  e.walk += (fraction - e.walk) * Math.min(1, dt * 13);
}
function smooth01(t) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}
// Reserve close-up detail for the nearest visible threats on small GPUs.
const closeActors = [],
  actorView = new THREE.Frustum(),
  actorProjection = new THREE.Matrix4(),
  actorBounds = new THREE.Sphere(),
  footprint = new THREE.Object3D();
let contactShadows;
function initShadows() {
  contactShadows = new T.InstancedMesh(planeG, shadow, 48);
  contactShadows.count = 0;
  contactShadows.frustumCulled = false;
  contactShadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(contactShadows);
}
function animateCrowd(t) {
  const lite = mobile || opt.quality === 0;
  camera.updateMatrixWorld();
  actorView.setFromProjectionMatrix(
    actorProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  contactShadows.count = 0;
  const fx = -Math.sin(g.yaw),
    fz = -Math.cos(g.yaw);
  // Under sustained load, keep facial detail for the immediate threat first.
  const crowded=mobile && autoResolution<.85 && enemies.length>=10;
  const budget=lite ? (autoResolution<.85 ? (crowded?1:2) : enemies.length>10?3:4) : 8;
  closeActors.length = 0;
  for (const e of enemies) {
    const forward = (e.x - g.x) * fx + (e.z - g.z) * fz;
    actorBounds.center.set(e.x, e.floor + e.model.scale.x, e.z);
    actorBounds.radius = 1.75 * e.model.scale.x;
    e.hiddenBehind = !actorView.intersectsSphere(actorBounds);
    if (e.hiddenBehind) {
      e.model.visible = false;
      continue;
    }
    if (!lite && enemies.length <= 9) {
      e.reduce = false;
      continue;
    }
    const range = delta(e.x, e.z) / e.model.scale.x;
    e.reduce = range < 9;
    if (!e.reduce) continue;
    const centre = forward / Math.max(.01,range*e.model.scale.x);
    const threat = e.windup || e.call || e.tell || e.gather;
    e.priority = range - (threat ? 3 : 0) - (e.closeDetail ? .55 : 0) + (1-centre)*1.5 + (e.dead > 0.6 ? 4 : 0) + (forward < 0 ? 3 : 0);
    let i = closeActors.length;
    while (i > 0 && closeActors[i - 1].priority > e.priority) i--;
    if (i < budget) {
      closeActors.splice(i, 0, e);
      if (closeActors.length > budget) closeActors.pop();
    }
  }
  for (const e of closeActors) e.reduce = false;
  let casters = opt.quality === 2 ? 7 : 4;
  for (const e of enemies) {
    if (e.hiddenBehind) continue;
    e.closeDetail=!e.reduce;
    pose(e, t);
    e.model.children[0].castShadow =
      !!opt.quality &&
      torch.intensity > 0 &&
      e.model.visible &&
      e.dead < 1.2 &&
      delta(e.x, e.z) < 16 &&
      casters-- > 0;
    e.model.children[1].visible = false;
    if (!e.model.visible || e.dead > 1.94 || contactShadows.count >= 48) continue;
    const k = e.model.scale.x;
    footprint.position.set(e.x, e.floor + 0.039 * k, e.z);
    footprint.rotation.set(-PI / 2, e.yaw, 0, "YXZ");
    footprint.scale.set(2.22 * k, (1.65 + smooth01(e.dead * 2) * 1.12) * k, 1);
    footprint.updateMatrix();
    contactShadows.setMatrixAt(contactShadows.count++, footprint.matrix);
    // Close contact patches use the same batch as the broad body shadows.
    if(e.dead||e.sleep||e.leap>0||e.ascent||delta(e.x,e.z)>7*k)continue;
    const body=e.model.children[0], cs=Math.cos(e.yaw), sn=Math.sin(e.yaw);
    for(const leg of zombies[e.look][0].legs){
      const shoe=body.skeleton.bones[leg[2]].userData;
      if(shoe.air>.105 || contactShadows.count>=48)continue;
      const x=shoe.x*body.scale.x, z=shoe.z+.051;
      footprint.position.set(e.x+k*(cs*x+sn*z),e.floor+.042*k,e.z+k*(cs*z-sn*x));
      const pressure=k*(1-shoe.air*9);
      footprint.scale.set(.48*pressure,.75*pressure,1);
      footprint.updateMatrix();
      contactShadows.setMatrixAt(contactShadows.count++,footprint.matrix);
    }
  }
  contactShadows.visible = contactShadows.count > 0;
  if (contactShadows.count) contactShadows.instanceMatrix.needsUpdate = true;
}
// Let the stolen voice pull one hand up, then let the wrist fall behind the elbow.
function voiceGesture(e, t) {
  const dt = Math.max(0,Math.min(.25, t - (e.gestureTime ?? t)));
  e.gestureTime = t;
  const reach = e.call && !e.dead && !e.windup && !e.stagger;
  e.throat = Math.max(0, Math.min(1, (e.throat || 0) + dt * (reach ? 4 : -6)));
  return smooth01(e.throat);
}
function jawRest(t,phase,action){
  if(action>=1)return 0;
  const tension=Math.sin(phase*2.3+t*1.81);
  return (-.172+.04*tension+.018*Math.cos(phase*7.2))*(1-action);
}
function wristLag(draw,rake,through,stagger){
  return .24*draw-.31*rake+.34*through+.19*stagger;
}
function restlessLook(t,phase,idle) {
  if(!idle)return 0;
  const shift=Math.sin(t*1.34+phase*.95);
  return .34*idle*Math.tanh(shift*3.4)*Math.max(0,Math.cos(t*.82+phase*3));
}
function pose(e, t, viewer = g) {
  const root = e.model,
    model = root.children[0],
    b = model.skeleton.bones;
  const distance = delta(e.x, e.z, viewer),
    scale = root.scale.x;
  root.position.set(e.x, e.floor, e.z);
  root.rotation.y = e.yaw;
  root.visible = distance < 53 || e.type >= 3;
  if (!root.visible) return;
  const lite = opt.quality === 0,
    range = distance / scale;
  const lod =
    range > (lite ? 11 * autoResolution : 20) ? 2 : range > (lite ? 5.8 : 9) || e.reduce ? 1 : 0;
  const { geo, arms, legs, jaw, hairRoot, skullCut, chestCut, kneeCuts } = actorSurface(e, lod);
  model.geometry = geo;
  b[skullCut].scale.setScalar(e.skullCut ? 1 : 0.001);
  b[chestCut].scale.setScalar(e.chestCut ? 1 : 0.001);
  b[kneeCuts[0]].scale.setScalar(e.badLeg === -1 ? 1 : .001);
  b[kneeCuts[1]].scale.setScalar(e.badLeg === 1 ? 1 : .001);
  model.scale.x = 1 + 0.056 * Math.sin(e.phase * 5.1);
  model.scale.y = 1 + 0.022 * Math.sin(e.phase * 1.2);
  const fast = e.type === 1 || e.type === 4,
    heavy = e.type === 2 || e.type === 5;
  const dead = e.dead,
    fall = Math.max(smooth01(e.sleep || 0), smooth01((dead - 0.045) / (e.heavyHit ? 0.41 : 0.58))),
    alive = 1 - fall;
  const clock = dead || e.sleep === 1 ? e.deathClock : t;
  const braceDown = e.tell > 0 ? smooth01(1 - e.tell / (e.tellDuration || .62)) : 0;
  const leap = e.leap > 0 ? Math.sin((PI * e.leap) / 0.55) : 0;
  const stalk = e.terror === "pengintai" && !e.frozen;
  const listening = e.terror === "buta" && e.listening;
  const rooted = e.terror === "sarang";
  const a = e.stride + e.phase,
    s = Math.sin(a),
    walk = e.walk * alive;
  const twist = e.phase < 4 ? -1 : 1;
  const throat = e.terror === "peniru" ? voiceGesture(e,t)*alive : 0;
  const breath = Math.sin(clock * (fast ? 4.9 : 3.7) + e.phase);
  const tremor =
    Math.sin(clock * 11 + e.phase) * Math.pow(Math.max(0, Math.sin(clock * 2.4 + e.phase)), 6);
  const limp = fast ? 0 : (0.5 + 0.5 * twist * s) * walk;
  const hand = e.hand,
    interrupted = e.cutTime > 0 && !e.windup,
    release = interrupted ? smooth01(e.cutTime / .16) : 1,
    prepare = e.windup > 0 ? clamp(1 - e.windup / e.windTime, 0, 1) :
      interrupted ? e.cutPose : e.pound || 0;
  const recover = clamp(e.swing / 0.39, 0, 1);
  // Feet brace before the hips drive. The claw accelerates in the last third
  // of the warning and stays extended briefly across the damage frame.
  const peak = heavy ? 0.55 : fast ? 0.45 : 0.555;
  const draw = release * smooth01(prepare / peak) * (1 - smooth01((prepare - peak) / (1 - peak)));
  const rake = Math.max(release * smooth01((prepare - peak) / (1 - peak)), smooth01(recover * 1.38));
  const through = Math.sin(PI * smooth01(1 - recover));
  const surge = alive * ((fast ? 0.15 : heavy ? 0.093 : 0.126) * rake - 0.052 * draw + 0.034 * through);
  const list = twist * 0.043 * walk * (0.52 + 0.48 * Math.cos(a - 0.43));
  const stagger = e.flinch * (1 - e.flinch) * 4;
  const deflectTime = e.deflection ? t - e.deflection.at : 1;
  const rebound = deflectTime < .24
    ? smooth01(deflectTime / .09) * smooth01((.24 - deflectTime) / .15) * alive : 0;
  const idle = e.idleWeight || 0;
  const sway = idle * Math.sin(.93 * clock + e.phase);
  const search=restlessLook(clock,e.phase,idle*(1-walk)*(1-throat)*(1-Math.max(draw,rake)));
  const aim = (1 - idle) * smooth01((4.5 - range) / 3);
  const agony = e.flinch * (deflectTime < .065 ? smooth01(deflectTime / .065) : 1),
    flop = e.hitSide;
  const wind = e.local === 2 ? 2.1 : e.local === 1 ? 1.55 : e.type === 4 ? 1.65 : 1.17;
  const cast = e.warning > 0 ? clamp(1 - e.warning / wind, 0, 1) : 0;
  const casting = smooth01(cast * 2.3);
  const smash =
    e.type === 5 && !e.local
      ? smooth01((cast - 0.79) / 0.21) + (e.slam ? smooth01(e.slam / 0.49) : 0)
      : 0;
  const howl = e.type === 4 ? casting : 0,
    lift = e.type === 5 && !e.local ? casting * (1 - smash) : 0;
  const rush = e.charge > 0 ? smooth01(e.charge / 0.18) : 0;
  const gag = e.spitting > 0 ? Math.sin(PI * clamp(e.spitting / .48, 0, 1)) : 0;
  const inhale = e.gather > 0 ? smooth01(1 - e.gather / e.gatherDuration) :
    e.spitting > 0 ? smooth01((e.spitting - .31) / .17) : 0;
  const prime = e.fuse > 0 ? smooth01((1.08 - e.fuse) * 1.65) : 0;
  const injury = clamp(e.limp * 2, 0, 1);
  const badLeg = e.badLeg || twist;
  const buckle = (e.buckle > 0 ? Math.sin(PI * e.buckle / .51) : 0) * alive;
  const hobble = injury * (.5 + .5 * badLeg * s) * walk;
  const weight = walk * (.5 + .5 * Math.cos(2*a - (fast ? 1.49 : .31)));
  const drive = Math.cos(a - .14) * walk, sidestep = e.lateral || 0;
  const stance = fast ? (e.speed < 2.8 ? .396 : .275) : e.speed > 2.5 ? .404 : .524;
  // Each warning has a different outline even in silhouette. The attack
  // clock and the point where the hand reaches the player stay unchanged.
  const coil=e.type===0 ? draw : 0, crouch=e.type===1 ? draw : 0;
  const stretch=e.type===2 ? draw : 0;
  const hips =
    (fast ? 0.826 : 0.855) - .119*crouch + .156*stretch -
    0.19 * braceDown -
    (stalk ? 0.095 : 0) -
    (rooted ? 0.17 : 0) -
    (fast ? .054 : .051) * weight -
    0.023 * limp -
    .075 * injury - .08 * hobble - .126 * buckle -
    0.21 * smash -
    0.08 * prime -
    0.05 * gag -
    (heavy ? 0.106 : 0.062) * draw -
    0.059 * rake -
    0.049 * through -
    0.041 * stagger;
  let bend =
    (fast ? 0.323 : heavy ? 0.173 : 0.232) +
    0.31 * braceDown + .47*crouch + .115*coil +
    0.27 * leap +
    (stalk ? 0.18 : 0) +
    (rooted ? 0.29 : 0) +
    0.16 * clamp((e.burst || 0) * 3, 0, 1) +
    0.033 * breath +
    0.061 * limp +
    0.06 * walk * Math.sin(a * 2 - 0.5) +
    0.8 * smash +
    .4 * gag - .33 * inhale +
    0.28 * prime +
    (fast ? 0.22 : 0.16) * rake +
    0.17 * through -
    (heavy ? 0.27 : 0.155) * draw -
    0.29 * howl -
    0.23 * lift +
    0.27 * rush +
    .19 * injury + .225 * buckle + .073 * idle +
    0.28 * (e.type === 3 ? casting : 0) -
    agony * (e.headHit ? 0.27 : 0.43);
  const bank =
    list + .049 * sway - badLeg * (.106 * hobble + .17 * buckle) +
    0.058 * s * walk +
    0.057 * twist +
    0.051 * limp * twist +
    hand * (0.21 * draw - 0.18 * rake - .16*crouch - .22*coil - .17*stretch) +
    flop * 0.24 * agony;
  // Settle at the hips after shoulder contact. The remaining momentum folds the knees.
  const sink = Math.max(0, dead - 1.94) * 1.72;
  const bounce = Math.sin(PI * clamp((dead - (e.heavyHit ? 0.44 : 0.61)) / 0.15, 0, 1)) * 0.044;
  const back = e.fallDir;
  model.position.y = -sink + alive * leap * 0.184;
  model.rotation.set(0, 0, 0);
  b[0].position.set(
    -.036 * walk * s + .023 * sway - badLeg * (.046 * injury + .035 * buckle) +
      flop * 0.091 * fall +
      alive * (hand * (0.041 * draw - 0.043 * through) + 0.031 * flop * stagger),
    hips * alive + 0.158 * fall + bounce,
    -0.063 * agony + surge - .062*crouch -.037*coil,
  );
  b[0].rotation.set(
    -back * fall * 1.51,
    alive * (.13 * drive + hand * (0.076 * draw - 0.076 * rake)) + flop * 0.25 * fall,
    .037*walk*s + .07*fall*flop + (e.fallRoll||0)*Math.sin(PI*fall)*.48,
    "YXZ",
  );
  b[1].rotation.set(
    bend * alive + 0.105 * back * fall,
    (-.245 * drive + hand*(.15*coil-.18*crouch-.23*stretch) +
      hand * ((fast ? 0.22 : 0.37) * draw - (fast ? 0.18 : 0.31) * rake - 0.29 * through) +
      flop * 0.34 * agony) *
      alive,
    bank * alive + 0.16 * flop * fall,
  );
  b[1].scale.setScalar(
    e.fuse > 0
      ? 1.06 + 0.071 * Math.sin(t * 26)
      : rooted
        ? 1.05 + 0.048 * Math.sin(t * 4) + 0.089 * gag
        : 1,
  );
  const track = clamp(angleDiff(e.lookAtYaw ?? Math.atan2(viewer.x - e.x, viewer.z - e.z), e.yaw), -0.57, 0.57);
  const pitch = clamp(
    Math.atan2(1.675 * scale + e.floor - 1.56 - (viewer === g ? g.y : 0), Math.max(0.85, distance)),
    -0.38,
    0.68,
  );
  b[2].rotation.set(
    (-bend +
      pitch +
      0.056 * breath -
      0.16 * draw +
      0.16 * rake -
      0.14 * tremor -
      agony * (e.headHit ? 0.63 : 0.18) -
      .24 * howl - .29 * inhale) *
      alive +
      0.18 * back * fall,
    (track + search - hand*.5*coil +
      0.12 * twist * stagger +
      (listening ? 0.37 * Math.sin(t * 1.87) : 0) -
      hand * (0.28 * draw - 0.29 * rake) +
      .104 * drive -
      0.11 * hand * draw +
      0.13 * tremor +
      0.11 * breath) *
      alive +
      flop * 0.69 * fall,
    (-bank * 0.56 +
      search*.36 + (throat ? throat*(-.36+.065*Math.sin(3*t)) : listening ? .43 : e.frozen ? .33 : 0) +
      0.126 * twist +
      0.076 * Math.sin(clock * 2.6 + e.phase) +
      0.15 * tremor +
      0.24 * flop * agony) *
      alive,
  );
  const character = Math.sin(e.phase * 3.73);
  b[2].scale.set(1+.057*character,1-.032*character,1+.024*Math.cos(e.phase));
  b[hairRoot].rotation.set(
    alive *
      (0.061 * breath +
        0.19 * walk * Math.sin(2 * a - 0.43) -
        0.23 * draw +
        0.28 * through -
        0.31 * agony),
    0.13 * s * walk,
    alive * (0.071 * Math.cos(clock * 3.15 + e.phase) + hand * (0.27 * through - 0.14 * rake)),
  );
  b[jaw].rotation.set(
    -0.044 +
      (e.call ? borrowedJaw(e, t) : jawRest(clock,e.phase,Math.max(draw,rake,gag,howl,inhale,agony))*alive) +
      (stalk ? 0.084 : 0) +
      0.067 * breath +
      0.079 * aim +
      0.15 * draw +
      0.191 * rake +
      0.063 * through +
      .36 * gag + .42 * inhale +
      0.26 * prime +
      0.25 * howl +
      0.12 * agony +
      0.05 * tremor,
    0.025 * twist,
    0.043 * breath,
  );
  if (e.type === 3 || e.type === 4) {
    for (const base of [9, 19])
      for (let i = 0; i < 4; i++) {
        let side = base === 9 ? -1 : 1;
        b[base + i].rotation.set(
          0.16 * Math.sin(clock * 3 + i),
          side * (0.24 * Math.sin(clock * 4 + i) + rake * 0.67 + 0.31 * howl),
          side * (breath * 0.12 + casting * 0.37 - 0.57 * fall),
        );
      }
  }
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1,
      k = s * side;
    const [thigh, knee, foot] = legs[i],
      [arm, elbow, wrist] = arms[i];
    const phase = ((a / (2 * PI) + i * .5) % 1 + 1) % 1;
    const swing = clamp((phase - stance) / (1 - stance), 0, 1);
    const weak = side === badLeg ? injury : 0;
    const liftWave = Math.sin(PI * swing), clear = walk * (1 - .8 * weak);
    const toeLift = liftWave * (1 + .24 * Math.cos(PI*swing)) * clear *
      (fast ? .224 : heavy ? .098 : side === twist ? .072 : .139);
    const step = footArc(phase,stance,swing) * gaitLength(e,fast) * walk;
    const roll = liftWave * (.13 + (fast ? .81 : .42) * Math.cos(PI*swing)) * clear;
    const heel=b[foot].userData;
    heel.x=side*(.121+.021*heavy)+step*sidestep;
    heel.z=step*(e.forward??1)+.045*side*(1-walk)-.077*weak;
    heel.air=toeLift + .039*stretch;
    plantLeg(b[thigh],b[knee],b[foot],heel.x,.108+heel.air,heel.z,
      roll+.216*stretch, side*.117 + .28*sidestep*walk,fall,back);
    // Opposing arm counterbalances the swipe. The wrist trails the elbow on recovery.
    const striking = side === hand;
    const liftArm = (striking ? draw : draw * 0.19) + (heavy ? 0.28 * draw : 0);
    const brace = e.type === 1 ? 0.36 * rake : e.type === 3 ? 0.31 * casting : 0;
    const attack = striking ? rake : (fast ? 0.78 : heavy ? 0.47 : 0.21) * rake;
    const reach = (side === twist ? 0.9 : 0.56) * aim + 0.52 * leap;
    const pump = -side * Math.cos(a - .24) * walk;
    const pendulum = pump * (fast ? .72 : heavy ? .33 : .49) * (1 - .52*injury) * (1-.65*rake);
    const dangling = side === twist ? .22 * idle + .11 * sway : -.14 * idle;
    let upper =
      -bend -
      0.24 +
      pendulum + dangling - .32 * buckle -
      0.74 * reach -
      0.09 * breath * side -
      (fast ? 0.7 : 0.97) * liftArm -
      0.91 * attack -
      1.97 * lift -
      0.85 * smash -
      brace -
      0.43 * prime +
      .56 * gag + .36 * inhale -
      1.3 * howl;
    // Runners grab with both hands. Heavies chamber the arm above their
    // shoulder and drop it into the hit. Walkers swing across the chest.
    const reachAngle = (heavy ? -1.77 : fast ? -1.46 : -1.59) - bend;
    if (striking || fast) upper += (reachAngle - upper) * rake * (striking ? 0.94 : 0.76);
    upper +=
      through * (striking ? (heavy ? 0.94 : 0.42) : 0.24) - 0.34 * draw * Number(heavy) - 0.36 * agony;
    // Runners throw both elbows behind their hips. Walkers load one
    // shoulder sideways. A heavy raises both hands above its brow.
    upper += (.33-upper)*crouch;
    upper += ((striking?-1.15:-.48)-upper)*coil;
    upper += ((striking?-2.76:-2.32)-upper)*stretch;
    if (e.ascent) upper = -2.39 + 0.6 * k;
    if (listening) upper = side < 0 ? -1.49 : -0.58;
    if (rooted) upper = 0.42 + 0.13 * Math.cos(t * 4 + side);
    let abduction =
      side * (.065 + .36 * buckle + .15 * hobble + 0.055 * breath + 0.099 * reach + 0.73 * liftArm + 0.49 * howl + 0.26 * agony);
    let cross =
      side *
      (0.035 +
        0.18 * liftArm -
        0.11 * attack -
        (striking ? (fast ? 0.2 : heavy ? 0.29 : 0.63) * through : 0));
    if (!e.warning && !e.charge) abduction += side * (0.097 * draw - 0.11 * attack);
    abduction += (side*(striking?1.32:.22)-abduction)*coil;
    abduction += (side*.49-abduction)*crouch;
    abduction += (side*.31-abduction)*stretch;
    cross -= side*(.34*coil+.26*stretch);
    b[arm].rotation.set(
      upper * alive + 0.22 * back * fall,
      cross * alive,
      abduction * alive + side * (0.52 + 0.27 * flop * side) * fall,
      "YXZ",
    );
    // Retract the off-hand and roll the shoulder back before following through.
    if (!striking) b[arm].rotation.x += 0.37 * through * alive;
    b[arm].rotation.z += side * (0.18 * braceDown + 0.13 * leap + 0.18 * through) * alive;
    b[elbow].rotation.set(
      (-((fast ? 0.92 : 0.46) + 0.18 * side * breath) * (1 - 0.67 * aim) -
        0.46 * liftArm +
        0.12 * attack + pump*(fast?.29:.12) + .29*stretch + .16*crouch) *
        alive -
        0.27 * fall,
      0,
      -side * 0.11,
    );
    b[wrist].rotation.set(
      0.35 - .19*walk*side*Math.cos(a-.64) - 0.18 * breath - 0.46 * attack + 0.28 * through + 0.18 * liftArm - 0.18 * stagger,
      0.19 * k * walk + side * (0.72 + 0.6 * aim + 0.49 * draw + 0.89 * attack - 0.28 * through),
      side * (0.07 + 0.15 * attack) + 0.24 * flop * agony,
    );
    if (striking && !e.call) {
      const lag=wristLag(draw,rake,through,stagger)*alive;
      b[wrist].rotation.x+=lag;
      b[wrist].rotation.z+=side*lag*.62;
      b[elbow].rotation.y-=side*.17*through*alive;
      // A stopped strike rolls the wrist out and folds the elbow instead
      // of tracing the full unopposed swipe across the player's body.
      b[arm].rotation.z += side * .31 * rebound;
      b[elbow].rotation.x -= .52 * rebound;
      b[wrist].rotation.z += side * .44 * rebound;
    }
    if (throat && side === hand) {
      const armPose = b[arm].rotation, fore = b[elbow].rotation, palm = b[wrist].rotation;
      armPose.x += (-.72 - bend - armPose.x)*throat;
      armPose.y += (-side*.62 - armPose.y)*throat;
      armPose.z += (side*.24 - armPose.z)*throat;
      fore.x += (-2.45 + .047*breath - fore.x)*throat;
      fore.z += (-side*.48 - fore.z)*throat;
      palm.x += (.52 - palm.x)*throat;
      palm.y += (-side*.7 - palm.y)*throat;
    }
  }
  streetPose(e,b,arms,legs,lod,clock,alive);
}

// Street clothes use one shared vertex-coloured mesh on a single moving bone.
// The attachment is owned by a pooled rig, never by its previous occupant.
const uniforms=[];
function streetUniform(role){
  if(uniforms[role])return uniforms[role];
  const p=new T.Group(), soot=0x23262b, ash=0xb5afa1, gold=0xb68c43;
  if(role===0||role===3){
    const fabric=role?0x454637:0x21283b;
    cyl(p,fabric,0,.319,.009,.298,.095,.299);
    ball(p,fabric,0,.365,0,.313,.092,.298);
    cyl(p,soot,0,.288,.009,.304,.034,.306);
    ball(p,soot,0,.275,.155,.253,.029,.203).rotation.x=.14;
    ball(p,gold,.012,.32,.159,.046,.061,.014);
    box(p,ash,.012,.321,.17,.036,.008,.004);
    if(role){
      box(p,soot,-.159,.21,0,.031,.106,.057);
      box(p,soot,-.163,.154,.092,.012,.012,.18);
      ball(p,0x141616,-.161,.154,.181,.024,.028,.048);
    }
  }else if(role===1){
    ball(p,0x257553,0,.293,-.012,.348,.269,.361);
    ball(p,0x293334,0,.26,.157,.323,.029,.189).rotation.x=.17;
    for(const s of [-1,1]){
      ball(p,0x285d42,s*.144,.192,-.024,.061,.223,.21);
      box(p,0xbcc379,s*.166,.255,.003,.012,.022,.147).rotation.x=-.21;
      cyl(p,soot,s*.172,.19,.053,.032,.016,.032).rotation.z=PI/2;
      box(p,soot,s*.119,.1,.015,.021,.184,.024).rotation.x=.43;
    }
  }else if(role===4){
    // Torn surgical mask, loose strap hanging under the right ear.
    ball(p,0x78978b,0,.116,.121,.204,.123,.089).rotation.z=-.21;
    for(let i=0;i<3;i++)box(p,0xa9c1ae,0,.095+i*.022,.164,.145,.005,.005).rotation.z=-.21;
    for(const s of [-1,1])box(p,ash,s*.103,.137,.065,.011,.009,.148).rotation.x=.44;
    box(p,0x592622,.044,.086,.161,.037,.039,.011).rotation.z=-.32;
    box(p,ash,.123,.064,.009,.009,.151,.009).rotation.x=-.22;
  }else{
    const rail=role===5;
    for(const s of [-1,1]){
      const x=s*(rail?.121:.039);
      box(p,rail?0xad592a:0x3b4a66,x,.3,.147,rail?.066:.018,.336,.017).rotation.z=s*(rail?.089:-.23);
      if(rail)for(const y of [.265,.295])box(p,0xced277,x,y,.159,.062,.016,.009);
    }
    if(!rail)box(p,0x422537,-.023,.174,.169,.046,.288,.024).rotation.z=-.139;
    const tag=group(p,rail?.082:.035,rail?.19:.119,.189);
    tag.rotation.z=rail?-.12:.31;
    box(tag,ash,0,0,0,.081,.119,.009);
    box(tag,rail?0x894110:0x354865,0,.047,.006,.077,.019,.005);
    box(tag,0x55423c,-.012,.009,.006,.032,.043,.006);
    for(let i=0;i<3;i++)box(tag,soot,0,-.021-i*.009,.006,.057,.003,.004);
  }
  batch(p);
  return uniforms[role]=p;
}
function streetPose(e,b,arms,legs,lod,t,alive){
  const skin=e.model.userData;
  const role=e.look<2&&!e.terror?Math.floor(e.phase):-1;
  const outfit=role>=0&&role<6&&lod<2;
  if(outfit&&skin.job!==role){
    if(skin.trim)skin.trim.removeFromParent();
    skin.job=role;
    skin.trim=streetUniform(role).clone();
    b[role===2||role===5?1:2].add(skin.trim);
  }
  if(skin.trim)skin.trim.visible=outfit;
  if(!alive)return;
  const rise=smooth01(e.lowPose||0)*alive;
  const beg=e.beg, crawl=e.tableau==="crawl", lowLoop=Math.sin(t*(crawl?5.1:3.27)+e.phase);
  const tremor=Math.sin(8*t+e.phase);
  const lean=alive*(e.wallHit||0)/.57,reach=alive*(e.reachThrough||0)/.58;
  if(rise){
    b[0].position.y+=rise*((crawl?.242:beg?.474:.385)-b[0].position.y);
    b[0].position.z-=rise*(crawl?.47:.225);
    b[1].rotation.x+=rise*((crawl?1.403:beg?.49:1.205+.144*lowLoop)-b[1].rotation.x);
    b[2].rotation.x+=rise*((crawl?-.87:beg?-.43:.39+.15*tremor)-b[2].rotation.x);
    b[2].rotation.z-=rise*(beg?.31:.09)*lowLoop;
    b[1].rotation.y+=rise*(crawl?.18:.048)*lowLoop;
  }
  if(lean){
    b[1].rotation.x-=.38*lean;
    b[2].rotation.x+=lean*.51;
    b[0].position.y-=.14*Math.sin(PI*lean);
  }
  for(let i=0;i<2;i++){
    const sign=i?1:-1, upper=b[arms[i][0]].rotation, elbow=b[arms[i][1]].rotation;
    if(e.badArm===sign){
      upper.x+=alive*.85*(-.04+.13*tremor-upper.x);
      upper.z+=alive*.85*(.24*sign-upper.z);
      elbow.x+=alive*.84*(-.21-elbow.x);
    }
    if(reach&&e.hand===sign){
      upper.x+=reach*(-1.51-upper.x);
      elbow.x+=reach*(-.27-elbow.x);
      b[1].rotation.z-=sign*.23*reach;
    }
    if(lean)upper.z+=sign*.92*lean;
    if(!rise)continue;
    const swing=lowLoop*sign;
    upper.x+=rise*((crawl?-1.94+.21*swing:beg?(i?-1.48+.17*lowLoop:-.28):-.91+.13*swing)-upper.x);
    upper.z+=rise*(sign*(crawl?.45:.29)-upper.z);
    elbow.x+=rise*((crawl?-1.22-.18*swing:beg?(i?-.62:-2.01):-.93)-elbow.x);
    const thigh=b[legs[i][0]].rotation, knee=b[legs[i][1]].rotation;
    thigh.x+=rise*((crawl?1.29+.13*swing:i?-1.84:-.64)-thigh.x);
    thigh.z+=rise*(sign*.23-thigh.z);
    knee.x+=rise*((crawl?.35:i?2.06:2.45)-knee.x);
  }
}
