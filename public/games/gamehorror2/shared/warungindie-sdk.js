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
      global.parent.postMessage(msg, prefixes?.[mission] && location.origin!=='null' ? location.origin : '*');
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

  var reported=false;
  function trackWin(extra) {
    if(reported&&prefixes[mission])return;
    reported=true;
    post('WARUNGINDIE_GAME_WIN', Object.assign({ outcome: 'win' }, extra || {}));
  }

  function trackGameOver(extra) {
    if(reported&&prefixes[mission])return;
    reported=true;
    post('WARUNGINDIE_GAME_OVER', Object.assign({ outcome: 'gameover' }, extra || {}));
  }

  function trackMedal(medalId, medalName) {
    post('WARUNGINDIE_MEDAL', { medalId: medalId, medalName: medalName });
  }

  function onParentCommand(kind, fn) {
    if (listeners[kind] && typeof fn === 'function') listeners[kind].push(fn);
  }

  // WarungIndie renders the current HUD alongside the iframe. Only read
  // public labels. Private roles, names and the answer to a puzzle never
  // go into a player message, even on the pass-and-play screen.
  var mission = Number(document.querySelector('script[data-title]')?.dataset.title);
  var entered = ('- k07-first-night kosan-first-step hp-power-on cctv-on-duty gang-first-step tindih-awake - sj-enter kj-shift mj-sit kt-board fm-onair - ar-drive ak-open pu-start').split(' ');
  var cleared = ('- k07-dawn-survivor kosan-dawn - cctv-shift-clear gang-escape tindih-free gema-escape sj-escape - - kt-brake fm-clear - ar-escape ak-dawn -').split(' ');
  var difficult = ('- - - - - - - gema-hard sj-hard kj-hard mj-kliwon kt-hard fm-kliwon - ar-hard ak-hard pu-hard').split(' ');
  var awards = new Set();
  var badgeKey = 'malam.wi.' + mission;
  var prefixes = ('- k07 kosan hp cctv gang tindih gema sj kj mj kt fm ll ar ak pu').split(' ');
  function validAward(id) {
    return !!prefixes[mission] && typeof id === 'string' && id.startsWith(prefixes[mission] + '-') && /^[a-z0-9-]{3,42}$/.test(id);
  }
  if (prefixes[mission]) {
    try {
      var saved = JSON.parse(localStorage.getItem(badgeKey));
      if (Array.isArray(saved)) saved.filter(validAward).forEach(function (v) { awards.add(v); });
    } catch (_) {}
  }
  function achieve(id) {
    if (!validAward(id) || awards.has(id)) return;
    awards.add(id);
    try { localStorage.setItem(badgeKey,JSON.stringify(Array.from(awards))); } catch (_) {}
    if (isEmbedded) global.dispatchEvent(new Event('malam:store'));
  }
  function started() {
    reported=false;
    trackStart();
    achieve(entered[mission]);
    if (isEmbedded) global.dispatchEvent(new Event('malam:store'));
  }
  function finished(run) {
    if (!run || Number(run.id)!==mission) return;
    if(run.won)trackWin();else trackGameOver();
    if (run.won) {
      achieve(cleared[mission]);
      if (/^(hard|nightmare)(\.|$)/.test(run.route)) achieve(difficult[mission]);
    } else if (mission===11) achieve('kt-left');
    if (isEmbedded) global.dispatchEvent(new Event('malam:store'));
  }
  // Recover only facts the old save actually proves. A generic death cannot
  // establish that someone was caught while hidden or saw the mirror ghost.
  function historyOf(s) {
    var n=mission, found=new Set(awards);
    function award(id) { if(validAward(id))found.add(id); }
    var oldWin=n===5||n===6?s.escapes>0:n===4?s.wins>0||s.extremeWins>0||s.winsExtreme>0:s.wins>0;
    if(oldWin)award(cleared[n]);
    if(s.hardWins>0||n===14&&s.kliwonWins>0)award(difficult[n]);
    if(n===3 && (Array.isArray(s.endings)?s.endings.some(Boolean):
       s.endings&&typeof s.endings==='object'&&Object.values(s.endings).some(Boolean)))award('hp-truth-found');
    if(n===5){
      var catalog=new Set();
      [s.discovered,s.anomaliesSeen].forEach(function (a) {
        if(Array.isArray(a))a.forEach(function (v){ if(typeof v==='string'||Number.isInteger(v))catalog.add(v); });
      });
      if(catalog.size>=2)award('gang-anomaly-hunter');
    }
    if(n===6 && (s.hardMode===true||s.hardWins>0))award('tindih-hardcore');
    if(n===7 && s.bestKeys>=1)award('gema-key');
    if(n===9 && s.casesSolved>0)award('kj-clear');
    if(n===10 && s.bestStreak>=3)award('mj-win');
    if(n===11 && s.deaths>0)award('kt-left');
    if(n===13 && Array.isArray(s.endings)){
      if(s.endings.includes('inang_menang') || s.duelDark===true)award('ll-dark-win');
      if(s.endings.includes('subuh_bersih')||s.endings.includes('subuh_redup'))award('ll-unmask');
    }
    if(n===14 && s.banishedTotal>0)award('ar-backseat');
    if(n===16 && Array.isArray(s.endings) && s.endings.some(function (e) {
      return ['normal','kliwon','clean','nama'].includes(e);
    }))award('pu-salt-win');
    return Array.from(found);
  }
  var panels = [
    null,
    ['game-clock','Detak','hud-bpm','Baterai','hud-bat'],
    ['hud-clock','Token PLN','hud-kwh-val','Detak','hud-bpm'],
    ['status-clock','Baterai','battery-pct','Layar',null],
    ['shift-clock','Daya','power-val','Kamera','osd-cam-id'],
    ['hud-clock','Lokasi','hud-gang','Jarak','hud-dist'],
    ['hud-clock','Detak','hud-bpm','Arah','hud-zone'],
    [null,'Kunci','hud-keys','Sektor','hud-sector'],
    ['hud-clock','Sekring','hud-fuses-txt','Ruang','hud-room'],
    ['hud-clock','Bukti','hud-clues-count','Suhu','hud-temp'],
    ['hud-round','Sisa','hud-deck-count','Mode',null],
    ['live-clock-hud','Posisi','hud-carriage-label','Napas','breath-val'],
    ['shift-clock','Sinyal','val-stability','Studio','booth-status-text'],
    ['hud-night','Lilin','hud-candles-text','Ritual',null],
    ['hud-km','Laju','hud-speed','Lampu','hud-beam-tag'],
    ['shift-clock','Pelanggan','customer-counter','Omzet','omzet-display'],
    ['hud-clock','Ruang','hud-room','Garam','hud-salt']
  ];
  // Only export the public artwork. A wide stage may have larger decorative
  // canvases. The photo reader can contain a solution and the ritual register
  // can contain player names, so neither can be a fallback screenshot.
  var surfaces = '- room game bg-stage cctv alley bedroom bunker game morgue table train booth circle drive warung house'.split(' ');
  function publicCanvas() {
    var name=surfaces[mission];
    if(!name)return null;
    if(mission===3){
      var scare=document.getElementById('scare-canvas');
      if(scare&&!scare.classList.contains('hidden')&&scare.getClientRects().length)return scare;
    }
    var scene=document.getElementById(name+'-canvas');
    // The telephone reuses its GPU surface for both the lock screen and
    // the private viewfinder. The wallpaper has a dedicated safe copy.
    if(mission===3)return scene;
    // Never pick the biggest layer. A GPU surface must be bound to the
    // existing public view, not a puzzle, role, vote or diary.
    return global.NightStage?.publicSurface(scene) || scene;
  }
  function currentSession(save) {
    var m=global.Malam, row=panels[mission];
    if(!m || m.id!==mission || !row)return null;
    function text(id) {
      if(!id)return '';
      var el=document.getElementById(id);
      return el?el.textContent.trim().replace(/\s+/g,' ').slice(0,32):'';
    }
    function visible(id) {
      var el=document.getElementById(id);
      return !!el && !el.hidden && !el.classList.contains('hidden') && el.getClientRects().length>0;
    }
    var end=m.lastRun && ['screen-victory','screen-gameover','screen-ending','end-screen'].some(visible);
    var status=end?(m.lastRun.won?'victory':'gameover'):m.active?'playing':'menu';
    var a=text(row[2]), b=text(row[4]);
    if(mission===3)b=status==='menu'?'Mati':end?'Selesai':visible('view-lock')?'Terkunci':visible('view-camera')?'Kamera':'Ponsel';
    if(mission===4 && /^\d+$/.test(a))a+='%';
    if(mission===8)a=a.replace(/^sekring\s+/i,'');
    if(mission===10)b=m.nightmare?'Mimpi buruk':m.hard?'Kliwon':m.easy?'Mudah':'Normal';
    if(mission===13)b=status==='menu'?'Siap':end?'Selesai':'Berlangsung';
    var data={status:status,clock:text(row[0])||(mission===7?'GEMA':'—'),primaryLabel:row[1],
      primaryValue:a||'—',secondaryLabel:row[3],secondaryValue:b||'—'};
    if(status==='menu'){
      data.primaryLabel='Status';data.primaryValue='Siap';
      data.secondaryLabel='Mode';data.secondaryValue=document.querySelector('#night-level option:checked')?.textContent||'Normal';
    }
    return {telemetry:data,achievements:historyOf(save||{})};
  }

  // Listen for optional commands from WarungIndie.com parent shell
  global.addEventListener('message', function (ev) {
    if (ev.source !== global.parent || (isEmbedded && ev.origin !== global.location.origin)) return;
    var data = ev && ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'WARUNGINDIE_MUTE') {
      listeners.mute.forEach(function (fn) { try { fn(!!data.muted); } catch (e) {} });
    } else if (data.type === 'WARUNGINDIE_PAUSE') {
      listeners.pause.forEach(function (fn) { try { fn(!!data.paused); } catch (e) {} });
    }
  });

  // A store mute sits after the limiter. It never resumes a paused game,
  // suspends a microphone analyser, or touches the player's saved settings.
  var outputs=new Map(),storeMuted=false;
  function output(ctx){
    if(!isEmbedded)return ctx.destination;
    if(outputs.has(ctx))return outputs.get(ctx);
    var gate=ctx.createGain();
    gate.gain.value=storeMuted?0:1;
    gate.connect(ctx.destination);
    outputs.set(ctx,gate);
    ctx.addEventListener?.('statechange',function(){
      if(ctx.state==='closed')outputs.delete(ctx);
    });
    return gate;
  }
  function muteOutput(value){
    if(storeMuted===value)return;
    storeMuted=value;
    outputs.forEach(function(node,ctx){
      if(ctx.state==='closed'){outputs.delete(ctx);return}
      var g=node.gain,now=ctx.currentTime;
      g.cancelScheduledValues(now);
      if(ctx.state==='running'){
        g.setValueAtTime(g.value,now);
        g.linearRampToValueAtTime(value?0:1,now+.012);
      }else g.value=value?0:1;
    });
  }

  // Auto-observe Start & End screens so every game emits events with zero manual boilerplate
  function autoWire() {
    var pathMatch = (global.location.pathname || '').match(/(\d\d-[a-z0-9-]+)/i);
    if (pathMatch && currentMeta.gameId === 'unknown') {
      currentMeta.gameId = pathMatch[1];
    }
    currentMeta.title = (document.title || currentMeta.gameId).split('—')[0].trim();
    init(currentMeta);

    // These games resolve a shared ending screen in events.js. A DOM
    // observer would also miss retries or classify a good ending as death.
    if(prefixes[mission])return;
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
            var isWin = el.matches('#screen-victory, #screen-win, .victory, .good');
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
    output: output,
    muteOutput: muteOutput,
    achieve: achieve,
    started: started,
    finished: finished,
    publicCanvas: publicCanvas,
    currentSession: currentSession,
    isEmbedded: function () { return isEmbedded; },
    init: init,
    trackStart: trackStart,
    trackWin: trackWin,
    trackGameOver: trackGameOver,
    trackMedal: trackMedal,
    onParentCommand: onParentCommand
  };
})(window);
