/* ==========================================================================
   16-petak-umpet-boneka/game.js — PETAK UMPET BONEKA (Hitori Kakurenbo)
   Pure Vanilla JS • 60 FPS Potato-Phone Canvas 2D • Full Overhaul Gold Standard
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'petak_umpet_v1';
  var CANVAS_W = 360;
  var CANVAS_H = 460;
  var TOTAL_GAME_MINUTES = 120; // 02:00 -> 04:00 WIB
  var REAL_SECONDS_FULL_NIGHT = 210; // 3.5 real minutes to finish ritual

  // --------------------------------------------------------------------------
  // 5 CONNECTED DARK ROOMS
  // Spatial grid:
  //          loteng (0,-1)
  //           /       \
  // kamar (-1,0) — tamu (0,0) — dapur (1,0)
  //                                |
  //                             mandi (1,1)
  // --------------------------------------------------------------------------
  var ROOMS = {
    tamu: {
      id: 'tamu',
      name: 'RUANG TAMU',
      spot: 'KOLONG MEJA',
      grunge: 'plaster',
      seed: 101,
      x: 0,
      y: 0,
      saltPos: { x: 248, y: 318 },
      doors: [
        { to: 'kamar', label: 'KAMAR TIDUR', dir: 'KIRI' },
        { to: 'loteng', label: 'LOTENG', dir: 'TANGGA ATAS' },
        { to: 'dapur', label: 'DAPUR', dir: 'KANAN' }
      ]
    },
    dapur: {
      id: 'dapur',
      name: 'DAPUR',
      spot: 'DALAM LEMARI',
      grunge: 'tile',
      seed: 202,
      x: 1,
      y: 0,
      saltPos: { x: 108, y: 274 },
      doors: [
        { to: 'tamu', label: 'RUANG TAMU', dir: 'KIRI' },
        { to: 'mandi', label: 'KAMAR MANDI', dir: 'BELAKANG' }
      ]
    },
    kamar: {
      id: 'kamar',
      name: 'KAMAR TIDUR',
      spot: 'BALIK GORDEN',
      grunge: 'fabric',
      seed: 303,
      x: -1,
      y: 0,
      saltPos: { x: 266, y: 305 },
      doors: [
        { to: 'tamu', label: 'RUANG TAMU', dir: 'KANAN' },
        { to: 'loteng', label: 'LOTENG', dir: 'TANGGA ATAS' }
      ]
    },
    mandi: {
      id: 'mandi',
      name: 'KAMAR MANDI',
      spot: 'BAK KAMAR MANDI',
      grunge: 'tile',
      seed: 404,
      x: 1,
      y: 1,
      saltPos: { x: 262, y: 288 },
      doors: [
        { to: 'dapur', label: 'DAPUR', dir: 'DEPAN' }
      ]
    },
    loteng: {
      id: 'loteng',
      name: 'LOTENG',
      spot: 'BALIK KARDUS LOTENG',
      grunge: 'wood',
      seed: 505,
      x: 0,
      y: -1,
      saltPos: { x: 118, y: 326 },
      doors: [
        { to: 'kamar', label: 'KAMAR TIDUR', dir: 'KIRI BAWAH' },
        { to: 'tamu', label: 'RUANG TAMU', dir: 'TURUN TANGGA' }
      ]
    }
  };

  var ROOM_IDS = ['tamu', 'dapur', 'kamar', 'mandi', 'loteng'];

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  var elShell = document.getElementById('phone-shell');
  var elHudTop = document.getElementById('hud-top');
  var elClock = document.getElementById('hud-clock');
  var elSaltBox = document.getElementById('hud-salt-box');
  var elSalt = document.getElementById('hud-salt');
  var elBreathPct = document.getElementById('hud-breath-pct');
  var elBreathBar = document.getElementById('hud-breath-bar');
  var elRoom = document.getElementById('hud-room');
  var elSpotStatus = document.getElementById('hud-spot-status');
  var elAlert = document.getElementById('hud-alert');
  var elMicDot = document.getElementById('hud-mic-dot');

  var elCanvas = document.getElementById('house-canvas');
  var ctx = elCanvas.getContext('2d');

  var elRadarTop = document.getElementById('radar-top');
  var elRadarBottom = document.getElementById('radar-bottom');
  var elRadarLeft = document.getElementById('radar-left');
  var elRadarRight = document.getElementById('radar-right');

  var elWhisper = document.getElementById('whisper-banner');
  var elActionPill = document.getElementById('action-pill');
  var elActionPillLabel = document.getElementById('action-pill-label');
  var elActionPillFill = document.getElementById('action-pill-fill');
  var elHideBanner = document.getElementById('hide-banner');
  var elHideSpotName = document.getElementById('hide-spot-name');

  var elControls = document.getElementById('controls-panel');
  var elRoomNav = document.getElementById('room-nav');
  var elBtnGrab = document.getElementById('btn-grab');
  var elBtnGrabLabel = document.getElementById('btn-grab-label');
  var elBtnSplash = document.getElementById('btn-salt-splash');
  var elBtnSplashLabel = document.getElementById('btn-splash-label');
  var elBtnHide = document.getElementById('btn-hide');
  var elBtnHideSub = document.getElementById('btn-hide-sub');
  var elBtnHideLabel = document.getElementById('btn-hide-label');

  var elBtnMute = document.getElementById('btn-mute');
  var elBtnHelp = document.getElementById('btn-help');
  var elModalHelp = document.getElementById('modal-help');
  var elBtnCloseHelp = document.getElementById('btn-close-help');

  var elScreenStart = document.getElementById('screen-start');
  var elBtnStart = document.getElementById('btn-start');
  var elBtnHardMode = document.getElementById('btn-hard-mode');
  var elBtnMicToggle = document.getElementById('btn-mic-toggle');
  var elMetaClock = document.getElementById('meta-clock-note');
  var elMetaMemory = document.getElementById('meta-memory-note');

  var elScreenOver = document.getElementById('screen-gameover');
  var elGoReason = document.getElementById('gameover-reason');
  var elGoClock = document.getElementById('go-clock');
  var elGoSalt = document.getElementById('go-salt');
  var elGoEvades = document.getElementById('go-evades');
  var elGoRoom = document.getElementById('go-room');
  var elGoTip = document.getElementById('go-tip');
  var elBtnRetry = document.getElementById('btn-retry');

  var elScreenWin = document.getElementById('screen-victory');
  var elWinBadge = document.getElementById('win-badge');
  var elWinDesc = document.getElementById('win-desc');
  var elWinClock = document.getElementById('win-clock');
  var elWinEvades = document.getElementById('win-evades');
  var elWinMode = document.getElementById('win-mode');
  var elBtnPlayAgain = document.getElementById('btn-play-again');

  // --------------------------------------------------------------------------
  // SHARED ENGINES
  // --------------------------------------------------------------------------
  var darkAdapt = global.HorrorFX ? global.HorrorFX.createDarkAdaptation() : null;
  var peripheral = global.HorrorFX ? global.HorrorFX.createPeripheralController() : null;
  var mic = global.HorrorMic ? global.HorrorMic.create() : null;

  // --------------------------------------------------------------------------
  // PERSISTENT MEMORY (localStorage)
  // --------------------------------------------------------------------------
  function loadMemory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { plays: 0, wins: 0, hardWins: 0, deaths: 0, lastDeathRoom: '', lastReason: '' };
  }

  function saveMemory(mem) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mem));
    } catch (e) {}
  }

  var memory = loadMemory();

  // --------------------------------------------------------------------------
  // GAME STATE
  // --------------------------------------------------------------------------
  var state = {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'exorcise' | 'scare' | 'gameover' | 'victory'
    hardMode: false,
    t: 0,
    elapsedSec: 0,
    playerRoom: 'tamu',
    roomFade: 0,
    saltRooms: {},
    saltCount: 0,
    grabTimer: 0,
    grabDuration: 0.85,

    // Hiding & Anti-Camping
    isHiding: false,
    hideAnim: 0,
    breath: 100,
    exhaustedTimer: 0,
    lastSurvivedSpot: null,
    campRiskRoom: null,
    evadesCount: 0,

    // Doll AI
    doll: {
      room: 'mandi',
      prevRoom: 'mandi',
      moveTimer: 4.5,
      inRoom: false,
      proximity: 0,      // 0.2 -> 1.0 lunge
      searchTimer: 0,    // how long she lingers while player hides
      xOffset: 0,
      yankState: 'none', // 'none' | 'telegraph' | 'yanked'
      yankTimer: 0,
      yankReason: '',
      stepAudioTimer: 0,
      lullabyTimer: 8.5,
      vacuumDone: false
    },

    // Atmosphere & FX
    tension: 0.1,
    heartbeatTimer: 1.2,
    falseCueTimer: 13,
    lightningTimer: 18,
    tvFlicker: 0.8,
    radar: { top: 0, bottom: 0, left: 0, right: 0 },
    whisperTimer: 0,
    micHotTimer: 0,

    // Exorcism Climax particles
    exorciseTimer: 0,
    particles: [],
    scareTriggered: false
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function formatGameClock() {
    var prog = clamp(state.elapsedSec / REAL_SECONDS_FULL_NIGHT, 0, 1);
    var totalMin = Math.floor(prog * TOTAL_GAME_MINUTES);
    var hr = 2 + Math.floor(totalMin / 60);
    var mn = totalMin % 60;
    return pad2(hr) + ':' + pad2(mn);
  }

  function shakeScreen(hard) {
    var cls = hard ? 'shake-hard' : 'shake-mild';
    elShell.classList.remove('shake-mild', 'shake-hard');
    void elShell.offsetWidth;
    elShell.classList.add(cls);
  }

  function showWhisper(text, style, duration) {
    elWhisper.textContent = text;
    elWhisper.className = 'whisper-banner' + (style ? ' ' + style : '');
    state.whisperTimer = duration || 3.4;
  }

  function hideWhisper() {
    elWhisper.classList.add('hidden');
    state.whisperTimer = 0;
  }

  // Compute spatial vector from playerRoom to targetRoom
  function getVectorToRoom(targetRoomId) {
    var pr = ROOMS[state.playerRoom];
    var tr = ROOMS[targetRoomId];
    if (!pr || !tr) return { dx: 0, dy: 0, dist: 0, x3: 0, y3: 0, z3: -0.3 };
    var dx = tr.x - pr.x;
    var dy = tr.y - pr.y;
    var dist = Math.abs(dx) + Math.abs(dy);
    // Map to HRTF coordinates: x=left/right, y=up/down (loteng is up -> y>0), z=front/back (mandi is behind -> z>0)
    var x3 = clamp(dx * 1.15, -2.4, 2.4);
    var y3 = (targetRoomId === 'loteng' && state.playerRoom !== 'loteng') ? 1.25 :
             (state.playerRoom === 'loteng' && targetRoomId !== 'loteng') ? -1.1 : 0;
    var z3 = dy > 0 ? 1.1 : (dy < 0 ? -0.8 : -0.35);
    return { dx: dx, dy: dy, dist: dist, x3: x3, y3: y3, z3: z3 };
  }

  function isAdjacent(roomA, roomB) {
    var doors = ROOMS[roomA].doors;
    for (var i = 0; i < doors.length; i++) {
      if (doors[i].to === roomB) return true;
    }
    return false;
  }

  function pulseRadarToward(targetRoomId, strength) {
    var v = getVectorToRoom(targetRoomId);
    var s = clamp(strength || 0.85, 0.15, 1.0);
    if (targetRoomId === state.playerRoom) {
      state.radar.left = Math.max(state.radar.left, s * 0.85);
      state.radar.right = Math.max(state.radar.right, s * 0.85);
      state.radar.top = Math.max(state.radar.top, s * 0.55);
      state.radar.bottom = Math.max(state.radar.bottom, s * 0.55);
      return;
    }
    if (v.dx < 0) state.radar.left = Math.max(state.radar.left, s);
    if (v.dx > 0) state.radar.right = Math.max(state.radar.right, s);
    if (v.dy < 0) state.radar.top = Math.max(state.radar.top, s);
    if (v.dy > 0) state.radar.bottom = Math.max(state.radar.bottom, s);
  }

  // --------------------------------------------------------------------------
  // META-HORROR: REAL CLOCK, MEMORY, VISIBILITYCHANGE
  // --------------------------------------------------------------------------
  function updateStartMeta() {
    var now = new Date();
    var hh = pad2(now.getHours());
    var mm = pad2(now.getMinutes());
    var h = now.getHours();
    var flavor = (h >= 0 && h < 5)
      ? 'Sekarang pukul ' + hh + ':' + mm + ' di tempatmu... jam yang tepat untuk memanggilnya.'
      : (h >= 21)
      ? 'Pukul ' + hh + ':' + mm + ' malam. Pastikan pintu kamarmu sudah dikunci sebelum mulai.'
      : 'Pukul ' + hh + ':' + mm + ' di duniamu — tapi di rumah ini, jarum jam baru saja menyentuh 02:00.';
    elMetaClock.textContent = flavor;

    if (memory.plays > 0) {
      elMetaMemory.classList.remove('hidden');
      if (memory.deaths > 0 && memory.lastDeathRoom) {
        elMetaMemory.textContent =
          'Boneka itu masih mengingatmu (' + memory.wins + 'x selamat, ' + memory.deaths +
          'x tertangkap). Terakhir kali ia menemukanmu di ' + memory.lastDeathRoom + '.';
      } else if (memory.wins > 0) {
        elMetaMemory.textContent =
          'Kau sudah ' + memory.wins + 'x mematahkan kutukannya. Kenapa kau membangunkannya lagi?';
      } else {
        elMetaMemory.textContent = 'Permainan sebelumnya belum selesai... ia masih menunggu di kegelapan.';
      }
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (state.phase === 'playing') {
        document.title = 'Jangan bersembunyi di tempat sama...';
        pauseGame(true);
      } else {
        document.title = 'Boneka itu masih menunggumu...';
      }
    } else {
      document.title = 'PETAK UMPET BONEKA — Ritual 02:00';
      if (state.phase === 'paused') {
        showWhisper('Kau sempat mengalihkan pandangan... Boneka itu masih mendengarkan.', 'doll', 3.4);
      }
    }
  });

  // --------------------------------------------------------------------------
  // UI & CONTROLS MANAGEMENT
  // --------------------------------------------------------------------------
  function rebuildRoomNav() {
    var room = ROOMS[state.playerRoom];
    elRoomNav.innerHTML = '';
    var locked = state.isHiding || state.grabTimer > 0 || state.phase !== 'playing' ||
      (state.doll.inRoom && state.doll.proximity > 0.56);

    for (var i = 0; i < room.doors.length; i++) {
      var d = room.doors[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'door-pill' + (state.saltRooms[d.to] ? ' has-salt-hint' : '');
      btn.disabled = locked;
      btn.dataset.target = d.to;
      btn.innerHTML = '<span class="door-dir">' + d.dir + '</span>' + d.label;
      (function (targetId) {
        btn.addEventListener('click', function () {
          moveToRoom(targetId);
        });
      })(d.to);
      elRoomNav.appendChild(btn);
    }
  }

  function updateControlsUI() {
    var room = ROOMS[state.playerRoom];
    elRoom.textContent = room.name;
    elClock.textContent = formatGameClock();
    elSalt.textContent = state.saltCount + ' / 3';
    elSaltBox.classList.toggle('ready', state.saltCount >= 3);

    var bPct = Math.round(state.breath);
    elBreathPct.textContent = bPct + '%';
    elBreathBar.style.width = bPct + '%';
    elBreathBar.classList.toggle('low', bPct < 30 || state.exhaustedTimer > 0);

    // Hiding spot anti-camping indicator
    if (state.campRiskRoom === state.playerRoom) {
      elSpotStatus.textContent = room.spot + ' • TERENDUS!';
      elSpotStatus.className = 'hud-spot-status warn';
      elBtnHideSub.textContent = 'PERINGATAN: DIA INGAT TEMPAT INI! PINDAH RUANGAN!';
      elBtnHide.classList.add('camp-danger');
    } else {
      elSpotStatus.textContent = room.spot;
      elSpotStatus.className = 'hud-spot-status';
      elBtnHideSub.textContent = 'TAHAN TOMBOL • ' + room.spot;
      elBtnHide.classList.remove('camp-danger');
    }

    // Proximity alert status
    if (state.doll.inRoom) {
      elAlert.textContent = 'DI DALAM RUANG!';
      elAlert.className = 'hud-alert danger';
    } else if (isAdjacent(state.playerRoom, state.doll.room)) {
      elAlert.textContent = 'DEKAT PINTU';
      elAlert.className = 'hud-alert near';
    } else {
      elAlert.textContent = 'SEPI';
      elAlert.className = 'hud-alert';
    }

    // Grab button
    var hasSaltHere = !!state.saltRooms[state.playerRoom];
    var canGrab = hasSaltHere && !state.isHiding && state.grabTimer <= 0 && state.phase === 'playing';
    elBtnGrab.disabled = !canGrab;
    elBtnGrabLabel.textContent = hasSaltHere ? 'AMBIL GARAM KASAR' : 'TIDAK ADA GARAM';

    // Salt splash climax button
    var canSplash = state.saltCount >= 3 && state.doll.inRoom && state.phase === 'playing';
    elBtnSplash.disabled = !canSplash;
    elBtnSplash.classList.toggle('armed-wait', state.saltCount >= 3 && !state.doll.inRoom);
    if (canSplash) {
      elBtnSplashLabel.textContent = 'SIRAM SEKARANG!';
    } else if (state.saltCount >= 3) {
      elBtnSplashLabel.textContent = 'TUNGGU BONEKA MASUK';
    } else {
      elBtnSplashLabel.textContent = 'SIRAM AIR GARAM (' + state.saltCount + '/3)';
    }

    // Hide button visual state
    elBtnHide.classList.toggle('hiding', state.isHiding);
    elBtnHide.classList.toggle('exhausted', state.exhaustedTimer > 0);
    if (state.exhaustedTimer > 0) {
      elBtnHideLabel.textContent = 'TERENGAH-ENGAH...';
    } else if (state.isHiding) {
      elBtnHideLabel.textContent = 'BERSEMBUNYI — TAHAN NAPAS';
    } else {
      elBtnHideLabel.textContent = 'SEMBUNYI & TAHAN NAPAS';
    }

    elHideBanner.classList.toggle('hidden', !state.isHiding);
    elHideSpotName.textContent = room.spot;

    // Update doorway disabled states cleanly
    var locked = state.isHiding || state.grabTimer > 0 || state.phase !== 'playing' ||
      (state.doll.inRoom && state.doll.proximity > 0.56);
    var pills = elRoomNav.querySelectorAll('.door-pill');
    for (var i = 0; i < pills.length; i++) {
      pills[i].disabled = locked;
    }
  }

  // --------------------------------------------------------------------------
  // PLAYER ACTIONS
  // --------------------------------------------------------------------------
  function moveToRoom(targetId) {
    if (state.phase !== 'playing' || state.isHiding || state.grabTimer > 0) return;
    if (!ROOMS[targetId] || !isAdjacent(state.playerRoom, targetId)) return;
    if (state.doll.inRoom && state.doll.proximity > 0.56) {
      showWhisper('Terlalu dekat! Sembunyi atau siram air garam!', 'doll', 1.8);
      return;
    }

    var wasStairs = (state.playerRoom === 'loteng' || targetId === 'loteng');
    state.playerRoom = targetId;
    state.roomFade = 1.0;

    if (global.BonekaAudio) {
      global.BonekaAudio.playMoveRoom();
      if (wasStairs) global.BonekaAudio.playStairCreak(0, 0.2, -0.3, 0.45);
    }

    // Relocating to a different room clears the previous room's consecutive-camp mark
    if (state.campRiskRoom && state.campRiskRoom !== targetId) {
      state.campRiskRoom = null;
      state.lastSurvivedSpot = null;
    }

    // Did player walk straight into the room where the doll currently is?
    if (state.doll.room === targetId) {
      enterDollInRoom(true);
    } else {
      // Escaped if doll was just entering behind player
      if (state.doll.inRoom) {
        state.doll.inRoom = false;
        state.doll.proximity = 0;
        state.doll.yankState = 'none';
      }
      if (state.saltRooms[targetId]) {
        showWhisper('Ada segenggam Garam Kasar berkilau di ' + ROOMS[targetId].name + '!', 'salt', 2.4);
      }
    }

    rebuildRoomNav();
    updateControlsUI();
  }

  function startGrabSalt() {
    if (state.phase !== 'playing' || state.isHiding || state.grabTimer > 0) return;
    if (!state.saltRooms[state.playerRoom]) return;
    state.grabTimer = state.grabDuration;
    elActionPillLabel.textContent = 'MENGAMBIL GARAM KASAR...';
    elActionPillFill.style.width = '0%';
    elActionPill.classList.remove('hidden');
    if (global.BonekaAudio) global.BonekaAudio.playSaltGrab();
    updateControlsUI();
  }

  function finishGrabSalt() {
    elActionPill.classList.add('hidden');
    if (!state.saltRooms[state.playerRoom]) return;
    delete state.saltRooms[state.playerRoom];
    state.saltCount++;

    if (global.BonekaAudio) global.BonekaAudio.vibrate([25, 30, 35]);

    if (state.saltCount >= 3) {
      showWhisper('3/3 GARAM KASAR SIAP! Hadapi Boneka Kain Merah lalu tekan SIRAM AIR GARAM!', 'salt', 5.2);
      // Summon doll closer so climax never stalls
      state.doll.moveTimer = Math.min(state.doll.moveTimer, 1.6);
      if (global.BonekaAudio) {
        var v = getVectorToRoom(state.doll.room);
        global.BonekaAudio.playLullabyChime(v.x3, v.y3, v.z3, true);
      }
    } else {
      showWhisper('Garam Kasar terkumpul (' + state.saltCount + '/3). Suara plastik bisa menariknya!', 'salt', 3.0);
      // Slight sound attraction if adjacent
      if (isAdjacent(state.playerRoom, state.doll.room)) {
        state.doll.moveTimer = Math.min(state.doll.moveTimer, 1.5);
      }
    }
    rebuildRoomNav();
    updateControlsUI();
  }

  function setHiding(wantHide) {
    if (state.phase !== 'playing') {
      state.isHiding = false;
      return;
    }
    if (wantHide) {
      if (state.exhaustedTimer > 0 || state.grabTimer > 0 || state.doll.yankState === 'yanked') return;
      if (!state.isHiding) {
        state.isHiding = true;
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(true);
        // Check immediate anti-camping if doll is already in the room!
        if (state.doll.inRoom && state.campRiskRoom === state.playerRoom && state.doll.yankState === 'none') {
          triggerYankTelegraph('Aku tahu kamu masih di sana...', 'camp');
        }
        updateControlsUI();
      }
    } else {
      if (state.isHiding) {
        state.isHiding = false;
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(false);
        updateControlsUI();
      }
    }
  }

  function triggerSaltSplash() {
    if (state.phase !== 'playing') return;
    if (state.saltCount < 3 || !state.doll.inRoom) return;

    state.phase = 'exorcise';
    state.isHiding = false;
    state.exorciseTimer = 1.85;
    state.particles = [];
    for (var i = 0; i < 46; i++) {
      var ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      var spd = 90 + Math.random() * 210;
      state.particles.push({
        x: CANVAS_W * 0.5 + (Math.random() - 0.5) * 40,
        y: CANVAS_H * 0.82,
        vx: Math.cos(ang) * spd * 0.75,
        vy: Math.sin(ang) * spd - 90,
        r: 2 + Math.random() * 4.5,
        life: 0.65 + Math.random() * 0.95,
        maxLife: 1.5,
        salt: Math.random() < 0.6
      });
    }

    if (darkAdapt) darkAdapt.triggerFlash(0.95);
    if (global.BonekaAudio) {
      global.BonekaAudio.playSaltSplash();
      global.BonekaAudio.vibrate([45, 30, 80, 30, 120]);
    }
    shakeScreen(true);
    showWhisper('"AKU MENANG! AKU MENANG! AKU MENANG!"', 'salt', 3.0);
    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // STALKING CURSED DOLL AI
  // --------------------------------------------------------------------------
  function pickNextDollRoom() {
    var dRoom = state.doll.room;
    var doors = ROOMS[dRoom].doors;
    var candidates = [];
    for (var i = 0; i < doors.length; i++) {
      candidates.push(doors[i].to);
    }

    // Weighted bias toward player (stronger with salt count, hardMode, and time)
    var huntBias = 0.42 + state.saltCount * 0.16 + (state.hardMode ? 0.14 : 0);
    if (state.saltCount >= 3) huntBias = 0.88;

    // Check if playerRoom is directly reachable
    if (candidates.indexOf(state.playerRoom) !== -1 && Math.random() < huntBias) {
      return state.playerRoom;
    }

    // Otherwise pick room reducing Manhattan distance toward player with bias
    if (Math.random() < huntBias) {
      var best = candidates[0];
      var bestDist = 99;
      for (var j = 0; j < candidates.length; j++) {
        var cid = candidates[j];
        var dist = Math.abs(ROOMS[cid].x - ROOMS[state.playerRoom].x) +
                   Math.abs(ROOMS[cid].y - ROOMS[state.playerRoom].y);
        if (dist < bestDist) {
          bestDist = dist;
          best = cid;
        }
      }
      return best;
    }

    // Prefer not immediately bouncing back unless dead end
    var nonPrev = candidates.filter(function (c) { return c !== state.doll.prevRoom; });
    var pool = nonPrev.length ? nonPrev : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function enterDollInRoom(walkedIntoHer) {
    state.doll.inRoom = true;
    state.doll.proximity = walkedIntoHer ? 0.34 : 0.22;
    state.doll.searchTimer = state.hardMode ? 5.6 : 4.6;
    state.doll.xOffset = (Math.random() - 0.5) * 34;
    state.doll.yankState = 'none';
    state.doll.yankTimer = 0;
    state.doll.stepAudioTimer = 0.65;

    var v = getVectorToRoom(state.doll.prevRoom);
    pulseRadarToward(state.playerRoom, 0.95);
    if (global.BonekaAudio) {
      global.BonekaAudio.playDollSteps(v.x3 * 0.4, 0, -0.35, 6, 0.95);
      global.BonekaAudio.vibrate([30, 40, 30]);
    }

    if (state.isHiding) {
      // ANTI-CAMPING CHECK!
      if (state.campRiskRoom === state.playerRoom) {
        triggerYankTelegraph('Aku tahu kamu masih di sana...', 'camp');
      } else {
        var lines = [
          '"Satu... dua... di mana kamu?"',
          '"Ssst... aku dengar sesuatu di sini..."',
          '"Ketemu... belum ya?"'
        ];
        showWhisper(lines[Math.floor(Math.random() * lines.length)], 'doll', 2.6);
        if (global.BonekaAudio) {
          global.BonekaAudio.playDollVocal('whisper_close', (Math.random() - 0.5) * 0.6, 0, -0.4, 0.78);
        }
      }
    } else if (state.saltCount >= 3) {
      showWhisper('BONEKA KAIN MERAH MASUK! TEKAN SIRAM AIR GARAM SEKARANG!', 'salt', 2.8);
    } else {
      showWhisper('DIA MASUK RUANGAN! CEPAT SEMBUNYI!', 'doll', 2.4);
      if (global.BonekaAudio) {
        global.BonekaAudio.playDollVocal('kuntilanak_laugh', 0, 0, -0.5, 0.75);
      }
    }
    updateControlsUI();
  }

  function triggerYankTelegraph(whisperLine, reasonCode) {
    state.doll.yankState = 'telegraph';
    state.doll.yankTimer = state.hardMode ? 1.0 : 1.3;
    state.doll.yankReason = reasonCode;
    showWhisper('"' + whisperLine + '"', 'doll', 2.2);
    elSpotStatus.textContent = 'TERBONGKAR!';
    elSpotStatus.className = 'hud-spot-status danger';
    if (global.BonekaAudio) {
      global.BonekaAudio.playDollVocal('whisper_close', 0, 0, 0.35, 1.0);
      global.BonekaAudio.vibrate([45, 35, 65]);
    }
    shakeScreen(false);
  }

  function dollLeaveRoom() {
    var oldRoom = state.doll.room;
    var doors = ROOMS[oldRoom].doors;
    var next = doors[Math.floor(Math.random() * doors.length)].to;

    state.doll.inRoom = false;
    state.doll.proximity = 0;
    state.doll.yankState = 'none';
    state.doll.prevRoom = oldRoom;
    state.doll.room = next;
    state.doll.moveTimer = (state.hardMode ? 3.8 : 5.2) + Math.random() * 2.4;
    state.doll.vacuumDone = false;

    // Player survived a patrol while hiding in this room!
    if (state.isHiding) {
      state.evadesCount++;
      state.lastSurvivedSpot = state.playerRoom;
      state.campRiskRoom = state.playerRoom;
      showWhisper('Langkahnya menjauh... Dia sempat mengendus ' + ROOMS[state.playerRoom].spot + '. PINDAH RUANGAN!', '', 3.8);
    }

    var v = getVectorToRoom(next);
    pulseRadarToward(next, 0.55);
    if (global.BonekaAudio) {
      global.BonekaAudio.playDollSteps(v.x3, v.y3, v.z3, 5, 0.65);
      if (oldRoom === 'loteng' || next === 'loteng') {
        global.BonekaAudio.playStairCreak(v.x3, v.y3, v.z3, 0.55);
      }
    }
    updateControlsUI();
  }

  function updateDoll(dt) {
    var d = state.doll;

    // Lullaby ambient cue when doll is roaming outside
    if (!d.inRoom) {
      d.lullabyTimer -= dt;
      if (d.lullabyTimer <= 0) {
        d.lullabyTimer = (state.hardMode ? 8 : 11.5) + Math.random() * 6;
        var vl = getVectorToRoom(d.room);
        pulseRadarToward(d.room, vl.dist <= 1 ? 0.72 : 0.4);
        if (global.BonekaAudio) {
          global.BonekaAudio.playLullabyChime(vl.x3, vl.y3, vl.z3, state.saltCount >= 3);
        }
      }

      d.moveTimer -= dt;

      // Vacuum silence telegraph right before she enters from an adjacent room!
      if (d.moveTimer < 1.25 && !d.vacuumDone && isAdjacent(state.playerRoom, d.room)) {
        d.vacuumDone = true;
        var va = getVectorToRoom(d.room);
        pulseRadarToward(d.room, 0.85);
        if (global.BonekaAudio) {
          if (Math.random() < 0.65) global.BonekaAudio.triggerVacuumSilence(1.35);
          global.BonekaAudio.playDollSteps(va.x3, va.y3, va.z3, 4, 0.78);
        }
      }

      if (d.moveTimer <= 0) {
        var next = pickNextDollRoom();
        var prev = d.room;
        d.prevRoom = prev;
        d.room = next;
        d.vacuumDone = false;

        var baseDelay = state.hardMode ? 3.5 : 5.0;
        if (state.saltCount >= 3) baseDelay *= 0.72;
        d.moveTimer = baseDelay + Math.random() * 2.2;

        if (next === state.playerRoom) {
          enterDollInRoom(false);
        } else {
          var vn = getVectorToRoom(next);
          var adj = isAdjacent(state.playerRoom, next);
          pulseRadarToward(next, adj ? 0.78 : 0.36);
          if (global.BonekaAudio) {
            global.BonekaAudio.playDollSteps(vn.x3, vn.y3, vn.z3, adj ? 6 : 4, adj ? 0.82 : 0.42);
            if (prev === 'loteng' || next === 'loteng') {
              global.BonekaAudio.playStairCreak(vn.x3, vn.y3, vn.z3, adj ? 0.7 : 0.35);
            }
            if (adj && Math.random() < 0.48) {
              global.BonekaAudio.playDollVocal(
                Math.random() < 0.5 ? 'whisper_close' : 'kuntilanak_laugh',
                vn.x3, vn.y3, vn.z3, 0.58
              );
            }
          }
          updateControlsUI();
        }
      }
      return;
    }

    // DOLL IS INSIDE PLAYER'S CURRENT ROOM!
    pulseRadarToward(state.playerRoom, 0.55 + d.proximity * 0.45);

    d.stepAudioTimer -= dt;
    if (d.stepAudioTimer <= 0) {
      d.stepAudioTimer = state.isHiding ? 1.45 : 0.65;
      if (global.BonekaAudio) {
        global.BonekaAudio.playDollSteps(d.xOffset * 0.015, -0.2, -0.4 + d.proximity * 0.3, 3, 0.65 + d.proximity * 0.35);
      }
    }

    // Handle cover-yank telegraph (anti-camping or mic noise)
    if (d.yankState === 'telegraph') {
      d.proximity = Math.min(0.92, d.proximity + dt * 0.45);
      d.yankTimer -= dt;
      if (d.yankTimer <= 0) {
        d.yankState = 'yanked';
        state.isHiding = false;
        shakeScreen(true);
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(false);
        var reason = d.yankReason === 'mic'
          ? 'Boneka Kain Merah mendengar suaramu dari mikrofon dan membongkar ' + ROOMS[state.playerRoom].spot + '!'
          : 'Kau bersembunyi dua kali di ' + ROOMS[state.playerRoom].spot + '. Boneka itu mengingatmu dan menarik keluar persembunyianmu!';
        triggerCapture(reason, d.yankReason === 'mic'
          ? 'Tip: Diam total saat bersembunyi jika Sensor Mikrofon menyala.'
          : 'Tip: Begitu Boneka meninggalkan ruangan, SEGERA pindah ke ruangan lain sebelum patroli berikutnya!');
      }
      return;
    }

    if (state.isHiding) {
      // Doll slowly paces near your peeking slit, then leaves if you stay quiet
      d.proximity = Math.min(0.68, d.proximity + dt * 0.16);
      d.xOffset = Math.sin(state.t * 1.35) * 46;
      d.searchTimer -= dt;
      if (d.searchTimer <= 0) {
        dollLeaveRoom();
      }
    } else {
      // Exposed! Doll rushes forward rapidly (fair ~2.2s Normal / ~1.6s Hard)
      var approachRate = state.hardMode ? 0.48 : 0.34;
      d.proximity += dt * approachRate;
      d.xOffset *= 0.9;
      if (d.proximity >= 1.0) {
        var r = state.exhaustedTimer > 0
          ? 'Napasmu habis saat bersembunyi. Suara terengah-engahmu langsung menarik Boneka Kain Merah.'
          : 'Boneka Kain Merah menerkammu di tengah kegelapan ' + ROOMS[state.playerRoom].name + '.';
        var tip = state.saltCount >= 3
          ? 'Tip: Kamu sudah memegang 3/3 Garam! Langsung tekan SIRAM AIR GARAM begitu ia masuk ruangan.'
          : 'Tip: Dengarkan langkah tap-tap-tap dan tepi layar merah, lalu tahan SEMBUNYI sebelum ia dekat.';
        triggerCapture(r, tip);
      }
    }
  }

  function triggerCapture(reason, tip) {
    if (state.scareTriggered) return;
    state.scareTriggered = true;
    state.phase = 'scare';
    state.isHiding = false;

    memory.deaths++;
    memory.lastDeathRoom = ROOMS[state.playerRoom].name;
    memory.lastReason = reason;
    saveMemory(memory);

    if (global.BonekaAudio) {
      global.BonekaAudio.playScareStinger();
      global.BonekaAudio.vibrate([85, 35, 160, 45, 220]);
    }
    shakeScreen(true);

    function finishOver() {
      state.phase = 'gameover';
      elHudTop.classList.add('hidden');
      elControls.classList.add('hidden');
      elGoReason.textContent = reason;
      elGoClock.textContent = formatGameClock();
      elGoSalt.textContent = state.saltCount + ' / 3';
      elGoEvades.textContent = state.evadesCount + 'x';
      elGoRoom.textContent = ROOMS[state.playerRoom].name;
      elGoTip.textContent = tip || 'Pindah ruangan setiap selesai lolos dari satu patroli.';
      elScreenOver.classList.remove('hidden');
    }

    if (global.HorrorFX && global.HorrorFX.triggerCinematicScare) {
      global.HorrorFX.triggerCinematicScare({
        kind: 'peeker_face',
        durationMs: 840,
        onDone: finishOver
      });
    } else {
      setTimeout(finishOver, 650);
    }
  }

  function finishVictory() {
    state.phase = 'victory';
    memory.wins++;
    if (state.hardMode) memory.hardWins++;
    saveMemory(memory);

    elHudTop.classList.add('hidden');
    elControls.classList.add('hidden');
    elWinClock.textContent = formatGameClock();
    elWinEvades.textContent = state.evadesCount + 'x';
    elWinMode.textContent = state.hardMode ? 'RITUAL KLIWON' : 'NORMAL';
    elWinBadge.textContent = state.hardMode
      ? 'RITUAL KLIWON SELESAI • KUTUKAN PATAH'
      : 'RITUAL BERAKHIR • KUTUKAN PATAH';
    elWinDesc.textContent = state.hardMode
      ? 'Di tengah malam Kliwon yang mencekam, siraman air garam kasarmu menghanguskan Boneka Kain Merah sebelum jam 04:00. Lampu lorong berkedip kembali menyala.'
      : 'Siraman air garam kasar membakar benang merah di tubuh boneka itu. Asap tipis mengepul, TV ruang tamu mendadak padam, dan suara jangkrik malam kembali terdengar normal.';
    elScreenWin.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // MAIN UPDATE LOOP (dt <= 0.05 clamped)
  // --------------------------------------------------------------------------
  function update(dt) {
    state.t += dt;

    if (darkAdapt) darkAdapt.update(dt);

    // Decay radar glows smoothly
    state.radar.top = Math.max(0, state.radar.top - dt * 0.9);
    state.radar.bottom = Math.max(0, state.radar.bottom - dt * 0.9);
    state.radar.left = Math.max(0, state.radar.left - dt * 0.9);
    state.radar.right = Math.max(0, state.radar.right - dt * 0.9);
    elRadarTop.style.opacity = state.radar.top.toFixed(2);
    elRadarBottom.style.opacity = state.radar.bottom.toFixed(2);
    elRadarLeft.style.opacity = state.radar.left.toFixed(2);
    elRadarRight.style.opacity = state.radar.right.toFixed(2);

    // Whisper fade timer
    if (state.whisperTimer > 0) {
      state.whisperTimer -= dt;
      if (state.whisperTimer <= 0) hideWhisper();
    }

    // Exorcism victory climax animation
    if (state.phase === 'exorcise') {
      state.exorciseTimer -= dt;
      for (var p = 0; p < state.particles.length; p++) {
        var pt = state.particles[p];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 260 * dt;
        pt.life -= dt;
      }
      if (state.exorciseTimer <= 0) {
        finishVictory();
      }
      return;
    }

    if (state.phase !== 'playing') return;

    state.elapsedSec += dt;
    if (state.roomFade > 0) state.roomFade = Math.max(0, state.roomFade - dt * 3.4);

    // Check 04:00 WIB time limit!
    if (state.elapsedSec >= REAL_SECONDS_FULL_NIGHT) {
      triggerCapture(
        'Jam menyentuh 04:00 WIB sebelum ritual diakhiri. Suara tawa lirih memenuhi seisi rumah.',
        'Tip: Kumpulkan 3 Garam Kasar dengan cepat dan langsung hadapi Boneka sebelum pukul 04:00!'
      );
      return;
    }

    // Grab progress
    if (state.grabTimer > 0) {
      state.grabTimer -= dt;
      var gp = clamp(1 - state.grabTimer / state.grabDuration, 0, 1);
      elActionPillFill.style.width = Math.round(gp * 100) + '%';
      if (state.grabTimer <= 0) {
        state.grabTimer = 0;
        finishGrabSalt();
      }
    }

    // Smooth hide cover animation
    var targetHide = state.isHiding ? 1 : 0;
    state.hideAnim += (targetHide - state.hideAnim) * Math.min(1, dt * 11);

    // Breath management
    if (state.exhaustedTimer > 0) {
      state.exhaustedTimer -= dt;
      state.breath = Math.min(100, state.breath + dt * 18);
    } else if (state.isHiding) {
      var drain = state.hardMode ? 15.8 : 12.2;
      state.breath = Math.max(0, state.breath - dt * drain);
      if (state.breath <= 0) {
        state.isHiding = false;
        state.exhaustedTimer = 1.85;
        if (global.BonekaAudio) global.BonekaAudio.playGasp();
        shakeScreen(false);
        showWhisper('HAAHH! Napasmu habis! Kamu terengah-engah di kegelapan!', 'doll', 2.2);
      }
    } else {
      state.breath = Math.min(100, state.breath + dt * 24);
    }

    // Opt-In Microphone sensor check
    if (mic && mic.isEnabled()) {
      var m = mic.sample(dt);
      if (m.level > 0.35 || m.spiked) {
        state.micHotTimer = 0.28;
      }
      if (state.micHotTimer > 0) {
        state.micHotTimer -= dt;
        elMicDot.classList.add('hot');
      } else {
        elMicDot.classList.remove('hot');
      }

      if (m.spiked && state.isHiding) {
        if (state.doll.inRoom && state.doll.yankState === 'none') {
          triggerYankTelegraph('Suara apa itu? Ketemu!', 'mic');
        } else if (isAdjacent(state.playerRoom, state.doll.room)) {
          state.doll.moveTimer = Math.min(state.doll.moveTimer, 0.45);
          showWhisper('Mikrofon menangkap suaramu! Langkah cepat berbalik arah menuju pintu!', 'doll', 2.4);
        }
      }
    }

    // Update Doll AI
    updateDoll(dt);

    // Tension calculation (0..1)
    var targetTen = 0.14 + (state.elapsedSec / REAL_SECONDS_FULL_NIGHT) * 0.22;
    if (state.doll.inRoom) {
      targetTen = Math.max(targetTen, 0.72 + state.doll.proximity * 0.28);
    } else if (isAdjacent(state.playerRoom, state.doll.room)) {
      targetTen = Math.max(targetTen, 0.48);
    }
    if (state.campRiskRoom === state.playerRoom) targetTen = Math.min(1, targetTen + 0.12);
    state.tension += (targetTen - state.tension) * Math.min(1, dt * 3.5);

    if (global.BonekaAudio) {
      global.BonekaAudio.setRoomAtmosphere(state.playerRoom, state.tension, state.isHiding);
    }

    // Heartbeat synced with tension
    if (state.tension > 0.36) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        state.heartbeatTimer = clamp(1.15 - state.tension * 0.72, 0.38, 1.1);
        if (global.BonekaAudio) global.BonekaAudio.playHeartbeat(state.tension);
      }
    }

    // Occasional lightning flash -> triggers HorrorFX Dark Adaptation!
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightningTimer = 19 + Math.random() * 18;
      if (darkAdapt && (state.playerRoom === 'tamu' || state.playerRoom === 'kamar' || state.playerRoom === 'loteng')) {
        darkAdapt.triggerFlash(0.68);
        if (global.BonekaAudio) global.BonekaAudio.playThunder();
      }
    }

    // False acoustic paranoia cues behind player
    state.falseCueTimer -= dt;
    if (state.falseCueTimer <= 0 && !state.doll.inRoom) {
      state.falseCueTimer = (state.hardMode ? 11 : 17) + Math.random() * 12;
      if (global.BonekaAudio) {
        var cues = ['handle', 'step_behind', 'creak'];
        global.BonekaAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
      }
    }

    // Peripheral "did I just see that?!" controller
    if (peripheral) {
      peripheral.update(dt, state.tension, state.isHiding ? 0 : 0);
    }

    // TV flicker modulation
    state.tvFlicker = 0.65 + 0.35 * Math.sin(state.t * 17) * Math.cos(state.t * 7.3);

    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // PROCEDURAL 2D CANVAS RENDERER (60 FPS, Capped 360x460, HorrorFX Integrated)
  // --------------------------------------------------------------------------
  function drawRoomArchitecture(room) {
    var w = CANVAS_W;
    var h = CANVAS_H;
    var t = state.t;

    // 1. Base nocturnal room gradient
    var wallTop = '#0c0b12';
    var wallBot = '#06050a';
    var floorCol = '#09070d';

    if (room.id === 'tamu') {
      wallTop = '#0c121c';
      wallBot = '#070a10';
      floorCol = '#08090e';
    } else if (room.id === 'dapur') {
      wallTop = '#0d1312';
      wallBot = '#070a0a';
      floorCol = '#080b0b';
    } else if (room.id === 'kamar') {
      wallTop = '#140c12';
      wallBot = '#080509';
      floorCol = '#0a070b';
    } else if (room.id === 'mandi') {
      wallTop = '#0a1216';
      wallBot = '#05090b';
      floorCol = '#060a0d';
    } else if (room.id === 'loteng') {
      wallTop = '#120d0a';
      wallBot = '#070504';
      floorCol = '#0a0705';
    }

    // Back wall
    var wg = ctx.createLinearGradient(0, 0, 0, h * 0.66);
    wg.addColorStop(0, wallTop);
    wg.addColorStop(1, wallBot);
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, w, h * 0.66);

    // Side perspective walls
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(54, 48); ctx.lineTo(54, h * 0.66); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, 0); ctx.lineTo(w - 54, 48); ctx.lineTo(w - 54, h * 0.66); ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Floor perspective trapezoid
    var fg = ctx.createLinearGradient(0, h * 0.64, 0, h);
    fg.addColorStop(0, '#040306');
    fg.addColorStop(1, floorCol);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(54, h * 0.66);
    ctx.lineTo(w - 54, h * 0.66);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Apply HorrorFX procedural grunge ('plaster', 'wood', 'tile', 'fabric')
    if (global.HorrorFX && global.HorrorFX.applyGrunge) {
      global.HorrorFX.applyGrunge(ctx, 0, 0, w, h * 0.66, room.grunge, 0.36, room.seed);
      global.HorrorFX.applyGrunge(ctx, 0, h * 0.66, w, h * 0.34, room.id === 'loteng' ? 'wood' : 'tile', 0.28, room.seed + 7);
    }

    // Perspective room corner lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(54, 48); ctx.lineTo(w - 54, 48);
    ctx.moveTo(54, 48); ctx.lineTo(54, h * 0.66);
    ctx.moveTo(w - 54, 48); ctx.lineTo(w - 54, h * 0.66);
    ctx.moveTo(54, h * 0.66); ctx.lineTo(w - 54, h * 0.66);
    ctx.stroke();

    // ROOM-SPECIFIC PROPS & ATMOSPHERIC LIGHTING
    if (room.id === 'tamu') {
      // Flickering Blue CRT TV Static Glow!
      var tvGlow = ctx.createRadialGradient(112, 232, 8, 112, 232, 195);
      var a = (0.14 + state.tvFlicker * 0.14).toFixed(2);
      tvGlow.addColorStop(0, 'rgba(96, 178, 255, ' + a + ')');
      tvGlow.addColorStop(0.55, 'rgba(42, 84, 145, ' + (a * 0.35).toFixed(2) + ')');
      tvGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tvGlow;
      ctx.fillRect(0, 0, w, h);

      // Dark wooden TV cabinet + CRT box
      ctx.fillStyle = '#0a0b10';
      ctx.fillRect(72, 248, 86, 56);
      ctx.fillStyle = '#141722';
      ctx.fillRect(76, 194, 78, 56);
      // Glowing static CRT screen
      ctx.fillStyle = 'rgba(135, 204, 255, ' + (0.45 + state.tvFlicker * 0.32).toFixed(2) + ')';
      ctx.fillRect(83, 202, 58, 40);
      // Snow scan lines on CRT
      ctx.fillStyle = 'rgba(225, 244, 255, 0.5)';
      for (var s = 0; s < 14; s++) {
        var sx = 84 + ((Math.sin(t * 73 + s * 19) * 0.5 + 0.5) * 44);
        var sy = 204 + ((s * 3 + Math.floor(t * 28)) % 36);
        ctx.fillRect(sx, sy, 10, 1.5);
      }

      // Dark doorway arch on right + stairs shadow center-back
      ctx.fillStyle = '#030306';
      ctx.fillRect(190, 134, 62, 168);
      ctx.strokeStyle = 'rgba(110, 145, 185, 0.14)';
      ctx.strokeRect(190, 134, 62, 168);

      // Low coffee table (Kolong Meja hiding spot)
      ctx.fillStyle = '#120e14';
      ctx.fillRect(202, 324, 114, 14);
      ctx.fillRect(210, 338, 9, 44);
      ctx.fillRect(299, 338, 9, 44);

    } else if (room.id === 'dapur') {
      // Kitchen counter & cabinets
      ctx.fillStyle = '#0e1112';
      ctx.fillRect(62, 248, 236, 56);
      ctx.strokeStyle = 'rgba(130, 165, 160, 0.12)';
      ctx.strokeRect(62, 248, 236, 56);
      // Hanging wall cabinet (Dalam Lemari)
      ctx.fillStyle = '#131010';
      ctx.fillRect(196, 118, 96, 84);
      ctx.strokeStyle = 'rgba(180, 160, 140, 0.14)';
      ctx.strokeRect(196, 118, 96, 84);
      // Slightly ajar dark crack in cabinet
      ctx.fillStyle = '#020203';
      ctx.fillRect(241, 120, 7, 80);
      // Empty wooden knife block on counter (creepy detail!)
      ctx.fillStyle = '#1e1612';
      ctx.beginPath();
      ctx.moveTo(148, 248); ctx.lineTo(168, 248); ctx.lineTo(162, 224); ctx.lineTo(144, 226);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#050404';
      ctx.fillRect(150, 227, 8, 3);

    } else if (room.id === 'kamar') {
      // Tall moonlit window with crimson curtains (Balik Gorden)
      ctx.fillStyle = '#0c1422';
      ctx.fillRect(118, 96, 124, 138);
      // Window muntins
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 4;
      ctx.strokeRect(118, 96, 124, 138);
      ctx.beginPath();
      ctx.moveTo(180, 96); ctx.lineTo(180, 234);
      ctx.moveTo(118, 165); ctx.lineTo(242, 165);
      ctx.stroke();
      // Swaying tattered crimson curtains
      var sway = Math.sin(t * 1.4) * 5;
      ctx.fillStyle = '#290d14';
      ctx.beginPath();
      ctx.moveTo(106, 90); ctx.lineTo(146 + sway, 90); ctx.lineTo(138 - sway, 260); ctx.lineTo(102, 260);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(214 - sway, 90); ctx.lineTo(254, 90); ctx.lineTo(258, 260); ctx.lineTo(220 + sway, 260);
      ctx.closePath(); ctx.fill();
      // Bed frame silhouette bottom-left
      ctx.fillStyle = '#130c14';
      ctx.fillRect(58, 286, 146, 52);

    } else if (room.id === 'mandi') {
      // Ritual Bak Mandi (dark tiled water basin with floating red threads!)
      ctx.fillStyle = '#10191e';
      ctx.fillRect(74, 214, 152, 92);
      ctx.strokeStyle = 'rgba(130, 185, 200, 0.18)';
      ctx.strokeRect(74, 214, 152, 92);
      // Dark water surface inside bak
      ctx.fillStyle = '#050a0d';
      ctx.fillRect(82, 222, 136, 26);
      // Rippling water rings from dripping faucet
      var rip = (t * 28) % 32;
      ctx.strokeStyle = 'rgba(140, 210, 225, ' + (0.35 * (1 - rip / 32)).toFixed(2) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(144, 235, rip, rip * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Eerie red ritual thread draped over bak rim
      ctx.strokeStyle = 'rgba(186, 32, 44, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(192, 224);
      ctx.quadraticCurveTo(205, 248, 198, 282);
      ctx.stroke();

    } else if (room.id === 'loteng') {
      // Slanted dark wooden rafters
      ctx.strokeStyle = '#1b130d';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 125); ctx.lineTo(w * 0.5, 18); ctx.lineTo(w, 125);
      ctx.stroke();
      // Small misty skylight / roof crack
      ctx.fillStyle = 'rgba(120, 155, 200, 0.16)';
      ctx.beginPath();
      ctx.moveTo(156, 56); ctx.lineTo(204, 56); ctx.lineTo(212, 98); ctx.lineTo(148, 98);
      ctx.closePath(); ctx.fill();
      // Stacked cardboard boxes (Balik Kardus Loteng)
      ctx.fillStyle = '#18120d';
      ctx.fillRect(216, 236, 72, 68);
      ctx.fillRect(232, 184, 54, 52);
      ctx.strokeStyle = 'rgba(180, 145, 105, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(216, 236, 72, 68);
      ctx.strokeRect(232, 184, 54, 52);
    }

    // Soft flashlight cone when NOT hiding
    if (state.hideAnim < 0.85) {
      var flAlpha = (1 - state.hideAnim) * 0.22;
      var fx = w * 0.5 + Math.sin(t * 0.9) * 18;
      var fy = h * 0.52 + Math.cos(t * 1.1) * 10;
      var beam = ctx.createRadialGradient(fx, fy, 12, fx, fy, 175);
      beam.addColorStop(0, 'rgba(220, 228, 240, ' + flAlpha.toFixed(2) + ')');
      beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function drawSaltItem(room) {
    if (!state.saltRooms[room.id]) return;
    var sp = room.saltPos;
    var pulse = 0.68 + 0.32 * Math.sin(state.t * 4.2);

    ctx.save();
    // Glowing aura so player clearly spots the coarse salt in dark rooms
    var glow = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, 34);
    glow.addColorStop(0, 'rgba(135, 248, 234, ' + (0.45 * pulse).toFixed(2) + ')');
    glow.addColorStop(1, 'rgba(126, 242, 226, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 34, 0, Math.PI * 2);
    ctx.fill();

    // Small ceramic bowl + crystalline coarse salt mound
    ctx.fillStyle = '#242b30';
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y + 6, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4fffb';
    ctx.beginPath();
    ctx.moveTo(sp.x - 11, sp.y + 4);
    ctx.quadraticCurveTo(sp.x, sp.y - 10, sp.x + 11, sp.y + 4);
    ctx.closePath();
    ctx.fill();

    // Sparkle glint
    ctx.strokeStyle = 'rgba(220, 255, 250, ' + pulse.toFixed(2) + ')';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sp.x - 7, sp.y - 8); ctx.lineTo(sp.x + 7, sp.y - 8);
    ctx.moveTo(sp.x, sp.y - 15); ctx.lineTo(sp.x, sp.y - 1);
    ctx.stroke();

    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = 'rgba(180, 255, 244, ' + (0.75 * pulse).toFixed(2) + ')';
    ctx.textAlign = 'center';
    ctx.fillText('GARAM KASAR', sp.x, sp.y - 19);
    ctx.restore();
  }

  // Draw the Stalking Cursed Cloth Doll (Boneka Kain Merah) at uncanny 6 FPS!
  function drawCursedDoll() {
    if (!state.doll.inRoom && state.phase !== 'exorcise') return;
    var ut = global.HorrorFX ? global.HorrorFX.uncannyTime(state.t, 6) : state.t;
    var prox = state.phase === 'exorcise' ? 0.72 : state.doll.proximity;

    var scale = 0.56 + prox * 1.38;
    var dx = CANVAS_W * 0.5 + state.doll.xOffset + Math.sin(ut * 23) * (2.5 + prox * 5);
    var dy = (state.isHiding ? 286 : 316) - (1 - prox) * 58 + Math.cos(ut * 17) * 3;
    var alpha = state.phase === 'exorcise' ? clamp(state.exorciseTimer / 1.5, 0, 1) : clamp(0.42 + prox * 0.65, 0, 1);

    ctx.save();
    // 1. Chiaroscuro shadow apparition base via HorrorFX (6 FPS!)
    if (global.HorrorFX && global.HorrorFX.drawChiaroscuroGhost) {
      var kind = prox > 0.52 ? 'peeker_face' : 'shadow_tall';
      global.HorrorFX.drawChiaroscuroGhost(ctx, dx, dy - 18 * scale, scale * 0.85, kind, state.t, alpha * 0.88, {
        fps: 6,
        scream: prox > 0.68 || state.doll.yankState !== 'none' || state.phase === 'exorcise',
        hands: prox > 0.5,
        eyeColor: '#ff2b3d',
        tilt: Math.sin(ut * 5.2) * 0.14
      });
    }

    // 2. Signature Boneka Kain Merah stitched cloth body + button eyes + knife glint!
    ctx.translate(dx, dy);
    ctx.rotate(Math.sin(ut * 6.4) * 0.12);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Stitched crimson cloth torso (frayed rag doll silhouette)
    var bodyG = ctx.createLinearGradient(-16, -8, 16, 44);
    bodyG.addColorStop(0, '#6a121b');
    bodyG.addColorStop(0.6, '#3b080e');
    bodyG.addColorStop(1, '#120305');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(12, -2);
    ctx.lineTo(18, 42);
    ctx.lineTo(6, 36);
    ctx.lineTo(0, 44);
    ctx.lineTo(-7, 36);
    ctx.lineTo(-18, 42);
    ctx.closePath();
    ctx.fill();

    // Cloth doll arms
    ctx.strokeStyle = '#530e15';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, 5); ctx.lineTo(-24, 24);
    ctx.moveTo(11, 5); ctx.lineTo(24, 18);
    ctx.stroke();

    // Kitchen knife glint in right cloth hand!
    ctx.fillStyle = '#c8d6e2';
    ctx.beginPath();
    ctx.moveTo(23, 18);
    ctx.lineTo(35, 34);
    ctx.lineTo(28, 36);
    ctx.lineTo(21, 21);
    ctx.closePath();
    ctx.fill();

    // Black yarn X-stitches down doll chest
    ctx.strokeStyle = '#090608';
    ctx.lineWidth = 1.4;
    for (var st = 4; st <= 28; st += 8) {
      ctx.beginPath();
      ctx.moveTo(-4, st); ctx.lineTo(4, st + 4);
      ctx.moveTo(4, st); ctx.lineTo(-4, st + 4);
      ctx.stroke();
    }

    // Pale sewn rag-doll head
    ctx.fillStyle = '#9e8f88';
    ctx.beginPath();
    ctx.ellipse(0, -18, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Shadow across upper face
    ctx.fillStyle = 'rgba(5, 3, 7, 0.56)';
    ctx.beginPath();
    ctx.ellipse(0, -22, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eerie stitched button-socket eyes!
    ctx.fillStyle = '#060306';
    ctx.beginPath();
    ctx.arc(-5.5, -19, 3.6, 0, Math.PI * 2);
    ctx.arc(5.5, -18, 3.3, 0, Math.PI * 2);
    ctx.fill();

    // Red/white X-thread inside button eyes
    ctx.strokeStyle = (state.doll.yankState !== 'none' || prox > 0.72) ? '#ff2a3c' : '#d8c9c4';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-7.2, -20.6); ctx.lineTo(-3.8, -17.4);
    ctx.moveTo(-3.8, -20.6); ctx.lineTo(-7.2, -17.4);
    ctx.moveTo(3.9, -19.5); ctx.lineTo(7.1, -16.5);
    ctx.moveTo(7.1, -19.5); ctx.lineTo(3.9, -16.5);
    ctx.stroke();

    // Stitched wide grin
    ctx.strokeStyle = '#180408';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.quadraticCurveTo(0, -6, 7, -11);
    ctx.stroke();

    ctx.restore();
  }

  // First-person hiding cover silhouette with narrow peeking slit
  function drawHidingCover(room) {
    if (state.hideAnim <= 0.02) return;
    var p = state.hideAnim;
    var w = CANVAS_W;
    var h = CANVAS_H;

    ctx.save();
    ctx.globalAlpha = p * 0.96;
    ctx.fillStyle = '#030205';

    if (room.id === 'dapur') {
      // Dalam Lemari: vertical peeking crack down center
      var sideW = (w * 0.41) * p;
      ctx.fillRect(0, 0, sideW, h);
      ctx.fillRect(w - sideW, 0, sideW, h);
      ctx.strokeStyle = 'rgba(95, 76, 56, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sideW, 0); ctx.lineTo(sideW, h);
      ctx.moveTo(w - sideW, 0); ctx.lineTo(w - sideW, h);
      ctx.stroke();
    } else if (room.id === 'kamar') {
      // Balik Gorden: heavy crimson-black curtain folds from both sides
      ctx.fillStyle = '#140509';
      var cw = (w * 0.39) * p;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(cw + 12, 0);
      ctx.quadraticCurveTo(cw - 14, h * 0.5, cw + 8, h);
      ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w - cw - 12, 0);
      ctx.quadraticCurveTo(w - cw + 14, h * 0.5, w - cw - 8, h);
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    } else if (room.id === 'mandi') {
      // Bak Kamar Mandi: cold ceramic rim bottom + dark ceiling top
      ctx.fillRect(0, 0, w, h * 0.26 * p);
      ctx.fillStyle = '#0a1114';
      ctx.fillRect(0, h - h * 0.36 * p, w, h * 0.36 * p);
    } else if (room.id === 'loteng') {
      // Balik Kardus Loteng: jagged cardboard silhouettes
      ctx.fillStyle = '#0d0906';
      ctx.fillRect(0, 0, w * 0.36 * p, h);
      ctx.fillRect(w - w * 0.34 * p, 0, w * 0.34 * p, h);
      ctx.fillRect(0, h - h * 0.32 * p, w, h * 0.32 * p);
    } else {
      // Kolong Meja (Ruang Tamu): tablecloth fringe from top + table legs
      ctx.fillRect(0, 0, w, h * 0.38 * p);
      ctx.fillRect(0, h - h * 0.22 * p, w, h * 0.22 * p);
      ctx.fillRect(0, 0, 44 * p, h);
      ctx.fillRect(w - 44 * p, 0, 44 * p, h);
    }
    ctx.restore();
  }

  function drawExorciseParticles() {
    if (state.phase !== 'exorcise') return;
    ctx.save();
    for (var i = 0; i < state.particles.length; i++) {
      var pt = state.particles[i];
      if (pt.life <= 0) continue;
      var a = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.salt
        ? 'rgba(225, 255, 252, ' + a.toFixed(2) + ')'
        : 'rgba(110, 232, 245, ' + (a * 0.8).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    var room = ROOMS[state.playerRoom];
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 1. Dark room perspective + grunge
    drawRoomArchitecture(room);

    // 2. Coarse salt glowing pickup if present
    drawSaltItem(room);

    // 3. Stalking Cursed Doll (6 FPS)
    drawCursedDoll();

    // 4. Salt splash exorcism particles
    drawExorciseParticles();

    // 5. Peripheral edge apparition ("did I just see that?!")
    if (peripheral && state.phase === 'playing') {
      peripheral.draw(ctx, CANVAS_W, CANVAS_H, state.t);
    }

    // 6. Hiding cover peeking slit
    drawHidingCover(room);

    // 7. Room transition blink fade
    if (state.roomFade > 0.01) {
      ctx.fillStyle = 'rgba(2, 1, 4, ' + (state.roomFade * 0.85).toFixed(2) + ')';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 8. Dark adaptation glare/blindness (lightning, salt splash)
    if (darkAdapt) {
      darkAdapt.draw(ctx, CANVAS_W, CANVAS_H);
    }

    // 9. HorrorFX VHS / Bayer dithering / vignette / crimson pulse post-pass
    if (global.HorrorFX && global.HorrorFX.drawPostFX) {
      global.HorrorFX.drawPostFX(ctx, CANVAS_W, CANVAS_H, state.t, state.tension, 'vhs');
    }
  }

  // --------------------------------------------------------------------------
  // LIFECYCLE: START, PAUSE, RESET
  // --------------------------------------------------------------------------
  function spawnSaltPackets() {
    var pool = ['dapur', 'kamar', 'mandi', 'loteng'];
    // Fisher-Yates shuffle
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    var map = {};
    map[pool[0]] = true;
    map[pool[1]] = true;
    map[pool[2]] = true;
    return map;
  }

  function startGame() {
    if (global.BonekaAudio) global.BonekaAudio.unlock();

    memory.plays++;
    saveMemory(memory);

    state.phase = 'playing';
    state.elapsedSec = 0;
    state.playerRoom = 'tamu';
    state.roomFade = 1.0;
    state.saltRooms = spawnSaltPackets();
    state.saltCount = 0;
    state.grabTimer = 0;

    state.isHiding = false;
    state.hideAnim = 0;
    state.breath = 100;
    state.exhaustedTimer = 0;
    state.lastSurvivedSpot = null;
    state.campRiskRoom = null;
    state.evadesCount = 0;

    state.doll = {
      room: 'mandi',
      prevRoom: 'mandi',
      moveTimer: state.hardMode ? 3.8 : 5.2,
      inRoom: false,
      proximity: 0,
      searchTimer: 0,
      xOffset: 0,
      yankState: 'none',
      yankTimer: 0,
      yankReason: '',
      stepAudioTimer: 0,
      lullabyTimer: 7.5,
      vacuumDone: false
    };

    state.tension = 0.16;
    state.heartbeatTimer = 1.2;
    state.falseCueTimer = 14;
    state.lightningTimer = 16;
    state.radar = { top: 0, bottom: 0, left: 0, right: 0 };
    state.scareTriggered = false;
    state.particles = [];

    if (peripheral) peripheral.reset();

    elScreenStart.classList.add('hidden');
    elScreenOver.classList.add('hidden');
    elScreenWin.classList.add('hidden');
    elModalHelp.classList.add('hidden');
    elActionPill.classList.add('hidden');
    elHudTop.classList.remove('hidden');
    elControls.classList.remove('hidden');
    elMicDot.classList.toggle('hidden', !(mic && mic.isEnabled()));

    rebuildRoomNav();
    updateControlsUI();
    showWhisper('Boneka Kain Merah sudah keluar dari bak mandi... Cari 3 Garam Kasar sebelum 04:00!', '', 4.2);

    if (global.BonekaAudio) {
      global.BonekaAudio.setRoomAtmosphere('tamu', 0.2, false);
      global.BonekaAudio.playLullabyChime(1.2, 0, 1.0, false);
    }
  }

  function pauseGame(openModal) {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    state.isHiding = false;
    if (openModal !== false) {
      elModalHelp.classList.remove('hidden');
    }
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    elModalHelp.classList.add('hidden');
    state.phase = 'playing';
    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // INPUT BINDINGS (MOBILE POINTER + DESKTOP KEYBOARD)
  // --------------------------------------------------------------------------
  elBtnStart.addEventListener('click', startGame);
  elBtnRetry.addEventListener('click', startGame);
  elBtnPlayAgain.addEventListener('click', startGame);

  elBtnGrab.addEventListener('click', startGrabSalt);
  elBtnSplash.addEventListener('click', triggerSaltSplash);

  // Hold-to-Hide pointer/touch handlers
  elBtnHide.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    setHiding(true);
  });
  global.addEventListener('pointerup', function () {
    if (state.isHiding) setHiding(false);
  });
  global.addEventListener('pointercancel', function () {
    if (state.isHiding) setHiding(false);
  });
  elBtnHide.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  // Hard mode toggle
  elBtnHardMode.addEventListener('click', function () {
    state.hardMode = !state.hardMode;
    elBtnHardMode.classList.toggle('active', state.hardMode);
    elBtnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    elBtnHardMode.innerHTML = state.hardMode
      ? '&#x1F56F; RITUAL KLIWON (HARD): AKTIF'
      : '&#x1F56F; RITUAL KLIWON (HARD): MATI';
  });

  // Opt-In HorrorMic toggle
  elBtnMicToggle.addEventListener('click', function () {
    if (!mic) return;
    if (mic.isEnabled()) {
      mic.disable();
      elBtnMicToggle.classList.remove('mic-on');
      elBtnMicToggle.setAttribute('aria-pressed', 'false');
      elBtnMicToggle.innerHTML = '&#x1F399; SENSOR MIKROFON: MATI';
      elMicDot.classList.add('hidden');
    } else {
      elBtnMicToggle.innerHTML = '&#x1F399; MEMINTA IZIN...';
      mic.enable().then(function (res) {
        if (res && res.ok) {
          elBtnMicToggle.classList.add('mic-on');
          elBtnMicToggle.setAttribute('aria-pressed', 'true');
          elBtnMicToggle.innerHTML = '&#x1F399; SENSOR MIKROFON: AKTIF';
        } else {
          elBtnMicToggle.classList.remove('mic-on');
          elBtnMicToggle.setAttribute('aria-pressed', 'false');
          elBtnMicToggle.innerHTML = '&#x1F399; MIKROFON: DITOLAK';
        }
      });
    }
  });

  // Mute & Help/Pause
  function toggleMute(forceVal) {
    if (!global.BonekaAudio) return;
    var next = typeof forceVal === 'boolean' ? forceVal : !global.BonekaAudio.isMuted();
    global.BonekaAudio.setMuted(next);
    elBtnMute.classList.toggle('muted', next);
    elBtnMute.innerHTML = next ? '&#x2715;' : '&#x266A;';
  }

  elBtnMute.addEventListener('click', function () { toggleMute(); });
  elBtnHelp.addEventListener('click', function () {
    if (state.phase === 'playing') pauseGame(true);
    else if (state.phase === 'paused') resumeGame();
  });
  elBtnCloseHelp.addEventListener('click', resumeGame);

  // Desktop keyboard shortcuts
  global.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    var k = e.key.toLowerCase();
    if (k === 'm') {
      toggleMute();
      return;
    }
    if (k === 'escape' || k === '?') {
      if (state.phase === 'playing') pauseGame(true);
      else if (state.phase === 'paused') resumeGame();
      return;
    }
    if (state.phase !== 'playing') return;

    if (k === ' ' || k === 'shift') {
      e.preventDefault();
      setHiding(true);
    } else if (k === 'e') {
      startGrabSalt();
    } else if (k === 'f') {
      triggerSaltSplash();
    } else if (k === '1' || k === '2' || k === '3') {
      var idx = parseInt(k, 10) - 1;
      var doors = ROOMS[state.playerRoom].doors;
      if (doors[idx]) moveToRoom(doors[idx].to);
    }
  });

  global.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === ' ' || k === 'shift') {
      setHiding(false);
    }
  });

  // --------------------------------------------------------------------------
  // SHARED SDK & SHARE INTEGRATION
  // --------------------------------------------------------------------------
  if (global.HorrorShare && global.HorrorShare.attachAuto) {
    global.HorrorShare.attachAuto({
      title: 'PETAK UMPET BONEKA',
      code: 'ARSIP #16',
      ghostKind: 'peeker_face',
      storageKey: STORAGE_KEY
    });
  }

  if (global.WarungIndieSDK && global.WarungIndieSDK.onParentCommand) {
    global.WarungIndieSDK.onParentCommand('mute', function (m) { toggleMute(m); });
    global.WarungIndieSDK.onParentCommand('pause', function (p) {
      if (p) pauseGame(true);
      else resumeGame();
    });
  }

  // --------------------------------------------------------------------------
  // MAIN RAF LOOP
  // --------------------------------------------------------------------------
  updateStartMeta();
  var lastTime = performance.now();

  function frame(now) {
    var dt = Math.min((now - lastTime) * 0.001, 0.05);
    if (dt < 0) dt = 0.016;
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})(window);
