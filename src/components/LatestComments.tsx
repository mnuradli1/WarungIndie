import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { fetchLatestComments } from '../lib/communityApi';
import type { GameReview } from '../types/game';
import { thumb } from '../lib/thumb';
import { GameLink } from './GameLink';

/** Komentar terbaru dari semua game. Tidak tampil kalau belum ada. */
export const LatestComments: React.FC = () => {
  const { games, t } = useStore();
  const [items, setItems] = useState<GameReview[]>([]);

  useEffect(() => {
    let active = true;
    fetchLatestComments().then((list) => active && setItems(list));
    return () => {
      active = false;
    };
  }, []);

  const shown = items
    .flatMap((c) => {
      const game = games.find((g) => g.id === c.gameId);
      return game ? [{ c, game }] : [];
    })
    .slice(0, 6);
  if (shown.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 font-papan text-[26px] leading-tight text-krem md:text-[32px]">
        {t('Obrolan warung', 'Community chatter')}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ c, game }) => (
          <li key={c.id}>
            <GameLink
              slug={game.slug}
              className="flex h-full flex-col justify-between gap-4 rounded-xl bg-panel p-4 transition hover:bg-panel2"
            >
              <span className="line-clamp-4 text-[16px] leading-relaxed wrap-anywhere text-krem">
                {/^\s*\[spoiler\]/i.test(c.content)
                  ? t(
                      '⚠️ Komentar mengandung spoiler — ketuk untuk membacanya di halaman game.',
                      '⚠️ Spoiler comment — tap to reveal on the game page.'
                    )
                  : c.content}
              </span>
              <span className="flex items-center gap-3 text-[14px] text-redup">
                <img src={thumb(game.coverImage)} alt="" loading="lazy" className="h-9 w-14 rounded-md object-cover" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-teks">{c.author}</span>
                  <span className="block truncate">{t('tentang', 'about')} {game.title}</span>
                </span>
              </span>
            </GameLink>
          </li>
        ))}
      </ul>
    </section>
  );
};
