import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Award, ChevronDown, Copy, Flame, Image as ImageIcon, Play, Upload, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { activeStreakCount } from '../lib/dailyChallenge';
import { computePlayerRank, computeSeriesProgress } from '../lib/playerRank';
import { exportProgressCode, importProgressCode } from '../lib/saveTransfer';
import { shareProfileCard } from '../lib/shareCard';
import { formatPlaytime } from '../lib/suggest';
import { thumb } from '../lib/thumb';
import { GameCard } from './GameCard';
import { GameLink } from './GameLink';

const H2 = 'font-papan text-[24px] leading-tight text-krem md:text-[30px]';
const GRID = 'grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-9';

export const LibraryView: React.FC = () => {
  const {
    games,
    library,
    wishlist,
    streak,
    launchWebGame,
    toggleWishlist,
    libraryTab: tab,
    navigateLibrary,
    navigateWishlist,
    navigateStore,
    getGameAchievementProgress,
    reloadPersistedProgress,
    showToast,
    lang,
    t,
  } = useStore();

  const [importText, setImportText] = useState('');
  const [transferMsg, setTransferMsg] = useState('');
  const [profileCardBusy, setProfileCardBusy] = useState(false);

  const time = (id: string) => library[id]?.playtimeSeconds ?? 0;
  const played = games
    .filter((g) => time(g.id) > 0)
    .sort((a, b) => (library[b.id].lastPlayedAt ?? '').localeCompare(library[a.id].lastPlayedAt ?? ''));
  const fresh = games.filter((g) => time(g.id) === 0);
  const saved = games.filter((g) => wishlist.includes(g.id));
  const totalSeconds = played.reduce((sum, g) => sum + time(g.id), 0);
  const progress = games.map((g) => getGameAchievementProgress(g.id));
  const unlocked = progress.reduce((sum, p) => sum + p.unlocked, 0);
  const total = progress.reduce((sum, p) => sum + p.total, 0);

  const currentStreak = activeStreakCount(streak);
  const rank = useMemo(
    () =>
      computePlayerRank({
        playedCount: played.length,
        unlockedAchievements: unlocked,
        totalMinutes: Math.floor(totalSeconds / 60),
        bestStreak: streak.best,
      }),
    [played.length, unlocked, totalSeconds, streak.best]
  );

  const seriesProgress = useMemo(
    () => computeSeriesProgress(games, new Set(played.map((g) => g.id))),
    [games, played]
  );

  const rankTitle = lang === 'en' ? rank.titleEn : rank.titleId;
  const nextRankTitle = lang === 'en' ? rank.nextTitleEn : rank.nextTitleId;

  const handleShareProfile = async () => {
    if (profileCardBusy) return;
    setProfileCardBusy(true);
    const mode = await shareProfileCard({
      rankTitle,
      playedCount: played.length,
      totalGames: games.length,
      unlockedCount: unlocked,
      totalAchievements: total,
      playtimeLabel: totalSeconds > 0 ? formatPlaytime(totalSeconds) : '0 mnt',
      bestStreak: Math.max(currentStreak, streak.best),
    });
    setProfileCardBusy(false);
    showToast(
      mode === 'shared'
        ? t('Kartu Profil dibagikan!', 'Profile card shared!')
        : mode === 'downloaded'
          ? t('Kartu Profil diunduh (PNG)!', 'Profile card downloaded (PNG)!')
          : t('Gagal membuat Kartu Profil.', 'Failed to create profile card.')
    );
  };

  const handleExport = async () => {
    const { code, gameSaveCount } = exportProgressCode();
    try {
      await navigator.clipboard.writeText(code);
      showToast(t(`Kode progres disalin (${gameSaveCount} simpanan game)`, `Progress code copied (${gameSaveCount} game saves)`));
      setTransferMsg(
        t(
          `Kode progres berhasil disalin ke clipboard (${gameSaveCount} simpanan game). Tempel di perangkat lain.`,
          `Progress code copied to clipboard (${gameSaveCount} game saves). Paste it on another device.`
        )
      );
    } catch {
      setImportText(code);
      setTransferMsg(t('Salin kode yang muncul di kotak di bawah, lalu tempel di perangkat lain.', 'Copy the code below and paste it on another device.'));
    }
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const res = importProgressCode(importText);
    if (!res.ok) {
      setTransferMsg(res.error);
      return;
    }
    reloadPersistedProgress();
    setImportText('');
    setTransferMsg(
      t(
        `Progres berhasil dimuat (${res.gameSaveCount} simpanan game ikut dipulihkan).`,
        `Progress restored (${res.gameSaveCount} game saves recovered).`
      )
    );
    showToast(t('Progres berhasil dipulihkan!', 'Progress restored!'));
  };

  const tabClass = (active: boolean) =>
    `h-11 rounded-full px-5 text-[15px] font-semibold transition ${
      active ? 'bg-krem text-malam' : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
    }`;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-papan text-[36px] leading-none text-krem md:text-[46px]">
          {t('Pustakamu', 'Your Library')}
        </h1>
        <div className="flex gap-2">
          <button onClick={navigateLibrary} aria-pressed={tab === 'pustaka'} className={tabClass(tab === 'pustaka')}>
            {t('Pustaka', 'Library')}
          </button>
          <button onClick={navigateWishlist} aria-pressed={tab === 'wishlist'} className={tabClass(tab === 'wishlist')}>
            Wishlist ({saved.length})
          </button>
        </div>
      </div>

      {tab === 'wishlist' ? (
        saved.length === 0 ? (
          <div className="rounded-2xl bg-panel p-8 text-center">
            <p className="text-[18px] font-bold text-krem">
              {t('Wishlist kamu masih kosong', 'Your wishlist is empty')}
            </p>
            <p className="mt-1 text-[15px] text-teks">
              {t('Buka halaman game, lalu tekan Wishlist untuk menyimpannya.', 'Open any game page and tap Wishlist to save it for later.')}
            </p>
            <button onClick={navigateStore} className="btn-main mt-5 h-11 rounded-full px-6 text-[15px] font-bold">
              {t('Lihat semua game', 'Browse all games')}
            </button>
          </div>
        ) : (
          <div className={GRID}>
            {saved.map((g) => (
              <div key={g.id} className="relative">
                <GameCard game={g} />
                <button
                  onClick={() => toggleWishlist(g.id)}
                  aria-label={`Hapus ${g.title} dari wishlist`}
                  title={t('Hapus dari wishlist', 'Remove from wishlist')}
                  className="absolute top-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-kayu/85 text-krem hover:bg-cabe"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )
      ) : (
        <>
          {/* Profil Gelar Penjaga Malam & Progres Seri */}
          <section aria-label={t('Profil Penjaga Malam', 'Player rank')} className="rounded-2xl bg-panel p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold tracking-wide uppercase">
                  <span className="inline-flex items-center gap-1 text-lampu">
                    <Award className="h-4 w-4" />
                    {t('Gelar Penjaga Malam', 'Night Watch Rank')}
                  </span>
                  {currentStreak > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-cabe px-2 py-0.5 text-[11px] text-white">
                      <Flame className="h-3 w-3 fill-current" />
                      Streak {currentStreak} {t('malam', 'nights')}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-papan text-[30px] leading-tight text-krem md:text-[38px]">{rankTitle}</p>
                {nextRankTitle ? (
                  <p className="mt-1 text-[13px] text-redup">
                    {t(`Menuju gelar "${nextRankTitle}"`, `Next rank: "${nextRankTitle}"`)} · {rank.progressPercent}%
                  </p>
                ) : (
                  <p className="mt-1 text-[13px] text-lampu">
                    {t('Gelar tertinggi tercapai!', 'Maximum rank achieved!')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleShareProfile}
                disabled={profileCardBusy}
                className="btn-2 inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold disabled:opacity-50"
              >
                <ImageIcon className="h-4 w-4 text-lampu" />
                {profileCardBusy ? '…' : t('Kartu Profil (PNG)', 'Profile Card (PNG)')}
              </button>
            </div>

            <div className="mt-3 h-2 rounded-full bg-garis">
              <div
                className="h-full rounded-full bg-lampu transition-all duration-500"
                style={{ width: `${Math.max(4, rank.progressPercent)}%` }}
              />
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-kayu/60 p-3.5 md:p-4">
              {[
                [t('Waktu main', 'Playtime'), totalSeconds > 0 ? formatPlaytime(totalSeconds) : '0 mnt'],
                [t('Game dicoba', 'Games played'), `${played.length}/${games.length}`],
                [t('Pencapaian', 'Achievements'), `${unlocked}/${total}`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[12px] text-redup sm:text-[13px]">{label}</dt>
                  <dd className="mt-0.5 text-[16px] leading-tight font-bold text-krem sm:text-[20px] md:text-[24px]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {seriesProgress.map((sp) => (
                <div key={sp.id} className="rounded-xl bg-kayu/45 p-3">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="truncate font-semibold text-krem">{sp.name}</span>
                    <span className="shrink-0 text-redup tabular-nums">
                      {sp.played}/{sp.total}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-garis">
                    <div
                      className="h-full rounded-full bg-lampu"
                      style={{ width: `${(sp.played / Math.max(1, sp.total)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {played.length > 0 && (
            <section>
              <h2 className={H2}>{t('Sudah kamu mainkan', 'Recently played')}</h2>
              <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                {played.map((g) => {
                  const ach = getGameAchievementProgress(g.id);
                  return (
                    <li key={g.id} className="flex items-center gap-3 rounded-xl bg-panel p-2.5 pr-3.5">
                      <GameLink slug={g.slug} className="group flex min-w-0 flex-1 items-center gap-3">
                        <img src={thumb(g.coverImage)} alt="" className="h-14 w-22 shrink-0 rounded-lg object-cover sm:h-[72px] sm:w-28" />
                        <span className="min-w-0">
                          <span className="block truncate text-[16px] font-bold text-krem group-hover:text-lampu">
                            {g.title}
                          </span>
                          <span className="block text-[14px] text-redup">{formatPlaytime(time(g.id))}</span>
                          <span className="block text-[14px] text-redup">
                            {ach.unlocked} / {ach.total} {t('pencapaian', 'achievements')}
                          </span>
                        </span>
                      </GameLink>
                      <button
                        onClick={() => launchWebGame(g.id)}
                        aria-label={`Main ${g.title}`}
                        className="btn-main flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                      >
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {fresh.length > 0 && (
            <section>
              <h2 className={H2}>
                {played.length ? t('Belum kamu coba', 'Not yet played') : t('Belum ada yang dimainkan', 'No games played yet')}
              </h2>
              <p className="mt-1 mb-5 text-[15px] text-teks">
                {played.length
                  ? t(`Masih ada ${fresh.length} game yang menunggu.`, `${fresh.length} games are still waiting for you.`)
                  : t('Pilih satu untuk mulai. Waktu main dan pencapaianmu akan tercatat di sini.', 'Pick one to start. Playtime and achievements are tracked here automatically.')}
              </p>
              <div className={GRID}>
                {fresh.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            </section>
          )}

          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <ArrowLeftRight className="h-5 w-5 text-lampu" />
                {t('Pindahkan progres (HP ↔ PC)', 'Transfer progress (Mobile ↔ PC)')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-[14px] leading-relaxed text-teks">
              {t(
                'Tanpa akun atau login: salin kode progres dari perangkat ini, lalu tempel di perangkat lain untuk memindahkan waktu main, wishlist, pencapaian, streak, dan simpanan game.',
                'No login needed: copy your progress code from this device and paste it on another device to carry over playtime, wishlist, achievements, streak, and game saves.'
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold"
              >
                <Copy className="h-4 w-4" />
                {t('Salin kode progres', 'Copy progress code')}
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={3}
                placeholder={t('Tempel kode progres (diawali WI1:...) di sini untuk memulihkan', 'Paste progress code (starts with WI1:...) here to restore')}
                aria-label={t('Kode progres', 'Progress code')}
                className="w-full rounded-xl border border-garis bg-kayu px-3.5 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
              />
              <button
                type="button"
                onClick={handleImport}
                disabled={!importText.trim()}
                className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold disabled:opacity-40"
              >
                <Upload className="h-4 w-4" />
                {t('Muat kode progres', 'Restore progress')}
              </button>
              {transferMsg && <p className="text-[14px] text-lampu">{transferMsg}</p>}
            </div>
          </details>
        </>
      )}
    </div>
  );
};
