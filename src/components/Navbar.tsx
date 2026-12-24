import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AmbienceButton } from './AmbienceButton';
import { Logo } from './Logo';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ searchQuery, onSearchChange }) => {
  const { activePage, navigateStore, navigateLibrary, games } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);

  // Tekan '/' di mana saja untuk langsung mencari
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const goHome = () => {
    onSearchChange('');
    navigateStore();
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

          <nav aria-label="Menu utama" className="hidden shrink-0 items-center gap-1 md:flex">
            <button onClick={goHome} className={navClass(activePage === 'store' || activePage === 'detail')}>
              Beranda
            </button>
            <button onClick={navigateLibrary} className={navClass(activePage === 'library')}>
              Pustaka
            </button>
          </nav>

          <div className="ml-auto shrink-0 md:order-last md:ml-0">
            <AmbienceButton />
          </div>

          <div className="flex w-full items-center rounded-full bg-panel px-3.5 focus-within:ring-2 focus-within:ring-lampu md:ml-auto md:w-48 md:shrink lg:w-72">
            <Search className="h-4 w-4 shrink-0 text-redup" />
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              aria-label="Cari game"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activePage !== 'store') navigateStore();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') inputRef.current?.blur();
                if (e.key === 'Escape') onSearchChange('');
              }}
              placeholder={`Cari dari ${games.length} game`}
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
        </div>
      </div>
      <div className="terpal" aria-hidden="true" />
    </header>
  );
};
