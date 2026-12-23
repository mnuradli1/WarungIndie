import React from 'react';
import { BarChart3, Library, ShoppingCart, Store, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const {
    activePage,
    activePlayerGameId,
    navigateStore,
    navigateWebArcade,
    navigateLibrary,
    navigateAnalytics,
    setCartOpen,
    cart,
  } = useStore();

  // Hide while playing full-screen game overlay
  if (activePlayerGameId) return null;

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#2a475e]/80 bg-[#171a21]/95 backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-5 text-[10px] font-semibold">
        <button
          onClick={navigateStore}
          className={`flex flex-col items-center gap-1 py-2.5 transition ${
            activePage === 'store' || activePage === 'detail'
              ? 'bg-[#1b2838] text-[#66c0f4]'
              : 'text-[#8f98a0]'
          }`}
        >
          <Store className="h-4 w-4" />
          <span>Toko</span>
        </button>

        <button
          onClick={navigateWebArcade}
          className={`flex flex-col items-center gap-1 py-2.5 transition ${
            activePage === 'web-arcade'
              ? 'bg-[#1b2838] text-[#f5a623]'
              : 'text-[#f5a623]/80'
          }`}
        >
          <Zap className="h-4 w-4 fill-current" />
          <span>Main Web</span>
        </button>

        <button
          onClick={navigateLibrary}
          className={`flex flex-col items-center gap-1 py-2.5 transition ${
            activePage === 'library'
              ? 'bg-[#1b2838] text-[#66c0f4]'
              : 'text-[#8f98a0]'
          }`}
        >
          <Library className="h-4 w-4" />
          <span>Pustaka</span>
        </button>

        <button
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center gap-1 py-2.5 text-[#beee11]"
        >
          <div className="relative">
            <ShoppingCart className="h-4 w-4" />
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-[2px] bg-[#5c7e10] px-1 font-mono-tech text-[9px] font-bold text-white">
                {cart.length}
              </span>
            )}
          </div>
          <span>Keranjang</span>
        </button>

        <button
          onClick={navigateAnalytics}
          className={`flex flex-col items-center gap-1 py-2.5 transition ${
            activePage === 'analytics'
              ? 'bg-[#1b2838] text-[#66c0f4]'
              : 'text-[#8f98a0]'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Analitik</span>
        </button>
      </div>
    </nav>
  );
};
