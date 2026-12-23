import React from 'react';
import { Monitor, Play, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { suitsDevice, type Game } from '../types/game';
import { thumb } from '../lib/thumb';

export const GameCard: React.FC<{ game: Game }> = ({ game }) => {
  const { openGameDetail, launchWebGame } = useStore();
  const mobile = suitsDevice(game, 'mobile');
  const desktop = suitsDevice(game, 'desktop');

  return (
    <article className="flex flex-col bg-[#16202d] shadow-[0_0_6px_rgba(0,0,0,0.4)]">
      <button onClick={() => openGameDetail(game.slug)} className="group flex flex-1 flex-col text-left">
        <span className="relative block aspect-video w-full overflow-hidden bg-black">
          <img
            src={thumb(game.coverImage)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <span
            className={`absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-[2px] bg-[#171a21]/90 px-1.5 py-1 text-[11px] font-semibold ${
              mobile ? 'text-[#7ee868]' : 'text-[#66c0f4]'
            }`}
          >
            {desktop && <Monitor className="h-3 w-3" />}
            {mobile && <Smartphone className="h-3 w-3" />}
            {mobile && desktop ? 'PC & HP' : mobile ? 'HP' : 'PC'}
          </span>
        </span>
        <span className="block px-3 pt-2.5">
          <span className="line-clamp-2 text-[14px] leading-snug font-semibold text-white group-hover:text-[#66c0f4] md:text-[15px]">
            {game.title}
          </span>
          <span className="mt-1 hidden text-[13px] leading-snug text-[#aeb5be] sm:line-clamp-2">
            {game.shortDescription}
          </span>
        </span>
      </button>
      <div className="p-3">
        <button
          onClick={() => launchWebGame(game.id)}
          aria-label={`Main ${game.title}`}
          className="wi-btn-instant flex h-10 w-full items-center justify-center gap-1.5 rounded-[2px] text-[14px] font-bold"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Main
        </button>
      </div>
    </article>
  );
};
