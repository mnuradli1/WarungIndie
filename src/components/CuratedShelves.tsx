import React, { useState } from 'react';
import { Clock, Flame, Headphones, Play, Smartphone, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface ShelfDef {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  gameIds: string[];
}

const SHELVES: ShelfDef[] = [
  {
    id: 'gameshorror3',
    label: 'Baru: GamesHorror3',
    subtitle: 'Raptor di fasilitas bawah tanah, T-Rex di tengah badai, dan rumah yang masih ada penjaganya',
    icon: <Flame className="h-3.5 w-3.5 text-[#ff7b54]" />,
    gameIds: ['kandang-13', 'jangan-bergerak', 'kiriman'],
  },
  {
    id: 'phone-chat',
    label: 'Horor HP & Chat Tengah Malam',
    subtitle: 'Optimal di layar portrait HP — mencekam dimainkan sambil rebahan pakai earphone',
    icon: <Smartphone className="h-3.5 w-3.5 text-[#7ee868]" />,
    gameIds: [
      'masih-mengetik',
      'hp-hilang-kamar-07',
      'kamar-07-ketindihan',
      'ketindihan-0230',
    ],
  },
  {
    id: '3d-headphone',
    label: '3D First-Person Wajib Headphone',
    subtitle: 'Audio spasial 3D HRTF & atmosfer PC paling intens dari koleksi Games Horror',
    icon: <Headphones className="h-3.5 w-3.5 text-[#66c0f4]" />,
    gameIds: ['kampung-kosong', 'musim-giling', 'foto-arwah', 'sumur-tua'],
  },
  {
    id: 'quick-scares',
    label: 'Cepat Tamat (< 25 Menit)',
    subtitle: 'Cocok buat uji nyali singkat di sela istirahat tanpa komitmen berjam-jam',
    icon: <Clock className="h-3.5 w-3.5 text-[#f5a623]" />,
    gameIds: [
      'gang-buntu-0200',
      'meja-jelangkung-lilin',
      'siaran-996fm-malam',
      'kereta-terakhir-06',
    ],
  },
];

export const CuratedShelves: React.FC = () => {
  const { games, launchWebGame, openGameDetail, liveGameStats, trendingGameIds } = useStore();
  const [activeShelfId, setActiveShelfId] = useState<string>(SHELVES[0].id);

  const activeShelf = SHELVES.find((s) => s.id === activeShelfId) ?? SHELVES[0];
  const shelfGames = activeShelf.gameIds
    .map((id) => games.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <section className="bg-gradient-to-b from-[#1e3246]/70 to-[#16202d]/90 p-3.5 shadow-[0_0_8px_rgba(0,0,0,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <h2 className="text-[14px] font-medium tracking-[0.06em] text-white uppercase">
            KURASI MALAM WARUNGINDIE
          </h2>
          <p className="mt-0.5 text-[11px] text-[#8f98a0]">{activeShelf.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SHELVES.map((shelf) => {
            const active = shelf.id === activeShelf.id;
            return (
              <button
                key={shelf.id}
                onClick={() => setActiveShelfId(shelf.id)}
                className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#2a475e] text-white ring-1 ring-[#66c0f4]/40'
                    : 'bg-[#121a24] text-[#8f98a0] hover:text-white'
                }`}
              >
                {shelf.icon}
                <span>{shelf.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {shelfGames.map((g) => {
          const stat = liveGameStats[g.id];
          const isTrending = trendingGameIds.includes(g.id);

          return (
            <div
              key={g.id}
              onClick={() => openGameDetail(g.slug)}
              className="group flex cursor-pointer flex-col bg-[#121b26] transition hover:bg-[#1a2736]"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-black">
                <img
                  src={g.coverImage}
                  alt={g.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                />
                {isTrending && (
                  <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-[2px] bg-[#b33939]/95 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-white shadow">
                    <Flame className="h-2.5 w-2.5 fill-current" />
                    TRENDING
                  </span>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    launchWebGame(g.id);
                  }}
                  className="wi-btn-instant absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[10px] font-extrabold shadow"
                >
                  <Play className="h-2.5 w-2.5 fill-current" />
                  MAIN
                </button>
              </div>
              <div className="p-2.5">
                <div className="truncate text-[12px] font-semibold text-white group-hover:text-[#66c0f4]">
                  {g.title}
                </div>
                <div className="mt-1 flex items-center justify-between font-mono-tech text-[10px] text-[#8f98a0]">
                  <span>{g.estimatedDuration}</span>
                  <span className="inline-flex items-center gap-0.5 text-[#f5a623]">
                    <Zap className="h-2.5 w-2.5" />
                    {stat && stat.plays > 0 ? `${stat.plays}x main` : `Horor ${g.scareLevel}/5`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
