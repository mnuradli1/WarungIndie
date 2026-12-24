import React from 'react';
import { Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FEATURED_GAME_ID } from '../data/games';
import { GameLink } from './GameLink';

/** Satu game unggulan. Ganti pilihannya lewat FEATURED_GAME_ID di src/data/games.ts. */
export const HeroSpotlight: React.FC = () => {
  const { games, launchWebGame } = useStore();
  const game = games.find((g) => g.id === FEATURED_GAME_ID) ?? games[0];
  if (!game) return null;

  return (
    <section
      aria-label="Game unggulan"
      className="relative overflow-hidden rounded-2xl bg-kayu md:flex md:min-h-[430px] md:items-end"
    >
      <img
        src={game.coverImage}
        alt=""
        fetchPriority="high"
        className="aspect-[16/10] w-full object-cover md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[78%]"
      />
      <div className="absolute inset-0 hidden bg-linear-to-r from-kayu from-25% via-kayu/75 via-45% to-transparent to-80% md:block" />
      <div className="absolute inset-x-0 top-0 aspect-[16/10] bg-linear-to-t from-kayu to-transparent to-45% md:hidden" />
      <div className="relative -mt-14 p-4 sm:p-5 md:mt-0 md:w-[56%] md:p-8 lg:w-[54%] lg:p-10">
        <p className="text-[14px] font-semibold text-lampu sm:text-[15px]">Menu andalan malam ini</p>
        <h1 className="mt-1 font-papan text-[38px] leading-none text-krem sm:text-[46px] md:text-[56px] lg:text-[68px]">
          {game.title}
        </h1>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-teks sm:text-[16px]">
          {game.shortDescription}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => launchWebGame(game.id)}
            className="btn-main inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold sm:px-7 sm:text-[16px] md:flex-none"
          >
            <Play className="h-4 w-4 fill-current" />
            Main sekarang
          </button>
          <GameLink
            slug={game.slug}
            className="btn-2 inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold"
          >
            Detail
          </GameLink>
        </div>
      </div>
    </section>
  );
};
