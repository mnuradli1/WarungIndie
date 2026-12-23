import React, { useMemo } from 'react';
import { Dices } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GameCard } from './GameCard';
import { suitsDevice } from '../types/game';

export type DeviceFilter = 'all' | 'mobile' | 'desktop';

interface CatalogSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  deviceFilter: DeviceFilter;
  onDeviceFilterChange: (f: DeviceFilter) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  searchQuery,
  onSearchChange,
  deviceFilter,
  onDeviceFilterChange,
}) => {
  const { games, isMobileDevice, launchRandomWebGame } = useStore();
  const query = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    const device = isMobileDevice ? 'mobile' : 'desktop';
    return games
      .filter((g) => deviceFilter === 'all' || suitsDevice(g, deviceFilter))
      .filter((g) =>
        [g.title, g.subtitle, g.shortDescription, ...g.genres, ...g.tags]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
      .sort(
        (a, b) => Number(suitsDevice(b, device)) - Number(suitsDevice(a, device))
      );
  }, [games, deviceFilter, query, isMobileDevice]);

  const count = (d: DeviceFilter) =>
    d === 'all' ? games.length : games.filter((g) => suitsDevice(g, d)).length;

  const filters: { id: DeviceFilter; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'mobile', label: 'Cocok di HP' },
    { id: 'desktop', label: 'Cocok di PC' },
  ];

  return (
    <section aria-label="Daftar game">
      <div className="mb-3 flex items-center gap-1 sm:gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => onDeviceFilterChange(f.id)}
            aria-pressed={deviceFilter === f.id}
            className={`h-10 whitespace-nowrap rounded-[2px] px-2 text-[13px] font-semibold transition min-[350px]:px-2.5 sm:px-3 md:px-4 md:text-[14px] ${
              deviceFilter === f.id
                ? 'bg-[#66c0f4] text-[#171a21]'
                : 'bg-[#16202d] text-[#c7d5e0] hover:bg-[#2a475e] hover:text-white'
            }`}
          >
            {f.label}
            <span className="hidden sm:inline"> ({count(f.id)})</span>
          </button>
        ))}
        <button
          onClick={() => launchRandomWebGame(true)}
          aria-label="Pilihkan game secara acak"
          title="Pilihkan game secara acak"
          className="ml-auto inline-flex h-10 min-w-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-[2px] px-1 sm:px-2 text-[13px] font-semibold text-[#f5a623] hover:text-white md:text-[14px]"
        >
          <Dices className="h-5 w-5 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Pilihkan game</span>
        </button>
      </div>

      {query && (
        <p aria-live="polite" className="mb-3 text-[14px] text-[#c7d5e0]">
          {filtered.length} game cocok dengan “{searchQuery.trim()}”
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="bg-[#16202d] p-8 text-center text-[14px] text-[#c7d5e0]">
          <p>Coba kata lain, atau lihat semua game.</p>
          <button
            onClick={() => {
              onSearchChange('');
              onDeviceFilterChange('all');
            }}
            className="steam-btn-blue mt-4 h-10 rounded-[2px] px-4 text-[14px] font-semibold"
          >
            Lihat semua game
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      )}
    </section>
  );
};
