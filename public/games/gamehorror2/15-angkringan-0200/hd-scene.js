/* ============================================================================
   15-angkringan-0200/hd-scene.js — Cinematic Painterly HD 2.5D Horror Renderer
   Upgraded visual pass:
   - Rich volumetric god-rays from swinging 5W tungsten bulb through misty rain
   - Authentic Javanese Angkringan props: hanging sachet kopi/jahe rencengan,
     soot-blackened dented kettle over blazing cracked clay anglo, organic heap
     of banana-leaf nasi kucing & charred sate/telur puyuh on woven bamboo tampah,
     chipped blirik enamel mugs & kecap bottle, realistic ruffled kerupuk inside
     refractive glass toples, coarse sea-salt mound in cracked ceramic saucer
   - Haunted graveyard gapura gate, weathered mossy Javanese batu nisan, gnarled
     kamboja trees with drifting petals, wet shimmering alley puddle reflections
   - Sculpted Chiaroscuro portraits & authentic KOLONG/BAYAR inspection scenes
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
  function seeded(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // --------------------------------------------------------------------------
  // BAKED PAINTERLY MATERIAL TEXTURES
  // --------------------------------------------------------------------------
  function bakeWoodCounterTexture() {
    var rand = seeded(1515);
    var c = document.createElement('canvas'); c.width = 640; c.height = 280;
    var g = c.getContext('2d');
    var base = g.createLinearGradient(0, 0, 0, 280);
    base.addColorStop(0, '#3e2514');
    base.addColorStop(0.18, '#2b180c');
    base.addColorStop(0.58, '#1a0f07');
    base.addColorStop(1, '#0c0603');
    g.fillStyle = base; g.fillRect(0, 0, 640, 280);

    for (var i = 0; i < 650; i++) {
      var y = rand() * 280;
      var a = 0.06 + rand() * 0.14;
      g.strokeStyle = i % 3 === 0 ? 'rgba(116, 72, 38, ' + a + ')' : 'rgba(6, 3, 1, ' + (a + 0.12) + ')';
      g.lineWidth = 0.8 + rand() * 2.2;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(210, y + (rand() - 0.5) * 9, 430, y + (rand() - 0.5) * 9, 640, y + (rand() - 0.5) * 5);
      g.stroke();
    }
    // Wood knots & damp coffee rings
    for (var k = 0; k < 5; k++) {
      var kx = 60 + rand() * 520, ky = 24 + rand() * 210;
      g.strokeStyle = 'rgba(12, 6, 3, 0.55)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(kx, ky, 16 + rand() * 14, 5 + rand() * 5, (rand() - 0.5) * 0.2, 0, Math.PI * 2); g.stroke();
    }
    var seams = [48, 106, 168, 224];
    for (var s = 0; s < seams.length; s++) {
      g.fillStyle = 'rgba(4, 2, 1, 0.78)'; g.fillRect(0, seams[s], 640, 2.5);
      g.fillStyle = 'rgba(154, 102, 56, 0.15)'; g.fillRect(0, seams[s] + 2.5, 640, 1.5);
    }
    return c;
  }

  function bakeTarpTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, '#091b2c'); bg.addColorStop(0.55, '#133a5a'); bg.addColorStop(1, '#071726');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = 'rgba(136, 196, 236, 0.09)'; g.lineWidth = 1;
    for (var x = 0; x < 256; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    for (var y = 0; y < 128; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (var f = 0; f < 9; f++) {
      var fx = f * 32;
      var fg = g.createLinearGradient(fx, 0, fx + 26, 128);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(0.5, f % 2 === 0 ? 'rgba(176, 222, 252, 0.14)' : 'rgba(2, 8, 16, 0.38)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fg; g.fillRect(fx, 0, 28, 128);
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
      var x = e.clientX - rect.left, y = e.clientY - rect.top;
      hoverSpot = null;
      for (var i = 0; i < hotspots.length; i++) {
        var h = hotspots[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { hoverSpot = h; break; }
      }
      canvas.style.cursor = hoverSpot ? 'pointer' : '';
    });
    canvas.addEventListener('click', function () {
      if (!hoverSpot) return;
      var btn = document.getElementById(hoverSpot.btnId);
      if (btn && !btn.disabled && !btn.hidden) btn.click();
    });
  }

  // --------------------------------------------------------------------------
  // LAYER 1: HAUNTED CEMETERY GAPURA, KAMBOJA TREES, WET ALLEY & MIST
  // --------------------------------------------------------------------------
  function drawSkyAndGraveyard(ctx, w, h, t, panX, dawn, flicker) {
    var horizY = h * 0.625;

    // Deep stormy midnight-to-subuh sky
    var sky = ctx.createLinearGradient(0, 0, 0, horizY);
    sky.addColorStop(0, dawn > 0.15 ? '#161d2e' : '#020508');
    sky.addColorStop(0.52, dawn > 0.15 ? '#293242' : '#081015');
    sky.addColorStop(1, dawn > 0.15 ? '#665048' : '#111d1f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Drifting rainstorm clouds + faint cold moonlit opening
    var moonX = w * 0.20 + panX * 0.10, moonY = h * 0.18;
    var mg = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, h * 0.34);
    mg.addColorStop(0, 'rgba(176, 206, 220, 0.16)');
    mg.addColorStop(0.45, 'rgba(84, 118, 134, 0.06)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg; ctx.fillRect(0, 0, w, horizY);

    // Distant silhouette ridge & weathered Javanese Cemetery Gapura (brick gate) on left!
    ctx.save();
    ctx.translate(panX * 0.22, 0);
    var gapX = w * 0.28, gapY = horizY;
    ctx.fillStyle = '#090e0e';
    ctx.fillRect(gapX - 48, gapY - h * 0.23, 18, h * 0.23);
    ctx.fillRect(gapX + 30, gapY - h * 0.23, 18, h * 0.23);
    ctx.beginPath();
    ctx.moveTo(gapX - 58, gapY - h * 0.23); ctx.lineTo(gapX, gapY - h * 0.30); ctx.lineTo(gapX + 58, gapY - h * 0.23);
    ctx.closePath(); ctx.fill();
    // Tiny weathered iron cross/arch atop gapura
    ctx.strokeStyle = 'rgba(130, 158, 152, 0.18)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(gapX - 46, gapY - h * 0.22, 14, h * 0.21);
    ctx.strokeRect(gapX + 32, gapY - h * 0.22, 14, h * 0.21);

    // Gnarled overhanging Pohon Kamboja (Frangipani) framing cemetery
    var treePositions = [0.06, 0.20, 0.80, 0.94];
    for (var ti = 0; ti < treePositions.length; ti++) {
      var tx = w * treePositions[ti];
      var sway = Math.sin(t * 0.65 + ti * 1.9) * 3.2;
      ctx.strokeStyle = '#060a09'; ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(11, w * 0.015);
      ctx.beginPath(); ctx.moveTo(tx, horizY + 8); ctx.quadraticCurveTo(tx - 16, horizY - h * 0.19, tx + sway - 8, horizY - h * 0.36); ctx.stroke();

      ctx.lineWidth = Math.max(5, w * 0.007);
      var forks = [[-76, -0.47], [68, -0.45], [-34, -0.54], [32, -0.51], [-92, -0.37]];
      for (var fk = 0; fk < forks.length; fk++) {
        ctx.beginPath();
        ctx.moveTo(tx + sway - 8, horizY - h * 0.33);
        ctx.quadraticCurveTo(tx + forks[fk][0] * 0.5, horizY + h * (forks[fk][1] + 0.08), tx + forks[fk][0] + sway, horizY + h * forks[fk][1]);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(6, 12, 10, 0.92)';
      for (var lf = 0; lf < 9; lf++) {
        var lx = tx + sway + (lf - 4) * 24, ly = horizY - h * 0.45 + Math.sin(lf * 1.6) * 24;
        ctx.beginPath(); ctx.ellipse(lx, ly, 44 + (lf % 3) * 14, 18 + (lf % 2) * 8, (lf - 4) * 0.12, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle falling ghostly white kamboja petals
      ctx.fillStyle = 'rgba(224, 232, 214, 0.26)';
      for (var fl = 0; fl < 7; fl++) {
        ctx.beginPath(); ctx.arc(tx + sway + (fl - 3) * 23, horizY - h * 0.43 + ((fl * 17) % 26) - 10, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Sagging kampung power wires & Flickering Sodium Streetlamp with Volumetric Rain Halo
    var lampX = w * 0.74, lampY = h * 0.24;
    ctx.strokeStyle = 'rgba(18, 25, 28, 0.8)'; ctx.lineWidth = 1.4;
    for (var wi = 0; wi < 3; wi++) {
      ctx.beginPath(); ctx.moveTo(-40, lampY - 24 + wi * 15);
      ctx.quadraticCurveTo(w * 0.48, lampY + 22 + wi * 18, w + 40, lampY - 20 + wi * 14); ctx.stroke();
    }
    ctx.strokeStyle = '#141b1c'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(lampX, horizY + 8); ctx.lineTo(lampX, lampY); ctx.quadraticCurveTo(lampX, lampY - 12, lampX - 24, lampY - 6); ctx.stroke();

    var lFlicker = 0.80 + Math.sin(t * 2.8) * 0.08 + (Math.sin(t * 29) > 0.92 ? -0.35 : 0);
    // Feathered soft atmospheric mist halo (ZERO sharp polygon edges!)
    ctx.save();
    ctx.translate(lampX - 22, lampY + 75);
    ctx.scale(0.65, 1.45);
    var lSoft = ctx.createRadialGradient(0, -30, 4, 0, 10, h * 0.26);
    lSoft.addColorStop(0, 'rgba(255, 214, 126, ' + (0.30 * lFlicker) + ')');
    lSoft.addColorStop(0.45, 'rgba(232, 168, 72, ' + (0.10 * lFlicker) + ')');
    lSoft.addColorStop(1, 'rgba(224, 152, 58, 0)');
    ctx.fillStyle = lSoft;
    ctx.beginPath(); ctx.arc(0, 0, h * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    var lampHalo = ctx.createRadialGradient(lampX - 22, lampY - 4, 2, lampX - 22, lampY + 16, h * 0.24);
    lampHalo.addColorStop(0, 'rgba(255, 224, 146, ' + (0.82 * lFlicker) + ')');
    lampHalo.addColorStop(0.26, 'rgba(232, 168, 72, ' + (0.22 * lFlicker) + ')');
    lampHalo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lampHalo; ctx.fillRect(lampX - h * 0.3, lampY - h * 0.14, h * 0.56, h * 0.56);
    ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.ellipse(lampX - 22, lampY - 4, 5.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Rolling Blue-Slate Cemetery Mist
    for (var mi = 0; mi < 4; mi++) {
      var mx = ((mi * 380 + t * (13 + mi * 4)) % (w + 480)) - 240 + panX * 0.3;
      var mistG = ctx.createRadialGradient(mx, horizY - 12, 10, mx, horizY - 12, w * 0.34);
      mistG.addColorStop(0, 'rgba(136, 170, 166, 0.16)');
      mistG.addColorStop(0.6, 'rgba(84, 118, 116, 0.05)');
      mistG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mistG; ctx.fillRect(0, horizY - h * 0.26, w, h * 0.34);
    }

    // Crooked Mossy Batu Nisan + Rusted Cemetery Wrought-Iron Fence + Wet Reflective Alley
    ctx.save();
    ctx.translate(panX * 0.38, 0);
    var nisanSpecs = [
      [0.08, 0.92, -0.05], [0.16, 0.72, 0.04], [0.35, 0.88, 0.06], [0.44, 0.74, -0.05],
      [0.57, 0.82, -0.04], [0.66, 1.04, 0.03], [0.80, 0.90, -0.06], [0.90, 0.95, 0.04]
    ];
    for (var gi = 0; gi < nisanSpecs.length; gi++) {
      var gx = w * nisanSpecs[gi][0], gs = nisanSpecs[gi][1], gTilt = nisanSpecs[gi][2];
      ctx.save(); ctx.translate(gx, horizY + 2); ctx.rotate(gTilt);
      var ng = ctx.createLinearGradient(-12 * gs, -58 * gs, 12 * gs, 0);
      ng.addColorStop(0, '#222c2a'); ng.addColorStop(1, '#0b100f');
      ctx.fillStyle = ng;
      ctx.beginPath(); ctx.moveTo(-11 * gs, 0); ctx.lineTo(-9 * gs, -42 * gs); ctx.quadraticCurveTo(0, -60 * gs, 9 * gs, -42 * gs); ctx.lineTo(11 * gs, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(156, 186, 178, 0.16)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }

    // Wet dark alley asphalt catching shimmering sodium & 5W bulb reflections!
    var roadG = ctx.createLinearGradient(0, horizY, 0, h * 0.68);
    roadG.addColorStop(0, '#0a1012'); roadG.addColorStop(0.5, '#161e20'); roadG.addColorStop(1, '#080b0c');
    ctx.fillStyle = roadG; ctx.fillRect(-60, horizY, w + 120, h * 0.09);
    // Wet puddle reflection streak under streetlamp
    var refG = ctx.createRadialGradient(w * 0.73, horizY + 14, 4, w * 0.73, horizY + 14, 78);
    refG.addColorStop(0, 'rgba(255, 198, 96, ' + (0.28 * lFlicker) + ')'); refG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = refG; ctx.fillRect(w * 0.62, horizY, 220, 32);

    // Wrought-iron spiked fence
    var fenceTop = horizY - h * 0.165;
    ctx.fillStyle = '#090c0c';
    ctx.fillRect(-60, horizY - 5, w + 120, 7);
    ctx.fillRect(-60, fenceTop + 14, w + 120, 3.5);
    var spacing = Math.max(22, Math.round(w / 46));
    for (var fx = -60; fx <= w + 60; fx += spacing) {
      ctx.fillStyle = '#0a0e0f'; ctx.fillRect(fx - 1.5, fenceTop, 3, horizY - fenceTop);
      ctx.beginPath(); ctx.moveTo(fx, fenceTop - 8); ctx.lineTo(fx - 4, fenceTop + 2); ctx.lineTo(fx + 4, fenceTop + 2); ctx.closePath(); ctx.fill();
      var distC = Math.abs(fx - w * 0.5) / (w * 0.42);
      if (distC < 1) {
        ctx.fillStyle = 'rgba(232, 174, 88, ' + ((1 - distC) * 0.2 * flicker) + ')';
        ctx.fillRect(fx - 0.5, fenceTop + 4, 1.2, horizY - fenceTop - 10);
      }
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // LAYER 2: SCULPTED CHIAROSCURO GUEST / GHOST PORTRAIT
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
    var scale = clamp(Math.min(w / 900, h / 600) * (0.94 + prog * 0.16), 0.72, 1.38);
    var sway = Math.sin(t * (isGhost ? 2.8 : 1.7)) * (isGhost ? 3.5 : 1.8);
    var bob = Math.sin(t * (isGhost ? 4.4 : 2.3)) * 2.6;
    var cx = w * 0.5 + panX * 0.6 + sway;
    var cy = counterY + 14 + (1 - prog) * 38 + bob;

    ctx.save();
    ctx.globalAlpha = clamp(prog * 1.15, 0, 1);
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    if (revealed) {
      var aura = ctx.createRadialGradient(0, -140, 16, 0, -140, 178);
      aura.addColorStop(0, 'rgba(130, 18, 24, 0.45)'); aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura; ctx.fillRect(-178, -318, 356, 356);
    }

    var coatBase = cust.coat || (isGhost ? '#2b302e' : '#252b30');
    var coatAccent = cust.accent || '#363b3f';
    var coatG = ctx.createLinearGradient(-88, -140, 88, 24);
    coatG.addColorStop(0, '#090c0e'); coatG.addColorStop(0.42, coatBase);
    coatG.addColorStop(0.62, revealed ? '#1d2623' : coatAccent); coatG.addColorStop(1, '#06080a');
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(-98, 22); ctx.quadraticCurveTo(-94, -108, -40, -138); ctx.lineTo(40, -138); ctx.quadraticCurveTo(94, -108, 98, 22);
    ctx.closePath(); ctx.fill();

    // Warm overhead rain-wet shoulder rim highlight
    ctx.strokeStyle = 'rgba(255, 202, 118, ' + (0.38 * flicker) + ')'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-88, -74); ctx.quadraticCurveTo(-48, -134, 0, -138); ctx.quadraticCurveTo(48, -134, 88, -74); ctx.stroke();

    ctx.fillStyle = 'rgba(6, 7, 9, 0.74)';
    ctx.beginPath(); ctx.moveTo(-28, -138); ctx.lineTo(0, -82); ctx.lineTo(28, -138); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 174, 0.16)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-36, -136); ctx.lineTo(-10, -76); ctx.moveTo(36, -136); ctx.lineTo(10, -76); ctx.stroke();

    var skinBase = revealed ? '#aeb8b2' : (cust.skin || '#b08667');
    var skinMid = revealed ? '#78827c' : '#7b553c';
    var skinDark = revealed ? '#3d4542' : '#3a2417';

    var neckG = ctx.createLinearGradient(0, -166, 0, -124);
    neckG.addColorStop(0, '#120b08'); neckG.addColorStop(0.55, skinDark); neckG.addColorStop(1, skinMid);
    ctx.fillStyle = neckG;
    ctx.beginPath(); ctx.moveTo(-18, -124); ctx.lineTo(-15, -164); ctx.lineTo(15, -164); ctx.lineTo(18, -124); ctx.closePath(); ctx.fill();

    ctx.fillStyle = skinDark;
    ctx.beginPath(); ctx.ellipse(-38, -194, 6.5, 13, -0.1, 0, Math.PI * 2); ctx.ellipse(38, -194, 6.5, 13, 0.1, 0, Math.PI * 2); ctx.fill();

    var faceG = ctx.createRadialGradient(-4, -222, 8, 0, -192, 68);
    faceG.addColorStop(0, skinBase); faceG.addColorStop(0.52, skinMid); faceG.addColorStop(1, skinDark);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(0, -248);
    ctx.bezierCurveTo(32, -248, 41, -226, 39, -198);
    ctx.bezierCurveTo(38, -180, 29, -162, 16, -152);
    ctx.quadraticCurveTo(0, -144, -16, -152);
    ctx.bezierCurveTo(-29, -162, -38, -180, -39, -198);
    ctx.bezierCurveTo(-41, -226, -32, -248, 0, -248);
    ctx.closePath(); ctx.fill();

    var cheekShad = ctx.createLinearGradient(0, -246, 0, -146);
    cheekShad.addColorStop(0, 'rgba(255, 214, 152, 0.18)'); cheekShad.addColorStop(0.42, 'rgba(0,0,0,0)');
    cheekShad.addColorStop(0.82, 'rgba(8, 5, 4, 0.45)'); cheekShad.addColorStop(1, 'rgba(4, 2, 2, 0.72)');
    ctx.fillStyle = cheekShad; ctx.fill();

    for (var cs = -1; cs <= 1; cs += 2) {
      var chG = ctx.createRadialGradient(cs * 24, -176, 1, cs * 24, -176, 16);
      chG.addColorStop(0, 'rgba(10, 6, 5, 0.32)'); chG.addColorStop(1, 'rgba(10, 6, 5, 0)');
      ctx.fillStyle = chG; ctx.beginPath(); ctx.arc(cs * 24, -176, 16, 0, Math.PI * 2); ctx.fill();
      var esG = ctx.createRadialGradient(cs * 16, -200, 2, cs * 16, -199, 15);
      esG.addColorStop(0, 'rgba(8, 5, 6, 0.62)'); esG.addColorStop(0.6, 'rgba(8, 5, 6, 0.28)'); esG.addColorStop(1, 'rgba(8, 5, 6, 0)');
      ctx.fillStyle = esG; ctx.beginPath(); ctx.arc(cs * 16, -199, 15, 0, Math.PI * 2); ctx.fill();
    }

    var gear = cust.headgear || 'hair';
    if (gear === 'shroud_hood') {
      ctx.fillStyle = '#9a988c';
      ctx.beginPath();
      ctx.moveTo(-48, -124); ctx.quadraticCurveTo(-52, -238, -12, -262);
      ctx.lineTo(-22, -298); ctx.lineTo(0, -284); ctx.lineTo(22, -298); ctx.lineTo(12, -262);
      ctx.quadraticCurveTo(52, -238, 48, -124); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4c463a'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-16, -260); ctx.lineTo(16, -260); ctx.moveTo(-36, -138); ctx.lineTo(36, -138); ctx.stroke();
      ctx.fillStyle = faceG; ctx.beginPath(); ctx.ellipse(0, -194, 30, 42, 0, 0, Math.PI * 2); ctx.fill();
    } else if (gear === 'peci') {
      ctx.fillStyle = '#0c0c0f'; ctx.beginPath(); ctx.roundRect(-41, -266, 82, 42, [10, 10, 2, 2]); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 204, 128, 0.2)'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (gear === 'cap') {
      var capG = ctx.createLinearGradient(-44, -258, 44, -216);
      capG.addColorStop(0, '#0c1320'); capG.addColorStop(0.5, coatBase); capG.addColorStop(1, '#080d14');
      ctx.fillStyle = capG; ctx.beginPath(); ctx.arc(0, -218, 44, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#070a10'; ctx.beginPath(); ctx.ellipse(0, -217, 50, 9, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = 'rgba(4, 6, 9, 0.52)'; ctx.fillRect(-38, -217, 76, 13);
    } else if (gear === 'hijab' || gear === 'hood') {
      ctx.fillStyle = coatBase;
      ctx.beginPath(); ctx.moveTo(-54, -122); ctx.quadraticCurveTo(-56, -246, 0, -260); ctx.quadraticCurveTo(56, -246, 54, -122); ctx.quadraticCurveTo(0, -108, -54, -122); ctx.fill();
      ctx.fillStyle = faceG; ctx.beginPath(); ctx.ellipse(0, -194, 33, 44, 0, 0, Math.PI * 2); ctx.fill();
    } else if (gear === 'helmet' || gear === 'broken_helmet') {
      ctx.fillStyle = gear === 'broken_helmet' ? '#15251a' : '#184227';
      ctx.beginPath(); ctx.arc(0, -206, 48, Math.PI * 0.90, Math.PI * 2.10); ctx.fill();
      ctx.strokeStyle = 'rgba(180, 224, 186, 0.26)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(10, 18, 22, 0.62)'; ctx.fillRect(-38, -216, 76, 22);
      if (gear === 'broken_helmet') {
        ctx.strokeStyle = 'rgba(220, 232, 238, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-18, -216); ctx.lineTo(-4, -202); ctx.lineTo(-14, -194); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#0a090c';
      ctx.beginPath();
      ctx.moveTo(-40, -206); ctx.bezierCurveTo(-44, -244, -22, -258, 0, -258); ctx.bezierCurveTo(22, -258, 44, -244, 40, -206);
      ctx.quadraticCurveTo(34, -230, 16, -234); ctx.quadraticCurveTo(0, -238, -16, -234); ctx.quadraticCurveTo(-34, -230, -40, -206); ctx.closePath(); ctx.fill();
      if (isGhost || gear === 'long_hair') {
        for (var hs = -4; hs <= 4; hs++) {
          ctx.strokeStyle = '#060608'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.moveTo(hs * 10.5, -232); ctx.quadraticCurveTo(hs * 13.5 + Math.sin(t * 2 + hs) * 4, -162, hs * 12.5, -90); ctx.stroke();
        }
      }
    }

    ctx.strokeStyle = '#120c09'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-28, -208); ctx.quadraticCurveTo(-16, -211, -6, -206); ctx.moveTo(28, -208); ctx.quadraticCurveTo(16, -211, 6, -206); ctx.stroke();

    var blink = !revealed && Math.sin(t * 0.72 + (cust.id ? cust.id.length : 1)) > 0.985;
    if (!blink) {
      if (revealed) {
        ctx.fillStyle = '#040305';
        ctx.beginPath(); ctx.ellipse(-16, -199, 8.5, 5.8, 0.08, 0, Math.PI * 2); ctx.ellipse(16, -199, 8.5, 5.8, -0.08, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff0e6';
        ctx.beginPath(); ctx.arc(-16, -199, 1.7, 0, Math.PI * 2); ctx.arc(16, -199, 1.7, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#b4aca0';
        ctx.beginPath();
        ctx.moveTo(-23, -199); ctx.quadraticCurveTo(-16, -203.5, -9, -199); ctx.quadraticCurveTo(-16, -195.5, -23, -199);
        ctx.moveTo(9, -199); ctx.quadraticCurveTo(16, -203.5, 23, -199); ctx.quadraticCurveTo(16, -195.5, 9, -199); ctx.fill();
        ctx.fillStyle = '#120d0a';
        ctx.beginPath(); ctx.arc(-16, -199, 2.7, 0, Math.PI * 2); ctx.arc(16, -199, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 224, 174, 0.78)';
        ctx.beginPath(); ctx.arc(-17, -200, 0.9, 0, Math.PI * 2); ctx.arc(15, -200, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(10, 6, 5, 0.85)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-24, -199); ctx.quadraticCurveTo(-16, -204.5, -8, -199); ctx.moveTo(8, -199); ctx.quadraticCurveTo(16, -204.5, 24, -199); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#18100d'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-22, -199); ctx.lineTo(-9, -199); ctx.moveTo(9, -199); ctx.lineTo(22, -199); ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255, 212, 162, 0.14)';
    ctx.beginPath(); ctx.moveTo(-2, -202); ctx.lineTo(2, -202); ctx.lineTo(4, -181); ctx.lineTo(-4, -181); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(14, 8, 6, 0.56)';
    ctx.beginPath(); ctx.ellipse(0, -179, 7.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();

    if (cust.id === 'h_satpam' || cust.headgear === 'peci') {
      ctx.fillStyle = 'rgba(18, 14, 12, 0.75)';
      ctx.beginPath(); ctx.moveTo(-14, -171); ctx.quadraticCurveTo(0, -175, 14, -171); ctx.quadraticCurveTo(0, -168, -14, -171); ctx.fill();
    }
    if (revealed) {
      ctx.fillStyle = '#120406'; ctx.beginPath(); ctx.ellipse(0, -164, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(28, 14, 12, 0.78)';
      ctx.beginPath(); ctx.moveTo(-12, -166); ctx.quadraticCurveTo(0, -169, 12, -166); ctx.quadraticCurveTo(0, -162, -12, -166); ctx.fill();
    }

    ctx.fillStyle = skinBase;
    ctx.beginPath(); ctx.ellipse(58, -6, 14, 9, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // LAYER 3: ULTRA-DETAILED AUTHENTIC JAVANESE ANGKRINGAN GEROBAK & PROPS
  // --------------------------------------------------------------------------
  function drawHangingSachets(ctx, x, topY, t, side, propScale) {
    // Iconic Indonesian Angkringan hanging rencengan (sachets of kopi, jahe, susu, teh) swaying in the breeze!
    var cols = side < 0 ? ['#5a1c14', '#7a3c16', '#1e4229', '#704f1a'] : ['#1b3452', '#5c2218', '#3d4a22', '#6e3b18'];
    ctx.save();
    ctx.translate(x, topY);
    ctx.scale(propScale, propScale);
    var sway = Math.sin(t * 1.4 + side) * 0.045;
    ctx.rotate(sway);
    ctx.strokeStyle = 'rgba(210, 194, 160, 0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 175); ctx.stroke();
    for (var i = 0; i < 4; i++) {
      var sy = 16 + i * 38;
      var sg = ctx.createLinearGradient(-15, sy, 15, sy + 32);
      sg.addColorStop(0, cols[i]); sg.addColorStop(1, '#0d0907');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.roundRect(-14, sy, 28, 33, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 168, 0.2)'; ctx.lineWidth = 1; ctx.stroke();
      // Glossy foil top crimp + tiny label stripe
      ctx.fillStyle = 'rgba(255, 232, 188, 0.32)';
      ctx.fillRect(-12, sy + 3, 24, 3);
      ctx.fillStyle = 'rgba(240, 226, 194, 0.45)';
      ctx.fillRect(-9, sy + 13, 18, 6);
    }
    ctx.restore();
  }

  function drawCartAndProps(ctx, w, h, state, t, panX, bulbX, bulbY, flicker) {
    var counterY = h * 0.645;
    hotspots = [];
    var propScale = clamp(Math.min(w / 920, h / 620), 0.48, 1.24);

    // Side weathered teak gerobak vertical posts + hanging sachet rencengan!
    var postW = Math.max(20, w * 0.038);
    var postG = ctx.createLinearGradient(0, 0, postW, 0);
    postG.addColorStop(0, '#070403'); postG.addColorStop(0.62, '#2d1a0e'); postG.addColorStop(1, '#120a05');
    ctx.fillStyle = postG;
    ctx.fillRect(0, 0, postW, h);
    ctx.fillRect(w - postW, 0, postW, h);
    if (w >= 540) {
      drawHangingSachets(ctx, postW + 18 * propScale, h * 0.095, t, -1, propScale);
      drawHangingSachets(ctx, w - postW - 18 * propScale, h * 0.095, t, 1, propScale);
    }

    // Weathered Woodgrain Counter Surface + Warm Golden Specular Bulb Pool
    ctx.save();
    ctx.drawImage(woodTex, 0, counterY, w, h - counterY);
    var pool = ctx.createRadialGradient(bulbX, counterY + 26, 14, bulbX, counterY + 58, w * 0.46);
    pool.addColorStop(0, 'rgba(255, 202, 112, ' + (0.38 * flicker) + ')');
    pool.addColorStop(0.45, 'rgba(218, 134, 48, ' + (0.15 * flicker) + ')');
    pool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pool; ctx.fillRect(0, counterY, w, h - counterY);
    ctx.fillStyle = 'rgba(255, 212, 138, ' + (0.32 * flicker) + ')'; ctx.fillRect(0, counterY, w, 2);
    ctx.fillStyle = 'rgba(6, 3, 2, 0.78)'; ctx.fillRect(0, counterY + 2, w, 5);
    ctx.restore();

    // ---------------- PROP 1: CRACKED CLAY ANGLO + SOOT-BLACKENED DENTED CEREK ----------------
    var ax = w * 0.16 + panX * 0.3, ay = counterY + 28 * propScale;
    ctx.save(); ctx.translate(ax, ay); ctx.scale(propScale, propScale);
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.ellipse(0, 24, 58, 16, 0, 0, Math.PI * 2); ctx.fill();
    var emberPool = ctx.createRadialGradient(0, 18, 6, 0, 18, 98);
    emberPool.addColorStop(0, 'rgba(255, 96, 22, ' + (0.56 + Math.sin(t * 7) * 0.12) + ')');
    emberPool.addColorStop(0.55, 'rgba(186, 48, 12, 0.18)');
    emberPool.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = emberPool; ctx.fillRect(-98, -46, 196, 112);

    // Sculpted terracotta anglo brazier with rim lip & clay cracks
    var clayG = ctx.createLinearGradient(-42, -28, 42, 24);
    clayG.addColorStop(0, '#6a2e1a'); clayG.addColorStop(0.48, '#421b0f'); clayG.addColorStop(1, '#1a0a06');
    ctx.fillStyle = clayG;
    ctx.beginPath(); ctx.moveTo(-36, -28); ctx.lineTo(36, -28); ctx.lineTo(44, 24); ctx.lineTo(-44, 24); ctx.closePath(); ctx.fill();
    // Molded upper lip collar
    ctx.fillStyle = '#522214'; ctx.beginPath(); ctx.roundRect(-39, -32, 78, 8, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 146, 72, 0.3)'; ctx.lineWidth = 1.2; ctx.stroke();
    // Terracotta hairline crack
    ctx.strokeStyle = 'rgba(16, 6, 4, 0.72)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(-18, -10); ctx.lineTo(-24, 8); ctx.stroke();

    // Glowing white-hot / orange charcoal firebed inside grate
    ctx.fillStyle = '#0e0402'; ctx.beginPath(); ctx.roundRect(-22, -7, 44, 18, 5); ctx.fill();
    for (var ci = 0; ci < 6; ci++) {
      var glow = 0.72 + Math.sin(t * 7.2 + ci * 1.5) * 0.28;
      ctx.fillStyle = ci === 2 || ci === 3
        ? 'rgba(255, ' + Math.round(168 + glow * 80) + ', 68, ' + glow + ')'
        : 'rgba(255, ' + Math.round(78 + glow * 90) + ', 18, ' + glow + ')';
      ctx.beginPath(); ctx.ellipse(-15 + ci * 6, 2 + (ci % 2) * 2, 4.8, 3.8, 0.2, 0, Math.PI * 2); ctx.fill();
    }

    // Soot-blackened brushed aluminium kettle (Cerek) with warm orange under-glow from coals!
    var ketG = ctx.createLinearGradient(-34, -84, 34, -24);
    ketG.addColorStop(0, '#181b1e'); ketG.addColorStop(0.28, '#8a939b'); ketG.addColorStop(0.48, '#d4dce2');
    ketG.addColorStop(0.76, '#43484e'); ketG.addColorStop(1, '#121416');
    ctx.fillStyle = ketG;
    ctx.beginPath();
    ctx.moveTo(-27, -26); ctx.bezierCurveTo(-36, -54, -30, -72, -20, -78);
    ctx.lineTo(20, -78); ctx.bezierCurveTo(30, -72, 36, -54, 27, -26); ctx.closePath(); ctx.fill();
    // Heavy black woodsmoke soot along kettle base + fiery ember reflection
    var sootG = ctx.createLinearGradient(0, -48, 0, -25);
    sootG.addColorStop(0, 'rgba(8,6,5,0)'); sootG.addColorStop(0.75, 'rgba(10,7,6,0.88)'); sootG.addColorStop(1, 'rgba(255,96,24,0.38)');
    ctx.fillStyle = sootG; ctx.fillRect(-32, -48, 64, 23);

    // Spout, domed lid, wooden handle grip
    ctx.strokeStyle = '#9aa4ac'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(25, -42); ctx.quadraticCurveTo(46, -46, 54, -76); ctx.stroke();
    ctx.strokeStyle = '#1c120c'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(0, -74, 23, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#382214'; ctx.beginPath(); ctx.roundRect(-10, -100, 20, 7, 3); ctx.fill();
    ctx.fillStyle = '#181412'; ctx.beginPath(); ctx.ellipse(0, -80, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();

    // Rich billowing steam curls + drifting glowing sparks
    for (var sm = 0; sm < 7; sm++) {
      var sp = (t * 0.58 + sm * 0.145) % 1;
      var sx = 54 + Math.sin(t * 2.2 + sm) * (6 + sp * 16);
      var sy = -78 - sp * 88;
      var sr = 8 + sp * 26;
      var sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      sg.addColorStop(0, 'rgba(232, 236, 234, ' + ((1 - sp) * 0.28) + ')');
      sg.addColorStop(1, 'rgba(232, 236, 234, 0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    for (var spk = 0; spk < 5; spk++) {
      var ep = (t * 0.95 + spk * 0.2) % 1;
      ctx.fillStyle = 'rgba(255, 174, 62, ' + ((1 - ep) * 0.9) + ')';
      ctx.fillRect(-18 + spk * 9 + Math.sin(t * 5 + spk) * 9, -14 - ep * 74, 2.3, 2.3);
    }
    ctx.restore();

    // ---------------- PROP 2: ORGANIC HEAP OF NASI KUCING, SATE & GORENGAN ON BAMBOO TAMPAH ----------------
    var tx = w * (w < 560 ? 0.47 : 0.36) + panX * 0.3, ty = counterY + 25 * propScale;
    ctx.save(); ctx.translate(tx, ty); ctx.scale(propScale, propScale);
    ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.beginPath(); ctx.ellipse(0, 18, 108, 24, 0, 0, Math.PI * 2); ctx.fill();

    // Round/oval woven bamboo tampah lined with dark glossy banana leaf!
    var trayG = ctx.createLinearGradient(-102, -16, 102, 28);
    trayG.addColorStop(0, '#78552d'); trayG.addColorStop(0.5, '#4c3318'); trayG.addColorStop(1, '#26180a');
    ctx.fillStyle = trayG;
    ctx.beginPath(); ctx.ellipse(0, 6, 102, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#aa8048'; ctx.lineWidth = 3.5; ctx.stroke();
    // Glossy banana leaf liner inside tampah
    ctx.fillStyle = '#1b3416'; ctx.beginPath(); ctx.ellipse(0, 5, 92, 21, 0, 0, Math.PI * 2); ctx.fill();

    // Organic piled Nasi Kucing packets (varied angles, tilted wraps, newspaper + banana leaf folds — NOT identical triangles!)
    var packets = [
      [-58, -4, -0.14, 1.0], [-22, -8, 0.08, 1.05], [16, -6, -0.06, 0.96], [52, -3, 0.16, 1.02], [-38, -22, 0.05, 0.92], [2, -24, -0.11, 0.94]
    ];
    for (var pi = 0; pi < packets.length; pi++) {
      var pk = packets[pi];
      ctx.save(); ctx.translate(pk[0], pk[1]); ctx.rotate(pk[2]); ctx.scale(pk[3], pk[3]);
      // Cast shadow on packets beneath
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 6, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
      var isPaper = (pi === 1 || pi === 4);
      var lg = ctx.createLinearGradient(-18, -32, 18, 6);
      if (isPaper) { lg.addColorStop(0, '#96825d'); lg.addColorStop(0.55, '#68583e'); lg.addColorStop(1, '#362d1e'); }
      else { lg.addColorStop(0, '#58863e'); lg.addColorStop(0.52, '#305421'); lg.addColorStop(1, '#162b10'); }
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-20, 4); ctx.quadraticCurveTo(-18, -20, -4, -30); ctx.quadraticCurveTo(6, -33, 14, -18); ctx.lineTo(20, 4); ctx.closePath(); ctx.fill();
      // Fold crease + warm oil specular glint
      ctx.strokeStyle = isPaper ? 'rgba(232,216,184,0.28)' : 'rgba(182,226,128,0.3)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-8, -24); ctx.lineTo(4, 3); ctx.stroke();
      // Rubber band (karet gelang) wrapped around nasi kucing!
      ctx.strokeStyle = pi % 2 === 0 ? '#a83428' : '#b8862e'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(0, -4, 15, -9); ctx.stroke();
      ctx.restore();
    }

    // Glazed charred Sate Usus, Sate Telur Puyuh & Gorengan arranged along front edge
    for (var sk = 0; sk < 4; sk++) {
      var sx = -54 + sk * 36;
      ctx.strokeStyle = '#d4b274'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(sx - 20, 18); ctx.lineTo(sx + 20, 4); ctx.stroke();
      for (var m = 0; m < 3; m++) {
        var mx = sx - 9 + m * 9, my = 14 - m * 3.1;
        ctx.fillStyle = sk % 2 === 0 ? '#6e2812' : '#965624';
        ctx.beginPath(); ctx.ellipse(mx, my, 5.5, 4.0, -0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 224, 162, 0.52)';
        ctx.beginPath(); ctx.arc(mx - 1.5, my - 1.3, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Chipped vintage Blirik green-white enamel mug + kecap bottle sitting right beside tray!
    if (w >= 540) {
      ctx.save(); ctx.translate(128, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.ellipse(0, 12, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Vintage dark-green enamel mug
      var mg = ctx.createLinearGradient(-14, -22, 14, 12);
      mg.addColorStop(0, '#2a4a3a'); mg.addColorStop(0.5, '#193226'); mg.addColorStop(1, '#0c1a14');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.roundRect(-14, -22, 28, 34, 4); ctx.fill();
      ctx.strokeStyle = '#dfd4b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(14, -20); ctx.stroke();
      ctx.strokeStyle = '#244234'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(14, -6, 7, -1.4, 1.4); ctx.stroke();
      // Stainless spoon handle poking out
      ctx.strokeStyle = '#b4bcc2'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(-10, -34); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // ---------------- PROP 3: REALISTIC GLASS KERUPUK TOPLES & CRACKED CERAMIC GARAM SAUCER ----------------
    var jx = w * (w < 560 ? 0.79 : 0.80) + panX * 0.3, jy = counterY + 23 * propScale;
    ctx.save(); ctx.translate(jx, jy); ctx.scale(propScale, propScale);
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.beginPath(); ctx.ellipse(-10, 16, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(56, 18, 34, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Authentic wavy/ruffled Kerupuk Kampung inside glass jar (NOT smooth ovals!)
    for (var kr = 0; kr < 4; kr++) {
      var kx = -10 + (kr % 2 ? 4 : -4), ky = -5 - kr * 17;
      ctx.save(); ctx.translate(kx, ky); ctx.rotate(kr % 2 ? 0.18 : -0.18);
      ctx.fillStyle = kr % 2 === 0 ? '#d2be92' : '#b8a074';
      ctx.beginPath();
      for (var a = 0; a < 16; a++) {
        var ang = (a / 16) * Math.PI * 2;
        var radX = 18 + (a % 2 ? 3.5 : -2.5), radY = 9.5 + (a % 2 ? 2.5 : -1.5);
        if (a === 0) ctx.moveTo(Math.cos(ang) * radX, Math.sin(ang) * radY);
        else ctx.lineTo(Math.cos(ang) * radX, Math.sin(ang) * radY);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(92, 68, 38, 0.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }

    // Curved Glass Toples with Fresnel rim reflections & rusty red metal screw lid
    var glassG = ctx.createLinearGradient(-38, 0, 18, 0);
    glassG.addColorStop(0, 'rgba(218, 236, 242, 0.34)');
    glassG.addColorStop(0.22, 'rgba(255, 255, 255, 0.05)');
    glassG.addColorStop(0.80, 'rgba(255, 255, 255, 0.04)');
    glassG.addColorStop(1, 'rgba(218, 236, 242, 0.28)');
    ctx.fillStyle = glassG;
    ctx.beginPath(); ctx.roundRect(-38, -74, 56, 90, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(228, 240, 244, 0.42)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255, 246, 224, 0.28)'; ctx.fillRect(-31, -66, 4.5, 72);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'; ctx.fillRect(10, -64, 2, 68);

    var lidG = ctx.createLinearGradient(-40, -90, 20, -72);
    lidG.addColorStop(0, '#a0261e'); lidG.addColorStop(0.5, '#6c1712'); lidG.addColorStop(1, '#320807');
    ctx.fillStyle = lidG; ctx.beginPath(); ctx.roundRect(-40, -90, 60, 18, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255, 208, 174, 0.22)'; ctx.fillRect(-36, -88, 52, 3);

    // Cracked Rustic Ceramic Saucer heaped with coarse sparkling Garam Krosok
    var saucerG = ctx.createLinearGradient(24, 8, 88, 26);
    saucerG.addColorStop(0, '#cfc8ba'); saucerG.addColorStop(0.55, '#8e887d'); saucerG.addColorStop(1, '#4c4842');
    ctx.fillStyle = saucerG; ctx.beginPath(); ctx.ellipse(56, 16, 32, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(24, 22, 20, 0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    if ((state.saltLeft || 0) > 0) {
      var saltG = ctx.createRadialGradient(54, 8, 2, 56, 13, 24);
      saltG.addColorStop(0, '#ffffff'); saltG.addColorStop(1, '#b8b6ae');
      ctx.fillStyle = saltG;
      ctx.beginPath(); ctx.moveTo(34, 15); ctx.quadraticCurveTo(56, -7, 78, 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (var sc = 0; sc < 12; sc++) {
        ctx.fillRect(40 + sc * 2.8, 6 + (sc % 4) * 2.2, 2, 2);
      }
    }
    ctx.restore();

    if (state.phase === 'playing' && state.flow === 'waiting') {
      hotspots.push({ x: jx + 14 * propScale, y: jy - 18 * propScale, w: 80 * propScale, h: 52 * propScale, btnId: 'btn-salt', label: 'GARAM' });
      hotspots.push({ x: w * 0.36, y: counterY + 24, w: w * 0.28, h: h * 0.16, btnId: 'btn-check-feet', label: 'KOLONG' });
      if (state.current) hotspots.push({ x: w * 0.52, y: counterY - 56, w: 96, h: 72, btnId: 'btn-check-money', label: 'BAYAR' });
    }

    // ---------------- HANGING CRINKLED BLUE TERPAL + VOLUMETRIC 5W TUNGSTEN BULB ----------------
    var tarpH = Math.max(48, h * 0.095);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, tarpH);
    var scallops = Math.max(8, Math.round(w / 120));
    for (var s = scallops; s >= 0; s--) {
      var x1 = (s / scallops) * w, x0 = ((s - 1) / scallops) * w;
      ctx.quadraticCurveTo((x0 + x1) * 0.5, tarpH + 10 + Math.sin(t * 2.1 + s * 1.3) * 2.5, x0, tarpH);
    }
    ctx.closePath(); ctx.clip();
    ctx.drawImage(tarpTex, 0, 0, w, tarpH + 20);
    ctx.restore();

    ctx.strokeStyle = 'rgba(138, 202, 244, 0.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var s2 = 0; s2 < scallops; s2++) {
      var xa = (s2 / scallops) * w, xb = ((s2 + 1) / scallops) * w;
      var sag2 = 10 + Math.sin(t * 2.1 + (s2 + 1) * 1.3) * 2.5;
      if (s2 === 0) ctx.moveTo(xa, tarpH);
      ctx.quadraticCurveTo((xa + xb) * 0.5, tarpH + sag2, xb, tarpH);
    }
    ctx.stroke();

    // Feathered elliptical warm atmospheric haze spilling down from the 5W bulb (ZERO hard cone edges!)
    ctx.save();
    ctx.translate(bulbX, bulbY + h * 0.18);
    ctx.scale(1.15, 1.0);
    var rayG = ctx.createRadialGradient(0, -h * 0.16, 8, 0, 0, h * 0.42);
    rayG.addColorStop(0, 'rgba(255, 224, 152, ' + (0.24 * flicker) + ')');
    rayG.addColorStop(0.45, 'rgba(236, 168, 72, ' + (0.10 * flicker) + ')');
    rayG.addColorStop(1, 'rgba(218, 132, 42, 0)');
    ctx.fillStyle = rayG;
    ctx.beginPath(); ctx.arc(0, 0, h * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#12100e'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(bulbX, bulbY - 10); ctx.stroke();

    var bulbGlow = ctx.createRadialGradient(bulbX, bulbY, 4, bulbX, bulbY + 24, h * 0.44);
    bulbGlow.addColorStop(0, 'rgba(255, 246, 214, ' + (0.94 * flicker) + ')');
    bulbGlow.addColorStop(0.14, 'rgba(255, 194, 96, ' + (0.44 * flicker) + ')');
    bulbGlow.addColorStop(0.45, 'rgba(218, 132, 42, ' + (0.13 * flicker) + ')');
    bulbGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bulbGlow; ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#181614'; ctx.fillRect(bulbX - 6, bulbY - 14, 12, 9);
    ctx.fillStyle = '#fff8e2'; ctx.beginPath(); ctx.arc(bulbX, bulbY, 7.5, 0, Math.PI * 2); ctx.fill();

    for (var lm = 0; lm < 7; lm++) {
      var ma = t * (3.2 + lm * 0.4) + lm * 1.3;
      var mr = 18 + (lm % 3) * 17 + Math.sin(t * 2 + lm) * 8;
      ctx.fillStyle = 'rgba(255, 236, 192, 0.78)';
      ctx.beginPath(); ctx.ellipse(bulbX + Math.cos(ma) * mr * 1.3, bulbY + Math.sin(ma * 1.4) * mr * 0.65, 2.2, 1.1, ma, 0, Math.PI * 2); ctx.fill();
    }
  }

  // --------------------------------------------------------------------------
  // KOLONG (FEET), BAYAR (MONEY), RAIN & HOTSPOTS
  // --------------------------------------------------------------------------
  function drawFeetView(ctx, w, h, state, t, panX) {
    ctx.fillStyle = '#040505'; ctx.fillRect(0, 0, w, h);
    var fx = w * 0.5 + panX * 0.8 + Math.sin(t * 3.1) * 10, fy = h * 0.56 + Math.cos(t * 2.4) * 6;
    var gnd = ctx.createRadialGradient(fx, fy, 12, fx, fy, Math.min(w, h) * 0.44);
    gnd.addColorStop(0, '#3a3428'); gnd.addColorStop(0.5, '#191814'); gnd.addColorStop(1, '#040505');
    ctx.fillStyle = gnd; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(woodTex, 0, 0, w, h * 0.16);
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, h * 0.15, w, 14);

    var cust = state.current; if (!cust) return;
    var ft = cust.feetType || 'sneakers';
    var sc = clamp(Math.min(w / 960, h / 640), 0.75, 1.3);
    ctx.save(); ctx.translate(w * 0.5 + panX * 0.55, h * 0.67); ctx.scale(sc, sc);
    var floating = (ft === 'floating' || ft === 'shroud');
    if (ft === 'shroud') {
      var liftS = -36 + Math.sin(t * 3.4) * 8;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 14, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
      var sg = ctx.createLinearGradient(-46, -240, 46, 0);
      sg.addColorStop(0, '#969386'); sg.addColorStop(0.55, '#686458'); sg.addColorStop(1, '#3d372c');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(-48, -240); ctx.lineTo(-28, -56 + liftS); ctx.lineTo(-42, -16 + liftS);
      ctx.lineTo(0, -28 + liftS); ctx.lineTo(42, -16 + liftS); ctx.lineTo(28, -56 + liftS); ctx.lineTo(48, -240); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3a2d20'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-29, -56 + liftS); ctx.lineTo(29, -56 + liftS); ctx.stroke();
    } else {
      var liftY = floating ? (-44 + Math.sin(t * 3.8) * 9) : 0;
      ctx.fillStyle = floating ? 'rgba(0,0,0,0.20)' : 'rgba(0,0,0,0.78)';
      ctx.beginPath(); ctx.ellipse(0, 14, floating ? 54 : 92, 16, 0, 0, Math.PI * 2); ctx.fill();
      var skin = (ft === 'floating' || ft === 'reversed') ? '#9ba89f' : (cust.skin || '#9c7254');
      for (var side = -1; side <= 1; side += 2) {
        var lx = side * 38;
        ctx.fillStyle = '#15191d'; ctx.fillRect(lx - 20, -230 + liftY, 40, 152);
        ctx.fillStyle = skin; ctx.fillRect(lx - 13, -84 + liftY, 26, 62);
        if (ft === 'reversed') {
          ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(lx, -14 + liftY, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#241c1a'; ctx.beginPath(); ctx.roundRect(lx - 15, -32 + liftY, 30, 12, 4); ctx.fill();
        } else if (ft === 'floating') {
          ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(lx, -6 + liftY, 21, 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(44, 34, 24, 0.72)'; ctx.beginPath(); ctx.ellipse(lx, -2 + liftY, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          var shoeCol = ft === 'sandals_blue' ? '#1f4f82' : ft === 'sandals_red' ? '#7a2224' : ft === 'sandals_brown' ? '#543822' : ft === 'flats' ? '#b8b4aa' : ft === 'boots' ? '#18181a' : '#2d343c';
          ctx.fillStyle = shoeCol; ctx.beginPath(); ctx.ellipse(lx, -6 + liftY, 25, 13, 0, 0, Math.PI * 2); ctx.fill();
          if (ft === 'sneakers') { ctx.fillStyle = '#d4d0c8'; ctx.fillRect(lx - 23, 2 + liftY, 46, 5); }
          else if (ft.indexOf('sandals_') === 0) {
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
    lamp.addColorStop(0, 'rgba(255, 210, 128, 0.34)'); lamp.addColorStop(0.6, 'rgba(10, 8, 6, 0.55)'); lamp.addColorStop(1, 'rgba(2, 2, 3, 0.92)');
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);

    var cust = state.current; if (!cust) return;
    var mt = cust.moneyType || 'rp10k';
    var sc = clamp(Math.min(w / 900, h / 600), 0.78, 1.32);
    ctx.save(); ctx.translate(w * 0.5 + panX * 0.4, h * 0.46); ctx.scale(sc, sc); ctx.rotate(Math.sin(t * 1.4) * 0.025);
    ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.beginPath(); ctx.roundRect(-146, -68, 304, 148, 8); ctx.fill();
    if (mt === 'leaf') {
      var lg = ctx.createLinearGradient(-130, -50, 130, 50);
      lg.addColorStop(0, '#624d26'); lg.addColorStop(0.5, '#3e3217'); lg.addColorStop(1, '#241c0d');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-144, 8); ctx.quadraticCurveTo(0, -88, 148, -6); ctx.quadraticCurveTo(0, 86, -144, 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(196, 166, 98, 0.4)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-138, 6); ctx.lineTo(142, -4); ctx.stroke();
      ctx.fillStyle = 'rgba(232, 232, 218, 0.85)';
      ctx.beginPath(); ctx.ellipse(46, 26, 12, 7, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(62, 18, 10, 6, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (mt === 'newspaper') {
      var ng = ctx.createLinearGradient(-145, -72, 145, 72); ng.addColorStop(0, '#c8b892'); ng.addColorStop(1, '#8c7a56');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.roundRect(-148, -72, 296, 144, 4); ctx.fill();
      ctx.strokeStyle = '#241e18'; ctx.lineWidth = 3; ctx.strokeRect(-134, -58, 268, 116);
      ctx.fillStyle = '#1c1814'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('BERITA DUKA • 1984', 0, -24);
      ctx.font = '12px monospace'; ctx.fillText('TELAH MENINGGAL DUNIA', 0, 4); ctx.fillText('DI JALUR PEMAKAMAN...', 0, 26);
    } else {
      var bg = ctx.createLinearGradient(-145, -72, 145, 72);
      var denom = 'Rp 10.000';
      if (mt === 'rp5k') { denom = 'Rp 5.000'; bg.addColorStop(0, '#a68256'); bg.addColorStop(1, '#684e30'); }
      else if (mt === 'rp20k') { denom = 'Rp 20.000'; bg.addColorStop(0, '#4f8564'); bg.addColorStop(1, '#2b523b'); }
      else if (mt === 'grave_money') { denom = 'Rp 10.000'; bg.addColorStop(0, '#858478'); bg.addColorStop(1, '#4c493e'); }
      else { bg.addColorStop(0, '#826486'); bg.addColorStop(1, '#4d3852'); }
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-148, -72, 296, 144, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(244, 236, 214, 0.48)'; ctx.lineWidth = 2; ctx.strokeRect(-136, -60, 272, 120);
      ctx.fillStyle = 'rgba(24, 20, 18, 0.78)'; ctx.font = 'bold 28px Georgia, serif'; ctx.textAlign = 'left'; ctx.fillText(denom, -118, -14);
      ctx.font = '13px monospace'; ctx.fillText('BANK INDONESIA', -118, 18);
      ctx.fillStyle = 'rgba(26, 24, 22, 0.38)'; ctx.beginPath(); ctx.ellipse(76, 0, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
      if (mt === 'grave_money') {
        ctx.fillStyle = 'rgba(72, 34, 18, 0.76)'; ctx.beginPath(); ctx.ellipse(28, 16, 56, 32, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(34, 18, 10, 0.65)'; ctx.beginPath(); ctx.ellipse(-54, -22, 36, 22, -0.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawRain(ctx, w, h, t) {
    ctx.strokeStyle = 'rgba(192, 218, 230, 0.24)'; ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (var i = 0; i < 72; i++) {
      var rx = ((i * 157 + t * 140) % (w + 80)) - 40;
      var ry = ((i * 97 + t * (480 + (i % 4) * 90)) % (h * 0.72));
      var len = 14 + (i % 5) * 5;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.22, ry + len);
    }
    ctx.stroke();
  }

  function drawHotspotPills(ctx) {
    if (!hoverSpot) return;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 10, 8, 0.86)'; ctx.strokeStyle = 'rgba(242, 192, 106, 0.82)'; ctx.lineWidth = 1.4;
    var pw = 82, ph = 24, px = hoverSpot.x + hoverSpot.w * 0.5 - pw * 0.5, py = hoverSpot.y - 26;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe5b0'; ctx.font = 'bold 10.5px monospace'; ctx.textAlign = 'center';
    ctx.fillText(hoverSpot.label, px + pw * 0.5, py + 15.5);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // MAIN RENDER ENTRYPOINT
  // --------------------------------------------------------------------------
  function render(state) {
    if (!init()) return false;
    var info = stage.resize();
    var ctx = stage.get2D();
    var w = info.cssW || 1280, h = info.cssH || 720, dpr = info.dpr || 1;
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
      if ((state.periphVis || 0) > 0.04) {
        ctx.save(); ctx.globalAlpha = clamp(state.periphVis * 0.62, 0, 0.65);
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

    var tarpAmt = Math.max(state.tarpDrop || 0, state.tarpHoldProg || 0);
    if (tarpAmt > 0.02) {
      var dropH = clamp(tarpAmt, 0, 1) * h * 1.04;
      ctx.drawImage(tarpTex, 0, 0, w, dropH);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'; ctx.fillRect(0, dropH - 6, w, 12);
    }

    if (state.flow === 'scare' || (state.scareProg || 0) > 0.02) {
      var sp = clamp(state.scareProg || 0.5, 0, 1);
      ctx.fillStyle = 'rgba(10, 2, 3, ' + (0.72 + sp * 0.22) + ')'; ctx.fillRect(0, 0, w, h);
      var jx = w * 0.5 + (Math.random() - 0.5) * 32, jy = h * 0.44 + (Math.random() - 0.5) * 26;
      var js = 0.85 + sp * 0.45;
      ctx.save(); ctx.translate(jx, jy); ctx.scale(js, js);
      ctx.fillStyle = '#c8d2cc'; ctx.beginPath(); ctx.ellipse(0, 0, 118, 152, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#060406';
      ctx.beginPath(); ctx.ellipse(-44, -24, 28, 24, 0, 0, Math.PI * 2); ctx.ellipse(44, -24, 28, 24, 0, 0, Math.PI * 2); ctx.ellipse(0, 54, 42, 48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff0ea'; ctx.beginPath(); ctx.arc(-44, -24, 5, 0, Math.PI * 2); ctx.arc(44, -24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    stage.present({
      time: t,
      dread: fear,
      dawn: dawn,
      lightX: bulbX / w,
      lightY: bulbY / h,
      lightRadius: 0.82,
      lightPower: state.camMode === 'normal' ? (1.14 * flicker) : 0.74,
      lightColor: [1.10, 0.88, 0.56],
      ambient: 0.44,
      grain: 0.036,
      vignette: 0.54 + fear * 0.20,
      chroma: fear * 0.0045,
      flash: state.flashBoost || 0,
      bloom: 0.78
    });
    return true;
  }

  global.AngkringanHD = { render: render };
})(window);
