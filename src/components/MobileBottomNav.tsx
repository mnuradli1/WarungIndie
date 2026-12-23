import React from 'react';
import { House, Library } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC<{ onHome: () => void }> = ({ onHome }) => {
  const { activePage, activePlayerGameId, navigateLibrary } = useStore();

  // Sembunyikan saat game terbuka satu layar penuh
  if (activePlayerGameId) return null;

  const itemClass = (active: boolean) =>
    `flex min-h-[56px] flex-col items-center justify-center gap-1 transition ${
      active ? 'text-lampu' : 'text-teks'
    }`;

  return (
    <nav
      aria-label="Menu utama"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-panel2 bg-kayu pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-2 text-[13px] font-semibold">
        <button onClick={onHome} className={itemClass(activePage === 'store' || activePage === 'detail')}>
          <House className="h-5 w-5" />
          Beranda
        </button>
        <button onClick={navigateLibrary} className={itemClass(activePage === 'library')}>
          <Library className="h-5 w-5" />
          Pustaka
        </button>
      </div>
    </nav>
  );
};
