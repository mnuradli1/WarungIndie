import React from 'react';
import type { Game } from '../types/game';

export const ControlsList: React.FC<{ game: Game; className?: string; touch?: boolean }> = ({ game, className = '', touch = false }) => (
  <dl className={`grid gap-x-8 gap-y-3 ${className}`}>
    {game.keymaps.map((km) => (
      <div key={km.key + km.action} className="flex items-start gap-3 text-[15px] leading-snug">
        <dt className={km.touchKey ? 'max-w-[44%] shrink-0' : 'shrink-0'}>
          <kbd className="inline-block max-w-full rounded-md border-b-2 border-garis bg-panel2 px-2 py-1 font-sans text-[13px] font-bold text-krem">
            {touch && km.touchKey ? km.touchKey : km.key}
          </kbd>
        </dt>
        <dd className="pt-0.5 text-teks">{km.action}</dd>
      </div>
    ))}
  </dl>
);
