import React from 'react';
import { Rss } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS } from '../lib/collections';
import { urlForPage } from '../lib/route';
import { getStudios } from '../lib/studios';

export const Footer: React.FC = () => {
  const { games, setSubmitModalOpen, navigateCollection, navigateStudio, t } = useStore();
  const studios = getStudios(games);

  return (
    <footer className="mt-16 bg-kayu pt-8 pb-28 text-[14px] text-redup md:pb-8">
      <div className="mx-auto max-w-[1240px] space-y-6 px-4">
        <nav aria-label="Koleksi dan studio" className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-panel2 pb-5">
          <span className="font-semibold text-krem">Koleksi:</span>
          {CURATED_COLLECTIONS.map((col) => (
            <a
              key={col.slug}
              href={urlForPage(`#koleksi/${col.slug}`)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigateCollection(col.slug);
              }}
              className="text-teks hover:text-lampu hover:underline"
            >
              {col.shortLabel}
            </a>
          ))}
          <span className="text-garis" aria-hidden="true">·</span>
          {studios.slice(0, 3).map((st) => (
            <a
              key={st.slug}
              href={urlForPage(`#studio/${st.slug}`)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigateStudio(st.slug);
              }}
              className="text-teks hover:text-lampu hover:underline"
            >
              {st.name}
            </a>
          ))}
          <div className="flex items-center gap-4 sm:ml-auto">
            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-teks hover:text-lampu hover:underline"
            >
              <Rss className="h-3.5 w-3.5 text-lampu" />
              RSS Rilis
            </a>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-redup hover:text-lampu hover:underline"
            >
              LLMs.txt
            </a>
          </div>
        </nav>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-papan text-[20px] text-krem">
              {t('Warungnya buka terus.', 'The arcade never closes.')}
            </p>
            <p className="mt-1">
              {t(
                'Semua game gratis dan langsung main di browser. © 2026 WarungIndie, Senju Studio.',
                'All games are free and instant in your browser. © 2026 WarungIndie, Senju Studio.'
              )}
            </p>
          </div>
          <button
            onClick={() => setSubmitModalOpen(true)}
            className="btn-2 h-11 shrink-0 self-start rounded-full px-5 text-[15px] font-semibold sm:self-auto"
          >
            {t('Kirim game kamu', 'Submit your game')}
          </button>
        </div>
      </div>
    </footer>
  );
};
