import React from 'react';
import { Clock, Dices, Monitor, Play, Smartphone, Trophy, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { QuickFilter } from './CatalogSection';

interface ContinuePlayingStripProps {
  onQuickFilter: (f: QuickFilter) => void;
}

export const ContinuePlayingStrip: React.FC<ContinuePlayingStripProps> = ({ onQuickFilter }) => {
  const {
    games,
    isMobileDevice,
    recentlyPlayed,
    launchWebGame,
    launchRandomWebGame,
    openGameDetail,
    getGameAchievementProgress,
    onlineNow,
  } = useStore();

  const mobileCount = games.filter((g) => g.deviceOptimization === 'mobile' && g.playUrl).length;
  const desktopCount = games.filter((g) => g.deviceOptimization === 'desktop' && g.playUrl).length;

  const formatMinutes = (sec: number) => {
    if (sec < 60) return `${sec} dtk`;
    return `${Math.floor(sec / 60)} mnt`;
  };

  return (
    <section className="space-y-3">
      {/* Smart Device Recommendation + Horror Roulette Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#f5a623] bg-gradient-to-r from-[#223447] via-[#1a2938] to-[#16202d] px-3.5 py-2.5 shadow">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] ${
              isMobileDevice ? 'bg-[#163326] text-[#7ee868]' : 'bg-[#2a475e] text-[#66c0f4]'
            }`}
          >
            {isMobileDevice ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-white">
              <span>
                {isMobileDevice
                  ? `Kamu membuka dari HP — ${mobileCount} game Mobile Optimized siap dimainkan penuh!`
                  : `Terdeteksi Desktop PC — ${desktopCount} game 3D Desktop + ${mobileCount} game Mobile siap main!`}
              </span>
              {onlineNow > 0 && (
                <span className="inline-flex items-center gap-1 rounded-[2px] bg-black/35 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#59bf40]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#59bf40]" />
                  {onlineNow} online
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#8f98a0]">
              Bingung mau main apa malam ini? Filter sesuai perangkatmu atau putar Horror Roulette.
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onQuickFilter(isMobileDevice ? 'mobile-opt' : 'desktop-opt')}
            className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[11px] font-semibold"
          >
            {isMobileDevice ? (
              <>
                <Smartphone className="h-3.5 w-3.5" />
                Pas buat HP Kamu ({mobileCount})
              </>
            ) : (
              <>
                <Monitor className="h-3.5 w-3.5" />
                Optimal PC ({desktopCount})
              </>
            )}
          </button>

          <button
            onClick={() => launchRandomWebGame(true)}
            className="wi-btn-instant inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[11px] font-extrabold shadow"
          >
            <Dices className="h-3.5 w-3.5" />
            Acak Game Malam Ini
          </button>
        </div>
      </div>

      {/* Continue Playing Shelf (Appears automatically once user has played at least 1 game) */}
      {recentlyPlayed.length > 0 && (
        <div className="bg-[#16202d]/90 p-3 shadow">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] text-white uppercase">
              <Zap className="h-3.5 w-3.5 text-[#f5a623]" />
              LANJUTKAN BERMAIN
            </h2>
            <span className="text-[11px] text-[#8f98a0]">
              1 klik langsung lanjut ke sesi terakhirmu
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyPlayed.map((entry) => {
              const g = games.find((x) => x.id === entry.gameId);
              if (!g) return null;
              const ach = getGameAchievementProgress(g.id);
              const pct = ach.total > 0 ? Math.round((ach.unlocked / ach.total) * 100) : 0;

              return (
                <div
                  key={g.id}
                  onClick={() => (g.playUrl ? launchWebGame(g.id) : openGameDetail(g.slug))}
                  className="group flex cursor-pointer items-center gap-2.5 bg-[#1b2838] p-2 transition hover:bg-[#24374a]"
                >
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-black">
                    <img
                      src={g.coverImage}
                      alt={g.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                      <Play className="h-5 w-5 fill-[#f5a623] text-[#f5a623]" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-semibold text-white group-hover:text-[#f5a623]">
                      {g.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] text-[#8f98a0]">
                      <span className="inline-flex items-center gap-0.5 text-[#66c0f4]">
                        <Clock className="h-2.5 w-2.5" />
                        {formatMinutes(entry.playtimeSeconds)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#f5a623]">
                        <Trophy className="h-2.5 w-2.5" />
                        {ach.unlocked}/{ach.total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 w-full bg-[#0f1922]">
                      <div className="h-full bg-[#66c0f4]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
