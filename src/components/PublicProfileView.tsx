import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Cloud,
  ExternalLink,
  Flame,
  Gamepad2,
  Medal,
  MessageSquare,
  Pin,
  Play,
  Share2,
  Swords,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  UserX,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { UiLang } from '../lib/i18n';
import { computePlayerRank } from '../lib/playerRank';
import {
  fetchPublicProfile,
  publicProfileUrl,
  type PublicProfileData,
  type PublicProfileGameEntry,
} from '../lib/profileApi';
import { thumb } from '../lib/thumb';
import type { Game, GameAchievement } from '../types/game';
import { AchievementMark } from './AchievementMark';
import { GameLink } from './GameLink';

type AchievementRarity = GameAchievement['rarity'];
type PlayedSortMode = 'playtime' | 'recent';

const H2 = 'font-papan text-[24px] leading-tight text-krem md:text-[28px]';
const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
    badge: string;
    cardClass: string;
    iconBg: string;
    dot: string;
  }
> = {
  Legendaris: {
    labelId: 'Legendaris',
    labelEn: 'Legendary',
    badge: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
    cardClass:
      'border-amber-400/45 shadow-[0_0_26px_-12px_rgba(251,191,36,0.5)] hover:border-amber-300/70',
    iconBg: 'bg-amber-500/20 ring-1 ring-amber-400/50',
    dot: 'bg-amber-400',
  },
  Epik: {
    labelId: 'Epik',
    labelEn: 'Epic',
    badge: 'border-purple-400/45 bg-purple-500/15 text-purple-200',
    cardClass:
      'border-purple-400/45 shadow-[0_0_24px_-12px_rgba(192,132,252,0.45)] hover:border-purple-300/70',
    iconBg: 'bg-purple-500/20 ring-1 ring-purple-400/50',
    dot: 'bg-purple-400',
  },
  Langka: {
    labelId: 'Langka',
    labelEn: 'Rare',
    badge: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
    cardClass:
      'border-sky-400/45 shadow-[0_0_22px_-12px_rgba(56,189,248,0.4)] hover:border-sky-300/70',
    iconBg: 'bg-sky-500/20 ring-1 ring-sky-400/50',
    dot: 'bg-sky-400',
  },
  Umum: {
    labelId: 'Umum',
    labelEn: 'Common',
    badge: 'border-garis bg-kayu/80 text-teks',
    cardClass: 'border-lampu/30 hover:border-lampu/55',
    iconBg: 'bg-lampu/15 ring-1 ring-lampu/35',
    dot: 'bg-teks',
  },
};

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

function formatDate(value: string | number | null | undefined, lang: UiLang, monthOnly = false): string | null {
  if (value === null || value === undefined || value === '' || value === 0) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(
    lang === 'en' ? 'en-US' : 'id-ID',
    monthOnly
      ? { month: 'short', year: 'numeric' }
      : { day: 'numeric', month: 'short', year: 'numeric' }
  );
}

function isExternalOnlyGame(g: Game): boolean {
  return g.playMode === 'external-web' && !g.playUrl && Boolean(g.externalPlayUrl);
}

interface ResolvedTrophy {
  key: string;
  game: Game;
  achievement: GameAchievement;
  unlockedAt: string | null;
}

interface ResolvedPlayedGame {
  game: Game;
  entry: PublicProfileGameEntry;
}

export const PublicProfileView: React.FC<{ username: string }> = ({ username }) => {
  const { games, openGameDetail, launchWebGame, navigateStore, showToast, lang, t } = useStore();

  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [playedSort, setPlayedSort] = useState<PlayedSortMode>('playtime');
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setProfile(null);

    void fetchPublicProfile(username, controller.signal).then((data) => {
      if (cancelled) return;
      setProfile(data);
      setLoading(false);
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [username]);

  useEffect(() => {
    if (profile) {
      document.title =
        lang === 'en'
          ? `${profile.displayName} (@${profile.username}) | WarungIndie`
          : `Profil ${profile.displayName} (@${profile.username}) | WarungIndie`;
    } else if (!loading) {
      document.title =
        lang === 'en' ? 'Profile not found | WarungIndie' : 'Profil tidak ditemukan | WarungIndie';
    }
  }, [profile, loading, lang]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const gameById = useMemo(() => new Map(games.map((g) => [g.id, g])), [games]);

  const totalCatalogAchievements = useMemo(
    () => games.reduce((sum, g) => sum + g.achievements.length, 0),
    [games]
  );

  const achievementLookup = useMemo(() => {
    const map = new Map<string, { game: Game; achievement: GameAchievement }>();
    for (const game of games) {
      for (const achievement of game.achievements) {
        if (!map.has(achievement.id)) {
          map.set(achievement.id, { game, achievement });
        }
      }
    }
    return map;
  }, [games]);

  const playtimeByGameId = useMemo(() => {
    const map = new Map<string, PublicProfileGameEntry>();
    for (const entry of profile?.recentGames ?? []) {
      map.set(entry.gameId, entry);
    }
    return map;
  }, [profile]);

  const pinnedList = useMemo(() => {
    if (!profile) return [];
    return profile.pinnedGames
      .slice(0, 6)
      .map((id) => gameById.get(id))
      .filter((g): g is Game => Boolean(g));
  }, [profile, gameById]);

  const { showcaseTrophies, rarityCounts } = useMemo(() => {
    const counts: Record<AchievementRarity, number> = {
      Legendaris: 0,
      Epik: 0,
      Langka: 0,
      Umum: 0,
    };
    if (!profile) {
      return { showcaseTrophies: [] as ResolvedTrophy[], rarityCounts: counts };
    }

    const seen = new Set<string>();
    const resolved: ResolvedTrophy[] = [];
    const timestamps = profile.unlockedAchievements ?? {};

    for (const id of profile.unlockedAchievementIds) {
      if (seen.has(id)) continue;
      seen.add(id);
      const hit = achievementLookup.get(id);
      if (!hit) continue;
      counts[hit.achievement.rarity] += 1;
      resolved.push({
        key: `${hit.game.id}:${hit.achievement.id}`,
        game: hit.game,
        achievement: hit.achievement,
        unlockedAt: timestamps[id] || null,
      });
    }

    resolved.sort((a, b) => {
      const rarCmp = RARITY_RANK[a.achievement.rarity] - RARITY_RANK[b.achievement.rarity];
      if (rarCmp !== 0) return rarCmp;
      const dateCmp = (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '');
      if (dateCmp !== 0) return dateCmp;
      return a.game.title.localeCompare(b.game.title, lang === 'en' ? 'en' : 'id');
    });

    return {
      showcaseTrophies: resolved.slice(0, 8),
      rarityCounts: counts,
    };
  }, [profile, achievementLookup, lang]);

  const playedHistory = useMemo<ResolvedPlayedGame[]>(() => {
    if (!profile) return [];
    const items: ResolvedPlayedGame[] = [];
    for (const entry of profile.recentGames) {
      const game = gameById.get(entry.gameId);
      if (game) items.push({ game, entry });
    }
    items.sort((a, b) => {
      if (playedSort === 'recent') {
        const dt = (b.entry.lastPlayedAt ?? '').localeCompare(a.entry.lastPlayedAt ?? '');
        if (dt !== 0) return dt;
        return b.entry.playtimeSeconds - a.entry.playtimeSeconds;
      }
      if (b.entry.playtimeSeconds !== a.entry.playtimeSeconds) {
        return b.entry.playtimeSeconds - a.entry.playtimeSeconds;
      }
      return (b.entry.lastPlayedAt ?? '').localeCompare(a.entry.lastPlayedAt ?? '');
    });
    return items.slice(0, 8);
  }, [profile, gameById, playedSort]);

  const maxPlayedSeconds = useMemo(() => {
    let max = 1;
    for (const entry of profile?.recentGames ?? []) {
      if (entry.playtimeSeconds > max) max = entry.playtimeSeconds;
    }
    return max;
  }, [profile]);

  const rank = useMemo(() => {
    if (!profile) return null;
    return computePlayerRank({
      playedCount: profile.stats.playedCount,
      unlockedAchievements: profile.stats.unlockedAchievementsCount,
      totalMinutes: Math.floor(profile.stats.totalPlaytimeSeconds / 60),
      bestStreak: Math.max(profile.stats.streakCurrent, profile.stats.streakBest),
    });
  }, [profile]);

  const handleShareProfile = async () => {
    if (!profile) return;
    const url = publicProfileUrl(profile.username);
    const shareTitle = t(
      `Profil @${profile.username} di WarungIndie`,
      `@${profile.username}'s Profile on WarungIndie`
    );
    const shareText = t(
      `Lihat etalase pencapaian & rekor ${profile.displayName} (@${profile.username}) di WarungIndie. Berani tantang skornya?`,
      `Check out ${profile.displayName} (@${profile.username})'s trophy case & records on WarungIndie. Dare to beat their score?`
    );

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        showToast(t('Tautan profil dibagikan!', 'Profile link shared!'));
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Fallback ke clipboard jika Web Share gagal
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
      showToast(t('Tautan profil disalin! Bagikan ke temanmu.', 'Profile link copied! Share it with friends.'));
    } catch {
      showToast(url);
    }
  };

  /* -------------------- LOADING SKELETON -------------------- */
  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={t('Memuat profil pemain…', 'Loading player profile…')}
        className="min-w-0 space-y-7 overflow-x-clip md:space-y-9"
      >
        <span className="sr-only">{t('Memuat profil pemain…', 'Loading player profile…')}</span>

        <div className="flex items-center justify-between gap-3">
          <div className="wi-skeleton h-11 w-48 rounded-full" />
          <div className="wi-skeleton h-11 w-36 rounded-full" />
        </div>

        <div className="surface-card rounded-2xl p-5 sm:p-6 md:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="wi-skeleton h-20 w-20 shrink-0 rounded-2xl sm:h-24 sm:w-24" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="wi-skeleton h-9 w-52 max-w-full rounded-xl" />
                <div className="wi-skeleton h-4 w-32 rounded-lg" />
                <div className="flex flex-wrap gap-2 pt-1">
                  <div className="wi-skeleton h-7 w-28 rounded-full" />
                  <div className="wi-skeleton h-7 w-32 rounded-full" />
                </div>
              </div>
            </div>
            <div className="wi-skeleton mx-auto h-28 w-28 shrink-0 rounded-full lg:mx-0" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="wi-skeleton h-20 rounded-xl" />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="wi-skeleton h-7 w-56 rounded-lg" />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="wi-skeleton h-56 rounded-2xl" />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="wi-skeleton h-7 w-64 rounded-lg" />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="wi-skeleton h-28 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* -------------------- 404 NOT FOUND STATE -------------------- */
  if (!profile || !rank) {
    const cleanHandle = username.trim().replace(/^@+/, '');
    return (
      <div className="min-w-0 space-y-6 overflow-x-clip">
        <div className="flex items-center">
          <button
            type="button"
            onClick={navigateStore}
            className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold"
          >
            <ArrowLeft className="h-4 w-4 text-lampu" aria-hidden="true" />
            {t('Kembali ke WarungIndie', 'Back to WarungIndie')}
          </button>
        </div>

        <section
          aria-label={t('Profil tidak ditemukan', 'Profile not found')}
          className="surface-card mx-auto max-w-xl rounded-2xl px-6 py-10 text-center sm:px-8 sm:py-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-kayu text-lampu ring-1 ring-lampu/35">
            <UserX className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-papan text-[30px] leading-tight text-krem sm:text-[36px]">
            {t('Profil tidak ditemukan', 'Profile not found')}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-[15px] leading-relaxed text-teks">
            {cleanHandle
              ? t(
                  `Akun @${cleanHandle} tidak ditemukan di WarungIndie. Pastikan ejaan username sudah benar atau kembali jelajahi katalog game.`,
                  `Account @${cleanHandle} was not found on WarungIndie. Double-check the username spelling or head back to browse the catalog.`
                )
              : t(
                  'Tautan profil yang kamu buka tidak valid atau belum terdaftar di WarungIndie.',
                  'The profile link you opened is invalid or not registered on WarungIndie.'
                )}
          </p>
          <button
            type="button"
            onClick={navigateStore}
            className="btn-main mt-6 inline-flex h-11 items-center gap-2 rounded-full px-6 text-[15px] font-bold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('Kembali ke Beranda', 'Back to Home')}
          </button>
        </section>
      </div>
    );
  }

  /* -------------------- LOADED PUBLIC PROFILE -------------------- */
  const rankTitle = lang === 'en' ? rank.titleEn : rank.titleId;
  const nextRankTitle = lang === 'en' ? rank.nextTitleEn : rank.nextTitleId;
  const memberSince = formatDate(profile.createdAt, lang, true);
  const lastSyncDate = formatDate(profile.cloudUpdatedAt, lang, false);
  const completionPct =
    totalCatalogAchievements > 0
      ? Math.min(100, Math.round((profile.stats.unlockedAchievementsCount / totalCatalogAchievements) * 100))
      : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - completionPct / 100);

  return (
    <div className="min-w-0 space-y-7 overflow-x-clip md:space-y-9">
      {/* Top Action Bar */}
      <nav
        aria-label={t('Navigasi profil', 'Profile navigation')}
        className="flex flex-wrap items-center justify-between gap-2.5"
      >
        <button
          type="button"
          onClick={navigateStore}
          className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold"
        >
          <ArrowLeft className="h-4 w-4 text-lampu" aria-hidden="true" />
          <span>{t('Kembali ke WarungIndie', 'Back to WarungIndie')}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleShareProfile()}
          className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{t('Tautan Disalin!', 'Link Copied!')}</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('Bagikan Profil', 'Share Profile')}</span>
            </>
          )}
        </button>
      </nav>

      {/* Hero Profile Card */}
      <header className="surface-card relative overflow-hidden rounded-2xl border-lampu/35 p-5 sm:p-6 md:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-lampu/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Avatar + Identity + Rank */}
          <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-start">
            <div
              aria-hidden="true"
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-kayu text-[42px] ring-2 ring-lampu/45 shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:h-24 sm:w-24 sm:text-[50px]"
            >
              {profile.avatarEmoji || '🕯️'}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h1 className="font-papan text-[30px] leading-none text-krem break-words sm:text-[38px] md:text-[42px]">
                  {profile.displayName}
                </h1>
                <span className="font-mono-tech text-[14px] font-semibold text-redup">
                  @{profile.username}
                </span>
              </div>

              {/* Badges: Rank, Member Since, Streak, Cloud Sync */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-lampu/45 bg-lampu/15 px-3 py-1 text-[12.5px] font-bold text-lampu">
                  <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {rankTitle}
                </span>

                {memberSince && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-garis/60 bg-kayu/75 px-3 py-1 text-[12px] font-semibold text-teks">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-redup" aria-hidden="true" />
                    {t(`Bergabung ${memberSince}`, `Joined ${memberSince}`)}
                  </span>
                )}

                {profile.stats.streakCurrent > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cabe px-3 py-1 text-[12px] font-bold text-white">
                    <Flame className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                    {t(
                      `Streak ${profile.stats.streakCurrent} malam`,
                      `${profile.stats.streakCurrent}-night streak`
                    )}
                  </span>
                ) : profile.stats.streakBest > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-garis/60 bg-kayu/75 px-3 py-1 text-[12px] font-semibold text-teks">
                    <Flame className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
                    {t(
                      `Rekor streak ${profile.stats.streakBest} malam`,
                      `Best streak: ${profile.stats.streakBest}`
                    )}
                  </span>
                ) : null}

                {lastSyncDate && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-garis/45 bg-kayu/55 px-2.5 py-1 text-[11.5px] text-redup">
                    <Cloud className="h-3 w-3 shrink-0 text-lampu" aria-hidden="true" />
                    {t(`Sync ${lastSyncDate}`, `Synced ${lastSyncDate}`)}
                  </span>
                )}
              </div>

              {/* Rank progress bar */}
              <div className="mt-3.5 max-w-md">
                <div className="flex items-center justify-between gap-2 text-[12px] text-redup">
                  <span className="truncate">
                    {nextRankTitle
                      ? t(`Menuju "${nextRankTitle}"`, `Next rank: "${nextRankTitle}"`)
                      : t('Gelar tertinggi tercapai!', 'Maximum rank achieved!')}
                  </span>
                  <span className="shrink-0 font-bold text-lampu tabular-nums">
                    {rank.progressPercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-garis/85">
                  <div
                    className="h-full rounded-full bg-lampu transition-all duration-500"
                    style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SVG Trophy Completion Ring */}
          <div className="flex shrink-0 items-center justify-center gap-4 rounded-2xl border border-garis/45 bg-kayu/60 px-5 py-3.5 lg:flex-col lg:gap-1.5 lg:px-5 lg:py-4">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center sm:h-28 sm:w-28">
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
                  strokeDashoffset={ringOffset}
                  className="stroke-lampu transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-papan text-[24px] leading-none text-krem tabular-nums sm:text-[26px]">
                  {completionPct}%
                </span>
                <span className="mt-0.5 text-[10.5px] font-bold tracking-wide text-redup uppercase">
                  {t('Trofi', 'Trophies')}
                </span>
              </div>
            </div>
            <div className="text-left lg:text-center">
              <p className="text-[13px] font-bold text-krem tabular-nums">
                {profile.stats.unlockedAchievementsCount} / {totalCatalogAchievements}
              </p>
              <p className="text-[11.5px] text-redup">
                {t('Pencapaian katalog', 'Catalog trophies')}
              </p>
            </div>
          </div>
        </div>

        {/* 4 Compact Stat Pills */}
        <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          <div className="rounded-xl border border-garis/45 bg-kayu/70 p-3 sm:p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-redup">
              <Gamepad2 className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
              <span className="truncate">{t('Game Dimainkan', 'Games Played')}</span>
            </p>
            <p className="mt-1.5 font-papan text-[24px] leading-none text-krem tabular-nums sm:text-[26px]">
              {profile.stats.playedCount}
              <span className="ml-1 font-sans text-[12px] font-semibold text-redup">
                /{games.length}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-garis/45 bg-kayu/70 p-3 sm:p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-redup">
              <Clock className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
              <span className="truncate">{t('Total Jam Main', 'Total Playtime')}</span>
            </p>
            <p className="mt-1.5 truncate font-papan text-[24px] leading-none text-krem tabular-nums sm:text-[26px]">
              {formatDuration(profile.stats.totalPlaytimeSeconds, lang)}
            </p>
          </div>

          <div className="rounded-xl border border-garis/45 bg-kayu/70 p-3 sm:p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-redup">
              <Trophy className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
              <span className="truncate">{t('Pencapaian Terbuka', 'Achievements')}</span>
            </p>
            <p className="mt-1.5 font-papan text-[24px] leading-none text-krem tabular-nums sm:text-[26px]">
              {profile.stats.unlockedAchievementsCount}
              <span className="ml-1 font-sans text-[12px] font-semibold text-redup">
                /{totalCatalogAchievements}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-garis/45 bg-kayu/70 p-3 sm:p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-redup">
              <Medal className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
              <span className="truncate">{t('Rekor Papan Skor', 'Board Records')}</span>
            </p>
            <p className="mt-1.5 font-papan text-[24px] leading-none text-krem tabular-nums sm:text-[26px]">
              {profile.topScores.length}
            </p>
          </div>
        </div>
      </header>

      {/* ===================================================================
          GAME FAVORIT DISEMATKAN (PINNED FAVORITES)
         =================================================================== */}
      {pinnedList.length > 0 && (
        <section aria-labelledby="profile-pinned-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lampu/15 text-lampu ring-1 ring-lampu/35">
                <Pin className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <div>
                <h2 id="profile-pinned-heading" className={H2}>
                  {t('Game Favorit Disematkan', 'Pinned Favorite Games')}
                </h2>
                <p className="text-[13px] text-redup">
                  {t(
                    `Pilihan utama ${profile.displayName} — tekan Tantang untuk langsung main di browser.`,
                    `${profile.displayName}'s top picks — tap Challenge to jump right into the browser.`
                  )}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-lampu/35 bg-lampu/10 px-3 py-1 text-[12px] font-bold text-lampu tabular-nums">
              {pinnedList.length}/6
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {pinnedList.map((g) => {
              const entry = playtimeByGameId.get(g.id);
              const secs = entry?.playtimeSeconds ?? 0;
              const externalOnly = isExternalOnlyGame(g);

              return (
                <article
                  key={g.id}
                  className="surface-card group flex flex-col overflow-hidden rounded-2xl border-garis/55 transition hover:border-lampu/60"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-kayu">
                    <GameLink slug={g.slug} className="block h-full w-full">
                      <img
                        src={thumb(g.coverImage)}
                        alt={g.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-kayu/95 via-kayu/35 to-transparent"
                      />
                    </GameLink>

                    <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-kayu/85 px-2.5 py-1 text-[11px] font-bold text-lampu ring-1 ring-lampu/40 backdrop-blur-xs">
                      <Pin className="h-3 w-3 fill-current" aria-hidden="true" />
                      {t('Favorit', 'Pinned')}
                    </span>

                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-kayu/85 px-2.5 py-1 text-[11.5px] font-semibold text-krem tabular-nums backdrop-blur-xs">
                      <Clock className="h-3 w-3 text-lampu" aria-hidden="true" />
                      {secs > 0 ? formatDuration(secs, lang) : t('Disematkan', 'Featured')}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                    <div className="min-w-0">
                      <GameLink
                        slug={g.slug}
                        className="line-clamp-1 text-[16px] font-bold text-krem transition-colors hover:text-lampu"
                      >
                        {g.title}
                      </GameLink>
                      <p className="mt-0.5 line-clamp-1 text-[12.5px] text-redup">
                        {g.genres.slice(0, 3).join(' · ') || g.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {externalOnly ? (
                        <a
                          href={g.externalPlayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-main inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{t('Buka Game', 'Open Game')}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => launchWebGame(g.id)}
                          className="btn-main inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold"
                        >
                          <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                          <span className="truncate">{t('Tantang / Main', 'Challenge / Play')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openGameDetail(g.slug)}
                        aria-label={t(`Lihat detail ${g.title}`, `View details for ${g.title}`)}
                        className="btn-2 inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-full px-3.5 text-[12.5px] font-semibold"
                      >
                        <span>{t('Detail', 'Details')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ===================================================================
          ETALASE PENCAPAIAN LANGKA (TROPHY SHOWCASE)
         =================================================================== */}
      <section aria-labelledby="profile-trophies-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lampu/15 text-lampu ring-1 ring-lampu/35">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-trophies-heading" className={H2}>
                {t('Etalase Pencapaian Langka', 'Rare Trophy Showcase')}
              </h2>
              <p className="text-[13px] text-redup">
                {t(
                  'Menampilkan hingga 8 pencapaian paling langka yang sudah dibuka.',
                  'Highlighting up to 8 of the rarest unlocked achievements.'
                )}
              </p>
            </div>
          </div>

          {showcaseTrophies.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {RARITY_ORDER.filter((r) => rarityCounts[r] > 0).map((r) => {
                const meta = RARITY_META[r];
                return (
                  <span
                    key={r}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold tabular-nums ${meta.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                    {lang === 'en' ? meta.labelEn : meta.labelId}: {rarityCounts[r]}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {showcaseTrophies.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center">
            <p className="text-[15px] font-semibold text-krem">
              {t('Belum ada pencapaian terbuka di etalase ini', 'No unlocked trophies in this showcase yet')}
            </p>
            <p className="mt-1 text-[13.5px] text-redup">
              {t(
                'Pencapaian yang disinkronkan lewat Cloud Save akan otomatis muncul di sini.',
                'Achievements synced via Cloud Save will automatically appear here.'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {showcaseTrophies.map(({ key, game, achievement, unlockedAt }) => {
              const meta = RARITY_META[achievement.rarity];
              const rarityLabel = lang === 'en' ? meta.labelEn : meta.labelId;
              const dateLabel = formatDate(unlockedAt, lang, false);

              return (
                <article
                  key={key}
                  className={`surface-card flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${meta.cardClass}`}
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[22px] ${meta.iconBg}`}
                  >
                    <AchievementMark achievement={achievement} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="min-w-0 text-[15px] leading-snug font-bold text-krem">
                        {achievement.title}
                      </h3>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold tracking-wide ${meta.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                        {rarityLabel}
                      </span>
                    </div>

                    <p className="mt-1 text-[13px] leading-snug text-teks">
                      {achievement.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <GameLink
                        slug={game.slug}
                        className="inline-flex min-h-10 min-w-0 max-w-full items-center gap-2 rounded-xl bg-kayu/75 py-1.5 pr-3 pl-1.5 text-[12.5px] font-semibold text-teks transition hover:bg-panel2 hover:text-lampu"
                      >
                        <img
                          src={thumb(game.coverImage)}
                          alt=""
                          loading="lazy"
                          className="h-6 w-10 shrink-0 rounded object-cover"
                        />
                        <span className="truncate">{game.title}</span>
                      </GameLink>

                      {dateLabel && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-semibold text-lampu tabular-nums">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          {dateLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ===================================================================
          RIWAYAT MAIN TERLAMA / TERBARU
         =================================================================== */}
      <section aria-labelledby="profile-played-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lampu/15 text-lampu ring-1 ring-lampu/35">
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-played-heading" className={H2}>
                {t('Riwayat Main', 'Play History')}
              </h2>
              <p className="text-[13px] text-redup">
                {playedSort === 'playtime'
                  ? t('8 game dengan waktu bermain terlama.', 'Top 8 games by total playtime.')
                  : t('8 game yang paling baru dimainkan.', 'Top 8 most recently played games.')}
              </p>
            </div>
          </div>

          {playedHistory.length > 1 && (
            <div
              role="group"
              aria-label={t('Urutkan riwayat main', 'Sort play history')}
              className="inline-flex rounded-full border border-garis/60 bg-kayu p-1"
            >
              <button
                type="button"
                aria-pressed={playedSort === 'playtime'}
                onClick={() => setPlayedSort('playtime')}
                className={`h-10 rounded-full px-4 text-[13px] font-semibold transition ${
                  playedSort === 'playtime'
                    ? 'bg-krem text-malam'
                    : 'text-redup hover:text-krem'
                }`}
              >
                {t('Terlama', 'Most Played')}
              </button>
              <button
                type="button"
                aria-pressed={playedSort === 'recent'}
                onClick={() => setPlayedSort('recent')}
                className={`h-10 rounded-full px-4 text-[13px] font-semibold transition ${
                  playedSort === 'recent'
                    ? 'bg-krem text-malam'
                    : 'text-redup hover:text-krem'
                }`}
              >
                {t('Terbaru', 'Recent')}
              </button>
            </div>
          )}
        </div>

        {playedHistory.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center">
            <p className="text-[15px] font-semibold text-krem">
              {t('Belum ada catatan waktu main di cloud', 'No cloud playtime history yet')}
            </p>
            <p className="mt-1 text-[13.5px] text-redup">
              {t(
                'Pemain ini belum menyinkronkan riwayat sesi bermainnya.',
                'This player has not synced any play sessions yet.'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {playedHistory.map(({ game, entry }) => {
              const pct = Math.max(4, Math.min(100, Math.round((entry.playtimeSeconds / maxPlayedSeconds) * 100)));
              const lastDate = formatDate(entry.lastPlayedAt, lang, false);
              const externalOnly = isExternalOnlyGame(game);

              return (
                <article
                  key={game.id}
                  className="surface-card flex items-center gap-3 rounded-2xl p-3 transition hover:border-lampu/50"
                >
                  <GameLink
                    slug={game.slug}
                    className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl bg-kayu sm:w-28"
                  >
                    <img
                      src={thumb(game.coverImage)}
                      alt={game.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </GameLink>

                  <div className="min-w-0 flex-1">
                    <GameLink
                      slug={game.slug}
                      className="block truncate text-[15px] font-bold text-krem transition-colors hover:text-lampu"
                    >
                      {game.title}
                    </GameLink>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-redup tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold text-lampu">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {formatDuration(entry.playtimeSeconds, lang)}
                      </span>
                      {lastDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{lastDate}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-garis/75">
                      <div
                        className="h-full rounded-full bg-lampu/85"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {externalOnly ? (
                      <a
                        href={game.externalPlayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(`Buka ${game.title}`, `Open ${game.title}`)}
                        className="btn-main inline-flex h-10 w-10 items-center justify-center rounded-full sm:w-auto sm:gap-1.5 sm:px-3.5 sm:text-[12.5px] sm:font-bold"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">{t('Buka', 'Open')}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => launchWebGame(game.id)}
                        aria-label={t(`Main ${game.title}`, `Play ${game.title}`)}
                        className="btn-main inline-flex h-10 w-10 items-center justify-center rounded-full sm:w-auto sm:gap-1.5 sm:px-3.5 sm:text-[12.5px] sm:font-bold"
                      >
                        <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                        <span className="hidden sm:inline">{t('Main', 'Play')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openGameDetail(game.slug)}
                      aria-label={t(`Detail ${game.title}`, `Details for ${game.title}`)}
                      className="btn-2 inline-flex h-10 w-10 items-center justify-center rounded-full"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ===================================================================
          REKOR PAPAN SKOR (SOCIAL CHALLENGE LEADERBOARD RECORDS)
         =================================================================== */}
      {profile.topScores.length > 0 && (
        <section aria-labelledby="profile-scores-heading" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lampu/15 text-lampu ring-1 ring-lampu/35">
              <Medal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-scores-heading" className={H2}>
                {t('Rekor Papan Skor', 'Leaderboard Records')}
              </h2>
              <p className="text-[13px] text-redup">
                {t(
                  'Berani melampaui catatan bertahan & trofi pemain ini? Klik Tantang untuk bermain!',
                  'Think you can beat these survival times & trophies? Tap Challenge to play!'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {profile.topScores.map((score) => {
              const game = gameById.get(score.gameId);
              const scoreDate = formatDate(score.createdAt, lang, false);
              const externalOnly = game ? isExternalOnlyGame(game) : false;

              return (
                <article
                  key={score.id}
                  className="surface-card flex items-center justify-between gap-3 rounded-2xl p-3.5 transition hover:border-lampu/50"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {game ? (
                      <GameLink
                        slug={game.slug}
                        className="aspect-video w-20 shrink-0 overflow-hidden rounded-xl bg-kayu"
                      >
                        <img
                          src={thumb(game.coverImage)}
                          alt={game.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </GameLink>
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-kayu text-lampu">
                        <Medal className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      {game ? (
                        <GameLink
                          slug={game.slug}
                          className="block truncate text-[15px] font-bold text-krem transition-colors hover:text-lampu"
                        >
                          {game.title}
                        </GameLink>
                      ) : (
                        <p className="truncate text-[15px] font-bold text-krem">{score.gameId}</p>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] text-redup tabular-nums">
                        <span className="inline-flex items-center gap-1 font-semibold text-lampu">
                          <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {t(`${score.achievementsCount} trofi`, `${score.achievementsCount} trophies`)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-teks">
                          <Clock className="h-3 w-3 shrink-0 text-redup" aria-hidden="true" />
                          {formatDuration(score.playtimeSeconds, lang)}
                        </span>
                        {scoreDate && <span>{scoreDate}</span>}
                      </div>
                    </div>
                  </div>

                  {game && (
                    externalOnly ? (
                      <a
                        href={game.externalPlayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold hover:text-lampu"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-lampu" aria-hidden="true" />
                        <span>{t('Buka', 'Open')}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => launchWebGame(game.id)}
                        className="btn-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold hover:text-lampu"
                      >
                        <Swords className="h-3.5 w-3.5 text-lampu" aria-hidden="true" />
                        <span>{t('Tantang', 'Challenge')}</span>
                      </button>
                    )
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ===================================================================
          ULASAN TERBARU PEMAIN (RECENT PUBLIC REVIEWS)
         =================================================================== */}
      {profile.recentReviews.length > 0 && (
        <section aria-labelledby="profile-reviews-heading" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lampu/15 text-lampu ring-1 ring-lampu/35">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-reviews-heading" className={H2}>
                {t('Ulasan Terbaru Pemain', 'Recent Player Reviews')}
              </h2>
              <p className="text-[13px] text-redup">
                {t(
                  `Catatan & kesan ${profile.displayName} pada game yang sudah dimainkan.`,
                  `${profile.displayName}'s thoughts on games they've played.`
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {profile.recentReviews.map((review) => {
              const game = gameById.get(review.gameId);
              const reviewDate = formatDate(review.createdAt, lang, false);

              return (
                <article
                  key={review.id}
                  className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 transition hover:border-lampu/45"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                      {game ? (
                        <GameLink
                          slug={game.slug}
                          className="group inline-flex min-h-10 min-w-0 items-center gap-2.5 rounded-xl bg-kayu/75 py-1.5 pr-3 pl-1.5 transition hover:bg-panel2"
                        >
                          <img
                            src={thumb(game.coverImage)}
                            alt=""
                            loading="lazy"
                            className="h-8 w-12 shrink-0 rounded-lg object-cover"
                          />
                          <span className="truncate text-[14px] font-bold text-krem group-hover:text-lampu">
                            {game.title}
                          </span>
                        </GameLink>
                      ) : (
                        <span className="truncate text-[14px] font-bold text-krem">
                          {review.gameId}
                        </span>
                      )}

                      {review.recommended === true && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11.5px] font-bold text-emerald-300">
                          <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                          {t('Rekomen', 'Recommended')}
                        </span>
                      )}
                      {review.recommended === false && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-[11.5px] font-bold text-rose-300">
                          <ThumbsDown className="h-3 w-3" aria-hidden="true" />
                          {t('Kurang cocok', 'Not recommended')}
                        </span>
                      )}
                    </div>

                    <p className="text-[14px] leading-relaxed text-teks break-words whitespace-pre-line">
                      {review.content}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-garis/40 pt-2.5 text-[12px] text-redup tabular-nums">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      {review.playtimeMinutes > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-lampu" aria-hidden="true" />
                          {t(`${review.playtimeMinutes} mnt main`, `${review.playtimeMinutes} min played`)}
                        </span>
                      )}
                      {reviewDate && <span>{reviewDate}</span>}
                    </div>

                    {game && (
                      <button
                        type="button"
                        onClick={() => openGameDetail(game.slug)}
                        className="inline-flex h-10 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold text-lampu transition hover:bg-panel2"
                      >
                        <span>{t('Buka game', 'View game')}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
