/* ============================================================================
   shared/hub-epilogue.js — Anthology Medals (19 Achievements) +
   Secret Playable Meta-Horror Epilogue "PINTU 00:00 — ARSIP TERAKHIR"
   Powered by HorrorFX + HorrorAudioPro + HorrorShare • Pure Code
   ============================================================================ */
(function (global) {
  'use strict';

  var EPILOGUE_KEY = 'antologi_epilog_v1';

  function readJSON(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeJSON(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  function getEpilogueSave() {
    return readJSON(EPILOGUE_KEY) || { unlocked: false, completed: false, ending: null };
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function nowHHMM() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function collectAnthologyState() {
    var d1 = readJSON('kamar07_meta_v1') || {};
    var d2 = readJSON('kosan02_memory_v1') || {};
    var d3 = readJSON('hp_hilang_k07_v1') || {};
    var d4 = readJSON('pos_ronda_cctv_v1') || {};
    var d5 = readJSON('gang_buntu_0200_v1') || {};
    var d6 = readJSON('ketindihan_0230_v1') || {};
    var d7 = readJSON('gema_bunker_v1') || {};
    var d8 = readJSON('sightjack_rs13_v1') || {};
    var d9 = readJSON('kamar_jenazah_v1') || {};
    var d10 = readJSON('meja_jelangkung_v1') || {};
    var d11 = readJSON('kereta_06_v1') || {};
    var d12 = readJSON('siaran_996fm_v1') || {};
    var d13 = readJSON('lingkaran_lilin_v1') || {};
    var d14 = readJSON('alas_roban_v1') || {};
    var d15 = readJSON('angkringan_0200_v1') || {};
    var d16 = readJSON('petak_umpet_v1') || {};
    var epi = getEpilogueSave();

    var e1 = Array.isArray(d1.endings) ? d1.endings.length : 0;
    var e3 = Array.isArray(d3.endings) ? d3.endings.length : (d3.endings ? Object.values(d3.endings).filter(Boolean).length : 0);

    var w = {
      g01: (d1.wins || 0) > 0 || e1 > 0,
      g02: (d2.wins || 0) > 0 || (d2.nightmareWins || 0) > 0,
      g03: (d3.wins || 0) > 0 || e3 > 0,
      g04: (d4.wins || 0) > 0 || (d4.extremeWins || 0) > 0,
      g05: (d5.escapes || 0) > 0,
      g06: (d6.escapes || 0) > 0,
      g07: (d7.wins || 0) > 0 || (d7.hardWins || 0) > 0,
      g08: (d8.wins || 0) > 0 || (d8.hardWins || 0) > 0,
      g09: (d9.wins || 0) > 0 || (d9.hardWins || 0) > 0,
      g10: (d10.wins || 0) > 0 || (d10.hardWins || 0) > 0,
      g11: (d11.wins || 0) > 0 || (d11.hardWins || 0) > 0,
      g12: (d12.wins || 0) > 0 || (d12.hardWins || 0) > 0,
      g13: (d13.wins || 0) > 0,
      g14: (d14.wins || 0) > 0 || (d14.hardWins || 0) > 0,
      g15: (d15.wins || 0) > 0 || (d15.hardWins || 0) > 0,
      g16: (d16.wins || 0) > 0 || (d16.hardWins || 0) > 0
    };

    var clearedCount = Object.keys(w).filter(function (k) { return w[k]; }).length;
    var anyHard = (d2.nightmareWins || 0) > 0 || (d4.extremeWins || 0) > 0 || (d6.hardEscapes || 0) > 0 ||
      (d7.hardWins || 0) > 0 || (d8.hardWins || 0) > 0 || (d9.hardWins || 0) > 0 ||
      (d10.hardWins || 0) > 0 || (d11.hardWins || 0) > 0 || (d12.hardWins || 0) > 0 ||
      (d14.hardWins || 0) > 0 || (d15.hardWins || 0) > 0 || (d16.hardWins || 0) > 0;
    var totalDeaths = (d1.deaths || 0) + (d2.deaths || 0) + (d3.deaths || 0) + (d4.deaths || 0) +
      (d5.resets || 0) + (d6.deaths || 0) + (d7.deaths || 0) + (d8.deaths || 0) +
      (d9.deaths || 0) + (d10.deaths || 0) + (d11.deaths || 0) + (d12.deaths || 0) +
      (d13.deaths || 0) + (d14.deaths || 0) + (d15.deaths || 0) + (d16.deaths || 0);

    var medals = [
      { id: 'first', icon: '🕯️', name: 'Penyintas Pertama', desc: 'Tamatkan minimal 1 game di Antologi Malam 02:00.', ok: clearedCount >= 1 },
      { id: 'm01', icon: '📱', name: 'Penghuni Kamar 07', desc: 'Bertahan hingga 04:30 di Kamar 07: Ketindihan.', ok: w.g01 },
      { id: 'm02', icon: '⚡', name: 'Penjaga Token PLN', desc: 'Selamat di Kosan 02:00: Meteran Mati.', ok: w.g02 },
      { id: 'm03', icon: '🔑', name: 'Detektif HP Raka', desc: 'Buka misteri HP Hilang: Kamar No. 7.', ok: w.g03 },
      { id: 'm04', icon: '📹', name: 'Mata Elang Pos Ronda', desc: 'Selesaikan shift 05:00 di CCTV Pos Ronda.', ok: w.g04 },
      { id: 'm05', icon: '🔦', name: 'Penakluk Gang Buntu', desc: 'Keluar ke Jalan Raya di Gang Buntu 02:00.', ok: w.g05 },
      { id: 'm06', icon: '👁️', name: 'Kebal Ketindihan', desc: 'Bangun Subuh di Ketindihan 02:30.', ok: w.g06 },
      { id: 'm07', icon: '📡', name: 'Telinga Tajam Bunker', desc: 'Lolos dengan 3 kunci di Gema: Bunker Belanda.', ok: w.g07 },
      { id: 'm08', icon: '🏥', name: 'Pembajak Mata RSUD', desc: 'Nyalakan Lift Darurat di Sight-Jack: Bangsal 13.', ok: w.g08 },
      { id: 'm09', icon: '🧪', name: 'Forensik Berdarah Dingin', desc: 'Segel jenazah yang benar di Shift Kamar Jenazah.', ok: w.g09 },
      { id: 'm10', icon: '🔥', name: 'Raja Meja Lilin', desc: 'Menangkan taruhan di Meja Jelangkung.', ok: w.g10 },
      { id: 'm11', icon: '🚆', name: 'Penumpang Terakhir', desc: 'Tarik rem darurat di Kereta Terakhir: Gerbong 06.', ok: w.g11 },
      { id: 'm12', icon: '📻', name: 'Penyiar Tengah Malam', desc: 'Jaga pemancar sampai 04:30 di Siaran 99.6 FM.', ok: w.g12 },
      { id: 'm13', icon: '🕯️', name: 'Lingkaran Tongkrongan', desc: 'Tangkap Yang Kesurupan di Lingkaran Lilin (2–6 Pemain).', ok: w.g13 },
      { id: 'm14', icon: '🚗', name: 'Supir Alas Roban', desc: 'Tembus KM 10 tanpa tumbang di Alas Roban 01:00.', ok: w.g14 },
      { id: 'm15', icon: '☕', name: 'Juragan Angkringan', desc: 'Selesaikan shift 04:30 di Angkringan 02:00.', ok: w.g15 },
      { id: 'm16', icon: '🧸', name: 'Penakluk Boneka', desc: 'Siram air garam & akhiri ritual di Petak Umpet Boneka.', ok: w.g16 },
      { id: 'hard', icon: '🩸', name: 'Nyali Malam Jumat Kliwon', desc: 'Tamatkan minimal 1 game dalam Mode Hard / Kliwon.', ok: anyHard },
      { id: 'door00', icon: '🚪', name: 'Penjaga Pintu 00:00', desc: 'Buka dan selesaikan Epilog Rahasia Pintu 00:00.', ok: !!epi.completed }
    ];

    var unlockedMedals = medals.filter(function (m) { return m.ok; }).length;
    var epilogueOpen = clearedCount >= 3 || !!epi.unlocked || !!epi.completed;

    return {
      clearedCount: clearedCount,
      cleared: Object.keys(w).filter(function (key) { return w[key]; }).map(function (key) { return Number(key.slice(1)); }),
      totalDeaths: totalDeaths,
      medals: medals,
      unlockedMedals: unlockedMedals,
      epilogueOpen: epilogueOpen,
      epi: epi
    };
  }

  // --------------------------------------------------------------------------
  // SECRET PLAYABLE META-HORROR EPILOGUE: "PINTU 00:00 — ARSIP TERAKHIR"
  // --------------------------------------------------------------------------
  var epilogueAudio = null;
  var epilogueRaf = 0;
  var epilogueStep = 0;
  var epilogueOpenFlag = false;

  var EPILOGUE_SCENES = [
    {
      tag: 'BERKAS #00 • FREKUENSI TERHUBUNG',
      ghost: 'shadow_tall',
      vis: 0.35,
      vocal: 'whisper_close',
      text: 'Di antara enam belas berkas ada satu rekaman tanpa tanggal. Bunyi roda kereta, sendok beradu dengan gelas, lalu suara Laras. “Kamu masih ingat ketukan kita?”'
    },
    {
      tag: 'BERKAS #00 • POLA YANG SAMA',
      ghost: 'pocong',
      vis: 0.55,
      vocal: 'distant_sob',
      text: 'Di balik kuitansi angkringan, tulisan Laras masih terbaca. “Balas dari ketukan terakhir ke yang pertama. Biar aku tahu itu kamu.”'
    },
    {
      tag: 'BERKAS #00 • PEMANCAR KE-13',
      ghost: 'kuntilanak',
      vis: 0.72,
      vocal: 'kuntilanak_laugh',
      text: 'Dengarkan atau lihat tiga ketukan. Balas dengan urutan terbalik.'
    },
    {
      tag: 'BERKAS #00 • DI BALIK LAYAR',
      ghost: 'peeker_face',
      vis: 0.92,
      vocal: 'guttural_groan',
      text: 'Pukul {TIME}. Ada yang mengetuk dari dalam layar. “Aku Laras.” Di belakangmu, suara yang sama memohon agar pintu tetap tertutup.'
    }
  ];

  function initHubExtras() {
    var btnMedals = document.getElementById('btnMedals');
    var btnShareAnthology = document.getElementById('btnShareAnthology');
    var cardSecret = document.getElementById('card-secret-00');
    var secretBadge = document.getElementById('secretBadge');
    var secretDesc = document.getElementById('secretDesc');

    var modalMedals = document.getElementById('modalMedals');
    var medalsGrid = document.getElementById('medalsGrid');
    var medalsSummary = document.getElementById('medalsSummary');
    var btnCloseMedals = document.getElementById('btnCloseMedals');
    var btnModalShare = document.getElementById('btnModalShare');

    var modalPin = document.getElementById('modalSecretPin');
    var pinInputEl = document.getElementById('secretPinInput');
    var pinErrEl = document.getElementById('secretPinErr');
    var btnUnlockPin = document.getElementById('btnUnlockSecretPin');
    var btnClosePin = document.getElementById('btnCloseSecretPin');

    var modalEpi = document.getElementById('modalEpilogue');
    var epiCanvas = document.getElementById('epilogueCanvas');
    var epiTag = document.getElementById('epiTag');
    var epiText = document.getElementById('epiText');
    var epiNextBtn = document.getElementById('epiNextBtn');
    var epiChoices = document.getElementById('epiChoices');
    var epiChoiceCut = document.getElementById('epiChoiceCut');
    var epiChoiceOpen = document.getElementById('epiChoiceOpen');
    var epiCloseBtn = document.getElementById('epiCloseBtn');

    var echo = document.getElementById('epiEcho');
    var output = document.getElementById('epiEchoOutput');
    var returnBtn = document.getElementById('epiChoiceReturn');
    var check = document.getElementById('epiCheck');
    var evidence = document.getElementById('epiEvidence');
    var checked;
    // A physical record from each completed story. The intruder can forge
    // one label, but cannot bring an object in from a different world.
    var records = [null,
      ['Kamar 07','kunci lemari Laras'], ['Meteran Mati','sakelar jalur 05'],
      ['HP Hilang','foto dari galeri ponsel'], ['Pos Ronda','kaset CCTV'],
      ['Gang Buntu','kapur penanda gang'], ['Rumah Nenek','foto di kamar nenek'],
      ['Bunker','telepon lapangan'], ['Bangsal 13','sekring lift'],
      ['Kamar Jenazah','label loker pendingin'], ['Jelangkung','bilah ramalan'],
      ['Gerbong 06','karcis kereta'], ['99.6 FM','mikrofon penyiar'],
      ['Lingkaran Lilin','catatan kesaksian pemain'], ['Alas Roban','spion mobil'],
      ['Angkringan','buku bon'], ['Petak Umpet','gulungan mesin jahit']
    ];
    check.onclick = function () {
      var pool = collectAnthologyState().cleared;
      if (checked || pool.length < 3 || !epilogueOpenFlag || epilogueStep !== 3) return;
      checked = true;
      epiChoices.style.display = 'none';
      evidence.replaceChildren();
      evidence.hidden = false;
      epiText.textContent = 'Tiga titipan dari tempat yang kamu lewati. Satu label sudah diganti. Bakar barang yang salah alamat sebelum ia menyeberang.';
      var fake = Math.floor(Math.random()*3);
      var chosen = [];
      while (chosen.length < 3) chosen.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      var others = records.slice(1).filter(function (_,i) { return !chosen.includes(i+1); });
      var forged = others[Math.floor(Math.random()*others.length)];
      chosen.forEach(function (id,i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'hub-mini-btn';
        b.textContent = records[id][0] + '  /  ' + (i === fake ? forged : records[id])[1];
        b.onclick = function () {
          if (evidence.hidden || !epilogueOpenFlag) return;
          evidence.hidden = true;
          if (i === fake) {
            finishEpilogue('ash');
          } else {
            if (epilogueAudio) epilogueAudio.playFalseCue('handle');
            renderEpilogueStep();
            epiText.textContent = 'Di abu terbaca namamu. Barang palsunya masih utuh. Di balik pintu, sesuatu mulai meniru caramu bernapas.';
          }
        };
        evidence.appendChild(b);
      });
    };
    var pattern, answer, echoTimer, solved, showing;
    var arrows = ['← KIRI', 'KANAN →'];

    function replayEcho() {
      clearTimeout(echoTimer);
      answer = [];
      showing = true;
      document.getElementById('echoLeft').disabled = true;
      document.getElementById('echoRight').disabled = true;
      var index = 0;
      function beat() {
        if (!epilogueOpenFlag || epilogueStep !== 2) return;
        if (index === pattern.length) {
          showing = false;
          document.getElementById('echoLeft').disabled = false;
          document.getElementById('echoRight').disabled = false;
          output.textContent = 'Balas dari belakang • 0/3';
          return;
        }
        var side = pattern[index++];
        output.textContent = index + '/3   ' + arrows[side];
        if (epilogueAudio) epilogueAudio.playSpatialKnock(side ? 1 : -1, 0, 0.3, 1, 0.88);
        echoTimer = setTimeout(beat, 920);
      }
      beat();
    }

    function reply(side) {
      if (showing || epilogueStep !== 2) return;
      answer.push(side);
      output.textContent = answer.map(function (n) { return n ? '→' : '←'; }).join('  ') + '   ' + answer.length + '/3';
      if (answer.length !== pattern.length) return;
      solved = answer.every(function (n, i) { return n === pattern[2 - i]; });
      if (solved) nextScene();
      else {
        output.textContent = 'Ketukan asing. Coba lagi dari akhir.';
        answer = [];
        if (epilogueAudio) epilogueAudio.playFalseCue('handle');
      }
    }

    function nextScene() {
      clearTimeout(echoTimer);
      epilogueStep++;
      renderEpilogueStep();
    }
    document.getElementById('echoLeft').onclick = function () { reply(0); };
    document.getElementById('echoRight').onclick = function () { reply(1); };
    document.getElementById('echoAgain').onclick = replayEcho;
    document.getElementById('echoSkip').onclick = nextScene;
    returnBtn.onclick = function () { if (solved) finishEpilogue('return'); };

    function refreshUI() {
      var st = collectAnthologyState();
      if (btnMedals) {
        btnMedals.textContent = 'MEDALI NYALI (' + st.unlockedMedals + '/' + st.medals.length + ')';
      }
      if (secretBadge && secretDesc) {
        if (st.epi.completed) {
          secretBadge.textContent = '✓ TERUNGKAP (' + (st.epi.ending === 'ash' ? 'ABU ARSIP' : st.epi.ending === 'return' ? 'LARAS PULANG' : st.epi.ending === 'cut' ? 'SINYAL PADAM' : 'PENERIMA KE-13') + ')';
          secretBadge.className = 'badge prog';
          secretDesc.textContent = 'Kamu menemukan ' + (Array.isArray(st.epi.endings) ? st.epi.endings.length : 1) + ' dari 4 akhir. ' + (st.clearedCount < 3 ? 'Tamatkan tiga game untuk memeriksa barang bukti.' : 'Ketuk untuk kembali ke Pintu 00:00.');
        } else if (st.epilogueOpen) {
          secretBadge.textContent = 'TERBUKA';
          secretBadge.className = 'badge featured';
          secretDesc.textContent = 'Kunci arsip telah terpenuhi. Ketuk untuk membuka Pintu 00:00 dan mengetahui siapa penerima sinyal ke-13...';
        } else {
          secretBadge.textContent = 'TERKUNCI (' + st.clearedCount + '/3)';
          secretBadge.className = 'badge';
          secretDesc.textContent = 'Tamatkan 3 game atau masukkan kode empat digit dari Kamar 07.';
        }
      }
      return st;
    }

    function openMedalsModal() {
      var st = refreshUI();
      if (!modalMedals || !medalsGrid) return;
      medalsSummary.textContent = st.unlockedMedals + ' / ' + st.medals.length + ' Medali Terbuka • ' + st.clearedCount + '/16 Game Ditamatkan';
      medalsGrid.innerHTML = '';
      st.medals.forEach(function (m) {
        var row = document.createElement('div');
        row.className = 'medal-item' + (m.ok ? ' unlocked' : '');
        row.innerHTML =
          '<div class="medal-ico">' + (m.ok ? m.icon : '🔒') + '</div>' +
          '<div class="medal-body">' +
            '<div class="medal-name">' + m.name + '</div>' +
            '<div class="medal-desc">' + m.desc + '</div>' +
          '</div>';
        medalsGrid.appendChild(row);
      });
      modalMedals.classList.add('open');
    }

    function shareAnthologyCard() {
      var st = collectAnthologyState();
      if (!global.HorrorShare) return;
      var rank = st.clearedCount >= 16 ? 'LEGENDA MALAM' :
        st.clearedCount >= 8 ? 'PEMBURU ANOMALI' :
        st.clearedCount >= 3 ? 'NYALI BAJA' :
        st.clearedCount >= 1 ? 'PENYINTAS AWAL' : 'PENGUNJUNG BARU';
      global.HorrorShare.openShareModal({
        anthology: true,
        won: st.clearedCount >= 3,
        gameTitle: 'ANTOLOGI MALAM 02:00',
        code: 'WARUNGINDIE • 16 GAME',
        ghostKind: st.epi.completed ? 'hooded_entity' : 'kuntilanak',
        stamp: st.clearedCount + '/16 TAMAT',
        headline: 'SERTIFIKAT NYALI ANTOLOGI',
        summary: 'Telah menguji nyali di 16 game horor web lokal Indonesia (Pure Code, HRTF Binaural, Chiaroscuro).',
        stats: [
          { k: 'GAME DITAMATKAN', v: st.clearedCount + ' / 16' },
          { k: 'MEDALI NYALI', v: st.unlockedMedals + ' / ' + st.medals.length },
          { k: 'RANK NYALI', v: rank },
          { k: 'TOTAL TEWAS', v: st.totalDeaths + 'x' }
        ]
      });
    }

    function stopEpilogue() {
      epilogueOpenFlag = false;
      clearTimeout(echoTimer);
      if (epilogueAudio) epilogueAudio.setMuted(true);
      if (epilogueRaf) { cancelAnimationFrame(epilogueRaf); epilogueRaf = 0; }
      if (epilogueAudio) epilogueAudio.setInfrasound(0);
      if (modalEpi) modalEpi.classList.remove('open');
    }

    function renderEpilogueStep() {
      var scene = EPILOGUE_SCENES[epilogueStep];
      if (!scene) return;
      epiTag.textContent = scene.tag;
      epiText.textContent = scene.text.replace('{TIME}', nowHHMM());
      var isLast = epilogueStep === EPILOGUE_SCENES.length - 1;
      echo.style.display = epilogueStep === 2 ? 'grid' : 'none';
      returnBtn.hidden = !solved;
      evidence.hidden = true;
      check.hidden = !isLast || checked || collectAnthologyState().clearedCount < 3;
      if (epilogueStep === 2) replayEcho();
      if (isLast && solved) epiText.textContent = 'Kuncinya berputar. Dari sela pintu terdengar suara anak kecil. “Kak, itu suaraku yang dia pakai. Tolong kembalikan.”';
      epiNextBtn.style.display = isLast || epilogueStep === 2 ? 'none' : 'block';
      epiChoices.style.display = isLast ? 'grid' : 'none';
      if (epilogueAudio) {
        if (epilogueStep === 3) epilogueAudio.triggerVacuumSilence(1.1);
        if (epilogueStep !== 2) epilogueAudio.playVocalHorror(scene.vocal, epilogueStep % 2 === 0 ? -0.6 : 0.6, 0, 0.5, 0.78);
        epilogueAudio.setInfrasound(0.35 + epilogueStep * 0.2);
      }
      if (navigator.vibrate) try { navigator.vibrate(epilogueStep === 3 ? [60, 40, 110] : 30); } catch (e) {}
    }

    // The strip of light widens between scenes. The visitor is occluded by
    // the actual door edge, including during the last approach.
    function startEpilogueLoop() {
      var ctx = epiCanvas.getContext('2d');
      var w = epiCanvas.width, h = epiCanvas.height;
      var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var art = global.HorrorArtisanal;
      var wood = art.bakeSurface(w, h, 'wood', 27);
      var wall = art.bakeSurface(w, h, 'plaster', 32);
      var first = performance.now(), previous = -1, since = first, lastFrame = 0;
      function loop(now) {
        if (!epilogueOpenFlag) return;
        epilogueRaf = requestAnimationFrame(loop);
        if (now - lastFrame < 1000/24) return;
        lastFrame = now;
        if (previous !== epilogueStep) {
          previous = epilogueStep;
          since = now;
        }
        var step = epilogueStep;
        var t = reduced ? 0 : (now - first) / 1000;
        var transition = reduced ? 1 : art.smoothstep(0, 0.93, (now - since)/1000);
        var edge = [172,146,126,80][step] + (step ? [0,26,20,46][step]*(1-transition) : 0);
        var x = 181 + Math.sin(t*1.72)*2;
        var size = [36,80,159,297][step] * (step === 3 ? 0.7 + 0.3*transition : 1);
        var kind = ['shadow','pocong','kuntilanak','closeup'][step];
        ctx.fillStyle = '#040609';
        ctx.fillRect(0,0,w,h);
        ctx.save();
        ctx.beginPath();ctx.rect(edge,0,221-edge,h);ctx.clip();
        var light = ctx.createRadialGradient(193,77,1,180,101,164);
        light.addColorStop(0,'#788884');light.addColorStop(0.43,'#304049');light.addColorStop(1,'#04070a');
        ctx.fillStyle = light;ctx.fillRect(0,0,w,h);
        ctx.globalAlpha = 0.22;ctx.drawImage(wall,0,0);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#080d11';
        for (var k=0;k<5;k++) ctx.fillRect(154,18+k*6,66,4);
        ctx.fillRect(166,51,46,122);
        ctx.fillStyle = '#a5afa6';ctx.fillRect(168,51,1,123);
        ctx.fillRect(161,175,58,1);
        var pose = step === 3 && transition>0.76 ? 1 : 0;
        var face = art.bakePortrait(kind,pose,{w:160,h:200});
        ctx.fillStyle = '#040608';
        ctx.beginPath();ctx.ellipse(x,120+size*.41,size*.54,70,0,0,2*Math.PI);ctx.fill();
        ctx.drawImage(face,x-size/2,90-size*.51+Math.sin(t)*2,size,size*1.25);
        ctx.restore();
        ctx.drawImage(wood,edge-w,0);ctx.drawImage(wall,221,0);
        var shade = ctx.createLinearGradient(0,0,w,0);
        shade.addColorStop(0,'#020407f8');shade.addColorStop(edge/w,'#11090840');
        shade.addColorStop(.69,'#0e0d0a55');shade.addColorStop(1,'#010406f8');
        ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#19100b';ctx.fillRect(edge-11,0,11,h);ctx.fillRect(220,0,14,h);
        ctx.fillStyle='#cbb79c';ctx.fillRect(edge-1,0,1,h);
        ctx.fillStyle='#504335';ctx.fillRect(224,0,1,h);
        ctx.fillStyle='#24190f';ctx.fillRect(edge-69,26,44,31);
        ctx.fillStyle='#a09174';ctx.font='20px Georgia';ctx.fillText('00',edge-57,48);
        var knob=ctx.createRadialGradient(edge-32,133,1,edge-36,138,15);
        knob.addColorStop(0,'#ebcc96');knob.addColorStop(.28,'#746044');knob.addColorStop(1,'#110b06');
        ctx.fillStyle=knob;ctx.beginPath();ctx.arc(edge-36,138,14,0,Math.PI*2);ctx.fill();
        if(step>0) {
          for (k=0;k<4;k++) {
            var fy=89+k*9+Math.sin(k+t)*1.8;
            var reach=(step*5+9+Math.sin(k)*6)*transition;
            var bone=ctx.createLinearGradient(0,fy-4,0,fy+4);
            bone.addColorStop(0,'#121216');bone.addColorStop(.38,'#a79e87');bone.addColorStop(1,'#211919');
            ctx.lineCap='round';ctx.lineWidth=7;ctx.strokeStyle=bone;
            ctx.beginPath();ctx.moveTo(edge+3,fy+1);ctx.lineTo(edge-5,fy-2);
            ctx.lineTo(edge-reach,fy+2);ctx.stroke();
          }
        }
        global.HorrorFX.drawPostFX(ctx,w,h,t,0.11+step*0.12,'chiaroscuro');
      }
      epilogueRaf = requestAnimationFrame(loop);
    }

    function launchEpilogue() {
      if (!modalEpi || !epiCanvas) return;
      if (!epilogueAudio && global.HorrorAudioPro) {
        epilogueAudio = global.HorrorAudioPro.create('bunker');
      }
      if (epilogueAudio) {
        epilogueAudio.ensure();
        epilogueAudio.setMuted(false);
      }
      solved = false;
      checked = false;
      var first = Math.random() < 0.5 ? 0 : 1;
      pattern = [first, Math.random() < 0.5 ? 0 : 1, 1 - first];
      epilogueStep = 0;
      epilogueOpenFlag = true;
      modalEpi.classList.add('open');
      renderEpilogueStep();
      startEpilogueLoop();
    }

    function finishEpilogue(choice) {
      var save = getEpilogueSave();
      save.unlocked = true;
      save.completed = true;
      if (!Array.isArray(save.endings)) save.endings = save.ending ? [save.ending] : [];
      if (save.endings.indexOf(choice) < 0) save.endings.push(choice);
      save.ending = choice;
      writeJSON(EPILOGUE_KEY, save);
      refreshUI();

      if (choice === 'return' || choice === 'ash') {
        var ash = choice === 'ash';
        stopEpilogue();
        if (global.HorrorShare) global.HorrorShare.openShareModal({
          anthology: true, won: true, gameTitle: 'PINTU 00:00 — ARSIP TERAKHIR',
          code: 'EPILOG RAHASIA', ghostKind: 'shadow_tall', stamp: ash ? 'ABU ARSIP' : 'LARAS PULANG',
          headline: ash ? 'ALAMAT TERAKHIR' : 'LARAS PULANG',
          summary: ash ? 'Label palsu itu menggulung kena api. Di baliknya tertulis alamat rumahmu. Dari luar, kurir menelepon. “Paket atas nama Laras, sudah saya titipkan ke orang yang mirip sekali sama Kakak.”' : 'Pagi itu ibu kos menemukan dua gelas teh hangat di depan kamar 07. Untuk pertama kalinya dalam enam belas malam, Laras memanggil ibunya dengan suara sendiri.',
          stats: [{ k: 'AKHIR DITEMUKAN', v: save.endings.length + ' / 4' }]
        });
      } else if (choice === 'open' && global.HorrorFX) {
        epiChoices.style.display = 'none';
        if (epilogueAudio) epilogueAudio.playVocalHorror('shriek_scare', 0, 0, 0.3, 0.95);
        global.HorrorFX.triggerCinematicScare({
          kind: 'peeker_face',
          durationMs: 850,
          onDone: function () {
            stopEpilogue();
            if (global.HorrorShare) {
              global.HorrorShare.openShareModal({
                anthology: true,
                won: false,
                gameTitle: 'PINTU 00:00 — ARSIP TERAKHIR',
                code: 'EPILOG RAHASIA',
                ghostKind: 'peeker_face',
                stamp: 'PENERIMA #13',
                headline: 'PINTU 00:00 TELAH TERBUKA',
                summary: 'Kamu membuka Pintu 00:00 pada pukul ' + nowHHMM() + ' WIB. Medali Penjaga Pintu 00:00 terbuka!',
                stats: [
                  { k: 'ENDING', v: 'PENERIMA KE-13' },
                  { k: 'WAKTU LOKAL', v: nowHHMM() + ' WIB' },
                  { k: 'MEDALI', v: 'PENJAGA 00:00' },
                  { k: 'PORTAL', v: 'WARUNGINDIE.COM' }
                ]
              });
            }
          }
        });
      } else {
        stopEpilogue();
        if (global.HorrorShare) {
          global.HorrorShare.openShareModal({
            anthology: true,
            won: true,
            gameTitle: 'PINTU 00:00 — ARSIP TERAKHIR',
            code: 'EPILOG RAHASIA',
            ghostKind: 'shadow_tall',
            stamp: 'SINYAL PADAM',
            headline: 'PEMANCAR KE-13 DIPUTUS',
            summary: 'Kamu memutus sinyal 99.6 FM tepat waktu pukul ' + nowHHMM() + ' WIB. Medali Penjaga Pintu 00:00 terbuka!',
            stats: [
              { k: 'ENDING', v: 'SINYAL PADAM' },
              { k: 'WAKTU LOKAL', v: nowHHMM() + ' WIB' },
              { k: 'MEDALI', v: 'PENJAGA 00:00' },
              { k: 'PORTAL', v: 'WARUNGINDIE.COM' }
            ]
          });
        }
      }
    }

    if (btnMedals) btnMedals.addEventListener('click', openMedalsModal);
    if (btnShareAnthology) btnShareAnthology.addEventListener('click', shareAnthologyCard);
    if (btnModalShare) btnModalShare.addEventListener('click', function () {
      modalMedals.classList.remove('open');
      shareAnthologyCard();
    });
    if (btnCloseMedals) btnCloseMedals.addEventListener('click', function () {
      modalMedals.classList.remove('open');
    });
    if (modalMedals) modalMedals.addEventListener('click', function (e) {
      if (e.target === modalMedals) modalMedals.classList.remove('open');
    });

    if (cardSecret) {
      cardSecret.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cardSecret.click(); }
      });
      cardSecret.addEventListener('click', function () {
        var st = collectAnthologyState();
        if (st.epilogueOpen) {
          launchEpilogue();
        } else if (modalPin) {
          pinInputEl.value = '';
          pinErrEl.textContent = '';
          modalPin.classList.add('open');
          setTimeout(function () { pinInputEl.focus(); }, 60);
        }
      });
    }

    if (btnUnlockPin) {
      pinInputEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') btnUnlockPin.click(); });
      btnUnlockPin.addEventListener('click', function () {
        var val = (pinInputEl.value || '').trim();
        if (val === '0207' || val === '4107' || val === '0000') {
          var save = getEpilogueSave();
          save.unlocked = true;
          writeJSON(EPILOGUE_KEY, save);
          modalPin.classList.remove('open');
          refreshUI();
          launchEpilogue();
        } else {
          pinErrEl.textContent = 'Kode salah. Petunjuk: jam malam dan nomor kamar Raka atau tamatkan 3 game.';
        }
      });
    }
    if (btnClosePin) btnClosePin.addEventListener('click', function () { modalPin.classList.remove('open'); });
    if (epiNextBtn) epiNextBtn.addEventListener('click', function () {
      nextScene();
    });
    if (epiChoiceCut) epiChoiceCut.addEventListener('click', function () { finishEpilogue('cut'); });
    if (epiChoiceOpen) epiChoiceOpen.addEventListener('click', function () { finishEpilogue('open'); });
    if (epiCloseBtn) epiCloseBtn.addEventListener('click', stopEpilogue);

    global.addEventListener('pageshow', refreshUI);
    global.addEventListener('storage', refreshUI);
    refreshUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHubExtras);
  } else {
    initHubExtras();
  }
})(window);
