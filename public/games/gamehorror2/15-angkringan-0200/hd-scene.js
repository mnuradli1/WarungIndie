/* ============================================================================
   15-angkringan-0200/hd-scene.js — Flagship HD Widescreen 2.5D Painterly Renderer
   Renders Angkringan 02:00 at native DPR with procedural weathered woodgrain,
   crinkled wet blue terpal, layered misty graveyard & kamboja trees, glowing
   terracotta anglo embers, boiling soot-stained kettle, authentic banana-leaf
   nasi kucing & sate skewers, realistic kerupuk jar, painterly guests/ghosts,
   and real-time WebGL2 bloom/ACES/vignette post-processing via window.HDStage.
   ============================================================================ */
(function (global) {
  'use strict';

  var stage = null;
  var initialized = false;
  var woodTex = null;
  var tarpTex = null;
  var hotspots = [];
  var hoverSpot = null;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // --------------------------------------------------------------------------
  // BAKED PROCEDURAL MATERIAL TEXTURES (Created once for painterly depth!)
  // --------------------------------------------------------------------------
  function bakeWoodCounterTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    var g = c.getContext('2d');

    var base = g.createLinearGradient(0, 0, 0, 256);
    base.addColorStop(0, '#3a2414');
    base.addColorStop(0.18, '#2b190d');
    base.addColorStop(0.55, '#1d1108');
    base.addColorStop(1, '#0e0804');
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 256);

    // Rich horizontal weathered Javanese teak woodgrain fibers
    for (var i = 0; i < 420; i++) {
      var y = (i * 19.7) % 256;
      var alpha = 0.08 + (i % 5) * 0.03;
      g.strokeStyle = i % 3 === 0 ? 'rgba(96, 62, 34, ' + alpha + ')' : 'rgba(8, 4, 2, ' + (alpha + 0.08) + ')';
      g.lineWidth = 1 + (i % 3) * 0.7;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(170, y + Math.sin(i) * 4, 340, y - Math.cos(i) * 4, 512, y + ((i % 3) - 1) * 2);
      g.stroke();
    }

    // Plank seam grooves & rusty nails
    var seams = [46, 98, 158, 212];
    for (var s = 0; s < seams.length; s++) {
      g.fillStyle = 'rgba(4, 2, 1, 0.72)';
      g.fillRect(0, seams[s], 512, 2.5);
      g.fillStyle = 'rgba(130, 86, 48, 0.14)';
      g.fillRect(0, seams[s] + 2.5, 512, 1.5);
    }

    // Subtle damp tea/water ring stains on wooden gerobak table
    var rings = [[140, 62, 22], [320, 74, 18], [412, 54, 15]];
    for (var r = 0; r < rings.length; r++) {
      g.strokeStyle = 'rgba(12, 7, 4, 0.34)';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(rings[r][0], rings[r][1], rings[r][2], rings[r][2] * 0.38, 0, 0, Math.PI * 2);
      g.stroke();
    }
    return c;
  }

  function bakeTarpTexture() {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, '#0a1e30');
    bg.addColorStop(0.55, '#123856');
    bg.addColorStop(1, '#081b2c');
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 128);
    // Woven plastic polyethylene tarp crosshatch
    g.strokeStyle = 'rgba(130, 188, 226, 0.08)';
    g.lineWidth = 1;
    for (var x = 0; x < 256; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    for (var y = 0; y < 128; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    // Wet diagonal crinkle folds
    for (var f = 0; f < 9; f++) {
      var fx = f * 32;
      var fg = g.createLinearGradient(fx, 0, fx + 24, 128);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(0.5, f % 2 === 0 ? 'rgba(162, 214, 248, 0.11)' : 'rgba(2, 8, 16, 0.35)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fg;
      g.fillRect(fx, 0, 28, 128);
    }
    return c;
  }

  function init() {
    if (initialized) return !!stage;
    initialized = true;
    var canvas = document.getElementById('warung-canvas');
    if (!canvas || !global.HDStage) return false;
    stage = global.HDStage.create(canvas, { maxDpr: 2 });
    woodTex = bakeWoodCounterTexture();
    tarpTex = bakeTarpTexture();
    wireCanvasHotspots(canvas);
    return !!stage;
  }

  function wireCanvasHotspots(canvas) {
    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      hoverSpot = null;
      for (var i = 0; i < hotspots.length; i++) {
        var h = hotspots[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          hoverSpot = h;
          break;
        }
      }
      canvas.style.cursor = hoverSpot ? 'pointer' : '';
    });

    canvas.addEventListener('click', function (e) {
      if (!hoverSpot) return;
      var btn = document.getElementById(hoverSpot.btnId);
      if (btn && !btn.disabled && !btn.hidden) {
        btn.click();
      }
    });
  }

  // --------------------------------------------------------------------------
  // LAYER 1: ATMOSPHERIC MISTY CEMETERY & NIGHT ALLEY
  // --------------------------------------------------------------------------
  function drawSkyAndGraveyard(ctx, w, h, t, panX, dawn, flicker) {
    var horizY = h * 0.62;

    // Deep stormy Javanese night sky with dawn horizon transition
    var sky = ctx.createLinearGradient(0, 0, 0, horizY);
    sky.addColorStop(0, dawn > 0.15 ? '#161b2a' : '#030508');
    sky.addColorStop(0.55, dawn > 0.15 ? '#262d3c' : '#080e12');
    sky.addColorStop(1, dawn > 0.15 ? '#5c4b46' : '#0f1819');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle drifting nocturnal storm clouds
    for (var cl = 0; cl < 4; cl++) {
      var cx = ((cl * 370 + t * (6 + cl * 2)) % (w + 360)) - 180 + panX * 0.08;
      var cy = h * (0.14 + cl * 0.08);
      var cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 220);
      cg.addColorStop(0, 'rgba(34, 48, 54, 0.16)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.fillRect(cx - 220, cy - 110, 440, 220);
    }

    // Distant kampung silhouettes + eerie pale moonlight halo
    var moonX = w * 0.22 + panX * 0.10;
    var moonY = h * 0.19;
    var mg = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, h * 0.28);
    mg.addColorStop(0, 'rgba(182, 206, 214, 0.12)');
    mg.addColorStop(0.4, 'rgba(92, 122, 134, 0.05)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, horizY);

    // Distant cemetery hillside & gnarled frangipani (pohon kamboja) silhouettes
    ctx.save();
    ctx.translate(panX * 0.20, 0);
    var treePositions = [0.07, 0.24, 0.77, 0.93];
    for (var ti = 0; ti < treePositions.length; ti++) {
      var tx = w * treePositions[ti];
      var sway = Math.sin(t * 0.7 + ti * 1.9) * 3.5;
      var baseY = horizY + 6;
      // Crooked gnarly kamboja trunk & twisting forks
      ctx.strokeStyle = '#070b0a';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(10, w * 0.014);
      ctx.beginPath();
      ctx.moveTo(tx, baseY);
      ctx.quadraticCurveTo(tx - 14, baseY - h * 0.18, tx + sway - 6, baseY - h * 0.34);
      ctx.stroke();

      ctx.lineWidth = Math.max(5, w * 0.007);
      var forks = [[-64, -0.46], [56, -0.44], [-28, -0.52], [26, -0.49]];
      for (var fk = 0; fk < forks.length; fk++) {
        ctx.beginPath();
        ctx.moveTo(tx + sway - 6, baseY - h * 0.31);
        ctx.quadraticCurveTo(tx + forks[fk][0] * 0.5, baseY + h * (forks[fk][1] + 0.07), tx + forks[fk][0] + sway, baseY + h * forks[fk][1]);
        ctx.stroke();
      }
      // Organic leafy cluster canopy
      ctx.fillStyle = 'rgba(7, 13, 11, 0.92)';
      for (var lf = 0; lf < 7; lf++) {
        var lx = tx + sway + (lf - 3) * 26;
        var ly = baseY - h * 0.45 + Math.sin(lf * 1.7) * 22;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 42 + (lf % 3) * 14, 20 + (lf % 2) * 8, (lf - 3) * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      // Faint pale ghost-white kamboja blossoms in the dark canopy
      ctx.fillStyle = 'rgba(218, 224, 204, 0.24)';
      for (var fl = 0; fl < 6; fl++) {
        ctx.beginPath();
        ctx.arc(tx + sway + (fl - 2.5) * 24, baseY - h * 0.43 + ((fl * 13) % 24) - 10, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Flickering Sodium Streetlamp & Sagging Kampung Power Wires
    var lampX = w * 0.74;
    var lampY = h * 0.25;
    ctx.strokeStyle = 'rgba(18, 24, 26, 0.78)';
    ctx.lineWidth = 1.4;
    for (var wi = 0; wi < 3; wi++) {
      ctx.beginPath();
      ctx.moveTo(-40, lampY - 26 + wi * 15);
      ctx.quadraticCurveTo(w * 0.48, lampY + 18 + wi * 18, w + 40, lampY - 22 + wi * 14);
      ctx.stroke();
    }
    ctx.strokeStyle = '#151c1d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lampX, horizY + 8);
    ctx.lineTo(lampX, lampY);
    ctx.quadraticCurveTo(lampX, lampY - 12, lampX - 24, lampY - 6);
    ctx.stroke();

    // Streetlamp sodium volumetric fog cone
    var lFlicker = 0.78 + Math.sin(t * 2.8) * 0.08 + (Math.sin(t * 29) > 0.92 ? -0.35 : 0);
    var lampHalo = ctx.createRadialGradient(lampX - 22, lampY - 4, 2, lampX - 22, lampY + 30, h * 0.28);
    lampHalo.addColorStop(0, 'rgba(255, 214, 126, ' + (0.68 * lFlicker) + ')');
    lampHalo.addColorStop(0.28, 'rgba(232, 168, 72, ' + (0.20 * lFlicker) + ')');
    lampHalo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lampHalo;
    ctx.fillRect(lampX - h * 0.30, lampY - h * 0.14, h * 0.56, h * 0.56);

    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.ellipse(lampX - 22, lampY - 4, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Rolling Low Ground Mist drifting over cemetery tombstones
    for (var mi = 0; mi < 3; mi++) {
      var mx = ((mi * 440 + t * (14 + mi * 5)) % (w + 480)) - 240 + panX * 0.3;
      var mistG = ctx.createRadialGradient(mx, horizY - 10, 12, mx, horizY - 10, w * 0.34);
      mistG.addColorStop(0, 'rgba(132, 162, 156, 0.14)');
      mistG.addColorStop(0.6, 'rgba(84, 114, 110, 0.05)');
      mistG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mistG;
      ctx.fillRect(0, horizY - h * 0.24, w, h * 0.32);
    }

    // Layered Crooked Javanese Batu Nisan (Tombstones) + Rusty Cemetery Fence
    ctx.save();
    ctx.translate(panX * 0.38, 0);
    var nisanSpecs = [
      [0.08, 0.9, -0.05], [0.16, 0.72, 0.04], [0.27, 1.05, -0.03], [0.38, 0.84, 0.06],
      [0.54, 0.78, -0.04], [0.64, 1.0, 0.03], [0.78, 0.88, -0.06], [0.89, 0.94, 0.04]
    ];
    for (var gi = 0; gi < nisanSpecs.length; gi++) {
      var gx = w * nisanSpecs[gi][0];
      var gs = nisanSpecs[gi][1];
      var gTilt = nisanSpecs[gi][2];
      var gy = horizY + 2;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(gTilt);
      // Curved Javanese nisan silhouette
      var ng = ctx.createLinearGradient(-12 * gs, -56 * gs, 12 * gs, 0);
      ng.addColorStop(0, '#1e2624');
      ng.addColorStop(1, '#0b100f');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.moveTo(-11 * gs, 0);
      ctx.lineTo(-9 * gs, -40 * gs);
      ctx.quadraticCurveTo(0, -58 * gs, 9 * gs, -40 * gs);
      ctx.lineTo(11 * gs, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 172, 164, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Wet dark cemetery curb & glistening rain-slicked alley road
    var roadG = ctx.createLinearGradient(0, horizY, 0, h * 0.67);
    roadG.addColorStop(0, '#0c1213');
    roadG.addColorStop(0.5, '#13191b');
    roadG.addColorStop(1, '#090b0c');
    ctx.fillStyle = roadG;
    ctx.fillRect(-60, horizY, w + 120, h * 0.09);

    // Wrought-iron spiked graveyard fence with faint rust patina
    var fenceTop = horizY - h * 0.16;
    ctx.fillStyle = '#090c0c';
    ctx.fillRect(-60, horizY - 5, w + 120, 7);
    ctx.fillRect(-60, fenceTop + 14, w + 120, 3.5);
    var spacing = Math.max(22, Math.round(w / 46));
    for (var fx = -60; fx <= w + 60; fx += spacing) {
      ctx.fillStyle = '#0b0f10';
      ctx.fillRect(fx - 1.5, fenceTop, 3, horizY - fenceTop);
      // Pointed spearhead tip
      ctx.beginPath();
      ctx.moveTo(fx, fenceTop - 8);
      ctx.lineTo(fx - 4, fenceTop + 2);
      ctx.lineTo(fx + 4, fenceTop + 2);
      ctx.closePath();
      ctx.fill();
      // Subtle amber rim highlight on fence bars near bulb center
      var distC = Math.abs(fx - w * 0.5) / (w * 0.42);
      if (distC < 1) {
        ctx.fillStyle = 'rgba(218, 162, 82, ' + ((1 - distC) * 0.16 * flicker) + ')';
        ctx.fillRect(fx - 0.5, fenceTop + 4, 1.2, horizY - fenceTop - 10);
      }
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // LAYER 2: PAINTERLY GUEST / GHOST ENTITY AT THE COUNTER
  // --------------------------------------------------------------------------
  function drawCustomer(ctx, w, h, state, t, panX, bulbX, bulbY, flicker) {
    var cust = state.current;
    if (!cust) return;
    var prog = state.flow === 'entering' ? clamp(state.enterProgress || 0, 0, 1)
             : state.flow === 'leaving' ? clamp(1 - (state.flowTimer || 0) / 1.15, 0, 1) : 1;
    if (prog <= 0.01) return;

    var counterY = h * 0.645;
    var isGhost = !!cust.isGhost;
    var revealed = (state.saltRevealTimer > 0) || (isGhost && (state.tarpHoldProg > 0.25 || state.flow === 'dread_beat' || state.flow === 'banishing'));
    var scale = Math.min(w / 900, h / 600) * (0.94 + prog * 0.16);
    scale = clamp(scale, 0.72, 1.38);

    var sway = Math.sin(t * (isGhost ? 2.8 : 1.7)) * (isGhost ? 3.5 : 1.8);
    var bob = Math.sin(t * (isGhost ? 4.4 : 2.3)) * 2.6;
    var cx = w * 0.5 + panX * 0.6 + sway;
    var cy = counterY + 14 + (1 - prog) * 38 + bob;

    ctx.save();
    ctx.globalAlpha = clamp(prog * 1.15, 0, 1);
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Eerie dark aura behind ghost once revealed
    if (revealed) {
      var aura = ctx.createRadialGradient(0, -140, 16, 0, -140, 175);
      aura.addColorStop(0, 'rgba(130, 20, 26, 0.42)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(-175, -315, 350, 350);
    }

    // Shoulders & Javanese wet jacket / shroud torso with rich directional shading
    var coatBase = cust.coat || (isGhost ? '#2b302e' : '#252b30');
    var coatAccent = cust.accent || '#363b3f';
    var coatG = ctx.createLinearGradient(-85, -140, 85, 24);
    coatG.addColorStop(0, '#0a0d0f');
    coatG.addColorStop(0.42, coatBase);
    coatG.addColorStop(0.62, revealed ? '#1e2623' : coatAccent);
    coatG.addColorStop(1, '#07090b');
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(-98, 22);
    ctx.quadraticCurveTo(-94, -108, -40, -138);
    ctx.lineTo(40, -138);
    ctx.quadraticCurveTo(94, -108, 98, 22);
    ctx.closePath();
    ctx.fill();

    // Warm 5W overhead rim highlight across shoulders
    ctx.strokeStyle = 'rgba(255, 198, 114, ' + (0.36 * flicker) + ')';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-88, -74);
    ctx.quadraticCurveTo(-48, -134, 0, -138);
    ctx.quadraticCurveTo(48, -134, 88, -74);
    ctx.stroke();

    // Jacket collar & lapel folds
    ctx.fillStyle = 'rgba(6, 7, 9, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-28, -138); ctx.lineTo(0, -82); ctx.lineTo(28, -138);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 174, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-36, -136); ctx.lineTo(-10, -76); ctx.moveTo(36, -136); ctx.lineTo(10, -76); ctx.stroke();

    // Neck, Adam's apple shadow & collarbone dip
    var skinBase = revealed ? '#aeb8b2' : (cust.skin || '#b08667');
    var skinMid = revealed ? '#78827c' : '#7b553c';
    var skinDark = revealed ? '#3d4542' : '#3a2417';

    var neckG = ctx.createLinearGradient(0, -166, 0, -124);
    neckG.addColorStop(0, '#120b08');
    neckG.addColorStop(0.55, skinDark);
    neckG.addColorStop(1, skinMid);
    ctx.fillStyle = neckG;
    ctx.beginPath();
    ctx.moveTo(-18, -124); ctx.lineTo(-15, -164); ctx.lineTo(15, -164); ctx.lineTo(18, -124);
    ctx.closePath(); ctx.fill();

    // Ears tucked behind jaw
    ctx.fillStyle = skinDark;
    ctx.beginPath();
    ctx.ellipse(-38, -194, 6.5, 13, -0.1, 0, Math.PI * 2);
    ctx.ellipse(38, -194, 6.5, 13, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted angular human cranium, cheekbones & tapered jaw (NOT an oval egg!)
    var faceG = ctx.createRadialGradient(-4, -222, 8, 0, -192, 68);
    faceG.addColorStop(0, skinBase);
    faceG.addColorStop(0.52, skinMid);
    faceG.addColorStop(1, skinDark);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(0, -248);
    ctx.bezierCurveTo(32, -248, 41, -226, 39, -198);
    ctx.bezierCurveTo(38, -180, 29, -162, 16, -152);
    ctx.quadraticCurveTo(0, -144, -16, -152);
    ctx.bezierCurveTo(-29, -162, -38, -180, -39, -198);
    ctx.bezierCurveTo(-41, -226, -32, -248, 0, -248);
    ctx.closePath();
    ctx.fill();

    // Dramatic Chiaroscuro top-down 5W bulb lighting: hollow temples, cheek planes & jaw shadow
    var cheekShad = ctx.createLinearGradient(0, -246, 0, -146);
    cheekShad.addColorStop(0, 'rgba(255, 214, 152, 0.18)');
    cheekShad.addColorStop(0.42, 'rgba(0,0,0,0)');
    cheekShad.addColorStop(0.82, 'rgba(8, 5, 4, 0.45)');
    cheekShad.addColorStop(1, 'rgba(4, 2, 2, 0.72)');
    ctx.fillStyle = cheekShad;
    ctx.fill();

    // Soft diffused zygomatic cheek hollows (radial gradients, zero hard edges!)
    for (var cs = -1; cs <= 1; cs += 2) {
      var chG = ctx.createRadialGradient(cs * 24, -176, 1, cs * 24, -176, 16);
      chG.addColorStop(0, 'rgba(10, 6, 5, 0.34)');
      chG.addColorStop(1, 'rgba(10, 6, 5, 0)');
      ctx.fillStyle = chG;
      ctx.beginPath(); ctx.arc(cs * 24, -176, 16, 0, Math.PI * 2); ctx.fill();
    }

    // Soft diffused eye socket shadow (top-down 5W tungsten lighting)
    for (var es = -1; es <= 1; es += 2) {
      var esG = ctx.createRadialGradient(es * 16, -200, 2, es * 16, -199, 15);
      esG.addColorStop(0, 'rgba(8, 5, 6, 0.62)');
      esG.addColorStop(0.6, 'rgba(8, 5, 6, 0.28)');
      esG.addColorStop(1, 'rgba(8, 5, 6, 0)');
      ctx.fillStyle = esG;
      ctx.beginPath(); ctx.arc(es * 16, -199, 15, 0, Math.PI * 2); ctx.fill();
    }

    // Hair or Javanese Headgear (shroud_hood, peci, cap, hijab, helmet, broken_helmet, long_hair)
    var gear = cust.headgear || 'hair';
    if (gear === 'shroud_hood') {
      ctx.fillStyle = '#9a988c';
      ctx.beginPath();
      ctx.moveTo(-48, -124);
      ctx.quadraticCurveTo(-52, -238, -12, -262);
      ctx.lineTo(-22, -298); ctx.lineTo(0, -284); ctx.lineTo(22, -298); ctx.lineTo(12, -262);
      ctx.quadraticCurveTo(52, -238, 48, -124);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4c463a'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-16, -260); ctx.lineTo(16, -260); ctx.moveTo(-36, -138); ctx.lineTo(36, -138); ctx.stroke();
      ctx.fillStyle = faceG;
      ctx.beginPath(); ctx.ellipse(0, -194, 30, 42, 0, 0, Math.PI * 2); ctx.fill();
    } else if (gear === 'peci') {
      ctx.fillStyle = '#0c0c0f';
      ctx.beginPath(); ctx.roundRect(-41, -266, 82, 42, [10, 10, 2, 2]); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 204, 128, 0.2)'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (gear === 'cap') {
      var capG = ctx.createLinearGradient(-44, -258, 44, -216);
      capG.addColorStop(0, '#0c1320'); capG.addColorStop(0.5, coatBase); capG.addColorStop(1, '#080d14');
      ctx.fillStyle = capG;
      ctx.beginPath(); ctx.arc(0, -218, 44, Math.PI, Math.PI * 2); ctx.fill();
      // Deep shadowing cap visor brim casting shadow over forehead!
      ctx.fillStyle = '#070a10';
      ctx.beginPath(); ctx.ellipse(0, -217, 50, 9, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = 'rgba(4, 6, 9, 0.52)';
      ctx.fillRect(-38, -217, 76, 13);
    } else if (gear === 'hijab' || gear === 'hood') {
      ctx.fillStyle = coatBase;
      ctx.beginPath();
      ctx.moveTo(-54, -122); ctx.quadraticCurveTo(-56, -246, 0, -260); ctx.quadraticCurveTo(56, -246, 54, -122); ctx.quadraticCurveTo(0, -108, -54, -122);
      ctx.fill();
      ctx.fillStyle = faceG;
      ctx.beginPath(); ctx.ellipse(0, -194, 33, 44, 0, 0, Math.PI * 2); ctx.fill();
    } else if (gear === 'helmet' || gear === 'broken_helmet') {
      ctx.fillStyle = gear === 'broken_helmet' ? '#15251a' : '#184227';
      ctx.beginPath(); ctx.arc(0, -206, 48, Math.PI * 0.90, Math.PI * 2.10); ctx.fill();
      ctx.strokeStyle = 'rgba(180, 224, 186, 0.26)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(10, 18, 22, 0.62)';
      ctx.fillRect(-38, -216, 76, 22);
      if (gear === 'broken_helmet') {
        ctx.strokeStyle = 'rgba(220, 232, 238, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-18, -216); ctx.lineTo(-4, -202); ctx.lineTo(-14, -194); ctx.stroke();
      }
    } else {
      // Organic textured hair volume + sideburns curving naturally over temples
      ctx.fillStyle = '#0a090c';
      ctx.beginPath();
      ctx.moveTo(-40, -206);
      ctx.bezierCurveTo(-44, -244, -22, -258, 0, -258);
      ctx.bezierCurveTo(22, -258, 44, -244, 40, -206);
      ctx.quadraticCurveTo(34, -230, 16, -234);
      ctx.quadraticCurveTo(0, -238, -16, -234);
      ctx.quadraticCurveTo(-34, -230, -40, -206);
      ctx.closePath(); ctx.fill();
      if (isGhost || gear === 'long_hair') {
        for (var hs = -4; hs <= 4; hs++) {
          ctx.strokeStyle = '#060608'; ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(hs * 10.5, -232);
          ctx.quadraticCurveTo(hs * 13.5 + Math.sin(t * 2 + hs) * 4, -162, hs * 12.5, -90);
          ctx.stroke();
        }
      }
    }

    // Natural dark brows + realistic recessed eyes (narrow shaded lids, NOT wide cartoon ovals!)
    ctx.strokeStyle = '#120c09'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -208); ctx.quadraticCurveTo(-16, -211, -6, -206);
    ctx.moveTo(28, -208); ctx.quadraticCurveTo(16, -211, 6, -206);
    ctx.stroke();

    var blink = !revealed && Math.sin(t * 0.72 + (cust.id ? cust.id.length : 1)) > 0.985;
    if (!blink) {
      if (revealed) {
        ctx.fillStyle = '#040305';
        ctx.beginPath();
        ctx.ellipse(-16, -199, 8.5, 5.8, 0.08, 0, Math.PI * 2);
        ctx.ellipse(16, -199, 8.5, 5.8, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff0e6';
        ctx.beginPath(); ctx.arc(-16, -199, 1.7, 0, Math.PI * 2); ctx.arc(16, -199, 1.7, 0, Math.PI * 2); ctx.fill();
      } else {
        // Subtle shadowed realistic sclera + dark iris + tiny warm bulb catchlight
        ctx.fillStyle = '#b4aca0';
        ctx.beginPath();
        ctx.moveTo(-23, -199); ctx.quadraticCurveTo(-16, -203.5, -9, -199); ctx.quadraticCurveTo(-16, -195.5, -23, -199);
        ctx.moveTo(9, -199); ctx.quadraticCurveTo(16, -203.5, 23, -199); ctx.quadraticCurveTo(16, -195.5, 9, -199);
        ctx.fill();
        ctx.fillStyle = '#120d0a';
        ctx.beginPath(); ctx.arc(-16, -199, 2.7, 0, Math.PI * 2); ctx.arc(16, -199, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 224, 174, 0.78)';
        ctx.beginPath(); ctx.arc(-17, -200, 0.9, 0, Math.PI * 2); ctx.arc(15, -200, 0.9, 0, Math.PI * 2); ctx.fill();
        // Upper eyelid crease shadow
        ctx.strokeStyle = 'rgba(10, 6, 5, 0.85)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-24, -199); ctx.quadraticCurveTo(-16, -204.5, -8, -199);
        ctx.moveTo(8, -199); ctx.quadraticCurveTo(16, -204.5, 24, -199);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#18100d'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-22, -199); ctx.lineTo(-9, -199); ctx.moveTo(9, -199); ctx.lineTo(22, -199); ctx.stroke();
    }

    // Sculpted nose bridge, warm tip highlight & deep nostril shadow
    ctx.fillStyle = 'rgba(255, 212, 162, 0.14)';
    ctx.beginPath(); ctx.moveTo(-2, -202); ctx.lineTo(2, -202); ctx.lineTo(4, -181); ctx.lineTo(-4, -181); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(14, 8, 6, 0.56)';
    ctx.beginPath(); ctx.ellipse(0, -179, 7.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();

    // Subtle mustache for Pak Satpam / Bapak guests + realistic shadowed lips
    if (cust.id === 'h_satpam' || cust.headgear === 'peci') {
      ctx.fillStyle = 'rgba(18, 14, 12, 0.75)';
      ctx.beginPath(); ctx.moveTo(-14, -171); ctx.quadraticCurveTo(0, -175, 14, -171); ctx.quadraticCurveTo(0, -168, -14, -171); ctx.fill();
    }
    if (revealed) {
      ctx.fillStyle = '#120406';
      ctx.beginPath(); ctx.ellipse(0, -164, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(28, 14, 12, 0.78)';
      ctx.beginPath(); ctx.moveTo(-12, -166); ctx.quadraticCurveTo(0, -169, 12, -166); ctx.quadraticCurveTo(0, -162, -12, -166); ctx.fill();
    }

    // Customer hand resting near counter edge holding payment/order
    ctx.fillStyle = skinBase;
    ctx.beginPath(); ctx.ellipse(58, -6, 14, 9, -0.15, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // LAYER 3: AUTHENTIC JAVANESE ANGKRINGAN GEROBAK & DETAILED PROPS
  // --------------------------------------------------------------------------
  function drawCartAndProps(ctx, w, h, state, t, panX, bulbX, bulbY, flicker) {
    var counterY = h * 0.645;
    hotspots = [];

    // Side dark teak vertical gerobak support posts framing the scene
    var postW = Math.max(18, w * 0.036);
    var postG = ctx.createLinearGradient(0, 0, postW, 0);
    postG.addColorStop(0, '#090604');
    postG.addColorStop(0.65, '#26170d');
    postG.addColorStop(1, '#120a05');
    ctx.fillStyle = postG;
    ctx.fillRect(0, 0, postW, h);
    ctx.fillRect(w - postW, 0, postW, h);

    // Weathered Woodgrain Counter Surface (stretched baked woodTex!)
    ctx.save();
    ctx.drawImage(woodTex, 0, counterY, w, h - counterY);

    // Warm overhead 5W bulb specular light pool directly across the wet wood counter
    var pool = ctx.createRadialGradient(bulbX, counterY + 30, 14, bulbX, counterY + 60, w * 0.44);
    pool.addColorStop(0, 'rgba(255, 198, 108, ' + (0.34 * flicker) + ')');
    pool.addColorStop(0.45, 'rgba(218, 134, 48, ' + (0.14 * flicker) + ')');
    pool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, counterY, w, h - counterY);

    // Beveled front counter trim edge with warm grazing highlight
    ctx.fillStyle = 'rgba(255, 206, 128, ' + (0.28 * flicker) + ')';
    ctx.fillRect(0, counterY, w, 2);
    ctx.fillStyle = 'rgba(6, 3, 2, 0.72)';
    ctx.fillRect(0, counterY + 2, w, 5);
    ctx.restore();

    var propScale = clamp(Math.min(w / 920, h / 620), 0.48, 1.22);

    // ---------------- PROP 1: TERRACOTTA ANGLO + SOOT-STAINED CEREK (KETTLE) ----------------
    var ax = w * (w < 560 ? 0.16 : 0.16) + panX * 0.3;
    var ay = counterY + 26 * propScale;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(propScale, propScale);

    // Grounded contact shadow & blazing ember reflection on wood
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath(); ctx.ellipse(0, 22, 54, 15, 0, 0, Math.PI * 2); ctx.fill();
    var emberPool = ctx.createRadialGradient(0, 18, 6, 0, 18, 86);
    emberPool.addColorStop(0, 'rgba(255, 92, 24, ' + (0.48 + Math.sin(t * 7) * 0.1) + ')');
    emberPool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = emberPool;
    ctx.fillRect(-86, -42, 172, 100);

    // Clay anglo brazier body
    var clayG = ctx.createLinearGradient(-38, -28, 38, 22);
    clayG.addColorStop(0, '#5a2818');
    clayG.addColorStop(0.5, '#3b180e');
    clayG.addColorStop(1, '#1c0b07');
    ctx.fillStyle = clayG;
    ctx.beginPath();
    ctx.moveTo(-32, -26); ctx.lineTo(32, -26); ctx.lineTo(42, 22); ctx.lineTo(-42, 22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 142, 68, 0.25)'; ctx.lineWidth = 1.4; ctx.stroke();

    // Glowing charcoal grate window + pulsing red-orange coals
    ctx.fillStyle = '#120604';
    ctx.beginPath(); ctx.roundRect(-20, -6, 40, 16, 4); ctx.fill();
    for (var ci = 0; ci < 5; ci++) {
      var glow = 0.72 + Math.sin(t * 6.5 + ci * 1.4) * 0.28;
      ctx.fillStyle = 'rgba(255, ' + Math.round(92 + glow * 110) + ', 22, ' + glow + ')';
      ctx.beginPath();
      ctx.ellipse(-13 + ci * 6.5, 2 + (ci % 2), 4.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soot-blackened brushed aluminium kettle (Cerek Angkringan)
    var ketG = ctx.createLinearGradient(-30, -82, 32, -22);
    ketG.addColorStop(0, '#1a1d20');
    ketG.addColorStop(0.32, '#868d94');
    ketG.addColorStop(0.55, '#c2c8ce');
    ketG.addColorStop(0.82, '#3d4146');
    ketG.addColorStop(1, '#121416');
    ctx.fillStyle = ketG;
    ctx.beginPath();
    ctx.moveTo(-26, -24);
    ctx.quadraticCurveTo(-34, -56, -22, -74);
    ctx.lineTo(22, -74);
    ctx.quadraticCurveTo(34, -56, 26, -24);
    ctx.closePath(); ctx.fill();
    // Black soot scorch along bottom rim of kettle
    var sootG = ctx.createLinearGradient(0, -40, 0, -22);
    sootG.addColorStop(0, 'rgba(10,8,7,0)'); sootG.addColorStop(1, 'rgba(8,6,5,0.88)');
    ctx.fillStyle = sootG;
    ctx.fillRect(-30, -40, 60, 18);

    // Kettle curved spout, lid knob & arching wire handle
    ctx.strokeStyle = '#9aa2a8'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(24, -42); ctx.quadraticCurveTo(44, -46, 52, -74); ctx.stroke();
    ctx.strokeStyle = '#241812'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -72, 22, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#181412';
    ctx.beginPath(); ctx.ellipse(0, -76, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();

    // Multi-layered boiling steam plumes + rising amber sparks
    for (var sm = 0; sm < 6; sm++) {
      var sp = (t * 0.6 + sm * 0.17) % 1;
      var sx = 52 + Math.sin(t * 2.2 + sm) * (6 + sp * 14);
      var sy = -76 - sp * 76;
      var sr = 8 + sp * 22;
      var sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      sg.addColorStop(0, 'rgba(222, 228, 226, ' + ((1 - sp) * 0.24) + ')');
      sg.addColorStop(1, 'rgba(222, 228, 226, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    for (var spk = 0; spk < 4; spk++) {
      var ep = (t * 0.9 + spk * 0.25) % 1;
      ctx.fillStyle = 'rgba(255, 168, 62, ' + ((1 - ep) * 0.85) + ')';
      ctx.fillRect(-16 + spk * 10 + Math.sin(t * 5 + spk) * 8, -14 - ep * 68, 2.2, 2.2);
    }
    ctx.restore();

    // ---------------- PROP 2: WOVEN BAMBOO TAMPAH — NASI KUCING & SATE SKEWERS ----------------
    var tx = w * (w < 560 ? 0.47 : 0.36) + panX * 0.3;
    var ty = counterY + 24 * propScale;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(propScale, propScale);

    // Contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.beginPath(); ctx.ellipse(0, 16, 98, 22, 0, 0, Math.PI * 2); ctx.fill();

    // Woven bamboo tray (tampah) with rim weave
    var trayG = ctx.createLinearGradient(-90, -18, 90, 26);
    trayG.addColorStop(0, '#6e4e2a'); trayG.addColorStop(0.5, '#4c341a'); trayG.addColorStop(1, '#2a1b0d');
    ctx.fillStyle = trayG;
    ctx.beginPath(); ctx.roundRect(-92, -16, 184, 42, 12); ctx.fill();
    ctx.strokeStyle = '#9e7744'; ctx.lineWidth = 3; ctx.stroke();
    // Bamboo weave lines inside tray
    ctx.strokeStyle = 'rgba(22, 14, 6, 0.36)'; ctx.lineWidth = 1;
    for (var bx = -82; bx <= 82; bx += 12) { ctx.beginPath(); ctx.moveTo(bx, -14); ctx.lineTo(bx, 24); ctx.stroke(); }

    // 4 Folded Banana-Leaf Nasi Kucing Cones (with specular leaf highlight & toothpick pin!)
    for (var nk = 0; nk < 4; nk++) {
      var nx = -60 + nk * 38;
      var leafG = ctx.createLinearGradient(nx - 16, -42, nx + 16, 0);
      leafG.addColorStop(0, '#4f7a38');
      leafG.addColorStop(0.5, '#2f5222');
      leafG.addColorStop(1, '#193012');
      ctx.fillStyle = leafG;
      ctx.beginPath();
      ctx.moveTo(nx - 18, 2);
      ctx.lineTo(nx - 11, -36);
      ctx.lineTo(nx + 4, -42);
      ctx.lineTo(nx + 18, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(170, 212, 118, 0.28)'; ctx.lineWidth = 1.2; ctx.stroke();
      // Bamboo pin (lidi)
      ctx.strokeStyle = '#d4b478'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(nx - 4, -46); ctx.lineTo(nx + 4, -30); ctx.stroke();
    }

    // Glazed Sate Usus / Telur Puyuh Skewers arranged in front row
    for (var sk = 0; sk < 4; sk++) {
      var sx = -58 + sk * 36;
      ctx.strokeStyle = '#caa86e'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(sx - 18, 16); ctx.lineTo(sx + 18, 4); ctx.stroke();
      for (var p = 0; p < 3; p++) {
        var px = sx - 8 + p * 8;
        var py = 13 - p * 2.6;
        ctx.fillStyle = sk % 2 === 0 ? '#782c16' : '#8e441c';
        ctx.beginPath(); ctx.ellipse(px, py, 5.2, 3.6, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 214, 152, 0.45)';
        ctx.beginPath(); ctx.arc(px - 1.5, py - 1.2, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // ---------------- PROP 3: GLASS KERUPUK TOPLES & CLICKABLE GARAM KROSOK SAUCER ----------------
    var jx = w * (w < 560 ? 0.79 : 0.80) + panX * 0.3;
    var jy = counterY + 22 * propScale;
    ctx.save();
    ctx.translate(jx, jy);
    ctx.scale(propScale, propScale);

    // Shadow under jar & saucer
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath(); ctx.ellipse(-10, 14, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(54, 18, 32, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Crinkled Kerupuk inside glass jar
    for (var kr = 0; kr < 4; kr++) {
      ctx.fillStyle = kr % 2 === 0 ? '#cbb68c' : '#b29b72';
      ctx.beginPath();
      ctx.ellipse(-10 + (kr % 2 ? 4 : -4), -6 - kr * 16, 17, 9, (kr % 2 ? 0.2 : -0.2), 0, Math.PI * 2);
      ctx.fill();
    }
    // Clear glass jar body + Fresnel specular highlights
    var glassG = ctx.createLinearGradient(-36, 0, 16, 0);
    glassG.addColorStop(0, 'rgba(220, 236, 240, 0.28)');
    glassG.addColorStop(0.25, 'rgba(255, 255, 255, 0.06)');
    glassG.addColorStop(0.82, 'rgba(255, 255, 255, 0.05)');
    glassG.addColorStop(1, 'rgba(220, 236, 240, 0.24)');
    ctx.fillStyle = glassG;
    ctx.beginPath(); ctx.roundRect(-36, -72, 52, 86, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(224, 236, 238, 0.36)'; ctx.lineWidth = 1.5; ctx.stroke();
    // Glass glint streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(-30, -64, 4, 68);
    // Tarnished red tin screw lid
    var lidG = ctx.createLinearGradient(-38, -86, 18, -70);
    lidG.addColorStop(0, '#96221c'); lidG.addColorStop(0.5, '#681612'); lidG.addColorStop(1, '#320908');
    ctx.fillStyle = lidG;
    ctx.beginPath(); ctx.roundRect(-39, -86, 58, 16, 4); ctx.fill();

    // Ceramic Saucer of Coarse Salt (Garam Krosok) — interactive canvas hotspot!
    var saucerG = ctx.createLinearGradient(24, 10, 84, 24);
    saucerG.addColorStop(0, '#dcd6ca'); saucerG.addColorStop(1, '#7a746a');
    ctx.fillStyle = saucerG;
    ctx.beginPath(); ctx.ellipse(54, 16, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
    if ((state.saltLeft || 0) > 0) {
      ctx.fillStyle = '#f2f0e8';
      ctx.beginPath(); ctx.moveTo(34, 15); ctx.quadraticCurveTo(54, -4, 74, 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (var sc = 0; sc < 8; sc++) {
        ctx.fillRect(42 + sc * 3.4, 8 + (sc % 3) * 2.5, 2, 2);
      }
    }
    ctx.restore();

    // Register clickable canvas hotspots when waiting on a customer
    if (state.phase === 'playing' && state.flow === 'waiting') {
      hotspots.push({ x: jx + 14 * propScale, y: jy - 18 * propScale, w: 78 * propScale, h: 52 * propScale, btnId: 'btn-salt', label: 'GARAM' });
      hotspots.push({ x: w * 0.36, y: counterY + 24, w: w * 0.28, h: h * 0.16, btnId: 'btn-check-feet', label: 'KOLONG' });
      if (state.current) {
        hotspots.push({ x: w * 0.52, y: counterY - 56, w: 96, h: 72, btnId: 'btn-check-money', label: 'BAYAR' });
      }
    }

    // ---------------- HANGING CRINKLED BLUE TERPAL + SWINGING 5W BULB ----------------
    var tarpH = Math.max(48, h * 0.095);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, tarpH);
    var scallops = Math.max(8, Math.round(w / 120));
    for (var s = scallops; s >= 0; s--) {
      var x1 = (s / scallops) * w;
      var x0 = ((s - 1) / scallops) * w;
      var sag = 10 + Math.sin(t * 2.1 + s * 1.3) * 2.5;
      ctx.quadraticCurveTo((x0 + x1) * 0.5, tarpH + sag, x0, tarpH);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(tarpTex, 0, 0, w, tarpH + 20);
    ctx.restore();

    // Tarp bottom edge wet rim sheen
    ctx.strokeStyle = 'rgba(134, 198, 240, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var s2 = 0; s2 < scallops; s2++) {
      var xa = (s2 / scallops) * w;
      var xb = ((s2 + 1) / scallops) * w;
      var sag2 = 10 + Math.sin(t * 2.1 + (s2 + 1) * 1.3) * 2.5;
      if (s2 === 0) ctx.moveTo(xa, tarpH);
      ctx.quadraticCurveTo((xa + xb) * 0.5, tarpH + sag2, xb, tarpH);
    }
    ctx.stroke();

    // Swinging 5W Warm Tungsten Bulb + Cord + Flitting Night Moths (Laron)
    ctx.strokeStyle = '#141210'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(bulbX, bulbY - 10); ctx.stroke();

    // Soft volumetric amber glow cone (no sharp edge!)
    var bulbGlow = ctx.createRadialGradient(bulbX, bulbY, 4, bulbX, bulbY + 24, h * 0.44);
    bulbGlow.addColorStop(0, 'rgba(255, 244, 210, ' + (0.92 * flicker) + ')');
    bulbGlow.addColorStop(0.14, 'rgba(255, 192, 92, ' + (0.42 * flicker) + ')');
    bulbGlow.addColorStop(0.45, 'rgba(218, 132, 42, ' + (0.12 * flicker) + ')');
    bulbGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bulbGlow;
    ctx.fillRect(0, 0, w, h);

    // Bulb socket & glowing glass pear
    ctx.fillStyle = '#181614';
    ctx.fillRect(bulbX - 6, bulbY - 14, 12, 9);
    ctx.fillStyle = '#fff7de';
    ctx.beginPath(); ctx.arc(bulbX, bulbY, 7.5, 0, Math.PI * 2); ctx.fill();

    // Laron moths orbiting the bulb
    for (var lm = 0; lm < 6; lm++) {
      var ma = t * (3.2 + lm * 0.4) + lm * 1.3;
      var mr = 18 + (lm % 3) * 16 + Math.sin(t * 2 + lm) * 8;
      var mx = bulbX + Math.cos(ma) * mr * 1.3;
      var my = bulbY + Math.sin(ma * 1.4) * mr * 0.65;
      ctx.fillStyle = 'rgba(255, 232, 186, 0.72)';
      ctx.beginPath(); ctx.ellipse(mx, my, 2.2, 1.1, ma, 0, Math.PI * 2); ctx.fill();
    }
  }

  // --------------------------------------------------------------------------
  // SPECIAL INSPECTION VIEWS: KOLONG (FEET) & BAYAR (MONEY) + TARP + SCARE
  // --------------------------------------------------------------------------
  function drawFeetView(ctx, w, h, state, t, panX) {
    ctx.fillStyle = '#040505';
    ctx.fillRect(0, 0, w, h);

    // Wet muddy roadside ground illuminated by trembling flashlight beam
    var fx = w * 0.5 + panX * 0.8 + Math.sin(t * 3.1) * 10;
    var fy = h * 0.56 + Math.cos(t * 2.4) * 6;
    var gnd = ctx.createRadialGradient(fx, fy, 12, fx, fy, Math.min(w, h) * 0.44);
    gnd.addColorStop(0, '#3a3428');
    gnd.addColorStop(0.5, '#191814');
    gnd.addColorStop(1, '#040505');
    ctx.fillStyle = gnd;
    ctx.fillRect(0, 0, w, h);

    // Gerobak undercarriage wooden beam framing the top
    ctx.drawImage(woodTex, 0, 0, w, h * 0.16);
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, h * 0.15, w, 14);

    var cust = state.current;
    if (!cust) return;
    var ft = cust.feetType || 'sneakers';
    var sc = clamp(Math.min(w / 960, h / 640), 0.75, 1.3);
    var cx = w * 0.5 + panX * 0.55;
    var floorY = h * 0.67;

    ctx.save();
    ctx.translate(cx, floorY);
    ctx.scale(sc, sc);

    var floating = (ft === 'floating' || ft === 'shroud');
    if (ft === 'shroud') {
      // Terrifying muddy tied white kain kafan (pocong lower knot) hovering above wet earth!
      var liftS = -36 + Math.sin(t * 3.4) * 8;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.ellipse(0, 14, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
      var sg = ctx.createLinearGradient(-46, -240, 46, 0);
      sg.addColorStop(0, '#969386'); sg.addColorStop(0.55, '#686458'); sg.addColorStop(1, '#3d372c');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-48, -240); ctx.lineTo(-28, -56 + liftS); ctx.lineTo(-42, -16 + liftS);
      ctx.lineTo(0, -28 + liftS); ctx.lineTo(42, -16 + liftS); ctx.lineTo(28, -56 + liftS); ctx.lineTo(48, -240);
      ctx.closePath(); ctx.fill();
      // Tight dead-knot rope (tali pocong)
      ctx.strokeStyle = '#3a2d20'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-29, -56 + liftS); ctx.lineTo(29, -56 + liftS); ctx.stroke();
    } else {
      var liftY = floating ? (-44 + Math.sin(t * 3.8) * 9) : 0;
      ctx.fillStyle = floating ? 'rgba(0,0,0,0.20)' : 'rgba(0,0,0,0.78)';
      ctx.beginPath(); ctx.ellipse(0, 14, floating ? 54 : 92, 16, 0, 0, Math.PI * 2); ctx.fill();

      var skin = (ft === 'floating' || ft === 'reversed') ? '#9ba89f' : (cust.skin || '#9c7254');
      for (var side = -1; side <= 1; side += 2) {
        var lx = side * 38;
        ctx.fillStyle = '#15191d';
        ctx.fillRect(lx - 20, -230 + liftY, 40, 152);
        ctx.fillStyle = skin;
        ctx.fillRect(lx - 13, -84 + liftY, 26, 62);

        if (ft === 'reversed') {
          // Backwards heels facing forward — deeply unsettling!
          ctx.fillStyle = skin;
          ctx.beginPath(); ctx.ellipse(lx, -14 + liftY, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#241c1a';
          ctx.beginPath(); ctx.roundRect(lx - 15, -32 + liftY, 30, 12, 4); ctx.fill();
        } else if (ft === 'floating') {
          // Pale muddy bare corpse feet dangling 15cm above wet asphalt
          ctx.fillStyle = skin;
          ctx.beginPath(); ctx.ellipse(lx, -6 + liftY, 21, 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(44, 34, 24, 0.72)';
          ctx.beginPath(); ctx.ellipse(lx, -2 + liftY, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          // Authentic grounded human footwear
          var shoeCol = ft === 'sandals_blue' ? '#1f4f82' : ft === 'sandals_red' ? '#7a2224'
                      : ft === 'sandals_brown' ? '#543822' : ft === 'flats' ? '#b8b4aa'
                      : ft === 'boots' ? '#18181a' : '#2d343c';
          ctx.fillStyle = shoeCol;
          ctx.beginPath(); ctx.ellipse(lx, -6 + liftY, 25, 13, 0, 0, Math.PI * 2); ctx.fill();
          if (ft === 'sneakers') {
            ctx.fillStyle = '#d4d0c8';
            ctx.fillRect(lx - 23, 2 + liftY, 46, 5);
          } else if (ft.indexOf('sandals_') === 0) {
            ctx.strokeStyle = shoeCol; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(lx - 14, -8 + liftY); ctx.lineTo(lx, -18 + liftY); ctx.lineTo(lx + 14, -8 + liftY); ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }

  function drawMoneyView(ctx, w, h, state, t, panX) {
    ctx.drawImage(woodTex, 0, 0, w, h);
    var lamp = ctx.createRadialGradient(w * 0.5, h * 0.44, 18, w * 0.5, h * 0.44, Math.min(w, h) * 0.48);
    lamp.addColorStop(0, 'rgba(255, 210, 128, 0.34)');
    lamp.addColorStop(0.6, 'rgba(10, 8, 6, 0.55)');
    lamp.addColorStop(1, 'rgba(2, 2, 3, 0.92)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);

    var cust = state.current;
    if (!cust) return;
    var mt = cust.moneyType || 'rp10k';
    var cx = w * 0.5 + panX * 0.4;
    var cy = h * 0.46;
    var sc = clamp(Math.min(w / 900, h / 600), 0.78, 1.32);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.rotate(Math.sin(t * 1.4) * 0.025);

    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath(); ctx.roundRect(-146, -68, 304, 148, 8); ctx.fill();

    if (mt === 'leaf') {
      // Dried graveyard teak leaf + pale withered jasmine petals!
      var lg = ctx.createLinearGradient(-130, -50, 130, 50);
      lg.addColorStop(0, '#624d26'); lg.addColorStop(0.5, '#3e3217'); lg.addColorStop(1, '#241c0d');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-144, 8); ctx.quadraticCurveTo(0, -88, 148, -6); ctx.quadraticCurveTo(0, 86, -144, 8);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(196, 166, 98, 0.4)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-138, 6); ctx.lineTo(142, -4); ctx.stroke();
      // Pale jasmine flower petals
      ctx.fillStyle = 'rgba(232, 232, 218, 0.85)';
      ctx.beginPath(); ctx.ellipse(46, 26, 12, 7, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(62, 18, 10, 6, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (mt === 'newspaper') {
      // Torn yellowed 1984 Indonesian obituary clipping!
      var ng = ctx.createLinearGradient(-145, -72, 145, 72);
      ng.addColorStop(0, '#c8b892'); ng.addColorStop(1, '#8c7a56');
      ctx.fillStyle = ng;
      ctx.beginPath(); ctx.roundRect(-148, -72, 296, 144, 4); ctx.fill();
      ctx.strokeStyle = '#241e18'; ctx.lineWidth = 3; ctx.strokeRect(-134, -58, 268, 116);
      ctx.fillStyle = '#1c1814';
      ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('BERITA DUKA • 1984', 0, -24);
      ctx.font = '12px monospace';
      ctx.fillText('TELAH MENINGGAL DUNIA', 0, 4);
      ctx.fillText('DI JALUR PEMAKAMAN...', 0, 26);
    } else {
      // Authentic Indonesian Rupiah Banknote (rp5k brown, rp10k purple, rp20k green, or muddy grave_money)
      var bg = ctx.createLinearGradient(-145, -72, 145, 72);
      var denom = 'Rp 10.000';
      if (mt === 'rp5k') { denom = 'Rp 5.000'; bg.addColorStop(0, '#a68256'); bg.addColorStop(1, '#684e30'); }
      else if (mt === 'rp20k') { denom = 'Rp 20.000'; bg.addColorStop(0, '#4f8564'); bg.addColorStop(1, '#2b523b'); }
      else if (mt === 'grave_money') { denom = 'Rp 10.000'; bg.addColorStop(0, '#858478'); bg.addColorStop(1, '#4c493e'); }
      else { denom = 'Rp 10.000'; bg.addColorStop(0, '#826486'); bg.addColorStop(1, '#4d3852'); }

      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.roundRect(-148, -72, 296, 144, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(244, 236, 214, 0.48)'; ctx.lineWidth = 2;
      ctx.strokeRect(-136, -60, 272, 120);

      ctx.fillStyle = 'rgba(24, 20, 18, 0.78)';
      ctx.font = 'bold 28px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(denom, -118, -14);
      ctx.font = '13px monospace';
      ctx.fillText('BANK INDONESIA', -118, 18);
      ctx.fillStyle = 'rgba(26, 24, 22, 0.38)';
      ctx.beginPath(); ctx.ellipse(76, 0, 34, 44, 0, 0, Math.PI * 2); ctx.fill();

      if (mt === 'grave_money') {
        // Wet red-brown cemetery clay mud smeared across torn banknote!
        ctx.fillStyle = 'rgba(72, 34, 18, 0.76)';
        ctx.beginPath(); ctx.ellipse(28, 16, 56, 32, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(34, 18, 10, 0.65)';
        ctx.beginPath(); ctx.ellipse(-54, -22, 36, 22, -0.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawRain(ctx, w, h, t) {
    ctx.strokeStyle = 'rgba(186, 212, 224, 0.22)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (var i = 0; i < 65; i++) {
      var rx = ((i * 157 + t * 140) % (w + 80)) - 40;
      var ry = ((i * 97 + t * (480 + (i % 4) * 90)) % (h * 0.72));
      var len = 14 + (i % 5) * 5;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.22, ry + len);
    }
    ctx.stroke();
  }

  function drawHotspotPills(ctx) {
    if (!hoverSpot) return;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 10, 8, 0.84)';
    ctx.strokeStyle = 'rgba(242, 192, 106, 0.78)';
    ctx.lineWidth = 1.4;
    var pw = 82, ph = 24;
    var px = hoverSpot.x + hoverSpot.w * 0.5 - pw * 0.5;
    var py = hoverSpot.y - 26;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe5b0';
    ctx.font = 'bold 10.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(hoverSpot.label, px + pw * 0.5, py + 15.5);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // MAIN RENDER ENTRYPOINT (Hooked from game.js render())
  // --------------------------------------------------------------------------
  function render(state) {
    if (!init()) return false;
    var info = stage.resize();
    var ctx = stage.get2D();
    var w = info.cssW || 1280;
    var h = info.cssH || 720;
    var dpr = info.dpr || 1;
    var t = state.time || 0;
    var panX = -(state.lookX || 0) * Math.min(54, w * 0.06);
    var dawn = clamp(state.dawnAmt || 0, 0, 1);
    var sanity01 = clamp((state.sanity != null ? state.sanity : 100) / 100, 0, 1);
    var fear = clamp(Math.max(state.tension || 0, (1 - sanity01) * 0.85), 0, 1);
    var bulbBase = state.bulbIntensity != null ? state.bulbIntensity : 1;
    var flicker = clamp(bulbBase * (0.94 + Math.sin(t * 7.5) * 0.04) * (1 - (state.darkBlind || 0) * 0.85), 0.06, 1.25);

    var bulbX = w * 0.5 + Math.sin(t * 1.45) * 14 + panX * 0.25;
    var bulbY = Math.max(66, h * 0.145);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (state.camMode === 'feet') {
      drawFeetView(ctx, w, h, state, t, panX);
    } else if (state.camMode === 'money') {
      drawMoneyView(ctx, w, h, state, t, panX);
    } else {
      drawSkyAndGraveyard(ctx, w, h, t, panX, dawn, flicker);
      // Peripheral cemetery shadow fake-out!
      if ((state.periphVis || 0) > 0.04) {
        ctx.save();
        ctx.globalAlpha = clamp(state.periphVis * 0.62, 0, 0.65);
        var px = w * (state.periphSide < 0 ? 0.14 : 0.86) + panX * 0.4;
        ctx.fillStyle = '#050708';
        ctx.beginPath(); ctx.ellipse(px, h * 0.44, 24, 34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(px - 32, h * 0.48, 64, h * 0.22);
        ctx.restore();
      }
      drawCustomer(ctx, w, h, state, t, panX, bulbX, bulbY, flicker);
      drawRain(ctx, w, h, t);
      drawCartAndProps(ctx, w, h, state, t, panX, bulbX, bulbY, flicker);
      drawHotspotPills(ctx);
    }

    // Blue Tarp Curtain Pull-Down when holding TERPAL (Banish)
    var tarpAmt = Math.max(state.tarpDrop || 0, state.tarpHoldProg || 0);
    if (tarpAmt > 0.02) {
      var dropH = clamp(tarpAmt, 0, 1) * h * 1.04;
      ctx.drawImage(tarpTex, 0, 0, w, dropH);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(0, dropH - 6, w, 12);
    }

    // Lunging Jumpscare Overlay
    if (state.flow === 'scare' || (state.scareProg || 0) > 0.02) {
      var sp = clamp(state.scareProg || 0.5, 0, 1);
      ctx.fillStyle = 'rgba(10, 2, 3, ' + (0.72 + sp * 0.22) + ')';
      ctx.fillRect(0, 0, w, h);
      var jx = w * 0.5 + (Math.random() - 0.5) * 32;
      var jy = h * 0.44 + (Math.random() - 0.5) * 26;
      var js = 0.85 + sp * 0.45;
      ctx.save(); ctx.translate(jx, jy); ctx.scale(js, js);
      ctx.fillStyle = '#c8d2cc';
      ctx.beginPath(); ctx.ellipse(0, 0, 118, 152, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#060406';
      ctx.beginPath();
      ctx.ellipse(-44, -24, 28, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(44, -24, 28, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(0, 54, 42, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff0ea';
      ctx.beginPath(); ctx.arc(-44, -24, 5, 0, Math.PI * 2); ctx.arc(44, -24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    stage.present({
      time: t,
      dread: fear,
      dawn: dawn,
      lightX: bulbX / w,
      lightY: bulbY / h,
      lightRadius: 0.78,
      lightPower: state.camMode === 'normal' ? (1.05 * flicker) : 0.72,
      lightColor: [1.08, 0.86, 0.56],
      ambient: 0.42,
      grain: 0.036,
      vignette: 0.56 + fear * 0.20,
      chroma: fear * 0.0045,
      flash: state.flashBoost || 0,
      bloom: 0.68
    });
    return true;
  }

  global.AngkringanHD = { render: render };
})(window);
