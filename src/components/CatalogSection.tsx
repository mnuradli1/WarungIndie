import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  CircleDashed,
  Coffee,
  Dices,
  Flame,
  Ghost,
  Heart,
  LayoutGrid,
  List,
  ListVideo,
  RotateCcw,
  Sparkles,
  Swords,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { compareByNewest } from '../data/games';
import { GAME_DESCRIPTIONS_EN } from '../data/gamesEn';
import {
  CATALOG_FILTERS,
  getCollectionGames,
  isHorrorGame,
  matchCatalogFilter,
  type CatalogFilter,
  type CatalogSort,
  type CuratedCollection,
} from '../lib/collections';
import type { CustomPlaylist } from '../lib/customPlaylist';
import { studioSlug, type StudioProfile } from '../lib/studios';
import { GameCard, GameListRow } from './GameCard';
import { MoodPickerModal } from './MoodPickerModal';
import { maxMinutes, suitsDevice } from '../types/game';

export type { CatalogFilter, CatalogSort };

type CatalogViewMode = 'grid' | 'list';
const VIEW_STORAGE_KEY = 'wi_catalog_view';

function readSavedViewMode(): CatalogViewMode {
  try {
    return localStorage.getItem(VIEW_STORAGE_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
}

interface CatalogSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filter: CatalogFilter;
  onFilterChange: (f: CatalogFilter) => void;
  sortBy: CatalogSort;
  onSortChange: (s: CatalogSort) => void;
  collection?: CuratedCollection;
  studio?: StudioProfile;
  customPlaylist?: CustomPlaylist | null;
  onClearSpecial?: () => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  sortBy,
  onSortChange,
  collection,
  studio,
  customPlaylist,
  onClearSpecial,
}) => {
  const { games, deviceClass, liveGameStats, launchRandomWebGame, library, wishlist, lang, t } = useStore();
  const [moodOpen, setMoodOpen] = useState(false);
  const [viewMode, setViewMode] = useState<CatalogViewMode>(readSavedViewMode);
  const [onlyUnplayed, setOnlyUnplayed] = useState(false);
  const [onlyScare5, setOnlyScare5] = useState(false);
  const [onlyWishlisted, setOnlyWishlisted] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const query = searchQuery.trim().toLowerCase();

  const baseGames = useMemo(() => {
    if (customPlaylist) {
      return customPlaylist.slugs
        .map((slug) => games.find((g) => g.slug === slug))
        .filter((g): g is NonNullable<typeof g> => Boolean(g));
    }
    if (collection) return getCollectionGames(collection, games);
    if (!studio) return games;
    return games.filter((g) => studioSlug(g.developer) === studio.slug);
  }, [games, studio, collection, customPlaylist]);

  const filterCounts = useMemo(
    () =>
      Object.fromEntries(
        CATALOG_FILTERS.map((f) => [f.id, baseGames.filter(f.match).length])
      ) as Record<CatalogFilter, number>,
    [baseGames]
  );

  const wishlistedCount = useMemo(
    () => baseGames.filter((g) => wishlist.includes(g.id)).length,
    [baseGames, wishlist]
  );

  const filtered = useMemo(() => {
    const device = deviceClass === 'desktop' ? 'desktop' : 'mobile';
    return baseGames
      .filter((g) => (collection ? true : matchCatalogFilter(filter, g)))
      .filter((g) => (onlyUnplayed ? (library[g.id]?.playtimeSeconds ?? 0) === 0 : true))
      .filter((g) => (onlyScare5 ? isHorrorGame(g) && g.scareLevel >= 5 : true))
      .filter((g) => (onlyWishlisted ? wishlist.includes(g.id) : true))
      .filter((g) =>
        [
          g.title,
          g.subtitle,
          g.shortDescription,
          GAME_DESCRIPTIONS_EN[g.id] ?? '',
          g.developer,
          g.publisher,
          ...g.genres,
          ...g.tags,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
      .sort((a, b) => {
        if (sortBy === 'newest') return compareByNewest(a, b);
        if (sortBy === 'popular') {
          const playsDiff = (liveGameStats[b.id]?.plays ?? 0) - (liveGameStats[a.id]?.plays ?? 0);
          return playsDiff !== 0 ? playsDiff : compareByNewest(a, b);
        }
        if (sortBy === 'device') {
          const diff = Number(suitsDevice(b, device)) - Number(suitsDevice(a, device));
          return diff !== 0 ? diff : compareByNewest(a, b);
        }
        if (sortBy === 'short') {
          const diff = (maxMinutes(a) ?? 99) - (maxMinutes(b) ?? 99);
          return diff !== 0 ? diff : compareByNewest(a, b);
        }
        return a.title.localeCompare(b.title, 'id');
      });
  }, [
    baseGames,
    filter,
    query,
    deviceClass,
    sortBy,
    liveGameStats,
    collection,
    onlyUnplayed,
    onlyScare5,
    onlyWishlisted,
    library,
    wishlist,
  ]);

  const hasActiveFilters =
    onlyUnplayed || onlyScare5 || onlyWishlisted || (!collection && filter !== 'all') || query.length > 0;

  const scrollToCatalogIfBelow = () => {
    const el = sectionRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      const reduced =
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleSelectFilter = (next: CatalogFilter) => {
    onFilterChange(next);
    scrollToCatalogIfBelow();
  };

  const handleToggleFacet = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    setter((prev) => !prev);
    scrollToCatalogIfBelow();
  };

  const handleResetFilters = () => {
    setOnlyUnplayed(false);
    setOnlyScare5(false);
    setOnlyWishlisted(false);
    if (filter !== 'all') onFilterChange('all');
    if (searchQuery) onSearchChange('');
  };

  const handleViewModeChange = (next: CatalogViewMode) => {
    setViewMode(next);
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const renderViewToggle = (extraClass: string) => (
    <div
      role="group"
      aria-label={t('Tampilan katalog', 'Catalog view')}
      className={`${extraClass} shrink-0 items-center rounded-full border border-panel2 bg-panel p-0.5`}
    >
      <button
        type="button"
        onClick={() => handleViewModeChange('grid')}
        aria-pressed={viewMode === 'grid'}
        aria-label={t('Tampilan grid', 'Grid view')}
        title={t('Tampilan grid', 'Grid view')}
        className={`inline-flex h-[34px] w-9 items-center justify-center rounded-full transition ${
          viewMode === 'grid' ? 'bg-krem text-malam shadow-xs' : 'text-redup hover:text-krem'
        }`}
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => handleViewModeChange('list')}
        aria-pressed={viewMode === 'list'}
        aria-label={t('Tampilan daftar ringkas', 'Compact list view')}
        title={t('Tampilan daftar ringkas', 'Compact list view')}
        className={`inline-flex h-[34px] w-9 items-center justify-center rounded-full transition ${
          viewMode === 'list' ? 'bg-krem text-malam shadow-xs' : 'text-redup hover:text-krem'
        }`}
      >
        <List className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <section ref={sectionRef} id="katalog" aria-label={t('Daftar game', 'Game catalog')} className="scroll-mt-4">
      {customPlaylist && (
        <div className="mb-6 rounded-2xl border border-lampu/35 bg-panel p-5 md:p-6">
          <button
            type="button"
            onClick={onClearSpecial}
            className="-ml-1 inline-flex h-10 items-center gap-1 text-[14px] font-semibold text-lampu hover:text-krem"
          >
            <ChevronLeft className="h-4 w-4" />
            {t('Lihat semua game', 'Browse all games')}
          </button>
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-lampu uppercase">
            <ListVideo className="h-4 w-4" />
            {customPlaylist.curator
              ? t(`Playlist pilihan ${customPlaylist.curator}`, `Curated by ${customPlaylist.curator}`)
              : t('Playlist komunitas', 'Community playlist')}
          </p>
          <h1 className="mt-0.5 font-papan text-[30px] leading-tight text-krem md:text-[40px]">
            {customPlaylist.title ||
              (customPlaylist.curator
                ? t(`Rekomendasi game dari ${customPlaylist.curator}`, `${customPlaylist.curator}’s game picks`)
                : t('Daftar game pilihan', 'Custom game playlist'))}
          </h1>
        </div>
      )}

      {collection && (
        <div className="mb-6 rounded-2xl bg-panel p-5 md:p-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-redup">
            <button
              type="button"
              onClick={onClearSpecial}
              className="inline-flex h-8 items-center gap-1 font-semibold text-lampu hover:text-krem hover:underline"
            >
              <ChevronLeft className="h-4 w-4" />
              WarungIndie
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-teks">{collection.shortLabel}</span>
          </nav>
          <h1 className="mt-1 font-papan text-[30px] leading-tight text-krem md:text-[40px]">
            {collection.heading}
          </h1>
          <p className="mt-2 max-w-[66ch] text-[15px] leading-relaxed text-teks md:text-[16px]">
            {collection.description}
          </p>
        </div>
      )}

      {studio && (
        <div className="mb-6 rounded-2xl bg-panel p-5 md:p-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-redup">
            <button
              type="button"
              onClick={onClearSpecial}
              className="inline-flex h-8 items-center gap-1 font-semibold text-lampu hover:text-krem hover:underline"
            >
              <ChevronLeft className="h-4 w-4" />
              WarungIndie
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-teks">{studio.name}</span>
          </nav>
          <div className="mt-1 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[13px] font-bold tracking-wide text-lampu uppercase">
                {t('Profil Studio', 'Studio Profile')}
              </p>
              <h1 className="mt-0.5 font-papan text-[30px] leading-tight text-krem md:text-[42px]">
                {studio.name}
              </h1>
              <p className="mt-2 max-w-[66ch] text-[15px] leading-relaxed text-teks md:text-[16px]">
                {studio.bio}
              </p>
            </div>
            {studio.supportUrl && (
              <a
                href={studio.supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-main inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[14px] font-bold"
              >
                <Coffee className="h-4 w-4" />
                {studio.supportLabel || t('Dukung studio', 'Support studio')}
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
          <h2 className="min-w-0 font-papan text-[24px] leading-tight text-krem sm:text-[28px] md:text-[32px]">
            {query
              ? t('Hasil pencarian', 'Search results')
              : customPlaylist
                ? `${filtered.length} ${t('game di playlist ini', 'games in this playlist')}`
                : collection
                  ? `${filtered.length} ${t('game di koleksi ini', 'games in this collection')}`
                  : studio
                    ? `${filtered.length} ${t(`karya ${studio.name}`, `games by ${studio.name}`)}`
                    : t('Mau main apa?', 'What do you want to play?')}
          </h2>
          {renderViewToggle('inline-flex sm:hidden')}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-2.5">
          {renderViewToggle('hidden sm:inline-flex')}

          <label className="inline-flex h-10 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-panel2 bg-panel px-3 text-[13.5px] font-semibold text-teks sm:flex-initial sm:px-3.5">
            <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-lampu" />
            <span className="sr-only">{t('Urutkan', 'Sort')}</span>
            <select
              aria-label={t('Urutkan game', 'Sort games')}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as CatalogSort)}
              className="w-full min-w-0 cursor-pointer bg-transparent pr-1 text-[16px] font-semibold text-krem focus:outline-none sm:w-auto sm:text-[13.5px]"
            >
              <option value="newest" className="bg-malam text-krem">
                {t('Terbaru', 'Newest')}
              </option>
              <option value="popular" className="bg-malam text-krem">
                {t('Paling ramai', 'Most played')}
              </option>
              <option value="device" className="bg-malam text-krem">
                {t('Cocok di perangkat', 'Best for device')}
              </option>
              <option value="short" className="bg-malam text-krem">
                {t('Paling singkat', 'Shortest')}
              </option>
              <option value="az" className="bg-malam text-krem">
                {t('Judul A–Z', 'Title A–Z')}
              </option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setMoodOpen(true)}
            aria-label={t('Cari game sesuai mood', 'Find a game by mood')}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-panel2 bg-panel px-3 text-[13px] font-semibold text-lampu transition hover:bg-panel2 hover:text-krem sm:px-3.5 sm:text-[14px]"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="min-[430px]:hidden">{t('Mood', 'Mood')}</span>
            <span className="hidden min-[430px]:inline">{t('Sesuai mood', 'By mood')}</span>
          </button>

          <button
            type="button"
            onClick={() => launchRandomWebGame(true)}
            aria-label={t('Pilihkan game secara acak', 'Pick a random game')}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-lampu/35 bg-panel px-3 text-[13px] font-semibold text-lampu transition hover:border-lampu hover:bg-panel2 hover:text-krem sm:px-3.5 sm:text-[14px]"
          >
            <Dices className="h-4 w-4 shrink-0" />
            <span>{t('Pilihkan', 'Surprise me')}</span>
          </button>
        </div>
      </div>

      <div className="sticky top-0 z-30 mt-3 mb-4 max-w-full overflow-x-hidden border-b border-panel2/70 bg-malam/95 py-1.5 backdrop-blur-md md:rounded-b-xl [@media(max-height:500px)]:static">
        <div
          role="group"
          aria-label={t('Filter genre dan kategori', 'Genre and category filters')}
          className="tanpa-gulir flex max-w-full items-center gap-2 overflow-x-auto overscroll-x-contain py-0.5"
        >
          {CATALOG_FILTERS.map((f) => {
            const active = filter === f.id;
            const isPrimaryGenre = f.id === 'horror' || f.id === 'racing-strategy';
            const count = filterCounts[f.id] ?? 0;
            return (
              <React.Fragment key={f.id}>
                <button
                  type="button"
                  onClick={() => handleSelectFilter(f.id)}
                  aria-pressed={active}
                  className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-semibold transition sm:h-9 sm:px-4 sm:text-[14px] ${
                    active
                      ? 'bg-krem text-malam shadow-xs'
                      : isPrimaryGenre
                        ? 'border border-lampu/30 bg-panel text-krem hover:border-lampu/60 hover:bg-panel2 hover:text-lampu'
                        : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                  }`}
                >
                  {f.id === 'horror' && (
                    <Ghost
                      className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-malam' : 'text-[#f0715b]'}`}
                      aria-hidden="true"
                    />
                  )}
                  {f.id === 'racing-strategy' && (
                    <Swords
                      className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-malam' : 'text-lampu'}`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{lang === 'en' ? f.labelEn : f.label}</span>
                  <span className={`tabular-nums ${active ? 'text-malam/70' : 'text-redup'}`}>
                    ({count})
                  </span>
                </button>
                {f.id === 'racing-strategy' && (
                  <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-garis/55" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div
          role="group"
          aria-label={t('Filter cepat', 'Quick filters')}
          className="tanpa-gulir mt-1.5 flex items-center gap-1.5 overflow-x-auto overscroll-x-contain border-t border-panel2/55 pt-1.5 pb-0.5"
        >
          <button
            type="button"
            onClick={() => handleToggleFacet(setOnlyUnplayed)}
            aria-pressed={onlyUnplayed}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition sm:text-[13px] ${
              onlyUnplayed
                ? 'border-lampu/70 bg-lampu/15 text-lampu shadow-xs'
                : 'border-garis/45 bg-panel/75 text-teks hover:border-garis hover:bg-panel2 hover:text-krem'
            }`}
          >
            <CircleDashed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('Belum dimainkan', 'Unplayed')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleFacet(setOnlyScare5)}
            aria-pressed={onlyScare5}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition sm:text-[13px] ${
              onlyScare5
                ? 'border-[#f0715b]/75 bg-cabe/20 text-[#ff9380] shadow-xs'
                : 'border-garis/45 bg-panel/75 text-teks hover:border-cabe/55 hover:bg-panel2 hover:text-krem'
            }`}
          >
            <Flame
              className={`h-3.5 w-3.5 shrink-0 ${onlyScare5 ? 'fill-current' : 'text-[#f0715b]'}`}
              aria-hidden="true"
            />
            <span>{t('Seram 5/5', 'Scare 5/5')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleFacet(setOnlyWishlisted)}
            aria-pressed={onlyWishlisted}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition sm:text-[13px] ${
              onlyWishlisted
                ? 'border-cabe/75 bg-cabe/20 text-krem shadow-xs'
                : 'border-garis/45 bg-panel/75 text-teks hover:border-cabe/55 hover:bg-panel2 hover:text-krem'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 shrink-0 ${onlyWishlisted ? 'fill-cabe text-cabe' : 'text-cabe/90'}`}
              aria-hidden="true"
            />
            <span>
              {t('Di Wishlist', 'Wishlisted')}
              {wishlist.length > 0 && (
                <span className={`ml-1 tabular-nums ${onlyWishlisted ? 'text-krem/80' : 'text-redup'}`}>
                  ({wishlistedCount})
                </span>
              )}
            </span>
          </button>

          {hasActiveFilters && (
            <div className="ml-auto hidden shrink-0 items-center gap-2 pl-2 md:flex">
              <span className="text-[12.5px] font-medium text-redup tabular-nums">
                {t(
                  `Menampilkan ${filtered.length} dari ${baseGames.length} game`,
                  `Showing ${filtered.length} of ${baseGames.length} games`
                )}
              </span>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-lampu/45 bg-lampu/12 px-3 text-[12.5px] font-semibold text-lampu transition hover:border-lampu hover:bg-lampu hover:text-[#1c1305]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t('Reset filter', 'Reset filters')}
              </button>
            </div>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div
          aria-live="polite"
          className={`mb-4 flex-wrap items-center justify-between gap-2 rounded-xl border border-panel2/80 bg-panel/65 px-3.5 py-2 text-[13.5px] text-teks ${
            query ? 'flex' : 'flex md:hidden'
          }`}
        >
          <span className="min-w-0">
            <strong className="font-semibold text-krem tabular-nums">
              {t(
                `Menampilkan ${filtered.length} dari ${baseGames.length} game`,
                `Showing ${filtered.length} of ${baseGames.length} games`
              )}
            </strong>
            {query && (
              <span className="text-redup">
                {' '}
                · {t('pencarian', 'search')} “<span className="text-krem">{searchQuery.trim()}</span>”
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-lampu/45 bg-lampu/12 px-3 text-[12.5px] font-semibold text-lampu transition hover:border-lampu hover:bg-lampu hover:text-[#1c1305] md:hidden"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {t('Reset filter', 'Reset filters')}
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-panel p-8 text-center text-[15px] text-teks">
          <p>
            {onlyWishlisted && wishlistedCount === 0
              ? t(
                  'Wishlist masih kosong. Ketuk ikon hati di kartu game untuk menyimpannya.',
                  'Your wishlist is empty. Tap the heart on any game card to save it.'
                )
              : t(
                  'Tidak ada game yang cocok. Coba ganti filter atau kata kunci lain.',
                  'No games match that filter. Try another keyword or reset your filters.'
                )}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="btn-2 mt-4 h-11 rounded-full px-5 text-[15px] font-semibold"
          >
            {t('Reset filter', 'Reset filters')}
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-2.5">
          {filtered.map((g) => (
            <GameListRow key={g.id} game={g} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:gap-x-4 md:gap-y-6 lg:grid-cols-4">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      )}
      <MoodPickerModal open={moodOpen} onClose={() => setMoodOpen(false)} />
    </section>
  );
};
