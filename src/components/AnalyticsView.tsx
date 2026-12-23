import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Gamepad2,
  Globe,
  Inbox,
  Monitor,
  RefreshCw,
  ShoppingCart,
  Smartphone,
  Users,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  fetchAnalyticsSummary,
  type AnalyticsSummaryResponse,
} from '../lib/analytics';
import {
  fetchPartnerSubmissions,
  updateSubmissionStatus,
  type PartnerSubmission,
} from '../lib/communityApi';

export const AnalyticsView: React.FC = () => {
  const { games, openGameDetail, showToast } = useStore();
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('7d');
  const [data, setData] = useState<AnalyticsSummaryResponse | null>(null);
  const [submissions, setSubmissions] = useState<PartnerSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [res, subRes] = await Promise.all([
      fetchAnalyticsSummary(range),
      fetchPartnerSubmissions(),
    ]);
    setData(res);
    setSubmissions(subRes.submissions);
    setLoading(false);
  }, [range]);

  const handleStatusChange = async (id: number, status: 'pending' | 'reviewed' | 'approved') => {
    const ok = await updateSubmissionStatus(id, status);
    if (ok) {
      setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
      showToast(`Status pengajuan #${id} diubah ke ${status.toUpperCase()}`);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, [load]);

  const formatDuration = (sec: number) => {
    if (sec < 60) return `${sec} dtk`;
    const mins = Math.floor(sec / 60);
    if (mins < 60) return `${mins} mnt`;
    return `${(mins / 60).toFixed(1)} jam`;
  };

  const formatTimeWib = (ts: number) => {
    try {
      return new Date(ts).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return '--:--';
    }
  };

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Game ID', 'Judul', 'Views', 'Main Web', 'Klik Situs Dev', 'Durasi (Detik)', 'Klaim/Beli'],
      ...data.topGames.map((row) => {
        const g = games.find((x) => x.id === row.gameId);
        return [
          row.gameId,
          g?.title ?? row.gameId,
          String(row.views),
          String(row.webPlays),
          String(row.externalClicks),
          String(row.playtimeSeconds),
          String(row.checkouts),
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `warungindie-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const eventLabel = (t: string) => {
    switch (t) {
      case 'pageview':
        return { text: 'KUNJUNGAN', cls: 'bg-[#2a475e] text-[#66c0f4]' };
      case 'view_game':
        return { text: 'LIHAT GAME', cls: 'bg-[#24384a] text-[#c7d5e0]' };
      case 'play_web':
        return { text: 'MAIN DI WEB', cls: 'bg-[#f5a623]/20 text-[#f5a623]' };
      case 'click_external':
        return { text: 'KLIK SITUS DEV', cls: 'bg-[#1c5980] text-[#66c0f4]' };
      case 'playtime':
        return { text: 'DURASI MAIN', cls: 'bg-[#1c3d2e] text-[#7ee868]' };
      case 'add_cart':
        return { text: 'KERANJANG', cls: 'bg-[#344654] text-[#acdbf5]' };
      case 'checkout':
        return { text: 'KLAIM / BELI', cls: 'bg-[#4c6b22] text-[#beee11]' };
      default:
        return { text: t.toUpperCase(), cls: 'bg-black/40 text-[#8f98a0]' };
    }
  };

  const totalDevices = (data?.devices ?? []).reduce((s, d) => s + d.count, 0) || 1;
  const maxDailyViews = Math.max(1, ...(data?.daily ?? []).map((d) => Math.max(d.views, d.plays)));

  return (
    <section className="space-y-5">
      {/* Steamworks-style Top Analytics Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#66c0f4] bg-[#16202d] px-4 py-3.5 shadow">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#66c0f4]" />
            <span className="font-mono-tech text-[11px] font-bold tracking-wider text-[#66c0f4] uppercase">
              WARUNGINDIE WORKS • ANALITIK PENGUNJUNG
            </span>
            {data && (
              <span
                className={`rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase ${
                  data.source === 'cloudflare-d1'
                    ? 'bg-[#4c6b22] text-[#beee11]'
                    : 'bg-[#2a475e] text-[#66c0f4]'
                }`}
              >
                {data.source === 'cloudflare-d1' ? '● CLOUDFLARE D1 LIVE' : 'LOCAL PREVIEW'}
              </span>
            )}
          </div>
          <h1 className="mt-1 text-[22px] font-semibold text-white">
            Dashboard Trafik, Pengunjung &amp; Performa Game
          </h1>
          <p className="text-[12px] text-[#8f98a0]">
            Data pengunjung nyata dari Cloudflare Edge (`request.cf`) &amp; D1 Database untuk
            warungindie.com.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-[#0f1922] p-0.5 text-[12px]">
            {(['7d', '30d', 'all'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 font-semibold transition ${
                  range === r ? 'bg-[#2a475e] text-white' : 'text-[#8f98a0] hover:text-white'
                }`}
              >
                {r === '7d' ? '7 Hari' : r === '30d' ? '30 Hari' : 'Semua'}
              </button>
            ))}
          </div>

          <button
            onClick={load}
            className="steam-btn-blue inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[12px] font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={exportCsv}
            className="steam-btn-green inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-[12px] font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* === 6 LIVE KPI CARDS === */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <div className="bg-[#16202d] p-3.5 shadow">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
            <span>Sedang Online</span>
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#59bf40]" />
          </div>
          <div className="mt-2 font-mono-tech text-[26px] font-bold text-[#59bf40]">
            {data?.summary.onlineNow ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#8f98a0]">Aktif 5 menit terakhir</div>
        </div>

        <div className="bg-[#16202d] p-3.5 shadow">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
            <span>Pengunjung Unik</span>
            <Users className="h-3.5 w-3.5 text-[#66c0f4]" />
          </div>
          <div className="mt-2 font-mono-tech text-[26px] font-bold text-white">
            {data?.summary.uniqueVisitors ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#66c0f4]">
            Hari ini: {data?.summary.todayVisitors ?? 0}
          </div>
        </div>

        <div className="bg-[#16202d] p-3.5 shadow">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
            <span>Total Kunjungan</span>
            <Eye className="h-3.5 w-3.5 text-[#66c0f4]" />
          </div>
          <div className="mt-2 font-mono-tech text-[26px] font-bold text-white">
            {data?.summary.totalPageviews ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#8f98a0]">
            Hari ini: {data?.summary.todayViews ?? 0}
          </div>
        </div>

        <div className="bg-[#16202d] p-3.5 shadow">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
            <span>Main di Tempat</span>
            <Zap className="h-3.5 w-3.5 text-[#f5a623]" />
          </div>
          <div className="mt-2 font-mono-tech text-[26px] font-bold text-[#f5a623]">
            {data?.summary.totalWebPlays ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#8f98a0]">
            Hari ini: {data?.summary.todayPlays ?? 0} sesi
          </div>
        </div>

        <div className="bg-[#16202d] p-3.5 shadow">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
            <span>Klik Situs Dev</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#66c0f4]" />
          </div>
          <div className="mt-2 font-mono-tech text-[26px] font-bold text-[#66c0f4]">
            {data?.summary.totalExternalClicks ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-[#8f98a0]">Redirect partner</div>
        </div>

        <div className="bg-[#16202d] p-3.5 shadow">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
            <span>Durasi / Klaim</span>
            <Clock className="h-3.5 w-3.5 text-[#beee11]" />
          </div>
          <div className="mt-2 font-mono-tech text-[22px] font-bold text-[#beee11]">
            {formatDuration(data?.summary.totalPlaytimeSeconds ?? 0)}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#8f98a0]">
            <ShoppingCart className="h-3 w-3" />
            {data?.summary.totalCheckouts ?? 0} klaim/beli
          </div>
        </div>
      </div>

      {/* === DAILY TRAFFIC CHART + AUDIENCE BREAKDOWN === */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Daily Chart (7 cols) */}
        <div className="bg-[#16202d] p-4 shadow lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h2 className="text-[13px] font-semibold tracking-wider text-white uppercase">
              TREN HARIAN (KUNJUNGAN VS SESI MAIN)
            </h2>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#66c0f4]">
                <span className="h-2.5 w-2.5 bg-[#66c0f4]" /> Kunjungan
              </span>
              <span className="inline-flex items-center gap-1 text-[#f5a623]">
                <span className="h-2.5 w-2.5 bg-[#f5a623]" /> Sesi Main
              </span>
            </div>
          </div>

          {!data || data.daily.length === 0 ? (
            <div className="py-12 text-center text-[12px] text-[#8f98a0]">
              Belum ada data harian di rentang ini. Jelajahi toko atau mainkan game untuk melihat
              grafik live!
            </div>
          ) : (
            <div className="mt-4 flex h-48 items-end gap-2 overflow-x-auto pb-1">
              {data.daily.map((d) => {
                const viewH = Math.max(6, Math.round((d.views / maxDailyViews) * 145));
                const playH = Math.max(4, Math.round((d.plays / maxDailyViews) * 145));
                return (
                  <div
                    key={d.day}
                    className="flex min-w-[54px] flex-1 flex-col items-center justify-end gap-1"
                  >
                    <div className="flex items-end gap-1">
                      <div
                        title={`${d.day}: ${d.views} kunjungan (${d.visitors} unik)`}
                        style={{ height: `${viewH}px` }}
                        className="w-4 bg-[#66c0f4] transition-all"
                      />
                      <div
                        title={`${d.day}: ${d.plays} sesi main`}
                        style={{ height: `${playH}px` }}
                        className="w-4 bg-[#f5a623] transition-all"
                      />
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#8f98a0]">
                      {d.day.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Audience Panels: Devices + Locations + Referrers (5 cols) */}
        <div className="space-y-4 lg:col-span-5">
          {/* Device Split */}
          <div className="bg-[#16202d] p-4 shadow">
            <h2 className="border-b border-white/10 pb-1.5 text-[12px] font-semibold tracking-wider text-white uppercase">
              PERANGKAT PENGUNJUNG
            </h2>
            <div className="mt-3 space-y-2.5">
              {['desktop', 'mobile'].map((dev) => {
                const found = data?.devices.find((d) => d.device === dev);
                const count = found?.count ?? 0;
                const pct = Math.round((count / totalDevices) * 100);
                return (
                  <div key={dev}>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="inline-flex items-center gap-1.5 text-[#c7d5e0]">
                        {dev === 'desktop' ? (
                          <Monitor className="h-3.5 w-3.5 text-[#66c0f4]" />
                        ) : (
                          <Smartphone className="h-3.5 w-3.5 text-[#7ee868]" />
                        )}
                        {dev === 'desktop' ? 'Desktop PC / Laptop' : 'Mobile / Smartphone'}
                      </span>
                      <span className="font-mono-tech text-[11px] text-[#8f98a0]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full bg-[#0f1922]">
                      <div
                        className={`h-full ${dev === 'desktop' ? 'bg-[#66c0f4]' : 'bg-[#7ee868]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Geo + Referrer Split */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="bg-[#16202d] p-3.5 shadow">
              <h3 className="flex items-center gap-1.5 border-b border-white/10 pb-1.5 text-[11px] font-semibold tracking-wider text-white uppercase">
                <Globe className="h-3.5 w-3.5 text-[#66c0f4]" />
                LOKASI (CF EDGE)
              </h3>
              <ul className="mt-2 space-y-1.5 text-[12px]">
                {(data?.locations ?? []).slice(0, 5).map((loc, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="truncate text-[#c7d5e0]">
                      {loc.country}
                      {loc.city ? ` · ${loc.city}` : ''}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#66c0f4]">{loc.count}</span>
                  </li>
                ))}
                {(!data || data.locations.length === 0) && (
                  <li className="text-[11px] text-[#8f98a0]">Belum ada data</li>
                )}
              </ul>
            </div>

            <div className="bg-[#16202d] p-3.5 shadow">
              <h3 className="border-b border-white/10 pb-1.5 text-[11px] font-semibold tracking-wider text-white uppercase">
                SUMBER TRAFIK
              </h3>
              <ul className="mt-2 space-y-1.5 text-[12px]">
                {(data?.referrers ?? []).slice(0, 5).map((ref, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="truncate text-[#c7d5e0]">{ref.referrer}</span>
                    <span className="font-mono-tech text-[11px] text-[#f5a623]">{ref.count}</span>
                  </li>
                ))}
                {(!data || data.referrers.length === 0) && (
                  <li className="text-[11px] text-[#8f98a0]">Belum ada data</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* === PER-GAME PERFORMANCE TABLE + LIVE EVENT STREAM === */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Top Games Table (7 cols) */}
        <div className="bg-[#16202d] p-4 shadow lg:col-span-7">
          <h2 className="flex items-center gap-2 border-b border-white/10 pb-2 text-[13px] font-semibold tracking-wider text-white uppercase">
            <Gamepad2 className="h-4 w-4 text-[#f5a623]" />
            PERFORMA PER GAME
          </h2>

          {!data || data.topGames.length === 0 ? (
            <div className="py-10 text-center text-[12px] text-[#8f98a0]">
              Belum ada aktivitas game tercatat. Klik salah satu game untuk mulai mencatat analitik!
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase text-[#8f98a0]">
                    <th className="py-2 pr-2">Game</th>
                    <th className="px-2 py-2 text-right">Dilihat</th>
                    <th className="px-2 py-2 text-right">Main Web</th>
                    <th className="px-2 py-2 text-right">Klik Dev</th>
                    <th className="py-2 pl-2 text-right">Durasi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topGames.map((row) => {
                    const g = games.find((x) => x.id === row.gameId);
                    return (
                      <tr
                        key={row.gameId}
                        onClick={() => g && openGameDetail(g.slug)}
                        className="cursor-pointer border-b border-white/5 transition hover:bg-[#1f2e3f]"
                      >
                        <td className="py-2 pr-2">
                          <div className="flex items-center gap-2">
                            {g && (
                              <img
                                src={g.coverImage}
                                alt=""
                                className="h-7 w-12 shrink-0 object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-white">
                                {g?.title ?? row.gameId}
                              </div>
                              <div className="font-mono-tech text-[10px] text-[#8f98a0]">
                                {g?.deviceOptimization === 'desktop' ? '🖥️ Desktop' : '📱 Mobile'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-2 text-right font-mono-tech text-[#c7d5e0]">
                          {row.views}
                        </td>
                        <td className="px-2 py-2 text-right font-mono-tech font-bold text-[#f5a623]">
                          {row.webPlays}
                        </td>
                        <td className="px-2 py-2 text-right font-mono-tech text-[#66c0f4]">
                          {row.externalClicks}
                        </td>
                        <td className="py-2 pl-2 text-right font-mono-tech text-[#beee11]">
                          {formatDuration(row.playtimeSeconds)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Live Event Feed (5 cols) */}
        <div className="bg-[#16202d] p-4 shadow lg:col-span-5">
          <h2 className="flex items-center gap-2 border-b border-white/10 pb-2 text-[13px] font-semibold tracking-wider text-white uppercase">
            <Activity className="h-4 w-4 text-[#59bf40]" />
            AKTIVITAS PENGUNJUNG TERBARU
          </h2>

          <div className="mt-2.5 max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
            {(data?.recentEvents ?? []).map((ev) => {
              const badge = eventLabel(ev.eventType);
              const g = ev.gameId ? games.find((x) => x.id === ev.gameId) : null;
              return (
                <div
                  key={`${ev.id}-${ev.ts}`}
                  className="flex items-center justify-between gap-2 bg-[#0f1922] px-2.5 py-2 text-[11px]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold ${badge.cls}`}
                      >
                        {badge.text}
                      </span>
                      <span className="truncate font-medium text-[#c7d5e0]">
                        {g ? g.title : ev.page || '#store'}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#8f98a0]">
                      {ev.device === 'mobile' ? '📱 Mobile' : '🖥️ Desktop'} · {ev.country}
                      {ev.city ? ` (${ev.city})` : ''} · {ev.referrer}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[10px] text-[#677989]">
                    {formatTimeWib(ev.ts)}
                  </span>
                </div>
              );
            })}
            {(!data || data.recentEvents.length === 0) && (
              <div className="py-8 text-center text-[12px] text-[#8f98a0]">
                Menunggu event pertama...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* === PARTNER DEVELOPER SUBMISSIONS INBOX (CLOUDFLARE D1) === */}
      <div className="bg-[#16202d] p-4 shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold tracking-wider text-white uppercase">
            <Inbox className="h-4 w-4 text-[#66c0f4]" />
            INBOX PENGAJUAN GAME PARTNER ({submissions.length})
          </h2>
          <span className="text-[11px] text-[#8f98a0]">
            Kiriman dari tombol &ldquo;Upload Game Indie&rdquo; tersimpan langsung di Cloudflare D1
          </span>
        </div>

        {submissions.length === 0 ? (
          <div className="py-8 text-center text-[12px] text-[#8f98a0]">
            Belum ada pengajuan game dari developer partner. Coba kirim lewat tombol{' '}
            <strong className="text-white">Upload Game Indie</strong> di kanan atas!
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {submissions.map((sub) => (
              <div key={sub.id} className="border border-white/5 bg-[#0f1922] p-3 text-[12px]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-white">
                      #{sub.id} — {sub.title}
                    </div>
                    <div className="text-[11px] text-[#66c0f4]">
                      {sub.studio}
                      {sub.contactEmail ? ` · ${sub.contactEmail}` : ''}
                    </div>
                  </div>
                  <select
                    value={sub.status}
                    onChange={(e) =>
                      handleStatusChange(
                        sub.id,
                        e.target.value as 'pending' | 'reviewed' | 'approved'
                      )
                    }
                    className="rounded-[2px] border border-[#2a475e] bg-[#16202d] px-2 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#beee11] focus:outline-none"
                  >
                    <option value="pending">PENDING</option>
                    <option value="reviewed">REVIEWED</option>
                    <option value="approved">APPROVED</option>
                  </select>
                </div>

                {sub.pitch && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#acb2b8]">{sub.pitch}</p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                  <span className="rounded-[2px] bg-[#2a475e] px-1.5 py-0.5 text-[#66c0f4] uppercase">
                    {sub.distributionMode}
                  </span>
                  <span className="rounded-[2px] bg-[#1c3d2e] px-1.5 py-0.5 text-[#7ee868] uppercase">
                    {sub.deviceOptimization} opt
                  </span>
                  {sub.enableOnSiteBuy && (
                    <span className="rounded-[2px] bg-[#4c6b22] px-1.5 py-0.5 text-[#beee11]">
                      Beli di Sini: YA
                    </span>
                  )}
                  {sub.externalUrl && (
                    <a
                      href={sub.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#f5a623] hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Buka Link
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
