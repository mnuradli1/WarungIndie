// Alas Roban • camera-attached instruments, weather and road events.
(function (global) {
  'use strict';

  var renderer = null, post = null, scene = null, camera = null, canvasEl = null;

  // Dynamic lights & volumetric glows
  var leftBeam = null, rightBeam = null;
  var leftTarget = null, rightTarget = null;
  var roadBounceLight = null;
  var beamGlowGroup = null, beamGlowMat = null;
  var cabinLight = null, flashLight = null, moonLight = null, dashGlowLight = null;
  var fog = null;

  // Road & environment pools
  var highway;
  var rainMesh = null, rainPos = null;

  // Full 3D First-Person 1994 Sedan Interior
  var cockpitGroup = null;
  var wheelGroup = null;
  var wiperL = null, wiperR = null;
  var talismanGroup = null;
  var dashCanvas = null, dashCtx = null, dashTex = null;
  var glassDropCanvas = null, glassDropCtx = null, glassDropTex = null;
  var mirrorGroup = null, mirrorCanvas = null, mirrorCtx = null, mirrorTex = null;
  var mirrorBasePos = { x: 0.0, y: 0.43, z: -0.96 };

  // Dynamic hazard & horror 3D meshes
  var obstaclePool = [];
  var truckGroup = null;
  var convoyTrucks = [];
  var occupants, rearView, hands;
  var bends, garage;

  var lastDashUpdate = -1, lastGear;
  var lastGlassUpdate = -1;
  var lastHull = 100;
  var impactJolt = 0;
  var camPitch = 0;
  var lastAspect = -1;
  var isPortrait = false;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seeded(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // --------------------------------------------------------------------------
  // HIGH-CONTRAST NOCTURNAL PBR TEXTURES
  // --------------------------------------------------------------------------
  function createWetAsphaltTextures(T) {
    var rand = seeded(1414);
    var colC = document.createElement('canvas'); colC.width = 512; colC.height = 1024;
    var g = colC.getContext('2d');
    var roughC = document.createElement('canvas'); roughC.width = 512; roughC.height = 1024;
    var rg = roughC.getContext('2d');

    g.fillStyle = '#070908'; g.fillRect(0, 0, 512, 1024);
    var roadG = g.createLinearGradient(34, 0, 478, 0);
    roadG.addColorStop(0, '#0d0f12');
    roadG.addColorStop(0.14, '#181b1f');
    roadG.addColorStop(0.5, '#1e2228');
    roadG.addColorStop(0.86, '#181b1f');
    roadG.addColorStop(1, '#0d0f12');
    g.fillStyle = roadG; g.fillRect(34, 0, 444, 1024);

    rg.fillStyle = '#f0f0f0'; rg.fillRect(0, 0, 512, 1024);
    rg.fillStyle = '#3c3c3c'; rg.fillRect(34, 0, 444, 1024);

    // Mirror-slick rain tire channels
    var ruts = [85, 157, 220, 292, 355, 427];
    for (var ri = 0; ri < ruts.length; ri++) {
      var rx = ruts[ri];
      var cg = g.createLinearGradient(rx - 22, 0, rx + 22, 0);
      cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.5, 'rgba(2,5,8,0.58)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cg; g.fillRect(rx - 22, 0, 44, 1024);
      var rgr = rg.createLinearGradient(rx - 24, 0, rx + 24, 0);
      rgr.addColorStop(0, 'rgba(60,60,60,0)'); rgr.addColorStop(0.5, 'rgba(6,6,6,0.96)'); rgr.addColorStop(1, 'rgba(60,60,60,0)');
      rg.fillStyle = rgr; rg.fillRect(rx - 24, 0, 48, 1024);
    }

    for (var i = 0; i < 9500; i++) {
      var x = rand() * 512, y = rand() * 1024;
      if (x > 36 && x < 476) {
        var b = 12 + Math.floor(rand() * 28);
        g.fillStyle = 'rgba(' + b + ',' + (b + 2) + ',' + (b + 5) + ',0.32)';
        g.fillRect(x, y, 1.5 + rand() * 2, 2 + rand() * 3);
      } else {
        g.fillStyle = rand() > 0.45 ? 'rgba(34,24,14,0.55)' : 'rgba(10,20,10,0.55)';
        g.fillRect(x, y, 3 + rand() * 4, 4 + rand() * 6);
      }
    }

    for (var p = 0; p < 28; p++) {
      var px = 64 + rand() * 384, py = rand() * 1024, pw = 24 + rand() * 54, ph = 52 + rand() * 110, rot = (rand() - 0.5) * 0.4;
      rg.fillStyle = 'rgba(4,4,4,0.95)'; rg.beginPath(); rg.ellipse(px, py, pw, ph, rot, 0, Math.PI * 2); rg.fill();
      g.fillStyle = 'rgba(6,10,16,0.48)'; g.beginPath(); g.ellipse(px, py, pw, ph, rot, 0, Math.PI * 2); g.fill();
    }

    g.strokeStyle = 'rgba(2,3,5,0.82)'; g.lineWidth = 2;
    for (var c = 0; c < 18; c++) {
      var cx = 56 + rand() * 390, cy = rand() * 1024;
      g.beginPath(); g.moveTo(cx, cy);
      for (var s = 0; s < 4; s++) { cx += (rand() - 0.5) * 44; cy += 22 + rand() * 36; g.lineTo(cx, cy); }
      g.stroke();
    }

    // Worn yellow edge lines & reflective dashed white centerlines
    g.fillStyle = 'rgba(226, 174, 62, 0.82)';
    g.fillRect(49,0,7,1024);g.fillRect(456,0,7,1024);
    g.fillStyle = 'rgba(228, 236, 238, 0.80)';
    for (var yDash = 0; yDash < 1024; yDash += 128) {
      g.fillRect(185,yDash+12,7,64);g.fillRect(320,yDash+12,7,64);
    }

    // Keep a wet sheen without reflecting a white pin-light down the
    // entire centre lane. Crackled paint and fine grit break up the lines.
    rg.fillStyle='rgba(160,160,160,.59)';rg.fillRect(34,0,444,1024);
    for(var chip=0;chip<4900;chip++){
      var cx=chip<2000?[52,189,323,459][chip%4]+rand()*10-5:rand()*512,cy=rand()*1024;
      g.fillStyle=chip%3?'rgba(27,28,26,.53)':'rgba(14,18,20,.78)';
      g.fillRect(cx,cy,.4+rand()*2,rand()*2.3+.56);
      rg.fillStyle=chip%3?'#6e6e6e68':'#eaeaea7a';
      rg.fillRect(cx,cy,rand()*5,1.4);
    }
    var tex = new T.CanvasTexture(colC);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 10); tex.anisotropy = 8;
    var rTex = new T.CanvasTexture(roughC);
    rTex.wrapS = T.RepeatWrapping; rTex.wrapT = T.RepeatWrapping; rTex.repeat.set(1, 10); rTex.anisotropy = 4;
    return { map: tex, roughnessMap: rTex };
  }

  function createBarkTexture(T) {
    var rand = seeded(1421);
    var c = document.createElement('canvas'); c.width = 256; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#0e0c0a'; g.fillRect(0, 0, 256, 512);
    for (var i = 0; i < 280; i++) {
      var x = rand() * 256;
      g.strokeStyle = i % 3 === 0 ? 'rgba(42,33,24,0.44)' : (i % 3 === 1 ? 'rgba(3,2,2,0.82)' : 'rgba(18,28,16,0.34)');
      g.lineWidth = 1.4 + rand() * 4;
      g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + (rand() - 0.5) * 18, 170, x + (rand() - 0.5) * 18, 340, x + (rand() - 0.5) * 12, 512);
      g.stroke();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function createCanopyTexture(T, variant) {
    // Build a crown along branch tips. Thin light along one side of each
    // leaf keeps the outline broken even when the high beams illuminate it.
    const r=seeded(1456+variant*585), c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d');
    g.lineCap='round';
    const sin=Math.sin,cos=Math.cos;
    function limb(x,y,a,len,radius,level) {
      const dx=cos(a),dy=sin(a),bend=(r()-.5)*len*.61;
      const x1=x+len*dx,y1=y+len*dy;
      g.lineWidth=radius;g.strokeStyle=level>1?'#100e0c':'#191b16';
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+dx*len*.66-bend*dy,y+dy*len*.61+bend*dx,x1,y1);g.stroke();
      if(level){
        limb(x1,y1,a-.21-r()*.38,len*(.59+r()*.2),radius*.59,level-1);
        limb(x1,y1,a+.17+r()*.42,len*(.56+r()*.23),radius*.54,level-1);
        if(level>=2)limb(x1,y1,a+(r()-.5)*.36,len*(.53+r()*.21),radius*.41,level-1);
        return;
      }
      const colors=['#090d0d','#0b110e','#101915','#131e15','#192218','#151e19','#0b0e0b'];
      for(let n=0;n<18;n++){
        const phi=r()*6.283,dist=5+r()*46;
        const x0=x1+cos(phi)*dist,y0=y1+sin(phi)*dist*.72;
        const l=9+r()*17,k=l*(.13+.18*r());
        const theta=phi*.84+(.5-r())*1.21;
        g.setTransform(cos(theta),sin(theta),-sin(theta),cos(theta),x0,y0);
        g.fillStyle=colors[Math.floor(r()*colors.length)];
        g.beginPath();g.moveTo(-l*.49,0);
        g.quadraticCurveTo(-l*.21,-k*1.14,l*.68,.4);
        g.quadraticCurveTo(.6,k*1.17,-l*.49,0);g.fill();
        if(n%3===0){
          g.strokeStyle='#80795038';g.lineWidth=.67;
          g.beginPath();g.moveTo(-l*.49,0);g.lineTo(l*.58,-.2);g.stroke();
        }
      }
      g.resetTransform();
    }
    for(let j=0;j<9;j++){
      const a=-Math.PI+.11+2.91*(j/8);
      limb(256,329-j*8,a,83+r()*26,5+r()*3.3,3);
    }
    for(let v=0;v<14;v++){
      const x=84+r()*347,y=142+r()*88;
      g.strokeStyle='#1f190f';g.lineWidth=.71+r()*1.2;
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+22*r()-11,y+85,x-12+r()*32,y+111+r()*99);g.stroke();
    }
    return new T.CanvasTexture(c);
  }

  function createSoftGlowTexture(T, innerRGBA, midRGBA) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(128, 128, 2, 128, 128, 126);
    rg.addColorStop(0, innerRGBA); rg.addColorStop(0.32, midRGBA); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }

  function createMistTexture(T) {
    var rand = seeded(1444);
    var c = document.createElement('canvas'); c.width = 320; c.height = 160;
    var g = c.getContext('2d');
    for (var i = 0; i < 8; i++) {
      var mx = 80 + rand() * 160, my = 50 + rand() * 70, mr = 50 + rand() * 72;
      var rg = g.createRadialGradient(mx, my, 4, mx, my, mr);
      rg.addColorStop(0, 'rgba(130, 160, 164, 0.14)');
      rg.addColorStop(0.55, 'rgba(92, 118, 124, 0.05)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 320, 160);
    }
    return new T.CanvasTexture(c);
  }

  function createVinylTexture(T) {
    var rand = seeded(1455);
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#090b0e'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 4800; i++) {
      var v = i % 2 === 0 ? 22 : 4;
      g.fillStyle = 'rgba(' + v + ',' + (v + 2) + ',' + (v + 4) + ',0.38)';
      g.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(5, 3);
    return tex;
  }

  function createCreepyPolaroidTexture(T) {
    var rand = seeded(1466);
    var c = document.createElement('canvas'); c.width = 160; c.height = 192;
    var g = c.getContext('2d');
    var borderG = g.createLinearGradient(0, 0, 160, 192);
    borderG.addColorStop(0, '#afa38c'); borderG.addColorStop(1, '#786b54');
    g.fillStyle = borderG; g.fillRect(0, 0, 160, 192);
    g.save(); g.beginPath(); g.rect(12, 12, 136, 136); g.clip();
    var pg = g.createRadialGradient(80, 76, 8, 80, 76, 98);
    pg.addColorStop(0, '#322c23'); pg.addColorStop(0.55, '#14110e'); pg.addColorStop(1, '#050404');
    g.fillStyle = pg; g.fillRect(12, 12, 136, 136);
    g.fillStyle = 'rgba(8, 7, 6, 0.88)'; g.fillRect(22, 12, 16, 136); g.fillRect(122, 12, 18, 136);
    g.fillStyle = 'rgba(182, 170, 148, 0.30)';
    g.beginPath(); g.moveTo(74, 52); g.quadraticCurveTo(60, 96, 56, 148); g.lineTo(102, 148); g.quadraticCurveTo(96, 96, 86, 52); g.closePath(); g.fill();
    g.fillStyle = 'rgba(10, 8, 8, 0.94)'; g.beginPath(); g.ellipse(80, 56, 12, 16, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(216, 206, 188, 0.72)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(68, 52); g.lineTo(92, 57); g.moveTo(69, 58); g.lineTo(91, 51); g.stroke();
    for (var i = 0; i < 800; i++) {
      var v = Math.floor(rand() * 120);
      g.fillStyle = 'rgba(' + v + ',' + (v - 8) + ',' + (v - 14) + ',0.22)';
      g.fillRect(12 + rand() * 136, 12 + rand() * 136, 1.5, 1.5);
    }
    g.restore();
    g.fillStyle = 'rgba(116, 24, 20, 0.82)'; g.font = 'italic bold 12px Georgia, serif'; g.textAlign = 'center';
    g.fillText('KM 06 • 1994', 80, 174);
    return new T.CanvasTexture(c);
  }

  var sharedBarkMat = null, sharedCanopyMats = [], sharedFlareTex = null;

  function buildTree(T, seed) {
    var grp = new T.Group();
    var h = 11.0 + (seed % 5) * 2.1;
    var rBot = 0.34 + (seed % 4) * 0.08;
    var lean = ((seed % 7) - 3) * 0.036;
    var lowerH = h * 0.54;
    var t1 = new T.Mesh(new T.CylinderGeometry(rBot * 0.72, rBot * 1.15, lowerH, 9), sharedBarkMat);
    t1.position.y = lowerH * 0.5; t1.rotation.z = lean;
    var t2 = new T.Mesh(new T.CylinderGeometry(rBot * 0.34, rBot * 0.72, h - lowerH, 8), sharedBarkMat);
    t2.position.set(Math.sin(-lean) * lowerH, lowerH + (h - lowerH) * 0.45, 0);
    t2.rotation.z = -lean * 0.7;
    grp.add(t1, t2);

    // Asymmetric 3D gnarled bough arm reaching over the highway!
    var bough = new T.Mesh(new T.CylinderGeometry(rBot * 0.16, rBot * 0.36, 4.2, 6), sharedBarkMat);
    bough.position.set((seed % 2 === 0 ? 1.6 : -1.6), h * 0.68, 0);
    bough.rotation.z = (seed % 2 === 0 ? -1.08 : 1.08);
    grp.add(bough);

    var cMat = sharedCanopyMats[seed % sharedCanopyMats.length];
    var cSize = 7.8 + (seed % 4) * 1.3;
    var card1 = new T.Mesh(new T.PlaneGeometry(cSize, cSize), cMat); card1.position.set(0, h - 1.4, 0);
    var card2 = new T.Mesh(new T.PlaneGeometry(cSize * 0.92, cSize * 0.92), cMat); card2.position.set(0, h - 2.0, 0); card2.rotation.y = Math.PI * 0.46;
    grp.add(card1, card2);
    return grp;
  }

  // Mechanical clock above the vinyl binnacle. The still hands
  // mark 01.00. When a rider boards, the red reserve shows the remaining
  // time to clear the seat. The same dial is used on low-power devices.
  var clockPlate,clockMesh,clockSkin,clockStamp=-1;
  function cabinClock(state) {
    const b=state.backseat, rider=!!b?.active;
    const mark=rider?Math.max(0,Math.ceil(b.patience)):0;
    const step=rider?61+mark:Math.floor(state.t||0)%60;
    if(clockPlate&&clockStamp===step)return clockPlate;
    if(!clockPlate){
      clockPlate=document.createElement('canvas');
      clockPlate.width=clockPlate.height=192;
    }
    clockStamp=step;
    const g=clockPlate.getContext('2d');
    g.clearRect(0,0,192,192);g.save();g.translate(96,92);
    const ring=(radius,color,thickness)=>{
      g.beginPath();g.arc(0,0,radius,0,2*Math.PI);
      if(thickness){g.strokeStyle=color;g.lineWidth=thickness;g.stroke()}
      else{g.fillStyle=color;g.fill()}
    };
    const metal=g.createLinearGradient(-59,-75,57,88);
    for(const [j,tint] of [[0,'#a59676'],[.12,'#443928'],[.27,'#13130f'],[.55,'#70644f'],[.73,'#27211a'],[1,'#4c4437']])metal.addColorStop(j,tint);
    g.fillStyle='#090807';g.beginPath();g.roundRect(-78,73,156,24,7);g.fill();
    g.fillStyle=metal;g.fillRect(-61,78,122,8);
    g.fillRect(84,-10,12,20);
    ring(90,'#090907');ring(87,metal);ring(79,'#090b09');ring(76,'#756847',1.7);
    const face=g.createRadialGradient(-19,-26,6,-4,0,72);
    face.addColorStop(0,rider?'#481912':'#28322c');face.addColorStop(1,'#040a08');
    ring(73,face);
    if(rider){
      g.lineWidth=6;g.strokeStyle='#fb6138';g.beginPath();
      g.arc(0,0,72,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,mark/Math.ceil(b.maxPatience)));g.stroke();
    }
    for(let i=0;i<60;i++){
      g.fillStyle=i%5?'#635f48':'#ebd3a0';
      g.fillRect(i%5?-1:-2,-67,i%5?2:4,i%5?4:9);
      g.rotate(Math.PI/30);
    }
    g.font='bold 19px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#cdc6ad';
    for(const [h,x,y] of [[12,0,-46],[3,47,1],[6,0,47],[9,-47,1]])g.fillText(h,x,y);
    g.fillStyle='#887c61';g.font='10px monospace';g.fillText('1994',0,24);
    function hand(a,w,h,ink,tail){
      g.save();g.rotate(a);g.fillStyle=ink;g.fillRect(-w*.5,-h,w,h+tail);g.restore()
    }
    hand(Math.PI/6,8,37,'#dcd8a9',5);hand(0,5,57,'#e7e0c1',5);
    hand(Math.PI*2*(rider?mark/Math.ceil(b.maxPatience):-step/60),3.5,65,'#ff613b',17);
    ring(6,'#d28d59');ring(3,'#5c432b');
    g.fillStyle='rgba(222,242,228,.066)';g.beginPath();g.arc(0,0,75,3.1,5.81);g.fill();
    g.restore();
    if(clockSkin)clockSkin.needsUpdate=true;
    return clockPlate;
  }
  global.RobanClock=cabinClock;

  function buildCockpit(T) {
    cockpitGroup = new T.Group();
    var vinylTex = createVinylTexture(T);
    var vinylMat = new T.MeshStandardMaterial({ map: vinylTex, color: 0x111418, roughness: 0.78, metalness: 0.14 });
    var darkTrimMat = new T.MeshStandardMaterial({ color: 0x060709, roughness: 0.85, metalness: 0.18 });
    var hoodMat = new T.MeshStandardMaterial({ color: 0x0b1217, roughness: 0.14, metalness: 0.82 });
    var leatherMat = new T.MeshStandardMaterial({ color: 0x16181c, roughness: 0.48, metalness: 0.24 });
    var chromeMat = new T.MeshStandardMaterial({ color: 0x768088, roughness: 0.24, metalness: 0.88 });

    // Sculpted curved sedan bonnet/hood catching wet golden headlight reflection
    var hood = new T.Mesh(new T.CylinderGeometry(1.85, 1.92, 1.65, 24, 1, true, -0.58, 1.16), hoodMat);
    hood.rotation.x = Math.PI * 0.5 + 0.03;
    hood.position.set(0, -2.35, -1.96);
    cockpitGroup.add(hood);

    // Sculpted lower dashboard deck & recessed instrument hood (cleanly behind dashScreen so gauges shine through wheel!)
    var dashBase = new T.Mesh(new T.BoxGeometry(2.85, 0.34, 0.62), vinylMat);
    dashBase.position.set(0, -0.64, -1.16); dashBase.rotation.x = 0.08;
    var binnacleTop = new T.Mesh(new T.BoxGeometry(2.76, 0.036, 0.34), vinylMat);
    binnacleTop.position.set(0, -0.24, -0.94);
    var binnacleL = new T.Mesh(new T.BoxGeometry(0.04, 0.24, 0.32), vinylMat); binnacleL.position.set(-0.40, -0.36, -0.94);
    var binnacleR = new T.Mesh(new T.BoxGeometry(0.04, 0.24, 0.32), vinylMat); binnacleR.position.set(0.40, -0.36, -0.94);
    var trimStrip = new T.Mesh(new T.BoxGeometry(2.5, 0.01, 0.02), chromeMat);
    trimStrip.position.set(0, -0.46, -0.84);
    cockpitGroup.add(dashBase, binnacleTop, binnacleL, binnacleR, trimStrip);

    // The clock and the demister vents sit on one continuous padded ledge.
    // Otherwise the road is visible through the cabin alongside the gauges.
    var ventFace=document.createElement('canvas');
    ventFace.width=384;ventFace.height=132;
    var vg=ventFace.getContext('2d');
    vg.fillStyle='#191d1b';vg.fillRect(0,0,384,132);
    vg.fillStyle='#39352b';vg.fillRect(0,2,384,2);
    vg.fillStyle='#090c0b';vg.fillRect(0,9,384,2);
    for(let half=0;half<2;half++){
      const a=13+half*185;
      vg.fillStyle='#030605';vg.beginPath();vg.roundRect(a,18,171,91,9);vg.fill();
      vg.strokeStyle='#524d3d';vg.lineWidth=1.2;vg.stroke();
      for(let i=0;i<6;i++){
        const y=26+i*13;
        vg.fillStyle='#202727';vg.fillRect(a+5,y,161,5);
        vg.fillStyle='#343b37';vg.fillRect(a+5,y,161,1);
      }
      vg.fillStyle='#131714';vg.fillRect(a+70,22,6,81);
      vg.fillStyle='#49493b';vg.fillRect(a+55,57,36,12);
      vg.fillStyle='#161a16';vg.fillRect(a+54,60,39,10);
      vg.fillStyle='#78725f';vg.fillRect(a+60,61,25,2);
    }
    vg.fillStyle='#483b2b';vg.fillRect(0,118,384,4);
    vg.fillStyle='#17130c';vg.fillRect(0,122,384,10);
    const ventTex=new T.CanvasTexture(ventFace);
    const ventMat=new T.MeshBasicMaterial({map:ventTex,color:0x676866});
    const ventPlate=new T.PlaneGeometry(.403,.142);
    for(const side of [-1,1]){
      const vent=new T.Mesh(ventPlate,ventMat);
      vent.position.set(side*.615,-.329,-.816);
      cockpitGroup.add(vent);
    }

    // Sleek A-pillars & dark upholstered roof headliner framing windshield
    var pGeo = new T.BoxGeometry(0.09, 1.8, 0.12);
    var pL = new T.Mesh(pGeo, darkTrimMat); pL.position.set(-1.30, 0.08, -1.02); pL.rotation.z = -0.22;
    var pR = new T.Mesh(pGeo, darkTrimMat); pR.position.set(1.30, 0.08, -1.02); pR.rotation.z = 0.22;
    var roofHeader = new T.Mesh(new T.BoxGeometry(2.75, 0.18, 0.24), darkTrimMat);
    roofHeader.position.set(0, 0.70, -0.94);
    cockpitGroup.add(pL, pR, roofHeader);

    // LIVE DIEGETIC 1994 ANALOG INSTRUMENT CLUSTER (clearly visible right through the steering wheel!)
    dashCanvas = document.createElement('canvas');
    dashCanvas.width = 640; dashCanvas.height = 200;
    dashCtx = dashCanvas.getContext('2d');
    dashTex = new T.CanvasTexture(dashCanvas);
    var dashScreen = new T.Mesh(new T.PlaneGeometry(0.76, 0.235), new T.MeshBasicMaterial({ map: dashTex, transparent: true }));
    dashScreen.position.set(0, -0.35, -0.85); dashScreen.rotation.x = -0.10;
    cockpitGroup.add(dashScreen);
    clockSkin=new T.CanvasTexture(cabinClock({t:0}));
    clockMesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      map:clockSkin,alphaTest:.5,toneMapped:false
    }));
    cockpitGroup.add(clockMesh);

    // Subtle emerald-amber bounce light illuminating leather steering wheel & hands (no overblown neon rim!)
    dashGlowLight = new T.PointLight(0x94a899, .44, 1.45);
    dashGlowLight.position.set(0, -0.32, -0.74);
    cockpitGroup.add(dashGlowLight);

    // FULL VISIBLE SCULPTED 3-SPOKE LEATHER STEERING WHEEL + DRIVER HANDS AT 9-AND-3!
    wheelGroup = new T.Group();
    wheelGroup.position.set(0, -0.38, -0.68);
    wheelGroup.rotation.x = -0.20;
    var rim = new T.Mesh(new T.TorusGeometry(0.215, 0.021, 16, 48), leatherMat);
    var topMarker = new T.Mesh(new T.BoxGeometry(0.018, 0.024, 0.028), new T.MeshStandardMaterial({ color: 0xb83a2c, roughness: 0.4 }));
    topMarker.position.set(0, 0.215, 0.004);
    var hub = new T.Mesh(new T.CylinderGeometry(0.058, 0.064, 0.04, 20), vinylMat); hub.rotation.x = Math.PI * 0.5;
    var badgeRing = new T.Mesh(new T.TorusGeometry(0.024, 0.004, 8, 20), chromeMat); badgeRing.position.z = 0.022;
    var spkL = new T.Mesh(new T.BoxGeometry(0.155, 0.026, 0.02), leatherMat); spkL.position.set(-0.105, -0.02, 0); spkL.rotation.z = 0.14;
    var spkR = new T.Mesh(new T.BoxGeometry(0.155, 0.026, 0.02), leatherMat); spkR.position.set(0.105, -0.02, 0); spkR.rotation.z = -0.14;
    var spkB = new T.Mesh(new T.BoxGeometry(0.034, 0.165, 0.02), leatherMat); spkB.position.set(0, -0.115, 0);

    wheelGroup.add(rim,topMarker,hub,badgeRing,spkL,spkR,spkB);
    hands=global.PenumpangRoban.controls(T,cockpitGroup,wheelGroup);
    cockpitGroup.add(wheelGroup);

    const wiperMaterial = new T.MeshStandardMaterial({color:0x151811,roughness:.58,metalness:.36});
    function wiper(x){
      const group=new T.Group();group.position.set(x,-.501,-1.171);
      const pivot=new T.Mesh(new T.BoxGeometry(.011,.419,.011),wiperMaterial);
      pivot.position.set(0,.206,0);
      const hinge=new T.Mesh(new T.BoxGeometry(.019,.087,.015),wiperMaterial);
      hinge.position.set(0,.423,.004);
      const blade=new T.Mesh(new T.BoxGeometry(.012,.493,.019),wiperMaterial);
      blade.position.set(.013,.476,-.007);blade.rotation.z=-.044;
      group.add(pivot,blade,hinge);return group;
    }
    wiperL=wiper(-.56);wiperR=wiper(.08);
    cockpitGroup.add(wiperL, wiperR);

    // Glistening windshield raindrops & peripheral humid glass haze
    glassDropCanvas = document.createElement('canvas'); glassDropCanvas.width = 512; glassDropCanvas.height = 256;
    glassDropCtx = glassDropCanvas.getContext('2d');
    glassDropTex = new T.CanvasTexture(glassDropCanvas);
    var glassOverlay = new T.Mesh(new T.PlaneGeometry(2.45, 1.3), new T.MeshBasicMaterial({ map: glassDropTex, transparent: true, opacity: 0.56, depthWrite: false }));
    glassOverlay.position.set(0, 0.04, -1.12);
    cockpitGroup.add(glassOverlay);

    // Sleek Automotive Dark-Tinted Rearview Mirror + Swaying 1994 KM 06 Polaroid
    mirrorGroup = new T.Group();
    mirrorGroup.position.set(mirrorBasePos.x, mirrorBasePos.y, mirrorBasePos.z);
    var mirrorStalk = new T.Mesh(new T.CylinderGeometry(0.007, 0.009, 0.14, 8), darkTrimMat); mirrorStalk.position.set(0, 0.11, -0.02);
    var mirrorHousing = new T.Mesh(new T.BoxGeometry(0.39, 0.115, 0.026), darkTrimMat);
    var mirrorRim = new T.Mesh(new T.BoxGeometry(0.402, 0.123, 0.016), chromeMat); mirrorRim.position.z = -0.006;

    mirrorCanvas = document.createElement('canvas'); mirrorCanvas.width = 440; mirrorCanvas.height = 128;
    mirrorCtx = mirrorCanvas.getContext('2d');
    mirrorTex = new T.CanvasTexture(mirrorCanvas);
    var mirrorGlass = new T.Mesh(new T.PlaneGeometry(0.366, 0.095), new T.MeshBasicMaterial({ map: mirrorTex }));
    mirrorGlass.position.z = 0.015;

    talismanGroup = new T.Group(); talismanGroup.position.set(0.03, -0.058, -0.005);
    var twine = new T.Mesh(new T.CylinderGeometry(0.0016, 0.0016, 0.095, 6), new T.MeshBasicMaterial({ color: 0x241d18 })); twine.position.y = -0.047;
    var polaroid = new T.Mesh(new T.PlaneGeometry(0.058, 0.070), new T.MeshBasicMaterial({ map: createCreepyPolaroidTexture(T), side: T.DoubleSide }));
    polaroid.position.y = -0.126;
    talismanGroup.add(twine, polaroid);

    mirrorGroup.add(mirrorStalk, mirrorRim, mirrorHousing, mirrorGlass, talismanGroup);
    talismanGroup.position.x=.087;
    cockpitGroup.add(mirrorGroup);
    rearView=global.PenumpangRoban.rear(T,renderer,mirrorGroup,mirrorGlass,mirrorTex,mirrorCtx);
    camera.add(cockpitGroup);
  }

  function updateDashTexture(state) {
    if (!dashCtx) return;
    var g = dashCtx, w = 640, h = 200;
    g.clearRect(0, 0, w, h);

    // Deep recessed matte automotive instrument cluster housing
    g.fillStyle = '#040607';
    g.beginPath(); g.roundRect(6, 10, w - 12, h - 16, 24); g.fill();
    g.strokeStyle = 'rgba(130, 152, 146, 0.24)'; g.lineWidth = 2; g.stroke();

    var spd = clamp(state.speedKmh || 0, 0, 140);
    var low = !!state.engine?.low;
    var rpm01 = clamp(spd / 110 + (low ? .25 : 0), state.stalled ? 0 : .14, 1);
    var fuel = clamp(Math.ceil(state.vehicle?.fuel ?? 70), 0, 100);
    var fuel01 = fuel / 100;
    var tempC = Math.round(state.engine?.temp ?? 72);

    function drawDial(cx, cy, r, frac, unit, accentCol) {
      var bg = g.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      bg.addColorStop(0, '#0d1713'); bg.addColorStop(1, '#020404');
      g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(128, 232, 170, 0.34)'; g.lineWidth = 2; g.stroke();
      for (var t = 0; t <= 10; t++) {
        var ang = Math.PI * 0.78 + (t / 10) * Math.PI * 1.44;
        var major = t % 2 === 0;
        g.strokeStyle = t >= 8 ? 'rgba(245, 72, 66, 0.9)' : accentCol;
        g.lineWidth = major ? 2.5 : 1.3;
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * (r - (major ? 14 : 8)), cy + Math.sin(ang) * (r - (major ? 14 : 8)));
        g.lineTo(cx + Math.cos(ang) * (r - 2), cy + Math.sin(ang) * (r - 2));
        g.stroke();
      }
      g.fillStyle = 'rgba(182, 232, 202, 0.68)'; g.font = '700 12px monospace'; g.textAlign = 'center';
      g.fillText(unit, cx, cy + 32);
      var nAng = Math.PI * 0.78 + clamp(frac, 0, 1) * Math.PI * 1.44;
      g.strokeStyle = '#ff6d3b'; g.shadowColor = '#ff5424'; g.shadowBlur = 9; g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(cx - Math.cos(nAng) * 9, cy - Math.sin(nAng) * 9); g.lineTo(cx + Math.cos(nAng) * (r - 12), cy + Math.sin(nAng) * (r - 12)); g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = '#1b2024'; g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.fill();
    }

    drawDial(118, 102, 68, spd / 120, Math.round(spd) + ' KM/J', 'rgba(130, 242, 174, 0.88)');
    drawDial(522, 102, 68, rpm01, 'GIGI ' + (low ? '2' : 'D'), 'rgba(248, 202, 114, 0.84)');

    // Center Digital VFD Odometer + Diegetic Fuel Bar + Temp & High-Beam Indicator Icons!
    g.fillStyle = '#050f09'; g.fillRect(216, 36, 208, 128);
    g.strokeStyle = 'rgba(110, 224, 156, 0.34)'; g.lineWidth = 1.6; g.strokeRect(216, 36, 208, 128);

    g.fillStyle = '#84ffaf'; g.font = 'bold 30px monospace'; g.textAlign = 'center';
    g.fillText('KM ' + (state.km || 0).toFixed(1), 320, 74);

    // Beam / Stall indicator pill
    g.fillStyle = state.stalled ? '#ff4a52' : (state.highBeam ? '#76c8ff' : '#f2c472');
    g.font = 'bold 13px monospace';
    g.fillText(state.stalled ? '⚠ MESIN MATI' : (state.highBeam ? '≡ LAMPU JAUH' : '≡ LAMPU DEKAT'), 320, 102);

    // Diegetic BBM Fuel Bar & Engine Temp right inside the 3D car cluster!
    g.textAlign = 'left'; g.font = 'bold 12px monospace';
    g.fillStyle = fuel01 < 0.25 ? '#ff5c5c' : '#a8e8be';
    g.fillText('BBM ' + fuel + '%', 228, 134);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(228, 142, 84, 7);
    g.fillStyle = fuel01 < 0.25 ? '#ff4d4d' : '#6ef29e'; g.fillRect(228, 142, 84 * fuel01, 7);

    g.textAlign = 'right';
    g.fillStyle = tempC >= 98 ? '#ff5c5c' : '#f0c47a';
    g.fillText(tempC + '°C', 412, 134);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(328, 142, 84, 7);
    g.fillStyle = tempC >= 98 ? '#ff4d4d' : '#e6a84c'; g.fillRect(328, 142, 84 * clamp((tempC - 50) / 70, 0.1, 1), 7);

    g.textAlign='center';g.font='bold 13px monospace';
    var lamps=[];
    if(state.vehicle?.lamp)lamps.push('LAMPU');
    if(state.vehicle?.tire)lamps.push('BAN');
    if(state.pads?.burnt)lamps.push('REM');
    if(state.engine?.fog>.45)lamps.push('EMBUN');
    if(state.activeBend&&!state.activeBend.honored)lamps.push('KLAKSON');
    g.fillStyle=state.pads?.burnt?'#ff765d':'#eeb951';
    g.fillText(lamps.join(' • '),320,182);
    dashTex.needsUpdate = true;
  }

  // A palm leaves islands of condensation rather than a solid icon.
  // Build the ridge mask once. No new random draws from the gameplay RNG.
  let trace;
  function coldPalm(){
    if(trace)return trace;
    const paper=trace=document.createElement('canvas');
    paper.width=202;paper.height=298;
    const g=paper.getContext('2d');
    g.translate(104,144);g.scale(2.35,2.35);
    let seed=741;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function press(x,y,w,h,turn,opacity){
      g.save();g.translate(x,y);g.rotate(turn);g.scale(w,h);
      const fade=g.createRadialGradient(0,0,.15,0,0,1.04);
      fade.addColorStop(0,'rgba(220,224,201,'+opacity+')');
      fade.addColorStop(.61,'rgba(194,206,195,'+opacity*.9+')');
      fade.addColorStop(1,'rgba(174,207,199,0)');
      g.fillStyle=fade;
      g.fillRect(-1,-1,2,2);g.restore();
    }
    press(-7,4,6.9,12.86,-.24,.68);
    press(6,5,6.4,13,.31,.53);
    press(1,-6,12.8,6.83,.04,.62);
    press(-1,14,8,5,.11,.41);
    const fingers=[[-11,5,-25,-7,-1.01],[-8,-10,-13,-36,-.22],[-1.9,-11,-3,-40,-.025],[4,-11,8,-37,.118],[10,-8,17,-29,.32]];
    g.lineCap='round';
    for(const [x,y,tx,ty,angle] of fingers){
      for(let i=0;i<3;i++){
        const a=[.16,.535,.89][i],rx=x+(tx-x)*a,ry=y+(ty-y)*a;
        press(rx,ry,3.13-i*.21,Math.hypot(ty-y,tx-x)*.206,angle,.42+.11*i);
      }
      for(let j=0;j<2;j++){
        const drop=ty+44+random()*43,ox=tx+random()*4-2;
        g.lineWidth=.37+random()*.87;g.strokeStyle='rgba(176,191,182,.16)';
        g.beginPath();g.moveTo(ox,ty);g.quadraticCurveTo(ox-3,8,ox-5.2,drop);g.stroke();
        press(ox-5.3,drop+.16,.96,1.7,-.15,.4);
      }
    }
    g.globalCompositeOperation='destination-out';
    for(let i=0;i<67;i++){
      const y=random()*56-38,x=(random()-.5)*26;
      g.lineWidth=.11+.69*random();g.strokeStyle='rgba(0,0,0,'+(.21+random()*.48)+')';
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y+3,x+12,y-3.5);g.stroke();
    }
    for(let i=0;i<2650;i++)g.fillRect(random()*52-26,random()*64-42,random()*.98,random()*1.26);
    return paper;
  }

  function updateGlassDrops(t,angle,state,frame) {
    if(!glassDropCtx)return;
    const g=glassDropCtx,w=512,h=256;
    const dew=clamp(state.engine?.fog||0,0,1);
    const fog=g.createRadialGradient(254,129,28,254,129,243);
    g.clearRect(0,0,w,h);
    fog.addColorStop(0,'rgba(102,144,148,'+dew*.08+')');
    fog.addColorStop(.59,'rgba(138,166,172,'+(.02+dew*.31)+')');
    fog.addColorStop(1,'rgba(149,175,185,'+(.123+dew*.57)+')');
    g.fillStyle=fog;g.fillRect(0,0,w,h);
    if(dew>.026){
      g.save();g.scale(1,.66);
      for(let i=0;i<6;i++){
        const d=69+i*14,r=1+i%3;
        g.strokeStyle='rgba(185,211,204,'+dew*.116+')';
        g.lineWidth=r;
        g.beginPath();g.arc(126+i*38,278,d,3.61,5.75);g.stroke();
      }
      g.restore();
    }
    const ghost=clamp((state.pads?.ghost||0)*.72,0,1);
    if(ghost>.02 || (state.convoy?.hits&&state.convoy.done)){
      const press=Math.max(ghost,state.convoy?.hits && state.convoy.done ? .28 : 0);
      const fall=ghost?1-ghost:1;
      g.save();g.translate(314-3*fall,123+(frame.reducedMotion?9:15*fall));g.rotate(-.311);
      g.globalAlpha=press*.95;
      g.drawImage(coldPalm(),-44,-61,86,127);
      g.restore();
    }
    // The blades clear two overlapping sectors. Droplets return in their
    // wake instead of vanishing down the middle of the screen.
    const phase=state.wiperPhase||0;
    const going=Math.cos(phase)>0?1:-1;
    const offsets=[145,272];
    const quiet=frame.reducedMotion;
    for(let i=0;i<(quiet?52:148);i++){
      const slow=(i%5===1);
      const rx=(i*89+Math.sin(i*47)*33+512)%w;
      const ry=(i*53+(quiet?0:t)*(slow?7:47+(i%5)*15))%h;
      let wiped=false;
      if(!quiet&&!state.stalled)for(const x of offsets){
        const direction=Math.atan2(rx-x,225-ry);
        const d=Math.hypot(rx-x,225-ry);
        const delta=(angle-direction)*going;
        if(d<141&&d>42&&direction>-.13&&direction<1.54&&delta>-.016&&delta<.55){wiped=true;break}
      }
      if(wiped)continue;
      const l=slow?1:3+(i%9),alpha=.12+.124*(i%4);
      g.strokeStyle='rgba(166,198,218,'+alpha*.72+')';g.lineWidth=.41+(i%4)*.19;
      g.beginPath();g.moveTo(rx,ry);g.quadraticCurveTo(rx-.7,ry+.65*l,rx-.46,ry+l);g.stroke();
      g.fillStyle='rgba(218,228,229,'+alpha+')';
      g.beginPath();g.ellipse(rx-.47,ry+l,.56+i%3*.29,.89+i%4*.22,.04,0,Math.PI*2);g.fill();
    }
    if(!quiet&&!state.stalled){
      for(const x of offsets){
        g.strokeStyle='rgba(155,188,187,.16)';g.lineWidth=1;
        g.beginPath();g.arc(x,225,141,-1.65,angle-Math.PI*.5);g.stroke();
      }
    }
    glassDropTex.needsUpdate=true;
  }

  function build(host) {
    var T = host.THREE;
    renderer = host.renderer;
    canvasEl = host.canvas;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;

    if (global.Post3D) {
      post = global.Post3D.create(renderer, { bloom: 0.72, vignette: 0.68, grain: 0.036, contrast: 0.34 });
    }

    scene = new T.Scene();
    scene.background = new T.Color(0x020406);
    fog = new T.FogExp2(0x020406, 0.028);
    scene.fog = fog;

    camera = new T.PerspectiveCamera(62, 16 / 9, 0.08, 150);
    camera.position.set(0, 1.34, 0);
    scene.add(camera);

    sharedBarkMat = new T.MeshStandardMaterial({ map: createBarkTexture(T), roughness: 0.96 });
    sharedCanopyMats = [0, 1, 2].map(function (v) {
      return new T.MeshStandardMaterial({ map: createCanopyTexture(T, v), transparent: true, alphaTest: 0.14, side: T.DoubleSide, roughness: 0.94 });
    });
    sharedFlareTex = createSoftGlowTexture(T, 'rgba(255,248,225,0.95)', 'rgba(255,198,112,0.34)');

    // Pitch-dark moody forest ambient — headlights do the dramatic storytelling!
    scene.add(new T.HemisphereLight(0x92adbc, 0x483830, .54));
    moonLight = new T.DirectionalLight(0x86a0bf, .56);
    moonLight.position.set(-16, 30, -24);
    scene.add(moonLight);

    // Piercing Dual Halogen SpotLights cutting through pitch-black rain fog!
    leftBeam = new T.SpotLight(0xffcb78, 42, 102, Math.PI * 0.24, 0.58, 1.0);
    rightBeam = new T.SpotLight(0xffcb78, 42, 102, Math.PI * 0.24, 0.58, 1.0);
    leftTarget = new T.Object3D(); rightTarget = new T.Object3D();
    scene.add(leftBeam, rightBeam, leftTarget, rightTarget);
    leftBeam.target = leftTarget; rightBeam.target = rightTarget;

    roadBounceLight = new T.PointLight(0xffb85e, 5.2, 28);
    roadBounceLight.position.set(0, 0.9, -12);
    scene.add(roadBounceLight);

    var softBeamTex = createSoftGlowTexture(T, 'rgba(255, 220, 152, 0.24)', 'rgba(255, 186, 108, 0.08)');
    beamGlowMat = new T.SpriteMaterial({ map: softBeamTex, transparent: true, opacity: 0.64, blending: T.AdditiveBlending, depthWrite: false, fog: true });
    beamGlowGroup = new T.Group();
    var bgL = new T.Sprite(beamGlowMat); bgL.position.set(-1.1, 0.65, -13); bgL.scale.set(10.0, 4.2, 1);
    var bgR = new T.Sprite(beamGlowMat); bgR.position.set(1.1, 0.65, -13); bgR.scale.set(10.0, 4.2, 1);
    var bgFar = new T.Sprite(beamGlowMat); bgFar.position.set(0, 1.0, -28); bgFar.scale.set(17.5, 6.4, 1);
    beamGlowGroup.add(bgL, bgR, bgFar);
    scene.add(beamGlowGroup);

    cabinLight = new T.PointLight(0xffdfa6, 0.22, 4.2);
    cabinLight.position.set(0, 0.36, -0.35);
    camera.add(cabinLight);

    flashLight = new T.DirectionalLight(0xc2dcff, 0);
    flashLight.position.set(6, 22, -26);
    scene.add(flashLight);

    // Mirror-slick Wet Specular Pantura Highway Road + Raised Dark Muddy Roadside Berms!
    var roadTextures = createWetAsphaltTextures(T);
    highway = global.JalanRoban.build(T,scene,roadTextures,sharedCanopyMats,createMistTexture(T),sharedFlareTex);

    var rainCount = 340;
    rainPos = new Float32Array(rainCount * 6);
    for (var ri = 0; ri < rainCount; ri++) {
      var rx = (Math.random() - 0.5) * 18, ry = Math.random() * 10 - 1, rz = -2 - Math.random() * 34;
      rainPos[ri * 6] = rx; rainPos[ri * 6 + 1] = ry; rainPos[ri * 6 + 2] = rz;
      rainPos[ri * 6 + 3] = rx - 0.05; rainPos[ri * 6 + 4] = ry - 0.72; rainPos[ri * 6 + 5] = rz + 0.35;
    }
    var rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
    rainMesh = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xc2d8e6, transparent: true, opacity: 0.34 }));
    scene.add(rainMesh);

    obstaclePool=global.JalanRoban.obstructions(T,scene);

    truckGroup=global.PerjalananRoban.truck(T,sharedFlareTex,false);scene.add(truckGroup);
    convoyTrucks.length=0;
    for (var ci=0;ci<2;ci++){
      var truck=global.PerjalananRoban.truck(T,sharedFlareTex,true);
      scene.add(truck);convoyTrucks.push(truck);
    }
    garage=global.PerjalananRoban.stop(T,scene,sharedFlareTex);
    bends=global.PerjalananRoban.shrine(T,scene,buildTree(T,9));
    occupants=global.PenumpangRoban.exterior(T,scene,camera);

    lastAspect=-1;
    buildCockpit(T);
    post?.prepare(scene);

    return {scene:scene, render:render, dispose:function(){rearView?.dispose();post?.dispose();}};
  }

  function resize(aspect) {
    if (lastAspect === aspect) return;
    lastAspect = aspect;
    camera.aspect = aspect;
    isPortrait = aspect < .85;
    camera.fov = isPortrait ? 74 : 62;
    camera.updateProjectionMatrix();
    mirrorBasePos.y = isPortrait ? .427 : .43;
    if (wheelGroup) wheelGroup.position.y = isPortrait ? -.425 : -.366;
    if (clockMesh) {
      const half=Math.tan(camera.fov*Math.PI/360)*.84;
      const side=Math.min(.109,half*aspect*.286);
      clockMesh.position.set(Math.min(half*aspect*.702,.81),-.222+side*.5,-.84);
      clockMesh.scale.setScalar(side);
    }
  }

  function curveOffsetX(zDist, curve) { return global.JalanRoban.offset(zDist,curve); }

  // --------------------------------------------------------------------------
  // FRAME RENDER LOOP
  // --------------------------------------------------------------------------
  function render(state, frame) {
    resize(frame.aspect);

    var t = state.t || 0;
    var drive = state.mode === 'playing' && !state.stalled && !state.service;
    var dt = frame.dt;
    var speed = drive ? Math.max(0, state.speedKmh || 0) : 0;
    if(state.mode==='start')speed=0;
    var still = frame.reducedMotion;
    var ease = 1 - Math.exp(-14 * dt);
    var curve = state.roadCurve || 0;
    var carWorldX = (state.carX || 0) * 3.85;

    // Physical kinesthetics: pothole impact jolt & braking pitch-down!
    var curHull = state.hull != null ? state.hull : 100;
    if (curHull < lastHull - 1) impactJolt = 1.0;
    lastHull = curHull;
    impactJolt = Math.max(0, impactJolt - dt * 4.8);
    var targetPitch = (state.service?-.109:0) + (state.pads?.down && !state.pads.burnt ? -.025 : 0) + Math.sin(t * 62) * impactJolt * .034;
    camPitch = still ? 0 : lerp(camPitch, targetPitch, ease);
    var rumble = still ? 0 : (speed > 5 ? Math.sin(t * 24) * .003 : 0) +
      (state.shoulderAmt || 0) * Math.sin(t * 52) * .024 + Math.sin(t * 48) * impactJolt * .04;
    camera.position.x = lerp(camera.position.x, carWorldX, still ? 1 : ease);
    var shimmy=(still||state.service)?0:state.tirePulse||0;
    camera.position.y = 1.34 + rumble - shimmy*.012;
    camera.rotation.x = camPitch;
    camera.rotation.z = still ? 0 : -(state.steerAngle || 0) * .033;

    var beamOn = state.service ? .087 : state.stalled ? (frame.lowFlash ? .14 : .13 + .085 * Math.sin(t * 7)) : 1.0;
    var isHigh = !!state.highBeam;
    if(state.stalled&&state.crosser?.active)beamOn=frame.lowFlash?.19:.213+.08*Math.sin(t*6.2);
    var bInt = (isHigh ? 64 : 48) * beamOn;
    var bDist = isHigh ? 128 : 92;
    var bCol = isHigh ? 0xf2f8ff : 0xffcc78;
    var broken = state.vehicle?.lamp;
    var blink = frame.lowFlash ? 0 : Math.pow(Math.max(0,Math.sin(t*5.9)),13)*.25;
    leftBeam.intensity = bInt;
    rightBeam.intensity = broken?bInt*(.22+blink):bInt;
    fog.density=state.service?.015:state.stalled?.044:isHigh?.020:.027;
    leftBeam.angle=rightBeam.angle=isHigh?.483:.557;
    leftBeam.distance = bDist; rightBeam.distance = bDist;
    leftBeam.color.setHex(bCol); rightBeam.color.setHex(bCol);
    leftBeam.position.set(camera.position.x - 0.82, 0.80, -0.7);
    rightBeam.position.set(camera.position.x + 0.82, 0.80, -0.7);
    var beamD=isHigh?52:31;
    leftTarget.position.set(camera.position.x - .81 + curveOffsetX(beamD,curve), .035, -beamD);
    rightTarget.position.set(camera.position.x + .81 + curveOffsetX(beamD,curve), .035, -beamD);

    if (roadBounceLight) {
      roadBounceLight.intensity = (isHigh ? .64 : .52) * beamOn;
      roadBounceLight.color.setHex(bCol);
      roadBounceLight.position.set(camera.position.x + curve * 1.4, 1.05, isHigh ? -18 : -11);
    }
    if (beamGlowGroup && beamGlowMat) {
      beamGlowGroup.visible = beamOn > 0.1;
      beamGlowGroup.position.x = camera.position.x + curve * 1.2;
      beamGlowMat.opacity = (isHigh ? .42 : .31) * beamOn;
      beamGlowGroup.children[1].visible=!broken;
      beamGlowMat.color.setHex(isHigh ? 0xdaf0ff : 0xffcc7e);
    }

    cabinLight.intensity = .68 + (state.cabinFlash || 0) * (frame.lowFlash ? 1.5 : 5.2);
    var lt = clamp(state.lightningFlash || 0, 0, frame.lowFlash ? .085 : 1);
    flashLight.intensity = lt * 8.0;
    var sunrise=clamp(((state.km||0)-9.26)/.74,0,1);
    fog.color.setRGB(.008+lt*.16+sunrise*.18,.016+lt*.20+sunrise*.109,.025+lt*.26+sunrise*.066);
    moonLight.intensity=.56+sunrise*.85;
    moonLight.color.setHex(sunrise>.54?0xe4bd91:0x86a0bf);
    scene.background.copy(fog.color);

    var stepZ = speed * dt / 3.6;
    highway.update(state,frame,stepZ,curve,beamOn);

    var rAttr = rainMesh.geometry.attributes.position;
    for (var ri = 0; ri < rainPos.length; ri += 6) {
      rainPos[ri + 1] -= dt * 21; rainPos[ri + 2] += stepZ * 0.96;
      if (rainPos[ri + 1] < -0.5 || rainPos[ri + 2] > 1.5) {
        rainPos[ri] = camera.position.x + (Math.random() - 0.5) * 18;
        rainPos[ri + 1] = 6 + Math.random() * 4;
        rainPos[ri + 2] = -2 - Math.random() * 34;
      }
      rainPos[ri + 3] = rainPos[ri] - 0.05; rainPos[ri + 4] = rainPos[ri + 1] - 0.68; rainPos[ri + 5] = rainPos[ri + 2] + 0.34;
    }
    rAttr.needsUpdate = true;

    var obs = state.obstacles || [];
    for (var oi = 0; oi < obstaclePool.length; oi++) {
      var om = obstaclePool[oi], ob = obs[oi];
      if (ob && ob.z > 0.02 && ob.z <= 1.05) {
        var oz = 1.05 + ob.z * 28; om.visible = true;
        om.position.set((ob.laneX || 0) * 3.85 + curveOffsetX(oz, curve), 0, -oz);
        om.userData.log.visible = ob.kind === 'log'; om.userData.hole.visible = ob.kind !== 'log';
      } else om.visible = false;
    }

    var trk = state.truck;
    if (trk && trk.active && trk.z > 0.02) {
      var tz = 1.5 + trk.z * 29; truckGroup.visible = true;
      truckGroup.position.set((trk.laneX || 0) * 3.85 + curveOffsetX(tz, curve), .014, -tz);
      truckGroup.rotation.y=-curve*tz*.0044;
      truckGroup.userData.respond(t,still,1-trk.z,trk.answered,frame.lowFlash);
    } else truckGroup.visible = false;

    var conv = state.convoy, convLanes = [-0.72, 0, 0.72];
    if (conv && conv.active && conv.z > 0.02) {
      var czv = 1.5 + conv.z * 31, cIdx = 0;
      for (var li = 0; li < 3; li++) {
        if (li === conv.gap || cIdx >= convoyTrucks.length) continue;
        var ctMesh = convoyTrucks[cIdx++]; ctMesh.visible = true;
        ctMesh.position.set(convLanes[li]*3.85+curveOffsetX(czv,curve),.014,-czv);
        ctMesh.rotation.y=-curve*czv*.0044;
        ctMesh.userData.respond(t+li,still,1-conv.z,false,frame.lowFlash);
      }
    } else { for (var cOff = 0; cOff < convoyTrucks.length; cOff++) convoyTrucks[cOff].visible = false; }

    garage.update(state,frame,camera);
    camera.rotation.y=lerp(camera.rotation.y,state.service?.03:0,still?1:ease);
    bends.update(state,frame,curve);

    occupants.update(state,frame,curve);
    rearView.paint(state,frame);

    if (wheelGroup) wheelGroup.rotation.z = -(state.steerAngle || 0) * 1.45 - (state.carX || 0) * 0.25 + shimmy*.023;
    hands(state,frame);
    clockMesh.visible=state.mode!=='scare'&&!state.service;
    if(clockMesh.visible)cabinClock(state);
    var wp = still || state.service ? 1.468 : .724 + Math.sin(state.wiperPhase ?? t*2.1)*.789;
    wiperL.rotation.z=wiperR.rotation.z=-wp;
    if(talismanGroup)talismanGroup.rotation.z=still?0:lerp(talismanGroup.rotation.z,-(state.steerAngle||0)*.36-curve*.22+Math.sin(t*2.5)*.06,1-Math.exp(-9*dt));
    if (mirrorGroup) {
      var mz = clamp(state.mirrorZoom || 0, 0, 1);
      talismanGroup.visible=mz<.22&&!state.service&&!state.stalled&&!state.crosser?.active;
      mirrorGroup.visible=state.mode!=='scare'&&!state.service;
      mirrorGroup.position.y = lerp(mirrorBasePos.y, 0.20, mz);
      mirrorGroup.position.z = lerp(mirrorBasePos.z, -0.68, mz);
      var halfWidth = frame.aspect * Math.tan(camera.fov*Math.PI/360);
      var maxMirror = Math.min(1.84,halfWidth*Math.abs(mirrorGroup.position.z)*1.86/.402);
      var mScale = Math.min(lerp(1.03,1.79,mz),maxMirror);
      mirrorGroup.scale.set(mScale, mScale, 1);
    }

    if (Math.abs(t - lastDashUpdate) > .04 || state.engine?.low !== lastGear) { lastDashUpdate = t; lastGear = state.engine?.low; updateDashTexture(state); }
    if (Math.abs(t - lastGlassUpdate) > .037) { lastGlassUpdate = t; updateGlassDrops(t, wp, state, frame); }

    var sanity01 = clamp((state.sanity != null ? state.sanity : 100) / 100, 0, 1);
    var dread = clamp((1 - sanity01) * 0.85 + (state.stalled ? 0.45 : 0) + (state.backseat && state.backseat.active ? 0.25 : 0), 0, 1);

    if (dashGlowLight) {
      var warning=state.pads?.burnt||state.stalled||(state.engine?.temp||0)>94;
      dashGlowLight.color.setHex(warning?0xfb6841:state.pads?.down?0xe2964b:0x94b4a4);
      dashGlowLight.intensity=warning?.79:state.pads?.down?.69:.46;
    }
    if(state.mode==='scare'){
      cabinLight.color.setHex(0x79392e);cabinLight.intensity=frame.lowFlash?.24:.42;dread=1;
    }else cabinLight.color.setHex(0xffdfa6);

    if (post) {
      post.render(scene, camera, {
        time: t,
        bloom: isHigh ? 0.92 : 0.72,
        vignette: 0.66 + dread * 0.22,
        grain: 0.036 + dread * 0.018,
        chroma: 0.0018 + dread * 0.007 + impactJolt * 0.01,
        dread: dread,
        flash: lt
      });
    } else {
      renderer.render(scene, camera);
    }
    return true;
  }

  if (global.NightStage) {
    var stage=global.AlasRoban3D=global.NightStage.create({build,antialias:false});
    // Project the casing only on pointer-down. The view can change scale
    // during a hold, so it would be wrong to require a release on the glass.
    stage.mirrorBounds=function(){
      if(!stage.live || !mirrorGroup?.visible || !camera)return null;
      var box=canvasEl.getBoundingClientRect();
      var corner=mirrorGroup.position.clone();
      var tl=mirrorGroup.localToWorld(corner.set(-.202,.062,.015)).project(camera);
      var x=box.left+(1+tl.x)*box.width*.5,y=box.top+(1-tl.y)*box.height*.5;
      var br=mirrorGroup.localToWorld(corner.set(.202,-.062,.015)).project(camera);
      var width=box.left+(1+br.x)*box.width*.5-x,height=box.top+(1-br.y)*box.height*.5-y;
      return {x:x+width*.5,y:y+height*.5,w:width,h:Math.max(40,height)};
    };
  }
})(window);
