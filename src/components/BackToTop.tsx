import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/** Tombol mengambang kembali ke atas saat halaman katalog digulir jauh. */
export const BackToTop: React.FC = () => {
  const { activePlayerGameId, t } = useStore();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 680);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible || activePlayerGameId) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('Kembali ke atas', 'Back to top')}
      title={t('Kembali ke atas', 'Back to top')}
      className="wi-pop-in fixed bottom-20 left-3 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-garis/70 bg-panel/95 text-krem shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md transition hover:border-lampu hover:bg-panel2 hover:text-lampu md:bottom-5 md:left-4 lg:right-6 lg:bottom-6 lg:left-auto"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
};
