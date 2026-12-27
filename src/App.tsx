import React, { Suspense, lazy, useEffect, useState } from 'react';
import { CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { shareKartuNyali } from './lib/shareCard';
import { activeStreakCount } from './lib/dailyChallenge';
import {
  CATALOG_FILTERS,
  findCollectionBySlug,
  type CatalogFilter,
  type CatalogSort,
} from './lib/collections';
import { findStudioBySlug } from './lib/studios';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { DailyChallengeCard } from './components/DailyChallengeCard';
import { HeroSpotlight } from './components/HeroSpotlight';
import { MarathonStrip } from './components/MarathonStrip';
import { NewReleasesNotice } from './components/NewReleasesNotice';
import { PartnerShowcase } from './components/PartnerShowcase';
import { TrendingStrip } from './components/TrendingStrip';
import { CatalogSection } from './components/CatalogSection';
import { LatestComments } from './components/LatestComments';
import { GameDetailView } from './components/GameDetailView';
import { LibraryView } from './components/LibraryView';
import { WebArcadePlayer } from './components/WebArcadePlayer';
import { SubmitGameModal } from './components/SubmitGameModal';
import { AfterPlay } from './components/AfterPlay';
import { Footer } from './components/Footer';
import { HOME_TITLE, collectionPageTitle, gamePageTitle, studioPageTitle } from './lib/route';

// Hanya diunduh saat dasbor dibuka.
const AdminView = lazy(() => import('./components/AdminView'));

const VALID_SORTS: CatalogSort[] = ['newest', 'popular', 'device', 'short', 'az'];

function readInitialQuery(): { q: string; filter: CatalogFilter; sort: CatalogSort } {
  if (typeof window === 'undefined') return { q: '', filter: 'all', sort: 'newest' };
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q') ?? '';
  const f = params.get('filter') as CatalogFilter | null;
  const s = params.get('sort') as CatalogSort | null;
  const filter = f && CATALOG_FILTERS.some((x) => x.id === f) ? f : 'all';
  const sort = s && VALID_SORTS.includes(s) ? s : 'newest';
  return { q, filter, sort };
}

const WarungIndieShell: React.FC = () => {
  const {
    activePage,
    selectedGameSlug,
    activeCollectionSlug,
    activeStudioSlug,
    toastMessage,
    achievementToast,
    games,
    library,
    streak,
    getGameAchievementProgress,
    navigateStore,
    showToast,
  } = useStore();

  const initial = readInitialQuery();
  const [searchQuery, setSearchQuery] = useState(initial.q);
  const [filter, setFilter] = useState<CatalogFilter>(initial.filter);
  const [sortBy, setSortBy] = useState<CatalogSort>(initial.sort);

  const activeCollection = activeCollectionSlug ? findCollectionBySlug(activeCollectionSlug) : undefined;
  const activeStudio = activeStudioSlug ? findStudioBySlug(games, activeStudioSlug) : undefined;
  const effectiveFilter: CatalogFilter = activeCollection ? activeCollection.filter : filter;
  const searching = searchQuery.trim().length > 0;

  // Sinkronkan filter, pencarian, dan urutan ke query string saat di beranda utama.
  useEffect(() => {
    if (activePage !== 'store' || activeCollection || activeStudio) return;
    const params = new URLSearchParams();
    const q = searchQuery.trim();
    if (q) params.set('q', q);
    if (filter !== 'all') params.set('filter', filter);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    const qs = params.toString();
    const target = `/${qs ? `?${qs}` : ''}`;
    const current = window.location.pathname + window.location.search;
    if (current !== target) {
      window.history.replaceState(window.history.state, '', target);
    }
  }, [activePage, activeCollection, activeStudio, searchQuery, filter, sortBy]);

  // Judul tab mengikuti halaman yang dibuka.
  useEffect(() => {
    const game = activePage === 'detail' ? games.find((g) => g.slug === selectedGameSlug) : undefined;
    document.title = game
      ? gamePageTitle(game)
      : activeCollection
        ? collectionPageTitle(activeCollection.title)
        : activeStudio
          ? studioPageTitle(activeStudio.name)
          : activePage === 'library'
            ? 'Pustaka: WarungIndie'
            : activePage === 'analytics'
              ? 'Dasbor: WarungIndie'
              : HOME_TITLE;
  }, [activePage, selectedGameSlug, activeCollection, activeStudio, games]);

  const goHome = () => {
    setSearchQuery('');
    setFilter('all');
    setSortBy('newest');
    navigateStore();
  };

  const handleFilterChange = (next: CatalogFilter) => {
    setFilter(next);
    if (activeCollection) navigateStore();
  };

  const showHomeHero = !searching && !activeCollection && !activeStudio;

  return (
    <div className="cahaya flex min-h-screen flex-col overflow-x-clip">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-3 md:pt-6">
        {activePage === 'store' && (
          <div className="space-y-10 md:space-y-14">
            {showHomeHero && <NewReleasesNotice />}
            {showHomeHero && <HeroSpotlight />}
            {showHomeHero && <ContinuePlayingStrip />}
            {showHomeHero && <DailyChallengeCard />}
            {showHomeHero && <TrendingStrip />}
            {showHomeHero && <MarathonStrip />}
            <CatalogSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filter={effectiveFilter}
              onFilterChange={handleFilterChange}
              sortBy={sortBy}
              onSortChange={setSortBy}
              collection={activeCollection}
              studio={activeStudio}
              onClearSpecial={goHome}
            />
            {showHomeHero && <PartnerShowcase />}
            {!searching && <LatestComments />}
          </div>
        )}

        {activePage === 'detail' && <GameDetailView />}
        {activePage === 'library' && <LibraryView />}
        {activePage === 'analytics' && (
          <Suspense fallback={null}>
            <AdminView />
          </Suspense>
        )}
      </main>

      <Footer />
      <MobileBottomNav onHome={goHome} />

      {/* Overlays */}
      <WebArcadePlayer />
      <SubmitGameModal />
      <AfterPlay />

      {/* Pencapaian baru */}
      {achievementToast && (
        <div className="pointer-events-none fixed right-4 bottom-20 z-[60] flex w-80 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl bg-panel2 p-3 shadow-[0_0_20px_rgba(0,0,0,0.85)] md:bottom-4 [@media(max-height:520px)]:top-24 [@media(max-height:520px)]:right-1/2 [@media(max-height:520px)]:bottom-auto [@media(max-height:520px)]:translate-x-1/2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-lampu/50 bg-kayu text-2xl">
            {achievementToast.achievement.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-mono-tech text-[13px] font-bold text-lampu">
              Pencapaian terbuka
            </div>
            <div className="truncate text-[13px] font-semibold text-krem">
              {achievementToast.achievement.title}
            </div>
            <div className="truncate text-[13px] text-redup">
              {achievementToast.gameTitle}
            </div>
          </div>
          <button
            type="button"
            title="Bagikan Kartu Nyali"
            aria-label="Bagikan Kartu Nyali"
            onClick={async () => {
              const g = games.find((x) => x.title === achievementToast.gameTitle);
              if (!g) return;
              const ach = getGameAchievementProgress(g.id);
              const mode = await shareKartuNyali({
                game: g,
                playtimeMinutes: Math.round((library[g.id]?.playtimeSeconds ?? 0) / 60),
                achievementTitle: achievementToast.achievement.title,
                unlockedCount: ach.unlocked,
                totalAchievements: ach.total,
                streakDays: activeStreakCount(streak),
              });
              showToast(
                mode === 'shared'
                  ? 'Kartu Nyali dibagikan!'
                  : mode === 'downloaded'
                    ? 'Kartu Nyali diunduh (PNG)'
                    : 'Gagal membuat Kartu Nyali'
              );
            }}
            className="pointer-events-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-panel text-lampu hover:bg-lampu hover:text-[#1c1305]"
          >
            <ImageIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Notifikasi singkat */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 z-[60] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-panel2 px-4 py-2.5 text-[15px] font-medium text-krem shadow-[0_8px_30px_rgba(0,0,0,0.7)] md:bottom-6">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-lampu" />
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
