import React from 'react';
import { Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { thumb } from '../lib/thumb';

/** Hanya muncul kalau pengunjung sudah pernah memainkan game. */
export const ContinuePlayingStrip: React.FC = () => {
  const { games, recentlyPlayed, launchWebGame, getGameAchievementProgress, t } = useStore();
  const recent = recentlyPlayed.flatMap((entry) => games.find((g) => g.id === entry.gameId) ?? []);
  if (recent.length === 0) return null;

  return (
    <section>
      <h2 className="mb-3 font-papan text-[26px] leading-tight text-krem md:text-[32px]">
        {t('Lanjutkan bermain', 'Continue playing')}
      </h2>
      <div className="tanpa-gulir -mx-4 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0">
        {recent.map((g) => {
          const ach = getGameAchievementProgress(g.id);
          return (
            <button
              key={g.id}
              onClick={() => launchWebGame(g.id)}
              className="flex w-72 shrink-0 items-center gap-3 rounded-xl bg-panel p-2.5 text-left transition hover:bg-panel2 lg:w-auto"
            >
              <img src={thumb(g.coverImage)} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold text-krem">{g.title}</span>
                <span className="mt-0.5 block text-[13px] text-redup">
                  {ach.unlocked} / {ach.total} {t('pencapaian', 'achievements')}
                </span>
                <span className="mt-1.5 block h-1.5 rounded-full bg-garis">
                  <span
                    className="block h-full rounded-full bg-lampu"
                    style={{ width: `${(ach.unlocked / Math.max(1, ach.total)) * 100}%` }}
                  />
                </span>
              </span>
              <Play className="mr-1 h-5 w-5 shrink-0 fill-lampu text-lampu" />
            </button>
          );
        })}
      </div>
    </section>
  );
};
