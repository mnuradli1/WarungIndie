import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe, Monitor, Smartphone, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';

export const HeroSpotlight: React.FC = () => {
  const { games, openGameDetail, launchWebGame } = useStore();
  const featuredGames = games.filter((g) => g.featured);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hoverPreviewImg, setHoverPreviewImg] = useState<string | null>(null);

  useEffect(() => {
    setHoverPreviewImg(null);
  }, [index]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % featuredGames.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [featuredGames.length, paused]);

  const current = featuredGames[index] ?? featuredGames[0];
  if (!current) return null;

  // Use this game's OWN real screenshots for Steam's iconic 2x2 hover preview grid!
  const miniThumbs =
    current.screenshots.length >= 2
      ? current.screenshots.slice(0, 4).map((s, idx) => ({
          id: `${current.id}-s-${idx}`,
          coverImage: s.src,
          title: s.caption,
          slug: current.slug,
        }))
      : [
          current,
          ...featuredGames.filter((g) => g.id !== current.id).slice(0, 3),
        ];

  const mainImage = hoverPreviewImg ?? current.coverImage;

  return (
    <section
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHoverPreviewImg(null);
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[14px] font-medium tracking-[0.06em] text-white uppercase">
          UNGGULAN &amp; DIREKOMENDASIKAN
        </h2>
        <span className="font-mono-tech text-[11px] text-[#f5a623]">
          ⚡ WARUNGINDIE: KLIK LANGSUNG MAIN DI BROWSER
        </span>
      </div>

      {/* Steam Main Carousel Container with Side Arrow Controls */}
      <div className="relative">
        {/* Left Steam Big Arrow */}
        <button
          onClick={() =>
            setIndex((prev) => (prev - 1 + featuredGames.length) % featuredGames.length)
          }
          aria-label="Slide Sebelumnya"
          className="absolute top-1/2 -left-11 z-10 hidden h-[108px] w-[42px] -translate-y-1/2 items-center justify-center rounded-[2px] bg-gradient-to-r from-black/50 to-black/15 text-white/80 transition hover:from-[#66c0f4]/35 hover:text-white xl:flex"
        >
          <ChevronLeft className="h-9 w-9 stroke-[1.75]" />
        </button>

        {/* Right Steam Big Arrow */}
        <button
          onClick={() => setIndex((prev) => (prev + 1) % featuredGames.length)}
          aria-label="Slide Berikutnya"
          className="absolute top-1/2 -right-11 z-10 hidden h-[108px] w-[42px] -translate-y-1/2 items-center justify-center rounded-[2px] bg-gradient-to-l from-black/50 to-black/15 text-white/80 transition hover:from-[#66c0f4]/35 hover:text-white xl:flex"
        >
          <ChevronRight className="h-9 w-9 stroke-[1.75]" />
        </button>

        <div className="grid grid-cols-1 bg-[#0f1922] shadow-[0_0_10px_rgba(0,0,0,0.65)] md:grid-cols-12">
          {/* Left Main Artwork Stage (62% / 7.5 cols -> 7 cols) */}
          <div
            onClick={() => openGameDetail(current.slug)}
            className="group relative aspect-video cursor-pointer overflow-hidden bg-black md:col-span-7 md:aspect-auto md:min-h-[353px]"
          >
            <img
              src={mainImage}
              alt={current.title}
              className="h-full w-full object-cover transition duration-300"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

            {/* WarungIndie Differentiator Ribbon on Bottom-Left */}
            {current.playUrl && (
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    launchWebGame(current.id);
                  }}
                  className="wi-btn-instant inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-[12px] font-extrabold tracking-wide shadow-lg transition"
                >
                  <Zap className="h-3.5 w-3.5 fill-current" />
                  MAIN DI TEMPAT (WEB)
                </button>
                <span className="rounded-[2px] bg-black/75 px-2 py-1 font-mono-tech text-[10px] text-[#c7d5e0]">
                  {current.specs.size}
                </span>
              </div>
            )}
          </div>

          {/* Right Steam Info Panel (5 cols) */}
          <div className="flex flex-col justify-between bg-[radial-gradient(ellipse_at_top_right,#1e3040_0%,#0f1922_70%)] p-4 md:col-span-5">
            <div>
              <button
                onClick={() => openGameDetail(current.slug)}
                className="block text-left text-[22px] font-normal leading-tight text-white transition hover:text-[#66c0f4]"
              >
                {current.title}
              </button>

              {/* Iconic Steam 2x2 Thumbnail Grid */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {miniThumbs.map((thumb) => (
                  <button
                    key={thumb.id}
                    type="button"
                    onMouseEnter={() => setHoverPreviewImg(thumb.coverImage)}
                    onMouseLeave={() => setHoverPreviewImg(null)}
                    onClick={() => openGameDetail(thumb.slug)}
                    className="group relative aspect-video overflow-hidden bg-black opacity-80 ring-1 ring-white/5 transition hover:opacity-100 hover:ring-[#66c0f4]"
                  >
                    <img
                      src={thumb.coverImage}
                      alt={thumb.title}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <div className="text-[16px] font-normal text-white">
                  {current.webPlayFree ? 'Tersedia Main di Browser' : 'Tersedia Sekarang'}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${
                      current.deviceOptimization === 'desktop'
                        ? 'bg-[#2a475e] text-[#66c0f4]'
                        : 'bg-[#1c3d2e] text-[#7ee868]'
                    }`}
                  >
                    {current.deviceOptimization === 'desktop' ? '🖥️ DESKTOP OPT' : '📱 MOBILE OPT'}
                  </span>
                  {current.sessionSource && (
                    <span className="rounded-[2px] bg-[#f5a623]/20 px-1.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#f5a623]">
                      {current.sessionSource}
                    </span>
                  )}
                  {current.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[2px] bg-white/10 px-1.5 py-0.5 text-[11px] text-[#c7d5e0]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Steam Price + Platform Icons Row */}
            <div className="mt-4 flex items-end justify-between gap-2 pt-2">
              <div className="flex items-center gap-1.5">
                {current.webPlayFree ? (
                  <div className="flex items-center bg-black/50 text-[12px]">
                    <span className="bg-[#f5a623] px-1.5 py-0.5 font-mono-tech text-[11px] font-extrabold text-[#171a21]">
                      WEB GRATIS
                    </span>
                    <span className="px-2 py-0.5 text-[11px] text-[#acdbf5]">
                      Pack {formatIdr(current.priceIdr)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center bg-black/50 text-[12px]">
                    {current.discountPercent && (
                      <span className="steam-discount-tag px-1.5 py-0.5 font-bold">
                        -{current.discountPercent}%
                      </span>
                    )}
                    <span className="px-2 py-0.5 text-[#acdbf5]">
                      {formatIdr(current.priceIdr)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-[#8f98a0]">
                {current.playUrl && (
                  <span title="Main Langsung di Browser">
                    <Globe className="h-3.5 w-3.5 text-[#f5a623]" />
                  </span>
                )}
                <span title="Desktop PC">
                  <Monitor className="h-3.5 w-3.5" />
                </span>
                <span title="Mobile Friendly">
                  <Smartphone className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Steam Rectangular Pager Thumbs */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {featuredGames.map((g, i) => (
          <button
            key={g.id}
            onClick={() => setIndex(i)}
            aria-label={`Pilih ${g.title}`}
            className={`h-[9px] w-[15px] rounded-[2px] transition ${
              i === index ? 'bg-white/60' : 'bg-white/20 hover:bg-white/35'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
