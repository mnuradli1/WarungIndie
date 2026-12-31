import React, { useMemo } from 'react';
import {
  BadgeCheck,
  Cloud,
  Dices,
  Download,
  FileText,
  Heart,
  Keyboard,
  Library,
  MonitorSmartphone,
  Rss,
  Search,
  Send,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS } from '../lib/collections';
import { urlForPage } from '../lib/route';
import { getStudios } from '../lib/studios';
import { usePwaInstall } from '../lib/usePwaInstall';
import { Logo } from './Logo';

const COLLECTION_LABELS_EN: Record<string, string> = {
  'kampung-apes': 'Kampung Apes (11)',
  'horor-hp': 'Mobile Horror',
  'horor-3d-browser': '3D Browser Horror',
  'horor-indonesia': 'Indonesian Folklore',
  'cctv-dan-cerita': 'CCTV & Night Shift',
  'horor-singkat': 'Quick Play (<20m)',
  'horor-pc-dan-hp': 'Mobile & PC',
  'horor-terseram': 'Scariest (5/5)',
  'balap-dan-strategi-3d': 'Arcade, Racing & Strategy',
  'indonesian-browser-horror-games': 'English Catalog',
};

export const Footer: React.FC = () => {
  const {
    games,
    wishlist,
    navigateStore,
    navigateCollection,
    navigateStudio,
    navigateLibrary,
    navigateWishlist,
    setCommandPaletteOpen,
    setShortcutsOpen,
    launchRandomWebGame,
    setSubmitModalOpen,
    showToast,
    t,
  } = useStore();
  const { canInstall, install } = usePwaInstall();

  const studios = useMemo(() => getStudios(games).slice(0, 4), [games]);

  const trustBadges = [
    { Icon: BadgeCheck, label: t('100% Gratis', '100% Free') },
    { Icon: Zap, label: t('Tanpa Install', 'No Install') },
    { Icon: Cloud, label: 'Cloud Save' },
    { Icon: MonitorSmartphone, label: t('HP · Tablet · PC', 'Phone · Tablet · PC') },
  ];

  const handleInstallPwa = async () => {
    const outcome = await install();
    if (outcome === 'accepted') {
      showToast(t('WarungIndie sudah terpasang di perangkatmu.', 'WarungIndie is installed on your device.'));
    }
  };

  return (
    <footer className="mt-16 border-t border-garis/45 bg-kayu pt-10 pb-28 text-[14px] text-redup md:pt-12 md:pb-10">
      <div className="mx-auto max-w-[1280px] px-4">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand & Studio Trust */}
          <div className="min-w-0 space-y-4">
            <div>
              <button
                type="button"
                onClick={navigateStore}
                aria-label={t('WarungIndie, ke Beranda', 'WarungIndie, go to Home')}
                className="inline-flex min-h-10 items-center gap-2.5 text-left"
              >
                <Logo className="h-9 w-9 shrink-0" />
                <span className="font-papan text-[24px] leading-none text-krem">
                  Warung<span className="text-lampu">Indie</span>
                </span>
              </button>
              <p className="mt-2.5 font-papan text-[17px] leading-snug text-krem">
                {t('Warungnya buka terus.', 'The arcade never closes.')}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-redup">
                {t(
                  `Mainkan ${games.length}+ game indie Indonesia gratis langsung di browser.`,
                  `Play ${games.length}+ free Indonesian indie games right in your browser.`
                )}
              </p>
            </div>

            <ul
              aria-label={t('Keunggulan WarungIndie', 'WarungIndie highlights')}
              className="flex flex-wrap gap-1.5"
            >
              {trustBadges.map(({ Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-garis/55 bg-panel/85 px-2.5 py-1.5 text-[12px] font-semibold text-teks"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>

            <p className="pt-1 text-[12.5px] text-redup">© 2026 WarungIndie, Senju Studio</p>
          </div>

          {/* Col 2: Koleksi Kurasi */}
          <nav aria-label={t('Koleksi Kurasi', 'Curated Collections')} className="min-w-0">
            <h2 className="text-[12px] font-bold tracking-wider text-lampu uppercase">
              {t('Koleksi Kurasi', 'Curated Collections')}
            </h2>
            <ul className="mt-3 space-y-0.5">
              {CURATED_COLLECTIONS.map((col) => (
                <li key={col.slug}>
                  <a
                    href={urlForPage(`#koleksi/${col.slug}`)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      navigateCollection(col.slug);
                    }}
                    className="inline-flex min-h-10 items-center text-[14px] text-teks transition-colors hover:text-lampu hover:underline lg:min-h-8"
                  >
                    {t(col.shortLabel, COLLECTION_LABELS_EN[col.slug] ?? col.shortLabel)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Col 3: Untuk Pemain */}
          <nav aria-label={t('Untuk Pemain', 'For Players')} className="min-w-0">
            <h2 className="text-[12px] font-bold tracking-wider text-lampu uppercase">
              {t('Untuk Pemain', 'For Players')}
            </h2>
            <ul className="-mx-2 mt-3 space-y-0.5">
              <li>
                <button
                  type="button"
                  onClick={navigateLibrary}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-[14px] text-teks transition-colors hover:bg-panel hover:text-krem"
                >
                  <Library className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                  <span className="truncate">{t('Pustaka & Pencapaian', 'Library & Achievements')}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={navigateWishlist}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-[14px] text-teks transition-colors hover:bg-panel hover:text-krem"
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <Heart className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    <span className="truncate">{t('Wishlist', 'Wishlist')}</span>
                  </span>
                  {wishlist.length > 0 && (
                    <span className="shrink-0 rounded-full bg-panel2 px-2 py-0.5 text-[11px] font-bold text-krem tabular-nums">
                      {wishlist.length}
                    </span>
                  )}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCommandPaletteOpen(true)}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-[14px] text-teks transition-colors hover:bg-panel hover:text-krem"
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <Search className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    <span className="truncate">{t('Pencarian Cepat', 'Quick Search')}</span>
                  </span>
                  <kbd className="shrink-0 rounded border border-garis bg-panel2 px-1.5 py-0.5 font-mono-tech text-[11px] font-semibold text-redup">
                    Ctrl+K
                  </kbd>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShortcutsOpen(true)}
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-[14px] text-teks transition-colors hover:bg-panel hover:text-krem"
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <Keyboard className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    <span className="truncate">{t('Pintasan Keyboard', 'Keyboard Shortcuts')}</span>
                  </span>
                  <kbd className="shrink-0 rounded border border-garis bg-panel2 px-1.5 py-0.5 font-mono-tech text-[11px] font-semibold text-redup">
                    ?
                  </kbd>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => launchRandomWebGame(true)}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-[14px] text-teks transition-colors hover:bg-panel hover:text-krem"
                >
                  <Dices className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                  <span className="truncate">{t('Main Game Acak', 'Play Random Game')}</span>
                </button>
              </li>
              {canInstall && (
                <li>
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-[14px] font-semibold text-lampu transition-colors hover:bg-panel hover:text-krem"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('Pasang Aplikasi (PWA)', 'Install App (PWA)')}</span>
                  </button>
                </li>
              )}
            </ul>
          </nav>

          {/* Col 4: Studio & Developer */}
          <div className="min-w-0 space-y-4">
            <div>
              <h2 className="text-[12px] font-bold tracking-wider text-lampu uppercase">
                {t('Studio & Developer', 'Studios & Developers')}
              </h2>
              <ul className="mt-3 space-y-0.5">
                {studios.map((st) => (
                  <li key={st.slug}>
                    <a
                      href={urlForPage(`#studio/${st.slug}`)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        navigateStudio(st.slug);
                      }}
                      className="flex min-h-10 items-center justify-between gap-2 text-[14px] text-teks transition-colors hover:text-lampu hover:underline lg:min-h-8"
                    >
                      <span className="truncate">{st.name}</span>
                      <span className="shrink-0 text-[12px] text-redup tabular-nums">
                        {st.gameCount} {t('game', st.gameCount === 1 ? 'game' : 'games')}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="btn-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-lampu/35 px-4 text-[14px] font-bold text-krem hover:border-lampu/70"
            >
              <Send className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
              <span>{t('Kirim Game Kamu', 'Submit Your Game')}</span>
            </button>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-panel2 pt-3 text-[13px]">
              <a
                href="/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 text-teks transition-colors hover:text-lampu hover:underline lg:min-h-8"
              >
                <Rss className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
                {t('RSS Rilis', 'Release RSS')}
              </a>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 text-redup transition-colors hover:text-lampu hover:underline lg:min-h-8"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                LLMs.txt
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
