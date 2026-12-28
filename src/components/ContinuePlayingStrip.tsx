import React from 'react';
import { Clock, Play, Trophy } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { prefetchGameUrl } from '../lib/device';
import { formatPlaytime } from '../lib/suggest';
import { thumb } from '../lib/thumb';

/** Hanya muncul kalau pengunjung sudah pernah memainkan game. */
export const ContinuePlayingStrip: React.FC = () => {
  const { games, recentlyPlayed, launchWebGame, getGameAchievementProgress, t } = useStore();
  const recent = recentlyPlayed.flatMap((entry) => {
    const game = games.find((g) => g.id === entry.gameId);
    return game ? [{ game, playtimeSeconds: entry.playtimeSeconds }] : [];
  });
  if (recent.length === 0) return null;

  return (
    <section aria-label={t('Lanjutkan bermain', 'Continue playing')} className="max-w-full overflow-x-hidden">
      <h2 className="mb-3 font-papan text-[26px] leading-tight text-krem md:text-[32px]">
        {t('Lanjutkan bermain', 'Continue playing')}
      </h2>
      <div className="tanpa-gulir flex max-w-full gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-4 lg:pb-0">
        {recent.map(({ game: g, playtimeSeconds }) => {
          const ach = getGameAchievementProgress(g.id);
          const pct = Math.min(100, (ach.unlocked / Math.max(1, ach.total)) * 100);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => launchWebGame(g.id)}
              onMouseEnter={() => prefetchGameUrl(g.playUrl)}
              onFocus={() => prefetchGameUrl(g.playUrl)}
              aria-label={`${t('Lanjutkan', 'Continue')} ${g.title}`}
              className="surface-card group flex w-[296px] shrink-0 items-center gap-3 rounded-xl p-2.5 text-left transition-all duration-150 hover:border-lampu/60! hover:shadow-[0_10px_28px_-10px_rgba(245,177,61,0.3)]! sm:w-72 lg:w-auto"
            >
              <span className="relative h-15 w-22 shrink-0 overflow-hidden rounded-lg bg-kayu ring-1 ring-garis/45">
                <img
                  src={thumb(g.coverImage)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13.5px] leading-[1.2] font-bold text-krem transition-colors group-hover:text-lampu sm:text-[14.5px]">
                  {g.title}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-redup tabular-nums">
                  {playtimeSeconds > 0 && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-teks">
                      <Clock className="h-3 w-3 shrink-0 text-lampu" aria-hidden="true" />
                      {formatPlaytime(playtimeSeconds)}
                    </span>
                  )}
                  {playtimeSeconds > 0 && ach.total > 0 && (
                    <span className="text-garis" aria-hidden="true">
                      ·
                    </span>
                  )}
                  {ach.total > 0 && (
                    <span
                      title={`${ach.unlocked}/${ach.total} ${t('pencapaian', 'achievements')}`}
                      className="inline-flex min-w-0 items-center gap-1 truncate"
                    >
                      <Trophy className="h-3 w-3 shrink-0 text-lampu/85" aria-hidden="true" />
                      <span className="truncate">
                        {ach.unlocked}/{ach.total}
                        {playtimeSeconds === 0 ? ` ${t('pencapaian', 'achievements')}` : ''}
                      </span>
                      {playtimeSeconds > 0 && (
                        <span className="sr-only">{t('pencapaian', 'achievements')}</span>
                      )}
                    </span>
                  )}
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-kayu ring-1 ring-garis/40">
                  <span
                    className="block h-full rounded-full bg-linear-to-r from-[#e9a32c] to-lampu"
                    style={{ width: `${pct}%` }}
                  />
                </span>
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel2 text-lampu ring-1 ring-garis/60 transition-colors duration-150 group-hover:bg-lampu group-hover:text-[#1c1305] group-hover:ring-lampu"
              >
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
