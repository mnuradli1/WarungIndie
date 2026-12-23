import React from 'react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setSubmitModalOpen } = useStore();

  return (
    <footer className="mt-16 bg-kayu pt-8 pb-28 text-[14px] text-redup md:pb-8">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between">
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
    </footer>
  );
};
