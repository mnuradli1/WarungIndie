import React from 'react';
import { ExternalLink, Globe, Monitor, Smartphone, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';
import type { Game } from '../types/game';

interface GameCardProps {
  game: Game;
}

export const GameCard: React.FC<GameCardProps> = ({ game }) => {
  const { openGameDetail, launchWebGame, trackExternalPlay, getGameAchievementProgress } = useStore();
  const achProg = getGameAchievementProgress(game.id);

  return (
    <article
      onClick={() => openGameDetail(game.slug)}
      className="group flex cursor-pointer flex-col bg-[#16202d] shadow-[0_0_5px_rgba(0,0,0,0.45)] transition hover:bg-[#1e2d3f]"
    >
      <div className="relative aspect-[460/215] overflow-hidden bg-black">
        <img
          src={game.coverImage}
          alt={game.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span
          className={`absolute top-2 left-2 inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase shadow ${
            game.deviceOptimization === 'desktop'
              ? 'bg-[#171a21]/90 text-[#66c0f4]'
              : 'bg-[#132920]/90 text-[#7ee868]'
          }`}
        >
          {game.deviceOptimization === 'desktop' ? (
            <>
              <Monitor className="h-2.5 w-2.5" />
              Desktop Opt
            </>
          ) : (
            <>
              <Smartphone className="h-2.5 w-2.5" />
              Mobile Opt
            </>
          )}
        </span>
        {game.webPlayFree ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              launchWebGame(game.id);
            }}
            className="wi-btn-instant absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[10px] font-extrabold shadow"
          >
            <Zap className="h-2.5 w-2.5 fill-current" />
            MAIN WEB
          </button>
        ) : game.externalPlayUrl ? (
          <a
            href={game.externalPlayUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              trackExternalPlay(game.id);
            }}
            className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-[2px] bg-[#1b2838]/95 px-2 py-0.5 text-[10px] font-bold text-[#66c0f4] ring-1 ring-[#66c0f4]/50 shadow transition hover:bg-[#66c0f4] hover:text-[#171a21]"
          >
            <ExternalLink className="h-2.5 w-2.5" />
            SITUS DEV
          </a>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-[13px] font-semibold text-[#c7d5e0] group-hover:text-white">
              {game.title}
            </h3>
            <div className="flex shrink-0 items-center gap-1 text-[#677989]">
              {game.playUrl && <Globe className="h-3 w-3 text-[#f5a623]" />}
              <Monitor className="h-3 w-3" />
            </div>
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px] text-[#677989]">
            <span className="truncate">{game.tags.slice(0, 2).join(', ')}</span>
            {achProg.total > 0 && (
              <span className="font-mono-tech text-[10px] text-[#8f98a0]">
                🏆 {achProg.unlocked}/{achProg.total}
              </span>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          {game.webPlayFree ? (
            <span className="rounded-[2px] bg-[#2a475e] px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#66c0f4]">
              MAIN DI TEMPAT
            </span>
          ) : game.externalPlayUrl ? (
            <span className="truncate rounded-[2px] bg-[#1e3448] px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#66c0f4]">
              ↗ {game.externalSiteLabel ?? 'Situs Dev'}
            </span>
          ) : (
            <span className="text-[10px] text-[#8f98a0]">Beli &amp; Unduh</span>
          )}

          <div className="flex items-stretch bg-[#344654]/80 text-[11px]">
            {game.discountPercent && (
              <span className="steam-discount-tag flex items-center px-1.5 py-0.5 font-bold">
                -{game.discountPercent}%
              </span>
            )}
            <div className="flex items-center gap-1.5 px-1.5 py-0.5">
              {game.originalPriceIdr && (
                <span className="text-[10px] text-[#738895] line-through">
                  {formatIdr(game.originalPriceIdr)}
                </span>
              )}
              <span className="font-bold text-[#beee11]">{formatIdr(game.priceIdr)}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
