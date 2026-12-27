import React, { useState } from 'react';
import { ArrowDown, CheckCircle2, Flame, ListVideo, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { activeStreakCount } from '../lib/dailyChallenge';
import { MARATHON_PLAYLISTS } from '../lib/marathon';
import { thumb } from '../lib/thumb';
import { GameLink } from './GameLink';

type HubTab = 'daily' | 'marathon';

/**
 * Hub ringkas "Agenda Malam Ini" — menyatukan Tantangan Harian & Maraton 3 Game
 * dalam satu kartu bertab agar beranda tetap padat dan pengunjung HP lebih cepat mencapai katalog.
 */
export const TonightHub: React.FC = () => {
  const { games, dailyChallenge, streak, launchWebGame, startMarathon, lang, t } = useStore();
  const [tab, setTab] = useState<HubTab>('daily');

  const doneToday = Boolean(dailyChallenge && streak.lastCompletedDay === dailyChallenge.dayKey);
  const currentStreak = dailyChallenge ? activeStreakCount(streak, dailyChallenge.dayKey) : activeStreakCount(streak);

  const jumpToCatalog = () => {
    document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      aria-label={t('Agenda malam ini', 'Tonight’s lineup')}
      className="rounded-2xl border border-lampu/20 bg-panel p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div role="tablist" aria-label={t('Pilih agenda', 'Select activity')} className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'daily'}
            onClick={() => setTab('daily')}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold transition sm:text-[14px] ${
              tab === 'daily' ? 'bg-krem text-malam' : 'bg-kayu/70 text-teks hover:bg-panel2 hover:text-krem'
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-cabe" />
            {t('Tantangan malam ini', 'Tonight’s challenge')}
            {currentStreak > 0 && (
              <span className="rounded-full bg-cabe px-1.5 py-0.5 text-[11px] leading-none text-white">
                {currentStreak}🔥
              </span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'marathon'}
            onClick={() => setTab('marathon')}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold transition sm:text-[14px] ${
              tab === 'marathon' ? 'bg-krem text-malam' : 'bg-kayu/70 text-teks hover:bg-panel2 hover:text-krem'
            }`}
          >
            <ListVideo className="h-3.5 w-3.5 text-lampu" />
            {t('Maraton 3 game', '3-game marathons')}
          </button>
        </div>

        <button
          type="button"
          onClick={jumpToCatalog}
          className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold text-lampu hover:bg-panel2 hover:text-krem"
        >
          <span>{t(`Katalog (${games.length})`, `Catalog (${games.length})`)}</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {tab === 'daily' && dailyChallenge && (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <GameLink
              slug={dailyChallenge.game.slug}
              className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-kayu sm:h-[76px] sm:w-32"
            >
              <img
                src={thumb(dailyChallenge.game.coverImage)}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </GameLink>
            <div className="min-w-0">
              <p className="text-[12px] font-bold tracking-wide text-lampu uppercase">
                {dailyChallenge.dateLabel}
              </p>
              <p className="mt-0.5 text-[16px] leading-snug font-bold text-krem sm:text-[18px]">
                {doneToday ? (
                  <span className="inline-flex items-center gap-1.5 text-[#8ce878]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {t(
                      `Misi hari ini tuntas (${dailyChallenge.game.title})`,
                      `Today’s mission complete (${dailyChallenge.game.title})`
                    )}
                  </span>
                ) : lang === 'en' ? (
                  `Play ${dailyChallenge.game.title} for 3 minutes or unlock 1 achievement tonight`
                ) : (
                  dailyChallenge.missionText
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => launchWebGame(dailyChallenge.game.id)}
            className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold sm:h-12 ${
              doneToday ? 'btn-2' : 'btn-main'
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            {doneToday ? t('Main lagi', 'Play again') : t('Terima tantangan', 'Accept challenge')}
          </button>
        </div>
      )}

      {tab === 'marathon' && (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {MARATHON_PLAYLISTS.map((pl) => {
            const items = pl.gameIds
              .map((id) => games.find((g) => g.id === id))
              .filter((g): g is NonNullable<typeof g> => Boolean(g));
            if (items.length === 0) return null;

            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => startMarathon(pl.id)}
                className="group flex flex-col justify-between rounded-xl bg-kayu/65 p-3.5 text-left transition hover:bg-panel2"
              >
                <div>
                  <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-lg">
                    {items.map((g) => (
                      <img
                        key={g.id}
                        src={thumb(g.coverImage)}
                        alt=""
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 text-[12px] font-semibold text-lampu">
                    {items.length} {t('game', 'games')} ·{' '}
                    {lang === 'en' ? pl.durationLabel.replace('menit', 'min') : pl.durationLabel}
                  </p>
                  <h3 className="mt-0.5 text-[16px] font-bold text-krem group-hover:text-lampu">
                    {lang === 'en' ? pl.titleEn : pl.titleId}
                  </h3>
                  <p className="mt-0.5 text-[13px] leading-snug text-teks">
                    {lang === 'en' ? pl.subtitleEn : pl.subtitleId}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-garis/40 pt-2.5 text-[12px] font-semibold text-redup">
                  <span className="truncate">{items.map((g) => g.title).join(' → ')}</span>
                  <span className="ml-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lampu text-[#1c1305]">
                    <Play className="ml-0.5 h-3 w-3 fill-current" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
