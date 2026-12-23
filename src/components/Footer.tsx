import React from 'react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigateStore, navigateWebArcade, navigateLibrary, navigateAnalytics, setSubmitModalOpen } = useStore();

  return (
    <footer className="mt-14 w-full bg-[#171a21] py-8 text-[12px] text-[#8f98a0]">
      <div className="mx-auto max-w-[1140px] px-4">
        <div className="border-t border-[#363c44] pt-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="border border-[#363c44] px-2.5 py-1 text-[13px] font-extrabold tracking-[0.14em] text-[#c7d5e0] uppercase">
                WARUNG<span className="text-[#f5a623]">INDIE</span>
              </div>
              <p className="max-w-xl text-[11px] leading-relaxed text-[#8f98a0]">
                © 2026 WarungIndie (warungindie.com) — Senju Studio. Semua hak dilindungi.
                Platform toko &amp; direktori game indie Indonesia bergaya Steam dengan dukungan
                Web Arcade Main di Tempat. Build aktif disinkronkan dari sesi{' '}
                <span className="font-mono-tech text-[#c7d5e0]">@GameHorror2</span> dan{' '}
                <span className="font-mono-tech text-[#c7d5e0]">GamesHorror3</span>.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#363c44] pt-4 text-[12px] text-[#c6d4df]">
            <button onClick={navigateStore} className="hover:text-white">
              Tentang WarungIndie
            </button>
            <span className="text-[#363c44]">|</span>
            <button onClick={navigateWebArcade} className="hover:text-[#f5a623]">
              Main di Tempat (Web Arcade)
            </button>
            <span className="text-[#363c44]">|</span>
            <button onClick={navigateLibrary} className="hover:text-white">
              Pustaka &amp; Wishlist
            </button>
            <span className="text-[#363c44]">|</span>
            <button onClick={navigateAnalytics} className="hover:text-[#66c0f4]">
              Analitik Pengunjung
            </button>
            <span className="text-[#363c44]">|</span>
            <button onClick={() => setSubmitModalOpen(true)} className="hover:text-white">
              WarungIndie Works (Publish)
            </button>
            <span className="text-[#363c44]">|</span>
            <span className="font-mono-tech text-[11px] text-[#677989]">
              Sync: npm run sync-games
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
