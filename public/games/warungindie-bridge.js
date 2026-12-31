(function () {
  if (window.__WI_BRIDGE_INIT__) return;
  window.__WI_BRIDGE_INIT__ = true;

  var isEmbedded = window.parent && window.parent !== window;
  if (isEmbedded) {
    document.documentElement.classList.add('wi-embedded');
  }

  var path = window.location.pathname || '';
  var GAME_MAP = [
    { match: '01-kamar-07-ketindihan', id: 'kamar-07-ketindihan', storage: 'kamar07_meta_v1' },
    { match: '02-kosan-meteran-mati', id: 'kosan-meteran-mati', storage: 'kosan02_memory_v1' },
    { match: '03-hp-hilang-kamar-07', id: 'hp-hilang-kamar-07', storage: 'hp_hilang_k07_v1' },
    { match: '04-cctv-pos-ronda', id: 'cctv-pos-ronda', storage: 'pos_ronda_cctv_v1' },
    { match: '05-gang-buntu-0200', id: 'gang-buntu-0200', storage: 'gang_buntu_0200_v1' },
    { match: '06-ketindihan-0230', id: 'ketindihan-0230', storage: 'ketindihan_0230_v1' },
    { match: '07-gema-bunker-belanda', id: 'gema-bunker-belanda', storage: 'gema_bunker_v1' },
    { match: '08-sightjack-bangsal-13', id: 'sightjack-bangsal-13', storage: 'sightjack_rs13_v1' },
    { match: '09-shift-kamar-jenazah', id: 'shift-kamar-jenazah', storage: 'kamar_jenazah_v1' },
    { match: '10-meja-jelangkung-lilin', id: 'meja-jelangkung-lilin', storage: 'meja_jelangkung_v1' },
    { match: '11-kereta-terakhir-06', id: 'kereta-terakhir-06', storage: 'kereta_06_v1' },
    { match: '12-siaran-996fm-malam', id: 'siaran-996fm-malam', storage: 'siaran_996fm_v1' },
    { match: '13-lingkaran-lilin-coop', id: 'lingkaran-lilin-coop', storage: 'lingkaran_lilin_v1' },
    { match: '14-alas-roban-0100', id: 'alas-roban-0100', storage: 'alas_roban_v1' },
    { match: '15-angkringan-0200', id: 'angkringan-0200', storage: 'angkringan_0200_v1' },
    { match: '16-petak-umpet-boneka', id: 'petak-umpet-boneka', storage: 'petak_umpet_v1' },
    { match: '17-taman-satwa-kalang', id: 'taman-satwa-kalang' },
    { match: '18-jakarta-berdarah', id: 'jakarta-berdarah' },
    { match: 'kampung-kosong', id: 'kampung-kosong', storage: 'kk_save' },
    { match: 'langsir', id: 'langsir', storage: 'ls_save' },
    { match: 'malam-ketujuh', id: 'malam-ketujuh', storage: 'mk_save' },
    { match: 'pos-ronda', id: 'pos-ronda', storage: 'pr_save' },
    { match: 'dalang-terakhir', id: 'dalang-terakhir', storage: 'dt_save' },
    { match: 'foto-arwah', id: 'foto-arwah', storage: 'fa_save' },
    { match: 'grup-keluarga', id: 'masih-mengetik', storage: 'mm_save' },
    { match: 'pabrik-gula', id: 'musim-giling', storage: 'mg_save' },
    { match: 'ruang-pantau', id: 'ruang-pantau', storage: 'rp_save' },
    { match: 'sumur-tua', id: 'sumur-tua', storage: 'st_save' },
    { match: 'games-horror/jamuan', id: 'jamuan', storage: 'jamuan_save' },
    { match: 'games-horror/raga', id: 'raga', storage: 'raga_save' },
    { match: 'games-horror/sketsa-versi-1', id: 'sketsa-versi-1', storage: 'sk1_save' },
    { match: 'games-horror/sketsa', id: 'sketsa', storage: 'sk_save' },
    { match: 'gameshorror3/kandang-13', id: 'kandang-13' },
    { match: 'gameshorror3/jangan-bergerak', id: 'jangan-bergerak' },
    { match: 'gameshorror3/kiriman', id: 'kiriman', storage: 'kiriman.simpan' },
    { match: 'gameshorror3/air-hitam', id: 'air-hitam' },
    { match: 'gameshorror3/jangan-padam', id: 'jangan-padam' },
    { match: 'gameshorror3/hitung', id: 'hitung', storage: 'hitung.v1' },
    { match: 'gameshorror3/genggam', id: 'genggam' },
    { match: 'gameshorror3/8-detik', id: '8-detik', storage: '8detik.v1' },
    { match: 'senjustudio/rantang-goyang', id: 'rantang-goyang' },
    { match: 'senjustudio/sebelum-apes', id: 'sebelum-apes' },
    { match: 'senjustudio/cekrek', id: 'cekrek' },
    { match: 'senjustudio/saksi-warung', id: 'saksi-warung', storage: 'senju.saksi.v2case' },
    { match: 'senjustudio/silat-sambil-ngantar', id: 'silat-sambil-ngantar', storage: 'silat.record' },
    { match: 'senjustudio/warung-jam-dua-belas', id: 'warung-jam-dua-belas' },
    { match: 'senjustudio/pulang-duluan', id: 'pulang-duluan', storage: 'pulang-duluan:rekor-v1' },
    { match: 'senjustudio/masih-muat', id: 'masih-muat', storage: 'masih-muat.studio11.v1' },
    { match: 'senjustudio/pak-rt-tolong', id: 'pak-rt-tolong', storage: 'rt11.game1' },
    { match: 'senjustudio/pindahan-kos', id: 'pindahan-kos', storage: 'kos11-solo' },
    { match: 'senjustudio/salah-urutan', id: 'salah-urutan', storage: 'senju.salahUrutan.v1' },
    { match: 'senjustudio/sky-train-nomad', id: 'sky-train-nomad', storage: 'stn_save_v1' },
    { match: 'senjustudio/archipelago-wild-gp', id: 'archipelago-wild-gp', storage: 'archipelago_wild_gp_save_v1' },
    { match: 'senjustudio/age-of-war-chronicles-2d', id: 'age-of-war-chronicles-2d', storage: 'aow_chronicles_record_v1' },
    { match: 'senjustudio/age-of-war-chronicles', id: 'age-of-war-chronicles', storage: 'aow_chronicles_record_v1' }
  ];

  var gameMeta = GAME_MAP.find(function (g) {
    return path.indexOf(g.match) !== -1;
  });
  var gameId = gameMeta ? gameMeta.id : 'unknown';
  // These titles publish the actual run and HUD from inside the simulation.
  // Keep older builds and every other game on the compatibility path.
  var night = /^((0[1-9])|(1[0-6]))-/.test(gameMeta && gameMeta.match) &&
    window.WarungIndieSDK && window.WarungIndieSDK.currentSession ? window.WarungIndieSDK : null;
  var playerConnected = false;

  function post(payload) {
    if (!isEmbedded) return;
    try {
      window.parent.postMessage(Object.assign({ source: 'warungindie-bridge', gameId: gameId }, payload),
        night && location.origin !== 'null' ? location.origin : '*');
    } catch (e) {}
  }

  function wireBackLinks() {
    if (!isEmbedded && !night) return;
    var links = document.querySelectorAll('a[href*="../index.html"],a[data-wi-detail]');
    links.forEach(function (a) {
      if (a.getAttribute('data-wi-exit') === 'true') return;
      a.textContent = night && a.closest('.start-top-row,.splash-top') ? '← Warung' : '← Kembali ke WarungIndie';
      a.setAttribute('aria-label','Kembali ke WarungIndie');
      if (night) {
        // Game files opened directly or in a third party embed do not have
        // an anthology landing page. Fall back to the real catalog entry.
        a.href = '/g/' + gameId + '/';
        a.setAttribute('data-wi-detail','');
        if (isEmbedded && !playerConnected) {
          a.target = '_blank';
          a.rel = 'noopener';
        }
        if (!isEmbedded || !playerConnected) return;
        a.removeAttribute('target');
        a.removeAttribute('data-wi-detail');
      }
      a.setAttribute('data-wi-exit', 'true');
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        post({ type: 'WI_EXIT_TO_STORE' });
      });
    });
  }

  var wiMuted = false;
  var trackedAudioCtxs = typeof Set !== 'undefined' ? new Set() : null;
  var origAudioResume = null;
  var muteEnforceTimer = null;

  function registerAudioCtx(ctx) {
    if (!ctx || !trackedAudioCtxs) return;
    trackedAudioCtxs.add(ctx);
    if (wiMuted && typeof ctx.suspend === 'function' && ctx.state === 'running') {
      try { ctx.suspend(); } catch (e) {}
    }
  }

  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!night && AC && AC.prototype) {
      if (typeof AC.prototype.resume === 'function') {
        origAudioResume = AC.prototype.resume;
        AC.prototype.resume = function () {
          registerAudioCtx(this);
          if (wiMuted) return Promise.resolve();
          return origAudioResume.apply(this, arguments);
        };
      }
      if (window.AudioNode && window.AudioNode.prototype && typeof window.AudioNode.prototype.connect === 'function') {
        var origConnect = window.AudioNode.prototype.connect;
        window.AudioNode.prototype.connect = function () {
          if (this && this.context) registerAudioCtx(this.context);
          return origConnect.apply(this, arguments);
        };
      }
    }
  } catch (e) {}

  function applyGlobalMute(muted) {
    if (night && night.muteOutput) {
      night.muteOutput(!!muted);
      return;
    }
    wiMuted = Boolean(muted);
    if (trackedAudioCtxs) {
      trackedAudioCtxs.forEach(function (ctx) {
        try {
          if (wiMuted) {
            if (typeof ctx.suspend === 'function') ctx.suspend();
          } else if (origAudioResume) {
            origAudioResume.call(ctx);
          } else if (typeof ctx.resume === 'function') {
            ctx.resume();
          }
        } catch (e) {}
      });
    }
    var mediaEls = document.querySelectorAll('audio, video');
    mediaEls.forEach(function (el) {
      if (wiMuted) {
        if (!el.hasAttribute('data-wi-prev-muted')) {
          el.setAttribute('data-wi-prev-muted', el.muted ? '1' : '0');
        }
        el.muted = true;
      } else if (el.hasAttribute('data-wi-prev-muted')) {
        el.muted = el.getAttribute('data-wi-prev-muted') === '1';
        el.removeAttribute('data-wi-prev-muted');
      }
    });
    if (wiMuted && !muteEnforceTimer) {
      muteEnforceTimer = setInterval(function () {
        if (!wiMuted) return;
        document.querySelectorAll('audio, video').forEach(function (el) {
          if (!el.muted) {
            if (!el.hasAttribute('data-wi-prev-muted')) el.setAttribute('data-wi-prev-muted', '0');
            el.muted = true;
          }
        });
        if (trackedAudioCtxs) {
          trackedAudioCtxs.forEach(function (ctx) {
            if (ctx.state === 'running' && typeof ctx.suspend === 'function') {
              try { ctx.suspend(); } catch (e) {}
            }
          });
        }
      }, 500);
    } else if (!wiMuted && muteEnforceTimer) {
      clearInterval(muteEnforceTimer);
      muteEnforceTimer = null;
    }
  }

  window.addEventListener('message', function (ev) {
    var data = ev.data;
    if (!data || data.target !== 'warungindie-bridge') return;
    if (night) {
      if (ev.source !== window.parent || ev.origin !== location.origin) return;
      if (!playerConnected) {
        playerConnected = true;
        if (isEmbedded) document.documentElement.dataset.wiNight = 'active';
        wireBackLinks();
      }
    }
    if (data.type === 'WI_SET_GAMMA') {
      var val = Number(data.value) || 1;
      document.documentElement.style.filter = val === 1 ? '' : 'brightness(' + val + ') contrast(' + (val > 1 ? 1.04 : 1) + ')';
    }
    if (data.type === 'WI_SET_MUTED') {
      applyGlobalMute(Boolean(data.value));
    }
    if (data.type === 'WI_FOCUS') {
      try { window.focus(); } catch (e) {}
    }
    if (data.type === 'WI_CAPTURE_SNAPSHOT') {
      try {
        // Only a title's public scene is shareable. A large desktop backdrop
        // must never win by area, nor a notebook, PIN clue or private roster.
        var canvases = night && night.publicCanvas ? [night.publicCanvas()] :
          Array.prototype.slice.call(document.querySelectorAll('canvas:not([data-room-side]):not([data-room-part])'));
        var best = null;
        var bestArea = 0;
        canvases.forEach(function (c) {
          if (!c) return;
          var r = c.getBoundingClientRect();
          var area = r.width * r.height;
          if (area > bestArea && c.width > 0 && c.height > 0) {
            bestArea = area;
            best = c;
          }
        });
        if (!best) {
          post({ type: 'WI_SNAPSHOT_RESULT', ok: false });
          return;
        }
        requestAnimationFrame(function () {
          try {
            var dataUrl = best.toDataURL('image/png');
            post({ type: 'WI_SNAPSHOT_RESULT', ok: Boolean(dataUrl && dataUrl.length > 200), dataUrl: dataUrl });
          } catch (err) {
            post({ type: 'WI_SNAPSHOT_RESULT', ok: false });
          }
        });
      } catch (e) {
        post({ type: 'WI_SNAPSHOT_RESULT', ok: false });
      }
    }
  });

  var emitted = {};
  function unlock(achievementId) {
    if (!achievementId || emitted[achievementId]) return;
    emitted[achievementId] = true;
    post({ type: 'WI_ACHIEVEMENT', achievementId: achievementId });
  }

  function txt(id) {
    var el = document.getElementById(id);
    return el ? (el.textContent || '').trim() : '';
  }

  function isVisible(id) {
    var el = document.getElementById(id);
    if (!el || el.hidden || el.classList.contains('hidden')) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }

  function readStorage(key) {
    var k = key || (gameMeta && gameMeta.storage);
    if (!k) return null;
    try {
      var raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  var camSwitches = 0;
  var lastCamId = '';

  function sampleTelemetry() {
    wireBackLinks();
    var save = readStorage() || {};
    if (night) {
      if (!isEmbedded) return;
      var live = night.currentSession(save);
      if (live) {
        live.achievements.forEach(unlock);
        post(Object.assign({ type: 'WI_TELEMETRY' }, live.telemetry));
        return;
      }
    }
    var status = 'menu';
    var clock = '--:--';
    var primaryLabel = 'Status';
    var primaryValue = 'Siap';
    var secondaryLabel = 'Engine';
    var secondaryValue = 'Web Live';

    if (gameId === 'kamar-07-ketindihan') {
      clock = txt('game-clock') || '02:00';
      primaryLabel = 'Panik';
      primaryValue = txt('panic-text') || '0%';
      secondaryLabel = 'Baterai HP';
      secondaryValue = txt('battery-text') || '90%';
      if (isVisible('screen-victory')) { status = 'victory'; unlock('k07-dawn-survivor'); }
      else if (isVisible('screen-gameover')) { status = 'gameover'; }
      else if (isVisible('screen-game')) {
        status = 'playing'; unlock('k07-first-night');
        if (isVisible('view-kamar')) unlock('k07-flash-master');
        if (clock >= '03:00') unlock('k07-past-3am');
      }
      if (save.victories > 0 || (Array.isArray(save.endings) && save.endings.length > 0)) unlock('k07-dawn-survivor');
    } else if (gameId === 'kosan-meteran-mati') {
      clock = txt('hud-clock') || '02:00';
      primaryLabel = 'Token PLN';
      primaryValue = txt('hud-meter-pct') || '72%';
      secondaryLabel = 'Napas';
      secondaryValue = txt('hud-breath-pct') || '100%';
      if (isVisible('screen-victory')) { status = 'victory'; unlock('kosan-dawn'); }
      else if (isVisible('screen-gameover')) { status = 'gameover'; unlock('kosan-met-shadow'); }
      else if (!isVisible('screen-start')) {
        status = 'playing'; unlock('kosan-first-step');
        if (clock >= '03:00') unlock('kosan-token-keeper');
      }
      if (save.wins > 0) unlock('kosan-dawn');
      if (save.deaths > 0) unlock('kosan-met-shadow');
    } else if (gameId === 'hp-hilang-kamar-07') {
      clock = txt('status-clock') || '02:07';
      primaryLabel = 'Baterai';
      primaryValue = txt('battery-pct') || '68%';
      secondaryLabel = 'Layar';
      if (isVisible('screen-ending')) { status = 'victory'; secondaryValue = 'Ending'; unlock('hp-truth-found'); }
      else if (!isVisible('screen-splash')) {
        status = 'playing'; unlock('hp-power-on');
        if (isVisible('view-lock')) { secondaryValue = 'Lockscreen'; }
        else {
          secondaryValue = isVisible('view-camera') ? 'Kamera Flash' : 'OS Raka';
          unlock('hp-pin-cracked');
          if (isVisible('view-camera')) unlock('hp-flash-defense');
        }
      } else { secondaryValue = 'Mati'; }
      if (save.endings && Object.keys(save.endings).length > 0) unlock('hp-truth-found');
    } else if (gameId === 'cctv-pos-ronda') {
      clock = txt('shift-clock') || '00:00';
      primaryLabel = 'Daya';
      primaryValue = txt('power-val') || '100%';
      var camId = txt('osd-cam-id') || 'CAM 01';
      secondaryLabel = 'Kamera';
      secondaryValue = camId;
      if (!isVisible('start-screen')) {
        status = 'playing'; unlock('cctv-on-duty');
        if (lastCamId && camId !== lastCamId) { camSwitches++; if (camSwitches >= 3) unlock('cctv-watcher'); }
        lastCamId = camId;
        if (clock >= '02:00') unlock('cctv-midnight-hold');
        if (clock >= '05:00') { status = 'victory'; unlock('cctv-shift-clear'); }
      }
      if (save.victories > 0 || save.clears > 0) unlock('cctv-shift-clear');
    } else if (gameId === 'gang-buntu-0200') {
      clock = txt('hud-clock') || '02:00';
      var gangLbl = txt('hud-gang-label') || 'GANG 0';
      primaryLabel = 'Lokasi';
      primaryValue = gangLbl;
      var foundCount = Array.isArray(save.foundAnomalies) ? save.foundAnomalies.length : 0;
      secondaryLabel = 'Anomali';
      secondaryValue = foundCount + '/10';
      if (isVisible('screen-victory')) { status = 'victory'; unlock('gang-escape'); }
      else if (isVisible('screen-gameover')) { status = 'gameover'; }
      else if (isVisible('screen-game')) {
        status = 'playing'; unlock('gang-first-step');
        var gangNum = parseInt(gangLbl.replace(/\D/g, ''), 10) || 0;
        if (gangNum >= 3) unlock('gang-deep-loop');
      }
      if (foundCount >= 2) unlock('gang-anomaly-hunter');
      if (save.escapes > 0 || save.victories > 0) unlock('gang-escape');
    } else if (gameId === 'ketindihan-0230') {
      clock = txt('hud-clock') || '02:30';
      var bpmStr = txt('hud-bpm') || '68';
      primaryLabel = 'Detak';
      primaryValue = bpmStr + ' BPM';
      secondaryLabel = 'Lirikan';
      secondaryValue = txt('hud-zone-name') || 'Kamar';
      if (document.querySelector('.hard-toggle.active')) unlock('tindih-hardcore');
      if (isVisible('screen-victory')) { status = 'victory'; unlock('tindih-free'); }
      else if (isVisible('screen-gameover')) { status = 'gameover'; }
      else if (isVisible('screen-game')) {
        status = 'playing'; unlock('tindih-awake');
        if ((parseInt(bpmStr, 10) || 0) >= 105) unlock('tindih-adrenaline');
      }
      if (save.escapes > 0) unlock('tindih-free');
    } else if (gameId === 'gema-bunker-belanda') {
      clock = 'LIDAR';
      primaryLabel = 'Kunci';
      primaryValue = (save.bestKeys || 0) + '/3';
      secondaryLabel = 'Status';
      secondaryValue = !isVisible('screen-start') ? 'Di Bunker' : 'Siap';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('gema-enter'); }
      if ((save.bestKeys || 0) >= 1) unlock('gema-key');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('gema-escape'); }
      if ((save.hardWins || 0) > 0) unlock('gema-hard');
    } else if (gameId === 'sightjack-bangsal-13') {
      clock = 'LT. 13';
      primaryLabel = 'Mode';
      primaryValue = 'Sight-Jack';
      secondaryLabel = 'RSUD';
      secondaryValue = !isVisible('screen-start') ? 'Bangsal 13' : 'Siap';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('sj-enter'); }
      if ((save.deaths || 0) > 0) unlock('sj-spotted');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('sj-escape'); }
      if ((save.hardWins || 0) > 0) unlock('sj-hard');
    } else if (gameId === 'shift-kamar-jenazah') {
      clock = '01:00';
      primaryLabel = 'Kasus';
      primaryValue = String(save.casesSolved || save.wins || 0);
      secondaryLabel = 'Ruang';
      secondaryValue = 'Pemulasaraan';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('kj-shift'); }
      if ((save.deaths || 0) > 0) unlock('kj-mistake');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('kj-clear'); }
      if ((save.hardWins || 0) > 0) unlock('kj-hard');
    } else if (gameId === 'meja-jelangkung-lilin') {
      clock = 'RITUAL';
      primaryLabel = 'Menang';
      primaryValue = String(save.wins || 0);
      secondaryLabel = 'Meja';
      secondaryValue = 'Taruhan Lilin';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('mj-sit'); }
      if ((save.deaths || 0) > 0) unlock('mj-extinguished');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('mj-win'); }
      if ((save.hardWins || 0) > 0) unlock('mj-kliwon');
    } else if (gameId === 'kereta-terakhir-06') {
      clock = 'KA 06';
      primaryLabel = 'Lolos';
      primaryValue = String(save.wins || 0);
      secondaryLabel = 'Gerbong';
      secondaryValue = 'KA Malam';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('kt-board'); }
      if ((save.deaths || 0) > 0) unlock('kt-left');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('kt-brake'); }
      if ((save.hardWins || 0) > 0) unlock('kt-hard');
    } else if (gameId === 'siaran-996fm-malam') {
      clock = '99.6 FM';
      primaryLabel = 'Blokir';
      primaryValue = String(save.ghostsBlocked || 0);
      secondaryLabel = 'Studio';
      secondaryValue = 'On-Air';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('fm-onair'); }
      if ((save.ghostsBlocked || 0) >= 1) unlock('fm-block');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('fm-clear'); }
      if ((save.hardWins || 0) > 0) unlock('fm-kliwon');
    } else if (gameId === 'kampung-kosong') {
      var kkInfo = txt('info').split('\n');
      clock = '3D FP';
      primaryLabel = 'Progres';
      primaryValue = kkInfo[0] || 'Menu';
      secondaryLabel = 'Catatan';
      secondaryValue = kkInfo[1] || '7 Benda Anak';
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('kk-return');
        if (isVisible('read')) unlock('kk-rules-read');
      }
      if (save && Array.isArray(save.got) && save.got.length >= 3) unlock('kk-collector');
      var kkEnds = readStorage('kk_ends');
      if (Array.isArray(kkEnds) && kkEnds.length > 0) unlock('kk-ending');
    } else if (gameId === 'langsir') {
      var lsInfo = txt('info').split('\n');
      clock = lsInfo[0] || 'KM 0.000';
      primaryLabel = 'Rekaman';
      primaryValue = (lsInfo[1] || '0 dari 6').replace('Rekaman ', '');
      secondaryLabel = 'Udara';
      secondaryValue = (lsInfo[2] || '100%').replace('Udara ', '');
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('ls-enter-tunnel');
        if (isVisible('read')) unlock('ls-manual');
      }
      if (save && Array.isArray(save.rec) && save.rec.length >= 2) unlock('ls-patok');
      var lsEnds = readStorage('ls_ends');
      if (Array.isArray(lsEnds) && lsEnds.length > 0) unlock('ls-ending');
    } else if (gameId === 'malam-ketujuh') {
      var ngt = txt('ngt') || 'Malam 1';
      clock = ngt;
      primaryLabel = 'Mode';
      primaryValue = '3D Anomali';
      secondaryLabel = 'Rumah';
      secondaryValue = isVisible('read') ? 'Kertas Pamali' : 'Rumah Nenek';
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('mk-enter-house');
        if (isVisible('read')) unlock('mk-pamali');
        if (ngt.indexOf('4') !== -1 || ngt.indexOf('5') !== -1 || ngt.indexOf('6') !== -1 || ngt.indexOf('7') !== -1) {
          unlock('mk-midweek');
        }
      }
    } else if (gameId === 'pos-ronda') {
      clock = txt('jam') || '23:00';
      var prInfo = txt('info').split('\n');
      primaryLabel = 'Status';
      primaryValue = prInfo[0] || 'Portal Kampung';
      secondaryLabel = 'Lampu';
      secondaryValue = isVisible('book') ? 'Buku Warga' : (prInfo[1] || 'Petromaks');
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('pr-start-shift');
        if (isVisible('book')) unlock('pr-buku-warga');
        if (clock >= '02:00') unlock('pr-late-night');
      }
    } else if (gameId === 'dalang-terakhir') {
      clock = txt('jd') || 'KELIR';
      primaryLabel = 'Pentas';
      primaryValue = isVisible('pilih') ? 'Pilih Wayang' : 'Saron 8-Beat';
      secondaryLabel = 'Blencong';
      secondaryValue = isVisible('henti') ? 'Jeda Kelir' : 'Menyala';
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('dt-open-kelir');
        if (isVisible('pilih')) unlock('dt-kayon-choice');
      }
      var dtEnds = readStorage('dt_ends');
      if (Array.isArray(dtEnds) && dtEnds.length > 0) {
        status = 'victory';
        unlock('dt-ending');
        if (dtEnds.length >= 2) unlock('dt-master-dalang');
      }
    } else if (gameId === 'foto-arwah') {
      var faInfo = txt('info').split('\n');
      clock = 'KAMERA';
      primaryLabel = 'Klise';
      primaryValue = faInfo[0] || '0/5 Film';
      secondaryLabel = 'Lensa';
      secondaryValue = isVisible('vf') ? 'Bidik Aktif' : (faInfo[1] || 'Studio Lama');
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('fa-enter-studio');
        if (isVisible('vf')) unlock('fa-first-frame');
        if (isVisible('read')) unlock('fa-darkroom-notes');
      }
      var faEnds = readStorage('fa_ends');
      if (Array.isArray(faEnds) && faEnds.length > 0) { status = 'victory'; unlock('fa-ending'); }
    } else if (gameId === 'masih-mengetik') {
      clock = txt('jam') || '23:41';
      primaryLabel = 'Baterai';
      primaryValue = txt('bt') || '100%';
      secondaryLabel = 'Layar HP';
      secondaryValue = isVisible('mati') ? 'Layar Mati' : (isVisible('sPintu') ? 'Kamera Pintu' : 'Grup Keluarga');
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('mm-open-chat');
        if (isVisible('sPintu')) unlock('mm-door-cam');
        if (isVisible('mati')) unlock('mm-screen-off');
      }
      var mmEnds = readStorage('mm_ends');
      if (Array.isArray(mmEnds) && mmEnds.length > 0) { status = 'victory'; unlock('mm-ending'); }
    } else if (gameId === 'musim-giling') {
      var mgInfo = txt('info').split('\n');
      clock = '1997';
      primaryLabel = 'Pabrik';
      primaryValue = mgInfo[0] || 'Ruang Giling';
      secondaryLabel = 'Status';
      secondaryValue = isVisible('celah') ? 'Bersembunyi' : (mgInfo[1] || 'Waspada Mandor');
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('mg-enter-mill');
        if (isVisible('celah')) unlock('mg-first-hide');
        if (isVisible('read')) unlock('mg-mill-map');
      }
      var mgEnds = readStorage('mg_ends');
      if (Array.isArray(mgEnds) && mgEnds.length > 0) { status = 'victory'; unlock('mg-ending'); }
    } else if (gameId === 'ruang-pantau') {
      clock = txt('jam') || '00:00';
      var rpInfo = txt('info').split('\n');
      primaryLabel = 'Kamera';
      primaryValue = txt('lab') || rpInfo[0] || 'Pos Pantau';
      secondaryLabel = 'Monitor';
      secondaryValue = isVisible('mon') ? '8-Cam CCTV' : 'Meja Jaga';
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('rp-start-shift');
        if (isVisible('mon')) unlock('rp-open-cctv');
        if (isVisible('read')) unlock('rp-buku-jaga');
      }
      var rpEnds = readStorage('rp_ends');
      if (Array.isArray(rpEnds) && rpEnds.length > 0) { status = 'victory'; unlock('rp-ending'); }
    } else if (gameId === 'sumur-tua') {
      var stInfo = txt('info').split('\n');
      clock = 'SUMUR';
      primaryLabel = 'Kedalaman';
      primaryValue = stInfo[0] || 'Bibir Sumur';
      secondaryLabel = 'Lentera';
      secondaryValue = stInfo[1] || 'Minyak & Kewarasan';
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('st-descend');
        if (isVisible('read')) unlock('st-father-book');
      }
      if (save && (save.torches >= 2 || save.depth >= 2)) unlock('st-deep-water');
      var stEnds = readStorage('st_ends');
      if (Array.isArray(stEnds) && stEnds.length > 0) { status = 'victory'; unlock('st-ending'); }
    } else if (gameId === 'kandang-13') {
      // window.G adalah state game itu sendiri; di sini hanya dibaca.
      var k13 = window.G || {};
      var k13Inv = txt('inv');
      var k13Fuse = (k13Inv.match(/Sekring (\d)\/4/) || [])[1] || '0';
      clock = 'B4';
      primaryLabel = 'Sekring';
      primaryValue = k13Fuse + '/4';
      secondaryLabel = 'Baterai';
      secondaryValue = (k13Inv.match(/Baterai (\d+%)/) || [])[1] || '100%';
      if (k13.st === 'win') { status = 'victory'; unlock('k13-lift'); }
      else if (k13.st === 'dead' || k13.st === 'kill') { status = 'gameover'; }
      else if (k13.st && k13.st !== 'load' && k13.st !== 'title') {
        status = 'playing';
        unlock('k13-turun');
        if (Number(k13Fuse) >= 1) unlock('k13-sekring');
        if (k13.power) unlock('k13-generator');
      }
    } else if (gameId === 'jangan-bergerak') {
      var jb = window.G || {};
      var jbInvEl = document.getElementById('inv');
      var jbInv = jbInvEl ? jbInvEl.innerHTML.split(/<br\s*\/?>/i).filter(Boolean) : [];
      var jbSuar = (txt('inv').match(/Suar (\d\/\d)/) || [])[1] || '1/2';
      clock = 'SEKTOR REX';
      primaryLabel = 'Dibawa';
      primaryValue = jbInv.slice(0, -1).join(', ') || 'Kosong';
      secondaryLabel = 'Suar';
      secondaryValue = jbSuar;
      if (jb.mode === 'win') { status = 'victory'; unlock('jb-gerbang'); }
      else if (jb.mode === 'dead' || jb.mode === 'kill') { status = 'gameover'; }
      else if (jb.mode && jb.mode !== 'load' && jb.mode !== 'title') {
        status = 'playing';
        unlock('jb-masuk');
        if (jbInv.length > 1) unlock('jb-suku-cadang');
        if (jb.mode === 'drive') { primaryLabel = 'Jip'; primaryValue = 'Melaju'; unlock('jb-jip'); }
      }
    } else if (gameId === 'kiriman') {
      var krCap = readStorage('kiriman.cap');
      var krEnds = Array.isArray(krCap) ? krCap.length : 0;
      var krHud = document.getElementById('hud');
      var krMain = Boolean(krHud) && !krHud.classList.contains('sembunyi');
      clock = txt('jam') || '22.40';
      primaryLabel = 'Tugas';
      // #tugas menyimpan sampai 4 baris; tugas yang aktif selalu baris terakhir.
      var krTugas = document.querySelector('#tugas li:last-child');
      primaryValue = krTugas ? krTugas.textContent.trim() : 'Belum mulai';
      secondaryLabel = 'Akhir';
      secondaryValue = krEnds + '/4';
      if (krMain) { status = 'playing'; unlock('kr-ketuk'); }
      if (save.b >= 2) unlock('kr-bersama');
      if (krEnds >= 1) unlock('kr-akhir');
      if (krEnds >= 4) unlock('kr-semua');
    } else if (gameId === 'air-hitam') {
      // window.G adalah state game itu sendiri; di sini hanya dibaca.
      var ah = window.G || {};
      var ahP = ah.P || {};
      clock = '02:00';
      primaryLabel = 'Katup';
      primaryValue = (ah.stage || 0) + '/3';
      secondaryLabel = 'Senter';
      secondaryValue = Math.ceil((ahP.bat === undefined ? 1 : ahP.bat) * 100) + '%';
      if (ah.st === 'win') { status = 'victory'; unlock('ah-mercu'); }
      else if (ah.st === 'dead' || ah.st === 'kill') { status = 'gameover'; }
      else if (ah.st && ah.st !== 'load' && ah.st !== 'title') {
        status = 'playing';
        unlock('ah-jaga');
        if ((ah.stage || 0) >= 1) unlock('ah-katup');
        if (ahP.tower) { primaryLabel = 'Menara'; primaryValue = 'Naik'; unlock('ah-menara'); }
      }
    } else if (gameId === 'jangan-padam') {
      var jp = window.G || {};
      // P (pemain) adalah variabel global skrip game, bukan milik window.
      var jpP = (typeof P !== 'undefined' && P) || {};
      clock = '1931';
      primaryLabel = 'Panel';
      primaryValue = (jpP.on || 0) + '/4';
      secondaryLabel = 'Suar';
      secondaryValue = (jpP.flares || 0) + '/3';
      if (jp.st === 'win') { status = 'victory'; unlock('jp-naik'); }
      else if (jp.st === 'dead' || jp.st === 'kill') { status = 'gameover'; }
      else if (jp.st && jp.st !== 'load' && jp.st !== 'title') {
        status = 'playing';
        unlock('jp-turun');
        if ((jpP.on || 0) >= 1) unlock('jp-panel');
        if (jp.st === 'ride') { primaryLabel = 'Lori'; primaryValue = 'Melaju'; unlock('jp-lori'); }
      }
    } else if (gameId === 'hitung') {
      var htEnds = Array.isArray(save.akhir) ? save.akhir.length : 0;
      var htBab = Number(save.bab) || 0;
      clock = '22.40';
      primaryLabel = 'Kaset';
      primaryValue = htBab >= 12 ? '8/8' : (htBab >= 7 ? 'Menghapus' : (htBab + 1) + '/8');
      secondaryLabel = 'Akhir';
      secondaryValue = htEnds + '/6';
      // Tombol aksi di #bar hanya ada selama permainan berjalan.
      if (document.querySelector('#bar button') && !document.querySelector('.gerbang, .menu')) {
        status = 'playing';
        unlock('ht-kaset');
      }
      if (htBab >= 1) unlock('ht-hitung');
      if (htBab >= 7) unlock('ht-telepon');
      if (htEnds >= 1) unlock('ht-akhir');
    } else if (gameId === 'genggam') {
      // Game ini tidak membuka state-nya; layar akhirnya berisi catatan malam itu.
      var ggHud = document.getElementById('hud');
      var ggHasil = txt('hasil');
      if (!document.getElementById('wi-genggam')) {
        // Di HP, tombol WarungIndie ada di tengah atas; petunjuk game diturunkan ke bawahnya.
        var ggCss = document.createElement('style');
        ggCss.id = 'wi-genggam';
        ggCss.textContent = '.sentuh #petunjuk{top:max(11vh,60px)}';
        document.head.appendChild(ggCss);
      }
      clock = '01.40';
      primaryLabel = 'Malam';
      primaryValue = 'Belum mulai';
      secondaryLabel = 'Tangan';
      secondaryValue = 'Rara?';
      if (ggHasil) {
        status = 'victory';
        primaryValue = 'Jejak malam';
        unlock('gg-jejak');
        if (/tetap di depan pintu/.test(ggHasil)) unlock('gg-menunggu');
        // Di babak 8 "yang lain" selalu menggenggam pemain sekitar 4 detik; itu tidak dihitung.
        var ggLain = /yang lain selama (\d+ menit)? ?(?:(\d+) detik)?/.exec(ggHasil);
        if (!ggLain || (!ggLain[1] && +ggLain[2] <= 5)) unlock('gg-tidak-tertukar');
      } else if (ggHud && !ggHud.hidden) {
        status = 'playing';
        primaryValue = 'Di rumah Nenek';
        unlock('gg-mulai');
      }
    } else if (gameId === '8-detik') {
      var dtEnds = Array.isArray(save.akhir) ? save.akhir : [];
      var dtBab = (save.simpan && Number(save.simpan.bab)) || 0;
      var dtApp = document.getElementById('app');
      if (isEmbedded && !document.getElementById('wi-8-detik')) {
        // Di HP tegak, tombol WarungIndie menutupi bagian atas foto; fotonya diturunkan.
        var dtCss = document.createElement('style');
        dtCss.id = 'wi-8-detik';
        dtCss.textContent = '@media (orientation:portrait) and (pointer:coarse){#app{padding-top:54px}}';
        document.head.appendChild(dtCss);
      }
      clock = txt('jam') || '22.47';
      primaryLabel = 'Kamera';
      primaryValue = txt('nama').replace(/\d\d\.\d\d.*$/, '') || 'Belum mulai';
      secondaryLabel = 'Akhir';
      secondaryValue = dtEnds.length + '/5';
      if (document.querySelector('.ringkasan')) { status = 'victory'; }
      else if (dtApp && !dtApp.classList.contains('sembunyi')) { status = 'playing'; unlock('dt-buka'); }
      if (dtBab >= 4) unlock('dt-bertahan');
      // Akhir 'nanti' (menolak membuka kamera) sudah bisa dicapai di pembuka, jadi tidak dihitung.
      if (dtEnds.some(function (k) { return k !== 'nanti'; })) unlock('dt-akhir');
      if (dtEnds.indexOf('pulang') !== -1 || dtEnds.indexOf('terang') !== -1) unlock('dt-selamat');
    } else if (gameId === 'jamuan') {
      clock = 'SIANG';
      primaryLabel = 'Tatapan';
      primaryValue = (txt('tN') || '0') + '/' + (txt('tB') || '12');
      secondaryLabel = 'Hidangan';
      secondaryValue = txt('kNama') || (isVisible('akhir') ? 'Selesai' : 'Meja 40 Tamu');
      if (isVisible('akhir')) { status = 'victory'; unlock('jm-ending'); }
      else if (isVisible('hud')) {
        status = 'playing';
        unlock('jm-seat');
        if (isVisible('pilih')) unlock('jm-choice');
        if (Number(txt('tN') || '0') >= 5) unlock('jm-stares');
      }
    } else if (gameId === 'raga') {
      var rgInfo = txt('info');
      clock = txt('jam') || '5 MALAM';
      primaryLabel = 'Fase';
      primaryValue = rgInfo || 'Rumah';
      secondaryLabel = 'Jurnal';
      secondaryValue = isVisible('read') ? 'Membaca' : (isVisible('pita') ? 'Rekaman' : 'Aktif');
      if (!isVisible('menu')) {
        status = 'playing';
        unlock('rg-night1');
        if (isVisible('read')) unlock('rg-journal');
        if (isVisible('pita')) unlock('rg-tape');
      }
      var rgEnds = readStorage('raga_ends');
      if (Array.isArray(rgEnds) && rgEnds.length > 0) { status = 'victory'; unlock('rg-ending'); }
    } else if (gameId === 'sketsa-versi-1') {
      var sk1Info = txt('info').split('\n');
      clock = document.body.classList.contains('gb') ? 'SIANG' : 'MALAM';
      primaryLabel = 'Tahap';
      primaryValue = document.body.classList.contains('gb') ? 'Meja Gambar' : (sk1Info[0] || 'Kantor 2D');
      secondaryLabel = 'Sketsa 2D';
      secondaryValue = isVisible('celah') ? 'Bersembunyi' : (isVisible('akhir') ? 'Selesai' : 'Aktif');
      if (isVisible('akhir')) { status = 'victory'; unlock('sk1-ending'); }
      else if (!isVisible('menu')) {
        status = 'playing';
        unlock('sk1-first-sketch');
        if (document.body.classList.contains('gb')) unlock('sk1-draw-table');
        if (isVisible('celah')) unlock('sk1-hide');
      }
      var sk1Ends = readStorage('sk1_tamat');
      if (Array.isArray(sk1Ends) && sk1Ends.length > 0) unlock('sk1-ending');
    } else if (gameId === 'sketsa') {
      var skInfo = txt('info').split('\n');
      clock = document.body.classList.contains('gb') ? 'SIANG' : 'MALAM';
      primaryLabel = 'Tahap';
      primaryValue = document.body.classList.contains('gb') ? 'Meja Gambar' : (skInfo[0] || 'Kantor');
      secondaryLabel = 'Sketsa';
      secondaryValue = isVisible('celah') ? 'Bersembunyi' : (isVisible('akhir') ? 'Selesai' : 'Aktif');
      if (isVisible('akhir')) { status = 'victory'; unlock('sk-ending'); }
      else if (!isVisible('menu')) {
        status = 'playing';
        unlock('sk-first-sketch');
        if (document.body.classList.contains('gb')) unlock('sk-draw-table');
        if (isVisible('celah')) unlock('sk-hide');
      }
      var skEnds = readStorage('sk_ends');
      if (Array.isArray(skEnds) && skEnds.length > 0) unlock('sk-ending');
    } else if (gameId === 'lingkaran-lilin-coop') {
      clock = '2-6P';
      primaryLabel = 'Menang';
      primaryValue = String(save.wins || save.gamesPlayed || 0);
      secondaryLabel = 'Mode';
      secondaryValue = !isVisible('screen-start') ? 'Lingkaran Aktif' : 'Siap';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('ll-gather'); }
      if ((save.gamesPlayed || 0) >= 1) unlock('ll-first-match');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('ll-unmask'); }
      if ((save.possessedWins || save.hardWins || 0) > 0) unlock('ll-dark-win');
    } else if (gameId === 'alas-roban-0100') {
      clock = '01:00';
      primaryLabel = 'Lolos';
      primaryValue = String(save.wins || 0);
      secondaryLabel = 'Rute';
      secondaryValue = !isVisible('screen-start') ? 'KM Alas Roban' : 'Siap';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('ar-drive'); }
      if ((save.deaths || 0) > 0) unlock('ar-backseat');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('ar-escape'); }
      if ((save.hardWins || 0) > 0) unlock('ar-hard');
    } else if (gameId === 'angkringan-0200') {
      clock = '02:00';
      primaryLabel = 'Shift';
      primaryValue = String(save.wins || 0);
      secondaryLabel = 'Warung';
      secondaryValue = !isVisible('screen-start') ? 'Melayani Tamu' : 'Tutup';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('ak-open'); }
      if ((save.ghostsBanished || save.deaths || 0) > 0) unlock('ak-leaf-money');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('ak-dawn'); }
      if ((save.hardWins || 0) > 0) unlock('ak-hard');
    } else if (gameId === 'petak-umpet-boneka') {
      clock = 'RITUAL';
      primaryLabel = 'Menang';
      primaryValue = String(save.wins || 0);
      secondaryLabel = 'Status';
      secondaryValue = !isVisible('screen-start') ? 'Bersembunyi' : 'Siap';
      if (!isVisible('screen-start')) { status = 'playing'; unlock('pu-start'); }
      if ((save.deaths || 0) > 0) unlock('pu-found');
      if ((save.wins || 0) > 0) { status = 'victory'; unlock('pu-salt-win'); }
      if ((save.hardWins || 0) > 0) unlock('pu-hard');
    } else if (gameId === 'taman-satwa-kalang') {
      clock = 'KALANG';
      primaryLabel = 'Zona';
      primaryValue = txt('zone') || 'Pos Penjaga';
      secondaryLabel = 'Tugas';
      secondaryValue = txt('task') || (isVisible('hud') ? 'Shift Malam' : 'Siap');
      if (isVisible('hud')) {
        status = 'playing';
        unlock('tsk-enter');
        if (isVisible('finder')) unlock('tsk-photo');
        if (isVisible('film')) unlock('tsk-reel');
      }
      if (txt('award')) unlock('tsk-award');
    } else if (gameId === 'jakarta-berdarah') {
      clock = '02:17';
      primaryLabel = 'Distrik';
      primaryValue = txt('district') || 'Jakarta';
      secondaryLabel = 'HP';
      secondaryValue = txt('hp') || (isVisible('hud') ? 'Aktif' : 'Siap');
      if (isVisible('hud')) {
        status = 'playing';
        unlock('jb2-deploy');
        if (isVisible('boss')) unlock('jb2-boss');
        if (txt('district') && /monas/i.test(txt('district'))) unlock('jb2-monas');
      }
      if (isVisible('film') && /evakuasi|selamat|selesai/i.test(txt('sub'))) {
        status = 'victory';
        unlock('jb2-clear');
      }
    } else if (gameId === 'archipelago-wild-gp') {
      var awSave = save || {};
      var bestTimes = (awSave && typeof awSave.bestTimes === 'object' && awSave.bestTimes) || {};
      var trackKeys = Object.keys(bestTimes).filter(function (k) { return Number(bestTimes[k]) > 0; });
      var chapters = Array.isArray(awSave.completedChapters) ? awSave.completedChapters : [];
      var animal = String(awSave.selectedAnimalId || '');
      var hudVisible = Boolean(document.querySelector('.hud-root, .race-hud, [data-screen="hud"]'));
      var resultsVisible = Boolean(document.querySelector('.results-overlay, [data-screen="results"]'));
      clock = hudVisible ? 'RACE' : 'GP';
      primaryLabel = 'Lintasan';
      primaryValue = String(trackKeys.length) + '/5';
      secondaryLabel = 'Satwa';
      secondaryValue = animal ? animal.replace(/_/g, ' ') : 'Siap';
      if (hudVisible) status = 'playing';
      if (resultsVisible || trackKeys.length > 0 || chapters.length > 0) {
        unlock('awgp-first-race');
        if (resultsVisible) status = 'victory';
      }
      if (Number(bestTimes.bali_terraces) > 0 || chapters.indexOf(1) !== -1) {
        unlock('awgp-gold-bali');
      }
      var isChariot = /kintamani_pack|cassowary_sulky|rooster_quartet/i.test(animal);
      if (isChariot && (resultsVisible || trackKeys.length > 0 || chapters.length > 0)) {
        unlock('awgp-chariot-master');
      }
      if (trackKeys.length >= 5 || chapters.length >= 5) {
        unlock('awgp-grand-champion');
      }
    } else if (gameId === 'age-of-war-chronicles' || gameId === 'age-of-war-chronicles-2d') {
      var is2d = gameId === 'age-of-war-chronicles-2d';
      var aowRec = save || {};
      var aow = window.__AOW__ || null;
      var sim = aow && aow.sim ? aow.sim : null;
      var hud = aow && aow.hud ? aow.hud : null;
      var inBattle = Boolean(hud ? !hud.isTitleScreen : sim && sim.elapsed > 0);
      var pAge = sim && sim.player ? Number(sim.player.ageIndex || 0) : 0;
      var pGold = sim && sim.player ? Math.floor(Number(sim.player.gold || 0)) : 0;
      var pHp = sim && sim.player ? Math.max(0, Math.floor(Number(sim.player.baseHp || 0))) : 0;
      var ageNames = ['Stone', 'Castle', 'Renaissance', 'Industrial', 'Modern', 'Future'];
      clock = inBattle ? (ageNames[pAge] || ('Era ' + (pAge + 1))) : (is2d ? '2D HD' : '3D');
      primaryLabel = 'Emas';
      primaryValue = inBattle ? String(pGold) : (String(aowRec.wins || 0) + ' Menang');
      secondaryLabel = 'Markas';
      secondaryValue = inBattle ? (String(pHp) + ' HP') : 'Siap';
      if (inBattle) status = 'playing';
      if (sim && sim.winner === 'player') status = 'victory';
      else if (sim && sim.winner === 'enemy') status = 'gameover';

      if (pAge >= 1 || Number(aowRec.wins || 0) >= 1) {
        unlock(is2d ? 'aow2d-first-evolve' : 'aow-first-evolve');
      }
      var specUsed = Boolean(
        (sim && sim.matchTelemetry && Number(sim.matchTelemetry.damageSpecials || 0) > 0) ||
        (sim && sim.player && Number(sim.player.specialCooldown || 0) > 0)
      );
      if (specUsed) {
        unlock(is2d ? 'aow2d-meteor-rain' : 'aow-meteor-strike');
      }
      if (pAge >= 5) {
        unlock(is2d ? 'aow2d-future-titan' : 'aow-future-age');
      }
      if (Number(aowRec.insaneWins || 0) >= 1) {
        unlock(is2d ? 'aow2d-insane-clear' : 'aow-insane-victory');
      }
    } else if (gameId === 'sky-train-nomad') {
      var stnDbg = window.__STN_DEBUG__ && window.__STN_DEBUG__.world ? window.__STN_DEBUG__.world.state : null;
      var stnPayload = stnDbg || (save && save.payload && typeof save.payload === 'object' ? save.payload : null);
      var stnStarted = Boolean(stnPayload && stnPayload.started);
      var stnVictory = Boolean(stnPayload && stnPayload.victory);
      var stnGameOver = Boolean(stnPayload && stnPayload.gameOver);
      var stnAlt = stnPayload ? Math.round(Number(stnPayload.altitudeM || 500)) : 500;
      var stnCars = stnPayload && Array.isArray(stnPayload.cars) ? stnPayload.cars.length : 0;
      var stnCrowns = stnPayload ? Math.floor(Number(stnPayload.brassCrowns || 0)) : 0;
      var stnTier = stnPayload ? Number(stnPayload.biomeTier || 1) : 1;
      var stnBosses = stnPayload && Array.isArray(stnPayload.defeatedBossIds) ? stnPayload.defeatedBossIds.length : 0;
      clock = stnStarted ? (String(stnAlt) + 'm') : '2D';
      primaryLabel = 'Gerbong';
      primaryValue = stnCars > 0 ? (String(stnCars) + ' Car') : 'Siap';
      secondaryLabel = 'Crowns';
      secondaryValue = stnStarted ? String(stnCrowns) : 'Aether';
      if (stnVictory) status = 'victory';
      else if (stnGameOver) status = 'gameover';
      else if (stnStarted) status = 'playing';

      if (stnStarted) unlock('stn-maiden-voyage');
      if (stnCars >= 4) unlock('stn-modular-architect');
      if (stnTier >= 2 || stnBosses >= 1) unlock('stn-sky-strata');
      if (stnVictory || stnBosses >= 3) unlock('stn-apex-slayer');
    }

    post({
      type: 'WI_TELEMETRY',
      status: status,
      clock: clock,
      primaryLabel: primaryLabel,
      primaryValue: primaryValue,
      secondaryLabel: secondaryLabel,
      secondaryValue: secondaryValue
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireBackLinks();
    sampleTelemetry();
  });

  if (night && isEmbedded) {
    var queued = false;
    window.addEventListener('malam:store', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; sampleTelemetry(); });
    });
    document.addEventListener('keydown', function (event) {
      if (!playerConnected || !event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      var key = event.key.toLowerCase();
      if (!/^[mfhspg]$/.test(key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      post({ type: 'WI_SHORTCUT', key: key });
    }, true);
  }
  if (!night || isEmbedded) setInterval(sampleTelemetry, 1000);
  if (document.readyState !== 'loading') {
    wireBackLinks();
    sampleTelemetry();
  }
})();
