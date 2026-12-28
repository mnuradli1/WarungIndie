import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Play,
  ThumbsUp,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FEATURED_GAME_ID } from '../data/games';
import { gameSummary, genreLabel } from '../data/gamesEn';
import { orientationLabel, prefetchGameUrl } from '../lib/device';
import type { UiLang } from '../lib/i18n';
import { webpImg } from '../lib/thumb';
import { GameLink } from './GameLink';

const SPOTLIGHT_IDS = [
  'age-of-war-chronicles-2d',
  'age-of-war-chronicles',
  'archipelago-wild-gp',
  'jakarta-berdarah',
  'taman-satwa-kalang',
  FEATURED_GAME_ID,
];

const EXTRA_GENRE_EN: Record<string, string> = {
  Eksplorasi: 'Exploration',
  Simulasi: 'Simulation',
  Psikologis: 'Psychological',
  Investigasi: 'Investigation',
  Bertahan: 'Survival',
  Suasana: 'Atmospheric',
};

interface HeroMediaItem {
  src: string;
  caption: string;
  badge?: string;
  isCover: boolean;
}

function formatGenre(genre: string, lang: UiLang): string {
  if (lang === 'en') {
    const mapped = genreLabel(genre, lang);
    if (mapped !== genre) return mapped;
    return EXTRA_GENRE_EN[genre] ?? genre;
  }
  return genre;
}

function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export const HeroSpotlight: React.FC = () => {
  const {
    games,
    launchWebGame,
    activePlayerGameId,
    deviceClass,
    lang,
    t,
    liveGameStats,
    liveReactions,
    wishlist,
    toggleWishlist,
  } = useStore();

  const slides = useMemo(() => {
    const picked = SPOTLIGHT_IDS.map((id) => games.find((g) => g.id === id)).filter(
      (g): g is NonNullable<typeof g> => Boolean(g)
    );
    return picked.length ? picked : games.slice(0, 5);
  }, [games]);

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hoveredShotIdx, setHoveredShotIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || paused || activePlayerGameId || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIdx((i) => (i + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length, paused, activePlayerGameId, reducedMotion]);

  const safeIdx = idx < slides.length ? idx : 0;
  const game = slides[safeIdx] ?? slides[0];

  useEffect(() => {
    setHoveredShotIdx(null);
  }, [safeIdx, game?.id]);

  useEffect(() => {
    if (game?.playUrl) prefetchGameUrl(game.playUrl);
  }, [game?.playUrl]);

  const mediaItems = useMemo<HeroMediaItem[]>(() => {
    if (!game) return [];
    const seen = new Set<string>();
    const items: HeroMediaItem[] = [];

    const coverShot = game.screenshots.find((s) => s.src === game.coverImage);
    if (game.coverImage) {
      seen.add(game.coverImage);
      items.push({
        src: game.coverImage,
        caption: coverShot?.caption || game.subtitle || game.title,
        badge: coverShot?.badge || 'KEY ART',
        isCover: true,
      });
    }

    for (const shot of game.screenshots) {
      if (!shot.src || seen.has(shot.src)) continue;
      seen.add(shot.src);
      items.push({
        src: shot.src,
        caption: shot.caption || game.title,
        badge: shot.badge,
        isCover: false,
      });
      if (items.length >= 4) break;
    }

    return items;
  }, [game]);

  if (!game) return null;

  const step = (delta: number) => {
    setHoveredShotIdx(null);
    setIdx((i) => (i + delta + slides.length) % slides.length);
  };

  const selectSlide = (nextIdx: number) => {
    setHoveredShotIdx(null);
    setIdx(nextIdx);
  };

  const devicePill = orientationLabel(game, deviceClass, lang);
  const kickerText =
    safeIdx < 2
      ? t('Baru masuk etalase', 'Just arrived')
      : t('Menu andalan malam ini', 'Tonight’s featured pick');
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const likes = liveReactions[game.id]?.likes ?? 0;
  const showSocialProof = plays > 0 || likes > 0;
  const wishlisted = wishlist.includes(game.id);
  const visibleGenres = game.genres.slice(0, 3);
  const originalPrice =
    typeof game.originalPriceIdr === 'number' && game.originalPriceIdr > 0
      ? game.originalPriceIdr
      : 39000;
  const originalPriceLabel = formatIdr(originalPrice);
  const previewItem = hoveredShotIdx !== null ? mediaItems[hoveredShotIdx] ?? null : null;
  const activePreviewSrc = previewItem?.src ?? game.coverImage;
  const isAutoPlaying = slides.length > 1 && !paused && !activePlayerGameId && !reducedMotion;

  const wishlistAria = wishlisted
    ? t(`Hapus ${game.title} dari wishlist`, `Remove ${game.title} from wishlist`)
    : t(`Tambah ${game.title} ke wishlist`, `Add ${game.title} to wishlist`);

  return (
    <section
      aria-label={t('Game unggulan', 'Featured game')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHoveredShotIdx(null);
      }}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      onTouchStart={(e) => {
        const touch = e.touches[0];
        touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        const touch = e.changedTouches[0];
        if (!start || !touch) return;
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          step(dx < 0 ? 1 : -1);
        }
      }}
      className="w-full min-w-0 max-w-full overflow-x-hidden"
    >
      {/* Main Showcase Card */}
      <div className="group relative overflow-hidden rounded-2xl border border-garis/45 bg-kayu shadow-[0_14px_38px_-18px_rgba(0,0,0,0.85)]">
        {/* ================= DESKTOP (lg+, >= 1024px): Iconic Steam 2-Pane Showcase ================= */}
        <div className="hidden lg:grid lg:min-h-[370px] lg:max-h-[395px] lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          {/* Left Pane: Full-bleed crisp visual with smooth hover screenshot crossfade */}
          <div className="relative h-full min-h-[370px] overflow-hidden bg-kayu">
            <img
              key={game.id}
              src={webpImg(game.coverImage)}
              alt=""
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {mediaItems.slice(1).map((item) => {
              const isShowing = activePreviewSrc === item.src;
              return (
                <img
                  key={item.src}
                  src={webpImg(item.src)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                    isShowing ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              );
            })}

            {/* Subtle cinematic vignette & right edge blend */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-kayu/70 via-transparent to-kayu/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-kayu/50 to-transparent"
            />

            {/* Clickable art surface -> Detail page */}
            <GameLink
              slug={game.slug}
              className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lampu"
            >
              <span className="sr-only">
                {t(`Lihat detail ${game.title}`, `View ${game.title} details`)}
              </span>
            </GameLink>

            {/* Live Screenshot Preview Caption Badge */}
            {previewItem && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex items-center"
              >
                <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-lampu/40 bg-kayu/88 px-3 py-1.5 text-[12px] shadow-lg backdrop-blur-md">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lampu" aria-hidden="true" />
                  {previewItem.badge && (
                    <span className="shrink-0 text-[10px] font-bold tracking-wider text-lampu uppercase">
                      {previewItem.badge}
                    </span>
                  )}
                  <span className="truncate text-krem">{previewItem.caption}</span>
                </div>
              </div>
            )}

            {/* Prev / Next Chevrons on Hover */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={t('Sorotan sebelumnya', 'Previous spotlight')}
                  className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-garis/55 bg-kayu/80 text-krem opacity-0 shadow-lg backdrop-blur-xs transition group-hover:opacity-100 hover:border-lampu hover:bg-lampu hover:text-[#1c1305] focus-visible:opacity-100"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={t('Sorotan berikutnya', 'Next spotlight')}
                  className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-garis/55 bg-kayu/80 text-krem opacity-0 shadow-lg backdrop-blur-xs transition group-hover:opacity-100 hover:border-lampu hover:bg-lampu hover:text-[#1c1305] focus-visible:opacity-100"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* Right Pane: Title, Interactive 2x2 Mini-Screenshots, Genres + Deal Strip, CTAs */}
          <div className="flex min-w-0 flex-col justify-between gap-2 border-l border-garis/40 bg-kayu/95 p-5">
            {/* Top Kicker + Title */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[12px] font-bold tracking-wide text-lampu">{kickerText}</p>
                <span className="inline-flex items-center rounded-full border border-garis/60 bg-panel/90 px-2 py-0.5 text-[10.5px] font-semibold text-krem">
                  {devicePill}
                </span>
                {showSocialProof && (
                  <span
                    aria-label={
                      plays > 0 && likes > 0
                        ? t(`${plays} kali dimainkan, ${likes} suka`, `${plays} plays, ${likes} likes`)
                        : plays > 0
                          ? t(`${plays} kali dimainkan`, `${plays} plays`)
                          : t(`${likes} suka`, `${likes} likes`)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-garis/50 bg-panel/75 px-2 py-0.5 text-[10.5px] font-semibold text-teks tabular-nums"
                  >
                    {plays > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Play className="h-2.5 w-2.5 fill-current text-lampu" aria-hidden="true" />
                        {plays.toLocaleString('id-ID')}
                      </span>
                    )}
                    {plays > 0 && likes > 0 && (
                      <span className="text-garis" aria-hidden="true">
                        ·
                      </span>
                    )}
                    {likes > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="h-2.5 w-2.5 text-lampu" aria-hidden="true" />
                        {likes.toLocaleString('id-ID')}
                      </span>
                    )}
                  </span>
                )}
              </div>

              <h1
                title={game.title}
                className="mt-1 line-clamp-2 font-papan text-[28px] leading-[1.04] text-krem xl:text-[32px]"
              >
                {game.title}
              </h1>
            </div>

            {/* Middle: Interactive 2x2 Mini-Screenshot Grid */}
            <div className="min-w-0 space-y-2">
              <div
                onMouseLeave={() => setHoveredShotIdx(null)}
                className="grid grid-cols-2 gap-2"
                role="group"
                aria-label={t('Pratinjau cuplikan layar', 'Screenshot previews')}
              >
                {mediaItems.map((item, i) => {
                  const isActive = hoveredShotIdx === i;
                  return (
                    <button
                      key={item.src}
                      type="button"
                      onMouseEnter={() => setHoveredShotIdx(i)}
                      onFocus={() => setHoveredShotIdx(i)}
                      onBlur={() => setHoveredShotIdx((curr) => (curr === i ? null : curr))}
                      onClick={() => setHoveredShotIdx(i)}
                      aria-label={t(
                        `Pratinjau gambar ${i + 1}: ${item.caption}`,
                        `Preview image ${i + 1}: ${item.caption}`
                      )}
                      aria-pressed={isActive}
                      className={`group/thumb relative aspect-video w-full overflow-hidden rounded-lg bg-panel transition-all focus-visible:outline-none ${
                        mediaItems.length <= 2
                          ? 'max-h-[86px] xl:max-h-[92px]'
                          : 'max-h-[72px] xl:max-h-[82px]'
                      } ${
                        isActive
                          ? 'opacity-100 ring-2 ring-lampu shadow-[0_0_16px_rgba(245,177,61,0.38)]'
                          : 'opacity-80 ring-1 ring-garis/60 hover:opacity-100 hover:ring-lampu/70'
                      }`}
                    >
                      <img
                        src={webpImg(item.src)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 transition-opacity ${
                          isActive
                            ? 'bg-linear-to-t from-lampu/20 via-transparent to-transparent opacity-100'
                            : 'bg-kayu/20 opacity-40 group-hover/thumb:opacity-0'
                        }`}
                      />
                    </button>
                  );
                })}

                {/* Symmetrical 4th tile when game has 3 unique screenshots */}
                {mediaItems.length === 3 && (
                  <GameLink
                    slug={game.slug}
                    className="group/more relative flex aspect-video max-h-[72px] w-full items-center justify-center overflow-hidden rounded-lg border border-garis/55 bg-panel/85 text-krem transition hover:border-lampu/70 hover:text-lampu xl:max-h-[82px]"
                  >
                    <img
                      src={webpImg(game.coverImage)}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-[2px] transition duration-300 group-hover/more:opacity-30"
                    />
                    <span className="relative z-10 inline-flex items-center gap-1 px-2 text-[11.5px] font-semibold">
                      {t('Galeri & info', 'Gallery & info')}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/more:translate-x-0.5 group-hover/more:-translate-y-0.5" />
                    </span>
                  </GameLink>
                )}
              </div>

              {/* Compact summary only when 1 row of thumbnails so height stays balanced */}
              {mediaItems.length <= 2 && (
                <p className="line-clamp-2 text-[12.5px] leading-snug text-teks/90">
                  {gameSummary(game, lang)}
                </p>
              )}
            </div>

            {/* Bottom: Genres + Steam Deal Strip + CTAs */}
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                <div className="flex min-w-0 flex-wrap items-center gap-1">
                  {visibleGenres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-md border border-garis/50 bg-panel/85 px-2 py-0.5 text-[11px] font-medium text-teks"
                    >
                      {formatGenre(genre, lang)}
                    </span>
                  ))}
                </div>

                {/* Steam-Style Free Deal Price Strip */}
                <div className="inline-flex shrink-0 items-center overflow-hidden rounded-md border border-garis/45 bg-panel/95">
                  <span className="steam-deal-badge px-1.5 py-0.5 text-[11px] font-extrabold tracking-tight tabular-nums">
                    -100%
                  </span>
                  <span className="flex items-baseline gap-1.5 px-2 py-0.5 leading-none">
                    <span className="text-[11px] text-redup line-through tabular-nums">
                      {originalPriceLabel}
                    </span>
                    <span className="text-[12px] font-extrabold tracking-wide text-[#beee11]">
                      {t('GRATIS', 'FREE')}
                    </span>
                  </span>
                </div>
              </div>

              {/* CTA Row */}
              <div className="flex items-center gap-2">
                {game.playUrl ? (
                  <button
                    type="button"
                    onClick={() => launchWebGame(game.id)}
                    className="btn-main inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-bold whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 shrink-0 fill-current" />
                    {t('Main sekarang', 'Play now')}
                  </button>
                ) : game.externalPlayUrl ? (
                  <a
                    href={game.externalPlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-main inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-bold whitespace-nowrap"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    {t('Main di situs developer', 'Play on developer site')}
                  </a>
                ) : null}

                <GameLink
                  slug={game.slug}
                  className="btn-2 inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-[13.5px] font-semibold whitespace-nowrap"
                >
                  {t('Detail', 'Details')}
                </GameLink>

                <button
                  type="button"
                  onClick={() => toggleWishlist(game.id)}
                  aria-pressed={wishlisted}
                  aria-label={wishlistAria}
                  title={wishlisted ? t('Di wishlist', 'In wishlist') : t('Wishlist', 'Wishlist')}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                    wishlisted
                      ? 'border-cabe/65 bg-cabe/20 text-cabe hover:bg-cabe/30'
                      : 'border-garis/60 bg-panel2 text-krem hover:border-lampu/60 hover:text-lampu'
                  }`}
                >
                  <Heart className={`h-[18px] w-[18px] ${wishlisted ? 'fill-cabe text-cabe' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================= MOBILE & TABLET (< 1024px): Super Compact Single-Column / Slim Overlay ================= */}
        <div className="relative lg:hidden md:flex md:min-h-[285px] md:max-h-[308px] md:items-end [@media(max-height:500px)]:min-h-[205px]! [@media(max-height:500px)]:max-h-[225px]!">
          <div className="relative aspect-[16/9] max-h-[195px] w-full overflow-hidden md:static md:aspect-auto md:max-h-none md:w-0 md:overflow-visible">
            <img
              key={`mob-${game.id}`}
              src={webpImg(game.coverImage)}
              alt=""
              fetchPriority="high"
              className="h-full w-full object-cover md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[74%]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-kayu via-kayu/25 to-transparent to-55% md:hidden"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-kayu from-28% via-kayu/85 via-54% to-transparent to-84% md:block"
          />

          {slides.length > 1 && (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex aspect-[16/9] max-h-[195px] items-center justify-between px-2 md:inset-0 md:aspect-auto md:max-h-none">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={t('Sorotan sebelumnya', 'Previous spotlight')}
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-kayu/80 text-krem transition hover:bg-lampu hover:text-[#1c1305] md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={t('Sorotan berikutnya', 'Next spotlight')}
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-kayu/80 text-krem transition hover:bg-lampu hover:text-[#1c1305] md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}

          <div className="relative -mt-12 w-full px-3.5 pt-2 pb-3.5 md:mt-0 md:w-[64%] md:px-6 md:py-5 [@media(max-height:500px)]:py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-[12px] font-semibold text-lampu sm:text-[13px]">{kickerText}</p>
              <span className="inline-flex items-center rounded-full border border-garis/60 bg-panel/90 px-2 py-0.5 text-[10.5px] font-semibold text-krem backdrop-blur-xs">
                {devicePill}
              </span>
              <span className="inline-flex items-center overflow-hidden rounded-md border border-garis/45 bg-panel/95">
                <span className="steam-deal-badge px-1.5 py-0.5 text-[10px] font-extrabold tracking-tight tabular-nums">
                  -100%
                </span>
                <span className="flex items-baseline gap-1 px-1.5 py-0.5 leading-none">
                  <span className="hidden text-[10px] text-redup line-through tabular-nums sm:inline">
                    {originalPriceLabel}
                  </span>
                  <span className="text-[10.5px] font-extrabold tracking-wide text-[#beee11]">
                    {t('GRATIS', 'FREE')}
                  </span>
                </span>
              </span>
            </div>

            <h1 className="mt-1 line-clamp-2 font-papan text-[24px] leading-[1.06] text-krem sm:text-[32px] md:text-[36px] [@media(max-height:500px)]:text-[26px]">
              {game.title}
            </h1>

            <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-teks sm:text-[14px] [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:line-clamp-1">
              {gameSummary(game, lang)}
            </p>

            <div className="mt-3 flex items-center gap-2 [@media(max-height:500px)]:mt-2">
              {game.playUrl ? (
                <button
                  type="button"
                  onClick={() => launchWebGame(game.id)}
                  className="btn-main inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-bold whitespace-nowrap md:flex-none md:px-5"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  {t('Main sekarang', 'Play now')}
                </button>
              ) : game.externalPlayUrl ? (
                <a
                  href={game.externalPlayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-main inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-bold whitespace-nowrap md:flex-none md:px-5"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  {t('Main di situs developer', 'Play on developer site')}
                </a>
              ) : null}

              <GameLink
                slug={game.slug}
                className="btn-2 inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-[13.5px] font-semibold whitespace-nowrap md:px-5"
              >
                {t('Detail', 'Details')}
              </GameLink>

              <button
                type="button"
                onClick={() => toggleWishlist(game.id)}
                aria-pressed={wishlisted}
                aria-label={wishlistAria}
                title={wishlisted ? t('Di wishlist', 'In wishlist') : t('Wishlist', 'Wishlist')}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                  wishlisted
                    ? 'border-cabe/65 bg-cabe/20 text-cabe hover:bg-cabe/30'
                    : 'border-garis/60 bg-panel2 text-krem hover:border-lampu/60 hover:text-lampu'
                }`}
              >
                <Heart className={`h-[18px] w-[18px] ${wishlisted ? 'fill-cabe text-cabe' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Thin 2.5px Ambient Slide Progress Bar integrated at bottom edge */}
        {slides.length > 1 && (
          <div aria-hidden="true" className="h-[2.5px] w-full overflow-hidden bg-panel2/80">
            {isAutoPlaying ? (
              <span
                key={`prog-${safeIdx}`}
                className="wi-hero-progress block h-full w-full bg-linear-to-r from-lampu/85 via-lampu to-[#ffe099]"
              />
            ) : (
              <span
                className="block h-full bg-lampu/55 transition-all duration-300"
                style={{ width: `${((safeIdx + 1) / slides.length) * 100}%` }}
              />
            )}
          </div>
        )}
      </div>

      {/* Selector Strip: Tab Dots + Slide Counter */}
      {slides.length > 1 && (
        <div className="mt-1.5 flex items-center justify-center gap-2 px-1 lg:mt-2">
          <div
            className="flex items-center gap-0.5"
            role="tablist"
            aria-label={t('Pilih game sorotan', 'Choose spotlight game')}
          >
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === safeIdx}
                aria-label={`${t('Tampilkan', 'Show')} ${s.title}`}
                onClick={() => selectSlide(i)}
                className="flex h-10 min-w-10 items-center justify-center px-1.5 lg:h-7 lg:min-h-0 lg:min-w-0"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    i === safeIdx ? 'w-7 bg-lampu' : 'w-2.5 bg-garis hover:bg-redup'
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="text-[12px] font-semibold text-redup tabular-nums">
            {safeIdx + 1}/{slides.length}
          </span>
        </div>
      )}
    </section>
  );
};
