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
import { readCustomPlaylistFromUrl, type CustomPlaylist } from './lib/customPlaylist';
import { findStudioBySlug } from './lib/studios';
import { useGamepadNav } from './lib/useGamepadNav';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { HeroSpotlight } from './components/HeroSpotlight';
import { NewReleasesNotice } from './components/NewReleasesNotice';
import { PartnerShowcase } from './components/PartnerShowcase';
import { TonightHub } from './components/TonightHub';
import { TrendingStrip } from './components/TrendingStrip';
import { CatalogSection } from './components/CatalogSection';
import { HomeSeoFaq } from './components/HomeSeoFaq';
import { LatestComments } from './components/LatestComments';
import { GameDetailView } from './components/GameDetailView';
import { LibraryView } from './components/LibraryView';
import { WebArcadePlayer } from './components/WebArcadePlayer';
import { SubmitGameModal } from './components/SubmitGameModal';
import { AuthModal } from './components/AuthModal';
import { AfterPlay } from './components/AfterPlay';
import { Footer } from './components/Footer';
import { HOME_TITLE, collectionPageTitle, gamePageTitle, studioPageTitle, urlForPage } from './lib/route';
import { SITE_URL } from './lib/seoData';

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
    activePlayerGameId,
    authModalOpen,
    submitModalOpen,
    closeAuthModal,
    setSubmitModalOpen,
    toastMessage,
    achievementToast,
    games,
    library,
    streak,
    getGameAchievementProgress,
    navigateStore,
    showToast,
    t,
  } = useStore();

  const initial = readInitialQuery();
  const [searchQuery, setSearchQuery] = useState(initial.q);
  const [filter, setFilter] = useState<CatalogFilter>(initial.filter);
  const [sortBy, setSortBy] = useState<CatalogSort>(initial.sort);
  const [customPlaylist, setCustomPlaylist] = useState<CustomPlaylist | null>(() =>
    readCustomPlaylistFromUrl(games)
  );

  const activeCollection = activeCollectionSlug ? findCollectionBySlug(activeCollectionSlug) : undefined;
  const activeStudio = activeStudioSlug ? findStudioBySlug(games, activeStudioSlug) : undefined;
  const effectiveFilter: CatalogFilter = activeCollection ? activeCollection.filter : filter;
  const searching = searchQuery.trim().length > 0;

  useGamepadNav({
    disabled: Boolean(activePlayerGameId),
    onConnected: () =>
      showToast(t('Gamepad terhubung — gunakan D-Pad, A untuk buka, B kembali', 'Gamepad connected — use D-Pad, A to select, B to go back')),
    onBack: () => {
      if (authModalOpen) closeAuthModal();
      else if (submitModalOpen) setSubmitModalOpen(false);
      else if (activePage !== 'store') navigateStore();
    },
  });

  // Sinkronkan filter, pencarian, dan urutan ke query string saat di beranda utama.
  useEffect(() => {
    if (activePage !== 'store' || activeCollection || activeStudio || customPlaylist) return;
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
  }, [activePage, activeCollection, activeStudio, customPlaylist, searchQuery, filter, sortBy]);

  // Judul tab, meta description, & canonical mengikuti halaman yang dibuka (SPA SEO).
  useEffect(() => {
    const game = activePage === 'detail' ? games.find((g) => g.slug === selectedGameSlug) : undefined;
    document.title = game
      ? gamePageTitle(game)
      : customPlaylist
        ? `${customPlaylist.title || 'Playlist Horor'} | WarungIndie`
        : activeCollection
          ? collectionPageTitle(activeCollection.title)
          : activeStudio
            ? studioPageTitle(activeStudio.name)
            : activePage === 'library'
              ? 'Pustaka: WarungIndie'
              : activePage === 'analytics'
                ? 'Dasbor: WarungIndie'
                : HOME_TITLE;

    const desc = game
      ? game.shortDescription
      : activeCollection
        ? activeCollection.description
        : activeStudio
          ? activeStudio.bio
          : `Mainkan ${games.length} game horor indie Indonesia gratis langsung di browser HP & PC tanpa download atau install.`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);

    const canonicalUrl = game
      ? `${SITE_URL}${urlForPage(`#game/${game.slug}`)}`
      : activeCollection
        ? `${SITE_URL}${urlForPage(`#koleksi/${activeCollection.slug}`)}`
        : activeStudio
          ? `${SITE_URL}${urlForPage(`#studio/${activeStudio.slug}`)}`
          : `${SITE_URL}/`;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);
  }, [activePage, selectedGameSlug, activeCollection, activeStudio, customPlaylist, games]);

  const goHome = () => {
    setSearchQuery('');
    setFilter('all');
    setSortBy('newest');
    setCustomPlaylist(null);
    if (window.location.search.includes('daftar=')) {
      window.history.replaceState(window.history.state, '', '/');
    }
    navigateStore();
  };

  const handleFilterChange = (next: CatalogFilter) => {
    setFilter(next);
    if (activeCollection) navigateStore();
  };

  const showHomeHero = !searching && !activeCollection && !activeStudio && !customPlaylist;

  return (
    <div className="cahaya flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#katalog"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-lampu focus:px-4 focus:py-2 focus:text-[14px] focus:font-bold focus:text-[#1c1305]"
      >
        {t('Langsung ke katalog game', 'Skip to game catalog')}
      </a>

      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-3 md:pt-6">
        {activePage === 'store' && (
          <div className="space-y-8 md:space-y-12">
            {showHomeHero && <NewReleasesNotice />}
            {showHomeHero && <HeroSpotlight />}
            {showHomeHero && <ContinuePlayingStrip />}
            {showHomeHero && <TonightHub />}
            {showHomeHero && <TrendingStrip />}
            <CatalogSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filter={effectiveFilter}
              onFilterChange={handleFilterChange}
              sortBy={sortBy}
              onSortChange={setSortBy}
              collection={activeCollection}
              studio={activeStudio}
              customPlaylist={customPlaylist}
              onClearSpecial={goHome}
            />
            {showHomeHero && <PartnerShowcase />}
            {!searching && <LatestComments />}
            {showHomeHero && <HomeSeoFaq />}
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
      <AuthModal />
      <AfterPlay />

      {/* Pencapaian baru */}
      {achievementToast && (
        <div className="pointer-events-none fixed right-4 bottom-20 z-[60] flex w-80 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl bg-panel2 p-3 shadow-[0_0_20px_rgba(0,0,0,0.85)] md:bottom-4 [@media(max-height:520px)]:top-24 [@media(max-height:520px)]:right-1/2 [@media(max-height:520px)]:bottom-auto [@media(max-height:520px)]:translate-x-1/2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-lampu/50 bg-kayu text-2xl">
            {achievementToast.achievement.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-mono-tech text-[13px] font-bold text-lampu">
              {t('Pencapaian terbuka', 'Achievement unlocked')}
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
