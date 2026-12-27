import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, RefreshCw, Search, X } from 'lucide-react';
import type { AnalyticsSummaryResponse } from '../lib/analytics';
import { NeedLogin, getAnalytics, type AnalyticsRange } from '../lib/adminApi';
import { fetchAllReactions, type GameReactionCounts } from '../lib/communityApi';
import { GAMES } from '../data/games';
import { thumb } from '../lib/thumb';

const RANGES: Array<[AnalyticsRange, string, number]> = [
  ['7d', '7 hari', 7],
  ['30d', '30 hari', 30],
  ['all', 'Semua', 14],
];

type GameSort = 'plays' | 'views' | 'ratio' | 'avgDuration' | 'likes' | 'scares';

const GAME_SORTS: Array<[GameSort, string]> = [
  ['plays', 'Main terbanyak'],
  ['views', 'Dilihat terbanyak'],
  ['ratio', 'Rasio main %'],
  ['avgDuration', 'Durasi rata-rata'],
  ['likes', 'Suka terbanyak'],
  ['scares', 'Seram terbanyak'],
];

// Lolos uji kontras dan buta warna di atas #16202d.
const VISIT_COLOR = '#3d8fd1';
const PLAY_COLOR = '#d98a14';

const num = (n: number) => n.toLocaleString('id-ID');
const duration = (sec: number) => {
  if (sec < 60) return `${Math.round(sec)} dtk`;
  if (sec < 3600) return `${Math.round(sec / 60)} mnt`;
  return `${(sec / 3600).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jam`;
};
const shortDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const REFERRERS: Record<string, string> = { Direct: 'Langsung atau chat', Internal: 'Dalam situs' };
const EVENTS: Record<string, string> = {
  pageview: 'Buka halaman',
  view_game: 'Lihat game',
  play_web: 'Main',
  playtime: 'Waktu main',
  click_external: 'Klik situs lain',
};
const PAGES: Record<string, string> = { '#store': 'Beranda', '#library': 'Pustaka', '#wishlist': 'Wishlist' };

const pageName = (page: string) =>
  PAGES[page] ?? GAMES.find((g) => page === `#game/${g.slug}`)?.title ?? page;

type Day = AnalyticsSummaryResponse['daily'][number];

/** Hari tanpa kunjungan tetap tampil sebagai nol. */
function fillDays(data: AnalyticsSummaryResponse, count: number): Day[] {
  const byDay = new Map(data.daily.map((d) => [d.day, d]));
  const end = Date.parse(`${data.today}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(end - (count - 1 - i) * 86400_000).toISOString().slice(0, 10);
    return byDay.get(day) ?? { day, views: 0, visitors: 0, plays: 0 };
  });
}

/** Batas atas sumbu yang bulat dan bisa dibagi dua. */
function niceMax(v: number): number {
  for (let p = 1; ; p *= 10) for (const m of [2, 4, 10]) if (m * p >= v) return m * p;
}

const Panel: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({
  title,
  children,
  className = '',
}) => (
  <div className={`rounded-xl bg-panel p-4 ${className}`}>
    <h2 className="text-[15px] font-semibold text-krem">{title}</h2>
    {children}
  </div>
);

const DailyChart: React.FC<{ days: Day[] }> = ({ days }) => {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(1, ...days.map((d) => Math.max(d.views, d.plays))));
  const step = Math.ceil(days.length / 7);
  const shown = active === null ? null : days[active];

  return (
    <>
      <div className="mt-1 flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-teks" aria-live="polite">
        {(
          [
            ['Kunjungan', VISIT_COLOR, shown?.views],
            ['Main', PLAY_COLOR, shown?.plays],
          ] as const
        ).map(([label, color, value]) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-lg" style={{ background: color }} />
            {value !== undefined && <strong className="text-krem">{num(value)}</strong>}
            {label}
          </span>
        ))}
        {shown && (
          <span className="text-redup">
            {shortDay(shown.day)}, {num(shown.visitors)} pengunjung
          </span>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <div className="flex h-44 w-8 shrink-0 flex-col justify-between text-right text-[13px] leading-none text-redup">
          <span>{num(top)}</span>
          <span>{num(top / 2)}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1" onMouseLeave={() => setActive(null)}>
          <div className="relative flex h-44 items-end border-b border-garis">
            <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-panel2" />
            <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-panel2" />
            {days.map((d, i) => (
              <button
                key={d.day}
                type="button"
                aria-label={`${shortDay(d.day)}: ${d.views} kunjungan, ${d.plays} kali main, ${d.visitors} pengunjung`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className={`relative flex h-full min-w-0 flex-1 items-end justify-center gap-[2px] px-[1px] ${active === i ? 'bg-white/8' : ''}`}
              >
                {(
                  [
                    [d.views, VISIT_COLOR],
                    [d.plays, PLAY_COLOR],
                  ] as const
                ).map(([v, color]) => (
                  <span
                    key={color}
                    className="max-w-5 flex-1 rounded-t-[4px]"
                    style={{ background: color, height: `${(v / top) * 100}%`, minHeight: v ? 2 : 0 }}
                  />
                ))}
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex text-[13px] text-redup">
            {days.map((d, i) => (
              <span key={d.day} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
                {(days.length - 1 - i) % step === 0 && <span>{shortDay(d.day)}</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-3 text-[13px] text-teks">
        <summary className="cursor-pointer text-lampu">Lihat sebagai tabel</summary>
        <table className="mt-2 w-full text-right tabular-nums">
          <thead className="text-redup">
            <tr>
              <th className="py-1 text-left font-medium">Tanggal</th>
              <th className="font-medium">Kunjungan</th>
              <th className="font-medium">Main</th>
              <th className="font-medium">Pengunjung</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.day} className="border-t border-white/8">
                <td className="py-1 text-left">{shortDay(d.day)}</td>
                <td>{num(d.views)}</td>
                <td>{num(d.plays)}</td>
                <td>{num(d.visitors)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
};

const RankList: React.FC<{ rows: Array<[string, number]> }> = ({ rows }) => {
  const total = rows.reduce((s, [, n]) => s + n, 0) || 1;
  return rows.length === 0 ? (
    <p className="mt-2 text-[14px] text-redup">Belum ada data.</p>
  ) : (
    <ul className="mt-2 space-y-2 text-[14px]">
      {rows.map(([label, n]) => (
        <li key={label}>
          <div className="flex justify-between gap-3">
            <span className="truncate text-teks">{label}</span>
            <span className="shrink-0 text-krem tabular-nums">{num(n)}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-panel2">
            <div className="h-full rounded-full" style={{ background: VISIT_COLOR, width: `${(n / total) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
};

export const AnalyticsView: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [data, setData] = useState<AnalyticsSummaryResponse | null>(null);
  const [reactions, setReactions] = useState<Record<string, GameReactionCounts>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [gameQuery, setGameQuery] = useState('');
  const [gameSort, setGameSort] = useState<GameSort>('plays');
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current;
    setLoading(true);
    try {
      const [res, rx] = await Promise.all([getAnalytics(range), fetchAllReactions()]);
      if (id !== latest.current) return;
      setData(res);
      setReactions(rx);
      setError('');
    } catch (err) {
      if (id !== latest.current) return;
      if (err instanceof NeedLogin) onExpired();
      else setError((err as Error).message);
    }
    setLoading(false);
  }, [range, onExpired]);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  const game = (id: string) => GAMES.find((g) => g.id === id);

  const sortedGames = useMemo(() => {
    if (!data) return [];
    const list = data.topGames.map((r) => {
      const g = GAMES.find((item) => item.id === r.gameId);
      const rx = reactions[r.gameId];
      const likes = rx?.likes ?? 0;
      const scares = rx?.scares ?? 0;
      const playRatio = r.views > 0 ? Math.round((r.webPlays / r.views) * 100) : null;
      const avgDuration = r.webPlays > 0 ? r.playtimeSeconds / r.webPlays : 0;
      return {
        ...r,
        game: g,
        title: g?.title ?? r.gameId,
        likes,
        scares,
        playRatio,
        avgDuration,
      };
    });
    list.sort((a, b) => {
      switch (gameSort) {
        case 'views':
          return b.views - a.views || b.webPlays - a.webPlays;
        case 'ratio':
          return (b.playRatio ?? -1) - (a.playRatio ?? -1) || b.webPlays - a.webPlays;
        case 'avgDuration':
          return b.avgDuration - a.avgDuration || b.webPlays - a.webPlays;
        case 'likes':
          return b.likes - a.likes || b.webPlays - a.webPlays;
        case 'scares':
          return b.scares - a.scares || b.webPlays - a.webPlays;
        case 'plays':
        default:
          return b.webPlays - a.webPlays || b.views - a.views;
      }
    });
    return list;
  }, [data, reactions, gameSort]);

  const visibleGames = useMemo(() => {
    const q = gameQuery.trim().toLowerCase();
    if (!q) return sortedGames;
    return sortedGames.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.gameId.toLowerCase().includes(q) ||
        (r.game?.slug.toLowerCase().includes(q) ?? false)
    );
  }, [sortedGames, gameQuery]);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Game', 'Dilihat', 'Main', 'Rasio Main (%)', 'Suka', 'Seram', 'Durasi total (detik)'],
      ...sortedGames.map((r) => [
        r.title,
        String(r.views),
        String(r.webPlays),
        r.playRatio !== null ? String(r.playRatio) : '-',
        String(r.likes),
        String(r.scares),
        String(r.playtimeSeconds),
      ]),
    ];
    // Awalan rumus dinetralkan supaya aman dibuka di Excel.
    const cell = (c: string) => `"${(/^[=+\-@]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`;
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `warungindie-statistik-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const s = data?.summary;
  const chartDays = RANGES.find(([r]) => r === (data?.range ?? range))?.[2] ?? 7;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Rentang waktu" className="flex bg-kayu p-0.5">
          {RANGES.map(([r, label]) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={`h-9 px-3 text-[13px] font-semibold ${range === r ? 'bg-panel2 text-krem' : 'text-redup hover:text-krem'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={load}
          aria-label="Muat ulang"
          className="flex h-10 w-10 items-center justify-center text-lampu hover:text-krem"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!data}
          className="ml-auto inline-flex h-10 items-center gap-1.5 px-2 text-[13px] font-semibold text-lampu hover:text-krem"
        >
          <Download className="h-4 w-4" />
          Unduh CSV
        </button>
      </div>

      {error && (
        <p role="alert" className="bg-[#4a2323] px-3 py-2.5 text-[14px] text-[#ffd9d2]">
          {error}
        </p>
      )}
      {!data && !error && <p className="text-[14px] text-redup">Memuat statistik...</p>}

      {data && s && (
        <div className={`space-y-4 transition-opacity ${loading ? 'opacity-70' : ''}`}>
          <dl className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {(
              [
                ['Pengunjung', num(s.uniqueVisitors), `${num(s.todayVisitors)} hari ini`],
                ['Kunjungan', num(s.totalPageviews), `${num(s.todayViews)} hari ini`],
                ['Main', num(s.totalWebPlays), `${num(s.todayPlays)} hari ini`],
                [
                  'Rata-rata sekali main',
                  s.totalWebPlays ? duration(s.totalPlaytimeSeconds / s.totalWebPlays) : '-',
                  `total ${duration(s.totalPlaytimeSeconds)}`,
                ],
              ] as const
            ).map(([label, value, note]) => (
              <div key={label} className="rounded-xl bg-panel p-4">
                <dt className="text-[13px] text-redup">{label}</dt>
                <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem">{value}</dd>
                <dd className="mt-1 text-[13px] text-redup">{note}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[14px] text-teks">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#59bf40]" />
            {num(s.onlineNow)} orang aktif dalam 5 menit terakhir
          </p>

          <Panel title={`Kunjungan dan main per hari, ${chartDays} hari terakhir`}>
            <DailyChart days={fillDays(data, chartDays)} />
          </Panel>

          <Panel title="Per game">
            {data.topGames.length === 0 ? (
              <p className="mt-2 text-[14px] text-redup">Belum ada yang membuka game di rentang ini.</p>
            ) : (
              <>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-redup" />
                    <input
                      type="search"
                      value={gameQuery}
                      onChange={(e) => setGameQuery(e.target.value)}
                      placeholder="Cari game…"
                      aria-label="Cari game di statistik"
                      className="h-9 w-full rounded-lg border border-garis bg-kayu pr-8 pl-8 text-[13px] text-krem placeholder-redup focus:border-lampu focus:outline-none"
                    />
                    {gameQuery && (
                      <button
                        type="button"
                        onClick={() => setGameQuery('')}
                        aria-label="Bersihkan pencarian game"
                        className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-redup hover:text-krem"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={gameSort}
                      aria-label="Urutkan statistik per game"
                      onChange={(e) => setGameSort(e.target.value as GameSort)}
                      className="h-9 rounded-lg border border-garis bg-kayu px-2.5 text-[13px] font-semibold text-krem focus:border-lampu focus:outline-none"
                    >
                      {GAME_SORTS.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {gameQuery.trim() && (
                      <span className="shrink-0 text-[12px] text-redup tabular-nums">
                        {num(visibleGames.length)} / {num(sortedGames.length)}
                      </span>
                    )}
                  </div>
                </div>

                {visibleGames.length === 0 ? (
                  <div className="mt-3 rounded-lg bg-kayu/50 p-4 text-center text-[13px] text-redup">
                    Tidak ada game yang cocok dengan "{gameQuery.trim()}".
                  </div>
                ) : (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-right text-[14px] tabular-nums">
                      <thead className="text-[13px] text-redup">
                        <tr>
                          <th className="py-1.5 text-left font-medium">Game</th>
                          <th className="px-2 font-medium">Dilihat</th>
                          <th className="px-2 font-medium">Main</th>
                          <th className="px-2 font-medium whitespace-nowrap">Rasio Main</th>
                          <th className="px-2 font-medium">Suka</th>
                          <th className="px-2 font-medium">Seram</th>
                          <th className="pl-2 font-medium">Rata-rata</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleGames.map((r) => (
                          <tr key={r.gameId} className="border-t border-white/8 text-teks">
                            <td className="py-2 text-left">
                              <span className="flex items-center gap-2.5">
                                {r.game && (
                                  <img
                                    src={thumb(r.game.coverImage)}
                                    alt=""
                                    className="hidden h-8 w-14 shrink-0 rounded object-cover sm:block"
                                  />
                                )}
                                <span className="font-semibold text-krem">{r.title}</span>
                              </span>
                            </td>
                            <td className="px-2">{num(r.views)}</td>
                            <td className="px-2">{num(r.webPlays)}</td>
                            <td
                              className={`px-2 whitespace-nowrap ${
                                r.playRatio !== null && r.playRatio >= 50 ? 'font-semibold text-lampu' : ''
                              }`}
                            >
                              {r.playRatio !== null ? `${r.playRatio}%` : '-'}
                            </td>
                            <td className="px-2">{num(r.likes)}</td>
                            <td className="px-2">{num(r.scares)}</td>
                            <td className="pl-2 whitespace-nowrap">
                              {r.webPlays && r.playtimeSeconds ? duration(r.playtimeSeconds / r.webPlays) : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </Panel>

          <div className="grid gap-4 md:grid-cols-3">
            <Panel title="Perangkat">
              <RankList rows={data.devices.map((d) => [d.device === 'mobile' ? 'HP' : 'PC', d.count])} />
            </Panel>
            <Panel title="Asal kunjungan">
              <RankList rows={data.referrers.slice(0, 6).map((r) => [REFERRERS[r.referrer] ?? r.referrer, r.count])} />
            </Panel>
            <Panel title="Lokasi">
              <RankList
                rows={data.locations
                  .slice(0, 6)
                  .map((l) => [l.city ? `${l.city}, ${l.country}` : l.country, l.count])}
              />
            </Panel>
          </div>

          <Panel title="Aktivitas terbaru">
            {data.recentEvents.length === 0 ? (
              <p className="mt-2 text-[14px] text-redup">Belum ada aktivitas.</p>
            ) : (
              <ul className="mt-2 max-h-96 divide-y divide-white/8 overflow-y-auto text-[14px]">
                {data.recentEvents.map((e) => (
                  <li key={e.id} className="flex items-baseline justify-between gap-3 py-2">
                    <span className="min-w-0 text-teks">
                      {EVENTS[e.eventType] ?? e.eventType}{' '}
                      <strong className="font-semibold text-krem">
                        {e.gameId ? (game(e.gameId)?.title ?? e.gameId) : pageName(e.page)}
                      </strong>
                      {e.eventType === 'playtime' ? ` (${duration(e.valueNum)})` : ''}
                      <span className="block text-[13px] text-redup">
                        {e.device === 'mobile' ? 'HP' : 'PC'}, {e.city || e.country}
                      </span>
                    </span>
                    <time className="shrink-0 text-[13px] text-redup">
                      {new Date(e.ts).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
};
