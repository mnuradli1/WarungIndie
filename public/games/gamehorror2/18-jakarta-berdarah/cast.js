"use strict";
// Six costumes share one generated sheet, a single geometry per costume/LOD,
// and one skinned draw per person. Face paint coordinates are in millimetres.
let castMaterial;
const castMeshes = new Map();
function makeCastMaterial() {
  const map = texture(1024, 1024, (c) => {
    let seed = 291;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    function oval(x, y, w, h, col, rot = 0) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, rot, 0, PI * 2);
      c.fill();
    }
    function shade(x, y, w, h, col) {
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0.02, 0, 0, 1);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + "00");
      oval(0, 0, 1, 1, g);
      c.restore();
    }
    function line(p, col, w) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(...p.slice(0, 2));
      c.bezierCurveTo(...p.slice(2));
      c.stroke();
    }
    for (let id = 0; id < 6; id++) {
      const male = id === 0 || id === 3,
        older = id === 4;
      c.save();
      c.translate(320 * (id % 3), 384 * Math.floor(id / 3));
      c.fillStyle = ["#a96e50", "#c68b69", "#ac7054", "#aa7152", "#ac7458", "#c08869"][id];
      c.fillRect(0, 0, 320, 384);
      c.beginPath();
      c.rect(0, 0, 320, 384);
      c.clip();
      c.translate(160, 186);
      c.scale(1.6, 1.32);
      shade(0, -45, 75, 60, "#ffd5a955");
      shade(0, 109, 74, 26, "#371919c1");
      if (male) shade(0, 83, 74, 45, "#251d1bb8");
      for (let s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        c.scale([1.065,.998,.957,1.023,1.02,.953][id], [.91,1,.91,1.04,.83,1.12][id]);
        shade(82, 15, 29, 117, "#401e1fac");
        shade(47, 24, 32, 24, "#b449356f");
        shade(44, 19, 20, 9, "#ffd6ad6c");
        shade(34, 1, 30, 17, "#2c15189e");
        shade(31, 8, 20, 10, "#48213173");
        shade(13, 16, 10, 22, "#5f271c84");
        line([16, 2, 25, -10, 40, -11, 49, -3], "#401a1aa3", 1.2);
        line([18, 5, 31, 16, 46, 9, 51, 3], "#581e1f65", 1);
        c.save();
        c.beginPath();
        c.moveTo(17, 1);
        c.bezierCurveTo(27, -9, 41, -7, 49, -2);
        c.bezierCurveTo(39, 6, 27, 6, 17, 1);
        c.clip();
        c.fillStyle = "#c5ae92";
        c.fillRect(13, -10, 43, 20);
        oval(32, 0, 6.4, 6.6, "#170e0c");
        oval(32, 0.6, 5.1, 5.2, "#5c3920");
        oval(32, 0, 3.6, 4, "#110d0e");
        shade(34, -5, 27, 8, "#231014ee");
        oval(32 - 2 * s, -1.5, 1.14, 1.04, "#ffeccc");
        oval(33 + 3 * s, 0.3, 0.48, 0.49, "#fff0df");
        c.restore();
        line([16, 2, 27, -9, 41, -7, 51, -2], "#241517", male ? 1.45 : 2.1);
        line([18, 2, 30, 7, 41, 5, 49, -2], "#532426ca", 0.73);
        line([23, 5, 32, 8, 39, 6, 46, 2], "#ffe1c079", 0.63);
        for (let i = 0; i < 30; i++) {
          const a = rand() * 6,
            lift = male ? 4 : 0;
          line(
            [
              14 + rand() * 9,
              -14 + a + lift,
              29,
              -18 - a + lift,
              42,
              -20 - a + lift,
              56 + rand() * 4,
              -11 + lift,
            ],
            "#24161555",
            0.65 + rand() * 0.68,
          );
        }
        shade(9, 35, 9, 6, "#472218c7");
        oval(8.5, 35, 4.3, 1.8, "#371715", -0.29);
        shade(11, 30, 7, 4, "#ffcda688");
        line([14, 32, 17, 38, 26, 43, 29, 57], "#77322465", 1.3);
        if (older)
          for (let i = 0; i < 4; i++)
            line([25, 13 + i * 2, 41, 15 + i * 3, 47, 7 + i, 54, 6 + i], "#381d1950", 0.64);
        c.restore();
      }
      shade(0, 20, 8, 24, "#ffcd9899");
      shade(0, 30, 10, 6, "#ffdfb390");
      shade(0, 42, 5, 9, "#512019a2");
      shade(0, 68, 20, 6, "#34101377");
      // Brow tension, asymmetric cheek bruising, rain and individual age marks.
      const bruiseSide = [1,-1,1,-1,1,-1][id];
      shade(0,-60,91,23,"#201313bf");
      for(let j=0;j<(older?5:2);j++){
        const y=-31-j*4;
        line([-39,y,-21,y-3,20,y+2,36,y-2],"#60241950",.86);
        line([-33,y+1,-17,y-1,16,y+3,31,y-1],"#ffdead54",.68);
      }
      for (let j=0;j<130;j++){
        const x=rand()*130-65, y=10+rand()*47;
        if(Math.abs(x)>18) oval(x,y,rand()*.93,.64,older?"#4a261a62":"#562d2429");
      }
      shade(bruiseSide*46,17,20,12,["#56262788","#27172770","#6f182496","#37171ca9","#4b202552","#51182385"][id]);
      const scarX=bruiseSide*(id===3?29:48);
      if(id!==4){
        const y=id===0||id===3?-21:14;
        line([scarX-7,y-4,scarX,y+5,scarX-1,y+11,scarX+6,y+17],"#4a1f235a",4);
        line([scarX-6,y-4,scarX,y+5,scarX,y+10,scarX+6,y+17],"#682120c9",1.4);
        line([scarX-5,y-4,scarX+1,y+5,scarX+1,y+10,scarX+7,y+17],"#ffb88dae",.74);
      }
      for(let j=0;j<15;j++){
        const x=(j%2?1:-1)*(23+rand()*34), y=rand()*36+9;
        line([x,y,x,y+4,x+1,y+7,x+1.4,y+10],"#ffdaac44",.66);
        oval(x+1.4,y+10,.79,1.17,"#ffe9c380");
      }
      for(let s of [-1,1]){
        c.save();
        c.scale(s,1);
        shade(60,44,19,26,"#49202474");
        line([15,33,25,37,30,49,32,61],older?"#33191394":"#35171054",1.22);
        line([15,34,23,39,27,48,30,58],"#ffd09b75",1.05);
        line([17,-11,23,-18+2*bruiseSide*s,43,-17,55,-11],"#2b1918b4",male?3.4:1.8);
        line([16,1,24,-10,42,-7,50,-2],"#251617",1.65);
        oval(30.6,-1,1.26,1.21,"#fff9e9");
        line([25,7,33,8,44,4,48,2],"#ffdbc7bb",.69);
        if(older)for(let j=0;j<3;j++)line([46,2,55,1+j*3,57,3+j*3,62,2+j*3],"#37131580",.84);
        c.restore();
      }
      // Individual roots overlap the softer forehead shadow. No additional texture fetches.
      for(let s of [-1,1]){
        for(let j=0;j<14;j++){
          const v=j*.53, x=s*(57+j*.93),y=-50+4*Math.sin(v+id);
          line([x,y,x-s*7,y+6,x+s*6,y+14,x+s*(4+3*Math.sin(v)),y+23+9*Math.sin(v*4)],older?"#493a3552":"#29191a72",.91);
        }
        line([s*16,3,s*23,6,s*42,6,s*48,1],"#ffcfb96c",.63);
        for(let j=0;j<7;j++){
          const x=s*(24+j*3.63), y=-5.5+.046*(j-2)**2;
          line([x,y,x+s,y-.35,x+2*s,y-1.7,x+3*s,y-2.3],"#1a1717ae",.65);
        }
      }
      if(id===5||id===4){
        line([-30,6,-28,20,-35,23,-34,37],"#f8debf87",.83);
        shade(-34,37,1.44,2.47,"#ffd8a5b4");
      }
      if(id===0){
        for(const s of [-1,1]){
          shade(47*s,74,28,19,"#2917179f");
          shade(s*14,46,17,5,"#251613ac");
          for(let j=0;j<138;j++){
            const x=s*(2+j%27),y=42+j%5+Math.abs(x)*.19;
            line([x,y,x+s*.5,y+2,x+s*3,y+4,x+s*4,y+5.8],"#2015158a",.85);
          }
        }
        shade(0,88,34,21,"#2c1817ac");
      }
      if(id===3){
        shade(-32,-6,28,13,"#21121681");
        line([-58,-11,-44,-15,-29,-21,-17,-14],"#251b19de",3.7);
        line([16,-13,30,-16,43,-20,56,-10],"#36201ae3",4.2);
      }
      const lip=[26,21,23,22,24,20][id];
      c.fillStyle=male?"#793932":"#923a32";
      c.beginPath(); c.moveTo(-lip,58);
      c.bezierCurveTo(-14,56,-10,49,0,53);
      c.bezierCurveTo(8,49,14,56,lip,58);
      c.bezierCurveTo(9,67,-11,66,-lip,58);
      c.fill();
      line([-lip-1,58,-8,55,4,57,lip+1,58],"#380f13",2);
      line([-14,60,-6,62,6,62,12,60],"#ffbb988f",1.4);
      if (male)
        for (let j = 0; j < (id===0?2570:580); j++) {
          let x = rand() * 118 - 59,
            y = 45 + rand() * 63;
          if (y + Math.abs(x) * 0.5 > 79 || (y < 53 && Math.abs(x) < 23))
            oval(x, y, .46, .93, "#211b1b9f", .15);
        }
      if (id === 2 || id === 5) line([-67, -31, -56, -28, -58, -10, -54, 15], "#6b1818cc", 1.55);
      c.restore();
    }
    c.fillStyle = "#ecdcca";
    c.fillRect(0, 768, 1024, 256);
    for (let i = 0; i < 180; i++) {
      const x = rand() * 1024,
        y = 772 + rand() * 248;
      line(
        [x - 80, y + 11, x - 47, y, x, y - 8, x + 83, y + 2],
        i % 2 ? "#3925151b" : "#ffffff43",
        2 + rand() * 5,
      );
    }
    for (let i = 0; i < 1350; i++) {
      const x = 1024 * rand(),
        y = 768 + 256 * rand();
      shade(x, y, rand() * 26, rand() * 14, "#322c2b1b");
    }
    for (let i = 0; i < 104; i++) {
      const x = 1024 * rand(),
        y = 781 + rand() * 226;
      line([x - 38, y + 6, x - 25, y, x, y - 12, x + 27, y], "#1c111220", 3);
      line([x - 38, y + 8, x - 25, y + 2, x, y - 10, x + 27, y + 2], "#ebe9db86", 2);
    }
    for(let i=0;i<180;i++){
      const x=rand()*1024,y=777+rand()*228;
      shade(x,y,5+rand()*52,1.4+rand()*3,"#28191365");
      line([x-38,y+1,x-16,y+4,x+12,y+2,x+32,y],"#ffedde65",1);
    }
    for(let i=0;i<48;i++){
      const x=rand()*1024,y=791+rand()*210;
      for(let j=0;j<14;j++)oval(x+rand()*58-29,y+rand()*16-8,rand()*2,rand()*2,"#43160989");
    }
    const data = c.getImageData(0, 0, 1024, 1024);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = (rand() - 0.5) * (i < 3145728 ? 17 : 39);
      for (let k = 0; k < 3; k++) data.data[i + k] += v;
    }
    c.putImageData(data, 0, 0);
  });
  const mat = new T.MeshPhongMaterial({ map, vertexColors: true, shininess: 21, specular: 0x101010 });
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
      // Preserve dark material tones inside the flashlight's near field.
      float lit=length(reflectedLight.directDiffuse)/(length(diffuseColor.rgb)+.001);
      float direct=1./(1.+.38*lit);
      vec3 c=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*direct
          +reflectedLight.directSpecular*min(.38,direct)+reflectedLight.indirectSpecular;
      float top=clamp(.66+dot(normal,normalize(vec3(-.42,.82,.35)))*.52,.31,1.);
      float nearView=1.-smoothstep(2.8,7.,length(vViewPosition));
      float skinZone=smoothstep(.247,.254,vMapUv.y);
      c*=mix(top,.73+.27*top,skinZone);
      // Soft bounce from nearby concrete keeps the lower face readable.
      c+=skinZone*nearView*diffuseColor.rgb*.112;
      vec3 reflected=reflect(-normalize(vViewPosition),normal);
      float rain=pow(max(0.,dot(reflected,normalize(vec3(-.29,.62,.91)))),22.);
      c+=nearView*(.15+.85*skinZone)*rain*vec3(.12,.105,.094);
      c+=vec3(.032,.063,.078)*rim*rim*max(0.,normal.y+.19);
      c*=mix(.88,1.,skinZone);

      float peak=max(c.r,max(c.g,c.b));
      c/=1.+max(0.,peak-.26)*.86;
      outgoingLight=c*vec3(.95,.97,1.)+vec3(.024,.044,.061)*rim*rim;
      #include <opaque_fragment>
    `,
    );
  };
  return mat;
}

function respirator(loft,head) {
  // Folded edges, with a slightly wider middle pleat at the cheek.
  for (let i=0;i<4;i++) {
    const y=1.545+.019*i;
    const r=[.141,.153,.158,.16][i];
    loft(head, i===3?0xa1cfca:0x639c9e, [
      [y,.072,.085,r-.089],
      [y+.004,.078,.091,r-.087],
      [y+.009,.076,.086,r-.087]
    ],16,"pleat");
  }
}
function civilianFringe(loft,id,head,hair) {
  const side=id===2?-1:1;
  for(let j=0;j<14;j++){
    const x=side*(j*.008-.049+.003*Math.sin(j*2.7)), z=.119-x*x*6.5;
    const kink=Math.sin(2.17*j+id);
    const end=(id===1?1.696:id===2?1.68+.012*Math.sin(j*.23):1.684)+.008*Math.sin(j*.39+id)+.007*kink-.024*Math.pow(Math.abs(j-6.5)/6.5,4);
    const sweep=side*((id===2?.029:id===1?.018:.009)+.007*Math.cos(.71*j+id));
    loft(head,j%4?hair:0x493127,[
      [end,.0006,.001,z-.002,x-sweep],
      [id===1?1.711:1.706,.003+.0016*kink,.004,z+.001,x-sweep*.51],
      [1.721,.006+.002*kink,.006,z-.004,x+.002*side],
      [1.743,.008+.003*kink,.008,z-.028,x*.72+sweep*.74],
      [1.765,.003,.004,z-.076,x*.49+.023*side]
    ],5,"fringe");
  }
}
function workKit(id,panel,loft,head,spine){
  if(id===0){
    for(const s of [-1,1]){
      panel(head,0xbba369,s*.049,1.739,.14,.014,.035,.016);
      panel(head,0x3a3228,s*.049,1.741,.149,.006,.007,.005);
      panel(head,0xf2d8a2,s*.066,1.769,.088,.022,.014,.012,s*.4);
    }
    for(let i=-2;i<=2;i++)panel(head,0xb6a876,i*.011,1.744,.168,.0013,.035,.003);
  }
  if(id===1){
    for(const side of [-1,1]){
      loft(spine,0x253535,[
        [1.235,.006,.006,.173,.031*side],[1.267,.006,.006,.173,.074*side],
        [1.388,.007,.007,.163,.096*side],[1.443,.007,.007,.114,.092*side],
        [1.497,.005,.005,.023,.081*side]],6);
      panel(spine,0xbbc2b4,.017*side,1.225,.17,.042,.007,.009,side*.63);
    }
    for(let i=0;i<2;i++){
      const r=i?.015:.021;
      loft(spine,i?0x293636:0xc8c4b0,Array.from({length:7},(_,n)=>{
        const a=(n-3)*.51;
        return [1.192+r*Math.sin(a),r*Math.cos(a),.005,.171+.006*i,0];
      }),8);
    }
    panel(spine,0xa4ada2,0,1.214,.173,.007,.019,.008);
  }
  if(id===2){
    for(const s of [-1,1]){
      panel(head,0x957349,.122*s,1.635,.063,.019,.032,.009);
      panel(head,0xe4cd9b,.122*s,1.64,.068,.012,.004,.005);
    }
  }
}
function castShape(id, low, playerModel=false) {
  const key = playerModel?'raka':id * 2 + Number(low);
  if (castMeshes.has(key)) return castMeshes.get(key);
  const male = id === 0 || id === 3,
    walker = id >= 3,
    doctor = id === 1,
    shoulder = male ? 0.204 : 0.182;
  const coat = playerModel?0x343e43:[0xb96825, 0x337b82, 0x48495f, 0x226144, 0x9b4652, 0xc18c39][id],
    skin = [0xb37552, 0xce9575, 0xb57658, 0xb2785a, 0xb47c61, 0xd09978][id];
  const hair = id === 4 ? 0x776e6a : 0x251f20,
    dark = 0x25262b,
    band = doctor ? 0xd6efec : 0xc6bfa1;
  const pos = [],
    uv = [],
    colors = [],
    indices = [],
    weights = [],
    joints = [],
    bones = [];
  function joint(parent, x, y, z = 0) {
    bones.push({ parent, x, y, z });
    return bones.length - 1;
  }
  const hip = joint(-1, 0, 0.91),
    spine = joint(hip, 0, 1.01),
    head = joint(spine, 0, 1.505, 0.033),
    lids = joint(head, 0, 1.644, 0.12),
    mouth = joint(head,0,1.622,.057),
    brows=[joint(head,-.035,1.662,.116),joint(head,.035,1.662,.116)],
    smile=joint(head,0,1.586,.125);
  function vertex(x, y, z, b, col, k, u, v, other = b, mix = 0) {
    pos.push(x, y, z);
    uv.push(u, v);
    colors.push(k * col.r, k * col.g, k * col.b);
    weights.push(1 - mix, mix, 0, 0);
    joints.push(b, other, 0, 0);
  }
  // Closed garment cross sections. The final two row values blend over a joint.
  function loft(b, tint, rows, n = 10, style = "") {
    const col = new T.Color(tint),
      base = pos.length / 3;
    if (low) n = Math.max(5, Math.floor(n * 0.6));
    for (let i = 0; i < rows.length; i++) {
      const [y, w, d, z = 0, x = 0, other = b, mix = 0] = rows[i];
      for (let j = 0; j <= n; j++) {
        const angle=((j/n)*2-1)*PI,
          a=style==="face"?angle-.45*Math.sin(angle):angle,
          front = Math.cos(a);
        let px = x + w * Math.sin(a),
          pz = z + d * front,
          py = y;
        let value = 0.72 + 0.24 * front,
          u = 0.03 + (0.93 * j) / n,
          v = 0.017 + (0.21 * i) / (rows.length - 1),
          joint2 = other,
          amount = mix, corner = 0;
        if (tint === skin) {
          u = 0.042 + (0.101 * j) / n;
          v = 0.029 + (0.015 * i) / rows.length;
        }
        if (style === "face") {
          const jawWidth = [1.126, 0.96, 0.941, 1.035, 1.009, 0.998][id];
          px *= 1 + (jawWidth - 1) * smooth01((1.628 - y) / 0.074);
          const cheek = smooth01((1.712-y)/.08);
          px*=1+cheek*[.047,-.021,.011,-.025,.069,-.027][id];
          py+=cheek*[.001,.002,-.002,-.006,-.005,.005][id];
          // Lift the jaw toward the ear. Keep the chin in front of the throat.
          py+=.014*(1-front)*smooth01((1.595-y)/.06);
          pz-=.009*(1-front)*smooth01((1.59-y)/.05);
          if (id === 4) py -= 0.004 * smooth01((1.677 - y) / 0.068);
          if (id === 5) pz -= 0.005 * smooth01((1.65 - y) / 0.055);
          const h = (1.644 - y) * 1000,
            xx = Math.abs(px) * 1000;
          const g = (x0, y0, dx, dy) => Math.exp(-(((xx - x0) / dx) ** 2 + ((h - y0) / dy) ** 2));
          if (front > 0) {
            const eye = g(32, 0, 19, 9);
            pz +=
              front *
              ([.023,.019,.022,.021,.02,.018][id] * g(0, 27, 11, 12) +
                0.013 * g(0, 10, 9, 25) +
                0.006 * g(10, 31, 6, 5) +
                [.003,.004,.006,.002,.005,.007][id]*g(36,21,26,17) -
                0.006 * eye +
                0.009 * g(33, -13, 25, 8) +
                0.007 * g(8, 56, 19, 7) -
                .003*g(0,58,18,2) - .003*g(19,40,5,13) +
                .004*g(31,4,16,4) - .0015*g(42,45,22,16) +
                0.006 * g(0, 89, 25, 13));
            value = (0.56 + 0.44 * front) * (1 - 0.15 * eye - 0.22 * g(6, 37, 13, 5));
            if(Math.abs(h)<12 && xx>9 && xx<57){
              joint2=lids;
              const socket=smooth01((xx-9)/9)*smooth01((57-xx)/8);
              amount=socket*smooth01((12-Math.abs(h))/4);
            }
            if(h<=-12&&h>=-39&&xx<69){
              joint2=brows[px>0?1:0];
              amount=smooth01((-h-8)/6)*smooth01((39+h)/14)*smooth01((69-xx)/20)*smooth01(xx/13);
            }
            if(h>39 && xx<57){
              joint2=mouth;
              amount=smooth01((h-56)/3.6)*smooth01((57-xx)/28);
              if(h>54&&h<63)value*=1-.8*g(0,57.8,16,2.25);
              if(h<79){
                corner=g(22,58,13,11)*smooth01(xx/18);
                amount*=1-.85*corner;
                corner=Math.min(corner,1-amount);
              }
            }
          } else value = 0.58;
          u = (320 * (id % 3) + 160 + clamp(px * 1600, -158, 158)) / 1024;
          v = 1 - (384 * Math.floor(id / 3) + clamp(186 + h * 1.32, 2, 382)) / 1024;
        } else if (style === "cloth") {
          const fold = Math.sin(7 * a + py * 33) * Math.cos(5 * a + py * 21);
          value *= .93+.19*fold;
          if (b===spine && y>1.1) {
            const shadow = Math.exp(-(((Math.abs(px)-.134)/.024)**2));
            value *= 1-.33*shadow-.32*smooth01((y-1.375)/.105);
          }
          if (b!==spine) value*=.74+.26*smooth01((y-.13)/.44);
          pz += fold * 0.006;
          py += 0.007 * Math.sin(4 * a + y * 14);
        } else if (style==="pleat"||style==="mask"){
          joint2=mouth;
          amount=smooth01((1.623-y)/.072)*(.38+.62*Math.max(0,front));
          if(style==="pleat"){
          py += .008*Math.abs(Math.sin(a))+.002*Math.sin(a*3);
          value *= i===0 ? .48 : i===1 ? 1.2 : .86;
          }
        } else if (style === "fringe") {
          value *= .72+.22*Math.sin(3*a+y*31);
        } else if (style === "hair") {
          value *= 0.63 + 0.28 * Math.sin(13 * a + y * 19);
          py += 0.006 * Math.sin(a * 6);
        }
        vertex(px, py, pz, b, col, value, u, v, joint2, amount);
        if(corner>0){
          joints[joints.length-2]=smile;
          weights[weights.length-2]=corner;
          weights[weights.length-4]-=corner;
        }
        if (i && j) {
          const k = base + i * (n + 1) + j;
          indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
      }
    }
  }
  function panel(b, c, x, y, z, w, h, d, rz = 0, rx = 0) {
    const geom = boxG,
      idx = geom.index,
      verts = geom.attributes.position,
      base = pos.length / 3;
    const col = new T.Color(c),
      vec = new V(),
      rot = new T.Euler(rx, 0, rz);
    for (let i = 0; i < verts.count; i++) {
      vec.set(verts.getX(i) * w, verts.getY(i) * h, verts.getZ(i) * d).applyEuler(rot);
      vertex(
        x + vec.x,
        y + vec.y,
        z + vec.z,
        b,
        col,
        0.79 + verts.getY(i) * 0.3,
        0.38 + verts.getX(i) * 0.15,
        0.12 + verts.getY(i) * 0.16,
      );
    }
    for (let i = 0; i < idx.count; i++) indices.push(base + idx.getX(i));
  }
  const width = male ? 1 : id === 4 ? 0.97 : 0.91;
  loft(
    hip,
    0x313841,
    [
      [0.828, 0.119, 0.091],
      [0.88, 0.18, 0.117],
      [0.932, 0.173, 0.119],
      [1.031, 0.143, 0.112],
    ],
    12,
  );
  loft(
    spine,
    coat,
    [
      [0.93, 0.176, 0.135, 0, 0, hip, 1],
      [0.969, 0.196, 0.147, 0, 0, hip, 0.87],
      [1.013, 0.177, 0.14, 0, 0, hip, 0.5],
      [1.057, 0.169, 0.126],
      [1.105, 0.17, 0.141],
      [1.138, 0.163, 0.127],
      [1.209, 0.176, 0.131],
      [1.297, 0.195 * width, 0.145, 0.008],
      [1.372, 0.208 * width, 0.128, 0.004],
      [1.413, 0.218 * width, 0.112],
      [1.451, 0.173, 0.09],
      [1.487, 0.073, 0.068, 0.012],
    ],
    16,
    "cloth",
  );
  if (!walker) {
    loft(
      spine,
      dark,
      [
        [0.964, 0.199, 0.16],
        [0.98, 0.2, 0.16],
        [1.012, 0.187, 0.153],
      ],
      14,
    );
    panel(spine, 0x85837a, 0, 0.991, 0.164, 0.075, 0.043, 0.013);
  }
  loft(
    spine,
    skin,
    [
      [1.41, 0.091, 0.081, 0.019],
      [1.493, 0.059, 0.065, 0.024],
      [1.574, 0.052, 0.063, 0.029, 0, head, 1],
    ],
    10,
  );
  loft(
    spine,
    doctor ? 0x204a52 : dark,
    [
      [1.437, 0.102, 0.089, 0.012],
      [1.475, 0.093, 0.083, 0.012],
      [1.504, 0.077, 0.074, 0.012],
    ],
    14,
  );
  if (walker) {
    loft(
      spine,
      0x383c39,
      [
        [0.991, 0.149, 0.093, -0.174],
        [1.039, 0.199, 0.099, -0.184],
        [1.324, 0.208, 0.108, -0.176],
        [1.426, 0.149, 0.083, -0.156],
        [1.436, 0.062, 0.031, -0.151],
      ],
      10,
      "cloth",
    );
    panel(spine, coat, 0, 1.164, -0.279, 0.28, 0.197, 0.058);
    panel(spine, band, 0, 1.202, -0.311, 0.26, 0.027, 0.008);
  }
  const arms = [],
    legs = [];
  for (const s of [-1, 1]) {
    const a = s * 0.097,
      thigh = joint(hip, a, 0.91),
      knee = joint(thigh, a, 0.492),
      ankle = joint(knee, a, 0.092);
    legs.push([thigh, knee, ankle]);
    loft(
      thigh,
      doctor ? 0x23444e : 0x363e47,
      [
        [0.119, 0.062, 0.062, 0, a, ankle, 1],
        [0.177, 0.072, 0.069, 0, a, knee, 1],
        [0.214, 0.068, 0.062, -0.01, a, knee, 1],
        [0.31, 0.083, 0.089, -0.011, a, knee, 1],
        [0.439, 0.075, 0.081, 0, a, knee, 0.95],
        [0.48, 0.081, 0.092, 0.016, a, knee, 0.68],
        [0.519, 0.077, 0.09, 0.013, a, knee, 0.23],
        [0.558, 0.084, 0.095, 0.008, a],
        [0.691, 0.097, 0.105, 0.006, a],
        [0.837, 0.103, 0.13, 0, a],
        [0.94, 0.082, 0.096, 0, a, hip, 0.7],
      ],
      10,
      "cloth",
    );
    loft(
      ankle,
      0x20242a,
      [
        [0.005, 0.067, 0.142, 0.052, a],
        [0.034, 0.073, 0.151, 0.051, a],
        [0.071, 0.069, 0.149, 0.05, a],
        [0.104, 0.061, 0.104, 0.018, a],
        [0.169, 0.059, 0.073, 0, a],
      ],
      10,
    );
    if (!low)
      for (let l = 0; l < 3; l++)
        panel(ankle, 0x676058, a, 0.091 + l * 0.011, 0.151 - l * 0.024, 0.083, 0.007, 0.011);
    const x = s * shoulder,
      arm = joint(spine, x, 1.399),
      fore = joint(arm, x + s * 0.037, 1.108),
      hand = joint(fore, x + s * 0.039, 0.855);
    arms.push([arm, fore, hand]);
    const wx = x + s * 0.039;
    loft(
      arm,
      coat,
      [
        [1.125, 0.067, 0.073, 0, wx],
        [1.176, 0.078, 0.079, 0, wx],
        [1.235, 0.07, 0.078, 0, x + s * 0.027],
        [1.331, 0.081, 0.085, 0, x + s * 0.013],
        [1.405, 0.081, 0.097, 0, x],
        [1.45, 0.061, 0.083, 0, x - s * 0.019],
        [1.463, 0.021, 0.038, 0, x - s * 0.025],
      ],
      10,
      "cloth",
    );
    if (id !== 4 && id !== 5)
      loft(
        arm,
        doctor ? 0x284e54 : band,
        [
          [1.175, 0.084, 0.085, 0, wx],
          [1.206, 0.084, 0.086, 0, wx],
        ],
        10,
      );
    loft(
      fore,
      walker || id === 2 ? coat : skin,
      [
        [0.829, 0.038, 0.036, 0, wx, hand, 0.64],
        [0.91, 0.043, 0.041, 0, wx],
        [1.021, 0.061, 0.056, 0, wx],
        [1.091, 0.06, 0.061, 0, wx],
        [1.155, 0.061, 0.066, 0, wx, arm, 0.83],
      ],
      9,
    );
    if (!low && doctor) {
      loft(fore,0x92c0c0,[
        [.812,.038,.04,0,wx,hand,.95],
        [.856,.047,.047,0,wx,hand,.53],
        [.864,.044,.045,0,wx],
        [.872,.042,.043,0,wx]
      ],10);
    }
    const glove=doctor?0x9ec6c5:playerModel?0x3b3531:skin;
    loft(hand,glove,[
      [.745,.014,.029,.004,wx-.005*s],
      [.759,.022,.045,.004,wx-.004*s],
      [.789,.024,.047,.002,wx],
      [.818,.029,.039,.002,wx],
      [.841,.031,.032,0,wx],
      [.858,.032,.033,0,wx,fore,.26]
    ],low?7:10);
    if(!low)loft(hand,glove,[
      [.757,.006,.009,.016,wx-.018*s],
      [.778,.015,.02,.022,wx-.016*s],
      [.804,.013,.017,.021,wx-.015*s],
      [.829,.006,.009,.013,wx-.019*s]
    ],7);
    const curls=[];
    for(let j=0;j<4;j++){
      const z=.034-j*.021;
      const h=[.071,.081,.075,.061][j];
      const base=.766-(j===3?.009:0);
      const flex=joint(hand,wx,base,z);
      curls.push(flex);
      const rows=[];
      const span=low?[1,.54,.02]:mobile?[1,.9,.55,.29,0]:[1,.94,.74,.55,.39,.13,0];
      for(const u of span){
        const radius=(.0106-.0036*u+.001*Math.cos(u*PI*4))*(u===1?.32:1);
        rows.push([base-u*h,radius,radius*.931,z+(.002-j*.0013)*u,
          wx-s*(.002+.004*u+.016*u*u*u),hand,smooth01((.28-u)*4)]);
      }
      loft(flex,glove,rows,low||mobile?5:6);
    }
    arms.at(-1).curls=curls;
    loft(
      hand,
      glove,
      [
        [.742,.003,.005,.061,wx-s*.035],
        [.749,.01,.012,.063,wx-s*.031],
        [.763,.012,.012,.059,wx-s*.022],
        [.777,.014,.014,.055,wx-s*.017],
        [.803,.019,.022,.035,wx-s*.009],
        [.822,.011,.014,.026,wx],
      ],
      6,
    );
    if(!low){
      const cuff=doctor?0x609691:playerModel?0x242628:walker?0x303330:band;
      loft(fore,cuff,[
        [.841,.041,.043,0,wx,hand,.61],
        [.845,.045,.045,0,wx,hand,.52],
        [.861,.046,.046,0,wx,hand,.38],
        [.864,.043,.043,0,wx,hand,.28]
      ],10);
      if(!mobile)for(let j=0;j<3;j++){
        const z=.024-j*.022;
        loft(hand,doctor?0x8ba9ab:playerModel?0x2d2d2a:0xb17d60,[
          [.762,.002,.003,z,wx+s*.015],
          [.781,.003,.004,z*.95,wx+s*.022],
          [.811,.003,.002,z*.63,wx+s*.026],
          [.829,.001,.002,z*.45,wx+s*.028]
        ],5);
      }
    }
    if (!walker && s === -1) {
      panel(hand,dark,wx+.043,.749,.015,.045,.129,.063);
      panel(hand,0x44726b,wx+.043,.774,-.017,.037,.043,.003);
      panel(hand,0x181c1c,wx+.051,.635,.037,.012,.107,.013);
      if(!low){
        for(let k=0;k<5;k++)panel(hand,0x555650,wx+.043,.731-.006*k,.047,.036,.002,.003);
        panel(hand,0xc34d36,wx+.033,.786,.047,.015,.009,.004);
        panel(hand,0x97936e,wx+.053,.786,.047,.009,.009,.004);
      }
    }
    // Stitched harness follows the chest curve, with a folded collar and pockets.
    const strap = walker ? 0x423728 : 0x293336;
    loft(
      spine,
      strap,
      [
        [1.013, 0.021, 0.012, 0.11, s * 0.121],
        [1.144, 0.019, 0.014, 0.117, s * 0.133],
        [1.319, 0.023, 0.015, 0.137, s * 0.124],
        [1.412, 0.021, 0.013, 0.097, s * 0.133],
        [1.461, 0.025, 0.043, 0.021, s * 0.119],
      ],
      6,
    );
    panel(spine, 0x978875, s * 0.125, 1.291, 0.147, 0.047, 0.048, 0.011);
    panel(spine, strap, s * 0.125, 1.291, 0.155, 0.031, 0.031, 0.005);
    if (walker) continue;
    panel(spine, coat, s * 0.079, 1.196, 0.137, 0.106, 0.123, 0.033);
    panel(spine, dark, s * 0.079, 1.239, 0.156, 0.104, 0.023, 0.009);
    panel(spine, coat, s * 0.079, 1.244, 0.162, 0.11, 0.019, 0.009);
    panel(
      spine,
      doctor ? 0x204e51 : coat,
      s * 0.057,
      1.402,
      0.116,
      0.042,
      0.154,
      0.023,
      s * -0.59,
      -0.37,
    );
  }
  if (!walker) {
    panel(spine, dark, 0, 1.182, 0.153, 0.012, 0.35, 0.019);
    if (!low) {
      for (let i = 0; i < 22; i++)
        panel(spine, 0x928b79, 0, 1.039 + i * 0.014, 0.164, 0.008, 0.004, 0.004);
      for (let s of [-1, 1]) {
        panel(spine, 0x2e312c, 0.124 * s, 1.342, 0.144, 0.014, 0.069, 0.02);
        for (let k = 0; k < 4; k++)
          panel(spine, band, 0.124 * s, 1.322 + 0.014 * k, 0.156, 0.006, 0.006, 0.004);
        panel(spine, 0x8f8980, s * 0.078, 1.236, 0.17, 0.014, 0.013, 0.004);
      }
    }

    panel(spine, 0xe6e1d4, 0.069, 1.344, 0.159, 0.077, 0.056, 0.006);
    if (doctor)
      for (let i = 0; i < 2; i++)
        panel(spine, 0xac291c, 0.069, 1.344, 0.165, i ? 0.044 : 0.013, i ? 0.013 : 0.044, 0.005);
    else
      for (let i = 0; i < 3; i++)
        panel(spine, 0x444947, 0.067, 1.353 - i * 0.01, 0.164, 0.056, 0.006, 0.002);
  } else if (playerModel) {
    panel(spine,0x191d20,0,1.188,.154,.018,.456,.013);
    for(const s of [-1,1]){
      panel(spine,0x282d27,.123*s,1.279,.128,.047,.39,.043,-s*.095);
      panel(spine,0xc08b44,.123*s,1.308,.156,.052,.027,.018);
      panel(spine,0x655545,.093*s,1.09,.143,.139,.105,.05);
      for(let i=0;i<3;i++)panel(spine,0x282523,.093*s,1.055+i*.034,.132,.01,.056);
    }
    for(let i=0;i<2;i++)panel(spine,i?0xbf3622:0xece8da,-.071,1.363+i*.019,.165,.061,.019,.006);
  } else if (id === 3) {
    // Iwan wears a green courier shell with reflective shoulders.
    loft(
      spine,
      0x1f302b,
      [
        [0.921, 0.174, 0.133],
        [0.958, 0.202, 0.152],
        [1.002, 0.191, 0.145],
      ],
      14,
    );
    loft(
      spine,
      0x9fcc8a,
      [
        [1.318, 0.203, 0.158, 0.008],
        [1.362, 0.211, 0.153, 0.012],
      ],
      16,
    );
    panel(spine, 0x121719, 0, 1.203, 0.158, 0.019, 0.459, 0.016);
    for (let s of [-1, 1]) panel(spine, dark, s * 0.094, 1.115, 0.128, 0.016, 0.132, 0.013, -s * 0.63);
  } else if (id === 4) {
    // A draped scarf and reading glasses distinguish Mrs. Yati.
    const wine = 0x783b48;
    loft(
      spine,
      wine,
      [
        [1.304, 0.14, 0.129, 0.014],
        [1.389, 0.215, 0.146, 0.011],
        [1.456, 0.194, 0.135],
        [1.506, 0.112, 0.12],
        [1.528, 0.092, 0.096],
      ],
      18,
      "cloth",
    );
    loft(
      spine,
      0xb8776a,
      [
        [1.429, 0.189, 0.14],
        [1.448, 0.194, 0.141],
        [1.457, 0.19, 0.129],
      ],
      16,
    );
    loft(
      spine,
      0x9f5458,
      [
        [0.935, 0.033, 0.014, 0.15, -0.062],
        [1.168, 0.052, 0.032, 0.134, -0.082],
        [1.339, 0.051, 0.027, 0.144, -0.071],
        [1.46, 0.047, 0.045, 0.104, -0.083],
      ],
      9,
      "cloth",
    );
    for (let s of [-1, 1]) {
      const base=pos.length/3,segments=low?12:22;
      const bronze=new T.Color(0x695245);
      for(let j=0;j<segments;j++){
        const a=j*2*PI/segments,x=Math.cos(a),y=Math.sin(a);
        for(let k=0;k<4;k++){
          const b=k*PI/2,r=Math.cos(b)*.00168;
          vertex(.036*s+(.029+r)*x,1.641+(.019+r)*y,.123-.005*s*x+.0016*Math.sin(b),
            head,bronze,.74+.25*y+.34*Math.sin(b),.37,.127);
          const here=base+j*4,there=base+(j+1)%segments*4,l=(k+1)%4;
          indices.push(here+k,there+k,there+l,here+k,there+l,here+l);
        }
      }
      panel(head,0x806548,s*.068,1.644,.118,.009,.005,.005);
      panel(head,dark,s*.071,1.644,.067,.004,.004,.104);
    }
    panel(head,0x70533c,0,1.644,.129,.017,.003,.004);
  } else {
    loft(
      spine,
      0xac7834,
      [
        [1.332, 0.097, 0.147],
        [1.44, 0.18, 0.151],
        [1.491, 0.153, 0.15, -0.016],
        [1.528, 0.149, 0.143, -0.037],
        [1.566, 0.106, 0.126, -0.064],
      ],
      14,
      "cloth",
    );
    for (let s of [-1, 1]) {
      panel(spine, 0xd9c9a8, s * 0.043, 1.352, 0.156, 0.006, 0.158, 0.008, -s * 0.12);
      panel(spine, dark, s * 0.053, 1.276, 0.153, 0.009, 0.022, 0.009);
    }
    loft(
      spine,
      0x8d5c2c,
      [
        [0.941, 0.199, 0.153],
        [0.986, 0.201, 0.153],
      ],
      12,
    );
    loft(
      spine,
      0xbd8a43,
      [
        [1.028, 0.126, 0.026, 0.119],
        [1.081, 0.144, 0.033, 0.126],
        [1.162, 0.081, 0.017, 0.135],
      ],
      12,
    );
  }
  const profile = [
    [1.527, 0.016, 0.022, 0.079],
    [1.532, 0.034, 0.044, 0.065],
    [1.543, 0.049, 0.067, 0.05],
    [1.559, 0.062, 0.083, 0.035],
    [1.573, 0.069, 0.096, 0.026],
    [1.59, 0.075, 0.103, 0.018],
    [1.606, 0.079, 0.106, 0.012],
    [1.624, 0.084, 0.11, 0.012],
    [1.644, 0.085, 0.106, 0.009],
    [1.663, 0.084, 0.109, 0.009],
    [1.69, 0.083, 0.103, 0.009],
    [1.724, 0.076, 0.09, 0.003],
    [1.747, 0.05, 0.069, 0],
    [1.76, 0.001, 0.001, 0],
  ];
  const skull = [];
  for (let j = 1; j < profile.length; j++) {
    const count = low ? 1 : j < 5 || j > 10 ? 2 : mobile ? 3 : 4;
    for (let k = 0; k < count; k++)
      skull.push(profile[j - 1].map((v, i) => v + ((profile[j][i] - v) * k) / count));
  }
  skull.push(profile.at(-1));
  if(!low){
    for(const y of [1.584,1.586,1.588,1.637,1.651]){
      const idx=skull.findIndex(row=>row[0]>y),a=skull[idx-1],b=skull[idx];
      if(Math.min(y-a[0],b[0]-y)>.0005)skull.splice(idx,0,a.map((v,j)=>v+(b[j]-v)*(y-a[0])/(b[0]-a[0])));
    }
  }
  loft(head, 0xffffff, skull, low ? 28 : mobile ? 32 : 42, "face");
  for (let s of [-1, 1]) {
    loft(
      head,
      skin,
      [
        [1.599, 0.005, 0.012, 0.016, 0.082 * s],
        [1.622, 0.015, 0.021, 0.011, 0.084 * s],
        [1.649, 0.016, 0.017, 0.006, 0.084 * s],
        [1.66, 0.009, 0.014, 0.005, 0.081 * s],
      ],
      7,
    );
    loft(
      head,
      hair,
      [
        [1.637, 0.013, 0.021, 0.019, 0.081 * s],
        [1.69, 0.025, 0.062, 0.021, 0.072 * s],
        [1.724, 0.014, 0.051, 0.019, 0.067 * s],
      ],
      8,
      "hair",
    );
    if (id === 2 || id === 5 || id === 4) {
      loft(
        head,
        hair,
        [
          [id === 4 ? 1.506 : id===2?1.455:1.342, 0.024, 0.035, -0.11, 0.087 * s],
          [1.536, id===2?.027:.048, id===2?.05:.097, -0.055, 0.083 * s],
          [1.674, 0.036, 0.082, -0.019, 0.077 * s],
          [1.72, 0.019, 0.048, -0.015, 0.063 * s],
        ],
        9,
        "hair",
      );
    }
    if (doctor) {
      panel(head, 0xb6d3cb, 0.077 * s, 1.614, 0.055, 0.005, 0.005, 0.09, 0, 0.49);
    }
  }
  loft(
    head,
    hair,
    [
      [1.557, 0.053, 0.043, -0.041],
      [1.598, 0.083, 0.058, -0.048],
      [1.683, 0.09, 0.089, -0.033],
      [1.734, 0.077, 0.079, -0.014],
      [1.767, 0.014, 0.017, -0.013],
    ],
    14,
    "hair",
  );
  loft(
    head,
    hair,
    [
      [id===1?1.698:1.691, 0.086, 0.11, 0.01],
      [1.72, 0.088, 0.11, 0.009],
      [1.753, 0.064, 0.079, 0.002],
      [1.773, 0.023, 0.039, -0.014],
      [1.777, 0.001, 0.001, -0.014],
    ],
    18,
    "hair",
  );
  if (!low && !male && id !== 4)
    for (let i = 0; i < (id===1?7:mobile?16:27); i++) {
      const a = 0.62 + ((i * 2.399) % 5.02),
        sn = Math.sin(a),
        cs = Math.cos(a);
      const x = sn * 0.087,
        z = 0.012 + cs * 0.111,
        len = 0.033 + (id===1?.018:id===2?.054:.11) * Math.pow(Math.sin(i * 2.73), 2);
      loft(
        head,
        i % 3 ? hair : 0x3c3029,
        [
          [1.704 - len, 0.001, 0.002, z + 0.009, x - 0.014],
          [1.698 - len * 0.42, 0.006, 0.006, z + 0.008, x],
          [1.715, 0.009, 0.013, z, x],
          [1.751, 0.003, 0.004, z * 0.74, x * 0.62],
        ],
        5,"fringe",
      );
    }
  if (id === 0) {
    loft(
      head,
      0xd1872c,
      [
        [1.704, 0.104, 0.134, 0.011],
        [1.721, 0.11, 0.131, 0.009],
        [1.778, 0.089, 0.112, 0.002],
        [1.803, 0.065, 0.082, 0.002],
        [1.81, 0.002, 0.012, 0],
      ],
      18,
    );
    loft(
      head,
      0xf4a33b,
      [
        [1.697, 0.12, 0.171, 0.029],
        [1.707, 0.121, 0.171, 0.029],
        [1.714, 0.108, 0.127, 0.009],
      ],
      18,
    );
    loft(
      head,
      dark,
      [
        [1.719, 0.111, 0.133, 0.009],
        [1.747, 0.108, 0.129, 0.008],
      ],
      18,
    );
    panel(head, dark, 0, 1.743, 0.143, 0.082, 0.052, 0.037);
    panel(head, 0xfff9c1, 0, 1.744, 0.164, 0.061, 0.034, 0.006);
  } else if (doctor) {
    loft(
      head,
      hair,
      [
        [1.603, 0.021, 0.023, -0.138],
        [1.671, 0.069, 0.068, -0.137],
        [1.723, 0.057, 0.053, -0.133],
        [1.742, 0.001, 0.001, -0.139],
      ],
      12,
      "hair",
    );
    loft(
      head,
      0x88bab4,
      [
        [1.516, 0.037, 0.043, 0.088],
        [1.54, 0.069, 0.066, 0.076],
        [1.574, 0.077, 0.092, 0.06],
        [1.6, 0.077, 0.096, 0.061],
        [1.614, 0.074, 0.096, 0.063],
        [1.629, 0.029, 0.042, 0.112],
      ],
      16,"mask",
    );
    if (!low) respirator(loft,head);
  } else if (id === 2) {
    for (let s of [-1, 1]) {
      loft(
        head,
        0x242a31,
        [
          [1.571, 0.013, 0.024, 0.009, 0.116 * s],
          [1.636, 0.032, 0.061, 0.01, 0.114 * s],
          [1.689, 0.021, 0.041, 0.01, 0.117 * s],
        ],
        12,
      );
      panel(head, 0x272729, s * 0.113, 1.682, 0.011, 0.018, 0.109, 0.034, s * 0.17);
    }
    panel(head, dark, 0.091, 1.602, 0.099, 0.008, 0.006, 0.169, 0, 0.36);
    panel(head, dark, 0.088, 1.574, 0.17, 0.041, 0.019, 0.032);
    for (let s of [-1, 1])
      loft(
        head,
        0x835135,
        [
          [1.579, 0.012, 0.021, 0.009, 0.118 * s],
          [1.633, 0.027, 0.054, 0.01, 0.114 * s],
          [1.692, 0.013, 0.031, 0.01, 0.117 * s],
        ],
        10,
      );
  } else if(playerModel){
    civilianFringe(loft,2,head,hair);
    for(let i=-5;i<=5;i++){
      panel(head,0x251e19,i*.014,1.575+Math.abs(i)*.008,.104-i*i*.0012,.019,.041,.017,-i*.089);
    }
  } else if (id === 3) {
    loft(
      head,
      0x182e26,
      [
        [1.686, 0.096, 0.121, 0.009],
        [1.751, 0.093, 0.119, 0.003],
        [1.784, 0.038, 0.052, 0],
        [1.788, 0.003, 0.003, 0],
      ],
      14,
    );
    panel(head, 0x243631, 0, 1.691, 0.124, 0.158, 0.012, 0.126, 0, 0.106);
  }
  if(!low){
    workKit(id,panel,loft,head,spine);
    // Side-swept fringe follows the head instead of the torso.
    if(id===1||id===2||id===5){
      civilianFringe(loft,id,head,hair);
    }
    if(id===3&&!playerModel){
      panel(head,0x97d798,0,1.731,.128,.052,.012,.006,.24);
      panel(head,0x97d798,0,1.718,.13,.035,.006,.006,.24);
    }
    if(id===5){
      panel(head,0xd7b89b,-.044,1.617,.116,.036,.012,.005,-.42);
      panel(head,0xa9765e,-.044,1.617,.119,.014,.01,.002,-.42);
    }
    // Back seams and shoulder hardware are visible while guiding a survivor.
    for(const s of [-1,1]){
      if(walker){
        panel(spine,0x1d2421,s*.133,1.17,-.307,.021,.218,.017);
        panel(spine,0x6f7058,s*.133,1.118,-.319,.034,.043,.009);
        panel(spine,0x272729,s*.133,1.116,-.327,.021,.021,.006);
        panel(spine,0x393934,s*.169,1.259,-.235,.025,.015,.136);
        panel(spine,0x312e27,s*.117,1.372,-.224,.04,.077,.054,s*-.35);
      } else {
        panel(spine,dark,s*.152,1.071,.108,.063,.143,.073,s*-.067);
        panel(spine,0x53504a,s*.152,1.091,.152,.06,.027,.012);
        panel(spine,0xb7ae99,s*.152,1.088,.159,.014,.014,.008);
      }
      const arm=arms[s===-1?0:1][1], x=(shoulder+.039)*s;
      const sleeve=walker||id===2;
      loft(arm,sleeve?coat:0x382d28,[
        [.853,.044,.046,0,x],[.866,.046,.048,0,x],
        [.889,.045,.047,0,x],[.897,.042,.042,0,x]
      ],10);
      if(s===1){
        panel(arm,0x1b2223,x,.876,.046,.047,.043,.014);
        panel(arm,0xa1aaa0,x,.876,.055,.032,.031,.005);
        panel(arm,dark,x-.002,.88,.059,.003,.022,.003,-.47);
      }
      if(sleeve){
        for(let k=0;k<3;k++){
          const y=1.016+k*.039;
          loft(arm,coat,[[y,.055,.05,0,x],[y+.012,.066,.064,.002,x],[y+.031,.057,.057,0,x]],10,"cloth");
        }
      }
    }
    if(walker){
      panel(spine,dark,0,1.267,-.312,.238,.013,.012);
      panel(spine,0xa3997d,.075,1.253,-.323,.011,.042,.007,-.34);
      panel(spine,0xc1b696,-.04,1.14,-.312,.081,.04,.006,.09);
      for(let j=0;j<3;j++)panel(spine,0x342f2b,-.041,1.15-j*.009,-.317,.058,.004,.005,.09);
    }else{
      // Emergency handset grille and push-to-talk switch.
      const h=arms[0][2],x=-shoulder-.014;
      for(let j=0;j<5;j++)panel(h,0x121112,x,.69+j*.007,.001,.051,.003,.004);
      panel(h,0xc75129,x+.039,.725,.02,.009,.029,.022);
    }
  }
  const geo = new T.BufferGeometry();
  for (const [name, data, n] of [
    ["position", pos, 3],
    ["color", colors, 3],
    ["uv", uv, 2],
    ["skinWeight", weights, 4],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, n));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(joints, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.boundingSphere = new T.Sphere(new V(0, 1, 0), 1.43);
  const result = { geo, bones, arms, legs, head, hip, spine, lids, mouth, brows, smile };
  castMeshes.set(key, result);
  return result;
}
function survivor(look, walker = false, playerModel=false) {
  const id = look + (walker ? 3 : 0),
    root = group(scene);
  root.scale.setScalar([1.015, 0.971, 0.986, 1, 0.945, 0.954][id]);
  const form = castShape(id, !playerModel,playerModel);
  castMaterial ??= makeCastMaterial();
  const model = new T.SkinnedMesh(form.geo, castMaterial);
  root.add(model);
  const rig = form.bones.map(() => new T.Bone());
  form.bones.forEach(({ parent, x, y, z }, i) => {
    const p = form.bones[parent];
    (rig[parent] || model).add(rig[i]);
    rig[i].position.set(x - (p?.x || 0), y - (p?.y || 0), z - (p?.z || 0));
  });
  model.bind(new T.Skeleton(rig));
  model.boundingSphere = form.geo.boundingSphere;
  const limbs = (rows) =>
    rows.map(row => {
      const [a,b,c]=row;
      if(row.curls){
        const side=row===form.arms[0]?-1:1;
        rig[a].curls=row.curls.map((n,i)=>{
          rig[n].rotation.z=-side*((!walker&&side<0?.187:.089)+i*.064);
          return rig[n];
        });
      }
      rig[a].knee = rig[b];
      rig[a].end = rig[c];
      return rig[a];
    });
  const arms = limbs(form.arms),
    legs = limbs(form.legs);
  arms[0].knee.rotation.x = walker ? -0.41 : -1.77;
  arms[1].knee.rotation.x = -0.36;
  const shade = flat(root, shadow, 0, 0.023, 0, 1.34, 1.01);
  return {
    root,
    id,
    model,
    shade,
    hip: rig[form.hip],
    spine: rig[form.spine],
    head: rig[form.head],
    lids: rig[form.lids],
    mouth: rig[form.mouth],
    smile:rig[form.smile],
    brows:form.brows.map(i=>rig[i]),
    arm: arms[0],
    arms,
    legs,
  };
}
// Hand-to-head contact in spine space. The hinge pole keeps the elbow
// outside the rib cage as the head turns. All scratch space is reused.
const receiverReach = new THREE.Vector3(), receiverPole = new THREE.Vector3(),
  receiverAxis = new THREE.Vector3(), receiverJoint = new THREE.Vector3(),
  receiverTip = new THREE.Vector3(), receiverRot = new THREE.Quaternion(),
  receiverGrip = new THREE.Quaternion(), receiverTurn = new THREE.Quaternion(),
  receiverEuler = new THREE.Euler();
function holdReceiver(r,side,amount) {
  if(amount<=0)return;
  const a=r.arms[side>0?1:0], b=a.knee, c=a.end;
  const radio=side<0;
  receiverGrip.copy(r.head.quaternion).multiply(receiverRot.setFromEuler(
    receiverEuler.set(-PI-.16,side*.12,-side*.12)));
  receiverTip.set(radio?.025:0,radio?-.104:-.093,radio?.025:.012).applyQuaternion(receiverGrip);
  receiverReach.set(side*(radio?.135:.164),.122,radio?.03:-.01)
    .applyQuaternion(r.head.quaternion).add(r.head.position).sub(receiverTip).sub(a.position);
  const length=receiverReach.length(), upper=b.position.lengthSq(), lower=c.position.lengthSq();
  receiverAxis.copy(receiverReach).normalize();
  receiverPole.set(side*.34,-.97,.58);
  receiverPole.addScaledVector(receiverAxis,-receiverAxis.dot(receiverPole)).normalize();
  const along=(length*length+upper-lower)/(2*length);
  receiverJoint.copy(receiverAxis).multiplyScalar(along)
    .addScaledVector(receiverPole,Math.sqrt(Math.max(0,upper-along*along)));
  receiverRot.setFromUnitVectors(receiverTip.copy(b.position).normalize(),receiverPole.copy(receiverJoint).normalize());
  // Put the bend in the elbow, keeping the sleeve from twisting shut.
  receiverReach.sub(receiverJoint).normalize();
  receiverPole.copy(receiverReach).applyQuaternion(receiverTurn.copy(receiverRot).invert());
  const roll=Math.atan2(receiverTip.y*receiverPole.x-receiverTip.x*receiverPole.y,receiverPole.z);
  receiverRot.multiply(receiverTurn.setFromAxisAngle(receiverTip,roll));
  a.quaternion.slerp(receiverRot,amount);
  receiverTurn.copy(receiverRot).invert();
  receiverReach.applyQuaternion(receiverTurn);
  receiverRot.setFromUnitVectors(receiverTip.copy(c.position).normalize(),receiverReach);
  b.quaternion.slerp(receiverRot,amount);
  receiverTurn.premultiply(receiverRot.invert()).multiply(receiverGrip);
  c.quaternion.slerp(receiverTurn,amount);
}
// Sample a small window of the existing decoded line. No analyser, new
// voice files or node graph. A borrowed voice never animates a survivor.
function eyelidOpen(t,id,strain){
  const phase=(t+id*1.721)%(6.7+id*.34);
  function close(at){
    const dt=phase-at;
    return Math.pow(Math.max(0,1-Math.abs(dt)*(dt<0?12:6.7)),1.38);
  }
  return .99-.96*Math.max(close(.16),close(2.93+.11*id),strain*close(.46));
}
function speakingLevel(id) {
  const buf=talking?.source?.buffer;
  if(!buf || talking.actor || !talking.line)return 0;
  const who=["BAYU","MIRA","RATIH","IWAN","YATI","DINI"][id];
  const speaker=talking.line.split(" · ",1)[0].toUpperCase();
  if(speaker.length>16||!speaker.endsWith(who))return 0;
  const data=buf.getChannelData(0), start=Math.floor(voiceCursor()*buf.sampleRate);
  let total=0;
  for(let i=start;i<start+360&&i<data.length;i+=12)total+=Math.abs(data[i]);
  return Math.min(1,total*.26);
}
function actSurvivor(r, t, d, travel = 0, bend = 0, guide = false) {
  const { id, spine, arms, lids, hip, head } = r,
    walking = id >= 3;
  const phase = t * 2.3 + id * 1.7,
    breath = Math.sin(phase);
  r.model.geometry = castShape(id, d > (opt.quality === 0 ? 4.8 : 8)).geo;
  r.model.castShadow = opt.quality > 0 && d < 9 && torch.intensity > 0;
  const voice=d<9&&!r.replay?speakingLevel(id):0;
  const change=1-Math.exp(-Math.min(.1,Math.max(0,t-(r.lipTime??t-.02)))*26);
  r.lipTime=t;
  r.mouth.rotation.x+=((id===1?.074:.107)*voice+.033*(r.anxiety||0)-r.mouth.rotation.x)*change;
  head.rotation.x+=r.mouth.rotation.x*.2;
  const fear=Math.max(bend,r.flare||0,r.stress||0);
  r.anxiety=(r.anxiety||0)+(fear-(r.anxiety||0))*change*.32;
  r.ease=(r.ease||0)+((r.relief||0)-(r.ease||0))*change*.26;
  if(id===1){
    // Mira’s jaw is behind the respirator. Let the mask move with each exhale.
    r.mouth.position.z=.024+.0014*breath*(1+r.anxiety)+.002*voice;
    r.head.rotation.x+=.013*voice+.009*breath*r.anxiety;
  }
  r.smile.position.y=.081+.0036*r.ease-.0033*r.anxiety-.0027*voice;
  r.smile.scale.x=1+.087*r.ease+.056*r.anxiety-.04*voice;
  r.smile.rotation.z=.041*r.ease*Math.sin(phase*.82);
  const blink=eyelidOpen(t,id,fear);
  lids.scale.y=blink*(.95+.28*r.anxiety-.16*r.ease);
  // Compensate for the small differences in vertical eye placement on each skull.
  lids.position.y=.139+(1-lids.scale.y)*[-.0007,0,-.0036,-.007,-.008,.002][id];
  lids.position.z=.087+.0026*(1-blink);
  // A short saccade precedes the head turning to face a sound.
  const focus=clamp((r.attention||0)-head.rotation.y,-.53,.53);
  const glance=Math.sin(phase*1.59)*smooth01((Math.sin(phase*.61)-.58)*2.38);
  const target=blink*(.009*focus+.0017*glance);
  lids.position.x+=(target-lids.position.x)*change;
  if(d<10)for(let j=0;j<2;j++){
    const side=j?1:-1,brow=r.brows[j],lift=.00135*Math.sin(phase*.67+.43*side);
    brow.position.y=.157+lift+.0064*r.anxiety+.0019*voice-.0008*r.ease;
    brow.position.x=side*(.035-.0028*r.anxiety);
    brow.rotation.z=-side*(.146*r.anxiety+.041*voice-.061*r.ease);
  }
  for(let i=0;i<2;i++){
    const curl=arms[i].curls,side=i?1:-1;
    const closed=!walking&&!i?.197:guide&&!i?.014:.084+.29*r.anxiety+.19*Math.abs(travel);
    for(let j=0;j<4;j++)curl[j].rotation.z=-side*(closed+j*.061+.033*Math.sin(phase+j*.36));
  }
  spine.rotation.x = 0.033 + 0.021 * breath + 0.31 * bend + 0.09 * Math.abs(travel);
  spine.rotation.y = 0.041 * Math.sin(phase * 0.43) + 0.29 * travel;
  spine.rotation.z = 0.026 * Math.cos(phase * 0.54) - 0.09 * bend;
  hip.rotation.y = -0.19 * travel;
  hip.position.x = 0.014 * Math.sin(phase * 0.57) + travel * 0.04;
  head.rotation.x -= spine.rotation.x * 0.71;
  head.rotation.z = 0.04 * Math.sin(phase * 0.51) + 0.073 * bend;
  const listen = walking ? 0 : smooth01((Math.sin(0.63 * t + id) - 0.25) * 1.48);
  arms[0].rotation.x -= .47*listen;
  arms[0].rotation.y=walking?-.035:.36+.13*listen;
  arms[0].knee.rotation.y=walking?0:.17;
  if(!walking){
    head.rotation.y=clamp(head.rotation.y,-.77,.77)-.122*listen;
    head.rotation.x+=.13*listen;
    hip.position.y=.894+.003*breath;
    for(let i=0;i<2;i++){
      const leg=r.legs[i],side=i?1:-1;
      plantLeg(leg,leg.knee,leg.end,.114*side,.092,side*.083,0,.135*side);
    }
  }
  arms[0].rotation.z = walking ? -0.1 - 0.07 * bend : 0.03 + 0.16 * listen;
  arms[0].end.rotation.x = walking ? 0.09 : -1.22 + 0.15 * breath;
  arms[0].knee.rotation.x = walking
    ? -0.46 - 0.67 * bend - (guide ? 0.29 : 0) - 0.37 * Math.abs(travel)
    : -1.77 - 0.21 * listen + 0.058 * breath;
  arms[1].rotation.x = -0.11 + 0.036 * breath + 0.6 * travel - 0.79 * bend;
  arms[1].rotation.z = 0.034 + 0.13 * bend;
  arms[1].knee.rotation.x = -0.29 - 0.51 * Math.abs(travel) - 0.77 * bend - 0.05 * breath;
  if(!walking && !r.replay) {
    const left=arms[0], right=arms[1], near=1-smooth01((d-1.7)/2.3);
    const work=1-near*.86;
    const check=work*(.66+.34*Math.sin(phase*.48));
    const dart=.048*Math.sin(phase*1.86)*smooth01((Math.cos(phase*.72)-.5)*2);
    head.rotation.y+=dart;
    // Bayu reads the handset, Mira listens and Ratih cups her headset.
    // Keep the handheld and fingers on one joint throughout the gesture.
    if(id===0){
      left.rotation.set(-.21-.13*check,.39,.065,"YXZ");
      left.knee.rotation.set(-1.22-.39*check,.15,0);
      left.end.rotation.set(-1.32+.28*check,-.16,.13);
      head.rotation.x+=.42*check;
      head.rotation.y-=.14*check;
      right.rotation.set(-.07-.28*check,-.29*check,.06,"YXZ");
      right.knee.rotation.x=-.43-1.14*check;
      spine.rotation.x+=.06*check;
    }else if(id===1){
      const ear=.64+.36*(work*.62+.38*listen);
      left.rotation.set(-.46-.44*ear,.09,.104,"YXZ");
      left.knee.rotation.set(-2.02-.51*ear,.126,0);
      left.end.rotation.set(-.57+.69*ear,.15,-.083);
      head.rotation.z+=.143*ear;
      head.rotation.y-=.095*ear;
      right.rotation.set(-.09,-.06,.05,"YXZ");
      right.knee.rotation.x=-.35-.37*near;
      right.end.rotation.x=-.08-.23*near;
      holdReceiver(r,-1,smooth01((ear-.63)/.21));
    }else{
      const press=smooth01((Math.sin(phase*.32)+.8)*.87);
      left.rotation.set(-.126-.12*work,.05,-.057,"YXZ");
      left.knee.rotation.set(-.26-.17*check,0,0);
      left.end.rotation.set(.31,-.39,.036);
      right.rotation.set(-.18-.66*press,-.12,.12+.08*press,"YXZ");
      right.knee.rotation.set(-.38-2.17*press,-.24*press,-.09*press);
      right.end.rotation.set(.38*press,0,-.21*press);
      head.rotation.z-=.17*press;
      spine.rotation.y+=.105*press;
      holdReceiver(r,1,smooth01((press-.2)/.76));
    }
  }
  r.shade.position.y = 0.023 + 0.86 * (1 - Math.cos(1.08 * bend));
}
