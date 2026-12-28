import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Play,
  Sparkles,
  Swords,
  Timer,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { compareByNewest, NEWEST_GAME_ORDER } from '../data/games';
import { genreLabel as localizeGenre } from '../data/gamesEn';
import { isHorrorGame } from '../lib/collections';
import { orientationLabel, prefetchGameUrl } from '../lib/device';
import { urlForPage } from '../lib/route';
import { thumb } from '../lib/thumb';
import { maxMinutes, type Game } from '../types/game';
import { GameLink } from './GameLink';

const NEW_BADGE_IDS = new Set(NEWEST_GAME_ORDER.slice(0, 4));

interface ShelfDefinition {
  id: string;
  titleId: string;
  titleEn: string;
  collectionSlug: string;
  Icon: React.ElementType;
  games: Game[];
}

const ShelfCard: React.FC<{ game: Game }> = ({ game }) => {
  const { launchWebGame, deviceClass, lang, t } = useStore();
  const horror = isHorrorGame(game);
  const minutes = maxMinutes(game);
  const isNew = NEW_BADGE_IDS.has(game.id);
  const isExternalOnly = game.playMode === 'external-web' && !game.playUrl && Boolean(game.externalPlayUrl);
  const devicePill = orientationLabel(game, deviceClass, lang);
  const rawGenre =
    game.genres.find((g) => !/^horor$|^horror$/i.test(g.trim())) ?? game.genres[0] ?? null;
  const genreText = rawGenre ? localizeGenre(rawGenre, lang) : null;

  return (
    <article
      onMouseEnter={() => prefetchGameUrl(game.playUrl)}
      onFocus={() => prefetchGameUrl(game.playUrl)}
      className="surface-card group relative flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-xl transition-all duration-200 hover:border-lampu/55! hover:shadow-[0_10px_28px_-10px_rgba(245,177,61,0.3)]! sm:w-[248px]"
    >
      <GameLink slug={game.slug} className="block min-w-0">
        <span className="relative block aspect-video w-full overflow-hidden bg-kayu">
          <img
            src={thumb(game.coverImage)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-kayu/85 via-kayu/25 to-transparent"
          />

          {isNew && (
            <span className="pointer-events-none absolute top-2 left-2 z-10 rounded-full bg-cabe px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase shadow-sm">
              {t('Baru', 'New')}
            </span>
          )}

          <span className="pointer-events-none absolute bottom-2 left-2 z-10 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full border border-garis/45 bg-kayu/85 px-2 py-0.5 text-[10.5px] font-semibold backdrop-blur-xs">
            {genreText && (
              <span className={`truncate ${horror ? 'text-krem' : 'text-lampu'}`}>{genreText}</span>
            )}
            {minutes ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 text-redup tabular-nums">
                {genreText ? '·' : null}
                <Clock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                {minutes} {t('mnt', 'min')}
              </span>
            ) : null}
          </span>
        </span>
      </GameLink>

      <div className="flex min-w-0 items-center justify-between gap-2 p-2.5">
        <GameLink slug={game.slug} className="min-w-0 flex-1">
          <span
            title={game.title}
            className="block truncate text-[14px] leading-snug font-bold text-krem transition-colors group-hover:text-lampu sm:text-[14.5px]"
          >
            {game.title}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-redup">
            <span className="truncate">{devicePill}</span>
            <span className="shrink-0 rounded bg-[#4c6b22]/85 px-1.5 py-0.5 text-[9.5px] leading-none font-extrabold tracking-wide text-[#beee11] uppercase">
              {t('GRATIS', 'FREE')}
            </span>
          </span>
        </GameLink>

        {isExternalOnly ? (
          <a
            href={game.externalPlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(`Buka ${game.title} di situs developer`, `Open ${game.title} on developer site`)}
            title={t(`Buka ${game.title}`, `Open ${game.title}`)}
            className="btn-main inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 active:scale-95"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => launchWebGame(game.id)}
            aria-label={`${t('Main', 'Play')} ${game.title}`}
            title={`${t('Main', 'Play')} ${game.title}`}
            className="btn-main inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 active:scale-95"
          >
            <Play className="h-4 w-4 shrink-0 translate-x-[0.5px] fill-current" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
};

const ShelfRow: React.FC<{ shelf: ShelfDefinition }> = ({ shelf }) => {
  const { navigateCollection, t } = useStore();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScrollButtons();
    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    window.addEventListener('resize', updateScrollButtons);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollButtons);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', updateScrollButtons);
      window.removeEventListener('resize', updateScrollButtons);
      observer?.disconnect();
    };
  }, [updateScrollButtons, shelf.games.length]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = Math.max(248, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  if (shelf.games.length === 0) return null;

  const { Icon } = shelf;
  const title = t(shelf.titleId, shelf.titleEn);

  return (
    <div className="min-w-0 max-w-full">
      <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-garis/55 bg-panel text-lampu"
          >
            <Icon className="h-4 w-4" />
          </span>
          <h2 className="min-w-0 truncate font-papan text-[20px] leading-tight text-krem sm:text-[23px] md:text-[26px]">
            {title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={urlForPage(`#koleksi/${shelf.collectionSlug}`)}
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              navigateCollection(shelf.collectionSlug);
            }}
            className="inline-flex h-10 items-center gap-1 rounded-full px-1.5 text-[12.5px] font-semibold text-lampu transition hover:bg-panel hover:text-krem sm:px-3 sm:text-[13.5px]"
          >
            <span>{t('Lihat koleksi', 'View collection')}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <div className="hidden items-center gap-1 md:inline-flex">
            <button
              type="button"
              onClick={() => scrollByDir(-1)}
              disabled={!canScrollLeft}
              aria-label={t(`Geser kiri ${title}`, `Scroll ${title} left`)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-garis/55 bg-panel text-krem transition hover:border-lampu/60 hover:bg-panel2 hover:text-lampu disabled:cursor-default disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDir(1)}
              disabled={!canScrollRight}
              aria-label={t(`Geser kanan ${title}`, `Scroll ${title} right`)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-garis/55 bg-panel text-krem transition hover:border-lampu/60 hover:bg-panel2 hover:text-lampu disabled:cursor-default disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="tanpa-gulir flex w-full max-w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-1.5"
      >
        {shelf.games.map((g) => (
          <ShelfCard key={`${shelf.id}-${g.id}`} game={g} />
        ))}
      </div>
    </div>
  );
};

export const CuratedShelves: React.FC = () => {
  const { games, t } = useStore();

  const shelves = useMemo<ShelfDefinition[]>(() => {
    const newestSix = [...games].sort(compareByNewest).slice(0, 6);

    const nonHorrorRacingStrategy = games
      .filter((g) => !isHorrorGame(g))
      .sort(compareByNewest);
    const nonHorrorIds = new Set(nonHorrorRacingStrategy.map((g) => g.id));
    const actionAndStrategyShowcase = games
      .filter(
        (g) =>
          !nonHorrorIds.has(g.id) &&
          g.genres.some((gn) => /Aksi|Balap|Strategi|Pertahanan Menara|Arkade/i.test(gn))
      )
      .sort((a, b) => {
        const aAction = a.genres.some((gn) => /Aksi/i.test(gn)) ? 1 : 0;
        const bAction = b.genres.some((gn) => /Aksi/i.test(gn)) ? 1 : 0;
        return bAction - aAction || compareByNewest(a, b);
      });
    const racingStrategyShelf = [...nonHorrorRacingStrategy, ...actionAndStrategyShowcase].slice(0, 8);

    const quickEight = games
      .filter((g) => {
        const mins = maxMinutes(g);
        return mins !== null && mins <= 20;
      })
      .sort(compareByNewest)
      .slice(0, 8);

    return [
      {
        id: 'newest-featured',
        titleId: 'Baru Masuk & 3D/2D Unggulan',
        titleEn: 'New Arrivals & 3D/2D Highlights',
        collectionSlug: 'horor-3d-browser',
        Icon: Sparkles,
        games: newestSix,
      },
      {
        id: 'racing-strategy',
        titleId: 'Balap & Strategi Lintas Zaman',
        titleEn: 'Racing & Cross-Era Strategy',
        collectionSlug: 'balap-dan-strategi-3d',
        Icon: Swords,
        games: racingStrategyShelf,
      },
      {
        id: 'quick-play',
        titleId: 'Main Singkat (< 20 Menit)',
        titleEn: 'Quick Play (< 20 Min)',
        collectionSlug: 'horor-singkat',
        Icon: Timer,
        games: quickEight,
      },
    ].filter((s) => s.games.length > 0);
  }, [games]);

  if (shelves.length === 0) return null;

  return (
    <section
      aria-label={t('Rak koleksi pilihan', 'Curated shelves')}
      className="min-w-0 max-w-full space-y-6 overflow-x-hidden md:space-y-8"
    >
      {shelves.map((shelf) => (
        <ShelfRow key={shelf.id} shelf={shelf} />
      ))}
    </section>
  );
};
