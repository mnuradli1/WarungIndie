import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, Bug, Check, ExternalLink, Eye, EyeOff, Inbox, LogOut, MessageSquare, Trash2 } from 'lucide-react';
import {
  NeedLogin,
  deleteBugReport,
  deleteComment,
  getBugReports,
  getComments,
  getSession,
  getSubmissions,
  login,
  logout,
  setBugReportStatus,
  setCommentHidden,
  setSubmissionStatus,
  type AdminComment,
  type BugReport,
  type PartnerSubmission,
} from '../lib/adminApi';
import { GAMES } from '../data/games';
import { AnalyticsView } from './AnalyticsView';

const gameTitle = (id: string) => GAMES.find((g) => g.id === id)?.title ?? id;
const dateTime = (ts: number) =>
  new Date(ts).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

type Tab = 'statistik' | 'komentar' | 'kiriman' | 'laporan';
const TABS = [
  ['statistik', 'Statistik', BarChart3],
  ['komentar', 'Komentar', MessageSquare],
  ['kiriman', 'Kiriman game', Inbox],
  ['laporan', 'Laporan bug', Bug],
] as const;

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
    <p role="alert" className="bg-[#4a2323] px-3 py-2.5 text-[14px] text-[#ffd9d2]">
      {text}
    </p>
  ) : null;

const CommentsPanel: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const { items, setItems, error, run } = useAdminList<AdminComment>(getComments, onExpired);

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
      <ErrorNote text={error} />
      {!items && !error && <p className="text-[14px] text-redup">Memuat komentar...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">Belum ada komentar dari pemain.</p>
      )}
      <ul className="space-y-2.5">
        {items?.map((c) => (
          <li key={c.dbId} className="rounded-xl bg-panel p-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-redup">
              <span className="text-[14px] font-bold break-all text-krem">{c.author}</span>
              <span>di {gameTitle(c.gameId)}</span>
              <span>{dateTime(c.createdAt)}</span>
              {c.recommended !== null && <span>{c.recommended ? 'Suka' : 'Kurang suka'}</span>}
              {c.hidden && (
                <span className="rounded-lg bg-lampu px-1.5 py-0.5 text-[13px] font-bold text-[#1c1305]">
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

const SubmissionsPanel: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const { items, setItems, error, run } = useAdminList<PartnerSubmission>(getSubmissions, onExpired);

  const change = (s: PartnerSubmission, status: PartnerSubmission['status']) =>
    run(async () => {
      await setSubmissionStatus(s.id, status);
      setItems((prev) => prev?.map((x) => (x.id === s.id ? { ...x, status } : x)) ?? null);
    });

  return (
    <div className="space-y-3">
      <ErrorNote text={error} />
      {!items && !error && <p className="text-[14px] text-redup">Memuat kiriman...</p>}
      {items?.length === 0 && (
        <p className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">
          Belum ada game yang dikirim lewat tautan "Kirim game kamu".
        </p>
      )}
      <ul className="grid gap-2.5 md:grid-cols-2">
        {items?.map((s) => (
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
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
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
          </li>
        ))}
      </ul>
    </div>
  );
};

const BugReportsPanel: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const { items, setItems, error, run } = useAdminList<BugReport>(getBugReports, onExpired);

  const toggleStatus = (r: BugReport) =>
    run(async () => {
      const next: BugReport['status'] = r.status === 'resolved' ? 'open' : 'resolved';
      await setBugReportStatus(r.id, next);
      setItems((prev) => prev?.map((x) => (x.id === r.id ? { ...x, status: next } : x)) ?? null);
    });

  const remove = (r: BugReport) => {
    if (!window.confirm('Hapus laporan ini?')) return;
    run(async () => {
      await deleteBugReport(r.id);
      setItems((prev) => prev?.filter((x) => x.id !== r.id) ?? null);
    });
  };

  return (
    <div className="space-y-3">
      <ErrorNote text={error} />
      {!items && !error && <p className="text-[14px] text-redup">Memuat laporan…</p>}
      {items?.length === 0 && (
        <p className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">
          Belum ada laporan masalah game. Mantap!
        </p>
      )}
      <ul className="space-y-2.5">
        {items?.map((r) => (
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
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-3 rounded-xl bg-panel p-6">
      <h1 className="text-[20px] font-semibold text-krem">Masuk ke dasbor</h1>
      {configured ? (
        <>
          <input type="text" name="username" value="pengelola" readOnly autoComplete="username" className="hidden" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-label="Password"
            placeholder="Password"
            autoComplete="current-password"
            className="w-full rounded-lg border border-garis bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none"
          />
          <ErrorNote text={error} />
          <button type="submit" disabled={busy} className={`${BUTTON} w-full justify-center`}>
            {busy ? 'Memeriksa...' : 'Masuk'}
          </button>
        </>
      ) : (
        <p className="text-[14px] text-teks">
          Password dasbor belum diatur. Isi ADMIN_PASSWORD (minimal 12 karakter), lihat README.
        </p>
      )}
    </form>
  );
};

const AdminView: React.FC = () => {
  const [session, setSession] = useState<{ loggedIn: boolean; configured: boolean } | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('statistik');

  const check = useCallback(() => {
    setError('');
    getSession().then(setSession, (err: Error) => setError(err.message));
  }, []);
  useEffect(check, [check]);

  if (error) return <ErrorNote text={error} />;
  if (!session) return <p className="text-[14px] text-redup">Memuat dasbor...</p>;
  if (!session.loggedIn) return <LoginForm configured={session.configured} onDone={check} />;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[24px] font-semibold text-krem">Dasbor</h1>
        <button type="button" onClick={() => logout().then(check, check)} className={BUTTON}>
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-panel2">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-[14px] font-semibold ${
              tab === id ? 'border-lampu text-krem' : 'border-transparent text-redup hover:text-krem'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
      {tab === 'statistik' && <AnalyticsView onExpired={check} />}
      {tab === 'komentar' && <CommentsPanel onExpired={check} />}
      {tab === 'kiriman' && <SubmissionsPanel onExpired={check} />}
      {tab === 'laporan' && <BugReportsPanel onExpired={check} />}
    </section>
  );
};

export default AdminView;
