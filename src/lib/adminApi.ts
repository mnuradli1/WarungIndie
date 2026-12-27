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

export const getAnalytics = (range: AnalyticsRange) =>
  call<AnalyticsSummaryResponse>(`/api/analytics?range=${range}`);

export const getComments = () =>
  call<{ comments: AdminComment[] }>('/api/admin/comments').then((d) => d.comments);
export const setCommentHidden = (dbId: number, hidden: boolean) =>
  call('/api/admin/comments', 'PATCH', { dbId, hidden });
export const deleteComment = (dbId: number) => call('/api/admin/comments', 'DELETE', { dbId });

export const getSubmissions = () =>
  call<{ submissions: PartnerSubmission[] }>('/api/submissions').then((d) => d.submissions);
export const setSubmissionStatus = (id: number, status: PartnerSubmission['status']) =>
  call('/api/submissions', 'PATCH', { id, status });

export const getBugReports = () =>
  call<{ reports: BugReport[] }>('/api/reports').then((d) => d.reports);
export const setBugReportStatus = (id: number, status: BugReport['status']) =>
  call('/api/reports', 'PATCH', { id, status });
export const deleteBugReport = (id: number) => call('/api/reports', 'DELETE', { id });
