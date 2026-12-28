import React, { useMemo } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildHomeFaqs } from '../lib/seoData';

/**
 * Seksi FAQ ringkas di bagian bawah beranda — selaras 1:1 dengan JSON-LD FAQPage
 * untuk meningkatkan hasil kaya Google (Rich Snippets) dan sitasi mesin AI (GEO).
 */
export const HomeSeoFaq: React.FC = () => {
  const { games, lang, t } = useStore();
  const faqs = useMemo(() => buildHomeFaqs(games.length), [games.length]);

  return (
    <section
      aria-label={t('Pertanyaan umum tentang WarungIndie', 'Frequently asked questions')}
      className="rounded-2xl bg-panel/75 p-5 md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-lampu uppercase">
            <HelpCircle className="h-3.5 w-3.5" />
            {t('Tentang WarungIndie', 'About WarungIndie')}
          </p>
          <h2 className="mt-1 font-papan text-[24px] leading-tight text-krem md:text-[30px]">
            {t('Pertanyaan yang sering ditanyakan', 'Frequently asked questions')}
          </h2>
        </div>
        <p className="max-w-md text-[14px] text-redup">
          {t(
            `Etalase ${games.length} game indie Indonesia gratis (horor, balap 3D, strategi) langsung di browser HP & PC tanpa download.`,
            `A catalog of ${games.length} free Indonesian indie games (horror, 3D racing, strategy) playable directly in desktop and mobile browsers.`
          )}
        </p>
      </div>

      <div className="mt-4 grid gap-2.5 md:grid-cols-2">
        {faqs.map((item) => (
          <details
            key={item.qId}
            className="group rounded-xl bg-kayu/65 px-4 py-3 text-[14px] transition open:bg-kayu"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span>{lang === 'en' ? item.qEn : item.qId}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-lampu transition group-open:rotate-180" />
            </summary>
            <p className="mt-2.5 leading-relaxed text-teks">{lang === 'en' ? item.aEn : item.aId}</p>
          </details>
        ))}
      </div>
    </section>
  );
};
