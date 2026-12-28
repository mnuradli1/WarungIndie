/* ============================================================================
   14-alas-roban-0100/scene3d.js — Flagship Real-Time 3D Three.js Horror Engine
   First-person 1994 Indonesian sedan driving through rain-drenched, misty
   Alas Roban teak highway (THREE r150). Wet specular asphalt, painterly foliage
   canopy tunnel, soft volumetric beams, sculpted 3D analog dashboard, leather
   steering wheel, slim rearview mirror with detailed backseat apparition.
   Zero CDN • Native DPR • Desktop 16:9 + Mobile 9:16 • 60 FPS
   ============================================================================ */
(function (global) {
  'use strict';

  var renderer = null, scene = null, camera = null, canvasEl = null;

  // Dynamic lights & volumetric glows
  var leftBeam = null, rightBeam = null;
  var leftTarget = null, rightTarget = null;
  var beamGlowGroup = null, beamGlowMat = null;
  var cabinLight = null, flashLight = null, moonLight = null, dashGlowLight = null;
  var fog = null;

  // Road & environment pools
  var roadMesh = null, roadTex = null, roadRoughTex = null;
  var trees = [];
  var mistCards = [];
  var posts = [];
  var rainMesh = null, rainPos = null;

  // 3D Cockpit attached to camera
  var cockpitGroup = null;
  var wheelGroup = null;
  var wiperL = null, wiperR = null;
  var talismanGroup = null;
  var dashCanvas = null, dashCtx = null, dashTex = null;
  var glassDropCanvas = null, glassDropCtx = null, glassDropTex = null;
  var mirrorGroup = null, mirrorCanvas = null, mirrorCtx = null, mirrorTex = null;
  var mirrorBasePos = { x: 0.0, y: 0.44, z: -1.04 };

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
  var initialized = false;
  var isPortrait = false;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // --------------------------------------------------------------------------
  // PROCEDURAL HIGH-DETAIL TEXTURES (Baked once at init)
  // --------------------------------------------------------------------------
  function createWetAsphaltTextures(T) {
    var colC = document.createElement('canvas');
    colC.width = 512; colC.height = 1024;
    var g = colC.getContext('2d');

    var roughC = document.createElement('canvas');
    roughC.width = 512; roughC.height = 1024;
    var rg = roughC.getContext('2d');

    // Muddy grassy shoulder + wet tarmac base
    g.fillStyle = '#0e110d';
    g.fillRect(0, 0, 512, 1024);
    g.fillStyle = '#181a1d';
    g.fillRect(36, 0, 440, 1024);

    // Roughness base: matte shoulders, glossy wet asphalt & puddles in middle
    rg.fillStyle = '#e0e0e0';
    rg.fillRect(0, 0, 512, 1024);
    rg.fillStyle = '#686868';
    rg.fillRect(36, 0, 440, 1024);

    // Subtle specular wet tire tracks (dark shiny grooves reflecting headlights!)
    var rutXs = [132, 198, 314, 380];
    for (var ri = 0; ri < rutXs.length; ri++) {
      var rx = rutXs[ri];
      var gRut = g.createLinearGradient(rx - 22, 0, rx + 22, 0);
      gRut.addColorStop(0, 'rgba(0,0,0,0)');
      gRut.addColorStop(0.5, 'rgba(4,7,10,0.48)');
      gRut.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gRut;
      g.fillRect(rx - 22, 0, 44, 1024);

      var rRut = rg.createLinearGradient(rx - 24, 0, rx + 24, 0);
      rRut.addColorStop(0, 'rgba(104,104,104,0)');
      rRut.addColorStop(0.5, 'rgba(20,20,20,0.92)');
      rRut.addColorStop(1, 'rgba(104,104,104,0)');
      rg.fillStyle = rRut;
      rg.fillRect(rx - 24, 0, 48, 1024);
    }

    // Asphalt grain aggregate, cracks & fallen teak leaves on edges
    for (var i = 0; i < 6500; i++) {
      var x = (i * 197 + (i % 23) * 41) % 512;
      var y = (i * 331 + (i % 19) * 53) % 1024;
      var onRoad = x > 38 && x < 474;
      if (onRoad) {
        var b = 18 + (i % 22);
        g.fillStyle = 'rgba(' + b + ',' + (b + 2) + ',' + (b + 4) + ',0.32)';
        g.fillRect(x, y, 2, 2 + (i % 3));
      } else {
        g.fillStyle = i % 3 === 0 ? 'rgba(42,32,18,0.45)' : 'rgba(18,28,16,0.5)';
        g.fillRect(x, y, 3, 5);
      }
    }

    // Glossy rain puddles across tarmac
    for (var p = 0; p < 18; p++) {
      var px = 75 + ((p * 173) % 360);
      var py = (p * 229) % 1024;
      var pw = 24 + (p % 5) * 14;
      var ph = 42 + (p % 4) * 26;
      rg.fillStyle = 'rgba(12,12,12,0.88)';
      rg.beginPath();
      rg.ellipse(px, py, pw, ph, (p % 3 - 1) * 0.25, 0, Math.PI * 2);
      rg.fill();
      g.fillStyle = 'rgba(10,14,18,0.36)';
      g.beginPath();
      g.ellipse(px, py, pw, ph, (p % 3 - 1) * 0.25, 0, Math.PI * 2);
      g.fill();
    }

    // Tar cracks
    g.strokeStyle = 'rgba(5,6,8,0.68)';
    g.lineWidth = 1.6;
    for (var c = 0; c < 14; c++) {
      var cx = 60 + ((c * 137) % 380);
      var cy = (c * 179) % 1024;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + 22, cy + 38);
      g.lineTo(cx - 10, cy + 84);
      g.stroke();
    }

    // Faded yellow Pantura edge lines
    g.fillStyle = 'rgba(218, 174, 72, 0.72)';
    g.fillRect(46, 0, 8, 1024);
    g.fillRect(458, 0, 8, 1024);

    // Worn dashed white lane dividers (3 lanes)
    g.fillStyle = 'rgba(214, 222, 224, 0.68)';
    for (var yDash = 0; yDash < 1024; yDash += 128) {
      g.fillRect(184, yDash + 14, 7, 58);
      g.fillRect(321, yDash + 14, 7, 58);
    }

    var tex = new T.CanvasTexture(colC);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(1, 10);
    tex.anisotropy = 8;

    var rTex = new T.CanvasTexture(roughC);
    rTex.wrapS = T.RepeatWrapping; rTex.wrapT = T.RepeatWrapping;
    rTex.repeat.set(1, 10);
    rTex.anisotropy = 4;

    return { map: tex, roughnessMap: rTex };
  }

  function createBarkTexture(T) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#181410';
    g.fillRect(0, 0, 128, 256);
    for (var i = 0; i < 90; i++) {
      var x = (i * 17) % 128;
      g.fillStyle = i % 2 === 0 ? 'rgba(42,34,24,0.45)' : 'rgba(6,5,4,0.65)';
      g.fillRect(x, 0, 2 + (i % 4), 256);
    }
    // Moss patches on damp Java teak bark
    for (var m = 0; m < 18; m++) {
      g.fillStyle = 'rgba(24, 38, 20, 0.35)';
      g.beginPath();
      g.ellipse((m * 37) % 128, (m * 53) % 256, 8 + (m % 8), 16 + (m % 12), 0, 0, Math.PI * 2);
      g.fill();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function createCanopyTexture(T) {
    // Organic jagged Indonesian teak leaf & branch silhouette (NOT blocky polygons!)
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);

    // Gnarled branch skeleton
    g.strokeStyle = '#12100d';
    g.lineCap = 'round';
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(128, 240); g.quadraticCurveTo(122, 165, 132, 95); g.stroke();
    g.lineWidth = 4;
    var bEnds = [[48, 120], [208, 114], [64, 68], [192, 62], [116, 44], [156, 48]];
    for (var b = 0; b < bEnds.length; b++) {
      g.beginPath();
      g.moveTo(128, 145 - (b % 3) * 24);
      g.quadraticCurveTo((128 + bEnds[b][0]) * 0.5, bEnds[b][1] + 22, bEnds[b][0], bEnds[b][1]);
      g.stroke();
    }

    // Layered leafy frond clusters with nocturnal sheen
    for (var i = 0; i < 190; i++) {
      var ang = (i * 2.39996);
      var rad = Math.sqrt(i / 190) * 96;
      var lx = 128 + Math.cos(ang) * rad * 1.12;
      var ly = 112 + Math.sin(ang) * rad * 0.78;
      var lr = 8 + (i % 13);
      var shade = i % 5 === 0 ? '#1b2b20' : (i % 2 === 0 ? '#0c1610' : '#132118');
      g.fillStyle = shade;
      g.beginPath();
      g.ellipse(lx, ly, lr * 1.3, lr * 0.65, ang, 0, Math.PI * 2);
      g.fill();
    }
    // Subtle hanging liana vines
    g.strokeStyle = 'rgba(14, 22, 16, 0.72)';
    g.lineWidth = 1.6;
    for (var v = 0; v < 7; v++) {
      var vx = 52 + v * 26;
      g.beginPath();
      g.moveTo(vx, 140 + (v % 3) * 14);
      g.quadraticCurveTo(vx + 6, 188, vx - 4, 226 + (v % 4) * 6);
      g.stroke();
    }

    var tex = new T.CanvasTexture(c);
    return tex;
  }

  function createSoftGlowTexture(T, innerRGBA, midRGBA) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(128, 128, 2, 128, 128, 126);
    rg.addColorStop(0, innerRGBA);
    rg.addColorStop(0.35, midRGBA);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }

  function createMistTexture(T) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(128, 68, 12, 128, 68, 120);
    rg.addColorStop(0, 'rgba(155, 178, 174, 0.24)');
    rg.addColorStop(0.55, 'rgba(115, 138, 136, 0.10)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 256, 128);
    return new T.CanvasTexture(c);
  }

  function createVinylTexture(T) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#0e1013';
    g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 3200; i++) {
      var x = (i * 73) % 256;
      var y = (i * 139) % 256;
      var v = i % 2 === 0 ? 24 : 8;
      g.fillStyle = 'rgba(' + v + ',' + (v + 2) + ',' + (v + 4) + ',0.38)';
      g.fillRect(x, y, 2, 2);
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
  }

  function createPolaroidTexture(T) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 152;
    var g = c.getContext('2d');
    // Aged cream polaroid border
    g.fillStyle = '#c8beaa';
    g.fillRect(0, 0, 128, 152);
    g.strokeStyle = 'rgba(40,32,24,0.35)';
    g.lineWidth = 2;
    g.strokeRect(1, 1, 126, 150);
    // Grainy sepia photo inside
    var pg = g.createLinearGradient(0, 10, 0, 118);
    pg.addColorStop(0, '#1e1b18');
    pg.addColorStop(1, '#090807');
    g.fillStyle = pg;
    g.fillRect(10, 10, 108, 108);
    // Faint faded figure standing beside a car in 1994
    g.fillStyle = 'rgba(182, 168, 148, 0.36)';
    g.beginPath(); g.ellipse(64, 54, 14, 17, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(64, 96, 26, 30, 0, 0, Math.PI * 2); g.fill();
    // Tiny hollow dark eyes
    g.fillStyle = '#090707';
    g.beginPath(); g.arc(59, 52, 2.3, 0, Math.PI * 2); g.arc(69, 52, 2.3, 0, Math.PI * 2); g.fill();
    // Faded red ink date
    g.fillStyle = 'rgba(148, 36, 32, 0.72)';
    g.font = 'bold 10px monospace';
    g.textAlign = 'center';
    g.fillText('1994 • BATANG', 64, 138);
    return new T.CanvasTexture(c);
  }

  function createGhostFigureTexture(T, isWhiteShroud) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    var g = c.getContext('2d');
    g.clearRect(0, 0, 256, 512);

    // Tattered misty hem shadow
    var hg = g.createRadialGradient(128, 340, 20, 128, 340, 140);
    hg.addColorStop(0, isWhiteShroud ? 'rgba(188, 198, 192, 0.25)' : 'rgba(20, 22, 24, 0.35)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hg;
    g.fillRect(0, 160, 256, 352);

    // Flowing tattered shroud / kain kafan or dark jacket
    var robe = g.createLinearGradient(76, 130, 180, 480);
    if (isWhiteShroud) {
      robe.addColorStop(0, '#c8d0ca');
      robe.addColorStop(0.55, '#86928c');
      robe.addColorStop(1, 'rgba(42, 48, 46, 0.08)');
    } else {
      robe.addColorStop(0, '#2a2624');
      robe.addColorStop(0.6, '#141212');
      robe.addColorStop(1, 'rgba(8, 8, 8, 0.12)');
    }
    g.fillStyle = robe;
    g.beginPath();
    g.moveTo(92, 145);
    g.quadraticCurveTo(64, 270, 56, 468);
    g.lineTo(92, 444); g.lineTo(116, 486); g.lineTo(144, 446); g.lineTo(176, 476); g.lineTo(202, 456);
    g.quadraticCurveTo(192, 270, 164, 145);
    g.closePath();
    g.fill();

    // Vertical wet cloth folds & mud stains
    g.strokeStyle = isWhiteShroud ? 'rgba(28, 36, 34, 0.45)' : 'rgba(0,0,0,0.6)';
    g.lineWidth = 3;
    for (var f = -2; f <= 2; f++) {
      g.beginPath();
      g.moveTo(128 + f * 14, 152);
      g.quadraticCurveTo(128 + f * 22, 300, 128 + f * 28, 452);
      g.stroke();
    }

    // Long dangling skeletal arms
    g.strokeStyle = isWhiteShroud ? '#9aa49e' : '#3a3430';
    g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(92, 164); g.quadraticCurveTo(66, 232, 74, 312); g.stroke();
    g.beginPath(); g.moveTo(164, 164); g.quadraticCurveTo(190, 232, 182, 312); g.stroke();

    // Tangled matted black hair draped over shoulders
    g.fillStyle = '#070709';
    g.beginPath();
    g.ellipse(128, 108, 44, 56, 0, 0, Math.PI * 2);
    g.fill();
    for (var s = 0; s < 18; s++) {
      var sx = 88 + s * 4.7;
      g.strokeStyle = '#050507';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(sx, 118);
      g.quadraticCurveTo(sx + (s % 2 ? 6 : -6), 178, sx + (s - 9) * 1.4, 236 + (s % 4) * 16);
      g.stroke();
    }

    // Pale corpse face peering forward
    var fg = g.createRadialGradient(128, 96, 4, 128, 104, 36);
    fg.addColorStop(0, isWhiteShroud ? '#dce2da' : '#b2bab2');
    fg.addColorStop(1, '#58625e');
    g.fillStyle = fg;
    g.beginPath(); g.ellipse(128, 104, 27, 36, 0, 0, Math.PI * 2); g.fill();

    // Sunken bruised eye sockets + unsettling pinpoint pale glare
    g.fillStyle = '#060508';
    g.beginPath();
    g.ellipse(116, 98, 7.5, 6.2, 0.1, 0, Math.PI * 2);
    g.ellipse(140, 98, 7.5, 6.2, -0.1, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f8f2ea';
    g.beginPath();
    g.arc(116, 98, 1.8, 0, Math.PI * 2);
    g.arc(140, 98, 1.8, 0, Math.PI * 2);
    g.fill();

    // Parted gaunt mouth
    g.fillStyle = '#14080a';
    g.beginPath(); g.ellipse(128, 121, 9, 5.5, 0, 0, Math.PI * 2); g.fill();

    return new T.CanvasTexture(c);
  }

  // --------------------------------------------------------------------------
  // 3D WORLD ENTITY BUILDERS
  // --------------------------------------------------------------------------
  var sharedBarkMat = null, sharedCanopyMat = null, sharedFlareTex = null;

  function buildTree(T, seed) {
    var grp = new T.Group();
    var h = 9.5 + (seed % 5) * 1.6;
    var rBot = 0.30 + (seed % 3) * 0.08;
    var trunk = new T.Mesh(new T.CylinderGeometry(rBot * 0.52, rBot, h, 8), sharedBarkMat);
    trunk.position.y = h * 0.5;
    trunk.rotation.z = ((seed % 7) - 3) * 0.025;
    grp.add(trunk);

    // Crossed painterly canopy cards (organic branches + teak leaves, zero faceted crystal look!)
    var cSize = 6.2 + (seed % 4) * 1.1;
    var card1 = new T.Mesh(new T.PlaneGeometry(cSize, cSize), sharedCanopyMat);
    card1.position.set(0, h - 1.2, 0);
    var card2 = new T.Mesh(new T.PlaneGeometry(cSize * 0.9, cSize * 0.9), sharedCanopyMat);
    card2.position.set(0, h - 1.8, 0);
    card2.rotation.y = Math.PI * 0.48;
    grp.add(card1, card2);

    return grp;
  }

  function buildPhantomTruck(T) {
    var g = new T.Group();
    // Rusty Indonesian timber truck cab & dark tarpaulin cargo
    var cab = new T.Mesh(
      new T.BoxGeometry(2.38, 2.35, 2.3),
      new T.MeshStandardMaterial({ color: 0x261d14, roughness: 0.78, metalness: 0.28 })
    );
    cab.position.set(0, 1.55, 1.45);
    var grille = new T.Mesh(
      new T.BoxGeometry(1.9, 0.72, 0.12),
      new T.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.6, metalness: 0.6 })
    );
    grille.position.set(0, 1.05, 2.62);
    var windshield = new T.Mesh(
      new T.BoxGeometry(2.08, 0.78, 0.1),
      new T.MeshStandardMaterial({ color: 0x070a0d, roughness: 0.18, metalness: 0.85 })
    );
    windshield.position.set(0, 2.1, 2.58);
    var cargo = new T.Mesh(
      new T.BoxGeometry(2.58, 3.25, 6.2),
      new T.MeshStandardMaterial({ color: 0x101312, roughness: 0.92 })
    );
    cargo.position.set(0, 2.1, -2.5);

    // Blinding halogen headlight orbs + additive lens flare sprites
    var bulbGeo = new T.SphereGeometry(0.24, 10, 10);
    var bulbMat = new T.MeshBasicMaterial({ color: 0xfff3d4 });
    var bL = new T.Mesh(bulbGeo, bulbMat); bL.position.set(-0.88, 1.02, 2.66);
    var bR = new T.Mesh(bulbGeo, bulbMat); bR.position.set(0.88, 1.02, 2.66);

    var flareMat = new T.SpriteMaterial({
      map: sharedFlareTex, color: 0xffdf9e, transparent: true, opacity: 0.92,
      blending: T.AdditiveBlending, depthWrite: false
    });
    var fL = new T.Sprite(flareMat); fL.position.set(-0.88, 1.02, 2.85); fL.scale.set(3.4, 3.4, 1);
    var fR = new T.Sprite(flareMat); fR.position.set(0.88, 1.02, 2.85); fR.scale.set(3.4, 3.4, 1);

    // Red amber cab roof markers
    var roofMat = new T.MeshBasicMaterial({ color: 0xff3628 });
    for (var k = -1; k <= 1; k++) {
      var m = new T.Mesh(new T.BoxGeometry(0.16, 0.1, 0.12), roofMat);
      m.position.set(k * 0.65, 2.82, 2.55);
      g.add(m);
    }
    var truckLight = new T.PointLight(0xffcb78, 9, 28);
    truckLight.position.set(0, 1.25, 4.2);

    g.add(cab, grille, windshield, cargo, bL, bR, fL, fR, truckLight);
    g.visible = false;
    return g;
  }

  function buildGhostBillboard(T, isWhiteShroud) {
    var tex = createGhostFigureTexture(T, isWhiteShroud);
    var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: T.DoubleSide, fog: true });
    var mesh = new T.Mesh(new T.PlaneGeometry(1.45, 2.55), mat);
    mesh.position.y = 1.28;
    var g = new T.Group();
    g.add(mesh);
    return g;
  }

  // --------------------------------------------------------------------------
  // SCULPTED 1994 INDONESIAN SEDAN 3D COCKPIT
  // --------------------------------------------------------------------------
  function buildCockpit(T) {
    cockpitGroup = new T.Group();
    var vinylTex = createVinylTexture(T);
    var vinylMat = new T.MeshStandardMaterial({ map: vinylTex, color: 0x16191e, roughness: 0.78, metalness: 0.12 });
    var darkTrimMat = new T.MeshStandardMaterial({ color: 0x090b0d, roughness: 0.85, metalness: 0.15 });
    var hoodMat = new T.MeshStandardMaterial({ color: 0x0e1418, roughness: 0.24, metalness: 0.68 });
    var leatherMat = new T.MeshStandardMaterial({ color: 0x121417, roughness: 0.58, metalness: 0.18 });
    var chromeMat = new T.MeshStandardMaterial({ color: 0x5c646a, roughness: 0.28, metalness: 0.82 });

    // Subtle rain-glossed car bonnet/hood extending forward under windshield
    var hood = new T.Mesh(new T.BoxGeometry(2.15, 0.08, 1.55), hoodMat);
    hood.position.set(0, -0.58, -1.95);
    hood.rotation.x = 0.04;
    cockpitGroup.add(hood);

    // Sculpted lower dashboard deck & subtle low-profile instrument brow (never blocks road!)
    var dashBase = new T.Mesh(new T.BoxGeometry(2.8, 0.34, 0.72), vinylMat);
    dashBase.position.set(0, -0.58, -1.04);
    dashBase.rotation.x = 0.10;
    cockpitGroup.add(dashBase);

    var cowlLip = new T.Mesh(new T.BoxGeometry(0.86, 0.045, 0.32), vinylMat);
    cowlLip.position.set(0, -0.36, -0.98);
    cockpitGroup.add(cowlLip);

    // Sleek A-pillars framing the wide windshield (pushed out cleanly on widescreen!)
    var pGeo = new T.BoxGeometry(0.085, 1.75, 0.11);
    var pL = new T.Mesh(pGeo, darkTrimMat); pL.position.set(-1.32, 0.08, -1.08); pL.rotation.z = -0.22;
    var pR = new T.Mesh(pGeo, darkTrimMat); pR.position.set(1.32, 0.08, -1.08); pR.rotation.z = 0.22;
    var roofHeader = new T.Mesh(new T.BoxGeometry(2.7, 0.18, 0.24), darkTrimMat);
    roofHeader.position.set(0, 0.72, -1.0);
    cockpitGroup.add(pL, pR, roofHeader);

    // Live Analog Glowing 1994 Sedan Speedometer & Tachometer Cluster
    dashCanvas = document.createElement('canvas');
    dashCanvas.width = 512; dashCanvas.height = 176;
    dashCtx = dashCanvas.getContext('2d');
    dashTex = new T.CanvasTexture(dashCanvas);
    var dashScreen = new T.Mesh(
      new T.PlaneGeometry(0.74, 0.23),
      new T.MeshBasicMaterial({ map: dashTex, transparent: true })
    );
    dashScreen.position.set(0, -0.47, -0.96);
    dashScreen.rotation.x = -0.15;
    cockpitGroup.add(dashScreen);

    // Subtle green-amber instrument glow spilling onto steering wheel
    dashGlowLight = new T.PointLight(0x64d694, 0.85, 1.8);
    dashGlowLight.position.set(0, -0.36, -0.78);
    cockpitGroup.add(dashGlowLight);

    // Sculpted 3-Spoke 90s Leather Steering Wheel (rotates dynamically with steerAngle!)
    wheelGroup = new T.Group();
    wheelGroup.position.set(0, -0.44, -0.76);
    wheelGroup.rotation.x = -0.20;
    var rim = new T.Mesh(new T.TorusGeometry(0.22, 0.022, 14, 42), leatherMat);
    var topMarker = new T.Mesh(new T.BoxGeometry(0.022, 0.026, 0.03), new T.MeshStandardMaterial({ color: 0xa43428, roughness: 0.45 }));
    topMarker.position.set(0, 0.22, 0.005);
    var hub = new T.Mesh(new T.CylinderGeometry(0.062, 0.068, 0.042, 18), vinylMat);
    hub.rotation.x = Math.PI * 0.5;
    var badgeRing = new T.Mesh(new T.TorusGeometry(0.026, 0.004, 8, 18), chromeMat);
    badgeRing.position.z = 0.023;
    var spkL = new T.Mesh(new T.BoxGeometry(0.16, 0.030, 0.022), leatherMat); spkL.position.set(-0.11, -0.02, 0); spkL.rotation.z = 0.14;
    var spkR = new T.Mesh(new T.BoxGeometry(0.16, 0.030, 0.022), leatherMat); spkR.position.set(0.11, -0.02, 0); spkR.rotation.z = -0.14;
    var spkB = new T.Mesh(new T.BoxGeometry(0.038, 0.17, 0.022), leatherMat); spkB.position.set(0, -0.12, 0);
    wheelGroup.add(rim, topMarker, hub, badgeRing, spkL, spkR, spkB);
    cockpitGroup.add(wheelGroup);

    // Slim, curved rubber windshield wipers resting near base of windshield
    var wiperMat = new T.MeshBasicMaterial({ color: 0x060708 });
    wiperL = new T.Group(); wiperL.position.set(-0.48, -0.52, -1.24);
    var armL = new T.Mesh(new T.BoxGeometry(0.012, 0.54, 0.01), wiperMat); armL.position.y = 0.27;
    var bladeL = new T.Mesh(new T.BoxGeometry(0.007, 0.34, 0.012), wiperMat); bladeL.position.set(0.004, 0.42, 0.004);
    wiperL.add(armL, bladeL);

    wiperR = new T.Group(); wiperR.position.set(0.12, -0.52, -1.24);
    var armR = new T.Mesh(new T.BoxGeometry(0.012, 0.54, 0.01), wiperMat); armR.position.y = 0.27;
    var bladeR = new T.Mesh(new T.BoxGeometry(0.007, 0.34, 0.012), wiperMat); bladeR.position.set(0.004, 0.42, 0.004);
    wiperR.add(armR, bladeR);
    cockpitGroup.add(wiperL, wiperR);

    // Subtle animated windshield raindrop glass overlay
    glassDropCanvas = document.createElement('canvas');
    glassDropCanvas.width = 512; glassDropCanvas.height = 256;
    glassDropCtx = glassDropCanvas.getContext('2d');
    glassDropTex = new T.CanvasTexture(glassDropCanvas);
    var glassOverlay = new T.Mesh(
      new T.PlaneGeometry(2.4, 1.25),
      new T.MeshBasicMaterial({ map: glassDropTex, transparent: true, opacity: 0.48, depthWrite: false })
    );
    glassOverlay.position.set(0, 0.04, -1.16);
    cockpitGroup.add(glassOverlay);

    // Sleek Automotive Rearview Mirror + Delicate Hanging 1994 Polaroid Talisman
    mirrorGroup = new T.Group();
    mirrorGroup.position.set(mirrorBasePos.x, mirrorBasePos.y, mirrorBasePos.z);

    var mirrorStalk = new T.Mesh(new T.CylinderGeometry(0.009, 0.011, 0.14, 8), darkTrimMat);
    mirrorStalk.position.set(0, 0.11, -0.02);
    var mirrorHousing = new T.Mesh(new T.BoxGeometry(0.42, 0.125, 0.028), darkTrimMat);
    var mirrorRim = new T.Mesh(new T.BoxGeometry(0.43, 0.132, 0.018), chromeMat);
    mirrorRim.position.z = -0.006;

    mirrorCanvas = document.createElement('canvas');
    mirrorCanvas.width = 384; mirrorCanvas.height = 112;
    mirrorCtx = mirrorCanvas.getContext('2d');
    mirrorTex = new T.CanvasTexture(mirrorCanvas);
    var mirrorGlass = new T.Mesh(
      new T.PlaneGeometry(0.39, 0.104),
      new T.MeshBasicMaterial({ map: mirrorTex })
    );
    mirrorGlass.position.z = 0.016;

    // Delicate dark cord + weathered 1994 family Polaroid hanging off mirror stalk
    talismanGroup = new T.Group();
    talismanGroup.position.set(0.03, -0.06, -0.005);
    var twine = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.11, 6), new T.MeshBasicMaterial({ color: 0x2a241f }));
    twine.position.y = -0.055;
    var polaroid = new T.Mesh(
      new T.PlaneGeometry(0.068, 0.082),
      new T.MeshBasicMaterial({ map: createPolaroidTexture(T), side: T.DoubleSide })
    );
    polaroid.position.y = -0.145;
    talismanGroup.add(twine, polaroid);

    mirrorGroup.add(mirrorStalk, mirrorRim, mirrorHousing, mirrorGlass, talismanGroup);
    cockpitGroup.add(mirrorGroup);

    camera.add(cockpitGroup);
  }

  function updateDashTexture(state) {
    if (!dashCtx) return;
    var g = dashCtx, w = 512, h = 176;
    g.clearRect(0, 0, w, h);

    // Dark recessed matte instrument cluster housing
    g.fillStyle = '#060809';
    g.beginPath(); g.roundRect(8, 12, w - 16, h - 20, 22); g.fill();
    g.strokeStyle = 'rgba(130, 152, 146, 0.2)';
    g.lineWidth = 2; g.stroke();

    var spd = clamp(state.speedKmh || 0, 0, 140);
    var rpm01 = clamp(spd / 110 + (state.gear === 2 ? 0.25 : 0), 0.12, 1);

    // Helper: realistic glowing 90s analog dial
    function drawDial(cx, cy, r, frac, maxVal, unit, accentCol) {
      var bg = g.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      bg.addColorStop(0, '#0f1714');
      bg.addColorStop(1, '#040606');
      g.fillStyle = bg;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(128, 226, 168, 0.28)';
      g.lineWidth = 2; g.stroke();

      for (var t = 0; t <= 10; t++) {
        var ang = Math.PI * 0.78 + (t / 10) * Math.PI * 1.44;
        var major = t % 2 === 0;
        g.strokeStyle = t >= 8 ? 'rgba(235, 78, 72, 0.82)' : accentCol;
        g.lineWidth = major ? 2.2 : 1.2;
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * (r - (major ? 12 : 7)), cy + Math.sin(ang) * (r - (major ? 12 : 7)));
        g.lineTo(cx + Math.cos(ang) * (r - 2), cy + Math.sin(ang) * (r - 2));
        g.stroke();
      }
      g.fillStyle = 'rgba(182, 228, 198, 0.62)';
      g.font = '700 11px monospace';
      g.textAlign = 'center';
      g.fillText(unit, cx, cy + 28);

      // Glowing orange-red needle
      var nAng = Math.PI * 0.78 + clamp(frac, 0, 1) * Math.PI * 1.44;
      g.strokeStyle = '#ff6b3d';
      g.shadowColor = '#ff5424';
      g.shadowBlur = 7;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - Math.cos(nAng) * 8, cy - Math.sin(nAng) * 8);
      g.lineTo(cx + Math.cos(nAng) * (r - 12), cy + Math.sin(nAng) * (r - 12));
      g.stroke();
      g.shadowBlur = 0;

      g.fillStyle = '#222629';
      g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    }

    drawDial(108, 94, 58, spd / 120, 120, 'KM/J', 'rgba(130, 236, 170, 0.78)');
    drawDial(404, 94, 58, rpm01, 8, 'RPM', 'rgba(242, 196, 114, 0.75)');

    // Center digital LCD odometer + beam & stall indicator icons
    g.fillStyle = '#07110b';
    g.fillRect(192, 52, 128, 72);
    g.strokeStyle = 'rgba(104, 212, 148, 0.28)';
    g.lineWidth = 1.5; g.strokeRect(192, 52, 128, 72);

    g.fillStyle = '#7bf5a8';
    g.font = 'bold 24px monospace';
    g.textAlign = 'center';
    g.fillText('KM ' + (state.km || 0).toFixed(1), 256, 86);

    g.fillStyle = state.stalled ? '#ff4a52' : (state.highBeam ? '#8cd0ff' : '#e6b868');
    g.font = 'bold 12px monospace';
    g.fillText(state.stalled ? 'MESIN MATI' : (state.highBeam ? 'LAMPU JAUH' : 'LAMPU DEKAT'), 256, 112);

    dashTex.needsUpdate = true;
  }

  function updateGlassDrops(t, wiperAngle) {
    if (!glassDropCtx) return;
    var g = glassDropCtx, w = 512, h = 256;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210, 228, 236, 0.34)';
    g.lineWidth = 1.1;
    // Rain streaks sliding down outside wiper sweep arcs
    for (var i = 0; i < 42; i++) {
      var rx = ((i * 89 + Math.floor(t * 24) * (i % 3)) % w);
      var ry = ((i * 53 + t * (90 + (i % 5) * 28)) % h);
      // Skip fresh wiped arc when wipers swing past
      var distWipe = Math.abs((rx / w - 0.5) - Math.sin(wiperAngle) * 0.25);
      if (distWipe < 0.08 && ry > 85) continue;
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 1, ry + 7 + (i % 7));
      g.stroke();
    }
    glassDropTex.needsUpdate = true;
  }

  function updateMirrorTexture(state) {
    if (!mirrorCtx) return;
    var g = mirrorCtx, w = 384, h = 112;
    var cab = clamp(state.cabinFlash || 0, 0, 1);

    // Dark tinted rear cabin + rear window glowing faintly from taillights
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, cab > 0.1 ? '#36332a' : '#080b0d');
    bg.addColorStop(1, cab > 0.1 ? '#201d16' : '#030506');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Rear window silhouette & crimson brake light mist
    g.fillStyle = '#0d1416';
    g.fillRect(36, 12, w - 72, 50);
    var tg = g.createRadialGradient(w * 0.5, 42, 6, w * 0.5, 42, 130);
    tg.addColorStop(0, 'rgba(186, 36, 32, 0.28)');
    tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = tg;
    g.fillRect(36, 12, w - 72, 50);

    // Dark rear-seat headrests (left & right)
    g.fillStyle = '#111417';
    g.beginPath(); g.roundRect(68, 52, 54, 48, 8); g.fill();
    g.beginPath(); g.roundRect(262, 52, 54, 48, 8); g.fill();

    // Terrifying Backseat Passenger Apparition!
    var b = state.backseat;
    if (b && b.active) {
      var seatIdx = typeof b.seat === 'number' ? b.seat : 1;
      var gx = seatIdx === 0 ? 96 : seatIdx === 2 ? 288 : 192;
      var stare01 = clamp((b.stareTime || 0) / 2.5, 0, 1);
      var gy = 56 - stare01 * 12;

      g.save();
      g.translate(gx, gy);
      var sc = 0.95 + stare01 * 0.42;
      g.scale(sc, sc);
      g.fillStyle = '#060507';
      g.beginPath(); g.ellipse(0, 12, 34, 40, 0, 0, Math.PI * 2); g.fill();
      var faceG = g.createRadialGradient(0, -4, 3, 0, 0, 26);
      faceG.addColorStop(0, cab > 0.1 ? '#eff2ea' : '#b2bcb6');
      faceG.addColorStop(1, '#4c5652');
      g.fillStyle = faceG;
      g.beginPath(); g.ellipse(0, 0, 20, 26, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#050406';
      g.beginPath(); g.ellipse(-7.5, -3, 5.5, 4.4, 0, 0, Math.PI * 2); g.ellipse(7.5, -3, 5.5, 4.4, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff0ea';
      g.beginPath(); g.arc(-7.5, -3, 1.5, 0, Math.PI * 2); g.arc(7.5, -3, 1.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#18080a';
      g.beginPath(); g.ellipse(0, 11, 7, 4, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      if (stare01 > 0.04) {
        g.fillStyle = 'rgba(245, 44, 58, 0.92)';
        g.fillRect(0, h - 5, w * stare01, 5);
      }
    }

    // Subtle glass specular streak
    g.strokeStyle = 'rgba(216, 236, 232, 0.08)';
    g.lineWidth = 14;
    g.beginPath(); g.moveTo(84, -10); g.lineTo(24, h + 10); g.stroke();
    mirrorTex.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // INITIALIZE 3D SCENE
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

    scene = new T.Scene();
    scene.background = new T.Color(0x030608);
    fog = new T.FogExp2(0x030608, 0.023);
    scene.fog = fog;

    camera = new T.PerspectiveCamera(60, 16 / 9, 0.08, 145);
    camera.position.set(0, 1.36, 0);
    scene.add(camera);

    // Pre-build shared organic textures
    sharedBarkMat = new T.MeshStandardMaterial({ map: createBarkTexture(T), roughness: 0.95 });
    sharedCanopyMat = new T.MeshStandardMaterial({
      map: createCanopyTexture(T), transparent: true, alphaTest: 0.14,
      side: T.DoubleSide, roughness: 0.92
    });
    sharedFlareTex = createSoftGlowTexture(T, 'rgba(255,248,225,0.95)', 'rgba(255,198,112,0.34)');

    // Ambient moonlit forest illumination
    scene.add(new T.HemisphereLight(0x283e4a, 0x080b08, 0.44));
    moonLight = new T.DirectionalLight(0x7fa2bc, 0.36);
    moonLight.position.set(-16, 28, -22);
    scene.add(moonLight);

    // High-power Dual Halogen SpotLights cutting through rain onto wet asphalt
    leftBeam = new T.SpotLight(0xffd28a, 24, 92, Math.PI * 0.25, 0.65, 1.05);
    rightBeam = new T.SpotLight(0xffd28a, 24, 92, Math.PI * 0.25, 0.65, 1.05);
    leftTarget = new T.Object3D();
    rightTarget = new T.Object3D();
    scene.add(leftBeam, rightBeam, leftTarget, rightTarget);
    leftBeam.target = leftTarget;
    rightBeam.target = rightTarget;

    // Soft additive mist illumination cards in front of car (ZERO sharp geometric cone edges!)
    var softBeamTex = createSoftGlowTexture(T, 'rgba(255, 224, 164, 0.22)', 'rgba(255, 198, 126, 0.07)');
    beamGlowMat = new T.SpriteMaterial({
      map: softBeamTex, transparent: true, opacity: 0.62,
      blending: T.AdditiveBlending, depthWrite: false, fog: true
    });
    beamGlowGroup = new T.Group();
    var bgL = new T.Sprite(beamGlowMat); bgL.position.set(-1.1, 0.62, -14); bgL.scale.set(9.5, 4.2, 1);
    var bgR = new T.Sprite(beamGlowMat); bgR.position.set(1.1, 0.62, -14); bgR.scale.set(9.5, 4.2, 1);
    var bgFar = new T.Sprite(beamGlowMat); bgFar.position.set(0, 0.9, -28); bgFar.scale.set(15.5, 6.2, 1);
    beamGlowGroup.add(bgL, bgR, bgFar);
    scene.add(beamGlowGroup);

    cabinLight = new T.PointLight(0xffdfa6, 0.22, 4.2);
    cabinLight.position.set(0, 0.38, -0.35);
    camera.add(cabinLight);

    flashLight = new T.DirectionalLight(0xc2dcff, 0);
    flashLight.position.set(6, 22, -26);
    scene.add(flashLight);

    // Wet Specular Pantura Highway Road + Damp Forest Floor
    var roadTextures = createWetAsphaltTextures(T);
    roadTex = roadTextures.map;
    roadRoughTex = roadTextures.roughnessMap;
    roadMesh = new T.Mesh(
      new T.PlaneGeometry(11.6, 136, 1, 1),
      new T.MeshStandardMaterial({
        map: roadTex,
        roughnessMap: roadRoughTex,
        roughness: 0.42,
        metalness: 0.38
      })
    );
    roadMesh.rotation.x = -Math.PI * 0.5;
    roadMesh.position.set(0, 0, -56);
    scene.add(roadMesh);

    var ground = new T.Mesh(
      new T.PlaneGeometry(160, 140),
      new T.MeshStandardMaterial({ color: 0x050906, roughness: 0.98 })
    );
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.set(0, -0.05, -56);
    scene.add(ground);

    // Dense 3D Teak Forest Tunnel (52 layered organic trees + overhanging canopy)
    for (var i = 0; i < 52; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      var tree = buildTree(T, i + 3);
      var zPos = -i * 2.15 - 2;
      var baseX = side * (6.9 + (i % 4) * 1.9);
      tree.userData = { side: side, baseX: baseX, z: zPos };
      tree.position.set(baseX, 0, zPos);
      scene.add(tree);
      trees.push(tree);
    }

    // Drifting Ground-Level Forest Mist Cards
    var mistTex = createMistTexture(T);
    var mistMat = new T.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.34, depthWrite: false, fog: true });
    for (var m = 0; m < 14; m++) {
      var sp = new T.Sprite(mistMat);
      var mz = -m * 7.8 - 8;
      var mx = ((m % 5) - 2) * 3.8;
      sp.position.set(mx, 1.3 + (m % 3) * 0.5, mz);
      sp.scale.set(13, 4.6, 1);
      sp.userData = { baseX: mx, z: mz };
      scene.add(sp);
      mistCards.push(sp);
    }

    // Reflective Pantura Roadside Patok Posts
    var postGeo = new T.BoxGeometry(0.17, 0.88, 0.17);
    var postMat = new T.MeshStandardMaterial({ color: 0x7c7b6e, roughness: 0.8 });
    var reflMat = new T.MeshBasicMaterial({ color: 0xff6236 });
    var reflGeo = new T.BoxGeometry(0.185, 0.16, 0.185);
    for (var p = 0; p < 22; p++) {
      var pSide = p % 2 === 0 ? -1 : 1;
      var postGrp = new T.Group();
      var pb = new T.Mesh(postGeo, postMat); pb.position.y = 0.44;
      var pr = new T.Mesh(reflGeo, reflMat); pr.position.y = 0.72;
      postGrp.add(pb, pr);
      var pz = -p * 4.8 - 3;
      postGrp.userData = { side: pSide, z: pz };
      postGrp.position.set(pSide * 6.05, 0, pz);
      scene.add(postGrp);
      posts.push(postGrp);
    }

    // 3D Falling Slanted Rain Streaks
    var rainCount = 280;
    rainPos = new Float32Array(rainCount * 6);
    for (var ri = 0; ri < rainCount; ri++) {
      var rx = (Math.random() - 0.5) * 18;
      var ry = Math.random() * 10 - 1;
      var rz = -2 - Math.random() * 34;
      rainPos[ri * 6] = rx; rainPos[ri * 6 + 1] = ry; rainPos[ri * 6 + 2] = rz;
      rainPos[ri * 6 + 3] = rx - 0.05; rainPos[ri * 6 + 4] = ry - 0.68; rainPos[ri * 6 + 5] = rz + 0.34;
    }
    var rainGeo = new T.BufferGeometry();
    rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
    rainMesh = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xc2d8e4, transparent: true, opacity: 0.28 }));
    scene.add(rainMesh);

    // Reusable 3D Obstacles (Fallen Teak Logs & Flooded Potholes)
    var holeMat = new T.MeshStandardMaterial({ color: 0x040608, roughness: 0.12, metalness: 0.75 });
    var holeRimMat = new T.MeshStandardMaterial({ color: 0x2c251e, roughness: 0.9 });
    for (var oi = 0; oi < 8; oi++) {
      var oGrp = new T.Group();
      var log = new T.Mesh(new T.CylinderGeometry(0.32, 0.38, 2.8, 10), sharedBarkMat);
      log.rotation.z = Math.PI * 0.5;
      log.position.y = 0.32;
      var hole = new T.Group();
      var hWater = new T.Mesh(new T.CylinderGeometry(1.02, 0.95, 0.06, 14), holeMat);
      hWater.position.y = 0.02;
      var hRim = new T.Mesh(new T.TorusGeometry(1.04, 0.08, 6, 16), holeRimMat);
      hRim.rotation.x = Math.PI * 0.5; hRim.position.y = 0.03;
      hole.add(hWater, hRim);
      oGrp.add(log, hole);
      oGrp.userData = { log: log, hole: hole };
      oGrp.visible = false;
      scene.add(oGrp);
      obstaclePool.push(oGrp);
    }

    // 3D Phantom Truck, Convoy Pair, Ghosts, Sacred Shrine, Roadside Stop, Scare
    truckGroup = buildPhantomTruck(T);
    scene.add(truckGroup);
    for (var ci = 0; ci < 2; ci++) {
      var ct = buildPhantomTruck(T);
      scene.add(ct);
      convoyTrucks.push(ct);
    }

    crosserGroup = buildGhostBillboard(T, true);
    crosserGroup.visible = false;
    scene.add(crosserGroup);

    roadsideGroup = buildGhostBillboard(T, true);
    roadsideGroup.visible = false;
    scene.add(roadsideGroup);

    bendShrineGroup = new T.Group();
    var shrineTrunk = buildTree(T, 9);
    var cloth = new T.Mesh(new T.CylinderGeometry(0.46, 0.48, 1.5, 10), new T.MeshStandardMaterial({ color: 0xead694, emissive: 0x2a1d08 }));
    cloth.position.y = 1.6;
    var shrineGlow = new T.PointLight(0xff8e36, 4.2, 18);
    shrineGlow.position.set(0, 1.8, 1.2);
    bendShrineGroup.add(shrineTrunk, cloth, shrineGlow);
    bendShrineGroup.visible = false;
    scene.add(bendShrineGroup);

    serviceGroup = new T.Group();
    var shedBody = new T.Mesh(new T.BoxGeometry(6.4, 3.8, 4.6), new T.MeshStandardMaterial({ color: 0x1b1510, roughness: 0.92 }));
    shedBody.position.set(0, 1.9, 0);
    var shedRoof = new T.Mesh(new T.BoxGeometry(7.2, 0.28, 5.4), new T.MeshStandardMaterial({ color: 0x261c14, roughness: 0.85 }));
    shedRoof.position.set(0, 3.9, 0.2); shedRoof.rotation.x = 0.08;
    var shedDoor = new T.Mesh(new T.PlaneGeometry(1.6, 2.5), new T.MeshBasicMaterial({ color: 0x090705 }));
    shedDoor.position.set(0.8, 1.25, 2.32);
    var shedBulb = new T.PointLight(0xffb454, 5.2, 18);
    shedBulb.position.set(0, 3.2, 2.9);
    serviceGhost = buildGhostBillboard(T, false);
    serviceGhost.position.set(0.8, 0, 2.5);
    serviceGroup.add(shedBody, shedRoof, shedDoor, shedBulb, serviceGhost);
    serviceGroup.visible = false;
    scene.add(serviceGroup);

    scareGroup = buildGhostBillboard(T, true);
    scareGroup.scale.set(1.65, 1.65, 1.65);
    scareGroup.visible = false;
    camera.add(scareGroup);

    buildCockpit(T);

    function onResize() {
      var rect = canvasEl.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || global.innerWidth || 1280));
      var h = Math.max(240, Math.round(rect.height || global.innerHeight || 720));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      isPortrait = (w / h) < 0.85;
      camera.fov = isPortrait ? 72 : 58;
      camera.updateProjectionMatrix();
      mirrorBasePos.y = isPortrait ? 0.50 : 0.43;
      if (wheelGroup) {
        wheelGroup.position.y = isPortrait ? -0.50 : -0.43;
      }
    }
    global.addEventListener('resize', onResize);
    onResize();

    initialized = true;
    return true;
  }

  function curveOffsetX(zDist, curve) {
    return curve * zDist * zDist * 0.0022;
  }

  // --------------------------------------------------------------------------
  // FRAME RENDER LOOP
  // --------------------------------------------------------------------------
  function render(state) {
    if (!init3D()) return false;

    var t = state.t || 0;
    var speed = Math.max(0, state.speedKmh || 0);
    var curve = state.roadCurve || 0;
    var carWorldX = (state.carX || 0) * 3.85;

    var rumble = (speed > 5 ? Math.sin(t * 24) * 0.005 : 0) + (state.shoulderAmt || 0) * Math.sin(t * 52) * 0.03;
    camera.position.x = lerp(camera.position.x, carWorldX, 0.28);
    camera.position.y = 1.36 + rumble;
    camera.rotation.z = -(state.steerAngle || 0) * 0.04;

    // Scroll wet asphalt highway & roughness maps in lockstep
    var scrollY = -((state.roadScroll || t * 2) * 0.42) % 1;
    if (roadTex) roadTex.offset.y = scrollY;
    if (roadRoughTex) roadRoughTex.offset.y = scrollY;

    // Headlights (Low Beam vs High Beam vs Stalled Flicker)
    var beamOn = state.stalled ? (Math.sin(t * 38) > 0.65 ? 0.28 : 0.04) : 1.0;
    var isHigh = !!state.highBeam;
    var bInt = (isHigh ? 42 : 24) * beamOn;
    var bDist = isHigh ? 115 : 74;
    var bCol = isHigh ? 0xf2f8ff : 0xffcc80;
    leftBeam.intensity = bInt; rightBeam.intensity = bInt;
    leftBeam.distance = bDist; rightBeam.distance = bDist;
    leftBeam.color.setHex(bCol); rightBeam.color.setHex(bCol);
    leftBeam.position.set(camera.position.x - 0.82, 0.80, -0.7);
    rightBeam.position.set(camera.position.x + 0.82, 0.80, -0.7);
    leftTarget.position.set(camera.position.x - 0.8 + curve * 4.8, 0.05, isHigh ? -56 : -32);
    rightTarget.position.set(camera.position.x + 0.8 + curve * 4.8, 0.05, isHigh ? -56 : -32);

    if (beamGlowGroup && beamGlowMat) {
      beamGlowGroup.visible = beamOn > 0.1;
      beamGlowGroup.position.x = camera.position.x + curve * 1.2;
      beamGlowMat.opacity = (isHigh ? 0.72 : 0.44) * beamOn;
      beamGlowMat.color.setHex(isHigh ? 0xdaf0ff : 0xffd292);
    }

    // Cabin light + lightning flashes
    cabinLight.intensity = 0.22 + (state.cabinFlash || 0) * 5.2;
    var lt = clamp(state.lightningFlash || 0, 0, 1);
    flashLight.intensity = lt * 7.2;
    fog.color.setRGB(0.012 + lt * 0.18, 0.024 + lt * 0.22, 0.032 + lt * 0.28);
    scene.background.copy(fog.color);

    // Advance & recycle Teak Forest Tunnel, Mist Cards & Reflector Posts
    var stepZ = Math.max(0.08, speed * 0.012);
    for (var i = 0; i < trees.length; i++) {
      var tr = trees[i];
      tr.userData.z += stepZ;
      if (tr.userData.z > 3) tr.userData.z -= 111.8;
      var dz = -tr.userData.z;
      tr.position.z = tr.userData.z;
      tr.position.x = tr.userData.baseX + curveOffsetX(dz, curve);
    }
    for (var m = 0; m < mistCards.length; m++) {
      var mc = mistCards[m];
      mc.userData.z += stepZ * 0.85;
      if (mc.userData.z > 2) mc.userData.z -= 109;
      mc.position.z = mc.userData.z;
      mc.position.x = mc.userData.baseX + Math.sin(t * 0.4 + m) * 1.4 + curveOffsetX(-mc.userData.z, curve);
    }
    for (var p = 0; p < posts.length; p++) {
      var po = posts[p];
      po.userData.z += stepZ;
      if (po.userData.z > 3) po.userData.z -= 105.6;
      po.position.z = po.userData.z;
      po.position.x = po.userData.side * 6.05 + curveOffsetX(-po.userData.z, curve);
    }

    // Rain streaks
    var rAttr = rainMesh.geometry.attributes.position;
    for (var ri = 0; ri < rainPos.length; ri += 6) {
      rainPos[ri + 1] -= 0.42;
      rainPos[ri + 2] += stepZ * 0.95;
      if (rainPos[ri + 1] < -0.5 || rainPos[ri + 2] > 1.5) {
        rainPos[ri] = camera.position.x + (Math.random() - 0.5) * 18;
        rainPos[ri + 1] = 6 + Math.random() * 4;
        rainPos[ri + 2] = -2 - Math.random() * 34;
      }
      rainPos[ri + 3] = rainPos[ri] - 0.05;
      rainPos[ri + 4] = rainPos[ri + 1] - 0.65;
      rainPos[ri + 5] = rainPos[ri + 2] + 0.32;
    }
    rAttr.needsUpdate = true;

    // Obstacles
    var obs = state.obstacles || [];
    for (var oi = 0; oi < obstaclePool.length; oi++) {
      var om = obstaclePool[oi], ob = obs[oi];
      if (ob && ob.z > 0.02 && ob.z <= 1.05) {
        var oz = 4 + ob.z * 74;
        om.visible = true;
        om.position.set((ob.laneX || 0) * 3.85 + curveOffsetX(oz, curve), 0, -oz);
        om.userData.log.visible = ob.kind === 'log';
        om.userData.hole.visible = ob.kind !== 'log';
      } else {
        om.visible = false;
      }
    }

    // Phantom Truck & Convoy
    var trk = state.truck;
    if (trk && trk.active && trk.z > 0.02) {
      var tz = 4 + trk.z * 82;
      truckGroup.visible = true;
      truckGroup.position.set((trk.laneX || 0) * 3.85 + curveOffsetX(tz, curve), 0, -tz);
    } else {
      truckGroup.visible = false;
    }

    var conv = state.convoy;
    var convLanes = [-0.68, 0, 0.68];
    if (conv && conv.active && conv.z > 0.02) {
      var czv = 4 + conv.z * 82;
      var cIdx = 0;
      for (var li = 0; li < 3; li++) {
        if (li === conv.gap || cIdx >= convoyTrucks.length) continue;
        var ctMesh = convoyTrucks[cIdx++];
        ctMesh.visible = true;
        ctMesh.position.set(convLanes[li] * 3.85 + curveOffsetX(czv, curve), 0, -czv);
      }
    } else {
      for (var cOff = 0; cOff < convoyTrucks.length; cOff++) convoyTrucks[cOff].visible = false;
    }

    // Roadside Service Stop
    if (state.service && state.mode === 'playing') {
      var sApp = clamp(1 - (state.service.time || 0) / Math.max(1, state.service.limit || 20), 0, 1);
      serviceGroup.visible = true;
      serviceGroup.position.set(camera.position.x - 1.2, 0, -10.5);
      serviceGroup.rotation.y = 0.22;
      if (serviceGhost) serviceGhost.position.set(0.8, 0, 2.6 + sApp * 5.2);
      camera.rotation.y = lerp(camera.rotation.y, 0.08, 0.12);
    } else {
      serviceGroup.visible = false;
      camera.rotation.y = lerp(camera.rotation.y, 0, 0.14);
    }

    // White Crosser, Roadside Ghost, Sacred Bend Shrine
    var cr = state.crosser;
    if (cr && cr.active) {
      var cz = 4 + clamp(cr.z || 0.3, 0.04, 1) * 62;
      crosserGroup.visible = true;
      crosserGroup.position.set((cr.x || 0) * 4.2 + curveOffsetX(cz, curve), Math.sin(t * 5) * 0.06, -cz);
    } else {
      crosserGroup.visible = false;
    }

    var rg = state.roadsideGhosts && state.roadsideGhosts[0];
    if (rg && rg.z > 0.03) {
      var rz = 4 + rg.z * 72;
      roadsideGroup.visible = true;
      roadsideGroup.position.set((rg.side || 1) * 5.2 + curveOffsetX(rz, curve), 0, -rz);
    } else {
      roadsideGroup.visible = false;
    }

    var ab = state.activeBend;
    if (ab && ab.z > 0.03) {
      var bz = 4 + ab.z * 78;
      bendShrineGroup.visible = true;
      bendShrineGroup.position.set((ab.side || 1) * 6.5 + curveOffsetX(bz, curve), 0, -bz);
    } else {
      bendShrineGroup.visible = false;
    }

    // Animate Cockpit: Steering Wheel, Wipers, Swaying Polaroid, Rearview Mirror Zoom
    if (wheelGroup) {
      wheelGroup.rotation.z = -(state.steerAngle || 0) * 1.45 - (state.carX || 0) * 0.25;
    }
    var wp = Math.sin(state.wiperPhase || t * 2.2) * 0.52;
    if (wiperL && wiperR) {
      wiperL.rotation.z = -0.62 + wp;
      wiperR.rotation.z = -0.62 + wp;
    }
    if (talismanGroup) {
      talismanGroup.rotation.z = lerp(talismanGroup.rotation.z, -(state.steerAngle || 0) * 0.36 - curve * 0.22 + Math.sin(t * 2.5) * 0.06, 0.14);
    }
    if (mirrorGroup) {
      var mz = clamp(state.mirrorZoom || 0, 0, 1);
      mirrorGroup.position.y = lerp(mirrorBasePos.y, 0.20, mz);
      mirrorGroup.position.z = lerp(mirrorBasePos.z, -0.72, mz);
      var mScale = lerp(1.0, 1.38, mz);
      mirrorGroup.scale.set(mScale, mScale, 1);
    }

    if (Math.abs(t - lastDashUpdate) > 0.05) {
      lastDashUpdate = t;
      updateDashTexture(state);
      updateMirrorTexture(state);
    }
    if (Math.abs(t - lastGlassUpdate) > 0.04) {
      lastGlassUpdate = t;
      updateGlassDrops(t, wp);
    }

    // 3D Lunging Jumpscare onto windshield!
    if (state.mode === 'scare') {
      var sp01 = clamp((state.scareTimer || 0) / Math.max(0.1, state.scareDuration || 0.78), 0, 1);
      scareGroup.visible = true;
      scareGroup.position.set((Math.random() - 0.5) * 0.12, -1.6 + (Math.random() - 0.5) * 0.1, lerp(-2.2, -0.58, sp01));
      cabinLight.color.setHex(0xff2830);
      cabinLight.intensity = 6.0;
    } else {
      scareGroup.visible = false;
      cabinLight.color.setHex(0xffdfa6);
    }

    renderer.render(scene, camera);
    return true;
  }

  global.AlasRoban3D = { render: render };
})(window);
