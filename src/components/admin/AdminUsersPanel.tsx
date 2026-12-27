import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  NeedLogin,
  deleteAdminUser,
  getAdminUsers,
  patchAdminUser,
  type AdminUserRow,
  type AdminUsersResponse,
} from '../../lib/adminApi';

export interface AdminUsersPanelProps {
  onExpired: () => void;
}

type UserFilter = 'all' | 'cloud' | 'active';

const num = (n: number) => n.toLocaleString('id-ID');

const formatDateTime = (ts: number | null | undefined): string => {
  if (!ts) return '-';
  return new Date(ts).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const formatShortDate = (ts: number): string =>
  new Date(ts).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });

const formatBytes = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${num(bytes)} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} KB`;
  }
  return `${(bytes / (1024 * 1024)).toLocaleString('id-ID', { maximumFractionDigits: 2 })} MB`;
};

const ACTION_BTN =
  'inline-flex h-8 items-center gap-1 rounded-lg bg-panel2 px-2.5 text-[12px] font-semibold text-krem transition hover:bg-garis disabled:cursor-not-allowed disabled:opacity-40';

const DANGER_BTN =
  'inline-flex h-8 items-center gap-1 rounded-lg bg-[#4a2323] px-2.5 text-[12px] font-semibold text-[#ffd9d2] transition hover:bg-cabe hover:text-white disabled:cursor-not-allowed disabled:opacity-40';

export const AdminUsersPanel: React.FC<AdminUsersPanelProps> = ({ onExpired }) => {
  const [data, setData] = useState<AdminUsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  const latestRef = useRef(0);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(search.trim());
    }, 280);
    return () => window.clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async (query: string, silent = false) => {
      const reqId = ++latestRef.current;
      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await getAdminUsers(query);
        if (reqId !== latestRef.current) return;
        setData(res);
      } catch (err) {
        if (reqId !== latestRef.current) return;
        if (err instanceof NeedLogin) {
          onExpired();
          return;
        }
        setError((err as Error).message);
      } finally {
        if (reqId === latestRef.current && !silent) {
          setLoading(false);
        }
      }
    },
    [onExpired]
  );

  useEffect(() => {
    load(debouncedQuery);
  }, [debouncedQuery, load]);

  const counts = useMemo(() => {
    const list = data?.users ?? [];
    return {
      all: list.length,
      cloud: list.filter((u) => Boolean(u.cloudUpdatedAt)).length,
      active: list.filter((u) => u.activeSessions > 0).length,
    };
  }, [data]);

  const filteredUsers = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.users.filter((u) => {
      if (filter === 'cloud' && !u.cloudUpdatedAt) return false;
      if (filter === 'active' && u.activeSessions <= 0) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q)
      );
    });
  }, [data, filter, search]);

  const startEdit = (u: AdminUserRow) => {
    setEditingId(u.id);
    setEditName(u.displayName);
    setError('');
    setFeedback('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const saveDisplayName = async (u: AdminUserRow) => {
    const nextName = editName.trim();
    if (!nextName) {
      setError('Nama tampilan tidak boleh kosong.');
      return;
    }
    if (nextName.length > 32) {
      setError('Nama tampilan maksimal 32 karakter.');
      return;
    }
    if (nextName === u.displayName) {
      cancelEdit();
      return;
    }
    setBusyUserId(u.id);
    setError('');
    setFeedback('');
    try {
      await patchAdminUser({ id: u.id, displayName: nextName });
      setData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((row) =>
                row.id === u.id ? { ...row, displayName: nextName } : row
              ),
            }
          : prev
      );
      setEditingId(null);
      setEditName('');
      setFeedback(`Nama tampilan @${u.username} diperbarui menjadi "${nextName}".`);
    } catch (err) {
      if (err instanceof NeedLogin) {
        onExpired();
        return;
      }
      setError((err as Error).message);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRevokeSessions = async (u: AdminUserRow) => {
    if (u.activeSessions <= 0 || busyUserId !== null) return;
    setBusyUserId(u.id);
    setError('');
    setFeedback('');
    try {
      await patchAdminUser({ id: u.id, action: 'revoke_sessions' });
      setData((prev) =>
        prev
          ? {
              ...prev,
              summary: {
                ...prev.summary,
                activeSessions: Math.max(0, prev.summary.activeSessions - u.activeSessions),
              },
              users: prev.users.map((row) =>
                row.id === u.id ? { ...row, activeSessions: 0 } : row
              ),
            }
          : prev
      );
      setFeedback(`Semua sesi aktif milik @${u.username} telah dipaksa keluar.`);
    } catch (err) {
      if (err instanceof NeedLogin) {
        onExpired();
        return;
      }
      setError((err as Error).message);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleClearSave = async (u: AdminUserRow) => {
    if (!u.cloudUpdatedAt || busyUserId !== null) return;
    const confirmed = window.confirm(
      `Hapus data Cloud Save milik @${u.username} (${formatBytes(u.saveBytes)})? Tindakan ini tidak bisa dibatalkan.`
    );
    if (!confirmed) return;

    setBusyUserId(u.id);
    setError('');
    setFeedback('');
    try {
      await patchAdminUser({ id: u.id, action: 'clear_save' });
      setData((prev) =>
        prev
          ? {
              ...prev,
              summary: {
                ...prev.summary,
                withCloudSave: Math.max(0, prev.summary.withCloudSave - 1),
              },
              users: prev.users.map((row) =>
                row.id === u.id ? { ...row, cloudUpdatedAt: null, saveBytes: 0 } : row
              ),
            }
          : prev
      );
      setFeedback(`Cloud Save milik @${u.username} berhasil dihapus.`);
    } catch (err) {
      if (err instanceof NeedLogin) {
        onExpired();
        return;
      }
      setError((err as Error).message);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (u: AdminUserRow) => {
    if (busyUserId !== null) return;
    const confirmed = window.confirm(
      `Hapus permanen akun @${u.username} (${u.email}) beserta seluruh sesi dan cloud save-nya?`
    );
    if (!confirmed) return;

    setBusyUserId(u.id);
    setError('');
    setFeedback('');
    try {
      await deleteAdminUser(u.id);
      if (editingId === u.id) cancelEdit();
      setData((prev) =>
        prev
          ? {
              ...prev,
              summary: {
                ...prev.summary,
                total: Math.max(0, prev.summary.total - 1),
                activeSessions: Math.max(0, prev.summary.activeSessions - u.activeSessions),
                withCloudSave: Math.max(
                  0,
                  prev.summary.withCloudSave - (u.cloudUpdatedAt ? 1 : 0)
                ),
              },
              users: prev.users.filter((row) => row.id !== u.id),
            }
          : prev
      );
      setFeedback(`Akun @${u.username} (${u.email}) telah dihapus permanen.`);
      load(debouncedQuery, true);
    } catch (err) {
      if (err instanceof NeedLogin) {
        onExpired();
        return;
      }
      setError((err as Error).message);
    } finally {
      setBusyUserId(null);
    }
  };

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      [
        'ID',
        'Username',
        'Nama Tampilan',
        'Email',
        'Tanggal Daftar',
        'Login Terakhir',
        'Sesi Aktif',
        'Cloud Save (Byte)',
        'Update Cloud Save',
      ],
      ...filteredUsers.map((u) => [
        String(u.id),
        u.username,
        u.displayName,
        u.email,
        u.createdAt ? new Date(u.createdAt).toISOString() : '',
        u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : '',
        String(u.activeSessions),
        String(u.saveBytes),
        u.cloudUpdatedAt ? new Date(u.cloudUpdatedAt).toISOString() : '',
      ]),
    ];

    // Awalan rumus dinetralkan supaya aman dibuka di Excel / Google Sheets.
    const cell = (c: string) =>
      `"${(/^[=+\-@\t\r]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`;

    const blob = new Blob(
      ['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')],
      { type: 'text/csv;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `warungindie-pengguna-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderEditForm = (u: AdminUserRow) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveDisplayName(u);
      }}
      className="mt-1.5 flex flex-wrap items-center gap-1.5"
    >
      <input
        type="text"
        value={editName}
        maxLength={32}
        autoFocus
        aria-label={`Edit nama tampilan untuk @${u.username}`}
        onChange={(e) => setEditName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancelEdit();
        }}
        className="h-8 w-44 rounded-lg border border-lampu bg-kayu px-2.5 text-[13px] text-krem focus:outline-none"
      />
      <button
        type="submit"
        disabled={busyUserId === u.id}
        className="inline-flex h-8 items-center gap-1 rounded-lg bg-lampu px-2.5 text-[12px] font-bold text-[#1c1305] hover:bg-[#ffc766] disabled:opacity-50"
      >
        <Check className="h-3.5 w-3.5" />
        Simpan
      </button>
      <button
        type="button"
        onClick={cancelEdit}
        disabled={busyUserId === u.id}
        className="inline-flex h-8 items-center gap-1 rounded-lg bg-panel2 px-2 text-[12px] font-semibold text-redup hover:bg-garis hover:text-krem"
      >
        <X className="h-3.5 w-3.5" />
        Batal
      </button>
    </form>
  );

  const renderActions = (u: AdminUserRow) => {
    const busy = busyUserId === u.id;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => startEdit(u)}
          disabled={busy || editingId === u.id}
          className={ACTION_BTN}
        >
          <Pencil className="h-3.5 w-3.5 text-lampu" />
          Edit Nama
        </button>
        <button
          type="button"
          onClick={() => handleRevokeSessions(u)}
          disabled={busy || u.activeSessions === 0}
          className={ACTION_BTN}
          title={u.activeSessions === 0 ? 'Tidak ada sesi aktif' : 'Paksa keluar semua perangkat'}
        >
          <LogOut className="h-3.5 w-3.5" />
          Paksa Keluar
        </button>
        <button
          type="button"
          onClick={() => handleClearSave(u)}
          disabled={busy || !u.cloudUpdatedAt}
          className={ACTION_BTN}
          title={!u.cloudUpdatedAt ? 'Pengguna belum memiliki Cloud Save' : 'Hapus data Cloud Save'}
        >
          <CloudOff className="h-3.5 w-3.5" />
          Hapus Save
        </button>
        <button
          type="button"
          onClick={() => handleDeleteUser(u)}
          disabled={busy}
          className={DANGER_BTN}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Hapus Akun
        </button>
      </div>
    );
  };

  const s = data?.summary;

  return (
    <div className="space-y-4">
      {/* Top 4 KPI Cards */}
      {s ? (
        <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[
            {
              label: 'Total Akun',
              value: num(s.total),
              note: 'Pengguna terdaftar',
            },
            {
              label: 'Daftar Hari Ini',
              value: num(s.newToday),
              note: 'Akun baru sejak 00.00 WIB',
            },
            {
              label: 'Daftar 7 Hari',
              value: num(s.new7d),
              note: 'Pertumbuhan mingguan',
            },
            {
              label: 'Cloud Save Aktif',
              value: num(s.withCloudSave),
              note: `${num(s.activeSessions)} sesi aktif`,
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-garis/50 bg-panel p-4"
            >
              <dt className="text-[13px] text-redup">{card.label}</dt>
              <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
                {card.value}
              </dd>
              <dd className="mt-1 text-[12px] text-redup tabular-nums">{card.note}</dd>
            </div>
          ))}
        </dl>
      ) : !error ? (
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-panel p-4" />
          ))}
        </div>
      ) : null}

      {/* Toolbar: Search + Filter Pills + Refresh + Export CSV */}
      <div className="flex flex-col gap-3 rounded-xl border border-garis/50 bg-panel p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-redup" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari username, email, atau nama..."
              aria-label="Cari pengguna"
              className="h-10 w-full rounded-lg border border-garis bg-kayu pr-9 pl-9 text-[14px] text-krem placeholder-redup focus:border-lampu focus:outline-none"
            />
            {search && (
              <button
                type="button"
                aria-label="Bersihkan pencarian"
                onClick={() => {
                  setSearch('');
                  setDebouncedQuery('');
                }}
                className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-redup hover:bg-panel2 hover:text-krem"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => load(debouncedQuery)}
            disabled={loading}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 text-lampu ${loading ? 'animate-spin' : ''}`} />
            Muat ulang
          </button>

          <button
            type="button"
            onClick={exportCsv}
            disabled={!data || filteredUsers.length === 0}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-lampu hover:bg-garis hover:text-krem disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Unduh CSV Pengguna
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Filter pengguna" className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'Semua', counts.all],
                ['cloud', 'Pakai Cloud Save', counts.cloud],
                ['active', 'Sesi Aktif', counts.active],
              ] as const
            ).map(([id, label, count]) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(id)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition ${
                    active
                      ? 'bg-lampu text-[#1c1305]'
                      : 'border border-garis bg-kayu text-teks hover:border-lampu/60 hover:text-krem'
                  }`}
                >
                  <span>{label}</span>
                  {data && (
                    <span
                      className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                        active ? 'bg-black/20 text-[#1c1305]' : 'bg-panel2 text-redup'
                      }`}
                    >
                      {num(count)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {data && (
            <p className="text-[12px] text-redup tabular-nums">
              Menampilkan <strong className="text-krem">{num(filteredUsers.length)}</strong> dari{' '}
              <strong className="text-krem">{num(data.users.length)}</strong> akun termuat
            </p>
          )}
        </div>
      </div>

      {/* Feedback & Error Alerts */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#31633d] bg-[#15281a] px-4 py-2.5 text-[13px] text-[#c7f5c9]"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6dd47e]" />
            {feedback}
          </span>
          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => setFeedback('')}
            className="rounded p-1 text-[#c7f5c9]/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-[#4a2323] px-4 py-2.5 text-[14px] text-[#ffd9d2]">
          {error}
        </p>
      )}

      {/* Loading / Empty states */}
      {!data && !error && <p className="text-[14px] text-redup">Memuat daftar pengguna...</p>}

      {data && filteredUsers.length === 0 && (
        <div className="rounded-xl border border-garis/50 bg-panel p-8 text-center">
          <Users className="mx-auto h-7 w-7 text-redup" />
          <p className="mt-2 text-[14px] font-semibold text-krem">Tidak ada akun yang cocok</p>
          <p className="mt-1 text-[13px] text-redup">
            {search.trim() || filter !== 'all'
              ? 'Coba ubah kata kunci pencarian atau filter status.'
              : 'Belum ada pengguna yang mendaftar di WarungIndie.'}
          </p>
        </div>
      )}

      {/* Desktop Responsive Table */}
      {data && filteredUsers.length > 0 && (
        <div
          className={`transition-opacity ${loading ? 'opacity-70' : ''}`}
        >
          <div className="hidden overflow-x-auto rounded-xl border border-garis/50 bg-panel lg:block">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-garis/60 bg-kayu/60 text-[12px] text-redup">
                <tr>
                  <th className="px-4 py-3 font-semibold">Pengguna</th>
                  <th className="px-3 py-3 font-semibold">Daftar &amp; Login</th>
                  <th className="px-3 py-3 font-semibold">Cloud Save</th>
                  <th className="px-3 py-3 font-semibold">Sesi</th>
                  <th className="px-4 py-3 text-right font-semibold">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="align-top transition hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-garis/60 bg-kayu text-[18px]"
                        >
                          {u.avatarEmoji || '🕯️'}
                        </span>
                        <div className="min-w-0">
                          {editingId === u.id ? (
                            renderEditForm(u)
                          ) : (
                            <p className="font-bold text-krem break-all">{u.displayName}</p>
                          )}
                          <p className="text-[12px] text-lampu break-all">@{u.username}</p>
                          <p className="text-[12px] text-redup break-all">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap text-[12px] tabular-nums">
                      <p className="text-teks">
                        <span className="text-redup">Daftar: </span>
                        {formatDateTime(u.createdAt)}
                      </p>
                      <p className="mt-0.5 text-teks">
                        <span className="text-redup">Login: </span>
                        {formatDateTime(u.lastLoginAt)}
                      </p>
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap">
                      {u.cloudUpdatedAt ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#31633d] bg-[#15281a] px-2.5 py-1 text-[12px] font-semibold text-[#b8f0be] tabular-nums">
                          <Cloud className="h-3.5 w-3.5 shrink-0" />
                          {formatBytes(u.saveBytes)} · {formatShortDate(u.cloudUpdatedAt)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-panel2 px-2.5 py-1 text-[12px] text-redup">
                          Belum sinkron
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums ${
                          u.activeSessions > 0
                            ? 'bg-lampu/15 text-lampu'
                            : 'bg-panel2 text-redup'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            u.activeSessions > 0 ? 'bg-[#59bf40]' : 'bg-redup/50'
                          }`}
                        />
                        {num(u.activeSessions)} sesi
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end">{renderActions(u)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <ul className="space-y-3 lg:hidden">
            {filteredUsers.map((u) => (
              <li
                key={u.id}
                className="rounded-xl border border-garis/50 bg-panel p-4"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-garis/60 bg-kayu text-[20px]"
                  >
                    {u.avatarEmoji || '🕯️'}
                  </span>
                  <div className="min-w-0 flex-1">
                    {editingId === u.id ? (
                      renderEditForm(u)
                    ) : (
                      <p className="text-[15px] font-bold text-krem break-all">{u.displayName}</p>
                    )}
                    <p className="text-[13px] text-lampu break-all">@{u.username}</p>
                    <p className="text-[12px] text-redup break-all">{u.email}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {u.cloudUpdatedAt ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#31633d] bg-[#15281a] px-2.5 py-1 text-[12px] font-semibold text-[#b8f0be] tabular-nums">
                      <Cloud className="h-3.5 w-3.5" />
                      {formatBytes(u.saveBytes)} · {formatShortDate(u.cloudUpdatedAt)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-panel2 px-2.5 py-1 text-[12px] text-redup">
                      Belum sinkron
                    </span>
                  )}

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums ${
                      u.activeSessions > 0
                        ? 'bg-lampu/15 text-lampu'
                        : 'bg-panel2 text-redup'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        u.activeSessions > 0 ? 'bg-[#59bf40]' : 'bg-redup/50'
                      }`}
                    />
                    {num(u.activeSessions)} sesi aktif
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-kayu/60 px-3 py-2 text-[12px] tabular-nums">
                  <div>
                    <span className="block text-redup">Tanggal Daftar</span>
                    <span className="text-teks">{formatDateTime(u.createdAt)}</span>
                  </div>
                  <div>
                    <span className="block text-redup">Login Terakhir</span>
                    <span className="text-teks">{formatDateTime(u.lastLoginAt)}</span>
                  </div>
                </div>

                <div className="mt-3 border-t border-panel2 pt-3">
                  {renderActions(u)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPanel;
