import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  Download,
  ExternalLink,
  Flame,
  Gamepad2,
  Headphones,
  Heart,
  History,
  Keyboard,
  Lock,
  Maximize2,
  Monitor,
  Play,
  Share2,
  ShieldAlert,
  Smartphone,
  Smile,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';
import {
  fetchGameReviews,
  postGameReview,
  shareGameChallenge,
  voteGameReview,
} from '../lib/communityApi';
import type { GameReview } from '../types/game';

export const GameDetailView: React.FC = () => {
  const {
    games,
    selectedGameSlug,
    navigateStore,
    openGameDetail,
    launchWebGame,
    trackExternalPlay,
    toggleWishlist,
    wishlist,
    addToCart,
    addFreeGameToLibrary,
    isOwnedPaid,
    isInLibrary,
    isInCart,
    userReviews,
    addReview,
    showToast,
    unlockedAchievements,
    getGameAchievementProgress,
    filterByDeveloper,
    library,
    liveGameStats,
  } = useStore();

  const game = useMemo(
    () => games.find((g) => g.slug === selectedGameSlug) ?? games[0],
    [games, selectedGameSlug]
  );

  const [inlinePlaying, setInlinePlaying] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRecommended, setReviewRecommended] = useState(true);
  const [d1Reviews, setD1Reviews] = useState<GameReview[]>([]);
  const [reviewsSource, setReviewsSource] = useState<'cloudflare-d1' | 'local'>('local');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const [localVotes, setLocalVotes] = useState<Record<string, { helpful: number; funny: number }>>({});

  useEffect(() => {
    setSlideIdx(0);
    setInlinePlaying(false);
    if (!game?.id) return;
    let active = true;
    fetchGameReviews(game.id).then((res) => {
      if (!active) return;
      setD1Reviews(res.reviews);
      setReviewsSource(res.source);
    });
    return () => {
      active = false;
    };
  }, [game?.id]);

  if (!game) return null;

  const slides =
    game.screenshots.length > 0
      ? game.screenshots
      : [{ src: game.coverImage, caption: game.title, badge: 'KEY ART' }];
  const activeSlide = slides[slideIdx] ?? slides[0];

  const wishlisted = wishlist.includes(game.id);
  const ownedPaid = isOwnedPaid(game.id);
  const inLib = isInLibrary(game.id);
  const inCart = isInCart(game.id);
  const localOnlyReviews = (userReviews[game.id] ?? []).filter(
    (lr) => !d1Reviews.some((dr) => dr.content === lr.content && dr.author === lr.author)
  );
  const allReviews = [...d1Reviews, ...localOnlyReviews, ...game.initialReviews];
  const liveStat = liveGameStats[game.id];
  const myPlaytimeMins = Math.max(1, Math.round((library[game.id]?.playtimeSeconds ?? 0) / 60));
  const relatedGames = games
    .filter((g) => g.id !== game.id)
    .sort((a, b) => (a.sessionSource === game.sessionSource ? -1 : 1) - (b.sessionSource === game.sessionSource ? -1 : 1))
    .slice(0, 4);
  const achProgress = getGameAchievementProgress(game.id);
  const achPct =
    achProgress.total > 0 ? Math.round((achProgress.unlocked / achProgress.total) * 100) : 0;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewContent.trim() || submittingReview) return;
    setSubmittingReview(true);
    const author = reviewAuthor.trim() || 'PemainWarung';
    const content = reviewContent.trim();
    const saved = await postGameReview({
      gameId: game.id,
      author,
      recommended: reviewRecommended,
      playtimeMinutes: myPlaytimeMins,
      content,
    });
    if (saved) {
      setD1Reviews((prev) => [saved, ...prev]);
      setReviewsSource('cloudflare-d1');
      showToast('Ulasan kamu berhasil disimpan ke WarungIndie D1!');
    } else {
      addReview(game.id, {
        author,
        recommended: reviewRecommended,
        playtimeMinutes: myPlaytimeMins,
        content,
      });
    }
    setReviewContent('');
    setSubmittingReview(false);
  };

  const handleVoteReview = async (rev: GameReview, vote: 'helpful' | 'funny') => {
    const key = `${rev.id}:${vote}`;
    if (votedIds[key]) return;
    setVotedIds((prev) => ({ ...prev, [key]: true }));

    if (rev.dbId) {
      const updated = await voteGameReview(rev.dbId, vote);
      if (updated) {
        setD1Reviews((prev) =>
          prev.map((r) =>
            r.id === rev.id
              ? { ...r, helpfulCount: updated.helpfulCount, funnyCount: updated.funnyCount }
              : r
          )
        );
        return;
      }
    }
    setLocalVotes((prev) => {
      const cur = prev[rev.id] ?? { helpful: rev.helpfulCount ?? 0, funny: rev.funnyCount ?? 0 };
      return {
        ...prev,
        [rev.id]: {
          helpful: cur.helpful + (vote === 'helpful' ? 1 : 0),
          funny: cur.funny + (vote === 'funny' ? 1 : 0),
        },
      };
    });
  };

  const handleShare = async () => {
    const mode = await shareGameChallenge({
      title: game.title,
      slug: game.slug,
      playtimeMinutes: library[game.id]?.playtimeSeconds
        ? Math.floor((library[game.id]?.playtimeSeconds ?? 0) / 60)
        : undefined,
    });
    showToast(
      mode === 'shared'
        ? 'Link & tantangan berhasil dibagikan!'
        : `Teks tantangan & link ${game.title} disalin ke clipboard!`
    );
  };

  return (
    <div className="space-y-4">
      {/* === 1. STEAM APP BREADCRUMB & TITLE ROW === */}
      <div>
        <div className="flex items-center gap-1.5 text-[12px] text-[#8f98a0]">
          <button onClick={navigateStore} className="hover:text-white">
            Semua Game
          </button>
          <span>&gt;</span>
          <button onClick={navigateStore} className="hover:text-white">
            {game.genres[0]}
          </button>
          <span>&gt;</span>
          <span className="text-[#c7d5e0]">{game.title}</span>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-[26px] font-normal leading-tight text-white">{game.title}</h1>
            <p className="text-[12px] text-[#8f98a0]">{game.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {game.playUrl ? (
              <button
                onClick={() => launchWebGame(game.id)}
                className="wi-btn-instant inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[12px] font-extrabold"
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                Main di Tempat (Web)
              </button>
            ) : game.externalPlayUrl ? (
              <a
                href={game.externalPlayUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackExternalPlay(game.id)}
                className="steam-btn-green inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[12px] font-bold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Main di Situs Developer ({game.externalSiteLabel ?? 'Eksternal'})
              </a>
            ) : null}
            <button
              onClick={handleShare}
              className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[12px] font-medium"
            >
              <Share2 className="h-3.5 w-3.5" />
              Tantang Teman
            </button>
          </div>
        </div>
      </div>

      {/* === 2. STEAM TOP HIGHLIGHT BOX (MULTI-SCREENSHOT GALLERY + LIVE INLINE PLAY) === */}
      <div className="grid grid-cols-1 gap-4 bg-gradient-to-r from-[#0e151d]/95 via-[#131d29]/95 to-[#16202d]/95 p-3 shadow-[0_0_10px_rgba(0,0,0,0.4)] lg:grid-cols-12">
        {/* Left Media & Screenshot Gallery (8 cols) */}
        <div className="flex flex-col lg:col-span-8">
          <div className="relative bg-black">
            {inlinePlaying && game.playUrl ? (
              <div className="flex flex-col items-center justify-center bg-[#06080c] p-2">
                <div
                  className={`overflow-hidden border border-[#2a475e] bg-black shadow-2xl ${
                    game.preferredViewport === 'desktop'
                      ? 'aspect-video w-full'
                      : 'h-[560px] w-full max-w-[400px]'
                  }`}
                >
                  <iframe
                    src={game.playUrl}
                    title={game.title}
                    className="h-full w-full border-0"
                    allow="autoplay; fullscreen; pointer-lock; microphone"
                  />
                </div>
              </div>
            ) : (
              <div className="group relative aspect-video overflow-hidden bg-black">
                <img
                  src={activeSlide.src}
                  alt={activeSlide.caption}
                  onClick={() => setLightboxSrc(activeSlide.src)}
                  className="h-full w-full cursor-zoom-in object-cover transition duration-300"
                />

                {/* Top-Left Slide Badge */}
                {activeSlide.badge && (
                  <span className="absolute top-2.5 left-2.5 rounded-[2px] bg-[#171a21]/90 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#66c0f4]">
                    {activeSlide.badge}
                  </span>
                )}

                {/* Steam Screenshot Prev / Next Arrows */}
                {slides.length > 1 && (
                  <>
                    <button
                      onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                      aria-label="Screenshot Sebelumnya"
                      className="absolute top-1/2 left-2 flex h-10 w-8 -translate-y-1/2 items-center justify-center bg-black/65 text-white opacity-0 transition group-hover:opacity-100 hover:bg-[#66c0f4] hover:text-[#171a21]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                      aria-label="Screenshot Berikutnya"
                      className="absolute top-1/2 right-2 flex h-10 w-8 -translate-y-1/2 items-center justify-center bg-black/65 text-white opacity-0 transition group-hover:opacity-100 hover:bg-[#66c0f4] hover:text-[#171a21]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Caption Overlay Strip */}
                <div className="absolute right-0 bottom-0 left-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-3 pt-6 pb-2.5 text-[12px] text-[#d6e4f0]">
                  <span className="truncate">{activeSlide.caption}</span>
                  <span className="shrink-0 font-mono-tech text-[10px] text-[#8f98a0]">
                    {slideIdx + 1} / {slides.length}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Authentic Steam Horizontal Screenshot Thumbnail Strip */}
          <div className="mt-2 flex items-center gap-1.5 overflow-x-auto bg-black/35 p-1.5">
            {game.playUrl && (
              <button
                onClick={() => setInlinePlaying((v) => !v)}
                className={`flex h-[65px] w-[116px] shrink-0 flex-col items-center justify-center gap-1 border-2 text-center transition ${
                  inlinePlaying
                    ? 'border-[#f5a623] bg-[#f5a623]/20 text-[#f5a623]'
                    : 'border-transparent bg-[#1b2838] text-[#f5a623] hover:border-[#f5a623]/60'
                }`}
              >
                <Zap className="h-4 w-4 fill-current" />
                <span className="font-mono-tech text-[10px] font-extrabold leading-tight">
                  {inlinePlaying ? 'SEDANG MAIN' : 'LIVE WEB PLAY'}
                </span>
              </button>
            )}

            {slides.map((sl, idx) => {
              const active = !inlinePlaying && idx === slideIdx;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setInlinePlaying(false);
                    setSlideIdx(idx);
                  }}
                  className={`relative h-[65px] w-[116px] shrink-0 overflow-hidden border-2 bg-black transition ${
                    active
                      ? 'border-[#c7d5e0] opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={sl.src} alt={sl.caption} className="h-full w-full object-cover" />
                  {sl.badge && (
                    <span className="absolute right-0 bottom-0 left-0 bg-black/75 px-1 py-0.5 font-mono-tech text-[8px] font-bold text-[#c7d5e0]">
                      {sl.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Steam Glancer Sidebar (4 cols) */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <div>
            <img
              src={game.coverImage}
              alt={game.title}
              className="aspect-[460/215] w-full object-cover"
            />
            <p className="mt-2.5 text-[13px] leading-[18px] text-[#c7d5e0]">
              {game.shortDescription}
            </p>

            {/* Classic Steam Key-Value Metadata Grid */}
            <dl className="mt-3.5 space-y-1.5 text-[12px]">
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                  ULASAN:
                </dt>
                <dd className="text-[#66c0f4]">
                  {game.reviewLabel}{' '}
                  <span className="text-[#556772]">({game.reviewCount})</span>
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                  TANGGAL RILIS:
                </dt>
                <dd className="text-[#8f98a0]">{game.releaseDate}</dd>
              </div>
              <div className="flex gap-2 pt-1">
                <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                  DEVELOPER:
                </dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => filterByDeveloper(game.developer)}
                    className="text-left text-[#66c0f4] hover:text-white hover:underline"
                  >
                    {game.developer}
                  </button>
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                  PENERBIT:
                </dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => filterByDeveloper(game.publisher)}
                    className="text-left text-[#66c0f4] hover:text-white hover:underline"
                  >
                    {game.publisher}
                  </button>
                </dd>
              </div>
              {game.sessionSource && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                    KOLEKSI:
                  </dt>
                  <dd className="font-mono-tech font-bold text-[#f5a623]">{game.sessionSource}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Steam Popular Tags */}
          <div className="mt-4">
            <div className="mb-1.5 text-[11px] text-[#556772]">
              Tag populer buatan pengguna untuk produk ini:
            </div>
            <div className="flex flex-wrap gap-1">
              {game.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[2px] bg-[#67c1f5]/20 px-2 py-0.5 text-[11px] text-[#67c1f5]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* === 3. STEAM WISHLIST / QUEUE BAR === */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-black/20 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => toggleWishlist(game.id)}
            className={`inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[13px] font-medium transition ${
              wishlisted ? 'bg-[#67c1f5] text-[#171a21]' : 'steam-btn-blue'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
            {wishlisted ? 'Di Wishlist Kamu' : 'Tambah ke Wishlist'}
          </button>

          {game.playUrl && !inLib && (
            <button
              onClick={() => addFreeGameToLibrary(game.id)}
              className="steam-btn-blue rounded-[2px] px-3.5 py-1.5 text-[13px] font-medium"
            >
              + Tambah ke Pustaka
            </button>
          )}

          {game.playUrl && (
            <button
              onClick={() => launchWebGame(game.id)}
              className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[13px] font-medium"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Buka Overlay Layar Penuh
            </button>
          )}

          {game.playUrl && (
            <a
              href={game.playUrl}
              target="_blank"
              rel="noreferrer"
              className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[13px] font-medium"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Tab Baru
            </a>
          )}
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#8f98a0]">
          <Users className="h-3.5 w-3.5 text-[#59bf40]" />
          <span>
            {liveStat && liveStat.plays > 0 ? (
              <>
                <strong className="text-[#f5a623]">{liveStat.plays}x</strong> dimainkan minggu ini
                <span className="ml-1.5 text-[#677989]">({liveStat.views} dilihat)</span>
              </>
            ) : (
              <>
                <strong className="text-[#c7d5e0]">{game.activePlayers}</strong> pemain aktif minggu
                ini
              </>
            )}
          </span>
        </div>
      </div>

      {/* === 4. MAIN 2-COLUMN STEAM STORE BODY (65% Left / 35% Right) === */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Main Content (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Steam Purchase / Play Box 1A: Hosted Instant Web Play */}
          {game.webPlayFree && game.playUrl && (
            <div className="relative rounded-[3px] border border-[#f5a623]/30 bg-gradient-to-r from-[#2c3b48] to-[#23313f] p-4 pb-7 shadow">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[19px] font-normal text-white">
                    Mainkan {game.title} — Versi Web
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#f5a623]">
                    ⚡ WarungIndie Instant Play • Langsung jalan di browser tanpa install (
                    {game.specs.size})
                  </p>
                </div>
                <Gamepad2 className="hidden h-6 w-6 text-[#f5a623] sm:block" />
              </div>

              <div className="mt-4 flex justify-end sm:absolute sm:right-4 sm:-bottom-4 sm:mt-0">
                <div className="flex items-center rounded-[2px] bg-black p-0.5 shadow-lg">
                  <span className="px-3 text-[13px] font-medium text-[#c7d5e0]">Gratis (Web)</span>
                  <button
                    onClick={() => launchWebGame(game.id)}
                    className="wi-btn-instant inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-[13px] font-extrabold"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Main di Tempat
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Steam Play Box 1B: External Developer Website Portal (Partner Publisher) */}
          {!game.playUrl && game.externalPlayUrl && (
            <div className="relative rounded-[3px] border border-[#66c0f4]/35 bg-gradient-to-r from-[#20384c] to-[#1a2b3c] p-4 pb-7 shadow">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[19px] font-normal text-white">
                    Mainkan {game.title} di Situs Developer
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#66c0f4]">
                    ↗ Partner Publisher ({game.developer}) • Membuka halaman resmi di{' '}
                    <strong className="text-white">
                      {game.externalSiteLabel ?? game.externalPlayUrl}
                    </strong>
                  </p>
                </div>
                <ExternalLink className="hidden h-6 w-6 text-[#66c0f4] sm:block" />
              </div>

              <div className="mt-4 flex justify-end sm:absolute sm:right-4 sm:-bottom-4 sm:mt-0">
                <div className="flex items-center rounded-[2px] bg-black p-0.5 shadow-lg">
                  <span className="px-3 font-mono-tech text-[11px] text-[#8f98a0]">
                    {game.externalSiteLabel ?? 'Website Developer'}
                  </span>
                  <a
                    href={game.externalPlayUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackExternalPlay(game.id)}
                    className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-[13px] font-bold"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Main di Situs Dev
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Steam Purchase Box 2: Supporter / Full Download Edition */}
          <div className="relative rounded-[3px] bg-gradient-to-r from-[#2c3b48] to-[#23313f] p-4 pb-7 shadow">
            <h2 className="text-[19px] font-normal text-white">
              Beli {game.title} {game.webPlayFree ? '— Supporter Pack' : ''}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#acdbf5]">
              {game.webPlayFree
                ? 'Dukung developer Senju Studio • Termasuk Build Offline PWA & Lencana Supporter.'
                : `Edisi Lengkap DRM-Free (${game.specs.platforms.join(', ')}) • ${game.specs.size}`}
            </p>

            <div className="mt-4 flex justify-end sm:absolute sm:right-4 sm:-bottom-4 sm:mt-0">
              <div className="flex items-stretch rounded-[2px] bg-black p-0.5 shadow-lg">
                {game.discountPercent && (
                  <span className="steam-discount-tag flex items-center px-2.5 text-[18px] font-bold">
                    -{game.discountPercent}%
                  </span>
                )}
                <div className="flex flex-col justify-center bg-black px-3 py-0.5 text-right leading-none">
                  {game.originalPriceIdr && (
                    <span className="text-[10px] text-[#738895] line-through">
                      {formatIdr(game.originalPriceIdr)}
                    </span>
                  )}
                  <span className="mt-0.5 text-[13px] text-[#beee11]">
                    {formatIdr(game.priceIdr)}
                  </span>
                </div>

                {ownedPaid ? (
                  <button
                    onClick={() =>
                      showToast(`Mengunduh paket build offline untuk "${game.title}"...`)
                    }
                    className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-[13px] font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Build
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      addToCart({
                        id: game.id,
                        type: 'game',
                        title: game.title + (game.webPlayFree ? ' (Supporter Pack)' : ''),
                        priceIdr: game.priceIdr,
                        originalPriceIdr: game.originalPriceIdr,
                        coverImage: game.coverImage,
                        subtitle: game.subtitle,
                      })
                    }
                    className="steam-btn-green inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-[13px] font-semibold"
                  >
                    {inCart ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Di Keranjang
                      </>
                    ) : (
                      'Tambah ke Keranjang'
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* === AUTHENTIC STEAM NARRATIVE: TENTANG GAME INI === */}
          <div className="space-y-5 pt-3">
            <h2 className="border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
              TENTANG GAME INI
            </h2>

            {/* Atmospheric Pull Quote */}
            {game.taglineQuote && (
              <blockquote className="border-l-3 border-[#66c0f4] bg-black/25 px-4 py-3 text-[15px] italic leading-relaxed text-[#e1ecf5]">
                {game.taglineQuote}
              </blockquote>
            )}

            {/* Structured Steam Narrative Chapters */}
            <div className="space-y-5">
              {game.storySections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="text-[15px] font-bold tracking-wide text-[#66c0f4]">
                    {sec.heading}
                  </h3>
                  <p className="text-[14px] leading-[1.68] text-[#acb2b8]">{sec.body}</p>
                  {/* Embed real gameplay screenshot inline after first narrative section just like Steam Store descriptions! */}
                  {idx === 0 && slides[1] && (
                    <figure className="my-3 overflow-hidden bg-black/40 p-1.5">
                      <img
                        src={slides[1].src}
                        alt={slides[1].caption}
                        onClick={() => setLightboxSrc(slides[1].src)}
                        className="aspect-video w-full cursor-zoom-in object-cover"
                      />
                      <figcaption className="mt-1.5 px-1 text-[11px] text-[#8f98a0]">
                        {slides[1].caption}
                      </figcaption>
                    </figure>
                  )}
                </div>
              ))}
            </div>

            {/* Pantangan / Fitur Utama Box */}
            <div className="border-l-2 border-[#f5a623] bg-black/25 p-4">
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-[#f5a623] uppercase">
                <ShieldAlert className="h-4 w-4" />
                {game.sessionSource ? 'PANTANGAN & MEKANIK UTAMA' : 'FITUR UTAMA'}
              </div>
              <ul className="mt-2.5 space-y-1.5 text-[13px] text-[#c7d5e0]">
                {game.rulesOrFeatures.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono-tech font-bold text-[#66c0f4]">{i + 1}.</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Second Gameplay Screenshot inline if available */}
            {slides[2] && (
              <figure className="overflow-hidden bg-black/40 p-1.5">
                <img
                  src={slides[2].src}
                  alt={slides[2].caption}
                  onClick={() => setLightboxSrc(slides[2].src)}
                  className="aspect-video w-full cursor-zoom-in object-cover"
                />
                <figcaption className="mt-1.5 px-1 text-[11px] text-[#8f98a0]">
                  {slides[2].caption}
                </figcaption>
              </figure>
            )}
          </div>

          {/* Steam Content Warning Box */}
          {game.contentWarning && (
            <div>
              <h2 className="flex items-center gap-2 border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
                <AlertTriangle className="h-4 w-4 text-[#f5a623]" />
                DESKRIPSI KONTEN DEWASA / HOROR
              </h2>
              <p className="mt-2.5 bg-black/20 p-3 text-[12px] leading-relaxed text-[#8f98a0]">
                Developer mendeskripsikan konten game ini sebagai berikut:{' '}
                <span className="text-[#c7d5e0]">{game.contentWarning}</span>
              </p>
            </div>
          )}

          {/* Steam Section: Panduan Tombol & Kontrol */}
          {game.keymaps.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
                <Keyboard className="h-4 w-4 text-[#66c0f4]" />
                PANDUAN TOMBOL &amp; KONTROL
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {game.keymaps.map((km, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 bg-black/25 px-3 py-2 text-[12px]"
                  >
                    <kbd className="shrink-0 rounded-[2px] border border-[#3a6e8c]/60 bg-[#16202d] px-2 py-0.5 font-mono-tech text-[11px] font-bold text-[#66c0f4]">
                      {km.key}
                    </kbd>
                    <span className="text-[#c7d5e0]">{km.action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Steam Section: Persyaratan Sistem (Minimum vs Rekomendasi) */}
          <div>
            <h2 className="flex items-center gap-2 border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
              <Cpu className="h-4 w-4 text-[#66c0f4]" />
              PERSYARATAN SISTEM
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 text-[12px] sm:grid-cols-2">
              <div className="space-y-1.5 bg-black/20 p-3">
                <div className="text-[11px] font-bold tracking-wider text-[#66c0f4] uppercase">
                  MINIMUM:
                </div>
                <div>
                  <span className="text-[#61686d]">Engine: </span>
                  <span className="text-[#c7d5e0]">{game.specs.engine}</span>
                </div>
                <div>
                  <span className="text-[#61686d]">Ukuran: </span>
                  <span className="text-[#beee11]">{game.specs.size}</span>
                </div>
                <div>
                  <span className="text-[#61686d]">Perangkat: </span>
                  <span className="text-[#c7d5e0]">
                    {game.specs.minSystem ?? game.specs.platforms.join(', ')}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 bg-black/20 p-3">
                <div className="text-[11px] font-bold tracking-wider text-[#66c0f4] uppercase">
                  DIREKOMENDASIKAN:
                </div>
                <div>
                  <span className="text-[#61686d]">Kontrol: </span>
                  <span className="text-[#c7d5e0]">{game.specs.controls}</span>
                </div>
                <div>
                  <span className="text-[#61686d]">Audio: </span>
                  <span className="text-[#f5a623]">{game.specs.audio}</span>
                </div>
                <div>
                  <span className="text-[#61686d]">Pengalaman Optimal: </span>
                  <span className="text-[#c7d5e0]">
                    {game.specs.recSystem ?? 'Headphone Stereo & Layar Penuh'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Steam Section: Devlog / Pembaruan Terbaru */}
          {game.changelog.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
                <History className="h-4 w-4 text-[#66c0f4]" />
                CATATAN PEMBARUAN TERBARU
              </h2>
              <div className="mt-3 space-y-2">
                {game.changelog.map((cl, idx) => (
                  <div key={idx} className="bg-black/25 p-3.5 text-[12px]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech font-bold text-[#66c0f4]">{cl.version}</span>
                      <span className="text-[#8f98a0]">{cl.date}</span>
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-[#c7d5e0]">
                      {cl.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Steam Section: Ulasan Pelanggan */}
          <div>
            <div className="flex items-center justify-between border-b border-[#3a6e8c]/60 pb-1">
              <h2 className="text-[14px] font-medium tracking-[0.06em] text-white uppercase">
                ULASAN PENGGUNA ({allReviews.length})
              </h2>
              <span className="font-mono-tech text-[10px] text-[#59bf40]">
                {reviewsSource === 'cloudflare-d1'
                  ? '● TERSIMPAN LIVE DI CLOUDFLARE D1'
                  : 'KOMUNITAS WARUNGINDIE'}
              </span>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-3 bg-[#16202d] p-4">
              <div className="text-[13px] font-semibold text-[#66c0f4]">
                Tulis ulasan untuk {game.title}
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Nama panggilan (opsional)"
                  className="rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-2.5 py-1.5 text-[12px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewRecommended(true)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-[2px] py-1.5 text-[12px] font-semibold transition ${
                      reviewRecommended
                        ? 'bg-[#66c0f4] text-[#171a21]'
                        : 'bg-[#2a475e]/40 text-[#8f98a0]'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewRecommended(false)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-[2px] py-1.5 text-[12px] font-semibold transition ${
                      !reviewRecommended
                        ? 'bg-[#b33939] text-white'
                        : 'bg-[#2a475e]/40 text-[#8f98a0]'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    Tidak
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                placeholder="Apakah kamu merekomendasikan game ini? Tulis ulasanmu di sini..."
                className="mt-2 w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-2.5 py-2 text-[12px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="steam-btn-blue rounded-[2px] px-4 py-1.5 text-[12px] font-semibold disabled:opacity-50"
                >
                  {submittingReview ? 'Menyimpan...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>

            <div className="mt-3 space-y-2.5">
              {allReviews.map((rev) => {
                const helpful = localVotes[rev.id]?.helpful ?? rev.helpfulCount ?? 0;
                const funny = localVotes[rev.id]?.funny ?? rev.funnyCount ?? 0;
                const votedHelpful = Boolean(votedIds[`${rev.id}:helpful`]);
                const votedFunny = Boolean(votedIds[`${rev.id}:funny`]);
                return (
                <div key={rev.id} className="grid grid-cols-1 bg-[#16202d] sm:grid-cols-12">
                  <div className="border-b border-black/20 p-3 sm:col-span-3 sm:border-r sm:border-b-0">
                    <div className="truncate text-[13px] font-bold text-[#c1dbf4]">
                      {rev.author}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8091a2]">
                      {rev.playtimeMinutes} menit tercatat
                    </div>
                  </div>
                  <div className="p-3 sm:col-span-9">
                    <div className="flex items-center gap-3 bg-black/25 p-2">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                          rev.recommended
                            ? 'bg-[#1c5980] text-[#66c0f4]'
                            : 'bg-[#6b2626] text-[#e06666]'
                        }`}
                      >
                        {rev.recommended ? (
                          <ThumbsUp className="h-5 w-5" />
                        ) : (
                          <ThumbsDown className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <div className="text-[14px] font-semibold text-[#d6d7d8]">
                          {rev.recommended ? 'Direkomendasikan' : 'Tidak Direkomendasikan'}
                        </div>
                        <div className="text-[11px] text-[#8091a2]">Diposting: {rev.date}</div>
                      </div>
                    </div>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#acb2b8]">
                      {rev.content}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/5 pt-2 text-[11px] text-[#8091a2]">
                      <span>Apakah ulasan ini membantu?</span>
                      <button
                        type="button"
                        onClick={() => handleVoteReview(rev, 'helpful')}
                        className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 transition ${
                          votedHelpful
                            ? 'bg-[#66c0f4] font-semibold text-[#171a21]'
                            : 'bg-[#212c3d] text-[#66c0f4] hover:bg-[#2a475e] hover:text-white'
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Membantu {helpful > 0 ? `(${helpful})` : ''}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVoteReview(rev, 'funny')}
                        className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 transition ${
                          votedFunny
                            ? 'bg-[#f5a623] font-semibold text-[#171a21]'
                            : 'bg-[#212c3d] text-[#66c0f4] hover:bg-[#2a475e] hover:text-white'
                        }`}
                      >
                        <Smile className="h-3 w-3" />
                        Lucu {funny > 0 ? `(${funny})` : ''}
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Steam Info Boxes Sidebar (4 cols) */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Steam Feature Flags List */}
          <div className="bg-black/25 p-3.5 text-[12px]">
            <div className="space-y-1.5">
              <div
                className={`flex items-start gap-2.5 px-2.5 py-2 ${
                  game.deviceOptimization === 'desktop'
                    ? 'bg-[#1c3247] text-[#66c0f4]'
                    : 'bg-[#163326] text-[#7ee868]'
                }`}
              >
                {game.deviceOptimization === 'desktop' ? (
                  <Monitor className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <div className="font-mono-tech text-[11px] font-bold uppercase">
                    {game.deviceOptimization === 'desktop'
                      ? 'Desktop Optimized'
                      : 'Mobile Optimized'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#c7d5e0]">{game.deviceNote}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-[#1a2a3a] px-2.5 py-1.5 text-[#66c0f4]">
                <Zap className="h-4 w-4 shrink-0 text-[#f5a623]" />
                <span>
                  {game.webPlayFree ? 'Main Langsung di Browser' : 'Build Desktop DRM-Free'}
                </span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#1a2a3a] px-2.5 py-1.5 text-[#66c0f4]">
                <Trophy className="h-4 w-4 shrink-0" />
                <span>Pencapaian WarungIndie ({achProgress.total})</span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#1a2a3a] px-2.5 py-1.5 text-[#66c0f4]">
                <Headphones className="h-4 w-4 shrink-0" />
                <span>Audio Spasial / Earphone</span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#1a2a3a] px-2.5 py-1.5 text-[#66c0f4]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>Durasi: {game.estimatedDuration}</span>
              </div>
            </div>

            {/* Tingkat Horor & Mode */}
            <div className="mt-3 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between text-[11px] text-[#8f98a0]">
                <span>Tingkat Horor:</span>
                <span className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Flame
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < game.scareLevel ? 'fill-[#f5a623] text-[#f5a623]' : 'text-[#314152]'
                      }`}
                    />
                  ))}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#8f98a0]">
                <span>Kesulitan / Mode:</span>
                <span className="font-semibold text-[#c7d5e0]">
                  {game.difficultyLabel}
                  {game.endingsLabel ? ` • ${game.endingsLabel}` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Authentic Steam Language Support Table */}
          <div className="bg-black/25 p-3.5 text-[11px]">
            <div className="mb-2 text-[12px] text-[#8f98a0]">Bahasa:</div>
            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="border-b border-white/10 text-[#8f98a0]">
                  <th className="py-1 text-left font-normal" />
                  <th className="py-1 font-normal">Antarmuka</th>
                  <th className="py-1 font-normal">Audio</th>
                  <th className="py-1 font-normal">Teks</th>
                </tr>
              </thead>
              <tbody>
                {game.languages.map((lang) => (
                  <tr key={lang.name} className="border-b border-white/5 text-[#c7d5e0]">
                    <td className="py-1.5 text-left text-[#8f98a0]">{lang.name}</td>
                    <td className="py-1.5 text-[#66c0f4]">{lang.ui ? '✔' : ''}</td>
                    <td className="py-1.5 text-[#66c0f4]">{lang.audio ? '✔' : ''}</td>
                    <td className="py-1.5 text-[#66c0f4]">{lang.sub ? '✔' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Steam Achievements Sidebar Box */}
          <div className="bg-black/25 p-3.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#8f98a0]">
                Termasuk {achProgress.total} Pencapaian WarungIndie
              </span>
              <span className="font-mono-tech text-[11px] text-[#66c0f4]">
                {achProgress.unlocked}/{achProgress.total} ({achPct}%)
              </span>
            </div>

            <div className="mt-2 h-1.5 w-full bg-[#16202d]">
              <div
                className="h-full bg-[#66c0f4] transition-all duration-500"
                style={{ width: `${achPct}%` }}
              />
            </div>

            <div className="mt-3 space-y-1.5">
              {game.achievements.map((ach) => {
                const unlocked = Boolean(unlockedAchievements[ach.id]);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center gap-2.5 p-2 ${
                      unlocked ? 'bg-[#21374a]' : 'bg-[#16202d]/70 opacity-75'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center border text-base ${
                        unlocked
                          ? 'border-[#66c0f4]/60 bg-[#171a21]'
                          : 'border-white/10 bg-[#11171f]'
                      }`}
                    >
                      {unlocked ? ach.icon : <Lock className="h-3.5 w-3.5 text-[#556772]" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-semibold text-white">
                        {ach.title}
                      </div>
                      <div className="truncate text-[11px] text-[#8f98a0]">{ach.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Related Games */}
          <div className="bg-black/25 p-3.5">
            <h3 className="mb-2.5 text-[12px] tracking-wider text-[#8f98a0] uppercase">
              LAINNYA SEPERTI INI
            </h3>
            <div className="space-y-2">
              {relatedGames.map((rg) => (
                <button
                  key={rg.id}
                  onClick={() => openGameDetail(rg.slug)}
                  className="group flex w-full items-center gap-2.5 bg-[#16202d] p-1.5 text-left transition hover:bg-[#213347]"
                >
                  <img
                    src={rg.coverImage}
                    alt={rg.title}
                    className="h-12 w-24 shrink-0 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-semibold text-[#c7d5e0] group-hover:text-white">
                      {rg.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                      {rg.originalPriceIdr && (
                        <span className="text-[10px] text-[#738895] line-through">
                          {formatIdr(rg.originalPriceIdr)}
                        </span>
                      )}
                      <span className="font-bold text-[#beee11]">{formatIdr(rg.priceIdr)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Screenshot Lightbox Modal */}
      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
        >
          <button
            onClick={() => setLightboxSrc(null)}
            className="absolute top-4 right-4 bg-[#171a21] p-2 text-white hover:bg-[#66c0f4] hover:text-[#171a21]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxSrc}
            alt="Zoom Screenshot"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] border border-[#2a475e] object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
