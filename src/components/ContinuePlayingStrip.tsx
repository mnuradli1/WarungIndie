import React from 'react';
import { Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { thumb } from '../lib/thumb';

/** Hanya muncul kalau pengunjung sudah pernah memainkan game. */
export const ContinuePlayingStrip: React.FC = () => {
  const { games, recentlyPlayed, launchWebGame, getGameAchievementProgress } = useStore();
  const recent = recentlyPlayed.flatMap((entry) => games.find((g) => g.id === entry.gameId) ?? []);
  if (recent.length === 0) return null;

  return (
    <section>
      <h2 className="mb-2 text-[16px] font-semibold text-white">Lanjutkan bermain</h2>
      <div className="flex gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-4">
        {recent.map((g) => {
          const ach = getGameAchievementProgress(g.id);
          return (
            <button
              key={g.id}
              onClick={() => launchWebGame(g.id)}
              className="flex w-60 shrink-0 items-center gap-2.5 bg-[#1b2838] p-2 text-left transition hover:bg-[#24374a] lg:w-auto"
            >
              <img src={thumb(g.coverImage)} alt="" className="h-14 w-20 shrink-0 object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-white">{g.title}</span>
                <span className="mt-0.5 block text-[12px] text-[#aeb5be]">
                  {ach.unlocked} dari {ach.total} pencapaian
                </span>
              </span>
              <Play className="h-4 w-4 shrink-0 fill-[#f5a623] text-[#f5a623]" />
            </button>
          );
        })}
      </div>
    </section>
  );
};
