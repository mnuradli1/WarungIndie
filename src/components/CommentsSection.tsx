import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownWideNarrow,
  Clock,
  Eye,
  EyeOff,
  Smile,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { postGameReview, voteGameReview } from '../lib/communityApi';
import type { Game, GameReview } from '../types/game';

const NAME_KEY = 'wi_nama_komentar';
const MAX_COMMENT_CHARS = 1000;
const SPOILER_PREFIX = '[SPOILER]\n';
const SPOILER_PREFIX_RE = /^\s*\[SPOILER\]\s*\r?\n?/i;

type ReviewSort = 'newest' | 'helpful';
type ReviewFilter = 'all' | 'positive' | 'negative';

const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
};

function parseSpoilerContent(raw: string): { isSpoiler: boolean; body: string } {
  if (!SPOILER_PREFIX_RE.test(raw)) {
    return { isSpoiler: false, body: raw };
  }
  return {
    isSpoiler: true,
    body: raw.replace(SPOILER_PREFIX_RE, ''),
  };
}

const INPUT =
  'w-full rounded-lg border border-garis bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none';

interface Props {
  game: Game;
  /** null = gagal dimuat, undefined = sedang dimuat */
  comments: GameReview[] | null | undefined;
  onChange: (update: (prev: GameReview[]) => GameReview[]) => void;
  onRetry: () => void;
  playtimeMinutes: number;
  onPosted: () => void;
}

export const CommentsSection: React.FC<Props> = ({
  game,
  comments,
  onChange,
  onRetry,
  playtimeMinutes,
  onPosted,
}) => {
  const { user, t } = useStore();
  const [author, setAuthor] = useState(() => user?.displayName || readName());
  const [content, setContent] = useState('');
  const [recommended, setRecommended] = useState<boolean | null>(null);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState<ReviewSort>('newest');
  const [filterBy, setFilterBy] = useState<ReviewFilter>('all');
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (user?.displayName && !author) setAuthor(user.displayName);
  }, [user?.displayName, author]);

  useEffect(() => {
    setContent('');
    setRecommended(null);
    setIsSpoiler(false);
    setError('');
    setSortBy('newest');
    setFilterBy('all');
    setRevealedSpoilers({});
  }, [game.id]);

  const sentimentStats = useMemo(() => {
    if (!comments || comments.length === 0) return null;
    let positive = 0;
    let negative = 0;
    for (const item of comments) {
      if (item.recommended === true) positive += 1;
      else if (item.recommended === false) negative += 1;
    }
    const totalRated = positive + negative;
    if (totalRated === 0) return null;
    const positivePct = Math.round((positive / totalRated) * 100);
    return { positive, negative, totalRated, positivePct };
  }, [comments]);

  const filterCounts = useMemo(() => {
    const list = comments ?? [];
    let positive = 0;
    let negative = 0;
    for (const item of list) {
      if (item.recommended === true) positive += 1;
      else if (item.recommended === false) negative += 1;
    }
    return { all: list.length, positive, negative };
  }, [comments]);

  const visibleComments = useMemo(() => {
    if (!comments) return [];
    const filtered = comments.filter((c) => {
      if (filterBy === 'positive') return c.recommended === true;
      if (filterBy === 'negative') return c.recommended === false;
      return true;
    });
    if (sortBy === 'helpful') {
      return filtered
        .map((item, idx) => ({ item, idx }))
        .sort((a, b) => {
          const diff = (b.item.helpfulCount ?? 0) - (a.item.helpfulCount ?? 0);
          return diff !== 0 ? diff : a.idx - b.idx;
        })
        .map((x) => x.item);
    }
    return filtered;
  }, [comments, filterBy, sortBy]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const trimmed = content.trim();
    if (trimmed.length < 3) {
      setError(t('Tulis komentar minimal 3 huruf.', 'Write at least 3 characters.'));
      contentRef.current?.focus();
      return;
    }
    setSending(true);
    setError('');
    const maxBodyLen = MAX_COMMENT_CHARS - (isSpoiler ? SPOILER_PREFIX.length : 0);
    const payloadContent = isSpoiler ? `${SPOILER_PREFIX}${trimmed.slice(0, maxBodyLen)}` : trimmed;
    const res = await postGameReview({
      gameId: game.id,
      author: author.trim(),
      recommended,
      playtimeMinutes,
      content: payloadContent,
      website,
    });
    setSending(false);
    if ('error' in res) {
      setError(res.error);
      return;
    }
    try {
      localStorage.setItem(NAME_KEY, author.trim());
    } catch {
      // nama hanya tidak diingat
    }
    onChange((prev) => [res.review, ...prev]);
    setContent('');
    setRecommended(null);
    setIsSpoiler(false);
    setFilterBy('all');
    setSortBy('newest');
    onPosted();
  };

  const vote = async (c: GameReview, kind: 'helpful' | 'funny') => {
    const key = `${c.id}:${kind}`;
    if (!c.dbId || voted[key]) return;
    setVoted((prev) => ({ ...prev, [key]: true }));
    const updated = await voteGameReview(c.dbId, kind);
    if (updated) onChange((prev) => prev.map((x) => (x.id === c.id ? { ...x, ...updated } : x)));
    else setVoted((prev) => ({ ...prev, [key]: false }));
  };

  const breakdownLabel = sentimentStats
    ? sentimentStats.positivePct >= 85
      ? t('Sangat Positif', 'Very Positive')
      : sentimentStats.positivePct >= 70
        ? t('Positif', 'Mostly Positive')
        : sentimentStats.positivePct >= 45
          ? t('Beragam', 'Mixed')
          : t('Kurang Disukai', 'Mostly Negative')
    : '';

  const breakdownToneClass = sentimentStats
    ? sentimentStats.positivePct >= 70
      ? 'text-emerald-300'
      : sentimentStats.positivePct >= 45
        ? 'text-lampu'
        : 'text-[#ff9d8f]'
    : 'text-krem';

  return (
    <section id="komentar" className="scroll-mt-6">
      <h2 className="font-papan text-[24px] leading-tight text-krem md:text-[28px]">
        {t('Ulasan pemain', 'Player reviews')}
        {comments?.length ? ` (${comments.length})` : ''}
      </h2>

      {/* Review Sentiment Visual Breakdown Bar */}
      {sentimentStats && (
        <div className="surface-card mt-3 rounded-xl p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className={`text-[18px] font-extrabold ${breakdownToneClass}`}>{breakdownLabel}</span>
              <span className="text-[14px] font-bold text-krem tabular-nums">{sentimentStats.positivePct}%</span>
            </div>
            <span className="text-[13px] text-redup tabular-nums">
              {t(`${sentimentStats.totalRated} penilaian pemain`, `${sentimentStats.totalRated} player ratings`)}
            </span>
          </div>

          <div
            role="img"
            aria-label={t(
              `${sentimentStats.positivePct}% positif dari ${sentimentStats.totalRated} penilaian`,
              `${sentimentStats.positivePct}% positive out of ${sentimentStats.totalRated} ratings`
            )}
            className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-cabe/75"
          >
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${sentimentStats.positivePct}%` }}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 tabular-nums">
              <ThumbsUp className="h-3.5 w-3.5 shrink-0" />
              {sentimentStats.positive} {t('Direkomendasikan', 'Recommended')}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#ff9d8f] tabular-nums">
              <ThumbsDown className="h-3.5 w-3.5 shrink-0" />
              {sentimentStats.negative} {t('Kurang suka', 'Not recommended')}
            </span>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="mt-3 space-y-2.5 rounded-xl border border-garis/45 bg-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="text"
            value={author}
            maxLength={40}
            onChange={(e) => setAuthor(e.target.value)}
            aria-label={t('Nama panggilan', 'Nickname')}
            placeholder={t('Nama panggilan (opsional)', 'Nickname (optional)')}
            autoComplete="nickname"
            className={`${INPUT} min-w-0 flex-1`}
          />
          {playtimeMinutes > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/35 px-3 py-1.5 text-[12px] font-semibold text-emerald-300 tabular-nums">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {t(`Terverifikasi · ${playtimeMinutes} mnt`, `Verified · ${playtimeMinutes} min`)}
            </span>
          )}
        </div>

        <div>
          <textarea
            ref={contentRef}
            id="isi-komentar"
            rows={3}
            value={content}
            maxLength={MAX_COMMENT_CHARS}
            aria-label={t('Isi ulasan atau komentar', 'Review or comment text')}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              setContent(e.target.value);
              setError('');
            }}
            placeholder={t(
              `Tulis ulasan atau pengalamanmu main ${game.title}...`,
              `Write a review or share your experience with ${game.title}...`
            )}
            className={`${INPUT} block resize-y`}
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-[13px] font-semibold text-teks transition select-none hover:text-krem">
              <input
                type="checkbox"
                checked={isSpoiler}
                onChange={(e) => setIsSpoiler(e.target.checked)}
                className="h-4 w-4 accent-[#f5b13d]"
              />
              <EyeOff className={`h-3.5 w-3.5 shrink-0 ${isSpoiler ? 'text-cabe' : 'text-redup'}`} />
              <span>{t('Tandai sebagai spoiler', 'Mark as spoiler')}</span>
            </label>
            <span
              className={`text-[12px] tabular-nums ${
                content.length >= MAX_COMMENT_CHARS
                  ? 'font-semibold text-[#ffb4a8]'
                  : content.length >= MAX_COMMENT_CHARS - 100
                    ? 'font-semibold text-lampu'
                    : 'text-redup'
              }`}
            >
              {content.length} / {MAX_COMMENT_CHARS}
            </span>
          </div>
        </div>

        {/* Isian jebakan untuk bot, tidak terlihat dan tidak terbaca pembaca layar */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        {error && (
          <p role="alert" className="text-[14px] text-[#ffb4a8]">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div role="group" aria-label={t('Penilaian, opsional', 'Rating, optional')} className="flex flex-wrap gap-2">
            {(
              [
                [true, t('Suka', 'Recommend'), ThumbsUp, 'bg-lampu text-[#1c1305]'],
                [false, t('Kurang suka', 'Not recommended'), ThumbsDown, 'bg-[#b33939] text-krem'],
              ] as const
            ).map(([value, label, Icon, active]) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={recommended === value}
                onClick={() => setRecommended(recommended === value ? null : value)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold transition ${
                  recommended === value ? active : 'bg-panel2 text-teks hover:text-krem'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={sending}
            className="btn-main h-11 rounded-full px-5 text-[14px] font-semibold disabled:opacity-50"
          >
            {sending ? t('Mengirim...', 'Sending...') : t('Kirim ulasan', 'Post review')}
          </button>
        </div>
      </form>

      {/* Shimmer Loading Skeleton */}
      {comments === undefined && (
        <div
          aria-busy="true"
          aria-label={t('Memuat ulasan pemain...', 'Loading player reviews...')}
          className="mt-3 space-y-2.5"
        >
          {[0, 1].map((idx) => (
            <div key={idx} className="rounded-xl border border-garis/35 bg-panel p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="wi-skeleton h-4 w-28 rounded-md" />
                <div className="wi-skeleton h-5 w-20 rounded-full" />
                <div className="wi-skeleton h-4 w-24 rounded-md" />
              </div>
              <div className="mt-3 space-y-2">
                <div className="wi-skeleton h-4 w-full rounded-md" />
                <div className="wi-skeleton h-4 w-4/5 rounded-md" />
              </div>
              <div className="mt-3.5 flex gap-2">
                <div className="wi-skeleton h-9 w-24 rounded-full" />
                <div className="wi-skeleton h-9 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {comments === null && (
        <p className="mt-3 flex flex-wrap items-center gap-1 text-[14px] text-redup">
          <span>{t('Ulasan gagal dimuat.', 'Failed to load reviews.')}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center px-2 font-semibold text-lampu underline"
          >
            {t('Coba lagi', 'Try again')}
          </button>
        </p>
      )}

      {comments?.length === 0 && (
        <p className="mt-3 text-[14px] text-redup">
          {t('Belum ada ulasan. Jadi yang pertama berbagi pengalamanmu!', 'No reviews yet. Be the first to share your thoughts!')}
        </p>
      )}

      {/* Sort & Filter Bar */}
      {comments && comments.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-garis/45 bg-panel/70 px-3 py-2.5">
          <div
            role="group"
            aria-label={t('Filter ulasan', 'Filter reviews')}
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                ['all', t('Semua', 'All'), filterCounts.all],
                ['positive', t('Suka', 'Positive'), filterCounts.positive],
                ['negative', t('Kurang suka', 'Negative'), filterCounts.negative],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filterBy === id}
                onClick={() => setFilterBy(id)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition md:min-h-9 ${
                  filterBy === id
                    ? 'bg-lampu text-[#1c1305]'
                    : 'bg-panel2 text-teks hover:text-krem'
                }`}
              >
                <span>{label}</span>
                <span className={`text-[12px] tabular-nums ${filterBy === id ? 'text-[#1c1305]/80' : 'text-redup'}`}>
                  {count}
                </span>
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label={t('Urutkan ulasan', 'Sort reviews')}
            className="flex flex-wrap items-center gap-1.5"
          >
            <ArrowDownWideNarrow className="hidden h-4 w-4 text-redup sm:block" aria-hidden="true" />
            {(
              [
                ['newest', t('Terbaru', 'Newest')],
                ['helpful', t('Paling Membantu', 'Most Helpful')],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={sortBy === id}
                onClick={() => setSortBy(id)}
                className={`inline-flex min-h-10 items-center rounded-full px-3 text-[13px] font-semibold transition md:min-h-9 ${
                  sortBy === id
                    ? 'border border-lampu/55 bg-lampu/15 text-lampu'
                    : 'bg-kayu/75 text-teks hover:text-krem'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {comments && comments.length > 0 && visibleComments.length === 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-garis/40 bg-panel p-4 text-[14px] text-redup">
          <span>
            {t('Belum ada ulasan yang cocok dengan filter ini.', 'No reviews match this filter yet.')}
          </span>
          <button
            type="button"
            onClick={() => setFilterBy('all')}
            className="inline-flex min-h-10 items-center rounded-full bg-panel2 px-3.5 text-[13px] font-semibold text-lampu hover:bg-garis"
          >
            {t('Tampilkan semua', 'Show all')}
          </button>
        </div>
      )}

      <ul className="mt-3 space-y-2.5">
        {visibleComments.map((c) => {
          const { isSpoiler: hasSpoiler, body } = parseSpoilerContent(c.content);
          const spoilerRevealed = Boolean(revealedSpoilers[c.id]);

          return (
            <li key={c.id} className="rounded-xl border border-garis/35 bg-panel p-4">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-redup">
                <span className="max-w-full truncate text-[15px] font-bold text-krem">{c.author}</span>
                {c.recommended !== null && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      c.recommended ? 'text-emerald-300' : 'text-[#ff9d8f]'
                    }`}
                  >
                    {c.recommended ? <ThumbsUp className="h-3.5 w-3.5" /> : <ThumbsDown className="h-3.5 w-3.5" />}
                    {c.recommended ? t('Direkomendasikan', 'Recommended') : t('Kurang suka', 'Not recommended')}
                  </span>
                )}
                {c.playtimeMinutes > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-950/35 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-300 tabular-nums">
                    <Clock className="h-3 w-3 shrink-0" />
                    {t(
                      `Terverifikasi · main ${c.playtimeMinutes} menit`,
                      `Verified · played ${c.playtimeMinutes} min`
                    )}
                  </span>
                )}
                <span>{c.date}</span>
              </div>

              {hasSpoiler && !spoilerRevealed ? (
                <div className="relative mt-2.5 overflow-hidden rounded-xl border border-cabe/40 bg-kayu/85 p-3.5">
                  <p
                    aria-hidden="true"
                    className="pointer-events-none line-clamp-3 text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line text-teks opacity-35 blur-[6px] select-none"
                  >
                    {body || c.content}
                  </p>
                  <div className="absolute inset-0 flex items-center justify-center bg-kayu/55 p-3 backdrop-blur-[2px]">
                    <button
                      type="button"
                      onClick={() => setRevealedSpoilers((prev) => ({ ...prev, [c.id]: true }))}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-cabe/60 bg-panel/95 px-4 py-2 text-[13px] font-bold text-krem shadow-lg transition hover:border-lampu/70 hover:text-lampu"
                    >
                      <Eye className="h-4 w-4 shrink-0 text-lampu" />
                      <span>{t('Mengandung spoiler — Ketuk untuk melihat', 'Contains spoilers — Tap to reveal')}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  {hasSpoiler && (
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-cabe/45 bg-cabe/15 px-2 py-0.5 text-[11px] font-bold text-[#ffaba0]">
                        <EyeOff className="h-3 w-3 shrink-0" />
                        {t('Spoiler terbuka', 'Spoiler revealed')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRevealedSpoilers((prev) => ({ ...prev, [c.id]: false }))}
                        className="text-[12px] font-semibold text-redup underline hover:text-krem"
                      >
                        {t('Sembunyikan lagi', 'Hide again')}
                      </button>
                    </div>
                  )}
                  <p className="text-[16px] leading-relaxed wrap-anywhere whitespace-pre-line text-teks">
                    {body}
                  </p>
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
                {(
                  [
                    ['helpful', t('Membantu', 'Helpful'), ThumbsUp, c.helpfulCount],
                    ['funny', t('Lucu', 'Funny'), Smile, c.funnyCount],
                  ] as const
                ).map(([kind, label, Icon, count]) => (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={Boolean(voted[`${c.id}:${kind}`])}
                    onClick={() => vote(c, kind)}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 transition md:min-h-9 ${
                      voted[`${c.id}:${kind}`]
                        ? 'bg-lampu font-semibold text-[#1c1305]'
                        : 'bg-panel2 text-teks hover:text-krem'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                    {count ? <span className="tabular-nums">({count})</span> : null}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
