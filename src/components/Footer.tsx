import React from 'react';
import { useStore } from '../context/StoreContext';
import { CURATED_COLLECTIONS } from '../lib/collections';
import { urlForPage } from '../lib/route';

export const Footer: React.FC = () => {
  const { setSubmitModalOpen, navigateCollection } = useStore();

  return (
    <footer className="mt-16 bg-kayu pt-8 pb-28 text-[14px] text-redup md:pb-8">
      <div className="mx-auto max-w-[1240px] space-y-6 px-4">
        <nav aria-label="Koleksi game" className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-panel2 pb-5">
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
        </nav>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-papan text-[20px] text-krem">Warungnya buka terus.</p>
            <p className="mt-1">Semua game gratis dan langsung main di browser. © 2026 WarungIndie, Senju Studio.</p>
          </div>
          <button
            onClick={() => setSubmitModalOpen(true)}
            className="btn-2 h-11 shrink-0 self-start rounded-full px-5 text-[15px] font-semibold sm:self-auto"
          >
            Kirim game kamu
          </button>
        </div>
      </div>
    </footer>
  );
};
