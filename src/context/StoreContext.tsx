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
import { GAMES, PLAYABLE_GAMES } from '../data/games';
import { nightGame } from '../lib/useNightFrame';
import { detectDeviceClass, type DeviceClass } from '../lib/device';
import { fetchPublicStats, trackEvent } from '../lib/analytics';
import {
  fetchCloudSave,
  fetchMe,
  logoutUser,
  pushCloudSave,
  type AuthUser,
} from '../lib/authApi';
import { fetchAllReactions, type GameReactionCounts } from '../lib/communityApi';
import { findCollectionBySlug } from '../lib/collections';
import { readUiLang, writeUiLang, type UiLang } from '../lib/i18n';
import { MARATHON_PLAYLISTS } from '../lib/marathon';
import {
  getDailyChallenge,
  readStreak,
  recordDailyCompletion,
  type DailyChallenge,
  type StreakState,
} from '../lib/dailyChallenge';
import { pageFromUrl, urlForPage } from '../lib/route';
import { buildCloudBundleJson, mergeCloudBundleJson } from '../lib/saveTransfer';
import { findStudioBySlug } from '../lib/studios';
import { playAchievementChime, playSoftPop } from '../lib/uiSound';
import {
  suitsDevice,
  type Game,
  type GameAchievement,
  type LibraryEntry,
  type LiveTelemetry,
} from '../types/game';

export type ActivePage = 'store' | 'library' | 'detail' | 'analytics' | 'profile';
export type LibraryTab = 'pustaka' | 'wishlist';

interface Route {
  page: ActivePage;
  slug: string | null;
  collectionSlug: string | null;
  studioSlug: string | null;
  profileUsername: string | null;
  tab: LibraryTab;
}

function parsePage(page: string): Route {
  if (page.startsWith('#game/')) {
    const slug = page.slice('#game/'.length);
    if (PLAYABLE_GAMES.some((g) => g.slug === slug)) {
      return { page: 'detail', slug, collectionSlug: null, studioSlug: null, profileUsername: null, tab: 'pustaka' };
    }
  }
  if (page.startsWith('#u/')) {
    const username = page.slice('#u/'.length).trim().toLowerCase();
    if (/^[a-z0-9._-]{3,24}$/.test(username) && !username.includes('..')) {
      return { page: 'profile', slug: null, collectionSlug: null, studioSlug: null, profileUsername: username, tab: 'pustaka' };
    }
  }
  if (page.startsWith('#koleksi/')) {
    const col = page.slice('#koleksi/'.length);
    if (findCollectionBySlug(col)) {
      return { page: 'store', slug: null, collectionSlug: col, studioSlug: null, profileUsername: null, tab: 'pustaka' };
    }
  }
  if (page.startsWith('#studio/')) {
    const st = page.slice('#studio/'.length);
    if (findStudioBySlug(PLAYABLE_GAMES, st)) {
      return { page: 'store', slug: null, collectionSlug: null, studioSlug: st, profileUsername: null, tab: 'pustaka' };
    }
  }
  if (page === '#library') return { page: 'library', slug: null, collectionSlug: null, studioSlug: null, profileUsername: null, tab: 'pustaka' };
  if (page === '#wishlist') return { page: 'library', slug: null, collectionSlug: null, studioSlug: null, profileUsername: null, tab: 'wishlist' };
  if (page === '#analytics') return { page: 'analytics', slug: null, collectionSlug: null, studioSlug: null, profileUsername: null, tab: 'pustaka' };
  return { page: 'store', slug: null, collectionSlug: null, studioSlug: null, profileUsername: null, tab: 'pustaka' };
}

export interface LiveGameStat {
  views: number;
  plays: number;
  playtimeSeconds: number;
}

export interface ActiveMarathon {
  id: string;
  title: string;
  gameIds: string[];
  index: number;
}

interface StoreState {
  activePage: ActivePage;
  libraryTab: LibraryTab;
  selectedGameSlug: string | null;
  activeCollectionSlug: string | null;
  activeStudioSlug: string | null;
  activeProfileUsername: string | null;
  activePlayerGameId: string | null;
  wishlist: string[];
  pinnedGames: string[];
  library: Record<string, LibraryEntry>;
  unlockedAchievements: Record<string, string>;
  liveTelemetry: LiveTelemetry | null;
  achievementToast: { gameTitle: string; achievement: GameAchievement } | null;
  submitModalOpen: boolean;
  toastMessage: string | null;
}

interface StoreContextValue extends StoreState {
  games: Game[];
  deviceClass: DeviceClass;
  isMobileDevice: boolean;
  isTabletDevice: boolean;
  searchFocusCount: number;
  focusSearch: () => void;
  catalogQueryRequest: { query: string; seq: number } | null;
  searchCatalogTag: (query: string) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  liveGameStats: Record<string, LiveGameStat>;
  onlineNow: number;
  liveReactions: Record<string, GameReactionCounts>;
  dailyChallenge: DailyChallenge | null;
  streak: StreakState;
  activeMarathon: ActiveMarathon | null;
  lang: UiLang;
  t: (idText: string, enText: string) => string;
  toggleLang: () => void;
  user: AuthUser | null;
  authLoading: boolean;
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  cloudUpdatedAt: number | null;
  openAuthModal: (mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  completeAuth: (
    user: AuthUser,
    opts?: { cloudSave?: string | null; cloudUpdatedAt?: number | null; fromSignup?: boolean }
  ) => void;
  updateLocalUser: (user: AuthUser) => void;
  logoutAccount: () => Promise<void>;
  syncCloudNow: (silent?: boolean) => Promise<void>;
  startMarathon: (playlistId: string) => void;
  nextMarathonGame: () => void;
  clearMarathon: () => void;
  recentlyPlayed: LibraryEntry[];
  navigateStore: () => void;
  navigateCollection: (slug: string) => void;
  navigateStudio: (slug: string) => void;
  navigateProfile: (username: string) => void;
  navigateLibrary: () => void;
  navigateWishlist: () => void;
  openGameDetail: (slug: string) => void;
  reloadPersistedProgress: () => void;
  refreshReactions: () => void;
  launchWebGame: (gameId: string) => void;
  switchWebGame: (gameId: string) => void;
  launchRandomWebGame: (matchDevice?: boolean) => void;
  closeWebGame: () => void;
  unlockAchievement: (gameId: string, achievementId: string) => void;
  toggleWishlist: (gameId: string) => void;
  togglePinnedGame: (gameId: string) => void;
  incrementPlaytime: (gameId: string, deltaSeconds: number) => void;
  setSubmitModalOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  getGameAchievementProgress: (gameId: string) => { unlocked: number; total: number };
}

const STORAGE_KEY = 'warungindie_store_v7';

const defaultLibrary: Record<string, LibraryEntry> = {
  'rantang-goyang': { gameId: 'rantang-goyang', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'sebelum-apes': { gameId: 'sebelum-apes', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  cekrek: { gameId: 'cekrek', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'saksi-warung': { gameId: 'saksi-warung', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'silat-sambil-ngantar': { gameId: 'silat-sambil-ngantar', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'warung-jam-dua-belas': { gameId: 'warung-jam-dua-belas', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'pulang-duluan': { gameId: 'pulang-duluan', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'masih-muat': { gameId: 'masih-muat', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'pak-rt-tolong': { gameId: 'pak-rt-tolong', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'pindahan-kos': { gameId: 'pindahan-kos', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'salah-urutan': { gameId: 'salah-urutan', addedAt: '2026-12-31', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'archipelago-wild-gp': { gameId: 'archipelago-wild-gp', addedAt: '2026-12-28', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'age-of-war-chronicles': { gameId: 'age-of-war-chronicles', addedAt: '2026-12-28', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'age-of-war-chronicles-2d': { gameId: 'age-of-war-chronicles-2d', addedAt: '2026-12-28', ownedEdition: 'web-free', playtimeSeconds: 0 },
  '8-detik': { gameId: '8-detik', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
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
  'sketsa-versi-1': { gameId: 'sketsa-versi-1', addedAt: '2026-12-27', ownedEdition: 'web-free', playtimeSeconds: 0 },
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
  'taman-satwa-kalang': { gameId: 'taman-satwa-kalang', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
  'jakarta-berdarah': { gameId: 'jakarta-berdarah', addedAt: '2026-12-24', ownedEdition: 'web-free', playtimeSeconds: 0 },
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

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const persisted = useMemo(() => loadPersisted(), []);

  const [route, setRoute] = useState<Route>(() => parsePage(pageFromUrl()));
  const {
    page: activePage,
    slug: selectedGameSlug,
    collectionSlug: activeCollectionSlug,
    studioSlug: activeStudioSlug,
    profileUsername: activeProfileUsername,
    tab: libraryTab,
  } = route;
  const pendingScroll = useRef<number | null>(null);
  const closingPlayer = useRef(false);
  const [activePlayerGameId, setActivePlayerGameId] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(persisted?.wishlist ?? []);
  const [pinnedGames, setPinnedGames] = useState<string[]>(
    Array.isArray(persisted?.pinnedGames) ? persisted.pinnedGames : []
  );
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
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deviceClass, setDeviceClass] = useState<DeviceClass>(() => detectDeviceClass());
  const isMobileDevice = deviceClass === 'mobile';
  const isTabletDevice = deviceClass === 'tablet';
  const [searchFocusCount, setSearchFocusCount] = useState(0);
  const focusSearch = useCallback(() => setSearchFocusCount((n) => n + 1), []);
  const [catalogQueryRequest, setCatalogQueryRequest] = useState<{ query: string; seq: number } | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [liveGameStats, setLiveGameStats] = useState<Record<string, LiveGameStat>>({});
  const [onlineNow, setOnlineNow] = useState(0);
  const [liveReactions, setLiveReactions] = useState<Record<string, GameReactionCounts>>({});
  const [streak, setStreak] = useState<StreakState>(() => readStreak());
  const [activeMarathon, setActiveMarathon] = useState<ActiveMarathon | null>(null);
  const [lang, setLang] = useState<UiLang>(() => readUiLang());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [cloudUpdatedAt, setCloudUpdatedAt] = useState<number | null>(null);
  const cloudReadyRef = useRef(false);
  const prevPlayerRef = useRef<string | null>(null);
  const dailyChallenge = useMemo(() => getDailyChallenge(PLAYABLE_GAMES), []);
  const dailyStartSecondsRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: UiLang = prev === 'id' ? 'en' : 'id';
      writeUiLang(next);
      return next;
    });
  }, []);

  const t = useCallback((idText: string, enText: string) => (lang === 'en' ? enText : idText), [lang]);

  useEffect(() => {
    const onResize = () => setDeviceClass(detectDeviceClass());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  }, []);

  // Angka main 7 hari terakhir dan reaksi pemain untuk beranda & halaman game
  const refreshReactions = useCallback(() => {
    fetchAllReactions().then(setLiveReactions);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicStats().then(({ games: rows, onlineNow: online }) => {
      if (!active) return;
      setLiveGameStats(Object.fromEntries(rows.map((r) => [r.gameId, r])));
      setOnlineNow(online);
    });
    fetchAllReactions().then((map) => {
      if (active) setLiveReactions(map);
    });
    return () => {
      active = false;
    };
  }, []);

  // Pantau penyelesaian Tantangan Malam Ini (bermain >= 3 menit di sesi hari ini atau buka 1 pencapaian)
  useEffect(() => {
    if (!dailyChallenge) return;
    if (activePlayerGameId === dailyChallenge.game.id) {
      if (dailyStartSecondsRef.current === null) {
        dailyStartSecondsRef.current = library[dailyChallenge.game.id]?.playtimeSeconds ?? 0;
      }
      const playedNow = (library[dailyChallenge.game.id]?.playtimeSeconds ?? 0) - dailyStartSecondsRef.current;
      const unlockedToday = dailyChallenge.game.achievements.some((a) => {
        const ts = unlockedAchievements[a.id];
        return ts ? ts.slice(0, 10) === dailyChallenge.dayKey : false;
      });
      if (
        streak.lastCompletedDay !== dailyChallenge.dayKey &&
        (playedNow >= dailyChallenge.targetSeconds || unlockedToday)
      ) {
        const { state, newlyCompleted } = recordDailyCompletion(dailyChallenge.dayKey);
        setStreak(state);
        if (newlyCompleted) {
          setToastMessage(
            lang === 'en'
              ? `Daily mission done. ${state.current}-night streak.`
              : `Misi malam selesai. Streak ${state.current} malam beruntun.`
          );
        }
      }
    } else {
      dailyStartSecondsRef.current = null;
    }
  }, [activePlayerGameId, library, unlockedAchievements, dailyChallenge, streak.lastCompletedDay, lang]);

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
          pinnedGames,
          library,
          unlockedAchievements,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [wishlist, pinnedGames, library, unlockedAchievements]);

  const unlockAchievement = useCallback((gameId: string, achievementId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    const ach = game?.achievements.find((a) => a.id === achievementId);
    if (!game || !ach) return;

    setUnlockedAchievements((prev) => {
      if (prev[achievementId]) return prev;
      playAchievementChime(ach.rarity);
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
    const localGames = new Set(GAMES.filter(g => nightGame(g.playUrl)).map(g => g.id));
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || data.source !== 'warungindie-bridge') return;
      if (localGames.has(data.gameId)) {
        if (ev.origin !== location.origin || !ev.source) return;
        const frames = document.querySelectorAll<HTMLIFrameElement>('iframe[data-night-game]');
        if (!Array.from(frames).some(f => f.contentWindow === ev.source && f.dataset.nightGame === data.gameId)) return;
      }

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
    // Rapikan alamat: /#game/<slug> menjadi /g/<slug>/, dan alamat yang tidak dikenal menjadi beranda.
    const parsedInitial = parsePage(pageFromUrl());
    const page =
      parsedInitial.page === 'store' && !parsedInitial.collectionSlug && !parsedInitial.studioSlug
        ? '#store'
        : pageFromUrl();
    const [path, hash] = urlForPage(page).split('#');
    window.history.replaceState(null, '', path + window.location.search + (hash ? `#${hash}` : ''));
    trackEvent('pageview', { page });

    const onPopState = (e: PopStateEvent) => {
      closingPlayer.current = false;
      setActivePlayerGameId(e.state?.player ?? null);
      setLiveTelemetry(null);
      pendingScroll.current = e.state?.scrollY ?? 0;
      setRoute(parsePage(pageFromUrl()));
    };
    const hb = setInterval(() => {
      if (!document.hidden) trackEvent('heartbeat', { page: pageFromUrl() });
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

  const goTo = (page: string, gameId?: string) => {
    const url = urlForPage(page);
    if (window.history.state?.player) {
      // Pindah halaman dari dalam game: entri game diganti, bukan ditumpuk.
      window.history.replaceState(null, '', url);
    } else if (pageFromUrl() !== page) {
      window.history.replaceState({ scrollY: window.scrollY }, '', window.location.href);
      window.history.pushState(null, '', url);
    }
    setActivePlayerGameId(null);
    setLiveTelemetry(null);
    pendingScroll.current = 0;
    setRoute(parsePage(page));
    trackEvent('pageview', { page, gameId });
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
  const navigateCollection = (slug: string) => {
    if (findCollectionBySlug(slug)) goTo(`#koleksi/${slug}`);
    else goTo('#store');
  };
  const navigateStudio = (slug: string) => {
    if (findStudioBySlug(PLAYABLE_GAMES, slug)) goTo(`#studio/${slug}`);
    else goTo('#store');
  };
  const navigateProfile = (username: string) => {
    const clean = username.trim().toLowerCase();
    if (/^[a-z0-9._-]{3,24}$/.test(clean) && !clean.includes('..')) {
      goTo(`#u/${clean}`);
    } else {
      goTo('#store');
    }
  };
  const navigateLibrary = () => goTo('#library');
  const navigateWishlist = () => goTo('#wishlist');
  const searchCatalogTag = (query: string) => {
    const clean = query.trim();
    goTo('#store');
    setCatalogQueryRequest((prev) => ({ query: clean, seq: (prev?.seq ?? 0) + 1 }));
    window.setTimeout(() => {
      document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const reloadPersistedProgress = useCallback(() => {
    const fresh = loadPersisted();
    if (fresh) {
      setWishlist(Array.isArray(fresh.wishlist) ? fresh.wishlist : []);
      setPinnedGames(Array.isArray(fresh.pinnedGames) ? fresh.pinnedGames : []);
      setLibrary(fresh.library ? { ...defaultLibrary, ...fresh.library } : defaultLibrary);
      setUnlockedAchievements(
        fresh.unlockedAchievements && typeof fresh.unlockedAchievements === 'object'
          ? fresh.unlockedAchievements
          : {}
      );
    }
    setStreak(readStreak());
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const pushMergedToCloud = useCallback(async () => {
    setCloudSyncStatus('syncing');
    const res = await pushCloudSave(buildCloudBundleJson());
    if ('updatedAt' in res) {
      setCloudUpdatedAt(res.updatedAt);
      setCloudSyncStatus('synced');
      return true;
    }
    setCloudSyncStatus('error');
    return false;
  }, []);

  const syncCloudNow = useCallback(
    async (silent = false) => {
      if (!user) return;
      setCloudSyncStatus('syncing');
      const pulled = await fetchCloudSave();
      if (pulled?.payload) {
        const merged = mergeCloudBundleJson(pulled.payload);
        if (merged.ok) reloadPersistedProgress();
      }
      const ok = await pushMergedToCloud();
      if (!silent) {
        setToastMessage(
          ok
            ? lang === 'en'
              ? 'Progress synced to cloud.'
              : 'Progres tersimpan ke cloud.'
            : lang === 'en'
              ? 'Sync failed. Check your connection and try again.'
              : 'Gagal sinkron ke cloud. Cek koneksi lalu coba lagi.'
        );
      }
    },
    [user, reloadPersistedProgress, pushMergedToCloud, lang]
  );

  const completeAuth = useCallback(
    (
      nextUser: AuthUser,
      opts?: { cloudSave?: string | null; cloudUpdatedAt?: number | null; fromSignup?: boolean }
    ) => {
      setUser(nextUser);
      setAuthModalOpen(false);
      cloudReadyRef.current = true;
      try {
        localStorage.setItem('wi_nama_komentar', nextUser.displayName);
      } catch {
        // ignore
      }
      if (opts?.cloudSave) {
        const merged = mergeCloudBundleJson(opts.cloudSave);
        if (merged.ok) reloadPersistedProgress();
      }
      if (typeof opts?.cloudUpdatedAt === 'number') {
        setCloudUpdatedAt(opts.cloudUpdatedAt);
        setCloudSyncStatus('synced');
      }
      if (!opts?.fromSignup) {
        // Setelah gabung progres lokal & cloud, unggah hasil gabungan agar semua perangkat seragam
        setTimeout(() => {
          void pushMergedToCloud();
        }, 400);
      }
    },
    [reloadPersistedProgress, pushMergedToCloud]
  );

  const updateLocalUser = useCallback((nextUser: AuthUser) => {
    setUser(nextUser);
    try {
      localStorage.setItem('wi_nama_komentar', nextUser.displayName);
    } catch {
      // ignore
    }
  }, []);

  const logoutAccount = useCallback(async () => {
    await logoutUser();
    cloudReadyRef.current = false;
    setUser(null);
    setCloudSyncStatus('idle');
    setCloudUpdatedAt(null);
    setToastMessage(lang === 'en' ? 'Signed out.' : 'Berhasil keluar dari akun.');
  }, [lang]);

  // Cek sesi akun saat aplikasi dibuka, lalu tarik & gabungkan progres cloud
  useEffect(() => {
    let active = true;
    fetchMe().then(async ({ user: me, cloudUpdatedAt: updated }) => {
      if (!active) return;
      setUser(me);
      setCloudUpdatedAt(updated);
      setAuthLoading(false);
      if (me) {
        try {
          localStorage.setItem('wi_nama_komentar', me.displayName);
        } catch {
          // ignore
        }
        const pulled = await fetchCloudSave();
        if (!active) return;
        if (pulled?.payload) {
          const merged = mergeCloudBundleJson(pulled.payload);
          if (merged.ok) reloadPersistedProgress();
          setCloudUpdatedAt(pulled.updatedAt);
          setCloudSyncStatus('synced');
        }
        cloudReadyRef.current = true;
      }
    });
    return () => {
      active = false;
    };
  }, [reloadPersistedProgress]);

  // Auto-sinkronisasi cloud dengan debounce 15 detik saat progres berubah
  useEffect(() => {
    if (!user || !cloudReadyRef.current) return;
    const timer = window.setTimeout(() => {
      void pushMergedToCloud();
    }, 15_000);
    return () => clearTimeout(timer);
  }, [user, wishlist, pinnedGames, library, unlockedAchievements, streak, pushMergedToCloud]);

  // Sinkronisasi segera saat selesai bermain game
  useEffect(() => {
    const wasPlaying = prevPlayerRef.current;
    prevPlayerRef.current = activePlayerGameId;
    if (wasPlaying && !activePlayerGameId && user && cloudReadyRef.current) {
      void pushMergedToCloud();
    }
  }, [activePlayerGameId, user, pushMergedToCloud]);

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
      showToast(lang === 'en' ? `Tonight's pick: ${pick.title}` : `Pilihan acak: ${pick.title}`);
      if (activePlayerGameId) {
        launchWebGame(pick.id);
      } else {
        openGameDetail(pick.slug);
      }
    }
  };

  const startMarathon = (playlistId: string) => {
    const pl = MARATHON_PLAYLISTS.find((p) => p.id === playlistId);
    if (!pl) return;
    const validIds = pl.gameIds.filter((id) => PLAYABLE_GAMES.some((g) => g.id === id && g.playUrl));
    if (validIds.length === 0) return;
    const title = lang === 'en' ? pl.titleEn : pl.titleId;
    setActiveMarathon({ id: pl.id, title, gameIds: validIds, index: 0 });
    showToast(lang === 'en' ? `Marathon 1/${validIds.length}: ${title}` : `Maraton 1/${validIds.length}: ${title}`);
    launchWebGame(validIds[0]);
  };

  const nextMarathonGame = () => {
    if (!activeMarathon) return;
    const nextIdx = activeMarathon.index + 1;
    if (nextIdx >= activeMarathon.gameIds.length) {
      setActiveMarathon(null);
      closeWebGame();
      showToast(lang === 'en' ? 'Marathon done. Well played.' : 'Maraton selesai. Semua beres.');
      return;
    }
    const nextId = activeMarathon.gameIds[nextIdx];
    const nextGame = PLAYABLE_GAMES.find((g) => g.id === nextId);
    setActiveMarathon({ ...activeMarathon, index: nextIdx });
    if (nextGame) {
      showToast(
        lang === 'en'
          ? `Marathon ${nextIdx + 1}/${activeMarathon.gameIds.length}: ${nextGame.title}`
          : `Maraton ${nextIdx + 1}/${activeMarathon.gameIds.length}: ${nextGame.title}`
      );
      launchWebGame(nextGame.id);
    }
  };

  const clearMarathon = () => setActiveMarathon(null);

  const launchWebGame = (gameId: string) => {
    const game = PLAYABLE_GAMES.find((g) => g.id === gameId);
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

  /** Ganti game 1-ketuk langsung dari dalam WebArcadePlayer tanpa menumpuk history atau keluar ke beranda. */
  const switchWebGame = (gameId: string) => {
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
    window.history.replaceState({ player: gameId }, '', window.location.href);
    setActivePlayerGameId(gameId);
    showToast(lang === 'en' ? `Switching to ${game.title}` : `Pindah ke ${game.title}`);
  };

  const toggleWishlist = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    setWishlist((prev) => {
      if (prev.includes(gameId)) {
        playSoftPop(false);
        if (game) showToast(lang === 'en' ? `Removed "${game.title}" from Wishlist.` : `"${game.title}" dihapus dari Wishlist.`);
        return prev.filter((id) => id !== gameId);
      }
      playSoftPop(true);
      if (game) showToast(lang === 'en' ? `Saved "${game.title}" to Wishlist.` : `"${game.title}" disimpan ke Wishlist.`);
      return [...prev, gameId];
    });
  };

  const togglePinnedGame = (gameId: string) => {
    const game = GAMES.find((g) => g.id === gameId);
    setPinnedGames((prev) => {
      if (prev.includes(gameId)) {
        playSoftPop(false);
        if (game) showToast(lang === 'en' ? `Unpinned "${game.title}".` : `"${game.title}" dilepas dari favorit.`);
        return prev.filter((id) => id !== gameId);
      }
      if (prev.length >= 8) {
        showToast(lang === 'en' ? 'You can pin up to 8 games.' : 'Maksimal 8 game favorit.');
        return prev;
      }
      playSoftPop(true);
      if (game) showToast(lang === 'en' ? `Pinned "${game.title}" to Library.` : `"${game.title}" disematkan di Pustaka.`);
      return [gameId, ...prev];
    });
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
        deviceClass,
        isMobileDevice,
        isTabletDevice,
        searchFocusCount,
        focusSearch,
        catalogQueryRequest,
        searchCatalogTag,
        commandPaletteOpen,
        setCommandPaletteOpen,
        shortcutsOpen,
        setShortcutsOpen,
        liveGameStats,
        onlineNow,
        liveReactions,
        dailyChallenge,
        streak,
        activeMarathon,
        lang,
        t,
        toggleLang,
        user,
        authLoading,
        authModalOpen,
        authModalMode,
        cloudSyncStatus,
        cloudUpdatedAt,
        openAuthModal,
        closeAuthModal,
        completeAuth,
        updateLocalUser,
        logoutAccount,
        syncCloudNow,
        startMarathon,
        nextMarathonGame,
        clearMarathon,
        recentlyPlayed,
        activePage,
        libraryTab,
        selectedGameSlug,
        activeCollectionSlug,
        activeStudioSlug,
        activeProfileUsername,
        activePlayerGameId,
        wishlist,
        pinnedGames,
        library,
        unlockedAchievements,
        liveTelemetry,
        achievementToast,
        submitModalOpen,
        toastMessage,
        navigateStore,
        navigateCollection,
        navigateStudio,
        navigateProfile,
        navigateLibrary,
        navigateWishlist,
        openGameDetail,
        reloadPersistedProgress,
        refreshReactions,
        launchWebGame,
        switchWebGame,
        launchRandomWebGame,
        closeWebGame,
        unlockAchievement,
        toggleWishlist,
        togglePinnedGame,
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
