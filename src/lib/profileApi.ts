import { SITE_URL } from './seoData';

export interface PublicProfileStats {
  playedCount: number;
  totalPlaytimeSeconds: number;
  unlockedAchievementsCount: number;
  streakCurrent: number;
  streakBest: number;
}

export interface PublicProfileGameEntry {
  gameId: string;
  playtimeSeconds: number;
  lastPlayedAt?: string;
}

export interface PublicProfileScore {
  id: number;
  gameId: string;
  playerName: string;
  playtimeSeconds: number;
  achievementsCount: number;
  createdAt: number;
}

export interface PublicProfileReview {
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

export interface PublicProfileData {
  username: string;
  displayName: string;
  avatarEmoji: string;
  createdAt: number;
  cloudUpdatedAt: number | null;
  stats: PublicProfileStats;
  pinnedGames: string[];
  unlockedAchievementIds: string[];
  unlockedAchievements?: Record<string, string>;
  recentGames: PublicProfileGameEntry[];
  topScores: PublicProfileScore[];
  recentReviews: PublicProfileReview[];
}

export function publicProfileUrl(username: string): string {
  return `${SITE_URL}/u/${encodeURIComponent(username.trim().toLowerCase())}/`;
}

export async function fetchPublicProfile(
  username: string,
  signal?: AbortSignal
): Promise<PublicProfileData | null> {
  const clean = username.trim().toLowerCase();
  if (!clean) return null;

  try {
    const res = await fetch(`/api/profile/${encodeURIComponent(clean)}`, {
      cache: 'no-store',
      signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; profile?: PublicProfileData };
    if (data.ok && data.profile) {
      return data.profile;
    }
  } catch {
    // offline, aborted, atau dev lokal tanpa Cloudflare Pages Functions
  }
  return null;
}
