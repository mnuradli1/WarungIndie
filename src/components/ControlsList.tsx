import React from 'react';
import type { Game } from '../types/game';

export const ControlsList: React.FC<{ game: Game; className?: string }> = ({ game, className = '' }) => (
  <dl className={`grid gap-x-8 gap-y-3 ${className}`}>
    {game.keymaps.map((km) => (
      <div key={km.key + km.action} className="flex items-start gap-3 text-[15px] leading-snug">
        <dt className="shrink-0">
          <kbd className="inline-block rounded-md border-b-2 border-garis bg-panel2 px-2 py-1 font-sans text-[13px] font-bold text-krem">
            {km.key}
          </kbd>
        </dt>
        <dd className="pt-0.5 text-teks">{km.action}</dd>
      </div>
    ))}
  </dl>
);
