import React, { useEffect, useRef } from 'react';
import { Gamepad2, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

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
    `border-b-[3px] px-1 py-1.5 text-[15px] font-semibold transition ${
      active
        ? 'border-[#1a9fff] text-white'
        : 'border-transparent text-[#c7d5e0] hover:text-white'
    }`;

  return (
    <header className="w-full bg-[#171a21] shadow-[0_0_7px_0_rgba(0,0,0,0.75)]">
      <div className="mx-auto flex max-w-[1140px] flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3">
        <button onClick={goHome} aria-label="WarungIndie, ke Beranda" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#2a475e]">
            <Gamepad2 className="h-5 w-5 text-[#c7d5e0]" />
          </span>
          <span className="text-[18px] font-extrabold tracking-[0.1em] text-[#dcdedf]">
            WARUNG<span className="text-[#f5a623]">INDIE</span>
          </span>
        </button>

        <nav aria-label="Menu utama" className="hidden items-center gap-6 md:flex">
          <button onClick={goHome} className={navClass(activePage === 'store' || activePage === 'detail')}>
            Beranda
          </button>
          <button onClick={navigateLibrary} className={navClass(activePage === 'library')}>
            Pustaka
          </button>
        </nav>

        <div className="steam-search-input flex w-full items-center rounded-[3px] px-2.5 md:ml-auto md:w-72">
          <Search className="h-4 w-4 shrink-0 text-[#c7d5e0]" />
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
            className="h-10 w-full min-w-0 bg-transparent px-2.5 text-[16px] text-white placeholder-[#c7d5e0]/80 focus:outline-none md:h-9 md:text-[14px]"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                onSearchChange('');
                inputRef.current?.focus();
              }}
              className="-mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center text-[#c7d5e0] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
