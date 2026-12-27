import React, { useMemo, useRef, useState } from 'react';
import { ArrowDownWideNarrow, ChevronLeft, Coffee, Dices, ListVideo, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { compareByNewest } from '../data/games';
import { GAME_DESCRIPTIONS_EN } from '../data/gamesEn';
import {
  CATALOG_FILTERS,
  getCollectionGames,
  matchCatalogFilter,
  type CatalogFilter,
  type CatalogSort,
  type CuratedCollection,
} from '../lib/collections';
import type { CustomPlaylist } from '../lib/customPlaylist';
import { studioSlug, type StudioProfile } from '../lib/studios';
import { GameCard } from './GameCard';
import { MoodPickerModal } from './MoodPickerModal';
import { maxMinutes, suitsDevice } from '../types/game';

export type { CatalogFilter, CatalogSort };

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
  const { games, deviceClass, liveGameStats, launchRandomWebGame, lang, t } = useStore();
  const [moodOpen, setMoodOpen] = useState(false);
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

  const filtered = useMemo(() => {
    const device = deviceClass === 'desktop' ? 'desktop' : 'mobile';
    return baseGames
      .filter((g) => (collection ? true : matchCatalogFilter(filter, g)))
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
  }, [baseGames, filter, query, deviceClass, sortBy, liveGameStats, collection]);

  const handleSelectFilter = (next: CatalogFilter) => {
    onFilterChange(next);
    const el = sectionRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      const reduced =
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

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
                ? t(`Rekomendasi horor dari ${customPlaylist.curator}`, `${customPlaylist.curator}’s horror picks`)
                : t('Daftar horor pilihan', 'Custom horror playlist'))}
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
              <p className="text-[13px] font-bold tracking-wide text-lampu uppercase">Profil Studio</p>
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
                {studio.supportLabel || 'Dukung studio'}
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <h2 className="font-papan text-[24px] leading-tight text-krem sm:text-[28px] md:text-[32px]">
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
        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-2.5">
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

      <div className="sticky top-0 z-30 -mx-4 mt-3 mb-5 border-b border-panel2/70 bg-malam/95 px-4 py-2 backdrop-blur-md md:mx-0 md:rounded-b-xl md:px-0">
        <div className="tanpa-gulir flex items-center gap-2 overflow-x-auto py-0.5">
          {CATALOG_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleSelectFilter(f.id)}
                aria-pressed={active}
                className={`h-10 shrink-0 rounded-full px-3.5 text-[13.5px] font-semibold transition sm:px-4 sm:text-[14px] ${
                  active
                    ? 'bg-krem text-malam shadow-xs'
                    : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                }`}
              >
                {lang === 'en' ? f.labelEn : f.label}{' '}
                <span className={`tabular-nums ${active ? 'text-malam/70' : 'text-redup'}`}>
                  ({filterCounts[f.id]})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {query && (
        <p aria-live="polite" className="mb-4 text-[15px] text-teks">
          {filtered.length} {t('game cocok dengan', 'games matching')} “{searchQuery.trim()}”
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-panel p-8 text-center text-[15px] text-teks">
          <p>{t('Coba kata lain, atau lihat semua game.', 'Try another keyword, or browse all games.')}</p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onFilterChange('all');
            }}
            className="btn-2 mt-4 h-11 rounded-full px-5 text-[15px] font-semibold"
          >
            {t('Lihat semua game', 'Browse all games')}
          </button>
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
