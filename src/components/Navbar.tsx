import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  ChevronDown,
  Cloud,
  Compass,
  Dices,
  Download,
  Heart,
  Keyboard,
  Layers,
  Library,
  LogIn,
  LogOut,
  Play,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS, getCollectionGames } from '../lib/collections';
import { prefetchGameUrl } from '../lib/device';
import { getStudios } from '../lib/studios';
import { thumb } from '../lib/thumb';
import { usePwaInstall } from '../lib/usePwaInstall';
import { suitsDevice } from '../types/game';
import { AmbienceButton } from './AmbienceButton';
import { Logo } from './Logo';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ searchQuery, onSearchChange }) => {
  const {
    activePage,
    activeCollectionSlug,
    activeStudioSlug,
    navigateStore,
    navigateCollection,
    navigateStudio,
    navigateLibrary,
    navigateWishlist,
    navigateProfile,
    openGameDetail,
    launchWebGame,
    launchRandomWebGame,
    games,
    wishlist,
    lang,
    toggleLang,
    t,
    onlineNow,
    user,
    authLoading,
    openAuthModal,
    logoutAccount,
    syncCloudNow,
    cloudSyncStatus,
    searchFocusCount,
    setCommandPaletteOpen,
    setShortcutsOpen,
    showToast,
  } = useStore();

  const { canInstall, install } = usePwaInstall();

  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const browseMenuRef = useRef<HTMLDivElement>(null);

  const [focused, setFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);

  const query = searchQuery.trim().toLowerCase();

  const isMac = useMemo(
    () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent),
    []
  );

  const collectionsWithCounts = useMemo(
    () => CURATED_COLLECTIONS.map((col) => ({ col, count: getCollectionGames(col, games).length })),
    [games]
  );

  const topStudios = useMemo(() => getStudios(games).slice(0, 4), [games]);

  const quickHits = useMemo(() => {
    if (!query) return [];
    const matches = games.filter((g) =>
      [g.title, g.subtitle, g.developer, ...g.genres, ...g.tags].join(' ').toLowerCase().includes(query)
    );
    return matches
      .sort((a, b) => {
        const aTitle = a.title.toLowerCase().includes(query) ? 0 : 1;
        const bTitle = b.title.toLowerCase().includes(query) ? 0 : 1;
        return aTitle - bTitle;
      })
      .slice(0, 6);
  }, [games, query]);

  const showDropdown = focused && query.length > 0;

  useEffect(() => {
    setActiveIdx(-1);
  }, [query]);

  // Tutup popover saat halaman berubah
  useEffect(() => {
    setBrowseOpen(false);
    setUserMenuOpen(false);
  }, [activePage, activeCollectionSlug, activeStudioSlug]);

  // Fokus ke kolom cari saat tombol "Cari" di MobileBottomNav ditekan
  useEffect(() => {
    if (searchFocusCount === 0) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      inputRef.current?.focus();
      setFocused(true);
    }, 180);
  }, [searchFocusCount]);

  // Tekan '/' di mana saja untuk langsung mencari, 'Escape' untuk menutup menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setBrowseOpen(false);
      }
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      e.preventDefault();
      setBrowseOpen(false);
      setUserMenuOpen(false);
      inputRef.current?.focus();
    };
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapRef.current && !wrapRef.current.contains(target)) {
        setFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
      if (browseMenuRef.current && !browseMenuRef.current.contains(target)) {
        setBrowseOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const goHome = () => {
    onSearchChange('');
    setFocused(false);
    setBrowseOpen(false);
    navigateStore();
  };

  const pickGame = (slug: string) => {
    setFocused(false);
    setBrowseOpen(false);
    openGameDetail(slug);
  };

  const handleInstallPwa = async () => {
    const outcome = await install();
    if (outcome === 'accepted') {
      showToast(t('WarungIndie dipasang ke perangkatmu!', 'WarungIndie installed on your device!'));
    }
  };

  const isBrowseActive =
    browseOpen || (activePage === 'store' && Boolean(activeCollectionSlug || activeStudioSlug));
  const isHomeActive =
    (activePage === 'store' && !activeCollectionSlug && !activeStudioSlug) || activePage === 'detail';

  const navClass = (active: boolean) =>
    `h-11 rounded-full px-2.5 text-[14px] font-semibold transition lg:px-3.5 lg:text-[15px] [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9! [@media(max-height:500px)]:text-[13px] ${
      active ? 'bg-panel2 text-krem' : 'text-teks hover:text-krem'
    }`;

  return (
    <header className="relative z-30">
      <div className="bg-kayu">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-1.5 gap-y-2 px-3 py-2 sm:gap-x-2 sm:gap-y-2.5 sm:px-4 sm:py-2.5 md:flex-nowrap md:gap-x-2 md:py-3 lg:gap-x-3 xl:gap-x-3.5 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            onClick={goHome}
            aria-label={t('WarungIndie, ke Beranda', 'WarungIndie, go to Home')}
            className="flex shrink-0 items-center gap-1.5 lg:gap-2"
          >
            <Logo className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10" />
            <span className="font-papan text-[18px] leading-none text-krem sm:text-[22px] md:text-[21px] lg:text-[25px]">
              Warung<span className="text-lampu">Indie</span>
            </span>
          </button>

          <nav aria-label={t('Menu utama', 'Main menu')} className="hidden shrink-0 items-center gap-0.5 md:flex lg:gap-1">
            <button type="button" onClick={goHome} className={navClass(isHomeActive)}>
              {t('Beranda', 'Home')}
            </button>

            <div ref={browseMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setBrowseOpen((v) => !v);
                  setUserMenuOpen(false);
                  setFocused(false);
                }}
                aria-expanded={browseOpen}
                aria-haspopup="menu"
                aria-controls="menu-jelajah-warung"
                className={`${navClass(isBrowseActive)} inline-flex items-center gap-1`}
              >
                <Compass className="hidden h-4 w-4 text-lampu xl:inline-block" aria-hidden="true" />
                <span>{t('Jelajah', 'Browse')}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-redup transition-transform ${
                    browseOpen ? 'rotate-180 text-lampu' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {browseOpen && (
                <div
                  id="menu-jelajah-warung"
                  role="menu"
                  aria-label={t('Jelajah koleksi dan studio', 'Browse collections and studios')}
                  className="surface-card wi-pop-in absolute left-0 z-50 mt-2.5 w-[min(92vw,540px)] rounded-2xl p-4 shadow-2xl md:-left-16 lg:left-0"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Kolom Kiri: Koleksi Kurasi */}
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-bold tracking-wider text-lampu uppercase">
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('Koleksi Kurasi', 'Curated Collections')}
                      </p>
                      <div className="space-y-0.5">
                        {collectionsWithCounts.map(({ col, count }) => {
                          const isCurrent = activeCollectionSlug === col.slug;
                          return (
                            <button
                              key={col.slug}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onSearchChange('');
                                setBrowseOpen(false);
                                navigateCollection(col.slug);
                              }}
                              className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[13px] font-semibold transition ${
                                isCurrent
                                  ? 'bg-panel2 text-krem ring-1 ring-lampu/40'
                                  : 'text-teks hover:bg-panel2/80 hover:text-krem'
                              }`}
                            >
                              <span className="truncate">{col.shortLabel}</span>
                              <span className="font-mono-tech shrink-0 rounded-full bg-kayu/80 px-2 py-0.5 text-[11px] font-bold text-redup">
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Kolom Kanan: Studio & Pintasan Cepat */}
                    <div className="flex flex-col justify-between border-t border-garis/40 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-bold tracking-wider text-lampu uppercase">
                          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('Studio & Pintasan Cepat', 'Studios & Quick Actions')}
                        </p>
                        <div className="space-y-0.5">
                          {topStudios.map((st) => {
                            const isCurrent = activeStudioSlug === st.slug;
                            return (
                              <button
                                key={st.slug}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  onSearchChange('');
                                  setBrowseOpen(false);
                                  navigateStudio(st.slug);
                                }}
                                className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[13px] font-semibold transition ${
                                  isCurrent
                                    ? 'bg-panel2 text-krem ring-1 ring-lampu/40'
                                    : 'text-teks hover:bg-panel2/80 hover:text-krem'
                                }`}
                              >
                                <span className="truncate">{st.name}</span>
                                <span className="font-mono-tech shrink-0 text-[11px] text-redup">
                                  {st.gameCount} {t('game', st.gameCount === 1 ? 'game' : 'games')}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3 space-y-1 border-t border-garis/50 pt-3">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setBrowseOpen(false);
                            launchRandomWebGame(true);
                          }}
                          className="flex h-10 w-full items-center gap-2.5 rounded-xl bg-panel2/70 px-2.5 text-left text-[13px] font-bold text-krem transition hover:bg-panel2"
                        >
                          <Dices className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                          <span className="truncate">{t('Main Game Acak', 'Play Random Game')}</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setBrowseOpen(false);
                            navigateWishlist();
                          }}
                          className="flex h-10 w-full items-center justify-between gap-2 rounded-xl px-2.5 text-left text-[13px] font-semibold text-teks transition hover:bg-panel2/80 hover:text-krem"
                        >
                          <span className="inline-flex min-w-0 items-center gap-2.5">
                            <Heart className="h-4 w-4 shrink-0 text-[#ff9d8f]" aria-hidden="true" />
                            <span className="truncate">{t('Wishlist', 'Wishlist')}</span>
                          </span>
                          <span
                            className={`font-mono-tech shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              wishlist.length > 0
                                ? 'bg-cabe/25 text-[#ffb1a3]'
                                : 'bg-kayu/80 text-redup'
                            }`}
                          >
                            {wishlist.length}
                          </span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setBrowseOpen(false);
                            setShortcutsOpen(true);
                          }}
                          className="flex h-10 w-full items-center justify-between gap-2 rounded-xl px-2.5 text-left text-[13px] font-semibold text-teks transition hover:bg-panel2/80 hover:text-krem"
                        >
                          <span className="inline-flex min-w-0 items-center gap-2.5">
                            <Keyboard className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                            <span className="truncate">{t('Pintasan Keyboard', 'Keyboard Shortcuts')}</span>
                          </span>
                          <kbd className="shrink-0 rounded border border-garis bg-kayu px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none text-lampu">
                            ?
                          </kbd>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setBrowseOpen(false);
                navigateLibrary();
              }}
              className={`${navClass(activePage === 'library')} inline-flex items-center gap-1.5`}
            >
              <span>{t('Pustaka', 'Library')}</span>
              {wishlist.length > 0 && (
                <span
                  title={t(`${wishlist.length} game di wishlist`, `${wishlist.length} games in wishlist`)}
                  aria-label={t(`${wishlist.length} di wishlist`, `${wishlist.length} in wishlist`)}
                  className="font-mono-tech inline-flex items-center gap-0.5 rounded-full bg-cabe/25 px-1.5 py-0.5 text-[11px] font-bold leading-none text-[#ffb1a3]"
                >
                  <Heart className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                  {wishlist.length}
                </span>
              )}
            </button>
          </nav>

          {onlineNow > 0 && (
            <span
              title={t(
                `${onlineNow} pemain aktif di warung 10 menit terakhir`,
                `${onlineNow} players active in the last 10 minutes`
              )}
              className="hidden shrink-0 items-center gap-1.5 rounded-full bg-panel px-2.5 py-1 text-[12px] font-semibold text-teks xl:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-[#6fe35e] animate-pulse" aria-hidden="true" />
              <span className="tabular-nums">
                {onlineNow} {t('main malam ini', 'online')}
              </span>
            </span>
          )}

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5 md:order-last md:ml-0">
            {canInstall && (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                title={t('Pasang aplikasi WarungIndie', 'Install WarungIndie app')}
                aria-label={t('Pasang aplikasi WarungIndie', 'Install WarungIndie app')}
                className="hidden h-11 shrink-0 items-center gap-1.5 rounded-full border border-lampu/40 bg-panel2 px-2.5 text-[13px] font-bold text-lampu transition hover:border-lampu hover:bg-panel sm:inline-flex lg:px-3"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="md:hidden lg:inline">{t('Pasang', 'Install')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('Ganti bahasa ke Inggris', 'Switch language to Indonesian')}
              title={t('Bahasa Indonesia / English', 'Indonesian / English')}
              className="inline-flex h-10 min-w-10 items-center justify-center rounded-full bg-panel2 px-2 text-[12.5px] font-bold tracking-wide text-krem hover:bg-garis sm:h-11 sm:px-2.5 sm:text-[13px] [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9! [@media(max-height:500px)]:min-w-9!"
            >
              {lang.toUpperCase()}
            </button>
            <AmbienceButton />

            {!authLoading &&
              (user ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen((v) => !v);
                      setBrowseOpen(false);
                    }}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    title={user.displayName}
                    aria-label={t(`Akun ${user.displayName}`, `Account ${user.displayName}`)}
                    className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-lampu/40 bg-panel2 px-2.5 text-[14px] font-bold text-krem transition hover:border-lampu sm:h-11 sm:min-w-11 lg:px-3 [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9! [@media(max-height:500px)]:min-w-9!"
                  >
                    <span className="text-[17px] leading-none" aria-hidden="true">
                      {user.avatarEmoji}
                    </span>
                    <span className="hidden max-w-[88px] truncate sm:inline md:hidden lg:inline xl:max-w-[104px]">
                      {user.displayName}
                    </span>
                  </button>
                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="surface-card wi-pop-in absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl p-1.5 shadow-2xl"
                    >
                      <div className="border-b border-panel2 px-3 py-2.5">
                        <p className="truncate text-[14px] font-bold text-krem">
                          {user.avatarEmoji} {user.displayName}
                        </p>
                        <p className="truncate text-[12px] text-redup">@{user.username}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-lampu">
                          <Cloud className="h-3 w-3" />
                          {cloudSyncStatus === 'syncing'
                            ? t('Menyinkronkan…', 'Syncing…')
                            : t('Cloud aktif', 'Cloud sync active')}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigateProfile(user.username);
                        }}
                        className="mt-1 flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-semibold text-lampu hover:bg-panel hover:text-krem"
                      >
                        <Compass className="h-4 w-4 text-lampu" />
                        {t('Profil Publik Saya', 'My Public Profile')}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigateLibrary();
                        }}
                        className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-semibold text-teks hover:bg-panel hover:text-krem"
                      >
                        <Library className="h-4 w-4 text-lampu" />
                        {t('Profil & Pustaka', 'Profile & Library')}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigateWishlist();
                        }}
                        className="flex h-10 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-[14px] font-semibold text-teks hover:bg-panel hover:text-krem"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Heart className="h-4 w-4 text-[#ff9d8f]" />
                          {t('Wishlist', 'Wishlist')}
                        </span>
                        {wishlist.length > 0 && (
                          <span className="font-mono-tech rounded-full bg-cabe/25 px-2 py-0.5 text-[11px] font-bold text-[#ffb1a3]">
                            {wishlist.length}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          void syncCloudNow(false);
                        }}
                        className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-semibold text-teks hover:bg-panel hover:text-krem"
                      >
                        <RefreshCw
                          className={`h-4 w-4 text-lampu ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`}
                        />
                        {t('Sinkronkan sekarang', 'Sync cloud now')}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          void logoutAccount();
                        }}
                        className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-semibold text-[#ff9d8f] hover:bg-panel"
                      >
                        <LogOut className="h-4 w-4" />
                        {t('Keluar', 'Log out')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="btn-main inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-bold sm:h-11 sm:px-3.5 sm:text-[14px] [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9! [@media(max-height:500px)]:px-3"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  <span>{t('Masuk', 'Log in')}</span>
                </button>
              ))}
          </div>

          <div
            ref={wrapRef}
            className="relative w-full min-w-0 md:ml-auto md:w-48 md:shrink lg:w-56 xl:w-72"
          >
            <div className="flex w-full items-center rounded-full bg-panel px-3 focus-within:ring-2 focus-within:ring-lampu lg:px-3.5">
              <Search className="h-4 w-4 shrink-0 text-redup" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                aria-label={t('Cari game', 'Search games')}
                aria-expanded={showDropdown}
                aria-controls="hasil-cari-cepat"
                value={searchQuery}
                onFocus={() => {
                  setFocused(true);
                  setBrowseOpen(false);
                }}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && quickHits.length > 0) {
                    e.preventDefault();
                    setActiveIdx((i) => (i + 1) % quickHits.length);
                  } else if (e.key === 'ArrowUp' && quickHits.length > 0) {
                    e.preventDefault();
                    setActiveIdx((i) => (i <= 0 ? quickHits.length - 1 : i - 1));
                  } else if (e.key === 'Enter') {
                    if (activeIdx >= 0 && quickHits[activeIdx]) {
                      e.preventDefault();
                      pickGame(quickHits[activeIdx].slug);
                    } else {
                      setFocused(false);
                      if (activePage !== 'store') navigateStore();
                      inputRef.current?.blur();
                    }
                  } else if (e.key === 'Escape') {
                    setFocused(false);
                    onSearchChange('');
                  }
                }}
                placeholder={t(`Cari dari ${games.length} game`, `Search ${games.length} games`)}
                className="h-10 w-full min-w-0 bg-transparent px-2 text-[16px] text-krem placeholder-redup outline-none sm:h-11 md:text-[14px] lg:text-[15px] [@media(max-height:500px)]:h-9"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label={t('Hapus pencarian', 'Clear search')}
                  onClick={() => {
                    onSearchChange('');
                    inputRef.current?.focus();
                  }}
                  className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-teks hover:text-krem"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFocused(false);
                    setCommandPaletteOpen(true);
                  }}
                  title={t('Buka Command Palette (Ctrl+K)', 'Open Command Palette (Ctrl+K)')}
                  aria-label={t('Buka Command Palette', 'Open Command Palette')}
                  className="hidden shrink-0 items-center rounded-md border border-garis/80 bg-kayu/80 px-1.5 py-1 font-mono text-[11px] font-bold leading-none text-redup transition hover:border-lampu/70 hover:text-lampu lg:inline-flex"
                >
                  {isMac ? '⌘K' : 'Ctrl K'}
                </button>
              )}
            </div>

            {showDropdown && (
              <div
                id="hasil-cari-cepat"
                role="listbox"
                className="surface-card wi-pop-in absolute right-0 left-0 z-40 mt-2 overflow-hidden rounded-2xl shadow-2xl md:left-auto md:w-[min(92vw,380px)]"
              >
                {quickHits.length === 0 ? (
                  <p className="px-4 py-3 text-[14px] text-redup">
                    {t('Tidak ada game yang cocok.', 'No matching games.')}
                  </p>
                ) : (
                  <ul className="divide-y divide-panel2/80">
                    {quickHits.map((g, i) => {
                      const mobile = suitsDevice(g, 'mobile');
                      const desktop = suitsDevice(g, 'desktop');
                      return (
                        <li
                          key={g.id}
                          role="option"
                          aria-selected={i === activeIdx}
                          onMouseEnter={() => {
                            setActiveIdx(i);
                            prefetchGameUrl(g.playUrl);
                          }}
                          className={`flex items-center gap-2 pr-2.5 transition ${
                            i === activeIdx ? 'bg-panel2' : 'hover:bg-panel'
                          }`}
                        >
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onFocus={() => prefetchGameUrl(g.playUrl)}
                            onClick={() => pickGame(g.slug)}
                            className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 text-left"
                          >
                            <img
                              src={thumb(g.coverImage)}
                              alt=""
                              className="h-10 w-16 shrink-0 rounded-md object-cover"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] font-bold text-krem">
                                {g.title}
                              </span>
                              <span className="block truncate text-[12px] text-redup">
                                {mobile && desktop
                                  ? t('PC dan HP', 'PC & Mobile')
                                  : mobile
                                    ? t('HP', 'Mobile')
                                    : 'PC'}{' '}
                                · {g.estimatedDuration}
                              </span>
                            </span>
                          </button>
                          {g.playUrl && (
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onMouseEnter={() => prefetchGameUrl(g.playUrl)}
                              onFocus={() => prefetchGameUrl(g.playUrl)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setFocused(false);
                                launchWebGame(g.id);
                              }}
                              title={t(`Langsung main ${g.title}`, `Play ${g.title} now`)}
                              aria-label={t(`Langsung main ${g.title}`, `Play ${g.title} now`)}
                              className="btn-main flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                            >
                              <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                            </button>
                          )}
                        </li>
                      );
                    })}
                    {activePage !== 'store' && (
                      <li>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setFocused(false);
                            navigateStore();
                          }}
                          className="block w-full px-4 py-2.5 text-center text-[13px] font-semibold text-lampu hover:bg-panel"
                        >
                          {t(
                            `Lihat semua hasil untuk “${searchQuery.trim()}”`,
                            `See all results for “${searchQuery.trim()}”`
                          )}
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="terpal [@media(max-height:500px)]:h-2!" aria-hidden="true" />
    </header>
  );
};
