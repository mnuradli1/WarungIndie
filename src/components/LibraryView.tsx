import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  Check,
  ChevronDown,
  Cloud,
  Copy,
  Flame,
  Image as ImageIcon,
  ListPlus,
  LogIn,
  LogOut,
  Play,
  RefreshCw,
  Settings,
  Share2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AVATAR_EMOJIS, updateUserProfile } from '../lib/authApi';
import { buildCustomPlaylistUrl } from '../lib/customPlaylist';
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
const INPUT =
  'w-full rounded-xl border border-garis bg-kayu px-3.5 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]';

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
    user,
    openAuthModal,
    updateLocalUser,
    logoutAccount,
    syncCloudNow,
    cloudSyncStatus,
    cloudUpdatedAt,
  } = useStore();

  const [importText, setImportText] = useState('');
  const [transferMsg, setTransferMsg] = useState('');
  const [profileCardBusy, setProfileCardBusy] = useState(false);

  // Edit profil akun
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(user?.displayName ?? '');
  const [editEmoji, setEditEmoji] = useState(user?.avatarEmoji ?? '🕯️');
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState('');

  // Pembuat playlist rekomendasi pribadi
  const [playlistSlugs, setPlaylistSlugs] = useState<string[]>([]);
  const [playlistTitle, setPlaylistTitle] = useState('');
  const [playlistCurator, setPlaylistCurator] = useState(user?.displayName ?? '');

  useEffect(() => {
    if (user) {
      setEditName(user.displayName);
      setEditEmoji(user.avatarEmoji);
      if (!playlistCurator) setPlaylistCurator(user.displayName);
    }
  }, [user, playlistCurator]);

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

  const syncedTimeLabel = cloudUpdatedAt
    ? new Date(cloudUpdatedAt).toLocaleTimeString(lang === 'en' ? 'en-US' : 'id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editBusy) return;
    setEditBusy(true);
    setEditError('');
    const res = await updateUserProfile({
      displayName: editName.trim(),
      avatarEmoji: editEmoji,
      ...(newPw ? { currentPassword: curPw, newPassword: newPw } : {}),
    });
    setEditBusy(false);
    if ('error' in res) {
      setEditError(res.error);
      return;
    }
    updateLocalUser(res.user);
    setCurPw('');
    setNewPw('');
    setEditOpen(false);
    showToast(t('Profil diperbarui!', 'Profile updated!'));
  };

  const togglePlaylistSlug = (slug: string) => {
    setPlaylistSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 8) {
        showToast(t('Maksimal 8 game per playlist.', 'Maximum 8 games per playlist.'));
        return prev;
      }
      return [...prev, slug];
    });
  };

  const handleCopyPlaylist = async () => {
    if (playlistSlugs.length === 0) return;
    const url = buildCustomPlaylistUrl({
      slugs: playlistSlugs,
      curator: playlistCurator.trim() || user?.displayName || undefined,
      title: playlistTitle.trim() || undefined,
    });
    try {
      if (navigator.share) {
        await navigator.share({
          title: playlistTitle.trim() || t('Daftar Game Horor Pilihanku', 'My Horror Game Playlist'),
          url,
        });
        showToast(t('Tautan playlist dibagikan!', 'Playlist link shared!'));
        return;
      }
    } catch {
      // fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('Tautan playlist disalin! Kirim ke temanmu.', 'Playlist link copied! Share it with friends.'));
    } catch {
      showToast(url);
    }
  };

  const handleShareProfile = async () => {
    if (profileCardBusy) return;
    setProfileCardBusy(true);
    const mode = await shareProfileCard({
      rankTitle: user ? `${user.displayName} · ${rankTitle}` : rankTitle,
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
    <div className="space-y-8 md:space-y-10">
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

      {/* Kartu Akun & Cloud Sync */}
      <section aria-label={t('Akun & sinkronisasi cloud', 'Account and cloud sync')} className="rounded-2xl border border-lampu/25 bg-panel p-5">
        {user ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-kayu text-[28px] ring-2 ring-lampu/40">
                  {user.avatarEmoji}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[20px] font-bold text-krem">{user.displayName}</p>
                  <p className="truncate text-[13px] text-redup">
                    @{user.username} · {user.email}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-lampu">
                    <Cloud className="h-3.5 w-3.5" />
                    {cloudSyncStatus === 'syncing'
                      ? t('Sedang menyinkronkan ke cloud…', 'Syncing to cloud…')
                      : syncedTimeLabel
                        ? t(`Tersinkron ke cloud (${syncedTimeLabel})`, `Synced to cloud (${syncedTimeLabel})`)
                        : t('Sinkronisasi cloud aktif', 'Cloud sync enabled')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void syncCloudNow(false)}
                  disabled={cloudSyncStatus === 'syncing'}
                  className="btn-2 inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 text-lampu ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  {t('Sinkronkan', 'Sync now')}
                </button>
                <button
                  type="button"
                  onClick={() => setEditOpen((v) => !v)}
                  className="btn-2 inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold"
                >
                  <Settings className="h-3.5 w-3.5" />
                  {t('Edit profil', 'Edit profile')}
                </button>
                <button
                  type="button"
                  onClick={() => void logoutAccount()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-kayu px-3.5 text-[13px] font-semibold text-[#ff9d8f] hover:bg-panel2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t('Keluar', 'Log out')}
                </button>
              </div>
            </div>

            {editOpen && (
              <form onSubmit={handleSaveProfile} className="mt-4 space-y-3 border-t border-garis/40 pt-4">
                <div>
                  <span className="mb-1.5 block text-[13px] font-semibold text-redup">
                    {t('Ikon profil', 'Profile icon')}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEditEmoji(em)}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-[18px] ${
                          editEmoji === em ? 'bg-lampu ring-2 ring-krem' : 'bg-kayu hover:bg-panel2'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-redup">
                      {t('Nama tampilan', 'Display name')}
                    </label>
                    <input
                      required
                      minLength={2}
                      maxLength={32}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-redup">
                      {t('Sandi lama (opsional)', 'Current password (optional)')}
                    </label>
                    <input
                      type="password"
                      value={curPw}
                      onChange={(e) => setCurPw(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-redup">
                      {t('Sandi baru (min 8 huruf)', 'New password (min 8 chars)')}
                    </label>
                    <input
                      type="password"
                      minLength={8}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT}
                    />
                  </div>
                </div>
                {editError && (
                  <p role="alert" className="text-[13px] text-[#ffb4a8]">
                    {editError}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={editBusy}
                    className="btn-main h-10 rounded-full px-5 text-[13px] font-bold disabled:opacity-50"
                  >
                    {editBusy ? t('Menyimpan…', 'Saving…') : t('Simpan perubahan', 'Save changes')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="btn-2 h-10 rounded-full px-4 text-[13px] font-semibold"
                  >
                    {t('Batal', 'Cancel')}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-lampu uppercase">
                <Cloud className="h-4 w-4" />
                {t('Cloud Save WarungIndie', 'WarungIndie Cloud Save')}
              </p>
              <h2 className="mt-1 text-[18px] font-bold text-krem">
                {t('Simpan progres otomatis antara HP & PC', 'Sync your progress automatically across devices')}
              </h2>
              <p className="mt-1 text-[14px] text-teks">
                {t(
                  'Buat akun gratis agar waktu main, wishlist, pencapaian, streak harian, dan simpanan game ikut terbawa di perangkat mana pun.',
                  'Create a free account so your playtime, wishlist, achievements, daily streak, and game saves follow you everywhere.'
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold"
              >
                <UserPlus className="h-4 w-4" />
                {t('Daftar gratis', 'Sign up free')}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold"
              >
                <LogIn className="h-4 w-4" />
                {t('Masuk', 'Log in')}
              </button>
            </div>
          </div>
        )}
      </section>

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

          {/* Pembuat Playlist Rekomendasi Pribadi */}
          <details className="group rounded-2xl bg-panel p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[17px] font-bold text-krem [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <ListPlus className="h-5 w-5 text-lampu" />
                {t('Buat & bagikan playlist horor pilihanmu', 'Create & share a custom horror playlist')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-2.5 text-[14px] text-teks">
              {t(
                'Pilih sampai 8 game favoritmu, beri judul, lalu bagikan 1 tautan singkat ke teman atau penonton stream-mu.',
                'Pick up to 8 favorites, give it a title, and share a single link with friends or viewers.'
              )}
            </p>
            <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                maxLength={60}
                value={playlistTitle}
                onChange={(e) => setPlaylistTitle(e.target.value)}
                placeholder={t('Judul daftar (mis. Top 5 Horor Terseram)', 'Playlist title (e.g. Top 5 Scariest)')}
                className={INPUT}
              />
              <input
                type="text"
                maxLength={32}
                value={playlistCurator}
                onChange={(e) => setPlaylistCurator(e.target.value)}
                placeholder={t('Namamu (opsional)', 'Your name (optional)')}
                className={INPUT}
              />
            </div>
            <div className="mt-3 flex max-h-52 flex-wrap gap-1.5 overflow-y-auto rounded-xl bg-kayu/60 p-3">
              {games.map((g) => {
                const picked = playlistSlugs.includes(g.slug);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => togglePlaylistSlug(g.slug)}
                    aria-pressed={picked}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition ${
                      picked
                        ? 'bg-lampu text-[#1c1305]'
                        : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
                    }`}
                  >
                    {picked && <Check className="h-3.5 w-3.5" />}
                    {g.title}
                  </button>
                );
              })}
            </div>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] text-redup">
                {playlistSlugs.length}/8 {t('game dipilih', 'games selected')}
              </span>
              <div className="flex gap-2">
                {playlistSlugs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPlaylistSlugs([])}
                    className="btn-2 h-10 rounded-full px-4 text-[13px] font-semibold"
                  >
                    {t('Reset', 'Clear')}
                  </button>
                )}
                <button
                  type="button"
                  disabled={playlistSlugs.length === 0}
                  onClick={handleCopyPlaylist}
                  className="btn-main inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-bold disabled:opacity-40"
                >
                  <Share2 className="h-4 w-4" />
                  {t('Bagikan tautan playlist', 'Share playlist link')}
                </button>
              </div>
            </div>
          </details>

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
                {t('Pindahkan progres manual (kode WI1:)', 'Manual progress transfer (WI1: code)')}
              </span>
              <ChevronDown className="h-5 w-5 text-redup transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-[14px] leading-relaxed text-teks">
              {t(
                'Tanpa akun pun kamu tetap bisa memindahkan progres: salin kode dari perangkat ini, lalu tempel di perangkat lain.',
                'Even without an account, you can transfer progress: copy your code here and paste it on another device.'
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
