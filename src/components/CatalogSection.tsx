import React, { useMemo } from 'react';
import { Dices } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GameCard } from './GameCard';
import { maxMinutes, suitsDevice, type Game } from '../types/game';

export type CatalogFilter = 'all' | 'mobile' | 'short' | 'easy';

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
  const query = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    const device = isMobileDevice ? 'mobile' : 'desktop';
    const match = FILTERS.find((f) => f.id === filter)!.match;
    return games
      .filter(match)
      .filter((g) =>
        [g.title, g.subtitle, g.shortDescription, ...g.genres, ...g.tags].join(' ').toLowerCase().includes(query)
      )
      .sort((a, b) => Number(suitsDevice(b, device)) - Number(suitsDevice(a, device)));
  }, [games, filter, query, isMobileDevice]);

  return (
    <section aria-label="Daftar game">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {query ? 'Hasil pencarian' : 'Mau main apa?'}
        </h2>
        <button
          onClick={() => launchRandomWebGame(true)}
          aria-label="Pilihkan game secara acak"
          className="inline-flex h-11 shrink-0 items-center gap-2 text-[15px] font-semibold text-lampu hover:text-krem"
        >
          <Dices className="h-5 w-5" />
          Pilihkan
        </button>
      </div>
      <div className="tanpa-gulir -mx-4 mt-2.5 mb-5 flex gap-2 overflow-x-auto px-4 py-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            aria-pressed={filter === f.id}
            className={`h-11 shrink-0 rounded-full px-4 text-[15px] font-semibold transition ${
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
