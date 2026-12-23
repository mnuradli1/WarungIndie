/* SHIFT MALAM: CCTV POS RONDA — Core Game Loop, AI Threats & 12 FPS Procedural Renderer */
(function (global) {
  'use strict';

  var Audio = global.PosAudio;
  var FX = global.HorrorFX || null;
  var proAudio = (Audio && Audio.pro) || (global.HorrorAudioPro ? global.HorrorAudioPro.create('forest_booth') : null);
  var darkAdapt = FX ? FX.createDarkAdaptation() : null;
  var peripheralFX = FX ? FX.createPeripheralController() : null;

  // --- CONSTANTS ---
  var STORAGE_KEY = 'pos_ronda_cctv_v1';
  var TOTAL_SHIFT_SECONDS = 220; // 00:00 -> 05:00 (44s per in-game hour, ~3m40s total)
  var TOTAL_SHIFT_MINUTES = 300; // 5 * 60 minutes
  var RENDER_FPS = 12;
  var RENDER_INTERVAL = 1 / RENDER_FPS;

  var CAMERAS = [
    { id: 'CAM 01', short: 'GERBANG', name: 'GERBANG DEPAN' },
    { id: 'CAM 02', short: 'P. PISANG', name: 'POHON PISANG' },
    { id: 'CAM 03', short: 'SUMUR TUA', name: 'SUMUR TUA' },
    { id: 'CAM 04', short: 'LORONG', name: 'LORONG KOSONG' },
    { id: 'CAM 05', short: 'KURSI GOYANG', name: 'TERAS & KURSI GOYANG' },
    { id: 'CAM 06', short: 'BLKG POS', name: 'BELAKANG POS' }
  ];

  var HOUR_LABELS = [
    'JAM 1 · AWAL PIKET',
    'JAM 2 · TENGAH MALAM',
    'JAM 3 · JAM RAWAN',
    'JAM 4 · PUNCAK TEROR',
    'JAM 5 · MENJELANG SUBUH'
  ];

  // Escalating Walkie-Talkie / Radio HT storyline (Pak RT & Hansip Pos-01)
  var HT_STORY_BEATS = [
    { atSec: 9, tag: 'HT POS-01', text: 'Hansip Pos-01: "Pos-04, tes radio... gerbang utama sudah dikunci. Jangan keluar pos sampai Subuh."', eerie: false, sfx: '' },
    { atSec: 36, tag: 'HT PAK RT', text: 'Pak RT: "Pos-04, lampu jalan Blok C mati semua... kalau lihat putih-putih di pohon pisang, sorot saja!"', eerie: false, sfx: '' },
    { atSec: 68, tag: 'HT POS-01', text: 'Hansip Pos-01: "Pos-04, tadi ada yang lewat depan rumah kosong padahal gerbang masih digembok..."', eerie: false, sfx: '' },
    { atSec: 98, tag: 'HT PAK RT', text: 'Pak RT: "Dengar anjing melolong barusan? Warga Blok B lapor kursi goyang teras gerak sendiri."', eerie: false, sfx: 'dog' },
    { atSec: 128, tag: 'HT POS-01', text: 'Hansip Pos-01: "Pos-04... kau dengar gamelan? Tidak ada hajatan malam ini. Gelapkan posmu!"', eerie: false, sfx: '' },
    { atSec: 156, tag: 'HT PAK RT', text: 'Pak RT: "Pos-04! Pos-01 tidak menyahut dari tadi... di HT cuma terdengar napas berat. Kau aman?"', eerie: true, sfx: '' },
    { atSec: 180, tag: 'HT ???', text: '"Tunggu... siapa yang barusan memanggil namamu lewat HT?!" ...krrrshhh...', eerie: true, sfx: 'whisper' },
    { atSec: 202, tag: 'HT PAK RT', text: 'Pak RT: "Bertahan sebentar lagi, Pos-04! Sebentar lagi Subuh... jangan buka pintu sebelum azan!"', eerie: false, sfx: '' }
  ];

  // --- DOM REFERENCES ---
  var dom = {};

  function cacheDom() {
    dom.canvas = document.getElementById('cctv-canvas');
    dom.ctx = dom.canvas.getContext('2d');
    dom.scareCanvas = document.getElementById('scare-canvas');
    dom.scareCtx = dom.scareCanvas.getContext('2d');
    dom.scareLayer = document.getElementById('scare-layer');

    dom.phoneShell = document.getElementById('phone-shell');
    dom.screenFrame = document.getElementById('screen-frame');
    dom.flashOverlay = document.getElementById('flash-overlay');
    dom.shiftClock = document.getElementById('shift-clock');
    dom.hourLabel = document.getElementById('hud-hour-label');
    dom.powerBar = document.getElementById('power-bar');
    dom.powerVal = document.getElementById('power-val');
    dom.sanityBar = document.getElementById('sanity-bar');
    dom.sanityVal = document.getElementById('sanity-val');

    dom.osdLayer = document.getElementById('osd-layer');
    dom.osdCamId = document.getElementById('osd-cam-id');
    dom.osdCamName = document.getElementById('osd-cam-name');
    dom.osdTime = document.getElementById('osd-timestamp');
    dom.osdSignal = document.getElementById('osd-signal');
    dom.osdWarning = document.getElementById('osd-warning');
    dom.osdStareWrap = document.getElementById('osd-stare-wrap');
    dom.osdStareLbl = document.getElementById('osd-stare-lbl');
    dom.osdStareBar = document.getElementById('osd-stare-bar');
    dom.radarEdge = document.getElementById('radar-edge');
    dom.radarPill = document.getElementById('radar-pill');
    dom.firstCue = document.getElementById('first-cue');

    dom.poweroffLayer = document.getElementById('poweroff-layer');
    dom.poweroffText = document.getElementById('poweroff-text');
    dom.poweroffSub = document.getElementById('poweroff-sub');

    dom.windowHud = document.getElementById('window-hud');
    dom.windowHint = document.getElementById('window-hint');

    dom.tickerBar = document.querySelector('.ticker-bar');
    dom.tickerTag = document.getElementById('ticker-tag');
    dom.tickerMsg = document.getElementById('ticker-msg');

    dom.camBtns = Array.prototype.slice.call(document.querySelectorAll('.cam-btn'));
    dom.camLeds = CAMERAS.map(function (_, i) { return document.getElementById('led-' + i); });

    dom.btnFlood = document.getElementById('btn-flood');
    dom.btnReset = document.getElementById('btn-reset');
    dom.btnWindow = document.getElementById('btn-window');
    dom.btnWindowTitle = document.getElementById('btn-window-title');
    dom.btnWindowSub = document.getElementById('btn-window-sub');
    dom.btnPower = document.getElementById('btn-power');
    dom.btnPowerTitle = document.getElementById('btn-power-title');
    dom.btnPowerSub = document.getElementById('btn-power-sub');
    dom.btnCurtain = document.getElementById('btn-curtain');
    dom.btnCurtainLbl = document.getElementById('btn-curtain-lbl');
    dom.btnCurtainSub = document.getElementById('btn-curtain-sub');

    dom.btnGuide = document.getElementById('btn-guide');
    dom.btnCloseGuide = document.getElementById('btn-close-guide');
    dom.btnMute = document.getElementById('btn-mute');
    dom.btnStart = document.getElementById('btn-start');
    dom.btnRestart = document.getElementById('btn-restart');
    dom.btnModeToggle = document.getElementById('btn-mode-toggle');
    dom.modeToggleLbl = document.getElementById('mode-toggle-lbl');
    dom.modeToggleSub = document.getElementById('mode-toggle-sub');

    dom.startScreen = document.getElementById('start-screen');
    dom.guideModal = document.getElementById('guide-modal');
    dom.endScreen = document.getElementById('end-screen');
    dom.endStamp = document.getElementById('end-stamp');
    dom.endTitle = document.getElementById('end-title');
    dom.endDesc = document.getElementById('end-desc');
    dom.endStats = document.getElementById('end-stats');
    dom.endPostscript = document.getElementById('end-postscript');

    dom.metaClockNote = document.getElementById('meta-clock-note');
    dom.metaRecordNote = document.getElementById('meta-record-note');
  }

  // --- PERSISTENCE (localStorage) ---
  function loadSave() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          deaths: parsed.deaths || 0,
          wins: parsed.wins || 0,
          bestMinutes: parsed.bestMinutes || 0,
          deathsExtreme: parsed.deathsExtreme || 0,
          winsExtreme: parsed.winsExtreme || 0,
          bestMinutesExtreme: parsed.bestMinutesExtreme || 0,
          lastCause: parsed.lastCause || '',
          muted: !!parsed.muted
        };
      }
    } catch (e) {}
    return {
      deaths: 0,
      wins: 0,
      bestMinutes: 0,
      deathsExtreme: 0,
      winsExtreme: 0,
      bestMinutesExtreme: 0,
      lastCause: '',
      muted: false
    };
  }

  function writeSave(save) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  // --- GAME STATE ---
  var state = null;
  var rafId = null;
  var lastTs = 0;
  var renderAccum = 0;
  var baseTitle = 'SHIFT MALAM: CCTV POS RONDA';
  var selectedExtreme = false;

  function createInitialState(isExtreme) {
    var ext = !!isExtreme;
    return {
      running: false,
      paused: false,
      ended: false,
      extreme: ext,
      elapsed: 0,           // real seconds in shift (0..TOTAL_SHIFT_SECONDS)
      animTime: 0,          // continuous time for animations
      power: 100,           // 0..100
      sanity: 100,          // 0..100
      tension: 0,           // 0..1
      blackout: false,      // true if power hits 0 until 15%

      viewMode: 'cctv',     // 'cctv' | 'window'
      monitorOn: true,
      currentCam: 0,
      curtainClosed: false,
      curtainProgress: 0,   // 0 open -> 1 closed

      // Visual transient effects
      switchStaticTimer: 0,
      floodFlashTimer: 0,
      floodCooldown: 0,
      resettingTimer: 0,
      knockShakeTimer: 0,
      heartbeatTimer: 0,
      creakTimer: 0,
      tickerTimer: 0,
      htNextIndex: 0,
      dogHowlCooldown: ext ? 32 : 54,
      falseCueCooldown: ext ? 18 : 26,
      firstCueVisible: true,
      camSwitchCount: 0,

      // Atmospheric weather & window glass FX
      lightningCooldown: 12 + Math.random() * 10,
      lightningTimer: 0,
      lightningAlpha: 0,
      thunderDelay: 0,
      windowHandprintAlpha: 0,
      windowHandprintSide: -1,
      windowDrops: (function () {
        var arr = [];
        for (var d = 0; d < 22; d++) {
          arr.push({
            x: 34 + Math.random() * 252,
            y: 24 + Math.random() * 168,
            speed: 9 + Math.random() * 22,
            len: 3 + Math.random() * 8,
            wobble: Math.random() * 6.28
          });
        }
        return arr;
      })(),

      // Threat 1: Sosok Putih (Pocong / Kuntilanak)
      stalker: {
        active: false,
        kind: 'pocong',     // 'pocong' | 'kuntilanak'
        stage: 0,           // 1=CAM02, 2=CAM01/04, 3=CAM06
        cam: -1,
        stepTimer: 0,
        vocalPlayed: false,
        cooldown: ext ? 12 : 18
      },

      // Threat 2: Anomali Visual (CAM 01 / 03 / 04 / 05)
      anomaly: {
        active: false,
        cam: -1,
        kind: 'chair',      // 'gate_open' | 'well' | 'well_bucket' | 'face' | 'chair'
        age: 0,
        stareTimer: 0,
        vocalPlayed: false,
        cooldown: ext ? 8 : 11
      },

      // Threat 3: Gamelan Pelog / Kentongan Aneh
      gamelan: {
        phase: 'idle',      // 'idle' | 'warning' | 'active'
        kind: 'pelog',      // 'pelog' | 'kentongan'
        timer: 0,
        audioRepeat: 0,
        cooldown: ext ? 32 : 46
      },

      // Threat 4: Ketukan Kaca Pos (Stereo Left/Right)
      windowThreat: {
        active: false,
        side: -1,           // -1 left, +1 right
        unprotectedTime: 0,
        waitClosedTime: 0,
        requiredWait: 5.2,
        knockInterval: 0,
        urgent: false,
        cooldown: ext ? 42 : 62
      },

      stats: {
        repelled: 0,
        anomaliesCleared: 0,
        gamelanSurvived: 0,
        knocksSurvived: 0
      },

      wasHidden: false
    };
  }

  // --- HELPERS ---
  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function formatShiftTime(elapsedSec) {
    var ratio = Math.max(0, Math.min(1, elapsedSec / TOTAL_SHIFT_SECONDS));
    var totalMins = Math.floor(ratio * TOTAL_SHIFT_MINUTES);
    var hh = Math.floor(totalMins / 60);
    var mm = totalMins % 60;
    return pad2(hh) + ':' + pad2(mm);
  }

  function getCurrentHourIndex(elapsedSec) {
    var ratio = Math.max(0, Math.min(0.999, elapsedSec / TOTAL_SHIFT_SECONDS));
    return Math.floor(ratio * 5); // 0..4
  }

  function setTicker(msg, level, tagOverride) {
    dom.tickerMsg.textContent = msg;
    if (dom.tickerTag) {
      dom.tickerTag.textContent = tagOverride || 'POS-04';
    }
    dom.tickerBar.classList.remove('alert', 'warn', 'radio', 'radio-eerie');
    if (level === 'alert') dom.tickerBar.classList.add('alert');
    else if (level === 'warn') dom.tickerBar.classList.add('warn');
    else if (level === 'radio') dom.tickerBar.classList.add('radio');
    else if (level === 'radio-eerie') dom.tickerBar.classList.add('radio-eerie');
  }

  function triggerFlash(type) {
    dom.flashOverlay.classList.remove('flash-white', 'flash-red');
    void dom.flashOverlay.offsetWidth;
    dom.flashOverlay.classList.add(type === 'red' ? 'flash-red' : 'flash-white');
    setTimeout(function () {
      dom.flashOverlay.classList.remove('flash-white', 'flash-red');
    }, 150);
  }

  function refreshMetaStartScreen() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    var timeStr = pad2(h) + ':' + pad2(m);
    var flavor = '';
    if (h >= 23 || h < 4) {
      flavor = 'Sekarang pukul ' + timeStr + ' di tempatmu. Jam yang tepat... jangan menoleh ke jendela.';
    } else if (h >= 18) {
      flavor = 'Sekarang pukul ' + timeStr + ' di tempatmu. Malam mulai turun di Kompleks Griya Melati.';
    } else {
      flavor = 'Di tempatmu masih pukul ' + timeStr + ', tapi di Pos Ronda ini jam selalu berhenti di tengah malam.';
    }
    dom.metaClockNote.textContent = flavor;

    var save = loadSave();
    var hasAny = save.deaths > 0 || save.wins > 0 || save.deathsExtreme > 0 || save.winsExtreme > 0;
    if (hasAny) {
      dom.metaRecordNote.classList.remove('hidden');
      if (selectedExtreme) {
        if (save.winsExtreme > 0) {
          dom.metaRecordNote.textContent =
            'Rekor Jumat Kliwon: ' + save.winsExtreme + 'x selamat · ' + save.deathsExtreme + 'x gugur. Malam ini mereka lebih buas.';
        } else if (save.deathsExtreme > 0) {
          var bHE = Math.floor(save.bestMinutesExtreme / 60);
          var bME = save.bestMinutesExtreme % 60;
          dom.metaRecordNote.textContent =
            'Jumat Kliwon: gugur ' + save.deathsExtreme + 'x (Rekor: ' + pad2(bHE) + ':' + pad2(bME) + '). Belum ada penjaga yang lolos.';
        } else {
          dom.metaRecordNote.textContent =
            'Mode Ekstrem belum pernah dicoba. Di Malam Jumat Kliwon, semua pantangan jauh lebih mematikan.';
        }
      } else if (save.wins > 0) {
        dom.metaRecordNote.textContent =
          'Catatan Pos: ' + save.wins + 'x lolos sampai Subuh · ' + save.deaths + 'x gagal piket' +
          (save.winsExtreme > 0 ? ' (Jumat Kliwon: ' + save.winsExtreme + 'x lolos)' : '') + '.';
      } else {
        var bestH = Math.floor(save.bestMinutes / 60);
        var bestM = save.bestMinutes % 60;
        dom.metaRecordNote.textContent =
          'Penjaga sebelumnya gugur ' + save.deaths + 'x (Rekor bertahan: ' + pad2(bestH) + ':' + pad2(bestM) + '). Jangan ulangi kesalahan yang sama.';
      }
    } else {
      dom.metaRecordNote.classList.add('hidden');
    }
    syncModeToggleUI();
  }

  function syncModeToggleUI() {
    if (!dom.btnModeToggle) return;
    dom.btnModeToggle.classList.toggle('extreme', selectedExtreme);
    dom.btnModeToggle.setAttribute('aria-pressed', selectedExtreme ? 'true' : 'false');
    if (selectedExtreme) {
      dom.modeToggleLbl.textContent = 'MODE: MALAM JUMAT KLIWON (EKSTREM)';
      dom.modeToggleSub.textContent = 'Eskalasi cepat · Daya boros · Rekor terpisah';
      dom.btnStart.textContent = 'MULAI SHIFT EKSTREM (00:00)';
    } else {
      dom.modeToggleLbl.textContent = 'MODE: SHIFT BIASA';
      dom.modeToggleSub.textContent = 'Klik untuk Malam Jumat Kliwon (Ekstrem)';
      dom.btnStart.textContent = 'MULAI SHIFT (00:00)';
    }
  }

  function dismissFirstCue() {
    if (!state || !state.firstCueVisible) return;
    state.firstCueVisible = false;
    if (dom.firstCue) {
      dom.firstCue.classList.add('fade-out');
      setTimeout(function () {
        if (dom.firstCue && (!state || !state.firstCueVisible)) {
          dom.firstCue.classList.add('hidden');
        }
      }, 460);
    }
  }

  // --- PLAYER ACTIONS ---
  function checkEntityVocalSpot() {
    if (!state || !proAudio || state.viewMode !== 'cctv' || !state.monitorOn || state.resettingTimer > 0) return;
    // CAM 02 (Pohon Pisang): Spotting Kuntilanak / Pocong
    if (state.currentCam === 1 && state.stalker.active && state.stalker.cam === 1 && !state.stalker.vocalPlayed) {
      state.stalker.vocalPlayed = true;
      var stVocal = state.stalker.kind === 'kuntilanak' ? 'kuntilanak_laugh' : 'distant_sob';
      proAudio.playVocalHorror(stVocal, 0.25, 0, -0.5, 0.78);
    }
    // CAM 03 (Sumur Tua): Spotting well anomaly
    if (state.currentCam === 2 && state.anomaly.active && state.anomaly.cam === 2 && !state.anomaly.vocalPlayed) {
      state.anomaly.vocalPlayed = true;
      proAudio.playVocalHorror('distant_sob', 0, 0, -0.5, 0.74);
    }
    // CAM 05 (Kursi Goyang): Spotting shadowed sitter
    if (state.currentCam === 4 && state.anomaly.active && state.anomaly.cam === 4 && !state.anomaly.vocalPlayed) {
      state.anomaly.vocalPlayed = true;
      var chairVocal = Math.random() < 0.55 ? 'kuntilanak_laugh' : 'distant_sob';
      proAudio.playVocalHorror(chairVocal, -0.22, 0, -0.5, 0.72);
    }
  }

  function selectCamera(idx) {
    if (!state || !state.running || state.paused || state.ended) return;
    if (idx < 0 || idx >= CAMERAS.length) return;

    if (state.viewMode === 'window') {
      state.viewMode = 'cctv';
      if (state.curtainClosed && !state.windowThreat.active) {
        state.curtainClosed = false;
      }
    }

    Audio.haptic(12);
    if (state.currentCam !== idx) {
      state.currentCam = idx;
      state.switchStaticTimer = 0.18;
      state.camSwitchCount += 1;
      if (state.camSwitchCount >= 2) dismissFirstCue();
      Audio.playCamSwitch();
      checkEntityVocalSpot();
    } else {
      Audio.playCamSwitch();
    }

    if (!state.monitorOn) {
      setTicker('Monitor sedang mati. Nyalakan untuk melihat ' + CAMERAS[idx].id + '.', 'warn');
    }
    syncUI();
  }

  function triggerFloodlight() {
    if (!state || !state.running || state.paused || state.ended) return;
    if (state.viewMode !== 'cctv' || !state.monitorOn || state.blackout) {
      setTicker('Nyalakan monitor CCTV dulu untuk memakai Lampu Sorot.', 'warn');
      return;
    }
    if (state.floodCooldown > 0) return;
    if (state.power < 10) {
      setTicker('Daya tidak cukup untuk Lampu Sorot! Matikan monitor untuk isi daya.', 'warn');
      return;
    }

    state.power = Math.max(0, state.power - 10);
    state.floodCooldown = 2.2;
    state.floodFlashTimer = 0.42;
    if (darkAdapt) darkAdapt.triggerFlash(1.0);
    dismissFirstCue();
    Audio.playFloodlight();
    Audio.haptic(40, 'light');
    triggerFlash('white');

    if (state.stalker.active && state.stalker.cam === state.currentCam) {
      var kindName = state.stalker.kind === 'pocong' ? 'Sosok pocong' : 'Sosok berbaju putih';
      state.stalker.active = false;
      state.stalker.stage = 0;
      state.stalker.cam = -1;
      var hour = getCurrentHourIndex(state.elapsed);
      state.stalker.cooldown = Math.max(10, 22 - hour * 2.4) + Math.random() * 6;
      state.stats.repelled += 1;
      state.sanity = Math.min(100, state.sanity + 3);
      state.switchStaticTimer = 0.35;
      setTicker(kindName + ' mundur tersengat cahaya sorot!', '');
    } else {
      setTicker('Lampu sorot dinyalakan di ' + CAMERAS[state.currentCam].id + '. Tidak ada yang bergerak.', '');
    }
    syncUI();
  }

  function triggerResetSignal() {
    if (!state || !state.running || state.paused || state.ended) return;
    if (state.viewMode !== 'cctv' || !state.monitorOn || state.blackout) {
      setTicker('Nyalakan monitor untuk melakukan Reset Sinyal.', 'warn');
      return;
    }
    if (state.resettingTimer > 0) return;
    if (state.power < 6) {
      setTicker('Daya terlalu rendah untuk Reset Sinyal!', 'warn');
      return;
    }

    state.power = Math.max(0, state.power - 6);
    state.resettingTimer = 0.95;
    dismissFirstCue();
    Audio.playResetSignal();
    Audio.haptic(25);

    if (state.anomaly.active && state.anomaly.cam === state.currentCam) {
      state.anomaly.active = false;
      state.anomaly.cam = -1;
      state.anomaly.stareTimer = 0;
      state.anomaly.age = 0;
      var hour = getCurrentHourIndex(state.elapsed);
      state.anomaly.cooldown = Math.max(12, 23 - hour * 2.2) + Math.random() * 7;
      state.stats.anomaliesCleared += 1;
      state.sanity = Math.min(100, state.sanity + 4);
      setTicker('Sinyal ' + CAMERAS[state.currentCam].id + ' kembali normal. Anomali hilang.', '');
    } else {
      setTicker('Menyetel ulang frekuensi ' + CAMERAS[state.currentCam].id + '...', '');
    }
    syncUI();
  }

  function toggleWindowMode() {
    if (!state || !state.running || state.paused || state.ended) return;
    dismissFirstCue();
    Audio.haptic(14);
    if (state.viewMode === 'window') {
      state.viewMode = 'cctv';
      if (state.curtainClosed && !state.windowThreat.active) {
        state.curtainClosed = false;
      }
      state.switchStaticTimer = 0.16;
      Audio.playCamSwitch();
    } else {
      state.viewMode = 'window';
      Audio.playCamSwitch();
      if (state.windowThreat.active && !state.curtainClosed) {
        var sideText = state.windowThreat.side < 0 ? 'KIRI' : 'KANAN';
        setTicker('Bayangan menempel di kaca ' + sideText + '! Segera TUTUP GORDEN!', 'alert');
      }
    }
    syncUI();
  }

  function toggleCurtain() {
    if (!state || !state.running || state.paused || state.ended) return;
    if (state.viewMode !== 'window') return;

    var willClose = !state.curtainClosed;
    state.curtainClosed = willClose;
    Audio.playCurtain(willClose);
    Audio.haptic(25);

    if (willClose) {
      if (state.windowThreat.active) {
        setTicker('Gorden ditutup. Diam... tunggu sampai suara langkah kaki menjauh!', 'warn');
      } else {
        setTicker('Gorden jendela pos ditutup.', '');
      }
    } else {
      // Opening curtain while threat is still knocking outside -> PUNISHMENT!
      if (state.windowThreat.active) {
        if (proAudio) proAudio.playSpatialKnock(state.windowThreat.side, 0, 0.6, 3, 1.0);
        Audio.playWindowKnock(state.windowThreat.side * 0.9, true);
        Audio.playStaticBurst(0.45, 0.3);
        Audio.haptic([80, 40, 120], 'heavy');
        triggerFlash('red');
        state.sanity = Math.max(0, state.sanity - 34);
        state.windowThreat.waitClosedTime = Math.max(0, state.windowThreat.waitClosedTime - 2.0);
        setTicker('IA MASIH DI LUAR KACA! CEPAT TUTUP GORDEN LAGI!', 'alert');
        if (state.sanity <= 0) {
          triggerGameOver('window_early', 'Jendela Pos Terbuka Terlalu Cepat');
          return;
        }
      } else {
        setTicker('Gorden jendela dibuka kembali.', '');
      }
    }
    syncUI();
  }

  function toggleMonitorPower() {
    if (!state || !state.running || state.paused || state.ended) return;
    if (state.blackout) {
      setTicker('Listrik pos sedang blackout! Tunggu daya terisi minimal 15%.', 'warn');
      return;
    }

    state.monitorOn = !state.monitorOn;
    dismissFirstCue();
    Audio.playPowerToggle(state.monitorOn);
    Audio.setMonitorPower(state.monitorOn);
    Audio.haptic(30);

    if (!state.monitorOn) {
      if (state.gamelan.phase !== 'idle') {
        setTicker('Pos digelapkan. Tetap diam sampai suara gamelan/kentongan hilang.', 'warn');
      } else {
        setTicker('Monitor dimatikan. Daya listrik pos sedang mengisi ulang...', '');
      }
    } else {
      state.switchStaticTimer = 0.35;
      if (state.gamelan.phase === 'active') {
        setTicker('SUARA MASIH TERDENGAR! MATIKAN MONITOR SEGERA!', 'alert');
      } else {
        setTicker('Monitor dinyalakan kembali.', '');
      }
    }
    syncUI();
  }

  // --- THREAT UPDATE LOGIC ---
  function startWindowThreat(sideOverride, fromStalker) {
    var wt = state.windowThreat;
    if (wt.active) {
      // Escalate if already active
      wt.unprotectedTime += 2.5;
      return;
    }
    wt.active = true;
    wt.side = sideOverride || (Math.random() < 0.5 ? -1 : 1);
    wt.unprotectedTime = 0;
    wt.waitClosedTime = 0;
    wt.requiredWait = 4.6 + Math.random() * 1.8;
    wt.knockInterval = 2.1;
    wt.urgent = !!fromStalker;

    state.knockShakeTimer = 0.35;
    state.windowHandprintAlpha = 0.72;
    state.windowHandprintSide = wt.side;
    if (Audio.triggerVacuumSilence) Audio.triggerVacuumSilence(1.3);
    if (proAudio) proAudio.playSpatialKnock(wt.side, 0, 0.6, 3, wt.urgent ? 0.95 : 0.75);
    Audio.playWindowKnock(wt.side * 0.85, wt.urgent);
    Audio.haptic([45, 50, 45], 'light');

    var sideTxt = wt.side < 0 ? 'KIRI' : 'KANAN';
    if (fromStalker) {
      setTicker('Sosok itu sampai di pos! Ketukan keras di KACA ' + sideTxt + '! Cek JENDELA POS!', 'alert');
    } else {
      setTicker('TOK... TOK... Ada ketukan di kaca JENDELA ' + sideTxt + '!', 'alert');
    }
  }

  function updateThreats(dt) {
    var hour = getCurrentHourIndex(state.elapsed); // 0..4
    var extMult = state.extreme ? 1.28 : 1.0;
    var pace = (1 + hour * 0.16) * extMult;
    var stareLimit = state.extreme ? 2.9 : 3.5;

    // 1. SOSOK PUTIH (Stalker: CAM 02 -> CAM 01/04 -> CAM 06 -> Window)
    var st = state.stalker;
    if (!st.active) {
      st.cooldown -= dt * extMult;
      if (st.cooldown <= 0) {
        st.active = true;
        st.kind = Math.random() < 0.52 ? 'pocong' : 'kuntilanak';
        st.stage = 1;
        st.cam = 1; // CAM 02: Pohon Pisang
        st.vocalPlayed = false;
        st.stepTimer = Math.max(7.8, (16 - hour * 1.4) / extMult);
        if (hour === 0 && state.stats.repelled === 0) {
          setTicker('Gerakan putih terlihat di sekitar CAM 02 (Pohon Pisang)...', 'warn');
        }
      }
    } else {
      st.stepTimer -= dt;
      if (st.stepTimer <= 0) {
        if (st.stage === 1) {
          st.stage = 2;
          st.cam = Math.random() < 0.5 ? 0 : 3; // CAM 01 or CAM 04
          st.stepTimer = Math.max(7.2, (14.5 - hour * 1.3) / extMult);
          Audio.playStaticBurst(0.14, 0.1);
        } else if (st.stage === 2) {
          st.stage = 3;
          st.cam = 5; // CAM 06: Belakang Pos
          st.stepTimer = Math.max(7.0, (12.5 - hour * 0.9) / extMult);
          Audio.playWhisper();
          setTicker('Sesuatu sudah berada di CAM 06 (Belakang Pos)! Sorot segera!', 'alert');
        } else if (st.stage === 3) {
          // Breaches behind post -> knocks on Guard Post Window!
          st.active = false;
          st.stage = 0;
          st.cam = -1;
          st.cooldown = Math.max(9.5, (22 - hour * 2.2) / extMult);
          startWindowThreat(Math.random() < 0.5 ? -1 : 1, true);
        }
      }
    }

    // 2. ANOMALI VISUAL (CAM 01 Gerbang / CAM 03 Sumur & Timba / CAM 04 Lorong / CAM 05 Kursi)
    var an = state.anomaly;
    if (!an.active) {
      an.cooldown -= dt * extMult;
      if (an.cooldown <= 0) {
        var pool = [
          { cam: 4, kind: 'chair', hint: 'Kursi goyang di CAM 05 bergerak sendiri...' },
          { cam: 0, kind: 'gate_open', hint: 'Gerbang depan (CAM 01) terbuka sendiri perlahan...' },
          { cam: 2, kind: 'well_bucket', hint: 'Timba di Sumur Tua (CAM 03) naik sendiri tanpa ditarik...' },
          { cam: 2, kind: 'well', hint: 'Ada sesuatu menyembul dari Sumur Tua (CAM 03)...' },
          { cam: 3, kind: 'face', hint: 'Gangguan sinyal aneh di Lorong Kosong (CAM 04)...' }
        ];
        // Avoid spawning on stalker's current cam if possible
        var filtered = pool.filter(function (item) { return item.cam !== st.cam; });
        var pick = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
        an.active = true;
        an.cam = pick.cam;
        an.kind = pick.kind;
        an.age = 0;
        an.stareTimer = 0;
        an.vocalPlayed = false;
        if (hour <= 1) {
          setTicker(pick.hint + ' Reset Sinyal — jangan tatap lama!', 'warn');
        } else {
          setTicker('Anomali sinyal terdeteksi di ' + CAMERAS[an.cam].id + '!', 'warn');
        }
      }
    } else {
      an.age += dt;
      var viewingAnomaly = (state.viewMode === 'cctv' && state.monitorOn && state.currentCam === an.cam && state.resettingTimer <= 0);

      if (viewingAnomaly) {
        an.stareTimer += dt;
        // Play eerie wooden/iron creak when viewing moving chair, opening gate, or rising well bucket!
        if (an.kind === 'chair' || an.kind === 'gate_open' || an.kind === 'well_bucket') {
          state.creakTimer -= dt;
          if (state.creakTimer <= 0) {
            Audio.playRockingCreak();
            state.creakTimer = 1.65;
          }
        }
        // PANTANGAN: Staring > stareLimit drains sanity rapidly!
        if (an.stareTimer > stareLimit) {
          state.sanity -= (state.extreme ? 22 : 18) * dt;
          if (Math.random() < dt * 3.5) {
            Audio.playStaticBurst(0.16, 0.22);
            Audio.haptic(35, 'light');
          }
          if (state.sanity <= 0) {
            triggerGameOver('anomaly_stare', 'Menatap Anomali Terlalu Lama');
            return;
          }
        }
      } else {
        an.stareTimer = Math.max(0, an.stareTimer - dt * 1.4);
      }

      // Ignored globally too long slowly drains sanity
      if (an.age > (state.extreme ? 23 : 29)) {
        state.sanity -= (state.extreme ? 4.2 : 3.2) * dt;
        if (state.sanity <= 0) {
          triggerGameOver('anomaly_ignore', 'Gangguan Sinyal Menguasai Pos');
          return;
        }
      }
    }

    // 3. GAMELAN PELOG / KENTONGAN ANEH
    var gm = state.gamelan;
    if (gm.phase === 'idle') {
      gm.cooldown -= dt * extMult;
      if (gm.cooldown <= 0 && !state.windowThreat.active) {
        gm.phase = 'warning';
        gm.kind = Math.random() < 0.54 ? 'pelog' : 'kentongan';
        gm.timer = state.extreme ? 3.9 : 4.6;
        gm.audioRepeat = 3.2;
        if (Audio.triggerVacuumSilence) Audio.triggerVacuumSilence(1.3);
        if (gm.kind === 'pelog') {
          Audio.playGamelanPelog();
          setTicker('Suara GAMELAN PELOG mengalun... MATIKAN MONITOR SEGERA!', 'alert');
        } else {
          Audio.playKentongan();
          setTicker('Bunyi KENTONGAN tak wajar menggema... GELAPKAN POS!', 'alert');
        }
        Audio.haptic([60, 40, 60], 'light');
      }
    } else if (gm.phase === 'warning') {
      gm.timer -= dt;
      if (gm.timer <= 0) {
        gm.phase = 'active';
        gm.timer = 8.2 + Math.random() * 2.5;
        gm.audioRepeat = 0.2;
      }
    } else if (gm.phase === 'active') {
      gm.timer -= dt;
      gm.audioRepeat -= dt;
      if (gm.audioRepeat <= 0) {
        if (gm.kind === 'pelog') Audio.playGamelanPelog();
        else Audio.playKentongan();
        gm.audioRepeat = 3.6;
      }

      if (state.monitorOn) {
        // Player violated Pantangan!
        state.sanity -= 21 * dt;
        if (Math.random() < dt * 4) {
          Audio.playStaticBurst(0.18, 0.26);
          Audio.haptic(45, 'light');
        }
        if (state.sanity <= 0) {
          triggerGameOver('gamelan', gm.kind === 'pelog' ? 'Layar Menyala Saat Gamelan Pelog' : 'Layar Menyala Saat Kentongan Aneh');
          return;
        }
      }

      if (gm.timer <= 0) {
        gm.phase = 'idle';
        gm.cooldown = Math.max(26, 46 - hour * 4.5) + Math.random() * 12;
        state.stats.gamelanSurvived += 1;
        setTicker('Suara mistis menjauh... malam kembali sunyi.', '');
      }
    }

    // 4. KETUKAN KACA POS (Stereo Left / Right)
    var wt = state.windowThreat;
    if (!wt.active) {
      wt.cooldown -= dt * pace;
      if (wt.cooldown <= 0 && hour >= 1 && gm.phase === 'idle') {
        startWindowThreat(Math.random() < 0.5 ? -1 : 1, false);
      }
    } else {
      wt.knockInterval -= dt;
      if (wt.knockInterval <= 0) {
        var knockUrgent = wt.urgent || wt.unprotectedTime > 5.5;
        if (proAudio) proAudio.playSpatialKnock(wt.side, 0, 0.6, 3, knockUrgent ? 0.95 : 0.72);
        Audio.playWindowKnock(wt.side * 0.85, knockUrgent);
        state.knockShakeTimer = 0.26;
        state.windowHandprintAlpha = Math.min(0.88, state.windowHandprintAlpha + 0.35);
        state.windowHandprintSide = wt.side;
        Audio.haptic([35, 40, 35], 'light');
        wt.knockInterval = state.curtainClosed ? 2.1 : (wt.unprotectedTime > 5.5 ? 1.45 : 2.2);
      }

      if (state.curtainClosed) {
        wt.waitClosedTime += dt;
        if (wt.waitClosedTime >= wt.requiredWait) {
          // Footsteps leave!
          Audio.playFootstepsLeave(wt.side * 0.85);
          wt.active = false;
          wt.unprotectedTime = 0;
          wt.waitClosedTime = 0;
          wt.cooldown = Math.max(24, 48 - hour * 5.2) + Math.random() * 14;
          state.stats.knocksSurvived += 1;
          state.sanity = Math.min(100, state.sanity + 5);
          setTicker('Suara langkah kaki menjauh dari jendela... aman membuka gorden.', '');
        }
      } else {
        wt.unprotectedTime += dt;
        if (wt.unprotectedTime > 5.5) {
          wt.urgent = true;
          state.sanity -= 11 * dt;
        }
        if (wt.unprotectedTime >= 10.5 || state.sanity <= 0) {
          triggerGameOver('window_ignore', 'Ketukan Kaca Pos Diabaikan');
          return;
        }
      }
    }
  }

  // --- MAIN SIMULATION TICK ---
  function updateSimulation(dt) {
    if (!state || !state.running || state.paused || state.ended) return;

    state.elapsed += dt;
    state.animTime += dt;

    // Check Victory (05:00 Subuh!)
    if (state.elapsed >= TOTAL_SHIFT_SECONDS) {
      state.elapsed = TOTAL_SHIFT_SECONDS;
      triggerVictory();
      return;
    }

    // Transient timers
    if (state.switchStaticTimer > 0) state.switchStaticTimer = Math.max(0, state.switchStaticTimer - dt);
    if (state.floodFlashTimer > 0) state.floodFlashTimer = Math.max(0, state.floodFlashTimer - dt);
    if (state.floodCooldown > 0) state.floodCooldown = Math.max(0, state.floodCooldown - dt);
    if (state.resettingTimer > 0) state.resettingTimer = Math.max(0, state.resettingTimer - dt);
    if (state.knockShakeTimer > 0) state.knockShakeTimer = Math.max(0, state.knockShakeTimer - dt);
    if (darkAdapt) darkAdapt.update(dt);

    // Auto-dismiss first-time Hour 1 helper cue after 13s if still open
    if (state.firstCueVisible && state.elapsed >= 13) {
      dismissFirstCue();
    }

    // Distant lightning double-flash, synced thunder rumble, & glass raindrop/handprint updates
    if (state.lightningTimer > 0) {
      state.lightningTimer = Math.max(0, state.lightningTimer - dt);
      var lt = state.lightningTimer;
      if (lt > 0.30) state.lightningAlpha = 0.62;
      else if (lt > 0.20) state.lightningAlpha = 0.12;
      else if (lt > 0.08) state.lightningAlpha = 0.85;
      else state.lightningAlpha = (lt / 0.08) * 0.45;
    } else {
      state.lightningAlpha = 0;
      state.lightningCooldown -= dt;
      if (state.lightningCooldown <= 0) {
        state.lightningTimer = 0.42;
        state.thunderDelay = 0.32 + Math.random() * 0.28;
        state.lightningCooldown = (state.extreme ? 12 : 16) + Math.random() * 14;
      }
    }

    if (state.thunderDelay > 0) {
      state.thunderDelay -= dt;
      if (state.thunderDelay <= 0) {
        Audio.playThunder(state.extreme ? 0.85 : 0.6);
      }
    }

    // Ambient distant night dog howl (lolongan anjing)
    if (state.elapsed > 35 && state.gamelan.phase === 'idle') {
      state.dogHowlCooldown -= dt;
      if (state.dogHowlCooldown <= 0) {
        Audio.playDogHowl();
        state.dogHowlCooldown = (state.extreme ? 34 : 52) + Math.random() * 24;
      }
    }

    // Occasional HRTF false acoustic cue behind the guard post (paranoia builder!)
    if (proAudio && state.elapsed > 22 && state.gamelan.phase === 'idle' && !state.windowThreat.active) {
      state.falseCueCooldown -= dt;
      if (state.falseCueCooldown <= 0) {
        var cues = ['handle', 'step_behind', 'creak'];
        proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
        state.falseCueCooldown = (state.extreme ? 18 : 26) + Math.random() * 18;
      }
    }

    // Walkie-Talkie / Radio HT Narrative System (fires cleanly when no urgent red alert dominates)
    if (state.htNextIndex < HT_STORY_BEATS.length) {
      var nextBeat = HT_STORY_BEATS[state.htNextIndex];
      var urgentActive =
        state.gamelan.phase !== 'idle' ||
        state.windowThreat.active ||
        (state.stalker.active && state.stalker.stage === 3);
      if (state.elapsed >= nextBeat.atSec && !urgentActive) {
        state.htNextIndex += 1;
        Audio.playRadioSquelch(nextBeat.eerie);
        if (nextBeat.sfx === 'dog') Audio.playDogHowl();
        else if (nextBeat.sfx === 'whisper') Audio.playWhisper();
        setTicker(nextBeat.text, nextBeat.eerie ? 'radio-eerie' : 'radio', nextBeat.tag);
      }
    }

    if (state.windowHandprintAlpha > 0 && !state.windowThreat.active) {
      state.windowHandprintAlpha = Math.max(0, state.windowHandprintAlpha - dt * 0.045);
    }

    for (var di = 0; di < state.windowDrops.length; di++) {
      var dr = state.windowDrops[di];
      dr.y += dr.speed * dt;
      if (dr.y > 192) {
        dr.y = 20 + Math.random() * 14;
        dr.x = 34 + Math.random() * 252;
      }
    }

    // Smooth curtain slide
    var targetCurtain = state.curtainClosed ? 1 : 0;
    state.curtainProgress += (targetCurtain - state.curtainProgress) * Math.min(1, dt * 11);

    // Power management
    if (state.monitorOn) {
      state.power -= (state.extreme ? 0.88 : 0.72) * dt;
      if (state.power <= 0) {
        state.power = 0;
        state.blackout = true;
        state.monitorOn = false;
        Audio.playPowerToggle(false);
        Audio.setMonitorPower(false);
        Audio.haptic([100, 50, 100], 'heavy');
        setTicker('DAYA HABIS! Monitor blackout — tunggu pengisian darurat (15%).', 'alert');
      }
    } else {
      state.power = Math.min(100, state.power + 4.9 * dt);
      if (state.blackout && state.power >= 15) {
        state.blackout = false;
        setTicker('Daya darurat pulih (15%). Monitor bisa dinyalakan kembali.', '');
      }
    }

    // Update all 4 Indonesian horror threats
    updateThreats(dt);
    if (state.ended) return;

    // Trigger 3-formant vocal horror if player is actively spotting CAM 02/03/05 entities
    checkEntityVocalSpot();

    // Gentle sanity recovery when calm
    var highDanger =
      state.windowThreat.active ||
      state.gamelan.phase !== 'idle' ||
      (state.anomaly.active && state.anomaly.stareTimer > 2.0) ||
      (state.stalker.active && state.stalker.stage === 3);

    if (!highDanger && state.sanity < 100) {
      state.sanity = Math.min(100, state.sanity + 1.15 * dt);
    }

    // Crickets cut to DEAD SILENCE during major threats!
    var deadSilence =
      state.gamelan.phase !== 'idle' ||
      state.windowThreat.active ||
      (state.stalker.active && state.stalker.stage === 3);
    Audio.setCricketsSilent(deadSilence);

    // Audio tension & heartbeat cadence
    var tension = 0;
    if (state.stalker.active) tension = Math.max(tension, state.stalker.stage * 0.25);
    if (state.anomaly.active && state.anomaly.stareTimer > 1.2) tension = Math.max(tension, state.anomaly.stareTimer / 3.5);
    if (state.gamelan.phase !== 'idle') tension = Math.max(tension, state.monitorOn ? 0.95 : 0.45);
    if (state.windowThreat.active) tension = Math.max(tension, state.curtainClosed ? 0.65 : 0.95);
    tension = Math.max(tension, (100 - state.sanity) / 110);
    state.tension = Math.max(0, Math.min(1, tension));
    Audio.setTension(state.tension);

    // Peripheral "did I just see that?!" shadow at edges of Jendela Pos
    if (peripheralFX && state.viewMode === 'window' && !state.curtainClosed && !state.windowThreat.active) {
      peripheralFX.update(dt, state.tension, 0);
    }

    if (tension > 0.48) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        Audio.playHeartbeat(tension);
        state.heartbeatTimer = Math.max(0.42, 1.12 - tension * 0.65);
      }
    }

    syncUI();
  }

  // --- UI SYNC ---
  function syncUI() {
    if (!state) return;

    // Top clock & hour
    var clockStr = formatShiftTime(state.elapsed);
    dom.shiftClock.textContent = clockStr;
    dom.hourLabel.textContent = (state.extreme ? 'JUMAT KLIWON · ' : '') + HOUR_LABELS[getCurrentHourIndex(state.elapsed)];

    // Power & Sanity bars
    var p = Math.round(state.power);
    var s = Math.round(state.sanity);
    dom.powerBar.style.width = p + '%';
    dom.powerVal.textContent = p + '%';
    dom.powerBar.className = 'meter-fill power-fill' + (p <= 20 ? ' crit' : (p <= 42 ? ' low' : ''));

    dom.sanityBar.style.width = s + '%';
    dom.sanityVal.textContent = s + '%';
    dom.sanityBar.className = 'meter-fill sanity-fill' + (s <= 28 ? ' crit' : (s <= 55 ? ' low' : ''));

    // Monitor vs Window vs Power-Off Layers
    var inWindow = state.viewMode === 'window';
    var showPowerOff = !inWindow && !state.monitorOn;
    var showOsd = !inWindow && state.monitorOn;

    dom.poweroffLayer.classList.toggle('hidden', !showPowerOff);
    dom.osdLayer.classList.toggle('hidden', !showOsd);
    dom.windowHud.classList.toggle('hidden', !inWindow);

    if (showPowerOff) {
      dom.poweroffText.textContent = state.blackout ? 'LISTRIK POS BLACKOUT' : 'MONITOR MATI · POS GELAP';
      if (state.gamelan.phase !== 'idle') {
        dom.poweroffSub.textContent = 'Tetap gelap dan diam... suara masih di luar pos.';
      } else {
        dom.poweroffSub.textContent = 'Daya mengisi ulang (' + p + '%)... dengarkan sekitar.';
      }
    }

    // Screen frame gamelan danger glow & Visual Audio-Radar directional edge pulses
    dom.screenFrame.classList.toggle('gamelan-danger', state.gamelan.phase === 'active' && state.monitorOn);

    if (dom.radarEdge && dom.radarPill) {
      var knockWarn = state.windowThreat.active && !state.curtainClosed;
      var gamelanWarn = state.gamelan.phase !== 'idle' && state.monitorOn;

      dom.radarEdge.classList.toggle('knock-left', knockWarn && state.windowThreat.side < 0);
      dom.radarEdge.classList.toggle('knock-right', knockWarn && state.windowThreat.side > 0);
      dom.radarEdge.classList.toggle('gamelan-top', gamelanWarn);

      dom.radarPill.className = 'radar-pill';
      if (knockWarn) {
        if (state.windowThreat.side < 0) {
          dom.radarPill.textContent = '◄ KETUKAN KIRI';
          dom.radarPill.classList.add('pos-left');
        } else {
          dom.radarPill.textContent = 'KETUKAN KANAN ►';
          dom.radarPill.classList.add('pos-right');
        }
      } else if (gamelanWarn) {
        dom.radarPill.textContent = state.gamelan.kind === 'pelog'
          ? '▲ SUARA GAMELAN — MATIKAN MONITOR'
          : '▲ BUNYI KENTONGAN — MATIKAN MONITOR';
        dom.radarPill.classList.add('pos-top');
      } else {
        dom.radarPill.classList.add('hidden');
      }
    }

    // OSD text
    if (showOsd) {
      var cam = CAMERAS[state.currentCam];
      dom.osdCamId.textContent = cam.id;
      dom.osdCamName.textContent = cam.name;
      var fakeSec = pad2(Math.floor(state.animTime * 2.5) % 60);
      dom.osdTime.textContent = '12 FPS · ' + clockStr + ':' + fakeSec;

      var onAnomaly = state.anomaly.active && state.anomaly.cam === state.currentCam;
      var onStalker = state.stalker.active && state.stalker.cam === state.currentCam;

      if (state.resettingTimer > 0) {
        dom.osdSignal.textContent = 'RESETTING...';
        dom.osdSignal.className = 'osd-signal weak';
      } else if (onAnomaly || (state.gamelan.phase === 'active' && state.monitorOn)) {
        dom.osdSignal.textContent = 'SIG █░░░';
        dom.osdSignal.className = 'osd-signal bad';
      } else if (onStalker) {
        dom.osdSignal.textContent = 'SIG ███░';
        dom.osdSignal.className = 'osd-signal weak';
      } else {
        dom.osdSignal.textContent = 'SIG ████';
        dom.osdSignal.className = 'osd-signal';
      }

      // Warning badge & Stare danger meter
      if (state.gamelan.phase === 'active') {
        dom.osdWarning.textContent = '⚠ MATIKAN MONITOR SEKARANG!';
        dom.osdWarning.classList.remove('hidden');
      } else if (state.resettingTimer > 0) {
        dom.osdWarning.textContent = 'MENYETEL ULANG SINYAL...';
        dom.osdWarning.classList.remove('hidden');
      } else if (onAnomaly) {
        dom.osdWarning.textContent = '⚠ ANOMALI VISUAL — RESET SINYAL!';
        dom.osdWarning.classList.remove('hidden');
      } else {
        dom.osdWarning.classList.add('hidden');
      }

      if (onAnomaly && state.resettingTimer <= 0) {
        dom.osdStareWrap.classList.remove('hidden');
        var sLim = state.extreme ? 2.9 : 3.5;
        var pct = Math.min(100, (state.anomaly.stareTimer / sLim) * 100);
        dom.osdStareBar.style.width = pct + '%';
        if (dom.osdStareLbl) {
          dom.osdStareLbl.textContent = state.extreme
            ? '⚠ JANGAN TATAP >2,9 DETIK! TEKAN RESET SINYAL'
            : '⚠ JANGAN TATAP >3,5 DETIK! TEKAN RESET SINYAL';
        }
        dom.osdStareWrap.classList.toggle('danger-crit', pct >= 72);
      } else {
        dom.osdStareWrap.classList.add('hidden');
        dom.osdStareWrap.classList.remove('danger-crit');
      }
    }

    // Window HUD hints
    if (inWindow) {
      if (state.windowThreat.active) {
        if (state.curtainClosed) {
          dom.windowHint.textContent = 'Gorden tertutup. Jangan buka sebelum suara langkah menjauh...';
          dom.windowHint.className = 'window-hint';
        } else {
          var sTxt = state.windowThreat.side < 0 ? 'KIRI' : 'KANAN';
          dom.windowHint.textContent = '⚠ ADA SOSOK DI KACA ' + sTxt + '! TUTUP GORDEN!';
          dom.windowHint.className = 'window-hint danger';
        }
      } else {
        dom.windowHint.textContent = state.curtainClosed
          ? 'Gorden tertutup. Luar pos terasa sepi.'
          : 'Kaca jendela tenang. Hujan rintik di halaman pos.';
        dom.windowHint.className = 'window-hint';
      }
    }

    // Camera buttons & glowing status LED indicators
    for (var i = 0; i < dom.camBtns.length; i++) {
      var btn = dom.camBtns[i];
      var isThreatCam = state.stalker.active && state.stalker.cam === i && state.stalker.stage === 3;
      var isAnomalyCam = state.anomaly.active && state.anomaly.cam === i;
      var isStalkerDistort = state.stalker.active && state.stalker.cam === i && state.stalker.stage < 3;
      var isGamelanDistort = state.gamelan.phase === 'active' && state.monitorOn;

      btn.classList.toggle('active', !inWindow && state.currentCam === i);
      btn.classList.toggle('disabled-view', !state.monitorOn);
      btn.classList.toggle('has-threat', isThreatCam || isGamelanDistort);
      btn.classList.toggle('has-anomaly', !isThreatCam && isAnomalyCam);

      var led = dom.camLeds[i];
      led.className = 'cam-led';
      if (isThreatCam || isGamelanDistort) {
        led.classList.add('threat');
      } else if (isAnomalyCam) {
        led.classList.add('anomaly');
      } else if (isStalkerDistort) {
        led.classList.add('distortion');
      } else if (state.monitorOn) {
        led.classList.add('online');
      }
    }

    // Action buttons state
    dom.btnFlood.disabled = inWindow || !state.monitorOn || state.floodCooldown > 0 || state.power < 10;
    dom.btnFlood.classList.toggle(
      'ready-flash',
      !inWindow && state.monitorOn && state.stalker.active && state.stalker.cam === state.currentCam
    );

    var highlightReset = !inWindow && state.monitorOn && state.anomaly.active && state.anomaly.cam === state.currentCam;
    dom.btnReset.disabled = inWindow || !state.monitorOn || state.resettingTimer > 0 || state.power < 6;
    dom.btnReset.classList.toggle('highlight', highlightReset);

    dom.btnWindow.classList.toggle('active-mode', inWindow);
    dom.btnWindow.classList.toggle('knock-alert', state.windowThreat.active && !state.curtainClosed);
    dom.btnWindowTitle.textContent = inWindow ? 'KEMBALI KE CCTV' : 'JENDELA POS';
    dom.btnWindowSub.textContent = state.windowThreat.active && !state.curtainClosed
      ? '⚠ KETUKAN KACA!'
      : (inWindow ? 'Pantau 6 Kamera' : 'Cek Kaca & Gorden');

    dom.btnPower.classList.toggle('power-is-off', !state.monitorOn);
    dom.btnPower.classList.toggle('gamelan-alert', state.gamelan.phase !== 'idle' && state.monitorOn);
    dom.btnPowerTitle.textContent = state.monitorOn ? 'MATIKAN MONITOR' : 'NYALAKAN MONITOR';
    dom.btnPowerSub.textContent = state.monitorOn
      ? (state.gamelan.phase !== 'idle' ? '⚠ GELAPKAN POS!' : 'Gelapkan & Isi Daya')
      : (state.blackout ? 'Isi Daya Darurat...' : 'Kembali Pantau');

    // Curtain button visibility (shown in Window view)
    dom.btnCurtain.classList.toggle('hidden', !inWindow);
    if (inWindow) {
      dom.btnCurtain.classList.toggle('closed', state.curtainClosed);
      dom.btnCurtain.classList.toggle('urgent', state.windowThreat.active && !state.curtainClosed);
      dom.btnCurtainLbl.textContent = state.curtainClosed ? 'BUKA GORDEN JENDELA' : 'TUTUP GORDEN JENDELA';
      dom.btnCurtainSub.textContent = state.curtainClosed
        ? (state.windowThreat.active ? 'Tahan tertutup sampai suara langkah hilang!' : 'Klik untuk melihat keluar jendela')
        : 'Tarik gorden kain untuk menutup kaca pos';
    }
  }

  // --- 12 FPS PROCEDURAL 2D CANVAS RENDERING ---
  function renderFrame() {
    if (!state) return;
    var ctx = dom.ctx;
    var w = dom.canvas.width;
    var h = dom.canvas.height;
    var t = state.animTime;

    if (state.viewMode === 'window') {
      drawGuardWindow(ctx, w, h, t);
      return;
    }

    if (!state.monitorOn) {
      ctx.fillStyle = '#020403';
      ctx.fillRect(0, 0, w, h);
      return;
    }

    // Dawn progression (last 24 seconds subtly brighten sky!) + distant lightning flash
    var dawn = Math.max(0, (state.elapsed - (TOTAL_SHIFT_SECONDS - 24)) / 24);
    var lFlash = state.currentCam !== 3 ? state.lightningAlpha : state.lightningAlpha * 0.25;

    // Base background (night-vision monochrome green)
    var skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (lFlash > 0.05) {
      skyGrad.addColorStop(0, 'rgba(185, 240, 198, ' + (0.28 + lFlash * 0.55) + ')');
      skyGrad.addColorStop(0.55, '#1d3624');
      skyGrad.addColorStop(1, '#09150c');
    } else if (dawn > 0) {
      skyGrad.addColorStop(0, 'rgb(' + Math.round(10 + dawn * 28) + ',' + Math.round(20 + dawn * 38) + ',' + Math.round(14 + dawn * 34) + ')');
      skyGrad.addColorStop(1, '#070f09');
    } else {
      skyGrad.addColorStop(0, '#09140c');
      skyGrad.addColorStop(0.58, '#122417');
      skyGrad.addColorStop(1, '#060e08');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw selected CCTV location
    switch (state.currentCam) {
      case 0: drawCam01Gate(ctx, w, h, t, lFlash); break;
      case 1: drawCam02Banana(ctx, w, h, t, lFlash); break;
      case 2: drawCam03Well(ctx, w, h, t, lFlash); break;
      case 3: drawCam04Corridor(ctx, w, h, t, lFlash); break;
      case 4: drawCam05Chair(ctx, w, h, t, lFlash); break;
      case 5: drawCam06Behind(ctx, w, h, t, lFlash); break;
    }

    // Draw Sosok Putih if present on this camera
    if (state.stalker.active && state.stalker.cam === state.currentCam) {
      drawStalker(ctx, w, h, t, state.stalker.kind, state.stalker.stage, state.currentCam);
    }

    // Subtle lightning wash across outdoor camera lens
    if (lFlash > 0.05) {
      ctx.fillStyle = 'rgba(215, 255, 224, ' + (lFlash * 0.24) + ')';
      ctx.fillRect(0, 0, w, h);
    }

    // Draw Floodlight illumination cone if active
    if (state.floodFlashTimer > 0) {
      var fa = Math.min(1, state.floodFlashTimer / 0.42);
      var rad = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.5, w * 0.65);
      rad.addColorStop(0, 'rgba(235, 255, 240, ' + (0.85 * fa) + ')');
      rad.addColorStop(1, 'rgba(180, 240, 195, ' + (0.28 * fa) + ')');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    }

    // Dark-adaptation glare & post-flash night blindness from Floodlight
    if (darkAdapt) {
      darkAdapt.draw(ctx, w, h, 'rgba(225, 255, 232, ' + (darkAdapt.getFlash() * 0.85).toFixed(3) + ')');
    }

    // Light drizzle rain streaks (outdoor cams)
    if (state.currentCam !== 3) {
      ctx.strokeStyle = 'rgba(185, 238, 196, ' + (0.16 + lFlash * 0.22) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var r = 0; r < 22; r++) {
        var rx = ((r * 47 + Math.floor(t * 95)) % (w + 20)) - 10;
        var ry = ((r * 31 + Math.floor(t * 210)) % h);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 3, ry + 11);
      }
      ctx.stroke();
    }

    // Analog VHS noise, distortion & glitch overlays
    var noisePower = 0.14;
    var onAnomaly = state.anomaly.active && state.anomaly.cam === state.currentCam;
    if (onAnomaly) {
      noisePower += 0.22 + (state.anomaly.stareTimer / 3.5) * 0.42;
      drawAnomalyDistortion(ctx, w, h, t, state.anomaly.stareTimer);
    }
    if (state.gamelan.phase === 'active') {
      noisePower = 0.72;
      drawGamelanInterference(ctx, w, h, t);
    }

    drawAnalogNoise(ctx, w, h, t, noisePower);

    // Crisp 0.18s animated white-noise snow burst on camera switch or signal reset!
    if (state.switchStaticTimer > 0 || state.resettingTimer > 0) {
      var snowStrength = state.resettingTimer > 0 ? 0.78 : Math.min(1, state.switchStaticTimer / 0.18);
      drawSwitchSnow(ctx, w, h, t, snowStrength);
    }

    // Analog PS1/CCTV post-processing: Bayer 4x4 dithering + VHS tracking tear + film grain + chiaroscuro vignette
    if (FX) {
      FX.drawPostFX(ctx, w, h, t, state.tension || 0, 'cctv');
    }
  }

  // --- 6 PROCEDURAL CCTV SCENES (UPGRADED LOOP 1 + LOOP 2 ANOMALIES) ---
  function drawCam01Gate(ctx, w, h, t, lFlash) {
    var gateAnomaly = state.anomaly.active && state.anomaly.cam === 0 && state.anomaly.kind === 'gate_open';

    // Distant dark treeline & colonial house silhouette
    ctx.fillStyle = lFlash > 0.2 ? '#16291b' : '#0b160e';
    ctx.beginPath();
    ctx.arc(24, 96, 36, 0, Math.PI * 2);
    ctx.arc(298, 92, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f1e13';
    ctx.fillRect(28, 66, 98, 58);
    if (FX) FX.applyGrunge(ctx, 28, 66, 98, 58, 'plaster', 0.38, 101);
    ctx.beginPath();
    ctx.moveTo(18, 68); ctx.lineTo(77, 36); ctx.lineTo(136, 68); ctx.fill();
    // Dark colonial windows
    ctx.fillStyle = '#050b06';
    ctx.fillRect(42, 78, 16, 22);
    ctx.fillRect(96, 78, 16, 22);
    ctx.fillRect(70, 50, 14, 10);

    // Wet asphalt road & reflections
    ctx.fillStyle = '#122216';
    ctx.beginPath();
    ctx.moveTo(0, 140); ctx.lineTo(w, 134); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    if (FX) FX.applyGrunge(ctx, 0, 134, w, h - 134, 'rust', 0.24, 104);

    // Flickering streetlamp on right
    var flicker = (Math.sin(t * 23) + Math.sin(t * 7.3)) > -1.42 ? 1 : 0.28;
    ctx.fillStyle = '#070e09';
    ctx.fillRect(252, 32, 6, 120);
    ctx.fillRect(222, 32, 36, 4);
    ctx.fillStyle = 'rgba(220, 255, 225, ' + (0.75 * flicker) + ')';
    ctx.fillRect(222, 36, 10, 4);

    // Lamp light cone
    var cone = ctx.createRadialGradient(228, 42, 3, 228, 128, 118);
    cone.addColorStop(0, 'rgba(205, 255, 210, ' + (0.5 * flicker) + ')');
    cone.addColorStop(1, 'rgba(130, 200, 145, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(220, 38); ctx.lineTo(138, 198); ctx.lineTo(316, 198); ctx.lineTo(234, 38);
    ctx.fill();

    // Wet road puddle specular reflection
    ctx.fillStyle = 'rgba(175, 238, 188, ' + (0.12 * flicker + lFlash * 0.24) + ')';
    ctx.beginPath();
    ctx.ellipse(215, 178, 38, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Colonial iron fence & mossy stone pillars
    ctx.fillStyle = '#1e3525';
    ctx.fillRect(66, 70, 24, 88);
    ctx.fillRect(214, 70, 24, 88);
    if (FX) {
      FX.applyGrunge(ctx, 66, 70, 24, 88, 'plaster', 0.44, 102);
      FX.applyGrunge(ctx, 214, 70, 24, 88, 'plaster', 0.44, 103);
    }
    ctx.fillStyle = '#2d4b36';
    ctx.fillRect(62, 64, 32, 8);
    ctx.fillRect(210, 64, 32, 8);
    ctx.fillStyle = '#3f684b';
    ctx.fillRect(73, 55, 10, 9);
    ctx.fillRect(221, 55, 10, 9);

    // Weathered complex plaque on left pillar
    ctx.fillStyle = '#101d14';
    ctx.fillRect(69, 86, 18, 10);
    ctx.fillStyle = '#6da178';
    ctx.fillRect(72, 89, 12, 2);
    ctx.fillRect(72, 92, 9, 2);

    // Outer fence bars (always fixed left & right of pillars)
    ctx.strokeStyle = '#070f09';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var ox = 12; ox < w; ox += 11) {
      if (ox >= 64 && ox <= 240) continue;
      ctx.moveTo(ox, 78);
      ctx.lineTo(ox, 156);
    }
    ctx.moveTo(0, 94); ctx.lineTo(66, 94);
    ctx.moveTo(0, 146); ctx.lineTo(66, 146);
    ctx.moveTo(238, 94); ctx.lineTo(w, 94);
    ctx.moveTo(238, 146); ctx.lineTo(w, 146);
    ctx.stroke();

    if (gateAnomaly) {
      // ANOMALY: Gerbang Terbuka Sendiri — center iron leaves swung half-open + thick fog & dark shadows pouring in!
      var openAmt = Math.min(1, 0.45 + Math.sin(t * 1.4) * 0.12 + state.anomaly.age * 0.08);
      var leafW = Math.max(16, 48 * (1 - openAmt * 0.52));

      // Pitch-black gap & swirling shadow tendrils pouring through open gate
      ctx.fillStyle = 'rgba(3, 8, 5, 0.85)';
      ctx.fillRect(90 + leafW - 4, 80, (214 - leafW) - (90 + leafW) + 8, 78);

      // Thick eerie fog pouring inward
      ctx.fillStyle = 'rgba(185, 240, 198, 0.24)';
      ctx.beginPath();
      ctx.ellipse(152 + Math.sin(t * 2.2) * 8, 152, 54, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(152 - Math.cos(t * 1.7) * 10, 168, 74, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Creeping shadow silhouettes drifting through open center
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, 152 + Math.sin(t * 2.1) * 5, 126, 0.72, 'shadow_tall', t, 0.85, {
          fps: 6, eyeColor: '#d9ffe0', jitter: 0.9
        });
      } else {
        ctx.fillStyle = 'rgba(4, 10, 6, 0.78)';
        ctx.beginPath();
        ctx.ellipse(152 + Math.sin(t * 2.8) * 6, 128, 14, 28, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Swung-inward left & right gate leaves (perspective slant)
      ctx.strokeStyle = '#08120a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      // Left open leaf
      ctx.moveTo(90, 94); ctx.lineTo(90 + leafW, 102);
      ctx.moveTo(90, 146); ctx.lineTo(90 + leafW, 164);
      for (var lx = 10; lx <= leafW; lx += 9) {
        var frac = lx / leafW;
        ctx.moveTo(90 + lx, 78 + frac * 10);
        ctx.lineTo(90 + lx, 156 + frac * 16);
      }
      // Right open leaf
      ctx.moveTo(214, 94); ctx.lineTo(214 - leafW, 102);
      ctx.moveTo(214, 146); ctx.lineTo(214 - leafW, 164);
      for (var rx2 = 10; rx2 <= leafW; rx2 += 9) {
        var fracR = rx2 / leafW;
        ctx.moveTo(214 - rx2, 78 + fracR * 10);
        ctx.lineTo(214 - rx2, 156 + fracR * 16);
      }
      ctx.stroke();
    } else {
      // Closed locked center double gate
      ctx.strokeStyle = '#070f09';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var cx = 98; cx < 212; cx += 11) {
        ctx.moveTo(cx, 78);
        ctx.lineTo(cx, 156);
      }
      ctx.moveTo(90, 94); ctx.lineTo(214, 94);
      ctx.moveTo(90, 146); ctx.lineTo(214, 146);
      ctx.stroke();

      // Spear tips on center gate
      ctx.fillStyle = '#09120b';
      for (var sx = 98; sx < 212; sx += 11) {
        ctx.beginPath();
        ctx.moveTo(sx, 73); ctx.lineTo(sx - 2.5, 79); ctx.lineTo(sx + 2.5, 79); ctx.closePath();
        ctx.fill();
      }
    }

    // Outer spear tips
    ctx.fillStyle = '#09120b';
    for (var osx = 12; osx < w; osx += 11) {
      if (osx >= 64 && osx <= 240) continue;
      ctx.beginPath();
      ctx.moveTo(osx, 73); ctx.lineTo(osx - 2.5, 79); ctx.lineTo(osx + 2.5, 79); ctx.closePath();
      ctx.fill();
    }

    // Two drifting low mist layers
    var m1 = Math.sin(t * 0.55) * 18;
    var m2 = Math.cos(t * 0.38) * 24;
    ctx.fillStyle = 'rgba(155, 220, 170, 0.09)';
    ctx.beginPath();
    ctx.ellipse(110 + m1, 156, 125, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(230 + m2, 168, 115, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCam02Banana(ctx, w, h, t, lFlash) {
    // Distant ghostly moonlight haze & far foliage
    ctx.fillStyle = 'rgba(165, 230, 180, ' + (0.09 + lFlash * 0.2) + ')';
    ctx.beginPath();
    ctx.arc(212, 34, 24, 0, Math.PI * 2);
    ctx.fill();

    // Crumbling concrete yard wall in background
    ctx.fillStyle = '#132518';
    ctx.fillRect(0, 110, w, 46);
    if (FX) FX.applyGrunge(ctx, 0, 110, w, 46, 'plaster', 0.46, 201);
    ctx.fillStyle = '#0c180f';
    ctx.fillRect(72, 110, 16, 12);
    ctx.fillRect(198, 110, 22, 9);
    ctx.fillStyle = '#09130c';
    ctx.fillRect(0, 150, w, 66);

    // Back mist band
    var mistX = Math.sin(t * 0.52) * 24;
    ctx.fillStyle = 'rgba(165, 225, 175, 0.11)';
    ctx.beginPath();
    ctx.ellipse(156 + mistX, 150, 145, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Procedural swaying banana trees (Pohon Pisang!) with layered depth & torn drooping fronds
    var trees = [
      { x: 36, baseY: 192, h: 120, phase: 0.2, dark: false },
      { x: 96, baseY: 168, h: 92, phase: 1.5, dark: true },
      { x: 242, baseY: 190, h: 122, phase: 2.6, dark: false },
      { x: 294, baseY: 172, h: 94, phase: 0.9, dark: true }
    ];

    for (var i = 0; i < trees.length; i++) {
      var tr = trees[i];
      var wind = Math.sin(t * 1.55 + tr.phase) * 6 + Math.sin(t * 3.1 + tr.phase) * 1.8;
      var topX = tr.x + wind;
      var topY = tr.baseY - tr.h;

      // Trunk with slight sheath highlight
      ctx.strokeStyle = tr.dark ? '#142619' : '#1f3826';
      ctx.lineWidth = tr.dark ? 7 : 10;
      ctx.beginPath();
      ctx.moveTo(tr.x, tr.baseY);
      ctx.quadraticCurveTo(tr.x + wind * 0.42, tr.baseY - tr.h * 0.52, topX, topY);
      ctx.stroke();

      // Broad drooping torn banana leaves with pale midribs
      var angles = [-2.65, -2.05, -1.25, -0.5, 0.18];
      for (var a = 0; a < angles.length; a++) {
        var leafSway = Math.sin(t * 2.1 + tr.phase + a) * 0.06;
        var ang = angles[a] + wind * 0.014 + leafSway;
        var len = (tr.dark ? 38 : 50) + (a % 2) * 14;
        var mx = topX + Math.cos(ang) * len * 0.55;
        var my = topY + Math.sin(ang) * len * 0.42 - 7;
        var ex = topX + Math.cos(ang) * len;
        var ey = topY + Math.sin(ang) * len + 20;

        // Broad leaf blade
        ctx.strokeStyle = tr.dark ? '#213b28' : '#31543a';
        ctx.lineWidth = tr.dark ? 6 : 8;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();

        // Pale central midrib vein
        ctx.strokeStyle = tr.dark ? '#385d41' : '#588a64';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();
      }
    }

    // Foreground drifting fog layer
    ctx.fillStyle = 'rgba(155, 220, 170, 0.09)';
    ctx.beginPath();
    ctx.ellipse(160 - mistX * 0.8, 184, 155, 19, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCam03Well(ctx, w, h, t, lFlash) {
    var isFaceAnomaly = state.anomaly.active && state.anomaly.cam === 2 && state.anomaly.kind === 'well';
    var isBucketAnomaly = state.anomaly.active && state.anomaly.cam === 2 && state.anomaly.kind === 'well_bucket';

    // Courtyard cracked wet pavement
    ctx.fillStyle = '#122217';
    ctx.fillRect(0, 128, w, 88);
    ctx.strokeStyle = '#08110b';
    ctx.lineWidth = 1;
    for (var y = 138; y < h; y += 16) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (var vx = 24; vx < w; vx += 46) {
      ctx.beginPath(); ctx.moveTo(vx, 128); ctx.lineTo(vx - 12, h); ctx.stroke();
    }

    // Back mossy wall & creeping dark vines
    ctx.fillStyle = '#0d1a11';
    ctx.fillRect(0, 30, w, 98);
    if (FX) FX.applyGrunge(ctx, 0, 30, w, 98, 'plaster', 0.42, 301);
    ctx.strokeStyle = '#1d3423';
    ctx.lineWidth = 2;
    for (var v = 18; v < 90; v += 24) {
      ctx.beginPath();
      ctx.moveTo(v, 30);
      ctx.quadraticCurveTo(v + 8, 65, v - 4, 102);
      ctx.stroke();
    }

    // Well wooden A-frame roof posts & shingled shelter
    ctx.fillStyle = '#1b2f20';
    ctx.fillRect(100, 56, 8, 98);
    ctx.fillRect(212, 56, 8, 98);
    if (FX) {
      FX.applyGrunge(ctx, 100, 56, 8, 98, 'wood', 0.42, 303);
      FX.applyGrunge(ctx, 212, 56, 8, 98, 'wood', 0.42, 304);
    }
    ctx.beginPath();
    ctx.moveTo(78, 64); ctx.lineTo(160, 22); ctx.lineTo(242, 64); ctx.closePath();
    ctx.fillStyle = '#192d1f';
    ctx.fill();
    ctx.strokeStyle = '#2c4a35';
    ctx.lineWidth = 1;
    for (var ry = 34; ry <= 58; ry += 8) {
      var span = (ry - 22) * 1.9;
      ctx.beginPath(); ctx.moveTo(160 - span, ry); ctx.lineTo(160 + span, ry); ctx.stroke();
    }

    // Crossbar & pulley wheel (spins visibly on its own during well_bucket anomaly!)
    ctx.strokeStyle = '#33543c';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(104, 74); ctx.lineTo(216, 74); ctx.stroke();
    ctx.save();
    ctx.translate(160, 74);
    if (isBucketAnomaly) ctx.rotate(t * 5.2);
    ctx.fillStyle = '#253f2c';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6da37a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Pulley spokes so spinning is clearly visible
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.lineTo(6, 0);
    ctx.moveTo(0, -6); ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.restore();

    // Frayed hanging well rope & wooden bucket
    var ropeSway = isFaceAnomaly
      ? Math.sin(t * 17) * 6
      : (isBucketAnomaly ? Math.sin(t * 6.5) * 4 : Math.sin(t * 1.15) * 2.5);
    var liftCycle = isBucketAnomaly ? ((Math.sin(t * 1.35) + 1) * 0.5) : 0;
    var ropeEndY = isFaceAnomaly ? 124 : (isBucketAnomaly ? (116 - liftCycle * 26) : 112);

    ctx.strokeStyle = '#9ac8a2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(160, 78);
    ctx.quadraticCurveTo(160 + ropeSway * 0.45, (78 + ropeEndY) * 0.5, 160 + ropeSway, ropeEndY);
    ctx.stroke();

    if (isBucketAnomaly) {
      // ANOMALY: Heavy wet wooden bucket rising on its own & dripping water back into well!
      var bxC = 160 + ropeSway;
      ctx.fillStyle = '#3c6146';
      ctx.beginPath();
      ctx.moveTo(bxC - 10, ropeEndY);
      ctx.lineTo(bxC + 10, ropeEndY);
      ctx.lineTo(bxC + 8, ropeEndY + 15);
      ctx.lineTo(bxC - 8, ropeEndY + 15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8ec499';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Dripping water streaks falling back into well
      ctx.fillStyle = 'rgba(185, 240, 200, 0.6)';
      for (var wd = 0; wd < 4; wd++) {
        var dropY = ropeEndY + 16 + ((t * 58 + wd * 11) % Math.max(8, 126 - ropeEndY));
        ctx.fillRect(bxC - 6 + wd * 4, dropY, 1.5, 4);
      }
    } else if (!isFaceAnomaly) {
      ctx.fillStyle = '#314f39';
      ctx.fillRect(152 + ropeSway, ropeEndY, 16, 12);
    }

    // Old stone/brick well cylinder with staggered brick masonry texture!
    ctx.fillStyle = '#213828';
    ctx.fillRect(112, 126, 96, 60);
    if (FX) FX.applyGrunge(ctx, 112, 126, 96, 60, 'plaster', 0.48, 302);
    ctx.strokeStyle = '#0d1a11';
    ctx.lineWidth = 1;
    for (var by = 136; by < 186; by += 10) {
      ctx.beginPath(); ctx.moveTo(112, by); ctx.lineTo(208, by); ctx.stroke();
      var offset = ((by / 10) % 2) * 10;
      for (var bx = 122 + offset; bx < 204; bx += 20) {
        ctx.beginPath(); ctx.moveTo(bx, by - 10); ctx.lineTo(bx, by); ctx.stroke();
      }
    }

    // Deep pitch-black well opening & stone coping rim
    ctx.fillStyle = '#030604';
    ctx.beginPath();
    ctx.ellipse(160, 126, 48, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#487253';
    ctx.lineWidth = 4;
    ctx.stroke();

    // ANOMALY: Chiaroscuro peering face slowly rising from Sumur Tua (6 FPS uncanny stutter)
    if (isFaceAnomaly) {
      var emerge = Math.min(1, state.anomaly.age * 0.35);
      var rise = (1 - emerge) * 16 + Math.sin(t * 3.4) * 2;
      if (FX) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(104, 62, 112, 74);
        ctx.clip();
        FX.drawChiaroscuroGhost(ctx, 160, 118 + rise, 0.82, 'peeker_face', t, Math.min(1, 0.5 + emerge * 0.5), {
          fps: 6,
          hands: true,
          scream: state.anomaly.stareTimer > 1.8,
          eyeColor: '#e2ffe8',
          jitter: 1.05
        });
        ctx.restore();
      } else {
        ctx.fillStyle = '#060c07';
        ctx.beginPath();
        ctx.ellipse(160, 114 + rise, 18, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dbf2de';
        ctx.beginPath();
        ctx.ellipse(160, 117 + rise, 13, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Low mist hugging well base
    ctx.fillStyle = 'rgba(155, 220, 170, ' + (0.09 + lFlash * 0.12) + ')';
    ctx.beginPath();
    ctx.ellipse(160 + Math.sin(t * 0.7) * 14, 188, 112, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCam04Corridor(ctx, w, h, t) {
    var isAnomaly = state.anomaly.active && state.anomaly.cam === 3;
    var vx = w * 0.5;
    var vy = h * 0.44;

    // Walls
    ctx.fillStyle = '#112015';
    ctx.fillRect(0, 0, w, h);
    if (FX) FX.applyGrunge(ctx, 0, 0, w, h, 'plaster', 0.36, 401);

    // Dark abyss at end of hall
    ctx.fillStyle = '#030704';
    ctx.fillRect(vx - 44, vy - 44, 88, 98);

    // Perspective lines (ceiling beams & floor)
    ctx.strokeStyle = '#294430';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(vx - 44, vy - 44);
    ctx.moveTo(w, 0); ctx.lineTo(vx + 44, vy - 44);
    ctx.moveTo(0, h); ctx.lineTo(vx - 44, vy + 54);
    ctx.moveTo(w, h); ctx.lineTo(vx + 44, vy + 54);
    ctx.stroke();

    // Ceiling timber beams receding
    ctx.strokeStyle = '#1c3121';
    ctx.lineWidth = 3;
    for (var b = 1; b <= 3; b++) {
      var bf = b / 4;
      var by = (vy - 44) * bf;
      var bxL = (vx - 44) * bf;
      var bxR = w - (w - (vx + 44)) * bf;
      ctx.beginPath(); ctx.moveTo(bxL, by); ctx.lineTo(bxR, by); ctx.stroke();
    }

    // Receding colonial floor tiles + vertical perspective guides
    ctx.strokeStyle = '#1e3525';
    ctx.lineWidth = 1;
    for (var i = 1; i <= 6; i++) {
      var yy = vy + 54 + Math.pow(i / 6, 1.55) * (h - (vy + 54));
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
    }
    for (var fx = -2; fx <= 2; fx++) {
      ctx.beginPath();
      ctx.moveTo(vx + fx * 18, vy + 54);
      ctx.lineTo(vx + fx * 78, h);
      ctx.stroke();
    }

    // Side doors (left ajar, right closed)
    ctx.fillStyle = '#050b07';
    ctx.beginPath();
    ctx.moveTo(32, 40); ctx.lineTo(82, 64); ctx.lineTo(82, 174); ctx.lineTo(32, 200); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#375b40';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0d1910';
    ctx.beginPath();
    ctx.moveTo(288, 40); ctx.lineTo(238, 64); ctx.lineTo(238, 174); ctx.lineTo(288, 200); ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (FX) FX.applyGrunge(ctx, 238, 40, 50, 160, 'wood', 0.34, 402);

    // Swinging flickering porch bulb
    var bulbSway = Math.sin(t * 1.4) * 5;
    var bulbOn = (Math.sin(t * 19) + Math.cos(t * 6.7)) > -1.25;
    ctx.strokeStyle = '#537d5c';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(vx, 0); ctx.lineTo(vx + bulbSway, 35); ctx.stroke();
    ctx.fillStyle = bulbOn ? '#e8ffec' : '#2c4632';
    ctx.beginPath(); ctx.arc(vx + bulbSway, 38, 3.5, 0, Math.PI * 2); ctx.fill();

    if (bulbOn) {
      var glow = ctx.createRadialGradient(vx + bulbSway, 38, 2, vx + bulbSway, 66, 95);
      glow.addColorStop(0, 'rgba(220, 255, 225, 0.58)');
      glow.addColorStop(1, 'rgba(110, 180, 125, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(vx - 100, 0, 200, 170);
    }

    // ANOMALY: Chiaroscuro tall doorway silhouette leaning out of left doorway (6 FPS uncanny stutter)
    if (isAnomaly) {
      var peek = Math.sin(t * 3.8) * 3.2;
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, 84 + peek, 128, 0.95, 'shadow_tall', t, 0.94, {
          fps: 6,
          tilt: 0.14,
          scream: state.anomaly.stareTimer > 1.6,
          eyeColor: '#e2ffe8',
          jitter: 1.1
        });
      } else {
        ctx.fillStyle = '#dff5e2';
        ctx.beginPath();
        ctx.ellipse(88 + peek, 94, 13, 22, 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawCam05Chair(ctx, w, h, t, lFlash) {
    var isAnomaly = state.anomaly.active && state.anomaly.cam === 4;

    // Veranda wall & tiled floor
    ctx.fillStyle = '#112015';
    ctx.fillRect(0, 0, w, 134);
    if (FX) FX.applyGrunge(ctx, 0, 0, w, 134, 'plaster', 0.38, 501);
    ctx.fillStyle = '#16291b';
    ctx.fillRect(0, 134, w, 82);
    if (FX) FX.applyGrunge(ctx, 0, 134, w, 82, 'wood', 0.32, 502);

    // Porch floor tile grid
    ctx.strokeStyle = '#0c1810';
    ctx.lineWidth = 1;
    for (var ty = 148; ty < h; ty += 16) {
      ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(w, ty); ctx.stroke();
    }

    // Colonial shuttered porch window on back wall
    ctx.fillStyle = lFlash > 0.25 ? '#2c4b34' : '#050b07';
    ctx.fillRect(26, 34, 68, 76);
    ctx.strokeStyle = '#2f4f38';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 34, 68, 76);
    ctx.beginPath();
    ctx.moveTo(60, 34); ctx.lineTo(60, 110);
    ctx.moveTo(26, 72); ctx.lineTo(94, 72);
    ctx.stroke();

    // Hanging empty birdcage silhouette on porch eaves
    var cageSway = Math.sin(t * 1.1) * 2.5;
    ctx.strokeStyle = '#294530';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(270, 0); ctx.lineTo(270 + cageSway, 24); ctx.stroke();
    ctx.beginPath(); ctx.arc(270 + cageSway, 42, 16, Math.PI, 0); ctx.stroke();
    ctx.strokeRect(254 + cageSway, 42, 32, 22);

    // Porch balustrade right side
    ctx.fillStyle = '#243d2b';
    ctx.fillRect(220, 94, 100, 7);
    for (var rx = 228; rx < w; rx += 15) {
      ctx.fillRect(rx, 101, 5, 42);
    }

    // PROCEDURAL JAVANESE ROCKING CHAIR (KURSI GOYANG)
    var rockAngle = isAnomaly ? Math.sin(t * 5.0) * 0.26 : Math.sin(t * 0.6) * 0.015;
    ctx.save();
    ctx.translate(168, 166);
    ctx.rotate(rockAngle);

    ctx.strokeStyle = '#8ec298';
    ctx.lineWidth = 4;

    // Curved bottom rocker runners
    ctx.beginPath();
    ctx.arc(0, -10, 44, 0.34 * Math.PI, 0.69 * Math.PI);
    ctx.stroke();

    // Chair legs, woven seat, slatted backrest, curved armrests
    ctx.beginPath();
    ctx.moveTo(-22, 26); ctx.lineTo(-18, -6);
    ctx.moveTo(22, 26); ctx.lineTo(18, -6);
    ctx.moveTo(-25, -6); ctx.lineTo(25, -6);
    ctx.moveTo(-23, -6); ctx.lineTo(-29, -58);
    ctx.moveTo(-13, -6); ctx.lineTo(-19, -56);
    ctx.moveTo(-26, -26); ctx.lineTo(18, -24);
    ctx.stroke();

    // Backrest horizontal slats
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -50); ctx.lineTo(-18, -48);
    ctx.moveTo(-26, -38); ctx.lineTo(-16, -36);
    ctx.stroke();

    // ANOMALY: Chiaroscuro shadowed sitter rocking vigorously in Kursi Goyang (6 FPS uncanny stutter)
    if (isAnomaly) {
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, -4, -36, 0.64, 'shadow_tall', t, 0.92, {
          fps: 6,
          scream: state.anomaly.stareTimer > 1.8,
          eyeColor: '#f0fff3',
          jitter: 0.75
        });
      } else {
        ctx.fillStyle = 'rgba(7, 14, 9, 0.9)';
        ctx.beginPath();
        ctx.ellipse(-6, -34, 16, 25, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-4, -63, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawCam06Behind(ctx, w, h, t, lFlash) {
    // Claustrophobic dark alley right behind Pos Ronda
    // Left corrugated zinc fence with seam ribs
    ctx.fillStyle = '#142619';
    ctx.beginPath();
    ctx.moveTo(0, 10); ctx.lineTo(118, 66); ctx.lineTo(118, 162); ctx.lineTo(0, h); ctx.closePath();
    ctx.fill();
    if (FX) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 10); ctx.lineTo(118, 66); ctx.lineTo(118, 162); ctx.lineTo(0, h); ctx.closePath();
      ctx.clip();
      FX.applyGrunge(ctx, 0, 10, 118, h - 10, 'rust', 0.48, 601);
      ctx.restore();
    }
    ctx.strokeStyle = '#0a140d';
    ctx.lineWidth = 2;
    for (var x = 12; x < 116; x += 12) {
      ctx.beginPath(); ctx.moveTo(x, 16 + x * 0.43); ctx.lineTo(x, h - x * 0.45); ctx.stroke();
    }

    // Right guard post outer wall + roof eaves & rain gutter
    ctx.fillStyle = '#1b3121';
    ctx.beginPath();
    ctx.moveTo(w, 8); ctx.lineTo(208, 64); ctx.lineTo(208, 162); ctx.lineTo(w, h); ctx.closePath();
    ctx.fill();
    if (FX) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w, 8); ctx.lineTo(208, 64); ctx.lineTo(208, 162); ctx.lineTo(w, h); ctx.closePath();
      ctx.clip();
      FX.applyGrunge(ctx, 208, 8, w - 208, h - 8, 'plaster', 0.42, 602);
      ctx.restore();
    }
    ctx.strokeStyle = '#33573d';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w, 12); ctx.lineTo(204, 65); ctx.stroke();

    // Overhead wire / clothesline silhouette across narrow alley
    ctx.strokeStyle = '#070e09';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(112, 74); ctx.quadraticCurveTo(160, 84, 212, 72); ctx.stroke();

    // Dark center abyss path
    ctx.fillStyle = '#060d08';
    ctx.fillRect(118, 64, 90, 98);

    // Muddy ground & moonlight/lightning puddle
    ctx.fillStyle = '#101f14';
    ctx.beginPath();
    ctx.moveTo(0, h); ctx.lineTo(118, 162); ctx.lineTo(208, 162); ctx.lineTo(w, h); ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(165, 232, 180, ' + (0.14 + lFlash * 0.35) + ')';
    ctx.beginPath();
    ctx.ellipse(162, 186, 40, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Alley ground mist
    ctx.fillStyle = 'rgba(150, 215, 165, 0.08)';
    ctx.beginPath();
    ctx.ellipse(160 + Math.sin(t * 0.8) * 10, 166, 62, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- SOSOK PUTIH (CHIAROSCURO POCONG / KUNTILANAK WITH 6 FPS UNCANNY STUTTER) ---
  function drawStalker(ctx, w, h, t, kind, stage, camIdx) {
    var x = w * 0.5;
    var y = h * 0.72;
    var scale = 0.72;

    if (camIdx === 1) { x = 178; y = 168; scale = 0.76; }      // CAM 02 Pohon Pisang
    else if (camIdx === 0) { x = 152; y = 160; scale = 0.88; } // CAM 01 Gerbang
    else if (camIdx === 3) { x = 162; y = 162; scale = 0.94; } // CAM 04 Lorong
    else if (camIdx === 5) { x = 160; y = 192; scale = 1.44; } // CAM 06 Belakang Pos (CLOSE!)

    // Eerie micro-twitch & Pocong subtle hop or Kuntilanak ghostly hover (6 FPS stuttered)
    var ut = FX ? FX.uncannyTime(t, 6) : t;
    var jitterX = Math.sin(ut * 29) > 0.86 ? (Math.sin(ut * 97) * 2.5) : 0;
    var motionY = 0;
    if (kind === 'pocong') {
      var hopCycle = ut % 2.4;
      motionY = hopCycle < 0.35 ? -Math.sin((hopCycle / 0.35) * Math.PI) * 8 : 0;
    } else {
      motionY = Math.sin(ut * 2.2) * 3.5 - 3;
    }

    // Ground contact shadow
    ctx.save();
    ctx.translate(x + jitterX, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(2, 6, 3, 0.62)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 17, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (FX) {
      var isClose = camIdx === 5;
      var ghostKind = kind === 'pocong' ? 'pocong' : 'kuntilanak';
      var ghostScale = scale * (kind === 'pocong' ? 0.74 : 0.76);
      var offsetY = (kind === 'pocong' ? 58 : 64) * ghostScale;
      FX.drawChiaroscuroGhost(ctx, x + jitterX, y + motionY - offsetY, ghostScale, ghostKind, t, 0.96, {
        fps: 6,
        scream: isClose,
        eyeColor: '#dcffe4',
        jitter: isClose ? 1.55 : 0.85
      });
      return;
    }

    // Minimal fallback if HorrorFX is absent
    ctx.save();
    ctx.translate(x + jitterX, y + motionY);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(220, 246, 224, 0.88)';
    ctx.fillRect(-12, -84, 24, 84);
    ctx.restore();
  }

  // --- GUARD POST WINDOW VIEW (UPGRADED LOOP 1) ---
  function drawGuardWindow(ctx, w, h, t) {
    var wt = state.windowThreat;
    var lFlash = state.lightningAlpha;
    var shakeX = state.knockShakeTimer > 0 ? (Math.random() * 6 - 3) : 0;
    var shakeY = state.knockShakeTimer > 0 ? (Math.random() * 4 - 2) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Night outside the window (flashes cold blue-white during distant lightning!)
    if (lFlash > 0.08) {
      ctx.fillStyle = 'rgb(' + Math.round(35 + lFlash * 95) + ',' + Math.round(54 + lFlash * 110) + ',' + Math.round(58 + lFlash * 105) + ')';
    } else {
      ctx.fillStyle = '#040809';
    }
    ctx.fillRect(0, 0, w, h);

    // Faint pale moonlight glow behind trees
    var moonGrad = ctx.createRadialGradient(w * 0.52, 48, 8, w * 0.52, 76, 145);
    moonGrad.addColorStop(0, 'rgba(155, 195, 185, ' + (0.14 + lFlash * 0.25) + ')');
    moonGrad.addColorStop(1, 'rgba(10, 20, 18, 0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(22, 16, w - 44, h - 32);

    // Swaying night trees outside window
    var tSway = Math.sin(t * 1.3) * 4;
    ctx.fillStyle = lFlash > 0.2 ? '#12201d' : '#081110';
    ctx.beginPath();
    ctx.arc(70 + tSway, 134, 52, 0, Math.PI * 2);
    ctx.arc(252 - tSway * 0.7, 122, 58, 0, Math.PI * 2);
    ctx.fill();

    // Persistent wet handprint smudged on window glass!
    if (state.windowHandprintAlpha > 0.02) {
      var hpx = state.windowHandprintSide < 0 ? 114 : 206;
      var hpy = 114;
      var ha = state.windowHandprintAlpha * (0.36 + lFlash * 0.45);
      ctx.fillStyle = 'rgba(198, 224, 212, ' + ha + ')';
      ctx.beginPath();
      ctx.ellipse(hpx, hpy, 10, 13, state.windowHandprintSide * 0.14, 0, Math.PI * 2);
      ctx.fill();
      for (var pf = -2; pf <= 2; pf++) {
        var fLen = pf === 0 ? 17 : (Math.abs(pf) === 2 ? 12 : 15);
        ctx.fillRect(hpx + pf * 4.5 - 1.3, hpy - 10 - fLen, 2.8, fLen);
      }
    }

    // Peripheral silent edge apparition outside glass ("Did I just see that?!")
    if (peripheralFX && !state.curtainClosed && !wt.active) {
      peripheralFX.draw(ctx, w, h, t);
    }

    // If KETUKAN KACA threat is active, draw Chiaroscuro pressed face (6 FPS uncanny stutter)!
    if (wt.active) {
      var px = wt.side < 0 ? 96 : 224;
      var py = 104 + Math.sin(t * 3.4) * 3;
      var knockPulse = state.knockShakeTimer > 0 ? 0.96 : 0.82;
      var alpha = state.curtainClosed ? 0.22 : Math.min(0.96, knockPulse + lFlash * 0.25);

      if (FX) {
        FX.drawChiaroscuroGhost(ctx, px, py, 1.15, 'peeker_face', t, alpha, {
          fps: 6,
          hands: true,
          tilt: wt.side * 0.12,
          scream: wt.urgent || wt.unprotectedTime > 4.5,
          eyeColor: '#e6fff0',
          jitter: state.knockShakeTimer > 0 ? 2.2 : 0.85
        });
      } else {
        ctx.fillStyle = 'rgba(218, 234, 222, ' + alpha + ')';
        ctx.beginPath();
        ctx.ellipse(px, py, 20, 27, wt.side * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sliding raindrops & glistening water beads trickling down window glass!
    for (var i = 0; i < state.windowDrops.length; i++) {
      var dr = state.windowDrops[i];
      var wx = dr.x + Math.sin(t * 2 + dr.wobble) * 0.8;
      ctx.strokeStyle = 'rgba(185, 220, 212, ' + (0.24 + lFlash * 0.25) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(wx, dr.y - dr.len);
      ctx.lineTo(wx, dr.y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(220, 245, 238, ' + (0.38 + lFlash * 0.3) + ')';
      ctx.fillRect(wx - 0.8, dr.y, 1.8, 2.2);
    }

    // Wooden window muntins (cross frame) with weathered wood grit
    ctx.strokeStyle = '#362519';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 18, w - 48, h - 36);
    ctx.beginPath();
    ctx.moveTo(w / 2, 18); ctx.lineTo(w / 2, h - 18);
    ctx.moveTo(24, h * 0.52); ctx.lineTo(w - 24, h * 0.52);
    ctx.stroke();
    if (FX) {
      FX.applyGrunge(ctx, w / 2 - 4, 18, 8, h - 36, 'wood', 0.48, 706);
      FX.applyGrunge(ctx, 24, h * 0.52 - 4, w - 48, 8, 'wood', 0.48, 707);
    }

    // Rich textured sliding batik cloth curtains from left & right!
    var maxHalf = (w - 46) * 0.5;
    var cw = 26 + state.curtainProgress * (maxHalf - 26);

    // Left & right curtain panels with fold shading
    drawCurtainPanel(ctx, 20, 18, cw, h - 34, 1);
    drawCurtainPanel(ctx, w - 20 - cw, 18, cw, h - 34, -1);

    // Pale moonlight seeping softly through center seam & top/bottom edges when closed!
    if (state.curtainProgress > 0.55) {
      var seep = (state.curtainProgress - 0.55) * (0.26 + lFlash * 0.35);
      var seamGrad = ctx.createLinearGradient(w / 2 - 12, 0, w / 2 + 12, 0);
      seamGrad.addColorStop(0, 'rgba(165, 210, 198, 0)');
      seamGrad.addColorStop(0.5, 'rgba(195, 235, 224, ' + seep + ')');
      seamGrad.addColorStop(1, 'rgba(165, 210, 198, 0)');
      ctx.fillStyle = seamGrad;
      ctx.fillRect(w / 2 - 12, 18, 24, h - 34);

      // Faint edge moonlight bleed top & bottom
      ctx.fillStyle = 'rgba(170, 215, 202, ' + (seep * 0.48) + ')';
      ctx.fillRect(22, 18, w - 44, 3);
      ctx.fillRect(22, h - 20, w - 44, 3);
    }

    // Subtle looming shadow pressing behind closed curtain during knock
    if (wt.active && state.curtainProgress > 0.7) {
      var sx = wt.side < 0 ? 102 : 218;
      ctx.fillStyle = 'rgba(0, 0, 0, ' + (0.42 + Math.sin(t * 7) * 0.12) + ')';
      ctx.beginPath();
      ctx.ellipse(sx, 112, 34, 54, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden curtain rod & rings at top
    ctx.fillStyle = '#473222';
    ctx.fillRect(18, 15, w - 36, 4);
    ctx.fillStyle = '#6c5039';
    for (var rg = 28; rg < 20 + cw; rg += 18) ctx.fillRect(rg, 14, 3, 6);
    for (var rg2 = w - 30; rg2 > w - 20 - cw; rg2 -= 18) ctx.fillRect(rg2, 14, 3, 6);

    // Guard post outer timber wall border with aged wood grunge
    ctx.fillStyle = '#18120d';
    ctx.fillRect(0, 0, w, 15);
    ctx.fillRect(0, h - 16, w, 16);
    ctx.fillRect(0, 0, 21, h);
    ctx.fillRect(w - 21, 0, 21, h);
    if (FX) {
      FX.applyGrunge(ctx, 0, 0, w, 15, 'wood', 0.48, 701);
      FX.applyGrunge(ctx, 0, h - 16, w, 16, 'wood', 0.48, 702);
      FX.applyGrunge(ctx, 0, 0, 21, h, 'wood', 0.48, 703);
      FX.applyGrunge(ctx, w - 21, 0, 21, h, 'wood', 0.48, 704);
    }

    ctx.restore();

    if (FX) {
      FX.drawPostFX(ctx, w, h, t, state.tension || 0, 'chiaroscuro');
    }
  }

  function drawCurtainPanel(ctx, x, y, width, height, dir) {
    if (width <= 1) return;
    ctx.fillStyle = '#251b14';
    ctx.fillRect(x, y, width, height);
    if (FX) FX.applyGrunge(ctx, x, y, width, height, 'fabric', 0.42, 705);

    // Vertical drapery folds (alternating shadow & warm cloth highlight)
    var step = 12;
    for (var fx = 0; fx < width; fx += step) {
      var drawX = dir > 0 ? x + fx : x + width - fx - step;
      var wSeg = Math.min(step, width - fx);
      if (wSeg <= 0) continue;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(drawX, y, Math.min(4, wSeg), height);
      ctx.fillStyle = 'rgba(130, 96, 68, 0.14)';
      ctx.fillRect(drawX + Math.min(5, wSeg), y, Math.min(3, wSeg), height);

      // Subtle traditional batik diamond stitch motif along folds
      ctx.fillStyle = 'rgba(155, 120, 86, 0.12)';
      for (var my = y + 14; my < y + height - 10; my += 22) {
        ctx.fillRect(drawX + 4, my, 3, 3);
      }
    }

    // Inner hem shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(dir > 0 ? x + width - 3 : x, y, 3, height);
  }

  // --- ANALOG GLITCH / STATIC / SNOW OVERLAYS ---
  function drawSwitchSnow(ctx, w, h, t, strength) {
    // High-contrast 0.18s analog CCTV camera-switch white-noise snow burst
    ctx.fillStyle = 'rgba(10, 18, 12, ' + (0.45 * strength) + ')';
    ctx.fillRect(0, 0, w, h);

    var blocks = Math.floor(170 * strength);
    for (var i = 0; i < blocks; i++) {
      var bx = Math.random() * w;
      var by = Math.random() * h;
      var bw = 3 + Math.random() * 18;
      var bh = 1 + Math.random() * 3;
      var v = Math.random();
      ctx.fillStyle = v > 0.35
        ? 'rgba(215, 248, 222, ' + ((0.22 + v * 0.55) * strength) + ')'
        : 'rgba(6, 12, 8, ' + (0.65 * strength) + ')';
      ctx.fillRect(bx, by, bw, bh);
    }

    // Bright horizontal sync flash bar
    var syncY = Math.random() * h;
    ctx.fillStyle = 'rgba(230, 255, 236, ' + (0.45 * strength) + ')';
    ctx.fillRect(0, syncY, w, 4 + Math.random() * 8);
  }

  function drawAnomalyDistortion(ctx, w, h, t, stareTimer) {
    var intensity = Math.min(1, stareTimer / 3.5);
    var bars = 2 + Math.floor(intensity * 6);
    for (var i = 0; i < bars; i++) {
      var y = Math.floor(Math.random() * h);
      var bh = 3 + Math.floor(Math.random() * 9);
      ctx.fillStyle = 'rgba(180, 240, 190, ' + (0.12 + intensity * 0.25) + ')';
      ctx.fillRect(0, y, w, bh);
    }
    if (intensity > 0.65) {
      ctx.fillStyle = 'rgba(185, 25, 25, ' + ((intensity - 0.65) * 0.48) + ')';
      ctx.fillRect(0, 0, w, h);
    }
  }

  function drawGamelanInterference(ctx, w, h, t) {
    ctx.strokeStyle = 'rgba(235, 95, 95, 0.35)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var rad = ((t * 90 + i * 55) % 165);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(170, 20, 20, 0.22)';
    ctx.fillRect(0, 0, w, h);
  }

  function drawAnalogNoise(ctx, w, h, t, amount) {
    // Ultra-fast lightweight VHS grain (potato-phone friendly!)
    var count = Math.floor(34 + amount * 135);
    for (var i = 0; i < count; i++) {
      var nx = Math.random() * w;
      var ny = Math.random() * h;
      var nw = 2 + Math.random() * (amount > 0.5 ? 24 : 8);
      var nh = 1 + Math.random() * 2;
      var bright = Math.random() > 0.45;
      ctx.fillStyle = bright
        ? 'rgba(200, 245, 210, ' + (0.07 + amount * 0.26) + ')'
        : 'rgba(5, 10, 6, ' + (0.14 + amount * 0.32) + ')';
      ctx.fillRect(nx, ny, nw, nh);
    }

    // Subtle rolling horizontal VHS tracking bar with fuzzy scanline band
    var trackY = (t * 36) % (h + 24) - 12;
    ctx.fillStyle = 'rgba(185, 245, 200, 0.075)';
    ctx.fillRect(0, trackY, w, 10);
    ctx.fillStyle = 'rgba(220, 255, 228, 0.14)';
    ctx.fillRect(0, trackY + 4, w, 2);
    for (var s = 0; s < 5; s++) {
      ctx.fillStyle = 'rgba(210, 250, 218, 0.22)';
      ctx.fillRect(Math.random() * w, trackY + Math.random() * 8, 12 + Math.random() * 24, 1);
    }
  }

  // --- BESPOKE JUMPSCARE RENDERER ---
  function renderJumpscareFace(kind) {
    var ctx = dom.scareCtx;
    var w = dom.scareCanvas.width;
    var h = dom.scareCanvas.height;

    dom.scareLayer.classList.remove('hidden');
    var frame = 0;
    var timer = setInterval(function () {
      frame++;
      var ox = (Math.random() * 14 - 7);
      var oy = (Math.random() * 12 - 6);

      ctx.fillStyle = frame % 2 === 0 ? '#050806' : '#1b0707';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w / 2 + ox, h / 2 + oy);
      var sc = 1 + frame * 0.05;
      ctx.scale(sc, sc);

      // Stark pale terrifying face filling monitor
      ctx.fillStyle = '#dce8de';
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 74, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shroud / dark hair frame
      ctx.strokeStyle = kind === 'gamelan' ? '#360c0c' : '#080c09';
      ctx.lineWidth = 18;
      ctx.stroke();

      // Deep hollow screaming eyes & mouth
      ctx.fillStyle = '#020302';
      ctx.beginPath();
      ctx.ellipse(-21, -16, 13, 16, -0.1, 0, Math.PI * 2);
      ctx.ellipse(21, -16, 13, 16, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Tiny white pupils
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-22, -17, 3, 3);
      ctx.fillRect(20, -17, 3, 3);

      // Wide distorted mouth
      ctx.fillStyle = '#020302';
      ctx.beginPath();
      ctx.ellipse(0, 32, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Heavy glitch bars
      drawAnalogNoise(ctx, w, h, frame, 0.7);

      if (frame >= 9) {
        clearInterval(timer);
        dom.scareLayer.classList.add('hidden');
      }
    }, 75);
  }

  // --- GAME OVER & VICTORY ---
  function triggerGameOver(causeKey, causeLabel) {
    if (state.ended) return;
    state.ended = true;
    state.running = false;

    Audio.setCricketsSilent(true);
    Audio.setTension(0.2);
    if (proAudio) {
      proAudio.playVocalHorror('shriek_scare', 0, 0, -0.2, 1.0);
      Audio.playStaticBurst(0.65, 0.24);
    } else {
      Audio.playJumpscare();
    }
    Audio.haptic([120, 40, 180, 40, 220], 'heavy');
    triggerFlash('red');

    var scareKind = (causeKey === 'window_early' || causeKey === 'window_ignore' || causeKey === 'anomaly_stare')
      ? 'peeker_face'
      : 'pocong';
    if (FX) {
      FX.triggerCinematicScare({ kind: scareKind, durationMs: 820 });
    } else {
      renderJumpscareFace(causeKey);
    }

    var survivedMins = Math.floor((state.elapsed / TOTAL_SHIFT_SECONDS) * TOTAL_SHIFT_MINUTES);
    var save = loadSave();
    if (state.extreme) {
      save.deathsExtreme += 1;
      if (survivedMins > save.bestMinutesExtreme) save.bestMinutesExtreme = survivedMins;
    } else {
      save.deaths += 1;
      if (survivedMins > save.bestMinutes) save.bestMinutes = survivedMins;
    }
    save.lastCause = causeLabel;
    writeSave(save);

    var descriptions = {
      anomaly_stare: 'Kau menatap anomali di layar terlalu lama. Bayangan di monitor itu kini menempel di kelopak matamu.',
      anomaly_ignore: 'Gangguan sinyal dibiarkan menyebar hingga seluruh monitor hanya menampilkan wajah yang menatap balik.',
      gamelan: 'Suara gamelan pelog dan kentongan menuntun sesuatu langsung ke cahaya layarmu yang masih menyala.',
      window_early: 'Gorden kau buka sebelum langkah kaki benar-benar pergi. Ia tepat di depan wajahmu di balik kaca.',
      window_ignore: 'Ketukan di kaca pos berhenti... karena engsel jendela sudah terbuka dari luar.'
    };

    setTimeout(function () {
      dom.endStamp.textContent = (state.extreme ? 'JUMAT KLIWON · ' : 'LAPORAN KEJADIAN · ') + formatShiftTime(state.elapsed);
      dom.endTitle.textContent = 'SHIFT GAGAL';
      dom.endTitle.className = 'end-title';
      dom.endDesc.textContent = descriptions[causeKey] || 'Pos ronda ditemukan kosong sebelum Subuh tiba.';
      dom.endStats.innerHTML =
        '<div>Mode: <strong>' + (state.extreme ? 'Jumat Kliwon' : 'Biasa') + '</strong></div>' +
        '<div>Bertahan: <strong>' + formatShiftTime(state.elapsed) + '</strong></div>' +
        '<div>Sosok Diusir: <strong>' + state.stats.repelled + '</strong></div>' +
        '<div>Anomali / Pos: <strong>' + (state.stats.anomaliesCleared + state.stats.knocksSurvived + state.stats.gamelanSurvived) + '</strong></div>';
      dom.endPostscript.textContent = 'Penyebab: ' + causeLabel + '. "Besok warga akan mencari penjaga baru..."';
      dom.btnRestart.textContent = state.extreme ? 'ULANGI JUMAT KLIWON (00:00)' : 'ULANGI SHIFT (00:00)';
      dom.endScreen.classList.remove('hidden');
      refreshMetaStartScreen();
    }, 780);
  }

  function triggerVictory() {
    if (state.ended) return;
    state.ended = true;
    state.running = false;

    Audio.setCricketsSilent(true);
    Audio.setTension(0);
    Audio.playDawnChime();
    Audio.haptic([50, 80, 100]);

    var save = loadSave();
    if (state.extreme) {
      save.winsExtreme += 1;
      save.bestMinutesExtreme = TOTAL_SHIFT_MINUTES;
    } else {
      save.wins += 1;
      save.bestMinutes = TOTAL_SHIFT_MINUTES;
    }
    writeSave(save);

    dom.endStamp.textContent = state.extreme
      ? '05:00 SUBUH · SELAMAT DARI JUMAT KLIWON'
      : '05:00 SUBUH · KOMPLEKS GRIYA MELATI';
    dom.endTitle.textContent = '05:00 SUBUH — SHIFT SELESAI';
    dom.endTitle.className = 'end-title victory';
    dom.endDesc.textContent = state.extreme
      ? 'Luar biasa! Kau berhasil bertahan melewati Malam Jumat Kliwon di Kompleks Griya Melati. Fajar menyingsing dan semua sosok kembali lenyap ke gelapnya sumur tua.'
      : 'Cahaya biru fajar mulai masuk lewat celah jendela Pos Ronda. Semua monitor kembali hening, dan suara azan subuh terdengar samar dari kejauhan.';
    dom.endStats.innerHTML =
      '<div>Mode: <strong>' + (state.extreme ? 'Jumat Kliwon' : 'Biasa') + '</strong></div>' +
      '<div>Sosok Diusir: <strong>' + state.stats.repelled + '</strong></div>' +
      '<div>Anomali Reset: <strong>' + state.stats.anomaliesCleared + '</strong></div>' +
      '<div>Bertahan Pos: <strong>' + (state.stats.knocksSurvived + state.stats.gamelanSurvived) + 'x</strong></div>';
    dom.endPostscript.textContent = '"Kerja bagus, Pak. Jangan lupa... malam nanti jatah piketmu lagi."';
    dom.btnRestart.textContent = 'SHIFT BERIKUTNYA';
    dom.endScreen.classList.remove('hidden');
    refreshMetaStartScreen();
  }

  // --- START / PAUSE / LOOP ---
  function startGame() {
    Audio.init();
    Audio.setPaused(false);
    Audio.setMonitorPower(true);
    Audio.setCricketsSilent(false);
    Audio.setTension(selectedExtreme ? 0.14 : 0.05);
    Audio.playPowerToggle(true);

    state = createInitialState(selectedExtreme);
    state.running = true;
    state.switchStaticTimer = 0.24;
    if (FX) darkAdapt = FX.createDarkAdaptation();
    if (peripheralFX) peripheralFX.reset();

    if (dom.phoneShell) {
      dom.phoneShell.classList.toggle('extreme-mode', state.extreme);
    }

    dom.startScreen.classList.add('hidden');
    dom.endScreen.classList.add('hidden');
    dom.guideModal.classList.add('hidden');
    dom.scareLayer.classList.add('hidden');

    if (dom.firstCue) {
      dom.firstCue.classList.remove('hidden', 'fade-out');
    }

    if (state.extreme) {
      Audio.playRadioSquelch(true);
      setTicker('Pak RT: "Malam Jumat Kliwon, Pos-04! Jangan lengah sedetik pun sampai Subuh!"', 'radio-eerie', 'HT PAK RT');
    } else {
      setTicker('00:00 — Shift malam dimulai. Pantau 6 CCTV & dengarkan radio HT serta jendela pos.', '');
    }
    syncUI();
    renderFrame();

    lastTs = performance.now();
    renderAccum = 0;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function loop(ts) {
    if (!state || !state.running) return;
    var dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if (!state.paused) {
      updateSimulation(dt);
      renderAccum += dt;
      if (renderAccum >= RENDER_INTERVAL) {
        renderAccum %= RENDER_INTERVAL;
        renderFrame();
      }
    }

    if (state.running && !state.ended) {
      rafId = requestAnimationFrame(loop);
    }
  }

  // --- EVENTS & META-HORROR ---
  function bindEvents() {
    dom.btnStart.addEventListener('click', startGame);
    dom.btnRestart.addEventListener('click', startGame);

    if (dom.btnModeToggle) {
      dom.btnModeToggle.addEventListener('click', function () {
        selectedExtreme = !selectedExtreme;
        refreshMetaStartScreen();
      });
    }

    dom.camBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-cam'), 10);
        selectCamera(idx);
      });
    });

    dom.btnFlood.addEventListener('click', triggerFloodlight);
    dom.btnReset.addEventListener('click', triggerResetSignal);
    dom.btnWindow.addEventListener('click', toggleWindowMode);
    dom.btnPower.addEventListener('click', toggleMonitorPower);
    dom.btnCurtain.addEventListener('click', toggleCurtain);

    dom.btnGuide.addEventListener('click', function () {
      if (state && state.running && !state.ended) {
        state.paused = true;
        Audio.setPaused(true);
        Audio.haptic(15);
        dom.guideModal.classList.remove('hidden');
      }
    });

    dom.btnCloseGuide.addEventListener('click', function () {
      dom.guideModal.classList.add('hidden');
      if (state && state.running && !state.ended) {
        state.paused = false;
        Audio.setPaused(false);
        lastTs = performance.now();
      }
    });

    dom.btnMute.addEventListener('click', function () {
      Audio.init();
      var muted = Audio.setMuted(!Audio.getMuted());
      dom.btnMute.classList.toggle('muted', muted);
      dom.btnMute.textContent = muted ? '✕' : '♪';
      var save = loadSave();
      save.muted = muted;
      writeSave(save);
    });

    // Optional Desktop Keyboard Shortcuts (1-6 Cams, F Flood, R Reset, W Window, Space Curtain, P Power)
    document.addEventListener('keydown', function (e) {
      if (!state || !state.running || state.paused || state.ended) return;
      var k = e.key.toLowerCase();
      if (k >= '1' && k <= '6') selectCamera(parseInt(k, 10) - 1);
      else if (k === 'f') triggerFloodlight();
      else if (k === 'r') triggerResetSignal();
      else if (k === 'w') toggleWindowMode();
      else if (k === 'p' || k === 'm') toggleMonitorPower();
      else if (k === ' ' || k === 'g') {
        if (state.viewMode === 'window') {
          e.preventDefault();
          toggleCurtain();
        }
      }
    });

    // Meta-Horror: visibilitychange reaction
    document.addEventListener('visibilitychange', function () {
      if (!state || !state.running || state.ended) return;
      if (document.hidden) {
        state.wasHidden = true;
        state.paused = true;
        Audio.setPaused(true);
        document.title = Math.random() < 0.5 ? 'JANGAN TINGGALKAN POS...' : 'ADA YANG DI BELAKANGMU';
      } else if (state.wasHidden) {
        state.wasHidden = false;
        document.title = baseTitle;
        if (dom.guideModal.classList.contains('hidden')) {
          state.paused = false;
          Audio.setPaused(false);
          lastTs = performance.now();
        }
        Audio.playWhisper();
        Audio.playStaticBurst(0.24, 0.2);
        state.switchStaticTimer = 0.45;
        setTicker('Kau sempat memalingkan wajah dari monitor... sesuatu ikut melirik.', 'warn');
      }
    });
  }

  // --- BOOT ---
  function boot() {
    cacheDom();
    bindEvents();

    // Restore persisted mute preference
    var save = loadSave();
    if (save.muted) {
      Audio.setMuted(true);
      dom.btnMute.classList.add('muted');
      dom.btnMute.textContent = '✕';
    }

    refreshMetaStartScreen();
    // Draw initial idle preview frame on canvas
    state = createInitialState();
    renderFrame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
