import React from 'react';
import { Dices, Flame, House, Library, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC<{ onHome: () => void }> = ({ onHome }) => {
  const {
    activePage,
    activePlayerGameId,
    navigateStore,
    navigateLibrary,
    focusSearch,
    dailyChallenge,
    streak,
    openGameDetail,
    launchRandomWebGame,
    t,
  } = useStore();

  // Sembunyikan saat game terbuka satu layar penuh
  if (activePlayerGameId) return null;

  const missionPending = Boolean(dailyChallenge && streak.lastCompletedDay !== dailyChallenge.dayKey);

  const itemClass = (active: boolean) =>
    `relative flex min-h-[56px] flex-col items-center justify-center gap-1 transition active:scale-95 [@media(max-height:450px)]:min-h-[42px]! [@media(max-height:450px)]:flex-row [@media(max-height:450px)]:gap-1.5 ${
      active ? 'text-lampu' : 'text-teks hover:text-krem'
    }`;

  const handleSearchTap = () => {
    if (activePage !== 'store') {
      navigateStore();
    }
    focusSearch();
  };

  const handleInstantPlayTap = () => {
    if (missionPending && dailyChallenge) {
      openGameDetail(dailyChallenge.game.slug);
    } else {
      launchRandomWebGame(true);
    }
  };

  return (
    <nav
      aria-label={t('Menu utama', 'Main menu')}
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-panel2 bg-kayu/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4 text-[11.5px] leading-none font-semibold">
        <button
          type="button"
          onClick={onHome}
          className={itemClass(activePage === 'store' || activePage === 'detail')}
        >
          <House className="h-5 w-5" />
          <span>{t('Beranda', 'Home')}</span>
        </button>

        <button
          type="button"
          onClick={handleSearchTap}
          className={itemClass(false)}
        >
          <Search className="h-5 w-5" />
          <span>{t('Cari', 'Search')}</span>
        </button>

        <button
          type="button"
          onClick={handleInstantPlayTap}
          className={itemClass(false)}
        >
          <span className="relative">
            {missionPending ? <Flame className="h-5 w-5 text-lampu" /> : <Dices className="h-5 w-5 text-lampu" />}
            {missionPending && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-1.5 h-2 w-2 rounded-full bg-cabe ring-2 ring-kayu"
              />
            )}
          </span>
          <span>{missionPending ? t('Misi Malam', 'Daily') : t('Main Acak', 'Random')}</span>
        </button>

        <button
          type="button"
          onClick={navigateLibrary}
          className={itemClass(activePage === 'library')}
        >
          <Library className="h-5 w-5" />
          <span>{t('Pustaka', 'Library')}</span>
        </button>
      </div>
    </nav>
  );
};
