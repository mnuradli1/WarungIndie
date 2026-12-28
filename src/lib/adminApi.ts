import type { AnalyticsSummaryResponse } from './analytics';

export type AnalyticsRange = '7d' | '30d' | 'all';

export interface AdminComment {
  dbId: number;
  gameId: string;
  author: string;
  recommended: boolean | null;
  playtimeMinutes: number;
  content: string;
  createdAt: number;
  hidden: boolean;
}

export interface PartnerSubmission {
  id: number;
  title: string;
  studio: string;
  contactEmail: string;
  distributionMode: string;
  deviceOptimization: string;
  externalUrl: string;
  supportUrl?: string;
  coverUrl?: string;
  genre?: string;
  priceLabel?: string;
  pitch: string;
  status: 'pending' | 'reviewed' | 'approved';
  createdAt: number;
}

export interface BugReport {
  id: number;
  gameId: string;
  message: string;
  device: string;
  viewport: string;
  userAgent: string;
  status: 'open' | 'resolved';
  createdAt: number;
}

export interface AdminUserRow {
  id: number;
  username: string;
  email: string;
  displayName: string;
  avatarEmoji: string;
  createdAt: number;
  lastLoginAt: number;
  activeSessions: number;
  cloudUpdatedAt: number | null;
  saveBytes: number;
}

export interface AdminUsersResponse {
  ok: true;
  summary: {
    total: number;
    newToday: number;
    new7d: number;
    activeSessions: number;
    withCloudSave: number;
  };
  users: AdminUserRow[];
}

export interface AdminLeaderboardEntry {
  id: number;
  gameId: string;
  playerName: string;
  playtimeSeconds: number;
  achievementsCount: number;
  createdAt: number;
}

export interface AdminGlobalLeader {
  playerName: string;
  gamesCount: number;
  totalAchievements: number;
  totalPlaytimeSeconds: number;
}

export interface AdminLeaderboardResponse {
  ok: true;
  totalScores: number;
  uniquePlayers: number;
  scores: AdminLeaderboardEntry[];
  globalLeaders: AdminGlobalLeader[];
}

export interface AdminReactionRow {
  gameId: string;
  likes: number;
  scares: number;
  updatedAt: number;
}

export interface AdminReactionsResponse {
  ok: true;
  totalLikes: number;
  totalScares: number;
  rows: AdminReactionRow[];
}

export interface DeviceBreakdownRow {
  device: string;
  events: number;
  visitors: number;
  plays: number;
}

export interface GameRetentionRow {
  gameId: string;
  views: number;
  plays: number;
  playtimeSeconds: number;
  engagedVisitors1m: number;
  deepVisitors5m: number;
  mobilePlays: number;
  desktopPlays: number;
}

export interface AdminOverviewResponse {
  ok: true;
  generatedAt: number;
  today: string;
  users: {
    total: number;
    newToday: number;
    new7d: number;
    activeSessions: number;
    withCloudSave: number;
    dailySignups: Array<{ day: string; count: number }>;
  };
  analytics: {
    onlineNow: number;
    todayViews: number;
    todayVisitors: number;
    todayPlays: number;
    totalPlaysAllTime: number;
    totalVisitorsAllTime: number;
    totalPlaytimeSeconds: number;
  };
  community: {
    totalComments: number;
    hiddenComments: number;
    totalLikes: number;
    totalScares: number;
    totalScores: number;
    uniqueScorers: number;
  };
  queues: {
    pendingSubmissions: number;
    openBugReports: number;
  };
  topGames7d: Array<{ gameId: string; plays: number; views: number; playtimeSeconds: number }>;
  topPlayers: AdminGlobalLeader[];
  deviceBreakdown30d?: DeviceBreakdownRow[];
  retentionFunnel30d?: GameRetentionRow[];
  partnerClicks30d?: number;
}

export interface AdminSystemResponse {
  ok: true;
  generatedAt: number;
  dbOk: boolean;
  tables: Array<{ name: string; label: string; rows: number }>;
  expiredSessions: number;
  oldHeartbeats: number;
  rateBuckets: number;
  oldestEventTs: number | null;
  newestEventTs: number | null;
}

export class NeedLogin extends Error {}

/** Memanggil API pengelola. Melempar NeedLogin bila sesi habis, Error dengan pesan siap tampil untuk lainnya. */
async function call<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  let data: { ok?: boolean; error?: string };
  try {
    res = await fetch(url, {
      method,
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    data = await res.json();
  } catch {
    throw new Error('Server tidak bisa dihubungi. Coba lagi sebentar.');
  }
  if (res.status === 401 && url !== '/api/admin/session') throw new NeedLogin();
  if (!data.ok) throw new Error(data.error ?? 'Permintaan gagal.');
  return data as T;
}

export const getSession = () =>
  call<{ loggedIn: boolean; configured: boolean }>('/api/admin/session');
export const login = (password: string) => call('/api/admin/session', 'POST', { password });
export const logout = () => call('/api/admin/session', 'DELETE');

export const getOverview = () => call<AdminOverviewResponse>('/api/admin/overview');

export const getAnalytics = (range: AnalyticsRange) =>
  call<AnalyticsSummaryResponse>(`/api/analytics?range=${range}`);

export const getAdminUsers = (q = '') =>
  call<AdminUsersResponse>(
    q.trim() ? `/api/admin/users?q=${encodeURIComponent(q.trim())}` : '/api/admin/users'
  );
export const patchAdminUser = (payload: {
  id: number;
  action?: 'revoke_sessions' | 'clear_save';
  displayName?: string;
  avatarEmoji?: string;
}) => call<{ ok: true }>('/api/admin/users', 'PATCH', payload);
export const deleteAdminUser = (id: number) => call<{ ok: true }>('/api/admin/users', 'DELETE', { id });

export const getAdminLeaderboard = (gameId = '') =>
  call<AdminLeaderboardResponse>(
    gameId ? `/api/admin/leaderboard?gameId=${encodeURIComponent(gameId)}` : '/api/admin/leaderboard'
  );
export const deleteAdminScore = (payload: { id?: number; gameId?: string; clearAll?: boolean }) =>
  call<{ ok: true }>('/api/admin/leaderboard', 'DELETE', payload);

export const getAdminReactions = () => call<AdminReactionsResponse>('/api/admin/reactions');
export const patchAdminReaction = (gameId: string, likes: number, scares: number) =>
  call<{ ok: true }>('/api/admin/reactions', 'PATCH', { gameId, likes, scares });
export const resetAdminReaction = (gameId: string) =>
  call<{ ok: true }>('/api/admin/reactions', 'DELETE', { gameId });

export const getComments = () =>
  call<{ comments: AdminComment[] }>('/api/admin/comments').then((d) => d.comments);
export const setCommentHidden = (dbId: number, hidden: boolean) =>
  call('/api/admin/comments', 'PATCH', { dbId, hidden });
export const deleteComment = (dbId: number) => call('/api/admin/comments', 'DELETE', { dbId });

export const getSubmissions = () =>
  call<{ submissions: PartnerSubmission[] }>('/api/submissions').then((d) => d.submissions);
export const setSubmissionStatus = (id: number, status: PartnerSubmission['status']) =>
  call('/api/submissions', 'PATCH', { id, status });
export const deleteSubmission = (id: number) => call('/api/submissions', 'DELETE', { id });

export const getBugReports = () =>
  call<{ reports: BugReport[] }>('/api/reports').then((d) => d.reports);
export const setBugReportStatus = (id: number, status: BugReport['status']) =>
  call('/api/reports', 'PATCH', { id, status });
export const deleteBugReport = (id: number) => call('/api/reports', 'DELETE', { id });

export const getAdminSystem = () => call<AdminSystemResponse>('/api/admin/system');
export const runAdminMaintenance = (
  action: 'prune_expired_sessions' | 'prune_old_heartbeats'
) => call<{ ok: true; deleted: number }>('/api/admin/system', 'POST', { action });
