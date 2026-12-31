import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AchievementMark } from './AchievementMark';
import {
  ArrowLeftRight,
  ArrowUpDown,
  Award,
  BarChart3,
  Check,
  ChevronDown,
  Clock,
  Cloud,
  Copy,
  ExternalLink,
  Flame,
  Gamepad2,
  Heart,
  Image as ImageIcon,
  Layers,
  Library,
  ListPlus,
  Lock,
  LogIn,
  LogOut,
  Pin,
  Play,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Sparkles,
  Trophy,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AVATAR_EMOJIS, updateUserProfile } from '../lib/authApi';
import { buildCustomPlaylistUrl } from '../lib/customPlaylist';
import { activeStreakCount } from '../lib/dailyChallenge';
import type { UiLang } from '../lib/i18n';
import { computePlayerRank, computeSeriesProgress } from '../lib/playerRank';
import { exportProgressCode, importProgressCode } from '../lib/saveTransfer';
import { shareProfileCard } from '../lib/shareCard';
import { formatPlaytime } from '../lib/suggest';
import { thumb } from '../lib/thumb';
import type { Game, GameAchievement } from '../types/game';
import { GameCard } from './GameCard';
import { GameLink } from './GameLink';

type SubTab = 'pustaka' | 'wishlist' | 'pencapaian' | 'statistik';
type LibrarySort = 'recent' | 'playtime' | 'achievements' | 'az';
type TrophyStatusFilter = 'all' | 'unlocked' | 'locked';
type TrophyViewMode = 'flat' | 'grouped';
type AchievementRarity = GameAchievement['rarity'];

const H2 = 'font-papan text-[24px] leading-tight text-krem md:text-[30px]';
const GRID = 'grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-9';
const INPUT =
  'w-full rounded-xl border border-garis bg-kayu px-3.5 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]';

const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const INITIAL_TROPHY_LIMIT = 40;

const RARITY_ORDER: AchievementRarity[] = ['Legendaris', 'Epik', 'Langka', 'Umum'];
const RARITY_RANK: Record<AchievementRarity, number> = {
  Legendaris: 0,
  Epik: 1,
  Langka: 2,
  Umum: 3,
};

const RARITY_META: Record<
  AchievementRarity,
  {
    labelId: string;
    labelEn: string;
    pillActive: string;
    pillIdle: string;
    badge: string;
    cardBorder: string;
    iconBg: string;
    dot: string;
  }
> = {
  Legendaris: {
    labelId: 'Legendaris',
    labelEn: 'Legendary',
    pillActive: 'border-amber-400 bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/50',
    pillIdle: 'border-amber-400/35 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20',
    badge: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
    cardBorder: 'border-amber-400/35',
    iconBg: 'bg-amber-500/20 ring-1 ring-amber-400/45',
    dot: 'bg-amber-400',
  },
  Epik: {
    labelId: 'Epik',
    labelEn: 'Epic',
    pillActive: 'border-purple-400 bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/50',
    pillIdle: 'border-purple-400/35 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20',
    badge: 'border-purple-400/45 bg-purple-500/15 text-purple-200',
    cardBorder: 'border-purple-400/35',
    iconBg: 'bg-purple-500/20 ring-1 ring-purple-400/45',
    dot: 'bg-purple-400',
  },
  Langka: {
    labelId: 'Langka',
    labelEn: 'Rare',
    pillActive: 'border-sky-400 bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50',
    pillIdle: 'border-sky-400/35 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20',
    badge: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
    cardBorder: 'border-sky-400/35',
    iconBg: 'bg-sky-500/20 ring-1 ring-sky-400/45',
    dot: 'bg-sky-400',
  },
  Umum: {
    labelId: 'Umum',
    labelEn: 'Common',
    pillActive: 'border-krem/70 bg-krem/15 text-krem ring-1 ring-krem/40',
    pillIdle: 'border-garis bg-kayu/70 text-teks hover:bg-panel2',
    badge: 'border-garis bg-kayu/80 text-teks',
    cardBorder: 'border-lampu/30',
    iconBg: 'bg-lampu/15 ring-1 ring-lampu/35',
    dot: 'bg-teks',
  },
};

interface SubGenreDef {
  id: string;
  labelId: string;
  labelEn: string;
  barClass: string;
  match: (g: Game) => boolean;
}

const HORROR_SUBGENRES: SubGenreDef[] = [
  {
    id: '3d',
    labelId: '3D & Orang Pertama',
    labelEn: '3D & First-Person',
    barClass: 'bg-lampu',
    match: (g) =>
      /3d|first-person|fps|webgl|three/i.test([g.specs.engine, ...g.genres, ...g.tags, g.subtitle].join(' ')),
  },
  {
    id: 'psikologis',
    labelId: 'Psikologis',
    labelEn: 'Psychological',
    barClass: 'bg-purple-400',
    match: (g) => /psikologis|psychological|eksperimental/i.test([...g.genres, ...g.tags, g.subtitle].join(' ')),
  },
  {
    id: 'cctv',
    labelId: 'CCTV & Pantau',
    labelEn: 'CCTV & Surveillance',
    barClass: 'bg-sky-400',
    match: (g) =>
      /cctv|pantau|kamera|ronda|radio|observasi|sight/i.test([g.title, g.subtitle, ...g.genres, ...g.tags].join(' ')),
  },
  {
    id: 'stealth',
    labelId: 'Stealth & Bertahan',
    labelEn: 'Stealth & Survival',
    barClass: 'bg-emerald-400',
    match: (g) => /stealth|survival|sembunyi|bertahan/i.test([...g.genres, ...g.tags, g.subtitle].join(' ')),
  },
  {
    id: 'cerita',
    labelId: 'Cerita & Misteri',
    labelEn: 'Story & Mystery',
    barClass: 'bg-rose-400',
    match: (g) =>
      /cerita|misteri|narasi|visual novel|investigasi|folk|lokal|chat|hp/i.test(
        [g.title, g.subtitle, ...g.genres, ...g.tags].join(' ')
      ),
  },
  {
    id: 'aksi',
    labelId: 'Aksi & Strategi',
    labelEn: 'Action & Strategy',
    barClass: 'bg-orange-400',
    match: (g) =>
      /aksi|strategi|ritme|party|platformer|simulasi/i.test([...g.genres, ...g.tags, g.subtitle].join(' ')),
  },
];

interface TrophyRecord {
  key: string;
  game: Game;
  achievement: GameAchievement;
  unlockedAt: string | null;
  unlocked: boolean;
}

interface PlayHistoryEvent {
  id: number;
  gameSlug: string;
  mode: string;
  eraIndex: number;
  victory: boolean;
  durationSec: number;
  score: number;
  kills: number;
  difficulty: string;
  playedAt: number;
}

interface PlayHistorySummary {
  gameSlug: string;
  totalPlays: number;
  wins: number;
  bestScore: number;
  totalDurationSec: number;
  lastPlayedAt: number;
}

function formatModeLabel(mode: string, lang: UiLang): string {
  const m = mode.toLowerCase();
  if (m === 'campaign') return lang === 'en' ? 'Campaign' : 'Kampanye';
  if (m === 'endless') return lang === 'en' ? 'Endless' : 'Tanpa Batas';
  if (m === 'daily') return lang === 'en' ? 'Daily Trial' : 'Tantangan Harian';
  if (m === 'boss_raid' || m === 'boss-raid' || m === 'raid') return 'Boss Raid';
  if (m === 'sandbox') return 'Sandbox';
  if (m === 'pvp' || m === 'online_pvp') return 'PvP';
  if (m === 'skirmish' || m === 'standard' || m === 'classic') return lang === 'en' ? 'Skirmish' : 'Klasik';
  return mode.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatSlugFallback(slug: string): string {
  return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDuration(seconds: number, lang: UiLang): string {
  if (seconds <= 0) return lang === 'en' ? '0 min' : '0 mnt';
  if (seconds < 60) {
    const s = Math.max(1, Math.round(seconds));
    return lang === 'en' ? `${s} sec` : `${s} detik`;
  }
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return lang === 'en' ? `${mins} min` : `${mins} mnt`;
  const hrs = (mins / 60).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID', {
    maximumFractionDigits: 1,
  });
  return lang === 'en' ? `${hrs} hr` : `${hrs} jam`;
}

function formatShortDate(iso: string | null | undefined, lang: UiLang): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function isExternalOnlyGame(g: Game): boolean {
  return g.playMode === 'external-web' && !g.playUrl && Boolean(g.externalPlayUrl);
}

export const LibraryView: React.FC = () => {
  const {
    games,
    library,
    wishlist,
    pinnedGames,
    unlockedAchievements,
    streak,
    launchWebGame,
    launchRandomWebGame,
    toggleWishlist,
    togglePinnedGame,
    libraryTab,
    navigateLibrary,
    navigateWishlist,
    navigateProfile,
    navigateStore,
    getGameAchievementProgress,
    reloadPersistedProgress,
    showToast,
    lang,
    t,
    user,
    openAuthModal,
    updateLocalUser,
    logoutAccount,
    syncCloudNow,
    cloudSyncStatus,
    cloudUpdatedAt,
  } = useStore();

  // Sinkronisasi 4 sub-tab lokal dengan libraryTab dari StoreContext
  const [activeTab, setActiveTab] = useState<SubTab>(libraryTab);
  const prevLibraryTabRef = useRef(libraryTab);
  useEffect(() => {
    if (prevLibraryTabRef.current !== libraryTab) {
      prevLibraryTabRef.current = libraryTab;
      setActiveTab(libraryTab);
    }
  }, [libraryTab]);

  const selectTab = (next: SubTab) => {
    setActiveTab(next);
    if (next === 'pustaka') {
      prevLibraryTabRef.current = 'pustaka';
      if (libraryTab !== 'pustaka') navigateLibrary();
    } else if (next === 'wishlist') {
      prevLibraryTabRef.current = 'wishlist';
      if (libraryTab !== 'wishlist') navigateWishlist();
    }
  };

  // Search & Sort untuk tab Pustaka
  const [libQuery, setLibQuery] = useState('');
  const [libSort, setLibSort] = useState<LibrarySort>('recent');

  // Filter & Search untuk tab Pencapaian (Trophy Case)
  const [trophyStatus, setTrophyStatus] = useState<TrophyStatusFilter>('all');
  const [trophyRarity, setTrophyRarity] = useState<AchievementRarity | 'all'>('all');
  const [trophyQuery, setTrophyQuery] = useState('');
  const [trophyView, setTrophyView] = useState<TrophyViewMode>('flat');
  const [showAllTrophies, setShowAllTrophies] = useState(false);

  // Transfer manual & kartu profil
  const [importText, setImportText] = useState('');
  const [transferMsg, setTransferMsg] = useState('');
  const [profileCardBusy, setProfileCardBusy] = useState(false);

  // Edit profil akun
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(user?.displayName ?? '');
  const [editEmoji, setEditEmoji] = useState(user?.avatarEmoji ?? '🕯️');
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState('');

  // Pembuat playlist rekomendasi pribadi
  const [playlistSlugs, setPlaylistSlugs] = useState<string[]>([]);
  const [playlistTitle, setPlaylistTitle] = useState('');
  const [playlistCurator, setPlaylistCurator] = useState(user?.displayName ?? '');

  // Riwayat Main akun (D1 /api/games/history)
  const [playHistoryRecent, setPlayHistoryRecent] = useState<PlayHistoryEvent[]>([]);
  const [playHistorySummary, setPlayHistorySummary] = useState<PlayHistorySummary[]>([]);
  const [playHistoryLoading, setPlayHistoryLoading] = useState(false);
  const [playHistoryLoaded, setPlayHistoryLoaded] = useState(false);
  const [playHistorySeq, setPlayHistorySeq] = useState(0);

  useEffect(() => {
    const onUpdated = () => setPlayHistorySeq((n) => n + 1);
    window.addEventListener('warungindie:history-updated', onUpdated);
    return () => window.removeEventListener('warungindie:history-updated', onUpdated);
  }, []);

  useEffect(() => {
    if (!user) {
      setPlayHistoryRecent([]);
      setPlayHistorySummary([]);
      setPlayHistoryLoaded(false);
      return;
    }
    if (activeTab !== 'statistik') return;
    let cancelled = false;
    setPlayHistoryLoading(true);
    void fetch('/api/games/history', { cache: 'no-store', credentials: 'same-origin' })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as {
          ok?: boolean;
          recent?: PlayHistoryEvent[];
          summary?: PlayHistorySummary[];
        };
      })
      .then((data) => {
        if (cancelled) return;
        if (data?.ok) {
          setPlayHistoryRecent(Array.isArray(data.recent) ? data.recent : []);
          setPlayHistorySummary(Array.isArray(data.summary) ? data.summary : []);
        }
        setPlayHistoryLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setPlayHistoryLoaded(true);
      })
      .finally(() => {
        if (!cancelled) setPlayHistoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, activeTab, playHistorySeq]);

  const gameBySlug = useMemo(() => {
    const map = new Map<string, Game>();
    for (const g of games) {
      map.set(g.slug, g);
      map.set(g.id, g);
    }
    return map;
  }, [games]);

  useEffect(() => {
    if (user) {
      setEditName(user.displayName);
      setEditEmoji(user.avatarEmoji);
      if (!playlistCurator) setPlaylistCurator(user.displayName);
    }
  }, [user, playlistCurator]);

  const gameById = useMemo(() => new Map(games.map((g) => [g.id, g])), [games]);
  const pinnedSet = useMemo(() => new Set(pinnedGames), [pinnedGames]);

  const time = (id: string) => library[id]?.playtimeSeconds ?? 0;

  const pinnedList = useMemo(
    () => pinnedGames.map((id) => gameById.get(id)).filter((g): g is Game => Boolean(g)),
    [pinnedGames, gameById]
  );

  const played = useMemo(
    () =>
      games
        .filter((g) => (library[g.id]?.playtimeSeconds ?? 0) > 0)
        .sort((a, b) => (library[b.id]?.lastPlayedAt ?? '').localeCompare(library[a.id]?.lastPlayedAt ?? '')),
    [games, library]
  );

  const fresh = useMemo(
    () => games.filter((g) => (library[g.id]?.playtimeSeconds ?? 0) === 0),
    [games, library]
  );

  const saved = useMemo(() => games.filter((g) => wishlist.includes(g.id)), [games, wishlist]);

  const totalSeconds = useMemo(
    () => played.reduce((sum, g) => sum + (library[g.id]?.playtimeSeconds ?? 0), 0),
    [played, library]
  );

  const achievementProgressByGame = useMemo(() => {
    const map = new Map<string, { unlocked: number; total: number }>();
    for (const g of games) {
      map.set(g.id, getGameAchievementProgress(g.id));
    }
    return map;
  }, [games, getGameAchievementProgress]);

  const { unlocked, total, perfectGamesCount } = useMemo(() => {
    let u = 0;
    let tot = 0;
    let perfect = 0;
    for (const p of achievementProgressByGame.values()) {
      u += p.unlocked;
      tot += p.total;
      if (p.total > 0 && p.unlocked === p.total) perfect += 1;
    }
    return { unlocked: u, total: tot, perfectGamesCount: perfect };
  }, [achievementProgressByGame]);

  const lockedCount = Math.max(0, total - unlocked);
  const completionPct = total > 0 ? Math.round((unlocked / total) * 100) : 0;

  const currentStreak = activeStreakCount(streak);
  const bestStreak = Math.max(currentStreak, streak.best);

  const rank = useMemo(
    () =>
      computePlayerRank({
        playedCount: played.length,
        unlockedAchievements: unlocked,
        totalMinutes: Math.floor(totalSeconds / 60),
        bestStreak: streak.best,
      }),
    [played.length, unlocked, totalSeconds, streak.best]
  );

  const seriesProgress = useMemo(
    () => computeSeriesProgress(games, new Set(played.map((g) => g.id))),
    [games, played]
  );

  const rankTitle = lang === 'en' ? rank.titleEn : rank.titleId;
  const nextRankTitle = lang === 'en' ? rank.nextTitleEn : rank.nextTitleId;

  // Filter & Sort untuk Pustaka (Played & Unplayed)
  const { filteredPlayed, filteredFresh } = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    const matches = (g: Game) => {
      if (!q) return true;
      return [g.title, g.subtitle, g.developer, ...g.genres, ...g.tags].join(' ').toLowerCase().includes(q);
    };
    const compare = (a: Game, b: Game) => {
      if (libSort === 'recent') {
        const dateCmp = (library[b.id]?.lastPlayedAt ?? '').localeCompare(library[a.id]?.lastPlayedAt ?? '');
        if (dateCmp !== 0) return dateCmp;
        const timeCmp = (library[b.id]?.playtimeSeconds ?? 0) - (library[a.id]?.playtimeSeconds ?? 0);
        if (timeCmp !== 0) return timeCmp;
        return a.title.localeCompare(b.title, lang === 'en' ? 'en' : 'id');
      }
      if (libSort === 'playtime') {
        const timeCmp = (library[b.id]?.playtimeSeconds ?? 0) - (library[a.id]?.playtimeSeconds ?? 0);
        if (timeCmp !== 0) return timeCmp;
        return a.title.localeCompare(b.title, lang === 'en' ? 'en' : 'id');
      }
      if (libSort === 'achievements') {
        const pa = achievementProgressByGame.get(a.id) ?? { unlocked: 0, total: 0 };
        const pb = achievementProgressByGame.get(b.id) ?? { unlocked: 0, total: 0 };
        if (pb.unlocked !== pa.unlocked) return pb.unlocked - pa.unlocked;
        const ra = pa.total > 0 ? pa.unlocked / pa.total : 0;
        const rb = pb.total > 0 ? pb.unlocked / pb.total : 0;
        if (rb !== ra) return rb - ra;
        if (pb.total !== pa.total) return pb.total - pa.total;
        return a.title.localeCompare(b.title, lang === 'en' ? 'en' : 'id');
      }
      return a.title.localeCompare(b.title, lang === 'en' ? 'en' : 'id');
    };
    return {
      filteredPlayed: played.filter(matches).sort(compare),
      filteredFresh: fresh.filter(matches).sort(compare),
    };
  }, [played, fresh, libQuery, libSort, library, achievementProgressByGame, lang]);

  // Semua Pencapaian Global untuk Trophy Case
  const allTrophies = useMemo<TrophyRecord[]>(() => {
    const list: TrophyRecord[] = [];
    for (const game of games) {
      for (const achievement of game.achievements) {
        const unlockedAt = unlockedAchievements[achievement.id] ?? null;
        list.push({
          key: `${game.id}:${achievement.id}`,
          game,
          achievement,
          unlockedAt,
          unlocked: Boolean(unlockedAt),
        });
      }
    }
    return list;
  }, [games, unlockedAchievements]);

  const rarityBreakdown = useMemo(() => {
    const counts: Record<AchievementRarity, { unlocked: number; total: number }> = {
      Legendaris: { unlocked: 0, total: 0 },
      Epik: { unlocked: 0, total: 0 },
      Langka: { unlocked: 0, total: 0 },
      Umum: { unlocked: 0, total: 0 },
    };
    for (const item of allTrophies) {
      const bucket = counts[item.achievement.rarity];
      bucket.total += 1;
      if (item.unlocked) bucket.unlocked += 1;
    }
    return counts;
  }, [allTrophies]);

  const filteredTrophies = useMemo(() => {
    const q = trophyQuery.trim().toLowerCase();
    return allTrophies
      .filter((item) => {
        if (trophyStatus === 'unlocked' && !item.unlocked) return false;
        if (trophyStatus === 'locked' && item.unlocked) return false;
        if (trophyRarity !== 'all' && item.achievement.rarity !== trophyRarity) return false;
        if (q) {
          const hay = `${item.game.title} ${item.achievement.title} ${item.achievement.description} ${item.achievement.rarity}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
        if (a.unlocked && b.unlocked) {
          const dt = (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '');
          if (dt !== 0) return dt;
        }
        const rarCmp = RARITY_RANK[a.achievement.rarity] - RARITY_RANK[b.achievement.rarity];
        if (rarCmp !== 0) return rarCmp;
        return a.game.title.localeCompare(b.game.title, lang === 'en' ? 'en' : 'id');
      });
  }, [allTrophies, trophyStatus, trophyRarity, trophyQuery, lang]);

  const groupedTrophies = useMemo(() => {
    const groups = new Map<string, { game: Game; items: TrophyRecord[]; unlockedCount: number }>();
    for (const item of filteredTrophies) {
      const existing = groups.get(item.game.id);
      if (existing) {
        existing.items.push(item);
        if (item.unlocked) existing.unlockedCount += 1;
      } else {
        groups.set(item.game.id, {
          game: item.game,
          items: [item],
          unlockedCount: item.unlocked ? 1 : 0,
        });
      }
    }
    return Array.from(groups.values()).sort((a, b) => {
      if (b.unlockedCount !== a.unlockedCount) return b.unlockedCount - a.unlockedCount;
      return a.game.title.localeCompare(b.game.title, lang === 'en' ? 'en' : 'id');
    });
  }, [filteredTrophies, lang]);

  // Statistik Player Analytics (Top 8 Games & Sub-Genres)
  const topPlayedGames = useMemo(
    () =>
      [...played]
        .sort((a, b) => (library[b.id]?.playtimeSeconds ?? 0) - (library[a.id]?.playtimeSeconds ?? 0))
        .slice(0, 8),
    [played, library]
  );

  const subGenreStats = useMemo(() => {
    return HORROR_SUBGENRES.map((def) => {
      const matching = games.filter(def.match);
      const tried = matching.filter((g) => (library[g.id]?.playtimeSeconds ?? 0) > 0);
      const seconds = tried.reduce((sum, g) => sum + (library[g.id]?.playtimeSeconds ?? 0), 0);
      return {
        ...def,
        catalogCount: matching.length,
        playedCount: tried.length,
        playtimeSeconds: seconds,
      };
    }).sort((a, b) => {
      if (b.playtimeSeconds !== a.playtimeSeconds) return b.playtimeSeconds - a.playtimeSeconds;
      if (b.playedCount !== a.playedCount) return b.playedCount - a.playedCount;
      return b.catalogCount - a.catalogCount;
    });
  }, [games, library]);

  const syncedTimeLabel = cloudUpdatedAt
    ? new Date(cloudUpdatedAt).toLocaleTimeString(lang === 'en' ? 'en-US' : 'id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editBusy) return;
    setEditBusy(true);
    setEditError('');
    const res = await updateUserProfile({
      displayName: editName.trim(),
      avatarEmoji: editEmoji,
      ...(newPw ? { currentPassword: curPw, newPassword: newPw } : {}),
    });
    setEditBusy(false);
    if ('error' in res) {
      setEditError(res.error);
      return;
    }
    updateLocalUser(res.user);
    setCurPw('');
    setNewPw('');
    setEditOpen(false);
    showToast(t('Profil diperbarui!', 'Profile updated!'));
  };

  const togglePlaylistSlug = (slug: string) => {
    setPlaylistSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 8) {
        showToast(t('Maksimal 8 game per playlist.', 'Maximum 8 games per playlist.'));
        return prev;
      }
      return [...prev, slug];
    });
  };

  const handleCopyPlaylist = async () => {
    if (playlistSlugs.length === 0) return;
    const url = buildCustomPlaylistUrl({
      slugs: playlistSlugs,
      curator: playlistCurator.trim() || user?.displayName || undefined,
      title: playlistTitle.trim() || undefined,
    });
    try {
      if (navigator.share) {
        await navigator.share({
          title: playlistTitle.trim() || t('Daftar Game Horor Pilihanku', 'My Horror Game Playlist'),
          url,
        });
        showToast(t('Tautan playlist dibagikan!', 'Playlist link shared!'));
        return;
      }
    } catch {
      // fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('Tautan playlist disalin! Kirim ke temanmu.', 'Playlist link copied! Share it with friends.'));
    } catch {
      showToast(url);
    }
  };

  const handleShareProfile = async () => {
    if (profileCardBusy) return;
    setProfileCardBusy(true);
    const mode = await shareProfileCard({
      rankTitle: user ? `${user.displayName} · ${rankTitle}` : rankTitle,
      playedCount: played.length,
      totalGames: games.length,
      unlockedCount: unlocked,
      totalAchievements: total,
      playtimeLabel: totalSeconds > 0 ? formatPlaytime(totalSeconds) : '0 mnt',
      bestStreak,
    });
    setProfileCardBusy(false);
    showToast(
      mode === 'shared'
        ? t('Kartu Profil dibagikan!', 'Profile card shared!')
        : mode === 'downloaded'
          ? t('Kartu Profil diunduh (PNG)!', 'Profile card downloaded (PNG)!')
          : t('Gagal membuat Kartu Profil.', 'Failed to create profile card.')
    );
  };

  const handleExport = async () => {
    const { code, gameSaveCount } = exportProgressCode();
    try {
      await navigator.clipboard.writeText(code);
      showToast(
        t(`Kode progres disalin (${gameSaveCount} simpanan game)`, `Progress code copied (${gameSaveCount} game saves)`)
      );
      setTransferMsg(
        t(
          `Kode progres berhasil disalin ke clipboard (${gameSaveCount} simpanan game). Tempel di perangkat lain.`,
          `Progress code copied to clipboard (${gameSaveCount} game saves). Paste it on another device.`
        )
      );
    } catch {
      setImportText(code);
      setTransferMsg(
        t('Salin kode yang muncul di kotak di bawah, lalu tempel di perangkat lain.', 'Copy the code below and paste it on another device.')
      );
    }
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const res = importProgressCode(importText);
    if (!res.ok) {
      setTransferMsg(res.error);
      return;
    }
    reloadPersistedProgress();
    setImportText('');
    setTransferMsg(
      t(
        `Progres berhasil dimuat (${res.gameSaveCount} simpanan game ikut dipulihkan).`,
        `Progress restored (${res.gameSaveCount} game saves recovered).`
      )
    );
    showToast(t('Progres berhasil dipulihkan!', 'Progress restored!'));
  };

  const handlePlayRandomWishlist = () => {
    const playableSaved = saved.filter((g) => Boolean(g.playUrl));
    if (playableSaved.length === 0) return;
    const pick = playableSaved[Math.floor(Math.random() * playableSaved.length)];
    showToast(t(`Memulai dari Wishlist: ${pick.title}`, `Launching from Wishlist: ${pick.title}`));
    launchWebGame(pick.id);
  };

  const tabs: Array<{
    id: SubTab;
    label: string;
    Icon: React.ElementType;
    badge?: string;
  }> = [
    { id: 'pustaka', label: t('Pustaka', 'Library'), Icon: Library, badge: String(games.length) },
    { id: 'wishlist', label: `Wishlist (${saved.length})`, Icon: Heart },
    {
      id: 'pencapaian',
      label: t('Pencapaian', 'Trophy Case'),
      Icon: Trophy,
      badge: total > 0 ? `${unlocked}/${total}` : undefined,
    },
    { id: 'statistik', label: t('Statistik', 'Player Stats'), Icon: BarChart3 },
  ];

  const visibleFlatTrophies = showAllTrophies
    ? filteredTrophies
    : filteredTrophies.slice(0, INITIAL_TROPHY_LIMIT);
  const hasMoreTrophies = !showAllTrophies && filteredTrophies.length > INITIAL_TROPHY_LIMIT;

  const avgPlaytimeMins = played.length > 0 ? Math.max(1, Math.round(totalSeconds / 60 / played.length)) : 0;
  const maxPlayedSeconds = topPlayedGames[0] ? Math.max(1, time(topPlayedGames[0].id)) : 1;
  const maxGenreSeconds = Math.max(1, ...subGenreStats.map((s) => s.playtimeSeconds));

  const renderTrophyCard = (item: TrophyRecord, compactGame = false) => {
    const { game, achievement, unlocked: isUnlocked, unlockedAt } = item;
    const meta = RARITY_META[achievement.rarity];
    const rarityLabel = lang === 'en' ? meta.labelEn : meta.labelId;
    const dateLabel = formatShortDate(unlockedAt, lang);
    const externalOnly = isExternalOnlyGame(game);

    return (
      <article
        key={item.key}
        className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
          isUnlocked
            ? `surface-card ${meta.cardBorder}`
            : 'border-garis/45 bg-panel/75 hover:border-garis/80'
        }`}
      >
        <div
          aria-hidden="true"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[22px] ${
            isUnlocked ? meta.iconBg : 'bg-kayu/85 text-redup ring-1 ring-garis/40'
          }`}
        >
          {isUnlocked ? <AchievementMark achievement={achievement} /> : <Lock className="h-5 w-5 text-redup/80" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className={`min-w-0 text-[15px] leading-snug font-bold ${isUnlocked ? 'text-krem' : 'text-teks'}`}>
              {achievement.title}
            </h3>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold tracking-wide ${meta.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
              {rarityLabel}
            </span>
          </div>

          <p className={`mt-1 text-[13.5px] leading-snug ${isUnlocked ? 'text-teks' : 'text-redup'}`}>
            {achievement.description}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            {!compactGame ? (
              <GameLink
                slug={game.slug}
                className="group inline-flex min-w-0 max-w-full items-center gap-2 rounded-lg bg-kayu/65 py-1 pr-2.5 pl-1 text-[12.5px] font-semibold text-teks transition hover:bg-panel2 hover:text-lampu"
              >
                <img
                  src={thumb(game.coverImage)}
                  alt=""
                  loading="lazy"
                  className="h-5 w-8 shrink-0 rounded object-cover"
                />
                <span className="truncate">{game.title}</span>
              </GameLink>
            ) : (
              <span className="text-[12px] text-redup">
                {isUnlocked ? t('Terbuka', 'Unlocked') : t('Belum terbuka', 'Locked')}
              </span>
            )}

            {isUnlocked ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-lampu tabular-nums">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {dateLabel ?? t('Terbuka', 'Unlocked')}
              </span>
            ) : externalOnly ? (
              <a
                href={game.externalPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t(`Buka ${game.title} untuk buru trofi`, `Open ${game.title} to hunt trophy`)}
                className="btn-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold"
              >
                <ExternalLink className="h-3.5 w-3.5 text-lampu" />
                {t('Buka', 'Open')}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => launchWebGame(game.id)}
                aria-label={t(`Main ${game.title} untuk buru trofi`, `Play ${game.title} to hunt trophy`)}
                className="btn-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold hover:text-lampu"
              >
                <Play className="h-3.5 w-3.5 fill-lampu text-lampu" />
                {t('Buru trofi', 'Hunt trophy')}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-w-0 space-y-7 md:space-y-9">
      {/* Header & 4-Tab Steam Library Navigation */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-papan text-[36px] leading-none text-krem md:text-[46px]">
              {t('Pustakamu', 'Your Library')}
            </h1>
            <p className="mt-1.5 text-[14px] text-redup tabular-nums">
              {t(
                `${games.length} game tersedia · ${played.length} dicoba · ${unlocked}/${total} pencapaian (${completionPct}%)`,
                `${games.length} games available · ${played.length} played · ${unlocked}/${total} achievements (${completionPct}%)`
              )}
            </p>
          </div>
          {pinnedList.length > 0 && activeTab !== 'pustaka' && (
            <button
              type="button"
              onClick={() => selectTab('pustaka')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-lampu/35 bg-lampu/10 px-3.5 text-[13px] font-semibold text-lampu transition hover:bg-lampu/20"
            >
              <Pin className="h-3.5 w-3.5 fill-current" />
              {t(`${pinnedList.length} favorit disematkan`, `${pinnedList.length} pinned favorites`)}
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label={t('Navigasi pustaka', 'Library navigation')}
          className="tanpa-gulir -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:px-0"
        >
          {tabs.map(({ id, label, Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(id)}
                className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-krem text-malam shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
                    : 'bg-panel text-teks ring-1 ring-garis/50 hover:bg-panel2 hover:text-krem'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-malam' : 'text-lampu'}`} aria-hidden="true" />
                <span>{label}</span>
                {badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active ? 'bg-malam/15 text-malam' : 'bg-kayu/80 text-redup'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Kartu Akun & Cloud Sync */}
      <section aria-label={t('Akun & sinkronisasi cloud', 'Account and cloud sync')} className="rounded-2xl border border-lampu/25 bg-panel p-5">
        {user ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-kayu text-[28px] ring-2 ring-lampu/40">
                  {user.avatarEmoji}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[20px] font-bold text-krem">{user.displayName}</p>
                  <p className="truncate text-[13px] text-redup">
                    @{user.username} · {user.email}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-lampu">
                    <Cloud className="h-3.5 w-3.5" />
                    {cloudSyncStatus === 'syncing'
                      ? t('Sedang menyinkronkan ke cloud…', 'Syncing to cloud…')
                      : syncedTimeLabel
                        ? t(`Tersinkron ke cloud (${syncedTimeLabel})`, `Synced to cloud (${syncedTimeLabel})`)
                        : t('Sinkronisasi cloud aktif', 'Cloud sync enabled')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateProfile(user.username)}
                  className="btn-main inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t('Profil publik', 'Public profile')}
                </button>
                <button
                  type="button"
                  onClick={() => void syncCloudNow(false)}
                  disabled={cloudSyncStatus === 'syncing'}
                  className="btn-2 inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 text-lampu ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  {t('Sinkronkan', 'Sync now')}
                </button>
                <button
                  type="button"
                  onClick={() => setEditOpen((v) => !v)}
                  className="btn-2 inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold"
                >
                  <Settings className="h-3.5 w-3.5" />
                  {t('Edit profil', 'Edit profile')}
                </button>
                <button
                  type="button"
                  onClick={() => void logoutAccount()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-kayu px-3.5 text-[13px] font-semibold text-[#ff9d8f] hover:bg-panel2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t('Keluar', 'Log out')}
                </button>
              </div>
            </div>

            {editOpen && (
              <form onSubmit={handleSaveProfile} className="mt-4 space-y-3 border-t border-garis/40 pt-4">
                <div>
                  <span className="mb-1.5 block text-[13px] font-semibold text-redup">
                    {t('Ikon profil', 'Profile icon')}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEditEmoji(em)}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-[18px] ${
                          editEmoji === em ? 'bg-lampu ring-2 ring-krem' : 'bg-kayu hover:bg-panel2'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-redup">
                      {t('Nama tampilan', 'Display name')}
                    </label>
                    <input
                      required
                      minLength={2}
                      maxLength={32}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-redup">
                      {t('Sandi lama (opsional)', 'Current password (optional)')}
                    </label>
                    <input
                      type="password"
                      value={curPw}
                      onChange={(e) => setCurPw(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-redup">
                      {t('Sandi baru (min 8 huruf)', 'New password (min 8 chars)')}
                    </label>
                    <input
                      type="password"
                      minLength={8}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT}
                    />
                  </div>
                </div>
                {editError && (
                  <p role="alert" className="text-[13px] text-[#ffb4a8]">
                    {editError}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={editBusy}
                    className="btn-main h-10 rounded-full px-5 text-[13px] font-bold disabled:opacity-50"
                  >
                    {editBusy ? t('Menyimpan…', 'Saving…') : t('Simpan perubahan', 'Save changes')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="btn-2 h-10 rounded-full px-4 text-[13px] font-semibold"
                  >
                    {t('Batal', 'Cancel')}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-lampu uppercase">
                <Cloud className="h-4 w-4" />
                {t('Cloud Save WarungIndie', 'WarungIndie Cloud Save')}
              </p>
              <h2 className="mt-1 text-[18px] font-bold text-krem">
                {t('Simpan progres otomatis antara HP & PC', 'Sync your progress automatically across devices')}
              </h2>
              <p className="mt-1 text-[14px] text-teks">
                {t(
                  'Buat akun gratis agar waktu main, wishlist, favorit disematkan, pencapaian, streak harian, dan simpanan game ikut terbawa di perangkat mana pun.',
                  'Create a free account so your playtime, wishlist, pinned favorites, achievements, daily streak, and game saves follow you everywhere.'
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold"
              >
                <UserPlus className="h-4 w-4" />
                {t('Daftar gratis', 'Sign up free')}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold"
              >
                <LogIn className="h-4 w-4" />
                {t('Masuk', 'Log in')}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================
          TAB 1: PUSTAKA (STEAM LIBRARY)
         =================================================================== */}
      {activeTab === 'pustaka' && (
        <div role="tabpanel" className="space-y-8 md:space-y-10">
          {/* Rak Favorit Disematkan (Pinned Favorites Shelf) */}
          {pinnedList.length > 0 && (
            <section
              aria-label={t('Favorit disematkan', 'Pinned favorites')}
              className="surface-card rounded-2xl border-lampu/35 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lampu/15 text-lampu">
                    <Pin className="h-4 w-4 fill-current" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-papan text-[22px] leading-tight text-krem md:text-[26px]">
                      {t('Favorit Disematkan', 'Pinned Favorites')}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full bg-kayu/80 px-3 py-1 text-[12px] font-bold text-lampu tabular-nums">
                  {pinnedList.length}/8
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {pinnedList.map((g) => {
                  const secs = time(g.id);
                  const ach = achievementProgressByGame.get(g.id) ?? { unlocked: 0, total: 0 };
                  const pct = ach.total > 0 ? Math.round((ach.unlocked / ach.total) * 100) : 0;
                  const externalOnly = isExternalOnlyGame(g);
                  return (
                    <article
                      key={g.id}
                      className="group relative flex flex-col overflow-hidden rounded-xl border border-garis/55 bg-kayu/75 transition hover:border-lampu/60"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-kayu">
                        <GameLink slug={g.slug} className="block h-full w-full">
                          <img
                            src={thumb(g.coverImage)}
                            alt=""
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-kayu/90 via-kayu/30 to-transparent"
                          />
                        </GameLink>

                        <button
                          type="button"
                          onClick={() => togglePinnedGame(g.id)}
                          aria-pressed={true}
                          aria-label={t(`Lepas sematan ${g.title}`, `Unpin ${g.title}`)}
                          title={t('Lepas dari favorit', 'Unpin from favorites')}
                          className="absolute top-2 left-2 z-20 flex h-8 w-8 min-h-8! min-w-8! items-center justify-center rounded-full bg-kayu/85 text-lampu ring-1 ring-lampu/50 backdrop-blur-xs transition hover:bg-cabe hover:text-white hover:ring-cabe sm:h-9 sm:w-9 sm:min-h-9! sm:min-w-9!"
                        >
                          <Pin className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
                        </button>

                        <span className="pointer-events-none absolute bottom-2 left-2 z-10 max-w-[calc(100%-3.5rem)] truncate rounded-full bg-kayu/85 px-2 py-0.5 text-[11px] font-semibold text-krem tabular-nums backdrop-blur-xs">
                          {secs > 0 ? formatDuration(secs, lang) : t('Siap main', 'Ready')}
                        </span>

                        {externalOnly ? (
                          <a
                            href={g.externalPlayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t(`Buka ${g.title}`, `Open ${g.title}`)}
                            className="btn-main absolute right-2 bottom-2 z-20 flex h-9 w-9 min-h-9! min-w-9! items-center justify-center rounded-full shadow-lg sm:h-10 sm:w-10"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => launchWebGame(g.id)}
                            aria-label={t(`Main ${g.title}`, `Play ${g.title}`)}
                            className="btn-main absolute right-2 bottom-2 z-20 flex h-9 w-9 min-h-9! min-w-9! items-center justify-center rounded-full shadow-lg sm:h-10 sm:w-10"
                          >
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-2.5">
                        <GameLink
                          slug={g.slug}
                          className="line-clamp-1 text-[14px] font-bold text-krem transition-colors hover:text-lampu"
                        >
                          {g.title}
                        </GameLink>
                        {ach.total > 0 && (
                          <div className="mt-1.5">
                            <div className="flex items-center justify-between text-[11.5px] text-redup tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Trophy className="h-3 w-3 text-lampu" aria-hidden="true" />
                                {ach.unlocked}/{ach.total}
                              </span>
                              <span>{pct}%</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-garis/80">
                              <div
                                className="h-full rounded-full bg-lampu transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Profil Gelar Penjaga Malam & Progres Seri */}
          <section aria-label={t('Profil Penjaga Malam', 'Player rank')} className="rounded-2xl bg-panel p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold tracking-wide uppercase">
                  <span className="inline-flex items-center gap-1 text-lampu">
                    <Award className="h-4 w-4" />
                    {t('Gelar Penjaga Malam', 'Night Watch Rank')}
                  </span>
                  {currentStreak > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-cabe px-2 py-0.5 text-[11px] text-white">
                      <Flame className="h-3 w-3 fill-current" />
                      Streak {currentStreak} {t('malam', 'nights')}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-papan text-[30px] leading-tight text-krem md:text-[38px]">{rankTitle}</p>
                {nextRankTitle ? (
                  <p className="mt-1 text-[13px] text-redup">
                    {t(`Menuju gelar "${nextRankTitle}"`, `Next rank: "${nextRankTitle}"`)} · {rank.progressPercent}%
                  </p>
                ) : (
                  <p className="mt-1 text-[13px] text-lampu">
                    {t('Gelar tertinggi tercapai!', 'Maximum rank achieved!')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleShareProfile}
                disabled={profileCardBusy}
                className="btn-2 inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold disabled:opacity-50"
              >
                <ImageIcon className="h-4 w-4 text-lampu" />
                {profileCardBusy ? '…' : t('Kartu Profil (PNG)', 'Profile Card (PNG)')}
              </button>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-garis">
              <div
                className="h-full rounded-full bg-lampu transition-all duration-500"
                style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
              />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-xl bg-kayu/60 p-3 md:gap-3 md:p-4">
              <button
                type="button"
                onClick={() => selectTab('statistik')}
                className="rounded-lg p-1 text-left transition hover:bg-panel2/60"
              >
                <span className="block text-[12px] text-redup sm:text-[13px]">{t('Waktu main', 'Playtime')}</span>
                <span className="mt-0.5 block text-[16px] leading-tight font-bold text-krem tabular-nums sm:text-[20px] md:text-[24px]">
                  {formatDuration(totalSeconds, lang)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => selectTab('statistik')}
                className="rounded-lg p-1 text-left transition hover:bg-panel2/60"
              >
                <span className="block text-[12px] text-redup sm:text-[13px]">{t('Game dicoba', 'Games played')}</span>
                <span className="mt-0.5 block text-[16px] leading-tight font-bold text-krem tabular-nums sm:text-[20px] md:text-[24px]">
                  {played.length}/{games.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => selectTab('pencapaian')}
                className="rounded-lg p-1 text-left transition hover:bg-panel2/60"
              >
                <span className="block text-[12px] text-redup sm:text-[13px]">{t('Pencapaian', 'Achievements')}</span>
                <span className="mt-0.5 block text-[16px] leading-tight font-bold text-lampu tabular-nums sm:text-[20px] md:text-[24px]">
                  {unlocked}/{total}
                </span>
              </button>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {seriesProgress.map((sp) => (
                <div key={sp.id} className="rounded-xl bg-kayu/45 p-3">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="truncate font-semibold text-krem">{sp.name}</span>
                    <span className="shrink-0 text-redup tabular-nums">
                      {sp.played}/{sp.total}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-garis">
                    <div
                      className="h-full rounded-full bg-lampu"
                      style={{ width: `${(sp.played / Math.max(1, sp.total)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bar Pencarian Cepat & Urutkan Pustaka */}
          <section
            aria-label={t('Cari dan urutkan pustaka', 'Search and sort library')}
            className="surface-card rounded-2xl p-3 sm:p-3.5"
          >
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-redup"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={libQuery}
                  onChange={(e) => setLibQuery(e.target.value)}
                  placeholder={t(
                    `Cari di ${games.length} game pustakamu (judul, genre, tag)…`,
                    `Search ${games.length} library games (title, genre, tag)…`
                  )}
                  aria-label={t('Cari game di pustaka', 'Search games in library')}
                  className="h-11 w-full rounded-xl border border-garis bg-kayu pr-11 pl-10 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                />
                {libQuery && (
                  <button
                    type="button"
                    onClick={() => setLibQuery('')}
                    aria-label={t('Hapus pencarian', 'Clear search')}
                    className="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-redup hover:text-krem"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="relative shrink-0 sm:w-60">
                <ArrowUpDown
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-lampu"
                  aria-hidden="true"
                />
                <select
                  value={libSort}
                  onChange={(e) => setLibSort(e.target.value as LibrarySort)}
                  aria-label={t('Urutkan daftar game', 'Sort library games')}
                  className="h-11 w-full appearance-none rounded-xl border border-garis bg-kayu pr-9 pl-10 text-[16px] font-semibold text-krem focus:border-lampu focus:outline-none sm:text-[14px]"
                >
                  <option value="recent">{t('Terakhir dimainkan', 'Recently played')}</option>
                  <option value="playtime">{t('Waktu main terbanyak', 'Most playtime')}</option>
                  <option value="achievements">{t('Pencapaian terbanyak', 'Most achievements')}</option>
                  <option value="az">{t('Judul A–Z', 'Title A–Z')}</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-redup"
                  aria-hidden="true"
                />
              </div>
            </div>

            {libQuery.trim() && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-garis/35 pt-2.5 text-[13px] text-redup">
                <span>
                  {t(
                    `Menampilkan ${filteredPlayed.length + filteredFresh.length} dari ${games.length} game untuk "${libQuery.trim()}"`,
                    `Showing ${filteredPlayed.length + filteredFresh.length} of ${games.length} games for "${libQuery.trim()}"`
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setLibQuery('')}
                  className="inline-flex h-10 items-center gap-1 rounded-full bg-panel2 px-3 text-[12.5px] font-semibold text-krem hover:bg-garis"
                >
                  <X className="h-3.5 w-3.5" />
                  {t('Reset', 'Clear')}
                </button>
              </div>
            )}
          </section>

          {/* Hasil pencarian kosong */}
          {libQuery.trim() && filteredPlayed.length === 0 && filteredFresh.length === 0 && (
            <div className="rounded-2xl bg-panel p-8 text-center">
              <p className="text-[18px] font-bold text-krem">
                {t('Tidak ada game yang cocok', 'No matching games found')}
              </p>
              <p className="mt-1 text-[14px] text-redup">
                {t('Coba kata kunci lain seperti "CCTV", "3D", atau nama game.', 'Try another keyword like "CCTV", "3D", or a game title.')}
              </p>
              <button
                type="button"
                onClick={() => setLibQuery('')}
                className="btn-main mt-4 h-11 rounded-full px-6 text-[14px] font-bold"
              >
                {t('Tampilkan semua game', 'Show all games')}
              </button>
            </div>
          )}

          {/* Sudah kamu mainkan (Played Games List with Per-Game Progress Bar + Pin + Play) */}
          {filteredPlayed.length > 0 && (
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={H2}>
                  {t('Sudah kamu mainkan', 'Played games')}{' '}
                  <span className="font-sans text-[15px] font-semibold text-redup tabular-nums">
                    ({filteredPlayed.length})
                  </span>
                </h2>
                <span className="text-[12.5px] text-redup">
                  {t('Tekan pin untuk menyematkan favorit (maks. 8)', 'Tap pin to favorite up to 8 games')}
                </span>
              </div>
              <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                {filteredPlayed.map((g) => {
                  const ach = achievementProgressByGame.get(g.id) ?? { unlocked: 0, total: 0 };
                  const achPct = ach.total > 0 ? Math.round((ach.unlocked / ach.total) * 100) : 0;
                  const isPerfected = ach.total > 0 && ach.unlocked === ach.total;
                  const isPinned = pinnedSet.has(g.id);
                  const lastDate = formatShortDate(library[g.id]?.lastPlayedAt, lang);
                  const externalOnly = isExternalOnlyGame(g);

                  return (
                    <li
                      key={g.id}
                      className={`surface-card flex items-center gap-2.5 rounded-xl p-2.5 pr-3 transition sm:gap-3 ${
                        isPinned ? 'border-lampu/40' : ''
                      }`}
                    >
                      <GameLink slug={g.slug} className="group flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                        <img
                          src={thumb(g.coverImage)}
                          alt=""
                          loading="lazy"
                          className="h-14 w-20 shrink-0 rounded-lg object-cover sm:h-[72px] sm:w-28"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-bold text-krem transition-colors group-hover:text-lampu sm:text-[16px]">
                            {g.title}
                          </span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-redup tabular-nums sm:text-[13px]">
                            <span className="font-semibold text-teks">{formatDuration(time(g.id), lang)}</span>
                            {lastDate && <span className="hidden sm:inline">· {lastDate}</span>}
                          </span>

                          {ach.total > 0 && (
                            <span className="mt-1.5 block">
                              <span className="flex items-center justify-between gap-2 text-[11.5px] tabular-nums">
                                <span className={isPerfected ? 'font-bold text-lampu' : 'text-redup'}>
                                  {ach.unlocked}/{ach.total} {t('trofi', 'trophies')}
                                </span>
                                <span className={isPerfected ? 'font-bold text-lampu' : 'text-redup'}>
                                  {isPerfected ? '100% ★' : `${achPct}%`}
                                </span>
                              </span>
                              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-garis">
                                <span
                                  className={`block h-full rounded-full transition-all duration-300 ${
                                    isPerfected ? 'bg-amber-400' : 'bg-lampu'
                                  }`}
                                  style={{ width: `${achPct}%` }}
                                />
                              </span>
                            </span>
                          )}
                        </span>
                      </GameLink>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => togglePinnedGame(g.id)}
                          aria-pressed={isPinned}
                          aria-label={
                            isPinned
                              ? t(`Lepas sematan ${g.title}`, `Unpin ${g.title}`)
                              : t(`Sematkan ${g.title} ke favorit`, `Pin ${g.title} to favorites`)
                          }
                          title={isPinned ? t('Lepas dari favorit', 'Unpin favorite') : t('Sematkan ke favorit', 'Pin favorite')}
                          className={`flex h-10 w-10 items-center justify-center rounded-full transition sm:h-11 sm:w-11 ${
                            isPinned
                              ? 'bg-lampu/20 text-lampu ring-1 ring-lampu/50 hover:bg-lampu/30'
                              : 'bg-kayu/80 text-redup hover:bg-panel2 hover:text-krem'
                          }`}
                        >
                          <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
                        </button>

                        {externalOnly ? (
                          <a
                            href={g.externalPlayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t(`Buka ${g.title}`, `Open ${g.title}`)}
                            className="btn-main flex h-10 w-10 items-center justify-center rounded-full sm:h-11 sm:w-11"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => launchWebGame(g.id)}
                            aria-label={t(`Main ${g.title}`, `Play ${g.title}`)}
                            className="btn-main flex h-10 w-10 items-center justify-center rounded-full sm:h-11 sm:w-11"
                          >
                            <Play className="ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Pembuat Playlist Rekomendasi Pribadi */}
          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <ListPlus className="h-5 w-5 text-lampu" />
                {t('Buat & bagikan playlist horor pilihanmu', 'Create & share a custom horror playlist')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-2.5 text-[14px] text-teks">
              {t(
                'Pilih sampai 8 game favoritmu, beri judul, lalu bagikan 1 tautan singkat ke teman atau penonton stream-mu.',
                'Pick up to 8 favorites, give it a title, and share a single link with friends or viewers.'
              )}
            </p>
            <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                maxLength={60}
                value={playlistTitle}
                onChange={(e) => setPlaylistTitle(e.target.value)}
                placeholder={t('Judul daftar (mis. Top 5 Horor Terseram)', 'Playlist title (e.g. Top 5 Scariest)')}
                className={INPUT}
              />
              <input
                type="text"
                maxLength={32}
                value={playlistCurator}
                onChange={(e) => setPlaylistCurator(e.target.value)}
                placeholder={t('Namamu (opsional)', 'Your name (optional)')}
                className={INPUT}
              />
            </div>
            <div className="mt-3 flex max-h-52 flex-wrap gap-1.5 overflow-y-auto rounded-xl bg-kayu/60 p-3">
              {games.map((g) => {
                const picked = playlistSlugs.includes(g.slug);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => togglePlaylistSlug(g.slug)}
                    aria-pressed={picked}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition ${
                      picked ? 'bg-lampu text-[#1c1305]' : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                    }`}
                  >
                    {picked && <Check className="h-3.5 w-3.5" />}
                    {g.title}
                  </button>
                );
              })}
            </div>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] text-redup">
                {playlistSlugs.length}/8 {t('game dipilih', 'games selected')}
              </span>
              <div className="flex gap-2">
                {playlistSlugs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPlaylistSlugs([])}
                    className="btn-2 h-10 rounded-full px-4 text-[13px] font-semibold"
                  >
                    {t('Reset', 'Clear')}
                  </button>
                )}
                <button
                  type="button"
                  disabled={playlistSlugs.length === 0}
                  onClick={handleCopyPlaylist}
                  className="btn-main inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-bold disabled:opacity-40"
                >
                  <Share2 className="h-4 w-4" />
                  {t('Bagikan tautan playlist', 'Share playlist link')}
                </button>
              </div>
            </div>
          </details>

          {/* Belum kamu coba (Unplayed Grid with 1-tap Pin toggle) */}
          {filteredFresh.length > 0 && (
            <section>
              <h2 className={H2}>
                {played.length ? t('Belum kamu coba', 'Not yet played') : t('Belum ada yang dimainkan', 'No games played yet')}{' '}
                <span className="font-sans text-[15px] font-semibold text-redup tabular-nums">
                  ({filteredFresh.length})
                </span>
              </h2>
              <p className="mt-1 mb-5 text-[15px] text-teks">
                {played.length
                  ? t(
                      `Masih ada ${filteredFresh.length} game yang menunggu. Ketuk ikon pin untuk menyematkan favoritmu.`,
                      `${filteredFresh.length} games are still waiting for you. Tap the pin icon to save favorites.`
                    )
                  : t(
                      'Pilih satu untuk mulai. Waktu main dan pencapaianmu akan tercatat di sini.',
                      'Pick one to start. Playtime and achievements are tracked here automatically.'
                    )}
              </p>
              <div className={GRID}>
                {filteredFresh.map((g) => {
                  const isPinned = pinnedSet.has(g.id);
                  return (
                    <div key={g.id} className="relative">
                      <GameCard game={g} hideWishlistButton />
                      <button
                        type="button"
                        onClick={() => togglePinnedGame(g.id)}
                        aria-pressed={isPinned}
                        aria-label={
                          isPinned
                            ? t(`Lepas sematan ${g.title}`, `Unpin ${g.title}`)
                            : t(`Sematkan ${g.title} ke favorit`, `Pin ${g.title} to favorites`)
                        }
                        title={isPinned ? t('Lepas dari favorit', 'Unpin favorite') : t('Sematkan ke favorit', 'Pin to favorites')}
                        className={`absolute top-2 right-2 z-20 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-xs transition ${
                          isPinned
                            ? 'bg-lampu text-[#1c1305] shadow-md ring-2 ring-kayu/80'
                            : 'bg-kayu/80 text-krem ring-1 ring-garis/60 hover:bg-panel2 hover:text-lampu'
                        }`}
                      >
                        <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Transfer Progres Manual (WI1:) */}
          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <ArrowLeftRight className="h-5 w-5 text-lampu" />
                {t('Pindahkan progres manual (kode WI1:)', 'Manual progress transfer (WI1: code)')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-[14px] leading-relaxed text-teks">
              {t(
                'Tanpa akun pun kamu tetap bisa memindahkan progres: salin kode dari perangkat ini, lalu tempel di perangkat lain.',
                'Even without an account, you can transfer progress: copy your code here and paste it on another device.'
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold"
              >
                <Copy className="h-4 w-4" />
                {t('Salin kode progres', 'Copy progress code')}
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={3}
                placeholder={t(
                  'Tempel kode progres (diawali WI1:...) di sini untuk memulihkan',
                  'Paste progress code (starts with WI1:...) here to restore'
                )}
                aria-label={t('Kode progres', 'Progress code')}
                className="w-full rounded-xl border border-garis bg-kayu px-3.5 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
              />
              <button
                type="button"
                onClick={handleImport}
                disabled={!importText.trim()}
                className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold disabled:opacity-40"
              >
                <Upload className="h-4 w-4" />
                {t('Muat kode progres', 'Restore progress')}
              </button>
              {transferMsg && <p className="text-[14px] text-lampu">{transferMsg}</p>}
            </div>
          </details>
        </div>
      )}

      {/* ===================================================================
          TAB 2: WISHLIST (N)
         =================================================================== */}
      {activeTab === 'wishlist' && (
        <div role="tabpanel" className="space-y-6">
          {saved.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-kayu text-lampu ring-1 ring-lampu/30">
                <Heart className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-[18px] font-bold text-krem">
                {t('Wishlist kamu masih kosong', 'Your wishlist is empty')}
              </p>
              <p className="mx-auto mt-1 max-w-md text-[15px] text-teks">
                {t(
                  'Buka halaman game mana saja, lalu tekan Wishlist untuk menyimpannya di daftar main nanti.',
                  'Open any game page and tap Wishlist to save it to your play-later list.'
                )}
              </p>
              <button
                type="button"
                onClick={navigateStore}
                className="btn-main mt-5 h-11 rounded-full px-6 text-[15px] font-bold"
              >
                {t('Lihat semua game', 'Browse all games')}
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={H2}>
                    {t('Daftar Incaran', 'Saved Wishlist')}{' '}
                    <span className="font-sans text-[15px] font-semibold text-redup tabular-nums">
                      ({saved.length})
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[14px] text-redup">
                    {t(
                      'Tekan tombol Play untuk langsung main, atau X untuk melepas dari wishlist.',
                      'Tap Play to jump right in, or X to remove from your wishlist.'
                    )}
                  </p>
                </div>
                {saved.filter((g) => Boolean(g.playUrl)).length > 1 && (
                  <button
                    type="button"
                    onClick={handlePlayRandomWishlist}
                    className="btn-2 inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold"
                  >
                    <Sparkles className="h-4 w-4 text-lampu" />
                    {t('Main acak dari Wishlist', 'Play random from Wishlist')}
                  </button>
                )}
              </div>

              <div className={GRID}>
                {saved.map((g) => (
                  <div key={g.id} className="relative">
                    <GameCard game={g} hideWishlistButton />
                    <button
                      type="button"
                      onClick={() => toggleWishlist(g.id)}
                      aria-label={t(`Hapus ${g.title} dari wishlist`, `Remove ${g.title} from wishlist`)}
                      title={t('Hapus dari wishlist', 'Remove from wishlist')}
                      className="absolute top-2 right-2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-kayu/85 text-krem ring-1 ring-garis/50 backdrop-blur-xs transition hover:bg-cabe hover:text-white hover:ring-cabe"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ===================================================================
          TAB 3: PENCAPAIAN (STEAM GLOBAL TROPHY CASE)
         =================================================================== */}
      {activeTab === 'pencapaian' && (
        <div role="tabpanel" className="space-y-6">
          {/* Global Trophy Showcase Hero Card */}
          <section
            aria-label={t('Ringkasan pencapaian global', 'Global achievement summary')}
            className="surface-card rounded-2xl p-5 md:p-6"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Completion Ring */}
              <div className="relative mx-auto flex h-28 w-28 shrink-0 items-center justify-center sm:mx-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    fill="none"
                    strokeWidth="8"
                    className="stroke-garis/75"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    fill="none"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE * (1 - completionPct / 100)}
                    className="stroke-lampu transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-papan text-[26px] leading-none text-krem tabular-nums">
                    {completionPct}%
                  </span>
                  <span className="mt-0.5 text-[11px] font-semibold text-redup uppercase">
                    {t('Selesai', 'Complete')}
                  </span>
                </div>
              </div>

              {/* Overall Numbers + Master Bar */}
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-lampu uppercase">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  {t('Etalase Pencapaian Global', 'Global Trophy Case')}
                </p>
                <h2 className="mt-1 font-papan text-[28px] leading-tight text-krem md:text-[34px]">
                  <span className="tabular-nums">
                    {unlocked} / {total}
                  </span>{' '}
                  {t('Trofi Terbuka', 'Trophies Unlocked')}
                </h2>
                <p className="mt-1 text-[14px] text-redup">
                  {t(
                    `${perfectGamesCount} dari ${games.length} game tamat 100% pencapaian · Klik kelangkaan di bawah untuk menyaring.`,
                    `${perfectGamesCount} of ${games.length} games 100% mastered · Tap a rarity below to filter.`
                  )}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-garis">
                  <div
                    className="h-full rounded-full bg-lampu transition-all duration-500"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Interactive Rarity Breakdown Pills */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {RARITY_ORDER.map((rar) => {
                const meta = RARITY_META[rar];
                const stat = rarityBreakdown[rar];
                const active = trophyRarity === rar;
                return (
                  <button
                    key={rar}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setTrophyRarity((prev) => (prev === rar ? 'all' : rar));
                      setShowAllTrophies(false);
                    }}
                    className={`inline-flex h-10 items-center justify-between gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition sm:justify-start ${
                      active ? meta.pillActive : meta.pillIdle
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                      {lang === 'en' ? meta.labelEn : meta.labelId}
                    </span>
                    <span className="font-bold tabular-nums">
                      {stat.unlocked}/{stat.total}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Filter Pills + Search + View Mode Toolbar */}
          <section
            aria-label={t('Filter pencapaian', 'Filter achievements')}
            className="flex flex-col gap-3 rounded-2xl bg-panel p-3.5 md:flex-row md:items-center md:justify-between"
          >
            <div className="tanpa-gulir flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0">
              {(
                [
                  { id: 'all', label: `${t('Semua', 'All')} (${total})` },
                  { id: 'unlocked', label: `${t('Terbuka', 'Unlocked')} (${unlocked})` },
                  { id: 'locked', label: `${t('Terkunci', 'Locked')} (${lockedCount})` },
                ] as Array<{ id: TrophyStatusFilter; label: string }>
              ).map((pill) => {
                const active = trophyStatus === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setTrophyStatus(pill.id);
                      setShowAllTrophies(false);
                    }}
                    className={`h-10 shrink-0 rounded-full px-4 text-[13.5px] font-semibold whitespace-nowrap transition ${
                      active
                        ? 'bg-krem text-malam'
                        : 'bg-kayu/80 text-teks ring-1 ring-garis/50 hover:bg-panel2 hover:text-krem'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <div className="relative min-w-[200px] flex-1 sm:w-60 sm:min-w-0 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-redup"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={trophyQuery}
                  onChange={(e) => {
                    setTrophyQuery(e.target.value);
                    setShowAllTrophies(false);
                  }}
                  placeholder={t('Cari game atau trofi…', 'Search game or trophy…')}
                  aria-label={t('Cari pencapaian atau nama game', 'Search achievements or game name')}
                  className="h-10 w-full rounded-xl border border-garis bg-kayu pr-9 pl-9 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[13.5px]"
                />
                {trophyQuery && (
                  <button
                    type="button"
                    onClick={() => setTrophyQuery('')}
                    aria-label={t('Hapus pencarian trofi', 'Clear trophy search')}
                    className="absolute top-1/2 right-0.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-redup hover:text-krem"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div
                className="inline-flex shrink-0 rounded-xl border border-garis/60 bg-kayu p-0.5"
                role="group"
                aria-label={t('Mode tampilan trofi', 'Trophy display mode')}
              >
                <button
                  type="button"
                  aria-pressed={trophyView === 'flat'}
                  onClick={() => setTrophyView('flat')}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition ${
                    trophyView === 'flat' ? 'bg-panel2 text-krem' : 'text-redup hover:text-krem'
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5" />
                  {t('Semua', 'Grid')}
                </button>
                <button
                  type="button"
                  aria-pressed={trophyView === 'grouped'}
                  onClick={() => setTrophyView('grouped')}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition ${
                    trophyView === 'grouped' ? 'bg-panel2 text-krem' : 'text-redup hover:text-krem'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {t('Per Game', 'By Game')}
                </button>
              </div>
            </div>
          </section>

          {/* Active Filter Indicator */}
          {(trophyRarity !== 'all' || trophyQuery.trim()) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-redup">
              <span>
                {t(
                  `Menampilkan ${filteredTrophies.length} pencapaian`,
                  `Showing ${filteredTrophies.length} achievements`
                )}
                {trophyRarity !== 'all'
                  ? ` · ${lang === 'en' ? RARITY_META[trophyRarity].labelEn : RARITY_META[trophyRarity].labelId}`
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setTrophyRarity('all');
                  setTrophyQuery('');
                  setTrophyStatus('all');
                }}
                className="inline-flex h-10 items-center gap-1 rounded-full bg-panel2 px-3 text-[12.5px] font-semibold text-krem hover:bg-garis"
              >
                <X className="h-3.5 w-3.5" />
                {t('Reset filter', 'Reset filters')}
              </button>
            </div>
          )}

          {/* Trophy Results */}
          {filteredTrophies.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-kayu text-lampu ring-1 ring-lampu/30">
                <Trophy className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-[18px] font-bold text-krem">
                {trophyStatus === 'unlocked' && unlocked === 0
                  ? t('Belum ada trofi yang terbuka', 'No trophies unlocked yet')
                  : t('Tidak ada pencapaian yang cocok', 'No matching achievements')}
              </p>
              <p className="mx-auto mt-1 max-w-md text-[14.5px] text-teks">
                {trophyStatus === 'unlocked' && unlocked === 0
                  ? t(
                      'Mainkan salah satu game horor WarungIndie untuk mulai membuka trofi Umum hingga Legendaris!',
                      'Play any WarungIndie horror game to start unlocking Common to Legendary trophies!'
                    )
                  : t(
                      'Coba ubah filter status, kelangkaan, atau kata kunci pencarianmu.',
                      'Try adjusting your status filter, rarity, or search query.'
                    )}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {trophyStatus === 'unlocked' && unlocked === 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setTrophyStatus('locked')}
                      className="btn-main h-11 rounded-full px-6 text-[14px] font-bold"
                    >
                      {t('Lihat trofi yang bisa diburu', 'Browse huntable trophies')}
                    </button>
                    <button
                      type="button"
                      onClick={() => launchRandomWebGame(true)}
                      className="btn-2 h-11 rounded-full px-5 text-[14px] font-semibold"
                    >
                      {t('Main game acak', 'Play random game')}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setTrophyStatus('all');
                      setTrophyRarity('all');
                      setTrophyQuery('');
                    }}
                    className="btn-main h-11 rounded-full px-6 text-[14px] font-bold"
                  >
                    {t('Tampilkan semua pencapaian', 'Show all achievements')}
                  </button>
                )}
              </div>
            </div>
          ) : trophyView === 'flat' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visibleFlatTrophies.map((item) => renderTrophyCard(item, false))}
              </div>
              {hasMoreTrophies && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllTrophies(true)}
                    className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14px] font-semibold"
                  >
                    <ChevronDown className="h-4 w-4 text-lampu" />
                    {t(
                      `Tampilkan semua (${filteredTrophies.length} pencapaian)`,
                      `Show all (${filteredTrophies.length} achievements)`
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {groupedTrophies.map(({ game, items }) => {
                const prog = achievementProgressByGame.get(game.id) ?? { unlocked: 0, total: 0 };
                const pct = prog.total > 0 ? Math.round((prog.unlocked / prog.total) * 100) : 0;
                const externalOnly = isExternalOnlyGame(game);
                return (
                  <section key={game.id} className="rounded-2xl border border-garis/45 bg-panel p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-garis/35 pb-3">
                      <GameLink slug={game.slug} className="group flex min-w-0 flex-1 items-center gap-3">
                        <img
                          src={thumb(game.coverImage)}
                          alt=""
                          loading="lazy"
                          className="h-12 w-20 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-[16px] font-bold text-krem transition-colors group-hover:text-lampu">
                            {game.title}
                          </h3>
                          <div className="mt-1 flex items-center gap-2 text-[12.5px] text-redup tabular-nums">
                            <span>
                              {prog.unlocked}/{prog.total} {t('terbuka', 'unlocked')} ({pct}%)
                            </span>
                            <span className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-garis sm:inline-block">
                              <span className="block h-full rounded-full bg-lampu" style={{ width: `${pct}%` }} />
                            </span>
                          </div>
                        </div>
                      </GameLink>

                      {externalOnly ? (
                        <a
                          href={game.externalPlayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-lampu" />
                          {t('Buka', 'Open')}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => launchWebGame(game.id)}
                          className="btn-main inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {t('Main', 'Play')}
                        </button>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {items.map((item) => renderTrophyCard(item, true))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          TAB 4: STATISTIK (STEAM REPLAY / PLAYER ANALYTICS)
         =================================================================== */}
      {activeTab === 'statistik' && (
        <div role="tabpanel" className="space-y-6">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={H2}>{t('Statistik & Rekap Bermain', 'Player Stats & Replay')}</h2>
              <p className="mt-0.5 text-[14px] text-redup">
                {t(
                  'Ringkasan waktu main, game favorit, dan sub-genre horor yang paling sering kamu jelajahi.',
                  'Your playtime breakdown, top played games, and favorite horror sub-genres.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareProfile}
              disabled={profileCardBusy}
              className="btn-2 inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold disabled:opacity-50"
            >
              <ImageIcon className="h-4 w-4 text-lampu" />
              {profileCardBusy ? '…' : t('Kartu Profil (PNG)', 'Profile Card (PNG)')}
            </button>
          </div>

          {/* 5 Top Summary KPI Cards */}
          <section
            aria-label={t('Ringkasan angka bermain', 'Key player metrics')}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          >
            <div className="surface-card rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-redup uppercase">
                <Clock className="h-3.5 w-3.5 text-lampu" aria-hidden="true" />
                {t('Total Waktu Main', 'Total Playtime')}
              </div>
              <p className="mt-2 text-[22px] leading-tight font-bold text-krem tabular-nums sm:text-[24px]">
                {formatDuration(totalSeconds, lang)}
              </p>
              <p className="mt-1 text-[12px] text-redup">
                {played.length > 0
                  ? t(`Rata-rata ${avgPlaytimeMins} mnt/game`, `Avg ${avgPlaytimeMins} min/game`)
                  : t('Belum ada sesi', 'No sessions yet')}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-redup uppercase">
                <Gamepad2 className="h-3.5 w-3.5 text-lampu" aria-hidden="true" />
                {t('Game Dicoba', 'Games Tried')}
              </div>
              <p className="mt-2 text-[22px] leading-tight font-bold text-krem tabular-nums sm:text-[24px]">
                {played.length}/{games.length}
              </p>
              <p className="mt-1 text-[12px] text-redup tabular-nums">
                {Math.round((played.length / Math.max(1, games.length)) * 100)}% {t('dari katalog', 'of catalog')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => selectTab('pencapaian')}
              className="surface-card rounded-2xl p-4 text-left transition hover:border-lampu/50"
            >
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-redup uppercase">
                <Trophy className="h-3.5 w-3.5 text-lampu" aria-hidden="true" />
                {t('Pencapaian', 'Achievements')}
              </div>
              <p className="mt-2 text-[22px] leading-tight font-bold text-lampu tabular-nums sm:text-[24px]">
                {completionPct}%
              </p>
              <p className="mt-1 text-[12px] text-redup tabular-nums">
                {unlocked}/{total} {t('terbuka', 'unlocked')}
              </p>
            </button>

            <div className="surface-card rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-redup uppercase">
                <Flame className="h-3.5 w-3.5 text-[#f0715b]" aria-hidden="true" />
                {t('Streak Terbaik', 'Best Streak')}
              </div>
              <p className="mt-2 text-[22px] leading-tight font-bold text-krem tabular-nums sm:text-[24px]">
                {bestStreak} {t('malam', 'nights')}
              </p>
              <p className="mt-1 text-[12px] text-redup">
                {currentStreak > 0
                  ? t(`Aktif: ${currentStreak} malam`, `Active: ${currentStreak} nights`)
                  : t('Tantangan malam', 'Daily streak')}
              </p>
            </div>

            <div className="surface-card col-span-2 rounded-2xl border-lampu/30 p-4 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-lampu uppercase">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                {t('Gelar Penjaga Malam', 'Night Watch Rank')}
              </div>
              <p className="mt-1.5 truncate font-papan text-[22px] leading-tight text-krem sm:text-[24px]">
                {rankTitle}
              </p>
              <p className="mt-1 truncate text-[12px] text-redup">
                {nextRankTitle
                  ? t(`${rank.progressPercent}% menuju ${nextRankTitle}`, `${rank.progressPercent}% to ${nextRankTitle}`)
                  : t('Gelar tertinggi!', 'Max rank achieved!')}
              </p>
            </div>
          </section>

          {/* Empty State if total playtime is 0 */}
          {totalSeconds === 0 ? (
            <section className="surface-card rounded-2xl border-lampu/30 p-8 text-center md:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lampu/15 text-lampu ring-1 ring-lampu/40">
                <BarChart3 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-papan text-[28px] leading-tight text-krem md:text-[34px]">
                {t('Mulai main game pertamamu', 'Play your first game')}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-[15px] leading-relaxed text-teks">
                {t(
                  'Begitu kamu memainkan game di WarungIndie, grafik game terlama, sub-genre horor favorit, serta progres gelar Penjaga Malam akan terisi otomatis di sini.',
                  'Once you start playing on WarungIndie, your top played games chart, favorite horror sub-genres, and Night Watch rank progress will automatically appear here.'
                )}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => launchRandomWebGame(true)}
                  className="btn-main inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-bold"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {t('Mulai main game pertamamu', 'Play your first game')}
                </button>
                <button
                  type="button"
                  onClick={navigateStore}
                  className="btn-2 inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold"
                >
                  {t(`Jelajahi ${games.length} game`, `Browse ${games.length} games`)}
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* 2-Column Analytics Charts: Top Played Games + Favorite Horror Sub-Genres */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Top Played Games Horizontal Bar Chart */}
                <section
                  aria-label={t('Grafik game paling lama dimainkan', 'Top played games chart')}
                  className="surface-card rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-2 text-[17px] font-bold text-krem">
                      <BarChart3 className="h-5 w-5 text-lampu" aria-hidden="true" />
                      {t('Game Paling Lama Dimainkan', 'Top Played Games')}
                    </h3>
                    <span className="rounded-full bg-kayu/80 px-2.5 py-0.5 text-[12px] font-semibold text-redup tabular-nums">
                      Top {topPlayedGames.length}
                    </span>
                  </div>

                  <ol className="mt-4 space-y-3.5">
                    {topPlayedGames.map((g, idx) => {
                      const secs = time(g.id);
                      const relPct = Math.max(5, Math.round((secs / maxPlayedSeconds) * 100));
                      const sharePct = Math.round((secs / Math.max(1, totalSeconds)) * 100);
                      return (
                        <li key={g.id} className="flex items-center gap-3">
                          <span
                            className={`w-5 shrink-0 text-center text-[13px] font-bold tabular-nums ${
                              idx === 0 ? 'text-lampu' : idx === 1 ? 'text-krem' : 'text-redup'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <GameLink slug={g.slug} className="shrink-0">
                            <img
                              src={thumb(g.coverImage)}
                              alt=""
                              loading="lazy"
                              className="h-10 w-16 rounded-lg object-cover ring-1 ring-garis/50 transition hover:ring-lampu/70"
                            />
                          </GameLink>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2 text-[13.5px]">
                              <GameLink
                                slug={g.slug}
                                className="truncate font-bold text-krem transition-colors hover:text-lampu"
                              >
                                {g.title}
                              </GameLink>
                              <span className="shrink-0 text-[12.5px] font-semibold text-teks tabular-nums">
                                {formatDuration(secs, lang)}
                                <span className="ml-1 text-redup">({sharePct}%)</span>
                              </span>
                            </div>
                            <div
                              role="progressbar"
                              aria-valuenow={relPct}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${g.title}: ${formatDuration(secs, lang)}`}
                              className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-kayu ring-1 ring-garis/40"
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  idx === 0
                                    ? 'bg-linear-to-r from-[#e9a32c] to-[#f8be54]'
                                    : 'bg-lampu/80'
                                }`}
                                style={{ width: `${relPct}%` }}
                              />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>

                {/* Favorite Horror Sub-Genres Breakdown */}
                <section
                  aria-label={t('Sub-genre horor favorit', 'Favorite horror sub-genres')}
                  className="surface-card rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-2 text-[17px] font-bold text-krem">
                      <Sparkles className="h-5 w-5 text-lampu" aria-hidden="true" />
                      {t('Sub-Genre Horor Favoritmu', 'Favorite Horror Sub-Genres')}
                    </h3>
                    <span className="text-[12px] text-redup">
                      {t('Berdasar waktu main', 'By playtime')}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-4">
                    {subGenreStats.map((sub, idx) => {
                      const barPct =
                        sub.playtimeSeconds > 0
                          ? Math.max(6, Math.round((sub.playtimeSeconds / maxGenreSeconds) * 100))
                          : 0;
                      const isTop = idx === 0 && sub.playtimeSeconds > 0;
                      const label = lang === 'en' ? sub.labelEn : sub.labelId;
                      return (
                        <li key={sub.id}>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
                            <span className="inline-flex items-center gap-2 font-bold text-krem">
                              <span>{label}</span>
                              {isTop && (
                                <span className="rounded-full bg-lampu/20 px-2 py-0.5 text-[11px] font-bold text-lampu ring-1 ring-lampu/40">
                                  {t('Favoritmu', 'Top Genre')}
                                </span>
                              )}
                            </span>
                            <span className="text-[12.5px] text-redup tabular-nums">
                              <strong className="font-semibold text-teks">
                                {formatDuration(sub.playtimeSeconds, lang)}
                              </strong>{' '}
                              · {sub.playedCount}/{sub.catalogCount} {t('game', 'games')}
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={barPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${label}: ${formatDuration(sub.playtimeSeconds, lang)}`}
                            className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-kayu ring-1 ring-garis/40"
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${sub.barClass}`}
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </div>

              {/* Series Mastery Breakdown */}
              <section
                aria-label={t('Progres seri WarungIndie', 'WarungIndie series progress')}
                className="surface-card rounded-2xl p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 text-[17px] font-bold text-krem">
                    <Layers className="h-5 w-5 text-lampu" aria-hidden="true" />
                    {t('Penjelajahan Seri WarungIndie', 'WarungIndie Series Completion')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => selectTab('pencapaian')}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-panel2 px-3.5 text-[13px] font-semibold text-lampu hover:bg-garis"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {t('Buka Etalase Trofi', 'Open Trophy Case')}
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {seriesProgress.map((sp) => {
                    const pct = Math.round((sp.played / Math.max(1, sp.total)) * 100);
                    return (
                      <div key={sp.id} className="rounded-xl bg-kayu/65 p-3.5">
                        <div className="flex items-center justify-between gap-2 text-[13.5px]">
                          <span className="truncate font-bold text-krem">{sp.name}</span>
                          <span className="shrink-0 font-semibold text-lampu tabular-nums">{pct}%</span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-redup tabular-nums">
                          {sp.played}/{sp.total} {t('game dicoba', 'games played')}
                        </p>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-garis">
                          <div
                            className="h-full rounded-full bg-lampu transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* Riwayat Main Akun (Cross-Device Play History dari /api/games/history) */}
          <section
            aria-label={t('Riwayat Main Akun', 'Account Play History')}
            className="surface-card rounded-2xl p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="inline-flex items-center gap-2 text-[17px] font-bold text-krem">
                  <Cloud className="h-5 w-5 text-lampu" aria-hidden="true" />
                  {t('Riwayat Main', 'Play History')}
                </h3>
                <p className="mt-0.5 text-[12.5px] text-redup">
                  {user
                    ? t(
                        `Catatan pertandingan & progres tersinkronisasi untuk @${user.username}.`,
                        `Match log & cloud-synced game progress for @${user.username}.`
                      )
                    : t(
                        'Masuk ke akun WarungIndie untuk menyimpan progres & riwayat pertandingan lintas perangkat.',
                        'Sign in to your WarungIndie account to sync progress & match history across devices.'
                      )}
                </p>
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={() => setPlayHistorySeq((n) => n + 1)}
                  disabled={playHistoryLoading}
                  className="btn-2 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 text-lampu ${playHistoryLoading ? 'animate-spin' : ''}`} />
                  {t('Segarkan', 'Refresh')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="btn-main inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[12.5px] font-bold"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {t('Masuk', 'Sign In')}
                </button>
              )}
            </div>

            {user && (
              <div className="mt-4 space-y-4">
                {playHistoryLoading && !playHistoryLoaded ? (
                  <p className="text-[13px] text-redup">{t('Memuat riwayat main…', 'Loading play history…')}</p>
                ) : playHistorySummary.length === 0 && playHistoryRecent.length === 0 ? (
                  <div className="rounded-xl border border-garis/45 bg-kayu/55 px-4 py-4 text-[13px] text-redup">
                    {t(
                      'Belum ada pertandingan tercatat di akunmu. Selesaikan satu ronde di game yang mendukung Cloud Save (seperti Age of War Chronicles) dan hasilnya akan otomatis muncul di sini.',
                      'No matches recorded yet. Finish a match in a cloud-enabled game (such as Age of War Chronicles) and your results will appear here automatically.'
                    )}
                  </div>
                ) : (
                  <>
                    {playHistorySummary.length > 0 && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {playHistorySummary.map((s) => {
                          const matchedGame = gameBySlug.get(s.gameSlug);
                          const title = matchedGame?.title ?? formatSlugFallback(s.gameSlug);
                          const winRate =
                            s.totalPlays > 0 ? Math.round((s.wins / s.totalPlays) * 100) : 0;
                          return (
                            <div
                              key={s.gameSlug}
                              className="flex items-center gap-3 rounded-xl border border-garis/50 bg-kayu/65 p-3"
                            >
                              {matchedGame && (
                                <GameLink slug={matchedGame.slug} className="shrink-0">
                                  <img
                                    src={thumb(matchedGame.coverImage)}
                                    alt=""
                                    loading="lazy"
                                    className="h-12 w-20 rounded-lg object-cover ring-1 ring-garis/50"
                                  />
                                </GameLink>
                              )}
                              <div className="min-w-0 flex-1">
                                {matchedGame ? (
                                  <GameLink
                                    slug={matchedGame.slug}
                                    className="block truncate text-[14px] font-bold text-krem hover:text-lampu"
                                  >
                                    {title}
                                  </GameLink>
                                ) : (
                                  <p className="truncate text-[14px] font-bold text-krem">{title}</p>
                                )}
                                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] text-redup tabular-nums">
                                  <span>
                                    <strong className="text-teks">{s.totalPlays}</strong>{' '}
                                    {t('main', 'plays')}
                                  </span>
                                  <span>
                                    <strong className="text-emerald-400">{s.wins}</strong>{' '}
                                    {t('menang', 'wins')} ({winRate}%)
                                  </span>
                                  {s.bestScore > 0 && (
                                    <span>
                                      {t('Skor', 'Best')}{' '}
                                      <strong className="text-lampu">{s.bestScore.toLocaleString()}</strong>
                                    </span>
                                  )}
                                  <span>{formatDuration(s.totalDurationSec, lang)}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {playHistoryRecent.length > 0 && (
                      <div className="overflow-hidden rounded-xl border border-garis/45 bg-kayu/50">
                        <div className="border-b border-garis/40 px-3.5 py-2 text-[11.5px] font-bold tracking-wide text-redup uppercase">
                          {t('Pertandingan Terbaru', 'Recent Matches')}
                        </div>
                        <ul className="divide-y divide-garis/35">
                          {playHistoryRecent.slice(0, 12).map((ev) => {
                            const matchedGame = gameBySlug.get(ev.gameSlug);
                            const title = matchedGame?.title ?? formatSlugFallback(ev.gameSlug);
                            const dateLabel = formatShortDate(
                              ev.playedAt ? new Date(ev.playedAt).toISOString() : null,
                              lang
                            );
                            return (
                              <li
                                key={ev.id}
                                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[13px]"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                      ev.victory
                                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                                        : 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40'
                                    }`}
                                  >
                                    {ev.victory ? t('Menang', 'Win') : t('Kalah', 'Defeat')}
                                  </span>
                                  {matchedGame ? (
                                    <GameLink
                                      slug={matchedGame.slug}
                                      className="truncate font-semibold text-krem hover:text-lampu"
                                    >
                                      {title}
                                    </GameLink>
                                  ) : (
                                    <span className="truncate font-semibold text-krem">{title}</span>
                                  )}
                                  <span className="shrink-0 rounded-md bg-panel2 px-2 py-0.5 text-[11px] font-semibold text-teks">
                                    {formatModeLabel(ev.mode, lang)}
                                  </span>
                                  {ev.difficulty && ev.difficulty !== 'normal' && (
                                    <span className="hidden shrink-0 rounded-md bg-kayu px-1.5 py-0.5 text-[10.5px] font-semibold text-redup uppercase sm:inline-block">
                                      {ev.difficulty}
                                    </span>
                                  )}
                                </div>

                                <div className="flex shrink-0 items-center gap-3 text-[12px] text-redup tabular-nums">
                                  {ev.score > 0 && (
                                    <span>
                                      <strong className="text-lampu">{ev.score.toLocaleString()}</strong>{' '}
                                      {t('poin', 'pts')}
                                    </span>
                                  )}
                                  {ev.kills > 0 && (
                                    <span className="hidden sm:inline">
                                      {ev.kills} {t('tumbang', 'kills')}
                                    </span>
                                  )}
                                  <span>{formatDuration(ev.durationSec, lang)}</span>
                                  {dateLabel && <span className="hidden text-redup/80 md:inline">{dateLabel}</span>}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
