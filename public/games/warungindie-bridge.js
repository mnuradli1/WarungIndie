(function () {
  if (window.__WI_BRIDGE_INIT__) return;
  window.__WI_BRIDGE_INIT__ = true;

  var isEmbedded = window.parent && window.parent !== window;
  if (isEmbedded) {
    document.documentElement.classList.add('wi-embedded');
  }

  // Detect gameId from URL path
  var path = window.location.pathname || '';
  var GAME_MAP = [
    { match: '01-kamar-07-ketindihan', id: 'kamar-07-ketindihan', storage: 'kamar07_meta_v1' },
    { match: '02-kosan-meteran-mati', id: 'kosan-meteran-mati', storage: 'kosan02_memory_v1' },
    { match: '03-hp-hilang-kamar-07', id: 'hp-hilang-kamar-07', storage: 'hp_hilang_k07_v1' },
    { match: '04-cctv-pos-ronda', id: 'cctv-pos-ronda', storage: 'pos_ronda_cctv_v1' },
    { match: '05-gang-buntu-0200', id: 'gang-buntu-0200', storage: 'gang_buntu_0200_v1' },
    { match: '06-ketindihan-0230', id: 'ketindihan-0230', storage: 'ketindihan_0230_v1' }
  ];

  var gameMeta = GAME_MAP.find(function (g) {
    return path.indexOf(g.match) !== -1;
  });
  var gameId = gameMeta ? gameMeta.id : 'unknown';

  function post(payload) {
    if (!isEmbedded) return;
    try {
      window.parent.postMessage(Object.assign({ source: 'warungindie-bridge', gameId: gameId }, payload), '*');
    } catch (e) {}
  }

  // Intercept back-to-anthology links when embedded inside WarungIndie
  function wireBackLinks() {
    if (!isEmbedded) return;
    var links = document.querySelectorAll('a[href*="../index.html"]');
    links.forEach(function (a) {
      if (a.getAttribute('data-wi-exit') === 'true') return;
      a.setAttribute('data-wi-exit', 'true');
      a.textContent = '← Kembali ke WarungIndie';
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        post({ type: 'WI_EXIT_TO_STORE' });
      });
    });
  }

  // Gamma / Brightness boost message handler from WarungIndie Arcade HUD
  window.addEventListener('message', function (ev) {
    var data = ev.data;
    if (!data || data.target !== 'warungindie-bridge') return;
    if (data.type === 'WI_SET_GAMMA') {
      var val = Number(data.value) || 1;
      document.documentElement.style.filter = val === 1 ? '' : 'brightness(' + val + ') contrast(' + (val > 1 ? 1.04 : 1) + ')';
    }
    if (data.type === 'WI_FOCUS') {
      try { window.focus(); } catch (e) {}
    }
  });

  // Track emitted achievements per session to avoid spamming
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
    if (!el) return false;
    if (el.hidden) return false;
    if (el.classList.contains('hidden')) return false;
    if (el.classList.contains('screen') && !el.classList.contains('screen-active') && !el.classList.contains('active') && !el.classList.contains('overlay-screen')) {
      var st = window.getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
    }
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }

  function readStorage() {
    if (!gameMeta || !gameMeta.storage) return null;
    try {
      var raw = localStorage.getItem(gameMeta.storage);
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
    var status = 'menu';
    var clock = '--:--';
    var primaryLabel = 'Status';
    var primaryValue = 'Siap';
    var secondaryLabel = 'Sesi';
    var secondaryValue = '@GameHorror2';

    if (gameId === 'kamar-07-ketindihan') {
      clock = txt('game-clock') || '02:00';
      primaryLabel = 'Panik';
      primaryValue = txt('panic-text') || '0%';
      secondaryLabel = 'Baterai HP';
      secondaryValue = txt('battery-text') || '90%';

      if (isVisible('screen-victory')) {
        status = 'victory';
        unlock('k07-dawn-survivor');
      } else if (isVisible('screen-gameover')) {
        status = 'gameover';
      } else if (isVisible('screen-game')) {
        status = 'playing';
        unlock('k07-first-night');
        if (isVisible('view-kamar')) unlock('k07-flash-master');
        if (clock >= '03:00') unlock('k07-past-3am');
      }
      if (save.victories > 0 || (Array.isArray(save.endings) && save.endings.length > 0)) {
        unlock('k07-dawn-survivor');
      }
    } else if (gameId === 'kosan-meteran-mati') {
      clock = txt('hud-clock') || '02:00';
      primaryLabel = 'Token PLN';
      primaryValue = txt('hud-meter-pct') || '72%';
      secondaryLabel = 'Napas';
      secondaryValue = txt('hud-breath-pct') || '100%';

      if (isVisible('screen-victory')) {
        status = 'victory';
        unlock('kosan-dawn');
      } else if (isVisible('screen-gameover')) {
        status = 'gameover';
        unlock('kosan-met-shadow');
      } else if (!isVisible('screen-start')) {
        status = 'playing';
        unlock('kosan-first-step');
        if (clock >= '03:00') unlock('kosan-token-keeper');
      }
      if (save.wins > 0) unlock('kosan-dawn');
      if (save.deaths > 0) unlock('kosan-met-shadow');
    } else if (gameId === 'hp-hilang-kamar-07') {
      clock = txt('status-clock') || '02:07';
      primaryLabel = 'Baterai';
      primaryValue = txt('battery-pct') || '68%';
      secondaryLabel = 'Layar';
      if (isVisible('screen-ending')) {
        status = 'victory';
        secondaryValue = 'Ending';
        unlock('hp-truth-found');
      } else if (!isVisible('screen-splash')) {
        status = 'playing';
        unlock('hp-power-on');
        if (isVisible('view-lock')) {
          secondaryValue = 'Lockscreen';
        } else {
          secondaryValue = isVisible('view-camera') ? 'Kamera Flash' : 'OS Raka';
          unlock('hp-pin-cracked');
          if (isVisible('view-camera')) unlock('hp-flash-defense');
        }
      } else {
        secondaryValue = 'Mati';
      }
      if (save.endings && Object.keys(save.endings).length > 0) unlock('hp-truth-found');
    } else if (gameId === 'cctv-pos-ronda') {
      clock = txt('shift-clock') || '00:00';
      primaryLabel = 'Daya';
      primaryValue = txt('power-val') || '100%';
      var camId = txt('osd-cam-id') || 'CAM 01';
      secondaryLabel = 'Kamera';
      secondaryValue = camId;

      if (!isVisible('start-screen')) {
        status = 'playing';
        unlock('cctv-on-duty');
        if (lastCamId && camId !== lastCamId) {
          camSwitches++;
          if (camSwitches >= 3) unlock('cctv-watcher');
        }
        lastCamId = camId;
        if (clock >= '02:00') unlock('cctv-midnight-hold');
        if (clock >= '05:00') {
          status = 'victory';
          unlock('cctv-shift-clear');
        }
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

      if (isVisible('screen-victory')) {
        status = 'victory';
        unlock('gang-escape');
      } else if (isVisible('screen-gameover')) {
        status = 'gameover';
      } else if (isVisible('screen-game')) {
        status = 'playing';
        unlock('gang-first-step');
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

      var hardBtn = document.querySelector('.hard-toggle.active');
      if (hardBtn) unlock('tindih-hardcore');

      if (isVisible('screen-victory')) {
        status = 'victory';
        unlock('tindih-free');
      } else if (isVisible('screen-gameover')) {
        status = 'gameover';
      } else if (isVisible('screen-game')) {
        status = 'playing';
        unlock('tindih-awake');
        if ((parseInt(bpmStr, 10) || 0) >= 105) unlock('tindih-adrenaline');
      }
      if (save.escapes > 0) unlock('tindih-free');
    }

    post({
      type: 'WI_TELEMETRY',
      status: status,
      clock: clock,
      primaryLabel: primaryLabel,
      primaryValue: primaryValue,
      secondaryLabel: secondaryLabel,
      secondaryValue: secondaryValue,
      saveSnapshot: save
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireBackLinks();
    sampleTelemetry();
  });

  setInterval(sampleTelemetry, 1000);
  if (document.readyState !== 'loading') {
    wireBackLinks();
    sampleTelemetry();
  }
})();
