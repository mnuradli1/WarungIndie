import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { GAMES, HORROR_ANTHOLOGY_BUNDLE } from '../data/games';
import { detectDevice, fetchAnalyticsSummary, trackEvent } from '../lib/analytics';
import type {
  CartItem,
  Game,
  GameAchievement,
  GameReview,
  LibraryEntry,
  LiveTelemetry,
} from '../types/game';

export type ActivePage = 'store' | 'web-arcade' | 'library' | 'detail' | 'analytics';

export interface LiveGameStat {
  views: number;
  plays: number;
  playtimeSeconds: number;
}

interface StoreState {
  activePage: ActivePage;
  selectedGameSlug: string | null;
  activePlayerGameId: string | null;
  cart: CartItem[];
  wishlist: string[];
  library: Record<string, LibraryEntry>;
  unlockedAchievements: Record<string, string>;
  liveTelemetry: LiveTelemetry | null;
  achievementToast: { gameTitle: string; achievement: GameAchievement } | null;
  walletBalance: number;
  userReviews: Record<string, GameReview[]>;
  cartOpen: boolean;
  submitModalOpen: boolean;
  toastMessage: string | null;
}

interface StoreContextValue extends StoreState {
  games: Game[];
  bundle: typeof HORROR_ANTHOLOGY_BUNDLE;
  isMobileDevice: boolean;
  selectedDeveloper: string | null;
  liveGameStats: Record<string, LiveGameStat>;
  trendingGameIds: string[];
  onlineNow: number;
  recentlyPlayed: LibraryEntry[];
  navigateStore: () => void;
  navigateWebArcade: () => void;
  navigateLibrary: () => void;
  navigateAnalytics: () => void;
  filterByDeveloper: (developer: string | null) => void;
  openGameDetail: (slug: string) => void;
  launchWebGame: (gameId: string) => void;
  launchRandomWebGame: (matchDevice?: boolean) => void;
  trackExternalPlay: (gameId: string) => void;
  closeWebGame: () => void;
  unlockAchievement: (gameId: string, achievementId: string) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  toggleWishlist: (gameId: string) => void;
  addFreeGameToLibrary: (gameId: string) => void;
  checkoutCart: (paymentMethod: string) => { ok: boolean; message: string };
  addReview: (gameId: string, review: Omit<GameReview, 'id' | 'date'>) => void;
  incrementPlaytime: (gameId: string, deltaSeconds: number) => void;
  setCartOpen: (open: boolean) => void;
  setSubmitModalOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  isOwnedPaid: (gameId: string) => boolean;
  isInLibrary: (gameId: string) => boolean;
  isInCart: (id: string) => boolean;
  getGameAchievementProgress: (gameId: string) => { unlocked: number; total: number };
}

const STORAGE_KEY = 'warungindie_store_v5';

const defaultLibrary: Record<string, LibraryEntry> = {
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

  const [activePage, setActivePage] = useState<ActivePage>('store');
  const [selectedGameSlug, setSelectedGameSlug] = useState<string | null>(null);
  const [activePlayerGameId, setActivePlayerGameId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(persisted?.cart ?? []);
  const [wishlist, setWishlist] = useState<string[]>(persisted?.wishlist ?? ['warung-kopi-malam']);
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
  const [walletBalance, setWalletBalance] = useState<number>(persisted?.walletBalance ?? 250000);
  const [userReviews, setUserReviews] = useState<Record<string, GameReview[]>>(
    persisted?.userReviews ?? {}
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedDeveloper, setSelectedDeveloper] = useState<string | null>(null);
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
      .filter((entry) => Boolean(entry.lastPlayedAt))
      .sort((a, b) => (b.lastPlayedAt || '').localeCompare(a.lastPlayedAt || ''))
      .slice(0, 4);
  }, [library]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart,
          wishlist,
          library,
          unlockedAchievements,
          walletBalance,
          userReviews,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [cart, wishlist, library, unlockedAchievements, walletBalance, userReviews]);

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

  // Listen to WarungIndie Bridge SDK postMessage events from embedded games
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || data.source !== 'warungindie-bridge') return;

      if (data.type === 'WI_EXIT_TO_STORE') {
        setActivePlayerGameId(null);
        setLiveTelemetry(null);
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
  }, [unlockAchievement]);

  useEffect(() => {
    if (!achievementToast) return;
    const t = setTimeout(() => setAchievementToast(null), 4600);
    return () => clearTimeout(t);
  }, [achievementToast]);

  // Sync URL hash lightly for deep linking (#game/slug)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#game/')) {
        const slug = hash.replace('#game/', '');
        if (GAMES.some((g) => g.slug === slug)) {
          setSelectedGameSlug(slug);
          setActivePage('detail');
        }
      } else if (hash === '#library') {
        setActivePage('library');
      } else if (hash === '#arcade') {
        setActivePage('web-arcade');
      } else if (hash === '#analytics') {
        setActivePage('analytics');
      }
    };
    handleHash();
    trackEvent('pageview', { page: window.location.hash || '#store' });
    const hb = setInterval(() => {
      if (!document.hidden) trackEvent('heartbeat', { page: window.location.hash || '#store' });
    }, 120000);
    window.addEventListener('hashchange', handleHash);
    return () => {
      clearInterval(hb);
      window.removeEventListener('hashchange', handleHash);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const navigateStore = () => {
    setActivePage('store');
    setSelectedGameSlug(null);
    window.history.replaceState(null, '', '#');
    trackEvent('pageview', { page: '#store' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filterByDeveloper = (developer: string | null) => {
    setSelectedDeveloper(developer);
    if (developer) {
      setActivePage('store');
      setSelectedGameSlug(null);
      window.history.replaceState(null, '', '#');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Menampilkan katalog dari ${developer}`);
    }
  };

  const launchRandomWebGame = (matchDevice = false) => {
    const pool = GAMES.filter((g) => {
      if (!g.playUrl) return false;
      if (matchDevice) {
        return isMobileDevice
          ? g.deviceOptimization === 'mobile'
          : g.deviceOptimization === 'desktop';
      }
      return true;
    });
    const list = pool.length > 0 ? pool : GAMES.filter((g) => Boolean(g.playUrl));
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) {
      showToast(`🎲 Horror Roulette memilih: ${pick.title}!`);
      launchWebGame(pick.id);
    }
  };

  const navigateWebArcade = () => {
    setActivePage('web-arcade');
    setSelectedGameSlug(null);
    window.history.replaceState(null, '', '#arcade');
    trackEvent('pageview', { page: '#arcade' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateLibrary = () => {
    setActivePage('library');
    setSelectedGameSlug(null);
    window.history.replaceState(null, '', '#library');
    trackEvent('pageview', { page: '#library' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateAnalytics = () => {
    setActivePage('analytics');
    setSelectedGameSlug(null);
    window.history.replaceState(null, '', '#analytics');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGameDetail = (slug: string) => {
    setSelectedGameSlug(slug);
    setActivePage('detail');
    window.history.replaceState(null, '', `#game/${slug}`);
    const g = GAMES.find((x) => x.slug === slug);
    trackEvent('pageview', { page: `#game/${slug}`, gameId: g?.id });
    if (g) trackEvent('view_game', { page: `#game/${slug}`, gameId: g.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const trackExternalPlay = (gameId: string) => {
    trackEvent('click_external', { page: window.location.hash || '#store', gameId });
  };

  const launchWebGame = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game?.playUrl) {
      showToast('Game ini belum memiliki versi browser — tersedia dalam versi unduh.');
      return;
    }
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
    setActivePlayerGameId(gameId);
  };

  const closeWebGame = () => {
    setActivePlayerGameId(null);
    setLiveTelemetry(null);
  };

  const addToCart = (item: CartItem) => {
    if (cart.some((c) => c.id === item.id)) {
      setCartOpen(true);
      return;
    }
    setCart((prev) => [...prev, item]);
    trackEvent('add_cart', { gameId: item.id });
    showToast(`"${item.title}" ditambahkan ke keranjang.`);
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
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

  const addFreeGameToLibrary = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    setLibrary((prev) => ({
      ...prev,
      [gameId]: prev[gameId] ?? {
        gameId,
        addedAt: new Date().toISOString().slice(0, 10),
        ownedEdition: 'web-free',
        playtimeSeconds: 0,
      },
    }));
    if (game) showToast(`"${game.title}" ditambahkan ke Pustaka kamu!`);
  };

  const checkoutCart = (paymentMethod: string) => {
    const total = cart.reduce((sum, item) => sum + item.priceIdr, 0);
    if (cart.length === 0) return { ok: false, message: 'Keranjang masih kosong.' };

    if (paymentMethod === 'saldo' && walletBalance < total) {
      return {
        ok: false,
        message: 'WarungSaldo tidak mencukupi. Pilih metode QRIS / E-Wallet untuk simulasi instan.',
      };
    }

    if (paymentMethod === 'saldo') {
      setWalletBalance((b) => b - total);
    }

    const nowDate = new Date().toISOString().slice(0, 10);
    setLibrary((prev) => {
      const next = { ...prev };
      for (const item of cart) {
        if (item.type === 'bundle' && item.id === HORROR_ANTHOLOGY_BUNDLE.id) {
          for (const gid of HORROR_ANTHOLOGY_BUNDLE.gameIds) {
            next[gid] = {
              gameId: gid,
              addedAt: next[gid]?.addedAt ?? nowDate,
              ownedEdition: 'supporter-paid',
              playtimeSeconds: next[gid]?.playtimeSeconds ?? 0,
              lastPlayedAt: next[gid]?.lastPlayedAt,
            };
          }
        } else {
          next[item.id] = {
            gameId: item.id,
            addedAt: next[item.id]?.addedAt ?? nowDate,
            ownedEdition: 'supporter-paid',
            playtimeSeconds: next[item.id]?.playtimeSeconds ?? 0,
            lastPlayedAt: next[item.id]?.lastPlayedAt,
          };
        }
      }
      return next;
    });

    for (const item of cart) {
      trackEvent('checkout', { gameId: item.id, valueNum: item.priceIdr });
    }
    setCart([]);
    showToast('Pembayaran berhasil! Semua item sudah aktif di Pustaka kamu.');
    return { ok: true, message: 'Transaksi berhasil! Game telah ditambahkan ke Pustaka.' };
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

  const isOwnedPaid = (gameId: string) => library[gameId]?.ownedEdition === 'supporter-paid';
  const isInLibrary = (gameId: string) => Boolean(library[gameId]);
  const isInCart = (id: string) => cart.some((c) => c.id === id);

  const getGameAchievementProgress = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game) return { unlocked: 0, total: 0 };
    const unlocked = game.achievements.filter((a) => Boolean(unlockedAchievements[a.id])).length;
    return { unlocked, total: game.achievements.length };
  };

  return (
    <StoreContext.Provider
      value={{
        games: GAMES,
        bundle: HORROR_ANTHOLOGY_BUNDLE,
        isMobileDevice,
        selectedDeveloper,
        liveGameStats,
        trendingGameIds,
        onlineNow,
        recentlyPlayed,
        activePage,
        selectedGameSlug,
        activePlayerGameId,
        cart,
        wishlist,
        library,
        unlockedAchievements,
        liveTelemetry,
        achievementToast,
        walletBalance,
        userReviews,
        cartOpen,
        submitModalOpen,
        toastMessage,
        navigateStore,
        navigateWebArcade,
        navigateLibrary,
        navigateAnalytics,
        filterByDeveloper,
        openGameDetail,
        launchWebGame,
        launchRandomWebGame,
        trackExternalPlay,
        closeWebGame,
        unlockAchievement,
        addToCart,
        removeFromCart,
        toggleWishlist,
        addFreeGameToLibrary,
        checkoutCart,
        addReview,
        incrementPlaytime,
        setCartOpen,
        setSubmitModalOpen,
        showToast,
        isOwnedPaid,
        isInLibrary,
        isInCart,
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
