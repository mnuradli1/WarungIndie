import type { GameReview } from '../types/game';

export interface PartnerSubmission {
  id: number;
  title: string;
  studio: string;
  /** Tidak dikirim oleh API publik */
  contactEmail?: string;
  distributionMode: 'external' | 'web' | 'desktop';
  deviceOptimization: 'desktop' | 'mobile';
  externalUrl: string;
  enableOnSiteBuy: boolean;
  pitch: string;
  status: 'pending' | 'reviewed' | 'approved';
  createdAt: number;
}

const LOCAL_SUBMISSIONS_KEY = 'wi_partner_submissions_local_v1';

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

export async function fetchGameReviews(gameId: string): Promise<{
  reviews: GameReview[];
  source: 'cloudflare-d1' | 'local';
}> {
  try {
    const res = await fetch(`/api/reviews?gameId=${encodeURIComponent(gameId)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as {
        ok: boolean;
        reviews?: Array<{
          id: string;
          dbId: number;
          author: string;
          recommended: boolean;
          playtimeMinutes: number;
          content: string;
          helpfulCount: number;
          funnyCount: number;
          createdAt: number;
        }>;
      };
      if (data.ok && Array.isArray(data.reviews)) {
        return {
          source: 'cloudflare-d1',
          reviews: data.reviews.map((r) => ({
            id: r.id,
            dbId: r.dbId,
            author: r.author,
            recommended: r.recommended,
            playtimeMinutes: r.playtimeMinutes,
            content: r.content,
            date: formatReviewDate(r.createdAt),
            helpfulCount: r.helpfulCount,
            funnyCount: r.funnyCount,
          })),
        };
      }
    }
  } catch {
    // fallback to local
  }
  return { reviews: [], source: 'local' };
}

export async function postGameReview(payload: {
  gameId: string;
  author: string;
  recommended: boolean;
  playtimeMinutes: number;
  content: string;
}): Promise<GameReview | null> {
  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        ok: boolean;
        review?: {
          id: string;
          dbId: number;
          author: string;
          recommended: boolean;
          playtimeMinutes: number;
          content: string;
          helpfulCount: number;
          funnyCount: number;
          createdAt: number;
        };
      };
      if (data.ok && data.review) {
        return {
          id: data.review.id,
          dbId: data.review.dbId,
          author: data.review.author,
          recommended: data.review.recommended,
          playtimeMinutes: data.review.playtimeMinutes,
          content: data.review.content,
          date: 'Baru saja',
          helpfulCount: data.review.helpfulCount,
          funnyCount: data.review.funnyCount,
        };
      }
    }
  } catch {
    // fallback handled by caller
  }
  return null;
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

export async function submitPartnerGame(payload: {
  title: string;
  studio: string;
  contactEmail: string;
  distributionMode: 'external' | 'web' | 'desktop';
  deviceOptimization: 'desktop' | 'mobile';
  externalUrl: string;
  enableOnSiteBuy: boolean;
  pitch: string;
}): Promise<{ ok: boolean; source: 'cloudflare-d1' | 'local'; submission: PartnerSubmission }> {
  try {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { ok: boolean; submission?: PartnerSubmission };
      if (data.ok && data.submission) {
        return { ok: true, source: 'cloudflare-d1', submission: data.submission };
      }
    }
  } catch {
    // fall through to local save
  }

  const fallback: PartnerSubmission = {
    id: Date.now(),
    ...payload,
    status: 'pending',
    createdAt: Date.now(),
  };
  try {
    const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    const list: PartnerSubmission[] = raw ? JSON.parse(raw) : [];
    list.unshift(fallback);
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // ignore
  }
  return { ok: true, source: 'local', submission: fallback };
}

export async function fetchPartnerSubmissions(): Promise<{
  source: 'cloudflare-d1' | 'local';
  submissions: PartnerSubmission[];
}> {
  try {
    const res = await fetch('/api/submissions', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as {
        ok: boolean;
        submissions?: PartnerSubmission[];
      };
      if (data.ok && Array.isArray(data.submissions)) {
        return { source: 'cloudflare-d1', submissions: data.submissions };
      }
    }
  } catch {
    // fallback
  }
  try {
    const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    return { source: 'local', submissions: raw ? JSON.parse(raw) : [] };
  } catch {
    return { source: 'local', submissions: [] };
  }
}

export async function updateSubmissionStatus(
  id: number,
  status: 'pending' | 'reviewed' | 'approved'
): Promise<boolean> {
  try {
    const res = await fetch('/api/submissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) return true;
  } catch {
    // ignore
  }
  try {
    const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    if (raw) {
      const list: PartnerSubmission[] = JSON.parse(raw);
      const next = list.map((s) => (s.id === id ? { ...s, status } : s));
      localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(next));
      return true;
    }
  } catch {
    // ignore
  }
  return false;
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

export async function shareGameChallenge(opts: {
  title: string;
  slug: string;
  playtimeMinutes?: number;
  achievementTitle?: string;
}): Promise<'shared' | 'copied'> {
  // Alamat ini punya gambar dan judul pratinjau sendiri (dibuat di vite.config.ts).
  const url = `https://warungindie.com/g/${opts.slug}/`;
  const text = opts.achievementTitle
    ? `Aku baru buka pencapaian "${opts.achievementTitle}" di ${opts.title}! Berani coba main langsung di browser tanpa install?`
    : opts.playtimeMinutes && opts.playtimeMinutes > 0
      ? `Aku udah bertahan ${opts.playtimeMinutes} menit di ${opts.title}! Berani lebih lama? Main gratis langsung di browser:`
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
