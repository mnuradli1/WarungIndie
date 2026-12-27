import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Flame, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NEWEST_GAME_ORDER } from '../data/games';
import { orientationLabel, prefetchGameUrl } from '../lib/device';
import { maxMinutes, type Game } from '../types/game';
import { thumb, webpImg } from '../lib/thumb';
import { GameLink } from './GameLink';

const NEW_BADGE_IDS = new Set(NEWEST_GAME_ORDER.slice(0, 4));
const PREVIEW_INITIAL_DELAY_MS = 550;
const PREVIEW_CYCLE_MS = 1600;

export const GameCard: React.FC<{ game: Game }> = ({ game }) => {
  const { launchWebGame, liveGameStats, deviceClass, lang, t } = useStore();
  const lastTouchRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const [loadPreviews, setLoadPreviews] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const previewFrames = useMemo(() => {
    const seen = new Set<string>([game.coverImage]);
    const frames: string[] = [thumb(game.coverImage)];
    for (const shot of game.screenshots) {
      if (shot.src && !seen.has(shot.src)) {
        seen.add(shot.src);
        frames.push(webpImg(shot.src));
      }
      if (frames.length >= 3) break;
    }
    return frames;
  }, [game.coverImage, game.screenshots]);

  useEffect(() => {
    if (!hovered || previewFrames.length <= 1) {
      setFrameIdx(0);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) {
      setFrameIdx(0);
      return;
    }

    let intervalId: number | null = null;
    const timeoutId = window.setTimeout(() => {
      setFrameIdx(1);
      intervalId = window.setInterval(() => {
        setFrameIdx((prev) => (prev + 1) % previewFrames.length);
      }, PREVIEW_CYCLE_MS);
    }, PREVIEW_INITIAL_DELAY_MS);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [hovered, previewFrames.length]);

  const minutes = maxMinutes(game);
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const isNew = NEW_BADGE_IDS.has(game.id);
  const isHot = !isNew && plays >= 5;
  const isExternalOnly = game.playMode === 'external-web' && !game.playUrl && Boolean(game.externalPlayUrl);
  const devicePill = orientationLabel(game, deviceClass, lang);
  const genreLabel =
    game.genres.find((g) => !/^horor$|^horror$/i.test(g.trim())) ?? game.genres[0] ?? null;

  const handleTouchStart = () => {
    lastTouchRef.current = Date.now();
  };

  const handleMouseEnter = () => {
    if (Date.now() - lastTouchRef.current < 800) return;
    prefetchGameUrl(game.playUrl);
    setLoadPreviews(true);
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setFrameIdx(0);
  };

  return (
    <article
      className="group relative flex flex-col"
      onTouchStart={handleTouchStart}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={() => prefetchGameUrl(game.playUrl)}
    >
      <GameLink slug={game.slug} className="flex flex-1 flex-col">
        <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-kayu ring-1 ring-panel2/80 transition duration-200 group-hover:ring-lampu/60 group-hover:shadow-[0_10px_28px_-10px_rgba(245,177,61,0.35)]">
          <img
            src={previewFrames[0]}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          {loadPreviews &&
            previewFrames.slice(1).map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.04] ${
                  hovered && frameIdx === i + 1 ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-kayu/85 via-kayu/25 to-transparent"
          />

          {(isNew || isHot) && (
            <span
              className={`pointer-events-none absolute top-2 left-2 z-10 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase shadow-sm sm:px-2.5 sm:text-[11px] ${
                isNew ? 'bg-cabe text-white' : 'bg-lampu text-[#1c1305]'
              }`}
            >
              {isNew ? t('Baru', 'New') : t('Ramai', 'Hot')}
            </span>
          )}

          {hovered && previewFrames.length > 1 && !reducedMotion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 z-10 flex items-center gap-1 rounded-full bg-kayu/80 px-1.5 py-1 backdrop-blur-xs"
            >
              {previewFrames.map((_, i) => (
                <span
                  key={i}
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    i === frameIdx ? 'w-3 bg-lampu' : 'w-1.5 bg-krem/45'
                  }`}
                />
              ))}
            </span>
          )}

          <span className="pointer-events-none absolute bottom-2 left-2 z-10 inline-flex max-w-[calc(100%-3.75rem)] items-center gap-1 rounded-full border border-garis/45 bg-kayu/85 px-2 py-0.5 text-[10px] font-semibold text-krem backdrop-blur-xs sm:px-2.5 sm:text-[11px] md:max-w-[calc(100%-6rem)]">
            <span className="truncate">{devicePill}</span>
            {minutes ? (
              <span className="shrink-0 text-redup tabular-nums">
                · {minutes} {t('mnt', 'min')}
              </span>
            ) : null}
          </span>
        </span>

        <span className="block px-0.5 pt-2">
          <span
            title={game.title}
            className="line-clamp-1 text-[14.5px] leading-snug font-bold text-krem transition-colors group-hover:text-lampu sm:text-[15px] lg:text-[15.5px]"
          >
            {game.title}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-redup sm:text-[12.5px]">
            {genreLabel && <span className="truncate">{genreLabel}</span>}
            {game.scareLevel >= 4 && (
              <span
                aria-label={t(`Tingkat seram ${game.scareLevel} dari 5`, `Scare level ${game.scareLevel} of 5`)}
                className={`inline-flex shrink-0 items-center gap-0.5 font-semibold tabular-nums ${
                  game.scareLevel >= 5 ? 'text-[#f0715b]' : 'text-lampu'
                }`}
              >
                <Flame className="h-3 w-3 fill-current" aria-hidden="true" />
                {game.scareLevel}/5
              </span>
            )}
            {plays > 0 && (
              <span className="shrink-0 text-redup tabular-nums">
                · {plays.toLocaleString('id-ID')}×
                <span className="hidden sm:inline"> {t('main', 'plays')}</span>
              </span>
            )}
          </span>
        </span>
      </GameLink>

      {/* Tombol Play cepat di sudut kanan bawah thumbnail */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-video">
        {isExternalOnly ? (
          <a
            href={game.externalPlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(`Buka ${game.title} di situs developer`, `Open ${game.title} on developer site`)}
            title={t(`Buka ${game.title}`, `Open ${game.title}`)}
            className="btn-main pointer-events-auto absolute right-2 bottom-2 z-20 inline-flex h-10 min-w-10 items-center justify-center rounded-full px-0 shadow-[0_4px_16px_rgba(0,0,0,0.7)] ring-2 ring-kayu/85 transition-all duration-200 group-hover:scale-105 hover:scale-110 active:scale-95 md:group-hover:gap-1.5 md:group-hover:px-3"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span className="hidden max-w-0 overflow-hidden text-[13px] font-bold whitespace-nowrap opacity-0 transition-all duration-200 md:inline md:group-hover:max-w-[3.5rem] md:group-hover:opacity-100">
              {t('Buka', 'Open')}
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => launchWebGame(game.id)}
            aria-label={`${t('Main', 'Play')} ${game.title}`}
            title={`${t('Main', 'Play')} ${game.title}`}
            className="btn-main pointer-events-auto absolute right-2 bottom-2 z-20 inline-flex h-10 min-w-10 items-center justify-center rounded-full px-0 shadow-[0_4px_16px_rgba(0,0,0,0.7)] ring-2 ring-kayu/85 transition-all duration-200 group-hover:scale-105 hover:scale-110 active:scale-95 md:group-hover:gap-1.5 md:group-hover:px-3"
          >
            <Play className="h-4 w-4 shrink-0 translate-x-[0.5px] fill-current" />
            <span className="hidden max-w-0 overflow-hidden text-[13px] font-bold whitespace-nowrap opacity-0 transition-all duration-200 md:inline md:group-hover:max-w-[3.5rem] md:group-hover:opacity-100">
              {t('Main', 'Play')}
            </span>
          </button>
        )}
      </div>
    </article>
  );
};
