import type { Game } from '../types/game';

export interface PlayerRankInfo {
  titleId: string;
  titleEn: string;
  nextTitleId: string | null;
  nextTitleEn: string | null;
  points: number;
  nextThreshold: number | null;
  progressPercent: number;
}

const RANKS: Array<{ min: number; id: string; en: string }> = [
  { min: 0, id: 'Tamu Baru', en: 'Newcomer' },
  { min: 4, id: 'Pengunjung Malam', en: 'Night Visitor' },
  { min: 12, id: 'Penjaga Pos', en: 'Post Watchman' },
  { min: 25, id: 'Saksi Malam', en: 'Night Witness' },
  { min: 45, id: 'Pawang Arcade', en: 'Arcade Master' },
  { min: 75, id: 'Legenda Warung', en: 'Warung Legend' },
];

/** Hitung skor & gelar Penjaga Malam dari game dicoba, pencapaian terbuka, waktu main, dan streak. */
export function computePlayerRank(opts: {
  playedCount: number;
  unlockedAchievements: number;
  totalMinutes: number;
  bestStreak: number;
}): PlayerRankInfo {
  const points =
    opts.playedCount * 2 +
    opts.unlockedAchievements * 3 +
    Math.min(20, Math.floor(opts.totalMinutes / 10)) +
    opts.bestStreak * 2;

  let currentIdx = 0;
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (points >= RANKS[i].min) {
      currentIdx = i;
      break;
    }
  }
  const current = RANKS[currentIdx];
  const next = RANKS[currentIdx + 1] ?? null;
  const progressPercent = next
    ? Math.min(100, Math.round(((points - current.min) / Math.max(1, next.min - current.min)) * 100))
    : 100;

  return {
    titleId: current.id,
    titleEn: current.en,
    nextTitleId: next?.id ?? null,
    nextTitleEn: next?.en ?? null,
    points,
    nextThreshold: next?.min ?? null,
    progressPercent,
  };
}

export interface SeriesProgress {
  id: string;
  name: string;
  played: number;
  total: number;
}

export function getSeriesId(g: Pick<Game, 'status' | 'anthology' | 'playUrl'>): string {
  if (g.playUrl?.includes('/senjustudio/') || g.status.includes('Senju Studio 3D')) return 'senju';
  if (g.playUrl?.includes('/gamehorror2/')) return 'gh2';
  if (g.playUrl?.includes('/gameshorror3/') || g.status.includes('GamesHorror3')) return 'gh3';
  if (g.playUrl?.includes('/games-horror/') || g.status.includes('Games Horror')) return 'gh1';
  return 'gh2';
}

export function getSeriesLabel(seriesId: string): string {
  if (seriesId === 'senju') return 'Seri Senju Studio 3D';
  if (seriesId === 'gh2') return 'Seri @GameHorror2';
  if (seriesId === 'gh1') return 'Seri Games Horror 3D';
  return 'Seri GamesHorror3';
}

export function computeSeriesProgress(games: Game[], playedIds: Set<string>): SeriesProgress[] {
  const order = ['senju', 'gh2', 'gh1', 'gh3'];
  return order
    .map((id) => {
      const list = games.filter((g) => getSeriesId(g) === id);
      return {
        id,
        name: getSeriesLabel(id),
        played: list.filter((g) => playedIds.has(g.id)).length,
        total: list.length,
      };
    })
    .filter((s) => s.total > 0);
}
