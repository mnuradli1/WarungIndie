import React from 'react';
import { Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';

export const BundleSpotlight: React.FC = () => {
  const { bundle, games, addToCart, isOwnedPaid, openGameDetail, launchWebGame } = useStore();

  const allOwned = bundle.gameIds.every((id) => isOwnedPaid(id));
  const offerGames = games.filter((g) => g.discountPercent && g.id !== 'kamar-07-ketindihan').slice(0, 2);
  const gh1Count = games.filter((g) => g.sessionSource === 'Games Horror').length;
  const gh2Count = games.filter((g) => g.sessionSource === '@GameHorror2').length;
  const gh3Count = games.filter((g) => g.sessionSource === 'GamesHorror3').length;
  const totalBundleGames = bundle.gameIds.length;
  const totalAchievements = games
    .filter((g) => bundle.gameIds.includes(g.id))
    .reduce((sum, g) => sum + g.achievements.length, 0);

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[14px] font-medium tracking-[0.06em] text-white uppercase">
          PENAWARAN KHUSUS &amp; PAKET ANTOLOGI
        </h2>
        <button
          onClick={() => launchWebGame('kamar-07-ketindihan')}
          className="rounded-[2px] border border-white/30 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-white transition hover:border-white hover:bg-white/10"
        >
          COBA ANTOLOGI DI WEB
        </button>
      </div>

      {/* Steam 3-Column Special Offers Shelf */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {/* Card 1: Antologi Malam 02:00 Bundle */}
        <div className="group flex flex-col bg-gradient-to-b from-[#1f4868] to-[#122638] shadow-[0_0_6px_rgba(0,0,0,0.5)]">
          <div
            onClick={() => openGameDetail('kamar-07-ketindihan')}
            className="relative aspect-[16/10] cursor-pointer overflow-hidden bg-black"
          >
            <img
              src={bundle.coverImage}
              alt={bundle.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute top-2 left-2 rounded-[2px] bg-[#171a21]/90 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#f5a623]">
              PAKET {totalBundleGames} GAME • HORROR COMPLETE
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between p-3.5">
            <div>
              <div className="text-[12px] font-semibold tracking-wide text-white uppercase">
                HORROR COMPLETE PACK ({totalBundleGames} GAME)
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#acdbf5]">
                {gh1Count} Game Games Horror + {gh2Count} Game @GameHorror2 + {gh3Count} Game GamesHorror3 + {totalAchievements} Pencapaian WarungIndie.
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-stretch bg-[#344654]">
                <span className="steam-discount-tag flex items-center px-2 py-1 text-[16px] font-bold">
                  -{bundle.discountPercent}%
                </span>
                <div className="flex flex-col justify-center px-2 py-0.5 text-right leading-none">
                  <span className="text-[10px] text-[#738895] line-through">
                    {formatIdr(bundle.originalPriceIdr)}
                  </span>
                  <span className="mt-0.5 text-[13px] font-semibold text-[#beee11]">
                    {formatIdr(bundle.priceIdr)}
                  </span>
                </div>
              </div>

              <button
                disabled={allOwned}
                onClick={() =>
                  addToCart({
                    id: bundle.id,
                    type: 'bundle',
                    title: bundle.title,
                    priceIdr: bundle.priceIdr,
                    originalPriceIdr: bundle.originalPriceIdr,
                    coverImage: bundle.coverImage,
                    subtitle: bundle.subtitle,
                  })
                }
                className="steam-btn-green rounded-[2px] px-3 py-1.5 text-[12px] font-semibold disabled:opacity-50"
              >
                {allOwned ? 'Dimiliki' : '+ Keranjang'}
              </button>
            </div>
          </div>
        </div>

        {/* Cards 2 & 3: Individual Steam Special Offer Cards */}
        {offerGames.map((g) => (
          <div
            key={g.id}
            onClick={() => openGameDetail(g.slug)}
            className="group flex cursor-pointer flex-col bg-gradient-to-b from-[#1e3e58] to-[#122638] shadow-[0_0_6px_rgba(0,0,0,0.5)]"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-black">
              <img
                src={g.coverImage}
                alt={g.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              {g.webPlayFree && (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-[2px] bg-[#f5a623] px-1.5 py-0.5 font-mono-tech text-[10px] font-extrabold text-[#171a21]">
                  <Zap className="h-2.5 w-2.5 fill-current" />
                  MAIN DI WEB
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-3.5">
              <div>
                <div className="truncate text-[13px] font-semibold text-white group-hover:text-[#66c0f4]">
                  {g.title}
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#acdbf5]">
                  {g.subtitle}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-stretch bg-[#344654]">
                  {g.discountPercent && (
                    <span className="steam-discount-tag flex items-center px-2 py-1 text-[16px] font-bold">
                      -{g.discountPercent}%
                    </span>
                  )}
                  <div className="flex flex-col justify-center px-2 py-0.5 text-right leading-none">
                    {g.originalPriceIdr && (
                      <span className="text-[10px] text-[#738895] line-through">
                        {formatIdr(g.originalPriceIdr)}
                      </span>
                    )}
                    <span className="mt-0.5 text-[13px] font-semibold text-[#beee11]">
                      {formatIdr(g.priceIdr)}
                    </span>
                  </div>
                </div>

                {g.playUrl ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      launchWebGame(g.id);
                    }}
                    className="wi-btn-instant rounded-[2px] px-2.5 py-1.5 text-[11px] font-extrabold"
                  >
                    ▶ Main Web
                  </button>
                ) : (
                  <span className="text-[11px] text-[#8f98a0]">{g.developer}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
