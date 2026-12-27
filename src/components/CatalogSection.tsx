import React, { useMemo, useState } from 'react';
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
  const { games, isMobileDevice, liveGameStats, launchRandomWebGame, lang, t } = useStore();
  const [moodOpen, setMoodOpen] = useState(false);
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

  const filtered = useMemo(() => {
    const device = isMobileDevice ? 'mobile' : 'desktop';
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
  }, [baseGames, filter, query, isMobileDevice, sortBy, liveGameStats]);

  return (
    <section id="katalog" aria-label={t('Daftar game', 'Game catalog')} className="scroll-mt-4">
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

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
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
        <div className="flex items-center gap-2 sm:gap-3">
          <label className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-panel px-3 text-[14px] font-semibold text-teks sm:h-11 sm:px-3.5">
            <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-lampu" />
            <span className="sr-only">Urutkan</span>
            <select
              aria-label="Urutkan game"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as CatalogSort)}
              className="min-w-0 cursor-pointer bg-transparent pr-1 text-[16px] font-semibold text-krem focus:outline-none sm:text-[14px]"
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
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-panel px-3 text-[13px] font-semibold text-lampu transition hover:bg-panel2 hover:text-krem sm:h-11 sm:px-3.5 sm:text-[14px]"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="hidden min-[420px]:inline">{t('Sesuai mood', 'By mood')}</span>
          </button>

          <button
            onClick={() => launchRandomWebGame(true)}
            aria-label={t('Pilihkan game secara acak', 'Pick a random game')}
            className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 px-1 text-[14px] font-semibold text-lampu hover:text-krem sm:h-11 sm:gap-2 sm:text-[15px]"
          >
            <Dices className="h-5 w-5" />
            <span className="hidden min-[380px]:inline">{t('Pilihkan', 'Surprise me')}</span>
          </button>
        </div>
      </div>

      <div className="tanpa-gulir -mx-4 mt-3 mb-5 flex items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {CATALOG_FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            aria-pressed={filter === f.id}
            className={`h-10 shrink-0 rounded-full px-3.5 text-[14px] font-semibold transition sm:h-11 sm:px-4 sm:text-[15px] ${
              filter === f.id ? 'bg-krem text-malam' : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
            }`}
          >
            {lang === 'en' ? f.labelEn : f.label} ({baseGames.filter(f.match).length})
          </button>
        ))}
      </div>

      {query && (
        <p aria-live="polite" className="mb-4 text-[15px] text-teks">
          {filtered.length} game cocok dengan “{searchQuery.trim()}”
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-panel p-8 text-center text-[15px] text-teks">
          <p>Coba kata lain, atau lihat semua game.</p>
          <button
            onClick={() => {
              onSearchChange('');
              onFilterChange('all');
            }}
            className="btn-2 mt-4 h-11 rounded-full px-5 text-[15px] font-semibold"
          >
            Lihat semua game
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-9">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      )}
      <MoodPickerModal open={moodOpen} onClose={() => setMoodOpen(false)} />
    </section>
  );
};
