import React, { useEffect, useState } from 'react';
import { Coffee, ExternalLink, Monitor, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchApprovedPartnerGames, type ApprovedPartnerGame } from '../lib/communityApi';

/** Menampilkan game dari developer/publisher indie lain yang telah disetujui di /admin/. */
export const PartnerShowcase: React.FC = () => {
  const { t, setSubmitModalOpen } = useStore();
  const [items, setItems] = useState<ApprovedPartnerGame[]>([]);

  useEffect(() => {
    let active = true;
    fetchApprovedPartnerGames().then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section aria-label={t('Kiriman Indie Partner', 'Community Indie Partners')}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-papan text-[26px] leading-tight text-krem md:text-[32px]">
          {t('Kiriman developer indie', 'Indie partner showcase')}
        </h2>
        <button
          type="button"
          onClick={() => setSubmitModalOpen(true)}
          className="text-[14px] font-semibold text-lampu hover:underline"
        >
          {t('Kirim gamemu →', 'Submit your game →')}
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <article key={p.id} className="flex flex-col justify-between rounded-2xl bg-panel p-4">
            <div>
              <div className="flex items-center justify-between gap-2 text-[12px] text-redup">
                <span className="font-semibold text-lampu">{p.studio}</span>
                <span className="inline-flex items-center gap-1">
                  {p.deviceOptimization === 'mobile' ? (
                    <Smartphone className="h-3.5 w-3.5" />
                  ) : (
                    <Monitor className="h-3.5 w-3.5" />
                  )}
                  {p.deviceOptimization === 'mobile' ? 'HP' : 'PC'}
                </span>
              </div>
              <h3 className="mt-1 text-[17px] font-bold text-krem">{p.title}</h3>
              {p.pitch && <p className="mt-1.5 line-clamp-3 text-[14px] leading-relaxed text-teks">{p.pitch}</p>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {/^https?:\/\//i.test(p.externalUrl) && (
                <a
                  href={p.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-main inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-bold"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t('Main di situsnya', 'Play on site')}
                </a>
              )}
              {/^https?:\/\//i.test(p.supportUrl) && (
                <a
                  href={p.supportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-lampu"
                >
                  <Coffee className="h-3.5 w-3.5" />
                  {t('Dukung', 'Support')}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
