import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bug,
  CheckCircle2,
  Cloud,
  Flame,
  Gamepad2,
  Inbox,
  MessageSquare,
  Play,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react';
import {
  NeedLogin,
  getOverview,
  type AdminOverviewResponse,
} from '../../lib/adminApi';
import { GAMES, PLAYABLE_GAMES } from '../../data/games';
import { thumb } from '../../lib/thumb';

export interface AdminOverviewPanelProps {
  onExpired: () => void;
  onNavigateTab: (tab: string) => void;
  onOverviewLoaded?: (data: AdminOverviewResponse) => void;
}

const num = (n: number) => n.toLocaleString('id-ID');

const duration = (sec: number): string => {
  if (sec <= 0) return '0 dtk';
  if (sec < 60) return `${Math.round(sec)} dtk`;
  if (sec < 3600) return `${Math.round(sec / 60)} mnt`;
  return `${(sec / 3600).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jam`;
};

const shortDay = (day: string): string => {
  const ts = Date.parse(`${day}T00:00:00Z`);
  if (Number.isNaN(ts)) return day;
  return new Date(ts).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
};

const formatClock = (ts: number): string => {
  if (!ts) return '-';
  return new Date(ts).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

function fillSignupDays(
  today: string,
  daily: Array<{ day: string; count: number }>
): Array<{ day: string; count: number }> {
  const byDay = new Map(daily.map((d) => [d.day, d.count]));
  const parsedEnd = Date.parse(`${today}T00:00:00Z`);
  const end = Number.isNaN(parsedEnd) ? Date.now() : parsedEnd;
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(end - (6 - i) * 86400_000).toISOString().slice(0, 10);
    return { day, count: byDay.get(day) ?? 0 };
  });
}

function niceMax(v: number): number {
  for (let p = 1; ; p *= 10) {
    for (const m of [2, 4, 5, 10]) {
      if (m * p >= v) return m * p;
    }
  }
}

const RANK_COLORS = [
  'bg-lampu text-[#1c1305]',
  'bg-[#cfd5db] text-[#14191e]',
  'bg-[#cd8853] text-[#1c1108]',
];

export const AdminOverviewPanel: React.FC<AdminOverviewPanelProps> = ({
  onExpired,
  onNavigateTab,
  onOverviewLoaded,
}) => {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeDayIdx, setActiveDayIdx] = useState<number | null>(null);

  const latestRef = useRef(0);
  const onLoadedRef = useRef(onOverviewLoaded);
  onLoadedRef.current = onOverviewLoaded;

  const load = useCallback(async () => {
    const reqId = ++latestRef.current;
    setLoading(true);
    setError('');
    try {
      const res = await getOverview();
      if (reqId !== latestRef.current) return;
      setData(res);
      onLoadedRef.current?.(res);
    } catch (err) {
      if (reqId !== latestRef.current) return;
      if (err instanceof NeedLogin) {
        onExpired();
        return;
      }
      setError((err as Error).message);
    } finally {
      if (reqId === latestRef.current) {
        setLoading(false);
      }
    }
  }, [onExpired]);

  useEffect(() => {
    load();
  }, [load]);

  const gameById = useMemo(
    () => new Map(GAMES.map((g) => [g.id, g])),
    []
  );

  const signupDays = useMemo(() => {
    if (!data) return [];
    return fillSignupDays(data.today, data.users.dailySignups);
  }, [data]);

  const signupTop = useMemo(
    () => niceMax(Math.max(2, ...signupDays.map((d) => d.count))),
    [signupDays]
  );

  const activeDay = activeDayIdx !== null ? signupDays[activeDayIdx] ?? null : null;

  const hasPendingQueue =
    (data?.queues.pendingSubmissions ?? 0) > 0 || (data?.queues.openBugReports ?? 0) > 0;
  const hasUrgentBug = (data?.queues.openBugReports ?? 0) > 0;

  return (
    <div className="space-y-4">
      {/* Live Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-garis/60 bg-panel px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px]">
          <span className="inline-flex items-center gap-2 font-semibold text-krem">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#59bf40] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#59bf40]" />
            </span>
            <span className="tabular-nums">
              {data ? `${num(data.analytics.onlineNow)} orang sedang aktif` : 'Memeriksa aktivitas...'}
            </span>
            <span className="font-normal text-redup">(5 menit terakhir)</span>
          </span>

          <span className="hidden h-4 w-px bg-garis sm:inline-block" aria-hidden="true" />

          <span className="inline-flex items-center gap-1.5 text-[13px] text-teks">
            <Gamepad2 className="h-4 w-4 text-lampu" />
            <strong className="font-semibold text-krem tabular-nums">{num(PLAYABLE_GAMES.length)}</strong>
            game live
          </span>

          {data && (
            <span className="text-[12px] text-redup">
              Diperbarui {formatClock(data.generatedAt)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={load}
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
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-panel p-4" />
          ))}
        </div>
      )}

      {data && (
        <div className={`space-y-4 transition-opacity ${loading ? 'opacity-70' : ''}`}>
          {/* Antrean Moderasi Banner */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3.5 ${
              hasUrgentBug
                ? 'border-cabe/70 bg-[#321916]'
                : hasPendingQueue
                  ? 'border-lampu/60 bg-[#2d2312]'
                  : 'border-[#31633d] bg-[#15281a]'
            }`}
          >
            <div className="flex items-start gap-2.5 sm:items-center">
              {hasPendingQueue ? (
                <AlertTriangle
                  className={`mt-0.5 h-5 w-5 shrink-0 sm:mt-0 ${
                    hasUrgentBug ? 'text-[#ff8a75]' : 'text-lampu'
                  }`}
                />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#6dd47e] sm:mt-0" />
              )}
              <div>
                <p className="text-[14px] font-semibold text-krem">
                  {hasPendingQueue ? 'Antrean moderasi perlu ditinjau' : 'Semua antrean bersih'}
                </p>
                <p className="text-[13px] text-teks">
                  {hasPendingQueue ? (
                    <>
                      <span className="tabular-nums font-semibold text-krem">
                        {num(data.queues.pendingSubmissions)}
                      </span>{' '}
                      kiriman game baru ·{' '}
                      <span className="tabular-nums font-semibold text-krem">
                        {num(data.queues.openBugReports)}
                      </span>{' '}
                      laporan bug terbuka
                    </>
                  ) : (
                    'Tidak ada kiriman game menunggu atau laporan bug yang masih terbuka.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('kiriman')}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition ${
                  data.queues.pendingSubmissions > 0
                    ? 'bg-lampu text-[#1c1305] hover:bg-[#ffc766]'
                    : 'bg-panel2 text-krem hover:bg-garis'
                }`}
              >
                <Inbox className="h-3.5 w-3.5" />
                Kiriman
                <span className="rounded-full bg-black/20 px-1.5 py-0.5 text-[12px] tabular-nums">
                  {num(data.queues.pendingSubmissions)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('laporan')}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition ${
                  data.queues.openBugReports > 0
                    ? 'bg-cabe text-white hover:bg-[#dd553e]'
                    : 'bg-panel2 text-krem hover:bg-garis'
                }`}
              >
                <Bug className="h-3.5 w-3.5" />
                Laporan bug
                <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[12px] tabular-nums">
                  {num(data.queues.openBugReports)}
                </span>
              </button>
            </div>
          </div>

          {/* 6 Hero KPI Cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[
              {
                tab: 'pengguna',
                label: 'Total Pengguna Terdaftar',
                value: num(data.users.total),
                note: `+${num(data.users.newToday)} hari ini · +${num(data.users.new7d)} minggu ini`,
                Icon: Users,
                accent: 'text-lampu',
              },
              {
                tab: 'statistik',
                label: 'Pengunjung & Kunjungan Hari Ini',
                value: num(data.analytics.todayVisitors),
                unit: 'pengunjung',
                note: `${num(data.analytics.todayViews)} kunjungan hari ini · ${num(data.analytics.totalVisitorsAllTime)} total`,
                Icon: Flame,
                accent: 'text-[#62b0ed]',
              },
              {
                tab: 'statistik',
                label: 'Kali Main',
                value: num(data.analytics.todayPlays),
                unit: 'hari ini',
                note: `Total ${num(data.analytics.totalPlaysAllTime)} semua waktu · ${duration(data.analytics.totalPlaytimeSeconds)}`,
                Icon: Play,
                accent: 'text-[#8ce878]',
              },
              {
                tab: 'pengguna',
                label: 'Cloud Save & Sesi Aktif',
                value: num(data.users.withCloudSave),
                unit: 'cloud save',
                note: `${num(data.users.activeSessions)} sesi aktif saat ini`,
                Icon: Cloud,
                accent: 'text-[#7cd4e8]',
              },
              {
                tab: 'katalog',
                label: 'Interaksi Komunitas',
                value: num(data.community.totalComments),
                unit: 'komentar',
                note: `${num(data.community.totalLikes)} suka · ${num(data.community.totalScares)} seram${
                  data.community.hiddenComments > 0
                    ? ` · ${num(data.community.hiddenComments)} disembunyikan`
                    : ''
                }`,
                Icon: MessageSquare,
                accent: 'text-[#f09b7c]',
              },
              {
                tab: 'rekor',
                label: 'Papan Rekor',
                value: num(data.community.totalScores),
                unit: 'skor tercatat',
                note: `Dari ${num(data.community.uniqueScorers)} pemain unik`,
                Icon: Trophy,
                accent: 'text-lampu',
              },
            ].map(({ tab, label, value, unit, note, Icon, accent }) => (
              <button
                key={label}
                type="button"
                onClick={() => onNavigateTab(tab)}
                className="group flex flex-col justify-between rounded-xl border border-garis/50 bg-panel p-4 text-left transition hover:border-lampu/70 hover:bg-panel2/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] leading-snug text-redup">{label}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    <Icon className={`h-4 w-4 ${accent}`} />
                    <ArrowUpRight className="h-3.5 w-3.5 text-redup opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lampu group-hover:opacity-100" />
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-[26px] leading-tight font-semibold text-krem tabular-nums">
                    {value}
                  </span>
                  {unit && <span className="text-[13px] text-redup">{unit}</span>}
                </div>
                <p className="mt-1.5 text-[12px] leading-snug text-redup tabular-nums">{note}</p>
              </button>
            ))}
          </div>

          {/* 2-Column Row: Signup Chart + Top Games & Top Players */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Left: 7-day Signup Chart */}
            <div className="flex flex-col rounded-xl border border-garis/50 bg-panel p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-krem">
                    Pendaftaran Akun 7 Hari Terakhir
                  </h2>
                  <p className="mt-0.5 text-[13px] text-redup">
                    {activeDay ? (
                      <>
                        <span className="font-semibold text-lampu">{shortDay(activeDay.day)}</span>:{' '}
                        <strong className="text-krem tabular-nums">{num(activeDay.count)}</strong>{' '}
                        akun baru
                      </>
                    ) : (
                      <>
                        Total{' '}
                        <strong className="text-krem tabular-nums">{num(data.users.new7d)}</strong>{' '}
                        pendaftaran baru dalam 7 hari terakhir
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('pengguna')}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-lampu hover:underline"
                >
                  Kelola akun
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-5 flex flex-1 gap-2.5">
                <div className="flex h-44 w-8 shrink-0 flex-col justify-between pt-5 text-right text-[12px] leading-none text-redup tabular-nums">
                  <span>{num(signupTop)}</span>
                  <span>{num(Math.round(signupTop / 2))}</span>
                  <span>0</span>
                </div>

                <div
                  className="min-w-0 flex-1"
                  onMouseLeave={() => setActiveDayIdx(null)}
                >
                  <div className="relative flex h-44 items-end gap-1.5 border-b border-garis px-1 pt-5">
                    <div className="pointer-events-none absolute inset-x-0 top-5 border-t border-panel2" />
                    <div className="pointer-events-none absolute inset-x-0 top-[calc(50%+10px)] border-t border-panel2" />

                    {signupDays.map((d, idx) => {
                      const pct = Math.min(100, (d.count / signupTop) * 100);
                      const isHovered = activeDayIdx === idx;
                      return (
                        <button
                          key={d.day}
                          type="button"
                          aria-label={`${shortDay(d.day)}: ${d.count} akun baru`}
                          onMouseEnter={() => setActiveDayIdx(idx)}
                          onFocus={() => setActiveDayIdx(idx)}
                          onBlur={() => setActiveDayIdx(null)}
                          onClick={() => setActiveDayIdx(idx)}
                          className={`group relative flex h-full min-w-0 flex-1 items-end justify-center rounded-t-md px-0.5 transition ${
                            isHovered ? 'bg-white/6' : ''
                          }`}
                        >
                          <span
                            className={`relative flex w-full max-w-9 justify-center rounded-t-[5px] transition-all ${
                              isHovered ? 'bg-[#ffc766]' : 'bg-lampu'
                            }`}
                            style={{
                              height: `${pct}%`,
                              minHeight: d.count > 0 ? 4 : 0,
                            }}
                          >
                            <span
                              className={`pointer-events-none absolute -top-4.5 text-[11px] font-semibold tabular-nums transition ${
                                d.count > 0 || isHovered ? 'text-krem' : 'text-redup/60'
                              }`}
                            >
                              {num(d.count)}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex gap-1.5 px-1 text-[12px] text-redup">
                    {signupDays.map((d, idx) => (
                      <span
                        key={d.day}
                        className={`min-w-0 flex-1 truncate text-center ${
                          activeDayIdx === idx ? 'font-semibold text-krem' : ''
                        }`}
                      >
                        {shortDay(d.day)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-panel2 pt-3 text-[12px] text-redup">
                <span>
                  Hari ini ({shortDay(data.today)}):{' '}
                  <strong className="text-krem tabular-nums">+{num(data.users.newToday)}</strong>{' '}
                  akun
                </span>
                <span>
                  Sinkron cloud:{' '}
                  <strong className="text-krem tabular-nums">
                    {data.users.total > 0
                      ? `${Math.round((data.users.withCloudSave / data.users.total) * 100)}%`
                      : '0%'}
                  </strong>
                </span>
              </div>
            </div>

            {/* Right: Top 5 Games (7d) & Top 5 Night Watchers (Global) */}
            <div className="space-y-4">
              {/* Top 5 Game (7 Hari) */}
              <div className="rounded-xl border border-garis/50 bg-panel p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-krem">Top 5 Game (7 Hari)</h2>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('statistik')}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-lampu hover:underline"
                  >
                    Statistik
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {data.topGames7d.length === 0 ? (
                  <p className="mt-3 text-[13px] text-redup">
                    Belum ada data permainan dalam 7 hari terakhir.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-white/6">
                    {data.topGames7d.slice(0, 5).map((item, idx) => {
                      const g = gameById.get(item.gameId);
                      return (
                        <li
                          key={item.gameId}
                          className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[12px] font-bold tabular-nums ${
                              RANK_COLORS[idx] ?? 'bg-panel2 text-redup'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          {g ? (
                            <img
                              src={thumb(g.coverImage)}
                              alt=""
                              loading="lazy"
                              className="h-9 w-16 shrink-0 rounded-md border border-garis/50 object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-16 shrink-0 items-center justify-center rounded-md border border-garis/50 bg-kayu text-redup">
                              <Gamepad2 className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold text-krem">
                              {g?.title ?? item.gameId}
                            </p>
                            <p className="text-[12px] text-redup tabular-nums">
                              {num(item.views)} dilihat · {duration(item.playtimeSeconds)}
                            </p>
                          </div>
                          <div className="shrink-0 text-right tabular-nums">
                            <span className="text-[14px] font-semibold text-lampu">
                              {num(item.plays)}
                            </span>
                            <span className="block text-[11px] text-redup">main</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Top 5 Penjaga Malam (Global) */}
              <div className="rounded-xl border border-garis/50 bg-panel p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-krem">
                    Top 5 Penjaga Malam (Global)
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('rekor')}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-lampu hover:underline"
                  >
                    Papan rekor
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {data.topPlayers.length === 0 ? (
                  <p className="mt-3 text-[13px] text-redup">
                    Belum ada pemain tercatat di papan rekor global.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-white/6">
                    {data.topPlayers.slice(0, 5).map((player, idx) => (
                      <li
                        key={`${player.playerName}-${idx}`}
                        className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[12px] font-bold tabular-nums ${
                            RANK_COLORS[idx] ?? 'bg-panel2 text-redup'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold text-krem">
                            {player.playerName}
                          </p>
                          <p className="text-[12px] text-redup tabular-nums">
                            {num(player.gamesCount)} game · {num(player.totalAchievements)} pencapaian
                          </p>
                        </div>
                        <div className="shrink-0 text-right tabular-nums">
                          <span className="text-[13px] font-semibold text-krem">
                            {duration(player.totalPlaytimeSeconds)}
                          </span>
                          <span className="block text-[11px] text-redup">waktu main</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOverviewPanel;
