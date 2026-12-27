import React from 'react';
import { ListVideo, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MARATHON_PLAYLISTS } from '../lib/marathon';
import { thumb } from '../lib/thumb';

export const MarathonStrip: React.FC = () => {
  const { games, startMarathon, lang, t } = useStore();

  return (
    <section aria-label={t('Maraton Horor', 'Horror Marathons')}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {t('Maraton horor (3 game beruntun)', 'Horror marathons (3-game playlists)')}
        </h2>
        <span className="text-[14px] text-redup">
          {t('Cocok buat mabar atau begadang bareng teman', 'Play 3 games back-to-back in one run')}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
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
              className="group flex flex-col justify-between rounded-2xl bg-panel p-4 text-left transition hover:bg-panel2"
            >
              <div>
                <div className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-xl">
                  {items.map((g) => (
                    <img
                      key={g.id}
                      src={thumb(g.coverImage)}
                      alt=""
                      loading="lazy"
                      className="aspect-video w-full object-cover transition group-hover:scale-[1.03]"
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-[12px] font-semibold text-lampu">
                  <span className="inline-flex items-center gap-1">
                    <ListVideo className="h-3.5 w-3.5" />
                    {items.length} game · {pl.durationLabel}
                  </span>
                </div>
                <h3 className="mt-1 text-[17px] font-bold text-krem group-hover:text-lampu">
                  {lang === 'en' ? pl.titleEn : pl.titleId}
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-teks">
                  {lang === 'en' ? pl.subtitleEn : pl.subtitleId}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-garis/40 pt-3 text-[13px] font-semibold text-krem">
                <span className="truncate text-redup">{items.map((g) => g.title).join(' → ')}</span>
                <span className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lampu text-[#1c1305]">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
