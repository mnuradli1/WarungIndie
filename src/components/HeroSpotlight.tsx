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
      <div className="relative -mt-14 p-5 md:mt-0 md:w-[54%] md:p-10">
        <p className="text-[15px] font-semibold text-lampu">Menu andalan malam ini</p>
        <h1 className="mt-1 font-papan text-[44px] leading-none text-krem md:text-[68px]">{game.title}</h1>
        <p className="mt-3 line-clamp-3 text-[16px] leading-relaxed text-teks">{game.shortDescription}</p>
        <div className="mt-5 flex items-center gap-2.5">
          <button
            onClick={() => launchWebGame(game.id)}
            className="btn-main inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-7 text-[16px] font-bold md:flex-none"
          >
            <Play className="h-4 w-4 fill-current" />
            Main sekarang
          </button>
          <GameLink
            slug={game.slug}
            className="btn-2 inline-flex h-12 items-center rounded-full px-6 text-[15px] font-semibold"
          >
            Detail
          </GameLink>
        </div>
      </div>
    </section>
  );
};
