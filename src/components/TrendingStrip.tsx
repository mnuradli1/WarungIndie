import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Ghost, Play, ThumbsUp, Trophy } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchGlobalLeaderboard, type GlobalLeaderEntry } from '../lib/communityApi';
import { prefetchGameUrl } from '../lib/device';
import { formatPlaytime } from '../lib/suggest';
import { thumb } from '../lib/thumb';
import { GameLink } from './GameLink';

type TrendTab = 'ramai' | 'seram' | 'disukai' | 'penjaga';

const TABS: Array<{ id: TrendTab; labelId: string; labelEn: string; Icon: React.ElementType }> = [
  { id: 'ramai', labelId: 'Paling ramai', labelEn: 'Most played', Icon: Flame },
  { id: 'seram', labelId: 'Paling seram', labelEn: 'Scariest', Icon: Ghost },
  { id: 'disukai', labelId: 'Paling disukai', labelEn: 'Most liked', Icon: ThumbsUp },
  { id: 'penjaga', labelId: 'Top Penjaga', labelEn: 'Top Players', Icon: Trophy },
];

function podiumBadgeClass(idx: number): string {
  if (idx === 0) {
    return 'bg-lampu text-[#1c1305] ring-2 ring-[#fde68a]/65 shadow-[0_2px_10px_rgba(245,177,61,0.45)]';
  }
  if (idx === 1) {
    return 'bg-[#cbd5e1] text-[#0f172a] ring-2 ring-[#f1f5f9]/50 shadow-[0_2px_10px_rgba(203,213,225,0.3)]';
  }
  if (idx === 2) {
    return 'bg-[#d97706] text-[#fffbeb] ring-2 ring-[#fbbf24]/45 shadow-[0_2px_10px_rgba(217,119,6,0.35)]';
  }
  return 'bg-kayu/90 text-krem ring-1 ring-garis/80';
}

function podiumBorderClass(idx: number): string {
  if (idx === 0) return 'border-lampu/55! hover:border-lampu!';
  if (idx === 1) return 'border-[#cbd5e1]/40! hover:border-[#cbd5e1]/85!';
  if (idx === 2) return 'border-[#d97706]/45! hover:border-[#d97706]/90!';
  return 'hover:border-lampu/55!';
}

export const TrendingStrip: React.FC = () => {
  const { games, liveGameStats, liveReactions, launchWebGame, t } = useStore();
  const [tab, setTab] = useState<TrendTab>('ramai');
  const [leaders, setLeaders] = useState<GlobalLeaderEntry[] | null>(null);

  useEffect(() => {
    if (tab !== 'penjaga' || leaders !== null) return;
    let active = true;
    fetchGlobalLeaderboard().then((rows) => {
      if (active) setLeaders(rows);
    });
    return () => {
      active = false;
    };
  }, [tab, leaders]);

  const ranked = useMemo(() => {
    const withScores = games.map((g) => ({
      game: g,
      plays: liveGameStats[g.id]?.plays ?? 0,
      scares: liveReactions[g.id]?.scares ?? 0,
      likes: liveReactions[g.id]?.likes ?? 0,
    }));

    const hasPlays = withScores.some((x) => x.plays > 0);
    const hasScares = withScores.some((x) => x.scares > 0);
    const hasLikes = withScores.some((x) => x.likes > 0);

    if (!hasPlays && !hasScares && !hasLikes) return [];

    return withScores
      .filter((x) => {
        if (tab === 'ramai') return hasPlays ? x.plays > 0 : false;
        if (tab === 'seram') return hasScares ? x.scares > 0 : x.game.scareLevel >= 5;
        return hasLikes ? x.likes > 0 : x.plays > 0;
      })
      .sort((a, b) => {
        if (tab === 'ramai') return b.plays - a.plays;
        if (tab === 'seram') return b.scares - a.scares || b.game.scareLevel - a.game.scareLevel;
        return b.likes - a.likes || b.plays - a.plays;
      })
      .slice(0, 5);
  }, [games, liveGameStats, liveReactions, tab]);

  if (tab !== 'penjaga' && ranked.length === 0) return null;

  return (
    <section aria-label={t('Peringkat minggu ini', 'Weekly rankings')} className="max-w-full overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {t('Lagi hangat minggu ini', 'Trending this week')}
        </h2>
        <div
          role="tablist"
          aria-label={t('Kategori peringkat', 'Ranking categories')}
          className="tanpa-gulir flex max-w-full gap-1.5 overflow-x-auto"
        >
          {TABS.map(({ id, labelId, labelEn, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition sm:text-[14px] ${
                tab === id ? 'bg-krem text-malam' : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t(labelId, labelEn)}
            </button>
          ))}
        </div>
      </div>

      {tab === 'penjaga' ? (
        <div className="surface-card mt-4 rounded-2xl p-4">
          {leaders === null ? (
            <ol
              aria-label={t('Memuat papan rekor global…', 'Loading global leaderboard…')}
              aria-busy="true"
              className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <li
                  key={idx}
                  className="surface-card flex flex-col justify-between rounded-xl p-3.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="wi-skeleton h-7 w-7 shrink-0 rounded-full" />
                    <span className="wi-skeleton h-4 flex-1 rounded-md" />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="wi-skeleton h-3.5 w-16 rounded-md" />
                    <span className="wi-skeleton h-3.5 w-14 rounded-md" />
                  </div>
                </li>
              ))}
            </ol>
          ) : leaders.length === 0 ? (
            <p className="text-[14px] text-redup">
              {t(
                'Belum ada rekor global tercatat. Main minimal 1 menit lalu catat rekormu di halaman game mana saja!',
                'No global records yet. Play any game for at least 1 minute and submit your score on its page!'
              )}
            </p>
          ) : (
            <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {leaders.slice(0, 5).map((p, idx) => (
                <li
                  key={`${p.playerName}-${idx}`}
                  className={`surface-card flex min-w-0 flex-col justify-between rounded-xl p-3.5 transition-colors duration-150 ${podiumBorderClass(idx)}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1.5 text-[12px] font-extrabold tabular-nums ${podiumBadgeClass(idx)}`}
                    >
                      #{idx + 1}
                    </span>
                    <span className="truncate text-[15px] font-bold text-krem">{p.playerName}</span>
                  </div>
                  <p className="mt-2.5 truncate text-[13px] text-redup tabular-nums">
                    {p.totalAchievements > 0 ? `${p.totalAchievements}🏆 · ` : ''}
                    {formatPlaytime(p.totalPlaytimeSeconds)} · {p.gamesCount}{' '}
                    {t('game', p.gamesCount === 1 ? 'game' : 'games')}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : (
        <ol className="tanpa-gulir mt-4 flex max-w-full gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:pb-0">
          {ranked.map(({ game, plays, scares, likes }, i) => {
            const metric =
              tab === 'ramai'
                ? t(`${plays}× main`, `${plays} plays`)
                : tab === 'seram'
                  ? scares > 0
                    ? t(`${scares} suara seram`, `${scares} scared votes`)
                    : t(`Seram ${game.scareLevel}/5`, `Scare ${game.scareLevel}/5`)
                  : likes > 0
                    ? t(`${likes} suka`, `${likes} likes`)
                    : t(`${plays}× main`, `${plays} plays`);

            return (
              <li
                key={game.id}
                onMouseEnter={() => prefetchGameUrl(game.playUrl)}
                onFocus={() => prefetchGameUrl(game.playUrl)}
                className={`surface-card group relative flex w-56 shrink-0 flex-col rounded-xl p-2.5 transition-all duration-150 hover:shadow-[0_12px_28px_-12px_rgba(245,177,61,0.28)]! lg:w-auto ${podiumBorderClass(i)}`}
              >
                <GameLink slug={game.slug} className="block min-w-0">
                  <span className="relative block aspect-video overflow-hidden rounded-lg bg-kayu">
                    <img
                      src={thumb(game.coverImage)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold tabular-nums ${podiumBadgeClass(i)}`}
                    >
                      #{i + 1}
                    </span>
                  </span>
                  <span className="mt-2 block truncate pr-11 text-[15px] font-bold text-krem transition-colors group-hover:text-lampu">
                    {game.title}
                  </span>
                  <span className="block truncate pr-11 text-[13px] text-redup tabular-nums">{metric}</span>
                </GameLink>
                <button
                  type="button"
                  onClick={() => launchWebGame(game.id)}
                  aria-label={`${t('Main', 'Play')} ${game.title}`}
                  className="btn-main absolute right-2.5 bottom-2.5 flex h-10 w-10 items-center justify-center rounded-full"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
