/* KETINDIHAN 02:30 — Core Game Loop, 2D Bedroom Renderer & Threat AI */
(function (W) {
  'use strict';

  var M = Math, clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var pad2 = function (n) { return n < 10 ? '0' + n : '' + n; };
  var rgba = function (r, g, b, a) { return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')'; };
  var realClock = function () { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
  var gameClock = function (p) { var m = M.floor(150 + clamp(p, 0, 1) * 120); return pad2(M.floor(m / 60)) + ':' + pad2(m % 60); };

  var ZONES = ['PINTU KAMAR', 'LEMARI KAYU', 'JENDELA', 'SUDUT PLAFON'];
  var CAUSES = {
    pintu: { n: 'pintu kamar', d: 'Pintu kamar terbuka pelan tanpa suara. Sosok hitam itu sudah berdiri di samping bantalmu sebelum matamu sempat tertutup.', t: 'Tips: Saat gagang pintu bergetar di telinga KIRI, buka mata, lirik ke Pintu, lalu nyalakan CAHAYA LAYAR HP.' },
    lemari: { n: 'lemari kayu', d: 'Pintu lemari tua terbuka lebar. Jari-jari pucat meraih bahumu dari dalam gelap, menarikmu masuk tanpa suara.', t: 'Tips: Lemari mendekat lebih cepat saat matamu terpejam. Usir dengan CAHAYA LAYAR HP sambil melirik ke Lemari.' },
    jendela: { n: 'jendela', d: 'Kuku panjang menggores kaca tepat di depan tatapanmu. Hordeng tersibak, dan wajah pucat itu menempel di balik jendela.', t: 'Tips: Jangan menatap Jendela saat ada ketukan/goresan kaca. Segera PEJAMKAN MATA atau palingkan pandangan.' },
    plafon: { n: 'plafon', d: 'Napas berat turun tepat di atas hidungmu. Sesuatu yang menggantung di sudut plafon akhirnya menjatuhkan diri ke dadamu.', t: 'Tips: Saat jangkrik mendadak diam & terdengar gamelan pelan, SEGERA PEJAMKAN MATA. Jangan menatap Plafon & JANGAN nyalakan Layar HP!' },
    panik: { n: 'ketakutanmu sendiri', d: 'Jantungmu memukul tulang rusuk terlalu cepat. Penglihatan menyempit, telingamu berdenging, dan tubuhmu tenggelam dalam gelap.', t: 'Tips: Pejamkan mata sejenak untuk menurunkan detak jantung, lalu tap NAPAS / DOA perlahan berirama saat dada sesak.' }
  };

  var STORE = 'ketindihan_0230_v1';
  var STORY = [
    { p: 0.03, t: 'Kamu menginap semalam di Kamar Belakang Rumah Nenek—kamar yang selalu dikunci sejak Nenek tiada.' },
    { p: 0.13, t: 'Sore tadi Paman berpesan: "Jangan pernah buka lemari jati tua itu... kebaya Nenek masih tergantung di dalam."' },
    { p: 0.25, t: 'Jam dinding tua di dekat jendela itu dulu berhenti tepat pukul 03:00 saat Nenek ditemukan kaku di kasur ini.' },
    { p: 0.38, t: 'Lolongan anjing terdengar dari kejauhan... kata orang kampung, ada sesuatu yang sedang melintas di halaman.', sfx: 'dog' },
    { p: 0.52, t: 'Di balik pintu lemari kayu itu ada bekas goresan kuku dari dalam... seolah sesuatu tak ingin dibiarkan keluar.' },
    { p: 0.67, t: 'Dulu Nenek sering menunjuk sudut plafon di jam segini sambil berbisik: "Dia menunggu kasurnya kosong..."' },
    { p: 0.80, t: 'Per kasur besi ini berderit tipis padahal kamu tak bergerak. Bau melati layu tercium sangat dekat dari bantalmu...', sfx: 'bed' }
  ];
  function loadRec() {
    try {
      var r = localStorage.getItem(STORE);
      if (r) {
        var o = JSON.parse(r);
        if (!o.endings) o.endings = { calm: false, scarred: false };
        if (typeof o.hardMode !== 'boolean') o.hardMode = false;
        if (typeof o.hardEscapes !== 'number') o.hardEscapes = 0;
        if (typeof o.muted !== 'boolean') o.muted = false;
        return o;
      }
    } catch (e) {}
    return { deaths: 0, escapes: 0, hardEscapes: 0, lastCause: '', bestMin: 0, hardMode: false, muted: false, endings: { calm: false, scarred: false } };
  }
  function saveRec(r) { try { localStorage.setItem(STORE, JSON.stringify(r)); } catch (e) {} }

  var $ = function (id) { return document.getElementById(id); };
  var E = {
    shell: $('phone-shell'), start: $('screen-start'), game: $('screen-game'), over: $('screen-gameover'), win: $('screen-victory'),
    metaClock: $('meta-clock-msg'), metaRec: $('meta-record-msg'),
    btnHard: $('btn-hard-mode'), hardLbl: $('hard-mode-label'),
    btnMic: $('btn-mic-toggle'), micLbl: $('mic-mode-label'), hudMicDot: $('hud-mic-dot'),
    btnGyro: $('btn-gyro-toggle'), gyroLbl: $('gyro-mode-label'),
    btnStart: $('btn-start'), btnRetry: $('btn-retry'), btnReplay: $('btn-replay'),
    canvas: $('bedroom-canvas'), radarL: $('radar-left'), radarR: $('radar-right'), radarT: $('radar-top'),
    hudTop: $('hud-top'), hudClock: $('hud-clock'), hudZone: $('hud-zone-name'),
    dots: document.querySelectorAll('.zone-dots i'), bpmBox: $('hud-bpm-box'), bpm: $('hud-bpm'), hDot: $('heart-dot'),
    btnHelp: $('btn-help'), btnMute: $('btn-mute'), barPanic: $('bar-panic'), chestRow: $('chest-bar-row'), barChest: $('bar-chest'),
    gL: $('gaze-left'), gR: $('gaze-right'), whisper: $('whisper-text'),
    doaGuide: $('doa-guide'), doaRing: $('doa-ring'), doaSteps: document.querySelectorAll('#doa-steps i'), doaPrompt: $('doa-prompt'),
    btnFlash: $('btn-flash'), cdTxt: $('flash-cd-text'), cdBar: $('flash-cd-bar'),
    btnEyes: $('btn-eyes'), eyesLbl: $('eyes-label'), eyesSub: $('eyes-sub'),
    btnBreath: $('btn-breath'), breathSub: $('breath-sub'),
    metaRet: $('meta-return-overlay'), metaRetTxt: $('meta-return-text'),
    modalPause: $('modal-pause'), btnResume: $('btn-resume'), btnQuit: $('btn-quit'),
    goTime: $('go-time'), goCause: $('go-cause'), goTip: $('go-tip'),
    vicTitle: $('vic-title'), vicSub: $('vic-subtitle'), vicDesc: $('vic-desc'), vicStats: $('vic-stats')
  };

  var ctx = E.canvas.getContext('2d', { alpha: false });
  var CW = 360, CH = 640, PW = 1140, DUR = 205;
  var audio = new W.KetindihanAudio(), rec = loadRec();
  var FX = W.HorrorFX || null;
  var proAudio = W.HorrorAudioPro ? W.HorrorAudioPro.create('kosan') : null;
  var mic = W.HorrorMic ? W.HorrorMic.create() : null;
  var gyro = W.HorrorGyro ? W.HorrorGyro.create({ maxDeg: 32, deadzone: 1.5, smooth: 0.22 }) : null;
  var darkAdapt = FX ? FX.createDarkAdaptation() : null;
  var peripheral = FX ? FX.createPeripheralController() : null;
  function relX(zone) { return clamp((zone - S.gaze) * 1.15, -2.2, 2.2); }

  // Pre-allocated atmospheric particles (zero per-frame GC allocation)
  var DUST = [];
  for (var di = 0; di < 30; di++) {
    DUST.push({
      x: (di * 43 + 17) % CW,
      y: 70 + ((di * 71) % 410),
      r: 0.7 + (di % 3) * 0.55,
      vx: ((di % 5) - 2) * 3.2,
      vy: -2.2 - (di % 4) * 1.4,
      ph: di * 0.9
    });
  }
  var RAIN = [];
  for (var ri = 0; ri < 20; ri++) {
    RAIN.push({ x: (ri * 19 + 7) % 180, y: (ri * 37) % 255, len: 10 + (ri % 4) * 6, spd: 85 + (ri % 5) * 28 });
  }

  var S = {
    mode: 'start', paused: false, manualPause: false, elapsed: 0, progress: 0, hard: false,
    gaze: 1.05, targetGaze: 1.05, gyroManual: false, lastGyroX: 0, lid: 0, holdEyes: false, autoBlink: 0, nextBlink: 4.5,
    panic: 12, maxPanic: 12, chest: 0, ketActive: false, ketCd: 24, ketDoa: 0, ketSide: 1, ketWarn: 0, lastBreath: 0, breathPh: 0,
    flashT: 0, flashCd: 0, flashMax: 5.0, heartT: 0.7,
    clockT: 0.9, clockTok: false, clockFrozen: false, clockSlow: 0, pendAngle: 0, dogT: 26,
    pintu: { a: false, t: 0, sfx: 0, cd: 10 },
    lemari: { a: false, t: 0, sfx: 0, cd: 6 },
    jendela: { a: false, t: 0, sfx: 0, cd: 20 },
    plafon: { a: false, t: 0, sfx: 0, cd: 28, mad: false },
    dirT: 5, whispT: 18, falseCueT: 21, micSpikeT: 0, storyIdx: 0, metaHint: false, dawnFlag: false, silT: 0, whispEnd: 0, whispPrio: 0
  };

  function vib(p) { try { if (navigator && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function shake(h) { E.shell.classList.remove('shake-light', 'shake-heavy'); void E.shell.offsetWidth; E.shell.classList.add(h ? 'shake-heavy' : 'shake-light'); }
  function whisper(txt, cls, dur, prio) {
    var pr = prio || (cls === 'urgent' ? 3 : (cls === 'story' ? 1 : 2));
    if (S.elapsed < S.whispEnd && pr < S.whispPrio) return;
    S.whispPrio = pr; S.whispEnd = S.elapsed + (dur || 4.2);
    E.whisper.textContent = txt; E.whisper.className = cls || ''; E.whisper.style.opacity = '1';
  }
  function setScreen(m) {
    S.mode = m;
    E.start.classList.toggle('active', m === 'start'); E.game.classList.toggle('active', m === 'playing');
    E.over.classList.toggle('active', m === 'gameover'); E.win.classList.toggle('active', m === 'victory');
  }

  function syncHardUI() {
    var on = !!rec.hardMode;
    E.btnHard.classList.toggle('active', on);
    E.btnHard.setAttribute('aria-pressed', on ? 'true' : 'false');
    E.hardLbl.textContent = on ? 'MODE MALAM JUMAT (SULIT): AKTIF' : 'MODE MALAM JUMAT (SULIT): MATI';
  }

  function syncMuteUI() {
    audio.setMuted(!!rec.muted);
    if (proAudio) proAudio.setMuted(!!rec.muted);
    E.btnMute.textContent = rec.muted ? '🔇' : '🔊';
  }

  function syncMicUI(statusOverride) {
    if (!E.btnMic || !E.micLbl) return;
    var on = !!(mic && mic.isEnabled());
    var st = statusOverride || (mic ? mic.getStatus() : 'unsupported');
    E.btnMic.classList.toggle('active', on);
    E.btnMic.classList.toggle('denied', !on && (st === 'denied' || st === 'unsupported'));
    E.btnMic.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) E.micLbl.textContent = '🎙️ MODE MIKROFON: AKTIF (JANGAN BERSUARA)';
    else if (st === 'denied') E.micLbl.textContent = '🎙️ MIKROFON DITOLAK (OPSIONAL)';
    else if (st === 'unsupported') E.micLbl.textContent = '🎙️ MIKROFON TIDAK DIDUKUNG';
    else E.micLbl.textContent = '🎙️ MODE MIKROFON: MATI (OPSIONAL)';
    if (E.hudMicDot) {
      E.hudMicDot.classList.toggle('hidden', !on);
      if (!on) { E.hudMicDot.classList.remove('spiked'); E.hudMicDot.style.transform = ''; }
    }
  }

  function syncGyroUI(statusOverride) {
    if (!E.btnGyro || !E.gyroLbl) return;
    var on = !!(gyro && gyro.isEnabled());
    var st = statusOverride || (gyro ? gyro.getStatus() : 'unsupported');
    E.btnGyro.classList.toggle('active', on);
    E.btnGyro.classList.toggle('denied', !on && (st === 'denied' || st === 'unsupported'));
    E.btnGyro.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) E.gyroLbl.textContent = '🧭 GYROSCOPE: AKTIF (MIRINGKAN HP)';
    else if (st === 'denied') E.gyroLbl.textContent = '🧭 GYROSCOPE DITOLAK (OPSIONAL)';
    else if (st === 'unsupported') E.gyroLbl.textContent = '🧭 GYROSCOPE TIDAK DIDUKUNG';
    else E.gyroLbl.textContent = '🧭 GYROSCOPE: MATI (OPSIONAL)';
  }

  function pingRadar(zone) {
    if (S.mode !== 'playing' || S.paused) return;
    var el = zone === 3 ? E.radarT : (zone < S.gaze - 0.35 ? E.radarL : (zone > S.gaze + 0.35 ? E.radarR : null));
    if (!el) return;
    el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping');
  }

  function setManualPause(on) {
    if (S.mode !== 'playing') return;
    S.manualPause = !!on;
    S.paused = S.manualPause || document.hidden;
    if (S.manualPause) {
      S.holdEyes = false; E.btnEyes.classList.remove('pressed');
      E.modalPause.classList.remove('hidden');
      audio.setPaused(true);
    } else {
      E.modalPause.classList.add('hidden');
      lastT = performance.now();
      if (!document.hidden) audio.setPaused(false);
    }
    vib(12);
  }

  function updateStartMeta() {
    syncHardUI(); syncMuteUI(); syncMicUI(); syncGyroUI();
    var clk = realClock(), hr = new Date().getHours();
    E.metaClock.textContent = hr < 5
      ? 'Jam aslimu sekarang ' + clk + '. Malam terlalu sunyi—jangan lupa cek sudut plafon kamarmu.'
      : (hr >= 20 ? 'Jam aslimu sekarang ' + clk + '. Jika kamu main di kasur, pastikan kakimu tertutup selimut.'
        : 'Jam aslimu sekarang ' + clk + '... tapi begitu kamu mulai, waktu di kamar ini terkunci di 02:30.');
    if (rec.deaths > 0 || rec.escapes > 0) {
      E.metaRec.classList.remove('hidden');
      var endCnt = (rec.endings.calm ? 1 : 0) + (rec.endings.scarred ? 1 : 0);
      var endNote = endCnt > 0 ? ' Ending Subuh: ' + endCnt + '/2.' : '';
      var hardNote = rec.hardEscapes > 0 ? ' Malam Jumat: ' + rec.hardEscapes + 'x.' : '';
      E.metaRec.textContent = rec.escapes > 0 && rec.deaths === 0
        ? 'Kamu pernah lolos hingga Subuh (' + rec.escapes + 'x).' + endNote + hardNote + ' Tapi malam ini pintu lemari Nenek sedikit terbuka...'
        : 'Kamu sudah gagal bangun ' + rec.deaths + ' kali' + (rec.escapes > 0 ? ' (lolos ' + rec.escapes + 'x).' : '.') + endNote + hardNote +
          ' Terakhir kali, sosok di ' + ((CAUSES[rec.lastCause] && CAUSES[rec.lastCause].n) || 'kegelapan') + ' menyentuhmu lebih dulu.';
    } else E.metaRec.classList.add('hidden');
  }

  document.addEventListener('visibilitychange', function () {
    if (S.mode !== 'playing') return;
    if (document.hidden) {
      S.paused = true; S.holdEyes = false; E.btnEyes.classList.remove('pressed');
      audio.setPaused(true);
      document.title = 'Jangan lari... tubuhmu masih di kasur';
    } else {
      S.paused = S.manualPause; lastT = performance.now();
      if (!S.manualPause) audio.setPaused(false);
      document.title = gameClock(S.progress) + ' — KETINDIHAN';
      if (!S.manualPause) {
        E.metaRetTxt.textContent = 'Kamu sempat memalingkan layar di jam ' + realClock() + '... tapi tubuhmu masih terbaring kaku di sini.';
        E.metaRet.classList.remove('hidden'); E.metaRet.style.animation = 'none'; void E.metaRet.offsetWidth; E.metaRet.style.animation = '';
        audio.playWhisperPan(M.random() > 0.5 ? 1 : -1);
        if (proAudio) proAudio.playVocalHorror('whisper_close', M.random() > 0.5 ? 0.9 : -0.9, 0, 0.55, 0.78);
        setTimeout(function () { E.metaRet.classList.add('hidden'); }, 3200);
      }
    }
  });

  function startRun() {
    audio.init(); audio.setPaused(false); audio.resetForRun();
    if (proAudio) proAudio.ensure(audio.ctx, audio.compressor);
    syncMuteUI(); syncMicUI(); syncGyroUI();
    if (gyro && gyro.isEnabled()) gyro.recenter();
    darkAdapt = FX ? FX.createDarkAdaptation() : null;
    if (peripheral) peripheral.reset();
    S.hard = !!rec.hardMode;
    S.paused = false; S.manualPause = false; S.elapsed = 0; S.progress = 0; S.gaze = 1.05; S.targetGaze = 1.05; S.gyroManual = false; S.lastGyroX = 0; S.lid = 0.95; S.holdEyes = false;
    S.autoBlink = 0; S.nextBlink = 5; S.panic = S.hard ? 20 : 14; S.maxPanic = S.panic;
    if (proAudio) proAudio.setInfrasound(S.panic / 100);
    S.chest = 0; S.ketActive = false; S.ketCd = S.hard ? 20 : 28; S.ketDoa = 0; S.ketSide = 1; S.ketWarn = 0;
    S.lastBreath = 0; S.breathPh = 0; S.flashT = 0; S.flashCd = 0; S.heartT = 0.8;
    S.clockT = 0.95; S.clockTok = false; S.clockFrozen = false; S.clockSlow = 0; S.pendAngle = 0; S.dogT = S.hard ? 22 : 34;
    S.pintu = { a: false, t: 0, sfx: 0, cd: S.hard ? 8 : 12 }; S.lemari = { a: false, t: 0, sfx: 0, cd: S.hard ? 4 : 7 };
    S.jendela = { a: false, t: 0, sfx: 0, cd: S.hard ? 15 : 22 }; S.plafon = { a: false, t: 0, sfx: 0, cd: S.hard ? 20 : 30, mad: false };
    S.dirT = S.hard ? 4.2 : 6.0; S.whispT = S.hard ? 14 : 19; S.falseCueT = S.hard ? 14 : 21; S.micSpikeT = 0; S.storyIdx = 0; S.metaHint = false; S.dawnFlag = false; S.silT = 0; S.whispPrio = 0; S.whispEnd = 0;

    E.btnEyes.classList.remove('pressed', 'urgent-close'); E.game.classList.remove('ketindihan-pulse'); E.hudClock.classList.remove('frozen');
    E.modalPause.classList.add('hidden'); E.radarL.style.opacity = '0'; E.radarR.style.opacity = '0'; E.radarT.style.opacity = '0';
    E.chestRow.classList.add('hidden'); E.doaGuide.classList.add('hidden'); E.metaRet.classList.add('hidden');
    setScreen('playing'); document.title = S.hard ? '02:30 — MALAM JUMAT' : '02:30 — KETINDIHAN';
    whisper(S.hard ? 'Malam Jumat di Kamar Belakang Nenek... hawa dingin langsung menusuk tulangmu.' : 'Matamu terbuka di 02:30. Lehermu kaku... dengarkan baik-baik sekeliling kamar.', '', 4.6, 2);
    lastT = performance.now();
  }

  function gameOver(key) {
    if (S.mode !== 'playing') return;
    S.mode = 'dying';
    S.holdEyes = false; E.btnEyes.classList.remove('pressed'); E.game.classList.remove('ketindihan-pulse'); E.hudClock.classList.remove('frozen');
    var scareKind = key === 'plafon' ? 'upside_down'
      : (key === 'jendela' ? 'kuntilanak'
        : (key === 'pintu' ? 'shadow_tall' : 'peeker_face'));
    audio.playStinger();
    if (proAudio) {
      proAudio.setInfrasound(0.2);
      proAudio.playVocalHorror('shriek_scare', 0, key === 'plafon' ? 0.65 : 0, 0.25, 0.96);
    }
    vib([120, 40, 220]); shake(true);
    var clk = gameClock(S.progress), info = CAUSES[key] || CAUSES.panik;
    rec.deaths++; rec.lastCause = key; rec.bestMin = M.max(rec.bestMin, M.floor(S.progress * 120)); saveRec(rec);
    E.goTime.textContent = clk; E.goCause.textContent = info.d; E.goTip.textContent = info.t;
    document.title = clk + ' — TERTARIK KE GELAP';
    if (FX && FX.triggerCinematicScare) {
      FX.triggerCinematicScare({
        kind: scareKind,
        durationMs: 820,
        onDone: function () { setScreen('gameover'); }
      });
    } else {
      setTimeout(function () { setScreen('gameover'); }, 340);
    }
  }

  function victory() {
    if (S.mode !== 'playing') return;
    S.holdEyes = false; E.btnEyes.classList.remove('pressed'); E.game.classList.remove('ketindihan-pulse'); E.hudClock.classList.remove('frozen');
    audio.playSubuhDawn(); if (proAudio) proAudio.setInfrasound(0); vib([40, 80, 40]);
    var calmEnding = S.maxPanic < 75;
    rec.escapes++; rec.bestMin = 120;
    if (S.hard) rec.hardEscapes = (rec.hardEscapes || 0) + 1;
    if (calmEnding) rec.endings.calm = true; else rec.endings.scarred = true;
    saveRec(rec);

    E.win.classList.toggle('scarred', !calmEnding);
    if (calmEnding) {
      E.vicTitle.textContent = 'BANGUN TENANG';
      E.vicSub.textContent = 'ENDING I — 04:30 SUBUH · KAMU BISA BERGERAK LAGI';
      E.vicDesc.textContent = 'Cahaya biru keemasan menyelinap di sela hordeng. Suara burung pagi memecah sunyi. Napasmu teratur, jari-jarimu kembali hangat, dan saat kamu duduk di tepi kasur... pintu lemari jati Nenek ternyata tertutup rapat. Tidak ada bekas apa pun.';
    } else {
      E.vicTitle.textContent = 'BEKAS CAKARAN';
      E.vicSub.textContent = 'ENDING II — 04:30 SUBUH · NYARIS TERTARIK';
      E.vicDesc.textContent = 'Subuh akhirnya menyelamatkanmu di detik terakhir. Kamu terengah-engah meraba dadamu yang perih—di balik baju tidurmu, tiga garis merah bekas cakaran memanjang dari bahu ke tulang rusuk. Di celah lemari kayu Nenek, ujung kebaya tua terjuntai keluar...';
    }
    var endCnt = (rec.endings.calm ? 1 : 0) + (rec.endings.scarred ? 1 : 0);
    E.vicStats.textContent = 'Panik Puncak: ' + M.round(S.maxPanic) + '% · ' + (S.hard ? 'Mode Malam Jumat' : 'Mode Normal') +
      ' · Ending Terbuka: ' + endCnt + '/2 (Jam aslimu: ' + realClock() + ').';
    document.title = calmEnding ? '04:30 SUBUH — BANGUN TENANG' : '04:30 SUBUH — BEKAS CAKARAN';
    setScreen('victory');
  }

  function flashPhone() {
    if (S.mode !== 'playing' || S.paused || S.flashCd > 0) return;
    if (S.holdEyes || S.lid > 0.6) { whisper('Buka matamu dulu sebelum menyalakan layar HP.', '', 2.4); return; }
    if (S.chest > 0.62) { whisper('Tanganmu kaku ditindih! Tenangkan napas dulu!', 'urgent', 2.6); vib(35); return; }

    S.flashT = 1.05; S.flashCd = S.flashMax;
    if (darkAdapt) darkAdapt.triggerFlash(0.92);
    if (S.plafon.a) {
      S.plafon.mad = true; S.plafon.t = M.min(1, S.plafon.t + 0.54); S.panic = M.min(100, S.panic + 26);
      audio.playPhoneFlash(false, true); vib([90, 40, 120]); shake(true);
      whisper('JANGAN! Cahaya HP membuat Penunggu Plafon murka! PEJAMKAN MATA!', 'urgent', 4.0);
      if (S.plafon.t >= 0.99) gameOver('plafon');
      return;
    }
    var hit = false;
    if (S.lemari.a && M.abs(S.gaze - 1) < 0.92) {
      S.lemari.a = false; S.lemari.t = 0; S.lemari.cd = 15 + M.random() * 11; hit = true; S.panic = M.max(8, S.panic - 9);
      whisper('Cahaya layar menyambar lemari. Sosok itu tersentak mundur ke dalam gelap.', '', 3.5);
    }
    if (S.pintu.a && M.abs(S.gaze) < 0.92) {
      S.pintu.a = false; S.pintu.t = 0; S.pintu.cd = 16 + M.random() * 12; hit = true; S.panic = M.max(8, S.panic - 9);
      whisper('Kilatan layar HP mengusir bayangan di balik pintu kamar.', '', 3.5);
    }
    audio.playPhoneFlash(hit, false); vib(hit ? [35, 35, 25] : 20);
    if (hit) shake(false); else whisper('Layar HP menyala biru pucat... sudut kamar ini kosong.', '', 2.4);
  }

  function tapBreath() {
    if (S.mode !== 'playing' || S.paused) return;
    var dt = S.elapsed - S.lastBreath; S.lastBreath = S.elapsed;
    var calm = dt >= 0.48 || dt <= 0;
    if (S.ketActive) {
      if (calm) {
        var eyesClosed = S.holdEyes || S.lid > 0.65;
        audio.playBreathPulse(true); vib(22);
        if (eyesClosed) {
          S.ketDoa++; S.chest = M.max(0, S.chest - 0.34); S.panic = M.max(5, S.panic - 10);
        } else {
          S.chest = M.max(0, S.chest - 0.24); S.panic = M.max(5, S.panic - 6.5);
          if (S.chest <= 0.36) S.ketDoa = M.max(S.ketDoa, 2);
          else if (S.chest <= 0.68) S.ketDoa = M.max(S.ketDoa, 1);
        }
        if (S.ketDoa >= 3 || S.chest <= 0.04) {
          S.chest = 0; S.ketActive = false; S.ketDoa = 0; S.ketWarn = 0;
          S.ketCd = (S.hard ? 22 : 30) + M.random() * 14 - S.progress * 7;
          whisper('Per kasur kembali naik... bisikan di bantalmu lenyap. Napasmu lega!', 'dawn', 3.6, 3);
        } else {
          whisper(eyesClosed ? 'Doa ' + S.ketDoa + '/3... terus tahan mata, tarik napas pelan...' : 'Tahan PEJAMKAN MATA sambil tap NAPAS / DOA agar tindihan cepat lepas!', '', 2.4, 3);
        }
      } else {
        S.chest = M.max(0.05, S.chest - 0.035); S.panic = M.min(100, S.panic + 3.6); audio.playBreathPulse(false);
        whisper('Jangan tergesa... atur napas perlahan, jangan panik!', 'urgent', 2.2, 3);
      }
    } else if (calm && S.panic > 15) { S.panic = M.max(8, S.panic - 4.5); audio.playBreathPulse(true); }
  }

  function spawn(k) {
    if (k === 'lemari') {
      S.lemari = { a: true, t: 0.08, sfx: 0.2, cd: 0 }; audio.playWardrobeCreak(S.gaze, 0.35); pingRadar(1);
      whisper('Kreeek... pintu lemari kayu di tengah-kiri bergerak sendiri.', '', 3.6);
    } else if (k === 'pintu') {
      S.pintu = { a: true, t: 0.08, sfx: 0.3, cd: 0 }; audio.playDoorRattle(S.gaze, 0.4); pingRadar(0);
      whisper('Gagang pintu kamar di sebelah kiri bergetar pelan...', '', 3.6);
    } else if (k === 'jendela') {
      S.jendela = { a: true, t: 0.1, sfx: 0.2, cd: 0 }; audio.playWindowTap(S.gaze); pingRadar(2);
      if (proAudio) proAudio.playVocalHorror('distant_sob', relX(2), 0, -0.8, 0.72);
      whisper('Ada ketukan di kaca jendela kanan... jangan menatap ke sana.', '', 3.8);
    } else {
      S.plafon = { a: true, t: 0.14, sfx: 1.4, cd: 0, mad: false }; S.silT = 3.5;
      audio.setCricketsSilent(true); audio.playGamelanWarning(S.gaze, false); pingRadar(3);
      if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, 1.4, 0.1, 0.88);
      vib([30, 50, 30]);
      whisper('Jangkrik mendadak diam... terdengar gamelan pelan dari atas plafon. PEJAMKAN MATA!', 'urgent', 4.6);
    }
  }

  function updateDirector(dt) {
    var p = S.progress, hm = S.hard ? 1.24 : 1.0;
    ['pintu', 'lemari', 'jendela', 'plafon'].forEach(function (k) { if (!S[k].a && S[k].cd > 0) S[k].cd -= dt * hm; });

    // Timed Kamar Belakang Rumah Nenek story fragments between 02:30 and 04:30
    if (S.storyIdx < STORY.length && p >= STORY[S.storyIdx].p) {
      var st = STORY[S.storyIdx++];
      whisper(st.t, 'story', 5.6, 1);
      if (st.sfx === 'dog') audio.playDogHowl(S.gaze);
      else if (st.sfx === 'bed') audio.playBedSpringCreak(M.random() > 0.5 ? 0.58 : -0.58);
    }

    // Distant night dog howl atmosphere omen
    if ((S.dogT -= dt) <= 0 && p < 0.88) {
      S.dogT = (S.hard ? 26 : 40) + M.random() * 24;
      if (!S.plafon.a && !S.ketActive) audio.playDogHowl(S.gaze);
    }

    // 5th Threat Twist: "Tekanan Dada & Bisikan Bantal" (wall clock slows -> stops -> bed spring creak -> pillow whisper!)
    if (!S.ketActive && p > (S.hard ? 0.11 : 0.16) && p < 0.93) {
      if (S.ketWarn > 0) {
        S.ketWarn -= dt;
        if (S.ketWarn <= 0) {
          S.ketActive = true; S.chest = S.hard ? 0.62 : 0.54; S.ketDoa = 0; S.ketSide = M.random() > 0.5 ? 1 : -1;
          audio.playBedSpringCreak(S.ketSide * 0.72);
          audio.playWhisperPan(S.ketSide);
          if (proAudio) proAudio.playVocalHorror('whisper_close', S.ketSide * 0.85, -0.05, 0.55, 0.92);
          vib([85, 55, 110]); shake(false);
          whisper('Per kasur berderit! Ada yang duduk di samping bantalmu—tahan PEJAMKAN MATA + tap NAPAS / DOA 3x!', 'urgent', 5.0, 3);
        }
      } else if ((S.ketCd -= dt * hm * (1 + S.panic / 140)) <= 0) {
        S.ketWarn = 3.2; // 3.2s eerie wall-clock slowdown warning before weight drops onto mattress!
        whisper('Jam dinding melambat... lalu berhenti berdetak...', '', 3.0, 2);
      }
    }

    if ((S.whispT -= dt) <= 0 && p < 0.93) {
      S.whispT = (S.hard ? 16 : 22) + M.random() * 16;
      var wDir = M.random() > 0.5 ? 1 : -1;
      audio.playWhisperPan(wDir);
      if (proAudio) proAudio.playVocalHorror('whisper_close', wDir * 0.95, 0.05, 0.55, 0.74);
      if (!S.metaHint && p > 0.35) { S.metaHint = true; whisper('Jam aslimu sekarang ' + realClock() + '... ada yang berbisik tepat di sebelah bantalmu.', '', 4.4, 2); }
    }

    // Occasional HRTF paranoia false acoustic cues behind the bed!
    if ((S.falseCueT -= dt) <= 0 && p > 0.10 && p < 0.90) {
      S.falseCueT = (S.hard ? 15 : 22) + M.random() * 16;
      if (proAudio && !S.plafon.a && !S.ketActive) {
        var cues = ['handle', 'step_behind', 'creak'];
        proAudio.playFalseCue(cues[M.floor(M.random() * cues.length)]);
      }
    }

    var activeN = (S.pintu.a ? 1 : 0) + (S.lemari.a ? 1 : 0) + (S.jendela.a ? 1 : 0) + (S.plafon.a ? 1 : 0);
    var maxC = S.hard ? (p < 0.15 ? 1 : (p > 0.6 ? 3 : 2)) : (p < 0.25 ? 1 : 2);
    if ((S.dirT -= dt) <= 0 && p < 0.95 && activeN < maxC) {
      var c = [];
      if (!S.lemari.a && S.lemari.cd <= 0) c.push('lemari');
      if (!S.pintu.a && S.pintu.cd <= 0 && p > 0.05) c.push('pintu');
      if (!S.jendela.a && S.jendela.cd <= 0 && p > (S.hard ? 0.12 : 0.18)) c.push('jendela');
      if (!S.plafon.a && S.plafon.cd <= 0 && p > (S.hard ? 0.15 : 0.22)) c.push('plafon');
      if (c.length) {
        spawn(c[M.floor(M.random() * c.length)]);
        S.dirT = lerp(S.hard ? 9.5 : 12.5, S.hard ? 4.8 : 6.5, p) + M.random() * 3.0;
      } else S.dirT = 1.8;
    }

    if (S.silT > 0) S.silT -= dt;
    var sil = S.plafon.a || S.silT > 0 || S.chest > 0.45 || S.ketWarn > 0;
    if (audio.cricketsSilent !== sil && !S.dawnFlag) audio.setCricketsSilent(sil);

    // Antique wall-clock pendulum audio & eerie freeze right before Ketindihan / Plafon!
    var prevFrozen = S.clockFrozen;
    var frozen = S.ketActive || S.plafon.a || (S.ketWarn > 0 && S.ketWarn < 1.15);
    S.clockFrozen = frozen;
    if (frozen && !prevFrozen && !S.dawnFlag && proAudio) {
      proAudio.triggerVacuumSilence(1.5, audio.rainGain);
    }
    S.clockSlow = S.ketWarn > 0 ? clamp(1 - S.ketWarn / 3.2, 0, 1) : (S.plafon.cd < 3 && S.progress > 0.2 ? 0.55 : 0);
    if (!frozen && !S.dawnFlag) {
      var tickGap = 1.0 + S.clockSlow * 1.15;
      S.pendAngle = M.sin(S.elapsed * (M.PI / tickGap)) * (0.28 * (1 - S.clockSlow * 0.45));
      if ((S.clockT -= dt) <= 0) {
        S.clockT = tickGap; S.clockTok = !S.clockTok;
        audio.playClockTick(S.clockTok, S.gaze, S.clockSlow);
      }
    }

    if (p >= 0.9 && !S.dawnFlag) { S.dawnFlag = true; whisper('Langit di balik hordeng mulai membiru keemasan... sebentar lagi Subuh. Bertahanlah!', 'dawn', 5.2, 3); }
  }

  function updateThreats(dt) {
    var shut = S.lid > 0.65, pace = lerp(0.86, 1.24, S.progress) * (S.hard ? 1.26 : 1.0);
    if (S.pintu.a) {
      S.pintu.t += (shut ? 0.072 : (!shut && M.abs(S.gaze) < 0.7 ? 0.024 : 0.04)) * pace * dt;
      if ((S.pintu.sfx -= dt) <= 0) {
        if (S.pintu.t > 0.55) {
          audio.playDoorKnock(S.gaze, S.pintu.t);
          if (proAudio) proAudio.playSpatialKnock(relX(0), 0.1, -0.5, 2, 0.45 + S.pintu.t * 0.35);
        } else audio.playDoorRattle(S.gaze, S.pintu.t);
        pingRadar(0);
        S.pintu.sfx = lerp(4.2, 2.0, S.pintu.t);
      }
      if (S.pintu.t >= 1) { gameOver('pintu'); return; }
    }
    if (S.lemari.a) {
      S.lemari.t += (shut ? 0.078 : (!shut && M.abs(S.gaze - 1) < 0.7 ? 0.026 : 0.044)) * pace * dt;
      if ((S.lemari.sfx -= dt) <= 0) { audio.playWardrobeCreak(S.gaze, S.lemari.t); pingRadar(1); S.lemari.sfx = lerp(4.4, 2.1, S.lemari.t); }
      if (S.lemari.t >= 1) { gameOver('lemari'); return; }
    }
    if (S.jendela.a) {
      var stW = !shut && M.abs(S.gaze - 2) < 0.62;
      if (shut) S.jendela.t -= 0.18 * dt;
      else if (stW) { S.jendela.t += 0.21 * pace * dt; S.panic += 14 * dt; }
      else S.jendela.t -= 0.065 * dt;
      if ((S.jendela.sfx -= dt) <= 0) {
        if (stW || S.jendela.t > 0.5) audio.playWindowScratch(S.gaze, S.jendela.t); else audio.playWindowTap(S.gaze);
        if (proAudio && M.random() < 0.42) proAudio.playVocalHorror('distant_sob', relX(2), 0, -0.8, 0.55 + S.jendela.t * 0.3);
        pingRadar(2);
        S.jendela.sfx = lerp(3.6, 1.7, S.jendela.t);
      }
      if (S.jendela.t <= 0) { S.jendela = { a: false, t: 0, sfx: 0, cd: 18 + M.random() * 14 }; whisper('Ketukan di kaca jendela berhenti. Bayangan di luar menghilang.', '', 3); }
      else if (S.jendela.t >= 1) { gameOver('jendela'); return; }
    }
    if (S.plafon.a) {
      var stC = !shut && S.gaze > 2.38;
      if (shut) S.plafon.t -= (S.plafon.mad ? 0.105 : 0.145) * dt;
      else if (stC) { S.plafon.t += 0.3 * pace * dt; S.panic += 22 * dt; }
      else { S.plafon.t += (S.plafon.mad ? 0.13 : 0.068) * pace * dt; S.panic += 5 * dt; }
      if ((S.plafon.sfx -= dt) <= 0) {
        audio.playPlafonBreath(S.gaze, S.plafon.t); pingRadar(3);
        if (proAudio && (S.plafon.t > 0.32 || S.plafon.mad)) {
          proAudio.playVocalHorror('guttural_groan', clamp(relX(3) * 0.35, -0.8, 0.8), 1.4, 0.1, 0.64 + S.plafon.t * 0.35);
        }
        if (M.random() < 0.32) audio.playGamelanWarning(S.gaze, S.plafon.mad);
        S.plafon.sfx = lerp(3.1, 1.5, S.plafon.t);
      }
      if (S.plafon.t <= 0) { S.plafon = { a: false, t: 0, sfx: 0, cd: 22 + M.random() * 14, mad: false }; whisper('Napas berat di atas plafon menjauh... jangkrik mulai berbunyi lagi.', '', 3.4); }
      else if (S.plafon.t >= 1) { gameOver('plafon'); return; }
    }
    if (S.ketActive) {
      S.chest = clamp(S.chest + (S.hard ? 0.064 : 0.05) * dt, 0, 1);
      S.panic += ((S.hard ? 7.5 : 5.8) + S.chest * 11) * dt;
      S.breathPh += dt * 2.75;
    } else if (S.chest > 0) S.chest = M.max(0, S.chest - 0.3 * dt);

    var maxT = M.max(S.pintu.t, S.lemari.t, S.jendela.t, S.plafon.t);
    if (shut && !S.ketActive) S.panic -= 9.5 * dt;
    else if (maxT > 0.35) S.panic += (maxT - 0.3) * 7.5 * dt;
    else if (!S.ketActive) S.panic -= 2.4 * dt;
    S.panic = clamp(S.panic, 6, 100);
    if (S.panic > S.maxPanic) S.maxPanic = S.panic;
    if (S.panic >= 100) gameOver('panik');
  }

  var lastClk = '';
  function update(dt) {
    if (S.mode !== 'playing' || S.paused) return;
    S.elapsed += dt; S.progress = clamp(S.elapsed / DUR, 0, 1);
    if (S.progress >= 1) { victory(); return; }

    // Opt-In Gyroscope Look: smoothly map normX (-1..+1) across the 4 panoramic bedroom zones (0..3)
    if (gyro && gyro.hasSignal() && !drag) {
      var gx = gyro.getNormX();
      if (S.gyroManual && M.abs(gx - S.lastGyroX) > 0.045) S.gyroManual = false;
      if (!S.gyroManual) {
        var gyroZone = clamp((gx + 1) * 1.5, 0, 3);
        S.targetGaze = lerp(S.targetGaze, gyroZone, clamp(dt * (S.ketActive ? 4.5 : 9.0), 0, 1));
        S.lastGyroX = gx;
      }
    }

    S.gaze = lerp(S.gaze, S.targetGaze, clamp(dt * (S.ketActive ? 2.6 : 5.4), 0, 1));
    var tLid = S.holdEyes ? 1 : 0;
    if (!S.holdEyes) {
      if ((S.nextBlink -= dt) <= 0) { S.autoBlink = 1; S.nextBlink = 4.5 + M.random() * 5.5; }
      if (S.autoBlink > 0) { S.autoBlink = M.max(0, S.autoBlink - dt * 5.2); tLid = M.max(tLid, M.sin(S.autoBlink * M.PI) * 0.92); }
    }
    S.lid = lerp(S.lid, tLid, clamp(dt * (S.holdEyes ? 7.5 : 5.2), 0, 1));
    if (S.flashT > 0) S.flashT = M.max(0, S.flashT - dt);
    if (S.flashCd > 0) S.flashCd = M.max(0, S.flashCd - dt);
    if (darkAdapt) darkAdapt.update(dt);
    if (peripheral && S.lid < 0.35 && !S.holdEyes) {
      var lookSide = (S.targetGaze < S.gaze - 0.12 || S.gaze < 0.35) ? -1
        : ((S.targetGaze > S.gaze + 0.12 || S.gaze > 2.65) ? 1 : 0);
      peripheral.update(dt, S.panic / 100, lookSide);
    }

    updateDirector(dt); updateThreats(dt);
    if (S.mode !== 'playing') return;

    // Opt-In Microphone Terror Sensor: breathing/noise during Plafon or Ketindihan spikes Panic!
    if (mic && mic.isEnabled()) {
      var mRes = mic.sample(dt);
      if (S.micSpikeT > 0) S.micSpikeT = M.max(0, S.micSpikeT - dt);
      if (E.hudMicDot) {
        E.hudMicDot.classList.remove('hidden');
        E.hudMicDot.style.transform = 'scale(' + (0.85 + mRes.level * 0.78).toFixed(2) + ')';
        if (mRes.spiked) S.micSpikeT = 0.75;
        E.hudMicDot.classList.toggle('spiked', S.micSpikeT > 0);
      }
      if (mRes.spiked && (S.plafon.a || S.ketActive)) {
        S.panic = clamp(S.panic + 15, 6, 100);
        if (S.panic > S.maxPanic) S.maxPanic = S.panic;
        if (S.plafon.a) S.plafon.t = M.min(0.95, S.plafon.t + 0.10);
        whisper('Ssshh... ia mendengar napasmu...', 'urgent', 3.6, 3);
        if (proAudio) proAudio.playVocalHorror('whisper_close', 0, 0.25, 0.45, 0.9);
        vib([45, 35, 65]); shake(false);
        if (S.panic >= 100) { gameOver(S.plafon.a ? 'plafon' : 'panik'); return; }
      }
    }

    var ten = clamp(M.max(S.panic / 100, S.chest * 0.9, S.plafon.t * 0.85, S.lemari.t * 0.75, S.pintu.t * 0.75), 0, 1);
    var bpm = M.round(lerp(64, 168, clamp(S.panic / 100 + S.chest * 0.3, 0, 1)));
    if ((S.heartT -= dt) <= 0) {
      S.heartT = 60 / bpm;
      if (ten > 0.22 || S.holdEyes) audio.playHeartbeat(ten);
      E.hDot.classList.add('beat'); setTimeout(function () { E.hDot.classList.remove('beat'); }, 130);
      if (ten > 0.68) vib([24, 65, 16]);
    }
    audio.updateMix({ tension: ten, chestPressure: S.chest, eyelidClose: S.lid, gaze: S.gaze });
    if (proAudio) proAudio.setInfrasound(S.panic / 100);

    var clk = gameClock(S.progress);
    if (clk !== lastClk && !S.clockFrozen) { lastClk = clk; E.hudClock.textContent = clk; document.title = clk + ' — KETINDIHAN'; }
    E.hudClock.classList.toggle('frozen', S.clockFrozen);
    var zi = clamp(M.round(S.gaze), 0, 3);
    E.hudZone.textContent = ZONES[zi];
    for (var i = 0; i < E.dots.length; i++) E.dots[i].classList.toggle('active', i === zi);
    // Directional Visual Audio-Radar (accessible spatial threat edge pulses + gaze cue hints)
    var leftT = 0, rightT = 0;
    if (S.pintu.a) { if (0 < S.gaze - 0.5) leftT = M.max(leftT, 0.28 + S.pintu.t * 0.72); }
    if (S.lemari.a) {
      if (1 < S.gaze - 0.5) leftT = M.max(leftT, 0.28 + S.lemari.t * 0.72);
      else if (1 > S.gaze + 0.5) rightT = M.max(rightT, 0.28 + S.lemari.t * 0.72);
    }
    if (S.jendela.a) {
      if (2 < S.gaze - 0.5) leftT = M.max(leftT, 0.24 + S.jendela.t * 0.65);
      else if (2 > S.gaze + 0.5) rightT = M.max(rightT, 0.24 + S.jendela.t * 0.65);
    }
    var topT = S.plafon.a ? clamp(0.36 + S.plafon.t * 0.64, 0, 1) : 0;
    var rPulse = 0.78 + 0.22 * M.sin(S.elapsed * 5.2);
    E.radarL.style.opacity = (leftT * rPulse).toFixed(2);
    E.radarR.style.opacity = (rightT * rPulse).toFixed(2);
    E.radarT.style.opacity = (topT * (0.72 + 0.28 * M.sin(S.elapsed * 6.5))).toFixed(2);

    E.gL.classList.toggle('dim', S.gaze < 0.15 && leftT < 0.1);
    E.gR.classList.toggle('dim', S.gaze > 2.85 && rightT < 0.1);
    E.gL.classList.toggle('threat-hint', leftT > 0.2 && S.gaze > 0.25);
    E.gR.classList.toggle('threat-hint', rightT > 0.2 && S.gaze < 2.75);

    E.bpm.textContent = bpm; E.bpmBox.classList.toggle('high', bpm >= 122);
    E.barPanic.style.width = M.round(S.panic) + '%';

    var showK = S.ketActive || S.chest > 0.05;
    E.game.classList.toggle('ketindihan-pulse', S.chest > 0.22);
    E.chestRow.classList.toggle('hidden', !showK); E.doaGuide.classList.toggle('hidden', !showK);
    E.btnBreath.classList.toggle('pulse-need', showK);
    if (showK) {
      E.barChest.style.width = M.round(S.chest * 100) + '%';
      E.doaRing.style.transform = 'scale(' + (0.72 + M.sin(S.breathPh) * 0.28).toFixed(3) + ')';
      for (var d = 0; d < E.doaSteps.length; d++) E.doaSteps[d].classList.toggle('done', d < S.ketDoa);
      E.doaPrompt.textContent = S.holdEyes
        ? 'DOA ' + S.ketDoa + '/3 — TAP NAPAS PERLAHAN'
        : 'TAHAN PEJAMKAN MATA + TAP DOA (' + S.ketDoa + '/3)';
      E.breathSub.textContent = 'DOA ' + S.ketDoa + '/3';
    } else E.breathSub.textContent = 'TENANG';

    // Pulsing visual guidance on PEJAMKAN MATA when Penunggu Plafon is active!
    E.btnEyes.classList.toggle('urgent-close', S.plafon.a && !S.holdEyes);

    if (S.flashCd > 0) {
      E.btnFlash.classList.add('cooldown'); E.btnFlash.classList.remove('flash-ready', 'danger-lock', 'danger-warn');
      E.cdTxt.textContent = M.ceil(S.flashCd) + 'd'; E.cdBar.style.transform = 'scaleX(' + (1 - S.flashCd / S.flashMax).toFixed(3) + ')';
    } else {
      E.btnFlash.classList.remove('cooldown');
      E.btnFlash.classList.toggle('danger-lock', S.chest > 0.62);
      E.btnFlash.classList.toggle('danger-warn', S.plafon.a && S.chest <= 0.62);
      E.btnFlash.classList.toggle('flash-ready', S.chest <= 0.62 && !S.plafon.a);
      E.cdTxt.textContent = S.chest > 0.62 ? 'KAKU' : (S.plafon.a ? 'JANGAN!' : 'SIAP');
      E.cdBar.style.transform = 'scaleX(1)';
    }
    E.eyesLbl.textContent = S.holdEyes ? 'MATA TERTUTUP' : 'PEJAMKAN MATA';
    E.eyesSub.textContent = S.holdEyes ? 'LEPAS UNTUK BUKA' : 'TAHAN';
    if (S.elapsed > S.whispEnd && E.whisper.style.opacity !== '0') E.whisper.style.opacity = '0';
    E.hudTop.style.opacity = (1 - S.lid * 0.48).toFixed(2);
  }

  // ==================== 2D BEDROOM RENDERER ====================
  function render() {
    var t = S.elapsed, pn = S.panic / 100, fl = S.flashT > 0 ? M.pow(clamp(S.flashT / 1.05, 0, 1), 0.7) : 0;
    var dawn = S.progress > 0.84 ? clamp((S.progress - 0.84) / 0.16, 0, 1) : 0;
    var bobY = M.sin(t * lerp(1.6, 4.4, pn)) * lerp(2.2, 5.0, pn);
    var tX = pn > 0.45 ? (M.random() - 0.5) * (pn - 0.45) * 6.5 : 0;
    var tY = pn > 0.45 ? (M.random() - 0.5) * (pn - 0.45) * 5.0 : 0;
    var up = clamp((S.gaze - 1.8) / 1.2, 0, 1) * 42, scX = (S.gaze / 3) * (PW - CW);

    ctx.fillStyle = '#04060a'; ctx.fillRect(0, 0, CW, CH);
    ctx.save(); ctx.translate(M.round(-scX + tX), M.round(bobY + up + tY));

    var cY = 128, fY = 518;
    var cg = ctx.createLinearGradient(0, -50, 0, cY);
    cg.addColorStop(0, '#020306');
    cg.addColorStop(1, dawn > 0 ? rgba(28, 36, 52, 0.95) : '#080b12');
    ctx.fillStyle = cg; ctx.fillRect(0, -60, PW, cY + 60);
    if (FX) FX.applyGrunge(ctx, 0, -60, PW, cY + 60, 'plaster', 0.4, 19);

    // Wall wash: cool moonlight shifts into warm golden-blue Subuh sunrise glow near window
    var wg = ctx.createRadialGradient(745, 290, 26, 745, 310, 500);
    if (dawn > 0) {
      wg.addColorStop(0, rgba(M.round(52 + dawn * 115), M.round(74 + dawn * 86), M.round(108 + dawn * 40), 0.56 + dawn * 0.24));
      wg.addColorStop(0.55, rgba(M.round(16 + dawn * 30), M.round(22 + dawn * 28), M.round(36 + dawn * 30), 0.92));
    } else {
      wg.addColorStop(0, 'rgba(32,48,76,.48)');
      wg.addColorStop(0.55, 'rgba(13,18,28,.92)');
    }
    wg.addColorStop(1, '#06080d');
    ctx.fillStyle = wg; ctx.fillRect(0, cY, PW, fY - cY);
    if (FX) FX.applyGrunge(ctx, 0, cY, PW, fY - cY, 'plaster', 0.44, 37);

    ctx.strokeStyle = 'rgba(255,255,255,.018)'; ctx.lineWidth = 1;
    for (var wx = 40; wx < PW; wx += 72) { ctx.beginPath(); ctx.moveTo(wx, cY); ctx.lineTo(wx, fY); ctx.stroke(); }

    // Moonlit swaying tree-branch shadows projected onto bedroom wall beside/left of window
    drawWallBranchShadows(540, 225, t, dawn);

    // Ceiling rafters (kaso kayu plafon)
    ctx.fillStyle = '#05070b'; ctx.fillRect(0, cY - 8, PW, 12);
    for (var bx = 60; bx < PW; bx += 195) {
      ctx.fillStyle = 'rgba(25,34,48,.35)';
      ctx.beginPath(); ctx.moveTo(bx, cY - 6); ctx.lineTo(bx + 18, cY - 6); ctx.lineTo(bx + 44, -60); ctx.lineTo(bx + 18, -60); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#040508'; ctx.fillRect(0, fY, PW, 200);
    if (FX) FX.applyGrunge(ctx, 0, fY, PW, 200, 'wood', 0.3, 71);
    ctx.fillStyle = '#0c1018'; ctx.fillRect(0, fY - 5, PW, 6);

    drawDoor(66, 178, 152, 338, t, fl);
    drawWardrobe(348, 156, 172, 360, t, fl);
    drawWallClock(582, 198, fl);
    drawWindow(650, 176, 186, 265, t, fl, dawn);
    drawPlafon(930, cY, t, fl);
    ctx.restore();

    // Pale-blue LAYAR HP flash cone + floating dust motes revealed in the beam!
    if (fl > 0.01) {
      var cn = ctx.createRadialGradient(180, 410, 14, 180, 285, 345);
      cn.addColorStop(0, rgba(185, 228, 255, fl * 0.46));
      cn.addColorStop(0.5, rgba(118, 182, 242, fl * 0.24));
      cn.addColorStop(1, 'rgba(25,55,95,0)');
      ctx.fillStyle = cn; ctx.fillRect(0, 0, CW, CH);
    }
    drawDustMotes(t, fl, dawn);

    // Warm golden-blue Subuh sunrise atmospheric haze breaking across the room
    if (dawn > 0.02) {
      var dg = ctx.createLinearGradient(0, 0, CW, CH * 0.85);
      dg.addColorStop(0, rgba(95, 145, 205, dawn * 0.14));
      dg.addColorStop(0.55, rgba(235, 176, 102, dawn * 0.16));
      dg.addColorStop(1, rgba(250, 202, 132, dawn * 0.06));
      ctx.fillStyle = dg; ctx.fillRect(0, 0, CW, CH);
    }

    // Foreground blanket silhouette (sags visibly on one side when unseen weight sits on bed!)
    ctx.save(); ctx.translate(0, M.round(bobY * 0.55));
    var sagL = S.chest > 0.05 && S.ketSide < 0 ? S.chest * 34 : 0;
    var sagR = S.chest > 0.05 && S.ketSide >= 0 ? S.chest * 34 : 0;
    ctx.fillStyle = '#040509'; ctx.beginPath(); ctx.moveTo(-20, CH + 20); ctx.lineTo(-20, CH - 135 + sagL);
    ctx.quadraticCurveTo(90, CH - 165 + sagL * 1.15, 187, CH - 144 + (sagL + sagR) * 0.35);
    ctx.quadraticCurveTo(288, CH - 126 + sagR * 1.15, CW + 20, CH - 146 + sagR);
    ctx.lineTo(CW + 20, CH + 20); ctx.closePath(); ctx.fill();
    if (FX) {
      ctx.save(); ctx.clip();
      FX.applyGrunge(ctx, -20, CH - 180, CW + 40, 220, 'fabric', 0.48 + fl * 0.16, 53);
      ctx.restore();
    }
    ctx.strokeStyle = dawn > 0
      ? rgba(215, 182, 142, 0.14 + dawn * 0.22)
      : rgba(110, 145, 190, 0.08 + fl * 0.18);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, CH - 138 + sagL); ctx.quadraticCurveTo(90, CH - 164 + sagL * 1.15, 187, CH - 143 + (sagL + sagR) * 0.35);
    ctx.quadraticCurveTo(288, CH - 125 + sagR * 1.15, CW, CH - 145 + sagR); ctx.stroke();
    ctx.restore();

    // Rare silent 0.35s peripheral edge apparition when eyes are open
    if (peripheral && S.lid < 0.5) peripheral.draw(ctx, CW, CH, t);

    // Heavy Chest-Pressure / Ketindihan peripheral crimson-dark arterial pulse + dark weight
    if (S.chest > 0.02) {
      var cp = S.chest, pls = 0.72 + M.sin(t * 7.8) * 0.28;
      var kg = ctx.createRadialGradient(180, 268, 52 * (1 - cp * 0.52), 180, 307, 345);
      kg.addColorStop(0, 'rgba(0,0,0,0)');
      kg.addColorStop(0.58, rgba(46, 5, 16, cp * 0.42 * pls));
      kg.addColorStop(0.84, rgba(96, 8, 22, cp * 0.58 * pls));
      kg.addColorStop(1, rgba(6, 0, 8, cp * 0.94));
      ctx.fillStyle = kg; ctx.fillRect(0, 0, CW, CH);
      ctx.fillStyle = rgba(2, 1, 5, cp * 0.72);
      ctx.beginPath(); ctx.ellipse(180, CH - 72, 170, 96 + cp * 58, 0, 0, M.PI * 2); ctx.fill();
    }

    // Real eye dark adaptation after harsh pale-blue LAYAR HP flash
    if (darkAdapt) {
      var flv = darkAdapt.getFlash();
      darkAdapt.draw(ctx, CW, CH, 'rgba(176, 222, 255, ' + (flv * 0.48).toFixed(3) + ')');
    }

    // Deep Nocturnal Chiaroscuro film grain, scanlines & optical vignette (before eyelid vignette!)
    if (FX) {
      FX.drawPostFX(ctx, CW, CH, t, pn, 'chiaroscuro');
    } else {
      var vs = 0.48 + pn * 0.44, vig = ctx.createRadialGradient(180, 288, lerp(135, 62, pn), 180, 307, 360);
      vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(0.7, rgba(4, 3, 6, vs * 0.55));
      vig.addColorStop(1, pn > 0.65 ? rgba(56, 6, 10, clamp(vs, 0, 0.96)) : rgba(1, 2, 4, clamp(vs, 0, 0.95)));
      ctx.fillStyle = vig; ctx.fillRect(0, 0, CW, CH);
    }

    if (S.lid > 0.01) drawEyelids(S.lid, t, pn);
  }

  function drawWallBranchShadows(wx, wy, t, dawn) {
    var winTh = S.jendela.a ? S.jendela.t : 0;
    var sw = winTh > 0.1 ? 0.4 : M.sin(t * 1.15) * 11;
    var alpha = 0.24 + dawn * 0.12;
    ctx.save();
    ctx.strokeStyle = rgba(2, 4, 9, alpha);
    ctx.fillStyle = rgba(2, 4, 9, alpha * 0.85);
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(wx + 95, wy + 185); ctx.quadraticCurveTo(wx + 32 + sw * 0.5, wy + 95, wx - 28 + sw, wy + 16); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(wx + 46 + sw * 0.4, wy + 115); ctx.quadraticCurveTo(wx + 8 + sw * 0.9, wy + 96, wx - 42 + sw * 1.2, wy + 112); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 24 + sw * 0.6, wy + 72); ctx.quadraticCurveTo(wx + 58 + sw * 0.8, wy + 40, wx + 86 + sw, wy + 22); ctx.stroke();
    // Projected swaying leaf silhouettes
    for (var l = 0; l < 5; l++) {
      var lx = wx - 24 + l * 24 + sw * (1.1 - l * 0.12), ly = wy + 34 + (l % 3) * 32;
      ctx.beginPath(); ctx.ellipse(lx, ly, 16, 5, -0.5 + l * 0.22, 0, M.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawDustMotes(t, fl, dawn) {
    // Motes glow dimly near moonlight/dawn and brightly inside LAYAR HP flash cone
    var nearWin = clamp(1 - M.abs(S.gaze - 2.0) * 0.85, 0, 1);
    var baseVis = nearWin * (0.14 + dawn * 0.22) + fl * 0.72;
    if (baseVis < 0.04) return;
    for (var i = 0; i < DUST.length; i++) {
      var d = DUST[i];
      var px = (d.x + t * d.vx + M.sin(t * 0.9 + d.ph) * 14 + CW * 4) % CW;
      var py = 60 + ((d.y + t * d.vy + CH * 4) % 440);
      var dist = M.hypot(px - 180, py - 305);
      var coneMul = fl > 0.01 ? clamp(1 - dist / 260, 0, 1) * fl : 0;
      var a = clamp(nearWin * 0.12 + coneMul * 0.68, 0, 0.75) * (0.65 + 0.35 * M.sin(t * 2.5 + d.ph));
      if (a < 0.03) continue;
      ctx.fillStyle = fl > 0.05 ? rgba(196, 232, 255, a) : (dawn > 0 ? rgba(250, 214, 158, a) : rgba(168, 200, 236, a));
      ctx.beginPath(); ctx.arc(px, py, d.r + coneMul * 0.65, 0, M.PI * 2); ctx.fill();
    }
  }

  function drawDoor(x, y, w, h, t, fl) {
    var th = S.pintu.a ? S.pintu.t : 0, lit = 0.08 + fl * 0.25;
    // Slight wooden frame tremor during rattle
    var vibX = th > 0.06 && th < 0.45 ? M.sin(t * 48) * 1.1 : 0;
    ctx.save(); ctx.translate(vibX, 0);

    // Outer wooden door frame with bevel
    ctx.fillStyle = '#090b10'; ctx.fillRect(x - 11, y - 11, w + 22, h + 11);
    ctx.strokeStyle = rgba(85, 95, 118, 0.12 + fl * 0.16); ctx.lineWidth = 1; ctx.strokeRect(x - 10, y - 10, w + 20, h + 10);

    // Warm hallway light spill on floor beneath door crack!
    var hallGlow = ctx.createLinearGradient(x, y + h - 4, x, y + h + 30);
    hallGlow.addColorStop(0, rgba(226, 178, 108, 0.34 + fl * 0.06));
    hallGlow.addColorStop(0.5, rgba(175, 132, 74, 0.12));
    hallGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hallGlow;
    ctx.beginPath(); ctx.moveTo(x + 4, y + h - 2); ctx.lineTo(x + w - 4, y + h - 2);
    ctx.lineTo(x + w + 18, y + h + 28); ctx.lineTo(x - 18, y + h + 28); ctx.closePath(); ctx.fill();

    // Bright thin warm amber hallway light crack under the door
    ctx.fillStyle = rgba(238, 194, 124, 0.56);
    ctx.fillRect(x + 4, y + h - 4, w - 8, 4.5);

    // Pair of dark shadow feet visibly sliding across & stopping right in front of the door!
    if (th > 0.03) {
      var slide = clamp((th - 0.03) / 0.2, 0, 1);
      var ease = 1 - M.pow(1 - slide, 3);
      var swayF = slide >= 0.99 ? M.sin(t * 2.2) * 1.8 : 0;
      var fCenter = lerp(x - 18, x + w * 0.52, ease) + swayF;
      ctx.fillStyle = '#030305';
      // Left & right dark shadow feet blocking the warm crack + casting shadow bars onto floor spill
      ctx.fillRect(fCenter - 26, y + h - 5, 20, 6);
      ctx.fillRect(fCenter + 6, y + h - 5, 20, 6);
      ctx.fillStyle = 'rgba(3,4,6,.72)';
      ctx.beginPath(); ctx.moveTo(fCenter - 26, y + h); ctx.lineTo(fCenter - 6, y + h); ctx.lineTo(fCenter - 12, y + h + 24); ctx.lineTo(fCenter - 36, y + h + 24); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(fCenter + 6, y + h); ctx.lineTo(fCenter + 26, y + h); ctx.lineTo(fCenter + 34, y + h + 24); ctx.lineTo(fCenter + 10, y + h + 24); ctx.closePath(); ctx.fill();
    }

    // Cracked-open dark gap on right edge as door threat escalates
    var cW = th > 0.35 ? clamp((th - 0.35) * 72, 0, 46) : 0;
    if (cW > 1) {
      ctx.fillStyle = '#010102'; ctx.fillRect(x + w - cW, y, cW, h);
      // Warm hallway rim sliver behind figure
      ctx.fillStyle = rgba(215, 168, 98, 0.16); ctx.fillRect(x + w - 2, y + 6, 2, h - 10);
      // Uncanny 6 FPS Chiaroscuro tall shadow apparition peering through the cracked doorway!
      if (FX) {
        ctx.save(); ctx.beginPath(); ctx.rect(x + w - cW, y, cW, h); ctx.clip();
        FX.drawChiaroscuroGhost(
          ctx, x + w - cW * 0.45, y + 178, 1.32 + th * 0.44, 'shadow_tall', t,
          clamp((th - 0.32) * 1.45 + fl * 0.42, 0.22, 0.96),
          { fps: 6, scream: th > 0.72, jitter: 0.9 + th * 0.75 }
        );
        ctx.restore();
      } else if (th > 0.62) {
        ctx.fillStyle = rgba(220, 234, 250, clamp((th - 0.62) * 2.2, 0, 0.85));
        ctx.beginPath(); ctx.arc(x + w - cW * 0.45, y + 108, 2.4, 0, M.PI * 2); ctx.fill();
      }
      // Gaunt pale fingers curling around the cracked door edge
      ctx.fillStyle = rgba(176, 188, 208, 0.32 + fl * 0.55);
      for (var f = 0; f < 4; f++) {
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + w - cW - 7, y + 146 + f * 9, 12, 4.2, 2) : ctx.rect(x + w - cW - 7, y + 146 + f * 9, 12, 4.2); ctx.fill();
      }
    }

    // Wooden door leaf + tactile procedural wood grunge
    var lW = w - cW;
    ctx.fillStyle = 'rgb(' + M.round(17 + lit * 42) + ',' + M.round(14 + lit * 36) + ',' + M.round(16 + lit * 44) + ')';
    ctx.fillRect(x, y, lW, h - 4);
    if (FX) FX.applyGrunge(ctx, x, y, lW, h - 4, 'wood', 0.45 + fl * 0.14, 29);
    // Subtle vertical wood grain
    ctx.strokeStyle = rgba(4, 4, 6, 0.35); ctx.lineWidth = 1;
    for (var gx = x + 12; gx < x + lW - 8; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, y + 4); ctx.lineTo(gx, y + h - 8); ctx.stroke(); }

    // Recessed wooden panels
    ctx.strokeStyle = 'rgba(6,7,10,.82)'; ctx.lineWidth = 2.2;
    if (lW > 42) {
      ctx.strokeRect(x + 16, y + 22, lW - 32, 118);
      ctx.strokeRect(x + 16, y + 166, lW - 32, 134);
      ctx.strokeStyle = rgba(120, 135, 162, 0.08 + fl * 0.16); ctx.lineWidth = 1;
      ctx.strokeRect(x + 20, y + 26, lW - 40, 110);
      ctx.strokeRect(x + 20, y + 170, lW - 40, 126);
    }

    // Rattling brass door handle + metallic escutcheon plate
    ctx.fillStyle = rgba(95, 86, 68, 0.48 + fl * 0.35);
    ctx.fillRect(x + lW - 23, y + 162, 11, 42);
    ctx.save(); ctx.translate(x + lW - 18, y + 172);
    var rattle = th > 0.05 ? (M.sin(t * 42) * 0.24 + M.sin(t * 19) * 0.18) * (0.45 + th * 0.9) : 0;
    ctx.rotate(rattle);
    ctx.fillStyle = rgba(162, 146, 112, 0.55 + fl * 0.4);
    ctx.fillRect(-18, -3, 20, 6);
    ctx.fillStyle = rgba(235, 224, 195, 0.35 + fl * 0.45);
    ctx.fillRect(-17, -2.5, 16, 1.5);
    ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, M.PI * 2); ctx.fill();
    ctx.restore();

    // Keyhole (warm hallway slit blocked when shadow stands right outside)
    ctx.fillStyle = th > 0.18 ? '#020203' : rgba(220, 178, 115, 0.38);
    ctx.beginPath(); ctx.arc(x + lW - 17.5, y + 190, 2.2, 0, M.PI * 2); ctx.fill();
    ctx.fillRect(x + lW - 19, y + 191, 3, 7);
    ctx.restore();
  }

  function drawWardrobe(x, y, w, h, t, fl) {
    var th = S.lemari.a ? S.lemari.t : 0, lit = 0.08 + fl * 0.28, dW = w * 0.49;

    // Carved Javanese antique crown molding with arch peak
    var woodCol = 'rgb(' + M.round(20 + lit * 44) + ',' + M.round(14 + lit * 32) + ',' + M.round(13 + lit * 34) + ')';
    ctx.fillStyle = woodCol;
    ctx.fillRect(x - 10, y - 14, w + 20, 16);
    ctx.beginPath(); ctx.moveTo(x - 5, y - 14); ctx.quadraticCurveTo(x + w * 0.5, y - 34, x + w + 5, y - 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(135, 118, 96, 0.16 + fl * 0.22); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x + w * 0.5, y - 15, 14, M.PI, 0); ctx.stroke();

    // Pitch-black wardrobe interior cavity
    ctx.fillStyle = '#020204'; ctx.fillRect(x, y, w, h);

    // Faint hanging clothes inside the dark wardrobe gap (sway as shadow shifts behind them!)
    if (th > 0.05) {
      var clothSway = M.sin(t * 2.1) * (2 + th * 4);
      ctx.save(); ctx.beginPath(); ctx.rect(x + dW - 4, y + 6, w - dW, h - 12); ctx.clip();
      // Closet rod
      ctx.strokeStyle = rgba(90, 96, 112, 0.22 + fl * 0.28); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + dW, y + 36); ctx.lineTo(x + w - 4, y + 36); ctx.stroke();
      // Draped ghostly garments / daster silhouettes
      for (var c = 0; c < 3; c++) {
        var cx = x + dW + 14 + c * 22;
        ctx.fillStyle = rgba(26 + c * 7, 30 + c * 8, 42 + c * 10, 0.34 + fl * 0.35);
        ctx.beginPath();
        ctx.moveTo(cx, y + 38);
        ctx.lineTo(cx - 10 + clothSway * 0.4, y + 62);
        ctx.lineTo(cx - 13 + clothSway, y + 195 + (c % 2) * 35);
        ctx.lineTo(cx + 12 + clothSway, y + 192 + (c % 2) * 30);
        ctx.lineTo(cx + 10 + clothSway * 0.4, y + 62);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // Left closed carved wooden door + antique dusty mirror panel + wood grunge
    ctx.fillStyle = 'rgb(' + M.round(23 + lit * 44) + ',' + M.round(16 + lit * 34) + ',' + M.round(16 + lit * 38) + ')';
    ctx.fillRect(x + 2, y + 4, dW - 3, h - 8);
    if (FX) FX.applyGrunge(ctx, x + 2, y + 4, dW - 3, h - 8, 'wood', 0.48 + fl * 0.14, 41);
    // Carved decorative wood trim on left door
    ctx.strokeStyle = 'rgba(6,5,7,.78)'; ctx.lineWidth = 2;
    ctx.strokeRect(x + 9, y + 14, dW - 18, 240);
    ctx.strokeRect(x + 9, y + 266, dW - 18, 76);
    ctx.strokeStyle = rgba(135, 118, 98, 0.1 + fl * 0.18); ctx.lineWidth = 1;
    ctx.strokeRect(x + 13, y + 271, dW - 26, 66);

    var mg = ctx.createLinearGradient(x + 14, y + 26, x + dW - 12, y + 240);
    mg.addColorStop(0, rgba(65, 92, 128, 0.18 + fl * 0.38)); mg.addColorStop(0.5, 'rgba(15,22,34,.45)'); mg.addColorStop(1, rgba(45, 64, 92, 0.14 + fl * 0.26));
    ctx.fillStyle = mg; ctx.fillRect(x + 15, y + 24, dW - 30, 220);

    // Uncanny 6 FPS Chiaroscuro peeker emerging between hanging clothes!
    if (th > 0.18) {
      var ln = clamp((th - 0.18) / 0.82, 0, 1);
      if (FX) {
        ctx.save(); ctx.beginPath(); ctx.rect(x + dW - 6, y + 4, w - dW + 4, h - 8); ctx.clip();
        FX.drawChiaroscuroGhost(
          ctx, x + w * 0.71 - ln * 12, y + 138 + ln * 20, 0.96 + ln * 0.54, 'peeker_face', t,
          clamp(0.26 + ln * 0.74 + fl * 0.48, 0, 0.98),
          { fps: 6, hands: true, scream: th > 0.66, tilt: -0.14, jitter: 0.8 + ln }
        );
        ctx.restore();
      } else {
        ctx.fillStyle = '#010103';
        ctx.beginPath(); ctx.ellipse(x + w * 0.72 - ln * 14, y + 126 + ln * 24, 24 + ln * 14, 34 + ln * 18, -0.15, 0, M.PI * 2); ctx.fill();
        ctx.fillRect(x + w * 0.60 - ln * 18, y + 150, 48 + ln * 24, 198);
      }
    }

    // Right carved door swinging smoothly open + clipped procedural wood grunge
    var op = clamp(th * 0.95, 0.04, 0.95), sW = dW * (1 - op * 0.68), sS = op * 22;
    var edgeX = x + w - 2 - sW;
    ctx.fillStyle = 'rgb(' + M.round(25 + lit * 48) + ',' + M.round(18 + lit * 38) + ',' + M.round(18 + lit * 42) + ')';
    ctx.beginPath(); ctx.moveTo(x + w - 2, y + 4); ctx.lineTo(edgeX, y + 4 + sS * 0.35);
    ctx.lineTo(edgeX, y + h - 4 + sS * 0.55); ctx.lineTo(x + w - 2, y + h - 4); ctx.closePath(); ctx.fill();
    if (FX) {
      ctx.save(); ctx.clip();
      FX.applyGrunge(ctx, edgeX, y, sW + 4, h + sS, 'wood', 0.48 + fl * 0.14, 47);
      ctx.restore();
    }

    // Carved panels on swinging right door
    if (sW > 24) {
      ctx.strokeStyle = 'rgba(6,5,7,.72)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + w - 10, y + 20); ctx.lineTo(edgeX + 8, y + 20 + sS * 0.35);
      ctx.lineTo(edgeX + 8, y + 245 + sS * 0.45); ctx.lineTo(x + w - 10, y + 245); ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w - 10, y + 266); ctx.lineTo(edgeX + 8, y + 266 + sS * 0.48);
      ctx.lineTo(edgeX + 8, y + 340 + sS * 0.52); ctx.lineTo(x + w - 10, y + 340); ctx.closePath(); ctx.stroke();
    }
    ctx.strokeStyle = rgba(125, 148, 182, 0.1 + fl * 0.24); ctx.lineWidth = 1.4; ctx.stroke();

    // Brass knob & keyhole
    ctx.fillStyle = rgba(162, 144, 106, 0.48 + fl * 0.42);
    ctx.beginPath(); ctx.arc(edgeX + 9, y + 178 + sS * 0.4, 3.6, 0, M.PI * 2); ctx.fill();

    // Pale clutching fingers slowly curling around the wooden door edge!
    if (th > 0.2) {
      var grip = clamp((th - 0.2) / 0.45, 0, 1);
      var fBaseY = y + 148 + sS * 0.38;
      for (var k = 0; k < 4; k++) {
        var fCurl = clamp(grip * 1.4 - k * 0.16, 0, 1);
        if (fCurl <= 0.05) continue;
        var fLen = 5 + fCurl * 9;
        var fy = fBaseY + k * 9.5;
        ctx.fillStyle = rgba(186, 198, 218, (0.34 + grip * 0.42 + fl * 0.35) * fCurl);
        ctx.beginPath();
        ctx.moveTo(edgeX - 2, fy);
        ctx.lineTo(edgeX + fLen, fy + 1.5);
        ctx.lineTo(edgeX + fLen - 1.5, fy + 5.2);
        ctx.lineTo(edgeX - 2, fy + 4.5);
        ctx.closePath(); ctx.fill();
        // Faint knuckle crease
        ctx.fillStyle = 'rgba(20,24,32,.48)';
        ctx.fillRect(edgeX + fLen * 0.52, fy + 1, 1.4, 3.5);
      }
    }
  }

  function drawWallClock(x, y, fl) {
    // Antique wooden pendulum wall clock between Wardrobe & Window (freezes when Ketindihan/Plafon hits!)
    ctx.fillStyle = '#0a0808';
    ctx.fillRect(x - 16, y - 22, 32, 74);
    ctx.strokeStyle = rgba(120, 102, 80, 0.22 + fl * 0.3); ctx.lineWidth = 1.4;
    ctx.strokeRect(x - 16, y - 22, 32, 74);
    // Pale antique clock face
    ctx.fillStyle = rgba(175, 168, 148, 0.2 + fl * 0.34);
    ctx.beginPath(); ctx.arc(x, y - 4, 12, 0, M.PI * 2); ctx.fill();
    // Hands frozen near 03:00 or creeping with game time
    var minAng = S.clockFrozen ? -M.PI * 0.5 : (S.progress * M.PI * 4 - M.PI * 0.5);
    ctx.strokeStyle = '#050507'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + M.cos(minAng) * 8.5, y - 4 + M.sin(minAng) * 8.5);
    ctx.moveTo(x, y - 4); ctx.lineTo(x + 5.5, y - 4); ctx.stroke();
    // Swinging brass pendulum inside lower glass box
    ctx.fillStyle = '#030305'; ctx.fillRect(x - 11, y + 12, 22, 34);
    ctx.save(); ctx.translate(x, y + 14); ctx.rotate(S.pendAngle);
    ctx.strokeStyle = rgba(165, 142, 92, 0.35 + fl * 0.38); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 24); ctx.stroke();
    ctx.fillStyle = rgba(185, 158, 98, 0.45 + fl * 0.4);
    ctx.beginPath(); ctx.arc(0, 25, 4.2, 0, M.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawWindow(x, y, w, h, t, fl, dawn) {
    var th = S.jendela.a ? S.jendela.t : 0, sg = ctx.createLinearGradient(x, y, x, y + h);
    if (dawn > 0) {
      // Warm golden-blue sunrise gradient breaking at 04:30 Subuh!
      sg.addColorStop(0, 'rgb(' + M.round(16 + dawn * 58) + ',' + M.round(30 + dawn * 84) + ',' + M.round(56 + dawn * 114) + ')');
      sg.addColorStop(0.58, 'rgb(' + M.round(32 + dawn * 126) + ',' + M.round(52 + dawn * 102) + ',' + M.round(78 + dawn * 88) + ')');
      sg.addColorStop(1, 'rgb(' + M.round(44 + dawn * 196) + ',' + M.round(62 + dawn * 128) + ',' + M.round(82 + dawn * 46) + ')');
    } else {
      sg.addColorStop(0, '#09111f'); sg.addColorStop(0.55, '#162439'); sg.addColorStop(1, '#23364f');
    }
    ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);

    // Moon halo fades smoothly as Subuh horizon sun warms up
    var mn = ctx.createRadialGradient(x + w * 0.72, y + 48, 4, x + w * 0.72, y + 48, 66);
    mn.addColorStop(0, rgba(210, 232, 255, 0.52 * (1 - dawn * 0.7)));
    mn.addColorStop(0.45, rgba(130, 168, 215, 0.16 * (1 - dawn * 0.6)));
    mn.addColorStop(1, 'rgba(100,140,190,0)');
    ctx.fillStyle = mn; ctx.fillRect(x, y, w, h);

    var sw = th > 0.1 ? 0.15 : M.sin(t * 1.15) * 9;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();

    // Outside tropical foliage swaying in night wind
    ctx.fillStyle = '#050910';
    ctx.beginPath(); ctx.moveTo(x - 10, y + h + 10); ctx.quadraticCurveTo(x + 25 + sw, y + 120, x + 78 + sw * 1.3, y + 55);
    ctx.quadraticCurveTo(x + 48 + sw, y + 135, x + 30, y + h + 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w + 10, y + h + 10); ctx.quadraticCurveTo(x + w - 26 + sw * 0.8, y + 150, x + w - 58 + sw, y + 96);
    ctx.quadraticCurveTo(x + w - 34 + sw * 0.7, y + 165, x + w - 12, y + h + 10); ctx.fill();

    // Uncanny 6 FPS Chiaroscuro Kuntilanak emerging outside wet window glass!
    if (th > 0.05) {
      var lm = clamp(th * 1.15, 0.15, 1), fy = y + h - 14 - lm * 162;
      if (FX) {
        FX.drawChiaroscuroGhost(
          ctx, x + w * 0.52, fy + 38, 1.06 + lm * 0.44, 'kuntilanak', t,
          clamp(0.3 + lm * 0.7, 0, 0.96),
          { fps: 6, scream: th > 0.58, jitter: 0.8 + lm * 0.75 }
        );
      } else {
        ctx.fillStyle = rgba(3, 5, 10, 0.72 + lm * 0.27);
        ctx.beginPath(); ctx.ellipse(x + w * 0.52, fy, 23 + lm * 8, 30 + lm * 9, 0, 0, M.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + w * 0.52, fy + 86, 50 + lm * 14, 80, 0, 0, M.PI * 2); ctx.fill();
      }
      // Pressed palm & scratching fingers against glass
      var hy = fy + 24 + M.sin(t * 9.5) * 7;
      ctx.fillStyle = rgba(168, 185, 208, lm * 0.38);
      ctx.fillRect(x + w * 0.71, hy + 8, 12, 16);
      for (var wf = 0; wf < 4; wf++) ctx.fillRect(x + w * 0.71 + wf * 3.2, hy - 3 + (wf % 2) * 2, 2.2, 12);
    }

    // Animated diagonal rain streaks sliding down glass panes
    ctx.strokeStyle = dawn > 0 ? rgba(235, 224, 200, 0.16) : rgba(165, 202, 244, 0.22 + fl * 0.15);
    ctx.lineWidth = 1;
    for (var r = 0; r < RAIN.length; r++) {
      var dr = RAIN[r];
      var ry = y + ((dr.y + t * dr.spd) % (h + 24)) - 12;
      var rx = x + ((dr.x + t * 14) % w);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2.5, ry + dr.len); ctx.stroke();
    }
    ctx.restore();

    // Wooden window frame & mullions
    ctx.strokeStyle = '#090d14'; ctx.lineWidth = 7; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.5, y + h); ctx.moveTo(x, y + h * 0.5); ctx.lineTo(x + w, y + h * 0.5); ctx.stroke();

    // Diagonal moonlight / golden-blue sunrise light shaft into bedroom
    var beamGrad = ctx.createLinearGradient(x + w * 0.5, y + h, x + w * 0.2, y + h + 145);
    if (dawn > 0) {
      beamGrad.addColorStop(0, rgba(246, 198, 128, 0.12 + dawn * 0.28));
      beamGrad.addColorStop(1, rgba(135, 178, 232, 0));
    } else {
      beamGrad.addColorStop(0, rgba(135, 178, 232, 0.08));
      beamGrad.addColorStop(1, 'rgba(135,178,232,0)');
    }
    ctx.fillStyle = beamGrad;
    ctx.beginPath(); ctx.moveTo(x + 10, y + h); ctx.lineTo(x + w - 10, y + h); ctx.lineTo(x + w - 82, y + h + 145); ctx.lineTo(x - 72, y + h + 145); ctx.closePath(); ctx.fill();

    // Billowing sheer curtains with layered pleated folds & luminous backlit hem!
    var cw = M.sin(t * (th > 0.3 ? 4.2 : 1.6)) * (th > 0.3 ? 13 : 6);
    var cw2 = M.cos(t * (th > 0.3 ? 3.1 : 1.1)) * (th > 0.3 ? 8 : 4);
    var cFill = dawn > 0
      ? rgba(M.round(150 + dawn * 90), M.round(170 + dawn * 58), M.round(202 + dawn * 12), 0.18 + dawn * 0.18)
      : rgba(138, 168, 206, 0.15 + fl * 0.15);
    var cEdge = dawn > 0
      ? rgba(252, 214, 152, 0.28 + dawn * 0.42)
      : rgba(176, 208, 245, 0.18 + fl * 0.2);

    // Left curtain + inner fold + procedural fabric weave + glowing hem
    ctx.fillStyle = cFill;
    ctx.beginPath(); ctx.moveTo(x - 16, y - 10); ctx.lineTo(x + 52, y - 10);
    ctx.bezierCurveTo(x + 34 + cw, y + h * 0.34, x + 64 + cw2, y + h * 0.68, x + 48 + cw * 1.25, y + h + 30);
    ctx.lineTo(x - 16, y + h + 30); ctx.closePath(); ctx.fill();
    if (FX) {
      ctx.save(); ctx.clip();
      FX.applyGrunge(ctx, x - 20, y - 12, 92, h + 44, 'fabric', 0.34 + fl * 0.14, 61);
      ctx.restore();
    }
    ctx.strokeStyle = cEdge; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 52, y - 10); ctx.bezierCurveTo(x + 34 + cw, y + h * 0.34, x + 64 + cw2, y + h * 0.68, x + 48 + cw * 1.25, y + h + 30); ctx.stroke();

    // Right curtain + inner fold + procedural fabric weave + glowing hem
    ctx.fillStyle = cFill;
    ctx.beginPath(); ctx.moveTo(x + w + 16, y - 10); ctx.lineTo(x + w - 52, y - 10);
    ctx.bezierCurveTo(x + w - 34 + cw, y + h * 0.34, x + w - 64 + cw2, y + h * 0.68, x + w - 48 + cw * 1.25, y + h + 30);
    ctx.lineTo(x + w + 16, y + h + 30); ctx.closePath(); ctx.fill();
    if (FX) {
      ctx.save(); ctx.clip();
      FX.applyGrunge(ctx, x + w - 72, y - 12, 92, h + 44, 'fabric', 0.34 + fl * 0.14, 67);
      ctx.restore();
    }
    ctx.strokeStyle = cEdge; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + w - 52, y - 10); ctx.bezierCurveTo(x + w - 34 + cw, y + h * 0.34, x + w - 64 + cw2, y + h * 0.68, x + w - 48 + cw * 1.25, y + h + 30); ctx.stroke();

    ctx.fillStyle = '#070a10'; ctx.fillRect(x - 24, y - 13, w + 48, 5);
  }

  function drawPlafon(x, cY, t, fl) {
    var th = S.plafon.a ? S.plafon.t : 0;

    // Corner wall seam + peeling ceiling plaster & damp hairline cracks!
    ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 125, cY); ctx.lineTo(x + 125, 518); ctx.stroke();

    // Damp ceiling stain & peeling plaster flakes near corner
    ctx.fillStyle = rgba(4, 5, 8, 0.55);
    ctx.beginPath(); ctx.ellipse(x + 86, cY - 22, 46, 16, -0.1, 0, M.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(120, 134, 156, 0.1 + fl * 0.24); ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x + 42, cY - 12); ctx.lineTo(x + 68, cY - 26); ctx.lineTo(x + 92, cY - 18); ctx.lineTo(x + 118, cY - 34);
    ctx.moveTo(x + 68, cY - 26); ctx.lineTo(x + 76, cY - 42);
    ctx.stroke();
    // Hanging curled plaster flake silhouette
    ctx.fillStyle = rgba(36, 44, 58, 0.42 + fl * 0.32);
    ctx.beginPath(); ctx.moveTo(x + 56, cY - 8); ctx.lineTo(x + 78, cY - 8); ctx.quadraticCurveTo(x + 71, cY + 9, x + 61, cY + 4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 126, cY + 18); ctx.lineTo(x + 148, cY + 12); ctx.quadraticCurveTo(x + 138, cY + 32, x + 126, cY + 28); ctx.closePath(); ctx.fill();

    // Swaying ceiling lamp cord + eerie projected wall shadow!
    var sw = th > 0.1 ? M.sin(t * 2.6) * (5 + th * 11) : M.sin(t * 0.65) * 1.8;
    // Projected shadow of cord & bulb swaying on wall behind it
    ctx.strokeStyle = 'rgba(2,3,5,.58)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 86, cY); ctx.lineTo(x + 88 + sw * 1.65, cY + 72); ctx.stroke();
    ctx.fillStyle = 'rgba(2,3,5,.56)'; ctx.beginPath(); ctx.arc(x + 88 + sw * 1.65, cY + 78, 9, 0, M.PI * 2); ctx.fill();
    // Actual hanging cord & dim unlit bulb
    ctx.strokeStyle = 'rgba(65,78,102,.52)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 64, -30); ctx.lineTo(x + 64 + sw, cY + 26); ctx.stroke();
    ctx.fillStyle = rgba(92, 110, 136, 0.3 + fl * 0.42); ctx.beginPath(); ctx.arc(x + 64 + sw, cY + 32, 6, 0, M.PI * 2); ctx.fill();

    // Deep pitch-black ceiling corner recess
    var cd = ctx.createRadialGradient(x + 108, cY + 12, 12, x + 108, cY + 22, 168);
    cd.addColorStop(0, 'rgba(0,0,0,.95)'); cd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cd; ctx.fillRect(x - 40, -50, 260, 260);

    // PENUNGGU PLAFON: Uncanny 6 FPS Chiaroscuro upside-down crawler & trailing hair!
    if (th > 0.05) {
      var cx = x + 102, cy = cY - 12 + clamp(th, 0, 1) * 112;
      var sm = ctx.createRadialGradient(cx, cy - 22, 12, cx, cy, 86 + th * 72);
      sm.addColorStop(0, 'rgba(0,0,0,.98)'); sm.addColorStop(0.58, 'rgba(4,2,8,.88)'); sm.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sm; ctx.beginPath(); ctx.arc(cx, cy, 86 + th * 72, 0, M.PI * 2); ctx.fill();

      // Crooked arms clinging to ceiling corner
      ctx.strokeStyle = '#020204'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 32, cy - 36); ctx.quadraticCurveTo(cx - 58, cy - 16, cx - 44, cy + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 32, cy - 34); ctx.quadraticCurveTo(cx + 56, cy - 12, cx + 42, cy + 14); ctx.stroke();

      if (FX) {
        FX.drawChiaroscuroGhost(
          ctx, cx, cy + 4, 1.18 + th * 0.58, 'upside_down', t,
          clamp(0.34 + th * 0.72 + fl * 0.4, 0, 0.98),
          {
            fps: 6,
            scream: true,
            eyeColor: S.plafon.mad ? 'rgba(255, 86, 86, 0.96)' : 'rgba(228, 240, 255, 0.88)',
            jitter: 1.0 + (S.plafon.mad ? 1.45 : th)
          }
        );
      } else {
        ctx.fillStyle = '#010103';
        ctx.beginPath(); ctx.ellipse(cx, cy + 10, 20 + th * 5, 25 + th * 6, 0, 0, M.PI * 2); ctx.fill();
      }

      // Extra trailing long tangled hair strands hanging downward from the inverted head!
      ctx.strokeStyle = 'rgba(2,2,4,.96)';
      for (var s = -6; s <= 6; s++) {
        ctx.lineWidth = s % 2 === 0 ? 3 : 2;
        var sx = cx + s * 7.5, len = 64 + M.abs(s % 3) * 28 + th * 82, wv = M.sin(t * 2.9 + s * 0.8) * (5 + th * 6);
        ctx.beginPath(); ctx.moveTo(sx, cy - 14); ctx.quadraticCurveTo(sx + wv, cy + len * 0.48, sx - wv * 0.8, cy + len); ctx.stroke();
      }
    }
  }

  function drawEyelids(cl, t, pn) {
    var mY = CH * 0.48, gap = (1 - cl) * CH * 0.54, cv = (1 - cl) * 58;
    var topY = mY - gap, botY = mY + gap;

    // Soft dark blur feather gradients right along both eyelid rims!
    var feather = 36 * (1 - cl * 0.45);
    var tg = ctx.createLinearGradient(0, topY - cv - 6, 0, topY + cv + feather);
    tg.addColorStop(0, 'rgba(1,1,3,.95)'); tg.addColorStop(0.55, 'rgba(1,1,3,.52)'); tg.addColorStop(1, 'rgba(1,1,3,0)');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(0, topY + cv - 12); ctx.quadraticCurveTo(180, topY - cv - 12, CW, topY + cv - 12);
    ctx.lineTo(CW, topY + cv + feather); ctx.quadraticCurveTo(180, topY - cv + feather, 0, topY + cv + feather); ctx.closePath(); ctx.fill();

    var bg = ctx.createLinearGradient(0, botY + cv + 6, 0, botY - cv - feather);
    bg.addColorStop(0, 'rgba(1,1,3,.95)'); bg.addColorStop(0.55, 'rgba(1,1,3,.52)'); bg.addColorStop(1, 'rgba(1,1,3,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, botY - cv + 12); ctx.quadraticCurveTo(180, botY + cv + 12, CW, botY - cv + 12);
    ctx.lineTo(CW, botY - cv - feather); ctx.quadraticCurveTo(180, botY + cv - feather, 0, botY - cv - feather); ctx.closePath(); ctx.fill();

    // Solid black upper & lower eyelid curves
    ctx.fillStyle = '#010103';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(CW, 0); ctx.lineTo(CW, topY + cv); ctx.quadraticCurveTo(180, topY - cv, 0, topY + cv); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, CH); ctx.lineTo(CW, CH); ctx.lineTo(CW, botY - cv); ctx.quadraticCurveTo(180, botY + cv, 0, botY - cv); ctx.closePath(); ctx.fill();

    // Subtle curved eyelash silhouettes fringing upper & lower lids while closing
    if (cl > 0.06 && cl < 0.96) {
      var lashA = clamp(M.sin(cl * M.PI) * 0.72, 0, 0.72);
      ctx.strokeStyle = rgba(1, 1, 3, lashA); ctx.lineWidth = 1.6;
      for (var i = 1; i <= 15; i++) {
        var u = i / 16, lx = u * CW;
        var arc = 2 * u * (1 - u); // 0 at edges, 0.5 at center
        var uy = (topY + cv) - arc * (cv * 2);
        var dy = (botY - cv) + arc * (cv * 2);
        var tilt = (u - 0.5) * 14;
        ctx.beginPath(); ctx.moveTo(lx, uy - 2); ctx.quadraticCurveTo(lx + tilt * 0.5, uy + 10, lx + tilt, uy + 17 + arc * 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(lx, dy + 2); ctx.quadraticCurveTo(lx + tilt * 0.4, dy - 7, lx + tilt * 0.8, dy - 11 - arc * 5); ctx.stroke();
      }
    }

    // Subtle phosphene heartbeat pulse behind closed eyelids
    if (cl > 0.88) {
      var ph = (cl - 0.88) / 0.12, pls = 0.5 + 0.5 * M.sin(t * (2.6 + pn * 4));
      var pg = ctx.createRadialGradient(180, 294, 10, 180, 294, 170);
      pg.addColorStop(0, rgba(65, 26, 36, ph * (0.06 + pn * 0.12) * pls)); pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg; ctx.fillRect(0, 0, CW, CH);
    }
  }

  var lastT = performance.now();
  function loop(now) { var dt = M.min((now - lastT) / 1000, 0.05); lastT = now; if (S.mode === 'playing') { update(dt); render(); } W.requestAnimationFrame(loop); }

  function markManualGaze() {
    S.gyroManual = true;
    S.lastGyroX = (gyro && gyro.hasSignal()) ? gyro.getNormX() : 0;
  }

  var drag = false, lastX = 0;
  E.canvas.addEventListener('pointerdown', function (e) {
    if (S.mode !== 'playing' || S.paused) return;
    drag = true; lastX = e.clientX;
    if (E.canvas.setPointerCapture) { try { E.canvas.setPointerCapture(e.pointerId); } catch (er) {} }
  });
  E.canvas.addEventListener('pointermove', function (e) {
    if (!drag || S.mode !== 'playing' || S.paused) return;
    var dx = e.clientX - lastX; lastX = e.clientX;
    if (M.abs(dx) > 0.5) markManualGaze();
    S.targetGaze = clamp(S.targetGaze + dx * (S.ketActive ? 0.0042 : 0.0085), 0, 3);
  });
  function endDrag() { drag = false; }
  E.canvas.addEventListener('pointerup', endDrag); E.canvas.addEventListener('pointercancel', endDrag);

  E.gL.addEventListener('click', function () { if (S.mode === 'playing' && !S.paused) { markManualGaze(); S.targetGaze = clamp(M.round(S.targetGaze) - 1, 0, 3); vib(8); } });
  E.gR.addEventListener('click', function () { if (S.mode === 'playing' && !S.paused) { markManualGaze(); S.targetGaze = clamp(M.round(S.targetGaze) + 1, 0, 3); vib(8); } });

  function setEyes(d) { if (S.mode !== 'playing' || (d && S.paused)) return; S.holdEyes = !!d; E.btnEyes.classList.toggle('pressed', S.holdEyes); if (d) vib(12); }
  E.btnEyes.addEventListener('pointerdown', function (e) { e.preventDefault(); setEyes(true); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { E.btnEyes.addEventListener(ev, function () { setEyes(false); }); });
  E.btnFlash.addEventListener('pointerdown', function (e) { e.preventDefault(); flashPhone(); });
  E.btnBreath.addEventListener('pointerdown', function (e) { e.preventDefault(); tapBreath(); });
  E.btnHelp.addEventListener('click', function () { setManualPause(!S.manualPause); });
  E.btnResume.addEventListener('click', function () { setManualPause(false); });
  E.btnQuit.addEventListener('click', function () {
    setManualPause(false); audio.setPaused(true); if (proAudio) proAudio.setInfrasound(0);
    E.game.classList.remove('ketindihan-pulse'); E.hudClock.classList.remove('frozen');
    document.title = 'KETINDIHAN 02:30'; updateStartMeta(); setScreen('start');
  });
  E.btnMute.addEventListener('click', function () {
    rec.muted = !rec.muted; saveRec(rec); syncMuteUI(); vib(8);
  });
  E.btnHard.addEventListener('click', function () {
    rec.hardMode = !rec.hardMode; saveRec(rec); syncHardUI(); vib(10);
  });
  if (E.btnMic) {
    E.btnMic.addEventListener('click', function () {
      vib(10);
      if (!mic) { syncMicUI('unsupported'); return; }
      if (mic.isEnabled()) {
        mic.disable(); syncMicUI('off');
      } else {
        E.micLbl.textContent = '🎙️ MEMINTA IZIN MIKROFON...';
        mic.enable().then(function (res) {
          syncMicUI(res && res.status ? res.status : (res && res.ok ? 'active' : 'denied'));
        });
      }
    });
  }
  if (E.btnGyro) {
    E.btnGyro.addEventListener('click', function () {
      vib(10);
      if (!gyro) { syncGyroUI('unsupported'); return; }
      if (gyro.isEnabled()) {
        gyro.disable(); syncGyroUI('off');
      } else {
        E.gyroLbl.textContent = '🧭 MEMINTA IZIN GYROSCOPE...';
        gyro.enable().then(function (res) {
          syncGyroUI(res && res.status ? res.status : (res && res.ok ? 'active' : 'denied'));
        });
      }
    });
  }
  E.btnStart.addEventListener('click', function () { vib(15); startRun(); });
  E.btnRetry.addEventListener('click', function () { vib(15); updateStartMeta(); startRun(); });
  E.btnReplay.addEventListener('click', function () { vib(15); updateStartMeta(); startRun(); });

  W.addEventListener('keydown', function (e) {
    if (S.mode !== 'playing') return;
    if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); setManualPause(!S.manualPause); return; }
    if (S.paused) return;
    if (e.repeat && (e.code === 'Space' || e.code === 'KeyF' || e.code === 'KeyE')) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { markManualGaze(); S.targetGaze = clamp(S.targetGaze - 0.55, 0, 3); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { markManualGaze(); S.targetGaze = clamp(S.targetGaze + 0.55, 0, 3); }
    else if (e.code === 'Space') { e.preventDefault(); setEyes(true); }
    else if (e.code === 'KeyF') flashPhone();
    else if (e.code === 'KeyE' || e.code === 'Enter') tapBreath();
  });
  W.addEventListener('keyup', function (e) { if (e.code === 'Space') setEyes(false); });

  if (W.HorrorShare && W.HorrorShare.attachAuto) {
    W.HorrorShare.attachAuto({
      title: 'KETINDIHAN 02:30',
      code: 'ARSIP #06',
      ghostKind: 'upside_down',
      storageKey: STORE
    });
  }
  updateStartMeta();
  W.requestAnimationFrame(loop);
})(window);
