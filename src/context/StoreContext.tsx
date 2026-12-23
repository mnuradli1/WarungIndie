import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GAMES, HIDDEN_GAME_IDS } from '../data/games';
import { detectDevice, fetchAnalyticsSummary, trackEvent } from '../lib/analytics';
import {
  suitsDevice,
  type Game,
  type GameAchievement,
  type GameReview,
  type LibraryEntry,
  type LiveTelemetry,
} from '../types/game';

export type ActivePage = 'store' | 'library' | 'detail' | 'analytics';
export type LibraryTab = 'pustaka' | 'wishlist';

interface Route {
  page: ActivePage;
  slug: string | null;
  tab: LibraryTab;
}

/** Yang tampil di situs: bisa dimainkan di browser dan tidak sedang disembunyikan. */
const PLAYABLE_GAMES = GAMES.filter(
  (g) => Boolean(g.playUrl) && !HIDDEN_GAME_IDS.includes(g.id)
);

function parseHash(hash: string): Route {
  if (hash.startsWith('#game/')) {
    const slug = hash.slice('#game/'.length);
    if (PLAYABLE_GAMES.some((g) => g.slug === slug)) return { page: 'detail', slug, tab: 'pustaka' };
  }
  if (hash === '#library') return { page: 'library', slug: null, tab: 'pustaka' };
  if (hash === '#wishlist') return { page: 'library', slug: null, tab: 'wishlist' };
  if (hash === '#analytics') return { page: 'analytics', slug: null, tab: 'pustaka' };
  return { page: 'store', slug: null, tab: 'pustaka' };
}

export interface LiveGameStat {
  views: number;
  plays: number;
  playtimeSeconds: number;
}

interface StoreState {
  activePage: ActivePage;
  libraryTab: LibraryTab;
  selectedGameSlug: string | null;
  activePlayerGameId: string | null;
  wishlist: string[];
  library: Record<string, LibraryEntry>;
  unlockedAchievements: Record<string, string>;
  liveTelemetry: LiveTelemetry | null;
  achievementToast: { gameTitle: string; achievement: GameAchievement } | null;
  userReviews: Record<string, GameReview[]>;
  submitModalOpen: boolean;
  toastMessage: string | null;
}

interface StoreContextValue extends StoreState {
  games: Game[];
  isMobileDevice: boolean;
  liveGameStats: Record<string, LiveGameStat>;
  trendingGameIds: string[];
  onlineNow: number;
  recentlyPlayed: LibraryEntry[];
  navigateStore: () => void;
  navigateLibrary: () => void;
  navigateWishlist: () => void;
  openGameDetail: (slug: string) => void;
  launchWebGame: (gameId: string) => void;
  launchRandomWebGame: (matchDevice?: boolean) => void;
  closeWebGame: () => void;
  unlockAchievement: (gameId: string, achievementId: string) => void;
  toggleWishlist: (gameId: string) => void;
  addReview: (gameId: string, review: Omit<GameReview, 'id' | 'date'>) => void;
  incrementPlaytime: (gameId: string, deltaSeconds: number) => void;
  setSubmitModalOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  getGameAchievementProgress: (gameId: string) => { unlocked: number; total: number };
}

const STORAGE_KEY = 'warungindie_store_v6';

const defaultLibrary: Record<string, LibraryEntry> = {
  genggam: { gameId: 'genggam', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  hitung: { gameId: 'hitung', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'air-hitam': { gameId: 'air-hitam', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'jangan-padam': { gameId: 'jangan-padam', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'kandang-13': { gameId: 'kandang-13', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'jangan-bergerak': { gameId: 'jangan-bergerak', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  kiriman: { gameId: 'kiriman', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'kampung-kosong': { gameId: 'kampung-kosong', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  langsir: { gameId: 'langsir', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'malam-ketujuh': { gameId: 'malam-ketujuh', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'pos-ronda': { gameId: 'pos-ronda', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'dalang-terakhir': { gameId: 'dalang-terakhir', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'foto-arwah': { gameId: 'foto-arwah', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'masih-mengetik': { gameId: 'masih-mengetik', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'musim-giling': { gameId: 'musim-giling', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'ruang-pantau': { gameId: 'ruang-pantau', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'sumur-tua': { gameId: 'sumur-tua', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  jamuan: { gameId: 'jamuan', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  raga: { gameId: 'raga', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  sketsa: { gameId: 'sketsa', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'kamar-07-ketindihan': { gameId: 'kamar-07-ketindihan', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'kosan-meteran-mati': { gameId: 'kosan-meteran-mati', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'hp-hilang-kamar-07': { gameId: 'hp-hilang-kamar-07', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'cctv-pos-ronda': { gameId: 'cctv-pos-ronda', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'gang-buntu-0200': { gameId: 'gang-buntu-0200', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'ketindihan-0230': { gameId: 'ketindihan-0230', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'gema-bunker-belanda': { gameId: 'gema-bunker-belanda', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'sightjack-bangsal-13': { gameId: 'sightjack-bangsal-13', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'shift-kamar-jenazah': { gameId: 'shift-kamar-jenazah', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'meja-jelangkung-lilin': { gameId: 'meja-jelangkung-lilin', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'kereta-terakhir-06': { gameId: 'kereta-terakhir-06', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'siaran-996fm-malam': { gameId: 'siaran-996fm-malam', addedAt: '2026-12-23', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'lingkaran-lilin-coop': { gameId: 'lingkaran-lilin-coop', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'alas-roban-0100': { gameId: 'alas-roban-0100', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'angkringan-0200': { gameId: 'angkringan-0200', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'petak-umpet-boneka': { gameId: 'petak-umpet-boneka', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
};

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('warungindie_store_v1');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function playAchievementChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.36);
    });
  } catch {
    // ignore audio policy block
  }
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const persisted = useMemo(() => loadPersisted(), []);

  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const { page: activePage, slug: selectedGameSlug, tab: libraryTab } = route;
  const pendingScroll = useRef<number | null>(null);
  const closingPlayer = useRef(false);
  const [activePlayerGameId, setActivePlayerGameId] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(persisted?.wishlist ?? []);
  const [library, setLibrary] = useState<Record<string, LibraryEntry>>(
    persisted?.library ? { ...defaultLibrary, ...persisted.library } : defaultLibrary
  );
  const [unlockedAchievements, setUnlockedAchievements] = useState<Record<string, string>>(
    persisted?.unlockedAchievements ?? {}
  );
  const [liveTelemetry, setLiveTelemetry] = useState<LiveTelemetry | null>(null);
  const [achievementToast, setAchievementToast] = useState<{
    gameTitle: string;
    achievement: GameAchievement;
  } | null>(null);
  const [userReviews, setUserReviews] = useState<Record<string, GameReview[]>>(
    persisted?.userReviews ?? {}
  );
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(() => detectDevice() === 'mobile');
  const [liveGameStats, setLiveGameStats] = useState<Record<string, LiveGameStat>>({});
  const [trendingGameIds, setTrendingGameIds] = useState<string[]>([]);
  const [onlineNow, setOnlineNow] = useState<number>(0);

  useEffect(() => {
    const onResize = () => setIsMobileDevice(detectDevice() === 'mobile');
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Load real Cloudflare D1 play counts & trending badges for the storefront
  useEffect(() => {
    let active = true;
    fetchAnalyticsSummary('7d').then((res) => {
      if (!active || !res?.ok) return;
      const map: Record<string, LiveGameStat> = {};
      const topIds: string[] = [];
      for (const row of res.topGames || []) {
        const plays = (row.webPlays || 0) + (row.externalClicks || 0);
        map[row.gameId] = {
          views: row.views || 0,
          plays,
          playtimeSeconds: row.playtimeSeconds || 0,
        };
        if (plays > 0 || row.views > 0) topIds.push(row.gameId);
      }
      setLiveGameStats(map);
      setTrendingGameIds(topIds.slice(0, 5));
      setOnlineNow(res.summary?.onlineNow ?? 0);
    });
    return () => {
      active = false;
    };
  }, []);

  const recentlyPlayed = useMemo(() => {
    return Object.values(library)
      .filter(
        (entry) => entry.lastPlayedAt && PLAYABLE_GAMES.some((g) => g.id === entry.gameId)
      )
      .sort((a, b) => (b.lastPlayedAt || '').localeCompare(a.lastPlayedAt || ''))
      .slice(0, 4);
  }, [library]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          wishlist,
          library,
          unlockedAchievements,
          userReviews,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [wishlist, library, unlockedAchievements, userReviews]);

  const unlockAchievement = useCallback((gameId: string, achievementId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    const ach = game?.achievements.find((a) => a.id === achievementId);
    if (!game || !ach) return;

    setUnlockedAchievements((prev) => {
      if (prev[achievementId]) return prev;
      playAchievementChime();
      setAchievementToast({ gameTitle: game.title, achievement: ach });
      return {
        ...prev,
        [achievementId]: new Date().toISOString(),
      };
    });
  }, []);

  // Tutup game. Entri riwayat milik game ikut dibuang supaya Back tidak "kosong" sekali.
  const closeWebGame = useCallback(() => {
    setActivePlayerGameId(null);
    setLiveTelemetry(null);
    if (window.history.state?.player && !closingPlayer.current) {
      closingPlayer.current = true;
      window.history.back();
    }
  }, []);

  // Listen to WarungIndie Bridge SDK postMessage events from embedded games
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || data.source !== 'warungindie-bridge') return;

      if (data.type === 'WI_EXIT_TO_STORE') {
        closeWebGame();
      } else if (data.type === 'WI_TELEMETRY') {
        setLiveTelemetry({
          gameId: data.gameId,
          status: data.status,
          clock: data.clock,
          primaryLabel: data.primaryLabel,
          primaryValue: data.primaryValue,
          secondaryLabel: data.secondaryLabel,
          secondaryValue: data.secondaryValue,
        });
      } else if (data.type === 'WI_ACHIEVEMENT' && data.gameId && data.achievementId) {
        unlockAchievement(data.gameId, data.achievementId);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [unlockAchievement, closeWebGame]);

  useEffect(() => {
    if (!achievementToast) return;
    const t = setTimeout(() => setAchievementToast(null), 4600);
    return () => clearTimeout(t);
  }, [achievementToast]);

  // Riwayat browser: Back/Forward berpindah halaman di dalam situs, dan Back menutup game.
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.history.replaceState(null, '', window.location.href);
    trackEvent('pageview', { page: window.location.hash || '#store' });

    const onPopState = (e: PopStateEvent) => {
      closingPlayer.current = false;
      setActivePlayerGameId(e.state?.player ?? null);
      setLiveTelemetry(null);
      pendingScroll.current = e.state?.scrollY ?? 0;
      setRoute(parseHash(window.location.hash));
    };
    const hb = setInterval(() => {
      if (!document.hidden) trackEvent('heartbeat', { page: window.location.hash || '#store' });
    }, 120000);
    window.addEventListener('popstate', onPopState);
    return () => {
      clearInterval(hb);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useLayoutEffect(() => {
    if (pendingScroll.current === null) return;
    window.scrollTo({ top: pendingScroll.current, behavior: 'instant' });
    pendingScroll.current = null;
  }, [route]);

  const goTo = (hash: string, gameId?: string) => {
    const url = hash === '#store' ? '#' : hash;
    if (window.history.state?.player) {
      // Pindah halaman dari dalam game: entri game diganti, bukan ditumpuk.
      window.history.replaceState(null, '', url);
    } else if ((window.location.hash || '#') !== url) {
      window.history.replaceState({ scrollY: window.scrollY }, '', window.location.href);
      window.history.pushState(null, '', url);
    }
    setActivePlayerGameId(null);
    setLiveTelemetry(null);
    pendingScroll.current = 0;
    setRoute(parseHash(url));
    trackEvent('pageview', { page: hash, gameId });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const navigateStore = () => goTo('#store');
  const navigateLibrary = () => goTo('#library');
  const navigateWishlist = () => goTo('#wishlist');

  const openGameDetail = (slug: string) => {
    const g = PLAYABLE_GAMES.find((x) => x.slug === slug);
    if (!g) return;
    goTo(`#game/${slug}`, g.id);
    trackEvent('view_game', { page: `#game/${slug}`, gameId: g.id });
  };

  const launchRandomWebGame = (matchDevice = false) => {
    const pool = PLAYABLE_GAMES.filter((g) => {
      if (matchDevice) {
        return suitsDevice(g, isMobileDevice ? 'mobile' : 'desktop');
      }
      return true;
    });
    const list = pool.length > 0 ? pool : PLAYABLE_GAMES;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) {
      showToast(`Malam ini: ${pick.title}`);
      launchWebGame(pick.id);
    }
  };

  const launchWebGame = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game?.playUrl) return;
    trackEvent('play_web', { page: '#arcade', gameId });
    setLiveTelemetry(null);
    setLibrary((prev) => {
      const existing = prev[gameId];
      return {
        ...prev,
        [gameId]: {
          gameId,
          addedAt: existing?.addedAt ?? new Date().toISOString().slice(0, 10),
          ownedEdition: existing?.ownedEdition ?? 'web-free',
          playtimeSeconds: existing?.playtimeSeconds ?? 0,
          lastPlayedAt: new Date().toISOString(),
        },
      };
    });
    if (window.history.state?.player) {
      window.history.replaceState({ player: gameId }, '', window.location.href);
    } else {
      window.history.replaceState({ scrollY: window.scrollY }, '', window.location.href);
      window.history.pushState({ player: gameId }, '', window.location.href);
    }
    setActivePlayerGameId(gameId);
  };

  const toggleWishlist = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    setWishlist((prev) => {
      if (prev.includes(gameId)) {
        if (game) showToast(`"${game.title}" dihapus dari Wishlist.`);
        return prev.filter((id) => id !== gameId);
      }
      if (game) showToast(`"${game.title}" disimpan ke Wishlist!`);
      return [...prev, gameId];
    });
  };

  const addReview = (gameId: string, review: Omit<GameReview, 'id' | 'date'>) => {
    const newRev: GameReview = {
      ...review,
      id: `user-rev-${Date.now()}`,
      date: 'Baru saja',
    };
    setUserReviews((prev) => ({
      ...prev,
      [gameId]: [newRev, ...(prev[gameId] ?? [])],
    }));
    showToast('Ulasan kamu berhasil dipublikasikan!');
  };

  const incrementPlaytime = (gameId: string, deltaSeconds: number) => {
    setLibrary((prev) => {
      const curr = prev[gameId];
      if (!curr) return prev;
      return {
        ...prev,
        [gameId]: {
          ...curr,
          playtimeSeconds: curr.playtimeSeconds + deltaSeconds,
          lastPlayedAt: new Date().toISOString(),
        },
      };
    });
  };


  const getGameAchievementProgress = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game) return { unlocked: 0, total: 0 };
    const unlocked = game.achievements.filter((a) => Boolean(unlockedAchievements[a.id])).length;
    return { unlocked, total: game.achievements.length };
  };

  return (
    <StoreContext.Provider
      value={{
        games: PLAYABLE_GAMES,
        isMobileDevice,
        liveGameStats,
        trendingGameIds,
        onlineNow,
        recentlyPlayed,
        activePage,
        libraryTab,
        selectedGameSlug,
        activePlayerGameId,
        wishlist,
        library,
        unlockedAchievements,
        liveTelemetry,
        achievementToast,
        userReviews,
        submitModalOpen,
        toastMessage,
        navigateStore,
        navigateLibrary,
        navigateWishlist,
        openGameDetail,
        launchWebGame,
        launchRandomWebGame,
        closeWebGame,
        unlockAchievement,
        toggleWishlist,
        addReview,
        incrementPlaytime,
        setSubmitModalOpen,
        showToast,
        getGameAchievementProgress,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
