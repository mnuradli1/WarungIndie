import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, Ghost, Image as ImageIcon, MessageCircle, SkipForward, ThumbsUp, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isHorrorGame } from '../lib/collections';
import { readUserReactions, toggleGameReaction, writeUserReaction } from '../lib/communityApi';
import { activeStreakCount } from '../lib/dailyChallenge';
import { prefetchGameUrl } from '../lib/device';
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
    authModalOpen,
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
  const [done, setDone] = useState<{ game: Game; next: Game[]; sessionSeconds: number } | null>(null);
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
    const sessionSeconds = last ? Math.max(0, time(last.id) - last.start) : 0;
    const inMarathon = Boolean(activeMarathon && last && activeMarathon.gameIds[activeMarathon.index] === last.id);
    if (!last || !game || (!inMarathon && sessionSeconds < 30)) return;
    setMine(readUserReactions()[game.id] ?? {});
    setDone({
      game,
      next: suggestGames(games, time, isMobileDevice ? 'mobile' : 'desktop', game.id, 2),
      sessionSeconds,
    });
    // Hanya saat game dibuka atau ditutup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlayerGameId]);

  if (!done || activePlayerGameId || authModalOpen) return null;
  const { game, next, sessionSeconds } = done;
  const horror = isHorrorGame(game);
  const ach = getGameAchievementProgress(game.id);

  const sessionDurationLabel = (() => {
    if (sessionSeconds < 60) {
      const secs = Math.round(sessionSeconds);
      return secs > 0 ? `${secs} ${t('dtk', 'sec')}` : t('<1 mnt', '<1 min');
    }
    const mins = Math.max(1, Math.round(sessionSeconds / 60));
    if (mins < 60) return `${mins} ${t('mnt', 'min')}`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem > 0
      ? `${hrs} ${t('jam', 'hr')} ${rem} ${t('mnt', 'min')}`
      : `${hrs} ${t('jam', 'hr')}`;
  })();

  const react = async (kind: 'like' | 'scare') => {
    const undo = Boolean(mine[kind]);
    setMine((prev) => ({ ...prev, [kind]: !undo }));
    writeUserReaction(game.id, kind, !undo);
    await toggleGameReaction(game.id, kind, undo);
    refreshReactions();
    if (!undo) {
      showToast(
        kind === 'scare'
          ? horror
            ? t('Ditandai seram!', 'Marked as scary!')
            : t('Ditandai seru!', 'Marked as awesome!')
          : t('Terima kasih rekomendasinya!', 'Thanks for your recommendation!')
      );
    }
  };

  const shareCard = async () => {
    const mode = await shareKartuNyali({
      game,
      playtimeMinutes: Math.max(1, Math.round(time(game.id) / 60)),
      unlockedCount: ach.unlocked,
      totalAchievements: ach.total,
      streakDays: activeStreakCount(streak),
    });
    showToast(
      mode === 'shared'
        ? horror
          ? t('Kartu Nyali dibagikan!', 'Horror Card shared!')
          : t('Kartu Skor dibagikan!', 'Score Card shared!')
        : mode === 'downloaded'
          ? horror
            ? t('Kartu Nyali diunduh (PNG)', 'Horror Card downloaded (PNG)')
            : t('Kartu Skor diunduh (PNG)', 'Score Card downloaded (PNG)')
          : t('Gagal membuat kartu bagikan', 'Failed to create share card')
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
      aria-label={t('Setelah main', 'After play')}
      className="surface-card wi-pop-in fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 max-h-[84dvh] overflow-y-auto rounded-2xl border-garis/75! p-4 shadow-[0_16px_48px_rgba(0,0,0,0.72)]! md:right-6 md:bottom-6 md:left-auto md:w-[410px] [@media(max-height:500px)]:bottom-2 [@media(max-height:500px)]:max-h-[92dvh] [@media(max-height:500px)]:p-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-lampu/30 bg-kayu/80 px-2.5 py-1 text-[11.5px] font-semibold text-teks tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-lampu" aria-hidden="true" />
            <span className="truncate">
              {t('Sesi selesai', 'Session complete')} · {sessionDurationLabel}
              {ach.total > 0 ? ` · ${ach.unlocked}/${ach.total} ${t('pencapaian', 'achievements')}` : ''}
            </span>
          </p>
          <p className="mt-2 text-[18px] leading-snug font-bold text-krem">
            {t(`Gimana ${game.title}?`, `How was ${game.title}?`)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDone(null);
            clearMarathon();
          }}
          aria-label={t('Tutup', 'Close')}
          className="-mt-1.5 -mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-teks transition hover:bg-panel2 hover:text-krem"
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
          className="btn-main mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[15px] font-bold"
        >
          <SkipForward className="h-4 w-4" />
          {activeMarathon.index + 1 < activeMarathon.gameIds.length
            ? `${t('Lanjut Maraton', 'Next Marathon Game')} (${activeMarathon.index + 2}/${activeMarathon.gameIds.length})`
            : t('Tamatkan Maraton!', 'Complete Marathon!')}
        </button>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => react('like')}
          aria-pressed={Boolean(mine.like)}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border text-[14px] font-semibold transition ${
            mine.like
              ? 'border-lampu bg-lampu text-[#1c1305]'
              : 'border-garis/55 bg-panel text-teks hover:border-lampu/50 hover:text-krem'
          }`}
        >
          <ThumbsUp className="h-4 w-4" />
          {t('Suka', 'Like')}
        </button>
        <button
          type="button"
          onClick={() => react('scare')}
          aria-pressed={Boolean(mine.scare)}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border text-[14px] font-semibold transition ${
            mine.scare
              ? 'border-cabe bg-cabe text-white'
              : 'border-garis/55 bg-panel text-teks hover:border-cabe/60 hover:text-krem'
          }`}
        >
          {horror ? <Ghost className="h-4 w-4" /> : <Flame className="h-4 w-4" />}
          {horror ? t('Seram!', 'Scary!') : t('Seru!', 'Awesome!')}
        </button>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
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
          {horror ? t('Kartu Nyali', 'Horror Card') : t('Kartu Skor', 'Score Card')}
        </button>
      </div>
      <p className="mt-4 mb-2 text-[13.5px] font-medium text-redup">
        {t('Atau lanjut main yang ini:', 'Or play this next:')}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        {next.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => launchWebGame(g.id)}
            onMouseEnter={() => prefetchGameUrl(g.playUrl)}
            onFocus={() => prefetchGameUrl(g.playUrl)}
            className="group min-w-0 text-left"
          >
            <span className="block aspect-video overflow-hidden rounded-lg bg-kayu ring-1 ring-garis/45 transition group-hover:ring-lampu/60">
              <img
                src={thumb(g.coverImage)}
                alt=""
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </span>
            <span className="mt-1.5 block truncate text-[14px] font-bold text-krem transition-colors group-hover:text-lampu">
              {g.title}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
