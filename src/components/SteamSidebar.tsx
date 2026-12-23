import React from 'react';
import { Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface SteamSidebarProps {
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
  onQuickFilter: (filter: 'all' | 'web' | 'gamehorror2' | 'paid' | 'discount') => void;
}

export const SteamSidebar: React.FC<SteamSidebarProps> = ({
  selectedGenre,
  onSelectGenre,
  onQuickFilter,
}) => {
  const { games, navigateWebArcade, openGameDetail } = useStore();

  const genres = ['Semua', 'Horor', 'Psikologis', 'Survival', 'Misteri', 'Simulasi', 'Aksi', 'Visual Novel'];

  return (
    <aside className="hidden w-[205px] shrink-0 space-y-6 pt-1 text-[13px] lg:block">
      {/* WarungIndie Signature Card (like Steam Gift Cards / Steam Deck sidebar promo) */}
      <div
        onClick={navigateWebArcade}
        className="cursor-pointer border border-[#f5a623]/30 bg-gradient-to-b from-[#25374a] to-[#16202d] p-3 transition hover:border-[#f5a623]"
      >
        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-wider text-[#f5a623] uppercase">
          <Zap className="h-3.5 w-3.5" />
          WARUNGINDIE ARCADE
        </div>
        <div className="mt-1 text-[13px] font-bold leading-snug text-white">
          Main Game Indie Langsung di Browser
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#8f98a0]">
          Tanpa download. 6 game horor @GameHorror2 aktif &amp; siap dimainkan sekarang.
        </p>
        <div className="mt-2 inline-block text-[11px] font-semibold text-[#66c0f4] hover:text-white">
          Buka Arcade →
        </div>
      </div>

      {/* Steam Sidebar Group 1: Koleksi */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          SEDANG DIKEMBANGKAN
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => {
                onSelectGenre('Semua');
                onQuickFilter('gamehorror2');
              }}
              className="text-left font-medium text-[#66c0f4] transition hover:text-white"
            >
              Sesi @GameHorror2 (6)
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
              ⚡ Bisa Main di Tempat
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
                onQuickFilter('paid');
              }}
              className="text-left text-[#66c0f4] hover:text-white"
            >
              Edisi Beli &amp; Unduh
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
                  selectedGenre === g
                    ? 'font-bold text-white'
                    : 'text-[#66c0f4] hover:text-white'
                }`}
              >
                {g === 'Semua' ? 'Semua Genre' : g}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Steam Sidebar Group 4: Antologi Cepat */}
      <div>
        <h3 className="mb-1.5 text-[11px] font-bold tracking-[0.08em] text-[#536f86] uppercase">
          ANTOLOGI MALAM 02:00
        </h3>
        <ul className="space-y-1">
          {games
            .filter((g) => g.sessionSource === '@GameHorror2')
            .map((g) => (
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
