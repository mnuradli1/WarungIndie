import React from 'react';
import { Dices, Flame, House, Library } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC<{ onHome: () => void }> = ({ onHome }) => {
  const {
    activePage,
    activePlayerGameId,
    navigateLibrary,
    dailyChallenge,
    streak,
    launchWebGame,
    launchRandomWebGame,
    t,
  } = useStore();

  // Sembunyikan saat game terbuka satu layar penuh
  if (activePlayerGameId) return null;

  const missionPending = Boolean(dailyChallenge && streak.lastCompletedDay !== dailyChallenge.dayKey);

  const itemClass = (active: boolean) =>
    `relative flex min-h-[56px] flex-col items-center justify-center gap-1 transition ${
      active ? 'text-lampu' : 'text-teks'
    }`;

  const handleMiddleTap = () => {
    if (missionPending && dailyChallenge) {
      launchWebGame(dailyChallenge.game.id);
    } else {
      launchRandomWebGame(true);
    }
  };

  return (
    <nav
      aria-label={t('Menu utama', 'Main menu')}
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-panel2 bg-kayu pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-3 text-[13px] font-semibold">
        <button onClick={onHome} className={itemClass(activePage === 'store' || activePage === 'detail')}>
          <House className="h-5 w-5" />
          {t('Beranda', 'Home')}
        </button>
        <button onClick={handleMiddleTap} className={itemClass(false)}>
          <span className="relative">
            {missionPending ? <Flame className="h-5 w-5 text-lampu" /> : <Dices className="h-5 w-5 text-lampu" />}
            {missionPending && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-1.5 h-2 w-2 rounded-full bg-cabe ring-2 ring-kayu"
              />
            )}
          </span>
          {missionPending ? t('Misi Malam', 'Daily') : t('Main Acak', 'Random')}
        </button>
        <button onClick={navigateLibrary} className={itemClass(activePage === 'library')}>
          <Library className="h-5 w-5" />
          {t('Pustaka', 'Library')}
        </button>
      </div>
    </nav>
  );
};
