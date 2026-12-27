import type { Game } from '../types/game';

export const STREAK_STORAGE_KEY = 'warungindie_streak_v1';

export interface StreakState {
  current: number;
  best: number;
  lastCompletedDay: string | null;
  completedDays: string[];
}

export interface DailyChallenge {
  dayKey: string;
  dateLabel: string;
  game: Game;
  targetSeconds: number;
  missionText: string;
}

/** Tanggal hari ini dalam WIB (UTC+7) format YYYY-MM-DD agar seluruh pemain Indonesia mendapat misi seragam. */
export function getWibDayKey(now = Date.now()): string {
  const wib = new Date(now + 7 * 3600_000);
  return wib.toISOString().slice(0, 10);
}

export function getWibDateLabel(now = Date.now()): string {
  try {
    return new Date(now).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'Asia/Jakarta',
    });
  } catch {
    return getWibDayKey(now);
  }
}

function dayHash(dayKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dayKey.length; i++) {
    h ^= dayKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyChallenge(games: Game[], now = Date.now()): DailyChallenge | null {
  if (!games.length) return null;
  const dayKey = getWibDayKey(now);
  const hash = dayHash(dayKey);
  const game = games[hash % games.length];
  const targetSeconds = 180; // 3 menit bermain atau 1 pencapaian terbuka
  return {
    dayKey,
    dateLabel: getWibDateLabel(now),
    game,
    targetSeconds,
    missionText: `Mainkan ${game.title} minimal 3 menit atau buka 1 pencapaian malam ini.`,
  };
}

export function readStreak(): StreakState {
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) return { current: 0, best: 0, lastCompletedDay: null, completedDays: [] };
    const parsed = JSON.parse(raw) as Partial<StreakState>;
    return {
      current: Number(parsed.current) || 0,
      best: Number(parsed.best) || 0,
      lastCompletedDay: typeof parsed.lastCompletedDay === 'string' ? parsed.lastCompletedDay : null,
      completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays.slice(-60) : [],
    };
  } catch {
    return { current: 0, best: 0, lastCompletedDay: null, completedDays: [] };
  }
}

function daysBetween(dayA: string, dayB: string): number {
  const a = Date.parse(`${dayA}T00:00:00Z`);
  const b = Date.parse(`${dayB}T00:00:00Z`);
  return Math.round((b - a) / 86400_000);
}

/** Menandai misi harian selesai dan memperbarui streak harian. Mengembalikan true jika baru selesai hari ini. */
export function recordDailyCompletion(dayKey: string): { state: StreakState; newlyCompleted: boolean } {
  const prev = readStreak();
  if (prev.lastCompletedDay === dayKey) {
    return { state: prev, newlyCompleted: false };
  }
  const gap = prev.lastCompletedDay ? daysBetween(prev.lastCompletedDay, dayKey) : 99;
  const nextCurrent = gap === 1 ? prev.current + 1 : 1;
  const next: StreakState = {
    current: nextCurrent,
    best: Math.max(prev.best, nextCurrent),
    lastCompletedDay: dayKey,
    completedDays: [...prev.completedDays.filter((d) => d !== dayKey), dayKey].slice(-60),
  };
  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return { state: next, newlyCompleted: true };
}

/** Hitung streak aktif (kembali 0 jika sudah terlewat lebih dari 1 hari dari hari ini). */
export function activeStreakCount(state: StreakState, todayKey = getWibDayKey()): number {
  if (!state.lastCompletedDay) return 0;
  const gap = daysBetween(state.lastCompletedDay, todayKey);
  return gap <= 1 ? state.current : 0;
}
