import type { GameReview } from '../types/game';
import { urlForPage } from './route';

function formatReviewDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Baru saja';
  }
}

interface ReviewRow {
  id: string;
  dbId: number;
  gameId: string;
  author: string;
  recommended: boolean | null;
  playtimeMinutes: number;
  content: string;
  helpfulCount: number;
  funnyCount: number;
  createdAt: number;
}

const toReview = ({ createdAt, ...r }: ReviewRow): GameReview => ({
  ...r,
  date: formatReviewDate(createdAt),
});

async function loadReviews(query: string): Promise<GameReview[] | null> {
  try {
    const res = await fetch(`/api/reviews?${query}`, { cache: 'no-store' });
    const data = (await res.json()) as { ok: boolean; reviews?: ReviewRow[] };
    return data.ok && data.reviews ? data.reviews.map(toReview) : null;
  } catch {
    return null;
  }
}

/** null berarti komentar gagal dimuat, bukan kosong. */
export const fetchGameReviews = (gameId: string) => loadReviews(`gameId=${encodeURIComponent(gameId)}`);

export const fetchLatestComments = () => loadReviews('limit=12').then((list) => list ?? []);

export async function postGameReview(payload: {
  gameId: string;
  author: string;
  recommended: boolean | null;
  playtimeMinutes: number;
  content: string;
  website: string;
}): Promise<{ review: GameReview } | { error: string }> {
  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok: boolean; review?: ReviewRow; error?: string };
    if (data.ok && data.review) return { review: toReview(data.review) };
    if (data.error) return { error: data.error };
  } catch {
    // pesan umum di bawah
  }
  return { error: 'Komentar belum terkirim. Cek koneksi, lalu coba lagi.' };
}

export async function voteGameReview(
  dbId: number,
  vote: 'helpful' | 'funny'
): Promise<{ helpfulCount: number; funnyCount: number } | null> {
  try {
    const res = await fetch('/api/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dbId, vote }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        ok: boolean;
        helpfulCount: number;
        funnyCount: number;
      };
      if (data.ok) return { helpfulCount: data.helpfulCount, funnyCount: data.funnyCount };
    }
  } catch {
    // ignore
  }
  return null;
}

/** Mengembalikan nomor kiriman atau pesan galat. */
export async function submitPartnerGame(payload: {
  title: string;
  studio: string;
  contactEmail: string;
  distributionMode: 'external' | 'web' | 'desktop';
  deviceOptimization: 'desktop' | 'mobile';
  externalUrl: string;
  supportUrl?: string;
  coverUrl?: string;
  genre?: string;
  priceLabel?: string;
  enableOnSiteBuy: boolean;
  pitch: string;
  website?: string;
}): Promise<{ id: number } | { error: string }> {
  try {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok: boolean; submission?: { id: number }; error?: string };
    if (data.ok && data.submission) return { id: data.submission.id };
    if (data.error) return { error: data.error };
  } catch {
    // fallback di bawah
  }
  return { error: 'Belum terkirim. Cek koneksi, lalu coba lagi.' };
}

/**
 * Plays a crisp Left -> Right -> Center stereo headphone test chime using Web Audio API
 * so horror players can verify stereo/HRTF headphone polarity before starting.
 */
export function playStereoAudioCheck(): boolean {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const steps = [
      { pan: -0.95, freq: 440, delay: 0 },
      { pan: 0.95, freq: 554.37, delay: 0.38 },
      { pan: 0, freq: 659.25, delay: 0.76 },
    ];

    for (const s of steps) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(s.freq, now + s.delay);
      gain.gain.setValueAtTime(0.0001, now + s.delay);
      gain.gain.exponentialRampToValueAtTime(0.14, now + s.delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + s.delay + 0.32);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(s.pan, now + s.delay);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);
      } else {
        osc.connect(gain);
        gain.connect(ctx.destination);
      }
      osc.start(now + s.delay);
      osc.stop(now + s.delay + 0.34);
    }
    return true;
  } catch {
    return false;
  }
}

export interface GameReactionCounts {
  likes: number;
  scares: number;
}

const USER_REACTIONS_KEY = 'warungindie_reactions_v1';

export function readUserReactions(): Record<string, { like?: boolean; scare?: boolean }> {
  try {
    const raw = localStorage.getItem(USER_REACTIONS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, { like?: boolean; scare?: boolean }>) : {};
  } catch {
    return {};
  }
}

export function writeUserReaction(gameId: string, kind: 'like' | 'scare', active: boolean) {
  try {
    const map = readUserReactions();
    map[gameId] = { ...(map[gameId] || {}), [kind]: active };
    localStorage.setItem(USER_REACTIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export async function fetchGameReactions(gameId: string): Promise<GameReactionCounts> {
  try {
    const res = await fetch(`/api/reactions?gameId=${encodeURIComponent(gameId)}`, { cache: 'no-store' });
    const data = (await res.json()) as { ok?: boolean; likes?: number; scares?: number };
    if (data.ok) return { likes: Number(data.likes ?? 0), scares: Number(data.scares ?? 0) };
  } catch {
    // ignore offline
  }
  return { likes: 0, scares: 0 };
}

export async function fetchAllReactions(): Promise<Record<string, GameReactionCounts>> {
  try {
    const res = await fetch('/api/reactions', { cache: 'no-store' });
    const data = (await res.json()) as { ok?: boolean; reactions?: Record<string, GameReactionCounts> };
    if (data.ok && data.reactions) return data.reactions;
  } catch {
    // ignore offline
  }
  return {};
}

export async function toggleGameReaction(
  gameId: string,
  kind: 'like' | 'scare',
  undo: boolean
): Promise<GameReactionCounts | null> {
  try {
    const res = await fetch('/api/reactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId, kind, undo }),
    });
    const data = (await res.json()) as { ok?: boolean; likes?: number; scares?: number };
    if (data.ok) return { likes: Number(data.likes ?? 0), scares: Number(data.scares ?? 0) };
  } catch {
    // ignore
  }
  return null;
}

export interface LeaderboardEntry {
  id: number;
  gameId: string;
  playerName: string;
  playtimeSeconds: number;
  achievementsCount: number;
  createdAt: number;
}

export interface GlobalLeaderEntry {
  playerName: string;
  gamesCount: number;
  totalAchievements: number;
  totalPlaytimeSeconds: number;
}

export async function fetchGlobalLeaderboard(): Promise<GlobalLeaderEntry[]> {
  try {
    const res = await fetch('/api/leaderboard?global=1', { cache: 'no-store' });
    const data = (await res.json()) as { ok?: boolean; leaders?: GlobalLeaderEntry[] };
    if (data.ok && Array.isArray(data.leaders)) return data.leaders;
  } catch {
    // ignore offline
  }
  return [];
}

export interface ApprovedPartnerGame {
  id: number;
  title: string;
  studio: string;
  distributionMode: string;
  deviceOptimization: string;
  externalUrl: string;
  supportUrl: string;
  coverUrl?: string;
  genre?: string;
  priceLabel?: string;
  pitch: string;
  createdAt: number;
}

export async function fetchGameLeaderboard(gameId: string): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch(`/api/leaderboard?gameId=${encodeURIComponent(gameId)}`, { cache: 'no-store' });
    const data = (await res.json()) as { ok?: boolean; scores?: LeaderboardEntry[] };
    if (data.ok && Array.isArray(data.scores)) return data.scores;
  } catch {
    // ignore offline
  }
  return [];
}

export async function submitGameScore(payload: {
  gameId: string;
  playerName: string;
  playtimeSeconds: number;
  achievementsCount: number;
}): Promise<{ scores: LeaderboardEntry[] } | { error: string }> {
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok?: boolean; scores?: LeaderboardEntry[]; error?: string };
    if (data.ok && data.scores) return { scores: data.scores };
    if (data.error) return { error: data.error };
  } catch {
    // fallback
  }
  return { error: 'Gagal mencatat rekor. Cek koneksi lalu coba lagi.' };
}

export async function submitBugReport(payload: {
  gameId: string;
  message: string;
  device: 'mobile' | 'desktop';
  viewport: string;
}): Promise<{ ok: true } | { error: string }> {
  try {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (data.ok) return { ok: true };
    if (data.error) return { error: data.error };
  } catch {
    // fallback
  }
  return { error: 'Laporan gagal terkirim. Coba lagi sebentar.' };
}

export async function fetchApprovedPartnerGames(): Promise<ApprovedPartnerGame[]> {
  try {
    const res = await fetch('/api/submissions?public=1', { cache: 'no-store' });
    const data = (await res.json()) as { ok?: boolean; submissions?: ApprovedPartnerGame[] };
    if (data.ok && Array.isArray(data.submissions)) return data.submissions;
  } catch {
    // ignore
  }
  return [];
}

export async function shareGameChallenge(opts: {
  title: string;
  slug: string;
  playtimeMinutes?: number;
  achievementTitle?: string;
  challengerName?: string;
}): Promise<'shared' | 'copied'> {
  const base = `https://warungindie.com${urlForPage(`#game/${opts.slug}`)}`;
  const qs = new URLSearchParams();
  if (opts.challengerName?.trim()) qs.set('tantang', opts.challengerName.trim().slice(0, 28));
  if (opts.playtimeMinutes && opts.playtimeMinutes > 0) qs.set('menit', String(opts.playtimeMinutes));
  const url = qs.toString() ? `${base}?${qs.toString()}` : base;

  const text = opts.achievementTitle
    ? `Aku baru buka pencapaian "${opts.achievementTitle}" di ${opts.title}! Berani coba main langsung di browser tanpa install?`
    : opts.playtimeMinutes && opts.playtimeMinutes > 0
      ? `Aku udah bertahan ${opts.playtimeMinutes} menit di ${opts.title}! Berani lebih lama? Terima tantanganku langsung di browser:`
      : `Berani main horor "${opts.title}" langsung di browser tanpa install? Coba di WarungIndie:`;

  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title: `${opts.title} — WarungIndie`, text, url });
      return 'shared';
    }
  } catch {
    // user cancelled or unsupported -> fall back to clipboard
  }

  try {
    await navigator.clipboard?.writeText(`${text} ${url}`);
  } catch {
    // ignore
  }
  return 'copied';
}
