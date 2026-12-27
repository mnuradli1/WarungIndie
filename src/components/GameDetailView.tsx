import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Clock, Code2, Coffee, Copy, ExternalLink, Flame, Ghost, Heart, Image as ImageIcon, MessageCircle, Monitor, Play, Share2, Smartphone, Swords, ThumbsUp, Trophy, Users, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { gameSummary } from '../data/gamesEn';
import { CURATED_COLLECTIONS, getCollectionGames } from '../lib/collections';
import { urlForPage } from '../lib/route';
import {
  fetchGameLeaderboard,
  fetchGameReactions,
  fetchGameReviews,
  readUserReactions,
  shareGameChallenge,
  submitGameScore,
  toggleGameReaction,
  writeUserReaction,
  type GameReactionCounts,
  type LeaderboardEntry,
} from '../lib/communityApi';
import { activeStreakCount } from '../lib/dailyChallenge';
import { getSeriesId, getSeriesLabel } from '../lib/playerRank';
import { shareKartuNyali } from '../lib/shareCard';
import { studioSlug } from '../lib/studios';
import { formatPlaytime, suggestGames } from '../lib/suggest';
import { webpImg } from '../lib/thumb';
import { suitsDevice, type GameReview } from '../types/game';
import { AchievementList } from './AchievementList';
import { CommentsSection } from './CommentsSection';
import { ControlsList } from './ControlsList';
import { GameCard } from './GameCard';
import { GameLink } from './GameLink';

const H2 = 'font-papan text-[24px] leading-tight text-krem md:text-[28px]';

export const GameDetailView: React.FC = () => {
  const {
    games,
    selectedGameSlug,
    navigateStore,
    navigateCollection,
    navigateStudio,
    launchWebGame,
    toggleWishlist,
    wishlist,
    showToast,
    getGameAchievementProgress,
    library,
    liveGameStats,
    streak,
    refreshReactions,
    isMobileDevice,
    user,
    lang,
    t,
  } = useStore();

  const game = useMemo(
    () => games.find((g) => g.slug === selectedGameSlug) ?? games[0],
    [games, selectedGameSlug]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  /** null = gagal dimuat, undefined = sedang dimuat */
  const [comments, setComments] = useState<GameReview[] | null | undefined>();
  const [commentsTry, setCommentsTry] = useState(0);
  const [reactions, setReactions] = useState<GameReactionCounts>({ likes: 0, scares: 0 });
  const [myReaction, setMyReaction] = useState<{ like?: boolean; scare?: boolean }>({});
  const [reactBusy, setReactBusy] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [scoreName, setScoreName] = useState(() => {
    if (user?.displayName) return user.displayName;
    try {
      return localStorage.getItem('wi_nama_komentar') ?? '';
    } catch {
      return '';
    }
  });
  const [scoreBusy, setScoreBusy] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (user?.displayName && !scoreName) setScoreName(user.displayName);
  }, [user?.displayName, scoreName]);

  const challengeBanner = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const p = new URLSearchParams(window.location.search);
    const challenger = p.get('tantang')?.trim().slice(0, 30);
    const mins = Math.max(0, Math.min(240, Number(p.get('menit')) || 0));
    if (!challenger && !mins) return null;
    return { challenger: challenger || 'Temanmu', mins };
  }, [game?.id]);

  useEffect(() => {
    setSlideIdx(0);
    setZoomed(false);
    if (!game?.id) return;
    let active = true;
    setMyReaction(readUserReactions()[game.id] ?? {});
    fetchGameReactions(game.id).then((counts) => {
      if (active) setReactions(counts);
    });
    fetchGameLeaderboard(game.id).then((list) => {
      if (active) setScores(list);
    });
    return () => {
      active = false;
    };
  }, [game?.id]);

  useEffect(() => {
    if (!game?.id) return;
    let active = true;
    setComments(undefined);
    fetchGameReviews(game.id).then((list) => {
      if (active) setComments(list);
    });
    return () => {
      active = false;
    };
  }, [game?.id, commentsTry]);

  useEffect(() => {
    if (!zoomed) return;
    const totalSlides = Math.max(1, game?.screenshots.length || 1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
      else if (e.key === 'ArrowLeft' && totalSlides > 1) setSlideIdx((i) => (i - 1 + totalSlides) % totalSlides);
      else if (e.key === 'ArrowRight' && totalSlides > 1) setSlideIdx((i) => (i + 1) % totalSlides);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed, game?.screenshots.length]);

  const isCompactGrid = typeof window !== 'undefined' ? window.innerWidth < 768 : isMobileDevice;

  // Dihitung sekali per game, supaya daftar tidak berubah saat waktu main bertambah.
  const nextGames = useMemo(
    () =>
      game
        ? suggestGames(
            games,
            (id) => library[id]?.playtimeSeconds ?? 0,
            isMobileDevice ? 'mobile' : 'desktop',
            game.id,
            isCompactGrid ? 4 : 3
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [games, game?.id, isMobileDevice, isCompactGrid]
  );

  const seriesNeighbors = useMemo(() => {
    if (!game) return { seriesName: '', index: 0, total: 0, prev: null, next: null };
    const sid = getSeriesId(game);
    const list = games.filter((g) => getSeriesId(g) === sid);
    const idx = list.findIndex((g) => g.id === game.id);
    return {
      seriesName: getSeriesLabel(sid),
      index: idx + 1,
      total: list.length,
      prev: idx > 0 ? list[idx - 1] : null,
      next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
    };
  }, [games, game]);

  const primaryCol = useMemo(() => {
    if (!game) return CURATED_COLLECTIONS[0];
    for (const slug of ['horor-3d-browser', 'cctv-dan-cerita', 'horor-indonesia', 'horor-hp']) {
      const col = CURATED_COLLECTIONS.find((c) => c.slug === slug);
      if (col && getCollectionGames(col, [game]).length > 0) return col;
    }
    return CURATED_COLLECTIONS[0];
  }, [game]);

  if (!game) return null;

  const embedCode = `<iframe src="https://warungindie.com${game.playUrl || `/g/${game.slug}/`}" width="800" height="450" style="border:0;border-radius:12px" allow="autoplay; fullscreen" loading="lazy" title="${game.title} — WarungIndie"></iframe>\n<p><a href="https://warungindie.com/g/${game.slug}/" target="_blank" rel="noopener">Mainkan ${game.title} gratis di WarungIndie</a></p>`;

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      showToast(t('Kode embed disalin ke clipboard!', 'Embed snippet copied to clipboard!'));
    } catch {
      showToast(t('Gagal menyalin kode.', 'Failed to copy code.'));
    }
  };

  const slides = game.screenshots.length ? game.screenshots : [{ src: game.coverImage, caption: game.title }];
  const slide = slides[slideIdx] ?? slides[0];
  const wishlisted = wishlist.includes(game.id);
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const seconds = library[game.id]?.playtimeSeconds ?? 0;
  const ach = getGameAchievementProgress(game.id);
  const onPc = suitsDevice(game, 'desktop');
  const onPhone = suitsDevice(game, 'mobile');
  const move = (step: number) => setSlideIdx((i) => (i + step + slides.length) % slides.length);

  const handleShare = async () => {
    const mode = await shareGameChallenge({
      title: game.title,
      slug: game.slug,
      playtimeMinutes: seconds >= 60 ? Math.floor(seconds / 60) : undefined,
      challengerName: scoreName.trim() || undefined,
    });
    showToast(
      mode === 'shared'
        ? t('Tantangan dibagikan!', 'Challenge shared!')
        : t(`Tautan tantangan ${game.title} disalin`, `Challenge link for ${game.title} copied`)
    );
  };

  const handleRecordScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scoreBusy || seconds < 60) return;
    setScoreBusy(true);
    const name = scoreName.trim() || 'Penjaga Malam';
    try {
      if (scoreName.trim()) localStorage.setItem('wi_nama_komentar', scoreName.trim());
    } catch {
      // ignore
    }
    const res = await submitGameScore({
      gameId: game.id,
      playerName: name,
      playtimeSeconds: seconds,
      achievementsCount: ach.unlocked,
    });
    setScoreBusy(false);
    if ('error' in res) {
      showToast(res.error);
      return;
    }
    setScores(res.scores);
    showToast(t('Rekormu tercatat di Papan Rekor!', 'Score recorded on the leaderboard!'));
  };

  const handleKartuNyali = async () => {
    if (cardBusy) return;
    setCardBusy(true);
    const mode = await shareKartuNyali({
      game,
      playtimeMinutes: seconds ? Math.floor(seconds / 60) : undefined,
      unlockedCount: ach.unlocked,
      totalAchievements: ach.total,
      streakDays: activeStreakCount(streak),
    });
    setCardBusy(false);
    showToast(
      mode === 'shared'
        ? 'Kartu Nyali dibagikan!'
        : mode === 'downloaded'
          ? 'Kartu Nyali diunduh (PNG)'
          : 'Gagal membuat Kartu Nyali'
    );
  };

  const handleReact = async (kind: 'like' | 'scare') => {
    if (reactBusy) return;
    const undo = Boolean(myReaction[kind]);
    const nextMine = { ...myReaction, [kind]: !undo };
    setReactBusy(true);
    setMyReaction(nextMine);
    writeUserReaction(game.id, kind, !undo);
    setReactions((prev) => ({
      likes: Math.max(0, prev.likes + (kind === 'like' ? (undo ? -1 : 1) : 0)),
      scares: Math.max(0, prev.scares + (kind === 'scare' ? (undo ? -1 : 1) : 0)),
    }));
    const updated = await toggleGameReaction(game.id, kind, undo);
    if (updated) {
      setReactions(updated);
      refreshReactions();
    }
    setReactBusy(false);
  };

  const onSwipeStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onSwipeEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || slides.length <= 1) return;
    const dx = (e.changedTouches[0]?.clientX ?? start) - start;
    if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
  };

  const facts: Array<[React.ElementType, string]> = [
    [onPc ? Monitor : Smartphone, onPc && onPhone ? 'Bisa di PC dan HP' : onPc ? 'Main di PC' : 'Main di HP'],
    [Clock, game.estimatedDuration],
    [Flame, `Tingkat seram ${game.scareLevel} dari 5`],
    ...(plays > 0 ? ([[Users, `Dimainkan ${plays} kali minggu ini`]] as Array<[React.ElementType, string]>) : []),
  ];

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-[14px] text-redup">
        <button
          type="button"
          onClick={navigateStore}
          className="-ml-1 inline-flex h-10 items-center gap-1 font-semibold text-teks hover:text-lampu"
        >
          <ChevronLeft className="h-4 w-4" />
          {t('Beranda', 'Home')}
        </button>
        <span aria-hidden="true">/</span>
        <a
          href={urlForPage(`#koleksi/${primaryCol.slug}`)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            navigateCollection(primaryCol.slug);
          }}
          className="inline-flex h-10 items-center font-semibold text-teks hover:text-lampu hover:underline"
        >
          {primaryCol.shortLabel}
        </a>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-krem">{game.title}</span>
      </nav>

      {challengeBanner && (
        <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lampu/40 bg-panel p-4">
          <div className="flex items-center gap-3">
            <Swords className="h-6 w-6 shrink-0 text-lampu" />
            <p className="text-[15px] leading-snug text-krem">
              <strong>{challengeBanner.challenger}</strong>{' '}
              {challengeBanner.mins > 0
                ? t(
                    `menantangmu bertahan lebih dari ${challengeBanner.mins} menit di ${game.title}!`,
                    `dares you to survive longer than ${challengeBanner.mins} min in ${game.title}!`
                  )
                : t(`menantangmu menamatkan ${game.title}!`, `dares you to beat ${game.title}!`)}
            </p>
          </div>
          {game.playUrl && (
            <button
              type="button"
              onClick={() => launchWebGame(game.id)}
              className="btn-main inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {t('Terima tantangan', 'Accept dare')}
            </button>
          )}
        </div>
      )}

      <div className="mt-1 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-8">
        <div>
          <div
            onTouchStart={onSwipeStart}
            onTouchEnd={onSwipeEnd}
            className="group relative overflow-hidden rounded-2xl bg-kayu"
          >
            <button
              type="button"
              onClick={() => setZoomed(true)}
              aria-label="Perbesar gambar"
              className="block aspect-video w-full cursor-zoom-in"
            >
              <img src={webpImg(slide.src)} alt={slide.caption} fetchPriority="high" className="h-full w-full object-cover" />
            </button>
            {slides.length > 1 &&
              (
                [
                  [-1, 'Gambar sebelumnya', ChevronLeft, 'left-3'],
                  [1, 'Gambar berikutnya', ChevronRight, 'right-3'],
                ] as const
              ).map(([step, label, Icon, side]) => (
                <button
                  key={label}
                  onClick={() => move(step)}
                  aria-label={label}
                  className={`absolute top-1/2 ${side} flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-kayu/80 text-krem transition hover:bg-lampu hover:text-[#1c1305] md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100`}
                >
                  <Icon className="h-5 w-5" />
                </button>
              ))}
          </div>
          {slides.length > 1 && (
            <div className="tanpa-gulir mt-2.5 flex gap-2.5 overflow-x-auto p-1 md:mt-3 md:gap-3">
              {slides.map((s, i) => (
                <button
                  key={`${s.src}-${i}`}
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Gambar ${i + 1}: ${s.caption}`}
                  aria-current={i === slideIdx}
                  className={`aspect-video w-24 shrink-0 overflow-hidden rounded-lg transition sm:w-28 md:w-36 ${
                    i === slideIdx ? 'ring-3 ring-lampu' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={webpImg(s.src)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <h1 className="font-papan text-[34px] leading-[1.04] break-words text-krem sm:text-[42px] md:text-[52px]">
            {game.title}
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-teks md:text-[17px]">{gameSummary(game, lang)}</p>

          <ul className="order-last mt-6 space-y-2 text-[15px] text-teks lg:order-none lg:mt-4">
            {facts.map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-2.5">
                <Icon className="h-[18px] w-[18px] shrink-0 text-lampu" />
                {text}
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => document.getElementById('komentar')?.scrollIntoView()}
                className="-ml-1 inline-flex min-h-10 items-center gap-2.5 px-1 py-1.5 text-left hover:text-krem hover:underline"
              >
                <MessageCircle className="h-[18px] w-[18px] shrink-0 text-lampu" />
                {comments?.length ? `${comments.length} komentar pemain` : 'Tulis komentar'}
              </button>
            </li>
          </ul>

          <div className="mt-5 space-y-2.5">
            {game.playUrl ? (
              <button
                onClick={() => launchWebGame(game.id)}
                className="btn-main flex h-14 w-full items-center justify-center gap-2.5 rounded-full text-[18px] font-bold"
              >
                <Play className="h-5 w-5 fill-current" />
                {seconds >= 60 ? 'Lanjut main' : 'Main sekarang'}
              </button>
            ) : game.externalPlayUrl ? (
              <a
                href={game.externalPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-main flex h-14 w-full items-center justify-center gap-2.5 rounded-full text-[18px] font-bold"
              >
                <ExternalLink className="h-5 w-5" />
                {game.externalSiteLabel || 'Main di situs developer'}
              </a>
            ) : null}
            {game.playUrl && game.externalPlayUrl && (
              <a
                href={game.externalPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-2 flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold"
              >
                <ExternalLink className="h-4 w-4" />
                {game.externalSiteLabel || 'Kunjungi situs developer'}
              </a>
            )}
            {isMobileDevice && !onPhone && (
              <p className="text-center text-[14px] text-redup">Game ini lebih enak dimainkan di PC.</p>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => toggleWishlist(game.id)}
                aria-pressed={wishlisted}
                className="btn-2 inline-flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold"
              >
                <Heart className={`h-[18px] w-[18px] ${wishlisted ? 'fill-cabe text-cabe' : ''}`} />
                {wishlisted ? 'Di wishlist' : 'Wishlist'}
              </button>
              <button
                onClick={handleShare}
                className="btn-2 inline-flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold"
              >
                <Share2 className="h-[18px] w-[18px]" />
                {seconds >= 60 ? t('Tantang teman', 'Dare a friend') : t('Bagikan', 'Share')}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleReact('like')}
                aria-pressed={Boolean(myReaction.like)}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition ${
                  myReaction.like
                    ? 'bg-lampu text-[#1c1305]'
                    : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                }`}
              >
                <ThumbsUp className="h-4 w-4 shrink-0" />
                <span>Suka{reactions.likes > 0 ? ` · ${reactions.likes}` : ''}</span>
              </button>
              <button
                type="button"
                onClick={() => handleReact('scare')}
                aria-pressed={Boolean(myReaction.scare)}
                className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition ${
                  myReaction.scare
                    ? 'bg-cabe text-white'
                    : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                }`}
              >
                <Ghost className="h-4 w-4 shrink-0" />
                <span>Seram!{reactions.scares > 0 ? ` · ${reactions.scares}` : ''}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleKartuNyali}
              disabled={cardBusy}
              className="btn-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold disabled:opacity-60"
            >
              <ImageIcon className="h-4 w-4 text-lampu" />
              {cardBusy ? 'Membuat Kartu Nyali…' : 'Bagikan Kartu Nyali (PNG)'}
            </button>
            {game.supportUrl && (
              <a
                href={game.supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-lampu"
              >
                <Coffee className="h-4 w-4" />
                {game.supportLabel || `Dukung ${game.developer}`}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-8">
        <div className="space-y-12">
          <section>
            {game.taglineQuote && (
              <blockquote className="text-[20px] leading-snug font-semibold text-krem md:text-[24px]">
                {game.taglineQuote}
              </blockquote>
            )}
            <div className="mt-6 space-y-6">
              {game.storySections.map((sec) => (
                <div key={sec.heading}>
                  <h2 className="text-[18px] font-bold text-krem">{sec.heading}</h2>
                  <p className="mt-1.5 max-w-[68ch] text-[16px] leading-relaxed text-teks">{sec.body}</p>
                </div>
              ))}
            </div>
          </section>

          {game.rulesOrFeatures.length > 0 && (
            <section>
              <h2 className={H2}>Yang perlu diingat</h2>
              <ol className="mt-4 space-y-3 text-[16px] leading-relaxed text-teks">
                {game.rulesOrFeatures.map((rule, i) => (
                  <li key={rule} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cabe text-[14px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {game.keymaps.length > 0 && (
            <section>
              <h2 className={H2}>Cara main</h2>
              <p className="mt-2 text-[15px] text-redup">{game.deviceNote}</p>
              <ControlsList game={game} className="mt-4 sm:grid-cols-2" />
            </section>
          )}

          <CommentsSection
            game={game}
            comments={comments}
            onChange={(update) => setComments((prev) => update(prev ?? []))}
            onRetry={() => setCommentsTry((n) => n + 1)}
            playtimeMinutes={Math.round(seconds / 60)}
            onPosted={() => showToast('Komentar terkirim, terima kasih!')}
          />
        </div>

        <aside className="space-y-5 self-start lg:sticky lg:top-6">
          <section className="rounded-2xl bg-panel p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[17px] font-bold text-krem">Pencapaian</h2>
              <span className="text-[14px] text-redup">
                {ach.unlocked} dari {ach.total}
              </span>
            </div>
            <div className="mt-3 mb-5 h-2 rounded-full bg-garis">
              <div
                className="h-full rounded-full bg-lampu transition-all duration-500"
                style={{ width: `${(ach.unlocked / Math.max(1, ach.total)) * 100}%` }}
              />
            </div>
            <AchievementList game={game} />
          </section>

          <section className="rounded-2xl bg-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-[17px] font-bold text-krem">
                <Trophy className="h-4 w-4 text-lampu" />
                {t('Papan rekor', 'Leaderboard')}
              </h2>
              <span className="text-[13px] text-redup">Top 5</span>
            </div>
            {scores.length === 0 ? (
              <p className="mt-3 text-[14px] text-redup">
                {t('Belum ada rekor tercatat. Main minimal 1 menit lalu catat rekormu!', 'No records yet. Play at least 1 minute to claim #1!')}
              </p>
            ) : (
              <ol className="mt-3 space-y-2 text-[14px]">
                {scores.map((s, i) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl bg-kayu/60 px-3 py-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-4 text-center font-bold text-lampu">{i + 1}</span>
                      <span className="truncate font-semibold text-krem">{s.playerName}</span>
                    </span>
                    <span className="shrink-0 text-[13px] text-redup tabular-nums">
                      {s.achievementsCount > 0 ? `${s.achievementsCount}🏆 · ` : ''}
                      {formatPlaytime(s.playtimeSeconds)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {seconds >= 60 ? (
              <form onSubmit={handleRecordScore} className="mt-3.5 flex gap-2">
                <input
                  type="text"
                  maxLength={30}
                  value={scoreName}
                  onChange={(e) => setScoreName(e.target.value)}
                  placeholder={t('Nama kamu', 'Your name')}
                  aria-label={t('Nama untuk papan rekor', 'Leaderboard name')}
                  className="min-w-0 flex-1 rounded-full border border-garis bg-kayu px-3.5 py-2 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[13px]"
                />
                <button
                  type="submit"
                  disabled={scoreBusy}
                  className="btn-main h-10 shrink-0 rounded-full px-4 text-[13px] font-bold disabled:opacity-50"
                >
                  {scoreBusy ? '…' : t('Catat', 'Submit')}
                </button>
              </form>
            ) : (
              <p className="mt-3 text-[13px] text-redup">
                {t('Main minimal 1 menit untuk ikut mencatat rekor.', 'Play at least 1 minute to submit your record.')}
              </p>
            )}
          </section>

          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex list-none items-center justify-between text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              Info lain
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <dl className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-teks [&_dt]:text-[14px] [&_dt]:text-redup">
              {game.contentWarning && (
                <div>
                  <dt>Peringatan isi</dt>
                  <dd>{game.contentWarning}</dd>
                </div>
              )}
              <div>
                <dt>Suara</dt>
                <dd>{game.specs.audio}</dd>
              </div>
              <div>
                <dt>Bahasa</dt>
                <dd>{game.languages.filter((l) => l.ui || l.audio || l.sub).map((l) => l.name).join(', ')}</dd>
              </div>
              <div>
                <dt>Kesulitan</dt>
                <dd>
                  {game.difficultyLabel}
                  {game.endingsLabel ? `, ${game.endingsLabel}` : ''}
                </dd>
              </div>
              <div>
                <dt>Perangkat</dt>
                <dd>{game.specs.minSystem ?? game.specs.platforms.join(', ')}</dd>
              </div>
              <div>
                <dt>Pembuat</dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => navigateStudio(studioSlug(game.developer))}
                    className="text-left text-lampu hover:underline"
                  >
                    {game.developer}
                  </button>
                  , {game.releaseDate}
                </dd>
              </div>
              {game.changelog[0] && (
                <div>
                  <dt>
                    Pembaruan {game.changelog[0].version}, {game.changelog[0].date}
                  </dt>
                  <dd>
                    <ul className="list-disc space-y-1 pl-5">
                      {game.changelog[0].highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </details>
          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex list-none items-center justify-between text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <Code2 className="h-4 w-4 text-lampu" />
                {t('Sematkan di blog / web (Embed)', 'Embed on your site')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-[13px] leading-relaxed text-redup">
              {t(
                'Tempel kode HTML ini untuk menampilkan game ini di blog, artikel, atau halaman komunitasmu:',
                'Paste this HTML snippet to embed this game on your blog or community page:'
              )}
            </p>
            <pre className="mt-2.5 max-h-32 overflow-x-auto rounded-xl bg-kayu p-3 text-[11px] leading-relaxed text-teks">
              <code>{embedCode}</code>
            </pre>
            <button
              type="button"
              onClick={handleCopyEmbed}
              className="btn-2 mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold"
            >
              <Copy className="h-3.5 w-3.5" />
              {t('Salin kode embed', 'Copy embed code')}
            </button>
          </details>
        </aside>
      </div>

      {(seriesNeighbors.prev || seriesNeighbors.next) && (
        <section aria-label={t('Navigasi seri', 'Series navigation')} className="mt-12 rounded-2xl bg-panel p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 text-[13px] text-redup">
            <span className="font-bold text-lampu">{seriesNeighbors.seriesName}</span>
            <span className="tabular-nums">
              {t('Judul', 'Entry')} {seriesNeighbors.index} / {seriesNeighbors.total}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {seriesNeighbors.prev ? (
              <GameLink
                slug={seriesNeighbors.prev.slug}
                className="flex items-center gap-3 rounded-xl bg-kayu/70 p-3 transition hover:bg-panel2"
              >
                <ChevronLeft className="h-5 w-5 shrink-0 text-lampu" />
                <span className="min-w-0">
                  <span className="block text-[12px] text-redup">{t('Sebelumnya', 'Previous')}</span>
                  <span className="block truncate text-[15px] font-bold text-krem">{seriesNeighbors.prev.title}</span>
                </span>
              </GameLink>
            ) : (
              <div className="hidden sm:block" />
            )}
            {seriesNeighbors.next && (
              <GameLink
                slug={seriesNeighbors.next.slug}
                className="flex items-center justify-end gap-3 rounded-xl bg-kayu/70 p-3 text-right transition hover:bg-panel2"
              >
                <span className="min-w-0">
                  <span className="block text-[12px] text-redup">{t('Berikutnya', 'Next')}</span>
                  <span className="block truncate text-[15px] font-bold text-krem">{seriesNeighbors.next.title}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-lampu" />
              </GameLink>
            )}
          </div>
        </section>
      )}

      <section className="mt-14">
        <h2 className={`${H2} mb-4`}>{t('Habis ini main apa?', 'What to play next?')}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5">
          {nextGames.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </section>

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={slide.caption}
          onClick={() => setZoomed(false)}
          onTouchStart={onSwipeStart}
          onTouchEnd={onSwipeEnd}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3 bg-black/92 p-4"
        >
          <button
            onClick={() => setZoomed(false)}
            aria-label="Tutup gambar"
            className="btn-2 absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  move(-1);
                }}
                aria-label="Gambar sebelumnya"
                className="btn-2 absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  move(1);
                }}
                aria-label="Gambar berikutnya"
                className="btn-2 absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <img
            src={webpImg(slide.src)}
            alt=""
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-full rounded-lg object-contain"
          />
          <p className="max-w-[70ch] text-center text-[15px] text-teks">
            {slides.length > 1 ? `${slideIdx + 1}/${slides.length} · ` : ''}
            {slide.caption}
          </p>
        </div>
      )}
    </div>
  );
};
