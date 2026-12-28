import React, { useEffect, useState } from 'react';
import { CloudRain } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { setAmbience } from '../lib/ambience';

/** Suara hujan dan jangkrik. Diam sendiri saat game dibuka atau tab ditinggal. */
export const AmbienceButton: React.FC = () => {
  const { activePlayerGameId } = useStore();
  const [on, setOn] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const update = () => setAway(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  const playing = on && !away && !activePlayerGameId;
  useEffect(() => {
    setAmbience(playing);
    return () => setAmbience(false);
  }, [playing]);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Suara suasana malam"
      title="Suara hujan dan jangkrik"
      onClick={() => setOn(!on)}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full px-0 text-[14px] font-semibold transition sm:h-11 sm:w-auto sm:gap-2 sm:px-3.5 [@media(max-height:500px)]:h-9! [@media(max-height:500px)]:min-h-9! [@media(max-height:500px)]:w-9! [@media(max-height:500px)]:min-w-9! [@media(max-height:500px)]:px-0 ${
        on ? 'bg-lampu text-[#1c1305]' : 'bg-panel2 text-krem hover:bg-garis'
      }`}
    >
      {on ? (
        <span className="bunyi flex h-4 w-[18px] items-end justify-center gap-[3px]">
          <span className="h-3 w-1 rounded-sm bg-current" />
          <span className="h-4 w-1 rounded-sm bg-current" />
          <span className="h-2.5 w-1 rounded-sm bg-current" />
        </span>
      ) : (
        <CloudRain className="h-[18px] w-[18px]" />
      )}
      <span className="hidden sm:inline [@media(max-height:500px)]:hidden">Suasana</span>
    </button>
  );
};
