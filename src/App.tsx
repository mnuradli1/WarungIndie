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
import { AchievementMark } from './components/AchievementMark';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { CuratedShelves } from './components/CuratedShelves';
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
import { PublicProfileView } from './components/PublicProfileView';
import { WebArcadePlayer } from './components/WebArcadePlayer';
import { SubmitGameModal } from './components/SubmitGameModal';
import { AuthModal } from './components/AuthModal';
import { AfterPlay } from './components/AfterPlay';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BackToTop } from './components/BackToTop';
import { CommandPalette } from './components/CommandPalette';
import { ShortcutsModal } from './components/ShortcutsModal';
import { HOME_TITLE, collectionPageTitle, gamePageTitle, profilePageTitle, studioPageTitle, urlForPage } from './lib/route';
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
    activeProfileUsername,
    activePlayerGameId,
    authModalOpen,
    submitModalOpen,
    commandPaletteOpen,
    setCommandPaletteOpen,
    shortcutsOpen,
    setShortcutsOpen,
    catalogQueryRequest,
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
      if (commandPaletteOpen) setCommandPaletteOpen(false);
      else if (shortcutsOpen) setShortcutsOpen(false);
      else if (authModalOpen) closeAuthModal();
      else if (submitModalOpen) setSubmitModalOpen(false);
      else if (activePage !== 'store') navigateStore();
    },
  });

  // Pintasan global ala Steam/studio: Ctrl+K / Cmd+K (Command Palette) & '?' (Daftar Pintasan)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (activePlayerGameId) return;
        e.preventDefault();
        setShortcutsOpen(false);
        setCommandPaletteOpen(!commandPaletteOpen);
        return;
      }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (activePlayerGameId) return;
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        setCommandPaletteOpen(false);
        setShortcutsOpen(!shortcutsOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePlayerGameId, commandPaletteOpen, shortcutsOpen, setCommandPaletteOpen, setShortcutsOpen]);

  // Terima permintaan cari tag dari halaman detail game (Genre/Tag Pills)
  useEffect(() => {
    if (!catalogQueryRequest) return;
    setCustomPlaylist(null);
    setFilter('all');
    setSearchQuery(catalogQueryRequest.query);
  }, [catalogQueryRequest]);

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
            : activePage === 'profile' && activeProfileUsername
              ? profilePageTitle(activeProfileUsername)
              : activePage === 'library'
                ? 'Pustaka: WarungIndie'
                : activePage === 'analytics'
                  ? 'Dasbor: WarungIndie'
                  : HOME_TITLE;

    const desc = game
      ? game.shortDescription
      : activePage === 'profile' && activeProfileUsername
        ? `Profil pemain @${activeProfileUsername} di WarungIndie — lihat game favorit, jam main, dan pencapaian yang berhasil dibuka.`
        : activeCollection
          ? activeCollection.description
          : activeStudio
            ? activeStudio.bio
            : `Mainkan ${games.length} game indie Indonesia gratis langsung di browser HP & PC tanpa download atau install.`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);

    const canonicalUrl = game
      ? `${SITE_URL}${urlForPage(`#game/${game.slug}`)}`
      : activePage === 'profile' && activeProfileUsername
        ? `${SITE_URL}${urlForPage(`#u/${activeProfileUsername}`)}`
        : activeCollection
          ? `${SITE_URL}${urlForPage(`#koleksi/${activeCollection.slug}`)}`
          : activeStudio
            ? `${SITE_URL}${urlForPage(`#studio/${activeStudio.slug}`)}`
            : `${SITE_URL}/`;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);
  }, [activePage, selectedGameSlug, activeCollection, activeStudio, activeProfileUsername, customPlaylist, games]);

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

      <main className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-4 pt-3 md:pt-5">
        {activePage === 'store' && (
          <div className="min-w-0 space-y-7 md:space-y-10">
            {showHomeHero && <NewReleasesNotice />}
            {showHomeHero && <ContinuePlayingStrip />}
            {showHomeHero && <HeroSpotlight />}
            {showHomeHero && <CuratedShelves />}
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
            {showHomeHero && <TonightHub />}
            {showHomeHero && <TrendingStrip />}
            {showHomeHero && <PartnerShowcase />}
            {!searching && <LatestComments />}
            {showHomeHero && <HomeSeoFaq />}
          </div>
        )}

        {activePage === 'detail' && <GameDetailView />}
        {activePage === 'library' && <LibraryView />}
        {activePage === 'profile' && activeProfileUsername && (
          <PublicProfileView username={activeProfileUsername} />
        )}
        {activePage === 'analytics' && (
          <Suspense fallback={null}>
            <AdminView />
          </Suspense>
        )}
      </main>

      <Footer />
      <BackToTop />
      <MobileBottomNav onHome={goHome} />

      {/* Overlays */}
      <WebArcadePlayer />
      <SubmitGameModal />
      <AuthModal />
      <AfterPlay />
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenShortcuts={() => {
          setCommandPaletteOpen(false);
          setShortcutsOpen(true);
        }}
      />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {/* Pencapaian baru dengan kilau rarity */}
      {achievementToast && (() => {
        const rarity = achievementToast.achievement.rarity;
        const rarityRing =
          rarity === 'Legendaris'
            ? 'border-lampu shadow-[0_0_28px_rgba(245,177,61,0.4)]'
            : rarity === 'Epik'
              ? 'border-[#b983ff] shadow-[0_0_24px_rgba(185,131,255,0.3)]'
              : rarity === 'Langka'
                ? 'border-[#5ec2ff] shadow-[0_0_22px_rgba(94,194,255,0.25)]'
                : 'border-garis shadow-[0_0_20px_rgba(0,0,0,0.85)]';
        return (
          <div
            data-achievement=""
            role="status"
            aria-live="polite"
            className={`wi-pop-in pointer-events-none fixed right-4 bottom-20 z-[60] flex w-80 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border bg-panel2/95 p-3 backdrop-blur-md md:bottom-4 [@media(max-height:520px)]:top-24 [@media(max-height:520px)]:right-1/2 [@media(max-height:520px)]:bottom-auto [@media(max-height:520px)]:translate-x-1/2 ${rarityRing}`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-lampu/50 bg-kayu text-2xl">
              <AchievementMark achievement={achievementToast.achievement} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-mono-tech text-[12px] font-bold text-lampu">
                <span>{t('Pencapaian terbuka', 'Achievement unlocked')}</span>
                <span className="rounded-full bg-kayu/80 px-1.5 py-0.5 text-[10px] uppercase text-krem">
                  {rarity}
                </span>
              </div>
              <div className="truncate text-[14px] font-bold text-krem">
                {achievementToast.achievement.title}
              </div>
              <div className="truncate text-[12px] text-redup">
                {achievementToast.gameTitle}
              </div>
            </div>
            <button
              type="button"
              title={t('Bagikan Kartu Nyali', 'Share Courage Card')}
              aria-label={t('Bagikan Kartu Nyali', 'Share Courage Card')}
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
                    ? t('Kartu Nyali dibagikan!', 'Courage Card shared!')
                    : mode === 'downloaded'
                      ? t('Kartu Nyali diunduh (PNG)', 'Courage Card downloaded (PNG)')
                      : t('Gagal membuat Kartu Nyali', 'Failed to create Courage Card')
                );
              }}
              className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-panel text-lampu transition hover:bg-lampu hover:text-[#1c1305]"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </div>
        );
      })()}

      {/* Notifikasi singkat */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="wi-pop-in fixed bottom-20 left-1/2 z-[60] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-garis/60 bg-panel2/95 px-4 py-2.5 text-[15px] font-medium text-krem shadow-[0_8px_30px_rgba(0,0,0,0.75)] backdrop-blur-md md:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-lampu" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <WarungIndieShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}

export default App;
