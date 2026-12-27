import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Cloud, Library, LogIn, LogOut, RefreshCw, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { thumb } from '../lib/thumb';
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
    navigateStore,
    navigateLibrary,
    openGameDetail,
    games,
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
  } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const query = searchQuery.trim().toLowerCase();

  const quickHits = useMemo(() => {
    if (!query) return [];
    return games
      .filter((g) =>
        [g.title, g.subtitle, g.developer, ...g.genres, ...g.tags].join(' ').toLowerCase().includes(query)
      )
      .slice(0, 5);
  }, [games, query]);

  const showDropdown = focused && query.length > 0;

  useEffect(() => {
    setActiveIdx(-1);
  }, [query]);

  // Fokus ke kolom cari saat tombol "Cari" di MobileBottomNav ditekan
  useEffect(() => {
    if (searchFocusCount === 0) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      inputRef.current?.focus();
      setFocused(true);
    }, 180);
  }, [searchFocusCount]);

  // Tekan '/' di mana saja untuk langsung mencari
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
      if (e.key !== '/') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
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
    navigateStore();
  };

  const pickGame = (slug: string) => {
    setFocused(false);
    openGameDetail(slug);
  };

  const navClass = (active: boolean) =>
    `h-11 rounded-full px-3 text-[15px] font-semibold transition lg:px-4 ${
      active ? 'bg-panel2 text-krem' : 'text-teks hover:text-krem'
    }`;

  return (
    <header>
      <div className="bg-kayu">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-2 gap-y-2.5 px-4 py-3 md:flex-nowrap md:gap-x-3 lg:gap-x-4">
          <button onClick={goHome} aria-label="WarungIndie, ke Beranda" className="flex shrink-0 items-center gap-2">
            <Logo className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="font-papan text-[22px] leading-none text-krem sm:text-[23px] lg:text-[26px]">
              Warung<span className="text-lampu">Indie</span>
            </span>
          </button>

          <nav aria-label={t('Menu utama', 'Main menu')} className="hidden shrink-0 items-center gap-1 md:flex">
            <button onClick={goHome} className={navClass(activePage === 'store' || activePage === 'detail')}>
              {t('Beranda', 'Home')}
            </button>
            <button onClick={navigateLibrary} className={navClass(activePage === 'library')}>
              {t('Pustaka', 'Library')}
            </button>
          </nav>

          {onlineNow > 0 && (
            <span
              title={t(`${onlineNow} pemain aktif di warung 10 menit terakhir`, `${onlineNow} players active in the last 10 minutes`)}
              className="hidden shrink-0 items-center gap-1.5 rounded-full bg-panel px-2.5 py-1 text-[12px] font-semibold text-teks xl:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-[#6fe35e] animate-pulse" aria-hidden="true" />
              <span className="tabular-nums">
                {onlineNow} {t('main malam ini', 'online')}
              </span>
            </span>
          )}

          <div className="ml-auto flex shrink-0 items-center gap-1.5 md:order-last md:ml-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('Ganti bahasa ke Inggris', 'Switch language to Indonesian')}
              title={t('Bahasa Indonesia / English', 'Indonesian / English')}
              className="inline-flex h-11 min-w-10 items-center justify-center rounded-full bg-panel2 px-2.5 text-[13px] font-bold tracking-wide text-krem hover:bg-garis"
            >
              {lang.toUpperCase()}
            </button>
            <AmbienceButton />

            {!authLoading &&
              (user ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    aria-label={t(`Akun ${user.displayName}`, `Account ${user.displayName}`)}
                    className="inline-flex h-11 items-center gap-1.5 rounded-full border border-lampu/40 bg-panel2 px-2.5 text-[14px] font-bold text-krem transition hover:border-lampu sm:px-3"
                  >
                    <span className="text-[17px] leading-none" aria-hidden="true">
                      {user.avatarEmoji}
                    </span>
                    <span className="hidden max-w-[96px] truncate sm:inline">{user.displayName}</span>
                  </button>
                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-garis/70 bg-malam p-1.5 shadow-2xl"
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
                          navigateLibrary();
                        }}
                        className="mt-1 flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-semibold text-teks hover:bg-panel hover:text-krem"
                      >
                        <Library className="h-4 w-4 text-lampu" />
                        {t('Profil & Pustaka', 'Profile & Library')}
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
                        <RefreshCw className={`h-4 w-4 text-lampu ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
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
                  className="btn-main inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold sm:px-3.5 sm:text-[14px]"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  <span>{t('Masuk', 'Log in')}</span>
                </button>
              ))}
          </div>

          <div ref={wrapRef} className="relative w-full md:ml-auto md:w-44 md:shrink lg:w-64">
            <div className="flex w-full items-center rounded-full bg-panel px-3.5 focus-within:ring-2 focus-within:ring-lampu">
              <Search className="h-4 w-4 shrink-0 text-redup" />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                aria-label="Cari game"
                aria-expanded={showDropdown}
                aria-controls="hasil-cari-cepat"
                value={searchQuery}
                onFocus={() => setFocused(true)}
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
                className="h-11 w-full min-w-0 bg-transparent px-2.5 text-[16px] text-krem placeholder-redup outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    onSearchChange('');
                    inputRef.current?.focus();
                  }}
                  className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center text-teks hover:text-krem"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {showDropdown && (
              <div
                id="hasil-cari-cepat"
                role="listbox"
                className="absolute right-0 left-0 z-40 mt-2 overflow-hidden rounded-2xl border border-garis/70 bg-malam shadow-2xl"
              >
                {quickHits.length === 0 ? (
                  <p className="px-4 py-3 text-[14px] text-redup">
                    {t('Tidak ada game yang cocok.', 'No matching games.')}
                  </p>
                ) : (
                  <ul className="divide-y divide-panel2">
                    {quickHits.map((g, i) => {
                      const mobile = suitsDevice(g, 'mobile');
                      const desktop = suitsDevice(g, 'desktop');
                      return (
                        <li key={g.id} role="option" aria-selected={i === activeIdx}>
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => pickGame(g.slug)}
                            className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition ${
                              i === activeIdx ? 'bg-panel2' : 'hover:bg-panel'
                            }`}
                          >
                            <img src={thumb(g.coverImage)} alt="" className="h-10 w-16 shrink-0 rounded-md object-cover" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] font-bold text-krem">{g.title}</span>
                              <span className="block truncate text-[12px] text-redup">
                                {mobile && desktop ? t('PC dan HP', 'PC & Mobile') : mobile ? t('HP', 'Mobile') : 'PC'} · {g.estimatedDuration}
                              </span>
                            </span>
                          </button>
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
                          {t(`Lihat semua hasil untuk “${searchQuery.trim()}”`, `See all results for “${searchQuery.trim()}”`)}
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
      <div className="terpal" aria-hidden="true" />
    </header>
  );
};
