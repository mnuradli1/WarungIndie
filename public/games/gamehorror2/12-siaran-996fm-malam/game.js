/* ============================================================
   SIARAN 99.6 FM: PEMANCAR MALAM — Core Game & Canvas Engine
   Vanilla JS • Pure 2D Canvas (360x214) • Strict dt <= 0.05
   ============================================================ */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'siaran_996fm_v1';
  const FREQ_MIN = 88.0;
  const FREQ_MAX = 108.0;
  const BASE_MAIN_FREQ = 99.6;
  const EMERGENCY_FREQ = 104.2;
  const TOTAL_SHIFT_MINUTES = 270; // 00:00 -> 04:30
  const SECONDS_PER_GAME_MIN = 0.78; // ~210.6s (~3.5 minutes)

  // ==================== HANDCRAFTED CALLER DATABASE ====================
  // {TIME} token is replaced live with the player's actual local device HH:MM!
  const HUMAN_CALLERS = [
    {
      id: 'h_hendra',
      name: 'Bang Hendra',
      loc: 'Sopir Truk Pasir • Jalur Tawangmangu',
      isGhost: false,
      lines: [
        '"Halo Radio Rimba? Ini Hendra, sopir truk pasir arah Karanganyar."',
        '"Hujannya deras banget, Mas. Tolong puterin campursari biar mata melek sampai gudang."',
        '"Salam buat sopir-sopir malam yang masih ngopi di jalur selatan!"'
      ],
      airReply: 'Bang Hendra tertawa lega di udara. Sinyal 99.6 FM terasa hangat dan stabil.'
    },
    {
      id: 'h_slamet',
      name: 'Pak Slamet',
      loc: 'Satpam Pabrik Tekstil • Pos Barat',
      isGhost: false,
      lines: [
        '"Selamat malam, Mas penyiar. Pak Slamet nih, jaga pos barat pabrik tekstil."',
        '"Atap seng pos bocor melulu kena hujan. Teman shift lagi beli nasi goreng di perempatan."',
        '"Untung 99.6 FM masih jernih, lumayan buat nemenin ronda sampai subuh."'
      ],
      airReply: 'Sapaan Pak Slamet mengudara jernih. Beberapa pendengar ronda lain ikut terjaga.'
    },
    {
      id: 'h_rani',
      name: 'Rani',
      loc: 'Mahasiswi • Kos Melati Solo',
      isGhost: false,
      lines: [
        '"Kak DJ, selamat dini hari! Aku Rani, masih lembur revisi skripsi di kamar kos."',
        '"Kopi saset udah gelas ketiga nih, besok pagi harus maju bimbingan jam delapan."',
        '"Kirim semangat dong buat pejuang begadang yang masih dengerin Radio Rimba!"'
      ],
      airReply: 'Rani berterima kasih dengan ceria. Semangatmu ikut terangkat di dalam gardu.'
    },
    {
      id: 'h_bagus',
      name: 'Mas Bagus',
      loc: 'Penjual Angkringan • Simpang Tiga',
      isGhost: false,
      lines: [
        '"Halo 99.6 FM, ini Bagus angkringan Simpang Tiga. Baru aja beresin terpal gerobak."',
        '"Malam ini sepi karena gerimis nggak berhenti, sisa sate usus tiga tusuk sama wedang jahe."',
        '"Tetap semangat jaga pemancar, Mas! Jangan sampai masuk angin di atas bukit."'
      ],
      airReply: 'Obrolan hangat Mas Bagus menstabilkan siaran. Aroma wedang jahe seolah terbayang.'
    },
    {
      id: 'h_yati',
      name: 'Bu Yati',
      loc: 'Bidan Jaga • Puskesmas Kecamatan',
      isGhost: false,
      lines: [
        '"Halo, Mas? Saya Bidan Yati dari Puskesmas bawah lereng."',
        '"Barusan selesai periksa ibu lahiran, alhamdulillah bayinya sehat dan sudah tidur."',
        '"Terima kasih Radio Rimba masih setia siaran malam, desa sini sepi sekali kalau hujan."'
      ],
      airReply: 'Kabar baik dari Bu Yati mengalun damai. Stabilitas pemancar meningkat.'
    },
    {
      id: 'h_dika',
      name: 'Dika',
      loc: 'Montir 24 Jam • Ring Road Timur',
      isGhost: false,
      lines: [
        '"Mas, masuk nggak suaraku? Dika nih, montir bengkel pinggir Ring Road."',
        '"Lagi nunggu mobil derek sambil ngelap oli. Tadi baru kelar ganti fan belt pikap sayur."',
        '"Siaran subuhnya nanti mulai jam setengah lima ya, Mas? Mantap, lanjut terus!"'
      ],
      airReply: 'Dika mengacungkan jempol lewat udara. Frekuensi 99.6 FM makin mantap.'
    },
    {
      id: 'h_karyo',
      name: 'Pak Karyo',
      loc: 'Petani Sayur • Lereng Utara',
      isGhost: false,
      lines: [
        '"Kulo nuwun, Mas penyiar! Ini Pak Karyo, lagi muat peti kol ke bak pikap."',
        '"Kabut lereng utara tebal betul malam ini, lampu kabut sampai nggak tembus jauh."',
        '"Suara radio Mas jelas kok di kabin, menemani sebelum berangkat ke pasar pagi."'
      ],
      airReply: 'Suara ramah Pak Karyo menyebar ke lembah. Gardu terasa sedikit kurang sepi.'
    }
  ];

  const GHOST_CALLERS = [
    {
      id: 'g_sari',
      name: 'Mbak Sari',
      loc: 'Halte KM 19 • Hutan Jati',
      isGhost: true,
      lines: [
        '"Halo Mas... saya nunggu bus di Halte KM 19 yang sudah lama dibongkar itu..."',
        '"Sekarang jam {TIME} ya, Mas? Dari balik pohon jati sini, lampu studio kamu terang sekali."',
        '[suara tawa lirih menempel di gagang telepon] "Kenapa kamu nggak melambai ke jendela?"'
      ],
      airFail: 'Suara Mbak Sari pecah jadi lengkingan di udara! Sesuatu berlari menuju kaca studio!'
    },
    {
      id: 'g_darmo',
      name: 'Pak Darmo',
      loc: 'Dusun Sela • (Tutup 1998)',
      isGhost: true,
      lines: [
        '"Ngger... saya baru pulang nonton wayang dari Dusun Sela. Jalannya gelap sekali."',
        '[suara saron gamelan pelog berdengung samar di balik saluran]',
        '"Aneh ya... dari tadi kaki saya nggak menyentuh aspal, dingin sampai ke leher..."'
      ],
      airFail: 'Gamelan kuno meledak dari speaker pemancar! Hawa dingin menusuk tengkukmu!'
    },
    {
      id: 'g_raka',
      name: 'Raka ???',
      loc: 'Saluran Berdengung • 000-000',
      isGhost: true,
      lines: [
        '"Selamat malam pendengar Radio Rimba 99.6 FM... jangan tutup jendela belakang..."',
        '"Sekarang tepat pukul {TIME}... kenapa detak jantungmu terdengar sampai ke telepon saya?"',
        '[suara nafas basah sangat dekat] "Geser kursimu, sekarang giliran saya siaran."'
      ],
      airFail: 'Suaramu sendiri menggema terbalik di seluruh frekuensi! Ada bayangan di luar kaca!'
    },
    {
      id: 'g_jamu',
      name: 'Mbok Jamu',
      loc: 'Tanpa Nomor • Pagar Tower',
      isGhost: true,
      lines: [
        '"Jamu, Mas... beras kencur hangat... saya sudah berdiri di depan pagar besi pemancar."',
        '[bunyi gesekan botol kaca pecah] "Tolong bukakan pintu gardunya sebentar saja..."',
        '"Kepala saya tadi jatuh di parit depan tower, saya cuma mau pinjam lampu studio..."'
      ],
      airFail: 'Tawa melengking Mbok Jamu mengoyak mikrofon! Kaca gardu bergetar hebat!'
    },
    {
      id: 'g_pln',
      name: 'Teknisi Gardu',
      loc: 'Gardu Rimba • Saluran Internal',
      isGhost: true,
      lines: [
        '"Halo operator? Saya teknisi pemancar, jangan matikan lampu studio ya."',
        '"Biarkan lampunya tetap menyala terang dan tatap terus ke kaca luar..."',
        '[suara kuku panjang menggaruk gagang telepon] "Soalnya saya sudah menempel di kaca kamu."'
      ],
      airFail: 'Kamu membiarkan suara asing itu masuk On-Air! Bau tanah basah menyeruak ke studio!'
    },
    {
      id: 'g_nadia',
      name: 'Nadia',
      loc: 'Nomor Tidak Terdaftar',
      isGhost: true,
      lines: [
        '"Mas, tolong jangan diputus... mobil saya terperosok ke jurang dekat menara radio..."',
        '[desis statis berat bercampur tangis terbalik]',
        '"Saya baru turun ke bawah jurang... tapi jasad saya masih duduk di kursi sopir, Mas..."'
      ],
      airFail: 'Tangisan Nadia membekukan seluruh ruang siaran! Sesuatu mendekati dinding kayu!'
    },
    {
      id: 'g_pendengar',
      name: 'Pendengar 99.6',
      loc: 'Frekuensi Dalam • 99.6 MHz',
      isGhost: true,
      lines: [
        '"Setiap kali kamu memutar jarum ke 99.6, mulut kami di bawah tanah ikut terbuka..."',
        '[dengung sinden pelog tipis naik turun]',
        '"Lihat jam tanganmu, sudah {TIME}. Kami sudah di luar kaca, menunggu lampumu menyala."'
      ],
      airFail: 'Bisikan ratusan suara memenuhi ruang kendali! Jangkrik di luar mendadak membisu!'
    }
  ];

  // ==================== PERSISTENCE ====================
  function loadStats() {
    const fallback = { wins: 0, hardWins: 0, deaths: 0, ghostsBlocked: 0, muted: false };
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        ghostsBlocked: Number(parsed.ghostsBlocked) || 0,
        muted: Boolean(parsed.muted)
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveStats(stats) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
      // Ignore storage restrictions
    }
  }

  function formatRealClock(date) {
    const d = date || new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function formatShiftClock(gameMinutes) {
    const clamped = Math.max(0, Math.min(TOTAL_SHIFT_MINUTES, Math.floor(gameMinutes)));
    const hh = Math.floor(clamped / 60);
    const mm = clamped % 60;
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // ==================== MAIN GAME CONTROLLER ====================
  class Siaran996Game {
    constructor() {
      this.stats = loadStats();
      this.hardMode = false;
      this.phase = 'start'; // 'start' | 'playing' | 'paused' | 'gameover' | 'victory'
      this.rafId = null;
      this.lastFrameTime = 0;
      this.elapsedTime = 0;

      // Canvas swipe state
      this.draggingCanvas = false;
      this.dragStartX = 0;
      this.dragStartFreq = BASE_MAIN_FREQ;
      this.lastTickFreq = BASE_MAIN_FREQ;

      // Visual particles (rain streaks, static seeds)
      this.rainDrops = [];
      for (let i = 0; i < 38; i++) {
        this.rainDrops.push({
          x: Math.random() * 360,
          y: Math.random() * 112,
          len: 6 + Math.random() * 9,
          spd: 140 + Math.random() * 110
        });
      }

      // Shared Horror Overhaul Engines (HRTF Forest Booth, Chiaroscuro FX, Opt-In Mic)
      this.proAudio = (global.RadioAudio && global.RadioAudio.proAudio)
        || (global.HorrorAudioPro ? global.HorrorAudioPro.create('forest_booth') : null);
      this.darkAdapt = global.HorrorFX ? global.HorrorFX.createDarkAdaptation() : null;
      this.darkAdaptMode = 'cold';
      this.peripheral = global.HorrorFX ? global.HorrorFX.createPeripheralController() : null;
      this.mic = global.HorrorMic ? global.HorrorMic.create() : null;
      this.micLevel = 0;

      this._cacheDOM();
      this._bindEvents();
      this._initStartUI();
      this._startClockTicker();
    }

    _cacheDOM() {
      const $ = (id) => document.getElementById(id);
      this.dom = {
        shell: $('app-shell'),
        radarTop: $('radar-top'),
        radarLeft: $('radar-left'),
        radarRight: $('radar-right'),
        fxFlash: $('fx-flash'),

        screenStart: $('screen-start'),
        screenGame: $('screen-game'),
        screenGameOver: $('screen-gameover'),
        screenVictory: $('screen-victory'),

        startRealClock: $('start-real-clock'),
        returningMsg: $('returning-msg'),
        startStatsLine: $('start-stats-line'),
        btnHardMode: $('btn-hard-mode'),
        btnMicToggle: $('btn-mic-toggle'),
        micToggleLabel: $('mic-toggle-label'),
        btnStart: $('btn-start'),

        boothStatusPill: $('booth-status-pill'),
        shiftClock: $('shift-clock'),
        targetFreqBadge: $('target-freq-badge'),
        hudMicIndicator: $('hud-mic-indicator'),
        hudMicDot: $('hud-mic-dot'),
        btnMute: $('btn-mute'),
        muteIcon: $('mute-icon'),
        btnHelp: $('btn-help'),

        valStability: $('val-stability'),
        barStability: $('bar-stability'),
        valSanity: $('val-sanity'),
        barSanity: $('bar-sanity'),

        canvas: $('radio-canvas'),
        canvasAlert: $('canvas-overlay-alert'),

        freqReadout: $('freq-readout'),
        signalLockTag: $('signal-lock-tag'),
        freqSlider: $('freq-slider'),

        callerPanel: $('caller-panel'),
        callerLed: $('caller-led'),
        callerTitle: $('caller-title'),
        callerMeta: $('caller-meta'),
        callerTimerWrap: $('caller-timer-wrap'),
        callerTimerBar: $('caller-timer-bar'),
        callerTranscript: $('caller-transcript'),
        callerActions: $('caller-actions'),
        btnCallerAir: $('btn-caller-air'),
        btnCallerCut: $('btn-caller-cut'),

        btnJam: $('btn-jam'),
        jamSub: $('jam-sub'),
        btnBoothLight: $('btn-booth-light'),
        lightBtnLabel: $('light-btn-label'),
        lightSub: $('light-sub'),

        modalHelp: $('modal-help'),
        btnResume: $('btn-resume'),
        statWins: $('stat-wins'),
        statHardWins: $('stat-hard-wins'),
        statDeaths: $('stat-deaths'),
        statGhosts: $('stat-ghosts'),

        gameoverTitle: $('gameover-title'),
        gameoverReason: $('gameover-reason'),
        gameoverSummary: $('gameover-summary'),
        btnRetry: $('btn-retry'),

        victoryStory: $('victory-story'),
        victorySummary: $('victory-summary'),
        btnReplay: $('btn-replay')
      };

      this.ctx = this.dom.canvas.getContext('2d');
      global.RadioAudio.setShakeCallback((strength) => this._triggerShake(strength));
    }

    _bindEvents() {
      this.dom.btnHardMode.addEventListener('click', () => {
        this.hardMode = !this.hardMode;
        this.dom.btnHardMode.classList.toggle('active', this.hardMode);
        this.dom.btnHardMode.setAttribute('aria-pressed', String(this.hardMode));
        if (global.RadioAudio.initialized) global.RadioAudio.playSwitchClick(this.hardMode);
      });

      if (this.dom.btnMicToggle) {
        this.dom.btnMicToggle.addEventListener('click', () => this._toggleMicOptIn());
      }

      this.dom.btnStart.addEventListener('click', () => this.startGame());
      this.dom.btnRetry.addEventListener('click', () => this.startGame());
      this.dom.btnReplay.addEventListener('click', () => this.startGame());

      this.dom.btnMute.addEventListener('click', () => {
        this.stats.muted = !this.stats.muted;
        saveStats(this.stats);
        global.RadioAudio.setMuted(this.stats.muted);
        this._syncMuteIcon();
      });

      this.dom.btnHelp.addEventListener('click', () => {
        if (this.phase === 'playing') this.pauseGame();
      });

      this.dom.btnResume.addEventListener('click', () => {
        if (this.phase === 'paused') this.resumeGame();
      });

      // Frequency Slider
      this.dom.freqSlider.addEventListener('input', (e) => {
        if (this.phase !== 'playing') return;
        this._setFrequency(parseFloat(e.target.value));
      });

      // Direct Canvas Touch / Pointer Drag Tuning
      const canvas = this.dom.canvas;
      const startDrag = (clientX) => {
        if (this.phase !== 'playing') return;
        this.draggingCanvas = true;
        this.dragStartX = clientX;
        this.dragStartFreq = this.state.currentFreq;
      };
      const moveDrag = (clientX) => {
        if (!this.draggingCanvas || this.phase !== 'playing') return;
        const rect = canvas.getBoundingClientRect();
        const deltaPx = clientX - this.dragStartX;
        const mhzPerPx = (FREQ_MAX - FREQ_MIN) / Math.max(200, rect.width * 1.15);
        this._setFrequency(this.dragStartFreq + deltaPx * mhzPerPx);
      };
      const endDrag = () => {
        this.draggingCanvas = false;
      };

      canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        startDrag(e.clientX);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!this.draggingCanvas) return;
        e.preventDefault();
        moveDrag(e.clientX);
      });
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);

      // Caller Screening Buttons
      this.dom.btnCallerAir.addEventListener('click', () => this._resolveCaller('air'));
      this.dom.btnCallerCut.addEventListener('click', () => this._resolveCaller('cut'));

      // Hardware Buttons
      this.dom.btnJam.addEventListener('click', () => this._triggerJamPurge());
      this.dom.btnBoothLight.addEventListener('click', () => this._toggleBoothLight());

      // Meta-horror: Visibility Change Scare
      document.addEventListener('visibilitychange', () => this._handleVisibilityChange());
    }

    _startClockTicker() {
      const updateClock = () => {
        const nowStr = formatRealClock(new Date());
        this.dom.startRealClock.textContent = 'WAKTU LOKAL ' + nowStr;
      };
      updateClock();
      setInterval(updateClock, 15000);
    }

    _initStartUI() {
      this._syncMuteIcon();
      this._refreshArchiveStats();

      const s = this.stats;
      const now = new Date();
      const hr = now.getHours();
      let msg = '';

      if (s.deaths > 0 || s.wins > 0) {
        if (s.deaths >= 2 && s.wins === 0) {
          msg = 'Catatan gardu mencatat ' + s.deaths + ' operator sebelumnya menghilang sebelum Subuh. Pemancar masih hangat saat kamu duduk.';
        } else if (s.wins > 0 && s.deaths > 0) {
          msg = 'Kamu kembali lagi pukul ' + formatRealClock(now) + '. Suara di balik 99.6 FM masih mengingat suaramu dari shift lalu.';
        } else if (s.wins > 0) {
          msg = 'Kamu pernah selamat ' + s.wins + ' kali hingga Subuh... tapi kali ini mereka tahu kebiasaanmu mematikan lampu.';
        } else {
          msg = 'Operator sebelumnya gugur pukul ' + formatRealClock(now) + '. Headphone di meja masih berbau hujan hutan.';
        }
      } else if (hr >= 22 || hr <= 4) {
        msg = 'Sekarang sudah pukul ' + formatRealClock(now) + ' di tempatmu. Jam terbaik bagi 99.6 FM untuk menyambung ke sisi lain.';
      }

      if (msg) {
        this.dom.returningMsg.textContent = msg;
        this.dom.returningMsg.classList.remove('hidden');
      }
    }

    _refreshArchiveStats() {
      const s = this.stats;
      this.dom.startStatsLine.textContent =
        'Arsip Gardu: ' + s.wins + ' Selamat • ' + s.deaths + ' Gugur • ' + s.ghostsBlocked + ' Arwah Diblokir';
      this.dom.statWins.textContent = String(s.wins);
      this.dom.statHardWins.textContent = String(s.hardWins);
      this.dom.statDeaths.textContent = String(s.deaths);
      this.dom.statGhosts.textContent = String(s.ghostsBlocked);
    }

    _syncMuteIcon() {
      this.dom.muteIcon.innerHTML = this.stats.muted ? '&#128263;' : '&#128266;';
    }

    _toggleMicOptIn() {
      const btn = this.dom.btnMicToggle;
      const lbl = this.dom.micToggleLabel;
      if (!btn || !lbl) return;

      if (!this.mic || !this.mic.isSupported()) {
        btn.classList.remove('active');
        btn.classList.add('denied');
        btn.setAttribute('aria-pressed', 'false');
        lbl.textContent = '🎙️ MIC STUDIO: TIDAK DIDUKUNG';
        this._syncMicHUD();
        return;
      }

      if (this.mic.isEnabled()) {
        this.mic.disable();
        this.micLevel = 0;
        btn.classList.remove('active', 'denied');
        btn.setAttribute('aria-pressed', 'false');
        lbl.textContent = '🎙️ MIC STUDIO: MATI (OPSIONAL)';
        this._syncMicHUD();
        if (global.RadioAudio.initialized) global.RadioAudio.playSwitchClick(false);
        return;
      }

      lbl.textContent = '🎙️ MIC STUDIO: MEMINTA IZIN...';
      this.mic.enable().then((res) => {
        if (res && res.ok) {
          btn.classList.add('active');
          btn.classList.remove('denied');
          btn.setAttribute('aria-pressed', 'true');
          lbl.textContent = '🎙️ MIC STUDIO: AKTIF (DIAM SAAT GELAP)';
          if (global.RadioAudio.initialized) global.RadioAudio.playSwitchClick(true);
        } else {
          btn.classList.remove('active');
          btn.classList.add('denied');
          btn.setAttribute('aria-pressed', 'false');
          lbl.textContent = (res && res.status === 'denied')
            ? '🎙️ MIC STUDIO: IZIN DITOLAK'
            : '🎙️ MIC STUDIO: TIDAK DIDUKUNG';
        }
        this._syncMicHUD();
      });
    }

    _syncMicHUD() {
      const ind = this.dom.hudMicIndicator;
      if (!ind) return;
      const enabled = !!(this.mic && this.mic.isEnabled());
      ind.classList.toggle('hidden', !enabled);
      if (enabled && this.dom.hudMicDot) {
        const lvl = this.micLevel || 0;
        ind.classList.toggle('hot', lvl > 0.42);
        const sc = 1 + Math.min(0.6, lvl * 0.75);
        this.dom.hudMicDot.style.transform = 'scale(' + sc.toFixed(2) + ')';
      }
    }

    _showScreen(name) {
      this.dom.screenStart.classList.toggle('active', name === 'start');
      this.dom.screenGame.classList.toggle('active', name === 'game');
      this.dom.screenGameOver.classList.toggle('active', name === 'gameover');
      this.dom.screenVictory.classList.toggle('active', name === 'victory');
    }

    // ==================== GAME LIFECYCLE ====================

    startGame() {
      global.RadioAudio.init();
      global.RadioAudio.setMuted(this.stats.muted);
      global.RadioAudio.setPaused(false);
      if (this.proAudio && !global.RadioAudio.proAudio) {
        this.proAudio.ensure();
        this.proAudio.setMuted(this.stats.muted);
      }
      if (this.peripheral) this.peripheral.reset();
      global.RadioAudio.playSwitchClick(true);

      const hard = this.hardMode;

      // Build balanced shuffled caller queue (interleaving humans & ghosts unpredictably)
      const humans = shuffle(HUMAN_CALLERS);
      const ghosts = shuffle(GHOST_CALLERS);
      const queue = [];
      let hIdx = 0;
      let gIdx = 0;
      // Ensure first caller is fairly readable (50/50) and balanced throughout shift
      for (let i = 0; i < 14; i++) {
        const pickGhost = (i === 0) ? (Math.random() < 0.45) : (i % 2 === 1 ? Math.random() < 0.65 : Math.random() < 0.4);
        if (pickGhost && gIdx < ghosts.length) {
          queue.push(ghosts[gIdx++]);
        } else if (hIdx < humans.length) {
          queue.push(humans[hIdx++]);
        } else if (gIdx < ghosts.length) {
          queue.push(ghosts[gIdx++]);
        }
      }

      this.state = {
        gameMinutes: 0,
        stability: 86,
        sanity: 100,
        currentFreq: BASE_MAIN_FREQ,
        mainTargetFreq: BASE_MAIN_FREQ,
        driftTargetFreq: BASE_MAIN_FREQ,
        nextDriftTimer: hard ? 16 : 22,
        lightOn: true,
        darkClaustrophobiaGrace: 0,

        // Broadcast Hijack
        hijackState: 'idle', // 'idle' | 'warning' | 'active'
        hijackTimer: 0,
        hijackDuration: 0,
        nextHijackTimer: hard ? 24 : 33,
        hijackNoteTimer: 0,
        hijackNoteStep: 0,
        jamCooldown: 0,

        // Caller Screening
        callerQueue: queue,
        activeCaller: null, // { data, fullText, charIndex, charTimer, patience, maxPatience, blipTimer }
        nextCallerTimer: hard ? 9 : 12,
        logMessage: 'Pemancar tabung menyala. Jaga jarum di 99.6 FM hingga 04:30 Subuh.',
        logClass: '',

        // Booth Window Entity
        windowState: 'idle', // 'idle' | 'approach' | 'knocking'
        windowSide: 'left', // 'left' | 'right'
        windowKind: 'peeker_face',
        windowTimer: 0,
        windowExposure: 0,
        windowMaxExposure: hard ? 5.3 : 6.6,
        windowHideProgress: 0,
        windowHideRequired: hard ? 3.3 : 2.9,
        windowKnockInterval: 0,
        nextWindowTimer: hard ? 42 : 56,

        // Visual / FX / Audio Pro / Mic timers
        tension: 0,
        vuLevel: 0.72,
        wavePhase: 0,
        lightningAlpha: 0,
        heartbeatTimer: 0,
        nextFalseCueTimer: (hard ? 22 : 30) + Math.random() * 14,
        hijackMidLaughDone: false,
        micPunishCooldown: 0,
        micAlertTimer: 0,
        visibilityWasHidden: false,

        // Run summary counters
        run: {
          humanAired: 0,
          ghostsCut: 0,
          hijacksCleared: 0,
          knocksSurvived: 0
        }
      };

      this.phase = 'playing';
      this.dom.modalHelp.classList.add('hidden');
      this.dom.shell.classList.remove('booth-dark');
      this.dom.freqSlider.value = BASE_MAIN_FREQ.toFixed(1);
      this._syncLightButton();
      this._syncJamButton();
      this._syncMicHUD();
      this._renderCallerIdle();
      this._showScreen('game');

      document.title = '[ON AIR] 00:00 • 99.6 FM';

      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    pauseGame() {
      if (this.phase !== 'playing') return;
      this.phase = 'paused';
      this.draggingCanvas = false;
      this._refreshArchiveStats();
      this.dom.modalHelp.classList.remove('hidden');
      global.RadioAudio.setPaused(true);
      document.title = '[JEDA] SIARAN 99.6 FM';
    }

    resumeGame() {
      if (this.phase !== 'paused') return;
      this.phase = 'playing';
      this.dom.modalHelp.classList.add('hidden');
      global.RadioAudio.setPaused(false);
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    _handleVisibilityChange() {
      if (this.phase !== 'playing') return;
      if (document.hidden) {
        this.state.visibilityWasHidden = true;
        global.RadioAudio.setPaused(true);
        document.title = '99.6 FM — JANGAN TINGGALKAN GARDU...';
      } else {
        global.RadioAudio.setPaused(false);
        this.lastFrameTime = performance.now();
        if (this.state.visibilityWasHidden) {
          this.state.visibilityWasHidden = false;
          // Subtle eerie return reaction: nudge dial slightly & whisper
          const nudge = (Math.random() < 0.5 ? -0.7 : 0.7);
          this._setFrequency(this.state.currentFreq + nudge);
          this.state.sanity = Math.max(8, this.state.sanity - 4);
          this._setRadioLog(
            'Kamu sempat meninggalkan meja siaran... siapa yang memutar jarum frekuensi tadi?',
            'log-danger'
          );
          global.RadioAudio.playStinger('whisper');
          this._flashScreen('red');
        }
      }
    }

    // ==================== CONTROLS & ACTIONS ====================

    _setFrequency(val) {
      const clamped = Math.max(FREQ_MIN, Math.min(FREQ_MAX, Math.round(val * 10) / 10));
      if (Math.abs(clamped - this.lastTickFreq) >= 0.2) {
        global.RadioAudio.playDialTick();
        this.lastTickFreq = clamped;
      }
      this.state.currentFreq = clamped;
      this.dom.freqSlider.value = clamped.toFixed(1);
    }

    _toggleBoothLight() {
      if (this.phase !== 'playing') return;
      const st = this.state;
      st.lightOn = !st.lightOn;
      st.darkClaustrophobiaGrace = 0;
      global.RadioAudio.playSwitchClick(st.lightOn);
      if (this.darkAdapt) {
        this.darkAdaptMode = st.lightOn ? 'amber' : 'cold';
        this.darkAdapt.triggerFlash(st.lightOn ? 0.62 : 0.42);
      }
      this.dom.shell.classList.toggle('booth-dark', !st.lightOn);
      this._syncLightButton();

      if (!st.lightOn && st.windowState !== 'idle') {
        this._setRadioLog('Lampu studio dimatikan. Tahan napas... tunggu sampai langkah di luar menjauh.', 'log-warn');
      } else if (st.lightOn && st.windowState === 'knocking') {
        this._setRadioLog('JANGAN NYALAKAN LAMPU! Sosok di balik kaca melihatmu!', 'log-danger');
        global.RadioAudio.playWindowKnock(st.windowSide, 1.0);
        if (this.proAudio) {
          this.proAudio.playSpatialKnock(st.windowSide === 'left' ? -1.1 : 1.1, 0, 0.5, 3, 0.95);
        }
        global.RadioAudio.vibrate([80, 40, 120], 'heavy');
      }
    }

    _syncLightButton() {
      const on = this.state.lightOn;
      const btn = this.dom.btnBoothLight;
      btn.classList.toggle('light-on', on);
      btn.classList.toggle('light-off', !on);
      btn.setAttribute('aria-pressed', String(!on));
      this.dom.lightBtnLabel.textContent = on ? 'LAMPU STUDIO: NYALA' : 'LAMPU STUDIO: MATI';
      this.dom.lightSub.textContent = on ? 'Matikan saat kaca diketuk' : 'Bersembunyi dalam gelap...';
    }

    _triggerJamPurge() {
      if (this.phase !== 'playing') return;
      const st = this.state;
      if (st.jamCooldown > 0) return;

      global.RadioAudio.playTransmitterPurge();
      global.RadioAudio.vibrate([60, 30, 80], 'light');
      this._flashScreen('amber');
      if (this.darkAdapt) {
        this.darkAdaptMode = 'amber';
        this.darkAdapt.triggerFlash(0.92);
      }

      st.jamCooldown = this.hardMode ? 17 : 13;

      if (st.hijackState === 'active' || st.hijackState === 'warning') {
        st.hijackState = 'idle';
        st.hijackTimer = 0;
        st.stability = Math.min(100, st.stability + 7);
        st.sanity = Math.min(100, st.sanity + 3);
        st.run.hijacksCleared += 1;
        this.stats.ghostsBlocked += 1;
        saveStats(this.stats);
        this._setRadioLog('PULSA PEMANCAR BERHASIL! Siaran pembajak terusir dari 99.6 FM.', 'log-safe');
        st.nextHijackTimer = (this.hardMode ? 22 : 30) + Math.random() * 14;
      } else {
        // Minor drift recalibration if pressed outside hijack
        st.driftTargetFreq = BASE_MAIN_FREQ;
        st.mainTargetFreq = BASE_MAIN_FREQ;
        this._setRadioLog('Pemancar di-reset. Frekuensi utama kembali stabil di 99.6 FM.', 'log-warn');
      }
      this._syncJamButton();
    }

    _syncJamButton() {
      const st = this.state;
      const btn = this.dom.btnJam;
      const urgent = st.hijackState === 'active' && st.jamCooldown <= 0;
      btn.classList.toggle('urgent', urgent);
      btn.classList.toggle('cooldown', st.jamCooldown > 0);
      btn.disabled = st.jamCooldown > 0;

      if (st.jamCooldown > 0) {
        this.dom.jamSub.textContent = 'Isi kapasitor: ' + Math.ceil(st.jamCooldown) + ' dtk';
      } else if (st.hijackState === 'active') {
        this.dom.jamSub.textContent = 'TEKAN SEKARANG / KE 104.2!';
      } else {
        this.dom.jamSub.textContent = 'Siap dipakai jika dibajak';
      }
    }

    // ==================== CALLER SCREENING ====================

    _spawnCaller() {
      const st = this.state;
      if (st.activeCaller || st.callerQueue.length === 0) return;

      const callerData = st.callerQueue.shift();
      const realNow = formatRealClock(new Date());
      const fullText = callerData.lines
        .map((line) => line.replace(/\{TIME\}/g, realNow))
        .join(' ');

      const maxPatience = this.hardMode ? 14.0 : 17.5;
      st.activeCaller = {
        data: callerData,
        fullText: fullText,
        charIndex: 0,
        charTimer: 0,
        blipTimer: 0,
        vocalHintPlayed: false,
        patience: maxPatience,
        maxPatience: maxPatience
      };

      global.RadioAudio.playPhoneRing();
      global.RadioAudio.vibrate([70, 50, 70], null);

      this.dom.callerPanel.classList.add('ringing');
      this.dom.callerPanel.classList.toggle('ghost-glitch', false);
      this.dom.callerLed.className = 'caller-led ringing';
      this.dom.callerTitle.textContent = callerData.name.toUpperCase() + ' • MASUK';
      this.dom.callerMeta.textContent = callerData.loc;
      this.dom.callerTimerWrap.classList.remove('hidden');
      this.dom.callerActions.classList.remove('hidden');
      this.dom.callerTranscript.textContent = '';
    }

    _resolveCaller(decision) {
      if (this.phase !== 'playing') return;
      const st = this.state;
      const call = st.activeCaller;
      if (!call) return;

      const data = call.data;
      st.activeCaller = null;
      st.nextCallerTimer = (this.hardMode ? 14 : 18) + Math.random() * 7;

      global.RadioAudio.playSwitchClick(decision === 'air');

      if (decision === 'air') {
        if (data.isGhost) {
          // Put a Ghost Caller On-Air!
          st.sanity = Math.max(0, st.sanity - (this.hardMode ? 27 : 22));
          st.stability = Math.max(0, st.stability - 11);
          global.RadioAudio.playStinger('ghost');
          global.RadioAudio.vibrate([120, 40, 180], 'heavy');
          this._flashScreen('red');
          this._setRadioLog(data.airFail, 'log-danger');

          // Provoke booth window threat if idle!
          if (st.windowState === 'idle') {
            this._triggerWindowThreat();
          }
        } else {
          // Genuine Human On-Air!
          st.stability = Math.min(100, st.stability + 11);
          st.sanity = Math.min(100, st.sanity + 7);
          st.run.humanAired += 1;
          this._setRadioLog(data.airReply, 'log-safe');
        }
      } else {
        // Cut line
        if (data.isGhost) {
          st.sanity = Math.min(100, st.sanity + 5);
          st.stability = Math.min(100, st.stability + 3);
          st.run.ghostsCut += 1;
          this.stats.ghostsBlocked += 1;
          saveStats(this.stats);
          this._setRadioLog(
            'Saluran gaib (' + data.name + ') berhasil diputus sebelum menyusup On-Air!',
            'log-safe'
          );
        } else {
          st.stability = Math.max(0, st.stability - (this.hardMode ? 9 : 7));
          this._setRadioLog(
            'Kamu memutus saluran ' + data.name + ' (pendengar asli). Stabilitas siaran turun.',
            'log-warn'
          );
        }
      }

      this._renderCallerIdle();
    }

    _renderCallerIdle() {
      this.dom.callerPanel.classList.remove('ringing', 'ghost-glitch');
      this.dom.callerLed.className = 'caller-led idle';
      this.dom.callerTitle.textContent = 'SALURAN PENDENGAR • STANDBY';
      this.dom.callerMeta.textContent = 'LINE 01';
      this.dom.callerTimerWrap.classList.add('hidden');
      this.dom.callerActions.classList.add('hidden');
      this._renderLogMessage();
    }

    _setRadioLog(msg, cls) {
      this.state.logMessage = msg;
      this.state.logClass = cls || '';
      if (!this.state.activeCaller) {
        this._renderLogMessage();
      }
    }

    _renderLogMessage() {
      const span = document.createElement('span');
      if (this.state.logClass) span.className = this.state.logClass;
      span.textContent = this.state.logMessage;
      this.dom.callerTranscript.innerHTML = '';
      this.dom.callerTranscript.appendChild(span);
    }

    _renderCallerTranscriptText(partialText) {
      // Highlight bracketed audio cues like [suara gamelan...] in crimson monospace
      const parts = partialText.split(/(\[[^\]]+\])/g);
      const frag = document.createDocumentFragment();
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part) continue;
        if (part.startsWith('[') && part.endsWith(']')) {
          const cue = document.createElement('span');
          cue.className = 'cue-sfx';
          cue.textContent = part;
          frag.appendChild(cue);
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      }
      this.dom.callerTranscript.innerHTML = '';
      this.dom.callerTranscript.appendChild(frag);
    }

    // ==================== WINDOW THREAT ====================

    _triggerWindowThreat() {
      const st = this.state;
      if (st.windowState !== 'idle') return;
      st.windowState = 'approach';
      st.windowSide = Math.random() < 0.5 ? 'left' : 'right';
      st.windowKind = Math.random() < 0.52 ? 'peeker_face' : 'kuntilanak';
      st.windowTimer = this.hardMode ? 2.5 : 3.2;
      st.windowExposure = 0;
      st.windowHideProgress = 0;
      st.windowKnockInterval = 0;

      const sideText = st.windowSide === 'left' ? 'KIRI' : 'KANAN';
      this._setRadioLog(
        'Jangkrik mendadak membisu... sesuatu merayap mendekati kaca studio ' + sideText + '!',
        'log-danger'
      );
      if (this.proAudio) {
        this.proAudio.triggerVacuumSilence(1.3);
      }
      global.RadioAudio.playEmergencyBeep();
    }

    // ==================== MAIN UPDATE LOOP ====================

    _loop(now) {
      if (this.phase !== 'playing') return;

      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;
      this.elapsedTime += dt;

      this._update(dt);
      if (this.phase !== 'playing') return;

      this._renderCanvas(dt);
      this._syncHUD();

      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    _update(dt) {
      const st = this.state;
      const hard = this.hardMode;

      // 1. Shift Clock Progression (00:00 -> 04:30)
      st.gameMinutes += dt / SECONDS_PER_GAME_MIN;
      if (st.gameMinutes >= TOTAL_SHIFT_MINUTES) {
        this._endVictory();
        return;
      }

      const progress = st.gameMinutes / TOTAL_SHIFT_MINUTES; // 0..1 escalation factor

      // 2. Electrical Storm Frequency Drift
      st.nextDriftTimer -= dt;
      if (st.nextDriftTimer <= 0 && st.hijackState === 'idle') {
        const maxOffset = hard ? 1.5 : 1.1;
        let offset = (Math.random() * 2 - 1) * maxOffset;
        if (Math.abs(offset) < 0.45) offset = offset < 0 ? -0.55 : 0.55;
        st.driftTargetFreq = Math.round((BASE_MAIN_FREQ + offset) * 10) / 10;
        st.nextDriftTimer = (hard ? 18 : 25) + Math.random() * 11;
        st.lightningAlpha = 0.65;
        this._setRadioLog(
          'Petir menyambar menara! Sinyal bergeser ke ' + st.driftTargetFreq.toFixed(1) + ' FM — sesuaikan dial!',
          'log-warn'
        );
      }
      // Smoothly glide mainTargetFreq toward driftTargetFreq
      if (Math.abs(st.mainTargetFreq - st.driftTargetFreq) > 0.02) {
        const step = (st.driftTargetFreq - st.mainTargetFreq) * Math.min(1, dt * 1.4);
        st.mainTargetFreq += step;
      } else {
        st.mainTargetFreq = st.driftTargetFreq;
      }

      // 3. Broadcast Hijack Lifecycle
      if (st.jamCooldown > 0) {
        st.jamCooldown = Math.max(0, st.jamCooldown - dt);
        this._syncJamButton();
      }

      if (st.hijackState === 'idle') {
        st.nextHijackTimer -= dt * (1 + progress * 0.45);
        if (st.nextHijackTimer <= 0 && st.windowState !== 'knocking') {
          st.hijackState = 'warning';
          st.hijackTimer = hard ? 2.2 : 2.7;
          st.hijackNoteTimer = 0.2;
          global.RadioAudio.playEmergencyBeep();
          this._setRadioLog(
            'PERINGATAN! Sinyal tembang gamelan menyusup ke ' + st.mainTargetFreq.toFixed(1) + ' FM!',
            'log-danger'
          );
        }
      } else if (st.hijackState === 'warning') {
        st.hijackTimer -= dt;
        st.hijackNoteTimer -= dt;
        if (st.hijackNoteTimer <= 0) {
          global.RadioAudio.playHijackNote(st.hijackNoteStep++, 0.35);
          st.hijackNoteTimer = 0.85;
        }
        if (st.hijackTimer <= 0) {
          st.hijackState = 'active';
          st.hijackDuration = hard ? 16 : 13.5;
          st.hijackTimer = st.hijackDuration;
          st.hijackNoteTimer = 0.05;
          st.hijackMidLaughDone = false;
          this._flashScreen('red');
          global.RadioAudio.vibrate([80, 40, 80], 'light');
          if (this.proAudio) {
            const hSide = Math.random() < 0.5 ? -0.75 : 0.75;
            this.proAudio.playVocalHorror('kuntilanak_laugh', hSide, 0, -0.5, 0.72);
          }
          this._syncJamButton();
          this._setRadioLog(
            'SIARAN DIBAJAK! Tekan BLOKIR PEMANCAR atau pindah cepat ke 104.2 FM!',
            'log-danger'
          );
        }
      } else if (st.hijackState === 'active') {
        const onEmergency = Math.abs(st.currentFreq - EMERGENCY_FREQ) <= 0.55;
        const drainMult = onEmergency ? 2.6 : 1.0;
        st.hijackTimer -= dt * drainMult;

        if (!st.hijackMidLaughDone && st.hijackTimer < st.hijackDuration * 0.48 && !onEmergency) {
          st.hijackMidLaughDone = true;
          if (this.proAudio) {
            const hSide2 = Math.random() < 0.5 ? -0.8 : 0.8;
            this.proAudio.playVocalHorror('kuntilanak_laugh', hSide2, 0, -0.5, 0.65);
          }
        }

        st.hijackNoteTimer -= dt;
        if (st.hijackNoteTimer <= 0) {
          const proximity = onEmergency ? 0.22 : 0.9;
          global.RadioAudio.playHijackNote(st.hijackNoteStep++, proximity);
          st.hijackNoteTimer = hard ? 0.56 : 0.64;
        }

        if (st.hijackTimer <= 0) {
          st.hijackState = 'idle';
          st.nextHijackTimer = (hard ? 22 : 30) + Math.random() * 14;
          st.run.hijacksCleared += 1;
          this.stats.ghostsBlocked += 1;
          saveStats(this.stats);
          this._syncJamButton();
          this._setRadioLog(
            'Siaran pembajak mereda dari pemancar! Kembalikan jarum ke ' + st.mainTargetFreq.toFixed(1) + ' FM.',
            'log-safe'
          );
        }
      }

      // 4. Signal Lock, Stability & Hijack Damage Calculation
      const activeTarget = st.hijackState === 'active' ? EMERGENCY_FREQ : st.mainTargetFreq;
      const lockTol = hard ? 0.40 : 0.50;
      const distToTarget = Math.abs(st.currentFreq - activeTarget);
      const isLocked = distToTarget <= lockTol;
      const distToHijackMain = Math.abs(st.currentFreq - st.mainTargetFreq);

      if (st.hijackState === 'active') {
        if (isLocked) {
          // Safely riding on 104.2 FM Emergency Backup
          st.stability = Math.min(100, st.stability + dt * 1.1);
        } else if (distToHijackMain < 2.3) {
          // Directly exposed to ghost hijack broadcast!
          st.stability -= dt * (hard ? 9.2 : 7.0);
          st.sanity -= dt * (hard ? 8.0 : 6.2);
        } else {
          // Off in static during hijack
          st.stability -= dt * (hard ? 4.8 : 3.4);
        }
      } else {
        if (isLocked) {
          st.stability = Math.min(100, st.stability + dt * (hard ? 1.3 : 1.7));
        } else {
          const penalty = Math.min(6.2, 2.0 + distToTarget * 0.85) * (hard ? 1.25 : 1.0);
          st.stability -= dt * penalty;
        }
      }

      // 5. Caller Screening Update
      if (st.activeCaller) {
        const c = st.activeCaller;
        // Typewriter reveal (~44 chars/sec)
        if (c.charIndex < c.fullText.length) {
          c.charTimer += dt * 44;
          const nextIdx = Math.min(c.fullText.length, Math.floor(c.charTimer));
          if (nextIdx !== c.charIndex) {
            c.charIndex = nextIdx;
            this._renderCallerTranscriptText(c.fullText.slice(0, c.charIndex));
            // Trigger subtle red panel glitch once ghost tells appear halfway
            if (c.data.isGhost && c.charIndex > c.fullText.length * 0.52) {
              this.dom.callerPanel.classList.add('ghost-glitch');
            }
            // Eerie 3-formant vocal hint when a Ghost Caller is on the line
            if (c.data.isGhost && !c.vocalHintPlayed && c.charIndex > c.fullText.length * 0.28) {
              c.vocalHintPlayed = true;
              if (this.proAudio) {
                const vType = Math.random() < 0.55 ? 'whisper_close' : 'distant_sob';
                this.proAudio.playVocalHorror(vType, 0, 0, -0.3, 0.55);
              }
            }
          }
          c.blipTimer -= dt;
          if (c.blipTimer <= 0) {
            global.RadioAudio.playCallerVoiceBlip(c.data.isGhost);
            c.blipTimer = c.data.isGhost ? 0.14 : 0.12;
          }
        }

        c.patience -= dt;
        const pct = Math.max(0, (c.patience / c.maxPatience) * 100);
        this.dom.callerTimerBar.style.width = pct.toFixed(1) + '%';
        this.dom.callerTimerBar.style.background = pct < 30 ? '#ff5252' : '#ffae42';

        if (c.patience <= 0) {
          // Timed out unanswered
          const wasGhost = c.data.isGhost;
          st.activeCaller = null;
          st.nextCallerTimer = (hard ? 14 : 18) + Math.random() * 6;
          if (wasGhost) {
            st.sanity -= 11;
            global.RadioAudio.playStinger('whisper');
            this._setRadioLog('Penelepon gaib terus berbisik di saluran sebelum terputus sendiri...', 'log-danger');
          } else {
            st.stability -= 5;
            this._setRadioLog('Penelepon warga menutup telepon karena tak dijawab.', 'log-warn');
          }
          this._renderCallerIdle();
        }
      } else {
        st.nextCallerTimer -= dt;
        if (st.nextCallerTimer <= 0 && st.windowState === 'idle' && st.callerQueue.length > 0) {
          this._spawnCaller();
        }
      }

      // 6. Booth Window Entity Lifecycle
      if (st.windowState === 'idle') {
        st.nextWindowTimer -= dt * (1 + progress * 0.35);
        if (st.nextWindowTimer <= 0 && st.hijackState !== 'active') {
          this._triggerWindowThreat();
        }
      } else if (st.windowState === 'approach') {
        st.windowTimer -= dt;
        if (st.windowTimer <= 0) {
          st.windowState = 'knocking';
          st.windowKnockInterval = 1.9;
          const sideX = st.windowSide === 'left' ? -1.1 : 1.1;
          global.RadioAudio.playWindowKnock(st.windowSide, 0.95);
          if (this.proAudio) {
            this.proAudio.playSpatialKnock(sideX, 0, 0.5, 3, 0.85);
          }
          global.RadioAudio.vibrate([100, 60, 120], 'heavy');
          if (st.lightOn) {
            this._setRadioLog('KACA STUDIO DIKETUK! SEGERA MATIKAN LAMPU STUDIO!', 'log-danger');
          } else {
            this._setRadioLog('Ada ketukan di kaca luar... tetap gelap dan jangan nyalakan lampu!', 'log-warn');
          }
        }
      } else if (st.windowState === 'knocking') {
        st.windowKnockInterval -= dt;
        if (st.lightOn) {
          // Exposed under studio light!
          st.windowExposure += dt;
          st.sanity -= dt * (hard ? 10.5 : 8.2);
          if (st.windowKnockInterval <= 0) {
            const sideX = st.windowSide === 'left' ? -1.1 : 1.1;
            if (Math.random() < 0.5) {
              global.RadioAudio.playWindowKnock(st.windowSide, 1.0);
              if (this.proAudio) this.proAudio.playSpatialKnock(sideX, 0, 0.5, 3, 0.9);
            } else {
              global.RadioAudio.playGlassScratch(st.windowSide);
            }
            global.RadioAudio.vibrate([90, 40, 110], 'light');
            st.windowKnockInterval = hard ? 1.45 : 1.75;
          }
          if (st.windowExposure >= st.windowMaxExposure) {
            this._endGameOver(
              'KACA STUDIO PECAH',
              'Lampu studio yang menyala membuat sosok di luar kaca melihat wajahmu dengan jelas. Kaca gardu hancur berkeping-keping di tengah hujan...'
            );
            return;
          }
        } else {
          // Safely hiding in the dark!
          st.windowHideProgress += dt;
          if (st.windowKnockInterval <= 0) {
            global.RadioAudio.playGlassScratch(st.windowSide);
            st.windowKnockInterval = 2.2;
          }
          if (st.windowHideProgress >= st.windowHideRequired) {
            const side = st.windowSide;
            st.windowState = 'idle';
            st.nextWindowTimer = (hard ? 40 : 54) + Math.random() * 18;
            st.sanity = Math.min(100, st.sanity + 6);
            st.run.knocksSurvived += 1;
            this.stats.ghostsBlocked += 1;
            saveStats(this.stats);
            global.RadioAudio.playFootstepsRecede(side);
            this._setRadioLog(
              'Langkah basah menjauh kembali ke pepohonan... jangkrik mulai bersuara. Kamu bisa menyalakan lampu.',
              'log-safe'
            );
          }
        }
      }

      // 7. Darkness Claustrophobia Tradeoff (if light left OFF while completely safe)
      if (!st.lightOn && st.windowState === 'idle') {
        st.darkClaustrophobiaGrace += dt;
        if (st.darkClaustrophobiaGrace > 4.0) {
          st.sanity -= dt * (hard ? 2.1 : 1.4);
        }
      }

      // 7b. Opt-In Studio Microphone Sensor (HorrorMic)
      if (st.micPunishCooldown > 0) {
        st.micPunishCooldown = Math.max(0, st.micPunishCooldown - dt);
      }
      if (st.micAlertTimer > 0) {
        st.micAlertTimer = Math.max(0, st.micAlertTimer - dt);
      }
      if (this.mic && this.mic.isEnabled()) {
        const micRes = this.mic.sample(dt);
        this.micLevel = micRes.level;
        if (
          micRes.spiked &&
          !st.lightOn &&
          (st.windowState === 'approach' || st.windowState === 'knocking') &&
          st.micPunishCooldown <= 0
        ) {
          st.micPunishCooldown = 2.2;
          st.micAlertTimer = 2.8;
          st.sanity = Math.max(0, st.sanity - 16);
          st.windowHideProgress = Math.max(0, st.windowHideProgress - 1.2);
          if (st.windowState === 'approach') {
            st.windowState = 'knocking';
            st.windowKnockInterval = 1.6;
          }
          const sideX = st.windowSide === 'left' ? -1.1 : 1.1;
          global.RadioAudio.playWindowKnock(st.windowSide, 1.0);
          if (this.proAudio) {
            this.proAudio.playSpatialKnock(sideX, 0, 0.5, 3, 1.0);
          }
          global.RadioAudio.vibrate([120, 40, 160], 'heavy');
          this._flashScreen('red');
          this._setRadioLog('Suaramu terdengar dari dalam studio!', 'log-danger');
        }
      } else {
        this.micLevel = 0;
      }

      // 8. Lightning decay, Dark Adaptation & VU smoothing
      if (st.lightningAlpha > 0) {
        st.lightningAlpha = Math.max(0, st.lightningAlpha - dt * 1.9);
      }
      if (this.darkAdapt) {
        this.darkAdapt.update(dt);
      }
      const targetVU = isLocked ? (0.72 + Math.sin(this.elapsedTime * 7) * 0.12) : Math.max(0.12, 0.5 - distToTarget * 0.12);
      st.vuLevel += (targetVU - st.vuLevel) * Math.min(1, dt * 8);
      st.wavePhase += dt * (st.hijackState === 'active' ? 15 : 8);

      // 9. Clamp meters & check Game Over conditions
      st.stability = Math.max(0, Math.min(100, st.stability));
      st.sanity = Math.max(0, Math.min(100, st.sanity));

      if (st.stability <= 0) {
        this._endGameOver(
          'PEMANCAR PADAM',
          'Sinyal 99.6 FM hilang ditelan badai dan pembajak. Tabung pemancar meledak redup, meninggalkan gardu dalam sunyi yang tidak sendirian...'
        );
        return;
      }

      if (st.sanity <= 0) {
        this._endGameOver(
          'PIKIRAN RUNTUH',
          'Bisikan dari mikrofon dan tembang gamelan memenuhi kepalamu. Pukul ' +
            formatShiftClock(st.gameMinutes) +
            ', kamu mulai ikut menyenandungkan nada yang sama...'
        );
        return;
      }

      // 10. Heartbeat, Peripheral Peeks, False Acoustic Cues & Live Audio Bed Sync
      const tension = Math.max(
        1 - st.sanity / 100,
        st.hijackState === 'active' ? 0.85 : 0,
        st.windowState === 'knocking' ? 0.95 : (st.windowState === 'approach' ? 0.65 : 0)
      );
      st.tension = tension;

      if (this.peripheral && st.windowState === 'idle') {
        this.peripheral.update(dt, tension, null);
      }

      st.nextFalseCueTimer -= dt * (0.85 + tension * 0.55);
      if (st.nextFalseCueTimer <= 0) {
        if (this.proAudio && st.windowState === 'idle') {
          const cues = ['handle', 'step_behind', 'creak'];
          this.proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
        }
        st.nextFalseCueTimer = (hard ? 22 : 30) + Math.random() * 18;
      }

      if (tension > 0.42) {
        st.heartbeatTimer -= dt;
        if (st.heartbeatTimer <= 0) {
          global.RadioAudio.playHeartbeat(tension);
          st.heartbeatTimer = Math.max(0.55, 1.35 - tension * 0.72);
        }
      }

      global.RadioAudio.updateRadioState({
        active: true,
        tuningError: distToTarget,
        hijackLevel: st.hijackState === 'active' ? (isLocked ? 0.25 : 1.0) : (st.hijackState === 'warning' ? 0.35 : 0),
        lightOn: st.lightOn,
        tension: tension,
        silenceCut: st.windowState !== 'idle'
      });
    }

    // ==================== 2D CANVAS RENDERER (360 x 214) ====================

    _renderCanvas(dt) {
      const ctx = this.ctx;
      const W = 360;
      const H = 214;
      const WIN_H = 104;
      const st = this.state;
      const progress = st.gameMinutes / TOTAL_SHIFT_MINUTES;

      // ---- TOP HALF: MIDNIGHT FOREST BOOTH WINDOW ----
      // Sky shifts subtly from midnight dark to faint dawn glow after 03:45
      const dawnMix = Math.max(0, (progress - 0.82) / 0.18);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, WIN_H);
      if (dawnMix > 0) {
        skyGrad.addColorStop(0, '#131622');
        skyGrad.addColorStop(1, 'rgb(' + Math.round(28 + dawnMix * 85) + ',' + Math.round(30 + dawnMix * 52) + ',' + Math.round(34 + dawnMix * 24) + ')');
      } else {
        skyGrad.addColorStop(0, '#070a0f');
        skyGrad.addColorStop(1, '#131d21');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, WIN_H);

      // Damp night sky mist grunge
      if (global.HorrorFX) {
        global.HorrorFX.applyGrunge(ctx, 0, 0, W, WIN_H, 'plaster', 0.24, 41);
      }

      // Lightning flash outside
      if (st.lightningAlpha > 0.02) {
        ctx.fillStyle = 'rgba(210, 228, 255,' + (st.lightningAlpha * 0.48).toFixed(2) + ')';
        ctx.fillRect(0, 0, W, WIN_H);
      }

      // Misty forest hills & Javanese tree silhouettes
      const sway = Math.sin(this.elapsedTime * 1.1) * 2.5;
      ctx.fillStyle = '#090e0d';
      ctx.beginPath();
      ctx.moveTo(0, WIN_H);
      const treeXs = [14, 48, 86, 128, 174, 218, 260, 302, 342];
      for (let i = 0; i < treeXs.length; i++) {
        const tx = treeXs[i];
        const peakY = 24 + (i % 3) * 14;
        ctx.lineTo(tx - 24, WIN_H - 14);
        ctx.lineTo(tx + sway, peakY);
        ctx.lineTo(tx + 24, WIN_H - 14);
      }
      ctx.lineTo(W, WIN_H);
      ctx.closePath();
      ctx.fill();

      // Distant radio transmitter tower silhouette blinking red on right ridge
      ctx.strokeStyle = '#1b2427';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(298, WIN_H);
      ctx.lineTo(306, 26);
      ctx.lineTo(314, WIN_H);
      ctx.stroke();
      const beaconOn = Math.sin(this.elapsedTime * 3.2) > 0;
      if (beaconOn) {
        ctx.fillStyle = st.hijackState === 'active' ? '#ff2a2a' : '#ff6b4a';
        ctx.beginPath();
        ctx.arc(306, 24, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Falling rain streaks (slow/stop during dead silence cut)
      const rainSpeedMult = st.windowState !== 'idle' ? 0.18 : 1.0;
      ctx.strokeStyle = 'rgba(170, 200, 215, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < this.rainDrops.length; i++) {
        const r = this.rainDrops[i];
        r.y += r.spd * rainSpeedMult * dt;
        r.x -= r.spd * 0.22 * rainSpeedMult * dt;
        if (r.y > WIN_H) {
          r.y = -8;
          r.x = Math.random() * (W + 40);
        }
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 2.5, r.y + r.len);
      }
      ctx.stroke();

      // ---- BOOTH WINDOW CHIAROSCURO ENTITY & RARE PERIPHERAL PEEKS ----
      ctx.save();
      ctx.beginPath();
      ctx.rect(6, 0, W - 12, WIN_H - 6);
      ctx.clip();

      if (this.peripheral && st.windowState === 'idle') {
        this.peripheral.draw(ctx, W, WIN_H, this.elapsedTime);
      }

      if (st.windowState === 'approach' || st.windowState === 'knocking') {
        const ex = st.windowSide === 'left' ? 92 : 268;
        const ey = st.windowState === 'knocking' ? 58 : 74;
        const scale = st.windowState === 'knocking' ? 1.18 : 0.86;
        const vis = st.windowState === 'knocking' ? (st.lightOn ? 0.96 : 0.72) : 0.48;

        if (global.HorrorFX) {
          global.HorrorFX.drawChiaroscuroGhost(
            ctx,
            ex,
            ey,
            scale,
            st.windowKind || 'peeker_face',
            this.elapsedTime,
            vis,
            {
              hands: true,
              fps: 6,
              scream: st.windowState === 'knocking' && st.lightOn,
              tilt: st.windowSide === 'left' ? 0.08 : -0.08,
              eyeColor: st.lightOn
                ? 'rgba(242, 248, 236, 0.94)'
                : 'rgba(176, 200, 198, 0.48)'
            }
          );
        }
      }

      ctx.restore();

      // Warm interior lamp reflection tint on glass when booth light is ON
      if (st.lightOn) {
        const lampGrad = ctx.createRadialGradient(W / 2, 12, 8, W / 2, 48, 185);
        lampGrad.addColorStop(0, 'rgba(255, 196, 102, 0.16)');
        lampGrad.addColorStop(1, 'rgba(255, 160, 50, 0.02)');
        ctx.fillStyle = lampGrad;
        ctx.fillRect(0, 0, W, WIN_H);
      } else {
        ctx.fillStyle = 'rgba(2, 4, 8, 0.48)';
        ctx.fillRect(0, 0, W, WIN_H);
      }

      // Wooden booth window mullions with tactile wood grunge
      ctx.fillStyle = '#241a14';
      ctx.fillRect(0, WIN_H - 6, W, 8);
      ctx.fillRect(W / 2 - 4, 0, 8, WIN_H);
      ctx.fillRect(0, 0, 6, WIN_H);
      ctx.fillRect(W - 6, 0, 6, WIN_H);
      if (global.HorrorFX) {
        global.HorrorFX.applyGrunge(ctx, 0, WIN_H - 6, W, 8, 'wood', 0.55, 77);
        global.HorrorFX.applyGrunge(ctx, W / 2 - 4, 0, 8, WIN_H, 'wood', 0.55, 77);
        global.HorrorFX.applyGrunge(ctx, 0, 0, 6, WIN_H, 'wood', 0.55, 77);
        global.HorrorFX.applyGrunge(ctx, W - 6, 0, 6, WIN_H, 'wood', 0.55, 77);
      }

      // ---- BOTTOM HALF: CRT OSCILLOSCOPE + ANALOG FM DIAL ----
      const SCOPE_Y = WIN_H + 2;
      const SCOPE_H = H - SCOPE_Y;

      ctx.fillStyle = '#070a08';
      ctx.fillRect(0, SCOPE_Y, W, SCOPE_H);
      if (global.HorrorFX) {
        global.HorrorFX.applyGrunge(ctx, 0, SCOPE_Y, W, SCOPE_H, 'plaster', 0.18, 93);
      }

      // Subtle CRT grid
      ctx.strokeStyle = 'rgba(71, 232, 138, 0.09)';
      ctx.lineWidth = 1;
      for (let gx = 30; gx < W; gx += 30) {
        ctx.beginPath();
        ctx.moveTo(gx, SCOPE_Y);
        ctx.lineTo(gx, SCOPE_Y + 60);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, SCOPE_Y + 30);
      ctx.lineTo(W, SCOPE_Y + 30);
      ctx.stroke();

      // Determine signal state for waveform color & shape
      const activeTarget = st.hijackState === 'active' ? EMERGENCY_FREQ : st.mainTargetFreq;
      const dist = Math.abs(st.currentFreq - activeTarget);
      const locked = dist <= (this.hardMode ? 0.40 : 0.50);
      const onHijackWave = st.hijackState === 'active' && !locked && Math.abs(st.currentFreq - st.mainTargetFreq) < 2.3;

      // Live Oscilloscope Waveform
      const midY = SCOPE_Y + 30;
      ctx.lineWidth = 2;
      if (onHijackWave) {
        ctx.strokeStyle = '#ff4444';
      } else if (locked) {
        ctx.strokeStyle = st.hijackState === 'active' ? '#ffae42' : '#47e88a';
      } else {
        ctx.strokeStyle = '#a4b5ab';
      }

      ctx.beginPath();
      for (let x = 8; x < W - 72; x += 3) {
        const t = x * 0.05 + st.wavePhase;
        let yOff = 0;
        if (onHijackWave) {
          // Violent jagged pelog hijack spikes
          yOff = Math.sin(t * 2.1) * 14 + Math.cos(t * 5.7) * 9 + (Math.random() - 0.5) * 14;
        } else if (locked) {
          // Smooth rich broadcast voice/carrier modulation
          const env = 0.65 + 0.35 * Math.sin(x * 0.03 + this.elapsedTime * 3);
          yOff = (Math.sin(t) * 12 + Math.sin(t * 2.3) * 5) * env;
        } else {
          // Static snow fuzz
          const noiseAmp = Math.min(20, 6 + dist * 2.4);
          yOff = (Math.random() - 0.5) * noiseAmp * 1.4 + Math.sin(t * 0.7) * 3;
        }
        const py = Math.max(SCOPE_Y + 5, Math.min(SCOPE_Y + 55, midY + yOff));
        if (x === 8) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();

      // Compact Analog VU Signal Needle Gauge (right side of scope)
      const vuCX = W - 36;
      const vuCY = SCOPE_Y + 46;
      ctx.fillStyle = '#120f0c';
      ctx.fillRect(W - 66, SCOPE_Y + 6, 58, 46);
      ctx.strokeStyle = '#3b2f26';
      ctx.lineWidth = 1;
      ctx.strokeRect(W - 66, SCOPE_Y + 6, 58, 46);

      // VU Arc
      ctx.beginPath();
      ctx.arc(vuCX, vuCY, 22, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = '#ffae42';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(vuCX, vuCY, 22, Math.PI * 1.65, Math.PI * 1.85);
      ctx.strokeStyle = '#e53935';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // VU Needle
      const vuAngle = Math.PI * 1.15 + Math.max(0, Math.min(1, st.vuLevel)) * (Math.PI * 0.70);
      ctx.beginPath();
      ctx.moveTo(vuCX, vuCY);
      ctx.lineTo(vuCX + Math.cos(vuAngle) * 20, vuCY + Math.sin(vuAngle) * 20);
      ctx.strokeStyle = '#fff0d4';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#9c8b78';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('VU', W - 42, SCOPE_Y + 18);

      // ---- PHYSICAL SLIDING ANALOG FM DIAL (88.0 - 108.0 MHz) ----
      const DIAL_Y = SCOPE_Y + 62;
      const DIAL_H = H - DIAL_Y - 4;
      const PAD_X = 14;
      const DIAL_W = W - PAD_X * 2;

      const freqToX = (f) => PAD_X + ((f - FREQ_MIN) / (FREQ_MAX - FREQ_MIN)) * DIAL_W;

      ctx.fillStyle = '#14100c';
      ctx.fillRect(PAD_X - 4, DIAL_Y, DIAL_W + 8, DIAL_H);
      ctx.strokeStyle = '#3d3025';
      ctx.strokeRect(PAD_X - 4, DIAL_Y, DIAL_W + 8, DIAL_H);

      // Highlight Emergency Backup Zone (104.2 FM)
      const emX = freqToX(EMERGENCY_FREQ);
      ctx.fillStyle = st.hijackState === 'active'
        ? 'rgba(255, 174, 66, 0.36)'
        : 'rgba(255, 174, 66, 0.12)';
      ctx.fillRect(emX - 9, DIAL_Y + 2, 18, DIAL_H - 4);

      // Highlight Main Target Frequency Zone (Green when clean, Blood-Red when hijacked!)
      const mainX = freqToX(st.mainTargetFreq);
      if (st.hijackState === 'active') {
        ctx.fillStyle = 'rgba(229, 57, 53, 0.45)';
        ctx.fillRect(mainX - 18, DIAL_Y + 2, 36, DIAL_H - 4);
      } else if (st.hijackState === 'warning') {
        ctx.fillStyle = 'rgba(229, 57, 53, 0.25)';
        ctx.fillRect(mainX - 12, DIAL_Y + 2, 24, DIAL_H - 4);
      } else {
        ctx.fillStyle = 'rgba(71, 232, 138, 0.28)';
        ctx.fillRect(mainX - 9, DIAL_Y + 2, 18, DIAL_H - 4);
      }

      // Scale Ticks & Numbers
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      for (let f = 88; f <= 108; f += 1) {
        const tx = freqToX(f);
        const major = f % 4 === 0;
        ctx.strokeStyle = major ? '#c7a476' : '#5e4c3b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, DIAL_Y + 3);
        ctx.lineTo(tx, DIAL_Y + (major ? 14 : 9));
        ctx.stroke();
        if (major) {
          ctx.fillStyle = '#b99c79';
          ctx.fillText(String(f), tx, DIAL_Y + 24);
        }
      }
      // Small marker label for 104.2
      ctx.fillStyle = '#ffae42';
      ctx.fillText('104.2', emX, DIAL_Y + 35);
      ctx.textAlign = 'left';

      // Glowing Tuning Needle
      const needleX = freqToX(st.currentFreq);
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(needleX, DIAL_Y - 2);
      ctx.lineTo(needleX, DIAL_Y + DIAL_H + 1);
      ctx.stroke();

      // Glow cap on needle
      ctx.fillStyle = '#ffd2c8';
      ctx.fillRect(needleX - 2, DIAL_Y - 2, 4, 5);

      // Human dark adaptation (bright flash -> brief darkness blindness)
      if (this.darkAdapt) {
        const fv = this.darkAdapt.getFlash();
        const adaptTint = this.darkAdaptMode === 'amber'
          ? 'rgba(255, 212, 134, ' + (fv * 0.82).toFixed(3) + ')'
          : 'rgba(225, 238, 255, ' + (fv * 0.68).toFixed(3) + ')';
        this.darkAdapt.draw(ctx, W, H, adaptTint);
      }

      // Analog VHS Post-FX pass (kept balanced so oscilloscope & FM dial remain crisp)
      if (global.HorrorFX) {
        const postTension = Math.min(0.74, (st.tension || 0) * 0.82);
        global.HorrorFX.drawPostFX(ctx, W, H, this.elapsedTime, postTension, 'vhs');
      }
    }

    // ==================== HUD & RADAR SYNC ====================

    _syncHUD() {
      const st = this.state;
      const clockStr = formatShiftClock(st.gameMinutes);
      this.dom.shiftClock.textContent = clockStr;

      // Dynamic tab title
      if (st.windowState === 'knocking') {
        document.title = '[KETUKAN KACA!] ' + clockStr + ' • 99.6 FM';
      } else if (st.hijackState === 'active') {
        document.title = '[PEMBAJAK!] ' + clockStr + ' • 99.6 FM';
      } else {
        document.title = '[ON AIR] ' + clockStr + ' • 99.6 FM';
      }

      // Status Pill
      const pill = this.dom.boothStatusPill;
      if (st.hijackState === 'active') {
        pill.textContent = 'DIBAJAK';
        pill.className = 'status-pill hijack';
      } else if (!st.lightOn) {
        pill.textContent = 'GELAP';
        pill.className = 'status-pill dark-mode';
      } else {
        pill.textContent = 'ON AIR';
        pill.className = 'status-pill on-air';
      }

      // Target Frequency Badge
      const activeTarget = st.hijackState === 'active' ? EMERGENCY_FREQ : st.mainTargetFreq;
      if (st.hijackState === 'active') {
        this.dom.targetFreqBadge.textContent = 'DARURAT 104.2 FM';
        this.dom.targetFreqBadge.classList.add('emergency');
      } else {
        this.dom.targetFreqBadge.textContent = 'TARGET ' + st.mainTargetFreq.toFixed(1) + ' FM';
        this.dom.targetFreqBadge.classList.remove('emergency');
      }

      // Meters
      const stabPct = Math.round(st.stability);
      const sanPct = Math.round(st.sanity);
      this.dom.valStability.textContent = stabPct + '%';
      this.dom.barStability.style.width = stabPct + '%';
      this.dom.barStability.classList.toggle('low', stabPct < 30);

      this.dom.valSanity.textContent = sanPct + '%';
      this.dom.barSanity.style.width = sanPct + '%';
      this.dom.barSanity.classList.toggle('low', sanPct < 32);

      // Tuner Readout & Signal Tag
      this.dom.freqReadout.innerHTML = st.currentFreq.toFixed(1) + ' <small>MHz</small>';
      const dist = Math.abs(st.currentFreq - activeTarget);
      const locked = dist <= (this.hardMode ? 0.40 : 0.50);
      const tag = this.dom.signalLockTag;

      if (st.hijackState === 'active' && !locked && Math.abs(st.currentFreq - st.mainTargetFreq) < 2.3) {
        tag.textContent = 'SINYAL PEMBAJAK!';
        tag.className = 'signal-tag hijack';
      } else if (locked) {
        tag.textContent = st.hijackState === 'active' ? 'CADANGAN AMAN' : 'SINYAL JERNIH';
        tag.className = 'signal-tag locked';
      } else {
        tag.textContent = 'STATIS / GESER';
        tag.className = 'signal-tag static';
      }

      // Canvas Top Alert Banner
      const alertEl = this.dom.canvasAlert;
      if (st.micAlertTimer > 0) {
        alertEl.textContent = 'Suaramu terdengar dari dalam studio!';
        alertEl.className = 'canvas-alert';
      } else if (st.windowState === 'knocking' && st.lightOn) {
        alertEl.textContent = 'MATIKAN LAMPU STUDIO SEKARANG!';
        alertEl.className = 'canvas-alert';
      } else if (st.windowState === 'knocking' && !st.lightOn) {
        alertEl.textContent = 'DIAM DALAM GELAP... MENUNGGU PERGI';
        alertEl.className = 'canvas-alert amber';
      } else if (st.hijackState === 'active') {
        alertEl.textContent = 'SIARAN DIBAJAK! BLOKIR / PINDAH 104.2 FM';
        alertEl.className = 'canvas-alert';
      } else if (st.windowState === 'approach') {
        alertEl.textContent = 'JANGKRIK DIAM — SESUATU DI LUAR KACA';
        alertEl.className = 'canvas-alert amber';
      } else {
        alertEl.classList.add('hidden');
      }

      // Live HUD Microphone Dot
      this._syncMicHUD();

      // Urgent glow on Booth Light button when knocking & light still ON
      this.dom.btnBoothLight.classList.toggle('urgent', st.windowState === 'knocking' && st.lightOn);

      // Directional Audio-Radar Edge Glows
      const topActive = st.hijackState === 'warning' || st.hijackState === 'active';
      this.dom.radarTop.classList.toggle('active', topActive);
      this.dom.radarTop.classList.toggle('pulse-amber', st.hijackState === 'warning');

      const leftActive = st.windowState !== 'idle' && st.windowSide === 'left';
      const rightActive = st.windowState !== 'idle' && st.windowSide === 'right';
      this.dom.radarLeft.classList.toggle('active', leftActive);
      this.dom.radarRight.classList.toggle('active', rightActive);
    }

    _flashScreen(kind) {
      const el = this.dom.fxFlash;
      el.classList.remove('flash-red', 'flash-amber');
      void el.offsetWidth;
      el.classList.add(kind === 'amber' ? 'flash-amber' : 'flash-red');
      setTimeout(() => {
        el.classList.remove('flash-red', 'flash-amber');
      }, 210);
    }

    _triggerShake(strength) {
      const shell = this.dom.shell;
      shell.classList.remove('shake-light', 'shake-heavy');
      void shell.offsetWidth;
      shell.classList.add(strength === 'heavy' ? 'shake-heavy' : 'shake-light');
      setTimeout(() => {
        shell.classList.remove('shake-light', 'shake-heavy');
      }, 450);
    }

    // ==================== ENDINGS ====================

    _endGameOver(title, reason) {
      this.phase = 'gameover';
      if (this.rafId) cancelAnimationFrame(this.rafId);

      global.RadioAudio.updateRadioState({ active: false });
      global.RadioAudio.playStinger('death');
      global.RadioAudio.vibrate([180, 60, 240], 'heavy');
      if (this.proAudio) {
        this.proAudio.setInfrasound(0);
        this.proAudio.playVocalHorror('shriek_scare', 0, 0, -0.2, 0.95);
      }
      if (global.HorrorFX) {
        global.HorrorFX.triggerCinematicScare({ kind: 'peeker_face', durationMs: 850 });
      }

      this.stats.deaths += 1;
      saveStats(this.stats);
      this._refreshArchiveStats();

      const st = this.state;
      this.dom.shell.classList.remove('booth-dark');
      this.dom.radarTop.classList.remove('active');
      this.dom.radarLeft.classList.remove('active');
      this.dom.radarRight.classList.remove('active');

      this.dom.gameoverTitle.textContent = title;
      this.dom.gameoverReason.textContent = reason;
      this.dom.gameoverSummary.innerHTML =
        'Mode Siaran: <strong>' + (this.hardMode ? 'Jumat Kliwon (Hard)' : 'Normal') + '</strong><br>' +
        'Bertahan Hingga: <strong>' + formatShiftClock(st.gameMinutes) + ' WIB</strong><br>' +
        'Warga Asli On-Air: <strong>' + st.run.humanAired + '</strong><br>' +
        'Penelepon Gaib Diputus: <strong>' + st.run.ghostsCut + '</strong><br>' +
        'Pembajak / Ketukan Dihalau: <strong>' + (st.run.hijacksCleared + st.run.knocksSurvived) + '</strong>';

      document.title = 'OFF AIR • SIARAN 99.6 FM';
      this._showScreen('gameover');
    }

    _endVictory() {
      this.phase = 'victory';
      if (this.rafId) cancelAnimationFrame(this.rafId);

      global.RadioAudio.updateRadioState({ active: false });
      if (this.proAudio) this.proAudio.setInfrasound(0);
      global.RadioAudio.playDawnChime();
      global.RadioAudio.vibrate([60, 60, 100], null);

      this.stats.wins += 1;
      if (this.hardMode) this.stats.hardWins += 1;
      saveStats(this.stats);
      this._refreshArchiveStats();

      const st = this.state;
      this.dom.shell.classList.remove('booth-dark');
      this.dom.radarTop.classList.remove('active');
      this.dom.radarLeft.classList.remove('active');
      this.dom.radarRight.classList.remove('active');

      this.dom.victoryStory.textContent = this.hardMode
        ? 'Luar biasa! Kamu menaklukkan Shift Jumat Kliwon hingga 04:30 Subuh. Kokok ayam kampung dan cahaya fajar akhirnya mengusir semua bisikan dari pemancar 99.6 FM.'
        : 'Kokok ayam kampung memecah kabut hutan Lawu. Jarum 99.6 FM tetap tegak hingga azan Subuh berkumandang dari lembah. Kamu selamat melewati shift malam di Radio Rimba.';

      this.dom.victorySummary.innerHTML =
        'Mode Siaran: <strong>' + (this.hardMode ? 'JUMAT KLIWON (HARD)' : 'Normal') + '</strong><br>' +
        'Stabilitas Akhir: <strong>' + Math.round(st.stability) + '%</strong> • Kewarasan: <strong>' + Math.round(st.sanity) + '%</strong><br>' +
        'Warga Asli On-Air: <strong>' + st.run.humanAired + '</strong><br>' +
        'Penelepon Gaib Diputus: <strong>' + st.run.ghostsCut + '</strong><br>' +
        'Pembajak &amp; Ancaman Kaca Dihalau: <strong>' + (st.run.hijacksCleared + st.run.knocksSurvived) + '</strong>';

      document.title = '04:30 SUBUH • SIARAN 99.6 FM SELAMAT';
      this._showScreen('victory');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    global.Siaran996 = new Siaran996Game();
  });
})(window);
