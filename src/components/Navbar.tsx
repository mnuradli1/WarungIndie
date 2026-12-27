import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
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
  const { activePage, navigateStore, navigateLibrary, openGameDetail, games, lang, toggleLang, t } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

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

  // Tekan '/' di mana saja untuk langsung mencari
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-2.5 gap-y-2.5 px-4 py-3 md:flex-nowrap md:gap-x-3 lg:gap-x-5">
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

          <div className="ml-auto flex shrink-0 items-center gap-1.5 md:order-last md:ml-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('Ganti bahasa ke Inggris', 'Switch language to Indonesian')}
              title={t('Bahasa Indonesia / English', 'Indonesian / English')}
              className="inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-panel2 px-2.5 text-[13px] font-bold tracking-wide text-krem hover:bg-garis"
            >
              {lang.toUpperCase()}
            </button>
            <AmbienceButton />
          </div>

          <div ref={wrapRef} className="relative w-full md:ml-auto md:w-52 md:shrink lg:w-72">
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
                  <p className="px-4 py-3 text-[14px] text-redup">Tidak ada game yang cocok.</p>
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
                                {mobile && desktop ? 'PC dan HP' : mobile ? 'HP' : 'PC'} · {g.estimatedDuration}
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
                          Lihat semua hasil untuk “{searchQuery.trim()}”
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
