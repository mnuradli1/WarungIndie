import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Flame,
  Globe,
  Monitor,
  Play,
  Smartphone,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';
import { GameCard } from './GameCard';

export type QuickFilter =
  | 'all'
  | 'web'
  | 'external-partner'
  | 'desktop-opt'
  | 'mobile-opt'
  | 'games-horror'
  | 'gamehorror2'
  | 'gameshorror3'
  | 'paid'
  | 'discount';

interface CatalogSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  quickFilter: QuickFilter;
  onQuickFilterChange: (f: QuickFilter) => void;
  selectedGenre: string;
  onSelectGenre: (g: string) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  searchQuery,
  onSearchChange,
  quickFilter,
  onQuickFilterChange,
  selectedGenre,
  onSelectGenre,
}) => {
  const {
    games,
    openGameDetail,
    launchWebGame,
    trackExternalPlay,
    getGameAchievementProgress,
    selectedDeveloper,
    filterByDeveloper,
    liveGameStats,
    trendingGameIds,
  } = useStore();

  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
  const [scareFilter, setScareFilter] = useState<'all' | '5' | '4plus'>('all');

  const parseMinMinutes = (dur: string): number => {
    const m = dur.match(/(\d+)/);
    if (!m) return 20;
    const n = parseInt(m[1], 10);
    if (dur.toLowerCase().includes('jam')) return n * 60;
    return n;
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((g) => {
      if (quickFilter === 'web' && !g.webPlayFree) return false;
      if (quickFilter === 'external-partner' && !g.externalPlayUrl) return false;
      if (quickFilter === 'desktop-opt' && g.deviceOptimization !== 'desktop') return false;
      if (quickFilter === 'mobile-opt' && g.deviceOptimization !== 'mobile') return false;
      if (quickFilter === 'games-horror' && g.sessionSource !== 'Games Horror') return false;
      if (quickFilter === 'gamehorror2' && g.sessionSource !== '@GameHorror2') return false;
      if (quickFilter === 'gameshorror3' && g.sessionSource !== 'GamesHorror3') return false;
      if (quickFilter === 'paid' && g.playMode !== 'download-only' && !g.canBuyOnSite) return false;
      if (quickFilter === 'discount' && !g.discountPercent) return false;
      if (selectedGenre !== 'Semua' && !g.genres.includes(selectedGenre)) return false;
      if (selectedDeveloper && g.developer !== selectedDeveloper && g.publisher !== selectedDeveloper) {
        return false;
      }
      if (durationFilter !== 'all') {
        const mins = parseMinMinutes(g.estimatedDuration);
        if (durationFilter === 'short' && mins > 15) return false;
        if (durationFilter === 'medium' && (mins <= 15 || mins > 30)) return false;
        if (durationFilter === 'long' && mins <= 30) return false;
      }
      if (scareFilter === '5' && g.scareLevel < 5) return false;
      if (scareFilter === '4plus' && g.scareLevel < 4) return false;
      if (q) {
        const hay = [
          g.title,
          g.subtitle,
          g.shortDescription,
          g.developer,
          g.sessionSource ?? '',
          ...g.genres,
          ...g.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [games, quickFilter, selectedGenre, selectedDeveloper, durationFilter, scareFilter, searchQuery]);

  const [hoveredId, setHoveredId] = useState<string>(filtered[0]?.id ?? games[0].id);

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((g) => g.id === hoveredId)) {
      setHoveredId(filtered[0].id);
    }
  }, [filtered, hoveredId]);

  const previewGame = filtered.find((g) => g.id === hoveredId) ?? filtered[0] ?? null;

  const desktopCount = games.filter((g) => g.deviceOptimization === 'desktop').length;
  const mobileCount = games.filter((g) => g.deviceOptimization === 'mobile').length;

  const partnerCount = games.filter((g) => Boolean(g.externalPlayUrl)).length;

  const tabs: { id: QuickFilter; label: string }[] = [
    { id: 'all', label: 'Baru & Populer' },
    { id: 'desktop-opt', label: `🖥️ Desktop Optimized (${desktopCount})` },
    { id: 'mobile-opt', label: `📱 Mobile Optimized (${mobileCount})` },
    { id: 'web', label: `⚡ Main di Tempat (${games.filter((g) => g.webPlayFree).length})` },
    { id: 'external-partner', label: `↗ Situs Developer (${partnerCount})` },
    { id: 'paid', label: 'Beli di Sini' },
  ];

  return (
    <div className="space-y-8">
      {/* === 1. ICONIC STEAM TABBED GAME LIST + RIGHT HOVER PREVIEW PANEL === */}
      <section>
        {/* Steam Tab Bar */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex flex-wrap items-end">
            {tabs.map((tab) => {
              const active = quickFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onQuickFilterChange(tab.id)}
                  className={`px-3.5 py-2 text-[13px] transition ${
                    active
                      ? 'rounded-t-[3px] bg-[#2a475e] font-semibold text-white'
                      : 'text-[#4f94bc] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {(selectedGenre !== 'Semua' ||
            searchQuery ||
            selectedDeveloper ||
            durationFilter !== 'all' ||
            scareFilter !== 'all') && (
            <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] text-[#8f98a0]">
              {selectedDeveloper && (
                <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#2a475e] px-2 py-0.5 font-semibold text-white">
                  Studio: {selectedDeveloper}
                  <button onClick={() => filterByDeveloper(null)} className="hover:text-[#f5a623]">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  onSelectGenre('Semua');
                  onSearchChange('');
                  onQuickFilterChange('all');
                  filterByDeveloper(null);
                  setDurationFilter('all');
                  setScareFilter('all');
                }}
                className="text-[#66c0f4] underline hover:text-white"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>

        {/* Duration & Scare Level Filter Micro-Bar + Partner Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#16202d]/95 px-3 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[#8f98a0]">
              <Clock className="h-3 w-3 text-[#66c0f4]" />
              Durasi:
            </span>
            {(
              [
                ['all', 'Semua'],
                ['short', '≤ 15 mnt'],
                ['medium', '16–30 mnt'],
                ['long', '30+ mnt'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                onClick={() => setDurationFilter(id)}
                className={`rounded-[2px] px-2 py-0.5 transition ${
                  durationFilter === id
                    ? 'bg-[#2a475e] font-semibold text-white'
                    : 'bg-black/25 text-[#8f98a0] hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}

            <span className="ml-1 inline-flex items-center gap-1 text-[#8f98a0]">
              <Flame className="h-3 w-3 text-[#f5a623]" />
              Seram:
            </span>
            {(
              [
                ['all', 'Semua'],
                ['4plus', '4+/5'],
                ['5', '5/5 Ekstrem'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                onClick={() => setScareFilter(id)}
                className={`rounded-[2px] px-2 py-0.5 transition ${
                  scareFilter === id
                    ? 'bg-[#f5a623] font-bold text-[#171a21]'
                    : 'bg-black/25 text-[#8f98a0] hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-2.5 text-[10px] text-[#8f98a0] xl:flex">
            <span title="Langsung jalan di browser WarungIndie tanpa install">
              <strong className="text-[#f5a623]">⚡ WEB</strong> = Main di Tempat
            </span>
            <span title="Membuka situs resmi developer partner">
              <strong className="text-[#66c0f4]">↗ DEV</strong> = Situs Developer
            </span>
          </div>
        </div>

        {/* Steam Split Panel: Left List (64%) + Right Pale-Steel Preview Card (36%) */}
        <div className="bg-gradient-to-b from-[#2a475e]/45 to-[#16202d]/60 p-2.5">
          {filtered.length === 0 ? (
            <div className="bg-[#16202d] p-10 text-center text-sm text-[#8f98a0]">
              Tidak ada game yang cocok dengan filter tersebut.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
              {/* Left Dense Steam Rows (7.5 -> 8 cols) */}
              <div className="space-y-1.5 lg:col-span-8">
                {filtered.map((game) => {
                  const isActive = previewGame?.id === game.id;
                  return (
                    <div
                      key={game.id}
                      onMouseEnter={() => setHoveredId(game.id)}
                      onClick={() => openGameDetail(game.slug)}
                      className={`group flex cursor-pointer items-center justify-between gap-2 transition ${
                        isActive
                          ? 'steam-tab-row-active'
                          : 'bg-black/25 text-[#c7d5e0] hover:bg-black/40'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        {/* Sharp 168x64 Steam Row Thumbnail */}
                        <div className="relative h-[66px] w-[140px] shrink-0 overflow-hidden bg-black sm:w-[172px]">
                          <img
                            src={game.coverImage}
                            alt={game.title}
                            className="h-full w-full object-cover"
                          />
                          {game.webPlayFree ? (
                            <span className="absolute bottom-1 left-1 rounded-[1px] bg-[#f5a623] px-1 py-0.5 font-mono-tech text-[8px] font-extrabold text-[#171a21]">
                              WEB
                            </span>
                          ) : game.externalPlayUrl ? (
                            <span className="absolute bottom-1 left-1 rounded-[1px] bg-[#171a21]/95 px-1 py-0.5 font-mono-tech text-[8px] font-bold text-[#66c0f4]">
                              ↗ DEV
                            </span>
                          ) : null}
                        </div>

                        {/* Title, Platform Icons, Tags */}
                        <div className="min-w-0 py-1.5 pr-1">
                          <div
                            className={`truncate text-[14px] font-semibold ${
                              isActive ? 'text-[#10161d]' : 'text-[#c7d5e0]'
                            }`}
                          >
                            {game.title}
                          </div>

                          <div
                            className={`mt-0.5 flex flex-wrap items-center gap-1.5 ${
                              isActive ? 'text-[#2b4254]' : 'text-[#677989]'
                            }`}
                          >
                            {game.deviceOptimization === 'desktop' ? (
                              <span
                                className={`inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase ${
                                  isActive
                                    ? 'bg-[#1b2838] text-[#66c0f4]'
                                    : 'bg-[#2a475e]/90 text-[#66c0f4]'
                                }`}
                              >
                                <Monitor className="h-2.5 w-2.5" />
                                Desktop Opt
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase ${
                                  isActive
                                    ? 'bg-[#1b2838] text-[#59bf40]'
                                    : 'bg-[#1c3d2e] text-[#7ee868]'
                                }`}
                              >
                                <Smartphone className="h-2.5 w-2.5" />
                                Mobile Opt
                              </span>
                            )}
                            {game.playUrl && (
                              <Globe
                                className={`h-3 w-3 ${isActive ? 'text-[#a35c00]' : 'text-[#f5a623]'}`}
                              />
                            )}
                            {game.sessionSource && (
                              <span
                                className={`font-mono-tech text-[10px] font-bold ${
                                  isActive ? 'text-[#203344]' : 'text-[#8f98a0]'
                                }`}
                              >
                                {game.sessionSource}
                              </span>
                            )}
                          </div>

                          <div
                            className={`mt-0.5 truncate text-[11px] ${
                              isActive ? 'text-[#344d61]' : 'text-[#556772]'
                            }`}
                          >
                            {game.tags.slice(0, 4).join(', ')}
                          </div>
                        </div>
                      </div>

                      {/* Right Steam Discount & Crossed-out Price Block */}
                      <div className="flex shrink-0 items-center gap-2 pr-3">
                        <div className="flex items-stretch">
                          {game.discountPercent && (
                            <span className="steam-discount-tag flex items-center px-1.5 py-1 text-[13px] font-bold">
                              -{game.discountPercent}%
                            </span>
                          )}
                          <div className="px-2 text-right leading-tight">
                            {game.originalPriceIdr && (
                              <div
                                className={`text-[10px] line-through ${
                                  isActive ? 'text-[#4c677b]' : 'text-[#738895]'
                                }`}
                              >
                                {formatIdr(game.originalPriceIdr)}
                              </div>
                            )}
                            <div
                              className={`text-[13px] font-bold ${
                                isActive ? 'text-[#10161d]' : 'text-[#beee11]'
                              }`}
                            >
                              {formatIdr(game.priceIdr)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Iconic Steam Hover Preview Panel (4 cols) */}
              {previewGame && (
                <div className="hidden flex-col justify-between bg-gradient-to-b from-[#a7cce2] to-[#8cb6cf] p-3.5 text-[#17222d] shadow-inner lg:col-span-4 lg:flex">
                  <div>
                    <h3 className="text-[19px] font-semibold leading-tight text-[#17222d]">
                      {previewGame.title}
                    </h3>

                    {/* Classic Steam Dark Review Box inside Pale Blue Panel */}
                    <div className="mt-2 rounded-[2px] bg-[#263645]/85 px-2.5 py-1.5 text-[11px] text-[#c7d5e0]">
                      <div>Ulasan Pengguna Keseluruhan:</div>
                      <div>
                        <strong className="text-[#66c0f4]">{previewGame.reviewLabel}</strong>{' '}
                        <span className="text-[#8f98a0]">({previewGame.reviewCount})</span>
                      </div>
                      <div className="mt-1 border-t border-white/10 pt-1 font-mono-tech text-[10px] text-[#f5a623]">
                        {previewGame.deviceOptimization === 'desktop'
                          ? '🖥️ DESKTOP OPTIMIZED'
                          : '📱 MOBILE OPTIMIZED'}{' '}
                        • {previewGame.deviceNote}
                      </div>
                    </div>

                    {/* Steam Dark Tag Chips */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {previewGame.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="rounded-[2px] bg-[#263645]/75 px-1.5 py-0.5 text-[10px] text-[#d6e4f0]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Authentic Steam Dual Screenshot Preview Stack */}
                    <div className="mt-3 space-y-2">
                      <img
                        src={previewGame.coverImage}
                        alt={previewGame.title}
                        className="aspect-video w-full object-cover shadow"
                      />
                      {previewGame.screenshots[1] && (
                        <img
                          src={previewGame.screenshots[1].src}
                          alt={previewGame.screenshots[1].caption}
                          className="aspect-video w-full object-cover shadow"
                        />
                      )}
                      <div className="rounded-[2px] bg-[#1b2838]/90 p-2.5 text-[11px] leading-relaxed text-[#c7d5e0]">
                        <div className="font-mono-tech text-[10px] font-bold text-[#f5a623]">
                          {previewGame.specs.engine}
                        </div>
                        <p className="mt-1 line-clamp-2">{previewGame.shortDescription}</p>
                        <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-1.5 font-mono-tech text-[10px] text-[#8f98a0]">
                          <span>
                            {trendingGameIds.includes(previewGame.id)
                              ? '🔥 Trending 7 Hari'
                              : `${previewGame.screenshots.length} Screenshot`}
                            {liveGameStats[previewGame.id]?.plays
                              ? ` • ${liveGameStats[previewGame.id].plays}x main`
                              : ''}
                          </span>
                          <span>
                            🏆 {getGameAchievementProgress(previewGame.id).unlocked}/
                            {getGameAchievementProgress(previewGame.id).total}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons (WarungIndie Instant Play OR External Developer Portal + Steam Store Page) */}
                  <div className="mt-3 space-y-1.5">
                    {previewGame.playUrl ? (
                      <button
                        onClick={() => launchWebGame(previewGame.id)}
                        className="wi-btn-instant flex w-full items-center justify-center gap-1.5 rounded-[2px] py-2 text-[12px] font-extrabold shadow"
                      >
                        <Zap className="h-3.5 w-3.5 fill-current" />
                        MAIN DI TEMPAT SEKARANG
                      </button>
                    ) : previewGame.externalPlayUrl ? (
                      <a
                        href={previewGame.externalPlayUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackExternalPlay(previewGame.id)}
                        className="steam-btn-green flex w-full items-center justify-center gap-1.5 rounded-[2px] py-2 text-[12px] font-bold shadow"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        MAIN DI {previewGame.externalSiteLabel ?? 'SITUS DEVELOPER'}
                      </a>
                    ) : null}
                    <button
                      onClick={() => openGameDetail(previewGame.slug)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#1b2838] py-1.5 text-[12px] font-semibold text-[#66c0f4] transition hover:bg-[#233447] hover:text-white"
                    >
                      <Play className="h-3 w-3" />
                      Buka Halaman Toko {previewGame.canBuyOnSite ? '& Opsi Beli' : ''}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* === 2. COMPACT STEAM CAPSULE GRID === */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[14px] font-medium tracking-[0.06em] text-white uppercase">
            DIREKTORI VISUAL ({filtered.length} GAME)
          </h2>
          <span className="text-[11px] text-[#8f98a0]">
            Klik kartu untuk detail atau klik tombol WEB untuk langsung main
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </section>
    </div>
  );
};
