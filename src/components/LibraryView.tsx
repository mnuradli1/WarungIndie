import React, { useMemo, useState } from 'react';
import {
  Clock,
  Download,
  ExternalLink,
  Heart,
  Play,
  Search,
  ShoppingCart,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';

export const LibraryView: React.FC = () => {
  const {
    games,
    library,
    wishlist,
    launchWebGame,
    openGameDetail,
    toggleWishlist,
    addToCart,
    showToast,
    unlockedAchievements,
    getGameAchievementProgress,
  } = useStore();

  const [tab, setTab] = useState<'pustaka' | 'wishlist'>('pustaka');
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
        <div className="flex items-center gap-4 text-[13px] font-semibold uppercase">
          <button
            onClick={() => setTab('pustaka')}
            className={`pb-0.5 transition ${
              tab === 'pustaka'
                ? 'border-b-2 border-[#1a9fff] text-white'
                : 'text-[#8f98a0] hover:text-white'
            }`}
          >
            BERANDA PUSTAKA ({libraryGames.length})
          </button>
          <button
            onClick={() => setTab('wishlist')}
            className={`pb-0.5 transition ${
              tab === 'wishlist'
                ? 'border-b-2 border-[#1a9fff] text-white'
                : 'text-[#8f98a0] hover:text-white'
            }`}
          >
            WISHLIST ({wishlistGames.length})
          </button>
        </div>

        <span className="font-mono-tech text-[11px] text-[#f5a623]">
          ⚡ SEMUA GAME WEB SIAP JALAN INSTAN TANPA INSTALL
        </span>
      </div>

      {tab === 'pustaka' ? (
        /* === AUTHENTIC STEAM DESKTOP CLIENT LIBRARY SPLIT === */
        <div className="grid min-h-[580px] grid-cols-1 border border-black/40 bg-[#1e2329] shadow-2xl lg:grid-cols-12">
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
                  className="w-full bg-transparent text-[12px] text-white placeholder-[#677989] focus:outline-none"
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
                    onClick={() => setSelectedId(g.id)}
                    className={`flex w-full items-center gap-2.5 px-2 py-1.5 text-left text-[13px] transition ${
                      isSelected
                        ? 'bg-[#323b49] font-semibold text-white'
                        : 'text-[#aeb5be] hover:bg-[#252c36] hover:text-white'
                    }`}
                  >
                    <img
                      src={g.coverImage}
                      alt=""
                      className="h-5 w-5 shrink-0 rounded-[2px] object-cover"
                    />
                    <span className="truncate">{g.title}</span>
                    {g.playUrl && (
                      <Zap className="ml-auto h-3 w-3 shrink-0 text-[#f5a623]" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Steam Client Hero & Action Stage */}
          <div className="flex flex-col bg-[#1e2329] lg:col-span-9">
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
                    {activeGame.playUrl ? (
                      <button
                        onClick={() => launchWebGame(activeGame.id)}
                        className="steam-btn-play inline-flex items-center gap-2 rounded-[2px] px-7 py-2.5 text-[15px] font-bold tracking-wide uppercase shadow-lg"
                      >
                        <Play className="h-5 w-5 fill-current" />
                        MAIN
                      </button>
                    ) : activeGame.externalPlayUrl ? (
                      <a
                        href={activeGame.externalPlayUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="steam-btn-play inline-flex items-center gap-2 rounded-[2px] px-6 py-2.5 text-[14px] font-bold tracking-wide uppercase shadow-lg"
                      >
                        <ExternalLink className="h-4 w-4" />
                        MAIN DI SITUS DEV
                      </a>
                    ) : (
                      <button
                        onClick={() =>
                          showToast(`Memulai unduhan installer "${activeGame.title}"...`)
                        }
                        className="steam-btn-blue inline-flex items-center gap-2 rounded-[2px] px-6 py-2.5 text-[14px] font-bold uppercase"
                      >
                        <Download className="h-4 w-4" />
                        UNDUH
                      </button>
                    )}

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

                      <div>
                        <div className="font-semibold tracking-wider text-[#8f98a0] uppercase">
                          EDISI
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[12px] text-[#f5a623]">
                          {activeEntry.ownedEdition === 'supporter-paid'
                            ? 'SUPPORTER / FULL'
                            : 'WEB INSTAN'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeEntry.ownedEdition === 'supporter-paid' && activeGame.playUrl && (
                      <button
                        onClick={() =>
                          showToast(`Mengunduh Offline PWA Pack "${activeGame.title}"...`)
                        }
                        className="rounded-[2px] bg-[#2e3642] px-3 py-1.5 text-[12px] text-[#c7d5e0] hover:bg-[#3b4554] hover:text-white"
                      >
                        Offline Pack
                      </button>
                    )}
                    <button
                      onClick={() => openGameDetail(activeGame.slug)}
                      className="inline-flex items-center gap-1 rounded-[2px] bg-[#2e3642] px-3 py-1.5 text-[12px] text-[#c7d5e0] hover:bg-[#3b4554] hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Halaman Toko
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
                  <img src={g.coverImage} alt={g.title} className="h-20 w-40 shrink-0 object-cover" />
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
                  <div className="flex items-stretch bg-black/40">
                    {g.discountPercent && (
                      <span className="steam-discount-tag flex items-center px-2 text-[14px] font-bold">
                        -{g.discountPercent}%
                      </span>
                    )}
                    <div className="flex flex-col justify-center px-3 py-1 text-right leading-none">
                      {g.originalPriceIdr && (
                        <span className="text-[10px] text-[#738895] line-through">
                          {formatIdr(g.originalPriceIdr)}
                        </span>
                      )}
                      <span className="mt-0.5 text-[13px] font-bold text-[#beee11]">
                        {formatIdr(g.priceIdr)}
                      </span>
                    </div>
                  </div>

                  {g.playUrl && (
                    <button
                      onClick={() => launchWebGame(g.id)}
                      className="wi-btn-instant rounded-[2px] px-3 py-2 text-[12px] font-extrabold"
                    >
                      Main Web
                    </button>
                  )}

                  <button
                    onClick={() =>
                      addToCart({
                        id: g.id,
                        type: 'game',
                        title: g.title,
                        priceIdr: g.priceIdr,
                        originalPriceIdr: g.originalPriceIdr,
                        coverImage: g.coverImage,
                        subtitle: g.subtitle,
                      })
                    }
                    className="steam-btn-green inline-flex items-center gap-1 rounded-[2px] px-3 py-2 text-[12px] font-semibold"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />+ Keranjang
                  </button>

                  <button
                    onClick={() => toggleWishlist(g.id)}
                    aria-label="Hapus dari Wishlist"
                    className="bg-black/30 p-2 text-[#8f98a0] hover:text-white"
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
