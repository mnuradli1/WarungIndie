import React, { useEffect, useRef, useState } from 'react';
import { Ghost, Image as ImageIcon, MessageCircle, SkipForward, ThumbsUp, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { readUserReactions, toggleGameReaction, writeUserReaction } from '../lib/communityApi';
import { activeStreakCount } from '../lib/dailyChallenge';
import { shareKartuNyali } from '../lib/shareCard';
import { suggestGames } from '../lib/suggest';
import { thumb } from '../lib/thumb';
import type { Game } from '../types/game';

/** Muncul setelah game ditutup (minimal 30 detik main): ajak bereaksi, berbagi Kartu Nyali, berkomentar, atau lanjut ke game lain. */
export const AfterPlay: React.FC = () => {
  const {
    games,
    library,
    streak,
    activeMarathon,
    nextMarathonGame,
    clearMarathon,
    activePlayerGameId,
    selectedGameSlug,
    activePage,
    isMobileDevice,
    getGameAchievementProgress,
    launchWebGame,
    openGameDetail,
    refreshReactions,
    showToast,
    t,
  } = useStore();
  const session = useRef<{ id: string; start: number } | null>(null);
  const [done, setDone] = useState<{ game: Game; next: Game[] } | null>(null);
  const [mine, setMine] = useState<{ like?: boolean; scare?: boolean }>({});
  const time = (id: string) => library[id]?.playtimeSeconds ?? 0;

  useEffect(() => {
    const last = session.current;
    if (activePlayerGameId) {
      session.current = { id: activePlayerGameId, start: time(activePlayerGameId) };
      setDone(null);
      return;
    }
    session.current = null;
    const game = last && games.find((g) => g.id === last.id);
    const inMarathon = Boolean(activeMarathon && last && activeMarathon.gameIds[activeMarathon.index] === last.id);
    if (!last || !game || (!inMarathon && time(last.id) - last.start < 30)) return;
    setMine(readUserReactions()[game.id] ?? {});
    setDone({ game, next: suggestGames(games, time, isMobileDevice ? 'mobile' : 'desktop', game.id, 2) });
    // Hanya saat game dibuka atau ditutup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlayerGameId]);

  if (!done || activePlayerGameId) return null;
  const { game, next } = done;

  const react = async (kind: 'like' | 'scare') => {
    const undo = Boolean(mine[kind]);
    setMine((prev) => ({ ...prev, [kind]: !undo }));
    writeUserReaction(game.id, kind, !undo);
    await toggleGameReaction(game.id, kind, undo);
    refreshReactions();
    if (!undo) showToast(kind === 'scare' ? 'Ditandai seram!' : 'Terima kasih rekomendasinya!');
  };

  const shareCard = async () => {
    const ach = getGameAchievementProgress(game.id);
    const mode = await shareKartuNyali({
      game,
      playtimeMinutes: Math.max(1, Math.round(time(game.id) / 60)),
      unlockedCount: ach.unlocked,
      totalAchievements: ach.total,
      streakDays: activeStreakCount(streak),
    });
    showToast(
      mode === 'shared'
        ? 'Kartu Nyali dibagikan!'
        : mode === 'downloaded'
          ? 'Kartu Nyali diunduh (PNG)'
          : 'Gagal membuat Kartu Nyali'
    );
  };

  const comment = () => {
    setDone(null);
    if (activePage !== 'detail' || selectedGameSlug !== game.slug) openGameDetail(game.slug);
    // Tunggu halaman game tergambar
    setTimeout(() => {
      document.getElementById('komentar')?.scrollIntoView();
      document.getElementById('isi-komentar')?.focus({ preventScroll: true });
    }, 250);
  };

  return (
    <section
      aria-label="Setelah main"
      className="fixed inset-x-3 bottom-[76px] z-40 rounded-2xl bg-panel2 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.6)] md:right-6 md:bottom-6 md:left-auto md:w-[400px]"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[18px] leading-snug font-bold text-krem">
          {t(`Gimana ${game.title}?`, `How was ${game.title}?`)}
        </p>
        <button
          onClick={() => {
            setDone(null);
            clearMarathon();
          }}
          aria-label="Tutup"
          className="-mt-2 -mr-2 flex h-10 w-10 shrink-0 items-center justify-center text-teks hover:text-krem"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      {activeMarathon && activeMarathon.gameIds[activeMarathon.index] === game.id && (
        <button
          type="button"
          onClick={() => {
            setDone(null);
            nextMarathonGame();
          }}
          className="btn-main mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[15px] font-bold"
        >
          <SkipForward className="h-4 w-4" />
          {activeMarathon.index + 1 < activeMarathon.gameIds.length
            ? `${t('Lanjut Maraton', 'Next Marathon Game')} (${activeMarathon.index + 2}/${activeMarathon.gameIds.length})`
            : t('Tamatkan Maraton!', 'Complete Marathon!')}
        </button>
      )}
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => react('like')}
          aria-pressed={Boolean(mine.like)}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold transition ${
            mine.like ? 'bg-lampu text-[#1c1305]' : 'bg-panel text-teks hover:text-krem'
          }`}
        >
          <ThumbsUp className="h-4 w-4" />
          {t('Suka', 'Like')}
        </button>
        <button
          type="button"
          onClick={() => react('scare')}
          aria-pressed={Boolean(mine.scare)}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold transition ${
            mine.scare ? 'bg-cabe text-white' : 'bg-panel text-teks hover:text-krem'
          }`}
        >
          <Ghost className="h-4 w-4" />
          {t('Seram!', 'Scary!')}
        </button>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          onClick={comment}
          className="btn-main flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-bold"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          {t('Komentar', 'Comment')}
        </button>
        <button
          type="button"
          onClick={shareCard}
          className="btn-2 flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold"
        >
          <ImageIcon className="h-4 w-4 shrink-0 text-lampu" />
          {t('Kartu Nyali', 'Share Card')}
        </button>
      </div>
      <p className="mt-4 mb-2 text-[14px] text-teks">{t('Atau lanjut main yang ini:', 'Or play this next:')}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {next.map((g) => (
          <button key={g.id} onClick={() => launchWebGame(g.id)} className="group text-left">
            <img src={thumb(g.coverImage)} alt="" className="aspect-video w-full rounded-lg object-cover" />
            <span className="mt-1.5 block truncate text-[14px] font-bold text-krem group-hover:text-lampu">{g.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
