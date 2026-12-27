import React from 'react';
import { CheckCircle2, Flame, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { activeStreakCount } from '../lib/dailyChallenge';
import { thumb } from '../lib/thumb';
import { GameLink } from './GameLink';

export const DailyChallengeCard: React.FC = () => {
  const { dailyChallenge, streak, launchWebGame, t } = useStore();
  if (!dailyChallenge) return null;

  const { game, dayKey, dateLabel, missionText } = dailyChallenge;
  const doneToday = streak.lastCompletedDay === dayKey;
  const currentStreak = activeStreakCount(streak, dayKey);

  return (
    <section
      aria-label="Tantangan malam ini"
      className="flex flex-col gap-4 rounded-2xl border border-lampu/20 bg-panel p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <GameLink slug={game.slug} className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-kayu sm:h-[76px] sm:w-32">
          <img src={thumb(game.coverImage)} alt="" loading="lazy" className="h-full w-full object-cover" />
        </GameLink>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold tracking-wide uppercase">
            <span className="text-lampu">
              {t('Tantangan malam ini', 'Tonight’s challenge')} · {dateLabel}
            </span>
            {currentStreak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cabe/90 px-2 py-0.5 text-[11px] text-white">
                <Flame className="h-3 w-3 fill-current" />
                Streak {currentStreak} malam
              </span>
            )}
          </div>
          <p className="mt-1 text-[16px] leading-snug font-bold text-krem sm:text-[18px]">
            {doneToday ? (
              <span className="inline-flex items-center gap-1.5 text-[#8ce878]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Misi hari ini tuntas ({game.title})
              </span>
            ) : (
              missionText
            )}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => launchWebGame(game.id)}
        className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold sm:h-12 ${
          doneToday ? 'btn-2' : 'btn-main'
        }`}
      >
        <Play className="h-4 w-4 fill-current" />
        {doneToday ? t('Main lagi', 'Play again') : t('Terima tantangan', 'Accept challenge')}
      </button>
    </section>
  );
};
