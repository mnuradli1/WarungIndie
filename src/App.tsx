import React, { useEffect, useState } from 'react';
import { CheckCircle2, Share2 } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { shareGameChallenge } from './lib/communityApi';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { HeroSpotlight } from './components/HeroSpotlight';
import { CatalogSection, type DeviceFilter } from './components/CatalogSection';
import { GameDetailView } from './components/GameDetailView';
import { LibraryView } from './components/LibraryView';
import { AnalyticsView } from './components/AnalyticsView';
import { WebArcadePlayer } from './components/WebArcadePlayer';
import { SubmitGameModal } from './components/SubmitGameModal';
import { Footer } from './components/Footer';

const WarungIndieShell: React.FC = () => {
  const { activePage, selectedGameSlug, toastMessage, achievementToast, games, navigateStore, showToast } =
    useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('all');
  const searching = searchQuery.trim().length > 0;

  // Judul tab mengikuti halaman yang dibuka.
  useEffect(() => {
    const game = activePage === 'detail' ? games.find((g) => g.slug === selectedGameSlug) : undefined;
    document.title = game
      ? `${game.title}: main gratis di WarungIndie`
      : activePage === 'library'
        ? 'Pustaka: WarungIndie'
        : 'WarungIndie: game indie Indonesia, main langsung di browser';
  }, [activePage, selectedGameSlug, games]);

  const goHome = () => {
    setSearchQuery('');
    navigateStore();
  };

  return (
    <div className="steam-page-bg flex min-h-screen flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-4 pt-4 md:pt-5">
        {activePage === 'store' && (
          <div className="space-y-6">
            {/* Saat mencari, hasil langsung tampil di atas */}
            {!searching && <HeroSpotlight />}
            {!searching && <ContinuePlayingStrip />}
            <CatalogSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              deviceFilter={deviceFilter}
              onDeviceFilterChange={setDeviceFilter}
            />
          </div>
        )}

        {activePage === 'detail' && <GameDetailView />}
        {activePage === 'library' && <LibraryView />}
        {activePage === 'analytics' && <AnalyticsView />}
      </main>

      <Footer />
      <MobileBottomNav onHome={goHome} />

      {/* Overlays */}
      <WebArcadePlayer />
      <SubmitGameModal />

      {/* Authentic Steam-Style Dark Steel Achievement Unlocked Toast */}
      {achievementToast && (
        <div className="pointer-events-none fixed right-4 bottom-20 z-[60] flex w-80 items-center gap-3 border border-[#4c6b8a] bg-[#1b2838] p-3 shadow-[0_0_20px_rgba(0,0,0,0.85)] md:bottom-4 [@media(max-height:520px)]:top-24 [@media(max-height:520px)]:right-1/2 [@media(max-height:520px)]:bottom-auto [@media(max-height:520px)]:translate-x-1/2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#66c0f4]/50 bg-[#171a21] text-2xl">
            {achievementToast.achievement.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-mono-tech text-[10px] font-bold tracking-wider text-[#66c0f4] uppercase">
              PENCAPAIAN TERBUKA
            </div>
            <div className="truncate text-[13px] font-semibold text-white">
              {achievementToast.achievement.title}
            </div>
            <div className="truncate text-[11px] text-[#8f98a0]">
              {achievementToast.gameTitle}
            </div>
          </div>
          <button
            type="button"
            title="Bagikan Pencapaian"
            onClick={async () => {
              const g = games.find((x) => x.title === achievementToast.gameTitle);
              if (!g) return;
              const mode = await shareGameChallenge({
                title: g.title,
                slug: g.slug,
                achievementTitle: achievementToast.achievement.title,
              });
              showToast(
                mode === 'shared' ? 'Pencapaian dibagikan!' : 'Teks pencapaian disalin ke clipboard!'
              );
            }}
            className="pointer-events-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-[#2a475e] text-[#66c0f4] hover:bg-[#66c0f4] hover:text-[#171a21]"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Global Utility Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 left-4 z-[60] flex items-center gap-2 border border-[#2a475e] bg-[#171a21] px-4 py-2.5 text-[12px] font-medium text-[#c7d5e0] shadow-2xl md:bottom-4">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#59bf40]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <WarungIndieShell />
    </StoreProvider>
  );
}

export default App;
