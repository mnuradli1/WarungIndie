import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bug, Camera, ExternalLink, HelpCircle, Loader2, Maximize, Menu, RotateCcw, Share2, SkipForward, Smartphone, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { trackEvent } from '../lib/analytics';
import { playStereoAudioCheck, shareGameChallenge, submitBugReport } from '../lib/communityApi';
import { exportGameplaySnapshot } from '../lib/shareCard';
import { ensureCleanGameServiceWorkers } from '../lib/swCleanup';
import { thumb } from '../lib/thumb';
import { useFocusTrap } from '../lib/useFocusTrap';
import { suitsDevice } from '../types/game';
import { AchievementList } from './AchievementList';
import { ControlsList } from './ControlsList';

const BAR_BUTTON =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition';

export const WebArcadePlayer: React.FC = () => {
  const {
    games,
    activePlayerGameId,
    closeWebGame,
    incrementPlaytime,
    liveTelemetry,
    getGameAchievementProgress,
    isMobileDevice,
    activeMarathon,
    nextMarathonGame,
    showToast,
    t,
  } = useStore();
  const game = games.find((g) => g.id === activePlayerGameId);

  const [gamma, setGamma] = useState(1);
  const [muted, setMuted] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  /** HP: bar atas diganti tombol kecil supaya game memenuhi layar */
  const [immersive, setImmersive] = useState(false);
  const [warnClosed, setWarnClosed] = useState(false);
  const [swReady, setSwReady] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportMsg, setReportMsg] = useState('');
  const [reportSending, setReportSending] = useState(false);
  const [snapBusy, setSnapBusy] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const helpDrawerRef = useRef<HTMLDivElement>(null);
  const snapTimeoutRef = useRef<number | null>(null);

  useFocusTrap(helpDrawerRef, helpOpen);

  useEffect(() => {
    let cancelled = false;
    ensureCleanGameServiceWorkers().finally(() => {
      if (!cancelled) setSwReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activePlayerGameId) return;
    setIframeLoaded(false);
    const safety = setTimeout(() => setIframeLoaded(true), 3500);
    return () => clearTimeout(safety);
  }, [activePlayerGameId, reloadKey]);

  useEffect(() => {
    setSessionSeconds(0);
    setReloadKey(0);
    setGamma(1);
    setMuted(false);
    setHelpOpen(false);
    setWarnClosed(false);
    setReportOpen(false);
    setReportMsg('');
    const next = games.find((g) => g.id === activePlayerGameId);
    if (next) setImmersive(isMobileDevice && suitsDevice(next, 'mobile'));
  }, [activePlayerGameId, games, isMobileDevice]);

  // Cegah layar HP/laptop meredup otomatis saat sedang main (Screen Wake Lock API)
  useEffect(() => {
    if (!activePlayerGameId) return;
    let sentinel: { release?: () => Promise<void> } | null = null;
    let cancelled = false;
    const requestLock = async () => {
      try {
        const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release?: () => Promise<void> }> } }).wakeLock;
        if (!wl || document.visibilityState !== 'visible') return;
        const lock = await wl.request('screen');
        if (cancelled) {
          lock.release?.().catch(() => {});
        } else {
          sentinel = lock;
        }
      } catch {
        // perangkat/browser tidak mendukung atau hemat baterai
      }
    };
    void requestLock();
    const onVis = () => {
      if (document.visibilityState === 'visible') void requestLock();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      sentinel?.release?.().catch(() => {});
    };
  }, [activePlayerGameId]);

  useEffect(() => {
    if (!activePlayerGameId) return;
    let buffered = 0;
    const interval = setInterval(() => {
      setSessionSeconds((s) => s + 1);
      incrementPlaytime(activePlayerGameId, 1);
      buffered += 1;
      if (buffered >= 30) {
        trackEvent('playtime', { gameId: activePlayerGameId, valueNum: buffered });
        buffered = 0;
      }
    }, 1000);
    return () => {
      clearInterval(interval);
      if (buffered >= 5) trackEvent('playtime', { gameId: activePlayerGameId, valueNum: buffered });
    };
  }, [activePlayerGameId]);

  const postBridgeSettings = useCallback(() => {
    try {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage({ target: 'warungindie-bridge', type: 'WI_SET_GAMMA', value: gamma }, '*');
      win.postMessage({ target: 'warungindie-bridge', type: 'WI_SET_MUTED', value: muted }, '*');
    } catch {
      // game belum siap
    }
  }, [gamma, muted]);

  useEffect(() => {
    postBridgeSettings();
  }, [postBridgeSettings, reloadKey, activePlayerGameId]);

  // Halaman di belakang game tidak ikut tergulir.
  useEffect(() => {
    if (!activePlayerGameId) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activePlayerGameId]);

  const handleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stageRef.current?.requestFullscreen?.().catch(() => {});
  }, []);

  const handleSnapshot = useCallback(() => {
    if (snapBusy || !iframeRef.current?.contentWindow) return;
    setSnapBusy(true);
    iframeRef.current.contentWindow.postMessage(
      { target: 'warungindie-bridge', type: 'WI_CAPTURE_SNAPSHOT' },
      '*'
    );
    snapTimeoutRef.current = window.setTimeout(() => {
      setSnapBusy(false);
      showToast(t('Game ini tidak mendukung jepret langsung.', 'Direct capture is not supported by this game.'));
    }, 2500);
  }, [snapBusy, showToast, t]);

  useEffect(() => {
    if (!activePlayerGameId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (helpOpen) setHelpOpen(false);
        else closeWebGame();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (!e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'm') {
        e.preventDefault();
        setMuted((v) => !v);
      } else if (k === 'f') {
        e.preventDefault();
        handleFullscreen();
      } else if (k === 'h') {
        e.preventDefault();
        setHelpOpen((v) => !v);
      } else if (k === 's') {
        e.preventDefault();
        handleSnapshot();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePlayerGameId, closeWebGame, helpOpen, handleFullscreen, handleSnapshot]);

  useEffect(() => {
    if (!activePlayerGameId || !game) return;
    const onMsg = async (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || data.source !== 'warungindie-bridge' || data.type !== 'WI_SNAPSHOT_RESULT') return;
      if (snapTimeoutRef.current) {
        clearTimeout(snapTimeoutRef.current);
        snapTimeoutRef.current = null;
      }
      if (!data.ok || typeof data.dataUrl !== 'string') {
        setSnapBusy(false);
        showToast(t('Layar game belum bisa dijepret saat ini.', 'Cannot capture snapshot right now.'));
        return;
      }
      const mode = await exportGameplaySnapshot(data.dataUrl, game);
      setSnapBusy(false);
      showToast(
        mode === 'shared'
          ? t('Momen dibagikan!', 'Moment shared!')
          : mode === 'downloaded'
            ? t('Momen disimpan (PNG)!', 'Moment saved (PNG)!')
            : t('Gagal menyimpan momen.', 'Failed to save moment.')
      );
    };
    window.addEventListener('message', onMsg);
    return () => {
      window.removeEventListener('message', onMsg);
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current);
    };
  }, [activePlayerGameId, game, showToast, t]);

  if (!game || !game.playUrl) return null;

  const clock = `${String(Math.floor(sessionSeconds / 60)).padStart(2, '0')}:${String(sessionSeconds % 60).padStart(2, '0')}`;
  const ach = getGameAchievementProgress(game.id);
  const telemetry = liveTelemetry?.gameId === game.id ? liveTelemetry : null;
  /** Game khusus HP yang dibuka di PC tetap berbentuk layar HP. */
  const phoneFrame = !isMobileDevice && game.preferredViewport !== 'desktop' && !suitsDevice(game, 'desktop');

  const handleShare = async () => {
    const mode = await shareGameChallenge({
      title: game.title,
      slug: game.slug,
      playtimeMinutes: Math.max(1, Math.floor(sessionSeconds / 60)),
    });
    showToast(mode === 'shared' ? 'Berhasil dibagikan' : `Tautan ${game.title} sudah disalin`);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportSending || reportMsg.trim().length < 4) return;
    setReportSending(true);
    const res = await submitBugReport({
      gameId: game.id,
      message: reportMsg.trim(),
      device: isMobileDevice ? 'mobile' : 'desktop',
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    });
    setReportSending(false);
    if ('error' in res) {
      showToast(res.error);
      return;
    }
    setReportMsg('');
    setReportOpen(false);
    showToast(t('Laporan terkirim, terima kasih!', 'Report sent, thank you!'));
  };

  const inMarathon = Boolean(activeMarathon && activeMarathon.gameIds[activeMarathon.index] === game.id);
  const marathonHasNext = Boolean(activeMarathon && activeMarathon.index + 1 < activeMarathon.gameIds.length);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Main ${game.title}`} className="fixed inset-0 z-50 flex h-[100dvh] flex-col bg-kayu">
      {immersive ? (
        /* Game bothDevices punya tombol Jeda/Menu sendiri di pojok kanan atas, jadi tombol situs di tengah. */
        <div
          className={`fixed top-[max(0.5rem,env(safe-area-inset-top))] z-50 flex items-center gap-1.5 ${
            game.bothDevices ? 'left-1/2 -translate-x-1/2' : 'right-2'
          }`}
        >
          <button
            onClick={() => setMuted((v) => !v)}
            aria-pressed={muted}
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              muted ? 'bg-cabe text-white' : 'bg-kayu/85 text-krem'
            }`}
            title={muted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}
            aria-label={muted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}
          >
            {muted ? <VolumeX className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={() => setHelpOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-kayu/85 text-krem"
            title="Bantuan"
            aria-label="Bantuan"
          >
            <HelpCircle className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={() => setImmersive(false)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-kayu/85 px-3 text-[13px] font-semibold text-krem"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <button
            onClick={closeWebGame}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-cabe text-white"
            title="Keluar Game"
            aria-label="Keluar"
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>
      ) : (
        <header className="flex items-center justify-between gap-2 px-2.5 py-2 sm:px-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button onClick={closeWebGame} className={`${BAR_BUTTON} shrink-0 bg-cabe text-white hover:bg-[#dd5a43]`}>
              <X className="h-4 w-4" />
              <span className="hidden min-[400px]:inline">Keluar</span>
            </button>
            <h2 className="truncate text-[15px] font-bold text-krem sm:text-[16px]">{game.title}</h2>
            <span className="hidden shrink-0 text-[14px] text-redup tabular-nums sm:inline">{clock}</span>
            {telemetry && (
              <span className="hidden truncate text-[14px] text-teks xl:inline">
                {telemetry.clock}, {telemetry.primaryLabel} {telemetry.primaryValue}, {telemetry.secondaryLabel}{' '}
                {telemetry.secondaryValue}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {inMarathon && (
              <button
                onClick={nextMarathonGame}
                title={marathonHasNext ? t('Lanjut game maraton berikutnya', 'Next marathon game') : t('Selesaikan maraton', 'Finish marathon')}
                className={`${BAR_BUTTON} btn-main`}
              >
                <SkipForward className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {marathonHasNext
                    ? `${t('Lanjut', 'Next')} ${activeMarathon!.index + 2}/${activeMarathon!.gameIds.length}`
                    : t('Selesai', 'Finish')}
                </span>
              </button>
            )}
            <button
              onClick={() => setMuted((v) => !v)}
              aria-pressed={muted}
              title={muted ? t('Nyalakan suara (Alt+M)', 'Unmute audio (Alt+M)') : t('Bisukan suara (Alt+M)', 'Mute audio (Alt+M)')}
              aria-label={muted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}
              className={`${BAR_BUTTON} ${muted ? 'bg-cabe text-white hover:bg-[#dd5a43]' : 'btn-2'}`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="hidden xl:inline">{muted ? t('Dibisukan', 'Muted') : t('Suara', 'Sound')}</span>
            </button>
            <button
              onClick={() => setHelpOpen((v) => !v)}
              aria-expanded={helpOpen}
              aria-label="Bantuan"
              title="Bantuan (Alt+H)"
              className={`${BAR_BUTTON} ${helpOpen ? 'btn-main' : 'btn-2'}`}
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">{t('Bantuan', 'Help')}</span>
            </button>
            <button
              onClick={handleSnapshot}
              disabled={snapBusy}
              title={t('Jepret momen layar', 'Capture gameplay moment')}
              aria-label={t('Jepret momen layar', 'Capture gameplay moment')}
              className={`${BAR_BUTTON} btn-2 disabled:opacity-50`}
            >
              <Camera className="h-4 w-4" />
            </button>
            <button
              onClick={() => setGamma((g) => (g === 1 ? 1.18 : g === 1.18 ? 1.35 : 1))}
              title="Terangkan layar"
              aria-label={`Kecerahan ${Math.round(gamma * 100)} persen`}
              className={`${BAR_BUTTON} tabular-nums ${gamma > 1 ? 'btn-main' : 'btn-2'}`}
            >
              <Sun className="h-4 w-4" />
              <span className="hidden md:inline">{Math.round(gamma * 100)}%</span>
            </button>
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              title="Muat ulang"
              aria-label="Muat ulang"
              className={`${BAR_BUTTON} btn-2`}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            {isMobileDevice ? (
              <button
                onClick={() => setImmersive(true)}
                title="Layar penuh"
                aria-label="Layar penuh"
                className={`${BAR_BUTTON} btn-2`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleFullscreen}
                title="Layar penuh"
                aria-label="Layar penuh"
                className={`${BAR_BUTTON} btn-2`}
              >
                <Maximize className="h-4 w-4" />
                <span className="hidden lg:inline">Layar penuh</span>
              </button>
            )}
          </div>
        </header>
      )}

      {isMobileDevice && !suitsDevice(game, 'mobile') && !warnClosed && (
        <div className="flex items-center justify-between gap-3 bg-panel2 px-3 py-2 text-[14px] text-krem">
          <span>{game.title} dibuat untuk PC, dengan mouse dan keyboard. Kamu tetap bisa mencobanya di sini.</span>
          <button onClick={() => setWarnClosed(true)} className="shrink-0 px-2 font-bold text-lampu">
            Oke
          </button>
        </div>
      )}

      <div ref={stageRef} className="relative flex min-h-0 flex-1 items-center justify-center bg-black">
        {!iframeLoaded && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-malam px-6 text-center">
            <img
              src={thumb(game.coverImage)}
              alt=""
              className="aspect-video w-full max-w-[260px] rounded-xl object-cover opacity-80 shadow-lg"
            />
            <div className="flex items-center gap-2.5 text-krem">
              <Loader2 className="h-5 w-5 animate-spin text-lampu" />
              <span className="font-papan text-[22px] tracking-wide">Memuat {game.title}…</span>
            </div>
            <p className="max-w-sm text-[14px] leading-relaxed text-redup">{game.deviceNote}</p>
          </div>
        )}
        {swReady && (
          <iframe
            ref={iframeRef}
            key={`${game.id}-${reloadKey}`}
            src={game.playUrl}
            title={`Main ${game.title} di WarungIndie`}
            onLoad={() => {
              setIframeLoaded(true);
              postBridgeSettings();
              iframeRef.current?.focus();
            }}
            className={`h-full border-0 bg-black ${phoneFrame ? 'w-full max-w-[430px]' : 'w-full'}`}
            allow="autoplay; fullscreen; microphone; screen-wake-lock"
          />
        )}

        {helpOpen && (
          <div
            onClick={() => setHelpOpen(false)}
            className="absolute inset-0 z-40 flex justify-end bg-black/70"
          >
            <div
              ref={helpDrawerRef}
              onClick={(e) => e.stopPropagation()}
              className={`h-full w-full max-w-md space-y-7 overflow-y-auto bg-panel p-5 ${immersive ? 'pt-16' : ''}`}
            >
              <section>
                <div className="flex items-center justify-between">
                  <h3 className="font-papan text-[22px] text-krem">{t('Cara main', 'How to play')}</h3>
                  <button
                    aria-label="Tutup bantuan"
                    onClick={() => setHelpOpen(false)}
                    className="btn-2 flex h-10 w-10 items-center justify-center rounded-full"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <ControlsList game={game} className="mt-3" />
                {!isMobileDevice && (
                  <p className="mt-3 rounded-lg bg-kayu/60 px-3 py-2 text-[12px] text-redup">
                    {t(
                      'Pintasan cepat WarungIndie: Alt+M bisukan · Alt+F layar penuh · Alt+S jepret · Alt+H bantuan · Esc keluar',
                      'Quick shortcuts: Alt+M mute · Alt+F fullscreen · Alt+S snapshot · Alt+H help · Esc exit'
                    )}
                  </p>
                )}
              </section>
              <section>
                <h3 className="font-papan text-[22px] text-krem">Yang perlu diingat</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-snug text-teks marker:text-lampu">
                  {game.rulesOrFeatures.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="mb-3 font-papan text-[22px] text-krem">
                  Pencapaian ({ach.unlocked}/{ach.total})
                </h3>
                <AchievementList game={game} />
              </section>
              <div className="space-y-2.5 pb-[env(safe-area-inset-bottom)]">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() =>
                      showToast(
                        playStereoAudioCheck()
                          ? 'Bunyi kiri, kanan, lalu tengah'
                          : 'Suara belum aktif, ketuk layar dulu'
                      )
                    }
                    className="btn-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap sm:text-[14px]"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" />
                    Tes audio
                  </button>
                  <button
                    onClick={handleShare}
                    className="btn-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap sm:text-[14px]"
                  >
                    <Share2 className="h-4 w-4 shrink-0" />
                    {t('Bagikan', 'Share')}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    setTimeout(handleSnapshot, 120);
                  }}
                  disabled={snapBusy}
                  className="btn-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold disabled:opacity-50"
                >
                  <Camera className="h-4 w-4 shrink-0 text-lampu" />
                  {t('Jepret momen (PNG)', 'Capture moment (PNG)')}
                </button>
                <a
                  href={game.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  {t('Buka langsung di tab baru', 'Open directly in new tab')}
                </a>
                {inMarathon && (
                  <button
                    type="button"
                    onClick={() => {
                      setHelpOpen(false);
                      nextMarathonGame();
                    }}
                    className="btn-main inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-[14px] font-bold"
                  >
                    <SkipForward className="h-4 w-4 shrink-0" />
                    {marathonHasNext
                      ? `${t('Lanjut Maraton', 'Next Marathon Game')} (${activeMarathon!.index + 2}/${activeMarathon!.gameIds.length})`
                      : t('Selesaikan Maraton', 'Finish Marathon')}
                  </button>
                )}
                <div className="border-t border-garis/40 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setReportOpen((v) => !v)}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold text-redup hover:bg-panel2 hover:text-krem"
                  >
                    <Bug className="h-4 w-4" />
                    {t('Lapor masalah game ini', 'Report an issue with this game')}
                  </button>
                  {reportOpen && (
                    <form onSubmit={handleReportSubmit} className="mt-2 space-y-2 rounded-xl bg-kayu p-3">
                      <textarea
                        rows={2}
                        required
                        minLength={4}
                        maxLength={500}
                        value={reportMsg}
                        onChange={(e) => setReportMsg(e.target.value)}
                        placeholder={t('Contoh: layar macet, tombol kepotong di HP, suara hilang…', 'e.g. blank screen, stuck controls, audio muted…')}
                        className="w-full rounded-lg border border-garis bg-panel px-3 py-2 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[13px]"
                      />
                      <button
                        type="submit"
                        disabled={reportSending}
                        className="btn-main h-10 w-full rounded-full text-[13px] font-bold disabled:opacity-50"
                      >
                        {reportSending ? t('Mengirim…', 'Sending…') : t('Kirim laporan', 'Send report')}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
