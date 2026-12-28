import React from 'react';
import { Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Game } from '../types/game';
import { AchievementMark } from './AchievementMark';

export const AchievementList: React.FC<{ game: Game }> = ({ game }) => {
  const { unlockedAchievements } = useStore();
  return (
    <ul className="space-y-3">
      {game.achievements.map((ach) => {
        const unlocked = Boolean(unlockedAchievements[ach.id]);
        return (
          <li key={ach.id} className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${
                unlocked ? 'bg-lampu' : 'bg-panel2'
              }`}
            >
              {unlocked ? <AchievementMark achievement={ach} /> : <Lock className="h-4 w-4 text-redup" />}
            </span>
            <span className="min-w-0">
              <span className={`block text-[15px] font-bold ${unlocked ? 'text-krem' : 'text-teks'}`}>
                {ach.title}
                {unlocked && <span className="sr-only"> (terbuka)</span>}
              </span>
              <span className="block text-[14px] leading-snug text-redup">{ach.description}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};
