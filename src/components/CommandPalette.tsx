import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Clock,
  CornerDownLeft,
  Dices,
  Globe,
  Heart,
  Keyboard,
  Layers,
  Library,
  Play,
  Search,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { compareByNewest } from '../data/games';
import {
  CURATED_COLLECTIONS,
  getCollectionGames,
  type CuratedCollection,
} from '../lib/collections';
import { orientationLabel, prefetchGameUrl } from '../lib/device';
import { getStudios, type StudioProfile } from '../lib/studios';
import { thumb } from '../lib/thumb';
import { useFocusTrap } from '../lib/useFocusTrap';
import type { Game } from '../types/game';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenShortcuts: () => void;
}

interface QuickActionDef {
  id: string;
  labelId: string;
  labelEn: string;
  descId: string;
  descEn: string;
  keywords: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

type PaletteItem =
  | { kind: 'game'; key: string; game: Game; isRecent: boolean }
  | { kind: 'action'; key: string; action: QuickActionDef }
  | { kind: 'collection'; key: string; collection: CuratedCollection; gameCount: number }
  | { kind: 'studio'; key: string; studio: StudioProfile };

const KBD_CLS =
  'inline-flex items-center rounded border border-garis bg-panel px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none text-lampu shadow-xs';

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onOpenShortcuts,
}) => {
  const {
    games,
    recentlyPlayed,
    deviceClass,
    lang,
    t,
    openGameDetail,
    launchWebGame,
    launchRandomWebGame,
    navigateLibrary,
    navigateWishlist,
    navigateCollection,
    navigateStudio,
    toggleLang,
    setSubmitModalOpen,
  } = useStore();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  useFocusTrap(panelRef, open);

  // Reset state & auto-focus input every time the palette opens
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const normalizedQuery = query.trim().toLowerCase();
  const queryTokens = useMemo(
    () => (normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : []),
    [normalizedQuery]
  );

  const studios = useMemo(() => getStudios(games), [games]);

  const collectionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const col of CURATED_COLLECTIONS) {
      map.set(col.slug, getCollectionGames(col, games).length);
    }
    return map;
  }, [games]);

  const quickActions = useMemo<QuickActionDef[]>(
    () => [
      {
        id: 'random-game',
        labelId: 'Main Game Acak',
        labelEn: 'Play Random Game',
        descId: 'Langsung luncurkan horor yang cocok dengan perangkatmu',
        descEn: 'Instantly launch a horror game suited for your device',
        keywords: 'main game acak random shuffle kejutan surprise cepat play',
        icon: Dices,
        run: () => {
          onClose();
          launchRandomWebGame(true);
        },
      },
      {
        id: 'library',
        labelId: 'Buka Pustaka & Pencapaian',
        labelEn: 'Open Library & Achievements',
        descId: 'Lihat riwayat main, progres trofi, dan simpanan lokal',
        descEn: 'View play history, trophy progress, and local saves',
        keywords: 'pustaka library pencapaian achievement trofi riwayat koleksi saya',
        icon: Library,
        run: () => {
          onClose();
          navigateLibrary();
        },
      },
      {
        id: 'wishlist',
        labelId: 'Buka Wishlist',
        labelEn: 'Open Wishlist',
        descId: 'Daftar game horor yang kamu simpan untuk nanti',
        descEn: 'Horror games you bookmarked to play later',
        keywords: 'wishlist simpan favorit bookmark daftar ingin',
        icon: Heart,
        run: () => {
          onClose();
          navigateWishlist();
        },
      },
      {
        id: 'toggle-lang',
        labelId: 'Ganti Bahasa ID/EN',
        labelEn: 'Switch Language ID/EN',
        descId: lang === 'en' ? 'Beralih ke Bahasa Indonesia' : 'Beralih ke tampilan Bahasa Inggris',
        descEn: lang === 'en' ? 'Switch interface to Bahasa Indonesia' : 'Switch interface to English',
        keywords: 'ganti bahasa language english indonesia id en translate terjemah',
        badge: lang === 'en' ? 'EN → ID' : 'ID → EN',
        icon: Globe,
        run: () => {
          toggleLang();
          onClose();
        },
      },
      {
        id: 'shortcuts',
        labelId: 'Pintasan Keyboard',
        labelEn: 'Keyboard Shortcuts',
        descId: 'Lihat daftar lengkap tombol cepat etalase, player, & gamepad',
        descEn: 'View full shortcut list for storefront, player, & gamepad',
        keywords: 'pintasan keyboard shortcut hotkey bantuan help tombol kontrol gamepad',
        badge: '?',
        icon: Keyboard,
        run: () => {
          onClose();
          onOpenShortcuts();
        },
      },
      {
        id: 'submit-game',
        labelId: 'Kirim Game Kamu',
        labelEn: 'Submit Your Game',
        descId: 'Daftarkan karya game indie buatanmu ke etalase WarungIndie',
        descEn: 'Submit your indie game to the WarungIndie catalog',
        keywords: 'kirim submit upload daftar developer dev studio partner indie',
        icon: UploadCloud,
        run: () => {
          onClose();
          setSubmitModalOpen(true);
        },
      },
    ],
    [
      lang,
      onClose,
      onOpenShortcuts,
      launchRandomWebGame,
      navigateLibrary,
      navigateWishlist,
      toggleLang,
      setSubmitModalOpen,
    ]
  );

  // 1. Games section: top 5 recent/newest when empty, up to 8 ranked matches when searching
  const gameItems = useMemo<Array<Extract<PaletteItem, { kind: 'game' }>>>(() => {
    if (!normalizedQuery) {
      const picked: Array<Extract<PaletteItem, { kind: 'game' }>> = [];
      const seen = new Set<string>();
      const byId = new Map(games.map((g) => [g.id, g]));

      for (const entry of recentlyPlayed) {
        const g = byId.get(entry.gameId);
        if (g && !seen.has(g.id)) {
          seen.add(g.id);
          picked.push({ kind: 'game', key: `game:${g.id}`, game: g, isRecent: true });
        }
        if (picked.length >= 5) break;
      }

      if (picked.length < 5) {
        const newest = [...games].sort(compareByNewest);
        for (const g of newest) {
          if (seen.has(g.id)) continue;
          seen.add(g.id);
          picked.push({ kind: 'game', key: `game:${g.id}`, game: g, isRecent: false });
          if (picked.length >= 5) break;
        }
      }
      return picked;
    }

    const scored: Array<{ game: Game; score: number }> = [];
    for (const g of games) {
      const titleLower = g.title.toLowerCase();
      const subtitleLower = g.subtitle.toLowerCase();
      const devLower = g.developer.toLowerCase();
      const tagsText = [...g.genres, ...g.tags].join(' ').toLowerCase();
      const haystack = `${titleLower} ${subtitleLower} ${devLower} ${tagsText}`;

      if (!queryTokens.every((tok) => haystack.includes(tok))) continue;

      let score = 0;
      if (titleLower === normalizedQuery) score += 120;
      else if (titleLower.startsWith(normalizedQuery)) score += 70;
      else if (titleLower.includes(normalizedQuery)) score += 45;
      if (subtitleLower.includes(normalizedQuery)) score += 20;
      if (tagsText.includes(normalizedQuery)) score += 16;
      if (devLower.includes(normalizedQuery)) score += 12;

      scored.push({ game: g, score });
    }

    scored.sort((a, b) => b.score - a.score || compareByNewest(a.game, b.game));
    return scored.slice(0, 8).map(({ game }) => ({
      kind: 'game',
      key: `game:${game.id}`,
      game,
      isRecent: false,
    }));
  }, [games, recentlyPlayed, normalizedQuery, queryTokens]);

  // 2. Quick Actions section
  const actionItems = useMemo<Array<Extract<PaletteItem, { kind: 'action' }>>>(() => {
    const matched = !normalizedQuery
      ? quickActions
      : quickActions.filter((a) => {
          const hay = `${a.labelId} ${a.labelEn} ${a.descId} ${a.descEn} ${a.keywords}`.toLowerCase();
          return queryTokens.every((tok) => hay.includes(tok));
        });
    return matched.map((action) => ({
      kind: 'action',
      key: `action:${action.id}`,
      action,
    }));
  }, [quickActions, normalizedQuery, queryTokens]);

  // 3. Curated Collections & Studios
  const collectionItems = useMemo<Array<Extract<PaletteItem, { kind: 'collection' }>>>(() => {
    const list = !normalizedQuery
      ? CURATED_COLLECTIONS.slice(0, 3)
      : CURATED_COLLECTIONS.filter((col) => {
          const hay = `${col.shortLabel} ${col.heading} ${col.title} ${col.description} ${col.slug} koleksi collection`.toLowerCase();
          return queryTokens.every((tok) => hay.includes(tok));
        }).slice(0, 5);
    return list.map((collection) => ({
      kind: 'collection',
      key: `col:${collection.slug}`,
      collection,
      gameCount: collectionCounts.get(collection.slug) ?? 0,
    }));
  }, [normalizedQuery, queryTokens, collectionCounts]);

  const studioItems = useMemo<Array<Extract<PaletteItem, { kind: 'studio' }>>>(() => {
    if (!normalizedQuery) return [];
    return studios
      .filter((st) => {
        const hay = `${st.name} ${st.bio} ${st.slug} studio developer pembuat`.toLowerCase();
        return queryTokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 4)
      .map((studio) => ({
        kind: 'studio',
        key: `studio:${studio.slug}`,
        studio,
      }));
  }, [studios, normalizedQuery, queryTokens]);

  // Unified flat list for keyboard navigation
  const allItems = useMemo<PaletteItem[]>(
    () => [...gameItems, ...actionItems, ...collectionItems, ...studioItems],
    [gameItems, actionItems, collectionItems, studioItems]
  );

  // Reset highlight index when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery]);

  const safeActiveIndex =
    allItems.length === 0 ? -1 : Math.min(Math.max(activeIndex, 0), allItems.length - 1);
  const activeItem = safeActiveIndex >= 0 ? allItems[safeActiveIndex] : null;

  // Prefetch highlighted game URL so launching feels instant
  useEffect(() => {
    if (!open || !activeItem) return;
    if (activeItem.kind === 'game' && activeItem.game.playUrl) {
      prefetchGameUrl(activeItem.game.playUrl);
    }
  }, [open, activeItem]);

  // Keep highlighted row visible when navigating with arrow keys
  useEffect(() => {
    if (!open || safeActiveIndex < 0) return;
    const node = itemRefs.current[safeActiveIndex];
    node?.scrollIntoView({ block: 'nearest' });
  }, [open, safeActiveIndex]);

  const executeItem = useCallback(
    (item: PaletteItem, directPlay = false) => {
      if (item.kind === 'game') {
        onClose();
        if (directPlay && item.game.playUrl) {
          launchWebGame(item.game.id);
        } else {
          openGameDetail(item.game.slug);
        }
        return;
      }
      if (item.kind === 'action') {
        item.action.run();
        return;
      }
      if (item.kind === 'collection') {
        onClose();
        navigateCollection(item.collection.slug);
        return;
      }
      if (item.kind === 'studio') {
        onClose();
        navigateStudio(item.studio.slug);
      }
    },
    [onClose, launchWebGame, openGameDetail, navigateCollection, navigateStudio]
  );

  // Keyboard navigation while open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (allItems.length > 0) {
          setActiveIndex((prev) => (prev + 1) % allItems.length);
        }
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (allItems.length > 0) {
          setActiveIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
        }
        return;
      }
      if (e.key === 'Enter') {
        const target = e.target as HTMLElement | null;
        // Let explicit header buttons (Clear / Close) perform their native click on Enter
        if (target?.closest('[data-palette-header-btn="true"]')) return;
        if (activeItem) {
          e.preventDefault();
          e.stopPropagation();
          executeItem(activeItem, e.shiftKey);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose, allItems.length, activeItem, executeItem]);

  if (!open) return null;

  // Offsets into the flat `allItems` array for each visual section
  const gamesOffset = 0;
  const actionsOffset = gameItems.length;
  const collectionsOffset = actionsOffset + actionItems.length;
  const studiosOffset = collectionsOffset + collectionItems.length;

  const placeholderText = t(
    `Cari ${games.length} game, koleksi, studio, atau aksi…`,
    `Search ${games.length} games, collections, studios, or actions…`
  );

  const activeDescendantId =
    safeActiveIndex >= 0 ? `cmd-palette-item-${safeActiveIndex}` : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Peluncur Cepat WarungIndie', 'WarungIndie Quick Launcher')}
      onClick={onClose}
      className="fixed inset-0 z-[75] flex items-start justify-center overflow-y-auto bg-black/75 px-3 pt-[max(1rem,7vh)] pb-4 backdrop-blur-md sm:px-4 sm:pt-[11vh]"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="wi-pop-in flex max-h-[84dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-garis/80 bg-malam shadow-[0_28px_80px_-14px_rgba(0,0,0,0.9)] ring-1 ring-lampu/15"
      >
        {/* Warm studio top filament */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full shrink-0 bg-linear-to-r from-transparent via-lampu/75 to-transparent"
        />

        {/* Search Input Header */}
        <div className="flex shrink-0 items-center gap-2 border-b border-garis/60 bg-kayu/95 px-3.5 py-2.5 sm:px-4">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-lampu" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholderText}
            aria-label={placeholderText}
            role="combobox"
            aria-expanded={open}
            aria-controls="command-palette-listbox"
            aria-autocomplete="list"
            aria-activedescendant={activeDescendantId}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-krem placeholder:text-redup/80 focus:outline-none sm:text-[16px]"
          />
          {query && (
            <button
              type="button"
              data-palette-header-btn="true"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={t('Bersihkan pencarian', 'Clear search')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-redup transition hover:bg-panel hover:text-krem"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            data-palette-header-btn="true"
            onClick={onClose}
            aria-label={t('Tutup Quick Launcher', 'Close Quick Launcher')}
            className="flex h-10 shrink-0 items-center justify-center gap-1 rounded-lg border border-garis/60 bg-panel px-2.5 text-[11px] font-bold text-redup transition hover:border-lampu/40 hover:bg-panel2 hover:text-krem"
          >
            <span className="font-mono">ESC</span>
          </button>
        </div>

        {/* Scrollable Results List */}
        <div
          id="command-palette-listbox"
          role="listbox"
          aria-label={t('Hasil peluncur cepat', 'Quick launcher results')}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 py-2 sm:px-3"
        >
          {allItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-garis/60 bg-panel text-redup">
                <Search className="h-5 w-5" />
              </div>
              <p className="mt-3 text-[15px] font-semibold text-krem">
                {t(`Tidak ada hasil untuk "${query.trim()}"`, `No results for "${query.trim()}"`)}
              </p>
              <p className="mt-1 max-w-sm text-[13px] text-redup">
                {t(
                  'Coba kata kunci lain seperti "3D", "CCTV", "pos ronda", "koleksi", atau luncurkan game acak.',
                  'Try another keyword like "3D", "CCTV", "folklore", "collection", or launch a random game.'
                )}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="btn-2 inline-flex min-h-[40px] items-center rounded-xl border border-garis/60 px-4 text-[13px] font-semibold"
                >
                  {t('Reset Pencarian', 'Reset Search')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    launchRandomWebGame(true);
                  }}
                  className="btn-main inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-[13px] font-bold"
                >
                  <Dices className="h-4 w-4" />
                  {t('Main Game Acak', 'Play Random Game')}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pb-1">
              {/* SECTION 1: GAMES */}
              {gameItems.length > 0 && (
                <section aria-label={t('Game', 'Games')}>
                  <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
                    <span className="text-[11px] font-bold tracking-[0.12em] text-redup uppercase">
                      {normalizedQuery
                        ? t('Game', 'Games')
                        : recentlyPlayed.length > 0
                          ? t('Terakhir Dimainkan & Terbaru', 'Recently Played & Newest')
                          : t('Rilis Terbaru', 'Newest Releases')}
                    </span>
                    <span className="text-[11px] text-redup/80">
                      {normalizedQuery
                        ? t(`${gameItems.length} cocok`, `${gameItems.length} matched`)
                        : t('Shift+Enter langsung main', 'Shift+Enter to play')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {gameItems.map((item, localIdx) => {
                      const idx = gamesOffset + localIdx;
                      const isActive = idx === safeActiveIndex;
                      const g = item.game;
                      const orient = orientationLabel(g, deviceClass, lang);

                      return (
                        <div
                          key={item.key}
                          id={`cmd-palette-item-${idx}`}
                          ref={(el) => {
                            itemRefs.current[idx] = el;
                          }}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => {
                            setActiveIndex(idx);
                            prefetchGameUrl(g.playUrl);
                          }}
                          className={`group flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition sm:gap-3 sm:px-2.5 ${
                            isActive
                              ? 'bg-panel2/95 ring-1 ring-lampu/50 shadow-sm'
                              : 'ring-1 ring-transparent hover:bg-panel/80'
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => executeItem(item, false)}
                            className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
                          >
                            <img
                              src={thumb(g.coverImage)}
                              alt=""
                              loading="lazy"
                              className="h-11 w-[72px] shrink-0 rounded-lg bg-kayu object-cover ring-1 ring-garis/60"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`truncate text-[14px] font-bold ${
                                    isActive ? 'text-lampu' : 'text-krem'
                                  }`}
                                >
                                  {g.title}
                                </span>
                                {item.isRecent && !normalizedQuery && (
                                  <span className="shrink-0 rounded bg-lampu/15 px-1.5 py-0.5 text-[10px] font-bold text-lampu">
                                    {t('Riwayat', 'Recent')}
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-redup">
                                <span className="rounded bg-kayu/90 px-1.5 py-0.5 text-[11px] font-semibold text-teks/90 ring-1 ring-garis/50">
                                  {orient}
                                </span>
                                <span className="inline-flex items-center gap-1 truncate">
                                  <Clock className="h-3 w-3 shrink-0 text-redup/80" />
                                  {g.estimatedDuration}
                                </span>
                                <span className="hidden truncate text-redup/75 sm:inline">
                                  · {g.developer}
                                </span>
                              </div>
                            </div>
                          </button>

                          {g.playUrl ? (
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onClose();
                                launchWebGame(g.id);
                              }}
                              aria-label={t(`Main langsung ${g.title}`, `Play ${g.title} now`)}
                              title={t('Main Langsung (Shift+Enter)', 'Play Now (Shift+Enter)')}
                              className="btn-main inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[12px] font-bold sm:px-3"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" />
                              <span className="hidden sm:inline">{t('Main', 'Play')}</span>
                            </button>
                          ) : (
                            <span
                              aria-hidden="true"
                              className={`hidden shrink-0 items-center text-[11px] sm:inline-flex ${
                                isActive ? 'text-lampu' : 'text-redup/60'
                              }`}
                            >
                              <CornerDownLeft className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* SECTION 2: QUICK ACTIONS */}
              {actionItems.length > 0 && (
                <section aria-label={t('Aksi Cepat', 'Quick Actions')}>
                  <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
                    <span className="text-[11px] font-bold tracking-[0.12em] text-redup uppercase">
                      {t('Aksi Cepat', 'Quick Actions')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {actionItems.map((item, localIdx) => {
                      const idx = actionsOffset + localIdx;
                      const isActive = idx === safeActiveIndex;
                      const ActionIcon = item.action.icon;
                      const label = t(item.action.labelId, item.action.labelEn);
                      const desc = t(item.action.descId, item.action.descEn);

                      return (
                        <div
                          key={item.key}
                          id={`cmd-palette-item-${idx}`}
                          ref={(el) => {
                            itemRefs.current[idx] = el;
                          }}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`rounded-xl transition ${
                            isActive
                              ? 'bg-panel2/95 ring-1 ring-lampu/50 shadow-sm'
                              : 'ring-1 ring-transparent hover:bg-panel/80'
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => executeItem(item)}
                            className="flex min-h-[44px] w-full items-center gap-3 px-2.5 py-2 text-left focus:outline-none"
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                                isActive
                                  ? 'border-lampu/50 bg-lampu/15 text-lampu'
                                  : 'border-garis/55 bg-panel text-teks'
                              }`}
                            >
                              <ActionIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`truncate text-[14px] font-semibold ${
                                  isActive ? 'text-lampu' : 'text-krem'
                                }`}
                              >
                                {label}
                              </div>
                              <div className="truncate text-[12px] text-redup">{desc}</div>
                            </div>
                            {item.action.badge ? (
                              <span className={KBD_CLS}>{item.action.badge}</span>
                            ) : (
                              isActive && (
                                <CornerDownLeft
                                  aria-hidden="true"
                                  className="h-4 w-4 shrink-0 text-lampu"
                                />
                              )
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* SECTION 3: CURATED COLLECTIONS */}
              {collectionItems.length > 0 && (
                <section aria-label={t('Koleksi Kurasi', 'Curated Collections')}>
                  <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-redup uppercase">
                      <Sparkles className="h-3 w-3 text-lampu" />
                      {t('Koleksi Kurasi', 'Curated Collections')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {collectionItems.map((item, localIdx) => {
                      const idx = collectionsOffset + localIdx;
                      const isActive = idx === safeActiveIndex;
                      const col = item.collection;

                      return (
                        <div
                          key={item.key}
                          id={`cmd-palette-item-${idx}`}
                          ref={(el) => {
                            itemRefs.current[idx] = el;
                          }}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`rounded-xl transition ${
                            isActive
                              ? 'bg-panel2/95 ring-1 ring-lampu/50 shadow-sm'
                              : 'ring-1 ring-transparent hover:bg-panel/80'
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => executeItem(item)}
                            className="flex min-h-[44px] w-full items-center gap-3 px-2.5 py-2 text-left focus:outline-none"
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                                isActive
                                  ? 'border-lampu/50 bg-lampu/15 text-lampu'
                                  : 'border-garis/55 bg-panel text-teks'
                              }`}
                            >
                              <Layers className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`truncate text-[14px] font-semibold ${
                                  isActive ? 'text-lampu' : 'text-krem'
                                }`}
                              >
                                {col.heading}
                              </div>
                              <div className="truncate text-[12px] text-redup">
                                {col.shortLabel} · {col.description}
                              </div>
                            </div>
                            <span className="shrink-0 rounded-md border border-garis/60 bg-kayu/90 px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-teks">
                              {t(`${item.gameCount} game`, `${item.gameCount} games`)}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* SECTION 4: STUDIOS */}
              {studioItems.length > 0 && (
                <section aria-label={t('Studio', 'Studios')}>
                  <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
                    <span className="text-[11px] font-bold tracking-[0.12em] text-redup uppercase">
                      {t('Studio Indie', 'Indie Studios')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {studioItems.map((item, localIdx) => {
                      const idx = studiosOffset + localIdx;
                      const isActive = idx === safeActiveIndex;
                      const st = item.studio;

                      return (
                        <div
                          key={item.key}
                          id={`cmd-palette-item-${idx}`}
                          ref={(el) => {
                            itemRefs.current[idx] = el;
                          }}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`rounded-xl transition ${
                            isActive
                              ? 'bg-panel2/95 ring-1 ring-lampu/50 shadow-sm'
                              : 'ring-1 ring-transparent hover:bg-panel/80'
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => executeItem(item)}
                            className="flex min-h-[44px] w-full items-center gap-3 px-2.5 py-2 text-left focus:outline-none"
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                                isActive
                                  ? 'border-lampu/50 bg-lampu/15 text-lampu'
                                  : 'border-garis/55 bg-panel text-teks'
                              }`}
                            >
                              <Building2 className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`truncate text-[14px] font-semibold ${
                                  isActive ? 'text-lampu' : 'text-krem'
                                }`}
                              >
                                {st.name}
                              </div>
                              <div className="truncate text-[12px] text-redup">{st.bio}</div>
                            </div>
                            <span className="shrink-0 rounded-md border border-garis/60 bg-kayu/90 px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-teks">
                              {t(`${st.gameCount} game`, `${st.gameCount} games`)}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>

        {/* Footer Keycap Hints Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-garis/60 bg-kayu/95 px-3.5 py-2.5 text-[11px] text-redup sm:px-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <kbd className={KBD_CLS}>↑↓</kbd>
              <span>{t('Navigasi', 'Navigate')}</span>
            </span>
            <span aria-hidden="true" className="text-garis">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className={KBD_CLS}>Enter</kbd>
              <span>{t('Buka', 'Open')}</span>
            </span>
            <span aria-hidden="true" className="text-garis">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className={KBD_CLS}>Shift+Enter</kbd>
              <span>{t('Main Langsung', 'Play Now')}</span>
            </span>
            <span aria-hidden="true" className="text-garis">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className={KBD_CLS}>Esc</kbd>
              <span>{t('Tutup', 'Close')}</span>
            </span>
          </div>
          <span className="hidden font-mono text-[10px] tracking-wider text-redup/70 uppercase sm:inline">
            WARUNGINDIE LAUNCHER
          </span>
        </div>
      </div>
    </div>
  );
};
