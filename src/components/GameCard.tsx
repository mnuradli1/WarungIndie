import React, { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NEWEST_GAME_ORDER } from '../data/games';
import { gameSummary } from '../data/gamesEn';
import { maxMinutes, suitsDevice, type Game } from '../types/game';
import { thumb, webpImg } from '../lib/thumb';
import { GameLink } from './GameLink';

const NEW_BADGE_IDS = new Set(NEWEST_GAME_ORDER.slice(0, 4));

export const GameCard: React.FC<{ game: Game }> = ({ game }) => {
  const { launchWebGame, liveGameStats, lang, t } = useStore();
  const [peek, setPeek] = useState(false);
  const mobile = suitsDevice(game, 'mobile');
  const desktop = suitsDevice(game, 'desktop');
  const minutes = maxMinutes(game);
  const second = game.screenshots[1]?.src;
  const plays = liveGameStats[game.id]?.plays ?? 0;
  const isNew = NEW_BADGE_IDS.has(game.id);
  const isHot = !isNew && plays >= 5;
  const isExternalOnly = game.playMode === 'external-web' && !game.playUrl && Boolean(game.externalPlayUrl);

  return (
    <article
      className="group relative flex flex-col"
      // Kursor di atas kartu mengintip isi gamenya; di layar sentuh tidak dimuat.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(true)}
    >
      <GameLink slug={game.slug} className="flex flex-1 flex-col">
        <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-kayu">
          <img src={thumb(game.coverImage)} alt="" loading="lazy" className="h-full w-full object-cover" />
          {peek && second && (
            <img
              src={webpImg(second)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          {(isNew || isHot) && (
            <span
              className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase shadow-sm ${
                isNew ? 'bg-cabe text-white' : 'bg-lampu text-[#1c1305]'
              }`}
            >
              {isNew ? t('Baru', 'New') : t('Ramai', 'Hot')}
            </span>
          )}
        </span>
        <span className="block pt-2.5 pr-11 sm:pr-13">
          <span className="line-clamp-2 text-[15px] leading-snug font-bold text-krem group-hover:text-lampu sm:text-[16px] md:text-[17px]">
            {game.title}
          </span>
          <span className="mt-0.5 block text-[13px] text-redup md:text-[14px]">
            {mobile && desktop ? t('PC dan HP', 'PC & Mobile') : mobile ? t('HP', 'Mobile') : 'PC'}
            {minutes ? (
              <span className="hidden min-[430px]:inline">
                {t(`, sampai ${minutes} menit`, `, up to ${minutes} min`)}
              </span>
            ) : null}
            {plays > 0 ? <span className="hidden sm:inline">{t(` · ${plays}× main`, ` · ${plays} plays`)}</span> : null}
          </span>
        </span>
        <span className="mt-1.5 hidden text-[14px] leading-snug text-teks sm:line-clamp-2">
          {gameSummary(game, lang)}
        </span>
      </GameLink>
      {/* Tombol menempel di sudut kanan bawah gambar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-video">
        {isExternalOnly ? (
          <a
            href={game.externalPlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka ${game.title} di situs developer`}
            title={`Buka ${game.title}`}
            className="btn-main pointer-events-auto absolute right-2 -bottom-5 flex h-10 w-10 items-center justify-center rounded-full ring-4 ring-malam sm:right-2.5 sm:-bottom-6 sm:h-12 sm:w-12"
          >
            <ExternalLink className="h-4 w-4 sm:h-5 sm:w-5" />
          </a>
        ) : (
          <button
            onClick={() => launchWebGame(game.id)}
            aria-label={`Main ${game.title}`}
            title={`Main ${game.title}`}
            className="btn-main pointer-events-auto absolute right-2 -bottom-5 flex h-10 w-10 items-center justify-center rounded-full ring-4 ring-malam sm:right-2.5 sm:-bottom-6 sm:h-12 sm:w-12"
          >
            <Play className="ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
          </button>
        )}
      </div>
    </article>
  );
};
