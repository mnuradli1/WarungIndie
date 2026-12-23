/* ============================================================================
   shared/warungindie-sdk.js — WarungIndie.com Iframe Bridge & Telemetry SDK
   Zero dependencies • Safe standalone & inside iframe • Works http:// & file://
   Exposes window.WarungIndieSDK
   ============================================================================ */
(function (global) {
  'use strict';

  var currentMeta = { gameId: 'unknown', title: document.title || 'Antologi Malam 02:00' };
  var listeners = { mute: [], pause: [] };
  var isEmbedded = false;
  try { isEmbedded = global.parent && global.parent !== global; } catch (e) { isEmbedded = true; }

  function post(type, payload) {
    if (!isEmbedded) return;
    try {
      var msg = Object.assign({
        source: 'ANTOLOGI_MALAM_0200',
        type: type,
        gameId: currentMeta.gameId,
        title: currentMeta.title,
        ts: Date.now()
      }, payload || {});
      global.parent.postMessage(msg, '*');
    } catch (e) {}
  }

  function init(meta) {
    if (meta) {
      if (meta.gameId) currentMeta.gameId = meta.gameId;
      if (meta.title) currentMeta.title = meta.title;
    }
    post('WARUNGINDIE_READY', {
      viewport: { w: global.innerWidth, h: global.innerHeight },
      mobile: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '')
    });
  }

  function trackStart(extra) {
    post('WARUNGINDIE_GAME_START', extra || {});
  }

  function trackWin(extra) {
    post('WARUNGINDIE_GAME_WIN', Object.assign({ outcome: 'win' }, extra || {}));
  }

  function trackGameOver(extra) {
    post('WARUNGINDIE_GAME_OVER', Object.assign({ outcome: 'gameover' }, extra || {}));
  }

  function trackMedal(medalId, medalName) {
    post('WARUNGINDIE_MEDAL', { medalId: medalId, medalName: medalName });
  }

  function onParentCommand(kind, fn) {
    if (listeners[kind] && typeof fn === 'function') listeners[kind].push(fn);
  }

  // Listen for optional commands from WarungIndie.com parent shell
  global.addEventListener('message', function (ev) {
    var data = ev && ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'WARUNGINDIE_MUTE') {
      listeners.mute.forEach(function (fn) { try { fn(!!data.muted); } catch (e) {} });
    } else if (data.type === 'WARUNGINDIE_PAUSE') {
      listeners.pause.forEach(function (fn) { try { fn(!!data.paused); } catch (e) {} });
    }
  });

  // Auto-observe Start & End screens so every game emits events with zero manual boilerplate
  function autoWire() {
    var pathMatch = (global.location.pathname || '').match(/(\d\d-[a-z0-9-]+)/i);
    if (pathMatch && currentMeta.gameId === 'unknown') {
      currentMeta.gameId = pathMatch[1];
    }
    currentMeta.title = (document.title || currentMeta.gameId).split('—')[0].trim();
    init(currentMeta);

    var startBtn = document.querySelector('#btn-start, #btn-power-on');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        trackStart();
      });
    }

    // Observe visibility changes on standard end-screen elements
    var endSelectors = ['#screen-victory', '#screen-gameover', '#screen-ending', '#end-screen', '#overlay-end'];
    var firedMap = {};
    if (typeof MutationObserver !== 'undefined') {
      endSelectors.forEach(function (sel) {
        var el = document.querySelector(sel);
        if (!el) return;
        var mo = new MutationObserver(function () {
          var visible = !el.hidden && !el.classList.contains('hidden') &&
            (el.classList.contains('active') || getComputedStyle(el).display !== 'none');
          if (visible && !firedMap[sel]) {
            firedMap[sel] = true;
            var txt = (el.textContent || '').slice(0, 120);
            var isWin = /victory|win/i.test(sel) || /selamat|subuh|lolos|selesai|menang|true ending|rem darurat/i.test(txt);
            if (isWin) trackWin({ screen: sel });
            else trackGameOver({ screen: sel });
          } else if (!visible) {
            firedMap[sel] = false;
          }
        });
        mo.observe(el, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoWire);
  } else {
    autoWire();
  }

  global.WarungIndieSDK = {
    isEmbedded: function () { return isEmbedded; },
    init: init,
    trackStart: trackStart,
    trackWin: trackWin,
    trackGameOver: trackGameOver,
    trackMedal: trackMedal,
    onParentCommand: onParentCommand
  };
})(window);
