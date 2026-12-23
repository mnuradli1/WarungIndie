import React, { useMemo, useState } from 'react';
import {
  Check,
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
  Play,
  Share2,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';

export const GameDetailView: React.FC = () => {
  const {
    games,
    selectedGameSlug,
    navigateStore,
    openGameDetail,
    launchWebGame,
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
  } = useStore();

  const game = useMemo(
    () => games.find((g) => g.slug === selectedGameSlug) ?? games[0],
    [games, selectedGameSlug]
  );

  const [inlinePlaying, setInlinePlaying] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRecommended, setReviewRecommended] = useState(true);

  if (!game) return null;

  const wishlisted = wishlist.includes(game.id);
  const ownedPaid = isOwnedPaid(game.id);
  const inLib = isInLibrary(game.id);
  const inCart = isInCart(game.id);
  const allReviews = [...(userReviews[game.id] ?? []), ...game.initialReviews];
  const relatedGames = games.filter((g) => g.id !== game.id).slice(0, 3);
  const achProgress = getGameAchievementProgress(game.id);
  const achPct =
    achProgress.total > 0 ? Math.round((achProgress.unlocked / achProgress.total) * 100) : 0;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewContent.trim()) return;
    addReview(game.id, {
      author: reviewAuthor.trim() || 'PemainWarung',
      recommended: reviewRecommended,
      playtimeMinutes: 18,
      content: reviewContent.trim(),
    });
    setReviewContent('');
  };

  const handleShare = () => {
    const shareUrl = `https://warungindie.com/#game/${game.slug}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    showToast(`Link disalin: ${shareUrl}`);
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
          <h1 className="text-[26px] font-normal leading-tight text-white">{game.title}</h1>
          <div className="flex items-center gap-2">
            {game.playUrl && (
              <button
                onClick={() => launchWebGame(game.id)}
                className="wi-btn-instant inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[12px] font-extrabold"
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                Main di Tempat (Web)
              </button>
            )}
            <button
              onClick={handleShare}
              className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[12px] font-medium"
            >
              <Share2 className="h-3.5 w-3.5" />
              Bagikan Link
            </button>
          </div>
        </div>
      </div>

      {/* === 2. STEAM TOP HIGHLIGHT BOX (62% Media/Live Stage + 38% Right Glancer) === */}
      <div className="grid grid-cols-1 gap-4 bg-gradient-to-r from-[#0e151d]/95 via-[#131d29]/95 to-[#16202d]/95 p-3 shadow-[0_0_10px_rgba(0,0,0,0.4)] lg:grid-cols-12">
        {/* Left Stage (7.5 -> 8 cols) */}
        <div className="flex flex-col lg:col-span-8">
          <div className="relative bg-black">
            {inlinePlaying && game.playUrl ? (
              <div className="flex flex-col items-center justify-center bg-[#06080c] p-3">
                <div className="h-[580px] w-full max-w-[400px] overflow-hidden border border-[#2a475e] bg-black shadow-2xl">
                  <iframe
                    src={game.playUrl}
                    title={game.title}
                    className="h-full w-full border-0"
                    allow="autoplay; fullscreen"
                  />
                </div>
              </div>
            ) : (
              <div className="group relative aspect-video overflow-hidden bg-black">
                <img
                  src={game.coverImage}
                  alt={game.title}
                  className="h-full w-full object-cover"
                />
                {game.playUrl && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/40">
                    <button
                      onClick={() => launchWebGame(game.id)}
                      className="wi-btn-instant flex items-center gap-2 rounded-[2px] px-5 py-3 text-[14px] font-extrabold shadow-2xl transition hover:scale-105"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      MAIN LANGSUNG DI TEMPAT
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Steam Media Strip / Mode Switcher underneath */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 bg-black/35 px-2.5 py-2 text-[12px]">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setInlinePlaying(false)}
                className={`rounded-[2px] px-3 py-1 font-medium transition ${
                  !inlinePlaying
                    ? 'bg-[#2a475e] text-white'
                    : 'bg-black/30 text-[#8f98a0] hover:text-white'
                }`}
              >
                Artwork Utama
              </button>
              {game.playUrl && (
                <button
                  onClick={() => setInlinePlaying(true)}
                  className={`inline-flex items-center gap-1 rounded-[2px] px-3 py-1 font-semibold transition ${
                    inlinePlaying
                      ? 'bg-[#f5a623] text-[#171a21]'
                      : 'bg-[#f5a623]/15 text-[#f5a623] hover:bg-[#f5a623]/30'
                  }`}
                >
                  <Zap className="h-3 w-3 fill-current" />
                  Main Langsung di Halaman Ini
                </button>
              )}
            </div>

            {game.playUrl && (
              <button
                onClick={() => launchWebGame(game.id)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#66c0f4] hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Buka Overlay Arcade / Layar Penuh
              </button>
            )}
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
                <dd className="text-[#66c0f4]">{game.developer}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                  PENERBIT:
                </dt>
                <dd className="text-[#66c0f4]">{game.publisher}</dd>
              </div>
              {game.sessionSource && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-[10px] tracking-wider text-[#556772] uppercase">
                    SUMBER SESI:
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
              wishlisted
                ? 'bg-[#67c1f5] text-[#171a21]'
                : 'steam-btn-blue'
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
            <a
              href={game.playUrl}
              target="_blank"
              rel="noreferrer"
              className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[13px] font-medium"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Buka di Tab Baru
            </a>
          )}
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#8f98a0]">
          <Users className="h-3.5 w-3.5 text-[#59bf40]" />
          <span>
            <strong className="text-[#c7d5e0]">{game.activePlayers}</strong> sedang bermain sekarang
          </span>
        </div>
      </div>

      {/* === 4. MAIN 2-COLUMN STEAM STORE BODY (65% Left / 35% Right) === */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Main Content (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Steam Purchase / Play Box 1: WarungIndie Instant Web Play */}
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

              {/* Steam Overlapping Bottom-Right Price/Action Bar */}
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

            {/* Steam Overlapping Bottom-Right Green Action Bar */}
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

          {/* Steam Section: Tentang Game Ini */}
          <div className="pt-3">
            <h2 className="border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
              TENTANG GAME INI
            </h2>
            <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-[#acb2b8]">
              {game.fullDescription.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Pantangan / Mekanik */}
            <div className="mt-5 border-l-2 border-[#f5a623] bg-black/25 p-4">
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
          </div>

          {/* Steam Section: Panduan Tombol & Kontrol */}
          {game.keymaps.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
                <Keyboard className="h-4 w-4 text-[#66c0f4]" />
                PANDUAN TOMBOL &amp; KONTROL (HP / DESKTOP)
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

          {/* Steam Section: Spesifikasi Sistem */}
          <div>
            <h2 className="flex items-center gap-2 border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
              <Cpu className="h-4 w-4 text-[#66c0f4]" />
              SPESIFIKASI &amp; DUKUNGAN TEKNIS
            </h2>
            <dl className="mt-3 grid grid-cols-1 gap-2 text-[12px] sm:grid-cols-2">
              <div className="bg-black/20 p-2.5">
                <dt className="text-[#61686d]">Engine:</dt>
                <dd className="text-[#c7d5e0]">{game.specs.engine}</dd>
              </div>
              <div className="bg-black/20 p-2.5">
                <dt className="text-[#61686d]">Ukuran Build:</dt>
                <dd className="text-[#beee11]">{game.specs.size}</dd>
              </div>
              <div className="bg-black/20 p-2.5">
                <dt className="text-[#61686d]">Kontrol:</dt>
                <dd className="text-[#c7d5e0]">{game.specs.controls}</dd>
              </div>
              <div className="bg-black/20 p-2.5">
                <dt className="text-[#61686d]">Rekomendasi Audio:</dt>
                <dd className="text-[#f5a623]">{game.specs.audio}</dd>
              </div>
            </dl>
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
            <h2 className="border-b border-[#3a6e8c]/60 pb-1 text-[14px] font-medium tracking-[0.06em] text-white uppercase">
              ULASAN PENGGUNA ({allReviews.length})
            </h2>

            {/* Write Steam Review Box */}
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
                  className="steam-btn-blue rounded-[2px] px-4 py-1.5 text-[12px] font-semibold"
                >
                  Kirim Ulasan
                </button>
              </div>
            </form>

            {/* Authentic Steam Review Cards */}
            <div className="mt-3 space-y-2.5">
              {allReviews.map((rev) => (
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
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Steam Info Boxes Sidebar (4 cols) */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Steam Feature Flags List */}
          <div className="bg-black/25 p-3.5 text-[12px]">
            <div className="space-y-1.5">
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
                  onClick={() => {
                    setInlinePlaying(false);
                    openGameDetail(rg.slug);
                  }}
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
                    <div className="mt-0.5 text-[11px] text-[#66c0f4]">
                      {rg.webPlayFree ? 'Gratis (Web)' : formatIdr(rg.priceIdr)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
