import React from 'react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setSubmitModalOpen } = useStore();

  return (
    <footer className="mt-10 w-full bg-[#171a21] pt-6 pb-24 text-[13px] text-[#aeb5be] md:pb-6">
      <div className="mx-auto flex max-w-[1140px] flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 WarungIndie, Senju Studio. Semua game gratis dan langsung main di browser.</p>
        <button
          onClick={() => setSubmitModalOpen(true)}
          className="self-start py-2 text-[#66c0f4] hover:text-white"
        >
          Kirim game kamu
        </button>
      </div>
    </footer>
  );
};
