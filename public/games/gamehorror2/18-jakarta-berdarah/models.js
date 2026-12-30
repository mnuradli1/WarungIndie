"use strict";
let weaponScene, weaponCamera, gun, muzzle, knife, beacon, chopper, rotor;
const zombies = [],
  guns = [],
  flares = [];
// A milled cross-section, shared by the receiver, slide, folded sight and dovetails.
const machinedBlank = new T.ExtrudeGeometry(new T.Shape([
  [-.5, -.35], [-.5, .26], [-.36, .5], [.36, .5], [.5, .26],
  [.5, -.35], [.38, -.5], [-.38, -.5],
].map(([x,y]) => new T.Vector2(x,y))), { depth: 1, bevelEnabled: false }).translate(0,0,-.5);
function machined(p, c, x, y, z, w, h, d) {
  return mesh(p, machinedBlank, c, x, y, z, w, h, d);
}

// Project each flat surface along its own plane, once at build time. Curves use
// one continuous diagonal projection so a wrapped grip has no changing UV seams.
function dressMetal(root) {
  for (const part of root.children) {
    if (part.material !== litBatch) continue;
    const geo = part.geometry, a = geo.attributes.position, n = geo.attributes.normal;
    const uv = new Float32Array(a.count * 2), index = geo.index.array;
    const plane = new Uint8Array(a.count);
    for (let k=0; k<index.length; k+=3) {
      const i=index[k], j=index[k+1], l=index[k+2];
      const x=n.getX(i), y=n.getY(i), z=n.getZ(i);
      if (Math.abs(x-n.getX(j))+Math.abs(y-n.getY(j))+Math.abs(z-n.getZ(j))+
          Math.abs(x-n.getX(l))+Math.abs(y-n.getY(l))+Math.abs(z-n.getZ(l))>.0001) continue;
      plane[i]=plane[j]=plane[l]=Math.abs(x)>.7?1:Math.abs(y)>.7?2:3;
    }
    for(let i=0; i<a.count; i++) {
      const x=a.getX(i), y=a.getY(i), z=a.getZ(i);
      const u=plane[i] ? (plane[i]===1?z:x) : (x-z)*.71;
      const v=plane[i] ? (plane[i]===2?z:y) : .81*y-.41*(x+z);
      uv[2*i]=u*3.74+v*.54;
      uv[2*i+1]=v*3.74-u*.54;
    }
    geo.setAttribute("uv",new T.BufferAttribute(uv,2));
    part.material=weaponMetal;
  }
}

// Rear folding sight. Creases around the hinge and the paint on the winding
// drum survive reduction to a small mobile viewport.
function rearDrum(p, pump) {
  const mount = group(p,0,.137,-.116);
  machined(mount,0x212628,0,0,0,.118,.021,.124);
  machined(mount,0x0b1013,0,.011,.004,.085,.018,.085);
  for (let s of [-1,1]) {
    machined(mount,0x434b4d,s*.042,.014,-.009,.018,.028,.119);
    box(mount,0x949387,s*.041,.028,-.022,.003,.001,.068);
    cyl(mount,0x12181b,s*.058,.019,.029,.038,.027,.038).rotation.z=PI/2;
    cyl(mount,0x686d6a,s*.072,.019,.029,.026,.003,.026).rotation.z=PI/2;
    box(mount,0x0f1313,s*.074,.019,.029,.002,.006,.022).rotation.x=.54;
  }
  const roller=group(mount,0,.018,.027);
  mesh(roller,new T.CylinderGeometry(.022,.022,.071,16),0x323a3d,0,0,0).rotation.z=PI/2;
  for(let i=-4;i<=4;i++){
    const t=i*.35;
    box(roller,0x111618,0,.022*Math.cos(t),.022*Math.sin(t),.069,.003,.003).rotation.x=t;
  }
  for(let x of [-.031,.031])
    cyl(roller,0x7f8989,x,0,0,.047,.003,.047).rotation.z=PI/2;
  // An armourer's two dabs of witness paint on the roller and its cradle.
  box(mount,pump?0xb43d24:0xc69852,-.015,.037,.039,.006,.004,.014).rotation.x=.57;
  box(mount,0xc69852,-.015,.012,.057,.006,.011,.002);
  for(let i=-2;i<=2;i++)
    box(mount,i?0x898d82:0xe8e2ca,i*.01,.021,-.013,.002,.003,i?.01:.019);
}

// An elliptical finger follows the curve of the handle. The section normals
// turn with the wrist so the glove stays closed around the grip.
function curledFinger(p,y,size,color){
 const path=[[-.003,-.045,.006],[-.016,-.046,.017],[-.04,-.037,.021],[-.055,-.017,.02],
   [-.056,.013,.021],[-.042,.04,.024],[-.023,.052,.021],[.008,.057,.023],[.033,.054,.022],[.06,.032,.026],[.071,.012,.024]];
 const n=mobile?6:8,verts=[],idx=[];
 for(let i=0;i<path.length;i++){
   const [x,z,r]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   for(let j=0;j<n;j++){
     const phi=j*2*PI/n,dr=Math.sin(phi)*r*size;
     verts.push(x-Math.sin(angle)*dr,y+Math.cos(phi)*size*r-.11*x,z+Math.cos(angle)*dr);
     if(i){
       const q=(i-1)*n+j,l=(i-1)*n+(j+1)%n;
       idx.push(q,l,l+n,q,l+n,q+n);
     }
   }
 }
 const geo=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(verts,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 mesh(p,geo,color,0,0,0);
}
function supportGrip(p) {
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 5; k++)
      box(
        p,
        0x181d20,
        -0.128 + j * 0.012,
        -0.05 - j * 0.029,
        -0.516 - k * 0.042,
        0.036,
        0.026,
        0.029,
      ).rotation.z = 0.26;
  cyl(p, 0x262723, -0.139, -0.131, -0.481, 0.182, 0.066, 0.162).rotation.x = 0.9;
  mesh(p,simpleRound, 0x24211c, -0.076, -0.084, -0.571, 0.175, 0.195, 0.223);
  for (let i = 0; i < 4; i++)
    mesh(p,simpleRound, 0x443b31, -0.089, -0.023, -0.517 - 0.043 * i, 0.074, 0.14, 0.056);
  // Folded, double-layer thumb and split knuckle protection on the support hand.
  const thumb=group(p,-.129,-.037,-.49);
  thumb.rotation.set(-.76,.186,-.172);
  gloveLoft(thumb,0x544236,[[-.046,.032,.034,.014],[0,.042,.036,.007],[.052,.037,.036],[.099,.032,.035,-.011],[.151,.023,.03,-.023]],9);
  gloveLoft(thumb,0x222320,[[.086,.037,.038,-.007],[.107,.036,.037,-.01],[.142,.031,.032,-.018],[.163,.022,.024,-.024],[.175,.004,.003,-.026]],9);
  for(let k=0;k<3;k++)mesh(thumb,simpleRound,0x28241e,-.026,.062+k*.021,.005,.019,.016,.046);
  for(let k=0;k<4;k++){
    const z=-.523-.042*k;
    mesh(p,simpleRound,0x25231e,-.127,-.046,z,.067,.067,.041);
    box(p,0x987556,-.159,-.042,z,.004,.004,.023).rotation.z=-.4;
  }
  const wrist=group(p,-.175,-.18,-.472);
  wrist.rotation.set(.68,-.72,0);
  for(let j=0;j<3;j++) {
    const fold=mesh(wrist,simpleRound,j%2?0x343d37:0x425049,0,0,.092+j*.038,.24,.228,.083);
    fold.rotation.y=(j%2?-.2:.24);
  }
  for(const [z,w,col] of [[-.035,.178,0x1d2224],[0,.193,0x494a3e],[.029,.204,0x242927],[.042,.21,0x393e37]])
    cyl(wrist,col,0,0,z,w,.035,w).rotation.x=PI/2;
  box(wrist,0x292d29,0,.091,.012,.092,.022,.056);
  box(wrist,0x84806d,0,.105,.006,.072,.011,.044);
  box(wrist,0x353630,0,.11,.006,.066,.006,.041);
  for(let j=0;j<2;j++)for(const s of [-1,1]){
    box(wrist,0x998467,s*.041,.101,j*.018,.003,.003,.01);
    box(wrist,0x202420,s*.051,.083,j*.019,.014,.013,.015);
  }
  // Frayed red and white fabric patch sewn to the cuff.
  for(let side of [-1,1]) {
    box(wrist,side===1?0xd7cab0:0x982b22,.001,.114,.007+side*.01,.064,.004,.02);
    for(let j=0;j<4;j++)box(wrist,0xaa9476,-.023+j*.015,.117,.007+side*.017,.009,.002,.002);
  }
  let sleeve = ball(p, 0x343f38, -0.25, -0.275, -0.379, 0.217, 0.232, 0.66);
  sleeve.rotation.set(0.68, -0.72, 0);
}

function makeGun(type) {
  let p = group(gun),
    rifle = type !== 1 && type !== 2,
    pump = type === 1;
  const steel = 0x374148,
    black = 0x15191e,
    metal = 0x657079,
    olive = 0x544c39;
  let len = [0.88, 1.02, 0.54, 0.78, 1.27, 0.96][type];
  // Chamfered receiver catches glancing light without another material.
  const profile = new T.Shape(
    [
      [-0.072, -0.072],
      [-0.072, 0.042],
      [-0.047, 0.087],
      [0.047, 0.087],
      [0.072, 0.042],
      [0.072, -0.072],
      [0.056, -0.084],
      [-0.056, -0.084],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  mesh(
    p,
    new T.ExtrudeGeometry(profile, {
      depth: 0.483,
      bevelSegments: 1,
      bevelThickness: 0.004,
      bevelSize: 0.003,
    }),
    black,
    0,
    0,
    -0.504,
  );
  machined(p, steel, 0, .055, -.285, .140, .083, .486);
  for (const side of [-1, 1]) {
    box(p, 0x212929, side * 0.072, 0.005, -0.22, 0.009, 0.068, 0.31);
    box(p, 0x788684, side * 0.071, 0.079, -0.285, 0.006, 0.006, 0.422);
    for (let i = 0; i < 3; i++) {
      cyl(p, 0x768280, side * 0.078, 0.019, -0.1 - i * 0.11, 0.017, 0.006, 0.017).rotation.z = PI / 2;
      cyl(p, black, side * 0.082, 0.019, -0.1 - i * 0.11, 0.008, 0.002, 0.008).rotation.z = PI / 2;
    }
  }
  // Bolt channel with a bronze extractor, worn lip and separate selector.
  machined(p,0x0b0f11,-.079,-.002,-.292,.008,.043,.151);
  box(p,0x516169,-.084,.002,-.304,.004,.026,.109);
  box(p,0xb68044,-.086,-.005,-.251,.003,.008,.049);
  for (const s of [-1,1]) {
    machined(p,0x505d60,s*.071,.053,-.269,.01,.016,.427);
    for (let j=0;j<7;j++)
      box(p,0x111718,s*.077,.025,-.064-j*.016,.006,.044,.007).rotation.x=-.26;
  }
  if (type===5) {
    // Ladder sight with a thin case-coloured edge and three range marks.
    machined(p,black,0,.105,-.278,.11,.038,.13);
    for (let s of [-1,1]) {
      machined(p,0x414a44,s*.044,.158,-.289,.013,.138,.021);
      for(let k=0;k<3;k++) box(p,0xe0bf74,s*.044,.149+k*.024,-.278,.01,.004,.003);
    }
    machined(p,black,0,.217,-.289,.091,.02,.02);
    machined(p,0x717969,0,.165,-.287,.081,.003,.007);
    cyl(p, 0x3e4535, 0, -0.097, -0.48, 0.345, 0.37, 0.345).rotation.x = PI / 2;
    for (let i = 0; i < 8; i++) {
      let a = (i * PI) / 4;
      cyl(
        p,
        0x1b2422,
        0.119 * Math.cos(a),
        -0.097 + 0.119 * Math.sin(a),
        -0.48,
        0.085,
        0.39,
        0.085,
      ).rotation.x = PI / 2;
    }
    cyl(p, 0x4b5144, 0, 0.038, -0.784, 0.148, 0.52, 0.148).rotation.x = PI / 2;
    for (let i = 0; i < 3; i++)
      cyl(p, 0xcc9434, 0, 0.038, -0.87 + i * 0.04, 0.162, 0.018, 0.162).rotation.x = PI / 2;
  } else if (type === 3) {
    cyl(p, black, 0, 0.021, -0.685, 0.074, 0.45, 0.074).rotation.x = PI / 2;
    for (let i = 0; i < 7; i++) box(p, 0x284646, 0, 0.021, -0.49 - i * 0.021, 0.12, 0.116, 0.011);
    box(p, 0x1b2425, 0, -0.189, -0.36, 0.077, 0.36, 0.102).rotation.x = -0.14;
    machined(p,0x444e4c,0,.093,-.32,.117,.027,.37);
    for(let i=0;i<7;i++) machined(p,0x191f23,0,.105,-.111-i*.018,.103,.011,.009);
    machined(p,0x1d2222,0,.118,-.26,.154,.032,.08);
    for(let s of [-1,1])box(p,0xe7dfa2,s*.058,.155,-.219,.01,.023,.003);
    for (let s of [-1, 1]) box(p, metal, s * 0.062, 0.144, -0.26, 0.026, 0.068, 0.079);
    box(p, "!#4cffcf", 0, 0.152, -0.53, 0.014, 0.029, 0.027);
  } else if (rifle || pump) {
    box(p, black, 0, -0.115, -0.31, 0.11, 0.23, 0.15).rotation.x = 0.16;
    box(p, pump ? 0x784533 : olive, 0, 0, -0.603, 0.128, 0.138, 0.244);
    for (let i = 0; i < 9; i++) box(p, black, 0, 0.004, -0.5 - i * 0.026, 0.138, 0.144, 0.012);
    cyl(p, steel, 0, 0.042, -0.738, 0.061, (len - 0.55) * 1.31, 0.061).rotation.x = PI / 2;
    cyl(p, black, 0, 0.042, -len, 0.09, 0.152, 0.09).rotation.x = PI / 2;
    if (pump) cyl(p, steel, 0, -0.041, -0.783, 0.061, 0.3, 0.061).rotation.x = PI / 2;
    machined(p,0x1a2227,0,.066,-.35,.116,.112,.63);
    machined(p,0x0b1015,0,.122,-.36,.079,.017,.588);
    for (let i=0;i<18;i++) {
      const z=-.149-.028*i;
      if(i>8 && i<13) continue;
      machined(p,0x394246,0,.13,z,.1,.015,.016);
      box(p,i%3?0x737e7f:0x555d5c,-.04,.1375,z,.005,.001,.012);
    }
    if(type!==4)rearDrum(p,pump);
    if (type === 4) {
      for (let s of [-1, 1]) box(p, steel, 0, 0.159, -0.36 + s * 0.17, 0.09, 0.073, 0.06);
      cyl(p, 0x161f24, 0, 0.224, -0.379, 0.163, 0.578, 0.163).rotation.x = PI / 2;
      for (let i = 0; i < 5; i++)
        cyl(p, 0x393d37, 0, 0.224, -0.096 - i * 0.022, 0.184, 0.012, 0.184).rotation.x = PI / 2;
      cyl(p, 0x0c181e, 0, 0.224, -0.085, 0.15, 0.011, 0.15).rotation.x = PI / 2;
      mesh(p,new T.TorusGeometry(.076,.006,4,24),0x454b4d,0,.224,-.079);
      for(let k=0;k<9;k++){
        const a=k*.29-1.16;
        box(p,k===4?0xedac53:0xada697,.086*Math.sin(a),.224+.086*Math.cos(a),-.088,.003,.01,.005).rotation.z=-a;
      }
      cyl(p, metal, 0, 0.308, -0.36, 0.077, 0.072, 0.077);
      for (let i = 0; i < 6; i++)
        cyl(p, black, 0, 0.042, -1.14 - i * 0.03, 0.084, 0.019, 0.084).rotation.x = PI / 2;
    } else {
      // Recessed sight mount, rear fasteners and worn steel on exposed rail edges.
      for(let side of [-1,1]){
       box(p,0x8a9891,.049*side,.134,-.253,.002,.005,.36);
       box(p,0x677373,.039*side,.104,-.043,.022,.032,.013);
       cyl(p,0x21272a,.039*side,.104,-.034,.015,.009,.015).rotation.x=PI/2;
       box(p,0x121816,.039*side,.104,-.027,.012,.002,.002).rotation.z=side*.49;
       box(p,0x303a3d,.056*side,.105,-.245,.007,.038,.177);
       for(let i=0;i<6;i++)box(p,0x131817,.06*side,.104,-.195-i*.019,.004,.025,.006).rotation.x=.24;
      }
      // Anodized optic housing, recessed front lip, elevation turret and ridged dial.
      const collar = new T.CylinderGeometry(.058,.059,.057,20,1,true);
      mesh(p,collar,0x20272b,0,.194,-.478).rotation.x=PI/2;
      mesh(p,new T.TorusGeometry(.055,.0055,4,20),0x414545,0,.194,-.506);
      cyl(p,0x212529,0,.253,-.471,.052,.014,.052);
      cyl(p,0x576061,0,.261,-.471,.044,.002,.044);
      for(let k=-3;k<=3;k++){
        const a=k*.44;
        box(p,k===0?0xd4b986:0x434849,.025*Math.sin(a),.253,-.471+.025*Math.cos(a),.004,.009,.005).rotation.y=a;
      }
      const ring = new T.TorusGeometry(0.052, 0.009, mobile ? 4 : 6, 20);
      mesh(p, ring, 0x222b31, 0, 0.194, -0.45);
      mesh(p, ring, 0x4a5152, 0, 0.194, -0.443, 0.96, 0.96, 0.6);
      box(p, black, 0, 0.141, -0.45, 0.112, 0.03, 0.076);
      for (let s of [-1, 1]) {
        cyl(p, 0x293031, s * 0.062, 0.174, -0.45, 0.041, 0.028, 0.041).rotation.z = PI / 2;
        box(p, 0x1f2222, s * 0.045, 0.156, -0.45, 0.019, 0.064, 0.044).rotation.z = -0.26 * s;
        box(p, "!#8ed8b1", s * 0.046, 0.179, -0.425, 0.006, 0.006, 0.004);
      }
      box(p, black, 0, 0.143, -0.747, 0.013, 0.079, 0.031);
      box(p, "!#ff754c", 0, 0.184, -0.729, 0.007, 0.013, 0.009);
    }
  } else {
    machined(p,0x171c20,0,.095,-.272,.095,.012,.443);
    machined(p,0x0c1012,0,.102,-.335,.082,.005,.101);
    machined(p,0x687274,.014,.105,-.337,.045,.006,.086);
    for(let k=0;k<3;k++)
      box(p,0x14232b,0,.103,-.185-k*.021,.074,.004,.008);
    box(p, black, 0, 0.114, -0.44, 0.03, 0.05, 0.04);
    box(p, "!#89ffc2", 0, 0.14, -0.419, 0.012, 0.012, 0.009);
    for (let s of [-1,1]){
      machined(p,0x212626,.041*s,.115,-.12,.036,.04,.04);
      cyl(p,"!#cff4cd",.041*s,.123,-.098,.009,.004,.009).rotation.x=PI/2;
    }
  }
  box(p, black, 0, -0.166, -0.118, 0.105, 0.29, 0.15).rotation.x = 0.27;
  const gloveStart=p.children.length;
  mesh(p,simpleRound, 0x302922, 0.032, -0.18, -0.096, 0.212, 0.195, 0.25);
  for(let i=0;i<3;i++) {
    const y=-.116-.042*i;
    mesh(p,simpleRound,0x4c4033,-.025,y,-.20,.125,.054,.069).rotation.z=-.18;
    mesh(p,simpleRound,0x302b23,-.064,y,-.159,.05,.05,.114);
  }
  mesh(p,ballG,0x473932,-.064,-.102,-.111,.062,.124,.164).rotation.x=-.41;
  mesh(p,simpleRound, 0x292e2f, 0.118, -0.28, 0.022, 0.254, 0.266, 0.49).rotation.x = 0.63;
  const glove=p.children.splice(gloveStart);
  box(p, 0x16181b, 0, 0.005, -0.013, 0.125, 0.111, 0.032);
  for (let s of [-1, 1]) box(p, metal, s * 0.04, 0.025, 0.006, 0.008, 0.008, 0.009);
  for (let i = 0; i < 4; i++) {
    let x = (i % 2 ? 1 : -1) * 0.047,
      y = i < 2 ? 0.06 : -0.031;
    cyl(p, metal, x, y, 0.004, 0.016, 0.01, 0.016).rotation.x = PI / 2;
    box(p, black, x, y, 0.011, 0.011, 0.003, 0.003).rotation.z = 0.62;
  }
  box(p, 0x111517, 0, 0.026, 0.013, 0.053, 0.026, 0.009);
  for (let i = 0; i < 5; i++) box(p, 0x9a936c, i * 0.008 - 0.016, 0.027, 0.018, 0.004, 0.012, 0.002);
  if(rifle && type!==5){
    for(let i=0;i<8;i++){
      box(p,0x95a3a6,-.037+i*.0105,.092,-.033,.006,.006,.007);
    }
    cyl(p,0x20282e,-.079,.023,-.14,.044,.038,.044).rotation.z=PI/2;
    cyl(p,0x879396,-.10,.023,-.14,.029,.004,.029).rotation.z=PI/2;
    box(p,0x25282a,-.104,.023,-.14,.006,.006,.022).rotation.x=.8;
    box(p,0xd4b579,-.089,-.004,-.115,.006,.008,.011);
  }
  // Pack the supporting hand last so the magazine animation can take its
  // place without drawing two left hands, or spending another draw each frame.
  let benchCount=0;
  p.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)benchCount+=o.geometry.index?.count??o.geometry.attributes.position.count});
  p.userData.benchCut=benchCount;
  p.children.push(...glove);
  let handIndices=0;
  if(type===0 || type===1 || type===4) {
    const hand=group(p);
    supportGrip(hand);
    hand.traverse(o=>{
      if(o.isMesh) handIndices+=o.geometry.index?.count ?? o.geometry.attributes.position.count;
    });
  }
  batch(p);
  dressMetal(p);
  if(handIndices) {
    const geometry=p.children.find(part=>part.material===weaponMetal).geometry;
    p.userData.support={geometry,cut:geometry.index.count-handIndices};
  }
  if ([0,1,4].includes(type)) {
    // Real transparent glass in the optic. Keep the bore and aiming point clear.
    if (!opticLens) {
      const optic = texture(96,96,(c)=>{
        const grad=c.createRadialGradient(45,56,9,48,48,49);
        grad.addColorStop(0,"#4fb1b312");grad.addColorStop(.62,"#44778439");
        grad.addColorStop(.88,"#56b8b990");grad.addColorStop(1,"#172e38ec");
        c.fillStyle=grad;c.fillRect(0,0,96,96);
        c.strokeStyle="#d8ebe26a";c.lineWidth=2;
        c.beginPath();c.arc(48,48,42,3.35,4.87);c.stroke();
        c.beginPath();c.arc(49,48,37,.4,1.04);c.stroke();
        c.fillStyle="#bff6f532";
        c.beginPath();c.moveTo(0,44);c.lineTo(67,0);c.lineTo(82,0);c.lineTo(0,51);c.fill();
        for (let i=0;i<16;i++){
          const x=(29*i+7)%96,y=(23*i+14)%96;
          if (Math.hypot(x-48,y-48)<28)continue;
          c.fillStyle="#0718166f";c.beginPath();c.arc(x,y,1.9,0,PI*2);c.fill();
          c.fillStyle="#e5eee4a0";c.fillRect(x-1,y+.25,1.9,1);
        }
      });
      opticLens = new T.MeshBasicMaterial({map:optic,transparent:true,depthWrite:false});
    }
    if(type===4) mesh(p,new T.CircleGeometry(.07,24),opticLens,0,.224,-.078);
    else mesh(p,new T.CircleGeometry(.043,24),opticLens,0,.194,-.451);
  }
  guns.push(p);
  let f = sprite(gun, glowMap, 0, 0.045, -len - 0.115, 0.86, 0.86, 0xffae3a);
  f.visible = false;
  flares.push(f);
}
// Beveled silhouettes are built once and baked into a single textured draw per weapon.
function makeBlade(i) {
  const m = group(knife),
    steel = 0x7d8992,
    edge = 0xe2eded,
    brass = 0xb0834a;
  function forge(points, depth, color, z = 0) {
    let shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    let geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.004,
      bevelSize: 0.002,
      bevelSegments: 1,
    });
    mesh(m, geo, color, 0, 0, z - depth / 2);
  }
  if (i >= 3) {
    const staff = i === 6,
      crow = i === 5;
    cyl(
      m,
      staff ? 0xa48a48 : crow ? 0x922e1c : 0x563226,
      0,
      staff ? 0.07 : -0.122,
      0,
      0.063,
      staff ? 1.43 : 0.336,
      0.069,
    );
    if (i === 3) {
      forge(
        [
          [-0.037, 0],
          [-0.082, 0.33],
          [-0.07, 0.496],
          [0.076, 0.566],
          [0.032, 0.054],
        ],
        0.037,
        steel,
      );
      forge(
        [
          [-0.037, 0.016],
          [-0.082, 0.33],
          [-0.07, 0.496],
          [0.076, 0.566],
          [-0.048, 0.488],
          [-0.055, 0.33],
        ],
        0.041,
        edge,
      );
    } else if (i === 4) {
      const crescent = [];
      for (let j = 0; j <= 18; j++) {
        let a = (PI * j) / 18;
        crescent.push([-0.135 + 0.231 * Math.sin(a), 0.287 - 0.274 * Math.cos(a)]);
      }
      for (let j = 18; j >= 0; j--) {
        let a = (PI * j) / 18;
        crescent.push([-0.135 + 0.153 * Math.sin(a), 0.287 - 0.274 * Math.cos(a)]);
      }
      forge(crescent, 0.032, edge);
      forge(
        [
          [-0.031, 0],
          [-0.018, 0.25],
          [0.059, 0.209],
          [0.027, 0.01],
        ],
        0.034,
        steel,
      );
    } else if (crow) {
      forge(
        [
          [-0.026, 0],
          [-0.028, 0.47],
          [-0.059, 0.5],
          [-0.16, 0.425],
          [-0.119, 0.515],
          [-0.05, 0.56],
          [0.026, 0.513],
          [0.028, 0],
        ],
        0.058,
        0xa03222,
      );
      forge(
        [
          [-0.159, 0.425],
          [-0.119, 0.515],
          [-0.074, 0.501],
        ],
        0.061,
        steel,
      );
    } else {
      forge(
        [
          [-0.031, 0.772],
          [0.032, 0.932],
          [0.031, 0.77],
        ],
        0.043,
        0xdac384,
      );
      for (let j = 0; j < 5; j++) cyl(m, 0x5c5727, 0, 0.083 + j * 0.158, 0, 0.072, 0.017, 0.074);
    }
    for (let j = 0; j < 5; j++) cyl(m, j === 0 ? brass : 0x242226, 0, j * 0.014, 0, 0.084, 0.012, 0.084);
  } else if (i === 2) {
    cyl(m, 0x864329, 0, 0.065, 0, 0.067, 0.81, 0.059);
    for (let j = 0; j < 4; j++) cyl(m, 0x281817, 0, 0.2 + j * 0.026, 0, 0.072, 0.015, 0.068);
    forge(
      [
        [-0.186, 0.52],
        [-0.052, 0.488],
        [0.057, 0.49],
        [0.204, 0.389],
        [0.083, 0.397],
        [0.036, 0.36],
        [-0.071, 0.357],
        [-0.18, 0.304],
      ],
      0.069,
      0xba2a1e,
    );
    forge(
      [
        [-0.182, 0.52],
        [-0.223, 0.531],
        [-0.235, 0.452],
        [-0.232, 0.367],
        [-0.205, 0.285],
        [-0.175, 0.303],
        [-0.189, 0.382],
        [-0.19, 0.448],
      ],
      0.049,
      edge,
    );
    box(m, 0x53241a, 0, 0.42, 0, 0.081, 0.166, 0.088);
    for (let y of [0.377, 0.451]) cyl(m, steel, 0, y, 0.045, 0.025, 0.009, 0.025).rotation.x = PI / 2;
    forge(
      [
        [-0.171, 0.485],
        [-0.058, 0.463],
        [-0.058, 0.449],
        [-0.17, 0.466],
      ],
      0.004,
      0xedbe75,
      0.038,
    );
  } else {
    const h = i ? 0.79 : 0.41;
    forge(
      [
        [-0.044, 0.001],
        [0.038, 0.001],
        [0.038, 0.72 * h],
        [0.055, 0.9 * h],
        [0.043, h],
        [-0.019, 0.868 * h],
        [-0.045, 0.71 * h],
      ],
      0.023,
      steel,
    );
    forge(
      [
        [-0.042, 0.045],
        [-0.021, 0.066],
        [-0.02, 0.71 * h],
        [-0.006, 0.855 * h],
        [0.043, h],
        [-0.02, 0.868 * h],
        [-0.045, 0.71 * h],
      ],
      0.002,
      edge,
      0.013,
    );
    forge(
      [
        [0.005, 0.048],
        [0.021, 0.048],
        [0.021, 0.7 * h],
        [0.027, 0.84 * h],
        [0.006, 0.741 * h],
      ],
      0.002,
      0x36424a,
      0.013,
    );
    if (!i)
      for (let j = 0; j < 8; j++)
        box(m, 0x1f292e, 0.034, 0.07 + j * 0.017, 0, 0.015, 0.006, 0.03).rotation.z = -0.3;
    else
      for (let j = 0; j < 3; j++)
        box(m, brass, 0.014, 0.092 + j * 0.026, 0.019, 0.009, 0.009, 0.004).rotation.z = 0.77;
    cyl(m, 0x272025, 0, -0.145, 0, 0.068, 0.29, 0.07);
    box(m, i ? brass : 0x303538, 0, 0, 0, i ? 0.263 : 0.174, 0.028, 0.075);
    box(m, i ? 0x412726 : 0x161c1e, 0, -0.02, 0, 0.13, 0.014, 0.081);
    if (i) for (let s of [-1, 1]) ball(m, brass, s * 0.127, 0.003, 0, 0.042, 0.047, 0.085);
    cyl(m, i ? brass : steel, 0, 0.017, 0, 0.093, 0.022, 0.05);
  }
  for (let j = 0; j < 10; j++)
    cyl(m, j % 2 ? 0x362c27 : 0x141517, 0, -0.28 + j * 0.026, 0, 0.077, 0.024, 0.077).rotation.z = 0.14;
  const fist=m.children.length;
  // Leather cuff, individual bent fingers and thumb.
  gloveLoft(m,0x332e29,[
    [-.238,.059,.06,.029,.057],[-.203,.067,.062,.019,.055],
    [-.15,.055,.071,.009,.066],[-.088,.048,.074,.003,.065],
    [-.055,.052,.062,.002,.059],[-.031,.032,.048,0,.056],[-.026,.004,.004,0,.054]]);
  for(let j=0;j<4;j++){
    const y=-.061-j*.044;
    curledFinger(m,y,[1,1.04,.969,.886][j],0x55473a);
    const pad=group(m,-.056,y+.005,.044);
    pad.rotation.y=-.792;
    mesh(pad,simpleRound,0x272622,0,0,0,.071,.037,.029);
    for(let a=-1;a<=1;a++)box(pad,0x85715c,a*.014,0,a?.011:.013,.009,.002,.002);
  }
  const thumb=group(m,.046,-.073,.074);
  thumb.rotation.z=-.81;
  gloveLoft(thumb,0x584638,[[-.102,.004,.003,.018],[-.092,.018,.019,.015],[-.065,.028,.024,.016],[-.036,.028,.022,.012],[-.01,.032,.027],[.029,.032,.029,-.019],[.051,.026,.029,-.044],[.066,.004,.004,-.056]],9);
  gloveLoft(thumb,0x242424,[[-.106,.003,.006,.018],[-.093,.022,.022,.015],[-.07,.029,.027,.016],[-.056,.029,.027,.016]],9);
  for(let j=0;j<4;j++){
    const y=-.061-j*.043;
    mesh(m,simpleRound,0x272727,.112,y-.013,.001,.03,.047,.096);
    if(!mobile)mesh(m,simpleRound,0x403832,.124,y-.013,.001,.016,.028,.074);
  }
  cyl(m,0x14171a,.061,-.238,.029,.182,.074,.165);
  cyl(m,0x423f33,.061,-.247,.029,.189,.043,.171);
  const sleeve=group(m,.106,-.365,.082);
  sleeve.rotation.set(-.34,0,.32);
  gloveLoft(sleeve,0x353b39,[[-.259,.114,.113],[-.037,.109,.099],[.013,.121,.106],[.027,.098,.098],[.068,.106,.103],[.119,.074,.071]]);
  const hold=m.children.splice(fist);
  // Hammered tang marks, filed edge and brass bolster near the hand.
  if (i===0 || i===1 || i===3) {
    const z=i===3?.023:.018;
    for(let j=0;j<3;j++)box(m,0x2e3130,-.014+j*.007,.047,z,.002,.013,.003).rotation.z=-.33;
    if(i===3)for(let k=0;k<2;k++)cyl(m,brass,.004,.096+k*.048,0,.014,.052,.014).rotation.x=PI/2;
  }
  m.userData.benchCut=m.children.reduce((n,o)=>n+(o.isMesh&&!o.material.isMeshBasicMaterial?o.geometry.index?.count??o.geometry.attributes.position.count:0),0);
  m.children.push(...hold);
  batch(m);
  dressMetal(m);
}
let weaponMetal, opticLens;
const gunLight = {value: new T.Vector4(0,1,0,1)};
function makeModels() {
  let wear = texture(256, 256, (c) => {
    c.fillStyle = "#dadcde";
    c.fillRect(0,0,256,256);
    // Fine peening, rubbed-through finish and directional hairlines. Preserve
    // the world random stream used by the original grit and scratch pass.
    c.globalAlpha=.35;
    grit(c,256,256,6700);
    c.globalAlpha=1;
    for(let i=0;i<760;i++) {
      const x=random()*256, y=random()*256, len=random();
      const w=.42+len*.66;
      c.fillStyle=i%7?"#18232a28":"#ffffffa3";
      c.fillRect(x,y,w,w);
      if(i%6)continue;
      c.strokeStyle=i%18?"#1e242c3d":"#ffffffb0";
      c.lineWidth=.45+len*.48;
      c.beginPath(); c.moveTo(x,y);
      c.lineTo(x+Math.cos(i)*len*17, y+(i%12?3:17)*Math.sin(i)*len);
      c.stroke();
    }
    for(let k=0;k<22;k++) {
      const x=(k*117+19)%256, y=(k*51)%256, r=8+k%7*3;
      const rub=c.createRadialGradient(x,y,0,x,y,r);
      rub.addColorStop(0,k%2?"#56402744":"#121c2c31");rub.addColorStop(1,"#20232a00");
      c.fillStyle=rub;c.fillRect(x-r,y-r,2*r,2*r);
    }
  });
  wear.wrapS = wear.wrapT = T.RepeatWrapping;
  weaponMetal = new T.MeshPhongMaterial({
    map: wear,
    bumpMap: wear,
    bumpScale: 0.00165,
    vertexColors: true,
    shininess: 23,
    specular: 0x484545,
  });
  polishSteel();
  createSkin();
  for (let i = 0; i < 11; i++) zombies.push([infected(i), infected(i, 1), infected(i, 2)]);
  weaponScene = new T.Scene();
  weaponCamera = new T.PerspectiveCamera(60, 1, 0.01, 5);
  weaponScene.add(new T.HemisphereLight(0xcee6f4, 0xbb9272, 1.9));
  let light = new T.DirectionalLight(0xffe7bd, 1.7);
  light.position.set(-1, 3, 1);
  weaponScene.add(light);
  const rim = new T.DirectionalLight(0x95c8d6, 1.12);
  rim.position.set(1, 2, -2);
  weaponScene.add(rim);
  muzzle = new T.PointLight(0xff8a26, 0, 1.65);
  weaponScene.add(muzzle);
  gun = group(weaponScene);
  for (let i = 0; i < 6; i++) makeGun(i);
  buildRewards();
  for (const body of rewardModels) dressMetal(body);
  knife = group(weaponScene);
  for (let i = 0; i < 3; i++) makeBlade(i);
  supplyModel = new T.Group();
  fieldCase(supplyModel);
  batch(supplyModel);
  sprite(supplyModel, glowMap, 0, 0.73, 0, 1.29, 1.29, 0x1cd987);
  beacon = group(scene);
  cyl(beacon, 0x212e31, 0, 0.69, 0, 0.89, 1.36, 0.89);
  cyl(beacon, "!#ffc331", 0, 1.43, 0, 0.7, 0.27, 0.7);
  cyl(beacon, 0x424646, 0, 2, 0, 0.086, 3.62, 0.086);
  let ring = new T.Mesh(new T.RingGeometry(7.88, 8, 74), mat("!#f9bf51"));
  ring.rotation.x = -PI / 2;
  ring.position.y = 0.041;
  beacon.add(ring);
  sprite(beacon, glowMap, 0, 1.79, 0, 4, 4, 0xffaa1b);
  sprite(beacon, glowMap, 0, 6, 0, 1.8, 22, 0xffc927);
  buildAmbulance();
  chopper = group(scene);
  ball(chopper, 0x38433c, 0, 0, 0, 3.4, 3.3, 6.2);
  ball(chopper, 0x0b1921, 0, 0.27, 1.42, 3.23, 2.58, 4.14);
  box(chopper, 0x333c35, 0, 0.4, -4.8, 0.76, 0.8, 6);
  box(chopper, 0x414b43, 0, 1, -7, 0.39, 2.4, 1);
  for (let s of [-1, 1]) {
    box(chopper, 0x181a1b, s * 1.3, -1.75, 0, 0.17, 0.18, 5);
    box(chopper, 0x242623, s * 1.3, -1.1, 0, 0.16, 1.34, 0.19);
  }
  box(chopper, "!#f43616", 0, 2.26, -7, 0.28, 0.25, 0.26);
  rotor = group(chopper, 0, 1.9, 0);
  box(rotor, 0x101315, 0, 0, 0, 13, 0.077, 0.35);
  box(rotor, 0x101315, 0, 0, 0, 0.35, 0.077, 13);
}
function animateWeapon(g, t) {
  let aiming = g.zoom,
    fire = g.kick,
    sl = Math.sin((g.slash * PI) / blades[g.edge].delay),
    load = isBlade(g.slot) ? 0 : g.reload ? Math.sin((PI * g.reload) / g.loadDuration) : 0;
  const gaitWeight=opt.calm?0:(g.stepping||0)*(g.sneak?.51:1)*(1+.32*(g.running||0));
  const swayStep=Math.sin(g.bob-.37)*gaitWeight;
  const dipStep=Math.cos(g.bob*2-.94)*gaitWeight;
  let offset = Math.min(1, camera.aspect * 1.37);
  const narrow = Math.max(0, 1 - camera.aspect);
  gun.scale.setScalar(1 - 0.43 * narrow);
  gun.visible = !((g.slot === 4 || equippedMod("scope")) && aiming > 0.76);
  $("scope").hidden = gun.visible;
  gun.position.set(
    (0.247 - aiming * 0.247) * offset + swayStep * .014 * (1 - aiming),
    -0.294 +
      aiming * (g.slot === 2 ? 0.123 : g.slot === 3 ? 0.102 : g.slot === 5 ? 0.112 : 0.077) -
      (.007 + dipStep*.009) * (1 - aiming) -
      load * 0.32 -
      sl * 0.42,
    -0.436 + fire * 0.066 - load * 0.064,
  );
  gun.rotation.set(0.04 + fire * 0.14 + load * 0.47, 0.102 * (1 - aiming), -0.02 + load * 0.87);
  guns.forEach((m, i) => {
    m.visible = i === g.slot;
    flares[i].visible = i === g.slot && fire > 0.59 && !opt.calm;
  });
  rewardModels.forEach((m, i) => (m.visible = g.slot === i + 9));
  drawArc();
  knife.visible = isBlade(g.slot) || g.slash > 0;
  if (knife.visible) {
    const i = g.slash ? g.edge : g.slot - 6;
    knife.children.forEach((m, j) => (m.visible = j === (!i && kit().tool ? kit().tool + 2 : i)));
    const w = blades[i], phase = g.slash ? 1 - g.slash / w.delay : 0;
    const deflectTime = g.deflection ? t - g.deflection.at : 1;
    const recoil = deflectTime < .24
      ? g.deflection.height * smooth01((.24 - deflectTime) / .24) *
        (1 - smooth01(phase * w.delay / .08)) : 0;
    const impulse = recoil && !opt.calm ? smooth01(deflectTime / .075) * recoil : 0;
    const raise = smooth01((guardTime - g.guard + .025) / .08);
    const block = Math.max(recoil, Math.min(1, g.guard * 10) * raise);
    // Contact uses the same timestamp as damage. Carry each swing past its target.
    const time = phase * w.delay,
      wind = smooth01(time / (w.wind * 0.61)),
      contact = smooth01((time - w.wind * 0.54) / (w.wind * 0.46)),
      follow = smooth01((time - w.wind) / (0.24 * w.delay)),
      returning = smooth01((phase - 0.62) / 0.38);
    const prepare = wind * (1 - contact),
      cut = contact * (1 - returning),
      exit = follow * (1 - returning);
    const dir = i === 1 && g.reverse ? -1 : 1;
    let swing = 0,
      x = 0.364 + (i === 2 ? 0.044 - 0.103 * narrow : 0) - 0.12 * block;
    let y = -0.281 + (i === 2 ? 0.092 * narrow : 0) + -dipStep * .011 + 0.14 * block,
      z = -0.65,
      pitch = -[0.54, 0.88, 0.51][i];
    if (i === 0) {
      x += 0.061 * prepare - 0.264 * cut;
      y += 0.14 * cut - 0.042 * exit;
      z += 0.069 * prepare - 0.18 * cut;
      pitch -= 0.72 * cut;
      swing = -0.21 * prepare + 0.26 * cut;
    } else if (i === 1) {
      x += dir * 0.079 * prepare - 0.32 * cut - 0.266 * exit * dir;
      y += 0.125 * prepare + 0.155 * cut - 0.18 * exit;
      z += 0.065 * prepare - 0.086 * cut;
      swing = dir * (-1.03 * prepare + 0.39 * cut + 1.18 * exit);
      pitch += 0.21 * prepare - 0.34 * cut;
    } else {
      x += 0.076 * prepare - 0.305 * cut - 0.11 * exit;
      y += 0.23 * prepare + 0.139 * cut - 0.306 * exit;
      z += 0.122 * prepare - 0.133 * cut;
      pitch += 0.82 * prepare - 0.65 * cut - 0.44 * exit;
      swing = -0.58 * prepare + 0.27 * cut + 0.14 * exit;
    }
    if (impulse) {
      x -= .043 * impulse * g.deflection.side;
      z += .068 * impulse;
      pitch -= .15 * impulse;
      swing += .19 * impulse * g.deflection.side;
    }
    knife.scale.setScalar((1 - 0.37 * narrow) * (i === 2 ? 0.74 : 1));
    knife.position.set(
      x * offset,
      y * (1 - 0.18 * narrow) - (!isBlade(g.slot) ? 0.52 * (1 - sl) : 0),
      z,
    );
    knife.rotation.set(
      pitch + 0.38 * block + Math.sin(t * 1.5) * 0.026,
      -0.33 + 0.31 * cut,
      0.25 + swing + 1.02 * block + swayStep * .033,
      "ZXY",
    );
  }
  animateMechanism(g, t, load);
  const inspection = opt.calm ? 0 : Math.sin((PI * g.examine) / 1.65);
  const held = knife.visible ? knife : gun;
  if(!opt.calm && !inspection){
    const relax=(1-aiming)*(1-load)*(1-Math.abs(sl));
    const inertia=(g.sway||0)*relax, run=(g.running||0)*relax;
    held.position.x+=inertia*.049-run*.038;
    held.position.y+=.029*(g.tilt||0)*relax-run*.046;
    held.rotation.y+=run*.31-inertia*.083;
    held.rotation.z-=run*.24+inertia*.087+swayStep*.026*relax;
    held.position.z+=dipStep*.007*relax;
    held.rotation.x-=run*.094;
  }
  held.position.y += inspection * 0.117 + (opt.calm ? 0 : Math.sin(t * 2.13) * 0.004);
  held.position.x -= 0.18 * inspection;
  held.rotation.y -= inspection * 0.87;
  held.rotation.z += inspection * 0.31;
  for (const p of gun.children) {
    const key = p.userData.attachment;
    if (!key) continue;
    p.visible = equippedMod(key);
    if(p.visible && !p.userData.finished) {
      dressMetal(p);
      p.userData.finished=true;
    }
    if (key === "silencer") p.position.z = -[1.095, 1.24, 0.76, 1, 1.49][g.slot] || 0;
    if (key === "scope") p.position.z = -0.49;
    if (key === "mag") p.position.y = -load * 0.2;
  }
  // Match the independent view model to the nearest emergency beacon and the room.
  const dx=siren.position.x-g.x,dz=siren.position.z-g.z;
  const beaconGlow=Math.max(0,1-Math.hypot(dx,dz)/12)*siren.intensity/38;
  gunLight.value.set(beaconGlow, clamp(ambient.intensity*.65+.26,.42,1.2),
    clamp((dx*Math.cos(g.yaw)-dz*Math.sin(g.yaw))*.25,-1,1),g.room?.district ? .65 : g.room ? .48 : 0);
  muzzle.position.copy(gun.position);
  muzzle.position.z -= 0.56;
  muzzle.intensity = opt.calm || g.slot >= 6 || g.slash ? 0 : fire * 1.55;
  flash.intensity = opt.calm || g.slot >= 6 || g.slash ? 0 : fire * 36;
  rotor.rotation.y = t * 26;
  const pickup = g.runMode === "extraction" && g.trial?.pack === 3;
  chopper.visible = pickup || !!points[g.stage].exit;
  if (pickup)
    chopper.position.set(
      g.trial.post.x,
      7.4 + Math.max(0, pickupTime() - 2 - g.trial.hold) * 1.9 + Math.sin(t * 2) * 0.19,
      g.trial.post.z - 3,
    );
  else chopper.position.set(0, 4.68 + Math.sin(t * 2) * 0.19, -40);
  chopper.rotation.y = 0.53;
}

let ambulance, ambulanceGlow;
function medicalVan(m, damaged) {
  const body = 0xcdd4cb,
    glass = 0x10202a;
  // Forged corners and a raked windscreen instead of stacked cubes.
  function shell(w,h,d,y,z,r){
    const shape=new T.Shape();
    shape.moveTo(-w/2+r,0); shape.lineTo(w/2-r,0);
    shape.quadraticCurveTo(w/2,0,w/2,r); shape.lineTo(w/2,h-r);
    shape.quadraticCurveTo(w/2,h,w/2-r,h); shape.lineTo(-w/2+r,h);
    shape.quadraticCurveTo(-w/2,h,-w/2,h-r); shape.lineTo(-w/2,r);
    shape.quadraticCurveTo(-w/2,0,-w/2+r,0);
    mesh(m,new T.ExtrudeGeometry(shape,{depth:d-.08,bevelThickness:.04,bevelSize:.035,bevelSegments:2,curveSegments:3}),body,0,y,z-d*.5+.04);
  }
  shell(2.10,1.09,5.70,.333,0,.105);
  shell(2.09,1.48,3.91,1.16,-.91,.173);
  const windshield=new T.BoxGeometry(2.09,.84,1.29);
  const pos=windshield.attributes.position;
  for(let i=0;i<pos.count;i++) if(pos.getZ(i)>0)pos.setZ(i,pos.getZ(i)-pos.getY(i)*.74);
  windshield.computeVertexNormals();
  mesh(m,windshield,glass,0,1.83,1.55);
  shell(2.07,.095,1.18,2.23,1.38,.045);
  box(m, 0x191d20, 0, 0.51, 2.86, 2.2, 0.24, 0.18);
  for (let j = 0; j < 4; j++) box(m, 0x172024, 0, 0.76 + j * 0.092, 2.86, 0.95, 0.052, 0.04);
  for (let s of [-1, 1]) {
    for (let z of [-1.82, 1.85]) {
      cyl(m, 0x111215, s * 1.04, 0.43, z, 0.9, 0.32, 0.9).rotation.z = PI / 2;
      cyl(m, 0x898c88, s * 1.215, 0.43, z, 0.52, 0.05, 0.52).rotation.z = PI / 2;
    }
    box(m, 0xad231d, s * 1.086, 1.19, 0, 0.022, 0.31, 5.6);
    box(m, 0x191d20, s * 1.21, 1.8, 1.9, 0.21, 0.31, 0.17);
    box(m, "!#ffe1ba", s * 0.8, 0.96, 2.89, 0.46, 0.26, 0.03);
    box(m, "!#d82217", s * 0.61, 2.38, 1.72, 0.58, 0.16, 0.29);
    for (let k = 0; k < 2; k++)
      box(m, 0xbd2c18, s * 1.083, 1.99, -1.46, 0.023, k ? 0.21 : 0.77, k ? 0.77 : 0.21);
  }
  detailVan(m, damaged);
}
function buildAmbulance() {
  const m = (ambulance = group(scene));
  medicalVan(m, false);
  batch(m);
  flat(m, shadow, 0, 0.035, 0, 4, 8);
  ambulanceGlow = sprite(m, glowMap, 0, 2.51, 1.89, 5, 3, 0xff2014);
  for (let s of [-1, 1]) sprite(m, glowMap, s * 0.8, 0.96, 2.94, 3.1, 2.3, 0xffdbab);
  m.visible = false;
}
function rescue() {
  const m = ambulance;
  m.visible = g.convoy && g.stage === 10 && g.zone;
  if (!m.visible) return;
  m.position.set(-3.5, 0, -49.8 - 31 * Math.pow(Math.max(0, 1 - g.progress / 14), 1.45));
  ambulanceGlow.material.opacity = opt.calm ? 0.45 : 0.55 + 0.42 * Math.sin(elapsed * 10);
  for (let e of enemies) if (!e.dead && inVan(e.x, e.z, 0.28)) strike(e, 500, false);
}
function inVan(x, z, r) {
  return (
    ambulance?.visible && Math.abs(x + 3.5) < 1.1 + r && Math.abs(z - ambulance.position.z) < 2.92 + r
  );
}

// Shared moving parts use the weapon camera. Spent brass follows a ballistic arc.
let rifleBolt, spareMag, shellBatch;
function setupMechanism() {
  rifleBolt = group(gun);
  box(rifleBolt, 0x0d1215, 0, 0, 0, 0.106, 0.007, 0.121);
  box(rifleBolt, 0x3d474d, -0.063, 0, 0.048, 0.049, 0.026, 0.041);
  cyl(rifleBolt, 0x25282b, -0.106, 0, 0.048, 0.031, 0.064, 0.031).rotation.z = PI / 2;
  for (let n = 0; n < 3; n++)
    cyl(rifleBolt, 0x62686b, -0.128 + n * 0.012, 0, 0.048, 0.034, 0.005, 0.034).rotation.z = PI / 2;
  for(let j=0;j<4;j++)box(rifleBolt,j===3?0xcd994d:0x40484a,-.037,.007,-.035+j*.021,.019,.008,.008);
  batch(rifleBolt);
  dressMetal(rifleBolt);
  spareMag = group(weaponScene);
  box(spareMag, 0x282d2c, 0, 0.03, 0, 0.086, 0.266, 0.124);
  for (const s of [-1, 1]) {
    cyl(spareMag, 0xe6ae65, s * 0.013, 0.154, 0, 0.024, 0.115, 0.024).rotation.x = PI / 2;
    cyl(spareMag, 0x7c4b25, s * 0.013, 0.154, -0.066, 0.022, 0.025, 0.004).rotation.x = PI / 2;
    for (let j = 0; j < 3; j++)
      box(spareMag, 0x4b5354, s * 0.043, 0.026, -0.033 + j * 0.033, 0.007, 0.218, 0.014);
  }
  ball(spareMag, 0x322e29, -0.04, -0.05, -0.02, 0.14, 0.148, 0.18);
  for (let j = 0; j < 4; j++)
    ball(spareMag, 0x51473c, 0, 0.01 - j * 0.034, 0.049, 0.124, 0.044, 0.068).rotation.z = 0.23;
  ball(spareMag, 0x283136, -0.094, -0.189, 0.044, 0.134, 0.27, 0.19).rotation.z = -0.34;
  batch(spareMag);
  dressMetal(spareMag);
  shellBatch = new T.InstancedMesh(
    cylG,
    new T.MeshPhongMaterial({ color: 0xb8833c, shininess: 53, specular: 0xefda94 }),
    6,
  );
  fieldHands();
  shellBatch.count = 0;
  shellBatch.frustumCulled = false;
  weaponScene.add(shellBatch);
}
function animateMechanism(g, t, load) {
  const gunType = g.slot,
    reload = g.reload ? 1 - g.reload / g.loadDuration : 0;
  const slide = g.rackBolt ? Math.sin(PI * clamp((reload - .795) * 5.5, 0, 1)) : 0;
  rifleBolt.visible = gunType === 0 || gunType === 1 || gunType === 4;
  rifleBolt.position.set(0, 0.139, -0.255 + 0.113 * slide + 0.089 * g.kick * g.kick);
  spareMag.visible = reload > 0.14 && reload < 0.79 && [0, 2, 3, 4].includes(gunType);
  const support = guns[gunType]?.userData.support;
  if (support) support.geometry.setDrawRange(0,spareMag.visible ? support.cut : Infinity);
  if (spareMag.visible) {
    const q = (reload - 0.14) / 0.65,
      lift = Math.sin(PI * q);
    spareMag.position.set(-0.19 - 0.15 * lift + 0.28 * q, -0.76 + 0.56 * lift, -0.58 - 0.12 * q);
    spareMag.rotation.set(-0.62 + 0.88 * q, 0.72 - 0.53 * q, 0.49 - 0.52 * q);
  }
  if (!opt.calm && load) {
    gun.rotation.y -= 0.67 * load;
    gun.position.y += 0.24 * load;
    gun.rotation.z -= 0.21 * slide;
    gun.position.z -= slide * 0.04;
  }
  shellBatch.count = 0;
  for (let i = g.casings.length - 1; i >= 0; i--) {
    const a = g.casings[i],
      s = t - a.t;
    if (s > 0.56) {
      g.casings.splice(i, 1);
      continue;
    }
    if (opt.calm || s < 0.019) continue;
    fuelInstance(
      shellBatch,
      0.19 * (1 - g.zoom) + s * 0.78,
      -0.16 + 1.12 * s - 4.86 * s * s,
      -0.65 + 0.87 * s,
      0.018,
      0.049,
      0.018,
      s * 23,
      a.spin + s * 18,
      s * 29,
    );
  }
  shellBatch.visible = !!shellBatch.count;
  if (shellBatch.visible) shellBatch.instanceMatrix.needsUpdate = true;
}

// All cases share a single baked shell. A cross is readable even looking straight down.
function fieldCase(p){
  const seal=0x172622, steel=0xb0b2a4, marker="!#86ffd0";
  box(p,0x36624d,0,.275,0,1.12,.48,.73);
  box(p,seal,0,.504,0,1.14,.04,.77);
  box(p,0x547764,0,.589,0,1.14,.14,.775);
  for(let s of [-1,1]){
    box(p,seal,s*.548,.31,0,.078,.586,.76);
    box(p,0x424943,s*.575,.402,0,.088,.134,.34);
    for(let side of [-1,1]){
      box(p,steel,s*.5,.119,side*.37,.119,.141,.043);
      box(p,seal,s*.363,.498,side*.39,.096,.22,.031);
      box(p,steel,s*.363,.534,side*.411,.073,.132,.018);
      for(let k=0;k<3;k++)box(p,0x233830,s*(.24+k*.082),.231,side*.369,.033,.206,.024);
    }
    box(p,seal,s*.157,.701,-.263,.048,.096,.054);
    box(p,steel,s*.511,.654,0,.092,.052,.771);
    box(p,"!#65d3a5",s*.397,.663,0,.036,.012,.683);
  }
  box(p,seal,0,.755,-.263,.358,.054,.055);
  for(let i=0;i<2;i++){
    box(p,marker,0,.303,0,i?.269:.093,i?.093:.269,.74);
    box(p,marker,0,.666,.054,i?.394:.128,.012,i?.128:.394);
  }
}

// Shared left hand for short interactions. It yields to firing, aiming and reloads.
let fieldHand,dressing,grime;
// Elliptical cross sections follow the bones, with a low vertex cost on touch devices.
function gloveLoft(p,color,rows,n=mobile?8:12){
  const a=[],idx=[];
  for(let i=0;i<rows.length;i++){
    const [y,w,h,z=0,x=0]=rows[i];
    for(let j=0;j<n;j++){
      const angle=2*PI*j/n;
      a.push(x+Math.sin(angle)*w,y,z+Math.cos(angle)*h);
      if(i){
        const q=(i-1)*n+j,next=(i-1)*n+(j+1)%n;
        idx.push(q,next,next+n,q,next+n,q+n);
      }
    }
  }
  const geo=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(a,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(p,geo,color,0,0,0);
}
let gloveFabric;
function gloveFinish(mesh){
  if(!gloveFabric){
    const fabric=texture(128,128,(c,w,h)=>{
      const img=c.createImageData(w,h);
      let salt=928;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        salt=(Math.imul(salt,1664525)+1013904223)>>>0;
        const k=(y*w+x)*4,v=184+(salt>>>26)+(((x+y)%4)<2?8:-8)+(x%3?11:-9);
        img.data[k]=v+2;img.data[k+1]=v;img.data[k+2]=v-4;img.data[k+3]=255;
      }
      c.putImageData(img,0,0);
    });
    fabric.wrapS=fabric.wrapT=T.RepeatWrapping;
    gloveFabric=new T.MeshPhongMaterial({map:fabric,color:0xffffff,vertexColors:true,specular:0x171514,shininess:14});
  }
  const a=mesh.geometry.attributes.position,uv=new Float32Array(a.count*2);
  for(let i=0;i<a.count;i++){
    uv[2*i]=a.getX(i)*5.7+a.getZ(i)*1.92;
    uv[2*i+1]=a.getY(i)*5.7-a.getZ(i)*1.36;
  }
  mesh.geometry.setAttribute("uv",new T.BufferAttribute(uv,2));
  mesh.material=gloveFabric;
}
function fieldHands(){
  const p=fieldHand=group(weaponScene);
  const dark=0x22272a,hide=0x524942,stitch=0x847963;
  const cuff=group(p,0,-.14,.085);
  cuff.rotation.x=-.59;
  cyl(cuff,0x304045,0,-.178,0,.168,.396,.161);
  for(let i=0;i<5;i++)cyl(cuff,i===0?dark:0x384648,0,-.068*i,0,.171,.039,.171).rotation.z=.1*Math.sin(i*8);
  box(cuff,0x202324,.012,-.116,.077,.104,.066,.017);
  box(cuff,0x9a3525,.012,-.1,.089,.086,.019,.007);
  box(cuff,0xc1bdac,.012,-.12,.089,.086,.019,.007);
  for(const side of [-1,1]){
    for(let i=0;i<7;i++)box(cuff,0xa18e72,side*.046,-.138+i*.007,.089,.002,.004,.002);
  }
  for(let i=-3;i<=3;i++)box(cuff,0xc2ae91,.012+i*.012,-.131,.093,.007,.002,.002);
  mesh(p,simpleRound,dark,0,-.066,.023,.138,.171,.123);
  cyl(p,hide,0,-.084,.017,.148,.042,.134).rotation.x=-.27;
  const clasp=group(p,0,-.067,.082);
  clasp.rotation.x=-.33;
  box(clasp,dark,0,0,0,.114,.046,.019);
  for(let s of [-1,1]){
    box(clasp,stitch,.014,s*.016,.014,.055,.004,.006);
    box(clasp,stitch,.014+s*.027,0,.014,.004,.031,.006);
  }
  box(clasp,0x473c35,-.021,0,.011,.072,.021,.012);
  for(let j=0;j<5;j++)box(clasp,0x101516,-.045+j*.012,0,.018,.004,.005,.002);
  gloveLoft(p,0x332c27,[
    [-.088,.059,.047,.021],[-.034,.062,.047,.011],[.009,.073,.038,.002],
    [.046,.081,.035,.001],[.073,.081,.033],[.089,.076,.026],[.103,.061,.006]
  ]);
  gloveLoft(p,hide,[
    [-.054,.046,.004,.063],[-.014,.047,.007,.057],[.034,.062,.009,.039],
    [.071,.065,.007,.032],[.08,.056,.004,.029]
  ]);
  for(const side of [-1,1]){
    gloveLoft(p,0x242629,[
      [-.055,.012,.011,.052,.046*side],[.016,.017,.018,.031,.056*side],
      [.064,.013,.014,.021,.066*side],[.095,.01,.014,.005,.062*side]
    ],7);
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.034;
    const y=.048-.004*Math.abs(i-1.6);
    const pad=group(p,x,y,.044-.0025*Math.abs(i-1.5));
    pad.rotation.x=-.279;
    pad.rotation.y=.049*(i-1.5);
    mesh(pad,mobile?boxG:simpleRound,0x211f20,0,0,0,.034,.062,.022);
    mesh(pad,simpleRound,i===3?0x765942:0x564937,0,.003,.009,.026,.044,.011);
    for(let k=mobile?0:-1;k<=(mobile?0:1);k++)box(pad,0x342c24,0,k*.007,.014,.018,.002,.002);
  }
  for(const s of [-1,1])for(let j=0;j<11;j+=mobile?2:1){
    const u=j/10;
    box(p,0xb3946e,s*(.042+.019*u),-.047+.117*u,.064-.027*u,.002,.006,.002).rotation.x=-.21;
  }
  if(!mobile)for(let i=-2;i<=2;i++)mesh(p,simpleRound,0x252021,i*.016,.007,.056,.006,.007,.003);
  const thumb=group(p,.064,.01,-.014);
  thumb.rotation.z=-.817;
  gloveLoft(thumb,hide,[[-.037,.021,.022,0],[.007,.034,.028,0],[.035,.029,.027,-.005],[.077,.025,.025,-.021],[.1,.022,.019,-.034]],9);
  gloveLoft(thumb,0x282828,[[.063,.027,.026,-.015],[.078,.027,.026,-.021],[.097,.024,.022,-.032],[.112,.014,.013,-.041],[.114,.002,.003,-.046]],9);
  for(let i=0;i<3;i++)cyl(thumb,dark,0,.036+i*.007,-.006-.003*i,.061,.003,.057).rotation.x=-.36;
  const digits=group(p,0,.078,-.003);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.038,h=[.091,.116,.131,.122][i];
    const kn=group(digits,x,0,0);
    kn.rotation.z=.055*(1.4-i);
    const w=i===0?.0173:.0196;
    gloveLoft(kn,hide,[
      [-.014,w,.023,.002],[.009,w*1.08,.023,0],[h*.36,w,.019,-.004],
      [h*.51,w*1.05,.02,-.009],[h*.68,w*.95,.018,-.016],
      [h*.82,w*.91,.018,-.023],[h*.95,w*.83,.015,-.037],[h,w*.47,.006,-.047]
    ],8);
    gloveLoft(kn,dark,[
      [h*.724,w*.95,.0186,-.017],[h*.802,w,.019,-.022],[h*.923,w*.92,.019,-.032],
      [h*1.01,w*.695,.014,-.042],[h*1.044,.003,.004,-.046]
    ],8);
    for(const d of (mobile?[.488]:[.368,.488,.565])){
      gloveLoft(kn,0x211f1e,[[h*d,w*1.054,.021,-d*.02],[h*d+.004,w*1.04,.021,-d*.02]],8);
    }
    mesh(kn,simpleRound,0x262322,0,.008,.029,.034,.047,.024).rotation.x=-.39;
    box(kn,0x76634b,0,.014,.038,.018,.003,.003).rotation.x=-.39;
  }
  batch(digits);p.remove(digits);batch(p);p.add(digits);
  const baked=digits.children[0],geo=baked.geometry,pos=geo.attributes.position;
  const skin=new T.SkinnedMesh(geo,baked.material),bones=[],joint=[],weight=[];
  const palm=new T.Bone();bones.push(palm);skin.add(palm);
  for(let i=0;i<4;i++){
    const root=new T.Bone(),tip=new T.Bone();
    root.position.x=(i-1.5)*.038;
    tip.position.set(0,[.043,.054,.061,.058][i],-.007);
    root.add(tip);palm.add(root);bones.push(root,tip);
  }
  for(let j=0;j<pos.count;j++){
    const finger=clamp(Math.round(pos.getX(j)/.038+1.5),0,3),knuckle=1+2*finger;
    const y=pos.getY(j),b=smooth01((y+.008)/.019),c=smooth01((y-bones[knuckle+1].position.y+.012)/.024);
    joint.push(0,knuckle,knuckle+1,0);weight.push(1-b,b-c,c,0);
  }
  geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(joint,4));
  geo.setAttribute("skinWeight",new T.Float32BufferAttribute(weight,4));
  digits.clear();digits.add(skin);
  skin.bind(new T.Skeleton(bones));skin.frustumCulled=false;
  p.userData.fingers=bones;
  dressing=group(p);
  // A fresh wrap appears around the wrist after treating a wound.
  dressing.position.copy(cuff.position);dressing.rotation.copy(cuff.rotation);
  for(let i=0;i<6;i++){
    cyl(dressing,i%2?0xaa9f88:0xcdc5ac,0,-.008-.016*i,0,.186,.027,.182).rotation.z=.045*Math.sin(i*4);
    for(let j=0;j<4;j++){
      const v=(j-1)*.008;
      box(dressing,j===0?0x864134:0x65271e,.018+v,.003-i*.015+.004*Math.cos(i*7+j),.091-.002*j,.01,.018,.003).rotation.z=.32*Math.sin(i*2+j);
    }
    box(dressing,0xddc4a5,-.025,-.013-i*.016,.089,.036,.002,.002).rotation.z=.048*Math.sin(4*i);
  }
  batch(dressing);
  for(const item of [p.children[0],dressing.children[0],skin])gloveFinish(item);
  grime=group(gun);
  for(let i=0;i<27;i++){
    const s=.004+.010*(.5+.5*Math.sin(20*i));
    ball(grime,i%2?0x5a1d17:0x391e1b,-.073,.05+.051*Math.sin(i*7),-.076-.041*Math.cos(i*3),.004,s,s*1.4);
  }
  batch(grime);
  p.visible=grime.visible=false;
}
function reachHand(kind,span=.46){
  if(!g.pace||!weaponScene)return;
  g.grasp={kind,span,start:g.time};
  if(kind==="heal"){
    g.stained=0;
    foley("cloth",.46,-.17,1.2);foley("cloth",.41,.17,.89,.33);
  }else if(kind==="finish")foley("floor",.47,.1,.94,.169);
  else foley("cloth",.21,-.14,1.3);
}
function animateHands(){
  const a=g.grasp, c=g.climbing;
  const span=c?1.64:a?.span||1;
  const q=c?c.t/span:a?(g.time-a.start)/span:1;
  const p=fieldHand;
  p.visible=false;
  grime.visible=!opt.calm&&g.slot===0&&g.stained>g.time;
  if(c){gun.visible=knife.visible=spareMag.visible=shellBatch.visible=false;$("scope").hidden=true}
  if(q>=1||!c&&(g.reload||g.kick>.13||g.zoom>.1||g.slash&&a?.kind!=="finish")){
    g.grasp=null;return;
  }
  const heal=a?.kind==="heal",up=a?.kind==="door",finish=a?.kind==="finish";
  const grip=smooth01(q*3.8)*smooth01((1-q)*3.4);
  const lift=c?Math.sin(c.t*10.053):heal?.39*Math.sin(q*4*PI):0;
  const n=Math.min(1,camera.aspect*1.57);
  p.visible=true;
  p.scale.setScalar(.77+.2*n);
  p.position.set((- .26 + (c?0:heal?.225:.14)*grip)*n,
    -.63+grip*((c?.56:up?.56:heal?.465:finish?.563:.416)+lift*.106),
    -.46-grip*(heal?.061:finish?.34:.208));
  p.rotation.set(-.51+.24*lift,heal?-.37:.32,heal?-.94:-.263);
  const curl=grip*(c?.53+.47*lift:up?.19:heal?.56:finish?.79:.91);
  for(let k=0;k<4;k++){
    const finger=p.userData.fingers[1+k*2],end=p.userData.fingers[2+k*2];
    const u=clamp(curl*(1.22-k*.124),0,1);
    finger.rotation.x=-.067-.77*u;
    finger.rotation.z=(1.5-k)*.064*(1-u);
    end.rotation.x=-.022-.76*u;
  }
  dressing.visible=heal?q>.29:g.treatedUntil>g.time-32;
  gun.position.y-=grip*(opt.calm?.13:.35);
  if(!finish)knife.position.y-=grip*.27;
}
