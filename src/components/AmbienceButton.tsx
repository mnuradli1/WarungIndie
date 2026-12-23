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
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold transition ${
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
      Suasana
    </button>
  );
};
