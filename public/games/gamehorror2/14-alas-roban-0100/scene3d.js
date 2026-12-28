/* ============================================================================
   14-alas-roban-0100/scene3d.js — AAA-Indie Real-Time 3D Night Driving Horror
   Full WebGL Post-FX (Post3D HDR bloom, film grain, lens vignette, chroma),
   pitch-dark high-contrast teak forest tunnel (zero paper cutout bushes!),
   visible sculpted 1994 sedan interior (curved rain-glossed bonnet, full
   glowing diegetic speedometer/RPM/KM/BBM/temp cluster, leather steering wheel
   with gripping hands, realistic dark-tinted rearview mirror without grid),
   dynamic braking pitch, pothole jolt, and rain-slicked Pantura asphalt.
   ============================================================================ */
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
  var roadMesh = null, roadTex = null, roadRoughTex = null;
  var trees = [];
  var archCanopies = [];
  var mistCards = [];
  var posts = [];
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
  var crosserGroup = null;
  var bendShrineGroup = null;
  var roadsideGroup = null;
  var serviceGroup = null;
  var serviceGhost = null;
  var scareGroup = null;

  var lastDashUpdate = -1;
  var lastGlassUpdate = -1;
  var lastHull = 100;
  var impactJolt = 0;
  var camPitch = 0;
  var initialized = false;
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
    var ruts = [118, 174, 232, 280, 338, 394];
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
    g.fillRect(46, 0, 8, 1024); g.fillRect(458, 0, 8, 1024);
    g.fillStyle = 'rgba(228, 236, 238, 0.80)';
    for (var yDash = 0; yDash < 1024; yDash += 128) {
      g.fillRect(184, yDash + 12, 8, 60); g.fillRect(320, yDash + 12, 8, 60);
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
    var rand = seeded(1430 + variant * 97);
    var c = document.createElement('canvas'); c.width = 384; c.height = 384;
    var g = c.getContext('2d');
    g.strokeStyle = '#070706'; g.lineCap = 'round'; g.lineWidth = 12;
    g.beginPath(); g.moveTo(192, 368); g.quadraticCurveTo(182 + (variant - 1) * 16, 250, 196, 138); g.stroke();
    var limbs = [[-138, 162], [144, 154], [-114, 92], [120, 86], [-56, 48], [64, 52], [-152, 218], [148, 210]];
    for (var b = 0; b < limbs.length; b++) {
      g.lineWidth = 5.5 - (b % 3) * 1.2;
      g.beginPath(); g.moveTo(192, 232 - b * 14);
      g.quadraticCurveTo(192 + limbs[b][0] * 0.5, limbs[b][1] + 28, 192 + limbs[b][0], limbs[b][1]); g.stroke();
    }
    for (var i = 0; i < 440; i++) {
      var ang = i * 2.39996 + variant, rad = Math.pow(i / 440, 0.62) * 156;
      var lx = 192 + Math.cos(ang) * rad * 1.15 + (rand() - 0.5) * 18;
      var ly = 166 + Math.sin(ang) * rad * 0.84 + (rand() - 0.5) * 16;
      var lr = 7 + rand() * 14;
      g.fillStyle = i % 3 === 0 ? '#050a07' : (i % 3 === 1 ? '#0a140f' : '#0f1c15');
      g.beginPath(); g.ellipse(lx, ly, lr * 1.45, lr * 0.52, ang + (rand() - 0.5), 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(6, 12, 9, 0.82)';
    for (var v = 0; v < 14; v++) {
      var vx = 52 + rand() * 280, vy = 160 + rand() * 80, vlen = 70 + rand() * 110;
      g.lineWidth = 1.2 + rand() * 1.6;
      g.beginPath(); g.moveTo(vx, vy); g.quadraticCurveTo(vx + (rand() - 0.5) * 14, vy + vlen * 0.5, vx + (rand() - 0.5) * 10, vy + vlen); g.stroke();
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

  function createGhostFigureTexture(T, isWhiteShroud) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 512;
    var g = c.getContext('2d');
    var robe = g.createLinearGradient(74, 130, 182, 486);
    if (isWhiteShroud) { robe.addColorStop(0, '#cfd6d0'); robe.addColorStop(0.55, '#84908a'); robe.addColorStop(1, 'rgba(34,40,38,0.06)'); }
    else { robe.addColorStop(0, '#2a2523'); robe.addColorStop(0.6, '#121010'); robe.addColorStop(1, 'rgba(6,6,6,0.1)'); }
    g.fillStyle = robe;
    g.beginPath(); g.moveTo(92, 145); g.quadraticCurveTo(60, 274, 54, 470);
    g.lineTo(90, 444); g.lineTo(116, 488); g.lineTo(144, 446); g.lineTo(176, 478); g.lineTo(202, 456);
    g.quadraticCurveTo(194, 274, 164, 145); g.closePath(); g.fill();
    g.strokeStyle = isWhiteShroud ? 'rgba(24, 32, 30, 0.48)' : 'rgba(0,0,0,0.65)'; g.lineWidth = 3;
    for (var f = -2; f <= 2; f++) { g.beginPath(); g.moveTo(128 + f * 14, 152); g.quadraticCurveTo(128 + f * 22, 300, 128 + f * 28, 452); g.stroke(); }
    g.fillStyle = '#050507'; g.beginPath(); g.ellipse(128, 108, 46, 58, 0, 0, Math.PI * 2); g.fill();
    for (var s = 0; s < 22; s++) {
      var sx = 84 + s * 4.2; g.strokeStyle = '#040406'; g.lineWidth = 3.8;
      g.beginPath(); g.moveTo(sx, 118); g.quadraticCurveTo(sx + (s % 2 ? 7 : -7), 182, sx + (s - 11) * 1.4, 244 + (s % 4) * 18); g.stroke();
    }
    var fg = g.createRadialGradient(128, 94, 4, 128, 104, 36);
    fg.addColorStop(0, isWhiteShroud ? '#dfe6de' : '#b2bab2'); fg.addColorStop(1, '#4c5652');
    g.fillStyle = fg; g.beginPath(); g.ellipse(128, 104, 26, 36, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#050407';
    g.beginPath(); g.ellipse(116, 98, 7.8, 6.2, 0.1, 0, Math.PI * 2); g.ellipse(140, 98, 7.8, 6.2, -0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff2ea'; g.beginPath(); g.arc(116, 98, 1.8, 0, Math.PI * 2); g.arc(140, 98, 1.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#120507'; g.beginPath(); g.ellipse(128, 122, 9.5, 6.2, 0, 0, Math.PI * 2); g.fill();
    return new T.CanvasTexture(c);
  }

  // --------------------------------------------------------------------------
  // 3D WORLD ENTITY BUILDERS (ORGANIC IRREGULAR TREES, ZERO CUTOUT BUSHES!)
  // --------------------------------------------------------------------------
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

  function buildPhantomTruck(T) {
    var g = new T.Group();
    var cab = new T.Mesh(new T.BoxGeometry(2.42, 2.38, 2.35), new T.MeshStandardMaterial({ color: 0x261d14, roughness: 0.78, metalness: 0.3 }));
    cab.position.set(0, 1.55, 1.45);
    var grille = new T.Mesh(new T.BoxGeometry(1.94, 0.72, 0.14), new T.MeshStandardMaterial({ color: 0x0a0b0c, roughness: 0.55, metalness: 0.65 }));
    grille.position.set(0, 1.05, 2.64);
    var windshield = new T.Mesh(new T.BoxGeometry(2.12, 0.8, 0.1), new T.MeshStandardMaterial({ color: 0x06090c, roughness: 0.14, metalness: 0.88 }));
    windshield.position.set(0, 2.12, 2.60);
    var cargo = new T.Mesh(new T.BoxGeometry(2.6, 3.3, 6.4), new T.MeshStandardMaterial({ color: 0x0e1211, roughness: 0.92 }));
    cargo.position.set(0, 2.1, -2.5);

    var bulbGeo = new T.SphereGeometry(0.26, 10, 10);
    var bulbMat = new T.MeshBasicMaterial({ color: 0xfff8e2 });
    var bL = new T.Mesh(bulbGeo, bulbMat); bL.position.set(-0.9, 1.02, 2.68);
    var bR = new T.Mesh(bulbGeo, bulbMat); bR.position.set(0.9, 1.02, 2.68);

    var flareMat = new T.SpriteMaterial({ map: sharedFlareTex, color: 0xffdf9e, transparent: true, opacity: 0.96, blending: T.AdditiveBlending, depthWrite: false });
    var fL = new T.Sprite(flareMat); fL.position.set(-0.9, 1.02, 2.9); fL.scale.set(4.8, 4.8, 1);
    var fR = new T.Sprite(flareMat); fR.position.set(0.9, 1.02, 2.9); fR.scale.set(4.8, 4.8, 1);

    var roofMat = new T.MeshBasicMaterial({ color: 0xff3224 });
    for (var k = -1; k <= 1; k++) {
      var m = new T.Mesh(new T.BoxGeometry(0.16, 0.1, 0.12), roofMat);
      m.position.set(k * 0.65, 2.84, 2.58); g.add(m);
    }
    var truckLight = new T.PointLight(0xffcb78, 16, 38); truckLight.position.set(0, 1.25, 4.5);
    g.add(cab, grille, windshield, cargo, bL, bR, fL, fR, truckLight);
    g.visible = false;
    return g;
  }

  function buildGhostBillboard(T, isWhiteShroud) {
    var tex = createGhostFigureTexture(T, isWhiteShroud);
    var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: T.DoubleSide, fog: true });
    var mesh = new T.Mesh(new T.PlaneGeometry(1.48, 2.58), mat);
    mesh.position.y = 1.29;
    var g = new T.Group(); g.add(mesh); return g;
  }

  // --------------------------------------------------------------------------
  // FULL VISIBLE 3D FIRST-PERSON 1994 SEDAN INTERIOR COCKPIT
  // --------------------------------------------------------------------------
  function buildCockpit(T) {
    cockpitGroup = new T.Group();
    var vinylTex = createVinylTexture(T);
    var vinylMat = new T.MeshStandardMaterial({ map: vinylTex, color: 0x111418, roughness: 0.78, metalness: 0.14 });
    var darkTrimMat = new T.MeshStandardMaterial({ color: 0x060709, roughness: 0.85, metalness: 0.18 });
    var hoodMat = new T.MeshStandardMaterial({ color: 0x0b1217, roughness: 0.14, metalness: 0.82 });
    var leatherMat = new T.MeshStandardMaterial({ color: 0x16181c, roughness: 0.48, metalness: 0.24 });
    var skinMat = new T.MeshStandardMaterial({ color: 0x7a5742, roughness: 0.72 });
    var sleeveMat = new T.MeshStandardMaterial({ color: 0x14181d, roughness: 0.9 });
    var chromeMat = new T.MeshStandardMaterial({ color: 0x768088, roughness: 0.24, metalness: 0.88 });

    // Sculpted curved sedan bonnet/hood catching wet golden headlight reflection
    var hood = new T.Mesh(new T.CylinderGeometry(1.85, 1.92, 1.65, 24, 1, true, -0.58, 1.16), hoodMat);
    hood.rotation.x = Math.PI * 0.5 + 0.03;
    hood.position.set(0, -2.35, -1.96);
    cockpitGroup.add(hood);

    // Sculpted lower dashboard deck & recessed instrument hood (cleanly behind dashScreen so gauges shine through wheel!)
    var dashBase = new T.Mesh(new T.BoxGeometry(2.85, 0.34, 0.62), vinylMat);
    dashBase.position.set(0, -0.64, -1.16); dashBase.rotation.x = 0.08;
    var binnacleTop = new T.Mesh(new T.BoxGeometry(0.84, 0.036, 0.34), vinylMat);
    binnacleTop.position.set(0, -0.24, -0.94);
    var binnacleL = new T.Mesh(new T.BoxGeometry(0.04, 0.24, 0.32), vinylMat); binnacleL.position.set(-0.40, -0.36, -0.94);
    var binnacleR = new T.Mesh(new T.BoxGeometry(0.04, 0.24, 0.32), vinylMat); binnacleR.position.set(0.40, -0.36, -0.94);
    var trimStrip = new T.Mesh(new T.BoxGeometry(2.5, 0.01, 0.02), chromeMat);
    trimStrip.position.set(0, -0.46, -0.84);
    cockpitGroup.add(dashBase, binnacleTop, binnacleL, binnacleR, trimStrip);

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

    // Subtle emerald-amber bounce light illuminating leather steering wheel & hands (no overblown neon rim!)
    dashGlowLight = new T.PointLight(0x64c88c, 0.55, 1.45);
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

    // Subtle driver hands gripping wheel rim at 9-and-3 (rotates authentically with steering!)
    var handL = new T.Mesh(new T.SphereGeometry(0.034, 10, 10), skinMat); handL.scale.set(0.9, 1.35, 0.85); handL.position.set(-0.215, 0.01, 0.012);
    var handR = new T.Mesh(new T.SphereGeometry(0.034, 10, 10), skinMat); handR.scale.set(0.9, 1.35, 0.85); handR.position.set(0.215, 0.01, 0.012);
    var armL = new T.Mesh(new T.CylinderGeometry(0.032, 0.042, 0.28, 8), sleeveMat); armL.position.set(-0.26, -0.12, 0.08); armL.rotation.set(0.55, 0, -0.35);
    var armR = new T.Mesh(new T.CylinderGeometry(0.032, 0.042, 0.28, 8), sleeveMat); armR.position.set(0.26, -0.12, 0.08); armR.rotation.set(0.55, 0, 0.35);

    wheelGroup.add(rim, topMarker, hub, badgeRing, spkL, spkR, spkB, handL, handR, armL, armR);
    cockpitGroup.add(wheelGroup);

    // Low-resting slim curved wiper blades
    var wiperMat = new T.MeshStandardMaterial({ color: 0x090b0d, roughness: 0.6, metalness: 0.3 });
    wiperL = new T.Group(); wiperL.position.set(-0.56, -0.52, -1.20);
    var armWL = new T.Mesh(new T.BoxGeometry(0.008, 0.42, 0.008), wiperMat); armWL.position.y = 0.21;
    wiperL.add(armWL);
    wiperR = new T.Group(); wiperR.position.set(0.08, -0.52, -1.20);
    var armWR = new T.Mesh(new T.BoxGeometry(0.008, 0.42, 0.008), wiperMat); armWR.position.y = 0.21;
    wiperR.add(armWR);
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
    cockpitGroup.add(mirrorGroup);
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
    var rpm01 = clamp(spd / 110 + (state.gear === 2 ? 0.25 : 0), 0.14, 1);
    var fuel01 = clamp((state.fuel != null ? state.fuel : 70) / 100, 0, 1);
    var tempC = Math.round(state.engineTemp != null ? state.engineTemp : 72);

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
    drawDial(522, 102, 68, rpm01, 'GIGI ' + (state.gear === 2 ? '2' : 'D'), 'rgba(248, 202, 114, 0.84)');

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
    g.fillText('BBM ' + Math.round(fuel01 * 100) + '%', 228, 134);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(228, 142, 84, 7);
    g.fillStyle = fuel01 < 0.25 ? '#ff4d4d' : '#6ef29e'; g.fillRect(228, 142, 84 * fuel01, 7);

    g.textAlign = 'right';
    g.fillStyle = tempC >= 98 ? '#ff5c5c' : '#f0c47a';
    g.fillText(tempC + '°C', 412, 134);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(328, 142, 84, 7);
    g.fillStyle = tempC >= 98 ? '#ff4d4d' : '#e6a84c'; g.fillRect(328, 142, 84 * clamp((tempC - 50) / 70, 0.1, 1), 7);

    dashTex.needsUpdate = true;
  }

  function updateGlassDrops(t, wiperAngle) {
    if (!glassDropCtx) return;
    var g = glassDropCtx, w = 512, h = 256;
    g.clearRect(0, 0, w, h);
    var edgeFog = g.createRadialGradient(w * 0.5, h * 0.52, w * 0.30, w * 0.5, h * 0.52, w * 0.62);
    edgeFog.addColorStop(0, 'rgba(0,0,0,0)');
    edgeFog.addColorStop(0.76, 'rgba(92, 120, 132, 0.05)');
    edgeFog.addColorStop(1, 'rgba(64, 90, 102, 0.24)');
    g.fillStyle = edgeFog; g.fillRect(0, 0, w, h);

    for (var i = 0; i < 64; i++) {
      var rx = ((i * 89 + Math.floor(t * 20) * (i % 3)) % w);
      var ry = ((i * 53 + t * (72 + (i % 5) * 26)) % h);
      var distWipe = Math.abs((rx / w - 0.5) - Math.sin(wiperAngle) * 0.22);
      if (distWipe < 0.12 && ry > 75) continue;
      g.strokeStyle = 'rgba(216, 236, 246, 0.34)'; g.lineWidth = 1.05;
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 0.8, ry + 6 + (i % 7)); g.stroke();
      g.fillStyle = 'rgba(255, 246, 224, 0.40)';
      g.beginPath(); g.arc(rx - 0.8, ry + 6 + (i % 7), 1.2, 0, Math.PI * 2); g.fill();
    }
    glassDropTex.needsUpdate = true;
  }

  function updateMirrorTexture(state) {
    if (!mirrorCtx) return;
    var g = mirrorCtx, w = 440, h = 128;
    var cab = clamp(state.cabinFlash || 0, 0, 1);

    // AUTHENTIC DARK-TINTED NIGHT REARVIEW MIRROR (NO red plaid grid!)
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, cab > 0.1 ? '#2b261e' : '#030506');
    bg.addColorStop(0.6, cab > 0.1 ? '#1c1812' : '#06090b');
    bg.addColorStop(1, '#010203');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);

    // Subtle dark rear window opening & soft diffused crimson taillight haze
    g.save();
    g.beginPath(); g.moveTo(56, 14); g.lineTo(w - 56, 14); g.lineTo(w - 28, 76); g.lineTo(28, 76); g.closePath(); g.clip();
    var rearSky = g.createLinearGradient(0, 14, 0, 76);
    rearSky.addColorStop(0, '#050a0d'); rearSky.addColorStop(1, '#0b1216');
    g.fillStyle = rearSky; g.fillRect(28, 14, w - 56, 62);
    // Whisper-soft crimson brake-light mist at lower rear glass (NO vertical stripes or grid!)
    var tailG = g.createRadialGradient(w * 0.5, 84, 14, w * 0.5, 76, 175);
    tailG.addColorStop(0, 'rgba(168, 26, 24, 0.30)');
    tailG.addColorStop(0.55, 'rgba(92, 14, 14, 0.10)');
    tailG.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tailG; g.fillRect(28, 14, w - 56, 62);
    g.restore();

    // Sculpted dark rear seat silhouette & contoured headrests
    var seatG = g.createLinearGradient(0, 68, 0, h);
    seatG.addColorStop(0, cab > 0.1 ? '#262019' : '#0c0f12'); seatG.addColorStop(1, '#030405');
    g.fillStyle = seatG;
    g.beginPath(); g.moveTo(12, h); g.lineTo(28, 82); g.lineTo(w - 28, 82); g.lineTo(w - 12, h); g.closePath(); g.fill();
    for (var hx of [104, w - 104]) {
      var hrG = g.createLinearGradient(hx, 46, hx, 92);
      hrG.addColorStop(0, cab > 0.1 ? '#322b22' : '#13171b'); hrG.addColorStop(1, '#050608');
      g.fillStyle = hrG;
      g.beginPath();
      g.moveTo(hx - 34, 88); g.quadraticCurveTo(hx - 35, 50, hx - 22, 48);
      g.lineTo(hx + 22, 48); g.quadraticCurveTo(hx + 35, 50, hx + 34, 88); g.closePath(); g.fill();
    }

    // Backseat Apparition peering directly into mirror!
    var b = state.backseat;
    if (b && b.active) {
      var seatIdx = typeof b.seat === 'number' ? b.seat : 1;
      var gx = seatIdx === 0 ? 104 : seatIdx === 2 ? (w - 104) : (w * 0.5);
      var stare01 = clamp((b.stareTime || 0) / 2.5, 0, 1);
      var gy = 66 - stare01 * 14;
      g.save(); g.translate(gx, gy); var sc = 0.95 + stare01 * 0.45; g.scale(sc, sc);
      g.fillStyle = '#040305'; g.beginPath(); g.ellipse(0, 14, 38, 44, 0, 0, Math.PI * 2); g.fill();
      var faceG = g.createRadialGradient(0, -4, 3, 0, 0, 28);
      faceG.addColorStop(0, cab > 0.1 ? '#f0f4ec' : '#aeb8b2'); faceG.addColorStop(1, '#36403c');
      g.fillStyle = faceG; g.beginPath(); g.ellipse(0, 0, 21, 28, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#040305';
      g.beginPath(); g.ellipse(-8, -3, 6, 4.8, 0, 0, Math.PI * 2); g.ellipse(8, -3, 6, 4.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff0ea'; g.beginPath(); g.arc(-8, -3, 1.6, 0, Math.PI * 2); g.arc(8, -3, 1.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#140507'; g.beginPath(); g.ellipse(0, 12, 8, 5, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      if (stare01 > 0.04) {
        g.fillStyle = 'rgba(245, 44, 58, 0.92)'; g.fillRect(0, h - 5, w * stare01, 5);
      }
    }

    var vig = g.createRadialGradient(w * 0.5, h * 0.5, w * 0.24, w * 0.5, h * 0.5, w * 0.58);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.74)');
    g.fillStyle = vig; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210, 232, 230, 0.05)'; g.lineWidth = 18;
    g.beginPath(); g.moveTo(96, -12); g.lineTo(28, h + 12); g.stroke();
    mirrorTex.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // INITIALIZE 3D SCENE + POST3D SHADER PIPELINE
  // --------------------------------------------------------------------------
  function init3D() {
    if (initialized) return true;
    if (!global.THREE) return false;
    canvasEl = document.getElementById('drive-canvas');
    if (!canvasEl) return false;

    var T = global.THREE;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      console.warn('AlasRoban3D WebGL init failed:', e);
      return false;
    }
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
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
    scene.add(new T.HemisphereLight(0x162734, 0x020302, 0.16));
    moonLight = new T.DirectionalLight(0x6488a8, 0.22);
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
    roadTex = roadTextures.map; roadRoughTex = roadTextures.roughnessMap;
    roadMesh = new T.Mesh(
      new T.PlaneGeometry(11.8, 144, 1, 1),
      new T.MeshStandardMaterial({ map: roadTex, roughnessMap: roadRoughTex, roughness: 0.28, metalness: 0.56 })
    );
    roadMesh.rotation.x = -Math.PI * 0.5; roadMesh.position.set(0, 0, -56);
    scene.add(roadMesh);

    var bermMat = new T.MeshStandardMaterial({ color: 0x050806, roughness: 0.96 });
    var bermL = new T.Mesh(new T.CylinderGeometry(1.6, 2.2, 144, 7), bermMat);
    bermL.rotation.x = Math.PI * 0.5; bermL.position.set(-7.6, -0.45, -56);
    var bermR = new T.Mesh(new T.CylinderGeometry(1.6, 2.2, 144, 7), bermMat);
    bermR.rotation.x = Math.PI * 0.5; bermR.position.set(7.6, -0.45, -56);
    scene.add(bermL, bermR);

    var ground = new T.Mesh(new T.PlaneGeometry(170, 145), new T.MeshStandardMaterial({ color: 0x030504, roughness: 0.98 }));
    ground.rotation.x = -Math.PI * 0.5; ground.position.set(0, -0.06, -56);
    scene.add(ground);

    // Irregular Dense 3D Teak Forest Tunnel (uneven spacing & depth — zero soldier rows!)
    var randT = seeded(1488);
    for (var i = 0; i < 60; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      var tree = buildTree(T, i + 5);
      var zPos = -i * 1.9 - 2 - randT() * 1.6;
      var baseX = side * (6.5 + randT() * 5.8);
      tree.userData = { side: side, baseX: baseX, z: zPos };
      tree.position.set(baseX, 0, zPos);
      scene.add(tree); trees.push(tree);
    }
    for (var ac = 0; ac < 12; ac++) {
      var arch = new T.Mesh(new T.PlaneGeometry(16, 7), sharedCanopyMats[ac % sharedCanopyMats.length]);
      var az = -ac * 9.5 - 6;
      arch.position.set(0, 8.6 + (ac % 3) * 0.6, az); arch.rotation.x = Math.PI * 0.28;
      arch.userData = { z: az }; scene.add(arch); archCanopies.push(arch);
    }

    var mistTex = createMistTexture(T);
    var mistMat = new T.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.44, depthWrite: false, fog: true });
    for (var m = 0; m < 18; m++) {
      var sp = new T.Sprite(mistMat);
      var mz = -m * 6.2 - 7, mx = ((m % 5) - 2) * 3.4;
      sp.position.set(mx, 1.15 + (m % 3) * 0.45, mz); sp.scale.set(14.5, 4.8, 1);
      sp.userData = { baseX: mx, z: mz }; scene.add(sp); mistCards.push(sp);
    }

    var postGeo = new T.BoxGeometry(0.16, 0.86, 0.16);
    var postMat = new T.MeshStandardMaterial({ color: 0x626258, roughness: 0.85 });
    var reflMat = new T.MeshBasicMaterial({ color: 0xff6e36 });
    var reflGeo = new T.BoxGeometry(0.175, 0.15, 0.175);
    var pGlowTex = createSoftGlowTexture(T, 'rgba(255,126,56,0.85)', 'rgba(255,80,32,0.22)');
    var pGlowMat = new T.SpriteMaterial({ map: pGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true });
    for (var p = 0; p < 22; p++) {
      var pSide = p % 2 === 0 ? -1 : 1;
      var postGrp = new T.Group();
      var pb = new T.Mesh(postGeo, postMat); pb.position.y = 0.43;
      var pr = new T.Mesh(reflGeo, reflMat); pr.position.y = 0.70;
      var pg = new T.Sprite(pGlowMat); pg.position.set(0, 0.70, 0.12); pg.scale.set(0.95, 0.95, 1);
      postGrp.add(pb, pr, pg);
      var pz = -p * 4.8 - 3;
      postGrp.userData = { side: pSide, z: pz }; postGrp.position.set(pSide * 6.02, 0, pz);
      scene.add(postGrp); posts.push(postGrp);
    }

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

    var holeMat = new T.MeshStandardMaterial({ color: 0x040608, roughness: 0.08, metalness: 0.85 });
    var holeRimMat = new T.MeshStandardMaterial({ color: 0x2c251e, roughness: 0.9 });
    for (var oi = 0; oi < 8; oi++) {
      var oGrp = new T.Group();
      var log = new T.Mesh(new T.CylinderGeometry(0.32, 0.38, 2.8, 10), sharedBarkMat); log.rotation.z = Math.PI * 0.5; log.position.y = 0.32;
      var hole = new T.Group();
      var hWater = new T.Mesh(new T.CylinderGeometry(1.02, 0.95, 0.06, 14), holeMat); hWater.position.y = 0.02;
      var hRim = new T.Mesh(new T.TorusGeometry(1.04, 0.08, 6, 16), holeRimMat); hRim.rotation.x = Math.PI * 0.5; hRim.position.y = 0.03;
      hole.add(hWater, hRim); oGrp.add(log, hole); oGrp.userData = { log: log, hole: hole }; oGrp.visible = false;
      scene.add(oGrp); obstaclePool.push(oGrp);
    }

    truckGroup = buildPhantomTruck(T); scene.add(truckGroup);
    for (var ci = 0; ci < 2; ci++) { var ct = buildPhantomTruck(T); scene.add(ct); convoyTrucks.push(ct); }
    crosserGroup = buildGhostBillboard(T, true); crosserGroup.visible = false; scene.add(crosserGroup);
    roadsideGroup = buildGhostBillboard(T, true); roadsideGroup.visible = false; scene.add(roadsideGroup);

    bendShrineGroup = new T.Group();
    var shrineTrunk = buildTree(T, 9);
    var cloth = new T.Mesh(new T.CylinderGeometry(0.46, 0.48, 1.5, 10), new T.MeshStandardMaterial({ color: 0xead694, emissive: 0x2a1d08 })); cloth.position.y = 1.6;
    var shrineGlow = new T.PointLight(0xff8e36, 5.2, 20); shrineGlow.position.set(0, 1.8, 1.2);
    bendShrineGroup.add(shrineTrunk, cloth, shrineGlow); bendShrineGroup.visible = false; scene.add(bendShrineGroup);

    serviceGroup = new T.Group();
    var shedBody = new T.Mesh(new T.BoxGeometry(6.4, 3.8, 4.6), new T.MeshStandardMaterial({ color: 0x1b1510, roughness: 0.92 })); shedBody.position.set(0, 1.9, 0);
    var shedRoof = new T.Mesh(new T.BoxGeometry(7.2, 0.28, 5.4), new T.MeshStandardMaterial({ color: 0x261c14, roughness: 0.85 })); shedRoof.position.set(0, 3.9, 0.2); shedRoof.rotation.x = 0.08;
    var shedDoor = new T.Mesh(new T.PlaneGeometry(1.6, 2.5), new T.MeshBasicMaterial({ color: 0x090705 })); shedDoor.position.set(0.8, 1.25, 2.32);
    var shedBulb = new T.PointLight(0xffb454, 5.8, 18); shedBulb.position.set(0, 3.2, 2.9);
    serviceGhost = buildGhostBillboard(T, false); serviceGhost.position.set(0.8, 0, 2.5);
    serviceGroup.add(shedBody, shedRoof, shedDoor, shedBulb, serviceGhost); serviceGroup.visible = false; scene.add(serviceGroup);

    scareGroup = buildGhostBillboard(T, true); scareGroup.scale.set(1.65, 1.65, 1.65); scareGroup.visible = false; camera.add(scareGroup);

    buildCockpit(T);

    function onResize() {
      var rect = canvasEl.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || global.innerWidth || 1280));
      var h = Math.max(240, Math.round(rect.height || global.innerHeight || 720));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      isPortrait = (w / h) < 0.85;
      camera.fov = isPortrait ? 74 : 62;
      camera.updateProjectionMatrix();
      mirrorBasePos.y = isPortrait ? 0.50 : 0.43;
      if (wheelGroup) wheelGroup.position.y = isPortrait ? -0.46 : -0.37;
    }
    global.addEventListener('resize', onResize);
    onResize();

    initialized = true;
    return true;
  }

  function curveOffsetX(zDist, curve) { return curve * zDist * zDist * 0.0022; }

  // --------------------------------------------------------------------------
  // FRAME RENDER LOOP
  // --------------------------------------------------------------------------
  function render(state) {
    if (!init3D()) return false;

    var t = state.t || 0;
    var speed = Math.max(0, state.speedKmh || 0);
    var curve = state.roadCurve || 0;
    var carWorldX = (state.carX || 0) * 3.85;

    // Physical kinesthetics: pothole impact jolt & braking pitch-down!
    var curHull = state.hull != null ? state.hull : 100;
    if (curHull < lastHull - 1) impactJolt = 1.0;
    lastHull = curHull;
    impactJolt = Math.max(0, impactJolt - 0.08);
    var targetPitch = (state.braking ? -0.025 : 0) + Math.sin(t * 62) * impactJolt * 0.045;
    camPitch = lerp(camPitch, targetPitch, 0.18);

    var rumble = (speed > 5 ? Math.sin(t * 24) * 0.0045 : 0) + (state.shoulderAmt || 0) * Math.sin(t * 52) * 0.032 + Math.sin(t * 48) * impactJolt * 0.05;
    camera.position.x = lerp(camera.position.x, carWorldX, 0.28);
    camera.position.y = 1.34 + rumble;
    camera.rotation.x = camPitch;
    camera.rotation.z = -(state.steerAngle || 0) * 0.045;

    var scrollY = -((state.roadScroll || t * 2) * 0.42) % 1;
    if (roadTex) roadTex.offset.y = scrollY;
    if (roadRoughTex) roadRoughTex.offset.y = scrollY;

    var beamOn = state.stalled ? (Math.sin(t * 38) > 0.65 ? 0.28 : 0.04) : 1.0;
    var isHigh = !!state.highBeam;
    var bInt = (isHigh ? 82 : 56) * beamOn;
    var bDist = isHigh ? 128 : 92;
    var bCol = isHigh ? 0xf2f8ff : 0xffcc78;
    leftBeam.intensity = bInt; rightBeam.intensity = bInt;
    leftBeam.distance = bDist; rightBeam.distance = bDist;
    leftBeam.color.setHex(bCol); rightBeam.color.setHex(bCol);
    leftBeam.position.set(camera.position.x - 0.82, 0.80, -0.7);
    rightBeam.position.set(camera.position.x + 0.82, 0.80, -0.7);
    leftTarget.position.set(camera.position.x - 0.8 + curve * 4.8, 0.05, isHigh ? -58 : -34);
    rightTarget.position.set(camera.position.x + 0.8 + curve * 4.8, 0.05, isHigh ? -58 : -34);

    if (roadBounceLight) {
      roadBounceLight.intensity = (isHigh ? 7.6 : 4.8) * beamOn;
      roadBounceLight.color.setHex(bCol);
      roadBounceLight.position.set(camera.position.x + curve * 1.4, 1.05, isHigh ? -18 : -11);
    }
    if (beamGlowGroup && beamGlowMat) {
      beamGlowGroup.visible = beamOn > 0.1;
      beamGlowGroup.position.x = camera.position.x + curve * 1.2;
      beamGlowMat.opacity = (isHigh ? 0.78 : 0.50) * beamOn;
      beamGlowMat.color.setHex(isHigh ? 0xdaf0ff : 0xffcc7e);
    }

    cabinLight.intensity = 0.22 + (state.cabinFlash || 0) * 5.2;
    var lt = clamp(state.lightningFlash || 0, 0, 1);
    flashLight.intensity = lt * 8.0;
    fog.color.setRGB(0.008 + lt * 0.16, 0.016 + lt * 0.20, 0.025 + lt * 0.26);
    scene.background.copy(fog.color);

    var stepZ = Math.max(0.08, speed * 0.012);
    for (var i = 0; i < trees.length; i++) {
      var tr = trees[i]; tr.userData.z += stepZ;
      if (tr.userData.z > 3) tr.userData.z -= 114;
      tr.position.z = tr.userData.z; tr.position.x = tr.userData.baseX + curveOffsetX(-tr.userData.z, curve);
    }
    for (var a = 0; a < archCanopies.length; a++) {
      var ac = archCanopies[a]; ac.userData.z += stepZ;
      if (ac.userData.z > 2) ac.userData.z -= 114;
      ac.position.z = ac.userData.z; ac.position.x = curveOffsetX(-ac.userData.z, curve);
    }
    for (var m = 0; m < mistCards.length; m++) {
      var mc = mistCards[m]; mc.userData.z += stepZ * 0.85;
      if (mc.userData.z > 2) mc.userData.z -= 111.6;
      mc.position.z = mc.userData.z; mc.position.x = mc.userData.baseX + Math.sin(t * 0.4 + m) * 1.4 + curveOffsetX(-mc.userData.z, curve);
    }
    for (var p = 0; p < posts.length; p++) {
      var po = posts[p]; po.userData.z += stepZ;
      if (po.userData.z > 3) po.userData.z -= 105.6;
      po.position.z = po.userData.z; po.position.x = po.userData.side * 6.02 + curveOffsetX(-po.userData.z, curve);
    }

    var rAttr = rainMesh.geometry.attributes.position;
    for (var ri = 0; ri < rainPos.length; ri += 6) {
      rainPos[ri + 1] -= 0.44; rainPos[ri + 2] += stepZ * 0.96;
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
        var oz = 4 + ob.z * 74; om.visible = true;
        om.position.set((ob.laneX || 0) * 3.85 + curveOffsetX(oz, curve), 0, -oz);
        om.userData.log.visible = ob.kind === 'log'; om.userData.hole.visible = ob.kind !== 'log';
      } else om.visible = false;
    }

    var trk = state.truck;
    if (trk && trk.active && trk.z > 0.02) {
      var tz = 4 + trk.z * 82; truckGroup.visible = true;
      truckGroup.position.set((trk.laneX || 0) * 3.85 + curveOffsetX(tz, curve), 0, -tz);
    } else truckGroup.visible = false;

    var conv = state.convoy, convLanes = [-0.68, 0, 0.68];
    if (conv && conv.active && conv.z > 0.02) {
      var czv = 4 + conv.z * 82, cIdx = 0;
      for (var li = 0; li < 3; li++) {
        if (li === conv.gap || cIdx >= convoyTrucks.length) continue;
        var ctMesh = convoyTrucks[cIdx++]; ctMesh.visible = true;
        ctMesh.position.set(convLanes[li] * 3.85 + curveOffsetX(czv, curve), 0, -czv);
      }
    } else { for (var cOff = 0; cOff < convoyTrucks.length; cOff++) convoyTrucks[cOff].visible = false; }

    if (state.service && state.mode === 'playing') {
      var sApp = clamp(1 - (state.service.time || 0) / Math.max(1, state.service.limit || 20), 0, 1);
      serviceGroup.visible = true; serviceGroup.position.set(camera.position.x - 1.2, 0, -10.5); serviceGroup.rotation.y = 0.22;
      if (serviceGhost) serviceGhost.position.set(0.8, 0, 2.6 + sApp * 5.2);
      camera.rotation.y = lerp(camera.rotation.y, 0.08, 0.12);
    } else { serviceGroup.visible = false; camera.rotation.y = lerp(camera.rotation.y, 0, 0.14); }

    var cr = state.crosser;
    if (cr && cr.active) {
      var cz = 4 + clamp(cr.z || 0.3, 0.04, 1) * 62; crosserGroup.visible = true;
      crosserGroup.position.set((cr.x || 0) * 4.2 + curveOffsetX(cz, curve), Math.sin(t * 5) * 0.06, -cz);
    } else crosserGroup.visible = false;

    var rg = state.roadsideGhosts && state.roadsideGhosts[0];
    if (rg && rg.z > 0.03) {
      var rz = 4 + rg.z * 72; roadsideGroup.visible = true;
      roadsideGroup.position.set((rg.side || 1) * 5.2 + curveOffsetX(rz, curve), 0, -rz);
    } else roadsideGroup.visible = false;

    var ab = state.activeBend;
    if (ab && ab.z > 0.03) {
      var bz = 4 + ab.z * 78; bendShrineGroup.visible = true;
      bendShrineGroup.position.set((ab.side || 1) * 6.5 + curveOffsetX(bz, curve), 0, -bz);
    } else bendShrineGroup.visible = false;

    if (wheelGroup) wheelGroup.rotation.z = -(state.steerAngle || 0) * 1.45 - (state.carX || 0) * 0.25;
    var wp = Math.sin(state.wiperPhase || t * 2.1) * 0.42;
    if (wiperL && wiperR) { wiperL.rotation.z = -1.08 + wp; wiperR.rotation.z = -1.08 + wp; }
    if (talismanGroup) talismanGroup.rotation.z = lerp(talismanGroup.rotation.z, -(state.steerAngle || 0) * 0.36 - curve * 0.22 + Math.sin(t * 2.5) * 0.06, 0.14);
    if (mirrorGroup) {
      var mz = clamp(state.mirrorZoom || 0, 0, 1);
      mirrorGroup.position.y = lerp(mirrorBasePos.y, 0.20, mz);
      mirrorGroup.position.z = lerp(mirrorBasePos.z, -0.68, mz);
      var mScale = lerp(1.0, 1.38, mz);
      mirrorGroup.scale.set(mScale, mScale, 1);
    }

    if (Math.abs(t - lastDashUpdate) > 0.05) { lastDashUpdate = t; updateDashTexture(state); updateMirrorTexture(state); }
    if (Math.abs(t - lastGlassUpdate) > 0.04) { lastGlassUpdate = t; updateGlassDrops(t, wp); }

    var sanity01 = clamp((state.sanity != null ? state.sanity : 100) / 100, 0, 1);
    var dread = clamp((1 - sanity01) * 0.85 + (state.stalled ? 0.45 : 0) + (state.backseat && state.backseat.active ? 0.25 : 0), 0, 1);

    if (state.mode === 'scare') {
      var sp01 = clamp((state.scareTimer || 0) / Math.max(0.1, state.scareDuration || 0.78), 0, 1);
      scareGroup.visible = true;
      scareGroup.position.set((Math.random() - 0.5) * 0.12, -1.6 + (Math.random() - 0.5) * 0.1, lerp(-2.2, -0.58, sp01));
      cabinLight.color.setHex(0xff2830); cabinLight.intensity = 6.5; dread = 1.0;
    } else { scareGroup.visible = false; cabinLight.color.setHex(0xffdfa6); }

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

  global.AlasRoban3D = { render: render };
})(window);
