import React, { useEffect, useRef, useState } from 'react';
import {
  Coffee,
  ExternalLink,
  Gamepad2,
  Globe,
  Info,
  Monitor,
  Smartphone,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { trackEvent } from '../lib/analytics';
import { fetchApprovedPartnerGames, type ApprovedPartnerGame } from '../lib/communityApi';
import { useFocusTrap } from '../lib/useFocusTrap';

const isHttpUrl = (url?: string): boolean => Boolean(url && /^https?:\/\//i.test(url.trim()));

const isFreePrice = (label?: string): boolean => {
  const clean = (label || 'Gratis').trim();
  return /^(gratis|free)\b/i.test(clean);
};

/** Menampilkan game dari developer/publisher indie lain yang telah disetujui di /admin/. */
export const PartnerShowcase: React.FC = () => {
  const { t, setSubmitModalOpen } = useStore();
  const [items, setItems] = useState<ApprovedPartnerGame[]>([]);
  const [brokenCovers, setBrokenCovers] = useState<Record<number, boolean>>({});
  const [selected, setSelected] = useState<ApprovedPartnerGame | null>(null);
  const modalPanelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(modalPanelRef, selected !== null);

  useEffect(() => {
    let active = true;
    fetchApprovedPartnerGames().then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  if (items.length === 0) return null;

  const trackOutbound = (partnerId: number) => {
    trackEvent('click_external', { gameId: `partner-${partnerId}`, page: '#store' });
  };

  const renderCover = (p: ApprovedPartnerGame, eager = false) => {
    const validCover = isHttpUrl(p.coverUrl) && !brokenCovers[p.id];
    const genreLabel = p.genre?.trim() || 'Indie';
    const priceText = p.priceLabel?.trim() || t('Gratis', 'Free');
    const free = isFreePrice(priceText);

    return (
      <div className="relative aspect-video w-full overflow-hidden bg-kayu">
        {validCover ? (
          <img
            src={p.coverUrl}
            alt={p.title}
            loading={eager ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setBrokenCovers((prev) => ({ ...prev, [p.id]: true }))}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#24342a] via-panel to-kayu px-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-garis/60 bg-kayu/60 text-lampu shadow-inner">
              <Gamepad2 className="h-6 w-6" />
            </span>
            <span className="max-w-full truncate text-[12px] font-semibold tracking-wide text-redup">
              {p.studio}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-panel/90 via-panel/30 to-transparent" />
        <span className="pointer-events-none absolute top-2.5 left-2.5 max-w-[48%] truncate rounded-full border border-garis/70 bg-kayu/85 px-2.5 py-0.5 text-[11px] font-semibold text-krem backdrop-blur-xs">
          {genreLabel}
        </span>
        <span
          className={`pointer-events-none absolute top-2.5 right-2.5 max-w-[46%] truncate rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${
            free
              ? 'steam-deal-badge'
              : 'border border-lampu/40 bg-kayu/90 text-lampu backdrop-blur-xs'
          }`}
        >
          {priceText}
        </span>
      </div>
    );
  };

  return (
    <section aria-label={t('Kiriman Indie Partner', 'Community Indie Partners')}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {t('Kiriman developer indie', 'Indie partner showcase')}
        </h2>
        <button
          type="button"
          onClick={() => setSubmitModalOpen(true)}
          className="min-h-[40px] px-1 text-[14px] font-semibold text-lampu hover:underline"
        >
          {t('Kirim gamemu →', 'Submit your game →')}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => {
          const hasPlay = isHttpUrl(p.externalUrl);
          const hasSupport = isHttpUrl(p.supportUrl);
          return (
            <article
              key={p.id}
              className="surface-card group flex flex-col overflow-hidden rounded-2xl transition hover:border-lampu/60"
            >
              <button
                type="button"
                onClick={() => setSelected(p)}
                aria-label={t(`Lihat detail ${p.title}`, `View details for ${p.title}`)}
                className="block w-full text-left focus-visible:outline-offset-[-2px]"
              >
                {renderCover(p)}
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] text-redup">
                    <span className="truncate font-semibold text-lampu">{p.studio}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-kayu/70 px-1.5 py-0.5 text-[11px] font-semibold text-teks">
                      {p.deviceOptimization === 'mobile' ? (
                        <Smartphone className="h-3 w-3 text-[#7ee868]" />
                      ) : (
                        <Monitor className="h-3 w-3 text-lampu" />
                      )}
                      {p.deviceOptimization === 'mobile' ? 'HP' : 'PC'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-[17px] leading-snug font-bold text-krem">
                    <button
                      type="button"
                      onClick={() => setSelected(p)}
                      className="text-left hover:text-lampu hover:underline"
                    >
                      {p.title}
                    </button>
                  </h3>
                  {p.pitch && (
                    <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-teks">
                      {p.pitch}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {hasPlay && (
                    <a
                      href={p.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackOutbound(p.id)}
                      className="btn-main inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t('Main di situsnya', 'Play on site')}</span>
                    </a>
                  )}
                  {hasSupport && (
                    <a
                      href={p.supportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackOutbound(p.id)}
                      className="btn-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-lampu"
                    >
                      <Coffee className="h-3.5 w-3.5 shrink-0" />
                      {t('Dukung / Beli', 'Support / Buy')}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className={`btn-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-krem ${
                      !hasPlay && !hasSupport ? 'flex-1' : ''
                    }`}
                  >
                    <Info className="h-3.5 w-3.5 shrink-0 text-lampu" />
                    {t('Detail', 'Details')}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Partner Detail Preview Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-detail-title"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-4"
        >
          <div
            ref={modalPanelRef}
            onClick={(e) => e.stopPropagation()}
            className="wi-pop-in relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-garis/70 bg-malam shadow-2xl"
          >
            <div className="relative">
              {renderCover(selected, true)}
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t('Tutup detail', 'Close details')}
                className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-garis/70 bg-kayu/85 text-krem backdrop-blur-xs hover:bg-panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div>
                <p className="text-[13px] font-semibold text-lampu">{selected.studio}</p>
                <h3
                  id="partner-detail-title"
                  className="mt-0.5 text-[22px] leading-tight font-bold text-krem"
                >
                  {selected.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-garis/60 bg-panel px-2.5 py-1 font-semibold text-krem">
                    <Tag className="h-3.5 w-3.5 text-lampu" />
                    {selected.genre?.trim() || 'Indie'}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 font-bold ${
                      isFreePrice(selected.priceLabel)
                        ? 'steam-deal-badge'
                        : 'border border-lampu/40 bg-panel text-lampu'
                    }`}
                  >
                    {selected.priceLabel?.trim() || t('Gratis', 'Free')}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-garis/60 bg-panel px-2.5 py-1 font-semibold text-teks">
                    {selected.deviceOptimization === 'mobile' ? (
                      <>
                        <Smartphone className="h-3.5 w-3.5 text-[#7ee868]" />
                        {t('Optimal di HP', 'Mobile-optimized')}
                      </>
                    ) : (
                      <>
                        <Monitor className="h-3.5 w-3.5 text-lampu" />
                        {t('Optimal di PC', 'Desktop-optimized')}
                      </>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-garis/60 bg-panel px-2.5 py-1 font-semibold text-redup">
                    {selected.distributionMode === 'web' ? (
                      <>
                        <Globe className="h-3.5 w-3.5 text-lampu" />
                        {t('Web Arcade', 'Web Arcade')}
                      </>
                    ) : (
                      <>
                        <ExternalLink className="h-3.5 w-3.5 text-lampu" />
                        {t('Situs Partner', 'Partner Site')}
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-garis/40 bg-panel p-4">
                <h4 className="text-[12px] font-semibold tracking-wide text-redup uppercase">
                  {t('Tentang Game Ini', 'About This Game')}
                </h4>
                <p className="mt-1.5 text-[14px] leading-relaxed whitespace-pre-line text-teks">
                  {selected.pitch?.trim() ||
                    t(
                      'Game indie kiriman partner komunitas WarungIndie. Kunjungi situs developer untuk informasi lengkap.',
                      'Community partner indie game featured on WarungIndie. Visit the developer site for full details.'
                    )}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {isHttpUrl(selected.externalUrl) && (
                  <a
                    href={selected.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutbound(selected.id)}
                    className="btn-main inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-bold"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    {t('Main di situsnya', 'Play on site')}
                  </a>
                )}
                {isHttpUrl(selected.supportUrl) && (
                  <a
                    href={selected.supportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutbound(selected.id)}
                    className="btn-2 inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold text-lampu"
                  >
                    <Coffee className="h-4 w-4 shrink-0" />
                    {t('Dukung / Beli', 'Support / Buy')}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="btn-2 inline-flex h-11 items-center justify-center rounded-full px-5 text-[14px] font-semibold text-krem"
                >
                  {t('Tutup', 'Close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
