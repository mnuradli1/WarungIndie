/* ============================================================================
   15-angkringan-0200/scene3d.js — Real-Time 3D First-Person Angkringan (THREE r150)
   Full 3D wooden Javanese angkringan gerobak facing a rain-soaked misty cemetery
   with Post3D HDR bloom/grain/vignette, swinging 5W tungsten PointLight casting
   real specular light, 3D terracotta anglo embers + steaming aluminium cerek,
   3D bamboo tampah with nasi kucing/sate/enamel mug, glass kerupuk toples,
   clickable 3D salt saucer/payment/kolong via Raycaster, and smooth real-time
   3D camera ducking under the counter with a trembling flashlight (KOLONG)
   or zooming onto the counter (BAYAR).
   Exposes window.AngkringanHD = { render } so game.js hooks seamlessly!
   ============================================================================ */
(function (global) {
  'use strict';

  var renderer = null, post = null, scene = null, camera = null, canvasEl = null;
  var raycaster = null, mouseNDC = null;
  var hoverTarget = null;
  var clickableMeshes = [];

  // Dynamic lights
  var bulbGroup = null, bulbLight = null, bulbHalo = null, bulbMesh = null;
  var emberLight = null, streetLight = null, flashSpot = null, flashTarget = null, revealLight = null;
  var fog = null;

  // Dynamic animated 3D groups
  var sachetGroups = [];
  var steamSprites = [];
  var sparkMesh = null, sparkPos = null;
  var rainMesh = null, rainPos = null;
  var mistSprites = [];
  var mothMeshes = [];
  var tarpCurtain = null;
  var saltMound = null;

  // Customer / Ghost 3D + high-detail dynamic portrait, feet & payment
  var guestGroup = null;
  var guestCanvas = null, guestCtx = null, guestTex = null;
  var feetGroup = null, feetCanvas = null, feetCtx = null, feetTex = null;
  var moneyMesh = null, moneyCanvas = null, moneyCtx = null, moneyTex = null;
  var periphMesh = null;
  var scareMesh = null;

  var lastGuestKey = '';
  var lastFeetKey = '';
  var lastMoneyKey = '';
  var camPos = { x: 0, y: 1.54, z: 1.44 };
  var camLook = { x: 0, y: 1.24, z: -1.8 };
  var initialized = false;
  var isPortrait = false;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seeded(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // --------------------------------------------------------------------------
  // PROCEDURAL PBR TEXTURES
  // --------------------------------------------------------------------------
  function createWoodTexture(T) {
    var rand = seeded(1511);
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#28160c'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 620; i++) {
      var y = rand() * 512;
      g.strokeStyle = i % 3 === 0 ? 'rgba(112, 68, 34, 0.24)' : 'rgba(6, 3, 1, 0.56)';
      g.lineWidth = 1 + rand() * 2.4;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (rand() - 0.5) * 10, 340, y + (rand() - 0.5) * 10, 512, y); g.stroke();
    }
    for (var s = 64; s < 512; s += 84) {
      g.fillStyle = 'rgba(4,2,1,0.8)'; g.fillRect(0, s, 512, 3);
      g.fillStyle = 'rgba(154,98,52,0.16)'; g.fillRect(0, s + 3, 512, 1.5);
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.anisotropy = 8;
    return tex;
  }

  function createTarpTexture(T) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#0c2338'); bg.addColorStop(0.5, '#16456c'); bg.addColorStop(1, '#081a2c');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(148, 206, 244, 0.14)'; g.lineWidth = 1;
    for (var i = 0; i < 256; i += 6) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(3, 1);
    return tex;
  }

  function createWetGroundTexture(T) {
    var rand = seeded(1522);
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#0e1314'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 4800; i++) {
      var v = 12 + Math.floor(rand() * 24);
      g.fillStyle = 'rgba(' + v + ',' + (v + 3) + ',' + (v + 4) + ',0.35)';
      g.fillRect(rand() * 512, rand() * 512, 2 + rand() * 3, 2 + rand() * 3);
    }
    for (var p = 0; p < 14; p++) {
      g.fillStyle = 'rgba(4, 8, 12, 0.52)';
      g.beginPath(); g.ellipse(rand() * 512, rand() * 512, 26 + rand() * 54, 18 + rand() * 36, rand(), 0, Math.PI * 2); g.fill();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(6, 6);
    return tex;
  }

  function createSoftGlowTexture(T, inner, mid) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(128, 128, 2, 128, 128, 126);
    rg.addColorStop(0, inner); rg.addColorStop(0.34, mid); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }

  function createCanopyTexture(T) {
    var rand = seeded(1533);
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.strokeStyle = '#070a09'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(128, 248); g.quadraticCurveTo(118, 165, 130, 88); g.stroke();
    for (var i = 0; i < 210; i++) {
      var a = i * 2.39996, r = Math.pow(i / 210, 0.65) * 98;
      var lx = 128 + Math.cos(a) * r * 1.15, ly = 104 + Math.sin(a) * r * 0.78;
      g.fillStyle = i % 3 === 0 ? '#060c09' : '#0b1611';
      g.beginPath(); g.ellipse(lx, ly, 12 + rand() * 12, 6 + rand() * 6, a, 0, Math.PI * 2); g.fill();
    }
    // Pale kamboja blossoms in the night
    g.fillStyle = 'rgba(222, 232, 214, 0.34)';
    for (var f = 0; f < 14; f++) {
      g.beginPath(); g.arc(48 + rand() * 160, 56 + rand() * 96, 2.2, 0, Math.PI * 2); g.fill();
    }
    return new T.CanvasTexture(c);
  }

  // --------------------------------------------------------------------------
  // DYNAMIC HIGH-RES CANVAS TEXTURES FOR GUEST, KOLONG FEET & BAYAR MONEY
  // --------------------------------------------------------------------------
  function paintGuestTexture(cust, revealed, t) {
    var g = guestCtx, w = 512, h = 640;
    g.clearRect(0, 0, w, h);
    if (!cust) { guestTex.needsUpdate = true; return; }

    var isGhost = !!cust.isGhost;
    var cx = w * 0.5, cy = h * 0.96;
    g.save();
    g.translate(cx, cy);
    g.scale(1.85, 1.85);

    // Coat / wet jacket torso
    var coatBase = cust.coat || (isGhost ? '#292e2c' : '#242a30');
    var coatAccent = cust.accent || '#353a3e';
    var coatG = g.createLinearGradient(-88, -140, 88, 24);
    coatG.addColorStop(0, '#07090b'); coatG.addColorStop(0.42, coatBase);
    coatG.addColorStop(0.62, revealed ? '#1b2421' : coatAccent); coatG.addColorStop(1, '#050709');
    g.fillStyle = coatG;
    g.beginPath(); g.moveTo(-102, 20); g.quadraticCurveTo(-96, -110, -40, -140); g.lineTo(40, -140); g.quadraticCurveTo(96, -110, 102, 20); g.closePath(); g.fill();

    // Warm overhead rim light on damp jacket shoulders
    g.strokeStyle = 'rgba(255, 206, 126, 0.44)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(-90, -76); g.quadraticCurveTo(-48, -136, 0, -140); g.quadraticCurveTo(48, -136, 90, -76); g.stroke();

    // Collar V & folds
    g.fillStyle = 'rgba(5,6,8,0.78)';
    g.beginPath(); g.moveTo(-28, -140); g.lineTo(0, -82); g.lineTo(28, -140); g.closePath(); g.fill();

    var skinBase = revealed ? '#aeb8b2' : (cust.skin || '#b08667');
    var skinMid = revealed ? '#74807a' : '#7a543c';
    var skinDark = revealed ? '#38403d' : '#362014';

    // Neck & ears
    var neckG = g.createLinearGradient(0, -168, 0, -124);
    neckG.addColorStop(0, '#0f0906'); neckG.addColorStop(0.55, skinDark); neckG.addColorStop(1, skinMid);
    g.fillStyle = neckG;
    g.beginPath(); g.moveTo(-18, -124); g.lineTo(-15, -166); g.lineTo(15, -166); g.lineTo(18, -124); g.closePath(); g.fill();
    g.fillStyle = skinDark;
    g.beginPath(); g.ellipse(-38, -196, 6.5, 13, -0.1, 0, Math.PI * 2); g.ellipse(38, -196, 6.5, 13, 0.1, 0, Math.PI * 2); g.fill();

    // Sculpted chiaroscuro cranium & jaw
    var faceG = g.createRadialGradient(-4, -224, 8, 0, -194, 68);
    faceG.addColorStop(0, skinBase); faceG.addColorStop(0.52, skinMid); faceG.addColorStop(1, skinDark);
    g.fillStyle = faceG;
    g.beginPath();
    g.moveTo(0, -250);
    g.bezierCurveTo(32, -250, 41, -228, 39, -200);
    g.bezierCurveTo(38, -182, 29, -164, 16, -154);
    g.quadraticCurveTo(0, -146, -16, -154);
    g.bezierCurveTo(-29, -164, -38, -182, -39, -200);
    g.bezierCurveTo(-41, -228, -32, -250, 0, -250);
    g.closePath(); g.fill();

    var topShad = g.createLinearGradient(0, -248, 0, -148);
    topShad.addColorStop(0, 'rgba(255, 218, 156, 0.22)'); topShad.addColorStop(0.45, 'rgba(0,0,0,0)');
    topShad.addColorStop(0.84, 'rgba(8,5,4,0.48)'); topShad.addColorStop(1, 'rgba(4,2,2,0.78)');
    g.fillStyle = topShad; g.fill();

    for (var cs = -1; cs <= 1; cs += 2) {
      var chG = g.createRadialGradient(cs * 24, -178, 1, cs * 24, -178, 16);
      chG.addColorStop(0, 'rgba(10, 6, 5, 0.34)'); chG.addColorStop(1, 'rgba(10, 6, 5, 0)');
      g.fillStyle = chG; g.beginPath(); g.arc(cs * 24, -178, 16, 0, Math.PI * 2); g.fill();
      var esG = g.createRadialGradient(cs * 16, -202, 2, cs * 16, -201, 15);
      esG.addColorStop(0, 'rgba(8, 5, 6, 0.68)'); esG.addColorStop(0.6, 'rgba(8, 5, 6, 0.30)'); esG.addColorStop(1, 'rgba(8, 5, 6, 0)');
      g.fillStyle = esG; g.beginPath(); g.arc(cs * 16, -201, 15, 0, Math.PI * 2); g.fill();
    }

    // Headgear
    var gear = cust.headgear || 'hair';
    if (gear === 'shroud_hood') {
      g.fillStyle = '#9a988c';
      g.beginPath(); g.moveTo(-48, -124); g.quadraticCurveTo(-52, -240, -12, -264);
      g.lineTo(-22, -300); g.lineTo(0, -286); g.lineTo(22, -300); g.lineTo(12, -264);
      g.quadraticCurveTo(52, -240, 48, -124); g.closePath(); g.fill();
      g.strokeStyle = '#4c463a'; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(-16, -262); g.lineTo(16, -262); g.moveTo(-36, -140); g.lineTo(36, -140); g.stroke();
      g.fillStyle = faceG; g.beginPath(); g.ellipse(0, -196, 30, 42, 0, 0, Math.PI * 2); g.fill();
    } else if (gear === 'peci') {
      g.fillStyle = '#0c0c0f'; g.beginPath(); g.roundRect(-41, -268, 82, 42, [10, 10, 2, 2]); g.fill();
      g.strokeStyle = 'rgba(255, 204, 128, 0.22)'; g.lineWidth = 1.4; g.stroke();
    } else if (gear === 'cap') {
      var capG = g.createLinearGradient(-44, -260, 44, -218);
      capG.addColorStop(0, '#0c1320'); capG.addColorStop(0.5, coatBase); capG.addColorStop(1, '#080d14');
      g.fillStyle = capG; g.beginPath(); g.arc(0, -220, 44, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = '#070a10'; g.beginPath(); g.ellipse(0, -219, 50, 9, 0, 0, Math.PI); g.fill();
      g.fillStyle = 'rgba(4,6,9,0.54)'; g.fillRect(-38, -219, 76, 13);
    } else if (gear === 'hijab' || gear === 'hood') {
      g.fillStyle = coatBase;
      g.beginPath(); g.moveTo(-54, -124); g.quadraticCurveTo(-56, -248, 0, -262); g.quadraticCurveTo(56, -248, 54, -124); g.quadraticCurveTo(0, -110, -54, -124); g.fill();
      g.fillStyle = faceG; g.beginPath(); g.ellipse(0, -196, 33, 44, 0, 0, Math.PI * 2); g.fill();
    } else if (gear === 'helmet' || gear === 'broken_helmet') {
      g.fillStyle = gear === 'broken_helmet' ? '#15251a' : '#184227';
      g.beginPath(); g.arc(0, -208, 48, Math.PI * 0.90, Math.PI * 2.10); g.fill();
      g.strokeStyle = 'rgba(180, 224, 186, 0.26)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(10, 18, 22, 0.62)'; g.fillRect(-38, -218, 76, 22);
      if (gear === 'broken_helmet') {
        g.strokeStyle = 'rgba(220, 232, 238, 0.76)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(-18, -218); g.lineTo(-4, -204); g.lineTo(-14, -196); g.stroke();
      }
    } else {
      g.fillStyle = '#09080b';
      g.beginPath(); g.moveTo(-40, -208); g.bezierCurveTo(-44, -246, -22, -260, 0, -260); g.bezierCurveTo(22, -260, 44, -246, 40, -208);
      g.quadraticCurveTo(34, -232, 16, -236); g.quadraticCurveTo(0, -240, -16, -236); g.quadraticCurveTo(-34, -232, -40, -208); g.closePath(); g.fill();
      if (isGhost || gear === 'long_hair') {
        for (var hs = -4; hs <= 4; hs++) {
          g.strokeStyle = '#050507'; g.lineWidth = 4.6;
          g.beginPath(); g.moveTo(hs * 10.5, -234); g.quadraticCurveTo(hs * 13.5, -164, hs * 12.5, -90); g.stroke();
        }
      }
    }

    // Brows, sunken eyes, nose, lips
    g.strokeStyle = '#120c09'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-28, -210); g.quadraticCurveTo(-16, -213, -6, -208); g.moveTo(28, -210); g.quadraticCurveTo(16, -213, 6, -208); g.stroke();

    if (revealed) {
      g.fillStyle = '#030204';
      g.beginPath(); g.ellipse(-16, -201, 8.8, 6.2, 0.08, 0, Math.PI * 2); g.ellipse(16, -201, 8.8, 6.2, -0.08, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff2e8'; g.beginPath(); g.arc(-16, -201, 1.8, 0, Math.PI * 2); g.arc(16, -201, 1.8, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = '#b4aca0';
      g.beginPath(); g.moveTo(-23, -201); g.quadraticCurveTo(-16, -205.5, -9, -201); g.quadraticCurveTo(-16, -197.5, -23, -201);
      g.moveTo(9, -201); g.quadraticCurveTo(16, -205.5, 23, -201); g.quadraticCurveTo(16, -197.5, 9, -201); g.fill();
      g.fillStyle = '#120d0a'; g.beginPath(); g.arc(-16, -201, 2.7, 0, Math.PI * 2); g.arc(16, -201, 2.7, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255, 224, 174, 0.8)'; g.beginPath(); g.arc(-17, -202, 0.9, 0, Math.PI * 2); g.arc(15, -202, 0.9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(10, 6, 5, 0.85)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-24, -201); g.quadraticCurveTo(-16, -206.5, -8, -201); g.moveTo(8, -201); g.quadraticCurveTo(16, -206.5, 24, -201); g.stroke();
    }

    g.fillStyle = 'rgba(255, 212, 162, 0.14)'; g.beginPath(); g.moveTo(-2, -204); g.lineTo(2, -204); g.lineTo(4, -183); g.lineTo(-4, -183); g.closePath(); g.fill();
    g.fillStyle = 'rgba(14, 8, 6, 0.56)'; g.beginPath(); g.ellipse(0, -181, 7.5, 3.2, 0, 0, Math.PI * 2); g.fill();
    if (cust.id === 'h_satpam' || cust.headgear === 'peci') {
      g.fillStyle = 'rgba(18, 14, 12, 0.78)'; g.beginPath(); g.moveTo(-14, -173); g.quadraticCurveTo(0, -177, 14, -173); g.quadraticCurveTo(0, -170, -14, -173); g.fill();
    }
    if (revealed) {
      g.fillStyle = '#120406'; g.beginPath(); g.ellipse(0, -166, 12, 9.5, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = 'rgba(28, 14, 12, 0.82)'; g.beginPath(); g.moveTo(-12, -168); g.quadraticCurveTo(0, -171, 12, -168); g.quadraticCurveTo(0, -164, -12, -168); g.fill();
    }

    g.restore();
    guestTex.needsUpdate = true;
  }

  function paintFeetTexture(cust) {
    var g = feetCtx, w = 512, h = 512;
    g.clearRect(0, 0, w, h);
    if (!cust) { feetTex.needsUpdate = true; return; }
    var ft = cust.feetType || 'sneakers';
    var cx = w * 0.5, floorY = h * 0.88;
    g.save(); g.translate(cx, floorY); g.scale(1.65, 1.65);

    var floating = (ft === 'floating' || ft === 'shroud');
    if (ft === 'shroud') {
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(0, 12, 48, 12, 0, 0, Math.PI * 2); g.fill();
      var sg = g.createLinearGradient(-46, -240, 46, 0);
      sg.addColorStop(0, '#a09d90'); sg.addColorStop(0.55, '#686458'); sg.addColorStop(1, '#3d372c');
      g.fillStyle = sg;
      g.beginPath(); g.moveTo(-48, -240); g.lineTo(-28, -90); g.lineTo(-42, -52); g.lineTo(0, -64); g.lineTo(42, -52); g.lineTo(28, -90); g.lineTo(48, -240); g.closePath(); g.fill();
      g.strokeStyle = '#3a2d20'; g.lineWidth = 5; g.beginPath(); g.moveTo(-29, -90); g.lineTo(29, -90); g.stroke();
    } else {
      var liftY = floating ? -46 : 0;
      g.fillStyle = floating ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.78)';
      g.beginPath(); g.ellipse(0, 12, floating ? 54 : 92, 16, 0, 0, Math.PI * 2); g.fill();
      var skin = (ft === 'floating' || ft === 'reversed') ? '#9ba89f' : (cust.skin || '#9c7254');
      for (var side = -1; side <= 1; side += 2) {
        var lx = side * 38;
        g.fillStyle = '#15191d'; g.fillRect(lx - 20, -230 + liftY, 40, 152);
        g.fillStyle = skin; g.fillRect(lx - 13, -84 + liftY, 26, 62);
        if (ft === 'reversed') {
          g.fillStyle = skin; g.beginPath(); g.ellipse(lx, -14 + liftY, 17, 13, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#241c1a'; g.beginPath(); g.roundRect(lx - 15, -32 + liftY, 30, 12, 4); g.fill();
        } else if (ft === 'floating') {
          g.fillStyle = skin; g.beginPath(); g.ellipse(lx, -6 + liftY, 21, 14, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = 'rgba(44, 34, 24, 0.72)'; g.beginPath(); g.ellipse(lx, -2 + liftY, 22, 8, 0, 0, Math.PI * 2); g.fill();
        } else {
          var shoeCol = ft === 'sandals_blue' ? '#1f4f82' : ft === 'sandals_red' ? '#7a2224' : ft === 'sandals_brown' ? '#543822' : ft === 'flats' ? '#b8b4aa' : ft === 'boots' ? '#18181a' : '#2d343c';
          g.fillStyle = shoeCol; g.beginPath(); g.ellipse(lx, -6 + liftY, 25, 13, 0, 0, Math.PI * 2); g.fill();
          if (ft === 'sneakers') { g.fillStyle = '#d4d0c8'; g.fillRect(lx - 23, 2 + liftY, 46, 5); }
          else if (ft.indexOf('sandals_') === 0) {
            g.strokeStyle = shoeCol; g.lineWidth = 4;
            g.beginPath(); g.moveTo(lx - 14, -8 + liftY); g.lineTo(lx, -18 + liftY); g.lineTo(lx + 14, -8 + liftY); g.stroke();
          }
        }
      }
    }
    g.restore();
    feetTex.needsUpdate = true;
  }

  function paintMoneyTexture(cust) {
    var g = moneyCtx, w = 512, h = 256;
    g.clearRect(0, 0, w, h);
    if (!cust) { moneyTex.needsUpdate = true; return; }
    var mt = cust.moneyType || 'rp10k';
    g.save(); g.translate(w * 0.5, h * 0.5); g.scale(1.5, 1.5);
    if (mt === 'leaf') {
      var lg = g.createLinearGradient(-130, -50, 130, 50);
      lg.addColorStop(0, '#6c562a'); lg.addColorStop(0.5, '#423518'); lg.addColorStop(1, '#241c0d');
      g.fillStyle = lg; g.beginPath(); g.moveTo(-144, 8); g.quadraticCurveTo(0, -86, 148, -6); g.quadraticCurveTo(0, 84, -144, 8); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(206, 174, 102, 0.45)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-138, 6); g.lineTo(142, -4); g.stroke();
      g.fillStyle = 'rgba(236, 236, 224, 0.9)';
      g.beginPath(); g.ellipse(46, 26, 12, 7, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(62, 18, 10, 6, -0.4, 0, Math.PI * 2); g.fill();
    } else if (mt === 'newspaper') {
      var ng = g.createLinearGradient(-145, -72, 145, 72); ng.addColorStop(0, '#d2c29c'); ng.addColorStop(1, '#8c7a56');
      g.fillStyle = ng; g.beginPath(); g.roundRect(-148, -72, 296, 144, 4); g.fill();
      g.strokeStyle = '#241e18'; g.lineWidth = 3; g.strokeRect(-134, -58, 268, 116);
      g.fillStyle = '#1c1814'; g.font = 'bold 20px Georgia, serif'; g.textAlign = 'center';
      g.fillText('BERITA DUKA • 1984', 0, -24);
      g.font = '12px monospace'; g.fillText('TELAH MENINGGAL DUNIA', 0, 4); g.fillText('DI JALUR PEMAKAMAN...', 0, 26);
    } else {
      var bg = g.createLinearGradient(-145, -72, 145, 72);
      var denom = 'Rp 10.000';
      if (mt === 'rp5k') { denom = 'Rp 5.000'; bg.addColorStop(0, '#b08b5c'); bg.addColorStop(1, '#684e30'); }
      else if (mt === 'rp20k') { denom = 'Rp 20.000'; bg.addColorStop(0, '#548e6a'); bg.addColorStop(1, '#2b523b'); }
      else if (mt === 'grave_money') { denom = 'Rp 10.000'; bg.addColorStop(0, '#858478'); bg.addColorStop(1, '#4c493e'); }
      else { bg.addColorStop(0, '#88688c'); bg.addColorStop(1, '#4d3852'); }
      g.fillStyle = bg; g.beginPath(); g.roundRect(-148, -72, 296, 144, 6); g.fill();
      g.strokeStyle = 'rgba(244, 236, 214, 0.5)'; g.lineWidth = 2; g.strokeRect(-136, -60, 272, 120);
      g.fillStyle = 'rgba(24, 20, 18, 0.8)'; g.font = 'bold 28px Georgia, serif'; g.textAlign = 'left'; g.fillText(denom, -118, -14);
      g.font = '13px monospace'; g.fillText('BANK INDONESIA', -118, 18);
      g.fillStyle = 'rgba(26, 24, 22, 0.38)'; g.beginPath(); g.ellipse(76, 0, 34, 44, 0, 0, Math.PI * 2); g.fill();
      if (mt === 'grave_money') {
        g.fillStyle = 'rgba(72, 34, 18, 0.78)'; g.beginPath(); g.ellipse(28, 16, 56, 32, 0.25, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(34, 18, 10, 0.65)'; g.beginPath(); g.ellipse(-54, -22, 36, 22, -0.3, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
    moneyTex.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // INITIALIZE REAL-TIME 3D ANGKRINGAN SCENE
  // --------------------------------------------------------------------------
  function registerClickable(mesh, btnId) {
    mesh.userData.btnId = btnId;
    clickableMeshes.push(mesh);
  }

  function init3D() {
    if (initialized) return true;
    if (!global.THREE) return false;
    canvasEl = document.getElementById('warung-canvas');
    if (!canvasEl) return false;

    var T = global.THREE;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      console.warn('Angkringan3D WebGL init failed:', e);
      return false;
    }
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    if (global.Post3D) {
      post = global.Post3D.create(renderer, { bloom: 0.78, vignette: 0.62, grain: 0.036, contrast: 0.30 });
    }

    scene = new T.Scene();
    scene.background = new T.Color(0x030608);
    fog = new T.FogExp2(0x04080b, 0.068);
    scene.fog = fog;

    camera = new T.PerspectiveCamera(52, 16 / 9, 0.06, 60);
    camera.position.set(camPos.x, camPos.y, camPos.z);
    camera.lookAt(camLook.x, camLook.y, camLook.z);
    scene.add(camera);

    raycaster = new T.Raycaster();
    mouseNDC = new T.Vector2(-9, -9);

    // Subtle cool moonlit cemetery fill + warm key lights
    scene.add(new T.HemisphereLight(0x1f313d, 0x090705, 0.24));

    var woodTex = createWoodTexture(T);
    var tarpTex = createTarpTexture(T);
    var groundTex = createWetGroundTexture(T);

    var woodMat = new T.MeshStandardMaterial({ map: woodTex, roughness: 0.48, metalness: 0.12 });
    var darkWoodMat = new T.MeshStandardMaterial({ map: woodTex, color: 0x6a4e38, roughness: 0.72 });
    var tarpMat = new T.MeshStandardMaterial({ map: tarpTex, roughness: 0.34, metalness: 0.16, side: T.DoubleSide });

    // 1. RAIN-SLICKED WET ALLEY & GRAVEYARD EARTH
    var ground = new T.Mesh(
      new T.PlaneGeometry(42, 42),
      new T.MeshStandardMaterial({ map: groundTex, roughness: 0.30, metalness: 0.45 })
    );
    ground.rotation.x = -Math.PI * 0.5;
    scene.add(ground);

    // 2. 3D JAVANESE WOODEN ANGKRINGAN GEROBAK (Counter, Legs, Side Posts, Roof & Swaying Terpal!)
    var counterTop = new T.Mesh(new T.BoxGeometry(2.65, 0.08, 0.88), woodMat);
    counterTop.position.set(0, 0.90, 0.08);
    scene.add(counterTop);

    // Underside clickable hit-plane for KOLONG inspection!
    var kolongHit = new T.Mesh(new T.BoxGeometry(2.2, 0.75, 0.12), new T.MeshBasicMaterial({ visible: false }));
    kolongHit.position.set(0, 0.42, -0.30);
    scene.add(kolongHit);
    registerClickable(kolongHit, 'btn-check-feet');

    // Front wooden skirt apron (leaves gap underneath so you can see customer feet in KOLONG!)
    var frontApron = new T.Mesh(new T.BoxGeometry(2.62, 0.22, 0.05), darkWoodMat);
    frontApron.position.set(0, 0.76, -0.34);
    scene.add(frontApron);

    // Four stout wooden gerobak legs & upper roof support posts
    var postGeo = new T.BoxGeometry(0.09, 2.55, 0.09);
    var pFL = new T.Mesh(postGeo, darkWoodMat); pFL.position.set(-1.28, 1.27, -0.30);
    var pFR = new T.Mesh(postGeo, darkWoodMat); pFR.position.set(1.28, 1.27, -0.30);
    var pBL = new T.Mesh(postGeo, darkWoodMat); pBL.position.set(-1.28, 1.27, 0.48);
    var pBR = new T.Mesh(postGeo, darkWoodMat); pBR.position.set(1.28, 1.27, 0.48);
    var topBeam = new T.Mesh(new T.BoxGeometry(2.74, 0.10, 0.10), darkWoodMat);
    topBeam.position.set(0, 2.48, -0.30);
    scene.add(pFL, pFR, pBL, pBR, topBeam);

    // Hanging overhead blue polyethylene terpal canopy flap
    var roofTarp = new T.Mesh(new T.PlaneGeometry(3.1, 1.45, 12, 4), tarpMat);
    roofTarp.position.set(0, 2.52, 0.18); roofTarp.rotation.x = Math.PI * 0.5 + 0.14;
    var frontFlap = new T.Mesh(new T.PlaneGeometry(2.85, 0.34, 16, 2), tarpMat);
    frontFlap.position.set(0, 2.30, -0.35);
    scene.add(roofTarp, frontFlap);

    // 3D Pull-Down Blue Tarp Curtain (slides smoothly down over camera when holding TERPAL!)
    tarpCurtain = new T.Mesh(new T.PlaneGeometry(3.4, 2.2), tarpMat);
    tarpCurtain.position.set(0, 3.3, 0.55);
    scene.add(tarpCurtain);

    // 3D Swaying Hanging Sachet Rencengan (Kopi / Jahe / Teh) on left & right wooden posts!
    var sachetColors = [0x6e2018, 0x8c4618, 0x1e4d2e, 0x825e1e];
    for (var side = -1; side <= 1; side += 2) {
      var sGrp = new T.Group();
      sGrp.position.set(side * 1.15, 2.28, -0.26);
      for (var si = 0; si < 4; si++) {
        var pack = new T.Mesh(
          new T.BoxGeometry(0.11, 0.14, 0.02),
          new T.MeshStandardMaterial({ color: sachetColors[(si + (side > 0 ? 2 : 0)) % 4], roughness: 0.36, metalness: 0.32 })
        );
        pack.position.y = -0.10 - si * 0.16;
        sGrp.add(pack);
      }
      scene.add(sGrp);
      sachetGroups.push(sGrp);
    }

    // 3. SWINGING 5W TUNGSTEN BULB (Real dynamic PointLight + emissive bulb + laron moths!)
    bulbGroup = new T.Group();
    bulbGroup.position.set(0, 2.48, -0.06);
    var cord = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.42, 6), new T.MeshBasicMaterial({ color: 0x12100e }));
    cord.position.y = -0.21;
    var socket = new T.Mesh(new T.CylinderGeometry(0.026, 0.022, 0.05, 10), new T.MeshStandardMaterial({ color: 0x1a1714, roughness: 0.7 }));
    socket.position.y = -0.43;
    bulbMesh = new T.Mesh(new T.SphereGeometry(0.042, 12, 12), new T.MeshBasicMaterial({ color: 0xfff5d4 }));
    bulbMesh.position.y = -0.48;
    var haloTex = createSoftGlowTexture(T, 'rgba(255,232,168,0.88)', 'rgba(255,176,72,0.24)');
    bulbHalo = new T.Sprite(new T.SpriteMaterial({ map: haloTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    bulbHalo.position.y = -0.48; bulbHalo.scale.set(0.95, 0.95, 1);

    bulbLight = new T.PointLight(0xffc46b, 6.2, 8.5, 1.4);
    bulbLight.position.y = -0.52;
    bulbGroup.add(cord, socket, bulbMesh, bulbHalo, bulbLight);
    scene.add(bulbGroup);

    // Orbiting tiny 3D laron moths
    var mothGeo = new T.PlaneGeometry(0.022, 0.012);
    var mothMat = new T.MeshBasicMaterial({ color: 0xffe6b2, side: T.DoubleSide });
    for (var mi = 0; mi < 7; mi++) {
      var m = new T.Mesh(mothGeo, mothMat);
      m.userData = { phase: mi * 1.1, rad: 0.12 + (mi % 3) * 0.08, spd: 2.8 + mi * 0.35 };
      bulbGroup.add(m); mothMeshes.push(m);
    }

    // 4. 3D COUNTER PROPS: TERRACOTTA ANGLO + BOILING CEREK + NASI KUCING TAMPAH + TOPLES + GARAM
    // 4a. Clay Anglo Brazier & Brushed Aluminium Kettle (Left counter)
    var angloGrp = new T.Group(); angloGrp.position.set(-0.84, 0.94, 0.06);
    var clayMat = new T.MeshStandardMaterial({ color: 0x4e2112, roughness: 0.92 });
    var angloBody = new T.Mesh(new T.CylinderGeometry(0.15, 0.19, 0.22, 14), clayMat); angloBody.position.y = 0.11;
    var coalCore = new T.Mesh(new T.BoxGeometry(0.11, 0.045, 0.06), new T.MeshBasicMaterial({ color: 0xff7824 })); coalCore.position.set(0, 0.08, 0.14);
    emberLight = new T.PointLight(0xff6818, 1.15, 1.65); emberLight.position.set(0, 0.11, 0.24);

    var metalMat = new T.MeshStandardMaterial({ color: 0x9ca4ac, roughness: 0.32, metalness: 0.86 });
    var kettleBody = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 0.20, 16), metalMat); kettleBody.position.y = 0.31;
    var kettleLid = new T.Mesh(new T.SphereGeometry(0.11, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), metalMat); kettleLid.position.y = 0.39;
    var spout = new T.Mesh(new T.CylinderGeometry(0.016, 0.028, 0.16, 8), metalMat); spout.position.set(0.15, 0.34, 0); spout.rotation.z = -0.68;
    var handle = new T.Mesh(new T.TorusGeometry(0.11, 0.012, 8, 18, Math.PI), new T.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.8 })); handle.position.y = 0.40;
    angloGrp.add(angloBody, coalCore, emberLight, kettleBody, kettleLid, spout, handle);
    scene.add(angloGrp);

    // Rising 3D kettle steam puffs
    var steamTex = createSoftGlowTexture(T, 'rgba(232,238,236,0.34)', 'rgba(210,220,220,0.08)');
    var steamMat = new T.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false });
    for (var st = 0; st < 6; st++) {
      var sp = new T.Sprite(steamMat);
      sp.userData = { offset: st / 6 };
      angloGrp.add(sp); steamSprites.push(sp);
    }

    // 4b. Woven Bamboo Tampah with 3D Banana-Leaf Nasi Kucing Pyramids, Sate & Vintage Blirik Enamel Mug!
    var trayGrp = new T.Group(); trayGrp.position.set(-0.22, 0.945, 0.08);
    var tampah = new T.Mesh(new T.CylinderGeometry(0.32, 0.28, 0.035, 22), new T.MeshStandardMaterial({ color: 0x624422, roughness: 0.88 }));
    var leafLiner = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.008, 18), new T.MeshStandardMaterial({ color: 0x1b3616, roughness: 0.42 })); leafLiner.position.y = 0.02;
    trayGrp.add(tampah, leafLiner);
    var leafMat = new T.MeshStandardMaterial({ color: 0x355c24, roughness: 0.38 });
    var paperMat = new T.MeshStandardMaterial({ color: 0x7c6848, roughness: 0.82 });
    var nkCoords = [[-0.14, 0.06, -0.06], [-0.02, 0.06, -0.09], [0.10, 0.06, -0.05], [-0.08, 0.11, -0.02], [0.04, 0.11, -0.02]];
    for (var nk = 0; nk < nkCoords.length; nk++) {
      var cone = new T.Mesh(new T.ConeGeometry(0.068, 0.12, 4), nk % 2 === 1 ? paperMat : leafMat);
      cone.position.set(nkCoords[nk][0], nkCoords[nk][1], nkCoords[nk][2]);
      cone.rotation.y = nk * 0.7; cone.rotation.z = (nk % 2 ? 0.12 : -0.1);
      trayGrp.add(cone);
    }
    // Charred sate skewers along front of tampah
    var sateMat = new T.MeshStandardMaterial({ color: 0x6a2812, roughness: 0.35 });
    for (var sk = 0; sk < 4; sk++) {
      var stick = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.16, 5), new T.MeshStandardMaterial({ color: 0xc2a268 }));
      stick.rotation.z = Math.PI * 0.5; stick.rotation.y = 0.25;
      stick.position.set(-0.14 + sk * 0.09, 0.036, 0.12);
      trayGrp.add(stick);
      for (var sm2 = -1; sm2 <= 1; sm2++) {
        var meat = new T.Mesh(new T.SphereGeometry(0.017, 7, 6), sateMat);
        meat.position.set(-0.14 + sk * 0.09 + sm2 * 0.032, 0.04, 0.12);
        trayGrp.add(meat);
      }
    }
    // Chipped vintage dark-green Blirik Enamel Mug beside tampah!
    var mug = new T.Mesh(new T.CylinderGeometry(0.052, 0.048, 0.11, 14), new T.MeshStandardMaterial({ color: 0x1e3c2e, roughness: 0.25, metalness: 0.2 }));
    mug.position.set(0.39, 0.055, 0.04);
    var mugRim = new T.Mesh(new T.TorusGeometry(0.052, 0.005, 6, 16), new T.MeshStandardMaterial({ color: 0xe2d6b8, roughness: 0.3 }));
    mugRim.rotation.x = Math.PI * 0.5; mugRim.position.set(0.39, 0.11, 0.04);
    trayGrp.add(mug, mugRim);
    scene.add(trayGrp);

    // 4c. Glass Kerupuk Toples & Clickable Ceramic Salt Saucer (Right counter)
    var jarGrp = new T.Group(); jarGrp.position.set(0.76, 0.94, 0.02);
    var jarGlass = new T.Mesh(
      new T.CylinderGeometry(0.115, 0.115, 0.32, 18),
      new T.MeshStandardMaterial({ color: 0xdceef4, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.35 })
    ); jarGlass.position.y = 0.16;
    var jarLid = new T.Mesh(new T.CylinderGeometry(0.122, 0.122, 0.055, 18), new T.MeshStandardMaterial({ color: 0x821d16, roughness: 0.35, metalness: 0.45 }));
    jarLid.position.y = 0.34;
    var kerupukMat = new T.MeshStandardMaterial({ color: 0xcab486, roughness: 0.85 });
    for (var kr = 0; kr < 4; kr++) {
      var kDisc = new T.Mesh(new T.CylinderGeometry(0.075, 0.078, 0.028, 7), kerupukMat);
      kDisc.position.set((kr % 2 ? 0.018 : -0.018), 0.05 + kr * 0.068, 0);
      kDisc.rotation.z = kr % 2 ? 0.22 : -0.22;
      jarGrp.add(kDisc);
    }
    jarGrp.add(jarGlass, jarLid);
    scene.add(jarGrp);

    var saltGrp = new T.Group(); saltGrp.position.set(0.98, 0.94, 0.20);
    var saucer = new T.Mesh(new T.CylinderGeometry(0.095, 0.065, 0.028, 16), new T.MeshStandardMaterial({ color: 0xbcb5a6, roughness: 0.42 }));
    saltMound = new T.Mesh(new T.ConeGeometry(0.068, 0.052, 12), new T.MeshStandardMaterial({ color: 0xf4f4ee, roughness: 0.82 }));
    saltMound.position.y = 0.032;
    saltGrp.add(saucer, saltMound);
    scene.add(saltGrp);
    registerClickable(saucer, 'btn-salt');
    registerClickable(saltMound, 'btn-salt');

    // 4d. Clickable 3D Payment Note resting on counter (BAYAR inspection!)
    moneyCanvas = document.createElement('canvas'); moneyCanvas.width = 512; moneyCanvas.height = 256;
    moneyCtx = moneyCanvas.getContext('2d');
    moneyTex = new T.CanvasTexture(moneyCanvas);
    moneyMesh = new T.Mesh(
      new T.PlaneGeometry(0.28, 0.14),
      new T.MeshStandardMaterial({ map: moneyTex, transparent: true, roughness: 0.72 })
    );
    moneyMesh.rotation.x = -Math.PI * 0.5;
    moneyMesh.rotation.z = 0.08;
    moneyMesh.position.set(0.38, 0.946, 0.14);
    moneyMesh.visible = false;
    scene.add(moneyMesh);
    registerClickable(moneyMesh, 'btn-check-money');

    // 5. 3D HAUNTED CEMETERY: WROUGHT-IRON FENCE, GAPURA, BATU NISAN, KAMBOJA & STREETLAMP
    var ironMat = new T.MeshStandardMaterial({ color: 0x101416, roughness: 0.6, metalness: 0.7 });
    var fenceZ = -3.8;
    var railTop = new T.Mesh(new T.BoxGeometry(16, 0.05, 0.05), ironMat); railTop.position.set(0, 1.55, fenceZ);
    var railBot = new T.Mesh(new T.BoxGeometry(16, 0.16, 0.18), new T.MeshStandardMaterial({ color: 0x181d1c, roughness: 0.95 })); railBot.position.set(0, 0.08, fenceZ);
    scene.add(railTop, railBot);
    var barGeo = new T.CylinderGeometry(0.016, 0.016, 1.75, 5);
    var spearGeo = new T.ConeGeometry(0.032, 0.12, 4);
    for (var fx = -7.2; fx <= 7.2; fx += 0.34) {
      var bar = new T.Mesh(barGeo, ironMat); bar.position.set(fx, 0.88, fenceZ);
      var spk = new T.Mesh(spearGeo, ironMat); spk.position.set(fx, 1.80, fenceZ);
      scene.add(bar, spk);
    }

    // Weathered Stone Gapura Makam Gate behind fence
    var stoneMat = new T.MeshStandardMaterial({ color: 0x1c2220, roughness: 0.95 });
    var gapL = new T.Mesh(new T.BoxGeometry(0.45, 2.4, 0.45), stoneMat); gapL.position.set(-2.9, 1.2, -5.2);
    var gapR = new T.Mesh(new T.BoxGeometry(0.45, 2.4, 0.45), stoneMat); gapR.position.set(-1.3, 1.2, -5.2);
    var gapRoof = new T.Mesh(new T.ConeGeometry(1.45, 0.85, 4), stoneMat); gapRoof.position.set(-2.1, 2.75, -5.2); gapRoof.rotation.y = Math.PI * 0.25;
    scene.add(gapL, gapR, gapRoof);

    // 14 Crooked Mossy 3D Javanese Batu Nisan Tombstones
    var nisanGeo = new T.BoxGeometry(0.28, 0.78, 0.12);
    var randN = seeded(1544);
    for (var ni = 0; ni < 14; ni++) {
      var n = new T.Mesh(nisanGeo, stoneMat);
      n.position.set(-5.8 + ni * 0.92 + (randN() - 0.5) * 0.35, 0.36, -4.6 - randN() * 4.5);
      n.rotation.z = (randN() - 0.5) * 0.18;
      n.rotation.y = (randN() - 0.5) * 0.35;
      scene.add(n);
    }

    // Gnarled Pohon Kamboja Silhouettes
    var canopyMat = new T.MeshStandardMaterial({ map: createCanopyTexture(T), transparent: true, alphaTest: 0.12, side: T.DoubleSide, roughness: 0.95 });
    var treeCoords = [[-4.8, -5.6], [-2.4, -7.2], [4.2, -5.8], [6.4, -6.5]];
    for (var ti = 0; ti < treeCoords.length; ti++) {
      var tCard = new T.Mesh(new T.PlaneGeometry(4.4, 4.6), canopyMat);
      tCard.position.set(treeCoords[ti][0], 2.25, treeCoords[ti][1]);
      scene.add(tCard);
    }

    // Distant Flickering 3D Sodium Streetlamp
    var lampPole = new T.Mesh(new T.CylinderGeometry(0.045, 0.06, 4.2, 8), ironMat);
    lampPole.position.set(3.2, 2.1, -5.0);
    var lampArm = new T.Mesh(new T.BoxGeometry(0.65, 0.05, 0.05), ironMat); lampArm.position.set(2.9, 4.15, -5.0);
    var lampBulb = new T.Mesh(new T.SphereGeometry(0.08, 8, 8), new T.MeshBasicMaterial({ color: 0xffe4a0 })); lampBulb.position.set(2.6, 4.08, -5.0);
    var lHalo = new T.Sprite(new T.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false }));
    lHalo.position.set(2.6, 4.08, -5.0); lHalo.scale.set(2.2, 2.2, 1);
    streetLight = new T.PointLight(0xffb452, 5.5, 14); streetLight.position.set(2.6, 3.8, -4.6);
    scene.add(lampPole, lampArm, lampBulb, lHalo, streetLight);

    // Drifting 3D Low Ground Mist
    var mistTex = createSoftGlowTexture(T, 'rgba(136,168,166,0.16)', 'rgba(84,116,118,0.05)');
    var mistMat = new T.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, fog: true });
    for (var ms = 0; ms < 8; ms++) {
      var msp = new T.Sprite(mistMat);
      msp.position.set((ms - 3.5) * 1.9, 0.72 + (ms % 2) * 0.25, -4.2 - (ms % 3) * 1.4);
      msp.scale.set(4.6, 1.8, 1);
      msp.userData = { baseX: msp.position.x, spd: 0.14 + (ms % 3) * 0.06 };
      scene.add(msp); mistSprites.push(msp);
    }

    // 3D Falling Rain Streaks
    var rainCount = 260;
    rainPos = new Float32Array(rainCount * 6);
    for (var ri = 0; ri < rainCount; ri++) {
      var rx = (Math.random() - 0.5) * 10, ry = Math.random() * 4.5, rz = -0.6 - Math.random() * 9;
      rainPos[ri * 6] = rx; rainPos[ri * 6 + 1] = ry; rainPos[ri * 6 + 2] = rz;
      rainPos[ri * 6 + 3] = rx - 0.03; rainPos[ri * 6 + 4] = ry - 0.24; rainPos[ri * 6 + 5] = rz;
    }
    var rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
    rainMesh = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xc2dae6, transparent: true, opacity: 0.30 }));
    scene.add(rainMesh);

    // 6. 3D GUEST / GHOST BILLBOARD + UNDER-COUNTER FEET + PERIPHERAL SHADOW + SCARE
    guestCanvas = document.createElement('canvas'); guestCanvas.width = 512; guestCanvas.height = 640;
    guestCtx = guestCanvas.getContext('2d');
    guestTex = new T.CanvasTexture(guestCanvas);
    guestGroup = new T.Mesh(
      new T.PlaneGeometry(1.12, 1.40),
      new T.MeshStandardMaterial({ map: guestTex, color: 0x9e9a92, transparent: true, alphaTest: 0.04, roughness: 0.96, side: T.DoubleSide })
    );
    guestGroup.position.set(0, 1.46, -0.82);
    guestGroup.visible = false;
    scene.add(guestGroup);

    revealLight = new T.PointLight(0xd6242c, 0, 4.5);
    revealLight.position.set(0, 1.55, -0.45);
    scene.add(revealLight);

    // Under-Counter Feet Plane (illuminated by trembling Flashlight SpotLight in KOLONG view!)
    feetCanvas = document.createElement('canvas'); feetCanvas.width = 512; feetCanvas.height = 512;
    feetCtx = feetCanvas.getContext('2d');
    feetTex = new T.CanvasTexture(feetCanvas);
    feetGroup = new T.Mesh(
      new T.PlaneGeometry(0.95, 0.95),
      new T.MeshStandardMaterial({ map: feetTex, transparent: true, alphaTest: 0.04, roughness: 0.9, side: T.DoubleSide })
    );
    feetGroup.position.set(0, 0.44, -0.86);
    feetGroup.visible = false;
    scene.add(feetGroup);

    // Real 3D Flashlight SpotLight for KOLONG under-counter inspection!
    flashSpot = new T.SpotLight(0xffeed0, 0, 6.5, Math.PI * 0.26, 0.65, 1.2);
    flashTarget = new T.Object3D(); flashTarget.position.set(0, 0.25, -0.9);
    scene.add(flashSpot, flashTarget);
    flashSpot.target = flashTarget;

    // Peripheral cemetery shadow
    periphMesh = new T.Mesh(
      new T.PlaneGeometry(0.85, 1.75),
      new T.MeshBasicMaterial({ color: 0x040608, transparent: true, opacity: 0 })
    );
    periphMesh.position.set(-2.4, 0.92, -3.5);
    scene.add(periphMesh);

    // 3D Lunging Scare Plane attached to camera
    scareMesh = new T.Mesh(
      new T.PlaneGeometry(1.15, 1.42),
      new T.MeshBasicMaterial({ map: guestTex, transparent: true, alphaTest: 0.04 })
    );
    scareMesh.position.set(0, -0.1, -0.58);
    scareMesh.visible = false;
    camera.add(scareMesh);

    // Raycast Hover & Direct World Object Clicking!
    canvasEl.addEventListener('pointermove', function (e) {
      var rect = canvasEl.getBoundingClientRect();
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);
      var hits = raycaster.intersectObjects(clickableMeshes, false);
      hoverTarget = hits.length ? hits[0].object.userData.btnId : null;
      canvasEl.style.cursor = hoverTarget ? 'pointer' : '';
    });
    canvasEl.addEventListener('click', function () {
      if (!hoverTarget) return;
      var btn = document.getElementById(hoverTarget);
      if (btn && !btn.disabled && !btn.hidden) btn.click();
    });

    function onResize() {
      var rect = canvasEl.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || global.innerWidth || 1280));
      var h = Math.max(240, Math.round(rect.height || global.innerHeight || 720));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      isPortrait = (w / h) < 0.85;
      camera.fov = isPortrait ? 68 : 50;
      camera.updateProjectionMatrix();
    }
    global.addEventListener('resize', onResize);
    onResize();

    initialized = true;
    return true;
  }

  // --------------------------------------------------------------------------
  // REAL-TIME 3D RENDER LOOP (Hooked directly by game.js!)
  // --------------------------------------------------------------------------
  function render(state) {
    if (!init3D()) return false;
    var t = state.time || 0;
    var lookX = clamp(state.lookX || 0, -1, 1);
    var dawn = clamp(state.dawnAmt || 0, 0, 1);
    var sanity01 = clamp((state.sanity != null ? state.sanity : 100) / 100, 0, 1);
    var dread = clamp(Math.max(state.tension || 0, (1 - sanity01) * 0.85), 0, 1);
    var bulbBase = state.bulbIntensity != null ? state.bulbIntensity : 1;
    var flicker = clamp(bulbBase * (0.94 + Math.sin(t * 7.5) * 0.04) * (1 - (state.darkBlind || 0) * 0.88), 0.04, 1.25);

    // 1. REAL-TIME 3D CAMERA TRANSITIONS (Normal / Ducking Under Counter KOLONG / Zooming BAYAR!)
    var tgtPos, tgtLook;
    if (state.camMode === 'feet') {
      tgtPos = { x: lookX * 0.16, y: 0.26, z: 0.68 };
      tgtLook = { x: lookX * 0.22 + Math.sin(t * 2.4) * 0.03, y: 0.22, z: -0.95 };
    } else if (state.camMode === 'money') {
      tgtPos = { x: 0.38 + lookX * 0.06, y: 1.28, z: 0.42 };
      tgtLook = { x: 0.38, y: 0.94, z: 0.14 };
    } else {
      tgtPos = { x: lookX * 0.22, y: (isPortrait ? 1.56 : 1.52) + Math.sin(t * 1.4) * 0.012, z: isPortrait ? 1.62 : 1.44 };
      tgtLook = { x: lookX * 0.38, y: 1.26, z: -1.6 };
    }
    camPos.x = lerp(camPos.x, tgtPos.x, 0.14); camPos.y = lerp(camPos.y, tgtPos.y, 0.14); camPos.z = lerp(camPos.z, tgtPos.z, 0.14);
    camLook.x = lerp(camLook.x, tgtLook.x, 0.14); camLook.y = lerp(camLook.y, tgtLook.y, 0.14); camLook.z = lerp(camLook.z, tgtLook.z, 0.14);
    camera.position.set(camPos.x, camPos.y, camPos.z);
    camera.lookAt(camLook.x, camLook.y, camLook.z);

    // 2. SWINGING 5W BULB, EMBER FIRE, STREETLAMP & KOLONG FLASHLIGHT
    var swing = Math.sin(t * 1.35) * 0.085;
    bulbGroup.rotation.z = swing;
    bulbGroup.rotation.x = Math.cos(t * 0.95) * 0.03;
    bulbLight.intensity = 3.6 * flicker;
    bulbHalo.material.opacity = 0.72 * flicker;
    emberLight.intensity = 1.05 + Math.sin(t * 8.2) * 0.22;
    streetLight.intensity = 5.2 + (Math.sin(t * 27) > 0.92 ? -2.8 : Math.sin(t * 3) * 0.35);

    if (state.camMode === 'feet') {
      flashSpot.intensity = 4.6;
      flashSpot.position.set(camPos.x + 0.10, camPos.y - 0.02, camPos.z - 0.12);
      flashTarget.position.set(lookX * 0.28 + Math.sin(t * 3.8) * 0.05, 0.22 + Math.cos(t * 3.1) * 0.03, -0.88);
    } else {
      flashSpot.intensity = 0;
    }

    // Dawn horizon lift
    fog.color.setRGB(0.015 + dawn * 0.14, 0.028 + dawn * 0.12, 0.042 + dawn * 0.14);
    scene.background.copy(fog.color);

    // Animate moths, swaying sachets, kettle steam, mist & rain
    for (var mi = 0; mi < mothMeshes.length; mi++) {
      var mm = mothMeshes[mi], ud = mm.userData;
      var a = t * ud.spd + ud.phase;
      mm.position.set(Math.cos(a) * ud.rad, -0.46 + Math.sin(a * 1.4) * 0.05, Math.sin(a) * ud.rad);
    }
    for (var sg = 0; sg < sachetGroups.length; sg++) {
      sachetGroups[sg].rotation.z = Math.sin(t * 1.5 + sg * 1.8) * 0.05;
    }
    for (var st = 0; st < steamSprites.length; st++) {
      var sp = steamSprites[st], prog = (t * 0.42 + sp.userData.offset) % 1;
      sp.position.set(0.20 + Math.sin(t * 2 + st) * 0.06 * prog, 0.44 + prog * 0.56, 0);
      var sc = 0.08 + prog * 0.24;
      sp.scale.set(sc, sc, 1);
      sp.material.opacity = (1 - prog) * 0.32;
    }
    for (var ms = 0; ms < mistSprites.length; ms++) {
      var msp = mistSprites[ms];
      msp.position.x = msp.userData.baseX + Math.sin(t * msp.userData.spd + ms) * 0.9;
    }
    var rAttr = rainMesh.geometry.attributes.position;
    for (var ri = 0; ri < rainPos.length; ri += 6) {
      rainPos[ri + 1] -= 0.16;
      if (rainPos[ri + 1] < 0) { rainPos[ri + 1] = 4.5; rainPos[ri] = (Math.random() - 0.5) * 10; }
      rainPos[ri + 3] = rainPos[ri] - 0.03; rainPos[ri + 4] = rainPos[ri + 1] - 0.24;
    }
    rAttr.needsUpdate = true;

    if (saltMound) saltMound.visible = (state.saltLeft || 0) > 0;

    // 3. SYNC GUEST / GHOST, KOLONG FEET & BAYAR PAYMENT ON COUNTER
    var cust = state.current;
    var revealed = (state.saltRevealTimer > 0) || (cust && cust.isGhost && (state.tarpHoldProg > 0.25 || state.flow === 'dread_beat' || state.flow === 'banishing'));
    if (cust && state.flow !== 'idle') {
      var eProg = state.flow === 'entering' ? clamp(state.enterProgress || 0, 0, 1)
                : state.flow === 'leaving' ? clamp(1 - (state.flowTimer || 0) / 1.15, 0, 1) : 1;
      var gKey = cust.id + '|' + (revealed ? '1' : '0');
      if (gKey !== lastGuestKey) { lastGuestKey = gKey; paintGuestTexture(cust, revealed, t); }
      if (cust.feetType !== lastFeetKey) { lastFeetKey = cust.feetType; paintFeetTexture(cust); }
      if (cust.moneyType !== lastMoneyKey) { lastMoneyKey = cust.moneyType; paintMoneyTexture(cust); }

      guestGroup.visible = eProg > 0.02;
      guestGroup.position.set(Math.sin(t * 1.8) * 0.015, 1.46 + Math.sin(t * 2.5) * 0.01, lerp(-3.4, -0.82, eProg));
      feetGroup.visible = eProg > 0.4;
      feetGroup.position.y = 0.44 + (cust.feetType === 'floating' || cust.feetType === 'shroud' ? Math.sin(t * 3.4) * 0.03 : 0);
      moneyMesh.visible = eProg > 0.85 && (state.flow === 'waiting' || state.camMode === 'money');
      revealLight.intensity = revealed ? 4.8 : 0;
    } else {
      guestGroup.visible = false; feetGroup.visible = false; moneyMesh.visible = false; revealLight.intensity = 0;
    }

    // Peripheral shadow behind fence
    if ((state.periphVis || 0) > 0.04) {
      periphMesh.position.x = (state.periphSide < 0 ? -2.2 : 2.2);
      periphMesh.material.opacity = clamp(state.periphVis * 0.65, 0, 0.7);
    } else {
      periphMesh.material.opacity = 0;
    }

    // 3D Blue Tarp Pull-Down Curtain
    var tarpAmt = Math.max(state.tarpDrop || 0, state.tarpHoldProg || 0);
    tarpCurtain.position.y = lerp(3.35, 1.42, clamp(tarpAmt, 0, 1));

    // 3D Lunging Scare
    if (state.flow === 'scare' || (state.scareProg || 0) > 0.02) {
      var sp01 = clamp(state.scareProg || 0.5, 0, 1);
      scareMesh.visible = true;
      scareMesh.position.set((Math.random() - 0.5) * 0.06, -0.05 + (Math.random() - 0.5) * 0.05, lerp(-1.2, -0.44, sp01));
      revealLight.intensity = 8.0; dread = 1.0;
    } else {
      scareMesh.visible = false;
    }

    if (post) {
      post.render(scene, camera, {
        time: t,
        bloom: 0.78,
        vignette: 0.58 + dread * 0.24,
        grain: 0.036 + dread * 0.018,
        chroma: 0.0016 + dread * 0.007,
        dread: dread,
        flash: state.flashBoost || 0
      });
    } else {
      renderer.render(scene, camera);
    }
    return true;
  }

  global.AngkringanHD = { render: render };
})(window);
