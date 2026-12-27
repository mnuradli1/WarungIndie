import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bug,
  Check,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Search,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  NeedLogin,
  deleteBugReport,
  deleteComment,
  deleteSubmission,
  getBugReports,
  getComments,
  getOverview,
  getSession,
  getSubmissions,
  login,
  logout,
  setBugReportStatus,
  setCommentHidden,
  setSubmissionStatus,
  type AdminComment,
  type AdminOverviewResponse,
  type BugReport,
  type PartnerSubmission,
} from '../lib/adminApi';
import { GAMES, PLAYABLE_GAMES } from '../data/games';
import { AnalyticsView } from './AnalyticsView';
import { AdminOverviewPanel } from './admin/AdminOverviewPanel';
import { AdminUsersPanel } from './admin/AdminUsersPanel';
import { AdminLeaderboardPanel } from './admin/AdminLeaderboardPanel';
import { AdminCatalogPanel } from './admin/AdminCatalogPanel';
import { AdminSystemPanel } from './admin/AdminSystemPanel';

const gameTitle = (id: string) => GAMES.find((g) => g.id === id)?.title ?? id;
const dateTime = (ts: number) =>
  new Date(ts).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

type Tab =
  | 'ringkasan'
  | 'statistik'
  | 'pengguna'
  | 'rekor'
  | 'katalog'
  | 'komentar'
  | 'kiriman'
  | 'laporan'
  | 'sistem';

const VALID_TABS = new Set<Tab>([
  'ringkasan',
  'statistik',
  'pengguna',
  'rekor',
  'katalog',
  'komentar',
  'kiriman',
  'laporan',
  'sistem',
]);

const TABS: Array<[Tab, string, React.ElementType]> = [
  ['ringkasan', 'Ringkasan', LayoutDashboard],
  ['statistik', 'Statistik', BarChart3],
  ['pengguna', 'Pengguna', Users],
  ['rekor', 'Rekor', Trophy],
  ['katalog', 'Katalog', Gamepad2],
  ['komentar', 'Komentar', MessageSquare],
  ['kiriman', 'Kiriman', Inbox],
  ['laporan', 'Bug', Bug],
  ['sistem', 'Sistem', Database],
];

const BUTTON =
  'inline-flex h-10 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis disabled:opacity-50';

/** Memuat data satu tab; sesi yang habis dikembalikan ke halaman login. */
function useAdminList<T>(load: () => Promise<T[]>, onExpired: () => void) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState('');
  const run = useCallback(
    async (job: () => Promise<unknown>) => {
      setError('');
      try {
        await job();
        return true;
      } catch (err) {
        if (err instanceof NeedLogin) onExpired();
        else setError((err as Error).message);
        return false;
      }
    },
    [onExpired]
  );
  useEffect(() => {
    run(async () => setItems(await load()));
  }, [load, run]);
  return { items, setItems, error, run };
}

const ErrorNote: React.FC<{ text: string }> = ({ text }) =>
  text ? (
    <p role="alert" className="rounded-lg bg-[#4a2323] px-3 py-2.5 text-[14px] text-[#ffd9d2]">
      {text}
    </p>
  ) : null;

const CommentsPanel: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const { items, setItems, error, run } = useAdminList<AdminComment>(getComments, onExpired);
  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState<'all' | 'visible' | 'hidden'>('all');

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    return items.filter((c) => {
      if (visibility === 'visible' && c.hidden) return false;
      if (visibility === 'hidden' && !c.hidden) return false;
      if (!q) return true;
      return [c.author, c.content, gameTitle(c.gameId)].join(' ').toLowerCase().includes(q);
    });
  }, [items, query, visibility]);

  const toggle = (c: AdminComment) =>
    run(async () => {
      await setCommentHidden(c.dbId, !c.hidden);
      setItems((prev) => prev?.map((x) => (x.dbId === c.dbId ? { ...x, hidden: !c.hidden } : x)) ?? null);
    });
  const remove = (c: AdminComment) => {
    if (!window.confirm(`Hapus komentar dari ${c.author} selamanya?`)) return;
    run(async () => {
      await deleteComment(c.dbId);
      setItems((prev) => prev?.filter((x) => x.dbId !== c.dbId) ?? null);
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-redup" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari penulis, isi komentar, atau game..."
            className="h-10 w-full rounded-lg border border-garis bg-kayu pr-3 pl-9 text-[14px] text-krem placeholder-redup focus:border-lampu focus:outline-none"
          />
        </div>
        <div className="flex gap-1 rounded-lg bg-kayu p-0.5 text-[13px]">
          {(
            [
              ['all', 'Semua'],
              ['visible', 'Terlihat'],
              ['hidden', 'Disembunyikan'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setVisibility(id)}
              className={`h-9 rounded-md px-3 font-semibold ${
                visibility === id ? 'bg-panel2 text-krem' : 'text-redup hover:text-krem'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ErrorNote text={error} />
      {!items && !error && <p className="text-[14px] text-redup">Memuat komentar...</p>}
      {items && filtered.length === 0 && (
        <p className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">
          {items.length === 0 ? 'Belum ada komentar dari pemain.' : 'Tidak ada komentar yang cocok dengan filter.'}
        </p>
      )}
      <ul className="space-y-2.5">
        {filtered.map((c) => (
          <li key={c.dbId} className="rounded-xl bg-panel p-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-redup">
              <span className="text-[14px] font-bold break-all text-krem">{c.author}</span>
              <span>di {gameTitle(c.gameId)}</span>
              <span>{dateTime(c.createdAt)}</span>
              {c.recommended !== null && <span>{c.recommended ? 'Suka' : 'Kurang suka'}</span>}
              {c.hidden && (
                <span className="rounded-lg bg-lampu px-1.5 py-0.5 text-[12px] font-bold text-[#1c1305]">
                  Disembunyikan
                </span>
              )}
            </div>
            <p
              className={`mt-2 text-[14px] leading-relaxed wrap-anywhere whitespace-pre-line ${c.hidden ? 'text-redup' : 'text-teks'}`}
            >
              {c.content}
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => toggle(c)} className={BUTTON}>
                {c.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                {c.hidden ? 'Tampilkan' : 'Sembunyikan'}
              </button>
              <button type="button" onClick={() => remove(c)} className={BUTTON}>
                <Trash2 className="h-4 w-4" />
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const SubmissionsPanel: React.FC<{ onExpired: () => void; onChanged: () => void }> = ({ onExpired, onChanged }) => {
  const { items, setItems, error, run } = useAdminList<PartnerSubmission>(getSubmissions, onExpired);
  const [filterStatus, setFilterStatus] = useState<'all' | PartnerSubmission['status']>('all');

  const filtered = useMemo(() => {
    if (!items) return [];
    if (filterStatus === 'all') return items;
    return items.filter((s) => s.status === filterStatus);
  }, [items, filterStatus]);

  const change = (s: PartnerSubmission, status: PartnerSubmission['status']) =>
    run(async () => {
      await setSubmissionStatus(s.id, status);
      setItems((prev) => prev?.map((x) => (x.id === s.id ? { ...x, status } : x)) ?? null);
      onChanged();
    });

  const remove = (s: PartnerSubmission) => {
    if (!window.confirm(`Hapus kiriman "${s.title}" dari ${s.studio}?`)) return;
    run(async () => {
      await deleteSubmission(s.id);
      setItems((prev) => prev?.filter((x) => x.id !== s.id) ?? null);
      onChanged();
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1 rounded-lg bg-kayu p-0.5 text-[13px] w-fit">
        {(
          [
            ['all', 'Semua'],
            ['pending', 'Baru'],
            ['reviewed', 'Sudah dilihat'],
            ['approved', 'Disetujui'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilterStatus(id)}
            className={`h-9 rounded-md px-3 font-semibold ${
              filterStatus === id ? 'bg-panel2 text-krem' : 'text-redup hover:text-krem'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ErrorNote text={error} />
      {!items && !error && <p className="text-[14px] text-redup">Memuat kiriman...</p>}
      {items && filtered.length === 0 && (
        <p className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">
          {items.length === 0
            ? 'Belum ada game yang dikirim lewat tautan "Kirim game kamu".'
            : 'Tidak ada kiriman dengan status ini.'}
        </p>
      )}
      <ul className="grid gap-2.5 md:grid-cols-2">
        {filtered.map((s) => (
          <li key={s.id} className="rounded-xl bg-panel p-4 text-[14px] text-teks">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold wrap-anywhere text-krem">{s.title}</div>
                <div className="text-[13px] wrap-anywhere text-redup">
                  {s.studio}, {dateTime(s.createdAt)}
                </div>
              </div>
              <select
                value={s.status}
                aria-label={`Status ${s.title}`}
                onChange={(e) => change(s, e.target.value as PartnerSubmission['status'])}
                className="h-10 shrink-0 rounded-lg border border-garis bg-kayu px-2 text-[13px] text-krem"
              >
                <option value="pending">Baru</option>
                <option value="reviewed">Sudah dilihat</option>
                <option value="approved">Disetujui</option>
              </select>
            </div>
            {s.pitch && <p className="mt-2 wrap-anywhere whitespace-pre-line">{s.pitch}</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {s.contactEmail && <span className="break-all text-redup">{s.contactEmail}</span>}
                {/^https?:\/\//i.test(s.externalUrl) && (
                  <a
                    href={s.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-lampu hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Buka tautan
                  </a>
                )}
                {s.supportUrl && /^https?:\/\//i.test(s.supportUrl) && (
                  <a
                    href={s.supportUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#8ce878] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Link dukungan
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => remove(s)}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-kayu px-2.5 text-[12px] font-semibold text-[#ff9d8f] hover:bg-panel2"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const BugReportsPanel: React.FC<{ onExpired: () => void; onChanged: () => void }> = ({ onExpired, onChanged }) => {
  const { items, setItems, error, run } = useAdminList<BugReport>(getBugReports, onExpired);
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');

  const filtered = useMemo(() => {
    if (!items) return [];
    if (statusFilter === 'all') return items;
    return items.filter((r) => r.status === statusFilter);
  }, [items, statusFilter]);

  const toggleStatus = (r: BugReport) =>
    run(async () => {
      const next: BugReport['status'] = r.status === 'resolved' ? 'open' : 'resolved';
      await setBugReportStatus(r.id, next);
      setItems((prev) => prev?.map((x) => (x.id === r.id ? { ...x, status: next } : x)) ?? null);
      onChanged();
    });

  const remove = (r: BugReport) => {
    if (!window.confirm('Hapus laporan ini?')) return;
    run(async () => {
      await deleteBugReport(r.id);
      setItems((prev) => prev?.filter((x) => x.id !== r.id) ?? null);
      onChanged();
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-1 rounded-lg bg-kayu p-0.5 text-[13px] w-fit">
        {(
          [
            ['all', 'Semua'],
            ['open', 'Terbuka'],
            ['resolved', 'Selesai'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStatusFilter(id)}
            className={`h-9 rounded-md px-3 font-semibold ${
              statusFilter === id ? 'bg-panel2 text-krem' : 'text-redup hover:text-krem'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ErrorNote text={error} />
      {!items && !error && <p className="text-[14px] text-redup">Memuat laporan…</p>}
      {items && filtered.length === 0 && (
        <p className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">
          {items.length === 0 ? 'Belum ada laporan masalah game. Mantap!' : 'Tidak ada laporan di kategori ini.'}
        </p>
      )}
      <ul className="space-y-2.5">
        {filtered.map((r) => (
          <li key={r.id} className="rounded-xl bg-panel p-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-redup">
              <span className="text-[14px] font-bold text-krem">{gameTitle(r.gameId)}</span>
              <span>{r.device === 'mobile' ? 'HP' : 'PC'}</span>
              {r.viewport && <span>{r.viewport}</span>}
              <span>{dateTime(r.createdAt)}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                  r.status === 'resolved' ? 'bg-[#2a5c32] text-[#c7f5c9]' : 'bg-cabe text-white'
                }`}
              >
                {r.status === 'resolved' ? 'Selesai' : 'Terbuka'}
              </span>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed wrap-anywhere whitespace-pre-line text-teks">{r.message}</p>
            {r.userAgent && <p className="mt-1 truncate text-[12px] text-redup">{r.userAgent}</p>}
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => toggleStatus(r)} className={BUTTON}>
                <Check className="h-4 w-4" />
                {r.status === 'resolved' ? 'Buka lagi' : 'Tandai selesai'}
              </button>
              <button type="button" onClick={() => remove(r)} className={BUTTON}>
                <Trash2 className="h-4 w-4" />
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const LoginForm: React.FC<{ configured: boolean; onDone: () => void }> = ({ configured, onDone }) => {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError('');
    try {
      await login(password);
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-2xl border border-garis/60 bg-panel p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-kayu text-lampu">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-[20px] font-bold text-krem">Dasbor Pengelola</h1>
          <p className="text-[12px] text-redup">WarungIndie Backend Command Center</p>
        </div>
      </div>
      {configured ? (
        <>
          <input type="text" name="username" value="pengelola" readOnly autoComplete="username" className="hidden" />
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password pengelola"
              placeholder="Masukkan password pengelola"
              autoComplete="current-password"
              className="w-full rounded-xl border border-garis bg-kayu py-2.5 pr-11 pl-3.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Sembunyikan password' : 'Lihat password'}
              className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-redup hover:text-krem"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <ErrorNote text={error} />
          <button
            type="submit"
            disabled={busy}
            className="btn-main h-11 w-full rounded-full text-[15px] font-bold disabled:opacity-50"
          >
            {busy ? 'Memeriksa...' : 'Masuk ke Dasbor'}
          </button>
        </>
      ) : (
        <p className="text-[14px] text-teks">
          Password dasbor belum diatur. Isi secret <code className="text-lampu">ADMIN_PASSWORD</code> (minimal 12
          karakter) di Cloudflare Pages.
        </p>
      )}
    </form>
  );
};

const AdminView: React.FC = () => {
  const [session, setSession] = useState<{ loggedIn: boolean; configured: boolean } | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('ringkasan');
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);

  const check = useCallback(() => {
    setError('');
    getSession().then(setSession, (err: Error) => setError(err.message));
  }, []);
  useEffect(check, [check]);

  const refreshBadges = useCallback(() => {
    getOverview()
      .then(setOverview)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (session?.loggedIn) refreshBadges();
  }, [session?.loggedIn, refreshBadges]);

  const navigateTab = useCallback((next: string) => {
    if (VALID_TABS.has(next as Tab)) setTab(next as Tab);
  }, []);

  if (error) return <ErrorNote text={error} />;
  if (!session) return <p className="text-[14px] text-redup">Memuat dasbor...</p>;
  if (!session.loggedIn) return <LoginForm configured={session.configured} onDone={check} />;

  const badgeFor = (id: Tab): { value: number; alert?: 'amber' | 'red' } | null => {
    if (id === 'katalog') return { value: PLAYABLE_GAMES.length };
    if (!overview) return null;
    if (id === 'pengguna') return { value: overview.users.total };
    if (id === 'rekor') return { value: overview.community.totalScores };
    if (id === 'komentar') return { value: overview.community.totalComments };
    if (id === 'kiriman' && overview.queues.pendingSubmissions > 0) {
      return { value: overview.queues.pendingSubmissions, alert: 'amber' };
    }
    if (id === 'laporan' && overview.queues.openBugReports > 0) {
      return { value: overview.queues.openBugReports, alert: 'red' };
    }
    return null;
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-papan text-[30px] leading-none text-krem md:text-[36px]">
            Dasbor <span className="text-lampu">Pengelola</span>
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-redup">
            <span>Backend WarungIndie · {PLAYABLE_GAMES.length} game aktif</span>
            {overview && (
              <span className="inline-flex items-center gap-1.5 text-teks">
                <span className="h-2 w-2 rounded-full bg-[#6fe35e] animate-pulse" />
                {overview.analytics.onlineNow} online · {overview.users.total} akun terdaftar
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            className={BUTTON}
          >
            <ExternalLink className="h-4 w-4 text-lampu" />
            Lihat Situs
          </a>
          <button type="button" onClick={() => logout().then(check, check)} className={BUTTON}>
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Menu dasbor pengelola" className="tanpa-gulir flex gap-1 overflow-x-auto border-b border-panel2 lg:flex-wrap lg:overflow-visible">
        {TABS.map(([id, label, Icon]) => {
          const badge = badgeFor(id);
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-[13.5px] font-semibold transition ${
                tab === id ? 'border-lampu text-krem' : 'border-transparent text-redup hover:text-krem'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {badge !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold tabular-nums ${
                    badge.alert === 'red'
                      ? 'bg-cabe text-white'
                      : badge.alert === 'amber'
                        ? 'bg-lampu text-[#1c1305]'
                        : 'bg-panel2 text-teks'
                  }`}
                >
                  {badge.value}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'ringkasan' && (
        <AdminOverviewPanel
          onExpired={check}
          onNavigateTab={navigateTab}
          onOverviewLoaded={setOverview}
        />
      )}
      {tab === 'statistik' && <AnalyticsView onExpired={check} />}
      {tab === 'pengguna' && <AdminUsersPanel onExpired={check} />}
      {tab === 'rekor' && <AdminLeaderboardPanel onExpired={check} />}
      {tab === 'katalog' && <AdminCatalogPanel onExpired={check} />}
      {tab === 'komentar' && <CommentsPanel onExpired={check} />}
      {tab === 'kiriman' && <SubmissionsPanel onExpired={check} onChanged={refreshBadges} />}
      {tab === 'laporan' && <BugReportsPanel onExpired={check} onChanged={refreshBadges} />}
      {tab === 'sistem' && <AdminSystemPanel onExpired={check} />}
    </section>
  );
};

export default AdminView;
