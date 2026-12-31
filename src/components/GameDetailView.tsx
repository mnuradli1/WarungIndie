import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { nightGame, useNightAwardMargin, useNightFrame } from '../lib/useNightFrame';
import { AchievementMark } from './AchievementMark';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Coffee,
  Copy,
  ExternalLink,
  Flame,
  Gamepad2,
  Ghost,
  Heart,
  Image as ImageIcon,
  Loader2,
  Maximize,
  MessageCircle,
  Minimize,
  Monitor,
  Pin,
  Play,
  RectangleHorizontal,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sun,
  Swords,
  Tag,
  ThumbsUp,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { gameSummary, genreLabel } from '../data/gamesEn';
import { trackEvent } from '../lib/analytics';
import { CURATED_COLLECTIONS, getCollectionGames } from '../lib/collections';
import { checkGameCompatibility, computeReviewSentiment } from '../lib/compatibility';
import { urlForPage } from '../lib/route';
import {
  fetchGameLeaderboard,
  fetchGameReactions,
  fetchGameReviews,
  readUserReactions,
  shareGameChallenge,
  submitGameScore,
  toggleGameReaction,
  writeUserReaction,
  type GameReactionCounts,
  type LeaderboardEntry,
} from '../lib/communityApi';
import { activeStreakCount } from '../lib/dailyChallenge';
import { orientationLabel, prefetchGameUrl, quickControlsHint } from '../lib/device';
import { getSeriesId, getSeriesLabel } from '../lib/playerRank';
import { shareKartuNyali } from '../lib/shareCard';
import { useGameSnapshot } from '../lib/useGameSnapshot';
import { studioSlug } from '../lib/studios';
import { formatPlaytime, suggestGames } from '../lib/suggest';
import { ensureCleanGameServiceWorkers, toIframeUrl } from '../lib/swCleanup';
import { thumb, webpImg } from '../lib/thumb';
import { suitsDevice, type Game, type GameReview } from '../types/game';
import { AchievementList } from './AchievementList';
import { CommentsSection } from './CommentsSection';
import { ControlsList } from './ControlsList';
import { GameCard } from './GameCard';
import { GameLink } from './GameLink';

const isHorror = (g: Pick<Game, 'genres' | 'scareLevel'>) =>
  g.genres.some((x) => /horor|horror/i.test(x)) || g.scareLevel >= 3;

const H2 = 'font-papan text-[24px] leading-tight text-krem md:text-[28px]';
const INLINE_BAR_BTN =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold transition sm:h-11 sm:min-w-11';

function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

function getFullscreenEl(): Element | null {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ??
    (document as unknown as { webkitFullscreenElement?: Element | null }).webkitFullscreenElement ??
    null
  );
}

function exitDocFullscreen(): void {
  if (typeof document === 'undefined') return;
  const doc = document as unknown as {
    exitFullscreen?: () => Promise<void>;
    webkitExitFullscreen?: () => Promise<void> | void;
  };
  if (typeof doc.exitFullscreen === 'function') {
    doc.exitFullscreen().catch(() => {});
  } else if (typeof doc.webkitExitFullscreen === 'function') {
    try {
      doc.webkitExitFullscreen();
    } catch {
      // ignore
    }
  }
}

export const GameDetailView: React.FC = () => {
  const {
    games,
    selectedGameSlug,
    navigateStore,
    navigateCollection,
    navigateStudio,
    launchWebGame,
    activePlayerGameId,
    incrementPlaytime,
    liveTelemetry,
    toggleWishlist,
    wishlist,
    pinnedGames,
    togglePinnedGame,
    searchCatalogTag,
    achievementToast,
    showToast,
    getGameAchievementProgress,
    library,
    liveGameStats,
    streak,
    refreshReactions,
    deviceClass,
    isMobileDevice,
    user,
    lang,
    t,
  } = useStore();

  const game = useMemo(
    () => games.find((g) => g.slug === selectedGameSlug) ?? games[0],
    [games, selectedGameSlug]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  /** null = gagal dimuat, undefined = sedang dimuat */
  const [comments, setComments] = useState<GameReview[] | null | undefined>();
  const [commentsTry, setCommentsTry] = useState(0);
  const [reactions, setReactions] = useState<GameReactionCounts>({ likes: 0, scares: 0 });
  const [myReaction, setMyReaction] = useState<{ like?: boolean; scare?: boolean }>({});
  const [reactBusy, setReactBusy] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [scoreName, setScoreName] = useState(() => {
    if (user?.displayName) return user.displayName;
    try {
      return localStorage.getItem('wi_nama_komentar') ?? '';
    } catch {
      return '';
    }
  });
  const [scoreBusy, setScoreBusy] = useState(false);
  const [inlinePlaying, setInlinePlaying] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [inlineSwReady, setInlineSwReady] = useState(false);
  const [inlineLoaded, setInlineLoaded] = useState(false);
  const [inlineSessionSeconds, setInlineSessionSeconds] = useState(0);
  const [inlineReloadKey, setInlineReloadKey] = useState(0);
  const [inlineGamma, setInlineGamma] = useState(1);
  const [inlineMuted, setInlineMuted] = useState(false);
  const [inlineControlsOpen, setInlineControlsOpen] = useState(false);
  const [isStageFullscreen, setIsStageFullscreen] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const inlineStageRef = useRef<HTMLDivElement>(null);
  const inlineIframeRef = useRef<HTMLIFrameElement>(null);
  const playTrigger = useRef<HTMLButtonElement>(null);
  const night = nightGame(game?.playUrl);
  useNightAwardMargin(inlineStageRef, night && inlinePlaying && !isStageFullscreen && Boolean(achievementToast));
  const heldByPage = useNightFrame(inlineIframeRef, night && inlinePlaying && inlineLoaded && inlineSwReady, inlineControlsOpen);
  const controlsPopoverRef = useRef<HTMLDivElement>(null);
  const nightGuide = useRef<HTMLDialogElement>(null);
  const [snapBusy, handleInlineSnapshot] = useGameSnapshot(inlineIframeRef, inlinePlaying ? game : undefined, inlineReloadKey, showToast, t);
  const incrementPlaytimeRef = useRef(incrementPlaytime);
  incrementPlaytimeRef.current = incrementPlaytime;
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  useEffect(() => {
    if (user?.displayName && !scoreName) setScoreName(user.displayName);
  }, [user?.displayName, scoreName]);

  const challengeBanner = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const p = new URLSearchParams(window.location.search);
    const challenger = p.get('tantang')?.trim().slice(0, 30);
    const mins = Math.max(0, Math.min(240, Number(p.get('menit')) || 0));
    if (!challenger && !mins) return null;
    return { challenger: challenger || (lang === 'en' ? 'Your friend' : 'Temanmu'), mins };
  }, [game?.id, lang]);

  const pvpInviteCode = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const p = new URLSearchParams(window.location.search);
    const raw = (p.get('room') || p.get('join') || '').trim();
    return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
  }, [game?.id]);

  // Prefetch HTML game sejak halaman detail dibuka agar mulai main terasa instan.
  useEffect(() => {
    if (game?.playUrl) prefetchGameUrl(game.playUrl);
  }, [game?.playUrl]);

  useEffect(() => {
    setSlideIdx(0);
    setZoomed(false);
    setInlinePlaying(Boolean(pvpInviteCode && !isMobileDevice && game?.playUrl));
    setTheaterMode(false);
    setInlineSwReady(false);
    setInlineLoaded(false);
    setInlineSessionSeconds(0);
    setInlineReloadKey(0);
    setInlineGamma(1);
    setInlineMuted(false);
    setInlineControlsOpen(false);
    if (getFullscreenEl() && inlineStageRef.current === getFullscreenEl()) {
      exitDocFullscreen();
    }
    if (!game?.id) return;
    let active = true;
    setMyReaction(readUserReactions()[game.id] ?? {});
    fetchGameReactions(game.id).then((counts) => {
      if (active) setReactions(counts);
    });
    fetchGameLeaderboard(game.id).then((list) => {
      if (active) setScores(list);
    });
    return () => {
      active = false;
    };
  }, [game?.id]);

  // Tutup panggung inline bila pemutar layar penuh dibuka dari tempat lain.
  useEffect(() => {
    if (activePlayerGameId) {
      if (getFullscreenEl() && inlineStageRef.current === getFullscreenEl()) {
        exitDocFullscreen();
      }
      setInlinePlaying(false);
      setInlineControlsOpen(false);
    }
  }, [activePlayerGameId]);

  useEffect(() => {
    if (!game?.id) return;
    let active = true;
    setComments(undefined);
    fetchGameReviews(game.id).then((list) => {
      if (active) setComments(list);
    });
    return () => {
      active = false;
    };
  }, [game?.id, commentsTry]);

  useEffect(() => {
    if (!zoomed) return;
    const totalSlides = Math.max(1, game?.screenshots.length || 1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
      else if (e.key === 'ArrowLeft' && totalSlides > 1) setSlideIdx((i) => (i - 1 + totalSlides) % totalSlides);
      else if (e.key === 'ArrowRight' && totalSlides > 1) setSlideIdx((i) => (i + 1) % totalSlides);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed, game?.screenshots.length]);

  // Pastikan Service Worker lama bersih sebelum iframe inline dipasang.
  useEffect(() => {
    if (!inlinePlaying || !game?.id) {
      setInlineSwReady(false);
      return;
    }
    let cancelled = false;
    ensureCleanGameServiceWorkers().finally(() => {
      if (!cancelled) setInlineSwReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [inlinePlaying, game?.id]);

  // Safety timeout 3,5 detik bila event onLoad iframe lambat/tertahan.
  useEffect(() => {
    if (!inlinePlaying || !game?.id) return;
    setInlineLoaded(false);
    const safety = window.setTimeout(() => setInlineLoaded(true), 3500);
    return () => clearTimeout(safety);
  }, [inlinePlaying, game?.id, inlineReloadKey]);

  // Jaga layar tetap menyala saat bermain inline (terutama di Tablet).
  useEffect(() => {
    if (!inlinePlaying || !game?.id) return;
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
        if (cancelled) lock.release?.().catch(() => {});
        else sentinel = lock;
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
  }, [inlinePlaying, game?.id]);

  // Catat durasi main tiap detik & kirim analitik playtime tiap 30 detik (identik dengan WebArcadePlayer).
  useEffect(() => {
    if (!inlinePlaying || !game?.id) return;
    const gameId = game.id;
    let buffered = 0;
    const interval = window.setInterval(() => {
      if (heldByPage.current || document.hidden) return;
      setInlineSessionSeconds((s) => s + 1);
      incrementPlaytimeRef.current(gameId, 1);
      buffered += 1;
      if (buffered >= 30) {
        trackEvent('playtime', { gameId, valueNum: buffered });
        buffered = 0;
      }
    }, 1000);
    return () => {
      clearInterval(interval);
      if (buffered >= 5) trackEvent('playtime', { gameId, valueNum: buffered });
    };
  }, [inlinePlaying, game?.id]);

  const postInlineBridgeSettings = useCallback(() => {
    try {
      const win = inlineIframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage({ target: 'warungindie-bridge', type: 'WI_SET_GAMMA', value: inlineGamma }, '*');
      win.postMessage({ target: 'warungindie-bridge', type: 'WI_SET_MUTED', value: inlineMuted }, '*');
    } catch {
      // game belum siap
    }
  }, [inlineGamma, inlineMuted]);

  useEffect(() => {
    if (inlinePlaying) postInlineBridgeSettings();
  }, [inlinePlaying, postInlineBridgeSettings, inlineReloadKey, game?.id]);

  const stopInlinePlay = useCallback(() => {
    if (getFullscreenEl() && getFullscreenEl() === inlineStageRef.current) {
      exitDocFullscreen();
    }
    setInlinePlaying(false);
    setInlineControlsOpen(false);
  }, []);

  const handleInlineFullscreen = useCallback(() => {
    const el = inlineStageRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    if (!el) return;
    if (getFullscreenEl()) {
      exitDocFullscreen();
      return;
    }
    if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {
        setTheaterMode(true);
      });
    } else if (typeof el.webkitRequestFullscreen === 'function') {
      try {
        el.webkitRequestFullscreen();
      } catch {
        setTheaterMode(true);
      }
    } else {
      setTheaterMode((v) => !v);
    }
  }, []);

  const handlePlay = useCallback(() => {
    if (!game?.playUrl) return;
    if (deviceClass === 'mobile') {
      launchWebGame(game.id);
      return;
    }
    if (inlinePlaying) {
      inlineStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      inlineIframeRef.current?.focus();
      return;
    }
    trackEvent('play_web', { page: `#game/${game.slug}`, gameId: game.id });
    setInlineSessionSeconds(0);
    setInlineReloadKey(0);
    setInlineGamma(1);
    setInlineMuted(false);
    setInlineControlsOpen(false);
    setInlineLoaded(false);
    setInlineSwReady(false);
    if (nightGame(game.playUrl)) setTheaterMode(true);
    setInlinePlaying(true);
  }, [game, deviceClass, launchWebGame, inlinePlaying]);

  useEffect(() => {
    const onFsChange = () => {
      const fsEl = getFullscreenEl();
      setIsStageFullscreen(Boolean(fsEl && fsEl === inlineStageRef.current));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Dengarkan sinyal keluar dan pintasan dari iframe aktif.
  useEffect(() => {
    if (!inlinePlaying || !game) return;
    const onMsg = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || data.source !== 'warungindie-bridge' || ev.source !== inlineIframeRef.current?.contentWindow) return;
      if (night && (ev.origin !== location.origin || data.gameId !== game.id)) return;
      if (data.type === 'WI_SHORTCUT' && nightGame(game.playUrl)) {
        if (data.key === 'm') setInlineMuted(v => !v);
        if (data.key === 'f') void handleInlineFullscreen();
        if (data.key === 'h') setInlineControlsOpen(v => !v);
        if (data.key === 's') handleInlineSnapshot();
        return;
      }
      if (data.type === 'WI_EXIT_TO_STORE') {
        stopInlinePlay();
        requestAnimationFrame(() => playTrigger.current?.focus({ preventScroll: true }));
        return;
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [inlinePlaying, game, night, stopInlinePlay, handleInlineFullscreen, handleInlineSnapshot]);

  // Tutup popover kontrol saat klik di luar atau tekan Esc.
  useEffect(() => {
    if (!inlineControlsOpen) return;
    // A native dialog inside the stage stays in the fullscreen top layer.
    // Keep keyboard input out of the simulation while the guide is open.
    if (night) {
      const guide = nightGuide.current;
      if (!guide) return;
      if (!guide.open) guide.showModal();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' || (e.altKey && e.key.toLowerCase() === 'h')) {
          e.preventDefault();
          setInlineControlsOpen(false);
        }
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        if (guide.open) guide.close();
        inlineIframeRef.current?.focus({ preventScroll: true });
      };
    }
    const onDown = (e: MouseEvent) => {
      if (controlsPopoverRef.current && !controlsPopoverRef.current.contains(e.target as Node)) {
        setInlineControlsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInlineControlsOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [inlineControlsOpen, night]);

  const isCompactGrid = typeof window !== 'undefined' ? window.innerWidth < 768 : isMobileDevice;

  // Dihitung sekali per game, supaya daftar tidak berubah saat waktu main bertambah.
  const nextGames = useMemo(
    () =>
      game
        ? suggestGames(
            games,
            (id) => library[id]?.playtimeSeconds ?? 0,
            isMobileDevice ? 'mobile' : 'desktop',
            game.id,
            isCompactGrid ? 4 : 3
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [games, game?.id, isMobileDevice, isCompactGrid]
  );

  const seriesNeighbors = useMemo(() => {
    if (!game) return { seriesName: '', index: 0, total: 0, prev: null, next: null };
    const sid = getSeriesId(game);
    const list = games.filter((g) => getSeriesId(g) === sid);
    const idx = list.findIndex((g) => g.id === game.id);
    return {
      seriesName: getSeriesLabel(sid),
      index: idx + 1,
      total: list.length,
      prev: idx > 0 ? list[idx - 1] : null,
      next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
    };
  }, [games, game]);

  const primaryCol = useMemo(() => {
    if (!game) return CURATED_COLLECTIONS[0];
    const order = isHorror(game)
      ? ['horor-3d-browser', 'cctv-dan-cerita', 'horor-indonesia', 'horor-hp']
      : ['balap-dan-strategi-3d', 'horor-pc-dan-hp'];
    for (const slug of order) {
      const col = CURATED_COLLECTIONS.find((c) => c.slug === slug);
      if (col && getCollectionGames(col, [game]).length > 0) return col;
    }
    return CURATED_COLLECTIONS[0];
  }, [game]);

  const preflight = useMemo(
    () => (game ? checkGameCompatibility(game, deviceClass, lang) : null),
    [game, deviceClass, lang]
  );

  const sentiment = useMemo(
    () => computeReviewSentiment(comments, reactions, lang),
    [comments, reactions, lang]
  );

  const clickableTags = useMemo(() => {
    if (!game) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of [...game.genres, ...game.tags]) {
      const clean = raw.trim();
      const key = clean.toLowerCase();
      if (!clean || seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
      if (out.length >= 6) break;
    }
    return out;
  }, [game]);

  const quickSwitchGames = useMemo(() => {
    if (!game) return [];
    const playablePool = games.filter((g) => Boolean(g.playUrl) || g.id === game.id);
    const pool = playablePool.length >= 5 ? playablePool : games;
    return suggestGames(
      pool,
      (id) => library[id]?.playtimeSeconds ?? 0,
      isMobileDevice ? 'mobile' : 'desktop',
      game.id,
      4
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [games, game?.id, isMobileDevice]);

  if (!game) return null;

  const embedCode = `<iframe src="https://warungindie.com${game.playUrl || `/g/${game.slug}/`}" width="800" height="450" style="border:0;border-radius:12px" allow="autoplay; fullscreen" loading="lazy" title="${game.title} — WarungIndie"></iframe>\n<p><a href="https://warungindie.com/g/${game.slug}/" target="_blank" rel="noopener">${t(`Mainkan ${game.title} gratis di WarungIndie`, `Play ${game.title} free on WarungIndie`)}</a></p>`;

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      showToast(t('Kode embed disalin.', 'Embed code copied.'));
    } catch {
      showToast(t('Gagal menyalin kode.', 'Failed to copy code.'));
    }
  };

  const slides = game.screenshots.length ? game.screenshots : [{ src: game.coverImage, caption: game.title }];
  // Production WebP previews have a one-year immutable cache. Only the 34
  // replacement stills need a fresh URL. The original covers stay cached.
  const slideImage = (src: string) => webpImg(src) + (night && src.startsWith('/screenshots/') ? '?v=20261228' : '');
  const slide = slides[slideIdx] ?? slides[0];
  const wishlisted = wishlist.includes(game.id);
  const isPinned = pinnedGames.includes(game.id);
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const seconds = library[game.id]?.playtimeSeconds ?? 0;
  const ach = getGameAchievementProgress(game.id);
  const onPc = suitsDevice(game, 'desktop');
  const onPhone = suitsDevice(game, 'mobile');
  const move = (step: number) => setSlideIdx((i) => (i + step + slides.length) % slides.length);
  const inlineClock = `${String(Math.floor(inlineSessionSeconds / 60)).padStart(2, '0')}:${String(inlineSessionSeconds % 60).padStart(2, '0')}`;
  const inlineTelemetry = liveTelemetry?.gameId === game.id ? liveTelemetry : null;
  const isPortraitOnlyPhoneFrame = game.preferredViewport === 'mobile' && !onPc;
  const deviceOrientationBadge = orientationLabel(game, deviceClass, lang);
  const controlsHintLine = quickControlsHint(game, deviceClass, lang);
  const isTheaterLayout = inlinePlaying && Boolean(game.playUrl) && theaterMode;
  const ratedReviewCount = (comments ?? []).filter((r) => r.recommended !== null).length;
  const referencePrice = formatIdr(game.originalPriceIdr || 39000);

  const scrollToComments = () => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('komentar')?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleShare = async () => {
    const mode = await shareGameChallenge({
      title: game.title,
      slug: game.slug,
      playtimeMinutes: seconds >= 60 ? Math.floor(seconds / 60) : undefined,
      challengerName: scoreName.trim() || undefined,
    });
    showToast(
      mode === 'shared'
        ? t('Tantangan dibagikan.', 'Challenge shared.')
        : t(`Tautan tantangan ${game.title} disalin.`, `Challenge link for ${game.title} copied.`)
    );
  };

  const handleRecordScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scoreBusy || seconds < 60) return;
    setScoreBusy(true);
    const name = scoreName.trim() || t('Penjaga Malam', 'Night Watch');
    try {
      if (scoreName.trim()) localStorage.setItem('wi_nama_komentar', scoreName.trim());
    } catch {
      // ignore
    }
    const res = await submitGameScore({
      gameId: game.id,
      playerName: name,
      playtimeSeconds: seconds,
      achievementsCount: ach.unlocked,
    });
    setScoreBusy(false);
    if ('error' in res) {
      showToast(res.error);
      return;
    }
    setScores(res.scores);
    showToast(t('Rekormu masuk Papan Rekor.', 'Score added to the leaderboard.'));
  };

  const handleKartuNyali = async () => {
    if (cardBusy) return;
    setCardBusy(true);
    const mode = await shareKartuNyali({
      game,
      playtimeMinutes: seconds ? Math.floor(seconds / 60) : undefined,
      unlockedCount: ach.unlocked,
      totalAchievements: ach.total,
      streakDays: activeStreakCount(streak),
    });
    setCardBusy(false);
    const horrorCard = isHorror(game);
    showToast(
      mode === 'shared'
        ? horrorCard
          ? t('Kartu Nyali dibagikan.', 'Horror Card shared.')
          : t('Kartu Skor dibagikan.', 'Score Card shared.')
        : mode === 'downloaded'
          ? horrorCard
            ? t('Kartu Nyali diunduh (PNG).', 'Horror Card downloaded (PNG).')
            : t('Kartu Skor diunduh (PNG).', 'Score Card downloaded (PNG).')
          : t('Gagal membuat kartu.', 'Could not create card.')
    );
  };

  const handleReact = async (kind: 'like' | 'scare') => {
    if (reactBusy) return;
    const undo = Boolean(myReaction[kind]);
    const nextMine = { ...myReaction, [kind]: !undo };
    setReactBusy(true);
    setMyReaction(nextMine);
    writeUserReaction(game.id, kind, !undo);
    setReactions((prev) => ({
      likes: Math.max(0, prev.likes + (kind === 'like' ? (undo ? -1 : 1) : 0)),
      scares: Math.max(0, prev.scares + (kind === 'scare' ? (undo ? -1 : 1) : 0)),
    }));
    const updated = await toggleGameReaction(game.id, kind, undo);
    if (updated) {
      setReactions(updated);
      refreshReactions();
    }
    setReactBusy(false);
  };

  const onSwipeStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onSwipeEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || slides.length <= 1) return;
    const dx = (e.changedTouches[0]?.clientX ?? start) - start;
    if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
  };

  const horrorGame = isHorror(game);
  const nonHorrorGenreLabel = (() => {
    const primary = game.genres[0] ? genreLabel(game.genres[0], lang) : t('Arkade', 'Arcade');
    const edition = game.tags.find((tg) => /^(2D|3D|2D HD)$/i.test(tg.trim()));
    if (edition && !primary.toUpperCase().includes(edition.toUpperCase())) {
      return `${primary} ${edition}`;
    }
    return primary;
  })();

  const facts: Array<{ Icon: React.ElementType; text: string; badge?: string }> = [
    {
      Icon: onPc ? Monitor : Smartphone,
      text: onPc && onPhone ? t('Bisa di PC dan HP', 'Playable on PC & Mobile') : onPc ? t('Main di PC', 'Play on PC') : t('Main di HP', 'Play on Mobile'),
      badge: deviceOrientationBadge,
    },
    { Icon: Clock, text: game.estimatedDuration },
    horrorGame
      ? { Icon: Flame, text: t(`Tingkat seram ${game.scareLevel} dari 5`, `Scare level ${game.scareLevel} of 5`) }
      : { Icon: Gamepad2, text: nonHorrorGenreLabel },
    ...(plays > 0
      ? [{ Icon: Users, text: t(`Dimainkan ${plays} kali minggu ini`, `Played ${plays} times this week`) }]
      : []),
  ];

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-[14px] text-redup">
        <button
          type="button"
          onClick={navigateStore}
          className="-ml-1 inline-flex h-10 items-center gap-1 font-semibold text-teks hover:text-lampu"
        >
          <ChevronLeft className="h-4 w-4" />
          {t('Beranda', 'Home')}
        </button>
        <span aria-hidden="true">/</span>
        <a
          href={urlForPage(`#koleksi/${primaryCol.slug}`)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            navigateCollection(primaryCol.slug);
          }}
          className="inline-flex h-10 items-center font-semibold text-teks hover:text-lampu hover:underline"
        >
          {primaryCol.shortLabel}
        </a>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-krem">{game.title}</span>
      </nav>

      {pvpInviteCode && game.playUrl && (
        <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lampu/55 bg-panel p-4 shadow-[0_0_24px_rgba(245,177,61,0.12)]">
          <div className="flex items-center gap-3">
            <Swords className="h-6 w-6 shrink-0 text-lampu" />
            <p className="text-[15px] leading-snug text-krem">
              <strong>{t('Undangan Duel 1v1 PvP Online', '1v1 Online PvP Invite')}</strong>{' '}
              · Room{' '}
              <span className="rounded-md bg-kayu px-2 py-0.5 font-mono-tech font-bold text-lampu">
                {pvpInviteCode}
              </span>
            </p>
          </div>
          {!inlinePlaying && (
            <button
              type="button"
              onClick={handlePlay}
              className="btn-main inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {t(`Gabung Room ${pvpInviteCode}`, `Join Room ${pvpInviteCode}`)}
            </button>
          )}
        </div>
      )}

      {challengeBanner && (
        <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lampu/40 bg-panel p-4">
          <div className="flex items-center gap-3">
            <Swords className="h-6 w-6 shrink-0 text-lampu" />
            <p className="text-[15px] leading-snug text-krem">
              <strong>{challengeBanner.challenger}</strong>{' '}
              {challengeBanner.mins > 0
                ? t(
                    `menantangmu main lebih dari ${challengeBanner.mins} menit di ${game.title}.`,
                    `dares you to beat ${challengeBanner.mins} min in ${game.title}.`
                  )
                : t(`menantangmu menamatkan ${game.title}.`, `dares you to finish ${game.title}.`)}
            </p>
          </div>
          {game.playUrl && (
            <button
              type="button"
              onClick={handlePlay}
              className="btn-main inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {t('Terima tantangan', 'Accept dare')}
            </button>
          )}
        </div>
      )}

      <div className={`mt-1 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-10 ${
        isTheaterLayout ? '' : '[@media(max-height:500px)]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] [@media(max-height:500px)]:gap-4'
      }`}>
        <div className={isTheaterLayout ? 'contents' : 'contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-10'}>
        <div className={isTheaterLayout ? 'order-1 lg:col-span-2 lg:order-1' : 'order-1 lg:order-none'}>
          {inlinePlaying && game.playUrl ? (
            <>
            <div className="rounded-2xl border border-garis/60 bg-kayu shadow-2xl">
              <div
                ref={inlineStageRef}
                data-night-display={night ? (isStageFullscreen ? 'full' : theaterMode ? 'theater' : 'inline') : undefined}
                className={`relative flex w-full items-center justify-center overflow-hidden bg-black ${
                  isStageFullscreen
                    ? 'h-screen rounded-none'
                    : isPortraitOnlyPhoneFrame
                      ? 'h-[640px] max-h-[82vh] rounded-t-2xl'
                      : theaterMode
                        ? 'h-[72vh] max-h-[680px] min-h-[380px] rounded-t-2xl'
                        : 'aspect-video rounded-t-2xl'
                }`}
              >
                {!inlineLoaded && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3.5 bg-malam/95 px-6 text-center">
                    <img
                      src={thumb(game.coverImage)}
                      alt=""
                      className="aspect-video w-full max-w-[220px] rounded-xl object-cover opacity-85 shadow-lg ring-1 ring-garis/50"
                    />
                    <div className="flex items-center gap-2.5 text-krem">
                      <Loader2 className="h-5 w-5 animate-spin text-lampu" />
                      <span className="font-papan text-[22px] tracking-wide">
                        {t(`Memuat ${game.title}…`, `Loading ${game.title}…`)}
                      </span>
                    </div>
                    <p className="max-w-md rounded-full border border-garis/50 bg-panel/90 px-4 py-1.5 text-[13px] leading-snug text-teks">
                      {controlsHintLine}
                    </p>
                  </div>
                )}

                {night && inlineControlsOpen && (
                  <dialog
                    ref={nightGuide}
                    aria-labelledby="wi-night-help"
                    onCancel={(e) => { e.preventDefault(); setInlineControlsOpen(false); }}
                    onClick={(e) => { if (e.target === e.currentTarget) setInlineControlsOpen(false); }}
                    className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,470px)] max-w-none overflow-hidden rounded-xl border border-garis bg-panel text-teks shadow-2xl backdrop:bg-black/75"
                  >
                    <div className="flex max-h-[89dvh] flex-col text-left">
                      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-garis px-4 py-2">
                        <h3 id="wi-night-help" className="font-papan text-xl text-krem">{t('Petunjuk kontrol', 'Controls guide')}</h3>
                        <button type="button" aria-label={t('Tutup kontrol', 'Close controls')} onClick={() => setInlineControlsOpen(false)}
                          className="btn-2 flex h-11 w-11 items-center justify-center rounded-full">
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      <div className="min-h-0 touch-pan-y overflow-y-auto overscroll-contain p-4">
                        <p className="mb-1 font-semibold text-krem">{game.title}</p>
                        <p className="text-sm leading-relaxed text-lampu">{lang === 'en' ? controlsHintLine : game.deviceNote}</p>
                        <ControlsList game={game} touch={deviceClass !== 'desktop'} className="mt-4" />
                        {deviceClass === 'desktop' && (
                          <p className="mt-4 border-t border-garis pt-3 text-xs leading-relaxed text-redup">
                            {t('Alt+H bantuan · Alt+M suara · Alt+F layar penuh · Alt+S jepret', 'Alt+H help · Alt+M sound · Alt+F fullscreen · Alt+S snapshot')}
                          </p>
                        )}
                      </div>
                    </div>
                  </dialog>
                )}
                {isStageFullscreen && night && (
                  <div className="absolute inset-x-3 top-[calc(env(safe-area-inset-top,0px)+4px)] flex h-11 items-center gap-2 text-sm text-teks">
                    <button type="button" className="btn-2 flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4"
                      aria-label={t('Kontrol', 'Controls')}
                      onClick={() => setInlineControlsOpen(true)} aria-keyshortcuts="Alt+H" aria-haspopup="dialog">
                      <Gamepad2 className="h-4 w-4" />{t('Kontrol', 'Controls')}
                    </button>
                    <button type="button" className="btn-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                      onClick={() => { setInlineMuted(v => !v); inlineIframeRef.current?.focus({ preventScroll: true }); }}
                      aria-pressed={inlineMuted} aria-keyshortcuts="Alt+M"
                      aria-label={inlineMuted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}>
                      {inlineMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                    {achievementToast ? (
                      <span role="status" data-night-award="" className="flex min-w-0 items-center gap-1 text-xs font-semibold leading-tight text-lampu">
                        <span className="flex h-7 w-7 shrink-0"><AchievementMark achievement={achievementToast.achievement} /></span>
                        {achievementToast.achievement.title}
                      </span>
                    ) : <span className="ml-1 hidden min-w-0 truncate sm:block">{game.title}</span>}
                    <button type="button" onClick={handleInlineFullscreen} aria-keyshortcuts="Alt+F"
                      aria-label={t('Keluar layar penuh', 'Exit fullscreen')}
                      className="btn-2 ml-auto flex h-11 shrink-0 items-center gap-2 rounded-full px-4">
                      <Minimize className="h-4 w-4" />
                      <span className="hidden sm:inline">{t('Keluar layar penuh', 'Exit fullscreen')}</span>
                    </button>
                  </div>
                )}
                {isStageFullscreen && !night && (
                  <button
                    type="button"
                    onClick={handleInlineFullscreen}
                    aria-label={t('Keluar layar penuh', 'Exit fullscreen')}
                    title={t('Keluar layar penuh', 'Exit fullscreen')}
                    className="absolute top-3 right-3 z-30 inline-flex h-10 items-center gap-1.5 rounded-full bg-kayu/85 px-3.5 text-[13px] font-semibold text-krem backdrop-blur-sm transition hover:bg-lampu hover:text-[#1c1305]"
                  >
                    <Minimize className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('Keluar layar penuh', 'Exit fullscreen')}</span>
                  </button>
                )}

                {inlineSwReady && (
                  <iframe
                    ref={inlineIframeRef}
                    data-night-game={night ? game.id : undefined}
                    key={`${game.id}-${inlineReloadKey}`}
                    src={toIframeUrl(game.playUrl)}
                    title={t(`Main ${game.title} di WarungIndie`, `Play ${game.title} on WarungIndie`)}
                    onLoad={() => {
                      setInlineLoaded(true);
                      postInlineBridgeSettings();
                      inlineIframeRef.current?.focus();
                    }}
                    className={
                      isPortraitOnlyPhoneFrame
                        ? `w-full max-w-[420px] border-0 bg-black ${
                            isStageFullscreen
                              ? 'h-full'
                              : 'h-[640px] max-h-full shadow-[0_0_40px_rgba(0,0,0,0.9)] ring-1 ring-garis/30'
                          }`
                        : 'h-full w-full border-0 bg-black'
                    }
                    allow="autoplay; fullscreen; microphone; screen-wake-lock"
                  />
                )}
              </div>

              <div className="relative flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-garis/50 bg-kayu/95 px-3 py-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="inline-flex h-10 items-center gap-2 rounded-full bg-panel px-3 text-[13px] font-bold text-krem tabular-nums">
                    <span className="h-2 w-2 rounded-full bg-lampu" aria-hidden="true" />
                    {inlineClock}
                  </span>

                  {inlineTelemetry && (
                    <span className="hidden max-w-[260px] truncate rounded-full border border-garis/60 bg-panel/80 px-3 py-1.5 text-[12px] font-semibold text-teks tabular-nums sm:inline-block">
                      {inlineTelemetry.clock} · {inlineTelemetry.primaryLabel} {inlineTelemetry.primaryValue}
                      {inlineTelemetry.secondaryLabel
                        ? ` · ${inlineTelemetry.secondaryLabel} ${inlineTelemetry.secondaryValue}`
                        : ''}
                    </span>
                  )}

                  <div ref={controlsPopoverRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setInlineControlsOpen((v) => !v)}
                      aria-expanded={inlineControlsOpen}
                      aria-label={t('Lihat petunjuk kontrol', 'Show controls hint')}
                      title={controlsHintLine}
                      className={`${INLINE_BAR_BTN} max-w-[220px] sm:max-w-[260px] ${
                        inlineControlsOpen ? 'btn-main' : 'btn-2'
                      }`}
                    >
                      <Gamepad2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {theaterMode ? controlsHintLine : t('Kontrol', 'Controls')}
                      </span>
                    </button>

                    {inlineControlsOpen && !night && (
                      <div
                        role="dialog"
                        aria-label={t('Petunjuk kontrol', 'Controls guide')}
                        className="absolute bottom-full left-0 z-30 mb-2 w-[min(88vw,420px)] max-h-[320px] overflow-y-auto rounded-2xl border border-garis bg-panel p-4 shadow-2xl"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-papan text-[19px] text-krem">{t('Cara main', 'How to play')}</h3>
                          <button
                            type="button"
                            onClick={() => setInlineControlsOpen(false)}
                            aria-label={t('Tutup kontrol', 'Close controls')}
                            className="btn-2 flex h-9 w-9 items-center justify-center rounded-full"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-snug text-lampu">{controlsHintLine}</p>
                        {game.keymaps.length > 0 ? (
                          <ControlsList game={game} touch={deviceClass !== 'desktop'} className="mt-3" />
                        ) : (
                          <p className="mt-2 text-[13px] text-teks">{game.deviceNote}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setInlineMuted((v) => !v)}
                    aria-pressed={inlineMuted}
                    title={inlineMuted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}
                    aria-label={inlineMuted ? t('Nyalakan suara', 'Unmute audio') : t('Bisukan suara', 'Mute audio')}
                    className={`${INLINE_BAR_BTN} ${
                      inlineMuted ? 'bg-cabe text-white hover:bg-[#dd5a43]' : 'btn-2'
                    }`}
                  >
                    {inlineMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    <span className={theaterMode ? 'hidden xl:inline' : 'sr-only'}>
                      {inlineMuted ? t('Bisukan', 'Muted') : t('Suara', 'Sound')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInlineGamma((g) => (g === 1 ? 1.18 : g === 1.18 ? 1.35 : 1))}
                    title={t(`Kecerahan ${Math.round(inlineGamma * 100)}%`, `Brightness ${Math.round(inlineGamma * 100)}%`)}
                    aria-label={t(`Kecerahan ${Math.round(inlineGamma * 100)} persen`, `Brightness ${Math.round(inlineGamma * 100)} percent`)}
                    className={`${INLINE_BAR_BTN} tabular-nums ${inlineGamma > 1 ? 'btn-main' : 'btn-2'}`}
                  >
                    <Sun className="h-4 w-4" />
                    <span className={inlineGamma > 1 ? 'inline' : theaterMode ? 'hidden lg:inline' : 'sr-only'}>
                      {Math.round(inlineGamma * 100)}%
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleInlineSnapshot}
                    disabled={snapBusy}
                    title={t('Jepret layar', 'Screenshot')}
                    aria-label={t('Jepret layar', 'Screenshot')}
                    className={`${INLINE_BAR_BTN} btn-2 disabled:opacity-50`}
                  >
                    <Camera className="h-4 w-4" />
                    <span className={theaterMode ? 'hidden xl:inline' : 'sr-only'}>
                      {t('Jepret', 'Snap')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInlineReloadKey((k) => k + 1)}
                    title={t('Muat ulang game', 'Reload game')}
                    aria-label={t('Muat ulang game', 'Reload game')}
                    className={`${INLINE_BAR_BTN} btn-2`}
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span className="sr-only">{t('Muat ulang', 'Reload')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheaterMode((v) => !v)}
                    aria-pressed={theaterMode}
                    title={theaterMode ? t('Keluar mode teater', 'Exit theater mode') : t('Mode teater', 'Theater mode')}
                    aria-label={theaterMode ? t('Keluar mode teater', 'Exit theater mode') : t('Mode teater', 'Theater mode')}
                    className={`${INLINE_BAR_BTN} ${theaterMode ? 'btn-main' : 'btn-2'}`}
                  >
                    <RectangleHorizontal className="h-4 w-4" />
                    <span className={theaterMode ? 'hidden md:inline' : 'sr-only'}>
                      {t('Teater', 'Theater')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleInlineFullscreen}
                    title={t('Layar penuh', 'Fullscreen')}
                    aria-label={t('Layar penuh', 'Fullscreen')}
                    className={`${INLINE_BAR_BTN} btn-2`}
                  >
                    <Maximize className="h-4 w-4" />
                    <span className={theaterMode ? 'hidden lg:inline' : 'sr-only'}>
                      {t('Layar penuh', 'Fullscreen')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={stopInlinePlay}
                    title={t('Tutup game', 'Close game')}
                    aria-label={t('Tutup game', 'Close game')}
                    className={`${INLINE_BAR_BTN} bg-cabe text-white hover:bg-[#dd5a43]`}
                  >
                    <X className="h-4 w-4" />
                    <span className={theaterMode ? 'hidden sm:inline' : 'hidden xl:inline'}>
                      {t('Tutup', 'Close')}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {quickSwitchGames.length > 0 && (
              <div
                aria-label={t('Lanjut cepat ke game lain', 'Quick switch to next games')}
                className="mt-3 rounded-2xl border border-garis/55 bg-panel/90 px-3 py-2.5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-lampu uppercase">
                    <Zap className="h-3.5 w-3.5 shrink-0" />
                    {t('Lanjut cepat:', 'Quick switch:')}
                  </span>
                  <span className="text-[11px] text-redup">
                    {t('Cocok di perangkatmu', 'Matched to your device')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {quickSwitchGames.map((nextGame) => (
                    <div
                      key={nextGame.id}
                      onMouseEnter={() => prefetchGameUrl(nextGame.playUrl)}
                      onFocus={() => prefetchGameUrl(nextGame.playUrl)}
                    >
                      <GameLink
                        slug={nextGame.slug}
                        className="group flex min-h-12 items-center gap-2 rounded-xl border border-garis/45 bg-kayu/80 p-1.5 transition hover:border-lampu/60 hover:bg-panel2"
                      >
                        <img
                          src={thumb(nextGame.coverImage)}
                          alt=""
                          loading="lazy"
                          className="aspect-video w-14 shrink-0 rounded-md object-cover ring-1 ring-garis/40 sm:w-12"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-bold text-krem transition group-hover:text-lampu">
                            {nextGame.title}
                          </span>
                          <span className="block truncate text-[11px] text-redup">
                            {nextGame.estimatedDuration}
                          </span>
                        </span>
                      </GameLink>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </>
          ) : (
            <>
              <div
                onTouchStart={onSwipeStart}
                onTouchEnd={onSwipeEnd}
                className="group relative overflow-hidden rounded-2xl bg-kayu"
              >
                <button
                  type="button"
                  onClick={() => setZoomed(true)}
                  aria-label={t('Perbesar gambar', 'Zoom image')}
                  className="block aspect-video w-full cursor-zoom-in [@media(max-height:500px)]:max-h-[215px]"
                >
                  <img
                    src={slideImage(slide.src)}
                    alt={slide.caption}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                </button>

                {slideIdx === 0 && game.playUrl && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-black/75 via-black/25 to-black/15 p-4 text-center">
                    <button
                      type="button"
                      onClick={handlePlay}
                      ref={playTrigger}
                      className="pointer-events-auto btn-main group/play inline-flex min-h-[52px] items-center gap-2.5 rounded-full px-6 py-3 text-[16px] font-bold shadow-[0_12px_32px_rgba(0,0,0,0.7)] ring-2 ring-lampu/40 transition hover:scale-[1.03] sm:px-7 sm:text-[18px]"
                    >
                      <Play className="h-5 w-5 fill-current transition-transform group-hover/play:scale-110" />
                      {t('Main langsung', 'Play now')}
                    </button>
                    <span className="hidden rounded-full bg-kayu/80 px-3 py-1 text-[12px] font-semibold text-teks backdrop-blur-sm sm:inline-block">
                      {deviceClass === 'mobile'
                        ? t('Langsung layar penuh · Tanpa install', 'Instant fullscreen · No install')
                        : t('Main langsung di browser · Tanpa install', 'Plays right in your browser · No install')}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setZoomed(true)}
                  aria-label={t('Perbesar gambar', 'Zoom image')}
                  title={t('Perbesar gambar', 'Zoom image')}
                  className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-kayu/80 text-krem backdrop-blur-sm transition hover:bg-lampu hover:text-[#1c1305]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>

                {slides.length > 1 &&
                  (
                    [
                      [-1, t('Gambar sebelumnya', 'Previous image'), ChevronLeft, 'left-3'],
                      [1, t('Gambar berikutnya', 'Next image'), ChevronRight, 'right-3'],
                    ] as const
                  ).map(([step, label, Icon, side]) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => move(step)}
                      aria-label={label}
                      className={`absolute top-1/2 ${side} z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-kayu/80 text-krem transition hover:bg-lampu hover:text-[#1c1305] md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100`}
                    >
                      <Icon className="h-5 w-5" />
                    </button>
                  ))}
              </div>
              {slides.length > 1 && (
                <div className="tanpa-gulir mt-2.5 flex gap-2.5 overflow-x-auto p-1 md:mt-3 md:gap-3 [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:gap-2">
                  {slides.map((s, i) => (
                    <button
                      key={`${s.src}-${i}`}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      aria-label={t(`Gambar ${i + 1}: ${s.caption}`, `Image ${i + 1}: ${s.caption}`)}
                      aria-current={i === slideIdx}
                      className={`aspect-video w-24 shrink-0 overflow-hidden rounded-lg transition sm:w-28 md:w-36 [@media(max-height:500px)]:w-20 ${
                        i === slideIdx ? 'ring-3 ring-lampu' : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={slideImage(s.src)} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className={isTheaterLayout ? 'order-3 mt-6 space-y-12 lg:order-3 lg:col-start-1 lg:mt-2' : 'order-3 mt-6 space-y-12 [@media(max-height:500px)]:col-span-2 lg:order-none lg:mt-0'}>
          <section>
            {game.taglineQuote && (
              <blockquote className="text-[20px] leading-snug font-semibold text-krem md:text-[24px]">
                {game.taglineQuote}
              </blockquote>
            )}
            <div className="mt-6 space-y-6">
              {game.storySections.map((sec) => (
                <div key={sec.heading}>
                  <h2 className="text-[18px] font-bold text-krem">{sec.heading}</h2>
                  <p className="mt-1.5 max-w-[68ch] text-[16px] leading-relaxed text-teks">{sec.body}</p>
                </div>
              ))}
            </div>
          </section>

          {game.rulesOrFeatures.length > 0 && (
            <section>
              <h2 className={H2}>{t('Yang perlu diingat', 'Things to remember')}</h2>
              <ol className="mt-4 space-y-3 text-[16px] leading-relaxed text-teks">
                {game.rulesOrFeatures.map((rule, i) => (
                  <li key={rule} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cabe text-[14px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {game.keymaps.length > 0 && (
            <section>
              <h2 className={H2}>{t('Cara main', 'How to play')}</h2>
              <p className="mt-2 text-[15px] text-redup">{game.deviceNote}</p>
              <ControlsList game={game} touch={deviceClass !== 'desktop'} className="mt-4 sm:grid-cols-2" />
            </section>
          )}

          <CommentsSection
            game={game}
            comments={comments}
            onChange={(update) => setComments((prev) => update(prev ?? []))}
            onRetry={() => setCommentsTry((n) => n + 1)}
            playtimeMinutes={Math.round(seconds / 60)}
            onPosted={() => showToast(t('Ulasan terkirim. Makasih sudah nulis.', 'Review posted. Thanks for sharing.'))}
          />
        </div>
        </div>

        <div className={isTheaterLayout ? 'contents' : 'contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-6'}>
        <div
          className={
            isTheaterLayout
              ? 'order-2 flex flex-col lg:order-2 lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8'
              : 'order-2 flex flex-col lg:order-none'
          }
        >
          <div className={isTheaterLayout ? 'lg:col-start-1' : ''}>
            <h1 className="font-papan text-[34px] leading-[1.04] break-words text-krem sm:text-[42px] md:text-[52px] [@media(max-height:500px)]:text-[26px]">
              {game.title}
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-teks md:text-[17px] [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:line-clamp-2 [@media(max-height:500px)]:text-[13.5px]">
              {gameSummary(game, lang)}
            </p>

            {/* Steam Review Sentiment Summary Row */}
            <div className="mt-3 flex flex-wrap items-center gap-2 [@media(max-height:500px)]:mt-2">
              <button
                type="button"
                onClick={scrollToComments}
                className={`inline-flex min-h-10 max-w-full items-center gap-2 rounded-xl border px-3 py-1.5 text-left text-[13px] font-semibold transition ${
                  sentiment.tone === 'positive'
                    ? 'border-emerald-500/40 bg-emerald-950/45 text-emerald-300 hover:border-emerald-400/70 hover:bg-emerald-950/65'
                    : sentiment.tone === 'mixed'
                      ? 'border-lampu/45 bg-lampu/12 text-lampu hover:border-lampu/75'
                      : sentiment.tone === 'negative'
                        ? 'border-cabe/55 bg-cabe/18 text-[#ffaba0] hover:border-cabe/85'
                        : 'border-garis/65 bg-panel2/80 text-teks hover:border-lampu/45 hover:text-krem'
                }`}
              >
                {sentiment.tone === 'negative' ? (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                ) : sentiment.tone === 'neutral' ? (
                  <MessageCircle className="h-4 w-4 shrink-0 text-lampu" />
                ) : (
                  <ThumbsUp className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">
                  <strong className="font-bold">{sentiment.label}</strong>
                  {ratedReviewCount >= 2 && sentiment.percent !== null
                    ? ` · ${sentiment.percent}% (${sentiment.totalVotes} ${t('ulasan', 'reviews')})`
                    : sentiment.totalVotes > 0
                      ? ` · ${sentiment.totalVotes} ${t('suka', 'likes')}`
                      : ` · ${t('Tulis ulasan pertama', 'Write the first review')}`}
                </span>
              </button>
            </div>

            {/* Real-Time Device & WebGL2 Preflight Verification Strip */}
            {preflight && (
              <div
                className={`mt-3 rounded-xl border px-3 py-2.5 ${
                  preflight.ready
                    ? 'border-emerald-500/30 bg-emerald-950/25'
                    : 'border-lampu/40 bg-lampu/10'
                }`}
              >
                <div className="flex items-start gap-2">
                  {preflight.ready ? (
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-lampu" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13px] leading-snug font-semibold ${
                        preflight.ready ? 'text-emerald-100' : 'text-lampu'
                      }`}
                    >
                      {preflight.summary}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {preflight.badges.map((badge) => {
                        const isWarn = badge.endsWith('!');
                        return (
                          <span
                            key={badge}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                              isWarn
                                ? 'border-lampu/40 bg-kayu/80 text-lampu'
                                : 'border-emerald-500/25 bg-kayu/80 text-emerald-200/90'
                            }`}
                          >
                            {!isWarn && <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />}
                            {badge}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            className={`order-last mt-6 lg:order-none lg:mt-4 ${
              isTheaterLayout ? 'lg:col-start-1 lg:self-start' : ''
            }`}
          >
            <ul className="space-y-2 text-[15px] text-teks">
              {facts.map(({ Icon, text, badge }) => (
                <li key={text} className="flex flex-wrap items-center gap-2">
                  <Icon className="h-[18px] w-[18px] shrink-0 text-lampu" />
                  <span>{text}</span>
                  {badge && (
                    <span className="inline-flex items-center rounded-full border border-lampu/35 bg-panel px-2.5 py-0.5 text-[12px] font-bold text-lampu">
                      {badge}
                    </span>
                  )}
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={scrollToComments}
                  className="-ml-1 inline-flex min-h-10 items-center gap-2.5 px-1 py-1.5 text-left hover:text-krem hover:underline"
                >
                  <MessageCircle className="h-[18px] w-[18px] shrink-0 text-lampu" />
                  {comments?.length
                    ? t(`${comments.length} komentar pemain`, `${comments.length} player reviews`)
                    : t('Tulis komentar', 'Write a review')}
                </button>
              </li>
            </ul>

            {clickableTags.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-redup uppercase">
                  <Tag className="h-3.5 w-3.5 text-lampu" />
                  {t('Genre & tag', 'Genres & tags')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {clickableTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => searchCatalogTag(tag)}
                      title={t(`Cari game dengan tag "${tag}"`, `Browse games tagged "${tag}"`)}
                      className="inline-flex min-h-10 items-center rounded-full border border-garis/65 bg-panel px-3 py-1 text-[12px] font-semibold text-teks transition hover:border-lampu/60 hover:bg-panel2 hover:text-lampu md:min-h-8"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className={`mt-5 space-y-2.5 [@media(max-height:500px)]:mt-2.5 ${
              isTheaterLayout ? 'lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0' : ''
            }`}
          >
            {(game.playUrl || game.externalPlayUrl) && (
              <div className="surface-card space-y-3 rounded-2xl p-3.5 sm:p-4 [@media(max-height:500px)]:space-y-2 [@media(max-height:500px)]:p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] leading-snug font-semibold text-redup">
                    {t('Main langsung di browser · Tanpa install', 'Play in browser · No install')}
                  </span>
                  <div className="inline-flex shrink-0 items-center overflow-hidden rounded-lg bg-kayu/95 ring-1 ring-garis/60">
                    <span className="steam-deal-badge px-2 py-1 text-[13px] font-extrabold tracking-tight tabular-nums">
                      -100%
                    </span>
                    <span className="flex items-baseline gap-1.5 px-2.5 py-1">
                      <span className="text-[12px] text-redup line-through tabular-nums">
                        {referencePrice}
                      </span>
                      <span className="text-[14px] font-extrabold tracking-wide text-[#beee11]">
                        {t('GRATIS', 'FREE')}
                      </span>
                    </span>
                  </div>
                </div>

                {game.playUrl ? (
                  inlinePlaying ? (
                    <button
                      type="button"
                      onClick={handleInlineFullscreen}
                      className="btn-main flex h-14 w-full items-center justify-center gap-2.5 rounded-full text-[18px] font-bold"
                    >
                      <Maximize className="h-5 w-5" />
                      {t('Perbesar layar penuh', 'Expand fullscreen')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePlay}
                      className="btn-main flex h-14 w-full items-center justify-center gap-2.5 rounded-full text-[18px] font-bold [@media(max-height:500px)]:h-11 [@media(max-height:500px)]:text-[15px]"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      {seconds >= 60 ? t('Lanjut main', 'Continue playing') : t('Main sekarang', 'Play now')}
                    </button>
                  )
                ) : game.externalPlayUrl ? (
                  <a
                    href={game.externalPlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-main flex h-14 w-full items-center justify-center gap-2.5 rounded-full text-[18px] font-bold"
                  >
                    <ExternalLink className="h-5 w-5" />
                    {game.externalSiteLabel || t('Main di situs developer', 'Play on developer site')}
                  </a>
                ) : null}
              </div>
            )}
            {game.playUrl && game.externalPlayUrl && (
              <a
                href={game.externalPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-2 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold"
              >
                <ExternalLink className="h-4 w-4" />
                {game.externalSiteLabel || t('Kunjungi situs developer', 'Visit developer site')}
              </a>
            )}
            {isMobileDevice && !onPhone && (
              <p className="text-center text-[14px] text-redup">
                {t('Game ini lebih enak dimainkan di PC.', 'This game plays best on PC.')}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(game.id)}
                aria-pressed={wishlisted}
                className="btn-2 inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold"
              >
                <Heart className={`h-[18px] w-[18px] shrink-0 ${wishlisted ? 'fill-cabe text-cabe' : ''}`} />
                <span className="truncate">{wishlisted ? t('Di wishlist', 'Saved') : t('Wishlist', 'Wishlist')}</span>
              </button>
              <button
                type="button"
                onClick={() => togglePinnedGame(game.id)}
                aria-pressed={isPinned}
                aria-label={
                  isPinned
                    ? t('Lepas dari Favorit Pustaka', 'Unpin from Library Favorites')
                    : t('Sematkan ke Favorit Pustaka', 'Pin to Library Favorites')
                }
                title={
                  isPinned
                    ? t('Lepas dari Favorit Pustaka', 'Unpin from Library Favorites')
                    : t('Sematkan ke Favorit Pustaka', 'Pin to Library Favorites')
                }
                className={`inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold transition ${
                  isPinned
                    ? 'border border-lampu/55 bg-lampu/15 text-lampu hover:bg-lampu/25'
                    : 'btn-2'
                }`}
              >
                <Pin className={`h-[17px] w-[17px] shrink-0 ${isPinned ? 'fill-lampu text-lampu' : ''}`} />
                <span>{isPinned ? t('Favorit', 'Pinned') : t('Semat', 'Pin')}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="btn-2 inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold"
              >
                <Share2 className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">
                  {seconds >= 60 ? t('Tantang', 'Dare') : t('Bagikan', 'Share')}
                </span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleReact('like')}
                aria-pressed={Boolean(myReaction.like)}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition ${
                  myReaction.like
                    ? 'bg-lampu text-[#1c1305]'
                    : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                }`}
              >
                <ThumbsUp className="h-4 w-4 shrink-0" />
                <span>
                  {t('Suka', 'Like')}
                  {reactions.likes > 0 ? ` · ${reactions.likes}` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleReact('scare')}
                aria-pressed={Boolean(myReaction.scare)}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition ${
                  myReaction.scare
                    ? 'bg-cabe text-white'
                    : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                }`}
              >
                {horrorGame ? (
                  <Ghost className="h-4 w-4 shrink-0" />
                ) : (
                  <Flame className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {horrorGame ? t('Seram', 'Scary') : t('Seru', 'Fun')}
                  {reactions.scares > 0 ? ` · ${reactions.scares}` : ''}
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleKartuNyali}
              disabled={cardBusy}
              className="btn-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold disabled:opacity-60"
            >
              <ImageIcon className="h-4 w-4 text-lampu" />
              {cardBusy
                ? t('Menyiapkan kartu…', 'Creating card…')
                : horrorGame
                  ? t('Bagikan Kartu Nyali (PNG)', 'Share Horror Card (PNG)')
                  : t('Bagikan Kartu Skor (PNG)', 'Share Score Card (PNG)')}
            </button>
            {game.supportUrl && (
              <a
                href={game.supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-lampu"
              >
                <Coffee className="h-4 w-4" />
                {game.supportLabel || t(`Dukung ${game.developer}`, `Support ${game.developer}`)}
              </a>
            )}
          </div>
        </div>

        <aside className={isTheaterLayout ? 'order-4 mt-6 w-full space-y-5 self-start lg:order-4 lg:col-start-2 lg:mt-2 lg:sticky lg:top-6' : 'order-4 mt-6 w-full space-y-5 self-start [@media(max-height:500px)]:col-span-2 lg:order-none lg:mt-0 lg:sticky lg:top-6'}>
          <section className="rounded-2xl bg-panel p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[17px] font-bold text-krem">{t('Pencapaian', 'Achievements')}</h2>
              <span className="text-[14px] text-redup tabular-nums">
                {t(`${ach.unlocked} dari ${ach.total}`, `${ach.unlocked} of ${ach.total}`)}
              </span>
            </div>
            <div className="mt-3 mb-5 h-2 rounded-full bg-garis">
              <div
                className="h-full rounded-full bg-lampu transition-all duration-500"
                style={{ width: `${(ach.unlocked / Math.max(1, ach.total)) * 100}%` }}
              />
            </div>
            <AchievementList game={game} />
          </section>

          <section className="rounded-2xl bg-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-[17px] font-bold text-krem">
                <Trophy className="h-4 w-4 text-lampu" />
                {t('Papan rekor', 'Leaderboard')}
              </h2>
              <span className="text-[13px] text-redup">Top 5</span>
            </div>
            {scores.length === 0 ? (
              <p className="mt-3 text-[14px] text-redup">
                {t(
                  'Belum ada rekor. Main minimal 1 menit untuk jadi yang pertama.',
                  'No records yet. Play at least 1 minute to set the first score.'
                )}
              </p>
            ) : (
              <ol className="mt-3 space-y-2 text-[14px]">
                {scores.map((s, i) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl bg-kayu/60 px-3 py-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-4 text-center font-bold text-lampu">{i + 1}</span>
                      <span className="truncate font-semibold text-krem">{s.playerName}</span>
                    </span>
                    <span className="shrink-0 text-[13px] text-redup tabular-nums">
                      {s.achievementsCount > 0 ? `${s.achievementsCount}🏆 · ` : ''}
                      {formatPlaytime(s.playtimeSeconds)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {seconds >= 60 ? (
              <form onSubmit={handleRecordScore} className="mt-3.5 flex gap-2">
                <input
                  type="text"
                  maxLength={30}
                  value={scoreName}
                  onChange={(e) => setScoreName(e.target.value)}
                  placeholder={t('Nama kamu', 'Your name')}
                  aria-label={t('Nama untuk papan rekor', 'Leaderboard name')}
                  className="min-w-0 flex-1 rounded-full border border-garis bg-kayu px-3.5 py-2 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[13px]"
                />
                <button
                  type="submit"
                  disabled={scoreBusy}
                  className="btn-main h-10 shrink-0 rounded-full px-4 text-[13px] font-bold disabled:opacity-50"
                >
                  {scoreBusy ? '…' : t('Catat', 'Submit')}
                </button>
              </form>
            ) : (
              <p className="mt-3 text-[13px] text-redup">
                {t('Main minimal 1 menit untuk ikut mencatat rekor.', 'Play at least 1 minute to submit your record.')}
              </p>
            )}
          </section>

          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex list-none items-center justify-between text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              {t('Info lain', 'More info')}
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <dl className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-teks [&_dt]:text-[14px] [&_dt]:text-redup">
              {game.contentWarning && (
                <div>
                  <dt>{t('Peringatan isi', 'Content warning')}</dt>
                  <dd>{game.contentWarning}</dd>
                </div>
              )}
              <div>
                <dt>{t('Suara', 'Audio')}</dt>
                <dd>{game.specs.audio}</dd>
              </div>
              <div>
                <dt>{t('Bahasa', 'Languages')}</dt>
                <dd>{game.languages.filter((l) => l.ui || l.audio || l.sub).map((l) => l.name).join(', ')}</dd>
              </div>
              <div>
                <dt>{t('Kesulitan', 'Difficulty')}</dt>
                <dd>
                  {night ? t('Mudah, Normal, Sulit, Mimpi Buruk', 'Easy, Normal, Hard, Nightmare') : game.difficultyLabel}
                  {game.endingsLabel ? ` · ${game.endingsLabel}` : ''}
                </dd>
              </div>
              <div>
                <dt>{t('Perangkat', 'System')}</dt>
                <dd>{game.specs.minSystem ?? game.specs.platforms.join(', ')}</dd>
              </div>
              <div>
                <dt>{t('Pembuat', 'Developer')}</dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => navigateStudio(studioSlug(game.developer))}
                    className="text-left text-lampu hover:underline"
                  >
                    {game.developer}
                  </button>
                  , {game.releaseDate}
                </dd>
              </div>
              {game.changelog[0] && (
                <div>
                  <dt>
                    {t(
                      `Pembaruan ${game.changelog[0].version}, ${game.changelog[0].date}`,
                      `Update ${game.changelog[0].version}, ${game.changelog[0].date}`
                    )}
                  </dt>
                  <dd>
                    <ul className="list-disc space-y-1 pl-5">
                      {game.changelog[0].highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </details>
          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex list-none items-center justify-between text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <Code2 className="h-4 w-4 text-lampu" />
                {t('Sematkan di blog / web (Embed)', 'Embed on your site')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-[13px] leading-relaxed text-redup">
              {t(
                'Tempel kode HTML ini untuk menampilkan game ini di blog, artikel, atau halaman komunitasmu:',
                'Paste this HTML snippet to embed this game on your blog or community page:'
              )}
            </p>
            <pre className="mt-2.5 max-h-32 overflow-x-auto rounded-xl bg-kayu p-3 text-[11px] leading-relaxed text-teks">
              <code>{embedCode}</code>
            </pre>
            <button
              type="button"
              onClick={handleCopyEmbed}
              className="btn-2 mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold"
            >
              <Copy className="h-3.5 w-3.5" />
              {t('Salin kode embed', 'Copy embed code')}
            </button>
          </details>
        </aside>
        </div>
      </div>

      {(seriesNeighbors.prev || seriesNeighbors.next) && (
        <section aria-label={t('Navigasi seri', 'Series navigation')} className="mt-12 rounded-2xl bg-panel p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 text-[13px] text-redup">
            <span className="font-bold text-lampu">{seriesNeighbors.seriesName}</span>
            <span className="tabular-nums">
              {t('Judul', 'Entry')} {seriesNeighbors.index} / {seriesNeighbors.total}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {seriesNeighbors.prev ? (
              <GameLink
                slug={seriesNeighbors.prev.slug}
                className="flex items-center gap-3 rounded-xl bg-kayu/70 p-3 transition hover:bg-panel2"
              >
                <ChevronLeft className="h-5 w-5 shrink-0 text-lampu" />
                <span className="min-w-0">
                  <span className="block text-[12px] text-redup">{t('Sebelumnya', 'Previous')}</span>
                  <span className="block truncate text-[15px] font-bold text-krem">{seriesNeighbors.prev.title}</span>
                </span>
              </GameLink>
            ) : (
              <div className="hidden sm:block" />
            )}
            {seriesNeighbors.next && (
              <GameLink
                slug={seriesNeighbors.next.slug}
                className="flex items-center justify-end gap-3 rounded-xl bg-kayu/70 p-3 text-right transition hover:bg-panel2"
              >
                <span className="min-w-0">
                  <span className="block text-[12px] text-redup">{t('Berikutnya', 'Next')}</span>
                  <span className="block truncate text-[15px] font-bold text-krem">{seriesNeighbors.next.title}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-lampu" />
              </GameLink>
            )}
          </div>
        </section>
      )}

      <section className="mt-14">
        <h2 className={`${H2} mb-4`}>{t('Habis ini main apa?', 'What to play next?')}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5">
          {nextGames.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </section>

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={slide.caption}
          onClick={() => setZoomed(false)}
          onTouchStart={onSwipeStart}
          onTouchEnd={onSwipeEnd}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3 bg-black/92 p-4"
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label={t('Tutup gambar', 'Close image')}
            className="btn-2 absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  move(-1);
                }}
                aria-label={t('Gambar sebelumnya', 'Previous image')}
                className="btn-2 absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  move(1);
                }}
                aria-label={t('Gambar berikutnya', 'Next image')}
                className="btn-2 absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <img
            src={slideImage(slide.src)}
            alt=""
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-full rounded-lg object-contain"
          />
          <p className="max-w-[70ch] text-center text-[15px] text-teks">
            {slides.length > 1 ? `${slideIdx + 1}/${slides.length} · ` : ''}
            {slide.caption}
          </p>
        </div>
      )}
    </div>
  );
};
