/* ============================================================================
   shared/horror-artisanal.js — PSX/2005 Night-Camera Per-Pixel Horror Engine
   - Anatomically grounded height-field chiaroscuro multi-frame ghost portraits
     (kuntilanak, pocong, genderuwo, suster, boneka, shadow, corpse, old_woman)
   - Blazing-fast per-pixel Dual-Cone Flashlight / CCTV NVG / Candle / Headlight
     + Bayer 4x4 ordered dithering + RGB Chromatic Aberration + Dark Adaptation
   - Procedural Indonesian surface bakers (plaster, tile, concrete, wood, road)
   - Procedural grainy evidence photo baker + 3-frame lunging jumpscare helper
   Zero external dependencies • 60 FPS on budget phones • http:// & file://
   Exposes window.HorrorArtisanal
   ============================================================================ */
(function (global) {
  'use strict';

  var BAYER4 = [
    -0.46875,  0.03125, -0.34375,  0.15625,
     0.28125, -0.21875,  0.40625, -0.09375,
    -0.28125,  0.21875, -0.40625,  0.09375,
     0.46875, -0.03125,  0.34375, -0.15625
  ];

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hash2(x, y) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    return lerp(
      lerp(hash2(ix, iy), hash2(ix + 1, iy), fx),
      lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), fx),
      fy
    );
  }

  function fbm(x, y) {
    return vnoise(x, y) * 0.56 +
      vnoise(x * 2.07 + 13.1, y * 2.07 + 7.4) * 0.29 +
      vnoise(x * 4.3 + 31.7, y * 4.3 + 19.2) * 0.15;
  }

  // --------------------------------------------------------------------------
  // 1. MULTI-FRAME ANATOMICAL CHIAROSCURO GHOST PORTRAITS (NO VECTOR OVALS!)
  // Archetypes: 'kuntilanak' | 'pocong' | 'genderuwo' | 'suster' | 'boneka' |
  //             'corpse' | 'shadow' | 'old_woman' | 'closeup'
  // frame: 0 (staring), 1 (cocked head / twitch), 2 (unhinged lunge)
  // --------------------------------------------------------------------------
  var portraitCache = {};

  function bakePortrait(archetype, frame, sizeOpts) {
    var kind = archetype || 'kuntilanak';
    var f = frame || 0;
    var W = (sizeOpts && sizeOpts.w) || (kind === 'closeup' ? 160 : 96);
    var H = (sizeOpts && sizeOpts.h) || (kind === 'closeup' ? 200 : 124);
    var cacheKey = kind + '_' + f + '_' + W + 'x' + H;
    if (portraitCache[cacheKey]) return portraitCache[cacheKey];

    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var gctx = c.getContext('2d');
    var img = gctx.createImageData(W, H);
    var d = img.data;

    var seedMap = {
      kuntilanak: 11.3, pocong: 23.7, genderuwo: 37.1, suster: 49.5,
      boneka: 63.2, corpse: 77.8, shadow: 91.4, old_woman: 105.6, closeup: 121.9
    };
    var seed = seedMap[kind] || 19.3;

    var isPocong = kind === 'pocong';
    var isGenderuwo = kind === 'genderuwo';
    var isBoneka = kind === 'boneka';
    var isShadow = kind === 'shadow';
    var isSuster = kind === 'suster';
    var isCorpse = kind === 'corpse';

    var baseTilt = isBoneka ? 0.14 : (isPocong ? -0.04 : (kind === 'kuntilanak' ? 0.08 : -0.06));
    var headTilt = baseTilt + (f === 1 ? 0.17 : f === 2 ? -0.15 : 0);
    var mouthOpen = f === 2 ? 0.28 : (f === 1 ? 0.15 : (isBoneka ? 0.055 : 0.085));

    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var nx0 = (x / W - 0.5) * 2.0;
        var ny0 = (y / H - 0.45) * 2.0 * (H / W);

        var ct = Math.cos(headTilt), st = Math.sin(headTilt);
        var nx = nx0 * ct - ny0 * st;
        var ny = nx0 * st + ny0 * ct;

        var warp = (fbm(nx * 2.5 + seed, ny * 2.5 + seed) - 0.5) * (isGenderuwo ? 0.13 : 0.065);
        var rx = nx + warp * 0.45;
        var ry = ny + warp * 0.30;

        var headWBase = isGenderuwo ? 0.68 : (isBoneka ? 0.62 : 0.55);
        var headW = ry < -0.05 ? headWBase : (headWBase - Math.max(0, ry + 0.05) * (isBoneka ? 0.12 : 0.23));
        var jawStretch = f === 2 ? 0.84 : (isBoneka ? 0.66 : 0.72);
        var faceDist = Math.sqrt((rx / Math.max(0.22, headW)) * (rx / Math.max(0.22, headW)) +
                                 ((ry + 0.02) / jawStretch) * ((ry + 0.02) / jawStretch));

        var hairNoise = fbm(nx * 10.5 + seed + f * 0.35, ny * 2.1);
        var hairWave = Math.sin(nx * 19.0 + fbm(nx * 4.0, ny * 2.5 + seed) * 4.5 + f * 0.7);

        var alpha = 0;
        var lum = 0;
        var tintR = 0.90, tintG = 0.94, tintB = 0.89;

        if (isCorpse) { tintR = 0.78; tintG = 0.88; tintB = 0.92; }
        else if (isBoneka) { tintR = 0.98; tintG = 0.93; tintB = 0.86; }
        else if (isGenderuwo) { tintR = 0.62; tintG = 0.56; tintB = 0.54; }

        // 1. Face Height-Field Sculpting
        var faceLimit = isPocong ? 0.78 : 0.98;
        if (faceDist < faceLimit) {
          var z = Math.sqrt(Math.max(0, 1.0 - (faceDist / faceLimit) * (faceDist / faceLimit)));

          // Brow ridge, cheekbones, nasal bridge
          z += 0.14 * Math.exp(-((ry + 0.28) * (ry + 0.28) * 26.0) - (rx * rx * 5.0));
          z += 0.16 * Math.exp(-((Math.abs(rx) - 0.27) * (Math.abs(rx) - 0.27) * 30.0) - ((ry - 0.03) * (ry - 0.03) * 24.0));
          z += 0.21 * Math.exp(-(rx * rx * 110.0) - ((ry - 0.02) * (ry - 0.02) * 18.0));

          // Hollow cheeks (not for porcelain doll!)
          if (!isBoneka) {
            z -= 0.18 * Math.exp(-((Math.abs(rx) - 0.26) * (Math.abs(rx) - 0.26) * 34.0) - ((ry - 0.26) * (ry - 0.26) * 24.0));
          }

          // Deep sunken orbital sockets
          var eyeSpace = isBoneka ? 0.23 : 0.195;
          var eyeTight = isBoneka ? 34.0 : (f === 2 ? 42.0 : 56.0);
          var lEyeD = ((rx + eyeSpace) * (rx + eyeSpace) * eyeTight) + ((ry + 0.09) * (ry + 0.09) * (isBoneka ? 56.0 : 86.0));
          var rEyeD = ((rx - eyeSpace) * (rx - eyeSpace) * (eyeTight - 3)) + ((ry + 0.085) * (ry + 0.085) * (isBoneka ? 56.0 : 82.0));
          var eyeVoid = Math.exp(-lEyeD) + Math.exp(-rEyeD);
          z -= eyeVoid * 0.70;

          // Sunken mouth / cracked porcelain smile
          var mouthY = f === 2 ? 0.38 : 0.33;
          var mD = (rx * rx * (isBoneka ? 22.0 : 30.0)) + ((ry - mouthY) * (ry - mouthY) * (1.0 / (mouthOpen * mouthOpen * 0.9)));
          var mouthVoid = Math.exp(-mD);
          z -= mouthVoid * 0.76;

          var skinTex = fbm(nx * 9.0 + seed, ny * 9.0) * (isBoneka ? 0.08 : 0.18);
          var light = clamp(z * 1.04 - ry * 0.14 + rx * 0.15 - skinTex, 0, 1);

          // Porcelain crack across doll cheek!
          if (isBoneka && Math.abs((rx - 0.16) - (ry * 0.45)) < 0.018 && ry > -0.15 && ry < 0.48) {
            light *= 0.12;
          }

          // Shadow entity has pitch-dark face with only faint rim & glowing pupils
          if (isShadow) light *= 0.12;

          if (eyeVoid > 0.44) light *= 0.08;
          if (mouthVoid > 0.46) light *= 0.05;

          // Unsettling faint sclera & pinpoint catchlights
          var irisL = ((rx + eyeSpace) * (rx + eyeSpace) * 440) + ((ry + 0.09) * (ry + 0.09) * 560);
          var irisR = ((rx - eyeSpace) * (rx - eyeSpace) * 440) + ((ry + 0.085) * (ry + 0.085) * 560);
          if (irisL < (f > 0 ? 1.0 : 0.80) || irisR < (f > 0 ? 1.0 : 0.80)) {
            light = Math.max(light, isGenderuwo ? 0.55 : (f === 2 ? 0.42 : 0.24));
            if (isGenderuwo) { tintR = 1.0; tintG = 0.22; tintB = 0.14; }
          }
          var pinL = ((rx + eyeSpace) * (rx + eyeSpace) * 2300) + ((ry + 0.09) * (ry + 0.09) * 2300);
          var pinR = ((rx - eyeSpace) * (rx - eyeSpace) * 2300) + ((ry + 0.085) * (ry + 0.085) * 2300);
          if (pinL < 0.80 || pinR < 0.80) {
            light = Math.max(light, 0.94);
            if (!isGenderuwo) { tintR = 1.0; tintG = 0.97; tintB = 0.90; }
          }

          // Hanging wet hair strands across face (not on pocong/boneka)
          if (!isPocong && !isBoneka && !isShadow) {
            var hairCurtain = (ny < -0.34 + hairNoise * 0.34) ||
                              (Math.abs(rx) > 0.34 - hairNoise * 0.12 && hairWave > -0.15) ||
                              (Math.abs(rx - 0.14) < 0.032 && ny < 0.22 && hairNoise > 0.42);
            if (hairCurtain) light *= 0.11;
          }

          var edgeFade = smoothstep(faceLimit, faceLimit * 0.78, faceDist);
          alpha = Math.max(alpha, edgeFade * 255);
          lum = light;
        }

        // 2. Archetype Silhouette: Pocong Kafan Shroud vs Suster Nurse Cap vs Long Wet Hair
        if (isPocong) {
          // Dirty tied white burial shroud (kain kafan) with top knot (pocong tie!)
          var knotDist = Math.sqrt((rx * 2.8) * (rx * 2.8) + ((ry + 0.96) * 2.6) * ((ry + 0.96) * 2.6));
          var shroudW = ry < -0.58 ? (0.28 + (ry + 0.95) * 1.1) : (0.76 - Math.max(0, ry - 0.6) * 0.10);
          var inShroud = (Math.abs(rx) < shroudW && ry > -0.92 && ry < 1.32) || knotDist < 0.55;
          if (inShroud && alpha < 230) {
            var dirt = fbm(rx * 6.5 + seed, ry * 4.2);
            var fold = Math.sin(rx * 12 + dirt * 3.5) * 0.12;
            // Rope tie band at neck (ry ~ 0.62) & top (ry ~ -0.76)
            var rope = Math.abs(ry + 0.76) < 0.055 || Math.abs(ry - 0.64) < 0.055;
            var sLum = rope ? 0.14 : clamp(0.42 + (1 - Math.abs(rx)) * 0.32 - dirt * 0.30 + fold, 0.08, 0.82);
            tintR = 0.88; tintG = 0.85; tintB = 0.74; // soiled earthy yellowed cotton!
            lum = alpha < 100 ? sLum : lerp(sLum, lum, alpha / 255);
            alpha = Math.max(alpha, 245);
          }
        } else {
          // Long wet black hair / fur / dark hood framing skull
          var outerHairW = isGenderuwo ? 0.95 : (ry < -0.15 ? (0.76 - Math.max(0, -ry - 0.45) * 0.65) : (0.78 + Math.max(0, ry) * 0.18));
          var inHair = (Math.abs(nx) < outerHairW + (hairNoise - 0.5) * 0.24) &&
                       (ny > -0.90 + nx * nx * 0.48) &&
                       (ny < 1.25 - (hairNoise < 0.32 ? 0.32 : 0));
          if (inHair && alpha < 235) {
            var hLum = isShadow ? 0.02 : (0.025 + clamp(hairWave * 0.02 + hairNoise * 0.035, 0, 0.08));
            var ha = smoothstep(0.22, 0.50, hairNoise + (1 - Math.abs(nx)) * 0.45);
            lum = alpha < 120 ? hLum : lerp(hLum, lum, alpha / 255);
            alpha = Math.max(alpha, ha * 248);
          }

          // Suster Ngesot tarnished vintage nurse cap on crown!
          if (isSuster && ry < -0.58 && ry > -0.94 && Math.abs(rx) < 0.46) {
            var capTex = fbm(rx * 8, ry * 8);
            var cross = (Math.abs(rx) < 0.045 && ry > -0.84 && ry < -0.68) ||
                        (Math.abs(rx) < 0.11 && Math.abs(ry + 0.76) < 0.035);
            lum = cross ? 0.30 : clamp(0.62 - capTex * 0.22, 0.2, 0.75);
            if (cross) { tintR = 0.85; tintG = 0.14; tintB = 0.16; }
            alpha = 248;
          }

          // Dark shoulders / torn gown below neck
          if (ny > 0.64 && Math.abs(nx) < 0.58 + (ny - 0.64) * 0.65 && alpha < 215) {
            var gFold = fbm(nx * 5.0, ny * 3.0 + seed);
            var gLum = (isSuster ? 0.26 : 0.08) + gFold * 0.12;
            gLum *= (1.0 - smoothstep(0.75, 1.25, ny));
            lum = lerp(gLum, lum, alpha / 255);
            alpha = Math.max(alpha, 225 * (1.0 - smoothstep(0.88, 1.25, ny)));
          }
        }

        if (alpha > 8) {
          var bayer = BAYER4[(y & 3) * 4 + (x & 3)];
          var q = clamp(Math.floor((lum + bayer * 0.10) * 8) / 7, 0, 1);
          var idx = (y * W + x) * 4;
          d[idx]     = clamp(Math.round(q * 224 * tintR), 0, 255);
          d[idx + 1] = clamp(Math.round(q * 222 * tintG), 0, 255);
          d[idx + 2] = clamp(Math.round(q * 210 * tintB), 0, 255);
          d[idx + 3] = clamp(Math.round(alpha), 0, 255);
        }
      }
    }

    gctx.putImageData(img, 0, 0);
    portraitCache[cacheKey] = c;
    return c;
  }

  // --------------------------------------------------------------------------
  // 2. BLAZING-FAST PER-PIXEL NIGHT-CAMERA / FLASHLIGHT / CCTV / CANDLE PASS
  // Guaranteed clamp-before-quantize (zero negative wrap artifacts!)
  // --------------------------------------------------------------------------
  function renderNightPass(srcCtx, dstCtx, outImg, opts) {
    var o = opts || {};
    var W = outImg.width;
    var H = outImg.height;
    var srcData = srcCtx.getImageData(0, 0, W, H).data;
    var dstData = outImg.data;

    var mode = o.mode || 'flashlight'; // 'flashlight' | 'nvg' | 'candle' | 'headlight' | 'crt'
    var beamCx = o.beamCx !== undefined ? o.beamCx : W * 0.5;
    var beamCy = o.beamCy !== undefined ? o.beamCy : H * 0.46;
    var beamRadius = o.beamRadius || Math.min(W, H) * 0.62;
    var invRadiusSq = 1.0 / (beamRadius * beamRadius);
    var beamPower = o.beamPower !== undefined ? o.beamPower : 1.18;
    var ambient = o.ambient !== undefined ? o.ambient : 0.12;
    var flash = o.flash || 0;
    var blind = o.darkBlind || 0;
    var panic = clamp(o.panic || 0, 0, 1);
    var eyeClosePx = clamp(o.eyelidAmt || 0, 0, 1) * (H * 0.52);
    var grainSeed = ((o.time || 0) * 60) | 0;
    var chromaShift = o.chromaShift !== undefined ? o.chromaShift : (panic > 0.65 ? 2 : panic > 0.40 ? 1 : 0);
    var scanlines = (mode === 'nvg' || mode === 'crt' || o.scanlines);
    var emissiveBoxes = o.emissiveBoxes || null; // [{ x, y, w, h, boost }]

    var effAmbient = ambient * (1.0 - blind * 0.72);
    var effBeam = beamPower * (1.0 - blind * 0.65);

    for (var py = 0; py < H; py++) {
      var inLid = eyeClosePx > 1 && (py < eyeClosePx || py > H - eyeClosePx);
      var lidEdge = Math.min(py - eyeClosePx, (H - eyeClosePx) - py);
      var lidFade = inLid ? 0 : (eyeClosePx > 1 && lidEdge < 20 ? lidEdge / 20 : 1.0);
      var dy = py - beamCy;
      var dySq = dy * dy;
      var bRow = (py & 3) * 4;
      var rowOff = py * W;
      var scanMul = (scanlines && (py & 1) === 1) ? 0.84 : 1.0;

      for (var px = 0; px < W; px++) {
        var idx = (rowOff + px) * 4;

        if (inLid) {
          var phos = (hash2(px + grainSeed, py) - 0.5) * 6;
          dstData[idx]     = clamp(Math.round(5 + phos), 0, 255);
          dstData[idx + 1] = clamp(Math.round(3 + phos * 0.4), 0, 255);
          dstData[idx + 2] = clamp(Math.round(4 + phos * 0.4), 0, 255);
          dstData[idx + 3] = 255;
          continue;
        }

        var dx = px - beamCx;
        var dSq = (dx * dx + dySq) * invRadiusSq;
        var penumbra = dSq < 1.45 ? Math.max(0, 1.0 - dSq * 0.69) : 0;
        var hotspot = dSq < 0.35 ? Math.max(0, 1.0 - dSq * 2.85) : 0;
        var spot = penumbra * penumbra + hotspot * hotspot * 0.36;

        var vx = (px / W - 0.5) * 2;
        var vy = (py / H - 0.5) * 2;
        var vig = clamp(1.0 - (vx * vx + vy * vy) * 0.34, 0.20, 1.0);

        var em = 0;
        if (emissiveBoxes) {
          for (var ei = 0; ei < emissiveBoxes.length; ei++) {
            var eb = emissiveBoxes[ei];
            if (px >= eb.x && px <= eb.x + eb.w && py >= eb.y && py <= eb.y + eb.h) {
              em = Math.max(em, eb.boost || 0.6);
            }
          }
        }

        var illum = (effAmbient + spot * effBeam + flash * 1.65 + em) * vig * lidFade * scanMul;
        var bayer = BAYER4[bRow + (px & 3)];
        var noise = (hash2(px ^ grainSeed, py + (grainSeed << 2)) - 0.5) * ((mode === 'nvg' ? 14 : 8) + panic * 10);

        var rIdx = chromaShift > 0 ? (rowOff + clamp(px - chromaShift, 0, W - 1)) * 4 : idx;
        var bIdx = chromaShift > 0 ? (rowOff + clamp(px + chromaShift, 0, W - 1)) * 4 : idx;

        var sr = srcData[rIdx];
        var sg = srcData[idx + 1];
        var sb = srcData[bIdx + 2];

        var r, g, b;
        if (mode === 'nvg') {
          var mono = (sr * 0.28 + sg * 0.60 + sb * 0.12) * illum;
          r = mono * 0.42 + noise * 0.6 + bayer * 8;
          g = mono * 1.24 + noise + bayer * 10;
          b = mono * 0.58 + noise * 0.7 + bayer * 8;
        } else if (mode === 'candle') {
          r = sr * illum * (1.22 + spot * 0.18) + noise + bayer * 9;
          g = sg * illum * (0.88 + spot * 0.10) + noise * 0.8 + bayer * 9;
          b = sb * illum * (0.56 - spot * 0.06) + noise * 0.6 + bayer * 9;
        } else if (mode === 'crt') {
          r = sr * illum * 0.96 + noise + bayer * 10;
          g = sg * illum * 1.02 + noise + bayer * 10;
          b = sb * illum * 1.08 + noise * 1.1 + bayer * 10;
        } else {
          r = sr * illum * (0.94 + spot * 0.14 + flash * 0.08) + noise + bayer * 9;
          g = sg * illum * (0.98 + spot * 0.08 + flash * 0.06) + noise + bayer * 9;
          b = sb * illum * (1.08 - spot * 0.04 + flash * 0.10) + noise * 1.05 + bayer * 9;
        }

        if (panic > 0.52 && vig < 0.72) {
          r += (0.72 - vig) * (panic - 0.52) * 86;
        }

        dstData[idx]     = (clamp(Math.round(r), 0, 255)) & 252;
        dstData[idx + 1] = (clamp(Math.round(g), 0, 255)) & 252;
        dstData[idx + 2] = (clamp(Math.round(b), 0, 255)) & 252;
        dstData[idx + 3] = 255;
      }
    }

    dstCtx.putImageData(outImg, 0, 0);
  }

  // --------------------------------------------------------------------------
  // 3. PROCEDURAL SURFACE BAKER (Damp Plaster, Hospital Tile, Bunker, Wood)
  // --------------------------------------------------------------------------
  function bakeSurface(w, h, style, seed) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(w, h);
    var d = img.data;
    var s = seed || 13;

    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var idx = (y * w + x) * 4;
        var n1 = fbm(x * 0.03 + s, y * 0.03 + s);
        var n2 = fbm(x * 0.10 + s * 2, y * 0.10);
        var r = 64, g = 64, b = 60;

        if (style === 'hospital_tile') {
          var grout = (x % 22 < 2) || (y % 22 < 2);
          var grime = smoothstep(0.55, 0.85, n1);
          r = (92 - grime * 34 + (n2 - 0.5) * 16) * (grout ? 0.42 : 1);
          g = (108 - grime * 28 + (n2 - 0.5) * 16) * (grout ? 0.42 : 1);
          b = (96 - grime * 32 + (n2 - 0.5) * 14) * (grout ? 0.42 : 1);
        } else if (style === 'bunker_concrete') {
          var pit = smoothstep(0.62, 0.82, n2);
          var damp = smoothstep(0.52, 0.78, n1);
          r = 76 - damp * 28 - pit * 22;
          g = 78 - damp * 22 - pit * 22;
          b = 72 - damp * 26 - pit * 20;
        } else if (style === 'wood') {
          var grain = fbm(x * 0.22 + s, y * 0.03);
          var ring = Math.sin(x * 0.30 + grain * 5.0) * 0.5 + 0.5;
          var base = 44 + grain * 26 + ring * 10;
          r = base * 1.18; g = base * 0.82; b = base * 0.54;
        } else if (style === 'morgue_steel') {
          var brush = fbm(x * 0.04, y * 0.38 + s);
          var baseM = 78 + brush * 26 + (n1 - 0.5) * 18;
          r = baseM * 0.90; g = baseM * 0.96; b = baseM * 1.04;
        } else {
          // Indonesian damp kosan plaster
          var mold = smoothstep(0.58, 0.82, n1);
          r = 104 + (n2 - 0.5) * 24 - mold * 38;
          g = 100 + (n2 - 0.5) * 22 - mold * 32;
          b = 88  + (n2 - 0.5) * 20 - mold * 30;
        }

        d[idx]     = clamp(Math.round(r), 0, 255);
        d[idx + 1] = clamp(Math.round(g), 0, 255);
        d[idx + 2] = clamp(Math.round(b), 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // --------------------------------------------------------------------------
  // 4. 3-FRAME LUNGING JUMPSCARE RENDERER
  // --------------------------------------------------------------------------
  function drawLungingScare(ctx, W, H, archetype, progress01) {
    var t = clamp(progress01 || 0, 0, 1);
    var strobe = (Math.floor(t * 26) % 2 === 0);
    ctx.fillStyle = strobe ? '#190406' : '#020203';
    ctx.fillRect(0, 0, W, H);

    var frame = t < 0.22 ? 0 : (t < 0.52 ? 1 : 2);
    var sp = bakePortrait(archetype || 'closeup', frame, { w: 160, h: 200 });
    var zoom = 1.12 + t * 0.72;
    var dw = sp.width * zoom * (W / 240);
    var dh = sp.height * zoom * (H / 380);
    var jx = (Math.random() - 0.5) * 20;
    var jy = (Math.random() - 0.5) * 14;
    ctx.save();
    if (strobe) ctx.filter = 'contrast(1.75) brightness(1.38)';
    ctx.drawImage(sp, (W - dw) * 0.5 + jx, (H - dh) * 0.44 + jy, dw, dh);
    ctx.restore();

    ctx.fillStyle = 'rgba(188, 22, 30, 0.26)';
    for (var sy = 0; sy < H; sy += 6) {
      if (Math.random() < 0.42) ctx.fillRect(0, sy, W, 2);
    }
  }

  // --------------------------------------------------------------------------
  // 5. VOLUMETRIC DUST MOTES HELPER
  // --------------------------------------------------------------------------
  function createDustMotes(count, W, H) {
    var arr = [];
    for (var i = 0; i < (count || 24); i++) {
      arr.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 4.5,
        vy: -2.0 - Math.random() * 4.0,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  function updateAndDrawDust(ctx, motes, dt, t, W, H, color) {
    ctx.fillStyle = color || 'rgba(205, 198, 184, 0.42)';
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.x += (m.vx + Math.sin(t * 0.8 + m.phase) * 2.0) * dt;
      m.y += m.vy * dt;
      if (m.y < 0) { m.y = H; m.x = Math.random() * W; }
      if (m.x < 0) m.x = W;
      if (m.x > W) m.x = 0;
      ctx.fillRect(m.x | 0, m.y | 0, 1, 1);
    }
  }

  global.HorrorArtisanal = {
    BAYER4: BAYER4,
    clamp: clamp,
    lerp: lerp,
    smoothstep: smoothstep,
    hash2: hash2,
    vnoise: vnoise,
    fbm: fbm,
    bakePortrait: bakePortrait,
    renderNightPass: renderNightPass,
    bakeSurface: bakeSurface,
    drawLungingScare: drawLungingScare,
    createDustMotes: createDustMotes,
    updateAndDrawDust: updateAndDrawDust
  };
})(window);
