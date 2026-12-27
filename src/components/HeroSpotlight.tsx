import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FEATURED_GAME_ID } from '../data/games';
import { gameSummary } from '../data/gamesEn';
import { webpImg } from '../lib/thumb';
import { GameLink } from './GameLink';

const SPOTLIGHT_IDS = [
  'jakarta-berdarah',
  'taman-satwa-kalang',
  FEATURED_GAME_ID,
  'langsir',
  'jamuan',
];

export const HeroSpotlight: React.FC = () => {
  const { games, launchWebGame, activePlayerGameId, lang, t } = useStore();
  const slides = useMemo(() => {
    const picked = SPOTLIGHT_IDS.map((id) => games.find((g) => g.id === id)).filter(
      (g): g is NonNullable<typeof g> => Boolean(g)
    );
    return picked.length ? picked : games.slice(0, 5);
  }, [games]);

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (slides.length <= 1 || paused || activePlayerGameId) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setIdx((i) => (i + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length, paused, activePlayerGameId]);

  const game = slides[idx] ?? slides[0];
  if (!game) return null;

  const step = (delta: number) => setIdx((i) => (i + delta + slides.length) % slides.length);

  return (
    <section
      aria-label="Game unggulan"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchStartX.current;
        touchStartX.current = null;
        if (start === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? start) - start;
        if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
      }}
      className="group relative overflow-hidden rounded-2xl bg-kayu md:flex md:min-h-[430px] md:items-end"
    >
      <img
        key={game.id}
        src={webpImg(game.coverImage)}
        alt=""
        fetchPriority="high"
        className="aspect-[16/10] w-full object-cover md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[78%]"
      />
      <div className="absolute inset-0 hidden bg-linear-to-r from-kayu from-25% via-kayu/75 via-45% to-transparent to-80% md:block" />
      <div className="absolute inset-x-0 top-0 aspect-[16/10] bg-linear-to-t from-kayu to-transparent to-45% md:hidden" />

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Sorotan sebelumnya"
            className="absolute top-[28%] left-2.5 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-kayu/80 text-krem transition hover:bg-lampu hover:text-[#1c1305] md:top-1/2 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Sorotan berikutnya"
            className="absolute top-[28%] right-2.5 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-kayu/80 text-krem transition hover:bg-lampu hover:text-[#1c1305] md:top-1/2 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="relative -mt-14 w-full p-4 sm:p-5 md:mt-0 md:w-[58%] md:p-8 lg:w-[55%] lg:p-10">
        <p className="text-[14px] font-semibold text-lampu sm:text-[15px]">
          {idx < 2 ? t('Baru masuk etalase', 'Just arrived') : t('Menu andalan malam ini', 'Tonight’s featured pick')}
        </p>
        <h1 className="mt-1 font-papan text-[36px] leading-none text-krem sm:text-[46px] md:text-[54px] lg:text-[64px]">
          {game.title}
        </h1>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-teks sm:text-[16px]">
          {gameSummary(game, lang)}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {game.playUrl ? (
            <button
              onClick={() => launchWebGame(game.id)}
              className="btn-main inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold sm:px-7 sm:text-[16px] md:flex-none"
            >
              <Play className="h-4 w-4 fill-current" />
              {t('Main sekarang', 'Play now')}
            </button>
          ) : game.externalPlayUrl ? (
            <a
              href={game.externalPlayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-main inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold sm:px-7 sm:text-[16px] md:flex-none"
            >
              <ExternalLink className="h-4 w-4" />
              Main di situs developer
            </a>
          ) : null}
          <GameLink
            slug={game.slug}
            className="btn-2 inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold"
          >
            {t('Detail', 'Details')}
          </GameLink>
        </div>

        {slides.length > 1 && (
          <div className="mt-4 flex items-center gap-0.5" role="tablist" aria-label="Pilih game sorotan">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={`Tampilkan ${s.title}`}
                onClick={() => setIdx(i)}
                className="flex !min-h-9 !min-w-0 items-center justify-center px-1"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    i === idx ? 'w-7 bg-lampu' : 'w-2 bg-garis hover:bg-redup'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-[12px] text-redup tabular-nums">
              {idx + 1}/{slides.length}
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
