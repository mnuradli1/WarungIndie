/* ============================================================================
   KAMAR 07 — Kosan Bu Ratna (10x Loop Artisanal Horror Engine)
   Loop 1: Panoramic damp plaster, cobwebs, living wall clock, dust motes, jacket
   Loop 2: 2-frame uncanny ghost portraits, articulated fingers, bovenlicht eyes
   Loop 3: Real-time lightning tralis wall shadows, dual-cone LED, RGB aberration
   Loop 4: Swipe-up/down phone gestures, tactile bolt-brace progress bar
   Loop 5: Head-tracked 3D binaural audio, corridor footsteps, bolt slams, tokek
   Loop 6: Door struggle slams, peripheral hallucinations, 03:33 clock anomaly
   Loop 7: Procedural night-camera WA photo evidence bubbles + 5th secret note
   Loop 8: 0.35s dread-beat camera-snap jumpscare choreography + Dawn sequence
   ============================================================================ */
(function () {
  'use strict';

  var AudioEng = window.Kamar07Audio;
  var META_KEY = 'kamar07_meta_v1';

  var VW = 240;
  var VH = 380;
  var PAN_W = 720;
  var PAN_H = 380;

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

  // ==========================================================================
  // DOM REFERENCES
  // ==========================================================================
  var $ = function (id) { return document.getElementById(id); };
  var elShell       = $('phone-shell');
  var canvas        = $('room-canvas');
  var ctx           = canvas.getContext('2d', { alpha: false });
  var elEdgeLeft    = $('edge-left');
  var elEdgeRight   = $('edge-right');
  var elEdgeTop     = $('edge-top');

  var elHudTop      = $('hud-top');
  var elGameClock   = $('game-clock');
  var elHudZone     = $('hud-zone');
  var elMicDot      = $('mic-live-dot');
  var elHudBpm      = $('hud-bpm');
  var elHudBat      = $('hud-bat');
  var btnMute       = $('btn-mute');
  var icoSoundOn    = $('ico-sound-on');
  var icoSoundOff   = $('ico-sound-off');
  var btnNoteQuick  = $('btn-note-quick');

  var elRoomCaption = $('room-caption');
  var elNotifPill   = $('notif-pill');
  var elNotifSender = $('notif-sender');
  var elNotifPrev   = $('notif-preview');
  var elNotifTime   = $('notif-time');
  var btnPanLeft    = $('btn-pan-left');
  var btnPanRight   = $('btn-pan-right');
  var btnGyroCenter = $('btn-gyro-recenter');
  var elEyesCaption = $('eyes-caption');

  var elRoomDeck    = $('room-deck');
  var btnFlash      = $('btn-flash');
  var elFlashSub    = $('flash-sub');
  var elFlashCd     = $('flash-cd-bar');
  var btnBolt       = $('btn-bolt');
  var elBoltSub     = $('bolt-sub');
  var elBoltBar     = $('bolt-bar');
  var btnEyes       = $('btn-eyes');
  var elEyesSub     = $('eyes-sub');
  var elEyesBar     = $('eyes-bar');
  var btnSwitchHp   = $('switch-hp');
  var elDotHp       = $('dot-hp');

  var elViewHp      = $('view-hp');
  var elRpClock     = $('rp-clock');
  var elRpCarrier   = $('rp-carrier');
  var elRpBat       = $('rp-bat');
  var elHpLeakBar   = $('hp-sensory-bar');
  var elHpLeakText  = $('hp-sensory-text');
  var elBadgeChat   = $('badge-chat');
  var elBadgeRules  = $('badge-rules');
  var elBadgeCalls  = $('badge-calls');
  var elTabChat     = $('tab-chat');
  var elTabRules    = $('tab-pantangan');
  var elTabCalls    = $('tab-panggilan');
  var elPillUnknown = $('pill-unknown');
  var elPillUnkLbl  = $('pill-unknown-label');
  var elUnreadGrup  = $('unread-grup');
  var elUnreadRatna = $('unread-buratna');
  var elUnreadUnk   = $('unread-unknown');
  var elChatMsgs    = $('chat-messages');
  var elTyping      = $('typing-indicator');
  var elTypingName  = $('typing-name');
  var elQuickReplies= $('quick-replies');
  var elRulesList   = $('rules-list');
  var elSignalStat  = $('signal-status');
  var elCallLogList = $('call-log-list');
  var btnSwitchRoom = $('switch-kamar');
  var elDotKamar    = $('dot-kamar');

  var elStartScreen = $('screen-start');
  var btnMicToggle  = $('btn-mic-toggle');
  var elMicLbl      = $('mic-chip-lbl');
  var btnGyroToggle = $('btn-gyro-toggle');
  var elGyroLbl     = $('gyro-chip-lbl');
  var elRealClock   = $('real-clock-label');
  var elRetMemory   = $('returning-memory');
  var btnStart      = $('btn-start');

  var elCallOverlay = $('overlay-call');
  var elCallNet = elCallOverlay.querySelector('.call-net');
  var elCallName    = $('call-caller-name');
  var elCallSub     = $('call-caller-sub');
  var elCallWhisper = $('call-active-whisper');
  var elCallBtnsR   = $('call-buttons-ringing');
  var elCallBtnsC   = $('call-buttons-connected');
  var btnCallReject = $('btn-call-reject');
  var btnCallAccept = $('btn-call-accept');
  var btnCallHangup = $('btn-call-hangup');

  var elModalNote   = $('modal-note');
  var btnCloseNote  = $('btn-close-note');
  var elPauseRules  = $('pause-rules-list');
  var elOverlayMeta = $('overlay-meta');
  var elMetaMsg     = $('meta-message');
  var btnMetaClose  = $('btn-meta-dismiss');

  var elGameOver    = $('screen-gameover');
  var elGoTime      = $('gameover-time');
  var elGoCause     = $('gameover-cause');
  var elGoTip       = $('gameover-tip');
  var elGoStats     = $('gameover-stats');
  var btnRetry      = $('btn-retry');

  var elVictory     = $('screen-victory');
  var elVicBadge    = $('victory-badge');
  var elVicTitle    = $('victory-title');
  var elVicEpilogue = $('victory-epilogue');
  var elVicChatHead = $('victory-chat-head');
  var elVicChatBody = $('victory-chat-body');
  var elVicEndings  = $('victory-endings-bar');
  var elVicStats    = $('victory-stats');
  var btnPlayAgain  = $('btn-play-again');

  // ==========================================================================
  // PERSISTENT META MEMORY & SENSORS
  // ==========================================================================
  function loadMeta() {
    try {
      var raw = localStorage.getItem(META_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.endings)) parsed.endings = [];
        return parsed;
      }
    } catch (e) {}
    return { deaths: 0, wins: 0, lastCause: '', endings: [] };
  }

  function saveMeta(m) {
    try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (e) {}
  }

  var meta = loadMeta();
  var micSensor = window.HorrorMic ? window.HorrorMic.create() : null;
  var gyroSensor = window.HorrorGyro ? window.HorrorGyro.create({ maxDeg: 30, smooth: 0.20 }) : null;

  // ==========================================================================
  // LOOP 1: PRE-BAKED PROCEDURAL BEDROOM PANORAMA (720 x 380)
  // ==========================================================================
  var panoCanvas = document.createElement('canvas');
  panoCanvas.width = PAN_W;
  panoCanvas.height = PAN_H;
  var panoCtx = panoCanvas.getContext('2d', { willReadFrequently: true });

  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = VW;
  sceneCanvas.height = VH;
  var sceneCtx = sceneCanvas.getContext('2d', { willReadFrequently: true });
  var outImg = ctx.createImageData(VW, VH);
  window.HorrorArtisanal?.fitCamera?.(sceneCtx,ctx,outImg);

  function bakeBedroomPanorama() {
    var img = panoCtx.createImageData(PAN_W, PAN_H);
    var d = img.data;
    var ceilY = 66;
    var floorY = 294;

    for (var y = 0; y < PAN_H; y++) {
      for (var x = 0; x < PAN_W; x++) {
        var idx = (y * PAN_W + x) * 4;
        var r = 0, g = 0, b = 0;

        var distCorner1 = Math.abs(x - 236);
        var distCorner2 = Math.abs(x - 488);
        var cornerAO = 1.0 - 0.44 * Math.exp(-distCorner1 * 0.052) - 0.44 * Math.exp(-distCorner2 * 0.052);

        if (y < ceilY) {
          var depth = (ceilY - y) / ceilY;
          var stain = fbm(x * 0.022, y * 0.055);
          var mold = smoothstep(0.56, 0.80, fbm(x * 0.055 + 4, y * 0.09));
          r = (60 + stain * 24 - mold * 28) * (0.52 + 0.48 * (1 - depth));
          g = (58 + stain * 22 - mold * 22) * (0.52 + 0.48 * (1 - depth));
          b = (52 + stain * 18 - mold * 24) * (0.52 + 0.48 * (1 - depth));

          var rafterX = ((x - 360) * (1 + depth * 0.38)) + 360;
          if (Math.abs(rafterX % 90) < 4 || Math.abs(y - 24) < 2 || Math.abs(y - 50) < 2) {
            r *= 0.40; g *= 0.36; b *= 0.33;
          }
          if (y > ceilY - 6) {
            var sh = (y - (ceilY - 6)) / 6;
            r *= (1 - sh * 0.56); g *= (1 - sh * 0.56); b *= (1 - sh * 0.56);
          }
        } else if (y > floorY) {
          var fy = (y - floorY) / (PAN_H - floorY);
          var perspZ = 1.0 / (fy + 0.14);
          var tileU = (x - 360) * perspZ * 0.015;
          var tileV = perspZ * 0.32;
          var grout = (Math.abs((tileU % 1 + 1) % 1) < 0.045) || (Math.abs((tileV % 1 + 1) % 1) < 0.055);
          var grime = fbm(x * 0.04, y * 0.06);
          var shade = (0.34 + fy * 0.48) * (0.76 + grime * 0.34);
          r = 56 * shade; g = 58 * shade; b = 56 * shade;
          if (grout) { r *= 0.36; g *= 0.36; b *= 0.38; }
          if (y < floorY + 8) {
            var bsh = 1 - (y - floorY) / 8;
            r *= (1 - bsh * 0.55); g *= (1 - bsh * 0.55); b *= (1 - bsh * 0.55);
          }
        } else {
          var n1 = fbm(x * 0.025, y * 0.025);
          var n2 = fbm(x * 0.09 + 11, y * 0.09 + 3);
          var dampRise = smoothstep(floorY - 78, floorY, y) * (0.38 + 0.62 * n1);
          var plasterPatch = smoothstep(0.60, 0.78, n1) * 0.24;
          var vGrad = 0.72 + 0.28 * Math.sin(((y - ceilY) / (floorY - ceilY)) * Math.PI);

          r = (114 + (n2 - 0.5) * 26 - dampRise * 44 - plasterPatch * 30) * vGrad * cornerAO;
          g = (110 + (n2 - 0.5) * 24 - dampRise * 38 - plasterPatch * 26) * vGrad * cornerAO;
          b = (95  + (n2 - 0.5) * 22 - dampRise * 36 - plasterPatch * 24) * vGrad * cornerAO;

          if (y > floorY - 9) {
            r = 38 * cornerAO; g = 30 * cornerAO; b = 24 * cornerAO;
          }
        }

        d[idx]     = clamp(r, 0, 255);
        d[idx + 1] = clamp(g, 0, 255);
        d[idx + 2] = clamp(b, 0, 255);
        d[idx + 3] = 255;
      }
    }
    panoCtx.putImageData(img, 0, 0);

    // Hairline plaster cracks
    panoCtx.strokeStyle = 'rgba(18, 16, 13, 0.58)';
    panoCtx.lineWidth = 1;
    var cracks = [
      [[42, 72], [48, 94], [44, 118], [52, 134]],
      [[208, 86], [216, 112], [212, 148], [218, 174]],
      [[454, 78], [460, 108], [452, 136]],
      [[512, 92], [506, 126], [514, 162]]
    ];
    for (var ci = 0; ci < cracks.length; ci++) {
      panoCtx.beginPath();
      panoCtx.moveTo(cracks[ci][0][0], cracks[ci][0][1]);
      for (var cj = 1; cj < cracks[ci].length; cj++) panoCtx.lineTo(cracks[ci][cj][0], cracks[ci][cj][1]);
      panoCtx.stroke();
    }

    // Subtle corner cobwebs near ceiling junctions (x=236 & x=488)
    panoCtx.strokeStyle = 'rgba(165, 160, 150, 0.16)';
    panoCtx.lineWidth = 0.8;
    var webCorners = [236, 488];
    for (var wi0 = 0; wi0 < webCorners.length; wi0++) {
      var cx0 = webCorners[wi0];
      for (var wr = 8; wr <= 26; wr += 6) {
        panoCtx.beginPath();
        panoCtx.arc(cx0, 66, wr, 0.15, Math.PI - 0.15);
        panoCtx.stroke();
      }
    }

    // ---- ZONE 0: BARRED WINDOW FRAME + OUTLET + CHARGER ----
    panoCtx.fillStyle = '#1d1c19';
    panoCtx.fillRect(36, 78, 166, 164);
    panoCtx.fillStyle = '#36322b';
    panoCtx.fillRect(36, 234, 166, 11);
    panoCtx.fillStyle = '#121214';
    panoCtx.fillRect(42, 84, 154, 150);

    // Curtain rod
    panoCtx.fillStyle = '#2d2824';
    panoCtx.fillRect(10, 70, 200, 4);

    // Wall outlet & dangling charger cord
    panoCtx.fillStyle = '#7c786e';
    panoCtx.fillRect(208, 224, 14, 18);
    panoCtx.fillStyle = '#161616';
    panoCtx.fillRect(212, 229, 2, 4);
    panoCtx.fillRect(216, 229, 2, 4);
    panoCtx.strokeStyle = '#141416';
    panoCtx.lineWidth = 1.5;
    panoCtx.beginPath();
    panoCtx.moveTo(215, 234);
    panoCtx.quadraticCurveTo(222, 268, 206, 294);
    panoCtx.stroke();

    // Hanging dark jacket/towel on wall peg left of wardrobe (classic paranoid silhouette!)
    panoCtx.fillStyle = '#2d2722';
    panoCtx.fillRect(246, 134, 6, 4);
    panoCtx.fillStyle = '#181a1e';
    panoCtx.beginPath();
    panoCtx.moveTo(249, 136);
    panoCtx.lineTo(239, 154);
    panoCtx.lineTo(237, 214);
    panoCtx.lineTo(256, 218);
    panoCtx.lineTo(260, 152);
    panoCtx.closePath();
    panoCtx.fill();
    panoCtx.strokeStyle = 'rgba(0,0,0,0.48)';
    panoCtx.beginPath(); panoCtx.moveTo(247, 140); panoCtx.lineTo(244, 214); panoCtx.stroke();

    // ---- ZONE 1: OLD TEAK WARDROBE + CALENDAR + CLOCK BASE ----
    panoCtx.fillStyle = 'rgba(0,0,0,0.58)';
    panoCtx.fillRect(272, 96, 12, 202);
    panoCtx.fillRect(416, 96, 10, 202);

    var wImg = panoCtx.getImageData(280, 92, 138, 202);
    var wd = wImg.data;
    for (var wy = 0; wy < 202; wy++) {
      for (var wx = 0; wx < 138; wx++) {
        var wi = (wy * 138 + wx) * 4;
        var grain = fbm(wx * 0.24, wy * 0.035);
        var plank = Math.sin(wx * 0.35 + grain * 5.0) * 0.5 + 0.5;
        var base = 42 + grain * 26 + plank * 10;
        if (wy < 10) base *= 0.72;
        if (wy > 192) base *= 0.55;
        if (wx > 78 && wx < 126 && wy > 22 && wy < 178) base *= 0.84;
        wd[wi]     = clamp(base * 1.15, 0, 255);
        wd[wi + 1] = clamp(base * 0.80, 0, 255);
        wd[wi + 2] = clamp(base * 0.54, 0, 255);
        wd[wi + 3] = 255;
      }
    }
    panoCtx.putImageData(wImg, 280, 92);

    panoCtx.strokeStyle = '#18110b';
    panoCtx.lineWidth = 2;
    panoCtx.strokeRect(280, 92, 138, 202);
    panoCtx.beginPath(); panoCtx.moveTo(349, 102); panoCtx.lineTo(349, 290); panoCtx.stroke();
    panoCtx.strokeStyle = 'rgba(0,0,0,0.45)';
    panoCtx.lineWidth = 1;
    panoCtx.strokeRect(358, 114, 48, 156);
    panoCtx.fillStyle = '#8b7346';
    panoCtx.fillRect(354, 186, 4, 14);
    panoCtx.fillStyle = '#120d08';
    panoCtx.fillRect(355, 191, 2, 5);

    // Cardboard box on top of wardrobe
    panoCtx.fillStyle = '#5a4a38';
    panoCtx.fillRect(352, 70, 56, 22);
    panoCtx.fillStyle = '#3c3024';
    panoCtx.fillRect(352, 70, 56, 5);
    panoCtx.strokeStyle = '#241b13';
    panoCtx.strokeRect(352, 70, 56, 22);

    // Wall calendar (date 7 circled in red!)
    panoCtx.fillStyle = '#8e887a';
    panoCtx.fillRect(434, 128, 34, 46);
    panoCtx.fillStyle = '#5c2824';
    panoCtx.fillRect(434, 128, 34, 12);
    panoCtx.fillStyle = '#282622';
    for (var gy = 146; gy < 168; gy += 6) {
      for (var gx = 438; gx < 464; gx += 6) panoCtx.fillRect(gx, gy, 3, 3);
    }
    panoCtx.strokeStyle = '#9e262c';
    panoCtx.lineWidth = 1.2;
    panoCtx.beginPath(); panoCtx.arc(452, 153, 5, 0, Math.PI * 2); panoCtx.stroke();

    // Wall clock body (hands drawn dynamically in render() so they tick & glitch!)
    panoCtx.fillStyle = '#2b2824';
    panoCtx.beginPath(); panoCtx.arc(451, 98, 14, 0, Math.PI * 2); panoCtx.fill();
    panoCtx.fillStyle = '#8d887a';
    panoCtx.beginPath(); panoCtx.arc(451, 98, 11, 0, Math.PI * 2); panoCtx.fill();

    // ---- ZONE 2: PINTU 07 (KUSEN, BOVENLICHT, PLYWOOD LEAF, 07 PLATE) ----
    panoCtx.fillStyle = '#241a13';
    panoCtx.fillRect(524, 70, 154, 224);
    panoCtx.strokeStyle = '#110b07';
    panoCtx.lineWidth = 2;
    panoCtx.strokeRect(524, 70, 154, 224);

    // Upper bovenlicht opening (louver slats + peering eyes rendered dynamically!)
    panoCtx.fillStyle = '#0a0808';
    panoCtx.fillRect(534, 76, 134, 20);

    var dImg = panoCtx.getImageData(534, 100, 134, 188);
    var dd = dImg.data;
    for (var dy = 0; dy < 188; dy++) {
      for (var dx = 0; dx < 134; dx++) {
        var di = (dy * 134 + dx) * 4;
        var dg = fbm(dx * 0.2, dy * 0.03);
        var db = 48 + dg * 26 + Math.sin(dx * 0.25 + dg * 4) * 6;
        if ((dx > 18 && dx < 116 && dy > 16 && dy < 78) ||
            (dx > 18 && dx < 116 && dy > 96 && dy < 168)) db *= 0.82;
        dd[di]     = clamp(db * 1.18, 0, 255);
        dd[di + 1] = clamp(db * 0.82, 0, 255);
        dd[di + 2] = clamp(db * 0.56, 0, 255);
        dd[di + 3] = 255;
      }
    }
    panoCtx.putImageData(dImg, 534, 100);

    panoCtx.strokeStyle = '#150e09';
    panoCtx.lineWidth = 1.5;
    panoCtx.strokeRect(552, 116, 98, 62);
    panoCtx.strokeRect(552, 196, 98, 72);

    // Crooked metal "07" plate
    panoCtx.save();
    panoCtx.translate(601, 138);
    panoCtx.rotate(-0.04);
    panoCtx.fillStyle = '#2c251d';
    panoCtx.fillRect(-16, -9, 32, 18);
    panoCtx.strokeStyle = '#725d3b';
    panoCtx.lineWidth = 1;
    panoCtx.strokeRect(-16, -9, 32, 18);
    panoCtx.fillStyle = '#b49b6c';
    panoCtx.font = 'bold 11px "Courier New", monospace';
    panoCtx.textAlign = 'center';
    panoCtx.textBaseline = 'middle';
    panoCtx.fillText('07', 0, 1);
    panoCtx.restore();

    // Scratch marks inside Door 07
    panoCtx.strokeStyle = 'rgba(130, 110, 88, 0.35)';
    panoCtx.lineWidth = 1;
    for (var s = 0; s < 5; s++) {
      panoCtx.beginPath();
      panoCtx.moveTo(548 + s * 2.5, 184 + s * 2);
      panoCtx.lineTo(553 + s * 2.5, 204 + s * 1.5);
      panoCtx.stroke();
    }

    panoCtx.fillStyle = '#060403';
    panoCtx.fillRect(534, 288, 134, 6);

    // Light switch plate left of door
    panoCtx.fillStyle = '#8b867a';
    panoCtx.fillRect(500, 182, 12, 18);
    panoCtx.fillStyle = '#5c5850';
    panoCtx.fillRect(503, 186, 6, 9);
  }

  // Build the furniture and water damage once. The mirror is lit and populated live.
  function distressBedroom(g) {
    g.save();
    for (var i = 0; i < 1150; i++) {
      var x = Math.floor(hash2(i, 31) * PAN_W);
      var y = 66 + Math.floor(hash2(i, 71) * 12);
      var leak = fbm(x / 38, 9);
      g.fillStyle = 'rgba(27,24,13,' + (0.04 + hash2(i, 72) * .18) + ')';
      g.fillRect(x, y, 1, Math.pow(leak, 3) * hash2(i, 41) * 150);
    }
    // Tongue-and-groove joinery, worn gilt fillets and rubbed corners.
    function bevel(x, y, w, h) {
      g.fillStyle = '#221711'; g.fillRect(x - 4, y - 4, w + 8, 4);
      g.fillRect(x - 4, y, 4, h + 3);
      g.strokeStyle = '#9a7751'; g.strokeRect(x, y, w, h);
      g.strokeStyle = '#372418'; g.strokeRect(x + 2, y + 2, w - 4, h - 4);
      g.strokeStyle = '#765138'; g.strokeRect(x + 3, y + 3, w - 6, h - 6);
    }
    bevel(289, 114, 52, 157); bevel(359, 114, 48, 157);
    bevel(552, 116, 98, 62); bevel(552, 196, 98, 72);
    // Carved kawung on the old teak leaf. This section travels with the hinge.
    g.save();
    for(var face of [[294,119,42,147],[557,121,88,52],[557,201,88,62]]){
      var [left,top,w,h]=face;
      var shade=g.createLinearGradient(left,0,left+w,0);
      shade.addColorStop(0,'#140701a8');shade.addColorStop(.28,'#d4914d26');
      shade.addColorStop(.7,'#613b2312');shade.addColorStop(1,'#120c085d');
      g.fillStyle=shade;g.fillRect(left,top,w,h);
      for(var grain=0;grain<w;grain++){
        var u=left+grain,v=top+h*hash2(u,6)*.55;
        var flow=2.2*Math.sin(grain*.15)+hash2(u,17)*2;
        g.strokeStyle=hash2(u,22)>.34?'#22130738':'#c8915b32';g.lineWidth=.6;
        g.beginPath();g.moveTo(u,v);g.bezierCurveTo(u-flow,v+10,u+flow,v+16,u,top+h*(.62+.38*hash2(u,11)));g.stroke();
      }
      g.strokeStyle='#1e0e0a89';g.lineWidth=2;g.strokeRect(left,top,w,h);
      g.strokeStyle='#bd8d5873';g.lineWidth=.7;g.strokeRect(left+1,top+1,w-2,h-2);
    }
    for(var pos of [[315,134],[315,249],[601,232]]){
      g.save();g.translate(pos[0],pos[1]);
      for(var petal=0;petal<4;petal++){
        var relief=g.createLinearGradient(2,4,10,9);
        relief.addColorStop(0,'#28160c');relief.addColorStop(.52,'#986237');relief.addColorStop(1,'#462915');
        g.fillStyle=relief;g.strokeStyle='#28160c';g.lineWidth=1;
        g.beginPath();g.ellipse(6,6,4.5,8,-.78,0,6.29);g.fill();g.stroke();
        g.fillStyle='#321b0d';g.beginPath();g.ellipse(7,7,1.5,3,-.78,0,6.29);g.fill();
        g.rotate(Math.PI/2);
      }
      g.fillStyle='#956237';g.beginPath();g.arc(0,0,2,0,6.29);g.fill();
      g.restore();
    }
    // Tarnished pair of brass pulls and the shadow at each mounting post.
    for(var post of [344,356]){
      for(var y0 of [185,207]){
        g.fillStyle='#23160f';g.beginPath();g.ellipse(post,y0,3,4,0,0,6.29);g.fill();
        g.fillStyle='#936737';g.fillRect(post-2,y0-2,4,4);g.fillStyle='#e6bf7c';g.fillRect(post-2,y0-2,3,1);
      }
      g.fillStyle='#1d0b068c';g.fillRect(post+1,186,3,22);
      g.fillStyle='#8c673d';g.fillRect(post-1,185,2.5,22);g.fillStyle='#e2b569';g.fillRect(post-1,188,.8,13);
    }
    g.restore();
    for (var k = 0; k < 7; k++) {
      g.fillStyle = ['#171110','#9a6e44','#59412c','#372719','#815537','#372518','#190f0a'][k];
      g.fillRect(274 + k, 90 + k, 151 - k * 2, 2);
    }
    // Old silvered glass. Reflected window and grille stop short of the damaged edges.
    var silver = g.createLinearGradient(362, 118, 398, 242);
    silver.addColorStop(0, '#222a2e'); silver.addColorStop(.46, '#657678'); silver.addColorStop(1, '#141615');
    g.fillStyle = silver; g.fillRect(363, 118, 40, 149);
    g.fillStyle = '#718582'; g.fillRect(364, 135, 22, 72);
    g.fillStyle = '#30393a'; g.fillRect(364, 157, 23, 3); g.fillRect(364, 184, 23, 3);
    for (var j=0;j<3;j++) g.fillRect(366 + 8*j, 135, 2, 72);
    for (var p=0;p<440;p++) {
      var age = hash2(p,19);
      g.fillStyle = age>.35 ? 'rgba(24,24,18,.45)' : 'rgba(191,189,159,.34)';
      g.fillRect((p%2 ? 403 : 363)+(p%2 ? -1:1)*Math.pow(hash2(p,22),3)*12,118+hash2(p,25)*148,1,1+age*3);
    }
    g.strokeStyle='rgba(180,203,195,.5)';g.lineWidth=.6;
    g.beginPath();g.moveTo(401,124);g.lineTo(387,138);g.lineTo(391,143);g.lineTo(375,179);
    g.lineTo(378,194);g.lineTo(363,221);g.moveTo(375,179);g.lineTo(398,166);g.stroke();
    // The tenant's torn instant photograph hangs from a short cord on the other panel.
    g.translate(315,176);g.rotate(-.16);
    g.fillStyle='#201813';g.fillRect(-11,-13,26,36);
    g.fillStyle='#b7ae90';g.fillRect(-13,-15,26,35);
    g.fillStyle='#353334';g.fillRect(-11,-13,22,26);
    g.drawImage(window.HorrorArtisanal.bakePortrait('shadow',0),-11,-13,22,26);
    g.fillStyle='#967351';g.fillRect(-6,-18,12,5);
    g.strokeStyle='#271913';g.lineWidth=1;g.beginPath();g.moveTo(-8,-6);g.lineTo(7,5);g.moveTo(-6,-2);g.lineTo(8,6);g.stroke();
    g.restore();
  }

  function bakeGhostPortrait(kind, frame) {
    var arch = { window:'corpse', ceiling:'old_woman', wardrobe:'kuntilanak', closeup:'kuntilanak' }[kind];
    return window.HorrorArtisanal.bakePortrait(arch, frame, kind==='closeup' ? {w:160,h:200} : {w:92,h:116});
  }

  // ==========================================================================
  // LOOP 7: PROCEDURAL GRAINY NIGHT-CAMERA WA PHOTO EVIDENCE ATTACHMENTS!
  // ==========================================================================
  function bakeWaEvidencePhoto(kind) {
    var W = 180, H = 122;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var p = c.getContext('2d', { willReadFrequently: true });

    if (kind === 'corridor') {
      // Grainy photo taken from Kamar 06 looking down the dark kosan corridor at Door 07!
      p.fillStyle = '#08090a';
      p.fillRect(0, 0, W, H);
      // Perspective corridor walls & floor
      p.fillStyle = '#181714';
      p.beginPath(); p.moveTo(0, 0); p.lineTo(54, 24); p.lineTo(54, 96); p.lineTo(0, H); p.fill();
      p.fillStyle = '#151412';
      p.beginPath(); p.moveTo(W, 0); p.lineTo(126, 24); p.lineTo(126, 96); p.lineTo(W, H); p.fill();
      // Floor tiles
      p.fillStyle = '#1d1c19';
      p.beginPath(); p.moveTo(0, H); p.lineTo(54, 96); p.lineTo(126, 96); p.lineTo(W, H); p.fill();
      // Dim warm yellow corridor bulb overhead
      var bulb = p.createRadialGradient(90, 16, 2, 90, 24, 62);
      bulb.addColorStop(0, 'rgba(215, 168, 86, 0.72)');
      bulb.addColorStop(0.5, 'rgba(130, 96, 48, 0.20)');
      bulb.addColorStop(1, 'rgba(0,0,0,0)');
      p.fillStyle = bulb;
      p.fillRect(0, 0, W, H);
      // Far Door 07 at end of hallway
      p.fillStyle = '#241911';
      p.fillRect(66, 28, 48, 68);
      p.strokeStyle = '#0c0805'; p.strokeRect(66, 28, 48, 68);
      p.fillStyle = '#9c8456';
      p.font = 'bold 9px monospace'; p.textAlign = 'center';
      p.fillText('07', 90, 48);
      // Wet dark puddle & faint bare footprints leading right to Door 07!
      p.fillStyle = 'rgba(4, 5, 6, 0.85)';
      p.beginPath(); p.ellipse(90, 102, 24, 6, 0, 0, Math.PI * 2); p.fill();
      p.fillRect(80, 108, 6, 8);
      p.fillRect(94, 111, 6, 8);
      // Barely-visible tall dark shadow hunched in the left corridor recess!
      p.fillStyle = 'rgba(2, 2, 4, 0.92)';
      p.beginPath(); p.ellipse(42, 64, 11, 28, 0.08, 0, Math.PI * 2); p.fill();
    } else {
      // TERRIFYING POV PHOTO: Taken from INSIDE the dark wardrobe gap looking OUT at your bed!!
      p.fillStyle = '#050608';
      p.fillRect(0, 0, W, H);
      // Pale blue-lit room glimpse through vertical wooden gap (center 60..124)
      var gapGrad = p.createLinearGradient(60, 0, 124, H);
      gapGrad.addColorStop(0, '#181c20');
      gapGrad.addColorStop(1, '#0c0e11');
      p.fillStyle = gapGrad;
      p.fillRect(58, 0, 64, H);
      // Your rumpled bed & sleeping silhouette illuminated by phone screen glow!
      p.fillStyle = '#232830';
      p.beginPath();
      p.moveTo(58, 86); p.quadraticCurveTo(92, 68, 122, 82); p.lineTo(122, H); p.lineTo(58, H);
      p.fill();
      // Tiny glowing phone screen rectangle in your hands!
      var phoneGlow = p.createRadialGradient(90, 74, 2, 90, 74, 24);
      phoneGlow.addColorStop(0, 'rgba(180, 220, 235, 0.65)');
      phoneGlow.addColorStop(1, 'rgba(0,0,0,0)');
      p.fillStyle = phoneGlow;
      p.fillRect(58, 44, 64, 56);
      p.fillStyle = '#b4dce8';
      p.fillRect(86, 71, 8, 5);
      // Dark wooden wardrobe door panels framing left & right foreground
      p.fillStyle = '#090604';
      p.fillRect(0, 0, 58, H);
      p.fillRect(122, 0, 58, H);
      // Subtle pale fingers resting on the inner door frame in foreground!
      p.fillStyle = '#5c5a54';
      p.fillRect(54, 48, 7, 3);
      p.fillRect(54, 54, 8, 3);
      p.fillRect(54, 60, 7, 3);
    }

    // Apply gritty low-light phone-camera grain & Bayer dither
    var id = p.getImageData(0, 0, W, H);
    var d = id.data;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var i = (y * W + x) * 4;
        var n = (hash2(x * 3, y * 5) - 0.5) * 24 + BAYER4[(y & 3) * 4 + (x & 3)] * 10;
        d[i]     = clamp(Math.round(d[i] + n), 0, 255) & 248;
        d[i + 1] = clamp(Math.round(d[i + 1] + n), 0, 255) & 248;
        d[i + 2] = clamp(Math.round(d[i + 2] + n * 1.1), 0, 255) & 248;
      }
    }
    p.putImageData(id, 0, 0);
    return c.toDataURL('image/png');
  }

  var SPRITES = {
    window:   [],
    wardrobe: [],
    ceiling:  [],
    closeup:  []
  };
  var WA_PHOTOS = {
    corridor: '',
    wardrobe_pov: ''
  };

  function initProceduralAssets() {
    bakeBedroomPanorama();
    distressBedroom(panoCtx);
    SPRITES.window   = [bakeGhostPortrait('window', 0),   bakeGhostPortrait('window', 1)];
    SPRITES.wardrobe = [bakeGhostPortrait('wardrobe', 0), bakeGhostPortrait('wardrobe', 1)];
    SPRITES.ceiling  = [bakeGhostPortrait('ceiling', 0),  bakeGhostPortrait('ceiling', 1)];
    SPRITES.closeup  = [
      bakeGhostPortrait('closeup', 0),
      bakeGhostPortrait('closeup', 1),
      bakeGhostPortrait('closeup', 2)
    ];
    WA_PHOTOS.corridor = bakeWaEvidencePhoto('corridor');
    WA_PHOTOS.wardrobe_pov = bakeWaEvidencePhoto('wardrobe_pov');
  }

  // ==========================================================================
  // STORY CONTENT — NATURAL LOWERCASE INDONESIAN WA CHAT + PHOTO EVIDENCE
  // ==========================================================================
  var LARAS_RULES = [
    { id: 0, unlocked: true, blood: false,
      text: 'kalau bayangan di kaca jendela gak hilang pas petir mati, sorot pakai flash kamera.' },
    { id: 1, unlocked: true, blood: false,
      text: 'grendel pintu 07 agak longgar. pas gagangnya mulai diputar dari luar, tahan sampai langkahnya menjauh.' },
    { id: 2, unlocked: false, blood: false,
      text: 'pintu lemari jangan dibiarkan kebuka lebar. sorot flash sebelum kepalanya keluar.' },
    { id: 3, unlocked: false, blood: true,
      text: 'kalau gamelan pelog bunyi dari atas plafon, jangan nyalakan flash. pejamkan mata sampai sepi.' },
    { id: 4, unlocked: false, blood: true,
      text: 'kunci asli kugantung di lemari. ambil saat sepi. ikuti ukirannya saat gagang diputar.' }
  ];

  var CHAT_EVENTS = [
    { min: 1, thread: 'grup', sender: 'Rina (Kamar 06)',
      text: 'eh kamar 7 ada yg isi ya?' },
    { min: 3, thread: 'grup', sender: 'Rina (Kamar 06)',
      text: 'barusan denger suara plastik kresek dr situ, kirain tikus',
      replies: [
        { label: 'iya mbak, baru masuk malem ini', replyTag: 'polite',
          followUp: { thread: 'grup', sender: 'Rina (Kamar 06)', text: 'oh pantes. kunci jendela sama grendel pintu aman kan? hujan deres bgt' } },
        { label: '...', replyTag: 'silent',
          followUp: { thread: 'grup', sender: 'Rina (Kamar 06)', text: 'kok cuma di-read sih, serem amat jam segini' } }
      ]
    },
    { min: 14, thread: 'grup', sender: 'Dika (Kamar 05)',
      text: 'bentar, bu ratna kan pulkam ke solo dr kamis. yg ngasih kunci kamar 7 siapa?' },
    { min: 24, thread: 'grup', sender: 'Rina (Kamar 06)',
      text: 'eh serius dik? kamar 7 bukannya dikosongin sejak laras pindah mendadak bln lalu?' },
    { min: 38, thread: 'grup', sender: 'Rina (Kamar 06)', photoKey: 'corridor', photoLabel: 'IMG_0238.JPG • Lorong Lt.2',
      text: 'tadi aku sempet foto lorong dr celah pintu kamar 6, lantai depan pintu kamu basah bgt' },
    { min: 52, thread: 'buratna', sender: 'Bu Ratna',
      text: 'maaf nak baru kebaca. kamu udah di kamar? hujan gede bgt ya di sana',
      replies: [
        { label: 'bu, di luar pintu ada yg muter gagang', replyTag: 'ask_door',
          followUp: { thread: 'buratna', sender: 'Bu Ratna', text: 'jgn dibuka ya nak. tahan aja grendelnya sampai sepi. ibu udah pesen sama penghuni lain jgn keluyuran lewat jam 12' } },
        { label: 'bu, catatan di balik lemari punya laras ya?', replyTag: 'ask_laras',
          followUp: { thread: 'buratna', sender: 'Bu Ratna', text: 'kamu nemu kertas itu? disimpan aja, ikutin yg ditulis laras. jgn dinyalain lampunya sampai subuh ya' } }
      ]
    },
    { min: 76, thread: 'unknown', sender: 'Tidak Dikenal', creepy: true, unlockUnknown: true,
      text: 'pintunya jgn digrendel' },
    { min: 88, thread: 'unknown', sender: 'Tidak Dikenal', creepy: true,
      text: 'di lemari sempit bgt',
      replies: [
        { label: 'siapa ini?', replyTag: 'answered_unknown',
          followUp: { thread: 'unknown', sender: 'Tidak Dikenal', creepy: true, text: 'yg td nungguin kamu merem' } },
        { label: '(abaikan pesan)', replyTag: 'ignored_unknown', silentChoice: true }
      ]
    },
    { min: 104, thread: 'unknown', sender: 'Tidak Dikenal', creepy: true, photoKey: 'wardrobe_pov', photoLabel: 'IMG_0344.JPG • 07',
      text: 'selimut kamu geser' },
    { min: 116, thread: 'grup', sender: 'Rina (Kamar 06)',
      text: 'eh kalian denger suara gamelan gak sih? pelan bgt tp kyk dr atas plafon' },
    { min: 132, thread: 'unknown', sender: 'Tidak Dikenal', creepy: true,
      text: 'lihat bawah pintu' }
  ];

  // ==========================================================================
  // GAME STATE & RUN TIMER REGISTRY (ZERO PHANTOM TIMERS ON RETRY)
  // ==========================================================================
  var state = null;
  var runId = 0;
  var activeRunTimers = [];

  function scheduleRunTimeout(fn, delayMs) {
    var expectedRun = runId;
    var tid = setTimeout(function () {
      var idx = activeRunTimers.indexOf(tid);
      if (idx !== -1) activeRunTimers.splice(idx, 1);
      if (expectedRun !== runId) return;
      fn();
    }, delayMs);
    activeRunTimers.push(tid);
    return tid;
  }

  function clearRunTimers() {
    for (var i = 0; i < activeRunTimers.length; i++) {
      clearTimeout(activeRunTimers[i]);
    }
    activeRunTimers.length = 0;
  }

  function initRainDrops() {
    var arr = [];
    for (var i = 0; i < 44; i++) {
      arr.push({
        x: Math.random() * 154,
        y: Math.random() * 150,
        len: 7 + Math.random() * 12,
        spd: 145 + Math.random() * 95
      });
    }
    return arr;
  }

  function initDustMotes() {
    var arr = [];
    for (var i = 0; i < 26; i++) {
      arr.push({
        x: Math.random() * VW,
        y: 65 + Math.random() * 235,
        vx: (Math.random() - 0.5) * 4.5,
        vy: -2.2 - Math.random() * 4.0,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  function createInitialState() {
    var rulesCopy = LARAS_RULES.map(function (r) {
      return { id: r.id, unlocked: r.unlocked, blood: r.blood, text: r.text };
    });

    return {
      mode: 'title',            // 'title' | 'playing' | 'dread' | 'scare' | 'dawn' | 'gameover' | 'victory'
      paused: false,
      view: 'room',             // 'room' | 'hp'
      activeTab: 'chat',
      activeThread: 'grup',

      gameMin: 0,               // 0..150 -> 02:00..04:30 (~195s real)
      realSec: 0,
      firedEvents: {},
      clockGlitchFired: false,
      clockGlitchTimer: 0,
      rule5Unlocked: false,

      pan: 0.5,
      targetPan: 0.5,
      tiltY: 0,
      breathPhase: 0,
      quietTime: 0,
      printUntil: 0,
      key: {place:'wardrobe', order:Math.random()<.5 ? [-1,1,1] : [1,-1,-1], step:0, mistakes:0},
      focused: false,

      bpm: 68,
      maxBpm: 68,
      battery: 90,
      flashCd: 0,
      flashAmt: 0,
      darkBlind: 0,
      eyesClosed: false,
      eyelidAmt: 0,
      holdingBolt: false,
      boltProgress: 0,
      micSpikeWarn: 0,

      rainDrops: initRainDrops(),
      dustMotes: initDustMotes(),
      lightning: 0,
      lightningGhostShadow: false,
      nextLightning: 7 + Math.random() * 10,
      wardrobeOpen: 0.06,
      doorTwistAmt: 0,
      feetUnderDoor: 0,
      bovenEyes: 0,
      stutterTick: 0,
      entityFrame: 0,
      ghostJitterX: 0,
      ghostJitterY: 0,
      captionText: '',
      captionTimer: 0,
      dawnProgress: 0,

      // Peripheral Hallucination (corner-of-eye phantom!)
      phantom: null,            // { kind: 'under_door'|'window_flash', timer }
      nextPhantomIn: 24 + Math.random() * 14,

      // Active Threat
      threat: null,
      nextThreatIn: 13.5,
      lastThreatKind: '',
      encountersSurvived: 0,
      flashesUsed: 0,
      boltsHeld: 0,
      answeredUnknown: false,

      // Fake Call
      callActive: false,
      callConnected: false,
      callTimer: 0,
      callsTriggered: 0,
      nextCallMin: 68,
      ritual:{step:0, real:Math.random()<.5?1:2, number:Math.random()<.5?'318':'831',
        verified:0, answered:false, swapped:false, found:false},

      // Chats & Logs
      threads: {
        grup: [{ sys: true, text: 'Hari ini • 02:00' }],
        buratna: [{ sender: 'Bu Ratna', text: 'kunci kamar 7 ibu taruh bawah pot depan pintu ya nak, ibu brgkt ke solo malem ini', time: '21:42' }],
        unknown: []
      },
      unread: { grup: 0, buratna: 0, unknown: 0 },
      unknownUnlocked: false,
      pendingReplies: null,
      callLog: [{ name: 'Ibu', meta: 'Panggilan keluar • 4m', time: '22:18', missed: false }],
      rules: rulesCopy,

      // Dread-Beat & Jumpscare Choreography
      dreadTimer: 0,
      scareTimer: 0,
      scareCause: '',
      scareTip: '',
      scareEntity: 'closeup',

      nextFalseCue: 25 + Math.random() * 15,
      notifTimer: 0
    };
  }

  function formatGameClock(mins) {
    var total = 120 + Math.floor(mins);
    var hh = Math.floor(total / 60) % 24;
    var mm = total % 60;
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  function currentZone(pan) {
    if (pan < 0.32) return 'window';
    if (pan > 0.68) return 'door';
    return 'wardrobe';
  }

  function zoneLabel(z) {
    if (z === 'window') return 'JENDELA';
    if (z === 'door') return 'PINTU 07';
    return 'LEMARI';
  }

  function showCaption(text, dur) {
    state.captionText = text;
    state.captionTimer = dur || 3.4;
    elRoomCaption.textContent = text;
    elRoomCaption.hidden = false;
  }

  function triggerShake(heavy) {
    elShell.classList.remove('shake-light', 'shake-heavy');
    void elShell.offsetWidth;
    elShell.classList.add(heavy ? 'shake-heavy' : 'shake-light');
  }

  function vibrate(pattern) {
    try {
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.isActive)) {
        window.NightPulse?.(pattern);
      }
    } catch (e) {}
  }

  // ==========================================================================
  // CHAT, PHOTO BUBBLES, NOTES & RAISED PHONE UI
  // ==========================================================================
  function unlockRule(idx) {
    var r = state.rules[idx];
    if (!r || r.unlocked) return;
    r.unlocked = true;
    elBadgeRules.hidden = false;
    renderRules();
  }

  function renderRules() {
    var html = '';
    for (var i = 0; i < state.rules.length; i++) {
      var r = state.rules[i];
      if (!r.unlocked) continue;
      html += '<li class="' + (r.blood ? 'blood' : '') + '">' + r.text + '</li>';
    }
    elRulesList.innerHTML = html;
    elPauseRules.innerHTML = html;
  }

  function renderCallLog() {
    var html = '';
    for (var i = state.callLog.length - 1; i >= 0; i--) {
      var c = state.callLog[i];
      html += '<div class="call-row' + (c.missed ? ' missed' : '') + '">' +
        '<div><div class="cr-name">' + c.name + '</div><div class="cr-meta">' + c.meta + '</div></div>' +
        '<div class="cr-time">' + c.time + '</div></div>';
    }
    elCallLogList.innerHTML = html;
  }

  function updateUnreadBadges() {
    elUnreadGrup.hidden = state.unread.grup <= 0;
    elUnreadRatna.hidden = state.unread.buratna <= 0;
    elUnreadUnk.hidden = state.unread.unknown <= 0;
    var total = state.unread.grup + state.unread.buratna + state.unread.unknown;
    elBadgeChat.textContent = String(total);
    elBadgeChat.hidden = total <= 0;
    elDotHp.hidden = total <= 0;
    btnSwitchHp.classList.toggle('has-unread', total > 0);
  }

  function renderChatThread() {
    var list = state.threads[state.activeThread] || [];
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.sys) {
        html += '<div class="wa-sys">' + m.text + '</div>';
      } else {
        var cls = m.out ? 'out' : (m.creepy ? 'creepy' : 'in');
        html += '<div class="wa-msg ' + cls + '">';
        if (!m.out && m.sender) html += '<div class="wa-sender">' + m.sender + '</div>';
        if (m.photoKey && WA_PHOTOS[m.photoKey]) {
          html += '<div class="wa-photo-wrap"><img class="wa-photo" src="' + WA_PHOTOS[m.photoKey] + '" alt="foto">' +
            '<div class="wa-photo-meta"><span>' + (m.photoLabel || 'IMG.JPG') + '</span><span>HD</span></div></div>';
        }
        html += '<div>' + m.text + '</div>';
        html += '<div class="wa-time">' + (m.time || '') + '</div></div>';
      }
    }
    elChatMsgs.innerHTML = html;
    elChatMsgs.scrollTop = elChatMsgs.scrollHeight;

    if (state.pendingReplies && state.pendingReplies.thread === state.activeThread) {
      var rHtml = '';
      for (var j = 0; j < state.pendingReplies.choices.length; j++) {
        rHtml += '<button class="reply-btn" data-idx="' + j + '" type="button">' +
          state.pendingReplies.choices[j].label + '</button>';
      }
      elQuickReplies.innerHTML = rHtml;
      elQuickReplies.hidden = false;
    } else {
      elQuickReplies.hidden = true;
    }
  }

  function pushChatMessage(ev) {
    if (ev.unlockUnknown && !state.unknownUnlocked) {
      state.unknownUnlocked = true;
      elPillUnknown.disabled = false;
      elPillUnknown.classList.remove('locked');
      elPillUnknown.classList.add('awake');
      elPillUnkLbl.textContent = '07';
    }

    var timeStr = formatGameClock(state.gameMin);
    state.threads[ev.thread].push({
      sender: ev.sender,
      text: ev.text,
      photoKey: ev.photoKey || '',
      photoLabel: ev.photoLabel || '',
      time: timeStr,
      creepy: !!ev.creepy,
      out: false
    });

    if (ev.replies) state.pendingReplies = { thread: ev.thread, choices: ev.replies };

    AudioEng.playNotif(!!ev.creepy);
    vibrate(ev.creepy ? [60, 40, 90] : [35]);

    if (state.view === 'hp' && state.activeTab === 'chat' && state.activeThread === ev.thread) {
      renderChatThread();
    } else {
      state.unread[ev.thread] = (state.unread[ev.thread] || 0) + 1;
      updateUnreadBadges();
      if (state.view === 'room') {
        elNotifSender.textContent = ev.sender;
        elNotifPrev.textContent = (ev.photoKey ? '[Foto] ' : '') + ev.text;
        elNotifTime.textContent = timeStr;
        elNotifPill.classList.toggle('creepy', !!ev.creepy);
        elNotifPill.dataset.thread = ev.thread;
        elNotifPill.hidden = false;
        state.notifTimer = 4.8;
      }
    }
  }

  function selectReply(idx) {
    if (!state.pendingReplies) return;
    var choice = state.pendingReplies.choices[idx];
    var thr = state.pendingReplies.thread;
    state.pendingReplies = null;
    elQuickReplies.hidden = true;

    if (choice.replyTag === 'answered_unknown') {
      state.answeredUnknown = true;
      state.bpm = clamp(state.bpm + 10, 60, 165);
    }

    if (!choice.silentChoice) {
      state.threads[thr].push({ out: true, text: choice.label, time: formatGameClock(state.gameMin) });
      renderChatThread();
    }

    if (choice.followUp) {
      var fu = choice.followUp;
      elTypingName.textContent = fu.sender;
      elTyping.hidden = false;
      scheduleRunTimeout(function () {
        elTyping.hidden = true;
        if (state && state.mode === 'playing') pushChatMessage(fu);
      }, 1500);
    }
  }

  function setView(nextView) {
    if(state.waking?.active&&nextView==='hp')return;
    if (state.mode !== 'playing') return;
    if (nextView === 'hp') {
      stopBoltHold();
      setEyesClosed(false);
      state.view = 'hp';
      elViewHp.hidden = false;
      elNotifPill.hidden = true;
      if (state.activeTab === 'chat') {
        state.unread[state.activeThread] = 0;
        updateUnreadBadges();
        renderChatThread();
      }
    } else {
      if (state.view === 'hp') window.WarungIndieSDK?.achieve?.('k07-flash-master');
      state.view = 'room';
      elViewHp.hidden = true;
    }
  }

  function switchHpTab(tabName) {
    state.activeTab = tabName;
    var tabs = document.querySelectorAll('.hp-tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i].dataset.tab === tabName);
    elTabChat.hidden = tabName !== 'chat';
    elTabRules.hidden = tabName !== 'pantangan';
    elTabCalls.hidden = tabName !== 'panggilan';
    if (tabName === 'chat') {
      state.unread[state.activeThread] = 0;
      updateUnreadBadges();
      renderChatThread();
    } else if (tabName === 'pantangan') {
      elBadgeRules.hidden = true;
    } else if (tabName === 'panggilan') {
      elBadgeCalls.hidden = true;
      renderCallLog();
    }
  }

  function switchThread(thr) {
    if (thr === 'unknown' && !state.unknownUnlocked) return;
    state.activeThread = thr;
    var pills = document.querySelectorAll('.thread-pill');
    for (var i = 0; i < pills.length; i++) pills[i].classList.toggle('active', pills[i].dataset.thread === thr);
    state.unread[thr] = 0;
    updateUnreadBadges();
    renderChatThread();
  }

  // ==========================================================================
  // PLAYER PHYSICAL ACTIONS
  // ==========================================================================
  function triggerFlash() {
    if (state.mode !== 'playing' || state.paused || state.view !== 'room') return;
    if (state.flashCd > 0 || state.eyesClosed) return;

    if(state.waking?.active){
      const r=state.waking;
      if(!r.locked){
        const zone=currentZone(state.pan);
        r.locked=zone===r.target;
        if(!r.locked){
          r.cracks[zone]=(r.cracks[zone]||0)+1;
          r.wrong++;state.bpm=Math.min(159,state.bpm+6);r.clock+=1.2;
        }
        AudioEng.playFlash();state.flashAmt=.8;state.flashCd=.85;
      }
      return;
    }
    var lowBat = state.battery <= 5;
    state.battery = Math.max(2, state.battery - (lowBat ? 0 : 5));
    state.flashCd = lowBat ? 3.8 : 2.6;
    state.flashAmt = lowBat ? 0.72 : 1.0;
    state.darkBlind = 0.0;
    state.flashesUsed++;
    AudioEng.playFlash();
    vibrate([22]);
    if (lowBat) showCaption('baterai kritis... flash mulai melemah.', 2.2);

    var z = currentZone(state.pan);
    var t = state.threat;
    var dream=state.fold;
    if(!t&&dream.active){
      if(z===dream.target){
        dream.done=true;
        dream.active=false;
        state.nextThreatIn=Math.max(8,state.nextThreatIn);
        showCaption('lantai turun lagi. ada telapak tangan di plafon, persis di atas kepalaku.',3);
      }else{
        dream.mistakes++;
        dream.wait=Math.max(dream.wait,5);
        AudioEng.playCreak(0);
        showCaption('sorot '+zoneLabel(dream.target).toLowerCase()+'!',3);
      }
      return;
    }
    if (!t) return;

    if (t.kind === 'ceiling') {
      state.bpm = clamp(state.bpm + 28, 60, 170);
      AudioEng.playVocal('kuntilanak_laugh', 0, 0.8, 0.2);
      triggerShake(true);
      if (t.stage > 0.35) {
        beginDreadBeat('ceiling', 'Kamu menyalakan flash saat gamelan Pelog berbunyi di atas plafon.',
          'Kalau jari turun dari plafon, jangan pakai FLASH. Tahan PEJAMKAN sampai kamarnya terbalik atau sosoknya pergi.');
      } else {
        t.timer = Math.min(0.88, t.stage + 0.38) * t.duration;
        showCaption('gamelannya makin keras... jangan pakai flash!', 2.6);
      }
      return;
    }

    if (t.kind === 'window' && z === 'window') {
      AudioEng.playBreath(-1.0);
      state.printUntil = state.realSec + 8;
      resolveThreat('kacanya kosong. bekas jari itu di sisi dalam.');
      return;
    }

    if (t.kind === 'wardrobe' && z === 'wardrobe') {
      AudioEng.playCreak(0);
      resolveThreat('lemari menutup. dari balik kayu, seseorang ikut menghela napas.');
      return;
    }

    if (t.kind === 'door' && z === 'door') {
      showCaption('gagangnya masih diputar... tahan grendelnya!', 2.4);
      return;
    }

    // The studio tape rewinds this approach, never the room clock or the player.
    if ((t.kind==='window'||t.kind==='wardrobe') && z!==t.kind &&
        window.Malam?.carry==='kaset siaran' && window.Malam.useCarry()) {
      t.rewind=1.25;
      t.rewindFrom=t.timer;
      AudioEng.playCorridorSteps(true);
      AudioEng.playWhisper(t.kind==='window'?-.9:0);
      showCaption('Kaset berputar balik. Langkahnya mundur! Sorot '+(t.kind==='window'?'jendela kiri.':'lemari tengah.'),3.3);
      return;
    }
    if (t.kind === 'window' && z !== 'window') {
      showCaption('bukan di sini... suara goresan dari arah kiri.', 2.2);
    } else if (t.kind === 'wardrobe' && z !== 'wardrobe') {
      showCaption('bukan di sini... lemari di tengah berderit.', 2.2);
    } else if (t.kind === 'door' && z !== 'door') {
      showCaption('bukan di sini... gagang pintu di kanan diputar!', 2.2);
    }
  }

  function startBoltHold() {
    if (state.mode !== 'playing' || state.paused || state.view !== 'room') return;
    if (currentZone(state.pan) !== 'door' || state.eyesClosed) return;
    if (!state.holdingBolt) {
      state.holdingBolt = true;
      btnBolt.classList.add('held');
      AudioEng.playBoltHold();
      vibrate([25]);
    }
  }

  function stopBoltHold() {
    if (state.holdingBolt) {
      state.holdingBolt = false;
      btnBolt.classList.remove('held');
    }
  }

  function setEyesClosed(closed) {
    if (!state || state.mode !== 'playing') return;
    if (closed && (state.view !== 'room' || state.fold.active)) return;
    if (state.eyesClosed === closed) return;
    state.eyesClosed = closed;
    btnEyes.classList.toggle('held', closed);
    elEyesCaption.hidden = !closed;
    AudioEng.setEyesClosed(closed);
    if (closed) {
      stopBoltHold();
      // A startled hand lets go once. Keep the room dark until the latch clicks.
      var hand=state.threat;
      if(hand?.kind==='wardrobe' && hand.latchWindow>0 && currentZone(state.pan)==='wardrobe' && !hand.triedLatch){
        hand.triedLatch=true;
        hand.latching=true;
        hand.latchTime=0;
      }
      AudioEng.playBreath(0);
    }else if(state.threat?.latching){
      state.threat.latching=false;
      showCaption('tangannya balik lagi. pakai FLASH!',2);
    }else if(state.threat?.kind==='ceiling' && state.threat.holdProgress>0){
      state.threat.regrip=state.realSec;
      showCaption('kukunya mencengkeram lagi. tahan PEJAMKAN!',1.65);
    }
  }

  // The ordinary routine doubles as a way to recognize a change in the room.
  var nightJob=$('night-job');
  var chores=[
    ['window','Jendela kiri','Ikat tirai yang basah'],
    ['door','Pintu kanan','Taruh gelas Rina di ambang'],
    ['wardrobe','Tengah','Pasang alarm untuk subuh'],
    ['door','Pintu kanan','Periksa gelas yang terbalik']
  ];
  function showChore(zone){
    var r=state.ritual, job=chores[r.step];
    nightJob.toggleAttribute('hidden', !job || state.mode!=='playing'||state.view!=='room'||state.paused||
      state.threat!=null||state.callActive||state.eyesClosed||r.step===3&&!r.swapped||
      (state.key.place==='pocket'&&!state.key.called));
    if(nightJob.hidden)return;
    nightJob.toggleAttribute('disabled', zone!==job[0]);
    var msg=(r.step===3?'Ada yang berubah':(r.step+1)+'/3')+' · '+job[1]+'\n'+job[2];
    if(nightJob.textContent!==msg)nightJob.textContent=msg;
  }
  nightJob.addEventListener('click',function(){
    var r=state.ritual;
    if(nightJob.hidden||nightJob.disabled||state.threat||state.paused||state.callActive||
       currentZone(state.pan)!==chores[r.step][0])return;
    r.step++;
    if(r.step===1)pushChatMessage({thread:'grup',sender:'Rina (06)',text:'eh nitip gelas di depan ya. ntar kuambil. jangan bukain kalau ada yg ngaku aku.'});
    if(r.step===2){
      showCaption('kutaruh di sisi luar. pintunya kututup lagi. kok ada bekas bibir di gelas bersih?',4);
      window.Malam?.reply?.(2,.78);
    }
    if(r.step===3){
      state.nextThreatIn+=4;
      pushChatMessage({thread:'grup',sender:'Rina (06)',text:'nomorku habis ganti. belakangnya '+r.number+'. yg lama ilang sama hp-nya Laras. jangan diangkat ya.'});
    }
    if(r.step===4){
      r.found=true;
      state.focused=true;
      showCaption('di bawah gelas terselip kartu SIM. tiga angka terakhirnya dicoret pakai kuku.',4);
    }
    showChore(currentZone(state.pan));
  });

  const connectionSeconds=5.4;
  function connectionClock(){
    return '0:'+String(Math.floor(connectionSeconds-Math.max(0,state.callTimer))).padStart(2,'0');
  }
  function syncCallStatus(){
    readout(elCallNet,state.callConnected?'terhubung • '+connectionClock():
      'panggilan masuk • '+Math.ceil(state.callTimer)+' dtk');
  }

  function triggerFakeCall() {
    if (state.callActive || state.mode !== 'playing') return;
    stopBoltHold();
    setEyesClosed(false);
    state.callActive = true;
    state.callConnected = false;
    state.callTimer = state.nightmare ? 6 : state.hard ? 8 : window.Malam?.easy ? 16 : 11;
    state.callsTriggered++;

    var r=state.ritual;
    var number=r.real===state.callsTriggered?r.number:(r.number==='318'?'831':'318');
    elCallName.textContent='Rina • Kamar 06';
    elCallSub.textContent='08•• •••• •'+number+(r.step>=3?'  /  Catatan Rina: •'+r.number:'  /  Nomor baru?');
    elCallOverlay.querySelector('.call-avatar').textContent=number;
    elCallWhisper.hidden = true;
    elCallBtnsR.hidden = false;
    elCallBtnsC.hidden = true;
    elCallOverlay.hidden = false;
    syncCallStatus();

    AudioEng.startCallRing();
    vibrate([200, 120, 200, 120, 200]);
  }

  function closeFakeCall(accepted, expired) {
    if (!state.callActive) return;
    state.callActive = false;
    state.callConnected = false;
    elCallOverlay.hidden = true;
    AudioEng.stopCallRing();

    var r=state.ritual, genuine=r.real===state.callsTriggered;
    accepted=accepted||r.answered;
    r.answered=false;
    const unanswered=expired&&!accepted;
    if(unanswered){
      showCaption(genuine?'Panggilan Rina terlewat. “Tadi aku mau nyalain lampu lorong.”':
        'Panggilan terlewat. Ponsel berhenti, tapi dari lemari masih terdengar nada panggil.',3);
    }else if(accepted===genuine){
      r.verified++;
      state.nextThreatIn+=6;
      showCaption(genuine?'Rina menyalakan lampu lorong. bayangan di dinding memendek.':'dari balik lemari terdengar nada sibuk.',3);
    } else if(accepted){
      state.answeredUnknown=true;
      state.nextThreatIn=1.8;
      state.phantom={kind:'window_shadow',timer:4};
      showCaption('namaku dipanggil dua kali. dari ponsel, lalu dari atas kasur.',3);
    }else showCaption('ada pesan dari Rina. “kok dimatiin? tadi ada yang naruh gelas di depan kamarmu.”',3);
    state.callLog.push({
      name: (genuine?'Rina • 06':'Nomor lama • 07'),
      meta: accepted ? 'Terjawab • '+connectionClock() : unanswered?'Tak terjawab':'Ditolak',
      time: formatGameClock(state.gameMin),
      missed: !accepted
    });
    elBadgeCalls.hidden = false;
    renderCallLog();
  }

  // ==========================================================================
  // THREAT DIRECTOR + LOOP 6 DOOR STRUGGLE + LOOP 8 DREAD-BEAT CHOREOGRAPHY
  // ==========================================================================
  var keyPanel = $('laras-key');
  var takeKey = $('take-key');
  var turnLock = $('turn-lock');
  var keyOrder = $('key-order');

  function syncKey(zone) {
    var key = state.key;
    var taking = key.place === 'wardrobe' && zone === 'wardrobe' && !state.threat;
    var turning = key.place === 'pocket' && zone === 'door' && state.threat && state.threat.kind === 'door';
    keyPanel.toggleAttribute('hidden', state.mode !== 'playing' || state.paused || state.view !== 'room' ||
      state.callActive || state.eyesClosed || !(taking || turning));
    if (keyPanel.hidden) return;
    takeKey.toggleAttribute('hidden', !taking);
    turnLock.toggleAttribute('hidden', !turning);
    if (turning) {
      var hint = (state.plus?'Cermin • tukar kiri dan kanan · ':'Ukiran • ') + key.order.map(function(dir,i){
        if(state.plus)dir=-dir;
        return i < key.step ? '✓' : dir < 0 ? 'KIRI' : 'KANAN';
      }).join(' · ');
      if (keyOrder.textContent !== hint) keyOrder.textContent = hint;
    }
  }

  takeKey.addEventListener('click', function () {
    if (keyPanel.hidden || takeKey.hidden || state.paused || state.threat || state.mode!=='playing') return;
    state.key.place = 'pocket';
    keyPanel.hidden = true;
    nightJob.hidden = true;
    state.nextThreatIn = 4;
    AudioEng.playCreak(0);
    showCaption('Kunci Laras. Lihat pintu kanan dulu. Begitu gagangnya bergerak, ikuti ukirannya.',4.6);
  });

  function turnKey(dir) {
    var key=state.key;
    if (keyPanel.hidden || turnLock.hidden || state.paused || !state.threat ||
        state.threat.kind!=='door' || state.mode!=='playing') return;
    if (key.order[key.step] !== dir) {
      key.step = 0;
      key.mistakes++;
      state.threat.timer += Math.min(1.2,Math.max(0,state.threat.duration-state.threat.timer-2));
      AudioEng.playDoorSlam();
      triggerShake(false);
      showCaption('salah putar. ikuti ukiran dari awal, atau tahan grendel!',2);
    } else {
      AudioEng.playBoltHold();
      key.step++;
      vibrate([25]);
      if (key.step === key.order.length) {
        key.place = 'locked';
        state.boltsHeld++;
        resolveThreat('pintu terkunci sampai subuh. sekarang ia mencari jalan lain.');
        window.Malam?.reply?.(3,.92);
      }
    }
    syncKey(currentZone(state.pan));
  }
  $('key-left').addEventListener('click',function(){ turnKey(-1); });
  $('key-right').addEventListener('click',function(){ turnKey(1); });

  // A glance and a long stare both count. The memory fades over about ten seconds.
  function falseMorning(dt){
    const r=state.waking;
    if(!r||r.done)return false;
    if(!r.active){
      if(state.gameMin<112||state.gameMin>148||state.view!=='room'||state.callActive||state.fold.active||state.threat)return false;
      r.active=true;state.phantom=null;setEyesClosed(false);state.flashCd=0;
      AudioEng.playWhisper(-.6);
    }
    r.clock+=dt;
    const zone=currentZone(state.pan);
    syncHud(zone);
    elGameClock.textContent='04:30';
    btnSwitchHp.disabled=true;btnSwitchHp.style.opacity='.36';
    // Both clocks use the same continuous timeline, including after a missed flash.
    r.dial+=dt;
    const minute=30+(zone===r.target?-1:1)*Math.floor(r.dial);
    elHudZone.textContent=zoneLabel(zone)+' • 04:'+String(minute).padStart(2,'0');
    elRoomCaption.hidden=false;
    elRoomCaption.textContent=r.locked?'Jangan percaya pagi ini. Tahan PEJAM sampai gelap.':
      r.cracks[zone]?'Kacanya retak. Jam ini maju. Geser ke tempat lain. '+Math.max(0,Math.ceil(25-r.clock))+' dtk':
      r.clock<2.2?'04:30 • Aku bangun. Rina sudah pulang. Tapi jam mana yang benar?':
      'Cari jam yang mundur. Arahkan ke sana dan tekan FLASH. '+Math.ceil(25-r.clock)+' dtk';
    if(r.locked){
      r.hold=state.eyesClosed?r.hold+dt:0;
      if(state.eyesClosed)elEyesCaption.textContent='bangun • '+Math.min(100,Math.floor(r.hold*80))+'%';
    }
    if(r.hold>=1.25||r.clock>=25){
      r.done=true;r.active=false;r.failed=r.hold<1.25;
      btnSwitchHp.disabled=false;btnSwitchHp.style.opacity='';
      setEyesClosed(false);state.darkBlind=.8;
      if(r.failed){state.bpm=Math.min(159,state.bpm+23);state.answeredUnknown=true;}
      showCaption(r.failed?'“Rin, bangunin aku.” Dari balik dinding, suaraku memohon hal yang sama.':
        r.wrong?'Jamnya cocok. Setiap kali aku salah menyorot, kaca weker ikut retak.':
        'Jamnya cocok. Terdengar dua ketukan. Kode Rina kalau mau pinjam jam weker.',4.2);
    }
    return true;
  }

  function drawFalseMorning(g,toX,toY){
    const r=state.waking,t=r.dial;
    g.save();
    const sun=g.createLinearGradient(0,38,VW,VH);
    sun.addColorStop(0,'#ffcc7d9a');sun.addColorStop(.7,'#a6856750');sun.addColorStop(1,'#46303a16');
    g.fillStyle=sun;g.fillRect(0,0,VW,VH);
    const zones=['window','wardrobe','door'];
    for(let i=0;i<3;i++){
      const x=toX([125,376,625][i]),y=toY(142),reverse=r.target===zones[i];
      if(x< -55||x>VW+55)continue;
      if(reverse&&(r.locked||r.rare||t>13)){
        const h=125+Math.sin(t*2)*5;
        g.save();g.translate(x,toY(238));g.rotate(.18*Math.sin(t*2));
        g.globalAlpha=r.locked ? .98 : .49;
        g.drawImage(window.HorrorArtisanal.bakePortrait(r.rare?'old_woman':'kuntilanak',Math.floor(t*4)%2),-h*.49,-h*.45,h,h*1.26);
        g.restore();
      }
      g.save();g.translate(x,y);
      g.scale(1,Math.min(1,VH*canvas.clientWidth/Math.max(1,VW*canvas.clientHeight)));g.translate(-x,-y);
      g.fillStyle='#251d18';g.beginPath();g.arc(x,y,37,0,7);g.fill();
      g.fillStyle='#cec19f';g.beginPath();g.arc(x,y,32,0,7);g.fill();
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;g.fillStyle='#33291e';g.fillRect(x+27*Math.sin(a)-1,y-27*Math.cos(a)-1,2,3);
      }
      const m=30+(reverse?-1:1)*t,minute=m*Math.PI/30,hour=(4+m/60)*Math.PI/6;
      g.strokeStyle='#2a2321';g.lineWidth=3;g.beginPath();
      g.moveTo(x+15*Math.sin(hour),y-15*Math.cos(hour));g.lineTo(x,y);
      g.lineTo(x+24*Math.sin(minute),y-24*Math.cos(minute));g.stroke();
      const a=t*(reverse?-2:2);
      g.strokeStyle='#832720';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+29*Math.sin(a),y-29*Math.cos(a));g.stroke();
      if(r.cracks[zones[i]]){
        const splits=Math.min(8,3+r.cracks[zones[i]]);
        for(let j=0;j<splits;j++){
          const d=j*6.28/splits+i;
          g.beginPath();g.moveTo(x+5,y-3);g.lineTo(x+13*Math.sin(d+.44),y+13*Math.cos(d+.44));
          g.lineTo(x+32*Math.sin(d),y+32*Math.cos(d));
          g.strokeStyle='#341914';g.lineWidth=1.8;g.stroke();
          g.strokeStyle='#fff1d7';g.lineWidth=.6;g.stroke();
        }
      }
      g.beginPath();g.arc(x,y,35,-Math.PI/2,Math.PI*2*Math.max(0,1-r.clock/25)-Math.PI/2);
      g.strokeStyle=r.clock>19?'#e25941':'#edba76';g.lineWidth=2;g.stroke();
      g.restore();
      if(reverse&&r.rare){
        for(let j=0;j<5;j++){
          const l=18+8*Math.cos(t*5+j);
          g.strokeStyle='#4d3029';g.lineWidth=5;g.beginPath();g.moveTo(x+j*7-14,y+46);
          g.lineTo(x+j*9-18,y+25);g.lineTo(x+j*8-16,y+l-8);g.stroke();
        }
      }
    }
    g.restore();
  }

  function landing(){
    var c=state.chapter;c.opened=true;
    var room='tangga',glass=false,wire=false,knock='',sequence=state.plus?'PPJ':'PJP';
    if(c.memory>=4||c.haunted)sequence+='J';
    var s={
      tint:'#e0ae76',tag:'KAMAR 07  /  SEBELAH KAMAR 06',cracks:0,
      text:c.haunted?'Radio di tangga menyiarkan suara Bu Retno. “Rina sudah pulang.” Lalu ada ketukan dari bawah lantai.':'Rina menelepon dari tangga darurat. “Aku di bawah. Jangan buka pintu yang manggil namaku.”',
      view(){
        var actions;
        if(c.done)actions=[['resume','Masuk kamar 07']];
        else if(room==='tangga')actions=[['up','Naik ke jemuran'],['down','Turun ke bordes'],['door','Periksa pintu 06']];
        else if(room==='jemuran')actions=[['wire','Bengkokkan gantungan'],['back','Turun']];
        else if(room==='bordes')actions=[['glass',glass?'Dengarkan lagi':'Congkel kaca buram'],['back','Naik']];
        else if(room==='pintu')actions=[['P','Ketuk pendek'],['J','Ketuk panjang'],['back','Mundur']];
        else actions=[['save','Pecahkan kaca • −15% baterai'],['leave','Kunci dari luar']];
        return {place:room==='pintu'?'Pintu tanpa gagang':({tangga:'Tangga darurat',jemuran:'Atap jemuran',bordes:'Bordes yang tertutup',pilih:'Rina di balik kaca'})[room],
          hint:glass?'Ketukan asli • '+sequence.split('').map(k=>k==='P'?'pendek':'panjang').join(' / ')+'   '+knock:
          wire?'Kawat di tangan. Ada kaca buram di bordes.':'Cari asal ketukan sebelum membalasnya.',actions};
      },
      act(id){
        if(id==='up'){room='jemuran';s.text='Baju Rina masih basah. Di atas kerahnya ada bekas jepitan berbentuk gigi.';}
        if(id==='down'){room='bordes';s.text='Kaca disegel dari sisi sini. Butuh kawat untuk mencungkil lisnya.';}
        if(id==='back'){room='tangga';s.text=glass?'Dari atas terdengar ketukan yang sama, tapi terbalik.':'Tulisan KELUAR di dinding sekarang mengarah ke plafon.';}
        if(id==='wire'){wire=true;s.text='Kainnya jatuh. Di baliknya ada jendela yang menghadap ke kamarku. Aku masih tidur di dalam.';}
        if(id==='glass'&&wire){glass=true;s.cracks=1;s.text='Kaca terangkat. “Balas ketukanku di pintu enam,” bisik Rina. “Biar aku tahu kamu masih bangun.”';}
        if(id==='door'){room='pintu';knock='';s.text=glass?'Tepat di balik pintu, sesuatu mengatur napas mengikuti napasku.':'Pintu itu minta diketuk. Cari polanya di bawah dulu.';}
        if((id==='P'||id==='J')&&glass){
          knock+=id;
          if(!sequence.startsWith(knock)){s.cracks++;knock='';s.text='“Salah.” Suara itu suaraku. Ulangi dari awal.';}
          else if(knock===sequence){room='pilih';s.text='“Aku bisa keluar kalau kacanya pecah. Tapi tolong soroti tangganya sampai aku turun.” Di layar HP, daya tinggal '+Math.round(state.battery)+'%.';}
          else s.text='Kukuku menyentuh kayu. Dari dalam, satu kuku ikut bergerak.';
        }
        if(id==='save'||id==='leave'){
          c.finish(id==='save');
          if(c.saved){s.cracks=5;state.battery=Math.max(5,state.battery-15);AudioEng.playFlash();c.damaged=true;}
          else state.bpm=Math.max(68,state.bpm-15);
          s.text=c.saved?'Rina menuruni tangga sambil menggenggam pecahan kaca. Satu langkah lagi terdengar di belakangku.':'Aku menggeser grendel. Napasku tenang lagi. Dari bawah terdengar suara sandal Rina diseret naik.';
        }
      },
      paint({rect,line,label,glow,face},t){
        rect(0,0,320,176,'#211e1c');glow(129,34,187,'#c79258a8');
        for(let i=0;i<12;i++){
          let y=96+i*7;rect(96-i*8,y,120+i*16,6,i%2?'#241e1b':'#352922');
          line('#0b0908',2,90-i*7,55+i*7,90-i*7,y);
        }
        line('#141010',4,0,141,95,50,192,50);
        for(let n=0;n<6;n++)line('#131111',1,15+n*3,0,54+n*4,29,93+n*7,31,151+n*3,0);
        rect(71,16,62,6,'#34251b');rect(74,20,56,3,'#e1d7ad');
        glow(102,29,61,'#eacd8655');
        rect(43,53,44,16,'#263127');label('← 06',65,65,'#b7c79b',10);
        rect(185,9,92,148,'#0d0a09');rect(193,16,75,90,glass?'#312929':'#615343');
        face(228,57+Math.sin(t)*3,65,c.done?0:glass?.92:.33,'kuntilanak');
        for(let i=0;i<6;i++)rect(194+i*14,16,1,91,'#0a0d0f');
        label('06',228,127);
        if(room==='jemuran'){
          line('#eee1c291',1,0,14,320,24);
          for(let i=0;i<(wire?2:3);i++){
            let x=38+i*88;rect(x+Math.sin(t+i)*3,30,76,116,'#635f58');line('#bdb5a5',2,x+4,30,x+38,16,x+74,30);
          }
        }
      }
    };window.Saksi.start(s);
  }

  // Two depressions, one bed. Rina's sister used to leave half of it
  // untouched. A second night remembers the last successful escape.
  function newMattress(){
    return {count:0,active:false,side:1,lean:1,depth:0,elapsed:0,left:0,
      away:0,listen:0,listenCount:0,clear:0,failed:0,echo:false,
      habit:meta.lastBed==='listen'?'listen':meta.lastBed==='turn'?'turn':'',last:0};
  }
  function bedCue(text,cue){
    const b=state.bed;
    if(b.cue===cue&&state.captionText===text)return;
    b.cue=cue;showCaption(text,10);
  }
  function bedRelease(how){
    const b=state.bed;
    b.active=false;
    elRoomCaption.classList.remove('on-mattress');
    btnPanLeft.classList.remove('free-side');btnPanRight.classList.remove('free-side');
    if(how==='listen'){
      b.listenCount++;
      state.focused=true;
      showCaption('“Sini, Rin. Bagianmu masih hangat.” Suara Laras, persis di bawah telinga.',3.2);
      pushChatMessage({thread:'grup',sender:'Rina (06)',text:b.listenCount===1?
        'kamu dengar juga? dulu aku sama laras tidur gantian. cuma dia yg manggil aku begitu.':
        'aku baru cek. di kasurku ada bekas kepalamu. di sisimu ada aku, ya?'});
    }else if(how==='turn'){
      b.clear++;
      state.battery=Math.min(100,state.battery+5);
      showCaption('Aku bisa gerak. Di lipatan sprei ada baterai cadangan. +5%',3);
      pushChatMessage({thread:'grup',sender:'Rina (06)',text:b.clear===1?
        'di lipatan itu laras suka nyimpen baterai buat lampu baca. kok kamu tau?':
        'dulu dia selalu geser ke tepi biar aku kebagian tempat. sempit ya kasurnya?'});
    }else{
      b.failed++;state.focused=false;
      state.bpm=Math.min(162,state.bpm+26);
      state.maxBpm=Math.max(state.bpm,state.maxBpm);
      state.battery=Math.max(2,state.battery-4);
      showCaption('Ada tangan merogoh sakuku. Daya turun 4%. Tadi harusnya aku menoleh ke sisi kosong.',3.7);
    }
    state.nextThreatIn=Math.max(state.nextThreatIn,3.9);
    if(how){
      b.last=-b.side;b.habit=how;meta.lastBed=how;saveMeta(meta);
    }
    AudioEng.playSprings(b.side,true);
  }
  function mattressTick(dt){
    const b=state.bed;
    if(!b)return false;
    const slot=(state.plus?[[17,39],[76,102],[126,140]]:[[20,39],[79,102]])[b.count];
    if(!b.active){
      b.depth=Math.max(0,b.depth-dt*1.91);
      if(!slot||state.gameMin<slot[0])return false;
      if(state.gameMin>slot[1]){b.count++;return false;}
      if(state.view!=='room'||state.threat||state.callActive||state.fold.active||state.fold.amount>.1||
         state.eyesClosed||state.waking.active||state.holdingBolt||state.flashAmt>.01)return false;
      b.active=true;b.count++;b.elapsed=0;b.away=0;b.listen=0;b.cue='';
      b.echo=b.habit==='listen'&&(b.count>1||state.plus);
      b.follow=b.habit==='turn'&&(b.count>1||state.plus);
      b.time=window.Malam?.easy?8.6:state.hard||state.nightmare?5.8:7.2;
      b.left=b.time;b.moveAt=b.follow?1.36:0;b.turned=false;
      b.side=Math.abs(state.pan-.5)>.17?Math.sign(state.pan-.5):
        state.watch.weights.door>state.watch.weights.window?1:-1;
      b.lean=b.side;state.phantom=null;
      state.focused=false;state.quietTime=0;
      elRoomCaption.classList.add('on-mattress');
      AudioEng.playSprings(b.side,false);vibrate([35,115,19]);
    }
    b.elapsed+=dt;b.left=Math.max(0,b.time-b.elapsed);
    const room=state.view==='room';
    if(b.moveAt&&!b.turned&&b.elapsed>=b.moveAt){
      b.turned=true;b.side*=-1;b.away=0;
      AudioEng.playSprings(b.side,false);vibrate([27,82,35]);
    }
    const still=reducedMotion.matches||window.NightOptions?.still||window.NightOptions?.gentle;
    b.lean=still?b.side:lerp(b.lean,b.side,Math.min(1,dt*11));
    const ready=b.elapsed>(b.follow?1.6:.72);
    const free=(state.pan-.5)*b.side<-.205;
    b.away=room&&ready&&free&&!state.eyesClosed?b.away+dt:Math.max(0,b.away-dt*2);
    if(room&&state.eyesClosed){
      const before=b.listen;
      b.listen+=dt;
      if(before<1.48&&b.listen>=1.48){AudioEng.playSprings(-b.side,true);vibrate([22,80,22]);}
    }else if(b.echo&&b.listen>=1.48&&room){bedRelease('listen');return false;}
    else b.listen=0;
    const progress=clamp(Math.max(b.away/1.05,b.listen/(b.echo?1.48:2.32)),0,1);
    b.depth=(still?.89:smoothstep(0,.91,b.elapsed)*(.92+.056*Math.sin(b.elapsed*4.9)))*(1-.39*progress);
    if(b.away>=1.05||(!b.echo&&b.listen>=2.32)||b.left<=0){
      bedRelease(b.away>=1.05?'turn':!b.echo&&b.listen>=2.32?'listen':'');
      return false;
    }
    const side=b.side<0?'kiri':'kanan',turn=b.side>0?'KIRI':'KANAN';
    const cue=b.follow&&!b.turned?'Jahitan bergeser. Dia meniru gerakku…':
      (b.turned?'Pindah ke '+side+'! ':'Kasur ambles di '+side+'. ')+
      (free?'Tetap menoleh ke '+turn+'.':'Toleh ke '+turn+' atau tahan PEJAM.');
    if(room)bedCue(cue,b.side);
    elRoomCaption.style.setProperty('--load',Math.round(progress*100)+'%');
    elRoomCaption.style.setProperty('--left',Math.ceil(b.left/b.time*100)+'%');
    btnPanLeft.classList.toggle('free-side',ready&&b.side>0);
    btnPanRight.classList.toggle('free-side',ready&&b.side<0);
    state.bpm=lerp(state.bpm,80+24*b.depth,dt*1.7);
    state.maxBpm=Math.max(state.maxBpm,state.bpm);AudioEng.setHeartbeatBpm(state.bpm);
    syncHud(currentZone(state.pan));
    return true;
  }

  function learnGaze(dt,zone){
    var w=state.watch;
    var fade=1-dt*.067;
    w.weights.window*=fade;
    w.weights.wardrobe*=fade;
    w.weights.door*=fade;
    if(state.view!=='room'||state.callActive||state.eyesClosed||state.threat)return;
    if(zone!==w.last){
      w.last=zone;
      var repeats=state.chapter?.remember('gaze'+zone)||0;
      w.weights[zone]+=repeats>=4?2.4:.65;
      if(repeats===4&&!state.fold.active)showCaption('ada goresan baru di '+zoneLabel(zone).toLowerCase()+'. dia tahu aku selalu melihat ke sini.',2.2);
    }
    w.weights[zone]+=dt;
  }
  window.Malam?.dialogueWhen?.(()=>!!state && state.mode==='playing' && !state.paused &&
    !state.threat && state.nextThreatIn>3 && !state.callActive && !state.eyesClosed &&
    !state.fold?.active && !state.waking?.active && !window.Saksi?.active);
  window.Malam?.incident?.(function(event){
    if(!state||state.mode!=='playing'||!state.watch)return;
    var w=state.watch;
    w.incident=event.index;
    w.until=state.realSec+(event.rare?5:2.5);
    if(!state.threat&&!state.callActive&&event.rare){
      state.clockGlitchTimer=3;
      var line=['Tadi aku lihat bayanganmu di jendela. Kok masih pakai seragam?',
        'Jangan berdiri depan lemari. Dari sini kelihatan ada yang ngintip lewat celahnya.',
        'Gagang pintumu gerak. Aku di lorong, nggak ada siapa-siapa.'][event.index%3];
      pushChatMessage({thread:'grup',sender:'Rina (06)',text:line});
    }
  });

  function spawnThreat() {
    var pool = ['window', 'door', 'wardrobe'];
    if (state.gameMin >= 32) pool.push('ceiling');
    if (state.gameMin >= 70) pool.push('door', 'ceiling');

    if (state.key.place === 'locked') pool = pool.filter(function(k){return k !== 'door';});
    var filtered = pool.filter(function (k) { return k !== state.lastThreatKind; });
    var kind = filtered[Math.floor(Math.random() * filtered.length)];
    var w=state.watch;
    var choices=filtered.filter(function(k){return k!=='ceiling';});
    var favorite=Object.keys(w.weights).sort(function(a,b){return w.weights[b]-w.weights[a];})[0];
    var blind=choices.sort(function(a,b){return w.weights[a]-w.weights[b];})[0];
    var pattern=w.weights[favorite]-w.weights[blind]>3.5 && !state.focused;
    w.blind='';
    if(pattern && state.encountersSurvived%3!==0){
      kind=blind;
      w.blind=blind;
    }
    if (state.key.place==='pocket' && !state.key.called) {
      w.blind='';
      kind='door';
      state.key.called=true;
    }
    if(state.gameMin>=47&&!state.fold.heard&&!state.fold.done&&kind!=='door')kind='ceiling';
    // The first key turn and ceiling encounter can supersede the ambush.
    // Only name the blind spot when that is where the attack really starts.
    if(kind!==w.blind)w.blind='';
    if(w.blind){
      w.evaded++;
      showCaption('biasanya aku mengecek '+zoneLabel(favorite).toLowerCase()+' dulu. kali ini bunyinya dari '+zoneLabel(blind).toLowerCase()+'.',3);
    }
    if(kind==='ceiling')state.fold.heard=true;
    state.key.step=0;
    state.lastThreatKind = kind;

    var nightFactor = clamp(state.gameMin / 150, 0, 1);
    var dur = kind === 'door' ? lerp(15.5, 11.5, nightFactor)
            : kind === 'ceiling' ? lerp(14.5, 11.0, nightFactor)
            : lerp(15.0, 11.2, nightFactor);

    state.threat = {
      kind: kind,
      stage: 0,
      timer: 0,
      duration: dur * (state.nightmare ? .75 : state.hard ? .88 : window.Malam?.easy ? 1.35 : 1) + (state.focused ? 2.5 : 0),
      holdNeeded: kind === 'door' ? 2.6 : (kind === 'ceiling' ? 3.5 : 0),
      holdProgress: 0,
      slamsDone: 0,
      midAudioPlayed: false
    };

    if (state.focused) {
      state.focused = false;
      state.quietTime = 0;
      showCaption('terdengar lebih awal • ' + ({
        window: 'kuku di tralis kiri', wardrobe: 'engsel lemari', door: 'kunci di luar', ceiling: 'napas di plafon'
      })[kind], 2.2);
    }

    if (kind === 'window') {
      AudioEng.playWindowScratch();
      state.lightning = 0.85;
      state.lightningGhostShadow = true;
      AudioEng.playThunder();
      if (state.view === 'hp') showLeak('sesuatu menggores kaca jendela di sebelah kiri');
    } else if (kind === 'wardrobe') {
      unlockRule(2);
      AudioEng.playCreak(0);
      if (state.view === 'hp') showLeak('pintu lemari kayu di depan berderit pelan');
    } else if (kind === 'door') {
      AudioEng.playCorridorSteps(false);
      scheduleRunTimeout(function () {
        if (state && state.mode === 'playing' && state.threat && state.threat.kind === 'door') {
          AudioEng.playKnock(1.0, 3, 0.88);
        }
      }, 900);
      if (state.view === 'hp') showLeak('langkah berhenti di depan pintu 07... lalu gagangnya berbunyi');
    } else if (kind === 'ceiling') {
      unlockRule(3);
      AudioEng.stopRainSuddenly(6.5);
      AudioEng.startGamelan();
      if (state.view === 'hp') showLeak('hujan berhenti mendadak. ada suara gamelan dari atas.');
    }
  }

  function showLeak(msg) {
    elHpLeakText.textContent = msg;
    elHpLeakBar.hidden = false;
    elDotKamar.hidden = false;
    btnSwitchRoom.classList.add('danger');
  }

  function clearLeak() {
    elHpLeakBar.hidden = true;
    elDotKamar.hidden = true;
    btnSwitchRoom.classList.remove('danger');
  }

  function resolveThreat(caption) {
    if (!state.threat) return;
    var wardrobe=state.threat.kind==='wardrobe';
    if (state.threat.kind === 'ceiling') AudioEng.stopGamelan();
    state.threat = null;
    state.encountersSurvived++;
    state.boltProgress = 0;
    stopBoltHold();
    clearLeak();

    var nightFactor = clamp(state.gameMin / 150, 0, 1);
    state.nextThreatIn = (state.chapter?.damaged?-1:0)+lerp(13.0, 7.0, nightFactor) + Math.random() * 4.5;
    state.bpm = Math.max(66, state.bpm - 12);

    if (caption) showCaption(caption, 2.8);
    if(wardrobe)window.Malam?.reply?.(1,0);
  }

  function hideAllPlayUI() {
    stopBoltHold();
    state.eyesClosed = false;
    state.eyelidAmt = 0;
    btnEyes.classList.remove('held', 'urgent');
    if (elEyesBar) elEyesBar.style.width = '0%';
    elViewHp.hidden = true;
    elCallOverlay.hidden = true;
    elModalNote.hidden = true;
    elOverlayMeta.hidden = true;
    elHudTop.hidden = true;
    elRoomDeck.hidden = true;
    keyPanel.hidden = true;
    nightJob.hidden = true;
    elNotifPill.hidden = true;
    elRoomCaption.hidden = true;
    elEyesCaption.hidden = true;
    btnPanLeft.hidden = true;
    btnPanRight.hidden = true;
    btnGyroCenter.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
  }

  // LOOP 8: 0.35s Dread Beat + Camera Snap straight toward threat before Jumpscare erupts!
  function beginDreadBeat(kind, cause, tip) {
    if (state.mode !== 'playing') return;
    clearRunTimers();
    state.mode = 'dread';
    state.dreadTimer = 0.36;
    state.scareCause = cause;
    state.scareTip = tip;
    state.scareEntity = kind;
    state.callActive = false;

    // Involuntarily snap view & open eyes directly toward the source of horror!
    state.view = 'room';
    state.targetPan = kind === 'window' ? 0.05 : kind === 'door' ? 0.95 : 0.5;
    hideAllPlayUI();

    AudioEng.playDreadBeat();
  }

  function eruptJumpscare() {
    clearRunTimers();
    state.mode = 'scare';
    state.scareTimer = 1.45;
    state.callActive = false;
    if (!state.scareCause) {
      state.scareCause = 'Sesuatu di kamar 07 berhasil menghampirimu dalam gelap.';
      state.scareTip = 'Pantau jendela, lemari, grendel pintu, dan suara gamelan dari plafon.';
    }
    hideAllPlayUI();
    AudioEng.playJumpscare();
    triggerShake(true);
    vibrate([140, 40, 220, 40, 180]);
  }

  function finishGameOver() {
    window.Malam?.end();
    state.mode = 'gameover';
    AudioEng.stopAllTransient();
    meta.deaths = (meta.deaths || 0) + 1;
    meta.lastCause = state.scareCause;
    saveMeta(meta);

    elGoTime.textContent = formatGameClock(state.gameMin) + ' WIB — KAMAR 07';
    elGoCause.textContent = state.scareCause;
    elGoTip.textContent = state.scareTip;
    elGoStats.textContent = 'Bertahan ' + Math.floor(state.gameMin) + ' mnt • Ancaman lolos: ' +
      state.encountersSurvived + ' • Detak puncak: ' + Math.round(state.maxBpm) + ' BPM';
    elGameOver.hidden = false;

    if (window.WarungIndieSDK) {
      window.WarungIndieSDK.trackGameOver({ clock: formatGameClock(state.gameMin), encounters: state.encountersSurvived });
    }
  }

  // LOOP 8: Live 2.2s Dawn Subuh Transition before Victory card!
  function beginDawnSequence() {
    clearRunTimers();
    state.mode = 'dawn';
    state.dawnProgress = 0;
    state.threat = null;
    state.callActive = false;
    state.targetPan = 0.06; // Pan gently to the rainy window turning golden-blue Subuh!
    hideAllPlayUI();

    AudioEng.stopAllTransient();
    AudioEng.playDawnRelief();
    showCaption('04:30... hujan berhenti. azan subuh terdengar samar.', 2.2);
  }

  function finishVictory() {
    window.Malam?.end();
    state.mode = 'victory';
    elRoomCaption.hidden = true;

    var endingId = 'TERBIT SUBUH';
    var title = 'HUJAN MEREDA';
    var epilogue = 'Suara azan subuh terdengar samar dari masjid gang sebelah. Hujan berhenti total, dan udara kamar 07 terasa hangat kembali. Grendel pintu masih terkunci dari dalam.';
    var chatHead = 'Rina (Kamar 06) • 04:32';
    var chatBody = 'eh kamu gpp kan? semalem aku denger pintu kamar 7 digedor pelan bgt tp pas aku intip lorongnya kosong.';

    if (state.answeredUnknown) {
      endingId = 'PENGHUNI BARU';
      title = 'KUNCI DI BAWAH POT';
      epilogue = 'Cahaya subuh masuk lewat celah tralis jendela. Kamu baru sadar pintu kamar 07 sebenarnya selalu terkunci dari luar — dan kertas tulisan Laras di balik lemari bertanggal hari ini.';
      chatHead = 'Bu Ratna • 04:33';
      chatBody = 'nak, tetangga kos bilang kunci kamar 7 masih utuh di bawah pot depan. kamu semalem jadi masuk kamar atau belum?';
    } else if (state.maxBpm < 135) {
      endingId = 'TENANG DI KEGELAPAN';
      title = 'TIDAK TERGANGGU';
      epilogue = 'Kamu berhasil menjaga napas tetap stabil sampai azan subuh berkumandang. Di bawah pintu, dua bekas jejak kaki basah perlahan mengering sendiri.';
      chatHead = 'Bu Ratna • 04:31';
      chatBody = 'alhamdulillah sudah subuh nak. kalau mau pindah ke kamar 04 di lantai bawah hari ini ibu kosongkan ya.';
    }

    if(state.ritual.found && state.ritual.verified===2 && !state.answeredUnknown){
      endingId='DUA GELAS';
      title='RINA MENUNGGU DI TANGGA';
      epilogue='Alarm berbunyi. Rina menunggu di anak tangga terakhir sambil membawa gelas yang semalam kau pinjam. Gelas yang sama masih terbalik di depan pintumu.';
      chatHead='Rina • 04:36';
      chatBody='Yg satunya jangan dicuci dulu. Ada nama adikku di bawahnya. Aku mau nunjukin ke Ibu.';
    }
    meta.wins = (meta.wins || 0) + 1;
    if (meta.endings.indexOf(endingId) === -1) meta.endings.push(endingId);
    saveMeta(meta);

    if(state.key.place==='locked' && !state.answeredUnknown && endingId!=='DUA GELAS') {
      chatHead='Rina (Kamar 06) • 04:34';
      chatBody='aku lihat laras turun lewat tangga sambil bawa koper. katanya kunci duplikatnya boleh kamu simpan.';
      epilogue += ' Di lubang kunci, tag kuningan itu kini bertuliskan 06.';
    }
    elVicBadge.textContent = '04:30 WIB — ' + endingId;
    elVicTitle.textContent = title;
    if(state.fold.done&&!state.fold.mistakes)epilogue+=' Aku membalik foto di ponsel. Hanya tubuhku yang masih terbalik.';
    if(state.watch.evaded>=3)epilogue+=' Di balik pintu ada denah kamar. Sudut yang paling sering kuperiksa ditandai dengan bekas kuku.';
    if(state.waking?.done)epilogue+=state.waking.failed?
      ' Pukul 04.31, dari dinding kamar enam terdengar jawabanku sendiri. “Lima menit lagi, Rin.”':
      state.waking.wrong?' Kaca weker sudah utuh lagi. Di kuku jempolku terselip '+state.waking.wrong+' serpih kaca.':
      ' Saat kubalik weker, penutup baterainya diketuk dua kali dari dalam.';
    elVicEpilogue.textContent = epilogue;
    if(state.chapter?.done){
      chatHead=state.chapter.saved?'Rina • pinggir jalan':'06 • pesan suara';
      chatBody=state.chapter.saved?'aku udah di bawah. kamu jangan turun dulu, tadi yang ngikutin aku balik lagi.':'Di rekaman terakhir Rina masih mengetuk. Kali ini dari dalam lemari.';
      if(!state.chapter.saved){elVicTitle.textContent='KAMAR ENAM DISEGEL';elVicEpilogue.textContent='Grendel itu masih tertutup. Di depan pintu ada sepasang sandal basah.';}
    }
    elVicChatHead.textContent = chatHead;
    elVicChatBody.textContent = chatBody;

    var allEndings = ['TERBIT SUBUH', 'TENANG DI KEGELAPAN', 'PENGHUNI BARU','DUA GELAS'];
    elVicEndings.innerHTML = allEndings.map(function (e) {
      var got = meta.endings.indexOf(e) !== -1;
      return '<span class="ending-chip' + (got ? ' got' : '') + '">' + (got ? '✓ ' : '○ ') + e + '</span>';
    }).join('');

    elVicStats.textContent = 'Ancaman bertahan: ' + state.encountersSurvived +
      ' • Flash: ' + state.flashesUsed + ' • Grendel: ' + state.boltsHeld +
      ' • Puncak BPM: ' + Math.round(state.maxBpm);
    elVictory.hidden = false;

    if (window.WarungIndieSDK) {
      window.WarungIndieSDK.trackWin({ ending: endingId, encounters: state.encountersSurvived });
    }
  }

  // ==========================================================================
  // PER-FRAME SIMULATION UPDATE
  // ==========================================================================
  function update(dt) {
    state.realSec += dt;
    state.breathPhase += dt * (1.25 + (state.bpm - 65) * 0.015);

    // 6 FPS inhuman stutter + 2-frame twitch alternation
    state.stutterTick += dt;
    if (state.stutterTick >= 0.165) {
      state.stutterTick = 0;
      state.ghostJitterX = (Math.random() - 0.5) * 3.0;
      state.ghostJitterY = (Math.random() - 0.5) * 2.2;
      state.entityFrame = (Math.random() < 0.34) ? 1 : 0;
    }

    // Raindrops & airborne volumetric dust motes
    var rainMult = state.mode === 'dawn' ? Math.max(0.1, 1 - state.dawnProgress) : 1.0;
    for (var i = 0; i < state.rainDrops.length; i++) {
      var rd = state.rainDrops[i];
      rd.y += rd.spd * dt * rainMult;
      rd.x -= rd.spd * 0.22 * dt * rainMult;
      if (rd.y > 152) { rd.y = -8; rd.x = Math.random() * 170; }
      if (rd.x < -8) rd.x = 160;
    }
    for (var di = 0; di < state.dustMotes.length; di++) {
      var dm = state.dustMotes[di];
      dm.x += (dm.vx + Math.sin(state.realSec * 0.8 + dm.phase) * 2.2) * dt;
      dm.y += dm.vy * dt;
      if (dm.y < 60) { dm.y = 300; dm.x = Math.random() * VW; }
      if (dm.x < 0) dm.x = VW;
      if (dm.x > VW) dm.x = 0;
    }

    // Lightning timer
    if (state.mode !== 'dawn' && state.mode !== 'victory') {
      state.nextLightning -= dt;
      if (state.nextLightning <= 0) {
        state.lightning = 0.75 + Math.random() * 0.25;
        state.lightningGhostShadow = (state.bpm > 96 && Math.random() < 0.45);
        state.nextLightning = 11 + Math.random() * 16;
        if (state.mode === 'playing' && !state.paused) AudioEng.playThunder();
      }
    }
    if (state.lightning > 0) state.lightning = Math.max(0, state.lightning - dt * 2.9);

    if (state.mode === 'title') {
      state.pan = 0.5 + Math.sin(state.realSec * 0.18) * 0.36;
      return;
    }

    if (state.mode === 'dread') {
      state.pan = lerp(state.pan, state.targetPan, clamp(dt * 18, 0, 1));
      state.dreadTimer -= dt;
      if (state.dreadTimer <= 0) eruptJumpscare();
      return;
    }

    if (state.mode === 'scare') {
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) finishGameOver();
      return;
    }

    if (state.mode === 'dawn') {
      state.pan = lerp(state.pan, state.targetPan, clamp(dt * 3.5, 0, 1));
      state.eyelidAmt = lerp(state.eyelidAmt, 0, clamp(dt * 8, 0, 1));
      state.dawnProgress = clamp(state.dawnProgress + dt * 0.45, 0, 1);
      if (state.dawnProgress >= 1.0) finishVictory();
      return;
    }

    if (state.mode !== 'playing' || state.paused) return;

    if(window.Saksi.active)return;
    if(window.Malam?.cut&&!state.chapter.opened&&state.fold.done&&!state.threat&&!state.callActive&&state.view==='room'){
      landing();return;
    }
    // 1. Night Clock (02:00 -> 04:30)
    var beforeThree = state.gameMin < 60;
    if(!state.waking?.active)state.gameMin += dt * (150 / 195);
    if (beforeThree && state.gameMin >= 60) window.WarungIndieSDK?.achieve?.('k07-past-3am');
    if (state.gameMin >= 150) {
      beginDawnSequence();
      return;
    }

    // 03:33 Paranormal Wall Clock Anomaly (Loop 6!)
    if (!state.clockGlitchFired && state.gameMin >= 93) {
      state.clockGlitchFired = true;
      state.clockGlitchTimer = 4.5;
      AudioEng.playWhisper(0);
    }
    if (state.clockGlitchTimer > 0) state.clockGlitchTimer -= dt;

    // Unlock 5th hidden Laras note postscript at 03:40
    if (!state.rule5Unlocked && state.gameMin >= 100) {
      state.rule5Unlocked = true;
      unlockRule(4);
    }

    // 2. Look & Head-Tracked Binaural Audio Update (Loop 5!)
    if (gyroSensor && gyroSensor.hasSignal() && state.view === 'room' && !state.eyesClosed) {
      state.targetPan = clamp(0.5 + gyroSensor.getNormX() * 0.55, 0, 1);
    }
    state.pan = lerp(state.pan, state.targetPan, clamp(dt * 9.5, 0, 1));
    AudioEng.setListenerPan(state.pan);

    state.eyelidAmt = lerp(state.eyelidAmt, state.eyesClosed ? 1 : 0, clamp(dt * 11, 0, 1));

    if (state.flashCd > 0) state.flashCd = Math.max(0, state.flashCd - dt);
    if (state.flashAmt > 0) {
      state.flashAmt = Math.max(0, state.flashAmt - dt * 2.4);
      if (state.flashAmt < 0.22 && state.darkBlind < 0.75) state.darkBlind = 0.85;
    } else if (state.darkBlind > 0) {
      state.darkBlind = Math.max(0, state.darkBlind - dt * 0.36);
    }

    if(falseMorning(dt))return;
    state.battery = Math.max(2, state.battery - (state.view === 'hp' ? 0.22 : 0.05) * dt);

    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) elRoomCaption.hidden = true;
    }
    if (state.notifTimer > 0) {
      state.notifTimer -= dt;
      if (state.notifTimer <= 0) elNotifPill.hidden = true;
    }

    // 3. Opt-in Microphone Sensor
    if (micSensor && micSensor.isEnabled()) {
      var ms = micSensor.sample(dt);
      elMicDot.hidden = false;
      elMicDot.style.transform = 'scale(' + (1 + ms.level * 0.9).toFixed(2) + ')';
      elMicDot.classList.toggle('hot', ms.level > 0.45);
      if (ms.spiked && state.micSpikeWarn <= 0) {
        state.micSpikeWarn = 4.5;
        state.bpm = clamp(state.bpm + 12, 60, 165);
        AudioEng.playWhisper(Math.random() < 0.5 ? -0.9 : 0.9);
        showCaption('suaramu terdengar sampai luar...', 2.6);
        if (state.threat) {
          var threat = state.threat;
          // A spike cannot buy time or steal the last chance to finish a hold.
          threat.timer += Math.max(0, Math.min(threat.duration * 0.14,
            threat.duration - threat.timer - (threat.holdNeeded - threat.holdProgress) - 1));
        }
      }
    }
    if (state.micSpikeWarn > 0) state.micSpikeWarn -= dt;

    // 4. Scripted WA Chat Events
    for (var ei = 0; ei < CHAT_EVENTS.length; ei++) {
      var ev = CHAT_EVENTS[ei];
      if (!state.firedEvents[ei] && state.gameMin >= ev.min) {
        state.firedEvents[ei] = true;
        pushChatMessage(ev);
      }
    }

    var routine=state.ritual;
    if(!routine.swapped && routine.step===3 && state.gameMin>39 && currentZone(state.pan)!=='door'){
      routine.swapped=true;
      state.clockGlitchTimer=3;
      pushChatMessage({thread:'grup',sender:'Rina (06)',text:'gelasnya udah kuambil barusan, makasih ya.'});
    }
    // 5. Fake Call Schedule
    if (!state.fold.active && !state.callActive && state.callsTriggered < 2 && state.gameMin >= state.nextCallMin && !state.threat) {
      state.nextCallMin = 118;
      triggerFakeCall();
    }
    if (state.callActive) {
      state.callTimer -= dt;
      state.bpm = clamp(state.bpm + dt * 5.2, 60, 165);
      if(!state.callConnected && state.callsTriggered!==state.ritual.real && state.callTimer<2.3){
        elCallOverlay.querySelector('.call-avatar').textContent='07';
      }
      if (state.callTimer <= 0) closeFakeCall(false,true);
      else syncCallStatus();
    }

    // 6. False Acoustic Cues & Peripheral Hallucinations (Loop 6!)
    var z = currentZone(state.pan);
    learnGaze(dt,z);
    var fold=state.fold;
    if(!fold.done&&!fold.active&&state.threat?.kind==='ceiling'){
      fold.amount=state.threat.holdProgress/state.threat.holdNeeded;
    }else if(fold.active){
      fold.amount=1;
      fold.wait-=dt;
      if(fold.wait<=0){
        fold.active=false;
        fold.done=true;
        fold.mistakes++;
        state.bpm=Math.min(165,state.bpm+29);
        state.answeredUnknown=true;
        state.nextThreatIn=2.5;
        showCaption('dia menjawab dari mulutku. di kaca, tubuhku masih menggantung.',3.2);
      }
    }else fold.amount=Math.max(0,fold.amount-dt*.92);
    state.nextFalseCue -= dt;
    if (state.nextFalseCue <= 0 && !state.threat && !state.callActive) {
      state.nextFalseCue = 22 + Math.random() * 16;
      var kinds = ['handle', 'step_behind', 'creak'];
      AudioEng.playFalseCue(kinds[Math.floor(Math.random() * kinds.length)]);
    }

    if (!state.threat && !state.phantom) {
      state.nextPhantomIn -= dt;
      if (state.nextPhantomIn <= 0 && state.view === 'room') {
        state.nextPhantomIn = 26 + Math.random() * 18;
        state.phantom = {
          kind: z === 'door' ? 'window_shadow' : 'under_door',
          timer: 4.5
        };
        if (state.phantom.kind === 'under_door') AudioEng.playCorridorSteps(true);
      }
    } else if (state.phantom) {
      state.phantom.timer -= dt;
      // Phantom vanishes the instant you look directly at it!
      if ((state.phantom.kind === 'under_door' && z === 'door' && state.phantom.timer < 3.6) ||
          (state.phantom.kind === 'window_shadow' && z === 'window' && state.phantom.timer < 3.6)) {
        state.phantom = null;
        showCaption('cuma bayangan...', 1.8);
      } else if (state.phantom.timer <= 0) {
        state.phantom = null;
      }
    }

    // Listen in the dark between encounters. The next attack is heard earlier.
    if (!state.threat && !state.callActive && state.eyesClosed && state.view === 'room') {
      state.quietTime = Math.min(2, state.quietTime + dt);
      if (!state.focused && state.quietTime >= 2) {
        state.focused = true;
        AudioEng.playBreath(0);
        vibrate([22, 70, 22]);
      }
    } else {
      state.quietTime = 0;
    }

    // 7. Threat Director & Physical Encounters
    if (!state.threat) {
      state.wardrobeOpen = lerp(state.wardrobeOpen, 0.06, clamp(dt * 2.5, 0, 1));
      state.doorTwistAmt = lerp(state.doorTwistAmt, 0, clamp(dt * 4.5, 0, 1));
      var targetFeet = (state.phantom && state.phantom.kind === 'under_door') ? 0.65 : 0;
      state.feetUnderDoor = lerp(state.feetUnderDoor, targetFeet, clamp(dt * 3.0, 0, 1));
      state.bovenEyes = lerp(state.bovenEyes, 0, clamp(dt * 4.0, 0, 1));
      state.tiltY = lerp(state.tiltY, 0, clamp(dt * 3.0, 0, 1));

      if (!state.callActive && !state.fold.active) {
        state.nextThreatIn -= dt;
        if (state.nextThreatIn <= 0) spawnThreat();
      }
    } else {
      var t = state.threat;
      if(t.kind===state.watch.blind && z!==t.kind && state.view==='room'&&!state.eyesClosed){
        t.timer+=dt*(.12+.15*(window.Malam?.pressure||0));
      }
      // Once the bolt is braced, even a last-instant grab holds the strike.
      var braced=t.kind==='door' && state.holdingBolt && z==='door' && state.view==='room';
      var shut=t.kind==='ceiling' && state.eyesClosed && state.view==='room';
      if(t.rewind>0){
        t.rewind=Math.max(0,t.rewind-dt);
        t.timer=t.rewindFrom*(t.rewind/1.25);
      }else if(!braced && !shut)t.timer += dt;
      t.stage = clamp(t.timer / t.duration, 0, 1);

      if (t.kind === 'wardrobe') {
        // Eye contact startles the hand once. A second look no longer works.
        if(!t.caughtLooking && t.stage>.2 && state.view==='room' && z==='wardrobe' && !state.eyesClosed){
          t.caughtLooking=true;
          t.flinch=.82;
          t.latchWindow=window.Malam?.easy?2.15:state.hard||state.nightmare?1.15:1.65;
          AudioEng.playCreak(0);
          showCaption('tahan PEJAM sekarang atau pakai FLASH!',t.latchWindow);
        }
        t.flinch=Math.max(0,(t.flinch||0)-dt);
        t.latchWindow=Math.max(0,(t.latchWindow||0)-dt);
        if(t.flinch>0)t.timer=Math.max(0,t.timer-dt*.93);
        state.wardrobeOpen = lerp(0.14, 0.94, t.stage)-.095*Math.sin(t.flinch*Math.PI/.82);
        if(t.latching){
          if(state.eyesClosed && state.view==='room' && z==='wardrobe'){
            t.latchTime+=dt;
            t.timer=Math.max(0,t.timer-dt);
            state.wardrobeOpen*=1-smoothstep(0,1.25,t.latchTime);
            if(t.latchTime>=1.25){
              AudioEng.playCreak(0);
              vibrate([20,55,25]);
              resolveThreat('klik. lemari terkunci dari dalam.');
              setEyesClosed(false);
            }
          }else t.latching=false;
        }
        if (state.threat && !t.latching && !t.midAudioPlayed && t.stage > 0.45) {
          t.midAudioPlayed = true;
          AudioEng.playCreak(0);
          AudioEng.playBreath(0);
        }
      } else if (t.kind === 'door') {
        state.feetUnderDoor = smoothstep(0.05, 0.24, t.stage);
        state.bovenEyes = smoothstep(0.45, 0.72, t.stage);
        var twistWave = Math.max(0, Math.sin(state.realSec * 5.2));
        state.doorTwistAmt = (0.35 + 0.65 * twistWave) * (state.holdingBolt ? 0.25 : 1.0);

        if (!t.midAudioPlayed && t.stage > 0.34) {
          t.midAudioPlayed = true;
          AudioEng.playDoorTwist(1.0);
        }

        t.kick=Math.max(0,(t.kick||0)-dt);
        if (braced) {
          t.holdProgress += dt;
          state.boltProgress = clamp(t.holdProgress / t.holdNeeded, 0, 1);

          // Loop 6: Intruder physically slams Door 07 twice while you brace Grendel!
          if ((t.slamsDone === 0 && state.boltProgress > 0.34) ||
              (t.slamsDone === 1 && state.boltProgress > 0.72)) {
            t.slamsDone++;
            t.kick=.29;
            AudioEng.playDoorSlam();
            triggerShake(true);
            vibrate([90, 30, 60]);
          }

          if (t.holdProgress >= t.holdNeeded) {
            state.boltsHeld++;
            AudioEng.playCorridorSteps(true);
            resolveThreat('langkahnya menjauh. ada kunci lain yang tertinggal di lubang pintu.');
          }
        } else {
          t.holdProgress = Math.max(0, t.holdProgress - dt * 0.4 * t.holdNeeded);
          state.boltProgress = t.holdProgress / t.holdNeeded;
        }
      } else if (t.kind === 'window') {
        if (!t.midAudioPlayed && t.stage > 0.45) {
          t.midAudioPlayed = true;
          t.scratchAt = state.realSec;
          AudioEng.playWindowScratch();
          AudioEng.playVocal('distant_sob', -1.0, 0.1, -0.5);
        }
      } else if (t.kind === 'ceiling') {
        state.tiltY = lerp(state.tiltY, -22 * smoothstep(0.1, 0.8, t.stage), clamp(dt * 3, 0, 1));
        if (!t.midAudioPlayed && t.stage > 0.42) {
          t.midAudioPlayed = true;
          AudioEng.playWhisper(0);
        }
        // A held gaze feeds the descent. A late blink is still safe if held.
        if (shut) {
          t.holdProgress += dt;
          if (t.holdProgress >= t.holdNeeded) {
            resolveThreat('suara gamelan berhenti. hujan turun lagi.');
            if(!fold.done){
              fold.active=true;
              fold.wait=state.plus?10:13;
              setEyesClosed(false);
              showCaption('kamar terbalik. cari tangan di '+zoneLabel(fold.target).toLowerCase()+' lalu tekan FLASH.',fold.wait);
            }
          }
        }
      }

      // Resolve the bolt / eyelids before judging a last-frame catch.
      t.stage = clamp(t.timer / t.duration, 0, 1);
      if (state.threat && t.stage >= 1.0) {
        if (t.kind === 'window') {
          beginDreadBeat('window', 'Sosok di balik tralis jendela berhasil menarik perhatianmu terlalu lama.',
            'Toleh ke kiri (JENDELA) lalu tekan FLASH untuk mengusir bayangan di kaca.');
        } else if (t.kind === 'wardrobe') {
          beginDreadBeat('wardrobe', 'Pintu lemari kayu terbuka penuh sebelum kamu sempat menyorotnya.',
            'Toleh ke tengah (LEMARI) lalu tekan FLASH sebelum sosok di dalamnya keluar.');
        } else if (t.kind === 'door') {
          beginDreadBeat('door', 'Grendel pintu 07 terlepas saat gagangnya diputar paksa dari lorong.',
            'Toleh ke kanan (PINTU 07) lalu TAHAN tombol GRENDEL sampai langkahnya menjauh.');
        } else {
          beginDreadBeat('ceiling', t.holdProgress>0?'Begitu matamu terbuka, kukunya menancap lagi.':'Kamu tetap membuka mata saat sosok di plafon turun menindih dadamu.',
            'Begitu ada jari merayap dari atas, tahan PEJAMKAN sampai kamarnya terbalik atau sosoknya pergi.');
        }
        return;
      }
    }

    // 8. BPM Physiology
    var targetBpm = 68 + (state.gameMin * 0.14);
    if (state.threat) targetBpm += 24 + state.threat.stage * 38;
    if (state.eyesClosed && (!state.threat || state.threat.kind === 'ceiling')) targetBpm -= 22;
    state.bpm = lerp(state.bpm, clamp(targetBpm, 60, 165), clamp(dt * 1.6, 0, 1));
    if (state.bpm > state.maxBpm) state.maxBpm = state.bpm;
    AudioEng.setHeartbeatBpm(state.bpm);

    syncHud(z);
  }

  // Replacing a text node even with its current value invalidates layout.
  // Compare the live value so resets and puzzle overrides still take effect.
  function readout(el,value){
    if(el.textContent!==value)el.textContent=value;
  }

  function syncHud(z) {
    var clk = formatGameClock(state.gameMin);
    readout(elGameClock, clk);
    readout(elRpClock, clk);
    syncKey(z);
    showChore(z);
    readout(elHudZone, zoneLabel(z));

    var bpmInt = Math.round(state.bpm);
    readout(elHudBpm, bpmInt + ' BPM');
    elHudBpm.classList.toggle('high', bpmInt >= 118);

    var batInt = Math.round(state.battery);
    readout(elHudBat, batInt + '%');
    window.Malam?.gauge?.(elHudBat, batInt/100);
    readout(elRpBat, batInt + '%');
    elHudBat.classList.toggle('low', batInt <= 20);

    var sigDead = (state.threat && state.threat.stage > 0.5) || state.gameMin > 105;
    readout(elRpCarrier, sigDead ? 'Tidak Ada Layanan' : '4G • Lemah');
    elRpCarrier.classList.toggle('dead', sigDead);
    readout(elSignalStat, sigDead ? 'Sinyal hilang' : 'Sinyal 1 bar');
    elViewHp.classList.toggle('panic-high', bpmInt >= 112);

    var flashWarn = state.threat?.kind === 'ceiling';
    btnFlash.classList.toggle('is-cd', state.flashCd > 0);
    btnFlash.classList.toggle('is-warn', flashWarn);
    if (state.flashCd > 0) {
      var maxCd = state.waking?.active ? .85 : state.battery <= 5 ? 3.8 : 2.6;
      readout(elFlashSub, flashWarn ? 'jangan!' : state.flashCd.toFixed(1) + 's');
      elFlashCd.style.width = (clamp(1 - state.flashCd / maxCd, 0, 1) * 100).toFixed(0) + '%';
    } else {
      readout(elFlashSub, flashWarn ? 'jangan!' :
        state.waking?.active ? (state.waking.locked ? 'TERKUNCI' : 'SIAP') : state.battery <= 5 ? 'LEMAH' : 'SIAP');
      elFlashCd.style.width = '0%';
    }

    var showBolt = (z === 'door' && state.view === 'room' && !state.waking?.active);
    if (!showBolt && state.holdingBolt) stopBoltHold();
    btnBolt.toggleAttribute('hidden', !showBolt);
    var doorThreat = !!(state.threat && state.threat.kind === 'door');
    btnBolt.classList.toggle('urgent', doorThreat && !state.holdingBolt);
    if (showBolt) {
      elBoltBar.style.width = Math.round(state.boltProgress * 100) + '%';
      if (state.holdingBolt && doorThreat) {
        readout(elBoltSub, state.threat.kick > 0 ? 'TAHAN!' : Math.round(state.boltProgress * 100) + '%');
      } else if (doorThreat) {
        readout(elBoltSub, 'TAHAN!');
      } else {
        readout(elBoltSub, 'TAHAN');
      }
    }

    var ceilingActive = !!(state.threat && state.threat.kind === 'ceiling');
    var eyesPct = (ceilingActive && state.threat.holdNeeded > 0)
      ? Math.round(clamp(state.threat.holdProgress / state.threat.holdNeeded, 0, 1) * 100)
      : 0;
    btnEyes.classList.toggle('urgent', ceilingActive && !state.eyesClosed);
    btnEyes.classList.toggle('focused', state.focused);
    // Resolve higher-priority actions before touching the live caption.
    var progress=ceilingActive?eyesPct:state.focused?100:Math.round(state.quietTime*50);
    var prompt=state.focused?'FOKUS':state.eyesClosed?(state.quietTime>0?Math.round(state.quietTime*50)+'%':'PEJAM'):ceilingActive?'TAHAN!':'TAHAN 2 Dtk';
    var message=state.threat?'ada sesuatu di kamar. buka mata!'
      :state.focused?'fokus • waktu reaksi +2,5 dtk'
      :'dengarkan hujan... '+Math.floor(state.quietTime*50)+'%';
    if(state.eyesClosed && ceilingActive){
      prompt=eyesPct+'%';
      message=eyesPct>55?'gamelannya mulai menjauh...':'jangan buka dulu...';
    }
    if(state.threat?.latching){
      progress=Math.min(100,Math.floor(state.threat.latchTime*80));
      prompt=progress+'%';
      message='tahan sampai terdengar klik… '+prompt;
    }else if(state.threat?.latchWindow>0&&!state.threat.triedLatch)prompt='TAHAN!';
    if(state.fold.active){
      prompt='BUKA';
      elEyesCaption.toggleAttribute('hidden', true);
      elRoomCaption.toggleAttribute('hidden', false);
      readout(elRoomCaption, 'FLASH • '+zoneLabel(state.fold.target)+' • '+Math.ceil(state.fold.wait)+' dtk — kembalikan lantai ke bawah');
    }else if(state.eyesClosed&&state.fold.amount>.2)message='kamarnya berputar... tetap pejam sampai bunyinya hilang';
    if(elEyesBar)elEyesBar.style.width=progress+'%';
    readout(elEyesSub,prompt);
    readout(elEyesCaption,message);
    var t = state.threat;
    elEdgeLeft.classList.toggle('active', !!(t && t.kind === 'window' && z !== 'window' && t.stage > 0.18));
    elEdgeRight.classList.toggle('active', !!(t && t.kind === 'door' && z !== 'door' && t.stage > 0.18));
    elEdgeTop.classList.toggle('active', !!(t && t.kind === 'ceiling' && !state.eyesClosed && t.stage > 0.12));

    btnPanLeft.style.opacity = state.pan <= 0.04 ? '0.18' : '0.82';
    btnPanRight.style.opacity = state.pan >= 0.96 ? '0.18' : '0.82';
  }

  // ==========================================================================
  // RENDERER — LOOPS 1, 2, 3, 8 (LIGHTNING SHADOWS, DUST, CHROMATIC ABERRATION)
  // ==========================================================================
  var turningFrame;
  var reduceRoll=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rollBedroom(amount){
    if(!turningFrame){
      turningFrame=document.createElement('canvas');
      turningFrame.width=VW;turningFrame.height=VH;
    }
    turningFrame.getContext('2d').drawImage(canvas,0,0,VW,VH);
    var angle=Math.PI*(reduceRoll?Math.round(amount):smoothstep(0,1,amount));
    ctx.save();
    ctx.translate(VW*.5,VH*.5);
    ctx.fillStyle='#030304';ctx.fillRect(-VW*.5,-VH*.5,VW,VH);
    ctx.rotate(angle);
    ctx.drawImage(turningFrame,-VW*.5,-VH*.5);
    ctx.restore();
  }

  function drawCeilingHand(g,x,y,amount){
    var still=reduceRoll||window.NightOptions?.still;
    var urgency=state.fold.active?1-clamp(state.fold.wait/(state.plus?10:13),0,1):0;
    var grasp=smoothstep(.65,1,urgency);
    var sway=still?0:Math.sin(state.realSec*1.8)*2;
    // The shoulder stays inside the broken ceiling panel. The forearm unfolds
    // towards the player, followed by the thumb and then the fingertips.
    g.save();g.translate(x,y);
    g.fillStyle='#0d0909';g.strokeStyle='#675747';g.lineWidth=1;
    g.beginPath();g.moveTo(-65,-32);g.lineTo(-41,-39);g.lineTo(-30,-34);
    g.lineTo(-13,-40);g.lineTo(14,-33);g.lineTo(-17,-23);
    g.lineTo(-25,-26);g.lineTo(-40,-20);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(-63,-32);g.lineTo(-70,-28);g.lineTo(-92,-36);
    g.moveTo(-13,-40);g.lineTo(-20,-46);g.lineTo(-15,-58);g.stroke();
    g.translate(-29,-31);g.scale(.78+.22*amount,.08+.92*amount);
    var lift=still?.65:urgency;
    var elbowX=38-41*lift,elbowY=34+23*lift;
    var wx=17+17*lift+sway,wy=69+53*lift-(still?0:13*grasp);
    function bone(ax,ay,bx,by,w,tip){
      var len=Math.hypot(bx-ax,by-ay);
      g.save();g.translate(ax,ay);g.rotate(Math.atan2(ax-bx,by-ay));
      var skin=g.createLinearGradient(-w,0,w,0);
      skin.addColorStop(0,'#211a1b');skin.addColorStop(.27,'#503b31');skin.addColorStop(.68,'#917a5f');
      skin.addColorStop(.9,'#604c3f');skin.addColorStop(1,'#161313');
      g.fillStyle=skin;g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(-w*1.2,len*.45,-tip,len);
      g.quadraticCurveTo(0,len+tip,tip,len);g.quadraticCurveTo(w*1.45,len*.3,w,0);
      g.quadraticCurveTo(0,-w,-w,0);g.fill();
      g.save();g.clip();
      for(var k=0;k<24;k++){
        var stainX=Math.sin(k*14.723)*w,stainY=(17*k)%len;
        g.fillStyle=k%3?'#32192347':'#c4ad8c42';g.fillRect(stainX,stainY,1+k%3,k%4+1);
      }
      g.lineWidth=.66;g.strokeStyle='#311920a0';
      g.beginPath();g.moveTo(-w*.5,1);g.bezierCurveTo(w*.24,len*.4,-w*.55,len*.6,-tip*.13,len-2);
      g.moveTo(-w*.16,len*.49);g.lineTo(w*.2,len*.37);g.stroke();
      if(ax===0){
        g.fillStyle='#292626';g.beginPath();g.moveTo(-16,-10);g.lineTo(15,-9);
        for(var tear=12;tear>=-12;tear-=2)g.lineTo(tear,len*.48+4*Math.sin(tear*6.8));
        g.fill();
        g.strokeStyle='#9a88744a';g.lineWidth=1.4;
        for(var seam=-9;seam<12;seam+=4){
          g.beginPath();g.moveTo(seam,-2);g.quadraticCurveTo(seam+6,len*.25,seam-1,len*.4);g.stroke();
        }
      }
      g.restore();
      g.restore();
    }
    bone(0,0,elbowX,elbowY,11,8);
    var socket=g.createRadialGradient(elbowX,elbowY,3,elbowX,elbowY,13);
    socket.addColorStop(0,'#180f1566');socket.addColorStop(1,'#28131200');
    g.fillStyle=socket;g.fillRect(elbowX-13,elbowY-13,26,26);
    bone(elbowX,elbowY,wx,wy,9,5.7);
    var jointLight=g.createRadialGradient(elbowX+2,elbowY-1,1,elbowX+2,elbowY-1,7);
    jointLight.addColorStop(0,'#6c5646fa');jointLight.addColorStop(1,'#6c564600');
    g.fillStyle=jointLight;g.fillRect(elbowX-5,elbowY-8,14,14);
    g.strokeStyle='#30191d8d';g.lineWidth=.65;
    g.beginPath();g.moveTo(elbowX-6,elbowY);g.quadraticCurveTo(elbowX-3,elbowY+2,elbowX+1,elbowY);g.stroke();
    g.translate(wx,wy);g.rotate(.36-.65*lift);
    var reach=1+.54*lift;
    g.scale(reach,reach);
    var palm=g.createLinearGradient(-12,0,13,0);
    palm.addColorStop(0,'#21181b');palm.addColorStop(.32,'#523f38');palm.addColorStop(.76,'#907864');palm.addColorStop(1,'#362723');
    g.fillStyle=palm;g.beginPath();g.moveTo(-5,-4);g.bezierCurveTo(-6,3,-13,5,-10,17);
    g.quadraticCurveTo(2,22,10,16);g.quadraticCurveTo(10,6,5,-3);g.fill();
    g.lineCap='round';g.lineJoin='round';
    g.strokeStyle='#272932bf';g.lineWidth=.7;
    g.beginPath();g.moveTo(3,-3);g.bezierCurveTo(-4,2,5,6,1,9);
    g.lineTo(-3,11);g.lineTo(-3.5,14);g.moveTo(1,9);g.lineTo(5,10);g.lineTo(6,12);g.stroke();
    g.strokeStyle='#331e218b';g.lineWidth=.6;
    g.beginPath();g.moveTo(-4,1);g.quadraticCurveTo(0,3,5,.6);
    g.moveTo(-4,-.4);g.quadraticCurveTo(0,1,3,-.6);g.stroke();
    for(var spot=0;spot<25;spot++){
      g.fillStyle=spot%4?'#40192572':'#cda68266';
      g.beginPath();g.ellipse(7*Math.sin(spot*7.2),5+(spot*7)%11,.42+spot%3*.24,.44,spot,0,Math.PI*2);g.fill();
    }
    // Tendons fan out from the wrist. Keep the old staggered curl, letting
    // the soft edges of adjoining phalanges overlap each other as they flex.
    for(var i=-1;i<4;i++){
      var thumb=i===-1,root=thumb?-7:i*5-7.5;
      var bend=smoothstep(.64+i*.045,.94+i*.014,urgency);
      var spread=thumb?-1.05:(i-1.5)*(.18+.24*urgency);
      var len=thumb?8:[10,12,10.5,8][i];
      var px=root,py=thumb?6:17-Math.abs(i-1.3);
      if(!thumb){
        g.lineWidth=.88;g.strokeStyle='#29161b8a';g.beginPath();g.moveTo(root-1,py);
        g.quadraticCurveTo(root*.8-1,8,root*.34-1,-2);g.stroke();
        g.lineWidth=.55;g.strokeStyle='#e3c49e53';g.beginPath();g.moveTo(root,py-1);
        g.quadraticCurveTo(root*.8,8,root*.34,-2);g.stroke();
      }
      for(var joint=0;joint<3;joint++){
        var angle=spread-(thumb?-1:1)*bend*joint*.8;
        var w=(thumb?2.64:2.42)-joint*.32-(i===3?.25:0);
        g.save();g.translate(px,py);g.rotate(-angle);
        var tissue=g.createLinearGradient(-w,0,w,0);
        tissue.addColorStop(0,'#24191c');tissue.addColorStop(.36,'#564036');
        tissue.addColorStop(.72,joint===2?'#795744':'#927764');tissue.addColorStop(1,'#412b28');
        g.fillStyle=tissue;g.beginPath();g.moveTo(-w,.5);
        g.bezierCurveTo(-w,-2,w,-2,w,.5);
        g.bezierCurveTo(w,len*.32,w*.6,len*.64,w*.87,len);
        g.quadraticCurveTo(0,len+w*1.2,-w*.86,len);
        g.bezierCurveTo(-w*.61,len*.58,-w,len*.37,-w,.5);g.fill();
        g.strokeStyle='#25151ad0';g.lineWidth=.43;
        for(var crease=0;crease<2;crease++){
          g.beginPath();g.moveTo(-w*.7,crease);
          g.quadraticCurveTo(0,crease+.8,w*.6,crease-.42);g.stroke();
        }
        g.fillStyle='#4b20267a';g.beginPath();g.ellipse(-.65,.05,w*.7,1.4,.36,0,Math.PI*2);g.fill();
        g.fillStyle='#d2b8958f';g.fillRect(.45,-.48,.86,.52);
        if(joint===2){
          var nail=g.createLinearGradient(0,len-3,0,len+3);
          nail.addColorStop(0,'#97816a');nail.addColorStop(.38,'#51312c');nail.addColorStop(1,'#130e12');
          g.fillStyle=nail;g.beginPath();g.moveTo(-1.29,len-2);
          g.quadraticCurveTo(0,len-3.4,1.08,len-2);g.quadraticCurveTo(1.36,len+2,-2.7,len+4.6);
          g.quadraticCurveTo(-1,len+1,-1.29,len-2);g.fill();
        }
        g.restore();
        px+=Math.sin(angle)*len;py+=Math.cos(angle)*len;len*=.72;
      }
    }
    g.restore();
  }
  function render() {
    if (state.mode === 'gameover' || state.mode === 'victory' || state.paused) return;
    if (state.mode === 'playing' && state.view === 'hp') return;

    if (state.mode === 'scare') {
      window.Kamar07Stage?.hide();
      renderJumpscare();
      return;
    }

    if (window.Kamar07Stage?.present(canvas,state)) return;
    var sx = Math.round(state.pan * (PAN_W - VW));
    var breathY = Math.sin(state.breathPhase) * 2.2;
    var camY = Math.round(state.tiltY + breathY);

    sceneCtx.fillStyle = '#181714';
    sceneCtx.fillRect(0, 0, VW, VH);
    if (-camY > 0) {
      // Seamless ceiling extension when tilting upward toward ceiling threat
      sceneCtx.drawImage(panoCanvas, sx, 0, VW, Math.min(36, -camY + 4), 0, 0, VW, -camY + 2);
    }
    sceneCtx.drawImage(panoCanvas, sx, 0, VW, VH, 0, -camY, VW, VH);

    var toX = function (wx) { return wx - sx; };
    var toY = function (wy) { return wy - camY; };
    var dawn = state.mode === 'dawn' ? state.dawnProgress : smoothstep(132, 150, state.gameMin) * 0.45;

    // ---- ZONE 0: RAINY NIGHT WINDOW + SWAYING CURTAIN + BANANA LEAVES + ENTITY ----
    var winX = toX(42);
    var winY = toY(84);
    if (winX < VW && winX + 154 > 0) {
      sceneCtx.save();
      sceneCtx.beginPath();
      sceneCtx.rect(winX, winY, 154, 150);
      sceneCtx.clip();

      var lFlash = state.lightning;
      var skyR = Math.round(10 + lFlash * 155 + dawn * 62);
      var skyG = Math.round(14 + lFlash * 168 + dawn * 76);
      var skyB = Math.round(20 + lFlash * 195 + dawn * 102);
      sceneCtx.fillStyle = 'rgb(' + skyR + ',' + skyG + ',' + skyB + ')';
      sceneCtx.fillRect(winX, winY, 154, 150);

      var lampG = sceneCtx.createRadialGradient(winX + 34, winY + 122, 4, winX + 34, winY + 122, 74);
      lampG.addColorStop(0, 'rgba(175, 132, 72, 0.38)');
      lampG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sceneCtx.fillStyle = lampG;
      sceneCtx.fillRect(winX, winY, 154, 150);

      // The roof across the courtyard. A second tenant reaches the ladder only after the glass turns.
      sceneCtx.save();
      sceneCtx.translate(winX,winY);
      sceneCtx.fillStyle='#090d10';
      sceneCtx.fillRect(0,89,115,62);
      sceneCtx.fillRect(0,86,118,4);
      sceneCtx.fillRect(72,60,32,26);
      sceneCtx.fillRect(76,57,24,4);
      sceneCtx.fillStyle='rgba(159,182,175,.28)';
      for(var rib=0;rib<4;rib++)sceneCtx.fillRect(73,61+rib*6,25-rib,1);
      sceneCtx.strokeStyle='#05080b';sceneCtx.lineWidth=1.6;
      sceneCtx.beginPath();
      sceneCtx.moveTo(106,87);sceneCtx.lineTo(106,54);sceneCtx.lineTo(114,54);sceneCtx.lineTo(114,87);
      for(var rung=59;rung<87;rung+=6){sceneCtx.moveTo(106,rung);sceneCtx.lineTo(114,rung);}
      sceneCtx.moveTo(90,57);sceneCtx.quadraticCurveTo(53,75,0,50);sceneCtx.stroke();
      sceneCtx.fillStyle=state.chapter?.done?'#202326':'#785f3f';
      sceneCtx.fillRect(18,97,14,13);sceneCtx.fillRect(34,97,7,13);
      if(state.ritual?.swapped&&!state.chapter?.done){
        sceneCtx.translate(111,62+5*Math.sin(state.realSec*.44));
        sceneCtx.fillStyle='#07080a';sceneCtx.beginPath();sceneCtx.ellipse(0,-3,4,6,0,0,Math.PI*2);sceneCtx.fill();
        sceneCtx.fillRect(-5,1,10,18);sceneCtx.fillRect(-9,-7,2,14);
        sceneCtx.fillStyle='#857862';sceneCtx.fillRect(-9,-8,2,3);
      }
      sceneCtx.restore();

      var sway = Math.sin(state.realSec * 1.4) * 5;
      sceneCtx.fillStyle = (lFlash > 0.2 || dawn > 0.3) ? '#080b10' : '#050709';
      sceneCtx.beginPath();
      sceneCtx.moveTo(winX - 8, winY + 146);
      sceneCtx.quadraticCurveTo(winX + 42 + sway, winY + 94, winX + 86 + sway * 1.4, winY + 114);
      sceneCtx.quadraticCurveTo(winX + 48 + sway, winY + 128, winX + 12, winY + 154);
      sceneCtx.fill();

      sceneCtx.beginPath();
      sceneCtx.moveTo(winX + 162, winY + 95);
      sceneCtx.quadraticCurveTo(winX + 120 - sway, winY + 74, winX + 94 - sway, winY + 96);
      sceneCtx.quadraticCurveTo(winX + 128 - sway, winY + 106, winX + 162, winY + 118);
      sceneCtx.fill();

      // WINDOW WATCHER (2-frame animated uncanny portrait!)
      if (state.threat && state.threat.kind === 'window' && SPRITES.window.length) {
        var wt = state.threat.stage;
        var wSp = SPRITES.window[state.entityFrame % SPRITES.window.length];
        var scale = 0.72 + wt * 0.42;
        var gw = wSp.width * scale;
        var gh = wSp.height * scale;
        var gx = winX + 78 - gw * 0.5 + state.ghostJitterX * wt;
        var gy = winY + 154 - gh * (0.68 + wt * 0.25) + state.ghostJitterY * wt;
        sceneCtx.globalAlpha = clamp(0.45 + wt * 0.55 + lFlash * 0.35, 0, 1);
        // A shoulder takes the load first, then her jaw reaches the pane.
        var stillWatcher=reduceRoll||window.NightOptions?.still;
        var crawl=stillWatcher?0:Math.sin(wt*12.57);
        // The first scrape leads the head by a fraction of a second.
        var scrapeTime=state.realSec-(state.threat.scratchAt??Infinity);
        var recoil=stillWatcher?0:smoothstep(.06,.19,scrapeTime)*(1-smoothstep(.19,.62,scrapeTime));
        var leanX=(state.pan-.12)*wt*22+crawl*4-6*recoil;
        gy+=recoil*4;
        sceneCtx.save();
        sceneCtx.translate(gx+gw*.5,gy+gh*.78);
        sceneCtx.scale(gw/100,gh/125);
        var coat=sceneCtx.createLinearGradient(-52,8,45,0);
        coat.addColorStop(0,'#091013');coat.addColorStop(.31,'#655f53');
        coat.addColorStop(.7,'#2a2623');coat.addColorStop(1,'#050609');
        sceneCtx.fillStyle=coat;sceneCtx.beginPath();sceneCtx.moveTo(-16,-13);
        sceneCtx.quadraticCurveTo(-21,3,-41,6+crawl*4);
        sceneCtx.quadraticCurveTo(-55,11,-57,71);sceneCtx.lineTo(56,71);
        sceneCtx.quadraticCurveTo(57,3-crawl*3,30,-2);sceneCtx.lineTo(12,-10);sceneCtx.fill();
        for(var fold=-4;fold<=4;fold++){
          sceneCtx.strokeStyle=fold%2?'#120e11ad':'#a290743d';sceneCtx.lineWidth=1.6;
          sceneCtx.beginPath();sceneCtx.moveTo(fold*8,11+Math.abs(fold)*1.2);
          sceneCtx.quadraticCurveTo(fold*7,27,fold*11+crawl*4,68);sceneCtx.stroke();
        }
        sceneCtx.restore();
        gx+=leanX;
        gy-=Math.abs(crawl)*2;
        sceneCtx.save();
        sceneCtx.translate(gx+gw*.5,gy+gh*.79);
        sceneCtx.rotate((stillWatcher?0:Math.sin(state.realSec*.9)*.05) + (state.pan-.12)*wt-.18*recoil);
        sceneCtx.drawImage(wSp,-gw*.5,-gh*.79,gw,gh);
        for(var strand=0;strand<18;strand++){
          var dir=strand%2?1:-1,offset=(.24+.08*Math.sin(strand*5))*gw*dir;
          sceneCtx.lineWidth=strand%3?1:.6;sceneCtx.strokeStyle=strand%4?'#090708e0':'#5547398a';
          sceneCtx.beginPath();sceneCtx.moveTo(offset,-gh*.49);
          sceneCtx.quadraticCurveTo(offset*1.65,-gh*.27,offset*1.33-leanX*.8,17+strand*1.4);sceneCtx.stroke();
        }
        sceneCtx.restore();
        if(wt>.41){
          var mist=sceneCtx.createRadialGradient(gx+gw*.49,gy+gh*.61,0,gx+gw*.49,gy+gh*.61,28);
          mist.addColorStop(0,'#aecacb48');mist.addColorStop(1,'#ccdddc00');
          sceneCtx.fillStyle=mist;sceneCtx.globalAlpha=clamp((wt-.41)*2,0,1)*(stillWatcher?.7:.7+.29*Math.sin(state.realSec*2));
          sceneCtx.fillRect(gx+gw*.49-28,gy+gh*.61-28,56,56);
        }
        if(wt>.12){
          var lean=smoothstep(.12,.75,wt);
          sceneCtx.save();
          sceneCtx.lineCap='round';
          for(var f=0;f<4;f++){
            var drag=stillWatcher?Number(scrapeTime>=0):smoothstep(0,.34,scrapeTime-f*.046);
            var px=winX+34+f*5,py=winY+112+lean*18+Math.cos(f*.9)*6;
            if(drag>0){
              sceneCtx.globalAlpha=.78;
              sceneCtx.strokeStyle='#c5e0df';sceneCtx.lineWidth=.8;
              sceneCtx.beginPath();sceneCtx.moveTo(px,py);
              sceneCtx.quadraticCurveTo(px+drag,py+drag*6,px-3*drag,py+14*drag);sceneCtx.stroke();
              px-=3*drag;py+=14*drag;
            }
            sceneCtx.globalAlpha=lean*.42;
            sceneCtx.strokeStyle='#739095';sceneCtx.lineWidth=2;
            sceneCtx.beginPath();sceneCtx.moveTo(px+3,py-lean*30);sceneCtx.lineTo(px,py);sceneCtx.stroke();
            sceneCtx.globalAlpha=lean*.84;
            sceneCtx.strokeStyle='#857e70';sceneCtx.lineWidth=3;
            sceneCtx.beginPath();sceneCtx.moveTo(px,py);
            sceneCtx.quadraticCurveTo(px-1.5-3*drag,py+9,winX+39+f*4,winY+141+lean*22);
            sceneCtx.stroke();
            sceneCtx.fillStyle='#352924';sceneCtx.fillRect(px-1,py-1,2,3);
          }
          sceneCtx.restore();
        }
        sceneCtx.globalAlpha = 1;
      } else if (state.phantom && state.phantom.kind === 'window_shadow') {
        sceneCtx.fillStyle = 'rgba(4, 4, 6, 0.72)';
        sceneCtx.beginPath();
        sceneCtx.ellipse(winX + 118, winY + 122, 22, 34, -0.1, 0, Math.PI * 2);
        sceneCtx.fill();
      }

      // Diagonal falling rain
      sceneCtx.strokeStyle = lFlash > 0.25 ? 'rgba(220,235,255,0.48)' : 'rgba(135,155,175,0.28)';
      sceneCtx.lineWidth = 1;
      for (var ri = 0; ri < state.rainDrops.length; ri++) {
        var rd = state.rainDrops[ri];
        sceneCtx.beginPath();
        sceneCtx.moveTo(winX + rd.x, winY + rd.y);
        sceneCtx.lineTo(winX + rd.x - rd.len * 0.22, winY + rd.y + rd.len);
        sceneCtx.stroke();
      }

      // Iron tralis bars
      sceneCtx.fillStyle = '#141312';
      for (var bx = 24; bx < 154; bx += 26) sceneCtx.fillRect(winX + bx, winY, 4, 150);
      sceneCtx.fillRect(winX, winY + 50, 154, 4);
      sceneCtx.fillRect(winX, winY + 102, 154, 4);
      // Finger trails sit over the bars. They are on this side of the glass.
      if (state.realSec < state.printUntil) {
        var left = state.printUntil - state.realSec;
        sceneCtx.translate(winX + 85, winY + 81);
        sceneCtx.rotate(-0.24);
        sceneCtx.globalAlpha = Math.min(1, left / 4);
        sceneCtx.fillStyle = 'rgba(185,210,217,.4)';
        sceneCtx.beginPath();
        sceneCtx.ellipse(0, 0, 13, 16, 0, 0, 2 * Math.PI);
        sceneCtx.ellipse(-15, -4, 4, 11, -0.66, 0, 2 * Math.PI);
        sceneCtx.fill();
        for (var finger = 0; finger < 4; finger++) {
          var fx = finger * 7 - 10;
          var fy = -24 + Math.abs(finger - 1) * 4;
          sceneCtx.beginPath();
          sceneCtx.ellipse(fx, fy, 2.7, 10, fx / 65, 0, 2 * Math.PI);
          sceneCtx.fill();
          sceneCtx.fillRect(fx, fy + 6, 1, (8 - left) * (4 + finger));
        }
      }
      sceneCtx.restore();
    }

    // Gently billowing left window curtain
    var curtX = toX(14);
    var curtY = toY(74);
    if (curtX < VW && curtX + 42 > 0) {
      var draft = state.ritual.step ? -15 : Math.sin(state.realSec * 1.1) * 3.5;
      var cGrad = sceneCtx.createLinearGradient(curtX, curtY, curtX + 34, curtY);
      cGrad.addColorStop(0, '#1e2024');
      cGrad.addColorStop(0.5, '#33363c');
      cGrad.addColorStop(1, '#121316');
      sceneCtx.fillStyle = cGrad;
      sceneCtx.beginPath();
      sceneCtx.moveTo(curtX, curtY);
      sceneCtx.lineTo(curtX + 30, curtY);
      sceneCtx.quadraticCurveTo(curtX + 34 + draft, curtY + 100, curtX + 27 + draft * 1.2, curtY + 198);
      sceneCtx.lineTo(curtX, curtY + 198);
      sceneCtx.closePath();
      sceneCtx.fill();
    }

    // ---- ZONE 1: 3D HINGED WARDROBE + ARTICULATED FINGERS + LIVING WALL CLOCK ----
    var wLeftX = toX(282);
    var wTopY = toY(102);
    if (wLeftX < VW + 80 && wLeftX + 140 > -40) {
      var open = state.wardrobeOpen;
      sceneCtx.fillStyle = '#030203';
      sceneCtx.fillRect(wLeftX + 2, wTopY, 66, 186);
      sceneCtx.fillStyle = '#110f12';
      sceneCtx.fillRect(wLeftX + 12, wTopY + 18, 22, 92);

      if (state.threat && state.threat.kind === 'wardrobe' && SPRITES.wardrobe.length) {
        var vt = state.threat.stage;
        var vSp = SPRITES.wardrobe[state.entityFrame % SPRITES.wardrobe.length];
        sceneCtx.save();
        sceneCtx.beginPath();
        sceneCtx.rect(wLeftX + 2, wTopY, 66, 186);
        sceneCtx.clip();
        var vScale = 0.68 + vt * 0.36;
        var vw = vSp.width * vScale;
        var vh = vSp.height * vScale;
        var vx = wLeftX + 61 - vw * (0.39 + vt * 0.32) + state.ghostJitterX * vt;
        var vy = wTopY + 34 - vt * 12 + state.ghostJitterY * vt;
        sceneCtx.globalAlpha = clamp(0.35 + vt * 0.65, 0, 1);
        // The neck follows the shoulder but the reflected head never turns with it.
        var neckX = vx + vw*.5;
        var neckY = vy + vh*.67;
        var inhale = Math.sin(state.realSec*2.2);
        var shawl = sceneCtx.createLinearGradient(neckX-22,neckY,neckX+30,neckY);
        shawl.addColorStop(0,'#090908');shawl.addColorStop(.58,'#726658');shawl.addColorStop(1,'#131415');
        sceneCtx.fillStyle=shawl;
        sceneCtx.beginPath();sceneCtx.moveTo(neckX-9,neckY-4);sceneCtx.lineTo(neckX+8,neckY-3);
        sceneCtx.bezierCurveTo(neckX+13,neckY+13,neckX+27,neckY+4,neckX+32,neckY+21+inhale);
        sceneCtx.lineTo(neckX+26,neckY+93);sceneCtx.lineTo(neckX-24,neckY+96);
        sceneCtx.lineTo(neckX-33,neckY+19);sceneCtx.closePath();sceneCtx.fill();
        sceneCtx.save();sceneCtx.translate(neckX,neckY);
        sceneCtx.rotate(-.24*vt+.06*inhale);sceneCtx.drawImage(vSp,-vw*.5,-vh*.67,vw,vh);
        sceneCtx.restore();
        for(var lock=0;lock<22;lock++){
          var lockX=neckX+14+Math.sin(lock*13.1)*7;
          sceneCtx.strokeStyle=lock%5?'#090809':'#292220';sceneCtx.lineWidth=.8+lock%3*.4;
          sceneCtx.beginPath();sceneCtx.moveTo(lockX,neckY-26);
          sceneCtx.bezierCurveTo(lockX+8,neckY+4,lockX-7+inhale*3,neckY+21,lockX-1+inhale*5,neckY+32+lock*1.6);
          sceneCtx.stroke();
        }
        sceneCtx.restore();
      }

      // A tiny catch in the hinge precedes the long swing. Input is live
      // throughout, so a player who sees the seam can flash immediately.
      var catchTime=state.threat?.kind==='wardrobe'?state.threat.timer:1;
      var tug=catchTime<.41&&!reduceRoll&&!window.NightOptions?.still ?
        Math.sin(Math.PI*clamp(catchTime/.41,0,1))*2 : 0;
      var doorWidth = Math.max(8, Math.round(66 * Math.cos(open * 1.28)-tug));
      var perspectiveDrop = Math.round(open * 12);
      sceneCtx.fillStyle = '#3b2b1d';
      sceneCtx.beginPath();
      sceneCtx.moveTo(wLeftX, wTopY);
      sceneCtx.lineTo(wLeftX + doorWidth, wTopY - perspectiveDrop * 0.5);
      sceneCtx.lineTo(wLeftX + doorWidth, wTopY + 186 + perspectiveDrop);
      sceneCtx.lineTo(wLeftX, wTopY + 186);
      sceneCtx.closePath();
      sceneCtx.fill();
      sceneCtx.strokeStyle = '#1a110a';
      sceneCtx.lineWidth = 1.5;
      sceneCtx.stroke();

      sceneCtx.save();
      sceneCtx.clip();
      sceneCtx.drawImage(panoCanvas,282,102,66,186,wLeftX,wTopY-perspectiveDrop*.5,doorWidth,186+perspectiveDrop*1.5);
      sceneCtx.fillStyle = 'rgba(5,5,6,' + open * .64 + ')';
      sceneCtx.fillRect(wLeftX, wTopY-10, doorWidth,220);
      sceneCtx.restore();

      // A second occupant in the mirror moves before the wardrobe opens.
      var mirror = toX(363), glassY = toY(118);
      sceneCtx.save(); sceneCtx.beginPath();sceneCtx.rect(mirror,glassY,40,149);sceneCtx.clip();
      var glimpse = state.mode === 'title' ? .45 : state.threat ? .55 : Math.max(0, Math.sin(state.realSec*.48)-.64)*1.1;
      if (glimpse > 0 && !(state.threat && state.threat.kind === 'wardrobe')) {
        sceneCtx.globalAlpha = glimpse;
        var watching=state.answeredUnknown;
        sceneCtx.drawImage(SPRITES.window[watching?state.entityFrame:0],
          mirror+(state.pan-.5)*(watching?-68:100)-(watching?15:7),
          glassY+22+Math.sin(state.realSec*1.6)*2,watching?69:53,watching?93:74);
      }
      if(state.watch && state.watch.until>state.realSec){
        var drift=state.watch.until-state.realSec;
        sceneCtx.globalAlpha=Math.min(.74,drift*.45);
        var crack=state.watch.incident;
        sceneCtx.drawImage(SPRITES.window[state.entityFrame],mirror-26+Math.sin(drift)*6,glassY+24-drift*5,91,111);
        sceneCtx.strokeStyle='#c7d5c8';sceneCtx.lineWidth=.5;
        for(var shard=0;shard<6;shard++){
          var origin=(crack%7)*4+5;
          sceneCtx.beginPath();sceneCtx.moveTo(mirror+origin,glassY+60);
          sceneCtx.lineTo(mirror+origin+Math.sin(shard*11)*11,glassY+shard*13);
          sceneCtx.lineTo(mirror+shard*8,glassY+(shard%2?110:4));sceneCtx.stroke();
        }
      }
      sceneCtx.globalAlpha = .25; sceneCtx.fillStyle='#aac4c6';
      sceneCtx.beginPath();sceneCtx.moveTo(mirror+20,glassY);sceneCtx.lineTo(mirror+30,glassY);
      sceneCtx.lineTo(mirror-10,glassY+125);sceneCtx.lineTo(mirror-20,glassY+125);sceneCtx.fill();sceneCtx.restore();

      // Room key tied to the wardrobe latch, nudged by the second hand inside.
      if(state.key.place==='wardrobe') {
      var keyX = wLeftX+75;
      var keyY = wTopY+95;
      sceneCtx.save();sceneCtx.translate(keyX,keyY);
      sceneCtx.rotate(Math.sin(state.realSec*3.5)*(.034+open*.32));
      sceneCtx.strokeStyle='#94714a';sceneCtx.lineWidth=1.2;
      sceneCtx.beginPath();sceneCtx.ellipse(0,2,3,5,0,0,Math.PI*2);sceneCtx.stroke();
      sceneCtx.fillStyle='#b68a57';sceneCtx.fillRect(-2,6,1.8,16);
      sceneCtx.fillRect(-5,19,4,2);sceneCtx.fillRect(-4,16,3,1.5);
      sceneCtx.rotate(-.33);sceneCtx.fillStyle='#4b1514';sceneCtx.fillRect(1,6,10,14);
      sceneCtx.fillStyle='#d4b282';sceneCtx.font='6px monospace';sceneCtx.fillText('07',2,15);
      sceneCtx.restore();

      }
      // Articulated shaded pale fingers gripping around the swinging wardrobe door edge
      if (state.threat && state.threat.kind === 'wardrobe' && open > 0.25) {
        var edgeX = wLeftX + doorWidth;
        var recoil=Math.sin((state.threat.flinch||0)*Math.PI/.82);
        var grip = .5 + .5*Math.sin(state.realSec*3.5);
        // Abrasions sit on the lacquer as each finger jerks back into the gap.
        for(var scratch=0;scratch<4;scratch++){
          sceneCtx.fillStyle='#271611';
          sceneCtx.fillRect(edgeX-18+scratch,wTopY+86+scratch*4.5,11,.85);
          sceneCtx.fillStyle='#8d6646';
          sceneCtx.fillRect(edgeX-18+scratch,wTopY+85+scratch*4.5,6,.6);
        }
        var fLens = [8+grip, 12+grip*3, 11+grip*2, 7+grip];
        var fTilt = [-1, 0, 1, 2];
        for (var fi = 0; fi < 4; fi++) {
          var fy = wTopY + 86 + fi * 4.5;
          var fl = fLens[fi]*(1-recoil*(.94-fi*.055));
          sceneCtx.fillStyle = 'rgba(18, 16, 15, 0.72)';
          sceneCtx.lineCap='round';sceneCtx.lineWidth=3.8;
          sceneCtx.strokeStyle='#0d0e10';sceneCtx.beginPath();sceneCtx.moveTo(edgeX+5,fy+1);
          sceneCtx.quadraticCurveTo(edgeX,fy-2,edgeX-fl,fy+fTilt[fi]);sceneCtx.stroke();
          sceneCtx.lineWidth=2.6;sceneCtx.strokeStyle='#968b77';sceneCtx.stroke();
          sceneCtx.fillStyle='#413a32';sceneCtx.fillRect(edgeX-fl-1,fy+fTilt[fi]-.8,3,1.4);
        }
      }
    }

    // Living Wall Clock hands (ticks with real gameMin & spins backward at 03:33!)
    var clkX = toX(451), clkY = toY(98);
    if (clkX > -16 && clkX < VW + 16) {
      var minAng = state.clockGlitchTimer > 0
        ? (-state.realSec * 12.0)
        : ((state.gameMin % 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
      if(state.ritual.step>=3){
        sceneCtx.save();sceneCtx.fillStyle='#311d16';
        sceneCtx.fillRect(clkX-13,clkY+17,27,11);
        sceneCtx.textAlign='center';sceneCtx.font='bold 7px monospace';sceneCtx.fillStyle='#e4b188';
        sceneCtx.fillText(state.ritual.swapped&&!state.ritual.found?'00:00':'04:30',clkX,clkY+25);
        sceneCtx.restore();
      }
      var hrAng = (((120 + state.gameMin) / 720) * Math.PI * 2) - Math.PI * 0.5;
      // Nickelled case, luminous quarter marks and a cracked, convex glass.
      sceneCtx.save();
      sceneCtx.translate(clkX,clkY);
      var rim=sceneCtx.createLinearGradient(-7,-11,7,11);
      rim.addColorStop(0,'#bbaf97');rim.addColorStop(.24,'#524435');
      rim.addColorStop(.7,'#241c15');rim.addColorStop(1,'#857862');
      sceneCtx.strokeStyle=rim;sceneCtx.lineWidth=1.8;
      sceneCtx.beginPath();sceneCtx.arc(0,0,11,0,Math.PI*2);sceneCtx.stroke();
      sceneCtx.fillStyle=state.clockGlitchTimer>0?'#8e2819':'#37312b';
      for(var numeral=0;numeral<12;numeral++){
        sceneCtx.fillRect(-.55,-10,1.1,numeral%3===0?2.6:1.2);
        sceneCtx.rotate(Math.PI/6);
      }
      sceneCtx.strokeStyle='#fff2c88c';sceneCtx.lineWidth=.65;
      sceneCtx.beginPath();sceneCtx.arc(0,0,8.5,3.36,4.23);
      sceneCtx.moveTo(8,-6);sceneCtx.lineTo(4,-3);sceneCtx.lineTo(5,-2);sceneCtx.lineTo(2,1);sceneCtx.stroke();
      sceneCtx.rotate(state.clockGlitchTimer>0?-state.realSec*6:Math.floor(state.realSec)*Math.PI/30);
      sceneCtx.fillStyle='#872318';sceneCtx.fillRect(-.45,-8,.9,11);
      sceneCtx.restore();
      sceneCtx.strokeStyle = '#1a1816';
      sceneCtx.lineWidth = 1.2;
      sceneCtx.beginPath();
      sceneCtx.moveTo(clkX, clkY);
      sceneCtx.lineTo(clkX + Math.cos(hrAng) * 5.5, clkY + Math.sin(hrAng) * 5.5);
      sceneCtx.stroke();
      sceneCtx.beginPath();
      sceneCtx.moveTo(clkX, clkY);
      sceneCtx.lineTo(clkX + Math.cos(minAng) * 8.5, clkY + Math.sin(minAng) * 8.5);
      sceneCtx.stroke();
    }

    // ---- ZONE 2: PINTU 07 — BOVENLICHT EYES, FEET SLIT, TWISTING KNOB, BOLT ----
    var doorX = toX(534);
    var doorY = toY(100);
    if (doorX < VW + 40 && doorX + 140 > -40) {
      // Upper bovenlicht louvers + eerie peering eyes when corridor threat escalates!
      var bovY = toY(76);
      if (state.bovenEyes > 0.08) {
        sceneCtx.fillStyle = 'rgba(218, 212, 198, ' + (state.bovenEyes * 0.85).toFixed(2) + ')';
        sceneCtx.fillRect(doorX + 54, bovY + 8, 3, 2);
        sceneCtx.fillRect(doorX + 68, bovY + 8, 3, 2);
      }
      for (var ly = 79; ly < 95; ly += 4) {
        sceneCtx.fillStyle = '#2e2219';
        sceneCtx.fillRect(doorX + 2, toY(ly), 130, 2);
      }

      // Warm amber under-door corridor light slit
      var slitY = toY(288);
      var slitGrad = sceneCtx.createLinearGradient(0, slitY, 0, slitY + 26);
      slitGrad.addColorStop(0, 'rgba(182, 134, 68, 0.76)');
      slitGrad.addColorStop(0.28, 'rgba(130, 92, 46, 0.28)');
      slitGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sceneCtx.fillStyle = slitGrad;
      sceneCtx.fillRect(doorX + 2, slitY, 130, 26);

      sceneCtx.fillStyle = '#c89b56';
      sceneCtx.fillRect(doorX + 2, slitY, 130, 4);

      if (state.feetUnderDoor > 0.05) {
        var fa = state.feetUnderDoor;
        var shift = Math.sin(state.realSec * 1.9) * 2.5;
        sceneCtx.fillStyle = 'rgba(4, 3, 4, ' + (fa * 0.96).toFixed(2) + ')';
        sceneCtx.fillRect(doorX + 36 + shift, slitY - 1, 22, 6);
        sceneCtx.fillRect(doorX + 32 + shift, slitY + 4, 28, 16);
        sceneCtx.fillRect(doorX + 74 - shift * 0.5, slitY - 1, 22, 6);
        sceneCtx.fillRect(doorX + 72 - shift * 0.5, slitY + 4, 28, 16);
      }

      // The slit is too narrow for a hand. The nails keep coming regardless.
      if(state.threat && state.threat.kind==='door' && state.threat.stage>.25){
        var extension = smoothstep(.25,.87,state.threat.stage)*(state.holdingBolt ? .52 : 1);
        sceneCtx.save();sceneCtx.translate(doorX+69,slitY);
        sceneCtx.lineCap='round';
        for(var nail=0;nail<4;nail++){
          var tip=extension*(17+7*Math.sin(nail*.98)+2*Math.sin(state.realSec*4+nail));
          var base=nail*5;
          sceneCtx.beginPath();sceneCtx.moveTo(base,0);
          sceneCtx.quadraticCurveTo(base+1,tip*.6,base+(nail-2)*extension*3,tip);
          sceneCtx.lineWidth=4.7;sceneCtx.strokeStyle='#100908';sceneCtx.stroke();
          sceneCtx.lineWidth=3.2;sceneCtx.strokeStyle='#a0805b';sceneCtx.stroke();
          sceneCtx.fillStyle='#352217';sceneCtx.fillRect(base+(nail-2)*extension*3-1,tip-2.3,2,3.7);
        }sceneCtx.restore();
      }

      // Brass Doorknob
      if(state.ritual.step>=2){
        // The two blows lift the tea from Rina's cup. After the swap it is upside down.
        var cup=sceneCtx,hit=reduceRoll||window.NightOptions?.still?0:(state.threat?.kick||0)/.29;
        var wave=Math.sin((1-hit)*10)*hit;
        cup.save();cup.translate(doorX+108,slitY+16);
        cup.fillStyle='#070405bc';cup.beginPath();cup.ellipse(4,2,16,4,.12,0,7);cup.fill();
        cup.rotate(wave*.15);
        if(state.ritual.swapped){cup.translate(0,-18);cup.rotate(Math.PI)}
        cup.strokeStyle='#ad946d';cup.lineWidth=2;
        cup.beginPath();cup.moveTo(7,-14);cup.bezierCurveTo(18,-20,17,-4,7,-5);cup.stroke();
        var glaze=cup.createLinearGradient(-8,0,8,0);
        glaze.addColorStop(0,'#574334');glaze.addColorStop(.25,'#dcc293');glaze.addColorStop(.49,'#99856a');
        glaze.addColorStop(.9,'#403531');glaze.addColorStop(1,'#896445');
        cup.fillStyle=glaze;cup.beginPath();cup.moveTo(-8,-18);cup.lineTo(-6,0);cup.quadraticCurveTo(0,3,6,0);cup.lineTo(8,-18);cup.fill();
        cup.strokeStyle='#354444';cup.lineWidth=1.5;cup.beginPath();cup.moveTo(-7,-14);cup.quadraticCurveTo(-2,-11,7,-14);cup.stroke();
        cup.fillStyle='#6d2820';cup.font='bold 8px serif';cup.fillText('R',-5,-4);
        cup.fillStyle='#e0c294';cup.beginPath();cup.ellipse(0,-18,8,2.8,0,0,7);cup.fill();
        if(!state.ritual.swapped){
          cup.fillStyle='#3a150c';cup.beginPath();cup.ellipse(0,-18,7,2,wave*.19,0,7);cup.fill();
          cup.fillStyle='#ecb569';cup.fillRect(-4,-18+wave,5,.75);
          for(var drop=0;drop<6&&hit;drop++){
            var arc=(1-hit)*(1+drop*.1);
            if(arc<1)cup.fillRect((drop%2?1:-1)*(5+arc*(10+drop)),-18-4*arc*(1-arc)*(5+drop*2),1.4,2);
          }
        }
        cup.restore();
      }
      var knobX = doorX + 16;
      var knobY = doorY + 104;
      sceneCtx.save();
      sceneCtx.translate(knobX, knobY);
      sceneCtx.fillStyle='#22140d';sceneCtx.fillRect(-6,-10,12,29);
      var brass=sceneCtx.createLinearGradient(-6,0,6,0);
      brass.addColorStop(0,'#d0a66a');brass.addColorStop(.21,'#684528');brass.addColorStop(.76,'#a47c42');brass.addColorStop(1,'#362416');
      sceneCtx.fillStyle=brass;sceneCtx.fillRect(-5,-10,10,27);
      sceneCtx.fillStyle='#160d0b';sceneCtx.beginPath();sceneCtx.arc(0,10,2,0,6.29);sceneCtx.fill();sceneCtx.fillRect(-1,11,2,4);
      sceneCtx.rotate(state.doorTwistAmt * 0.85);
      sceneCtx.fillStyle = '#1c100aaa';sceneCtx.fillRect(-2,1,25,6);
      sceneCtx.fillStyle = brass;
      sceneCtx.beginPath(); sceneCtx.arc(0, 0, 7, 0, Math.PI * 2); sceneCtx.fill();
      var grip=sceneCtx.createLinearGradient(0,-3,0,3);
      grip.addColorStop(0,'#835d37');grip.addColorStop(.26,'#efd19a');grip.addColorStop(.6,'#926639');grip.addColorStop(1,'#382216');
      sceneCtx.fillStyle=grip;sceneCtx.beginPath();sceneCtx.moveTo(-3,-3);sceneCtx.quadraticCurveTo(5,-1,20,-4);
      sceneCtx.quadraticCurveTo(25,-3,21,2);sceneCtx.lineTo(-3,3);sceneCtx.closePath();sceneCtx.fill();
      sceneCtx.fillStyle='#392510';sceneCtx.fillRect(5,-2,1,5);sceneCtx.fillRect(18,-3,1,5);
      sceneCtx.restore();

      // Iron Slide Bolt (Grendel)
      var boltY = doorY + 78;
      sceneCtx.fillStyle='#140d0d';sceneCtx.fillRect(doorX-6,boltY-2,31,16);
      sceneCtx.fillStyle='#514a40';sceneCtx.fillRect(doorX-5,boltY-2,28,13);
      sceneCtx.fillStyle='#241e1a';sceneCtx.fillRect(doorX,boltY-2,2,13);
      for(var boltPin=0;boltPin<4;boltPin++){
        var pinX=doorX+(boltPin%2?20:-4),pinY=boltY+(boltPin<2?-1:9);
        sceneCtx.fillStyle='#171412';sceneCtx.fillRect(pinX,pinY,2,2);
        sceneCtx.fillStyle='#d8b887';sceneCtx.fillRect(pinX,pinY,1,1);
      }
      var slideOffset = state.key.place==='locked' ? -5 : state.holdingBolt ? -4 : (state.doorTwistAmt * 4);
      if(state.threat?.kick>0 && !reduceRoll && !window.NightOptions?.still){
        var impact=.29-state.threat.kick;
        slideOffset+=Math.sin(impact*39)*Math.exp(-impact*10)*5;
      }
      if(state.key.place==='locked'){
        var dropX=knobX+Math.sin(state.realSec*2.8)*1.6;
        sceneCtx.strokeStyle='#a2844c';
        sceneCtx.beginPath();
        sceneCtx.moveTo(knobX,knobY+9);
        sceneCtx.lineTo(dropX,knobY+20);
        sceneCtx.stroke();
        sceneCtx.fillStyle='#ab8650';
        sceneCtx.fillRect(dropX-5,knobY+19,11,6);
        sceneCtx.fillStyle='#352710';
        sceneCtx.font='bold 6px monospace';
        sceneCtx.fillText('06',dropX-4,knobY+24);
      }
      sceneCtx.fillStyle = state.holdingBolt ? '#aeb8ba' : '#73767a';
      sceneCtx.fillRect(doorX + 2 + slideOffset, boltY + 2, 18, 5);
      sceneCtx.fillStyle='#d6c8ae';sceneCtx.fillRect(doorX+2+slideOffset,boltY+3,18,1);
      sceneCtx.fillStyle='#352b25';sceneCtx.fillRect(doorX+2+slideOffset,boltY+6,18,1);
      sceneCtx.fillStyle='#39291f';sceneCtx.fillRect(doorX+5,boltY,5,10);
      sceneCtx.fillStyle='#897558';sceneCtx.fillRect(doorX+5,boltY,4,8);
      sceneCtx.fillStyle='#c5a06f';sceneCtx.fillRect(doorX+5,boltY+2,4,1);
      var pull=doorX+14+slideOffset;
      sceneCtx.fillStyle='#221e18';sceneCtx.fillRect(pull+1,boltY+3,5,9);
      sceneCtx.fillStyle=state.holdingBolt?'#d3d9d1':'#989fa0';sceneCtx.fillRect(pull,boltY,4,9);
      sceneCtx.fillStyle='#f3ebd8';sceneCtx.fillRect(pull,boltY+1,1,6);
      sceneCtx.fillStyle='#474846';sceneCtx.fillRect(pull-1,boltY+8,6,2);
    }

    // ---- LOOP 3: REAL-TIME CAST WINDOW-BAR LIGHTNING SHADOWS ACROSS WALL ----
    if (state.lightning > 0.12) {
      var la = state.lightning * 0.38;
      sceneCtx.save();
      sceneCtx.fillStyle = 'rgba(0, 0, 4, ' + la.toFixed(2) + ')';
      // Slanted tralis bar shadows projecting across the center & right walls!
      var projX = toX(265);
      for (var sb = 0; sb < 5; sb++) {
        sceneCtx.beginPath();
        sceneCtx.moveTo(projX + sb * 34, toY(64));
        sceneCtx.lineTo(projX + sb * 34 + 9, toY(64));
        sceneCtx.lineTo(projX + sb * 34 - 22, toY(270));
        sceneCtx.lineTo(projX + sb * 34 - 31, toY(270));
        sceneCtx.fill();
      }
      // Occasional tall fleeting humanoid shadow cast across the wall during high panic lightning!
      if (state.lightningGhostShadow) {
        sceneCtx.fillStyle = 'rgba(0, 0, 0, ' + (la * 1.4).toFixed(2) + ')';
        sceneCtx.beginPath();
        sceneCtx.ellipse(toX(380), toY(188), 18, 58, -0.18, 0, Math.PI * 2);
        sceneCtx.fill();
      }
      sceneCtx.restore();
    }

    // ---- CEILING CRAWLER (2-FRAME ANIMATED!) ----
    if (state.threat && state.threat.kind === 'ceiling' && SPRITES.ceiling.length) {
      var ct = state.threat.stage;
      var cSp = SPRITES.ceiling[state.entityFrame % SPRITES.ceiling.length];
      var cScale = 0.72 + ct * 0.55;
      var cw = cSp.width * cScale;
      var ch = cSp.height * cScale;
      sceneCtx.save();
      sceneCtx.translate(VW * 0.5 + state.ghostJitterX * 1.4, toY(18) + ct * 76 + state.ghostJitterY);
      sceneCtx.scale(1, -1);
      sceneCtx.globalAlpha = clamp(0.28 + ct * 0.72, 0, 1);
      // Alternating joints test the ceiling. Closing both eyes loosens its grip.
      var stillGrip=reduceRoll||window.NightOptions?.still;
      var reach=state.eyesClosed ? 1-state.threat.holdProgress/state.threat.holdNeeded : 1;
      var slip=state.realSec-(state.threat.regrip??-1);
      var jerk=stillGrip||state.eyesClosed||slip>.45?0:Math.sin(slip*Math.PI/.45);
      sceneCtx.lineCap='round';
      for(var arm=-1;arm<=1;arm+=2){
        var step=stillGrip?0:Math.sin(state.realSec*3.6+arm*1.57)*reach;
        var wx=arm*cw*(.49+.19*reach),wy=ch*(step*.13+.09-.29*reach)-jerk*12;
        var ex=arm*cw*(.68+.055*step),ey=ch*(.24+.08*step);
        var tendon=sceneCtx.createLinearGradient(ex-arm*8,ey,ex+arm*6,ey);
        tendon.addColorStop(0,'#171318');tendon.addColorStop(.45,'#786251');tendon.addColorStop(1,'#2e2220');
        sceneCtx.beginPath();sceneCtx.moveTo(arm*cw*.16,ch*.13);
        sceneCtx.quadraticCurveTo(arm*cw*.36,ch*.34,ex,ey);
        sceneCtx.lineWidth=14;sceneCtx.strokeStyle='#171318';sceneCtx.stroke();
        sceneCtx.lineWidth=7;sceneCtx.strokeStyle='#39302e';sceneCtx.stroke();
        sceneCtx.fillStyle=tendon;sceneCtx.beginPath();sceneCtx.moveTo(ex-6,ey);
        sceneCtx.quadraticCurveTo(ex,ey+12,ex+6,ey);
        sceneCtx.quadraticCurveTo(ex+8,ey*.48,wx+4,wy);
        sceneCtx.lineTo(wx-4,wy);sceneCtx.quadraticCurveTo(ex-9,ey*.51,ex-6,ey);sceneCtx.fill();
        sceneCtx.strokeStyle='#2e171b';sceneCtx.lineWidth=.86;
        sceneCtx.beginPath();sceneCtx.moveTo(ex,ey-2);
        sceneCtx.bezierCurveTo(ex-arm*7,ey*.6,wx+4,wy*.3,wx,wy);sceneCtx.stroke();
        sceneCtx.fillStyle='#75604e';sceneCtx.beginPath();
        sceneCtx.ellipse(wx,wy-3,5.5,6.5,.2*arm,0,Math.PI*2);sceneCtx.fill();
        for(var nail=0;nail<4;nail++){
          var spread=arm*(nail-1.5);
          var tipX=wx+spread*(4+reach*2),tipY=wy-9-(10-Math.abs(spread)*2)*reach;
          sceneCtx.lineWidth=2.6;sceneCtx.strokeStyle='#826f59';sceneCtx.beginPath();
          sceneCtx.moveTo(wx+spread*2,wy-5);
          sceneCtx.quadraticCurveTo(wx+spread*4,tipY+4,tipX,tipY);sceneCtx.stroke();
          sceneCtx.lineWidth=1.25;sceneCtx.strokeStyle='#cdb595';sceneCtx.beginPath();
          sceneCtx.moveTo(tipX,tipY);sceneCtx.quadraticCurveTo(tipX,tipY-4,tipX-arm*2,tipY-5);sceneCtx.stroke();
          if(jerk>0){
            sceneCtx.fillStyle='#b6ad97';
            sceneCtx.fillRect(tipX+spread*jerk,tipY-6-slip*slip*(85+nail*31),2,1.5);
          }
        }
      }
      sceneCtx.drawImage(cSp, -cw * 0.5, -ch * 0.5, cw, ch);
      sceneCtx.restore();
    }

    // ---- LOOP 1: VOLUMETRIC AIRBORNE DUST MOTES (LIT BY BEAM!) ----
    sceneCtx.fillStyle = 'rgba(205, 198, 184, 0.42)';
    for (var m = 0; m < state.dustMotes.length; m++) {
      var dm = state.dustMotes[m];
      sceneCtx.fillRect(dm.x | 0, dm.y | 0, 1, 1);
    }

    // ---- FOREGROUND PARALLAX BEDSHEET / BLANKET ----
    var bedY = VH - 66 + Math.round(breathY * 1.6);
    var bedGrad = sceneCtx.createLinearGradient(0, bedY, 0, VH);
    bedGrad.addColorStop(0, '#1e2028');
    bedGrad.addColorStop(0.35, '#121318');
    bedGrad.addColorStop(1, '#060608');
    sceneCtx.fillStyle = bedGrad;
    sceneCtx.beginPath();
    sceneCtx.moveTo(0, bedY + 14);
    sceneCtx.quadraticCurveTo(VW * 0.28, bedY - 6, VW * 0.55, bedY + 8);
    sceneCtx.quadraticCurveTo(VW * 0.82, bedY + 18, VW, bedY + 4);
    sceneCtx.lineTo(VW, VH);
    sceneCtx.lineTo(0, VH);
    sceneCtx.closePath();
    sceneCtx.fill();

    // ========================================================================
    // PER-PIXEL DUAL-CONE FLASHLIGHT + BAYER 4x4 DITHER + CHROMATIC ABERRATION
    // ========================================================================
    var panicTremor = clamp((state.bpm - 72) / 85, 0, 1);
    var beamCx = VW * 0.5 + Math.sin(state.realSec * 1.1) * (5 + panicTremor * 6);
    var beamCy = VH * 0.44 + Math.cos(state.realSec * 0.85) * (4 + panicTremor * 5) - state.tiltY * 0.5;

    var flicker = 1.0;
    if ((state.threat && state.threat.stage > 0.45) || state.battery < 22) {
      if (Math.sin(state.realSec * 41.3) * Math.sin(state.realSec * 17.7) > 0.72) flicker = 0.28;
    }

    var batStrength = clamp(0.55 + (state.battery / 100) * 0.45, 0.42, 1.0);
    var flash = state.flashAmt;

    var turnover=state.mode==='playing'?state.fold.amount:0;
    if(turnover>.01)drawCeilingHand(sceneCtx,toX(state.fold.target==='window'?115:376),toY(60),turnover);
    if(state.waking?.active)drawFalseMorning(sceneCtx,toX,toY);
    var slitY=toY(288);
    window.HorrorArtisanal.renderNightPass(sceneCtx,ctx,outImg,{
      time:state.realSec,beamCx:beamCx,beamCy:beamCy,beamRadius:152,
      ambient:state.waking?.active ? .72 : .13+state.lightning*.28+dawn*.55,
      beamPower:(state.mode==='title' ? .92 : 1.24)*batStrength*flicker,
      flash:flash,darkBlind:state.darkBlind,eyelidAmt:state.eyelidAmt*(1-turnover*.83),panic:panicTremor,
      chromaShift:state.mode==='dread'||panicTremor>.65?2:panicTremor>.42?1:0,
      emissiveBoxes:[
        {x:toX(534),y:slitY-18,w:134,h:36,boost:.88,featherY:true},
        {x:toX(42),y:toY(84),w:154,h:150,boost:.40+state.lightning*.62+dawn*.85}
      ]
    });
    if(turnover>.01)rollBedroom(turnover);
  }

  // LOOP 8: 3-Frame Progressive Lunging Unhinged-Jaw Jumpscare!
  function renderJumpscare() {
    var t = 1.45 - state.scareTimer;
    window.HorrorArtisanal.drawLungingScare(ctx, VW, VH, 'kuntilanak', clamp(t / 1.45,0,1));
  }

  // ==========================================================================
  // POINTER DRAG, LOOP 4 SWIPE PHONE GESTURES & BUTTON CONTROLS
  // ==========================================================================
  var dragActive = false;
  var dragStartX = 0;
  var dragStartPan = 0.5;

  canvas.addEventListener('pointerdown', function (e) {
    if (!state || state.mode !== 'playing' || state.view !== 'room' || state.eyesClosed) return;
    dragActive = true;
    dragStartX = e.clientX;
    dragStartPan = state.targetPan;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!dragActive || !state || state.mode !== 'playing') return;
    var rect = canvas.getBoundingClientRect();
    var dx = (e.clientX - dragStartX) / Math.max(180, rect.width);
    state.targetPan = clamp(dragStartPan - dx * 1.15, 0, 1);
  });

  function endDrag(e) {
    if (!dragActive) return;
    dragActive = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);

  window.addEventListener('blur', function () {
    dragActive = false;
    if (state) {
      stopBoltHold();
      setEyesClosed(false);
    }
  });

  // Loop 4: Natural swipe-up on bottom grab bar to raise phone, swipe-down on phone top bezel to lower!
  var grabStartY = 0;
  btnSwitchHp.addEventListener('pointerdown', function (e) { grabStartY = e.clientY; });
  btnSwitchHp.addEventListener('pointerup', function (e) {
    if (grabStartY - e.clientY > 18) setView('hp');
  });
  var rpBezel = elViewHp.querySelector('.rp-bezel-top');
  if (rpBezel) {
    var bezelStartY = 0;
    rpBezel.addEventListener('pointerdown', function (e) { bezelStartY = e.clientY; });
    rpBezel.addEventListener('pointerup', function (e) {
      if (e.clientY - bezelStartY > 28) setView('room');
    });
  }

  btnPanLeft.addEventListener('click', function () {
    if (!state || state.mode !== 'playing') return;
    state.targetPan = state.targetPan > 0.65 ? 0.5 : 0.06;
  });
  btnPanRight.addEventListener('click', function () {
    if (!state || state.mode !== 'playing') return;
    state.targetPan = state.targetPan < 0.35 ? 0.5 : 0.94;
  });

  window.addEventListener('keydown', function (e) {
    if (!state || state.mode !== 'playing') return;
    if (e.key === 'Escape') {
      if (!elModalNote.hidden) {
        elModalNote.hidden = true;
        state.paused = false;
        AudioEng.setPaused(false);
      } else if (state.view === 'hp') {
        setView('room');
      } else if (!state.paused) {
        stopBoltHold();
        setEyesClosed(false);
        state.paused = true;
        AudioEng.setPaused(true);
        renderRules();
        elModalNote.hidden = false;
      }
      return;
    }
    if (state.paused || state.callActive) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.targetPan = clamp(state.targetPan - 0.44, 0, 1);
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.targetPan = clamp(state.targetPan + 0.44, 0, 1);
    else if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
      if (e.key === ' ') e.preventDefault();
      if (!e.repeat) triggerFlash();
    } else if (e.key === 'e' || e.key === 'E') { if (!e.repeat) setEyesClosed(true); }
    else if (e.key === 'g' || e.key === 'G') { if (!e.repeat) startBoltHold(); }
    else if (e.key === 'h' || e.key === 'H') { if (!e.repeat) setView(state.view === 'room' ? 'hp' : 'room'); }
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'e' || e.key === 'E') setEyesClosed(false);
    if (e.key === 'g' || e.key === 'G') stopBoltHold();
  });

  btnFlash.addEventListener('click', triggerFlash);

  btnBolt.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    try { btnBolt.setPointerCapture(e.pointerId); } catch (err) {}
    startBoltHold();
  });
  btnBolt.addEventListener('pointerup', stopBoltHold);
  btnBolt.addEventListener('pointercancel', stopBoltHold);
  btnBolt.addEventListener('lostpointercapture', stopBoltHold);

  btnEyes.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    try { btnEyes.setPointerCapture(e.pointerId); } catch (err) {}
    setEyesClosed(true);
  });
  btnEyes.addEventListener('pointerup', function () { setEyesClosed(false); });
  btnEyes.addEventListener('pointercancel', function () { setEyesClosed(false); });
  btnEyes.addEventListener('lostpointercapture', function () { setEyesClosed(false); });

  btnSwitchHp.addEventListener('click', function () { setView('hp'); });
  btnSwitchRoom.addEventListener('click', function () { setView('room'); });
  elNotifPill.addEventListener('click', function () {
    var thr = elNotifPill.dataset.thread || 'grup';
    setView('hp');
    switchHpTab('chat');
    switchThread(thr);
  });

  var hpTabBtns = document.querySelectorAll('.hp-tab');
  for (var ti = 0; ti < hpTabBtns.length; ti++) {
    (function (b) { b.addEventListener('click', function () { switchHpTab(b.dataset.tab); }); })(hpTabBtns[ti]);
  }
  var threadBtns = document.querySelectorAll('.thread-pill');
  for (var pi = 0; pi < threadBtns.length; pi++) {
    (function (b) { b.addEventListener('click', function () { switchThread(b.dataset.thread); }); })(threadBtns[pi]);
  }
  elQuickReplies.addEventListener('click', function (e) {
    var btn = e.target.closest('.reply-btn');
    if (btn) selectReply(parseInt(btn.dataset.idx, 10));
  });

  btnCallReject.addEventListener('click', function () {
    closeFakeCall(false);

  });
  btnCallAccept.addEventListener('click', function () {
    if (!state.callActive || state.callConnected) return;
    state.callConnected = true;
    state.callTimer = connectionSeconds;
    syncCallStatus();
    AudioEng.stopCallRing();
    AudioEng.playVocal('whisper_close', 0, 0, -0.1);
    elCallBtnsR.hidden = true;
    elCallBtnsC.hidden = false;
    state.ritual.answered=true;
    elCallWhisper.textContent = state.callsTriggered===state.ritual.real ?
      '“Jangan buka dulu. Aku masih di bawah. Itu siapa yang minum di depan pintumu?”' :
      '“Malem ini boleh pinjam suaramu sebentar? Dia nggak mau buka kalau aku yang manggil.”';
    elCallWhisper.hidden = false;
    state.bpm = clamp(state.bpm + 22, 60, 165);
    triggerShake(true);
  });
  btnCallHangup.addEventListener('click', function () { closeFakeCall(true); });

  btnMute.addEventListener('click', function () {
    var next = !AudioEng.isMuted();
    AudioEng.setMuted(next);
    icoSoundOn.hidden = next;
    icoSoundOff.hidden = !next;
  });

  btnNoteQuick.addEventListener('click', function () {
    if (!state || state.mode !== 'playing') return;
    stopBoltHold();
    setEyesClosed(false);
    state.paused = true;
    AudioEng.setPaused(true);
    renderRules();
    elModalNote.hidden = false;
  });
  btnCloseNote.addEventListener('click', function () {
    elModalNote.hidden = true;
    state.paused = false;
    AudioEng.setPaused(false);
  });

  document.addEventListener('visibilitychange', function () {
    if (!state || state.mode !== 'playing') return;
    if (document.hidden) {
      state.paused = true;
      AudioEng.setPaused(true);
    } else if (elModalNote.hidden) {
      elMetaMsg.textContent = 'kamu sempat pergi dari layar. grendel pintu 07 tadi berbunyi.';
      elOverlayMeta.hidden = false;
    }
  });
  btnMetaClose.addEventListener('click', function () {
    elOverlayMeta.hidden = true;
    state.paused = false;
    AudioEng.setPaused(false);
    AudioEng.playDoorTwist(1.0);
  });

  btnMicToggle.addEventListener('click', function () {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      btnMicToggle.classList.remove('active', 'denied');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      elMicLbl.textContent = 'MIC';
      elMicDot.hidden = true;
    } else {
      micSensor.enable().then(function (res) {
        if (res.ok) {
          btnMicToggle.classList.remove('denied');
          btnMicToggle.classList.add('active');
          btnMicToggle.setAttribute('aria-pressed', 'true');
          elMicLbl.textContent = 'MIC • ON';
        } else {
          btnMicToggle.classList.add('denied');
          btnMicToggle.setAttribute('aria-pressed', 'false');
          elMicLbl.textContent = 'MIC • X';
        }
      });
    }
  });

  btnGyroToggle.addEventListener('click', function () {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      btnGyroToggle.classList.remove('active', 'denied');
      btnGyroToggle.setAttribute('aria-pressed', 'false');
      elGyroLbl.textContent = 'GYRO';
      btnGyroCenter.hidden = true;
    } else {
      gyroSensor.enable().then(function (res) {
        if (res.ok) {
          btnGyroToggle.classList.remove('denied');
          btnGyroToggle.classList.add('active');
          btnGyroToggle.setAttribute('aria-pressed', 'true');
          elGyroLbl.textContent = 'GYRO • ON';
          btnGyroCenter.hidden = false;
        } else {
          btnGyroToggle.classList.add('denied');
          btnGyroToggle.setAttribute('aria-pressed', 'false');
          elGyroLbl.textContent = 'GYRO • X';
        }
      });
    }
  });

  btnGyroCenter.addEventListener('click', function () {
    if (gyroSensor) gyroSensor.recenter();
  });

  // ==========================================================================
  // START / RESTART FLOW & MAIN LOOP
  // ==========================================================================
  function startNewRun() {
    runId++;
    clearRunTimers();
    dragActive = false;

    AudioEng.ensure();
    AudioEng.resetRun();
    AudioEng.startRain();
    AudioEng.startHeartbeat();
    AudioEng.setPaused(false);

    window.Malam?.begin();
    state = createInitialState();
    state.plus=!!window.Malam?.plus;
    if(state.plus)state.key.order=Math.random()<.5?[-1,1,-1,-1]:[1,1,-1,1];
    state.watch={weights:{window:0,wardrobe:0,door:0},last:'',blind:'',evaded:0,incident:0,until:0};
    state.fold={amount:0,wait:0,active:false,done:false,heard:false,mistakes:0,target:state.plus?'window':'wardrobe'};
    state.hard=!!window.Malam?.hard;
    state.chapter=window.Saksi.chapter();
    btnSwitchHp.disabled=false;btnSwitchHp.style.opacity='';
    state.waking={active:false,done:false,clock:0,dial:0,cracks:{},wrong:0,hold:0,locked:false,rare:Math.random()<.12||state.chapter.haunted,
      target:['window','wardrobe','door'][Math.floor(Math.random()*3)]};
    window.Malam?.voice?.();
    state.nightmare=!!window.Malam?.nightmare;
    state.mode = 'playing';

    elStartScreen.hidden = true;
    elGameOver.hidden = true;
    elVictory.hidden = true;
    elViewHp.hidden = true;
    elViewHp.classList.remove('panic-high');
    elCallOverlay.hidden = true;
    elModalNote.hidden = true;
    elOverlayMeta.hidden = true;
    elTyping.hidden = true;
    elNotifPill.hidden = true;
    elEyesCaption.hidden = true;
    elBadgeRules.hidden = true;
    elBadgeCalls.hidden = true;

    btnFlash.classList.remove('is-cd', 'is-warn');
    btnBolt.classList.remove('held', 'urgent');
    btnEyes.classList.remove('held', 'urgent', 'focused');
    if (elEyesBar) elEyesBar.style.width = '0%';
    elBoltBar.style.width = '0%';
    elFlashCd.style.width = '0%';
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');

    elHudTop.hidden = false;
    elRoomDeck.hidden = false;
    btnPanLeft.hidden = false;
    btnPanRight.hidden = false;
    btnGyroCenter.hidden = !(gyroSensor && gyroSensor.isEnabled());
    elMicDot.hidden = !(micSensor && micSensor.isEnabled());
    elPillUnknown.disabled = true;
    elPillUnknown.classList.add('locked');
    elPillUnknown.classList.remove('awake');
    elPillUnkLbl.textContent = '---';

    clearLeak();
    switchHpTab('chat');
    switchThread('grup');
    renderRules();
    renderCallLog();
    renderChatThread();
    updateUnreadBadges();
    syncHud('wardrobe');

    showCaption('hujan deras. lampu kosan padam lagi...', 3.4);
  }

  btnStart.addEventListener('click', startNewRun);
  btnRetry.addEventListener('click', startNewRun);
  btnPlayAgain.addEventListener('click', startNewRun);

  function boot() {
    initProceduralAssets();
    state = createInitialState();

    var now = new Date();
    elRealClock.textContent = String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0') + ' WIB';

    if (meta.deaths > 0) {
      elRetMemory.textContent = 'Kamu sudah gagal bangun ' + meta.deaths + ' kali di kamar ini.';
      elRetMemory.hidden = false;
    } else if (meta.wins > 0) {
      elRetMemory.textContent = 'Kamu pernah bertahan sampai subuh (' + meta.endings.length + '/4 ending).';
      elRetMemory.hidden = false;
    }

    if (window.HorrorShare && window.HorrorShare.attachAuto) {
      window.HorrorShare.attachAuto({
        code: 'ARSIP #01',
        title: 'KAMAR 07 — KOSAN BU RATNA',
        ghostKind: 'kuntilanak',
        storageKey: META_KEY
      });
    }
    if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
      window.WarungIndieSDK.onParentCommand('mute', function (m) {
        AudioEng.setMuted(m);
        icoSoundOn.hidden = m;
        icoSoundOff.hidden = !m;
      });
      var ownsParentPause = false;
      window.WarungIndieSDK.onParentCommand('pause', function (p) {
        if (p === ownsParentPause || !state || state.mode !== 'playing') return;
        if (p && state.paused) return;
        ownsParentPause = p;
        if (p) { stopBoltHold(); setEyesClosed(false); }
        state.paused = p || !elModalNote.hidden || !elOverlayMeta.hidden || document.hidden;
        AudioEng.setPaused(state.paused);
      });
    }

    window.__kamar07 = {
      getState: function () { return state; },
      panTo: function (p) { if (state) { state.pan = p; state.targetPan = p; } },
      triggerDawn: function () { if (state) beginDawnSequence(); },
      triggerScareForTest: function () { if (state) eruptJumpscare(); },
      spawnForTest: function (kind, stage) {
        if (!state || state.mode !== 'playing') return;
        state.threat = {
          kind: kind,
          stage: stage || 0.72,
          timer: (stage || 0.72) * 14,
          duration: 14,
          holdNeeded: 2.6,
          holdProgress: 0,
          slamsDone: 0,
          midAudioPlayed: true
        };
        if (kind === 'wardrobe') { state.wardrobeOpen = 0.80; state.lightning = 0.75; state.lightningGhostShadow = true; }
        if (kind === 'door') { state.feetUnderDoor = 1; state.doorTwistAmt = 0.9; state.bovenEyes = 1; }
        if (kind === 'window') state.lightning = 0.65;
        syncHud(currentZone(state.pan));
      }
    };

    var lastTs = performance.now();
    function loop(ts) {
      if (window.Malam?.frame && !window.Malam.frame(ts)) { requestAnimationFrame(loop); return; }
      var dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      update(dt);
      render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  boot();
})();
