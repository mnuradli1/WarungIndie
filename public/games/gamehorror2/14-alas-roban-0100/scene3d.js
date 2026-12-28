/* ============================================================================
   14-alas-roban-0100/scene3d.js — Cinematic 3D Night Driving Horror (THREE r150)
   Upgraded visual pass:
   - Wet mirror-like Pantura rain asphalt with glistening golden headlight bounce
   - Gnarled overarching teak rainforest tunnel (twisted trunks, branching boughs,
     layered moss/leaf canopies, roadside ferns/undergrowth, rolling ground fog)
   - Realistic sculpted 1994 sedan interior: glossy rain-streaked bonnet catching
     headlights, leather-stitched steering wheel, glowing recessed analog dials,
     sleek low-resting curved wiper blades, realistic raindrop refraction on glass
   - Photorealistic dark cabin rearview mirror (sculpted rear seats, C-pillars,
     rainy rear glass with red taillight mist, haunting chiaroscuro apparition)
   - Eerie weathered vintage 1994 photograph + jasmine bud hanging from mirror
   ============================================================================ */
(function (global) {
  'use strict';

  var renderer = null, scene = null, camera = null, canvasEl = null;

  // Dynamic lights & atmosphere
  var leftBeam = null, rightBeam = null;
  var leftTarget = null, rightTarget = null;
  var roadBounceLight = null;
  var beamGlowGroup = null, beamGlowMat = null;
  var cabinLight = null, flashLight = null, moonLight = null, dashGlowLight = null;
  var fog = null;

  // Road & environment pools
  var roadMesh = null, roadTex = null, roadRoughTex = null, roadBumpTex = null;
  var trees = [];
  var archCanopies = [];
  var mistCards = [];
  var posts = [];
  var fernClusters = [];
  var rainMesh = null, rainPos = null;
  var skyMoonSprite = null;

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
  function seeded(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // --------------------------------------------------------------------------
  // HIGH-CRAFT PROCEDURAL PBR TEXTURES
  // --------------------------------------------------------------------------
  function createWetAsphaltTextures(T) {
    var rand = seeded(1414);
    var colC = document.createElement('canvas'); colC.width = 512; colC.height = 1024;
    var g = colC.getContext('2d');

    var roughC = document.createElement('canvas'); roughC.width = 512; roughC.height = 1024;
    var rg = roughC.getContext('2d');

    // Muddy foliage shoulders & wet dark asphalt base
    g.fillStyle = '#0a0e0a'; g.fillRect(0, 0, 512, 1024);
    var roadG = g.createLinearGradient(34, 0, 478, 0);
    roadG.addColorStop(0, '#101214');
    roadG.addColorStop(0.12, '#1d2024');
    roadG.addColorStop(0.5, '#22262b');
    roadG.addColorStop(0.88, '#1d2024');
    roadG.addColorStop(1, '#101214');
    g.fillStyle = roadG;
    g.fillRect(34, 0, 444, 1024);

    // Roughness: matte mud edges, mirror-slick wet puddles & damp tire channels
    rg.fillStyle = '#e8e8e8'; rg.fillRect(0, 0, 512, 1024);
    rg.fillStyle = '#4a4a4a'; rg.fillRect(34, 0, 444, 1024);

    // Glossy rain-filled tire tracks catching long golden headlight reflections
    var ruts = [118, 174, 232, 280, 338, 394];
    for (var ri = 0; ri < ruts.length; ri++) {
      var rx = ruts[ri];
      var cg = g.createLinearGradient(rx - 20, 0, rx + 20, 0);
      cg.addColorStop(0, 'rgba(0,0,0,0)');
      cg.addColorStop(0.5, 'rgba(4,7,11,0.52)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cg; g.fillRect(rx - 20, 0, 40, 1024);

      var rgr = rg.createLinearGradient(rx - 22, 0, rx + 22, 0);
      rgr.addColorStop(0, 'rgba(74,74,74,0)');
      rgr.addColorStop(0.5, 'rgba(10,10,10,0.95)');
      rgr.addColorStop(1, 'rgba(74,74,74,0)');
      rg.fillStyle = rgr; rg.fillRect(rx - 22, 0, 44, 1024);
    }

    // Coarse pebble aggregate, tar patches & fallen teak leaves on wet shoulders
    for (var i = 0; i < 9000; i++) {
      var x = rand() * 512, y = rand() * 1024;
      if (x > 36 && x < 476) {
        var b = 16 + Math.floor(rand() * 34);
        g.fillStyle = 'rgba(' + b + ',' + (b + 2) + ',' + (b + 5) + ',0.32)';
        g.fillRect(x, y, 1.5 + rand() * 2, 2 + rand() * 3);
      } else {
        g.fillStyle = rand() > 0.45 ? 'rgba(48,34,18,0.55)' : 'rgba(16,32,16,0.55)';
        g.fillRect(x, y, 3 + rand() * 4, 4 + rand() * 6);
      }
    }

    // Large organic rain puddles shimmering in the headlights
    for (var p = 0; p < 24; p++) {
      var px = 68 + rand() * 376, py = rand() * 1024;
      var pw = 22 + rand() * 48, ph = 48 + rand() * 96;
      var rot = (rand() - 0.5) * 0.4;
      rg.fillStyle = 'rgba(6,6,6,0.92)';
      rg.beginPath(); rg.ellipse(px, py, pw, ph, rot, 0, Math.PI * 2); rg.fill();
      g.fillStyle = 'rgba(8,14,20,0.42)';
      g.beginPath(); g.ellipse(px, py, pw, ph, rot, 0, Math.PI * 2); g.fill();
    }

    // Tarred road repair cracks snaking across asphalt
    g.strokeStyle = 'rgba(4,5,7,0.78)'; g.lineWidth = 2;
    for (var c = 0; c < 18; c++) {
      var cx = 56 + rand() * 390, cy = rand() * 1024;
      g.beginPath(); g.moveTo(cx, cy);
      for (var s = 0; s < 4; s++) { cx += (rand() - 0.5) * 44; cy += 22 + rand() * 36; g.lineTo(cx, cy); }
      g.stroke();
    }

    // Weathered Pantura yellow shoulder lines (chipped/worn)
    g.fillStyle = 'rgba(224, 176, 68, 0.78)';
    g.fillRect(46, 0, 8, 1024);
    g.fillRect(458, 0, 8, 1024);

    // Worn dashed reflective white lane dividers
    g.fillStyle = 'rgba(224, 232, 234, 0.76)';
    for (var yDash = 0; yDash < 1024; yDash += 128) {
      g.fillRect(184, yDash + 12, 8, 60);
      g.fillRect(320, yDash + 12, 8, 60);
    }

    var tex = new T.CanvasTexture(colC);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 10); tex.anisotropy = 8;
    var rTex = new T.CanvasTexture(roughC);
    rTex.wrapS = T.RepeatWrapping; rTex.wrapT = T.RepeatWrapping; rTex.repeat.set(1, 10); rTex.anisotropy = 4;
    return { map: tex, roughnessMap: rTex };
  }

  function createBarkTexture(T) {
    var rand = seeded(1420);
    var c = document.createElement('canvas'); c.width = 256; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#14110d'; g.fillRect(0, 0, 256, 512);
    // Deep rough vertical bark fissures & wet moss streaks
    for (var i = 0; i < 240; i++) {
      var x = rand() * 256;
      g.strokeStyle = i % 3 === 0 ? 'rgba(54,44,32,0.48)' : (i % 3 === 1 ? 'rgba(5,4,3,0.75)' : 'rgba(26,38,22,0.35)');
      g.lineWidth = 1.5 + rand() * 4;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (rand() - 0.5) * 18, 170, x + (rand() - 0.5) * 18, 340, x + (rand() - 0.5) * 12, 512);
      g.stroke();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function createCanopyTexture(T, variant) {
    // Rich silhouetted gnarled Indonesian teak branches + jagged layered leaves + vines
    var rand = seeded(1430 + variant * 97);
    var c = document.createElement('canvas'); c.width = 384; c.height = 384;
    var g = c.getContext('2d');
    g.clearRect(0, 0, 384, 384);

    // Gnarled crooked limb skeleton reaching outward
    g.strokeStyle = '#0e0c0a'; g.lineCap = 'round';
    g.lineWidth = 11;
    g.beginPath(); g.moveTo(192, 368); g.quadraticCurveTo(182 + (variant - 1) * 16, 250, 196, 138); g.stroke();
    var limbs = [[-136, 162], [142, 154], [-112, 92], [118, 86], [-56, 48], [64, 52], [-152, 218], [148, 210]];
    for (var b = 0; b < limbs.length; b++) {
      g.lineWidth = 5.5 - (b % 3) * 1.2;
      g.beginPath();
      g.moveTo(192, 232 - b * 14);
      g.quadraticCurveTo(192 + limbs[b][0] * 0.5, limbs[b][1] + 28, 192 + limbs[b][0], limbs[b][1]);
      g.stroke();
    }

    // 420 feathery irregular teak foliage strokes with moonlit cool-teal top rim
    for (var i = 0; i < 420; i++) {
      var ang = i * 2.39996 + variant;
      var rad = Math.pow(i / 420, 0.62) * 152;
      var lx = 192 + Math.cos(ang) * rad * 1.15 + (rand() - 0.5) * 18;
      var ly = 166 + Math.sin(ang) * rad * 0.84 + (rand() - 0.5) * 16;
      var lr = 7 + rand() * 14;
      var isTop = ly < 145 && rand() > 0.65;
      g.fillStyle = isTop ? '#1b2c25' : (i % 3 === 0 ? '#08100c' : (i % 3 === 1 ? '#0e1a14' : '#14221a'));
      g.beginPath();
      g.ellipse(lx, ly, lr * 1.45, lr * 0.52, ang + (rand() - 0.5), 0, Math.PI * 2);
      g.fill();
    }

    // Hanging jungle lianas & moss threads dripping in rain
    g.strokeStyle = 'rgba(10, 18, 14, 0.78)';
    for (var v = 0; v < 14; v++) {
      var vx = 52 + rand() * 280;
      var vy = 160 + rand() * 80;
      var vlen = 70 + rand() * 110;
      g.lineWidth = 1.2 + rand() * 1.6;
      g.beginPath(); g.moveTo(vx, vy); g.quadraticCurveTo(vx + (rand() - 0.5) * 14, vy + vlen * 0.5, vx + (rand() - 0.5) * 10, vy + vlen); g.stroke();
    }
    return new T.CanvasTexture(c);
  }

  function createFernTexture(T) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 160;
    var g = c.getContext('2d');
    // Lush dark nocturnal Javanese roadside bush & broad tropical leaves (NOT pale spiderweb sticks!)
    for (var b = 0; b < 18; b++) {
      var bx = 36 + (b * 11) % 184, by = 112 + (b % 4) * 12;
      g.fillStyle = b % 2 === 0 ? '#070f08' : '#0b160c';
      g.beginPath(); g.ellipse(bx, by, 28 + (b % 3) * 10, 18 + (b % 4) * 5, (b - 9) * 0.08, 0, Math.PI * 2); g.fill();
    }
    for (var f = 0; f < 11; f++) {
      var a = -1.15 + f * 0.23;
      var ex = 128 + Math.sin(a) * 104, ey = 154 - Math.cos(a) * 106;
      g.fillStyle = f % 2 === 0 ? '#0a140c' : '#101e12';
      g.beginPath();
      g.moveTo(128, 155);
      g.quadraticCurveTo(128 + Math.sin(a - 0.18) * 62, 102, ex, ey);
      g.quadraticCurveTo(128 + Math.sin(a + 0.18) * 62, 108, 128, 155);
      g.fill();
    }
    return new T.CanvasTexture(c);
  }

  function createSoftGlowTexture(T, innerRGBA, midRGBA) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(128, 128, 2, 128, 128, 126);
    rg.addColorStop(0, innerRGBA);
    rg.addColorStop(0.32, midRGBA);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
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
      rg.addColorStop(0, 'rgba(162, 192, 188, 0.16)');
      rg.addColorStop(0.55, 'rgba(118, 146, 148, 0.06)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 320, 160);
    }
    return new T.CanvasTexture(c);
  }

  function createVinylTexture(T) {
    var rand = seeded(1455);
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#0c0e11'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 4800; i++) {
      var v = i % 2 === 0 ? 28 : 6;
      g.fillStyle = 'rgba(' + v + ',' + (v + 2) + ',' + (v + 4) + ',0.35)';
      g.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(5, 3);
    return tex;
  }

  function createCreepyPolaroidTexture(T) {
    // Authentic aged, creased 1994 sepia photograph of a dark misty road & tall eerie figure (NOT a cute snowman!)
    var rand = seeded(1466);
    var c = document.createElement('canvas'); c.width = 160; c.height = 192;
    var g = c.getContext('2d');
    // Yellowed damp cardboard Polaroid frame with crease & water stain
    var borderG = g.createLinearGradient(0, 0, 160, 192);
    borderG.addColorStop(0, '#beb299'); borderG.addColorStop(1, '#8c7e65');
    g.fillStyle = borderG; g.fillRect(0, 0, 160, 192);
    g.fillStyle = 'rgba(64, 42, 22, 0.24)';
    g.beginPath(); g.ellipse(132, 168, 34, 24, 0.4, 0, Math.PI * 2); g.fill();

    // Inner photo area: grainy flash-lit 1994 forest edge at night
    g.save();
    g.beginPath(); g.rect(12, 12, 136, 136); g.clip();
    var pg = g.createRadialGradient(80, 76, 8, 80, 76, 98);
    pg.addColorStop(0, '#3a342a'); pg.addColorStop(0.55, '#191612'); pg.addColorStop(1, '#070605');
    g.fillStyle = pg; g.fillRect(12, 12, 136, 136);

    // Ghostly blurred tree trunks & tall shrouded shadow standing off-center
    g.fillStyle = 'rgba(12, 10, 8, 0.85)';
    g.fillRect(22, 12, 16, 136); g.fillRect(122, 12, 18, 136);
    // Tall blurred shrouded figure standing beside road
    g.fillStyle = 'rgba(196, 184, 160, 0.34)';
    g.beginPath();
    g.moveTo(74, 52); g.quadraticCurveTo(60, 96, 56, 148); g.lineTo(102, 148); g.quadraticCurveTo(96, 96, 86, 52);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(12, 10, 9, 0.92)';
    g.beginPath(); g.ellipse(80, 56, 12, 16, 0, 0, Math.PI * 2); g.fill();
    // Scratched-out eyes (spooky!)
    g.strokeStyle = 'rgba(220, 210, 192, 0.72)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(68, 52); g.lineTo(92, 57); g.moveTo(69, 58); g.lineTo(91, 51); g.stroke();
    // Film grain
    for (var i = 0; i < 900; i++) {
      var v = Math.floor(rand() * 140);
      g.fillStyle = 'rgba(' + v + ',' + (v - 8) + ',' + (v - 16) + ',0.22)';
      g.fillRect(12 + rand() * 136, 12 + rand() * 136, 1.5, 1.5);
    }
    g.restore();

    // Diagonal fold crease + faded handwritten red ink date
    g.strokeStyle = 'rgba(255,248,230,0.28)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(108, 0); g.lineTo(160, 62); g.stroke();
    g.fillStyle = 'rgba(116, 26, 22, 0.8)';
    g.font = 'italic bold 12px Georgia, serif'; g.textAlign = 'center';
    g.fillText('KM 06 • 1994', 80, 174);
    return new T.CanvasTexture(c);
  }

  function createGhostFigureTexture(T, isWhiteShroud) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 512;
    var g = c.getContext('2d');
    var hg = g.createRadialGradient(128, 320, 18, 128, 320, 145);
    hg.addColorStop(0, isWhiteShroud ? 'rgba(196, 208, 202, 0.28)' : 'rgba(18, 20, 22, 0.38)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hg; g.fillRect(0, 140, 256, 372);

    // Tattered wet kain kafan / dark coat
    var robe = g.createLinearGradient(74, 130, 182, 486);
    if (isWhiteShroud) {
      robe.addColorStop(0, '#cfd6d0'); robe.addColorStop(0.55, '#84908a'); robe.addColorStop(1, 'rgba(34,40,38,0.06)');
    } else {
      robe.addColorStop(0, '#2a2523'); robe.addColorStop(0.6, '#121010'); robe.addColorStop(1, 'rgba(6,6,6,0.1)');
    }
    g.fillStyle = robe;
    g.beginPath();
    g.moveTo(92, 145); g.quadraticCurveTo(60, 274, 54, 470);
    g.lineTo(90, 444); g.lineTo(116, 488); g.lineTo(144, 446); g.lineTo(176, 478); g.lineTo(202, 456);
    g.quadraticCurveTo(194, 274, 164, 145); g.closePath(); g.fill();

    // Wet mud splatters & vertical cloth creases
    g.strokeStyle = isWhiteShroud ? 'rgba(24, 32, 30, 0.48)' : 'rgba(0,0,0,0.65)'; g.lineWidth = 3;
    for (var f = -2; f <= 2; f++) {
      g.beginPath(); g.moveTo(128 + f * 14, 152); g.quadraticCurveTo(128 + f * 22, 300, 128 + f * 28, 452); g.stroke();
    }
    g.strokeStyle = isWhiteShroud ? '#9aa49e' : '#3a3430'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(92, 164); g.quadraticCurveTo(64, 232, 74, 316); g.stroke();
    g.beginPath(); g.moveTo(164, 164); g.quadraticCurveTo(192, 232, 182, 316); g.stroke();

    // Long matted dripping black hair
    g.fillStyle = '#060608';
    g.beginPath(); g.ellipse(128, 108, 46, 58, 0, 0, Math.PI * 2); g.fill();
    for (var s = 0; s < 22; s++) {
      var sx = 84 + s * 4.2;
      g.strokeStyle = '#040406'; g.lineWidth = 3.8;
      g.beginPath(); g.moveTo(sx, 118); g.quadraticCurveTo(sx + (s % 2 ? 7 : -7), 182, sx + (s - 11) * 1.4, 244 + (s % 4) * 18); g.stroke();
    }

    // Hollow corpse face
    var fg = g.createRadialGradient(128, 94, 4, 128, 104, 36);
    fg.addColorStop(0, isWhiteShroud ? '#dfe6de' : '#b2bab2'); fg.addColorStop(1, '#4c5652');
    g.fillStyle = fg;
    g.beginPath(); g.ellipse(128, 104, 26, 36, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#050407';
    g.beginPath(); g.ellipse(116, 98, 7.8, 6.2, 0.1, 0, Math.PI * 2); g.ellipse(140, 98, 7.8, 6.2, -0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff2ea';
    g.beginPath(); g.arc(116, 98, 1.8, 0, Math.PI * 2); g.arc(140, 98, 1.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#120507';
    g.beginPath(); g.ellipse(128, 122, 9.5, 6.2, 0, 0, Math.PI * 2); g.fill();
    return new T.CanvasTexture(c);
  }

  // --------------------------------------------------------------------------
  // 3D WORLD BUILDERS
  // --------------------------------------------------------------------------
  var sharedBarkMat = null, sharedCanopyMats = [], sharedFernMat = null, sharedFlareTex = null;

  function buildTree(T, seed) {
    var grp = new T.Group();
    var h = 10.5 + (seed % 5) * 1.8;
    var rBot = 0.34 + (seed % 3) * 0.09;
    // Lower + upper slightly bent gnarled teak trunk
    var lowerH = h * 0.56;
    var t1 = new T.Mesh(new T.CylinderGeometry(rBot * 0.72, rBot, lowerH, 9), sharedBarkMat);
    t1.position.y = lowerH * 0.5;
    t1.rotation.z = ((seed % 5) - 2) * 0.032;
    var t2 = new T.Mesh(new T.CylinderGeometry(rBot * 0.38, rBot * 0.72, h - lowerH, 8), sharedBarkMat);
    t2.position.set(Math.sin(-t1.rotation.z) * lowerH, lowerH + (h - lowerH) * 0.45, 0);
    t2.rotation.z = -t1.rotation.z * 0.65;
    grp.add(t1, t2);

    // Flared buttress roots gripping muddy roadside
    var root = new T.Mesh(new T.CylinderGeometry(rBot * 0.9, rBot * 1.6, 1.2, 7), sharedBarkMat);
    root.position.y = 0.55;
    grp.add(root);

    // Lush crossed painterly foliage canopy reaching over the road
    var cMat = sharedCanopyMats[seed % sharedCanopyMats.length];
    var cSize = 7.4 + (seed % 4) * 1.25;
    var card1 = new T.Mesh(new T.PlaneGeometry(cSize, cSize), cMat);
    card1.position.set(0, h - 1.4, 0);
    var card2 = new T.Mesh(new T.PlaneGeometry(cSize * 0.92, cSize * 0.92), cMat);
    card2.position.set(0, h - 2.0, 0);
    card2.rotation.y = Math.PI * 0.46;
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

    var bulbGeo = new T.SphereGeometry(0.24, 10, 10);
    var bulbMat = new T.MeshBasicMaterial({ color: 0xfff5db });
    var bL = new T.Mesh(bulbGeo, bulbMat); bL.position.set(-0.9, 1.02, 2.68);
    var bR = new T.Mesh(bulbGeo, bulbMat); bR.position.set(0.9, 1.02, 2.68);

    var flareMat = new T.SpriteMaterial({ map: sharedFlareTex, color: 0xffdf9e, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
    var fL = new T.Sprite(flareMat); fL.position.set(-0.9, 1.02, 2.9); fL.scale.set(4.2, 4.2, 1);
    var fR = new T.Sprite(flareMat); fR.position.set(0.9, 1.02, 2.9); fR.scale.set(4.2, 4.2, 1);

    var roofMat = new T.MeshBasicMaterial({ color: 0xff3224 });
    for (var k = -1; k <= 1; k++) {
      var m = new T.Mesh(new T.BoxGeometry(0.16, 0.1, 0.12), roofMat);
      m.position.set(k * 0.65, 2.84, 2.58);
      g.add(m);
    }
    var truckLight = new T.PointLight(0xffcb78, 12, 34);
    truckLight.position.set(0, 1.25, 4.5);

    g.add(cab, grille, windshield, cargo, bL, bR, fL, fR, truckLight);
    g.visible = false;
    return g;
  }

  function buildGhostBillboard(T, isWhiteShroud) {
    var tex = createGhostFigureTexture(T, isWhiteShroud);
    var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: T.DoubleSide, fog: true });
    var mesh = new T.Mesh(new T.PlaneGeometry(1.48, 2.58), mat);
    mesh.position.y = 1.29;
    var g = new T.Group();
    g.add(mesh);
    return g;
  }

  // --------------------------------------------------------------------------
  // CINEMATIC 1994 INDONESIAN SEDAN 3D COCKPIT
  // --------------------------------------------------------------------------
  function buildCockpit(T) {
    cockpitGroup = new T.Group();
    var vinylTex = createVinylTexture(T);
    var vinylMat = new T.MeshStandardMaterial({ map: vinylTex, color: 0x14171c, roughness: 0.78, metalness: 0.14 });
    var darkTrimMat = new T.MeshStandardMaterial({ color: 0x07090b, roughness: 0.85, metalness: 0.18 });
    // Glossy rain-wet dark metallic sedan bonnet catching faint streetlight & headlight bounce
    var hoodMat = new T.MeshStandardMaterial({ color: 0x0d151a, roughness: 0.16, metalness: 0.78 });
    var leatherMat = new T.MeshStandardMaterial({ color: 0x141619, roughness: 0.52, metalness: 0.22 });
    var chromeMat = new T.MeshStandardMaterial({ color: 0x727c84, roughness: 0.24, metalness: 0.88 });

    // Sculpted sedan bonnet/hood with subtle twin power bulges catching wet night sheen
    var hood = new T.Mesh(new T.BoxGeometry(2.12, 0.07, 1.58), hoodMat);
    hood.position.set(0, -0.58, -1.96); hood.rotation.x = 0.045;
    var bulgeL = new T.Mesh(new T.BoxGeometry(0.18, 0.03, 1.38), hoodMat);
    bulgeL.position.set(-0.62, -0.535, -1.92); bulgeL.rotation.x = 0.045;
    var bulgeR = new T.Mesh(new T.BoxGeometry(0.18, 0.03, 1.38), hoodMat);
    bulgeR.position.set(0.62, -0.535, -1.92); bulgeR.rotation.x = 0.045;
    cockpitGroup.add(hood, bulgeL, bulgeR);

    // Sculpted dashboard base & low-profile beveled instrument brow
    var dashBase = new T.Mesh(new T.BoxGeometry(2.85, 0.34, 0.74), vinylMat);
    dashBase.position.set(0, -0.59, -1.04); dashBase.rotation.x = 0.1;
    var cowlLip = new T.Mesh(new T.BoxGeometry(0.84, 0.04, 0.32), vinylMat);
    cowlLip.position.set(0, -0.37, -0.98);
    var trimStrip = new T.Mesh(new T.BoxGeometry(2.4, 0.012, 0.02), chromeMat);
    trimStrip.position.set(0, -0.43, -0.82);
    cockpitGroup.add(dashBase, cowlLip, trimStrip);

    // Sleek A-pillars & dark upholstered roof headliner
    var pGeo = new T.BoxGeometry(0.085, 1.75, 0.11);
    var pL = new T.Mesh(pGeo, darkTrimMat); pL.position.set(-1.34, 0.08, -1.08); pL.rotation.z = -0.22;
    var pR = new T.Mesh(pGeo, darkTrimMat); pR.position.set(1.34, 0.08, -1.08); pR.rotation.z = 0.22;
    var roofHeader = new T.Mesh(new T.BoxGeometry(2.75, 0.18, 0.24), darkTrimMat);
    roofHeader.position.set(0, 0.72, -1.0);
    cockpitGroup.add(pL, pR, roofHeader);

    // Live Analog Glowing 1994 Sedan Speedometer & Tachometer Cluster
    dashCanvas = document.createElement('canvas');
    dashCanvas.width = 512; dashCanvas.height = 176;
    dashCtx = dashCanvas.getContext('2d');
    dashTex = new T.CanvasTexture(dashCanvas);
    var dashScreen = new T.Mesh(new T.PlaneGeometry(0.74, 0.23), new T.MeshBasicMaterial({ map: dashTex, transparent: true }));
    dashScreen.position.set(0, -0.47, -0.96); dashScreen.rotation.x = -0.15;
    cockpitGroup.add(dashScreen);

    dashGlowLight = new T.PointLight(0x64d694, 0.9, 1.9);
    dashGlowLight.position.set(0, -0.35, -0.76);
    cockpitGroup.add(dashGlowLight);

    // Sculpted 3-Spoke 90s Leather Steering Wheel
    wheelGroup = new T.Group();
    wheelGroup.position.set(0, -0.43, -0.76);
    wheelGroup.rotation.x = -0.20;
    var rim = new T.Mesh(new T.TorusGeometry(0.22, 0.022, 16, 48), leatherMat);
    var topMarker = new T.Mesh(new T.BoxGeometry(0.02, 0.026, 0.03), new T.MeshStandardMaterial({ color: 0xb0382a, roughness: 0.4 }));
    topMarker.position.set(0, 0.22, 0.005);
    var hub = new T.Mesh(new T.CylinderGeometry(0.062, 0.068, 0.042, 20), vinylMat);
    hub.rotation.x = Math.PI * 0.5;
    var badgeRing = new T.Mesh(new T.TorusGeometry(0.026, 0.004, 8, 20), chromeMat);
    badgeRing.position.z = 0.023;
    var spkL = new T.Mesh(new T.BoxGeometry(0.16, 0.028, 0.022), leatherMat); spkL.position.set(-0.11, -0.02, 0); spkL.rotation.z = 0.14;
    var spkR = new T.Mesh(new T.BoxGeometry(0.16, 0.028, 0.022), leatherMat); spkR.position.set(0.11, -0.02, 0); spkR.rotation.z = -0.14;
    var spkB = new T.Mesh(new T.BoxGeometry(0.036, 0.17, 0.022), leatherMat); spkB.position.set(0, -0.12, 0);
    wheelGroup.add(rim, topMarker, hub, badgeRing, spkL, spkR, spkB);
    cockpitGroup.add(wheelGroup);

    // Slim low-profile curved wiper blades (tucked naturally at bottom windshield edge!)
    var wiperMat = new T.MeshStandardMaterial({ color: 0x090b0d, roughness: 0.6, metalness: 0.3 });
    wiperL = new T.Group(); wiperL.position.set(-0.56, -0.56, -1.24);
    var armL = new T.Mesh(new T.BoxGeometry(0.009, 0.44, 0.008), wiperMat); armL.position.y = 0.22;
    var bladeL = new T.Mesh(new T.BoxGeometry(0.005, 0.28, 0.01), wiperMat); bladeL.position.set(0.003, 0.34, 0.004);
    wiperL.add(armL, bladeL);

    wiperR = new T.Group(); wiperR.position.set(0.08, -0.56, -1.24);
    var armR = new T.Mesh(new T.BoxGeometry(0.009, 0.44, 0.008), wiperMat); armR.position.y = 0.22;
    var bladeR = new T.Mesh(new T.BoxGeometry(0.005, 0.28, 0.01), wiperMat); bladeR.position.set(0.003, 0.34, 0.004);
    wiperR.add(armR, bladeR);
    cockpitGroup.add(wiperL, wiperR);

    // Realistic glistening windshield raindrops & condensation haze along top/side glass edges
    glassDropCanvas = document.createElement('canvas');
    glassDropCanvas.width = 512; glassDropCanvas.height = 256;
    glassDropCtx = glassDropCanvas.getContext('2d');
    glassDropTex = new T.CanvasTexture(glassDropCanvas);
    var glassOverlay = new T.Mesh(
      new T.PlaneGeometry(2.45, 1.3),
      new T.MeshBasicMaterial({ map: glassDropTex, transparent: true, opacity: 0.56, depthWrite: false })
    );
    glassOverlay.position.set(0, 0.04, -1.15);
    cockpitGroup.add(glassOverlay);

    // Sleek Automotive Rearview Mirror + Weathered 1994 Creepy Polaroid Talisman
    mirrorGroup = new T.Group();
    mirrorGroup.position.set(mirrorBasePos.x, mirrorBasePos.y, mirrorBasePos.z);

    var mirrorStalk = new T.Mesh(new T.CylinderGeometry(0.008, 0.01, 0.14, 8), darkTrimMat);
    mirrorStalk.position.set(0, 0.11, -0.02);
    var mirrorHousing = new T.Mesh(new T.BoxGeometry(0.41, 0.12, 0.026), darkTrimMat);
    var mirrorRim = new T.Mesh(new T.BoxGeometry(0.422, 0.128, 0.016), chromeMat);
    mirrorRim.position.z = -0.006;

    mirrorCanvas = document.createElement('canvas');
    mirrorCanvas.width = 440; mirrorCanvas.height = 128;
    mirrorCtx = mirrorCanvas.getContext('2d');
    mirrorTex = new T.CanvasTexture(mirrorCanvas);
    var mirrorGlass = new T.Mesh(new T.PlaneGeometry(0.386, 0.10), new T.MeshBasicMaterial({ map: mirrorTex }));
    mirrorGlass.position.z = 0.015;

    // Thin dark cord + weathered 1994 Polaroid photograph hanging from mirror
    talismanGroup = new T.Group();
    talismanGroup.position.set(0.03, -0.06, -0.005);
    var twine = new T.Mesh(new T.CylinderGeometry(0.0018, 0.0018, 0.105, 6), new T.MeshBasicMaterial({ color: 0x241d18 }));
    twine.position.y = -0.052;
    var polaroid = new T.Mesh(new T.PlaneGeometry(0.064, 0.078), new T.MeshBasicMaterial({ map: createCreepyPolaroidTexture(T), side: T.DoubleSide }));
    polaroid.position.y = -0.138;
    talismanGroup.add(twine, polaroid);

    mirrorGroup.add(mirrorStalk, mirrorRim, mirrorHousing, mirrorGlass, talismanGroup);
    cockpitGroup.add(mirrorGroup);
    camera.add(cockpitGroup);
  }

  function updateDashTexture(state) {
    if (!dashCtx) return;
    var g = dashCtx, w = 512, h = 176;
    g.clearRect(0, 0, w, h);

    g.fillStyle = '#050708';
    g.beginPath(); g.roundRect(8, 12, w - 16, h - 20, 22); g.fill();
    g.strokeStyle = 'rgba(130, 152, 146, 0.22)'; g.lineWidth = 2; g.stroke();

    var spd = clamp(state.speedKmh || 0, 0, 140);
    var rpm01 = clamp(spd / 110 + (state.gear === 2 ? 0.25 : 0), 0.12, 1);

    function drawDial(cx, cy, r, frac, unit, accentCol) {
      var bg = g.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      bg.addColorStop(0, '#0f1814'); bg.addColorStop(1, '#030505');
      g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(128, 226, 168, 0.3)'; g.lineWidth = 2; g.stroke();
      for (var t = 0; t <= 10; t++) {
        var ang = Math.PI * 0.78 + (t / 10) * Math.PI * 1.44;
        var major = t % 2 === 0;
        g.strokeStyle = t >= 8 ? 'rgba(235, 78, 72, 0.85)' : accentCol;
        g.lineWidth = major ? 2.2 : 1.2;
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * (r - (major ? 12 : 7)), cy + Math.sin(ang) * (r - (major ? 12 : 7)));
        g.lineTo(cx + Math.cos(ang) * (r - 2), cy + Math.sin(ang) * (r - 2));
        g.stroke();
      }
      g.fillStyle = 'rgba(182, 228, 198, 0.62)'; g.font = '700 11px monospace'; g.textAlign = 'center';
      g.fillText(unit, cx, cy + 28);
      var nAng = Math.PI * 0.78 + clamp(frac, 0, 1) * Math.PI * 1.44;
      g.strokeStyle = '#ff6b3d'; g.shadowColor = '#ff5424'; g.shadowBlur = 7; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx - Math.cos(nAng) * 8, cy - Math.sin(nAng) * 8); g.lineTo(cx + Math.cos(nAng) * (r - 12), cy + Math.sin(nAng) * (r - 12)); g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = '#1e2226'; g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    }

    drawDial(108, 94, 58, spd / 120, 'KM/J', 'rgba(130, 236, 170, 0.82)');
    drawDial(404, 94, 58, rpm01, 'RPM', 'rgba(242, 196, 114, 0.78)');

    g.fillStyle = '#06100a'; g.fillRect(192, 52, 128, 72);
    g.strokeStyle = 'rgba(104, 212, 148, 0.3)'; g.lineWidth = 1.5; g.strokeRect(192, 52, 128, 72);
    g.fillStyle = '#7bf5a8'; g.font = 'bold 24px monospace'; g.textAlign = 'center';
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

    // Subtle humid interior fogging along outer top & bottom windshield corners
    var edgeFog = g.createRadialGradient(w * 0.5, h * 0.52, w * 0.28, w * 0.5, h * 0.52, w * 0.62);
    edgeFog.addColorStop(0, 'rgba(0,0,0,0)');
    edgeFog.addColorStop(0.75, 'rgba(110, 140, 146, 0.06)');
    edgeFog.addColorStop(1, 'rgba(80, 108, 118, 0.22)');
    g.fillStyle = edgeFog; g.fillRect(0, 0, w, h);

    // Glistening bead droplets & thin trails outside wiper sweep
    for (var i = 0; i < 64; i++) {
      var rx = ((i * 89 + Math.floor(t * 20) * (i % 3)) % w);
      var ry = ((i * 53 + t * (72 + (i % 5) * 26)) % h);
      var distWipe = Math.abs((rx / w - 0.5) - Math.sin(wiperAngle) * 0.24);
      if (distWipe < 0.10 && ry > 75) continue;
      g.strokeStyle = 'rgba(220, 238, 246, 0.36)'; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 0.8, ry + 6 + (i % 7)); g.stroke();
      // Tiny specular droplet head
      g.fillStyle = 'rgba(255, 246, 224, 0.42)';
      g.beginPath(); g.arc(rx - 0.8, ry + 6 + (i % 7), 1.3, 0, Math.PI * 2); g.fill();
    }
    glassDropTex.needsUpdate = true;
  }

  function updateMirrorTexture(state) {
    if (!mirrorCtx) return;
    var g = mirrorCtx, w = 440, h = 128;
    var cab = clamp(state.cabinFlash || 0, 0, 1);
    var t = state.t || 0;

    // Photorealistic dark upholstered sedan rear cabin interior
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, cab > 0.1 ? '#302b22' : '#050708');
    bg.addColorStop(0.6, cab > 0.1 ? '#221e17' : '#080b0d');
    bg.addColorStop(1, '#020304');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);

    // Tapered trapezoidal rear windshield glass framed by angled dark C-pillars
    g.save();
    g.beginPath();
    g.moveTo(58, 12); g.lineTo(w - 58, 12); g.lineTo(w - 30, 74); g.lineTo(30, 74); g.closePath();
    g.clip();
    // Misty dark rain forest receding behind the car + glowing red brake taillight reflection!
    var rearSky = g.createLinearGradient(0, 12, 0, 74);
    rearSky.addColorStop(0, '#070d10'); rearSky.addColorStop(1, '#121b1e');
    g.fillStyle = rearSky; g.fillRect(30, 12, w - 60, 62);
    // Faint dark tree shadows passing behind car
    g.fillStyle = 'rgba(3, 6, 7, 0.85)';
    for (var rt = 0; rt < 9; rt++) {
      var tx = 44 + rt * 44 + Math.sin(t * 2 + rt) * 5;
      g.fillRect(tx, 12, 12 + (rt % 3) * 5, 62);
    }
    // Warm crimson brake light haze misting up the bottom of the rear glass
    var tailG = g.createRadialGradient(w * 0.5, 72, 12, w * 0.5, 68, 180);
    tailG.addColorStop(0, 'rgba(218, 38, 32, 0.42)');
    tailG.addColorStop(0.55, 'rgba(136, 22, 18, 0.16)');
    tailG.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tailG; g.fillRect(30, 12, w - 60, 62);
    // Horizontal heated rear defroster lines (authentic 90s sedan detail!)
    g.strokeStyle = 'rgba(196, 134, 92, 0.16)'; g.lineWidth = 1;
    for (var dy = 22; dy <= 66; dy += 9) { g.beginPath(); g.moveTo(30, dy); g.lineTo(w - 30, dy); g.stroke(); }
    g.restore();

    // Sculpted rear leather/fabric seatback + contoured headrests with soft shoulder bolsters
    var seatG = g.createLinearGradient(0, 66, 0, h);
    seatG.addColorStop(0, cab > 0.1 ? '#2c261f' : '#101417');
    seatG.addColorStop(1, '#040506');
    g.fillStyle = seatG;
    g.beginPath(); g.moveTo(12, h); g.lineTo(28, 80); g.lineTo(w - 28, 80); g.lineTo(w - 12, h); g.closePath(); g.fill();
    // Contoured left & right headrests (tapered, shaded — NOT plain boxes!)
    for (var hx of [104, w - 104]) {
      var hrG = g.createLinearGradient(hx, 44, hx, 92);
      hrG.addColorStop(0, cab > 0.1 ? '#3a3228' : '#191e22');
      hrG.addColorStop(1, '#07090b');
      g.fillStyle = hrG;
      g.beginPath();
      g.moveTo(hx - 34, 86); g.quadraticCurveTo(hx - 36, 48, hx - 22, 46);
      g.lineTo(hx + 22, 46); g.quadraticCurveTo(hx + 36, 48, hx + 34, 86); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(218, 72, 62, 0.18)'; g.lineWidth = 1.2; g.stroke();
    }

    // Backseat Apparition peering directly into the mirror!
    var b = state.backseat;
    if (b && b.active) {
      var seatIdx = typeof b.seat === 'number' ? b.seat : 1;
      var gx = seatIdx === 0 ? 104 : seatIdx === 2 ? (w - 104) : (w * 0.5);
      var stare01 = clamp((b.stareTime || 0) / 2.5, 0, 1);
      var gy = 66 - stare01 * 14;

      g.save();
      g.translate(gx, gy);
      var sc = 0.95 + stare01 * 0.45;
      g.scale(sc, sc);
      g.fillStyle = '#050406';
      g.beginPath(); g.ellipse(0, 14, 38, 44, 0, 0, Math.PI * 2); g.fill();
      var faceG = g.createRadialGradient(0, -4, 3, 0, 0, 28);
      faceG.addColorStop(0, cab > 0.1 ? '#f0f4ec' : '#aeb8b2'); faceG.addColorStop(1, '#3e4844');
      g.fillStyle = faceG;
      g.beginPath(); g.ellipse(0, 0, 21, 28, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#040305';
      g.beginPath(); g.ellipse(-8, -3, 6, 4.8, 0, 0, Math.PI * 2); g.ellipse(8, -3, 6, 4.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff0ea';
      g.beginPath(); g.arc(-8, -3, 1.6, 0, Math.PI * 2); g.arc(8, -3, 1.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#140507';
      g.beginPath(); g.ellipse(0, 12, 8, 5, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      if (stare01 > 0.04) {
        g.fillStyle = 'rgba(245, 44, 58, 0.92)';
        g.fillRect(0, h - 5, w * stare01, 5);
      }
    }

    // Subtle tinted mirror glass glare + darkened bevel vignette
    var vig = g.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.58);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.68)');
    g.fillStyle = vig; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(216, 238, 234, 0.06)'; g.lineWidth = 18;
    g.beginPath(); g.moveTo(96, -12); g.lineTo(28, h + 12); g.stroke();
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
    renderer.toneMappingExposure = 1.32;

    scene = new T.Scene();
    scene.background = new T.Color(0x030609);
    fog = new T.FogExp2(0x03070b, 0.021);
    scene.fog = fog;

    camera = new T.PerspectiveCamera(58, 16 / 9, 0.08, 150);
    camera.position.set(0, 1.35, 0);
    scene.add(camera);

    // Build shared organic textures
    sharedBarkMat = new T.MeshStandardMaterial({ map: createBarkTexture(T), roughness: 0.94 });
    sharedCanopyMats = [0, 1, 2].map(function (v) {
      return new T.MeshStandardMaterial({ map: createCanopyTexture(T, v), transparent: true, alphaTest: 0.14, side: T.DoubleSide, roughness: 0.9 });
    });
    sharedFernMat = new T.MeshStandardMaterial({ map: createFernTexture(T), transparent: true, alphaTest: 0.14, side: T.DoubleSide, roughness: 0.88 });
    sharedFlareTex = createSoftGlowTexture(T, 'rgba(255,248,225,0.95)', 'rgba(255,198,112,0.34)');

    // Eerie moon haze peeking dimly through high clouds far down the road
    var moonTex = createSoftGlowTexture(T, 'rgba(182, 214, 232, 0.24)', 'rgba(92, 134, 158, 0.08)');
    skyMoonSprite = new T.Sprite(new T.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false }));
    skyMoonSprite.position.set(-14, 24, -110);
    skyMoonSprite.scale.set(58, 32, 1);
    scene.add(skyMoonSprite);

    // Rich moody horror lighting: deep shadowy canopy + piercing golden headlights!
    scene.add(new T.HemisphereLight(0x1b2e3a, 0x040605, 0.26));
    moonLight = new T.DirectionalLight(0x7098b8, 0.28);
    moonLight.position.set(-16, 30, -24);
    scene.add(moonLight);

    leftBeam = new T.SpotLight(0xffcf82, 34, 98, Math.PI * 0.26, 0.62, 1.0);
    rightBeam = new T.SpotLight(0xffcf82, 34, 98, Math.PI * 0.26, 0.62, 1.0);
    leftTarget = new T.Object3D(); rightTarget = new T.Object3D();
    scene.add(leftBeam, rightBeam, leftTarget, rightTarget);
    leftBeam.target = leftTarget; rightBeam.target = rightTarget;

    // Warm golden asphalt bounce light illuminating tree trunks & wet puddles ahead!
    roadBounceLight = new T.PointLight(0xffbe68, 4.5, 28);
    roadBounceLight.position.set(0, 0.9, -12);
    scene.add(roadBounceLight);

    // Soft additive atmospheric headlight mist glow (zero harsh edges!)
    var softBeamTex = createSoftGlowTexture(T, 'rgba(255, 224, 160, 0.26)', 'rgba(255, 192, 114, 0.09)');
    beamGlowMat = new T.SpriteMaterial({ map: softBeamTex, transparent: true, opacity: 0.68, blending: T.AdditiveBlending, depthWrite: false, fog: true });
    beamGlowGroup = new T.Group();
    var bgL = new T.Sprite(beamGlowMat); bgL.position.set(-1.1, 0.65, -13); bgL.scale.set(10.5, 4.4, 1);
    var bgR = new T.Sprite(beamGlowMat); bgR.position.set(1.1, 0.65, -13); bgR.scale.set(10.5, 4.4, 1);
    var bgFar = new T.Sprite(beamGlowMat); bgFar.position.set(0, 1.05, -28); bgFar.scale.set(18.0, 6.8, 1);
    beamGlowGroup.add(bgL, bgR, bgFar);
    scene.add(beamGlowGroup);

    cabinLight = new T.PointLight(0xffdfa6, 0.24, 4.2);
    cabinLight.position.set(0, 0.38, -0.35);
    camera.add(cabinLight);

    flashLight = new T.DirectionalLight(0xc2dcff, 0);
    flashLight.position.set(6, 22, -26);
    scene.add(flashLight);

    // Mirror-slick Wet Specular Pantura Highway Road + Dark Forest Floor
    var roadTextures = createWetAsphaltTextures(T);
    roadTex = roadTextures.map; roadRoughTex = roadTextures.roughnessMap;
    roadMesh = new T.Mesh(
      new T.PlaneGeometry(11.8, 140, 1, 1),
      new T.MeshStandardMaterial({ map: roadTex, roughnessMap: roadRoughTex, roughness: 0.34, metalness: 0.48 })
    );
    roadMesh.rotation.x = -Math.PI * 0.5;
    roadMesh.position.set(0, 0, -56);
    scene.add(roadMesh);

    var ground = new T.Mesh(new T.PlaneGeometry(170, 145), new T.MeshStandardMaterial({ color: 0x040805, roughness: 0.98 }));
    ground.rotation.x = -Math.PI * 0.5; ground.position.set(0, -0.05, -56);
    scene.add(ground);

    // Dense 3D Teak Forest Tunnel (56 layered gnarled trees + overhanging ceiling branches + roadside ferns!)
    for (var i = 0; i < 56; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      var tree = buildTree(T, i + 5);
      var zPos = -i * 2.0 - 2;
      var baseX = side * (6.7 + (i % 4) * 1.85);
      tree.userData = { side: side, baseX: baseX, z: zPos };
      tree.position.set(baseX, 0, zPos);
      scene.add(tree);
      trees.push(tree);
    }
    // Overarching jungle canopy tunnel overhead
    for (var ac = 0; ac < 12; ac++) {
      var arch = new T.Mesh(new T.PlaneGeometry(16, 7), sharedCanopyMats[ac % sharedCanopyMats.length]);
      var az = -ac * 9.5 - 6;
      arch.position.set(0, 8.8 + (ac % 3) * 0.6, az);
      arch.rotation.x = Math.PI * 0.28;
      arch.userData = { z: az };
      scene.add(arch);
      archCanopies.push(arch);
    }
    // Roadside wet tropical fern & undergrowth tufts along the ditch
    for (var f = 0; f < 32; f++) {
      var fSide = f % 2 === 0 ? -1 : 1;
      var fern = new T.Mesh(new T.PlaneGeometry(2.8, 1.7), sharedFernMat);
      var fz = -f * 3.4 - 3;
      fern.position.set(fSide * 6.3, 0.72, fz);
      fern.rotation.y = fSide * -0.45;
      fern.userData = { side: fSide, z: fz };
      scene.add(fern);
      fernClusters.push(fern);
    }

    // Drifting Ground-Level Forest Mist Layers
    var mistTex = createMistTexture(T);
    var mistMat = new T.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.42, depthWrite: false, fog: true });
    for (var m = 0; m < 18; m++) {
      var sp = new T.Sprite(mistMat);
      var mz = -m * 6.2 - 7;
      var mx = ((m % 5) - 2) * 3.4;
      sp.position.set(mx, 1.15 + (m % 3) * 0.45, mz);
      sp.scale.set(14.5, 4.8, 1);
      sp.userData = { baseX: mx, z: mz };
      scene.add(sp);
      mistCards.push(sp);
    }

    // Reflective Pantura Roadside Patok Posts with Glowing Reflector Halos
    var postGeo = new T.BoxGeometry(0.17, 0.88, 0.17);
    var postMat = new T.MeshStandardMaterial({ color: 0x7c7b6e, roughness: 0.82 });
    var reflMat = new T.MeshBasicMaterial({ color: 0xff6a38 });
    var reflGeo = new T.BoxGeometry(0.185, 0.16, 0.185);
    var pGlowTex = createSoftGlowTexture(T, 'rgba(255,118,52,0.75)', 'rgba(255,80,32,0.18)');
    var pGlowMat = new T.SpriteMaterial({ map: pGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true });
    for (var p = 0; p < 22; p++) {
      var pSide = p % 2 === 0 ? -1 : 1;
      var postGrp = new T.Group();
      var pb = new T.Mesh(postGeo, postMat); pb.position.y = 0.44;
      var pr = new T.Mesh(reflGeo, reflMat); pr.position.y = 0.72;
      var pg = new T.Sprite(pGlowMat); pg.position.set(0, 0.72, 0.12); pg.scale.set(0.85, 0.85, 1);
      postGrp.add(pb, pr, pg);
      var pz = -p * 4.8 - 3;
      postGrp.userData = { side: pSide, z: pz };
      postGrp.position.set(pSide * 6.05, 0, pz);
      scene.add(postGrp);
      posts.push(postGrp);
    }

    // 3D Falling Slanted Rain Streaks
    var rainCount = 320;
    rainPos = new Float32Array(rainCount * 6);
    for (var ri = 0; ri < rainCount; ri++) {
      var rx = (Math.random() - 0.5) * 18;
      var ry = Math.random() * 10 - 1;
      var rz = -2 - Math.random() * 34;
      rainPos[ri * 6] = rx; rainPos[ri * 6 + 1] = ry; rainPos[ri * 6 + 2] = rz;
      rainPos[ri * 6 + 3] = rx - 0.05; rainPos[ri * 6 + 4] = ry - 0.72; rainPos[ri * 6 + 5] = rz + 0.35;
    }
    var rainGeo = new T.BufferGeometry();
    rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
    rainMesh = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xc6dce8, transparent: true, opacity: 0.32 }));
    scene.add(rainMesh);

    // Obstacles, Phantom Truck, Convoy, Ghosts, Shrine, Service Stop, Scare
    var holeMat = new T.MeshStandardMaterial({ color: 0x040608, roughness: 0.08, metalness: 0.82 });
    var holeRimMat = new T.MeshStandardMaterial({ color: 0x2c251e, roughness: 0.9 });
    for (var oi = 0; oi < 8; oi++) {
      var oGrp = new T.Group();
      var log = new T.Mesh(new T.CylinderGeometry(0.32, 0.38, 2.8, 10), sharedBarkMat);
      log.rotation.z = Math.PI * 0.5; log.position.y = 0.32;
      var hole = new T.Group();
      var hWater = new T.Mesh(new T.CylinderGeometry(1.02, 0.95, 0.06, 14), holeMat); hWater.position.y = 0.02;
      var hRim = new T.Mesh(new T.TorusGeometry(1.04, 0.08, 6, 16), holeRimMat); hRim.rotation.x = Math.PI * 0.5; hRim.position.y = 0.03;
      hole.add(hWater, hRim);
      oGrp.add(log, hole);
      oGrp.userData = { log: log, hole: hole }; oGrp.visible = false;
      scene.add(oGrp); obstaclePool.push(oGrp);
    }

    truckGroup = buildPhantomTruck(T); scene.add(truckGroup);
    for (var ci = 0; ci < 2; ci++) { var ct = buildPhantomTruck(T); scene.add(ct); convoyTrucks.push(ct); }
    crosserGroup = buildGhostBillboard(T, true); crosserGroup.visible = false; scene.add(crosserGroup);
    roadsideGroup = buildGhostBillboard(T, true); roadsideGroup.visible = false; scene.add(roadsideGroup);

    bendShrineGroup = new T.Group();
    var shrineTrunk = buildTree(T, 9);
    var cloth = new T.Mesh(new T.CylinderGeometry(0.46, 0.48, 1.5, 10), new T.MeshStandardMaterial({ color: 0xead694, emissive: 0x2a1d08 }));
    cloth.position.y = 1.6;
    var shrineGlow = new T.PointLight(0xff8e36, 4.8, 20); shrineGlow.position.set(0, 1.8, 1.2);
    bendShrineGroup.add(shrineTrunk, cloth, shrineGlow); bendShrineGroup.visible = false; scene.add(bendShrineGroup);

    serviceGroup = new T.Group();
    var shedBody = new T.Mesh(new T.BoxGeometry(6.4, 3.8, 4.6), new T.MeshStandardMaterial({ color: 0x1b1510, roughness: 0.92 })); shedBody.position.set(0, 1.9, 0);
    var shedRoof = new T.Mesh(new T.BoxGeometry(7.2, 0.28, 5.4), new T.MeshStandardMaterial({ color: 0x261c14, roughness: 0.85 })); shedRoof.position.set(0, 3.9, 0.2); shedRoof.rotation.x = 0.08;
    var shedDoor = new T.Mesh(new T.PlaneGeometry(1.6, 2.5), new T.MeshBasicMaterial({ color: 0x090705 })); shedDoor.position.set(0.8, 1.25, 2.32);
    var shedBulb = new T.PointLight(0xffb454, 5.5, 18); shedBulb.position.set(0, 3.2, 2.9);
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
      camera.fov = isPortrait ? 72 : 58;
      camera.updateProjectionMatrix();
      mirrorBasePos.y = isPortrait ? 0.50 : 0.43;
      if (wheelGroup) wheelGroup.position.y = isPortrait ? -0.50 : -0.43;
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

    var rumble = (speed > 5 ? Math.sin(t * 24) * 0.005 : 0) + (state.shoulderAmt || 0) * Math.sin(t * 52) * 0.03;
    camera.position.x = lerp(camera.position.x, carWorldX, 0.28);
    camera.position.y = 1.35 + rumble;
    camera.rotation.z = -(state.steerAngle || 0) * 0.04;

    var scrollY = -((state.roadScroll || t * 2) * 0.42) % 1;
    if (roadTex) roadTex.offset.y = scrollY;
    if (roadRoughTex) roadRoughTex.offset.y = scrollY;

    // Headlights & warm wet asphalt bounce
    var beamOn = state.stalled ? (Math.sin(t * 38) > 0.65 ? 0.28 : 0.04) : 1.0;
    var isHigh = !!state.highBeam;
    var bInt = (isHigh ? 54 : 34) * beamOn;
    var bDist = isHigh ? 120 : 80;
    var bCol = isHigh ? 0xf2f8ff : 0xffcc7e;
    leftBeam.intensity = bInt; rightBeam.intensity = bInt;
    leftBeam.distance = bDist; rightBeam.distance = bDist;
    leftBeam.color.setHex(bCol); rightBeam.color.setHex(bCol);
    leftBeam.position.set(camera.position.x - 0.82, 0.80, -0.7);
    rightBeam.position.set(camera.position.x + 0.82, 0.80, -0.7);
    leftTarget.position.set(camera.position.x - 0.8 + curve * 4.8, 0.05, isHigh ? -58 : -34);
    rightTarget.position.set(camera.position.x + 0.8 + curve * 4.8, 0.05, isHigh ? -58 : -34);

    if (roadBounceLight) {
      roadBounceLight.intensity = (isHigh ? 6.8 : 4.4) * beamOn;
      roadBounceLight.color.setHex(bCol);
      roadBounceLight.position.set(camera.position.x + curve * 1.4, 1.05, isHigh ? -18 : -11);
    }

    if (beamGlowGroup && beamGlowMat) {
      beamGlowGroup.visible = beamOn > 0.1;
      beamGlowGroup.position.x = camera.position.x + curve * 1.2;
      beamGlowMat.opacity = (isHigh ? 0.78 : 0.52) * beamOn;
      beamGlowMat.color.setHex(isHigh ? 0xdaf0ff : 0xffd088);
    }

    cabinLight.intensity = 0.24 + (state.cabinFlash || 0) * 5.2;
    var lt = clamp(state.lightningFlash || 0, 0, 1);
    flashLight.intensity = lt * 7.5;
    fog.color.setRGB(0.012 + lt * 0.18, 0.025 + lt * 0.22, 0.036 + lt * 0.28);
    scene.background.copy(fog.color);

    // Advance Forest Tunnel, Overhanging Arches, Roadside Ferns, Mist & Posts
    var stepZ = Math.max(0.08, speed * 0.012);
    for (var i = 0; i < trees.length; i++) {
      var tr = trees[i]; tr.userData.z += stepZ;
      if (tr.userData.z > 3) tr.userData.z -= 112;
      tr.position.z = tr.userData.z;
      tr.position.x = tr.userData.baseX + curveOffsetX(-tr.userData.z, curve);
    }
    for (var a = 0; a < archCanopies.length; a++) {
      var ac = archCanopies[a]; ac.userData.z += stepZ;
      if (ac.userData.z > 2) ac.userData.z -= 114;
      ac.position.z = ac.userData.z;
      ac.position.x = curveOffsetX(-ac.userData.z, curve);
    }
    for (var f = 0; f < fernClusters.length; f++) {
      var fn = fernClusters[f]; fn.userData.z += stepZ;
      if (fn.userData.z > 2) fn.userData.z -= 108.8;
      fn.position.z = fn.userData.z;
      fn.position.x = fn.userData.side * 6.3 + curveOffsetX(-fn.userData.z, curve);
    }
    for (var m = 0; m < mistCards.length; m++) {
      var mc = mistCards[m]; mc.userData.z += stepZ * 0.85;
      if (mc.userData.z > 2) mc.userData.z -= 111.6;
      mc.position.z = mc.userData.z;
      mc.position.x = mc.userData.baseX + Math.sin(t * 0.4 + m) * 1.4 + curveOffsetX(-mc.userData.z, curve);
    }
    for (var p = 0; p < posts.length; p++) {
      var po = posts[p]; po.userData.z += stepZ;
      if (po.userData.z > 3) po.userData.z -= 105.6;
      po.position.z = po.userData.z;
      po.position.x = po.userData.side * 6.05 + curveOffsetX(-po.userData.z, curve);
    }

    var rAttr = rainMesh.geometry.attributes.position;
    for (var ri = 0; ri < rainPos.length; ri += 6) {
      rainPos[ri + 1] -= 0.44; rainPos[ri + 2] += stepZ * 0.96;
      if (rainPos[ri + 1] < -0.5 || rainPos[ri + 2] > 1.5) {
        rainPos[ri] = camera.position.x + (Math.random() - 0.5) * 18;
        rainPos[ri + 1] = 6 + Math.random() * 4;
        rainPos[ri + 2] = -2 - Math.random() * 34;
      }
      rainPos[ri + 3] = rainPos[ri] - 0.05;
      rainPos[ri + 4] = rainPos[ri + 1] - 0.68;
      rainPos[ri + 5] = rainPos[ri + 2] + 0.34;
    }
    rAttr.needsUpdate = true;

    // Obstacles, Truck, Convoy, Service Stop, Ghosts, Shrine
    var obs = state.obstacles || [];
    for (var oi = 0; oi < obstaclePool.length; oi++) {
      var om = obstaclePool[oi], ob = obs[oi];
      if (ob && ob.z > 0.02 && ob.z <= 1.05) {
        var oz = 4 + ob.z * 74;
        om.visible = true;
        om.position.set((ob.laneX || 0) * 3.85 + curveOffsetX(oz, curve), 0, -oz);
        om.userData.log.visible = ob.kind === 'log';
        om.userData.hole.visible = ob.kind !== 'log';
      } else om.visible = false;
    }

    var trk = state.truck;
    if (trk && trk.active && trk.z > 0.02) {
      var tz = 4 + trk.z * 82;
      truckGroup.visible = true;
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
      serviceGroup.visible = true;
      serviceGroup.position.set(camera.position.x - 1.2, 0, -10.5); serviceGroup.rotation.y = 0.22;
      if (serviceGhost) serviceGhost.position.set(0.8, 0, 2.6 + sApp * 5.2);
      camera.rotation.y = lerp(camera.rotation.y, 0.08, 0.12);
    } else { serviceGroup.visible = false; camera.rotation.y = lerp(camera.rotation.y, 0, 0.14); }

    var cr = state.crosser;
    if (cr && cr.active) {
      var cz = 4 + clamp(cr.z || 0.3, 0.04, 1) * 62;
      crosserGroup.visible = true;
      crosserGroup.position.set((cr.x || 0) * 4.2 + curveOffsetX(cz, curve), Math.sin(t * 5) * 0.06, -cz);
    } else crosserGroup.visible = false;

    var rg = state.roadsideGhosts && state.roadsideGhosts[0];
    if (rg && rg.z > 0.03) {
      var rz = 4 + rg.z * 72;
      roadsideGroup.visible = true;
      roadsideGroup.position.set((rg.side || 1) * 5.2 + curveOffsetX(rz, curve), 0, -rz);
    } else roadsideGroup.visible = false;

    var ab = state.activeBend;
    if (ab && ab.z > 0.03) {
      var bz = 4 + ab.z * 78;
      bendShrineGroup.visible = true;
      bendShrineGroup.position.set((ab.side || 1) * 6.5 + curveOffsetX(bz, curve), 0, -bz);
    } else bendShrineGroup.visible = false;

    // Cockpit animations (wiper sweep rests flatter and lower so it never cuts right across the road!)
    if (wheelGroup) wheelGroup.rotation.z = -(state.steerAngle || 0) * 1.45 - (state.carX || 0) * 0.25;
    var wp = Math.sin(state.wiperPhase || t * 2.1) * 0.42;
    if (wiperL && wiperR) {
      wiperL.rotation.z = -1.05 + wp;
      wiperR.rotation.z = -1.05 + wp;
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

    if (Math.abs(t - lastDashUpdate) > 0.05) { lastDashUpdate = t; updateDashTexture(state); updateMirrorTexture(state); }
    if (Math.abs(t - lastGlassUpdate) > 0.04) { lastGlassUpdate = t; updateGlassDrops(t, wp); }

    if (state.mode === 'scare') {
      var sp01 = clamp((state.scareTimer || 0) / Math.max(0.1, state.scareDuration || 0.78), 0, 1);
      scareGroup.visible = true;
      scareGroup.position.set((Math.random() - 0.5) * 0.12, -1.6 + (Math.random() - 0.5) * 0.1, lerp(-2.2, -0.58, sp01));
      cabinLight.color.setHex(0xff2830); cabinLight.intensity = 6.0;
    } else { scareGroup.visible = false; cabinLight.color.setHex(0xffdfa6); }

    renderer.render(scene, camera);
    return true;
  }

  global.AlasRoban3D = { render: render };
})(window);
