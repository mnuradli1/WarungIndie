import React from 'react';
import { Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/** Satu game unggulan: yang terbaru dan cocok dengan perangkat pengunjung. */
export const HeroSpotlight: React.FC = () => {
  const { games, isMobileDevice, openGameDetail, launchWebGame } = useStore();
  const device = isMobileDevice ? 'mobile' : 'desktop';
  const game = games.find((g) => g.featured && g.deviceOptimization === device) ?? games[0];
  if (!game) return null;

  return (
    <section
      aria-label="Game unggulan"
      className="grid overflow-hidden bg-[#0f1922] shadow-[0_0_10px_rgba(0,0,0,0.55)] md:grid-cols-[1.25fr_1fr]"
    >
      <button
        onClick={() => openGameDetail(game.slug)}
        aria-label={`Lihat detail ${game.title}`}
        className="block aspect-video overflow-hidden bg-black md:aspect-auto md:h-[270px]"
      >
        <img src={game.coverImage} alt="" className="h-full w-full object-cover" />
      </button>
      <div className="flex flex-col justify-center p-4 md:p-6">
        <h1 className="text-[24px] leading-tight font-semibold text-white md:text-[28px]">{game.title}</h1>
        <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-[#c7d5e0]">
          {game.shortDescription}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => launchWebGame(game.id)}
            className="wi-btn-instant inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[2px] px-6 text-[15px] font-bold md:flex-none"
          >
            <Play className="h-4 w-4 fill-current" />
            Main sekarang
          </button>
          <button
            onClick={() => openGameDetail(game.slug)}
            className="steam-btn-blue h-11 rounded-[2px] px-5 text-[14px] font-semibold"
          >
            Detail
          </button>
        </div>
      </div>
    </section>
  );
};
