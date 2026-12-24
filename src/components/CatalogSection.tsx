import React, { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, Dices } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { compareByNewest } from '../data/games';
import { GameCard } from './GameCard';
import { maxMinutes, suitsDevice, type Game } from '../types/game';

export type CatalogFilter = 'all' | 'mobile' | 'short' | 'easy';
export type CatalogSort = 'newest' | 'device' | 'short' | 'az';

const FILTERS: Array<{ id: CatalogFilter; label: string; match: (g: Game) => boolean }> = [
  { id: 'all', label: 'Semua', match: () => true },
  { id: 'mobile', label: 'Cocok di HP', match: (g) => suitsDevice(g, 'mobile') },
  { id: 'short', label: 'Main singkat', match: (g) => (maxMinutes(g) ?? 99) <= 20 },
  {
    id: 'easy',
    label: 'Lebih gampang',
    match: (g) => g.difficultyLabel === 'Santai' || g.difficultyLabel === 'Sedang',
  },
];

interface CatalogSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filter: CatalogFilter;
  onFilterChange: (f: CatalogFilter) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
}) => {
  const { games, isMobileDevice, launchRandomWebGame } = useStore();
  const [sortBy, setSortBy] = useState<CatalogSort>('newest');
  const query = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    const device = isMobileDevice ? 'mobile' : 'desktop';
    const match = FILTERS.find((f) => f.id === filter)!.match;
    return games
      .filter(match)
      .filter((g) =>
        [g.title, g.subtitle, g.shortDescription, ...g.genres, ...g.tags].join(' ').toLowerCase().includes(query)
      )
      .sort((a, b) => {
        if (sortBy === 'newest') return compareByNewest(a, b);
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
  }, [games, filter, query, isMobileDevice, sortBy]);

  return (
    <section aria-label="Daftar game">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {query ? 'Hasil pencarian' : 'Mau main apa?'}
        </h2>
        <div className="flex items-center gap-2 sm:gap-3">
          <label className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-panel px-3 text-[13px] font-semibold text-teks sm:h-11 sm:px-3.5 sm:text-[14px]">
            <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-lampu" />
            <span className="sr-only">Urutkan</span>
            <select
              aria-label="Urutkan game"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as CatalogSort)}
              className="min-w-0 cursor-pointer bg-transparent pr-1 text-[13px] font-semibold text-krem focus:outline-none sm:text-[14px]"
            >
              <option value="newest" className="bg-malam text-krem">
                Terbaru
              </option>
              <option value="device" className="bg-malam text-krem">
                Cocok di perangkat
              </option>
              <option value="short" className="bg-malam text-krem">
                Paling singkat
              </option>
              <option value="az" className="bg-malam text-krem">
                Judul A–Z
              </option>
            </select>
          </label>

          <button
            onClick={() => launchRandomWebGame(true)}
            aria-label="Pilihkan game secara acak"
            className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 px-1 text-[14px] font-semibold text-lampu hover:text-krem sm:h-11 sm:gap-2 sm:text-[15px]"
          >
            <Dices className="h-5 w-5" />
            <span className="hidden min-[380px]:inline">Pilihkan</span>
          </button>
        </div>
      </div>

      <div className="tanpa-gulir -mx-4 mt-3 mb-5 flex items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            aria-pressed={filter === f.id}
            className={`h-10 shrink-0 rounded-full px-3.5 text-[14px] font-semibold transition sm:h-11 sm:px-4 sm:text-[15px] ${
              filter === f.id ? 'bg-krem text-malam' : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
            }`}
          >
            {f.label} ({games.filter(f.match).length})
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
    </section>
  );
};
