import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Gamepad2,
  Monitor,
  Play,
  Search,
  ShoppingCart,
  Smartphone,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onQuickFilter?: (filter: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  onQuickFilter,
}) => {
  const {
    activePage,
    navigateStore,
    navigateWebArcade,
    navigateLibrary,
    navigateAnalytics,
    cart,
    wishlist,
    walletBalance,
    setCartOpen,
    setSubmitModalOpen,
    library,
    games,
    openGameDetail,
    launchWebGame,
  } = useStore();

  const libraryCount = Object.keys(library).length;
  const webGameCount = games.filter((g) => Boolean(g.playUrl)).length;
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Press '/' anywhere outside input/textarea to focus search immediately
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      searchInputRef.current?.focus();
      setSearchFocused(true);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const instantMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return games
      .filter((g) =>
        [g.title, g.subtitle, g.developer, g.sessionSource ?? '', ...g.genres, ...g.tags]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [games, searchQuery]);

  return (
    <div className="w-full">
      {/* === 1. AUTHENTIC STEAM GLOBAL HEADER (#171a21) === */}
      <header className="w-full bg-[#171a21] shadow-[0_0_7px_0_rgba(0,0,0,0.75)]">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          {/* Left: Logo + Main Steam Global Links */}
          <div className="flex items-center gap-7">
            <button
              onClick={navigateStore}
              className="group flex items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#2a475e] ring-1 ring-[#66c0f4]/30 transition group-hover:bg-[#385e7c]">
                <Gamepad2 className="h-5 w-5 text-[#c7d5e0] group-hover:text-white" />
              </div>
              <div className="leading-none">
                <div className="flex items-center gap-1.5 text-[18px] font-extrabold tracking-[0.12em] text-[#dcdedf] uppercase">
                  WARUNG<span className="text-[#f5a623]">INDIE</span>
                </div>
                <div className="mt-0.5 font-mono-tech text-[9px] tracking-[0.16em] text-[#8f98a0]">
                  WARUNGINDIE.COM
                </div>
              </div>
            </button>

            <nav className="hidden items-center gap-5 md:flex">
              <button
                onClick={navigateStore}
                className={`relative py-1 text-[14px] font-semibold tracking-wider uppercase transition ${
                  activePage === 'store' || activePage === 'detail'
                    ? 'text-[#1a9fff]'
                    : 'text-[#dcdedf] hover:text-white'
                }`}
              >
                TOKO
                {(activePage === 'store' || activePage === 'detail') && (
                  <span className="absolute right-0 -bottom-[3px] left-0 h-[3px] bg-[#1a9fff]" />
                )}
              </button>

              <button
                onClick={navigateLibrary}
                className={`relative py-1 text-[14px] font-semibold tracking-wider uppercase transition ${
                  activePage === 'library'
                    ? 'text-[#1a9fff]'
                    : 'text-[#dcdedf] hover:text-white'
                }`}
              >
                PUSTAKA
                <span className="ml-1.5 font-mono-tech text-[11px] text-[#8f98a0]">
                  ({libraryCount})
                </span>
                {activePage === 'library' && (
                  <span className="absolute right-0 -bottom-[3px] left-0 h-[3px] bg-[#1a9fff]" />
                )}
              </button>

              {/* WarungIndie Signature Tab: Instant Web Arcade */}
              <button
                onClick={navigateWebArcade}
                className={`relative inline-flex items-center gap-1.5 py-1 text-[14px] font-semibold tracking-wider uppercase transition ${
                  activePage === 'web-arcade'
                    ? 'text-[#f5a623]'
                    : 'text-[#dcdedf] hover:text-[#f5a623]'
                }`}
              >
                <Zap className="h-3.5 w-3.5 text-[#f5a623]" />
                MAIN DI TEMPAT
                <span className="rounded-[2px] bg-[#f5a623]/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#f5a623]">
                  {webGameCount} WEB
                </span>
                {activePage === 'web-arcade' && (
                  <span className="absolute right-0 -bottom-[3px] left-0 h-[3px] bg-[#f5a623]" />
                )}
              </button>

              <button
                onClick={navigateAnalytics}
                className={`relative inline-flex items-center gap-1 py-1 text-[14px] font-semibold tracking-wider uppercase transition ${
                  activePage === 'analytics'
                    ? 'text-[#1a9fff]'
                    : 'text-[#dcdedf] hover:text-white'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                ANALITIK
                {activePage === 'analytics' && (
                  <span className="absolute right-0 -bottom-[3px] left-0 h-[3px] bg-[#1a9fff]" />
                )}
              </button>

              <button
                onClick={() => setSubmitModalOpen(true)}
                className="py-1 text-[14px] font-semibold tracking-wider text-[#dcdedf] uppercase transition hover:text-white"
              >
                PUBLISH
              </button>
            </nav>
          </div>

          {/* Right: Steam Account Utility Bar (Install/Publish, Saldo, Wishlist, Cart) */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-2 text-[11px] text-[#b8b6b4]">
              <button
                onClick={() => setSubmitModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#5c7e10] px-2.5 py-1 font-medium text-[#e5e4dc] transition hover:bg-[#6c9018] hover:text-white"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Upload Game Indie
              </button>
              <span className="hidden text-[#3d4450] sm:inline">|</span>
              <span className="hidden sm:inline">
                Saldo:{' '}
                <strong className="font-mono-tech text-[#c7d5e0]">
                  {formatIdr(walletBalance)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px]">
              <button
                onClick={navigateLibrary}
                className="rounded-[2px] bg-[#2a475e]/80 px-3 py-1 font-semibold text-[#66c0f4] transition hover:bg-[#66c0f4] hover:text-[#171a21]"
              >
                Wishlist ({wishlist.length})
              </button>
              <button
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#5c7e10] px-3 py-1 font-semibold text-[#d2efa9] transition hover:bg-[#75b022] hover:text-white"
              >
                <ShoppingCart className="h-3 w-3" />
                Keranjang ({cart.length})
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="flex items-center gap-4 overflow-x-auto border-t border-white/5 px-4 py-2 text-xs font-semibold uppercase md:hidden">
          <button
            onClick={navigateStore}
            className={activePage === 'store' ? 'text-[#1a9fff]' : 'text-[#c7d5e0]'}
          >
            Toko
          </button>
          <button
            onClick={navigateWebArcade}
            className={activePage === 'web-arcade' ? 'text-[#f5a623]' : 'text-[#c7d5e0]'}
          >
            Main di Tempat ({webGameCount})
          </button>
          <button
            onClick={navigateLibrary}
            className={activePage === 'library' ? 'text-[#1a9fff]' : 'text-[#c7d5e0]'}
          >
            Pustaka ({libraryCount})
          </button>
          <button
            onClick={navigateAnalytics}
            className={activePage === 'analytics' ? 'text-[#1a9fff]' : 'text-[#c7d5e0]'}
          >
            Analitik
          </button>
        </div>
      </header>

      {/* === 2. AUTHENTIC STEAM BLUE STORE SUB-NAVIGATION BAR === */}
      {activePage !== 'library' && activePage !== 'analytics' && (
        <div className="mx-auto mt-5 max-w-[1140px] px-4">
          <div className="steam-subnav flex flex-wrap items-center justify-between gap-2 rounded-[2px] px-2 py-1">
            <div className="flex flex-wrap items-center text-[13px] font-semibold text-[#e5e5e5]">
              <button
                onClick={() => {
                  navigateStore();
                  onQuickFilter?.('all');
                }}
                className="px-3 py-1.5 text-shadow-xs transition hover:bg-white/10 hover:text-white"
              >
                Toko Kamu
              </button>
              <button
                onClick={() => {
                  navigateStore();
                  onQuickFilter?.('desktop-opt');
                }}
                className="px-3 py-1.5 transition hover:bg-white/10 hover:text-white"
              >
                🖥️ Desktop Optimized
              </button>
              <button
                onClick={() => {
                  navigateStore();
                  onQuickFilter?.('mobile-opt');
                }}
                className="px-3 py-1.5 transition hover:bg-white/10 hover:text-white"
              >
                📱 Mobile Optimized
              </button>
              <button
                onClick={navigateWebArcade}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[#ffd584] transition hover:bg-white/10 hover:text-white"
              >
                <Zap className="h-3.5 w-3.5 text-[#f5a623]" />
                Main Langsung di Web
              </button>
              <button
                onClick={() => {
                  navigateStore();
                  onQuickFilter?.('discount');
                }}
                className="hidden px-3 py-1.5 transition hover:bg-white/10 hover:text-white md:inline-block"
              >
                Promo Khusus
              </button>
            </div>

            {/* Recessed Steam Blue Search Box with Live Instant Dropdown */}
            <div ref={searchBoxRef} className="relative w-full sm:w-72">
              <div className="steam-search-input flex w-full items-center rounded-[3px]">
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setSearchFocused(true);
                    if (activePage !== 'store') navigateStore();
                  }}
                  placeholder="cari game... (tekan /)"
                  className="w-full bg-transparent px-2.5 py-1 text-[13px] text-white placeholder-[#0e1c25] placeholder:italic focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Cari"
                  onClick={() => searchInputRef.current?.focus()}
                  className="m-0.5 flex h-6 w-7 shrink-0 items-center justify-center rounded-[2px] bg-[#66c0f4] text-[#171a21] transition hover:bg-[#8cd0f7]"
                >
                  <Search className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>
              </div>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute top-full right-0 left-0 z-50 mt-1 border border-[#2a475e] bg-[#1b2838] shadow-[0_12px_30px_rgba(0,0,0,0.85)]">
                  {instantMatches.length === 0 ? (
                    <div className="px-3 py-3 text-[12px] text-[#8f98a0]">
                      Tidak ada game cocok dengan &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <>
                      {instantMatches.map((g) => (
                        <div
                          key={g.id}
                          onClick={() => {
                            setSearchFocused(false);
                            openGameDetail(g.slug);
                          }}
                          className="flex cursor-pointer items-center justify-between gap-2 border-b border-white/5 px-2.5 py-2 transition hover:bg-[#2a475e]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <img
                              src={g.coverImage}
                              alt={g.title}
                              className="h-9 w-16 shrink-0 object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-[12px] font-semibold text-white">
                                {g.title}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 font-mono-tech text-[9px]">
                                <span
                                  className={
                                    g.deviceOptimization === 'desktop'
                                      ? 'inline-flex items-center gap-0.5 text-[#66c0f4]'
                                      : 'inline-flex items-center gap-0.5 text-[#7ee868]'
                                  }
                                >
                                  {g.deviceOptimization === 'desktop' ? (
                                    <Monitor className="h-2.5 w-2.5" />
                                  ) : (
                                    <Smartphone className="h-2.5 w-2.5" />
                                  )}
                                  {g.deviceOptimization === 'desktop' ? 'PC' : 'HP'}
                                </span>
                                <span className="text-[#beee11]">{formatIdr(g.priceIdr)}</span>
                              </div>
                            </div>
                          </div>
                          {g.playUrl && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSearchFocused(false);
                                launchWebGame(g.id);
                              }}
                              className="wi-btn-instant inline-flex shrink-0 items-center gap-1 rounded-[2px] px-2 py-1 text-[10px] font-extrabold"
                            >
                              <Play className="h-2.5 w-2.5 fill-current" />
                              Main
                            </button>
                          )}
                        </div>
                      ))}
                      <div className="bg-[#131c26] px-2.5 py-1.5 text-center text-[10px] text-[#8f98a0]">
                        Menampilkan {instantMatches.length} hasil teratas • Tekan Esc atau klik luar
                        untuk menutup
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
