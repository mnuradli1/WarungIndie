import React from 'react';
import { useStore } from '../context/StoreContext';
import { urlForPage } from '../lib/route';

/** Tautan asli ke halaman game: bisa dibuka di tab baru, dan bisa diikuti mesin pencari. */
export const GameLink: React.FC<{ slug: string; className?: string; children: React.ReactNode }> = ({
  slug,
  className,
  children,
}) => {
  const { openGameDetail } = useStore();
  return (
    <a
      href={urlForPage(`#game/${slug}`)}
      className={className}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openGameDetail(slug);
      }}
    >
      {children}
    </a>
  );
};
