/* ============================================================================
   shared/horror-fx.js — Pure-Code Analog Chiaroscuro, PS1/VHS & Uncanny Engine
   Zero dependencies • Potato-Phone 60 FPS • Works on http:// & file://
   Exposes window.HorrorFX
   ============================================================================ */
(function (global) {
  'use strict';

  var grungeCache = {};
  var grainTile = null;
  var ditherTile = null;
  var scareOverlayEl = null;

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // --------------------------------------------------------------------------
  // 1. PROCEDURAL GRIT / GRUNGE PATTERNS (Cached offscreen 96x96 tiles)
  // Eliminates flat "clean vector" look at near-zero runtime cost
  // --------------------------------------------------------------------------
  function getGrungeCanvas(type, seed) {
    var key = (type || 'plaster') + '_' + (seed || 13);
    if (grungeCache[key]) return grungeCache[key];

    var size = 96;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var rand = mulberry32(seed || 1337);

    // Base transparent noise layer so it composites over any room color
    var img = ctx.createImageData(size, size);
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var n = rand();
      var v = n > 0.5 ? 255 : 0;
      var a = Math.floor(Math.abs(n - 0.5) * 44);
      if (type === 'rust' && n > 0.72) {
        d[i] = 92; d[i + 1] = 36; d[i + 2] = 18; d[i + 3] = Math.floor((n - 0.72) * 140);
      } else if (type === 'fabric') {
        var px = (i >> 2) % size;
        var py = (i >> 2) / size | 0;
        var weave = ((px % 3 === 0) || (py % 3 === 0)) ? 18 : 6;
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = Math.min(48, a + weave);
      } else {
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Type-specific dampness, wood grain, cracks, or tile mortar
    if (type === 'plaster' || type === 'wall') {
      // Damp water blotches
      for (var b = 0; b < 7; b++) {
        var bx = rand() * size;
        var by = rand() * size;
        var br = 10 + rand() * 24;
        var g = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        g.addColorStop(0, 'rgba(6, 10, 8, 0.28)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hairline plaster cracks
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.lineWidth = 0.8;
      for (var k = 0; k < 3; k++) {
        var cx = rand() * size, cy = rand() * size;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (var s = 0; s < 5; s++) {
          cx += (rand() - 0.5) * 18;
          cy += 4 + rand() * 14;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    } else if (type === 'wood') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.lineWidth = 1;
      for (var w = 0; w < 18; w++) {
        var wy = (w / 18) * size + (rand() - 0.5) * 3;
        ctx.beginPath();
        ctx.moveTo(0, wy);
        ctx.bezierCurveTo(size * 0.33, wy + (rand() - 0.5) * 4, size * 0.66, wy + (rand() - 0.5) * 4, size, wy);
        ctx.stroke();
      }
    } else if (type === 'tile') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.lineWidth = 1;
      for (var t = 0; t < size; t += 24) {
        ctx.beginPath(); ctx.moveTo(t, 0); ctx.lineTo(t, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, t); ctx.lineTo(size, t); ctx.stroke();
      }
    }

    grungeCache[key] = c;
    return c;
  }

  function applyGrunge(ctx, x, y, w, h, type, alpha, seed) {
    var tile = getGrungeCanvas(type || 'plaster', seed || 13);
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.35 : alpha;
    var pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 2. FAST FILM GRAIN + ORDERED BAYER 4x4 DITHERING + VHS / PS1 POST-PASS
  // --------------------------------------------------------------------------
  function ensureGrainTile() {
    if (grainTile) return grainTile;
    var size = 128;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(size, size);
    var d = img.data;
    var rand = mulberry32(90210);
    for (var i = 0; i < d.length; i += 4) {
      var v = rand() > 0.5 ? 245 : 10;
      d[i] = v; d[i + 1] = v; d[i + 2] = v;
      d[i + 3] = Math.floor(rand() * 42);
    }
    ctx.putImageData(img, 0, 0);
    grainTile = c;
    return c;
  }

  function ensureBayerTile() {
    if (ditherTile) return ditherTile;
    // Classic 4x4 Bayer ordered dither matrix tiled to 64x64 for PS1/VHS grit
    var bayer = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5]
    ];
    var size = 64;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(size, size);
    var d = img.data;
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var idx = (y * size + x) * 4;
        var b = bayer[y & 3][x & 3];
        var dark = b < 8;
        d[idx] = dark ? 0 : 255;
        d[idx + 1] = dark ? 0 : 255;
        d[idx + 2] = dark ? 0 : 255;
        d[idx + 3] = dark ? (8 - b) * 3 : (b - 7) * 2;
      }
    }
    ctx.putImageData(img, 0, 0);
    ditherTile = c;
    return c;
  }

  /**
   * style: 'vhs' | 'ps1' | 'bodycam' | 'cctv' | 'chiaroscuro' | 'lidar'
   * tension: 0..1
   */
  function drawPostFX(ctx, w, h, t, tension, style) {
    var ten = clamp(tension || 0, 0, 1);
    var st = style || 'chiaroscuro';
    ctx.save();

    // A. Animated monochrome film grain (fast translated pattern)
    var gTile = ensureGrainTile();
    var gPat = ctx.createPattern(gTile, 'repeat');
    if (gPat) {
      var ox = ((t * 173) | 0) % 128;
      var oy = ((t * 251) | 0) % 128;
      ctx.save();
      ctx.globalAlpha = (st === 'ps1' || st === 'vhs' ? 0.38 : 0.26) + ten * 0.28;
      ctx.translate(-ox, -oy);
      ctx.fillStyle = gPat;
      ctx.fillRect(ox, oy, w + 128, h + 128);
      ctx.restore();
    }

    // B. Ordered Bayer 4x4 dithering grit (PS1 / Bodycam / VHS / CCTV)
    if (st === 'ps1' || st === 'bodycam' || st === 'vhs' || st === 'cctv') {
      var bTile = ensureBayerTile();
      var bPat = ctx.createPattern(bTile, 'repeat');
      if (bPat) {
        ctx.globalAlpha = st === 'ps1' ? 0.42 : 0.24;
        ctx.fillStyle = bPat;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // C. Subtle CRT / VHS scanlines + occasional horizontal tracking tear
    if (st === 'vhs' || st === 'bodycam' || st === 'cctv' || st === 'chiaroscuro') {
      ctx.globalAlpha = st === 'chiaroscuro' ? 0.14 : 0.22;
      ctx.fillStyle = '#000';
      for (var y = 0; y < h; y += 3) {
        ctx.fillRect(0, y, w, 1);
      }
      // Rolling VHS tracking bar on high tension
      if (ten > 0.25 || st === 'vhs') {
        var barY = ((t * (28 + ten * 40)) % (h + 40)) - 20;
        var barH = 6 + ten * 14;
        ctx.globalAlpha = 0.08 + ten * 0.16;
        ctx.fillStyle = st === 'cctv' ? '#7aff9f' : '#d8e4ff';
        ctx.fillRect(0, barY, w, barH);
      }
      // Chromatic RGB tear glitch lines at high tension
      if (ten > 0.48 && Math.sin(t * 47) > 0.72) {
        var gy = ((Math.sin(t * 91) * 0.5 + 0.5) * h) | 0;
        var gh = 2 + ((ten * 8) | 0);
        ctx.globalAlpha = 0.22 * ten;
        ctx.fillStyle = '#ff2233';
        ctx.fillRect(0, gy, w, gh);
        ctx.fillStyle = '#22eeff';
        ctx.fillRect(0, gy + 2, w, Math.max(1, gh - 1));
      }
    }

    // D. Deep chiaroscuro optical vignette (darkens corners aggressively for dread)
    var vig = ctx.createRadialGradient(
      w * 0.5, h * 0.48, Math.min(w, h) * (0.28 - ten * 0.1),
      w * 0.5, h * 0.5, Math.max(w, h) * 0.76
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.68, 'rgba(2,2,6,' + (0.34 + ten * 0.22).toFixed(2) + ')');
    vig.addColorStop(1, 'rgba(0,0,0,' + (0.82 + ten * 0.14).toFixed(2) + ')');
    ctx.globalAlpha = 1;
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // E. Subtle crimson arterial edge stress when tension > 0.65
    if (ten > 0.62) {
      var pulse = 0.5 + 0.5 * Math.sin(t * (5 + ten * 7));
      var rVig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      rVig.addColorStop(0, 'rgba(0,0,0,0)');
      rVig.addColorStop(1, 'rgba(130, 8, 16, ' + ((ten - 0.6) * 0.55 * (0.65 + 0.35 * pulse)).toFixed(2) + ')');
      ctx.fillStyle = rVig;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 3. DARK ADAPTATION CONTROLLER (Real human eye blindness after bright flash)
  // --------------------------------------------------------------------------
  function createDarkAdaptation() {
    var flashVal = 0;   // 1 -> 0 white glare
    var blindVal = 0;   // 0 -> 0.85 post-flash darkness blindness -> 0
    return {
      triggerFlash: function (power) {
        flashVal = clamp(power || 1, 0.3, 1);
        blindVal = Math.max(blindVal, 0.78 * flashVal);
      },
      update: function (dt) {
        var d = Math.min(dt || 0.016, 0.05);
        if (flashVal > 0) flashVal = Math.max(0, flashVal - d * 3.4);
        if (flashVal < 0.18 && blindVal > 0) blindVal = Math.max(0, blindVal - d * 0.75);
      },
      draw: function (ctx, w, h, tint) {
        if (flashVal > 0.01) {
          ctx.save();
          ctx.fillStyle = tint || 'rgba(235, 244, 255, ' + (flashVal * 0.85).toFixed(3) + ')';
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        } else if (blindVal > 0.02) {
          ctx.save();
          ctx.fillStyle = 'rgba(0, 0, 2, ' + (blindVal * 0.72).toFixed(3) + ')';
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
      },
      getFlash: function () { return flashVal; },
      getBlind: function () { return blindVal; }
    };
  }

  // --------------------------------------------------------------------------
  // 4. UNCANNY 6-8 FPS GHOST STUTTER CLOCK (Ju-On / The Ring unnatural motion)
  // --------------------------------------------------------------------------
  function uncannyTime(t, fps) {
    var rate = fps || 7;
    return Math.floor(t * rate) / rate;
  }

  // --------------------------------------------------------------------------
  // 5. CHIAROSCURO UNCANNY GHOST RENDERER
  // Replaces clean vector cartoons with terrifying shadow-drenched silhouettes!
  // kind: 'pocong' | 'kuntilanak' | 'shadow_tall' | 'peeker_face' |
  //       'upside_down' | 'morgue_face' | 'train_reflection' | 'hooded_entity'
  // --------------------------------------------------------------------------
  function drawChiaroscuroGhost(ctx, x, y, scale, kind, t, visibility, opts) {
    var vis = clamp(visibility === undefined ? 1 : visibility, 0, 1);
    if (vis <= 0.02) return;
    var o = opts || {};
    var ut = uncannyTime(t || 0, o.fps || 7);
    var jitterX = (Math.sin(ut * 31.7) * 1.4 + Math.cos(ut * 17.3) * 0.8) * (o.jitter || 1);
    var jitterY = (Math.cos(ut * 23.1) * 1.1) * (o.jitter || 1);
    var tilt = (Math.sin(ut * 3.1) * 0.06) + (o.tilt || 0);
    var s = scale || 1;

    ctx.save();
    ctx.translate(x + jitterX, y + jitterY);
    ctx.rotate(tilt);
    ctx.scale(s, s);
    ctx.globalAlpha = vis;

    // Outer suffocating darkness aura (drowns edges into background)
    var aura = ctx.createRadialGradient(0, -10, 6, 0, 0, 78);
    aura.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
    aura.addColorStop(0.6, 'rgba(2, 2, 5, 0.55)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -4, 78, 0, Math.PI * 2);
    ctx.fill();

    // Helper: sunken asymmetrical uncanny face (80% in shadow!)
    function drawUncannyFace(fx, fy, fw, fh, paleTone, openMouth, eyeGlow) {
      // Asymmetrical gaunt skull contour
      ctx.save();
      ctx.translate(fx, fy);
      var faceG = ctx.createRadialGradient(-fw * 0.14, -fh * 0.2, fw * 0.08, 0, 0, fh * 0.85);
      faceG.addColorStop(0, paleTone || 'rgba(176, 182, 178, 0.85)');
      faceG.addColorStop(0.55, 'rgba(58, 62, 64, 0.62)');
      faceG.addColorStop(1, 'rgba(4, 4, 7, 0.96)');
      ctx.fillStyle = faceG;
      ctx.beginPath();
      ctx.moveTo(0, -fh * 0.58);
      ctx.bezierCurveTo(fw * 0.54, -fh * 0.52, fw * 0.52, fh * 0.18, fw * 0.24, fh * 0.56);
      ctx.quadraticCurveTo(0, fh * 0.72, -fw * 0.28, fh * 0.52);
      ctx.bezierCurveTo(-fw * 0.55, fh * 0.12, -fw * 0.5, -fh * 0.5, 0, -fh * 0.58);
      ctx.fill();

      // Deep gaunt cheek hollows
      ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
      ctx.beginPath();
      ctx.ellipse(-fw * 0.24, fh * 0.14, fw * 0.14, fh * 0.2, 0.25, 0, Math.PI * 2);
      ctx.ellipse(fw * 0.26, fh * 0.16, fw * 0.13, fh * 0.19, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Sunken asymmetrical eye sockets (deep dark concavities, NOT cartoon circles)
      ctx.fillStyle = '#020204';
      ctx.beginPath();
      ctx.ellipse(-fw * 0.2, -fh * 0.07, fw * 0.15, fh * 0.13, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(fw * 0.21, -fh * 0.04, fw * 0.14, fh * 0.15, 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Faint cold specular eye pinpricks (deep inside dark sockets)
      if (vis > 0.32 && eyeGlow !== false) {
        var flicker = 0.6 + 0.4 * Math.sin(ut * 19.3);
        ctx.fillStyle = o.eyeColor || ('rgba(220, 236, 232, ' + (0.72 * flicker).toFixed(2) + ')');
        ctx.fillRect(-fw * 0.21, -fh * 0.08, 1.8, 1.8);
        ctx.fillRect(fw * 0.20, -fh * 0.05, 1.8, 1.8);
      }

      // Shadowed nasal slit
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-1.5, fh * 0.05);
      ctx.lineTo(1.5, fh * 0.05);
      ctx.lineTo(2.4, fh * 0.19);
      ctx.lineTo(-2.4, fh * 0.19);
      ctx.fill();

      // Uncanny mouth: stretched hollow void or crooked silent slit
      ctx.fillStyle = '#020103';
      ctx.beginPath();
      if (openMouth) {
        ctx.ellipse(0, fh * 0.36, fw * 0.22, fh * 0.22, 0.06, 0, Math.PI * 2);
      } else {
        ctx.moveTo(-fw * 0.24, fh * 0.34);
        ctx.quadraticCurveTo(0, fh * 0.42, fw * 0.25, fh * 0.31);
        ctx.quadraticCurveTo(0, fh * 0.37, -fw * 0.24, fh * 0.34);
      }
      ctx.fill();
      ctx.restore();
    }

    if (kind === 'pocong') {
      // Shrouded grave-stained linen bundle with knotted top (tali pocong)
      var shG = ctx.createLinearGradient(-22, -62, 24, 58);
      shG.addColorStop(0, 'rgba(162, 162, 150, 0.86)');
      shG.addColorStop(0.45, 'rgba(84, 82, 74, 0.88)');
      shG.addColorStop(1, 'rgba(12, 12, 10, 0.96)');
      ctx.fillStyle = shG;
      // Top knot ears
      ctx.beginPath();
      ctx.moveTo(-3, -52);
      ctx.lineTo(-14, -74);
      ctx.lineTo(-4, -68);
      ctx.lineTo(2, -77);
      ctx.lineTo(11, -70);
      ctx.lineTo(4, -52);
      ctx.closePath();
      ctx.fill();
      // Shrouded body with cinched neck & waist ties
      ctx.beginPath();
      ctx.moveTo(-14, -48);
      ctx.quadraticCurveTo(-24, -18, -16, 4);
      ctx.quadraticCurveTo(-23, 30, -14, 62);
      ctx.lineTo(14, 62);
      ctx.quadraticCurveTo(23, 30, 16, 4);
      ctx.quadraticCurveTo(24, -18, 14, -48);
      ctx.closePath();
      ctx.fill();
      // Grave soil & dark shroud folds
      ctx.strokeStyle = 'rgba(8, 7, 5, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -52); ctx.lineTo(12, -52); // head tie
      ctx.moveTo(-15, -16); ctx.lineTo(15, -16); // neck tie
      ctx.moveTo(-16, 18); ctx.lineTo(16, 18);   // waist tie
      ctx.stroke();
      // Dark weathered dirt smears
      ctx.fillStyle = 'rgba(28, 20, 12, 0.45)';
      ctx.fillRect(-12, 24, 24, 28);
      // Hollow darkened face opening
      drawUncannyFace(0, -34, 20, 25, 'rgba(126, 124, 114, 0.8)', !!o.scream);

    } else if (kind === 'kuntilanak') {
      // Flowing ragged soiled white gown
      var gwn = ctx.createLinearGradient(0, -30, 0, 72);
      gwn.addColorStop(0, 'rgba(155, 160, 164, 0.78)');
      gwn.addColorStop(0.55, 'rgba(54, 58, 66, 0.76)');
      gwn.addColorStop(1, 'rgba(4, 4, 8, 0)');
      ctx.fillStyle = gwn;
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.quadraticCurveTo(-28, 22, -32, 72);
      ctx.lineTo(30, 72);
      ctx.quadraticCurveTo(26, 22, 16, -24);
      ctx.closePath();
      ctx.fill();
      // Pale gaunt face partially drowned in wild dark hair
      drawUncannyFace(0, -38, 22, 28, 'rgba(182, 192, 196, 0.85)', !!o.scream);
      // Long tangled irregular dark hair curtains
      ctx.fillStyle = 'rgba(3, 3, 6, 0.94)';
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(-26, -54, -30, -14, -26, 36);
      ctx.lineTo(-14, 28);
      ctx.quadraticCurveTo(-15, -18, -9, -36);
      ctx.quadraticCurveTo(-1, -46, 9, -36);
      ctx.quadraticCurveTo(15, -16, 15, 32);
      ctx.lineTo(27, 40);
      ctx.bezierCurveTo(30, -12, 26, -54, 0, -56);
      ctx.fill();
      // Loose hanging hair strands over face
      ctx.strokeStyle = 'rgba(2, 2, 5, 0.88)';
      ctx.lineWidth = 1.6;
      for (var h = -3; h <= 3; h++) {
        ctx.beginPath();
        ctx.moveTo(h * 3.5, -52);
        ctx.quadraticCurveTo(h * 4 + Math.sin(ut * 4 + h) * 3, -24, h * 5.2, 8 + Math.abs(h) * 4);
        ctx.stroke();
      }

    } else if (kind === 'upside_down') {
      // Inverted ceiling crawler — head hanging down, hair falling toward floor
      ctx.save();
      ctx.scale(1, -1);
      ctx.fillStyle = 'rgba(4, 4, 8, 0.94)';
      ctx.beginPath();
      ctx.moveTo(-34, -46);
      ctx.quadraticCurveTo(-18, -10, -16, 18);
      ctx.lineTo(16, 18);
      ctx.quadraticCurveTo(18, -10, 34, -46);
      ctx.closePath();
      ctx.fill();
      drawUncannyFace(0, 20, 23, 29, 'rgba(156, 162, 168, 0.82)', true);
      ctx.restore();
      // Tangled hair hanging downward below inverted head
      ctx.strokeStyle = 'rgba(3, 3, 6, 0.9)';
      ctx.lineWidth = 1.5;
      for (var u = -5; u <= 5; u++) {
        ctx.beginPath();
        ctx.moveTo(u * 3.2, -16);
        ctx.quadraticCurveTo(u * 3.8 + Math.sin(ut * 5 + u) * 3, 8, u * 4.2, 34 + (Math.abs(u) % 3) * 8);
        ctx.stroke();
      }

    } else if (kind === 'peeker_face' || kind === 'morgue_face' || kind === 'train_reflection') {
      // Close-up eerie shadowed face + long gripping fingers
      var pTone = kind === 'train_reflection' ? 'rgba(160, 186, 198, 0.72)' : 'rgba(174, 180, 174, 0.85)';
      drawUncannyFace(0, -4, 30, 38, pTone, !!o.scream || kind === 'train_reflection');
      // Messy dark hair shadow frame
      ctx.fillStyle = 'rgba(3, 3, 6, 0.88)';
      ctx.beginPath();
      ctx.arc(0, -12, 24, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(26, 16);
      ctx.lineTo(16, 6);
      ctx.lineTo(14, -14);
      ctx.lineTo(-14, -14);
      ctx.lineTo(-16, 8);
      ctx.lineTo(-26, 18);
      ctx.closePath();
      ctx.fill();
      if (o.hands) {
        // Bony pale fingers gripping edge
        ctx.strokeStyle = 'rgba(160, 166, 160, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        for (var f = 0; f < 4; f++) {
          ctx.beginPath();
          ctx.moveTo(-26 + f * 5, 28);
          ctx.quadraticCurveTo(-24 + f * 5, 16, -21 + f * 4.5, 11 + (f % 2) * 3);
          ctx.stroke();
        }
      }

    } else if (kind === 'hooded_entity') {
      // Heavy ritual hood + warm candle reflections inside deep black void
      var hoodG = ctx.createLinearGradient(0, -68, 0, 56);
      hoodG.addColorStop(0, '#120d0c');
      hoodG.addColorStop(0.55, '#070506');
      hoodG.addColorStop(1, '#020203');
      ctx.fillStyle = hoodG;
      ctx.beginPath();
      ctx.moveTo(0, -66);
      ctx.bezierCurveTo(-36, -54, -48, 8, -58, 62);
      ctx.lineTo(58, 62);
      ctx.bezierCurveTo(48, 8, 36, -54, 0, -66);
      ctx.fill();
      // Warm rim edge from candlelight
      ctx.strokeStyle = o.rimColor || 'rgba(225, 128, 52, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Deep black void inside hood
      ctx.fillStyle = '#010102';
      ctx.beginPath();
      ctx.ellipse(0, -24, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Faint recessed pale chin/cheekbones only when agitated
      if (o.agitated) {
        drawUncannyFace(0, -24, 18, 22, 'rgba(128, 92, 76, 0.42)', true, false);
      }
      // Candlelight pinprick reflections in sunken eyes
      var flick = 0.7 + 0.3 * Math.sin(ut * 15.1);
      ctx.fillStyle = o.eyeColor || ('rgba(255, 196, 110, ' + (0.85 * flick).toFixed(2) + ')');
      ctx.beginPath();
      ctx.arc(-7, -26, 2.1, 0, Math.PI * 2);
      ctx.arc(7, -25.5, 2.0, 0, Math.PI * 2);
      ctx.fill();

    } else {
      // 'shadow_tall' — gaunt elongated dark apparition
      ctx.fillStyle = 'rgba(3, 3, 6, 0.94)';
      ctx.beginPath();
      ctx.moveTo(-12, -52);
      ctx.quadraticCurveTo(0, -66, 12, -52);
      ctx.lineTo(20, -20);
      ctx.lineTo(25, 58);
      ctx.lineTo(-25, 58);
      ctx.lineTo(-20, -20);
      ctx.closePath();
      ctx.fill();
      drawUncannyFace(0, -44, 16, 22, 'rgba(110, 114, 120, 0.48)', !!o.scream);
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 6. FULL-SCREEN CINEMATIC MULTI-FRAME CHIAROSCURO JUMPSCARE OVERLAY
  // 8 FPS stuttering close-up face + inverted flash frames + RGB split
  // --------------------------------------------------------------------------
  function triggerCinematicScare(opts) {
    var o = opts || {};
    var duration = o.durationMs || 820;
    var kind = o.kind || 'peeker_face';

    if (!scareOverlayEl) {
      scareOverlayEl = document.createElement('div');
      scareOverlayEl.id = 'horror-fx-scare';
      scareOverlayEl.style.cssText =
        'position:fixed;inset:0;z-index:9999;pointer-events:none;display:none;' +
        'background:#020103;align-items:center;justify-content:center;overflow:hidden;';
      var sc = document.createElement('canvas');
      sc.width = 240;
      sc.height = 380;
      sc.style.cssText = 'width:100%;height:100%;max-width:480px;object-fit:cover;image-rendering:pixelated;';
      scareOverlayEl.appendChild(sc);
      document.body.appendChild(scareOverlayEl);
    }

    var scCanvas = scareOverlayEl.firstChild;
    var sctx = scCanvas.getContext('2d');
    scareOverlayEl.style.display = 'flex';
    var start = performance.now();

    function frame(now) {
      var elapsed = now - start;
      if (elapsed >= duration) {
        scareOverlayEl.style.display = 'none';
        if (typeof o.onDone === 'function') o.onDone();
        return;
      }
      var p = elapsed / duration;
      var step = Math.floor(elapsed / 85); // ~11 FPS brutal stutter
      var invert = (step === 1 || step === 4);

      sctx.save();
      sctx.fillStyle = invert ? '#dcd6ce' : '#030104';
      sctx.fillRect(0, 0, 240, 380);

      // Zoom lunge & violent shake
      var zoom = 2.6 + p * 1.9;
      var sx = (Math.sin(step * 13.7) * 14);
      var sy = (Math.cos(step * 19.1) * 12);

      // RGB chromatic ghost copies
      sctx.globalAlpha = 0.45;
      drawChiaroscuroGhost(sctx, 120 + sx - 7, 195 + sy, zoom, kind, elapsed * 0.001, 0.9, {
        scream: true, hands: true, eyeColor: '#ff1e2d', fps: 12, jitter: 2.5
      });
      sctx.globalAlpha = 1;
      drawChiaroscuroGhost(sctx, 120 + sx, 195 + sy, zoom, kind, elapsed * 0.001, 1, {
        scream: true, hands: true, eyeColor: invert ? '#000' : '#ff3344', fps: 12, jitter: 2.5
      });

      if (invert) {
        sctx.globalCompositeOperation = 'difference';
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(0, 0, 240, 380);
      }
      sctx.restore();

      drawPostFX(sctx, 240, 380, elapsed * 0.001, 1.0, 'vhs');
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // --------------------------------------------------------------------------
  // 7. PERIPHERAL "DID I JUST SEE THAT?!" CONTROLLER
  // Silent 0.35s edge apparition that vanishes when player looks toward it
  // --------------------------------------------------------------------------
  function createPeripheralController() {
    var active = false;
    var side = -1; // -1 left, 1 right
    var timer = 0;
    var cooldown = 14 + Math.random() * 14;
    var kind = 'peeker_face';

    return {
      reset: function () {
        active = false;
        timer = 0;
        cooldown = 16 + Math.random() * 14;
      },
      update: function (dt, tension, playerLookingAtSide) {
        var d = Math.min(dt || 0.016, 0.05);
        if (active) {
          timer -= d;
          if (playerLookingAtSide === side || timer <= 0) {
            active = false;
            cooldown = 18 + Math.random() * 20;
          }
        } else {
          cooldown -= d * (0.7 + (tension || 0) * 0.9);
          if (cooldown <= 0 && (tension || 0) > 0.15) {
            active = true;
            side = Math.random() < 0.5 ? -1 : 1;
            timer = 0.42 + Math.random() * 0.32;
            kind = Math.random() < 0.5 ? 'peeker_face' : 'kuntilanak';
          }
        }
      },
      draw: function (ctx, w, h, t) {
        if (!active) return;
        var edgeX = side < 0 ? 14 : w - 14;
        var edgeY = h * (0.44 + Math.sin(t * 2) * 0.04);
        drawChiaroscuroGhost(ctx, edgeX, edgeY, 1.15, kind, t, clamp(timer * 2.2, 0, 0.68), {
          tilt: side < 0 ? 0.28 : -0.28,
          hands: true,
          fps: 6
        });
      },
      isActive: function () { return active; }
    };
  }

  global.HorrorFX = {
    getGrungeCanvas: getGrungeCanvas,
    applyGrunge: applyGrunge,
    drawPostFX: drawPostFX,
    createDarkAdaptation: createDarkAdaptation,
    uncannyTime: uncannyTime,
    drawChiaroscuroGhost: drawChiaroscuroGhost,
    triggerCinematicScare: triggerCinematicScare,
    createPeripheralController: createPeripheralController
  };
})(window);
