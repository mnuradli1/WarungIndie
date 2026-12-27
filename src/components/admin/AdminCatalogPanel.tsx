import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Gamepad2,
  Ghost,
  Heart,
  Monitor,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Trophy,
  X,
} from 'lucide-react';
import type { AnalyticsSummaryResponse } from '../../lib/analytics';
import {
  NeedLogin,
  getAdminReactions,
  getAnalytics,
  resetAdminReaction,
  type AdminReactionsResponse,
} from '../../lib/adminApi';
import { PLAYABLE_GAMES, compareByNewest } from '../../data/games';
import { getSeriesId, getSeriesLabel } from '../../lib/playerRank';
import { thumb } from '../../lib/thumb';
import { suitsDevice, type Game } from '../../types/game';

type SeriesFilter = 'all' | 'gh2' | 'gh1' | 'gh3';
type CatalogSort = 'popular' | 'newest' | 'likes' | 'scares' | 'az';

const SERIES_FILTERS: Array<{ id: SeriesFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'gh2', label: '@GameHorror2' },
  { id: 'gh1', label: 'Games Horror 3D' },
  { id: 'gh3', label: 'GamesHorror3' },
];

const SORT_OPTIONS: Array<[CatalogSort, string]> = [
  ['popular', 'Paling ramai'],
  ['newest', 'Terbaru'],
  ['likes', 'Paling disukai'],
  ['scares', 'Paling seram'],
  ['az', 'A–Z'],
];

const num = (n: number) => n.toLocaleString('id-ID');

function formatDuration(sec: number): string {
  if (sec <= 0) return '-';
  if (sec < 60) return `${Math.round(sec)} dtk`;
  if (sec < 3600) return `${Math.round(sec / 60)} mnt`;
  return `${(sec / 3600).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jam`;
}

function seriesBadgeClass(seriesId: string): string {
  if (seriesId === 'gh2') return 'border border-lampu/35 bg-[#382912] text-lampu';
  if (seriesId === 'gh1') return 'border border-[#3d8fd1]/35 bg-[#162a38] text-[#7cc4f5]';
  return 'border border-[#b54873]/35 bg-[#351b27] text-[#f2a2c0]';
}

function getDeviceMeta(g: Pick<Game, 'deviceOptimization' | 'bothDevices'>) {
  if (g.bothDevices) return { label: 'HP & PC', kind: 'both' as const };
  if (g.deviceOptimization === 'mobile') return { label: 'HP', kind: 'mobile' as const };
  return { label: 'PC', kind: 'desktop' as const };
}

interface CatalogRow {
  game: Game;
  seriesId: string;
  seriesLabel: string;
  seriesShort: string;
  device: { label: string; kind: 'both' | 'mobile' | 'desktop' };
  views: number;
  webPlays: number;
  playtimeSeconds: number;
  likes: number;
  scares: number;
}

export const AdminCatalogPanel: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const [analytics, setAnalytics] = useState<AnalyticsSummaryResponse | null>(null);
  const [reactions, setReactions] = useState<AdminReactionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [query, setQuery] = useState('');
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('all');
  const [sortBy, setSortBy] = useState<CatalogSort>('popular');
  const latest = useRef(0);

  const load = useCallback(async () => {
    const reqId = ++latest.current;
    setLoading(true);
    try {
      const [analyticsRes, reactionsRes] = await Promise.all([
        getAnalytics('all'),
        getAdminReactions(),
      ]);
      if (reqId !== latest.current) return;
      setAnalytics(analyticsRes);
      setReactions(reactionsRes);
      setError('');
    } catch (err) {
      if (reqId !== latest.current) return;
      if (err instanceof NeedLogin) onExpired();
      else setError((err as Error).message);
    }
    if (reqId === latest.current) setLoading(false);
  }, [onExpired]);

  useEffect(() => {
    load();
  }, [load]);

  const seriesCounts = useMemo(() => {
    const counts: Record<SeriesFilter, number> = {
      all: PLAYABLE_GAMES.length,
      gh2: 0,
      gh1: 0,
      gh3: 0,
    };
    for (const g of PLAYABLE_GAMES) {
      const id = getSeriesId(g);
      if (id === 'gh2' || id === 'gh1' || id === 'gh3') counts[id]++;
    }
    return counts;
  }, []);

  const allRows = useMemo<CatalogRow[]>(() => {
    const statMap = new Map(
      (analytics?.topGames ?? []).map((item) => [item.gameId, item])
    );
    const rxMap = new Map(
      (reactions?.rows ?? []).map((item) => [item.gameId, item])
    );

    return PLAYABLE_GAMES.map((game) => {
      const seriesId = getSeriesId(game);
      const seriesLabel = getSeriesLabel(seriesId);
      const seriesShort = seriesLabel.replace(/^Seri\s+/, '');
      const stat = statMap.get(game.id);
      const rx = rxMap.get(game.id);

      return {
        game,
        seriesId,
        seriesLabel,
        seriesShort,
        device: getDeviceMeta(game),
        views: stat?.views ?? 0,
        webPlays: stat?.webPlays ?? 0,
        playtimeSeconds: stat?.playtimeSeconds ?? 0,
        likes: rx?.likes ?? 0,
        scares: rx?.scares ?? 0,
      };
    });
  }, [analytics, reactions]);

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = allRows.filter((row) => {
      if (seriesFilter !== 'all' && row.seriesId !== seriesFilter) return false;
      if (!q) return true;
      return (
        row.game.title.toLowerCase().includes(q) ||
        row.game.slug.toLowerCase().includes(q) ||
        row.game.developer.toLowerCase().includes(q) ||
        row.game.id.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return compareByNewest(a.game, b.game);
        case 'likes':
          return (
            b.likes - a.likes ||
            b.webPlays - a.webPlays ||
            compareByNewest(a.game, b.game)
          );
        case 'scares':
          return (
            b.scares - a.scares ||
            b.webPlays - a.webPlays ||
            compareByNewest(a.game, b.game)
          );
        case 'az':
          return a.game.title.localeCompare(b.game.title, 'id');
        case 'popular':
        default:
          return (
            b.webPlays - a.webPlays ||
            b.views - a.views ||
            compareByNewest(a.game, b.game)
          );
      }
    });

    return sorted;
  }, [allRows, query, seriesFilter, sortBy]);

  const kpis = useMemo(() => {
    const totalGames = PLAYABLE_GAMES.length;
    const mobileFriendly = PLAYABLE_GAMES.filter((g) => suitsDevice(g, 'mobile')).length;
    const bothDevicesCount = PLAYABLE_GAMES.filter((g) => Boolean(g.bothDevices)).length;
    const totalLikes =
      reactions?.totalLikes ?? allRows.reduce((sum, r) => sum + r.likes, 0);
    const totalScares =
      reactions?.totalScares ?? allRows.reduce((sum, r) => sum + r.scares, 0);
    return { totalGames, mobileFriendly, bothDevicesCount, totalLikes, totalScares };
  }, [reactions, allRows]);

  const handleResetReaction = async (row: CatalogRow) => {
    if (row.likes + row.scares === 0 || resettingId) return;
    if (
      !window.confirm(
        `Reset reaksi untuk "${row.game.title}" (${num(row.likes)} suka, ${num(row.scares)} seram) menjadi 0?`
      )
    ) {
      return;
    }

    setResettingId(row.game.id);
    setError('');
    setNotice('');
    try {
      await resetAdminReaction(row.game.id);
      setReactions((prev) => {
        if (!prev) return prev;
        const nextRows = prev.rows.map((r) =>
          r.gameId === row.game.id
            ? { ...r, likes: 0, scares: 0, updatedAt: Date.now() }
            : r
        );
        return {
          ...prev,
          totalLikes: Math.max(0, prev.totalLikes - row.likes),
          totalScares: Math.max(0, prev.totalScares - row.scares),
          rows: nextRows,
        };
      });
      setNotice(`Reaksi untuk "${row.game.title}" berhasil direset ke 0.`);
    } catch (err) {
      if (err instanceof NeedLogin) onExpired();
      else setError((err as Error).message);
    } finally {
      setResettingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* KPI Ringkasan Katalog */}
      <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl bg-panel p-4">
          <dt className="flex items-center gap-1.5 text-[13px] text-redup">
            <Gamepad2 className="h-4 w-4 text-lampu" />
            Total Game Aktif
          </dt>
          <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {num(kpis.totalGames)}
          </dd>
          <dd className="mt-1 text-[13px] text-redup">siap main di browser</dd>
        </div>

        <div className="rounded-xl bg-panel p-4">
          <dt className="flex items-center gap-1.5 text-[13px] text-redup">
            <Smartphone className="h-4 w-4 text-lampu" />
            Ramah HP
          </dt>
          <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {num(kpis.mobileFriendly)}
          </dd>
          <dd className="mt-1 text-[13px] text-redup">
            dari {num(kpis.totalGames)} game
          </dd>
        </div>

        <div className="rounded-xl bg-panel p-4">
          <dt className="flex items-center gap-1.5 text-[13px] text-redup">
            <Monitor className="h-4 w-4 text-lampu" />
            HP &amp; PC
          </dt>
          <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {num(kpis.bothDevicesCount)}
          </dd>
          <dd className="mt-1 text-[13px] text-redup">nyaman dua perangkat</dd>
        </div>

        <div className="rounded-xl bg-panel p-4">
          <dt className="flex items-center gap-1.5 text-[13px] text-redup">
            <Heart className="h-4 w-4 text-lampu" />
            Total Suka
          </dt>
          <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {reactions ? num(kpis.totalLikes) : '…'}
          </dd>
          <dd className="mt-1 text-[13px] text-redup">reaksi pemain</dd>
        </div>

        <div className="col-span-2 rounded-xl bg-panel p-4 sm:col-span-1">
          <dt className="flex items-center gap-1.5 text-[13px] text-redup">
            <Ghost className="h-4 w-4 text-lampu" />
            Total Seram
          </dt>
          <dd className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {reactions ? num(kpis.totalScares) : '…'}
          </dd>
          <dd className="mt-1 text-[13px] text-redup">reaksi pemain</dd>
        </div>
      </dl>

      {/* Kontrol filter & pengurutan */}
      <div className="space-y-3 rounded-xl bg-panel p-4">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-redup" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul, slug, atau developer…"
              aria-label="Cari game di katalog"
              className="h-10 w-full rounded-lg border border-garis bg-kayu pr-9 pl-9 text-[14px] text-krem placeholder-redup focus:border-lampu focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Bersihkan pencarian"
                className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-redup hover:text-krem"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortBy}
              aria-label="Urutkan katalog game"
              onChange={(e) => setSortBy(e.target.value as CatalogSort)}
              className="h-10 rounded-lg border border-garis bg-kayu px-3 text-[13px] font-semibold text-krem focus:border-lampu focus:outline-none"
            >
              {SORT_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  Urut: {label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={load}
              disabled={loading}
              aria-label="Muat ulang data katalog"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Muat ulang
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter seri game"
            className="flex flex-wrap gap-1.5"
          >
            {SERIES_FILTERS.map((opt) => {
              const active = seriesFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSeriesFilter(opt.id)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition-colors ${
                    active
                      ? 'bg-lampu text-[#1c1305]'
                      : 'bg-kayu text-redup hover:bg-panel2 hover:text-krem'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`text-[12px] tabular-nums ${
                      active ? 'text-[#1c1305]/80' : 'text-redup'
                    }`}
                  >
                    {num(seriesCounts[opt.id])}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-[13px] text-redup tabular-nums">
            Menampilkan {num(visibleRows.length)} dari {num(PLAYABLE_GAMES.length)} game ·
            Statistik semua waktu
          </span>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-[#4a2323] px-3 py-2.5 text-[14px] text-[#ffd9d2]">
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-[#3a6b42] bg-[#1e3a24] px-3 py-2.5 text-[14px] text-[#c7f5c9]"
        >
          {notice}
        </p>
      )}

      {visibleRows.length === 0 ? (
        <div className="rounded-xl bg-panel p-6 text-center text-[14px] text-redup">
          <p>Tidak ada game yang cocok dengan filter saat ini.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSeriesFilter('all');
            }}
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className={`transition-opacity ${loading ? 'opacity-75' : ''}`}>
          {/* Tabel Desktop */}
          <div className="hidden rounded-xl bg-panel p-4 lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[14px] tabular-nums">
                <thead className="text-[13px] text-redup">
                  <tr>
                    <th className="py-2 pr-3 text-left font-medium">Game</th>
                    <th className="px-2 py-2 text-left font-medium">Info</th>
                    <th className="px-2 py-2 font-medium">Dilihat</th>
                    <th className="px-2 py-2 font-medium">Main</th>
                    <th className="px-2 py-2 font-medium">Waktu Main</th>
                    <th className="px-2 py-2 font-medium">Suka</th>
                    <th className="px-2 py-2 font-medium">Seram</th>
                    <th className="py-2 pl-2 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-teks">
                  {visibleRows.map((row) => {
                    const { game } = row;
                    const hasReactions = row.likes + row.scares > 0;
                    const isResetting = resettingId === game.id;
                    return (
                      <tr key={game.id} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 pr-3 text-left">
                          <div className="flex items-center gap-3">
                            <img
                              src={thumb(game.coverImage)}
                              alt=""
                              loading="lazy"
                              className="h-11 w-[74px] shrink-0 rounded-md object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-krem">
                                {game.title}
                              </div>
                              <div className="truncate text-[12px] text-redup">
                                /{game.slug} · {game.developer}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-2 py-2.5 text-left">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              title={row.seriesLabel}
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${seriesBadgeClass(
                                row.seriesId
                              )}`}
                            >
                              {row.seriesShort}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-panel2 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-krem">
                              {row.device.kind === 'desktop' ? (
                                <Monitor className="h-3 w-3 text-redup" />
                              ) : (
                                <Smartphone className="h-3 w-3 text-lampu" />
                              )}
                              {row.device.label}
                            </span>
                            <span
                              title={`${game.achievements.length} pencapaian`}
                              className="inline-flex items-center gap-1 rounded-md bg-kayu px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-redup"
                            >
                              <Trophy className="h-3 w-3 text-lampu" />
                              {game.achievements.length}
                            </span>
                          </div>
                        </td>

                        <td className="px-2 py-2.5">{num(row.views)}</td>
                        <td className="px-2 py-2.5 font-semibold text-krem">
                          {num(row.webPlays)}
                        </td>
                        <td className="px-2 py-2.5 whitespace-nowrap text-redup">
                          {formatDuration(row.playtimeSeconds)}
                        </td>
                        <td className="px-2 py-2.5">{num(row.likes)}</td>
                        <td className="px-2 py-2.5">{num(row.scares)}</td>

                        <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`/g/${game.slug}/`}
                              target="_blank"
                              rel="noreferrer"
                              title={`Buka halaman ${game.title}`}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-panel2 px-2.5 text-[12px] font-semibold text-krem hover:bg-garis"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-lampu" />
                              Halaman
                            </a>
                            {game.playUrl && (
                              <a
                                href={game.playUrl}
                                target="_blank"
                                rel="noreferrer"
                                title={`Buka build ${game.title}`}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-panel2 px-2.5 text-[12px] font-semibold text-krem hover:bg-garis"
                              >
                                <Play className="h-3.5 w-3.5 text-[#8ce878]" />
                                Build
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleResetReaction(row)}
                              disabled={!hasReactions || resettingId !== null}
                              title={
                                hasReactions
                                  ? 'Reset suka & seram game ini ke 0'
                                  : 'Belum ada reaksi untuk direset'
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-panel2 px-2.5 text-[12px] font-semibold text-teks hover:bg-cabe hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              {isResetting ? 'Mereset…' : 'Reset Reaksi'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Kartu Mobile & Tablet */}
          <ul className="space-y-2.5 lg:hidden">
            {visibleRows.map((row) => {
              const { game } = row;
              const hasReactions = row.likes + row.scares > 0;
              const isResetting = resettingId === game.id;
              return (
                <li key={game.id} className="space-y-3 rounded-xl bg-panel p-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={thumb(game.coverImage)}
                      alt=""
                      loading="lazy"
                      className="h-14 w-24 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-krem">{game.title}</div>
                      <div className="truncate text-[12px] text-redup">
                        /{game.slug} · {game.developer}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          title={row.seriesLabel}
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${seriesBadgeClass(
                            row.seriesId
                          )}`}
                        >
                          {row.seriesShort}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-panel2 px-2 py-0.5 text-[11px] font-semibold text-krem">
                          {row.device.kind === 'desktop' ? (
                            <Monitor className="h-3 w-3 text-redup" />
                          ) : (
                            <Smartphone className="h-3 w-3 text-lampu" />
                          )}
                          {row.device.label}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-kayu px-1.5 py-0.5 text-[11px] font-semibold text-redup tabular-nums">
                          <Trophy className="h-3 w-3 text-lampu" />
                          {game.achievements.length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="grid grid-cols-5 gap-1.5 rounded-lg bg-kayu/60 p-2.5 text-center tabular-nums">
                    <div>
                      <dt className="text-[11px] text-redup">Dilihat</dt>
                      <dd className="mt-0.5 text-[13px] font-semibold text-teks">
                        {num(row.views)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-redup">Main</dt>
                      <dd className="mt-0.5 text-[13px] font-semibold text-krem">
                        {num(row.webPlays)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-redup">Durasi</dt>
                      <dd className="mt-0.5 text-[13px] font-semibold text-teks">
                        {formatDuration(row.playtimeSeconds)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-redup">Suka</dt>
                      <dd className="mt-0.5 text-[13px] font-semibold text-teks">
                        {num(row.likes)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-redup">Seram</dt>
                      <dd className="mt-0.5 text-[13px] font-semibold text-teks">
                        {num(row.scares)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/g/${game.slug}/`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-lampu" />
                      Halaman
                    </a>
                    {game.playUrl && (
                      <a
                        href={game.playUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis"
                      >
                        <Play className="h-3.5 w-3.5 text-[#8ce878]" />
                        Buka Build
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResetReaction(row)}
                      disabled={!hasReactions || resettingId !== null}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-teks hover:bg-cabe hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {isResetting ? 'Mereset…' : 'Reset Reaksi'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminCatalogPanel;
