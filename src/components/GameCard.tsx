import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, ExternalLink, Flame, Heart, Play, Trophy } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NEWEST_GAME_ORDER } from '../data/games';
import { gameSummary, genreLabel as localizeGenre } from '../data/gamesEn';
import { orientationLabel, prefetchGameUrl } from '../lib/device';
import { isHorrorGame } from '../lib/collections';
import { maxMinutes, type Game } from '../types/game';
import { thumb, webpImg } from '../lib/thumb';
import { GameLink } from './GameLink';

const NEW_BADGE_IDS = new Set(NEWEST_GAME_ORDER.slice(0, 4));
const PREVIEW_INITIAL_DELAY_MS = 650;
const PREVIEW_CYCLE_MS = 1400;

function formatCompactPlayed(seconds: number, lang: 'id' | 'en'): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) {
    return lang === 'en' ? `Played ${mins}m` : `Dimainkan ${mins} mnt`;
  }
  const hours = (mins / 60).toFixed(1).replace(/\.0$/, '');
  return lang === 'en' ? `Played ${hours}h` : `Dimainkan ${hours} jam`;
}

function computeProgressPercent(playtimeSeconds: number, unlocked: number, total: number): number {
  if (playtimeSeconds <= 0) return 0;
  if (total > 0) {
    return Math.max(15, Math.min(100, Math.round((unlocked / total) * 100)));
  }
  return 15;
}

export const GameCard: React.FC<{ game: Game; hideWishlistButton?: boolean }> = ({
  game,
  hideWishlistButton = false,
}) => {
  const {
    launchWebGame,
    liveGameStats,
    deviceClass,
    lang,
    t,
    wishlist,
    toggleWishlist,
    library,
    getGameAchievementProgress,
  } = useStore();
  const lastTouchRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const previewFrames = useMemo(() => {
    if (game.screenshots.length <= 1) return [thumb(game.coverImage)];
    const seen = new Set<string>([game.coverImage]);
    const frames: string[] = [thumb(game.coverImage)];
    for (const shot of game.screenshots) {
      if (shot.src && !seen.has(shot.src)) {
        seen.add(shot.src);
        frames.push(webpImg(shot.src));
      }
    }
    return frames;
  }, [game.coverImage, game.screenshots]);

  const canCyclePreviews = game.screenshots.length > 1 && previewFrames.length > 1 && !reducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!hovered || !canCyclePreviews) {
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
  }, [hovered, canCyclePreviews, previewFrames.length]);

  const horror = isHorrorGame(game);
  const minutes = maxMinutes(game);
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const isNew = NEW_BADGE_IDS.has(game.id);
  const isHot = !isNew && plays >= 5;
  const isExternalOnly = game.playMode === 'external-web' && !game.playUrl && Boolean(game.externalPlayUrl);
  const isFree = game.webPlayFree || game.priceIdr === 0;
  const devicePill = orientationLabel(game, deviceClass, lang);
  const shortDevicePill =
    devicePill === 'Layar Miring'
      ? 'Miring'
      : devicePill === 'HP Tegak'
        ? 'Tegak'
        : devicePill === 'Siap Sentuh'
          ? 'Sentuh'
          : devicePill === 'Landscape'
            ? 'Wide'
            : devicePill === 'Touch Ready'
              ? 'Touch'
              : devicePill;
  const rawGenre =
    game.genres.find((g) => !/^horor$|^horror$/i.test(g.trim())) ?? game.genres[0] ?? null;
  const genreText = rawGenre ? localizeGenre(rawGenre, lang) : null;

  const wishlisted = wishlist.includes(game.id);
  const playtimeSeconds = library[game.id]?.playtimeSeconds ?? 0;
  const hasPlayed = playtimeSeconds > 0;
  const ach = getGameAchievementProgress(game.id);
  const progressPct = computeProgressPercent(playtimeSeconds, ach.unlocked, ach.total);
  const playedLabel = hasPlayed ? formatCompactPlayed(playtimeSeconds, lang) : '';
  const wishlistAriaLabel = wishlisted
    ? t(`Hapus ${game.title} dari Wishlist`, `Remove ${game.title} from Wishlist`)
    : t(`Simpan ${game.title} ke Wishlist`, `Save ${game.title} to Wishlist`);

  const handleTouchStart = () => {
    lastTouchRef.current = Date.now();
  };

  const handleMouseEnter = () => {
    if (Date.now() - lastTouchRef.current < 800) return;
    prefetchGameUrl(game.playUrl);
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setFrameIdx(0);
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    prefetchGameUrl(game.playUrl);
    if (Date.now() - lastTouchRef.current < 800) return;
    if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) {
      setHovered(true);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setHovered(false);
      setFrameIdx(0);
    }
  };

  return (
    <article
      className="group relative flex flex-col"
      onTouchStart={handleTouchStart}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <GameLink slug={game.slug} className="flex flex-1 flex-col">
        <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-kayu ring-1 ring-panel2/80 transition duration-200 group-hover:ring-lampu/60 group-hover:shadow-[0_10px_28px_-10px_rgba(245,177,61,0.35)]">
          <img
            src={previewFrames[0]}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          {hovered &&
            canCyclePreviews &&
            previewFrames.slice(1).map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:scale-[1.04] ${
                  frameIdx === i + 1 ? 'opacity-100' : 'opacity-0'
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

          <span className="pointer-events-none absolute bottom-2 left-2 z-10 flex max-w-[calc(100%-3.75rem)] flex-col items-start gap-1 md:max-w-[calc(100%-6rem)]">
            {hovered && canCyclePreviews && (
              <span
                aria-hidden="true"
                className="flex items-center gap-1 rounded-full bg-kayu/80 px-1.5 py-1 backdrop-blur-xs"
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

            <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-garis/45 bg-kayu/85 px-2 py-0.5 text-[10px] font-semibold text-krem backdrop-blur-xs sm:px-2.5 sm:text-[11px]">
              <span className="truncate sm:hidden">{shortDevicePill}</span>
              <span className="hidden truncate sm:inline">{devicePill}</span>
              {minutes ? (
                <span className="shrink-0 text-redup tabular-nums">
                  · {minutes} {t('mnt', 'min')}
                </span>
              ) : null}
            </span>
          </span>

          {hasPlayed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] bg-kayu/80"
            >
              <span
                className="block h-full bg-linear-to-r from-[#e9a32c] via-lampu to-[#ffe29e]"
                style={{ width: `${progressPct}%` }}
              />
            </span>
          )}
        </span>

        <span className="block px-0.5 pt-2">
          <span
            title={game.title}
            className="line-clamp-2 text-[13.5px] leading-snug font-bold text-krem transition-colors group-hover:text-lampu sm:line-clamp-1 sm:text-[15px] lg:text-[15.5px]"
          >
            {game.title}
          </span>
          <span className="mt-1 flex items-center justify-between gap-1.5 text-[12px] text-redup sm:text-[12.5px]">
            <span className="flex min-w-0 items-center gap-1.5">
              {genreText &&
                (horror ? (
                  <span className="truncate">{genreText}</span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-md border border-lampu/35 bg-lampu/12 px-1.5 py-0.5 text-[10.5px] leading-none font-bold text-lampu sm:text-[11px]">
                    {genreText}
                  </span>
                ))}
              {horror && game.scareLevel >= 4 && (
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
              {hasPlayed ? (
                <span
                  title={
                    ach.total > 0
                      ? t(
                          `${playedLabel} · ${ach.unlocked}/${ach.total} pencapaian`,
                          `${playedLabel} · ${ach.unlocked}/${ach.total} achievements`
                        )
                      : playedLabel
                  }
                  className="inline-flex shrink-0 items-center rounded-md border border-lampu/30 bg-lampu/12 px-1.5 py-0.5 text-[10.5px] leading-none font-semibold text-lampu tabular-nums sm:text-[11px]"
                >
                  {playedLabel}
                </span>
              ) : plays > 0 ? (
                <span className="shrink-0 text-redup tabular-nums">
                  · {plays.toLocaleString('id-ID')}×
                  <span className="hidden xl:inline"> {t('main', 'plays')}</span>
                </span>
              ) : null}
            </span>

            {isFree && (
              <span className="hidden shrink-0 items-center rounded bg-[#4c6b22]/85 px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-wide text-[#beee11] uppercase sm:inline-flex">
                {t('GRATIS', 'FREE')}
              </span>
            )}
          </span>
        </span>
      </GameLink>

      {/* Tombol Wishlist 1-ketuk & Play cepat di atas thumbnail (di luar GameLink agar tidak memicu navigasi) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-video">
        {!hideWishlistButton && (
          <button
            type="button"
            onClick={() => toggleWishlist(game.id)}
            aria-pressed={wishlisted}
            aria-label={wishlistAriaLabel}
            title={wishlistAriaLabel}
            className={`pointer-events-auto absolute top-2 right-2 z-20 inline-flex h-8 w-8 min-h-8! min-w-8! items-center justify-center rounded-full backdrop-blur-xs transition-all duration-200 hover:scale-110 active:scale-95 after:absolute after:-inset-1 after:content-[''] sm:h-9 sm:w-9 sm:min-h-9! sm:min-w-9! ${
              wishlisted
                ? 'bg-kayu/90 text-cabe opacity-100 shadow-[0_4px_12px_rgba(0,0,0,0.65)] ring-1 ring-cabe/50'
                : 'border border-garis/50 bg-kayu/75 text-krem/90 opacity-80 shadow-sm hover:border-cabe/60 hover:bg-kayu/95 hover:text-cabe focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-cabe text-cabe' : ''}`} aria-hidden="true" />
          </button>
        )}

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

export const GameListRow: React.FC<{ game: Game }> = ({ game }) => {
  const {
    launchWebGame,
    liveGameStats,
    deviceClass,
    lang,
    t,
    wishlist,
    toggleWishlist,
    library,
    getGameAchievementProgress,
  } = useStore();

  const horror = isHorrorGame(game);
  const minutes = maxMinutes(game);
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const isNew = NEW_BADGE_IDS.has(game.id);
  const isHot = !isNew && plays >= 5;
  const isExternalOnly = game.playMode === 'external-web' && !game.playUrl && Boolean(game.externalPlayUrl);
  const isFree = game.webPlayFree || game.priceIdr === 0;
  const devicePill = orientationLabel(game, deviceClass, lang);
  const summaryText = gameSummary(game, lang);
  const listGenres = useMemo(() => {
    const nonGeneric = game.genres.filter((g) => !/^horor$|^horror$/i.test(g.trim()));
    const picked = nonGeneric.length > 0 ? nonGeneric : game.genres;
    return picked.slice(0, 2);
  }, [game.genres]);

  const wishlisted = wishlist.includes(game.id);
  const playtimeSeconds = library[game.id]?.playtimeSeconds ?? 0;
  const hasPlayed = playtimeSeconds > 0;
  const ach = getGameAchievementProgress(game.id);
  const progressPct = computeProgressPercent(playtimeSeconds, ach.unlocked, ach.total);
  const playedLabel = hasPlayed ? formatCompactPlayed(playtimeSeconds, lang) : '';
  const wishlistAriaLabel = wishlisted
    ? t(`Hapus ${game.title} dari Wishlist`, `Remove ${game.title} from Wishlist`)
    : t(`Simpan ${game.title} ke Wishlist`, `Save ${game.title} to Wishlist`);

  return (
    <article
      className="surface-card group flex items-center gap-2.5 rounded-xl p-2.5 transition-colors hover:border-lampu/50 sm:gap-3.5"
      onMouseEnter={() => prefetchGameUrl(game.playUrl)}
      onFocus={() => prefetchGameUrl(game.playUrl)}
    >
      <GameLink slug={game.slug} className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
        <span className="relative block aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-kayu ring-1 ring-panel2/80 transition group-hover:ring-lampu/50 sm:w-40">
          <img
            src={thumb(game.coverImage)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          {hasPlayed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-kayu/80"
            >
              <span
                className="block h-full bg-linear-to-r from-[#e9a32c] via-lampu to-[#ffe29e]"
                style={{ width: `${progressPct}%` }}
              />
            </span>
          )}
        </span>

        <span className="block min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span
              title={game.title}
              className="truncate text-[14.5px] leading-snug font-bold text-krem transition-colors group-hover:text-lampu sm:text-[16px]"
            >
              {game.title}
            </span>
            {(isNew || isHot) && (
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                  isNew ? 'bg-cabe text-white' : 'bg-lampu text-[#1c1305]'
                }`}
              >
                {isNew ? t('Baru', 'New') : t('Ramai', 'Hot')}
              </span>
            )}
          </span>

          <span className="mt-0.5 hidden line-clamp-1 text-[13px] leading-snug text-teks/85 md:block">
            {summaryText}
          </span>

          <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-redup sm:gap-x-2 sm:text-[12px]">
            {listGenres.map((genre, idx) => (
              <span
                key={genre}
                className={`${idx > 0 ? 'hidden sm:inline-flex' : 'inline-flex'} max-w-full items-center truncate rounded-md px-1.5 py-0.5 text-[11px] ${
                  idx === 0 && !horror
                    ? 'border border-lampu/35 bg-lampu/12 font-semibold text-lampu'
                    : 'bg-panel2/80 font-medium text-teks'
                }`}
              >
                {localizeGenre(genre, lang)}
              </span>
            ))}
            <span className="hidden items-center rounded-md border border-garis/45 bg-kayu/60 px-1.5 py-0.5 text-[11px] font-semibold text-krem/90 sm:inline-flex">
              {devicePill}
            </span>
            {minutes ? (
              <span className="hidden shrink-0 tabular-nums sm:inline">
                {minutes} {t('mnt', 'min')}
              </span>
            ) : null}
            {horror && game.scareLevel >= 1 && (
              <span
                aria-label={t(`Tingkat seram ${game.scareLevel} dari 5`, `Scare level ${game.scareLevel} of 5`)}
                className={`inline-flex shrink-0 items-center gap-0.5 font-semibold tabular-nums ${
                  game.scareLevel >= 5 ? 'text-[#f0715b]' : game.scareLevel >= 4 ? 'text-lampu' : 'text-redup'
                }`}
              >
                <Flame className="h-3 w-3 fill-current" aria-hidden="true" />
                {game.scareLevel}/5
              </span>
            )}
            {plays > 0 && (
              <span className="hidden shrink-0 tabular-nums sm:inline">
                · {plays.toLocaleString('id-ID')}× {t('main', 'plays')}
              </span>
            )}
            {hasPlayed && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-lampu/30 bg-lampu/12 px-1.5 py-0.5 text-[10.5px] leading-none font-semibold text-lampu tabular-nums">
                <Clock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                {playedLabel}
              </span>
            )}
            {hasPlayed && ach.total > 0 && ach.unlocked > 0 && (
              <span className="hidden shrink-0 items-center gap-0.5 text-[11px] font-semibold text-lampu/90 tabular-nums lg:inline-flex">
                <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                {ach.unlocked}/{ach.total}
              </span>
            )}
            {isFree && (
              <span className="inline-flex shrink-0 items-center rounded bg-[#4c6b22]/85 px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-wide text-[#beee11] uppercase md:hidden">
                {t('GRATIS', 'FREE')}
              </span>
            )}
          </span>
        </span>
      </GameLink>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {isFree && (
          <div className="hidden shrink-0 items-stretch overflow-hidden rounded-lg border border-[#4c6b22]/75 bg-kayu/90 text-[11px] font-extrabold tracking-wide md:inline-flex">
            <span className="steam-deal-badge flex items-center px-1.5 py-1 tabular-nums">-100%</span>
            <span className="flex items-center px-2 py-1 text-[#beee11] uppercase">
              {t('GRATIS', 'FREE')}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(game.id)}
          aria-pressed={wishlisted}
          aria-label={wishlistAriaLabel}
          title={wishlistAriaLabel}
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition hover:scale-105 active:scale-95 ${
            wishlisted
              ? 'border-cabe/55 bg-cabe/15 text-cabe'
              : 'border-garis/60 bg-panel/80 text-redup hover:border-cabe/55 hover:text-cabe'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-cabe text-cabe' : ''}`} aria-hidden="true" />
        </button>

        {isExternalOnly ? (
          <a
            href={game.externalPlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(`Buka ${game.title} di situs developer`, `Open ${game.title} on developer site`)}
            title={t(`Buka ${game.title}`, `Open ${game.title}`)}
            className="btn-main inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-0 text-[13px] font-bold sm:w-auto sm:px-4"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t('Buka', 'Open')}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => launchWebGame(game.id)}
            aria-label={`${t('Main', 'Play')} ${game.title}`}
            title={`${t('Main', 'Play')} ${game.title}`}
            className="btn-main inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-0 text-[13px] font-bold sm:w-auto sm:px-4"
          >
            <Play className="h-4 w-4 shrink-0 translate-x-[0.5px] fill-current" />
            <span className="hidden sm:inline">{t('Main', 'Play')}</span>
          </button>
        )}
      </div>
    </article>
  );
};
