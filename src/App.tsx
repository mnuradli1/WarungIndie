import React, { useState } from 'react';
import { CheckCircle2, Play, Share2, Zap } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { shareGameChallenge } from './lib/communityApi';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SteamSidebar } from './components/SteamSidebar';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { HeroSpotlight } from './components/HeroSpotlight';
import { CuratedShelves } from './components/CuratedShelves';
import { BundleSpotlight } from './components/BundleSpotlight';
import { CatalogSection, type QuickFilter } from './components/CatalogSection';
import { GameDetailView } from './components/GameDetailView';
import { LibraryView } from './components/LibraryView';
import { AnalyticsView } from './components/AnalyticsView';
import { WebArcadePlayer } from './components/WebArcadePlayer';
import { CartDrawer } from './components/CartDrawer';
import { SubmitGameModal } from './components/SubmitGameModal';
import { Footer } from './components/Footer';

const WarungIndieShell: React.FC = () => {
  const { activePage, toastMessage, achievementToast, games, launchWebGame, openGameDetail, showToast } =
    useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('Semua');
  const [arcadeDeviceFilter, setArcadeDeviceFilter] = useState<'all' | 'desktop' | 'mobile'>('all');

  const liveWebGames = games.filter((g) => Boolean(g.playUrl));
  const gh1Count = liveWebGames.filter((g) => g.sessionSource === 'Games Horror').length;
  const gh2Count = liveWebGames.filter((g) => g.sessionSource === '@GameHorror2').length;
  const gh3Count = liveWebGames.filter((g) => g.sessionSource === 'GamesHorror3').length;
  const totalWebAchievements = liveWebGames.reduce((sum, g) => sum + g.achievements.length, 0);
  const filteredArcadeGames = liveWebGames.filter((g) =>
    arcadeDeviceFilter === 'all' ? true : g.deviceOptimization === arcadeDeviceFilter
  );

  const handleNavQuickFilter = (f: string) => {
    if (
      f === 'all' ||
      f === 'web' ||
      f === 'external-partner' ||
      f === 'desktop-opt' ||
      f === 'mobile-opt' ||
      f === 'games-horror' ||
      f === 'gamehorror2' ||
      f === 'gameshorror3' ||
      f === 'paid' ||
      f === 'discount'
    ) {
      setQuickFilter(f);
    }
  };

  return (
    <div className="steam-page-bg flex min-h-screen flex-col">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onQuickFilter={handleNavQuickFilter}
      />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-4 pt-5 pb-20 md:pb-6">
        {activePage === 'store' && (
          /* Authentic Steam Store Layout: Left 205px Sidebar + Right Main Store Column */
          <div className="flex items-start gap-6">
            <SteamSidebar
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
              onQuickFilter={setQuickFilter}
            />

            <div className="min-w-0 flex-1 space-y-7">
              <ContinuePlayingStrip onQuickFilter={setQuickFilter} />
              <HeroSpotlight />
              <CuratedShelves />
              <BundleSpotlight />
              <CatalogSection
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                quickFilter={quickFilter}
                onQuickFilterChange={setQuickFilter}
                selectedGenre={selectedGenre}
                onSelectGenre={setSelectedGenre}
              />
            </div>
          </div>
        )}

        {activePage === 'web-arcade' && (
          <div className="space-y-6">
            {/* WarungIndie Differentiator Banner — Styled with Steam Sharp Geometry */}
            <section className="border-l-4 border-[#f5a623] bg-gradient-to-r from-[#24374a] via-[#1b2b3b] to-[#16202d] p-5 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-[#f5a623] uppercase">
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    PEMBEDA WARUNGINDIE • INSTANT WEB ARCADE
                  </div>
                  <h1 className="mt-1 text-[24px] font-semibold text-white">
                    Main Game Versi Web Langsung di Tempat — Tanpa Install
                  </h1>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#acb2b8]">
                    Berbeda dari toko game konvensional yang mewajibkan unduh gigabyte, di
                    WarungIndie seluruh <strong className="text-white">{liveWebGames.length} game horor web</strong>{' '}
                    ({gh1Count} game dari <strong className="text-[#66c0f4]">Games Horror</strong>{' '}
                    + {gh2Count} game lengkap dari <strong className="text-[#66c0f4]">@GameHorror2</strong>{' '}
                    + {gh3Count} game baru dari <strong className="text-[#66c0f4]">GamesHorror3</strong>)
                    langsung berjalan di browser dengan Steam-style Overlay, Telemetri Live,
                    pengatur Gamma, dan {totalWebAchievements} Pencapaian otomatis.
                  </p>
                </div>

                <button
                  onClick={() => launchWebGame('kampung-kosong')}
                  className="wi-btn-instant inline-flex shrink-0 items-center gap-2 rounded-[2px] px-5 py-3 text-[13px] font-extrabold shadow-lg"
                >
                  <Play className="h-4 w-4 fill-current" />
                  COBA 3D: KAMPUNG KOSONG
                </button>
              </div>
            </section>

            {/* Device Optimization Filter Strip in Web Arcade */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#16202d] px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                <button
                  onClick={() => setArcadeDeviceFilter('all')}
                  className={`rounded-[2px] px-3 py-1.5 font-semibold transition ${
                    arcadeDeviceFilter === 'all'
                      ? 'bg-[#2a475e] text-white'
                      : 'text-[#8f98a0] hover:text-white'
                  }`}
                >
                  Semua Game Web ({liveWebGames.length})
                </button>
                <button
                  onClick={() => setArcadeDeviceFilter('desktop')}
                  className={`rounded-[2px] px-3 py-1.5 font-semibold transition ${
                    arcadeDeviceFilter === 'desktop'
                      ? 'bg-[#66c0f4] text-[#171a21]'
                      : 'bg-[#1b2838] text-[#66c0f4] hover:text-white'
                  }`}
                >
                  🖥️ Desktop Optimized (
                  {liveWebGames.filter((g) => g.deviceOptimization === 'desktop').length})
                </button>
                <button
                  onClick={() => setArcadeDeviceFilter('mobile')}
                  className={`rounded-[2px] px-3 py-1.5 font-semibold transition ${
                    arcadeDeviceFilter === 'mobile'
                      ? 'bg-[#7ee868] text-[#171a21]'
                      : 'bg-[#163326] text-[#7ee868] hover:text-white'
                  }`}
                >
                  📱 Mobile Optimized (
                  {liveWebGames.filter((g) => g.deviceOptimization === 'mobile').length})
                </button>
              </div>
              <span className="text-[11px] text-[#8f98a0]">
                Player otomatis menyesuaikan Mode Lebar (Desktop) atau Mode HP (Mobile)
              </span>
            </div>

            {/* Playable Web Games Grid in Sharp Steam Capsule Style */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArcadeGames.map((g) => (
                <div
                  key={g.id}
                  className="group flex flex-col bg-[#16202d] shadow-[0_0_6px_rgba(0,0,0,0.45)]"
                >
                  <div
                    onClick={() => launchWebGame(g.id)}
                    className="relative aspect-video cursor-pointer overflow-hidden bg-black"
                  >
                    <img
                      src={g.coverImage}
                      alt={g.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute top-2 right-2 rounded-[2px] px-2 py-0.5 font-mono-tech text-[9px] font-bold uppercase ${
                        g.deviceOptimization === 'desktop'
                          ? 'bg-[#171a21]/90 text-[#66c0f4]'
                          : 'bg-[#132920]/90 text-[#7ee868]'
                      }`}
                    >
                      {g.deviceOptimization === 'desktop' ? '🖥️ DESKTOP OPT' : '📱 MOBILE OPT'}
                    </span>
                    <span className="absolute top-2 left-2 rounded-[2px] bg-[#171a21]/90 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#f5a623]">
                      {g.episodeCode}
                    </span>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                      <span className="wi-btn-instant inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-[12px] font-extrabold shadow-xl">
                        <Play className="h-3.5 w-3.5 fill-current" />
                        MAIN SEKARANG
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <h3 className="text-[15px] font-semibold text-white">{g.title}</h3>
                      <p className="mt-1 line-clamp-2 text-[12px] text-[#8f98a0]">
                        {g.shortDescription}
                      </p>
                    </div>
                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        onClick={() => launchWebGame(g.id)}
                        className="wi-btn-instant flex flex-1 items-center justify-center gap-1.5 rounded-[2px] py-2 text-[12px] font-extrabold"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Main di Tempat
                      </button>
                      <button
                        onClick={() => openGameDetail(g.slug)}
                        className="steam-btn-blue rounded-[2px] px-3 py-2 text-[12px] font-semibold"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activePage === 'detail' && <GameDetailView />}
        {activePage === 'library' && <LibraryView />}
        {activePage === 'analytics' && <AnalyticsView />}
      </main>

      <Footer />
      <MobileBottomNav />

      {/* Overlays */}
      <WebArcadePlayer />
      <CartDrawer />
      <SubmitGameModal />

      {/* Authentic Steam-Style Dark Steel Achievement Unlocked Toast */}
      {achievementToast && (
        <div className="fixed right-4 bottom-16 z-[60] flex w-80 items-center gap-3 border border-[#4c6b8a] bg-[#1b2838] p-3 shadow-[0_0_20px_rgba(0,0,0,0.85)] md:bottom-4">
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-[#2a475e] text-[#66c0f4] hover:bg-[#66c0f4] hover:text-[#171a21]"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Global Utility Toast */}
      {toastMessage && (
        <div className="fixed bottom-16 left-4 z-50 flex items-center gap-2 border border-[#2a475e] bg-[#171a21] px-4 py-2.5 text-[12px] font-medium text-[#c7d5e0] shadow-2xl md:bottom-4">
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
