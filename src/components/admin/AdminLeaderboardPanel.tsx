import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  RefreshCw,
  Search,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  NeedLogin,
  deleteAdminScore,
  getAdminLeaderboard,
  type AdminLeaderboardEntry,
  type AdminLeaderboardResponse,
} from '../../lib/adminApi';
import { GAMES, PLAYABLE_GAMES } from '../../data/games';
import { thumb } from '../../lib/thumb';

type SubTab = 'scores' | 'global';

const GAME_BY_ID = new Map(GAMES.map((g) => [g.id, g]));
const SORTED_PLAYABLE_GAMES = [...PLAYABLE_GAMES].sort((a, b) =>
  a.title.localeCompare(b.title, 'id')
);

const num = (n: number) => n.toLocaleString('id-ID');

function formatDuration(sec: number): string {
  const total = Math.max(0, Math.round(sec));
  if (total < 60) return `${total} dtk`;
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const remSec = total % 60;
  if (hours > 0) return mins > 0 ? `${hours} jam ${mins} mnt` : `${hours} jam`;
  return remSec > 0 ? `${mins} mnt ${remSec} dtk` : `${mins} mnt`;
}

function formatDateTime(ts: number): string {
  if (!ts) return '-';
  return new Date(ts).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function rankBadgeClass(rank: number): string {
  if (rank === 1) return 'border border-lampu/40 bg-lampu/20 text-lampu';
  if (rank === 2) return 'border border-garis bg-panel2 text-krem';
  if (rank === 3) return 'border border-[#6b462d] bg-[#3d291c] text-[#e8b08a]';
  return 'text-redup';
}

const escapeCsvCell = (c: string) =>
  `"${(/^[=+\-@]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`;

export const AdminLeaderboardPanel: React.FC<{ onExpired: () => void }> = ({ onExpired }) => {
  const [selectedGameId, setSelectedGameId] = useState('');
  const [subTab, setSubTab] = useState<SubTab>('scores');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<AdminLeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<number | 'reset' | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const latest = useRef(0);

  const load = useCallback(async () => {
    const reqId = ++latest.current;
    setLoading(true);
    try {
      const res = await getAdminLeaderboard(selectedGameId);
      if (reqId !== latest.current) return;
      setData(res);
      setError('');
    } catch (err) {
      if (reqId !== latest.current) return;
      if (err instanceof NeedLogin) onExpired();
      else setError((err as Error).message);
    }
    if (reqId === latest.current) setLoading(false);
  }, [selectedGameId, onExpired]);

  useEffect(() => {
    load();
  }, [load]);

  const rankedScores = useMemo(
    () => (data?.scores ?? []).map((entry, idx) => ({ entry, rank: idx + 1 })),
    [data]
  );

  const rankedGlobal = useMemo(
    () => (data?.globalLeaders ?? []).map((leader, idx) => ({ leader, rank: idx + 1 })),
    [data]
  );

  const filteredScores = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rankedScores;
    return rankedScores.filter(({ entry }) => {
      const title = GAME_BY_ID.get(entry.gameId)?.title ?? entry.gameId;
      return (
        entry.playerName.toLowerCase().includes(q) ||
        title.toLowerCase().includes(q) ||
        entry.gameId.toLowerCase().includes(q)
      );
    });
  }, [rankedScores, query]);

  const filteredGlobal = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rankedGlobal;
    return rankedGlobal.filter(({ leader }) =>
      leader.playerName.toLowerCase().includes(q)
    );
  }, [rankedGlobal, query]);

  const selectedGame = selectedGameId ? GAME_BY_ID.get(selectedGameId) : undefined;
  const canResetGame = Boolean(selectedGameId) && (data?.scores.length ?? 0) > 0;

  const handleDeleteScore = async (entry: AdminLeaderboardEntry) => {
    if (busyKey !== null) return;
    const title = GAME_BY_ID.get(entry.gameId)?.title ?? entry.gameId;
    if (
      !window.confirm(
        `Hapus skor milik "${entry.playerName}" di ${title} (${entry.achievementsCount} pencapaian, ${formatDuration(entry.playtimeSeconds)})?`
      )
    ) {
      return;
    }
    setBusyKey(entry.id);
    setError('');
    setNotice('');
    try {
      await deleteAdminScore({ id: entry.id });
      setNotice(`Skor milik "${entry.playerName}" di ${title} berhasil dihapus.`);
      await load();
    } catch (err) {
      if (err instanceof NeedLogin) onExpired();
      else setError((err as Error).message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleResetGame = async () => {
    if (!canResetGame || busyKey !== null) return;
    const title = selectedGame?.title ?? selectedGameId;
    const count = data?.scores.length ?? 0;
    if (
      !window.confirm(
        `Reset seluruh papan rekor untuk "${title}"? Sebanyak ${num(count)} skor akan dihapus permanen dan tidak bisa dikembalikan.`
      )
    ) {
      return;
    }
    setBusyKey('reset');
    setError('');
    setNotice('');
    try {
      await deleteAdminScore({ gameId: selectedGameId, clearAll: true });
      setNotice(`Papan rekor ${title} berhasil direset.`);
      await load();
    } catch (err) {
      if (err instanceof NeedLogin) onExpired();
      else setError((err as Error).message);
    } finally {
      setBusyKey(null);
    }
  };

  const exportCsv = () => {
    if (!data) return;
    const rows =
      subTab === 'global'
        ? [
            [
              'Peringkat',
              'Pemain',
              'Jumlah Game',
              'Total Pencapaian',
              'Total Durasi (detik)',
              'Total Durasi',
            ],
            ...filteredGlobal.map(({ leader, rank }) => [
              String(rank),
              leader.playerName,
              String(leader.gamesCount),
              String(leader.totalAchievements),
              String(leader.totalPlaytimeSeconds),
              formatDuration(leader.totalPlaytimeSeconds),
            ]),
          ]
        : [
            [
              'Peringkat',
              'Game',
              'ID Game',
              'Pemain',
              'Pencapaian',
              'Durasi (detik)',
              'Durasi',
              'Waktu Dicatat',
            ],
            ...filteredScores.map(({ entry, rank }) => [
              String(rank),
              GAME_BY_ID.get(entry.gameId)?.title ?? entry.gameId,
              entry.gameId,
              entry.playerName,
              String(entry.achievementsCount),
              String(entry.playtimeSeconds),
              formatDuration(entry.playtimeSeconds),
              formatDateTime(entry.createdAt),
            ]),
          ];

    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8',
      })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download =
      subTab === 'global'
        ? 'warungindie-peringkat-global.csv'
        : `warungindie-skor-${selectedGameId || 'semua'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Ringkasan & aksi atas */}
      <div className="flex flex-wrap items-stretch gap-2.5">
        <div className="min-w-[160px] flex-1 rounded-xl bg-panel p-4">
          <div className="flex items-center gap-1.5 text-[13px] text-redup">
            <Trophy className="h-4 w-4 text-lampu" />
            Total Skor Tercatat
          </div>
          <div className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {data ? num(data.totalScores) : '…'}
          </div>
          <div className="mt-1 text-[13px] text-redup">
            {selectedGame
              ? `${num(data?.scores.length ?? 0)} skor di ${selectedGame.title}`
              : 'di seluruh papan rekor'}
          </div>
        </div>

        <div className="min-w-[160px] flex-1 rounded-xl bg-panel p-4">
          <div className="flex items-center gap-1.5 text-[13px] text-redup">
            <Users className="h-4 w-4 text-lampu" />
            Pemain Unik
          </div>
          <div className="mt-1 text-[26px] leading-tight font-semibold text-krem tabular-nums">
            {data ? num(data.uniquePlayers) : '…'}
          </div>
          <div className="mt-1 text-[13px] text-redup">
            {data ? `Top ${num(data.globalLeaders.length)} Penjaga aktif` : 'memuat peringkat'}
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:flex-col sm:items-end sm:justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              aria-label="Muat ulang papan rekor"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-krem hover:bg-garis disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Muat ulang
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!data}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-panel2 px-3 text-[13px] font-semibold text-lampu hover:bg-garis hover:text-krem disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Unduh CSV Skor
            </button>
          </div>
        </div>
      </div>

      {/* Sub-tab & kontrol filter */}
      <div className="space-y-3 rounded-xl bg-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Tampilan papan rekor"
            className="inline-flex rounded-lg bg-kayu p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'scores'}
              onClick={() => setSubTab('scores')}
              className={`h-9 rounded-md px-3 text-[13px] font-semibold transition-colors ${
                subTab === 'scores'
                  ? 'bg-panel2 text-krem'
                  : 'text-redup hover:text-krem'
              }`}
            >
              Semua Skor per Game
              {data && (
                <span className="ml-1.5 text-[12px] text-redup tabular-nums">
                  ({num(data.scores.length)})
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'global'}
              onClick={() => setSubTab('global')}
              className={`h-9 rounded-md px-3 text-[13px] font-semibold transition-colors ${
                subTab === 'global'
                  ? 'bg-panel2 text-krem'
                  : 'text-redup hover:text-krem'
              }`}
            >
              Peringkat Global (Top 20 Penjaga)
              {data && (
                <span className="ml-1.5 text-[12px] text-redup tabular-nums">
                  ({num(data.globalLeaders.length)})
                </span>
              )}
            </button>
          </div>

          {canResetGame && (
            <button
              type="button"
              onClick={handleResetGame}
              disabled={busyKey !== null}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-cabe px-3 text-[13px] font-semibold text-white hover:bg-[#b53b27] disabled:opacity-50"
            >
              <AlertTriangle className="h-4 w-4" />
              {busyKey === 'reset' ? 'Mereset…' : 'Reset Papan Rekor Game Ini'}
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <select
            value={selectedGameId}
            aria-label="Filter berdasarkan game"
            onChange={(e) => {
              setSelectedGameId(e.target.value);
              if (subTab === 'global' && e.target.value) setSubTab('scores');
            }}
            className="h-10 w-full rounded-lg border border-garis bg-kayu px-3 text-[14px] text-krem focus:border-lampu focus:outline-none sm:w-64"
          >
            <option value="">Semua {PLAYABLE_GAMES.length} game</option>
            {SORTED_PLAYABLE_GAMES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-redup" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                subTab === 'global'
                  ? 'Cari nama penjaga di peringkat global…'
                  : 'Cari nama pemain atau judul game…'
              }
              aria-label="Cari nama pemain"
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
        </div>

        {subTab === 'global' && (
          <p className="text-[12px] text-redup">
            Peringkat global menghitung akumulasi pencapaian dan durasi bermain dari seluruh game.
          </p>
        )}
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

      {!data && !error && <p className="text-[14px] text-redup">Memuat papan rekor…</p>}

      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-70' : ''}`}>
          {subTab === 'scores' ? (
            <div className="rounded-xl bg-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-krem">
                  {selectedGame ? `Rekor ${selectedGame.title}` : 'Daftar Skor Pemain'}
                </h2>
                <span className="text-[13px] text-redup tabular-nums">
                  {num(filteredScores.length)} dari {num(rankedScores.length)} skor
                </span>
              </div>

              {filteredScores.length === 0 ? (
                <div className="mt-4 rounded-lg bg-kayu/50 p-6 text-center text-[14px] text-redup">
                  {rankedScores.length === 0
                    ? selectedGame
                      ? `Belum ada skor tercatat untuk ${selectedGame.title}.`
                      : 'Belum ada skor pemain yang tercatat.'
                    : 'Tidak ada skor yang cocok dengan pencarian.'}
                </div>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-[14px]">
                    <thead className="text-[13px] text-redup">
                      <tr>
                        <th className="py-2 pr-2 font-medium">#</th>
                        {!selectedGameId && <th className="px-2 py-2 font-medium">Game</th>}
                        <th className="px-2 py-2 font-medium">Pemain</th>
                        <th className="px-2 py-2 text-right font-medium">Pencapaian</th>
                        <th className="px-2 py-2 text-right font-medium">Durasi</th>
                        <th className="px-2 py-2 text-right font-medium">Waktu</th>
                        <th className="py-2 pl-2 text-right font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredScores.map(({ entry, rank }) => {
                        const game = GAME_BY_ID.get(entry.gameId);
                        const isDeleting = busyKey === entry.id;
                        return (
                          <tr key={entry.id} className="text-teks hover:bg-white/[0.02]">
                            <td className="py-2.5 pr-2 whitespace-nowrap tabular-nums">
                              <span
                                className={`inline-flex min-w-8 items-center justify-center rounded-md px-1.5 py-0.5 text-[12px] font-bold ${rankBadgeClass(
                                  rank
                                )}`}
                              >
                                #{rank}
                              </span>
                            </td>
                            {!selectedGameId && (
                              <td className="px-2 py-2.5">
                                <span className="flex items-center gap-2.5">
                                  {game && (
                                    <img
                                      src={thumb(game.coverImage)}
                                      alt=""
                                      className="hidden h-8 w-14 shrink-0 rounded object-cover sm:block"
                                    />
                                  )}
                                  <span className="max-w-[200px] truncate font-medium text-krem">
                                    {game?.title ?? entry.gameId}
                                  </span>
                                </span>
                              </td>
                            )}
                            <td className="max-w-[200px] px-2 py-2.5 font-semibold break-all text-krem">
                              {entry.playerName}
                            </td>
                            <td className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                              <span className="inline-flex items-center gap-1 rounded-md bg-panel2 px-2 py-0.5 text-[13px] font-semibold text-lampu">
                                <span aria-hidden="true">🏆</span>
                                {num(entry.achievementsCount)}
                              </span>
                            </td>
                            <td className="px-2 py-2.5 text-right whitespace-nowrap text-krem tabular-nums">
                              {formatDuration(entry.playtimeSeconds)}
                            </td>
                            <td className="px-2 py-2.5 text-right text-[13px] whitespace-nowrap text-redup tabular-nums">
                              {formatDateTime(entry.createdAt)}
                            </td>
                            <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleDeleteScore(entry)}
                                disabled={busyKey !== null}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-panel2 px-2.5 text-[12px] font-semibold text-teks hover:bg-cabe hover:text-white disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {isDeleting ? 'Menghapus…' : 'Hapus'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-krem">
                  Peringkat Global (Top 20 Penjaga)
                </h2>
                <span className="text-[13px] text-redup tabular-nums">
                  {num(filteredGlobal.length)} dari {num(rankedGlobal.length)} penjaga
                </span>
              </div>

              {filteredGlobal.length === 0 ? (
                <div className="mt-4 rounded-lg bg-kayu/50 p-6 text-center text-[14px] text-redup">
                  {rankedGlobal.length === 0
                    ? 'Belum ada pemain yang masuk peringkat global.'
                    : 'Tidak ada nama penjaga yang cocok dengan pencarian.'}
                </div>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-[14px]">
                    <thead className="text-[13px] text-redup">
                      <tr>
                        <th className="py-2 pr-2 font-medium">Peringkat</th>
                        <th className="px-2 py-2 font-medium">Penjaga</th>
                        <th className="px-2 py-2 text-right font-medium">Game Dimainkan</th>
                        <th className="px-2 py-2 text-right font-medium">Total Pencapaian</th>
                        <th className="py-2 pl-2 text-right font-medium">Total Waktu Main</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredGlobal.map(({ leader, rank }) => (
                        <tr
                          key={`${leader.playerName}-${rank}`}
                          className="text-teks hover:bg-white/[0.02]"
                        >
                          <td className="py-2.5 pr-2 whitespace-nowrap tabular-nums">
                            <span
                              className={`inline-flex min-w-8 items-center justify-center rounded-md px-1.5 py-0.5 text-[12px] font-bold ${rankBadgeClass(
                                rank
                              )}`}
                            >
                              #{rank}
                            </span>
                          </td>
                          <td className="max-w-[240px] px-2 py-2.5 font-semibold break-all text-krem">
                            {leader.playerName}
                          </td>
                          <td className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                            {num(leader.gamesCount)} game
                          </td>
                          <td className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                            <span className="inline-flex items-center gap-1 rounded-md bg-panel2 px-2 py-0.5 text-[13px] font-semibold text-lampu">
                              <span aria-hidden="true">🏆</span>
                              {num(leader.totalAchievements)}
                            </span>
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap text-krem tabular-nums">
                            {formatDuration(leader.totalPlaytimeSeconds)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminLeaderboardPanel;
