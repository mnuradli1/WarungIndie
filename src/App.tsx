import React, { Suspense, lazy, useEffect, useState } from 'react';
import { CheckCircle2, Share2 } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { shareGameChallenge } from './lib/communityApi';
import {
  CATALOG_FILTERS,
  findCollectionBySlug,
  type CatalogFilter,
  type CatalogSort,
} from './lib/collections';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { HeroSpotlight } from './components/HeroSpotlight';
import { CatalogSection } from './components/CatalogSection';
import { LatestComments } from './components/LatestComments';
import { GameDetailView } from './components/GameDetailView';
import { LibraryView } from './components/LibraryView';
import { WebArcadePlayer } from './components/WebArcadePlayer';
import { SubmitGameModal } from './components/SubmitGameModal';
import { AfterPlay } from './components/AfterPlay';
import { Footer } from './components/Footer';
import { HOME_TITLE, collectionPageTitle, gamePageTitle } from './lib/route';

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
    toastMessage,
    achievementToast,
    games,
    navigateStore,
    showToast,
  } = useStore();

  const initial = readInitialQuery();
  const [searchQuery, setSearchQuery] = useState(initial.q);
  const [filter, setFilter] = useState<CatalogFilter>(initial.filter);
  const [sortBy, setSortBy] = useState<CatalogSort>(initial.sort);

  const activeCollection = activeCollectionSlug ? findCollectionBySlug(activeCollectionSlug) : undefined;
  const effectiveFilter: CatalogFilter = activeCollection ? activeCollection.filter : filter;
  const searching = searchQuery.trim().length > 0;

  // Sinkronkan filter, pencarian, dan urutan ke query string saat di beranda.
  useEffect(() => {
    if (activePage !== 'store' || activeCollection) return;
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
  }, [activePage, activeCollection, searchQuery, filter, sortBy]);

  // Judul tab mengikuti halaman yang dibuka.
  useEffect(() => {
    const game = activePage === 'detail' ? games.find((g) => g.slug === selectedGameSlug) : undefined;
    document.title = game
      ? gamePageTitle(game)
      : activeCollection
        ? collectionPageTitle(activeCollection.title)
        : activePage === 'library'
          ? 'Pustaka: WarungIndie'
          : activePage === 'analytics'
            ? 'Dasbor: WarungIndie'
            : HOME_TITLE;
  }, [activePage, selectedGameSlug, activeCollection, games]);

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

  const handleSearchFromDetail = (q: string) => {
    setSearchQuery(q);
    setFilter('all');
    navigateStore();
  };

  return (
    <div className="cahaya flex min-h-screen flex-col overflow-x-clip">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-3 md:pt-6">
        {activePage === 'store' && (
          <div className="space-y-10 md:space-y-14">
            {/* Saat mencari atau membuka koleksi SEO, hasil langsung tampil di atas */}
            {!searching && !activeCollection && <HeroSpotlight />}
            {!searching && !activeCollection && <ContinuePlayingStrip />}
            <CatalogSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filter={effectiveFilter}
              onFilterChange={handleFilterChange}
              sortBy={sortBy}
              onSortChange={setSortBy}
              collection={activeCollection}
              onClearCollection={goHome}
            />
            {!searching && <LatestComments />}
          </div>
        )}

        {activePage === 'detail' && <GameDetailView onSearchDeveloper={handleSearchFromDetail} />}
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
            className="pointer-events-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-panel2 text-lampu hover:bg-lampu hover:text-[#1c1305]"
          >
            <Share2 className="h-3.5 w-3.5" />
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
