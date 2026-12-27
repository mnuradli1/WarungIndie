import React, { useEffect, useRef, useState } from 'react';
import { Smile, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { postGameReview, voteGameReview } from '../lib/communityApi';
import type { Game, GameReview } from '../types/game';

const NAME_KEY = 'wi_nama_komentar';

const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
};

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
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (user?.displayName && !author) setAuthor(user.displayName);
  }, [user?.displayName, author]);

  useEffect(() => {
    setContent('');
    setRecommended(null);
    setError('');
  }, [game.id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (content.trim().length < 3) {
      setError('Tulis komentar minimal 3 huruf.');
      contentRef.current?.focus();
      return;
    }
    setSending(true);
    setError('');
    const res = await postGameReview({
      gameId: game.id,
      author: author.trim(),
      recommended,
      playtimeMinutes,
      content: content.trim(),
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

  return (
    <section id="komentar" className="scroll-mt-6">
      <h2 className="font-papan text-[24px] leading-tight text-krem md:text-[28px]">
        {t('Komentar pemain', 'Player comments')}
        {comments?.length ? ` (${comments.length})` : ''}
      </h2>

      <form onSubmit={submit} className="mt-3 space-y-2.5 rounded-xl bg-panel p-4">
        <input
          type="text"
          value={author}
          maxLength={40}
          onChange={(e) => setAuthor(e.target.value)}
          aria-label={t('Nama panggilan', 'Nickname')}
          placeholder={t('Nama panggilan (opsional)', 'Nickname (optional)')}
          autoComplete="nickname"
          className={INPUT}
        />
        <textarea
          ref={contentRef}
          id="isi-komentar"
          rows={3}
          value={content}
          maxLength={1000}
          aria-label={t('Isi komentar', 'Comment')}
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            setContent(e.target.value);
            setError('');
          }}
          placeholder={t(`Tulis komentar tentang ${game.title}...`, `Write a comment about ${game.title}...`)}
          className={`${INPUT} block resize-y`}
        />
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
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div role="group" aria-label="Penilaian, opsional" className="flex gap-2">
            {(
              [
                [true, 'Suka', ThumbsUp, 'bg-lampu text-[#1c1305]'],
                [false, 'Kurang suka', ThumbsDown, 'bg-[#b33939] text-krem'],
              ] as const
            ).map(([value, label, Icon, active]) => (
              <button
                key={label}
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
            {sending ? t('Mengirim...', 'Sending...') : t('Kirim komentar', 'Post comment')}
          </button>
        </div>
      </form>

      {comments === null && (
        <p className="mt-3 flex flex-wrap items-center gap-1 text-[14px] text-redup">
          <span>Komentar gagal dimuat.</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center px-2 font-semibold text-lampu underline"
          >
            Coba lagi
          </button>
        </p>
      )}
      {comments?.length === 0 && (
        <p className="mt-3 text-[14px] text-redup">
          {t('Belum ada komentar. Jadi yang pertama!', 'No comments yet. Be the first!')}
        </p>
      )}

      <ul className="mt-3 space-y-2.5">
        {(comments ?? []).map((c) => (
          <li key={c.id} className="rounded-xl bg-panel p-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-redup">
              <span className="max-w-full truncate text-[15px] font-bold text-krem">{c.author}</span>
              {c.recommended !== null && (
                <span
                  className={`inline-flex items-center gap-1 ${c.recommended ? 'text-lampu' : 'text-[#ff9d8f]'}`}
                >
                  {c.recommended ? <ThumbsUp className="h-3.5 w-3.5" /> : <ThumbsDown className="h-3.5 w-3.5" />}
                  {c.recommended ? 'Suka' : 'Kurang suka'}
                </span>
              )}
              <span>{c.date}</span>
              {c.playtimeMinutes > 0 && <span>main {c.playtimeMinutes} menit</span>}
            </div>
            <p className="mt-2 text-[16px] leading-relaxed wrap-anywhere whitespace-pre-line text-teks">
              {c.content}
            </p>
            <div className="mt-2.5 flex gap-2 text-[13px]">
              {(
                [
                  ['helpful', 'Membantu', ThumbsUp, c.helpfulCount],
                  ['funny', 'Lucu', Smile, c.funnyCount],
                ] as const
              ).map(([kind, label, Icon, count]) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={Boolean(voted[`${c.id}:${kind}`])}
                  onClick={() => vote(c, kind)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 transition ${
                    voted[`${c.id}:${kind}`]
                      ? 'bg-lampu font-semibold text-[#1c1305]'
                      : 'bg-panel2 text-teks hover:text-krem'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  {count ? ` (${count})` : ''}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
