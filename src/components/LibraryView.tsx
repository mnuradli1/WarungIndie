import React, { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Heart,
  Play,
  Search,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { thumb } from '../lib/thumb';

export const LibraryView: React.FC = () => {
  const {
    games,
    library,
    wishlist,
    launchWebGame,
    openGameDetail,
    toggleWishlist,
    libraryTab: tab,
    navigateLibrary,
    navigateWishlist,
    unlockedAchievements,
    getGameAchievementProgress,
  } = useStore();

  const [filterText, setFilterText] = useState('');

  const libraryGames = useMemo(() => {
    return games.filter((g) => Boolean(library[g.id]));
  }, [games, library]);

  const filteredLib = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return libraryGames;
    return libraryGames.filter((g) => g.title.toLowerCase().includes(q));
  }, [libraryGames, filterText]);

  const [selectedId, setSelectedId] = useState<string>(libraryGames[0]?.id ?? '');
  const activeGame = libraryGames.find((g) => g.id === selectedId) ?? libraryGames[0] ?? null;
  // Di layar kecil panel kanan tidak muat, jadi game dibuka di halamannya sendiri.
  const selectGame = (id: string, slug: string) => {
    if (window.matchMedia('(min-width: 1024px)').matches) setSelectedId(id);
    else openGameDetail(slug);
  };
  const activeEntry = activeGame ? library[activeGame.id] : null;

  const wishlistGames = games.filter((g) => wishlist.includes(g.id));

  const formatPlaytime = (seconds: number) => {
    if (seconds < 60) return `${seconds} detik`;
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return `${mins} menit`;
    return `${(mins / 60).toFixed(1)} jam`;
  };

  return (
    <section className="space-y-3">
      {/* Top Client Sub-Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#171a21] px-4 py-2.5">
        <div className="flex items-center gap-4 text-[15px] font-semibold">
          <button
            onClick={navigateLibrary}
            className={`pb-0.5 transition ${
              tab === 'pustaka'
                ? 'border-b-2 border-[#1a9fff] text-white'
                : 'text-[#8f98a0] hover:text-white'
            }`}
          >
            Pustaka ({libraryGames.length})
          </button>
          <button
            onClick={navigateWishlist}
            className={`pb-0.5 transition ${
              tab === 'wishlist'
                ? 'border-b-2 border-[#1a9fff] text-white'
                : 'text-[#8f98a0] hover:text-white'
            }`}
          >
            Wishlist ({wishlistGames.length})
          </button>
        </div>

      </div>

      {tab === 'pustaka' ? (
        /* === AUTHENTIC STEAM DESKTOP CLIENT LIBRARY SPLIT === */
        <div className="grid grid-cols-1 lg:min-h-[580px] border border-black/40 bg-[#1e2329] shadow-2xl lg:grid-cols-12">
          {/* Left Narrow Game List Sidebar (Steam Client Style) */}
          <aside className="flex flex-col border-b border-black/40 bg-[#171d25] lg:col-span-3 lg:border-r lg:border-b-0">
            <div className="border-b border-white/5 p-2.5">
              <div className="relative flex items-center bg-[#232931] px-2 py-1.5">
                <Search className="mr-2 h-3.5 w-3.5 text-[#8f98a0]" />
                <input
                  type="search"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Cari nama game..."
                  className="h-8 w-full bg-transparent text-[16px] text-white placeholder-[#8f98a0] focus:outline-none lg:text-[13px]"
                />
              </div>
            </div>

            <div className="px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#66c0f4] uppercase">
              SEMUA ({filteredLib.length})
            </div>

            <div className="flex-1 space-y-0.5 overflow-y-auto px-1 pb-2 lg:max-h-[500px]">
              {filteredLib.map((g) => {
                const isSelected = activeGame?.id === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => selectGame(g.id, g.slug)}
                    className={`flex w-full items-center gap-3 px-2 py-2 text-left text-[15px] transition lg:gap-2.5 lg:py-1.5 lg:text-[13px] ${
                      isSelected
                        ? 'text-[#c7d5e0] lg:bg-[#323b49] lg:font-semibold lg:text-white'
                        : 'text-[#c7d5e0] hover:bg-[#252c36] hover:text-white'
                    }`}
                  >
                    <img
                      src={thumb(g.coverImage)}
                      alt=""
                      className="h-10 w-16 shrink-0 rounded-[2px] object-cover lg:h-5 lg:w-5"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{g.title}</span>
                      <span className="block text-[12px] text-[#aeb5be] lg:hidden">
                        {library[g.id].playtimeSeconds > 0
                          ? `Dimainkan ${formatPlaytime(library[g.id].playtimeSeconds)}`
                          : 'Belum dimainkan'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Steam Client Hero & Action Stage */}
          <div className="hidden flex-col bg-[#1e2329] lg:col-span-9 lg:flex">
            {activeGame && activeEntry ? (
              <>
                {/* Full-Bleed Hero Header */}
                <div className="relative h-64 overflow-hidden bg-black sm:h-72">
                  <img
                    src={activeGame.coverImage}
                    alt={activeGame.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e2329] via-[#1e2329]/30 to-transparent" />
                  <div className="absolute right-6 bottom-5 left-6">
                    {activeGame.sessionSource && (
                      <span className="rounded-[2px] bg-[#171a21]/85 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#f5a623]">
                        {activeGame.sessionSource}
                      </span>
                    )}
                    <h1 className="mt-1.5 text-[30px] font-bold tracking-tight text-white drop-shadow">
                      {activeGame.title}
                    </h1>
                  </div>
                </div>

                {/* Iconic Steam Client Green PLAY Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 bg-[#232932]/90 px-6 py-4">
                  <div className="flex flex-wrap items-center gap-5">
                    <button
                      onClick={() => launchWebGame(activeGame.id)}
                      className="steam-btn-play inline-flex items-center gap-2 rounded-[2px] px-7 py-2.5 text-[15px] font-bold shadow-lg"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      Main
                    </button>

                    <div className="flex items-center gap-6 text-[11px]">
                      <div>
                        <div className="font-semibold tracking-wider text-[#8f98a0] uppercase">
                          WAKTU MAIN
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[13px] text-[#c7d5e0]">
                          <Clock className="h-3.5 w-3.5 text-[#8f98a0]" />
                          {formatPlaytime(activeEntry.playtimeSeconds)}
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold tracking-wider text-[#8f98a0] uppercase">
                          PENCAPAIAN
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[13px] text-[#c7d5e0]">
                          <Trophy className="h-3.5 w-3.5 text-[#66c0f4]" />
                          {getGameAchievementProgress(activeGame.id).unlocked} /{' '}
                          {getGameAchievementProgress(activeGame.id).total}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openGameDetail(activeGame.slug)}
                      className="inline-flex items-center gap-1 rounded-[2px] bg-[#2e3642] px-3 py-1.5 text-[12px] text-[#c7d5e0] hover:bg-[#3b4554] hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Halaman game
                    </button>
                  </div>
                </div>

                {/* Steam Client Lower Cards (Activity + Achievements) */}
                <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12">
                  <div className="space-y-3 md:col-span-7">
                    <div className="bg-[#171d25] p-4">
                      <div className="text-[11px] font-bold tracking-wider text-[#8f98a0] uppercase">
                        RINGKASAN &amp; KONTROL
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#c7d5e0]">
                        {activeGame.shortDescription}
                      </p>
                      <div className="mt-3 border-t border-white/5 pt-2.5 text-[12px] text-[#8f98a0]">
                        <strong className="text-[#c7d5e0]">Kontrol:</strong>{' '}
                        {activeGame.specs.controls}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5">
                    <div className="bg-[#171d25] p-4">
                      <div className="text-[11px] font-bold tracking-wider text-[#8f98a0] uppercase">
                        PENCAPAIAN ({getGameAchievementProgress(activeGame.id).unlocked}/
                        {getGameAchievementProgress(activeGame.id).total})
                      </div>
                      <div className="mt-3 space-y-2">
                        {activeGame.achievements.map((ach) => {
                          const unlocked = Boolean(unlockedAchievements[ach.id]);
                          return (
                            <div
                              key={ach.id}
                              className={`flex items-center gap-2.5 p-2 text-[12px] ${
                                unlocked ? 'bg-[#253344]' : 'bg-[#12171e] opacity-65'
                              }`}
                            >
                              <span className="text-base">{unlocked ? ach.icon : '🔒'}</span>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-white">{ach.title}</div>
                                <div className="truncate text-[10px] text-[#8f98a0]">
                                  {ach.description}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-10 text-sm text-[#8f98a0]">
                Pilih game di daftar kiri.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* === STEAM WISHLIST LIST === */
        <div className="space-y-2.5">
          {wishlistGames.length === 0 ? (
            <div className="bg-[#16202d] p-12 text-center">
              <Heart className="mx-auto h-8 w-8 text-[#556772]" />
              <p className="mt-2 text-base font-semibold text-white">Wishlist kamu masih kosong</p>
              <p className="mt-1 text-[14px] text-[#aeb5be]">
                Buka halaman game, lalu tekan Wishlist untuk menyimpannya di sini.
              </p>
            </div>
          ) : (
            wishlistGames.map((g) => (
              <div
                key={g.id}
                className="flex flex-col justify-between gap-4 bg-[#202d3b]/90 p-3 shadow sm:flex-row sm:items-center"
              >
                <div
                  onClick={() => openGameDetail(g.slug)}
                  className="flex cursor-pointer items-center gap-4"
                >
                  <img src={thumb(g.coverImage)} alt={g.title} className="h-16 w-28 shrink-0 object-cover sm:h-20 sm:w-40" />
                  <div>
                    <h3 className="text-[17px] font-semibold text-white hover:text-[#66c0f4]">
                      {g.title}
                    </h3>
                    <div className="mt-1 text-[11px] text-[#8f98a0]">
                      Ulasan: <span className="text-[#66c0f4]">{g.reviewLabel}</span> •{' '}
                      {g.developer}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {g.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded-[2px] bg-black/30 px-1.5 py-0.5 text-[10px] text-[#8f98a0]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => launchWebGame(g.id)}
                    className="wi-btn-instant inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[2px] px-5 text-[14px] font-bold sm:flex-none"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Main
                  </button>

                  <button
                    onClick={() => toggleWishlist(g.id)}
                    aria-label="Hapus dari Wishlist"
                    className="flex h-10 w-10 items-center justify-center bg-black/30 text-[#c7d5e0] hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
};
