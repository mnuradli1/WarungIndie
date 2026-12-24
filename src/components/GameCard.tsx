import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { maxMinutes, suitsDevice, type Game } from '../types/game';
import { thumb } from '../lib/thumb';
import { GameLink } from './GameLink';

export const GameCard: React.FC<{ game: Game }> = ({ game }) => {
  const { launchWebGame } = useStore();
  const [peek, setPeek] = useState(false);
  const mobile = suitsDevice(game, 'mobile');
  const desktop = suitsDevice(game, 'desktop');
  const minutes = maxMinutes(game);
  const second = game.screenshots[1]?.src;

  return (
    <article
      className="group relative flex flex-col"
      // Kursor di atas kartu mengintip isi gamenya; di layar sentuh tidak dimuat.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(true)}
    >
      <GameLink slug={game.slug} className="flex flex-1 flex-col">
        <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-kayu">
          <img src={thumb(game.coverImage)} alt="" loading="lazy" className="h-full w-full object-cover" />
          {peek && second && (
            <img
              src={second}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </span>
        <span className="block pt-2.5 pr-11 sm:pr-13">
          <span className="line-clamp-2 text-[15px] leading-snug font-bold text-krem group-hover:text-lampu sm:text-[16px] md:text-[17px]">
            {game.title}
          </span>
          <span className="mt-0.5 block text-[13px] text-redup md:text-[14px]">
            {mobile && desktop ? 'PC dan HP' : mobile ? 'HP' : 'PC'}
            {minutes ? <span className="hidden min-[430px]:inline">{`, sampai ${minutes} menit`}</span> : null}
          </span>
        </span>
        <span className="mt-1.5 hidden text-[14px] leading-snug text-teks sm:line-clamp-2">
          {game.shortDescription}
        </span>
      </GameLink>
      {/* Tombol menempel di sudut kanan bawah gambar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-video">
        <button
          onClick={() => launchWebGame(game.id)}
          aria-label={`Main ${game.title}`}
          title={`Main ${game.title}`}
          className="btn-main pointer-events-auto absolute right-2 -bottom-5 flex h-10 w-10 items-center justify-center rounded-full ring-4 ring-malam sm:right-2.5 sm:-bottom-6 sm:h-12 sm:w-12"
        >
          <Play className="ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
        </button>
      </div>
    </article>
  );
};
