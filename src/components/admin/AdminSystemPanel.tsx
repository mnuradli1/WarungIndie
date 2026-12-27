import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  FileCode2,
  Globe,
  Home,
  RefreshCw,
  Rss,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  NeedLogin,
  getAdminSystem,
  runAdminMaintenance,
  type AdminSystemResponse,
} from '../../lib/adminApi';

export interface AdminSystemPanelProps {
  onExpired: () => void;
}

interface EndpointCheckResult {
  url: string;
  label: string;
  status: number | null;
  ok: boolean;
  latencyMs: number;
  error?: string;
}

const PUBLIC_ENDPOINTS: Array<{ url: string; label: string }> = [
  { url: '/api/auth/me', label: 'Sesi Pengguna' },
  { url: '/api/stats', label: 'Statistik Ringkas' },
  { url: '/api/reactions', label: 'Reaksi Game' },
  { url: '/api/leaderboard?global=1', label: 'Papan Rekor Global' },
  { url: '/sitemap.xml', label: 'Peta Situs XML' },
  { url: '/rss.xml', label: 'Umpan RSS' },
];

const QUICK_LINKS = [
  { href: '/', label: 'Beranda WarungIndie', desc: 'Tampilan publik toko & katalog game', Icon: Home },
  { href: '/sitemap.xml', label: 'sitemap.xml', desc: 'Indeks halaman untuk mesin pencari', Icon: Globe },
  { href: '/rss.xml', label: 'rss.xml', desc: 'Feed rilis & pembaruan terbaru', Icon: Rss },
  { href: '/manifest.webmanifest', label: 'manifest.webmanifest', desc: 'Konfigurasi instalasi PWA', Icon: FileCode2 },
] as const;

const num = (n: number) => n.toLocaleString('id-ID');

const formatDateTime = (ts: number | null | undefined): string => {
  if (!ts) return 'Belum ada data';
  return new Date(ts).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const formatClock = (ts: number): string =>
  new Date(ts).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

export const AdminSystemPanel: React.FC<AdminSystemPanelProps> = ({ onExpired }) => {
  const [data, setData] = useState<AdminSystemResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkingEndpoints, setCheckingEndpoints] = useState(false);
  const [endpointResults, setEndpointResults] = useState<EndpointCheckResult[] | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);

  const [runningAction, setRunningAction] = useState<
    'prune_expired_sessions' | 'prune_old_heartbeats' | null
  >(null);
  const [maintenanceNote, setMaintenanceNote] = useState('');

  const latestRef = useRef(0);

  const load = useCallback(
    async (silent = false) => {
      const reqId = ++latestRef.current;
      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await getAdminSystem();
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
    load();
  }, [load]);

  const testPublicEndpoints = async () => {
    if (checkingEndpoints) return;
    setCheckingEndpoints(true);
    try {
      const results = await Promise.all(
        PUBLIC_ENDPOINTS.map(async ({ url, label }): Promise<EndpointCheckResult> => {
          const started = performance.now();
          try {
            const res = await fetch(url, { method: 'GET', cache: 'no-store' });
            await res.text().catch(() => '');
            const latencyMs = Math.max(1, Math.round(performance.now() - started));
            return {
              url,
              label,
              status: res.status,
              ok: res.ok,
              latencyMs,
            };
          } catch (err) {
            const latencyMs = Math.max(1, Math.round(performance.now() - started));
            return {
              url,
              label,
              status: null,
              ok: false,
              latencyMs,
              error: err instanceof Error ? err.message : 'Gagal terhubung',
            };
          }
        })
      );
      setEndpointResults(results);
      setCheckedAt(Date.now());
    } finally {
      setCheckingEndpoints(false);
    }
  };

  const handleMaintenance = async (
    action: 'prune_expired_sessions' | 'prune_old_heartbeats'
  ) => {
    if (runningAction) return;
    setRunningAction(action);
    setError('');
    setMaintenanceNote('');
    try {
      const res = await runAdminMaintenance(action);
      const taskLabel =
        action === 'prune_expired_sessions'
          ? 'sesi kedaluwarsa & log rate-limit'
          : 'heartbeat lama (>14 hari)';
      setMaintenanceNote(
        `Perawatan selesai: ${num(res.deleted)} baris ${taskLabel} berhasil dihapus.`
      );
      await load(true);
    } catch (err) {
      if (err instanceof NeedLogin) {
        onExpired();
        return;
      }
      setError((err as Error).message);
    } finally {
      setRunningAction(null);
    }
  };

  const totalRows = useMemo(
    () => (data?.tables ?? []).reduce((acc, t) => acc + t.rows, 0),
    [data]
  );

  const endpointSummary = useMemo(() => {
    if (!endpointResults || endpointResults.length === 0) return null;
    const healthy = endpointResults.filter((r) => r.ok).length;
    const avgMs = Math.round(
      endpointResults.reduce((acc, r) => acc + r.latencyMs, 0) / endpointResults.length
    );
    return { healthy, total: endpointResults.length, avgMs };
  }, [endpointResults]);

  return (
    <div className="space-y-4">
      {/* Header Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-garis/60 bg-panel px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {data ? (
            data.dbOk ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#31633d] bg-[#15281a] px-3 py-1 text-[13px] font-semibold text-[#c7f5c9]">
                <ShieldCheck className="h-4 w-4 text-[#6dd47e]" />
                Database D1 Terhubung
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cabe bg-[#4a2323] px-3 py-1 text-[13px] font-semibold text-[#ffd9d2]">
                <ShieldAlert className="h-4 w-4 text-[#ff8a75]" />
                Database D1 Bermasalah
              </span>
            )
          ) : (
            <span className="text-[13px] text-redup">Memeriksa kesehatan database D1...</span>
          )}

          {data && (
            <span className="text-[12px] text-redup">
              Terakhir diperiksa {formatClock(data.generatedAt)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => load()}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem transition hover:bg-garis disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-lampu ${loading ? 'animate-spin' : ''}`} />
          Muat ulang
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#4a2323] px-4 py-3 text-[14px] text-[#ffd9d2]">
          {error}
        </p>
      )}

      {!data && !error && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-panel p-4" />
          ))}
        </div>
      )}

      {data && (
        <div className={`space-y-4 transition-opacity ${loading ? 'opacity-70' : ''}`}>
          {/* Status Kesehatan D1 & Endpoint Live */}
          <div className="rounded-xl border border-garis/50 bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold text-krem">
                  Status Kesehatan D1 &amp; Endpoint Live
                </h2>
                <p className="mt-0.5 text-[13px] text-redup">
                  Ringkasan retensi log, antrean kebersihan sesi, serta pemeriksaan respons endpoint publik.
                </p>
              </div>
              <button
                type="button"
                onClick={testPublicEndpoints}
                disabled={checkingEndpoints}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-lampu px-3.5 text-[13px] font-bold text-[#1c1305] transition hover:bg-[#ffc766] disabled:opacity-60"
              >
                <Activity className={`h-4 w-4 ${checkingEndpoints ? 'animate-pulse' : ''}`} />
                {checkingEndpoints ? 'Menguji endpoint...' : 'Tes Endpoint Publik'}
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-5">
              {[
                {
                  label: 'Analitik Tertua',
                  value: formatDateTime(data.oldestEventTs),
                  compact: true,
                },
                {
                  label: 'Analitik Terbaru',
                  value: formatDateTime(data.newestEventTs),
                  compact: true,
                },
                {
                  label: 'Sesi Kedaluwarsa',
                  value: num(data.expiredSessions),
                  highlight: data.expiredSessions > 0,
                },
                {
                  label: 'Heartbeat Lama (>14h)',
                  value: num(data.oldHeartbeats),
                  highlight: data.oldHeartbeats > 0,
                },
                {
                  label: 'Rekaman Rate-Limit',
                  value: num(data.rateBuckets),
                  highlight: false,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-garis/40 bg-kayu/60 px-3 py-2.5"
                >
                  <dt className="text-[12px] text-redup">{item.label}</dt>
                  <dd
                    className={`mt-1 font-semibold tabular-nums ${
                      item.compact
                        ? 'text-[13px] leading-snug text-krem'
                        : item.highlight
                          ? 'text-[22px] leading-tight text-lampu'
                          : 'text-[22px] leading-tight text-krem'
                    }`}
                  >
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Endpoint Live Check Results */}
            {endpointResults && (
              <div className="mt-4 border-t border-panel2 pt-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="font-semibold text-krem">Hasil Tes Endpoint Publik</span>
                  {endpointSummary && (
                    <span className="inline-flex items-center gap-2 text-[12px] text-redup tabular-nums">
                      <span
                        className={
                          endpointSummary.healthy === endpointSummary.total
                            ? 'font-semibold text-[#6dd47e]'
                            : 'font-semibold text-lampu'
                        }
                      >
                        {endpointSummary.healthy}/{endpointSummary.total} sehat
                      </span>
                      <span>·</span>
                      <span>rata-rata {num(endpointSummary.avgMs)} ms</span>
                      {checkedAt && (
                        <>
                          <span>·</span>
                          <span>{formatClock(checkedAt)}</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {endpointResults.map((res) => (
                    <li
                      key={res.url}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 ${
                        res.ok
                          ? 'border-[#31633d]/80 bg-[#15281a]/70'
                          : 'border-cabe/70 bg-[#321916]/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[12px] font-semibold text-krem">
                          {res.url}
                        </p>
                        <p className="truncate text-[11px] text-redup">
                          {res.error ? res.error : res.label}
                        </p>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            res.ok
                              ? 'bg-[#254d2d] text-[#c7f5c9]'
                              : 'bg-cabe text-white'
                          }`}
                        >
                          {res.ok ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <AlertTriangle className="h-3 w-3" />
                          )}
                          {res.status !== null ? `HTTP ${res.status}` : 'Gagal'}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-redup">
                          {num(res.latencyMs)} ms
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Tabel Database D1 */}
          <div className="rounded-xl border border-garis/50 bg-panel p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-lampu" />
                <h2 className="text-[15px] font-semibold text-krem">Tabel Database D1</h2>
              </div>
              <span className="text-[12px] text-redup tabular-nums">
                {num(data.tables.length)} tabel · total{' '}
                <strong className="text-krem">{num(totalRows)}</strong> baris
              </span>
            </div>

            {data.tables.length === 0 ? (
              <p className="mt-3 text-[13px] text-redup">Belum ada tabel terdeteksi.</p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {data.tables.map((t) => (
                  <div
                    key={t.name}
                    className="flex items-center justify-between gap-3 rounded-lg border border-garis/40 bg-kayu/60 px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-krem">{t.label}</p>
                      <code className="mt-0.5 inline-block truncate rounded bg-panel2 px-1.5 py-0.5 font-mono text-[11px] text-redup">
                        {t.name}
                      </code>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <span className="text-[20px] font-semibold text-krem">{num(t.rows)}</span>
                      <span className="block text-[11px] text-redup">baris</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Perawatan Database (Maintenance) */}
          <div className="rounded-xl border border-garis/50 bg-panel p-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-lampu" />
              <h2 className="text-[15px] font-semibold text-krem">
                Perawatan Database (Maintenance)
              </h2>
            </div>
            <p className="mt-1 text-[13px] text-redup">
              Bersihkan data kedaluwarsa agar kuota baris D1 tetap hemat dan kueri selalu cepat.
            </p>

            {maintenanceNote && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-[#31633d] bg-[#15281a] px-3.5 py-2.5 text-[13px] text-[#c7f5c9]"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#6dd47e]" />
                  {maintenanceNote}
                </span>
                <button
                  type="button"
                  aria-label="Tutup hasil perawatan"
                  onClick={() => setMaintenanceNote('')}
                  className="rounded p-1 text-[#c7f5c9]/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-garis/40 bg-kayu/60 p-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-krem">
                      Sesi Kedaluwarsa &amp; Log Rate-Limit
                    </h3>
                    <span className="rounded-full bg-panel2 px-2 py-0.5 text-[12px] font-semibold text-lampu tabular-nums">
                      {num(data.expiredSessions + data.rateBuckets)} siap dibersihkan
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-redup tabular-nums">
                    Menghapus {num(data.expiredSessions)} sesi pengguna yang sudah lewat masa berlaku
                    dan log rate-limit lama ({num(data.rateBuckets)} rekaman aktif saat ini).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleMaintenance('prune_expired_sessions')}
                  disabled={runningAction !== null}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem transition hover:bg-garis disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 text-lampu ${
                      runningAction === 'prune_expired_sessions' ? 'animate-spin' : ''
                    }`}
                  />
                  {runningAction === 'prune_expired_sessions'
                    ? 'Membersihkan...'
                    : 'Bersihkan Sesi Kedaluwarsa & Rate Log'}
                </button>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-lg border border-garis/40 bg-kayu/60 p-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-krem">
                      Heartbeat Lama (&gt;14 Hari)
                    </h3>
                    <span className="rounded-full bg-panel2 px-2 py-0.5 text-[12px] font-semibold text-lampu tabular-nums">
                      {num(data.oldHeartbeats)} baris
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-redup">
                    Menghapus rekaman sinyal aktif (heartbeat) berumur lebih dari 14 hari tanpa
                    mengganggu statistik kunjungan atau waktu main.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleMaintenance('prune_old_heartbeats')}
                  disabled={runningAction !== null}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem transition hover:bg-garis disabled:opacity-50"
                >
                  <Clock
                    className={`h-4 w-4 text-lampu ${
                      runningAction === 'prune_old_heartbeats' ? 'animate-spin' : ''
                    }`}
                  />
                  {runningAction === 'prune_old_heartbeats'
                    ? 'Merapikan...'
                    : 'Rapikan Heartbeat Lama (>14 hari)'}
                </button>
              </div>
            </div>
          </div>

          {/* Tautan Cepat Pengelola */}
          <div className="rounded-xl border border-garis/50 bg-panel p-4">
            <h2 className="text-[15px] font-semibold text-krem">Tautan Cepat Pengelola</h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_LINKS.map(({ href, label, desc, Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start justify-between gap-2 rounded-lg border border-garis/40 bg-kayu/60 p-3 transition hover:border-lampu/70 hover:bg-panel2/60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-krem group-hover:text-lampu">
                      <Icon className="h-4 w-4 shrink-0 text-lampu" />
                      <span className="truncate">{label}</span>
                    </div>
                    <p className="mt-1 text-[12px] leading-snug text-redup">{desc}</p>
                  </div>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-redup group-hover:text-lampu" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSystemPanel;
