import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { compareByNewest } from '../data/games';
import type { Game } from '../types/game';

const SEEN_KEY = 'warungindie_seen_games_v1';

/** Memberi tahu pengunjung lama jika ada game baru yang dirilis sejak kunjungan terakhir mereka. */
export const NewReleasesNotice: React.FC = () => {
  const { games, openGameDetail, t } = useStore();
  const [freshGames, setFreshGames] = useState<Game[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SEEN_KEY);
      const currentIds = games.map((g) => g.id);
      if (!raw) {
        // Kunjungan pertama: catat katalog saat ini tanpa mengganggu.
        localStorage.setItem(SEEN_KEY, JSON.stringify(currentIds));
        return;
      }
      const seen = new Set<string>(JSON.parse(raw));
      const added = games.filter((g) => !seen.has(g.id)).sort(compareByNewest);
      if (added.length > 0) setFreshGames(added);
    } catch {
      // ignore storage errors
    }
  }, [games]);

  const dismiss = () => {
    setFreshGames([]);
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(games.map((g) => g.id)));
    } catch {
      // ignore
    }
  };

  if (freshGames.length === 0) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cabe/45 bg-panel px-4 py-3 text-[14px] text-krem"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Bell className="h-4 w-4 shrink-0 text-lampu" />
        <span className="font-semibold">
          {freshGames.length}{' '}
          {t(
            'game baru sejak terakhir kali kamu mampir:',
            freshGames.length === 1
              ? 'new game since your last visit:'
              : 'new games since your last visit:'
          )}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {freshGames.slice(0, 3).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                dismiss();
                openGameDetail(g.slug);
              }}
              className="rounded-full bg-panel2 px-3 py-1 text-[13px] font-bold text-lampu hover:bg-lampu hover:text-[#1c1305]"
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t('Tutup pemberitahuan', 'Dismiss notice')}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-redup hover:bg-panel2 hover:text-krem"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
