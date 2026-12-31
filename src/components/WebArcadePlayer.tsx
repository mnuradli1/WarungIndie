import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { nightGame, useNightFrame } from '../lib/useNightFrame';
import {
  Activity,
  ArrowLeftRight,
  Bell,
  BellOff,
  Bug,
  Camera,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Dices,
  ExternalLink,
  Flame,
  Gamepad2,
  Ghost,
  HelpCircle,
  LayoutGrid,
  Loader2,
  Maximize,
  Minimize,
  PanelTop,
  RotateCcw,
  RotateCw,
  Share2,
  SkipForward,
  Sun,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { trackEvent } from '../lib/analytics';
import {
  playStereoAudioCheck,
  readUserReactions,
  shareGameChallenge,
  submitBugReport,
  toggleGameReaction,
  writeUserReaction,
} from '../lib/communityApi';
import {
  isPortraitViewport,
  orientationLabel,
  preferredOrientation,
  prefetchGameUrl,
  quickControlsHint,
} from '../lib/device';
import { useGameSnapshot } from '../lib/useGameSnapshot';
import { suggestGames } from '../lib/suggest';
import { ensureCleanGameServiceWorkers, toIframeUrl } from '../lib/swCleanup';
import { thumb } from '../lib/thumb';
import { isUiSoundEnabled, playSoftPop, setUiSoundEnabled } from '../lib/uiSound';
import { useFocusTrap } from '../lib/useFocusTrap';
import { suitsDevice, type Game } from '../types/game';
import { AchievementList } from './AchievementList';
import { ControlsList } from './ControlsList';

const isHorror = (g: Pick<Game, 'genres' | 'scareLevel'>) =>
  g.genres.some((x) => /horor|horror/i.test(x)) || g.scareLevel >= 3;

const BAR_BUTTON =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition';

const SHEET_ACTION =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-3.5 text-[14px] font-semibold transition active:scale-[0.98] [@media(max-height:500px)]:min-h-[40px] [@media(max-height:500px)]:rounded-xl [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:text-[13px]';

export const WebArcadePlayer: React.FC = () => {
  const {
    games,
    library,
    recentlyPlayed,
    activePlayerGameId,
    closeWebGame,
    switchWebGame,
    launchRandomWebGame,
    incrementPlaytime,
    liveTelemetry,
    liveReactions,
    refreshReactions,
    getGameAchievementProgress,
    deviceClass,
    isMobileDevice,
    activeMarathon,
    nextMarathonGame,
    showToast,
    lang,
    t,
    user,
  } = useStore();

  const game = games.find((g) => g.id === activePlayerGameId);

  const [gamma, setGamma] = useState(1);
  const [muted, setMuted] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  /** HP selalu memakai layar penuh dengan Floating Dock Pill; Tablet/PC default bar atas penuh. */
  const [immersive, setImmersive] = useState(() => isMobileDevice);
  const [isPortrait, setIsPortrait] = useState(() => isPortraitViewport());
  const [orientDismissed, setOrientDismissed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [warnClosed, setWarnClosed] = useState(false);
  const [swReady, setSwReady] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportMsg, setReportMsg] = useState('');
  const [reportSending, setReportSending] = useState(false);
  const [showFps, setShowFps] = useState(false);
  const [fps, setFps] = useState(60);
  const [userReact, setUserReact] = useState<{ like?: boolean; scare?: boolean }>({});
  const [uiSfx, setUiSfx] = useState(() => isUiSoundEnabled());
  const [pillDimmed, setPillDimmed] = useState(false);
  const [pillWakeSeq, setPillWakeSeq] = useState(0);
  const [dockSide, setDockSide] = useState<'left' | 'right'>(() => {
    try {
      return localStorage.getItem('wi_dock_side') === 'right' ? 'right' : 'left';
    } catch {
      return 'left';
    }
  });

  const toggleDockSide = useCallback(() => {
    setDockSide((prev) => {
      const next = prev === 'left' ? 'right' : 'left';
      try {
        localStorage.setItem('wi_dock_side', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const hideTopBar = isMobileDevice || immersive;
  const showFloatingDock = hideTopBar || (isFullscreen && deviceClass !== 'desktop');

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const night = nightGame(game?.playUrl);
  const menuOpen = dockOpen || helpOpen || switcherOpen || reportOpen;
  const heldByMenu = useNightFrame(iframeRef, night && iframeLoaded && swReady, menuOpen);
  const helpDrawerRef = useRef<HTMLDivElement>(null);
  const switcherRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const [snapBusy, handleSnapshot] = useGameSnapshot(iframeRef, game, reloadKey, showToast, t);
  const deviceClassRef = useRef(deviceClass);
  const wasOpenRef = useRef(false);

  deviceClassRef.current = deviceClass;

  useFocusTrap(helpDrawerRef, helpOpen);
  useFocusTrap(switcherRef, switcherOpen);
  useFocusTrap(dockRef, dockOpen);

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
    const onViewportChange = () => setIsPortrait(isPortraitViewport());
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!activePlayerGameId) return;
    setIframeLoaded(false);
    const safety = setTimeout(() => setIframeLoaded(true), 3500);
    return () => clearTimeout(safety);
  }, [activePlayerGameId, reloadKey]);

  useEffect(() => {
    if (!activePlayerGameId) {
      wasOpenRef.current = false;
      setHelpOpen(false);
      setSwitcherOpen(false);
      setDockOpen(false);
      return;
    }
    const freshOpen = !wasOpenRef.current;
    wasOpenRef.current = true;

    setSessionSeconds(0);
    setReloadKey(0);
    setGamma(1);
    setMuted(false);
    setHelpOpen(false);
    setSwitcherOpen(false);
    setDockOpen(false);
    setWarnClosed(false);
    setOrientDismissed(false);
    setReportOpen(false);
    setReportMsg('');

    if (freshOpen) {
      // Mobile default immersive dock; Tablet & Desktop selalu mulai dengan bar atas lengkap.
      setImmersive(deviceClassRef.current === 'mobile');
    } else if (deviceClassRef.current === 'mobile') {
      setImmersive(true);
    }
  }, [activePlayerGameId]);

  // Jika jendela diperkecil ke lebar HP saat player terbuka, lipat bar atas otomatis tanpa mereset game.
  useEffect(() => {
    if (activePlayerGameId && deviceClass === 'mobile') {
      setImmersive(true);
    }
  }, [activePlayerGameId, deviceClass]);

  // Cegah layar HP/laptop meredup otomatis saat sedang main (Screen Wake Lock API)
  useEffect(() => {
    if (!activePlayerGameId) return;
    let sentinel: { release?: () => Promise<void> } | null = null;
    let cancelled = false;
    const requestLock = async () => {
      try {
        const wl = (
          navigator as unknown as {
            wakeLock?: { request: (t: 'screen') => Promise<{ release?: () => Promise<void> }> };
          }
        ).wakeLock;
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
      if (heldByMenu.current || document.hidden) return;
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
      if (user) {
        win.postMessage(
          {
            type: 'warungindie:auth-user',
            user: {
              id: user.id,
              username: user.username,
              displayName: user.displayName,
              avatarEmoji: user.avatarEmoji,
            },
          },
          location.origin
        );
      }
    } catch {
      // game belum siap
    }
  }, [gamma, muted, user]);

  useEffect(() => {
    postBridgeSettings();
  }, [postBridgeSettings, reloadKey, activePlayerGameId]);

  // Dengarkan event hasil pertandingan dari game embedded (WarungIndie Play History Bridge)
  useEffect(() => {
    if (!activePlayerGameId) return;
    const onGameEvent = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow || event.origin !== location.origin) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== 'object' || data.type !== 'warungindie:game-event') return;

      if (user && data.persisted !== true) {
        const slug =
          typeof data.gameSlug === 'string' && data.gameSlug.trim()
            ? data.gameSlug.trim()
            : game?.slug || activePlayerGameId;
        void fetch('/api/games/play-event', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug,
            mode: typeof data.mode === 'string' ? data.mode : 'standard',
            eraIndex: Number(data.eraIndex) || 0,
            victory: Boolean(data.victory),
            durationSec: Number(data.durationSec) || 0,
            score: Number(data.score) || 0,
            kills: Number(data.kills) || 0,
            difficulty: typeof data.difficulty === 'string' ? data.difficulty : 'normal',
          }),
        })
          .then(() => {
            window.dispatchEvent(new CustomEvent('warungindie:history-updated'));
          })
          .catch(() => {});
      } else if (user) {
        window.dispatchEvent(new CustomEvent('warungindie:history-updated'));
      }
    };
    window.addEventListener('message', onGameEvent);
    return () => window.removeEventListener('message', onGameEvent);
  }, [activePlayerGameId, game?.slug, user]);

  // Counter FPS ringan berbasis requestAnimationFrame (update tiap 1 detik saat HUD aktif)
  useEffect(() => {
    if (!activePlayerGameId || !showFps) return;
    let rafId = 0;
    let frames = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - lastTime;
      if (elapsed >= 1000) {
        if (elapsed < 5000) {
          setFps(Math.round((frames * 1000) / elapsed));
        }
        frames = 0;
        lastTime = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activePlayerGameId, showFps]);

  // Sinkronkan reaksi cepat pengguna ketika game aktif berubah atau drawer bantuan dibuka
  useEffect(() => {
    if (!game?.id) {
      setUserReact({});
      return;
    }
    setUserReact(readUserReactions()[game.id] ?? {});
  }, [game?.id, helpOpen]);

  // Sinkronkan status efek suara UI saat drawer bantuan dibuka
  useEffect(() => {
    if (helpOpen) setUiSfx(isUiSoundEnabled());
  }, [helpOpen]);

  // Halaman di belakang game tidak ikut tergulir & cegah pull-to-refresh / overscroll saat bermain.
  useEffect(() => {
    if (!activePlayerGameId) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [activePlayerGameId]);

  const wakeDockPill = useCallback(() => {
    setPillDimmed(false);
    setPillWakeSeq((n) => n + 1);
  }, []);

  // Auto-Fade Ghost Mode pada Floating Dock Pill saat bermain aktif agar layar lebih lega.
  useEffect(() => {
    setPillDimmed(false);
    if (
      !activePlayerGameId ||
      !showFloatingDock ||
      !iframeLoaded ||
      dockOpen ||
      switcherOpen ||
      helpOpen ||
      reportOpen
    ) {
      return;
    }
    const timer = window.setTimeout(() => setPillDimmed(true), 3000);
    return () => window.clearTimeout(timer);
  }, [
    activePlayerGameId,
    showFloatingDock,
    iframeLoaded,
    dockOpen,
    switcherOpen,
    helpOpen,
    reportOpen,
    reloadKey,
    pillWakeSeq,
  ]);

  const lockLandscapeIfSupported = useCallback(async (): Promise<boolean> => {
    try {
      const orient = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> } | undefined;
      if (orient?.lock) {
        await orient.lock('landscape');
        return true;
      }
    } catch {
      // browser atau perangkat menolak kunci orientasi
    }
    return false;
  }, []);

  const handleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
      try {
        const orient = screen.orientation as unknown as { unlock?: () => void } | undefined;
        orient?.unlock?.();
      } catch {
        // ignore
      }
      return;
    }
    try {
      await stageRef.current?.requestFullscreen?.();
    } catch {
      // browser tidak mendukung fullscreen pada container
    }
    if (game && deviceClass !== 'desktop' && preferredOrientation(game) === 'landscape') {
      await lockLandscapeIfSupported();
    }
  }, [game, deviceClass, lockLandscapeIfSupported]);

  const handleLandscapeHelper = useCallback(async () => {
    try {
      if (!document.fullscreenElement && stageRef.current?.requestFullscreen) {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      // beberapa browser mobile (mis. iOS Safari) tidak mendukung requestFullscreen pada div
    }
    const locked = await lockLandscapeIfSupported();
    if (!locked && isPortraitViewport()) {
      showToast(t('Putar HP ke posisi miring biar layar lebih lega.', 'Rotate your phone sideways for a wider screen.'));
    }
  }, [lockLandscapeIfSupported, showToast, t]);

  const openSwitcher = useCallback(() => {
    setDockOpen(false);
    setHelpOpen(false);
    setSwitcherOpen(true);
  }, []);

  const openHelp = useCallback(() => {
    setDockOpen(false);
    setSwitcherOpen(false);
    setHelpOpen(true);
  }, []);

  const openDock = useCallback(() => {
    setSwitcherOpen(false);
    setHelpOpen(false);
    setDockOpen(true);
  }, []);

  useEffect(() => {
    if (!activePlayerGameId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (switcherOpen) setSwitcherOpen(false);
        else if (dockOpen) setDockOpen(false);
        else if (helpOpen) setHelpOpen(false);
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
        void handleFullscreen();
      } else if (k === 'h') {
        e.preventDefault();
        if (helpOpen) setHelpOpen(false);
        else openHelp();
      } else if (k === 's') {
        e.preventDefault();
        handleSnapshot();
      } else if (k === 'p') {
        e.preventDefault();
        setShowFps((v) => !v);
      } else if (k === 'g') {
        e.preventDefault();
        if (switcherOpen) setSwitcherOpen(false);
        else openSwitcher();
      }
    };
    const onShortcut = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow || event.origin !== location.origin) return;
      const data = event.data;
      if (data?.source !== 'warungindie-bridge' || data.type !== 'WI_SHORTCUT' || !/^[mfhspg]$/.test(data.key)) return;
      onKey(new KeyboardEvent('keydown', { key: data.key, altKey: true }));
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('message', onShortcut);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('message', onShortcut);
    };
  }, [
    activePlayerGameId,
    closeWebGame,
    switcherOpen,
    dockOpen,
    helpOpen,
    handleFullscreen,
    handleSnapshot,
    openHelp,
    openSwitcher,
  ]);

  const suggestedGames = useMemo(() => {
    if (!game) return [];
    const playable = games.filter((g) => Boolean(g.playUrl));
    return suggestGames(
      playable,
      (id) => library[id]?.playtimeSeconds ?? 0,
      deviceClass === 'desktop' ? 'desktop' : 'mobile',
      game.id,
      6
    );
  }, [game, games, library, deviceClass]);

  const recentSwitchGames = useMemo(() => {
    if (!game) return [];
    return recentlyPlayed
      .filter((entry) => entry.gameId !== game.id)
      .map((entry) => games.find((g) => g.id === entry.gameId && Boolean(g.playUrl)))
      .filter((g): g is Game => Boolean(g))
      .slice(0, 3);
  }, [game, recentlyPlayed, games]);

  const gameOrient = game ? preferredOrientation(game) : 'any';
  const showOrientBanner = Boolean(
    game &&
      game.playUrl &&
      deviceClass === 'mobile' &&
      gameOrient === 'landscape' &&
      isPortrait &&
      !orientDismissed &&
      !dockOpen &&
      !switcherOpen &&
      !helpOpen
  );

  useEffect(() => {
    if (!showOrientBanner) return;
    const timer = window.setTimeout(() => setOrientDismissed(true), 8000);
    return () => window.clearTimeout(timer);
  }, [showOrientBanner]);

  if (!game || !game.playUrl) return null;

  const horrorGame = isHorror(game);
  const clock = `${String(Math.floor(sessionSeconds / 60)).padStart(2, '0')}:${String(sessionSeconds % 60).padStart(2, '0')}`;
  const ach = getGameAchievementProgress(game.id);
  const telemetry = liveTelemetry?.gameId === game.id ? liveTelemetry : null;
  /** Game khusus HP yang dibuka di PC/tablet tetap berbentuk layar HP. */
  const phoneFrame = !isMobileDevice && game.preferredViewport !== 'desktop' && !suitsDevice(game, 'desktop');
  const orientBadge = orientationLabel(game, deviceClass, lang);
  const controlsHint = quickControlsHint(game, deviceClass, lang);
  const showPcOnMobileWarn = isMobileDevice && !suitsDevice(game, 'mobile') && !warnClosed;
  const effectiveDockSide: 'left' | 'right' = night ? 'left' : dockSide;

  const handleShare = async () => {
    const mode = await shareGameChallenge({
      title: game.title,
      slug: game.slug,
      playtimeMinutes: Math.max(1, Math.floor(sessionSeconds / 60)),
    });
    showToast(
      mode === 'shared'
        ? t('Berhasil dibagikan', 'Shared successfully')
        : t(`Tautan ${game.title} sudah disalin`, `Link to ${game.title} copied`)
    );
  };

  const handleQuickReact = async (kind: 'like' | 'scare') => {
    const undo = Boolean(userReact[kind]);
    setUserReact((prev) => ({ ...prev, [kind]: !undo }));
    playSoftPop(!undo);
    writeUserReaction(game.id, kind, !undo);
    await toggleGameReaction(game.id, kind, undo);
    refreshReactions();
    showToast(
      undo
        ? kind === 'scare'
          ? horrorGame
            ? t('Tanda seram dibatalkan.', 'Scary rating removed.')
            : t('Tanda seru dibatalkan.', 'Awesome rating removed.')
          : t('Tanda suka dibatalkan.', 'Like removed.')
        : kind === 'scare'
          ? horrorGame
            ? t('Ditandai seram!', 'Marked as scary!')
            : t('Ditandai seru!', 'Marked as awesome!')
          : t('Terima kasih rekomendasinya!', 'Thanks for the like!')
    );
  };

  const handleToggleUiSfx = () => {
    const next = !uiSfx;
    setUiSoundEnabled(next);
    setUiSfx(next);
    if (next) playSoftPop(true);
    showToast(
      next
        ? t('Efek suara UI dinyalakan.', 'UI sound effects enabled.')
        : t('Efek suara UI dimatikan.', 'UI sound effects muted.')
    );
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportSending || reportMsg.trim().length < 4) return;
    setReportSending(true);
    const res = await submitBugReport({
      gameId: game.id,
      message: reportMsg.trim(),
      device: deviceClass === 'desktop' ? 'desktop' : 'mobile',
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

  const cycleGamma = () => setGamma((g) => (g === 1 ? 1.18 : g === 1.18 ? 1.35 : 1));
  const inMarathon = Boolean(activeMarathon && activeMarathon.gameIds[activeMarathon.index] === game.id);
  const marathonHasNext = Boolean(activeMarathon && activeMarathon.index + 1 < activeMarathon.gameIds.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-night-covered={night && menuOpen ? 'true' : undefined}
      aria-label={t(`Main ${game.title}`, `Play ${game.title}`)}
      className="fixed inset-0 z-50 flex h-[100dvh] w-full max-w-[100vw] flex-col overflow-hidden bg-kayu overscroll-none touch-none select-none"
    >
      {!hideTopBar && (
        <header className="tanpa-gulir flex w-full max-w-full min-w-0 items-center justify-between gap-2 overflow-x-auto border-b border-garis/40 px-2.5 py-2 sm:px-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={closeWebGame}
              className={`${BAR_BUTTON} shrink-0 bg-cabe text-white hover:bg-[#dd5a43]`}
            >
              <X className="h-4 w-4" />
              <span className="hidden min-[400px]:inline">{t('Keluar', 'Exit')}</span>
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
                type="button"
                onClick={nextMarathonGame}
                title={
                  marathonHasNext
                    ? t('Lanjut game maraton berikutnya', 'Next marathon game')
                    : t('Selesaikan maraton', 'Finish marathon')
                }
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
              type="button"
              onClick={() => (switcherOpen ? setSwitcherOpen(false) : openSwitcher())}
              aria-expanded={switcherOpen}
              aria-label={t('Ganti game cepat', 'Quick switch game')}
              title={t('Ganti game cepat (Alt+G)', 'Quick switch game (Alt+G)')}
              className={`${BAR_BUTTON} ${switcherOpen ? 'btn-main' : 'btn-2'}`}
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">{t('Ganti game', 'Switch')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMuted((v) => !v)}
              aria-pressed={muted}
              title={
                muted
                  ? t('Nyalakan suara (Alt+M)', 'Unmute audio (Alt+M)')
                  : t('Bisukan suara (Alt+M)', 'Mute audio (Alt+M)')
              }
              aria-label={muted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}
              className={`${BAR_BUTTON} ${muted ? 'bg-cabe text-white hover:bg-[#dd5a43]' : 'btn-2'}`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="hidden xl:inline">{muted ? t('Dibisukan', 'Muted') : t('Suara', 'Sound')}</span>
            </button>
            <button
              type="button"
              onClick={() => (helpOpen ? setHelpOpen(false) : openHelp())}
              aria-expanded={helpOpen}
              aria-label={t('Bantuan', 'Help')}
              title={t('Bantuan (Alt+H)', 'Help (Alt+H)')}
              className={`${BAR_BUTTON} ${helpOpen ? 'btn-main' : 'btn-2'}`}
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden lg:inline">{t('Bantuan', 'Help')}</span>
            </button>
            <button
              type="button"
              onClick={handleSnapshot}
              disabled={snapBusy}
              title={t('Jepret momen layar (Alt+S)', 'Capture gameplay moment (Alt+S)')}
              aria-label={t('Jepret momen layar', 'Capture gameplay moment')}
              className={`${BAR_BUTTON} btn-2 disabled:opacity-50`}
            >
              <Camera className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={cycleGamma}
              title={t('Terangkan layar', 'Brighten screen')}
              aria-label={t(
                `Kecerahan ${Math.round(gamma * 100)} persen`,
                `Brightness ${Math.round(gamma * 100)} percent`
              )}
              className={`${BAR_BUTTON} tabular-nums ${gamma > 1 ? 'btn-main' : 'btn-2'}`}
            >
              <Sun className="h-4 w-4" />
              <span className="hidden lg:inline">{Math.round(gamma * 100)}%</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFps((v) => !v)}
              aria-pressed={showFps}
              title={
                showFps
                  ? t('Sembunyikan HUD FPS (Alt+P)', 'Hide FPS HUD (Alt+P)')
                  : t('Tampilkan HUD FPS (Alt+P)', 'Show FPS HUD (Alt+P)')
              }
              aria-label={
                showFps
                  ? t('Sembunyikan HUD FPS', 'Hide FPS HUD')
                  : t('Tampilkan HUD FPS', 'Show FPS HUD')
              }
              className={`${BAR_BUTTON} ${showFps ? 'btn-main' : 'btn-2'}`}
            >
              <Activity className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title={t('Muat ulang', 'Reload game')}
              aria-label={t('Muat ulang', 'Reload game')}
              className={`${BAR_BUTTON} btn-2`}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setImmersive(true)}
              title={t('Sembunyikan bar atas', 'Hide top bar')}
              aria-label={t('Sembunyikan bar atas', 'Hide top bar')}
              className={`${BAR_BUTTON} btn-2`}
            >
              <ChevronUp className="h-4 w-4" />
              <span className="hidden xl:inline">{t('Sembunyikan bar', 'Hide bar')}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleFullscreen()}
              title={isFullscreen ? t('Keluar layar penuh (Alt+F)', 'Exit fullscreen (Alt+F)') : t('Layar penuh (Alt+F)', 'Fullscreen (Alt+F)')}
              aria-label={isFullscreen ? t('Keluar layar penuh', 'Exit fullscreen') : t('Layar penuh', 'Fullscreen')}
              className={`${BAR_BUTTON} btn-2`}
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              <span className="hidden xl:inline">{t('Layar penuh', 'Fullscreen')}</span>
            </button>
          </div>
        </header>
      )}

      {showPcOnMobileWarn && (
        <div
          className={`flex w-full max-w-full min-w-0 items-center justify-between gap-3 border-b border-garis/40 bg-panel2 px-3 py-2 text-[13px] text-krem ${
            hideTopBar ? 'pt-[max(0.5rem,env(safe-area-inset-top))]' : ''
          }`}
        >
          <span>
            {t(
              `${game.title} dibuat untuk PC, dengan mouse dan keyboard. Kamu tetap bisa mencobanya di sini.`,
              `${game.title} is built for PC with mouse and keyboard. You can still try it here.`
            )}
          </span>
          <button
            type="button"
            onClick={() => setWarnClosed(true)}
            className="shrink-0 rounded-full px-2.5 py-1 font-bold text-lampu hover:bg-kayu/50"
          >
            {t('Oke', 'Got it')}
          </button>
        </div>
      )}

      <div ref={stageRef} data-night-dock={night && showFloatingDock ? 'reserved' : undefined} className="relative flex min-h-0 min-w-0 w-full flex-1 items-center justify-center overflow-hidden bg-black">
        {/* Floating Dock Pill tunggal (kiri/kanan atas, bisa dipindah sudutnya) untuk HP & mode layar lega Tablet */}
        {showFloatingDock && (
          <button
            type="button"
            onPointerDown={wakeDockPill}
            onMouseEnter={wakeDockPill}
            onFocus={wakeDockPill}
            onClick={() => {
              wakeDockPill();
              openDock();
            }}
            aria-expanded={dockOpen}
            aria-haspopup="dialog"
            aria-label={t('Buka menu cepat WarungIndie', 'Open WarungIndie quick menu')}
            className={`absolute z-30 inline-flex h-8 min-h-8! items-center gap-1 rounded-full border border-garis/45 bg-kayu/75 px-2.5 text-[12px] font-bold text-krem shadow-lg backdrop-blur-md transition duration-300 hover:border-lampu/60 hover:bg-kayu/95 active:scale-95 motion-reduce:transition-none ${
              effectiveDockSide === 'right' ? 'right-2.5' : 'left-2.5'
            } ${
              pillDimmed ? 'opacity-35 hover:opacity-100 focus-visible:opacity-100' : 'opacity-95'
            } ${
              showPcOnMobileWarn ? 'top-2' : 'top-[max(0.5rem,env(safe-area-inset-top))]'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-lampu" aria-hidden="true" />
            <span>Warung</span>
            {muted && <VolumeX className="h-3 w-3 text-cabe" aria-hidden="true" />}
            <ChevronDown className="h-3 w-3 text-redup" aria-hidden="true" />
          </button>
        )}

        {/* Optional Live FPS / Performance HUD Pill (sudut berlawanan dari dock pill, non-blocking) */}
        {showFps && (
          <div
            aria-label={t(`Performa ${fps} FPS`, `Performance ${fps} FPS`)}
            className={`wi-pop-in pointer-events-none absolute z-30 inline-flex h-8 items-center gap-1.5 rounded-full border border-garis/55 bg-kayu/80 px-2.5 text-[11px] font-bold tracking-wide text-krem shadow-lg backdrop-blur-md tabular-nums ${
              effectiveDockSide === 'right' ? 'left-2.5' : 'right-2.5'
            } ${
              showFloatingDock && !showPcOnMobileWarn
                ? 'top-[max(0.5rem,env(safe-area-inset-top))]'
                : 'top-2'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  fps >= 50 ? 'bg-emerald-400' : fps >= 30 ? 'bg-amber-400' : 'bg-rose-500'
                }`}
                aria-hidden="true"
              />
              <span
                className={
                  fps >= 50 ? 'text-emerald-300' : fps >= 30 ? 'text-amber-300' : 'text-rose-400'
                }
              >
                {fps} FPS
              </span>
            </span>
            <span className="text-garis" aria-hidden="true">
              ·
            </span>
            <span className="text-teks">{clock}</span>
            <span className="text-garis" aria-hidden="true">
              ·
            </span>
            <span className="text-redup">{deviceClass.toUpperCase()}</span>
          </div>
        )}

        {/* Loading Overlay ala Poki: thumbnail + spinner + kontrol instan + badge orientasi */}
        {!iframeLoaded && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-malam px-6 text-center">
            <div className="relative w-full max-w-[272px] overflow-hidden rounded-2xl border border-garis/60 shadow-2xl">
              <img
                src={thumb(game.coverImage)}
                alt=""
                className="aspect-video w-full object-cover opacity-90"
              />
              <span className="absolute right-2 top-2 rounded-full border border-garis/60 bg-kayu/85 px-2.5 py-1 text-[11px] font-bold tracking-wide text-lampu backdrop-blur-sm">
                {orientBadge}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-krem">
              <Loader2 className="h-5 w-5 animate-spin text-lampu" />
              <span className="font-papan text-[22px] tracking-wide">
                {t(`Memuat ${game.title}…`, `Loading ${game.title}…`)}
              </span>
            </div>
            <div className="flex max-w-md flex-col items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-lampu/35 bg-panel/95 px-4 py-2.5 text-[13px] font-semibold leading-snug text-krem shadow-md sm:text-[14px]">
                <Gamepad2 className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                <span>{controlsHint}</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-redup">
                <span>{orientBadge}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{game.estimatedDuration}</span>
              </span>
            </div>
          </div>
        )}

        {swReady && (
          <iframe
            ref={iframeRef}
            data-night-game={night ? game.id : undefined}
            key={`${game.id}-${reloadKey}`}
            src={toIframeUrl(game.playUrl)}
            title={t(`Main ${game.title} di WarungIndie`, `Play ${game.title} on WarungIndie`)}
            onLoad={() => {
              setIframeLoaded(true);
              postBridgeSettings();
              iframeRef.current?.focus();
            }}
            className={`h-full min-w-0 max-w-full border-0 bg-black ${phoneFrame ? 'w-full max-w-[430px]' : 'w-full'}`}
            allow="autoplay; fullscreen; microphone; screen-wake-lock"
          />
        )}

        {/* Smart Orientation Helper Pill (1 baris ramping di sudut atas agar tidak menutupi tombol kontrol bawah game) */}
        {showOrientBanner && (
          <div
            role="status"
            className={`wi-pop-in absolute z-30 inline-flex items-center gap-1 rounded-full border border-lampu/45 bg-kayu/90 py-1 pr-1 pl-2.5 shadow-xl backdrop-blur-md ${
              effectiveDockSide === 'right' ? 'left-2.5' : 'right-2.5'
            } ${showPcOnMobileWarn ? 'top-2' : 'top-[max(0.5rem,env(safe-area-inset-top))]'}`}
          >
            <button
              type="button"
              onClick={() => void handleLandscapeHelper()}
              className="inline-flex h-6 min-h-6! min-w-0! items-center gap-1.5 rounded-full px-1 text-[11.5px] font-bold whitespace-nowrap text-lampu transition hover:text-krem"
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('Miringkan', 'Rotate')}</span>
            </button>
            <button
              type="button"
              onClick={() => setOrientDismissed(true)}
              aria-label={t('Tetap tegak', 'Keep portrait')}
              title={t('Tetap tegak', 'Keep portrait')}
              className="flex h-6 w-6 min-h-6! min-w-6! items-center justify-center rounded-full bg-panel2/80 text-redup transition hover:bg-garis hover:text-krem"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Bottom Action Sheet ramah ibu jari (dibuka dari Floating Dock Pill) */}
        {dockOpen && (
          <div
            onClick={() => setDockOpen(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]"
          >
            <div
              ref={dockRef}
              role="dialog"
              aria-modal="true"
              aria-label={t('Menu cepat permainan', 'Quick game menu')}
              onClick={(e) => e.stopPropagation()}
              className="wi-pop-in fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] mx-auto max-h-[85dvh] max-w-md overflow-y-auto rounded-3xl border border-garis/70 bg-panel p-4 shadow-2xl touch-pan-y overscroll-contain [@media(max-height:500px)]:bottom-2 [@media(max-height:500px)]:max-h-[94dvh] [@media(max-height:500px)]:max-w-xl [@media(max-height:500px)]:rounded-2xl [@media(max-height:500px)]:p-3"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-garis/80 [@media(max-height:500px)]:hidden" aria-hidden="true" />

              <div className="mb-3 flex items-center justify-between gap-2 [@media(max-height:500px)]:mb-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={thumb(game.coverImage)}
                    alt=""
                    className="h-10 w-14 shrink-0 rounded-xl bg-kayu object-cover [@media(max-height:500px)]:h-9 [@media(max-height:500px)]:w-12"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-krem [@media(max-height:500px)]:text-[14px]">{game.title}</p>
                    <p className="flex items-center gap-1.5 text-[12px] text-redup tabular-nums">
                      <span>{clock}</span>
                      <span aria-hidden="true">·</span>
                      <span>{orientBadge}</span>
                    </p>
                  </div>
                </div>
                <div className="ml-auto flex shrink-0 items-center gap-1.5">
                  {!night && (
                    <button
                      type="button"
                      onClick={() => {
                        toggleDockSide();
                        showToast(
                          dockSide === 'left'
                            ? t('Tombol Warung dipindah ke kanan atas.', 'Warung pill moved to top-right.')
                            : t('Tombol Warung dipindah ke kiri atas.', 'Warung pill moved to top-left.')
                        );
                      }}
                      title={
                        dockSide === 'left'
                          ? t('Pindah tombol Warung ke kanan atas', 'Move Warung pill to top-right')
                          : t('Pindah tombol Warung ke kiri atas', 'Move Warung pill to top-left')
                      }
                      aria-label={t('Pindah posisi tombol Warung', 'Move Warung pill corner')}
                      className="btn-2 inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9!"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5 text-lampu" aria-hidden="true" />
                      <span className="hidden min-[380px]:inline">
                        {dockSide === 'left' ? t('Kanan', 'Right') : t('Kiri', 'Left')}
                      </span>
                    </button>
                  )}
                  {!isMobileDevice && (
                    <button
                      type="button"
                      onClick={() => {
                        setImmersive(false);
                        setDockOpen(false);
                      }}
                      className="btn-2 inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9!"
                    >
                      <PanelTop className="h-3.5 w-3.5 text-lampu" />
                      <span>{t('Tampilkan bar', 'Show bar')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={t('Tutup menu', 'Close menu')}
                    onClick={() => setDockOpen(false)}
                    className="btn-2 flex h-10 w-10 items-center justify-center rounded-full [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9! [@media(max-height:500px)]:w-9! [@media(max-height:500px)]:min-w-9!"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {inMarathon && (
                <button
                  type="button"
                  onClick={() => {
                    setDockOpen(false);
                    nextMarathonGame();
                  }}
                  className={`${SHEET_ACTION} mb-2.5 w-full border border-lampu/40 bg-panel2 text-lampu hover:bg-garis/70 [@media(max-height:500px)]:mb-1.5`}
                >
                  <SkipForward className="h-4 w-4 shrink-0" />
                  <span>
                    {marathonHasNext
                      ? `${t('Lanjut Maraton', 'Next Marathon')} (${activeMarathon!.index + 2}/${activeMarathon!.gameIds.length})`
                      : t('Selesaikan Maraton', 'Finish Marathon')}
                  </span>
                </button>
              )}

              {recentSwitchGames.length > 0 && (
                <div className="mb-2.5 rounded-2xl border border-garis/50 bg-kayu/60 px-3 py-2 [@media(max-height:500px)]:hidden">
                  <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-redup">
                    {t('Terakhir dimainkan:', 'Recently played:')}
                  </p>
                  <div className="tanpa-gulir flex items-center gap-1.5 overflow-x-auto">
                    {recentSwitchGames.map((rg) => (
                      <button
                        key={rg.id}
                        type="button"
                        onMouseEnter={() => prefetchGameUrl(rg.playUrl)}
                        onFocus={() => prefetchGameUrl(rg.playUrl)}
                        onClick={() => {
                          setDockOpen(false);
                          switchWebGame(rg.id);
                        }}
                        className="inline-flex min-h-10 max-w-[168px] shrink-0 items-center gap-1.5 rounded-full border border-garis/60 bg-panel2/90 py-1 pr-3 pl-1.5 text-[12px] font-semibold text-krem transition hover:border-lampu/60 hover:text-lampu active:scale-95"
                      >
                        <img
                          src={thumb(rg.coverImage)}
                          alt=""
                          decoding="async"
                          className="h-6 w-6 shrink-0 rounded-full bg-kayu object-cover"
                        />
                        <span className="truncate">{rg.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 [@media(max-height:500px)]:grid-cols-3 [@media(max-height:500px)]:gap-1.5">
                <button
                  type="button"
                  onClick={() => setMuted((v) => !v)}
                  aria-pressed={muted}
                  className={`${SHEET_ACTION} ${
                    muted ? 'bg-cabe text-white hover:bg-[#dd5a43]' : 'btn-2'
                  }`}
                >
                  {muted ? <VolumeX className="h-4 w-4 shrink-0" /> : <Volume2 className="h-4 w-4 shrink-0 text-lampu" />}
                  <span>{muted ? t('Dibisukan', 'Muted') : t('Suara', 'Sound')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDockOpen(false);
                    void handleFullscreen();
                  }}
                  className={`${SHEET_ACTION} ${
                    isFullscreen ? 'border border-lampu/50 bg-panel2 text-lampu' : 'btn-2'
                  }`}
                >
                  {isFullscreen ? (
                    <Minimize className="h-4 w-4 shrink-0" />
                  ) : (
                    <Maximize className="h-4 w-4 shrink-0 text-lampu" />
                  )}
                  <span>{isFullscreen ? t('Keluar Penuh', 'Exit Full') : t('Layar Penuh', 'Fullscreen')}</span>
                </button>

                <button
                  type="button"
                  onClick={cycleGamma}
                  className={`${SHEET_ACTION} tabular-nums ${
                    gamma > 1 ? 'border border-lampu/50 bg-panel2 text-lampu' : 'btn-2'
                  }`}
                >
                  <Sun className="h-4 w-4 shrink-0 text-lampu" />
                  <span>
                    {t('Terangkan', 'Bright')} {Math.round(gamma * 100)}%
                  </span>
                </button>

                <button
                  type="button"
                  disabled={snapBusy}
                  onClick={() => {
                    setDockOpen(false);
                    window.setTimeout(handleSnapshot, 120);
                  }}
                  className={`${SHEET_ACTION} btn-2 disabled:opacity-50`}
                >
                  <Camera className="h-4 w-4 shrink-0 text-lampu" />
                  <span>{t('Jepret Momen', 'Snapshot')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReloadKey((k) => k + 1);
                    setDockOpen(false);
                  }}
                  className={`${SHEET_ACTION} btn-2`}
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>{t('Muat Ulang', 'Reload')}</span>
                </button>

                <button
                  type="button"
                  onClick={openHelp}
                  className={`${SHEET_ACTION} btn-2`}
                >
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t('Info & Bug', 'Help & Bug')}</span>
                </button>
              </div>

              <div className="mt-2.5 flex flex-col gap-2 [@media(max-height:500px)]:mt-2 [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-2 [@media(max-height:500px)]:gap-1.5">
                <button
                  type="button"
                  onClick={openSwitcher}
                  className={`${SHEET_ACTION} btn-main w-full text-[15px] font-bold`}
                >
                  <LayoutGrid className="h-5 w-5 shrink-0 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
                  <span>{t('Ganti Game Cepat', 'Quick Switch Game')}</span>
                </button>
                <button
                  type="button"
                  onClick={closeWebGame}
                  className={`${SHEET_ACTION} w-full bg-cabe text-[15px] font-bold text-white hover:bg-[#dd5a43]`}
                >
                  <X className="h-5 w-5 shrink-0 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
                  <span>{t('Keluar Game', 'Exit Game')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Drawer "Ganti Game Cepat" 1-ketuk untuk semua perangkat */}
        {switcherOpen && (
          <div
            onClick={() => setSwitcherOpen(false)}
            className="absolute inset-0 z-50 flex justify-end overflow-hidden bg-black/70 backdrop-blur-[2px]"
          >
            <div
              ref={switcherRef}
              role="dialog"
              aria-modal="true"
              aria-label={t('Ganti Game Cepat', 'Quick Switch Game')}
              onClick={(e) => e.stopPropagation()}
              className="wi-pop-in flex h-full w-full max-w-md flex-col border-l border-garis/60 bg-panel shadow-2xl touch-pan-y overscroll-contain"
            >
              <div
                className={`flex items-center justify-between gap-3 border-b border-garis/50 px-5 py-4 ${
                  hideTopBar ? 'pt-[max(1rem,env(safe-area-inset-top))]' : ''
                }`}
              >
                <div>
                  <h3 className="font-papan text-[22px] tracking-wide text-krem">
                    {t('Ganti Game Cepat', 'Quick Switch Game')}
                  </h3>
                  <p className="text-[13px] text-redup">
                    {t('Pindah game 1 ketuk tanpa keluar layar', 'Switch games in 1 tap without leaving')}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={t('Tutup ganti game', 'Close game switcher')}
                  onClick={() => setSwitcherOpen(false)}
                  className="btn-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5 touch-pan-y overscroll-contain">
                {suggestedGames.map((sg) => {
                  const unplayed = (library[sg.id]?.playtimeSeconds ?? 0) < 60;
                  return (
                    <button
                      key={sg.id}
                      type="button"
                      onMouseEnter={() => prefetchGameUrl(sg.playUrl)}
                      onFocus={() => prefetchGameUrl(sg.playUrl)}
                      onClick={() => {
                        setSwitcherOpen(false);
                        switchWebGame(sg.id);
                      }}
                      className="group flex min-h-[76px] w-full items-center gap-3 rounded-2xl border border-garis/60 bg-panel2/80 p-2.5 text-left transition hover:border-lampu/70 hover:bg-panel2 active:scale-[0.99]"
                    >
                      <img
                        src={thumb(sg.coverImage)}
                        alt=""
                        decoding="async"
                        className="h-16 w-24 shrink-0 rounded-xl bg-kayu object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[15px] font-bold text-krem group-hover:text-lampu">
                            {sg.title}
                          </span>
                          {unplayed && (
                            <span className="shrink-0 rounded-full bg-lampu/15 px-1.5 py-0.5 text-[10px] font-bold text-lampu">
                              {t('Baru', 'New')}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[12px] text-redup">
                          <span className="rounded-md bg-kayu/85 px-2 py-0.5 font-semibold text-teks">
                            {orientationLabel(sg, deviceClass, lang)}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {sg.estimatedDuration}
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-redup transition group-hover:translate-x-0.5 group-hover:text-lampu"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-garis/50 bg-kayu/80 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false);
                    launchRandomWebGame(true);
                  }}
                  className="btn-main inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-4 text-[15px] font-bold"
                >
                  <Dices className="h-5 w-5 shrink-0" />
                  <span>{t('Pilihkan Game Acak', 'Pick a Random Game')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Drawer Bantuan, Kontrol, Pencapaian & Lapor Bug */}
        {helpOpen && (
          <div
            onClick={() => setHelpOpen(false)}
            className="absolute inset-0 z-50 flex justify-end overflow-hidden bg-black/70 backdrop-blur-[2px]"
          >
            <div
              ref={helpDrawerRef}
              role="dialog"
              aria-modal="true"
              aria-label={t('Bantuan permainan', 'Game help')}
              onClick={(e) => e.stopPropagation()}
              className={`wi-pop-in h-full w-full max-w-md space-y-7 overflow-y-auto border-l border-garis/60 bg-panel p-5 touch-pan-y overscroll-contain ${
                hideTopBar ? 'pt-[max(1.25rem,env(safe-area-inset-top))]' : ''
              }`}
            >
              <section>
                <div className="flex items-center justify-between">
                  <h3 className="font-papan text-[22px] text-krem">{t('Cara main', 'How to play')}</h3>
                  <button
                    type="button"
                    aria-label={t('Tutup bantuan', 'Close help')}
                    onClick={() => setHelpOpen(false)}
                    className="btn-2 flex h-10 w-10 items-center justify-center rounded-full"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {night && <p className="mt-2 text-[14px] leading-relaxed text-lampu">{controlsHint}</p>}
                <ControlsList game={game} touch={deviceClass !== 'desktop'} className="mt-3" />
                {deviceClass === 'desktop' && (
                  <p className="mt-3 rounded-lg bg-kayu/60 px-3 py-2 text-[12px] text-redup">
                    {t(
                      'Pintasan cepat WarungIndie: Alt+G ganti game · Alt+M bisukan · Alt+F layar penuh · Alt+S jepret · Alt+P FPS · Alt+H bantuan · Esc keluar',
                      'Quick shortcuts: Alt+G switch · Alt+M mute · Alt+F fullscreen · Alt+S snapshot · Alt+P FPS · Alt+H help · Esc exit'
                    )}
                  </p>
                )}
              </section>
              <section>
                <h3 className="font-papan text-[22px] text-krem">{t('Yang perlu diingat', 'Good to know')}</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-snug text-teks marker:text-lampu">
                  {game.rulesOrFeatures.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="mb-3 font-papan text-[22px] text-krem">
                  {t('Pencapaian', 'Achievements')} ({ach.unlocked}/{ach.total})
                </h3>
                <AchievementList game={game} />
              </section>
              <div className="space-y-2.5 pb-[env(safe-area-inset-bottom)]">
                {/* 1-Tap Quick React mid-session */}
                <div className="rounded-2xl border border-garis/55 bg-kayu/65 p-3">
                  <p className="mb-2 text-[12px] font-semibold tracking-wide text-redup">
                    {t('Beri reaksi cepat', 'Quick reaction')}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleQuickReact('like')}
                      aria-pressed={Boolean(userReact.like)}
                      className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition active:scale-[0.98] sm:text-[14px] ${
                        userReact.like ? 'bg-lampu text-[#1c1305] shadow-md' : 'btn-2 text-krem'
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4 shrink-0" />
                      <span>{t('Suka', 'Like')}</span>
                      {(liveReactions[game.id]?.likes ?? 0) > 0 && (
                        <span
                          className={`text-[11px] tabular-nums ${
                            userReact.like ? 'text-[#1c1305]/80' : 'text-redup'
                          }`}
                        >
                          {liveReactions[game.id].likes}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleQuickReact('scare')}
                      aria-pressed={Boolean(userReact.scare)}
                      className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition active:scale-[0.98] sm:text-[14px] ${
                        userReact.scare ? 'bg-cabe text-white shadow-md' : 'btn-2 text-krem'
                      }`}
                    >
                      {horrorGame ? (
                        <Ghost className="h-4 w-4 shrink-0" />
                      ) : (
                        <Flame className="h-4 w-4 shrink-0" />
                      )}
                      <span>{horrorGame ? t('Seram!', 'Scary!') : t('Seru!', 'Awesome!')}</span>
                      {(liveReactions[game.id]?.scares ?? 0) > 0 && (
                        <span
                          className={`text-[11px] tabular-nums ${
                            userReact.scare ? 'text-white/85' : 'text-redup'
                          }`}
                        >
                          {liveReactions[game.id].scares}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Preferensi Pro Player: HUD FPS + Efek Suara UI */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowFps((v) => !v)}
                    aria-pressed={showFps}
                    className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition sm:text-[14px] ${
                      showFps ? 'border border-lampu/55 bg-panel2 text-lampu' : 'btn-2'
                    }`}
                  >
                    <Activity className="h-4 w-4 shrink-0" />
                    <span>{showFps ? t('FPS Aktif', 'FPS On') : t('HUD FPS', 'FPS HUD')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleUiSfx}
                    aria-pressed={uiSfx}
                    className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition sm:text-[14px] ${
                      uiSfx ? 'border border-lampu/40 bg-panel2 text-krem' : 'btn-2 text-redup'
                    }`}
                  >
                    {uiSfx ? (
                      <Bell className="h-4 w-4 shrink-0 text-lampu" />
                    ) : (
                      <BellOff className="h-4 w-4 shrink-0" />
                    )}
                    <span>{uiSfx ? t('Efek UI On', 'UI SFX On') : t('Efek UI Off', 'UI SFX Off')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        playStereoAudioCheck()
                          ? t('Bunyi kiri, kanan, lalu tengah', 'Audio check: left, right, then center')
                          : t('Suara belum aktif, ketuk layar dulu', 'Audio not active yet, tap the screen first')
                      )
                    }
                    className="btn-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap sm:text-[14px]"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" />
                    {t('Tes audio', 'Audio test')}
                  </button>
                  <button
                    type="button"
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
                    window.setTimeout(handleSnapshot, 120);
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
                        placeholder={t(
                          'Contoh: layar macet, tombol kepotong di HP, suara hilang…',
                          'e.g. blank screen, stuck controls, audio muted…'
                        )}
                        className="w-full select-text rounded-lg border border-garis bg-panel px-3 py-2 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[13px]"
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
