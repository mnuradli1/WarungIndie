import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Ghost, Play, ThumbsUp, Trophy } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchGlobalLeaderboard, type GlobalLeaderEntry } from '../lib/communityApi';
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
    <section aria-label={t('Peringkat minggu ini', 'Weekly rankings')}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {t('Lagi hangat minggu ini', 'Trending this week')}
        </h2>
        <div role="tablist" aria-label="Kategori peringkat" className="tanpa-gulir flex gap-1.5 overflow-x-auto">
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
        <div className="mt-4 rounded-2xl bg-panel p-4">
          {leaders === null ? (
            <p className="text-[14px] text-redup">{t('Memuat papan rekor global…', 'Loading global leaderboard…')}</p>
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
                  className="flex flex-col justify-between rounded-xl bg-kayu/70 p-3.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                        idx === 0
                          ? 'bg-lampu text-[#1c1305]'
                          : 'bg-panel2 text-lampu'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="truncate text-[15px] font-bold text-krem">{p.playerName}</span>
                  </div>
                  <p className="mt-2.5 text-[13px] text-redup tabular-nums">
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
        <ol className="tanpa-gulir -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:px-0">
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
                className="group relative flex w-56 shrink-0 flex-col rounded-xl bg-panel p-2.5 transition hover:bg-panel2 lg:w-auto"
              >
                <GameLink slug={game.slug} className="block">
                  <span className="relative block aspect-video overflow-hidden rounded-lg bg-kayu">
                    <img src={thumb(game.coverImage)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute top-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-kayu/90 text-[12px] font-bold text-lampu">
                      {i + 1}
                    </span>
                  </span>
                  <span className="mt-2 block truncate pr-9 text-[15px] font-bold text-krem group-hover:text-lampu">
                    {game.title}
                  </span>
                  <span className="block text-[13px] text-redup">{metric}</span>
                </GameLink>
                <button
                  type="button"
                  onClick={() => launchWebGame(game.id)}
                  aria-label={`Main ${game.title}`}
                  className="btn-main absolute right-2.5 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-full"
                >
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
