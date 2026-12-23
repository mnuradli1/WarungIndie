import React from 'react';
import { Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { QuickFilter } from './CatalogSection';

interface SteamSidebarProps {
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
  onQuickFilter: (filter: QuickFilter) => void;
}

export const SteamSidebar: React.FC<SteamSidebarProps> = ({
  selectedGenre,
  onSelectGenre,
  onQuickFilter,
}) => {
  const { games, navigateWebArcade, openGameDetail } = useStore();

  const genres = ['Semua', 'Horor', 'First-Person', 'Psikologis', 'Survival', 'Misteri', 'Simulasi', 'Aksi', 'Visual Novel'];
  const gh3d = games.filter((g) => g.sessionSource === 'Games Horror');
  const gh2 = games.filter((g) => g.sessionSource === '@GameHorror2');
  const gh3 = games.filter((g) => g.sessionSource === 'GamesHorror3');
  const webCount = games.filter((g) => Boolean(g.playUrl)).length;

  return (
    <aside className="hidden w-[205px] shrink-0 space-y-6 pt-1 text-[13px] lg:block">
      {/* WarungIndie Signature Card */}
      <div
        onClick={navigateWebArcade}
        className="cursor-pointer border border-[#f5a623]/30 bg-gradient-to-b from-[#25374a] to-[#16202d] p-3 transition hover:border-[#f5a623]"
      >
        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-wider text-[#f5a623] uppercase">
          <Zap className="h-3.5 w-3.5" />
          WARUNGINDIE ARCADE
        </div>
        <div className="mt-1 text-[13px] font-bold leading-snug text-white">
          {webCount} Game Horor Main Langsung di Browser
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#8f98a0]">
          {gh3d.length} game Games Horror + {gh2.length} game Antologi Malam 02:00 + {gh3.length} game GamesHorror3. Tanpa install!
        </p>
        <div className="mt-2 inline-block text-[11px] font-semibold text-[#66c0f4] hover:text-white">
          Buka Arcade →
        </div>
      </div>

      {/* Steam Sidebar Group 1: Optimalisasi Perangkat */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          OPTIMALISASI PERANGKAT
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('desktop-opt');
              }}
              className="text-left font-medium text-[#66c0f4] transition hover:text-white"
            >
              🖥️ Desktop Optimized ({games.filter((g) => g.deviceOptimization === 'desktop').length})
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('mobile-opt');
              }}
              className="text-left font-medium text-[#7ee868] transition hover:text-white"
            >
              📱 Mobile Optimized ({games.filter((g) => g.deviceOptimization === 'mobile').length})
            </button>
          </li>
        </ul>
      </div>

      {/* Steam Sidebar Group 2: Koleksi */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          KOLEKSI SENJU STUDIO
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('games-horror');
              }}
              className="text-left font-medium text-[#66c0f4] transition hover:text-white"
            >
              Games Horror 3D ({gh3d.length})
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('gamehorror2');
              }}
              className="text-left font-medium text-[#66c0f4] transition hover:text-white"
            >
              Sesi @GameHorror2 ({gh2.length})
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('gameshorror3');
              }}
              className="text-left font-medium text-[#66c0f4] transition hover:text-white"
            >
              Baru: GamesHorror3 ({gh3.length})
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('web');
              }}
              className="text-left font-medium text-[#f5a623] transition hover:text-white"
            >
              ⚡ Semua Game Web ({webCount})
            </button>
          </li>
        </ul>
      </div>

      {/* Steam Sidebar Group 2: Telusuri Kategori */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          TELUSURI KATEGORI
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('all');
              }}
              className="text-left text-[#66c0f4] hover:text-white"
            >
              Terlaris &amp; Unggulan
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('web');
              }}
              className="text-left text-[#66c0f4] hover:text-white"
            >
              Gratis Dimainkan (Web)
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('discount');
              }}
              className="text-left text-[#66c0f4] hover:text-white"
            >
              Penawaran &amp; Diskon
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('external-partner');
              }}
              className="text-left text-[#66c0f4] hover:text-white"
            >
              ↗ Partner / Situs Developer
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('paid');
              }}
              className="text-left text-[#66c0f4] hover:text-white"
            >
              Beli di WarungIndie
            </button>
          </li>
        </ul>
      </div>

      {/* Steam Sidebar Group 3: Telusuri Genre */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          TELUSURI GENRE
        </h3>
        <ul className="space-y-1">
          {genres.map((g) => (
            <li key={g}>
              <button
                onClick={() => {
                  onSelectGenre(g);
                  onQuickFilter('all');
                }}
                className={`text-left transition ${
                  selectedGenre === g ? 'font-bold text-white' : 'text-[#66c0f4] hover:text-white'
                }`}
              >
                {g === 'Semua' ? 'Semua Genre' : g}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Steam Sidebar Group: GamesHorror3 Quick Links */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          GAMESHORROR3 (BARU)
        </h3>
        <ul className="space-y-1">
          {gh3.map((g) => (
            <li key={g.id}>
              <button
                onClick={() => openGameDetail(g.slug)}
                className="block w-full truncate text-left text-[12px] text-[#7a8b9d] transition hover:text-[#66c0f4]"
              >
                {g.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Steam Sidebar Group 4: Games Horror 3D Quick Links */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          GAMES HORROR 3D
        </h3>
        <ul className="space-y-1">
          {gh3d.map((g) => (
            <li key={g.id}>
              <button
                onClick={() => openGameDetail(g.slug)}
                className="block w-full truncate text-left text-[12px] text-[#7a8b9d] transition hover:text-[#66c0f4]"
              >
                {g.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Steam Sidebar Group 5: Antologi Malam 02:00 */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          ANTOLOGI MALAM 02:00
        </h3>
        <ul className="space-y-1">
          {gh2.map((g) => (
            <li key={g.id}>
              <button
                onClick={() => openGameDetail(g.slug)}
                className="block w-full truncate text-left text-[12px] text-[#7a8b9d] transition hover:text-[#66c0f4]"
              >
                {g.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};
