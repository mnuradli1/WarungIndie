import React from 'react';
import { Play, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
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
    launchWebGame,
    toggleWishlist,
    libraryTab: tab,
    navigateLibrary,
    navigateWishlist,
    navigateStore,
    getGameAchievementProgress,
  } = useStore();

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

  const tabClass = (active: boolean) =>
    `h-11 rounded-full px-5 text-[15px] font-semibold transition ${
      active ? 'bg-krem text-malam' : 'bg-panel text-teks hover:bg-panel2 hover:text-krem'
    }`;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-papan text-[36px] leading-none text-krem md:text-[46px]">Pustakamu</h1>
        <div className="flex gap-2">
          <button onClick={navigateLibrary} aria-pressed={tab === 'pustaka'} className={tabClass(tab === 'pustaka')}>
            Pustaka
          </button>
          <button onClick={navigateWishlist} aria-pressed={tab === 'wishlist'} className={tabClass(tab === 'wishlist')}>
            Wishlist ({saved.length})
          </button>
        </div>
      </div>

      {tab === 'wishlist' ? (
        saved.length === 0 ? (
          <div className="rounded-2xl bg-panel p-8 text-center">
            <p className="text-[18px] font-bold text-krem">Wishlist kamu masih kosong</p>
            <p className="mt-1 text-[15px] text-teks">Buka halaman game, lalu tekan Wishlist untuk menyimpannya.</p>
            <button onClick={navigateStore} className="btn-main mt-5 h-11 rounded-full px-6 text-[15px] font-bold">
              Lihat semua game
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
                  title="Hapus dari wishlist"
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
          {played.length > 0 && (
            <section>
              <dl className="mb-8 grid grid-cols-3 gap-3 rounded-2xl bg-panel p-4 md:p-6">
                {[
                  ['Waktu main', formatPlaytime(totalSeconds)],
                  ['Game dicoba', `${played.length} dari ${games.length}`],
                  ['Pencapaian', `${unlocked} dari ${total}`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[12px] text-redup sm:text-[13px] md:text-[15px]">{label}</dt>
                    <dd className="mt-1 text-[15px] leading-tight font-bold text-krem sm:text-[18px] md:text-[28px]">{value}</dd>
                  </div>
                ))}
              </dl>
              <h2 className={H2}>Sudah kamu mainkan</h2>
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
                            {ach.unlocked} dari {ach.total} pencapaian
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
              <h2 className={H2}>{played.length ? 'Belum kamu coba' : 'Belum ada yang dimainkan'}</h2>
              <p className="mt-1 mb-5 text-[15px] text-teks">
                {played.length
                  ? `Masih ada ${fresh.length} game yang menunggu.`
                  : 'Pilih satu untuk mulai. Waktu main dan pencapaianmu akan tercatat di sini.'}
              </p>
              <div className={GRID}>
                {fresh.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
