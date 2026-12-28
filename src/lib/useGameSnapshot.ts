import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Game } from '../types/game';
import { exportGameplaySnapshot } from './shareCard';
import { nightGame } from './useNightFrame';

// A capture belongs to one click in one player. Keep the timeout alive across
// HUD renders, and invalidate a stale answer on reload, close or game switch.
export function useGameSnapshot(
  frame: RefObject<HTMLIFrameElement | null>,
  game: Game | undefined,
  reload: number,
  notify: (message: string) => void,
  t: (id: string, en: string) => string,
) {
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const id = game?.id;
  useEffect(() => {
    setBusy(false);
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [id, reload]);
  const take = useCallback(() => {
    const recipient = frame.current?.contentWindow;
    if (!recipient || !game || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    const night = nightGame(game.playUrl);
    const done = (message: string) => {
      if (pending.current !== controller) return;
      pending.current = null;
      controller.abort();
      setBusy(false);
      notify(message);
    };
    const timeout = window.setTimeout(() => {
      done(t('Game ini tidak mendukung jepret langsung.', 'Direct capture is not supported by this game.'));
    }, 2500);
    const receive = async (event: MessageEvent) => {
      const data = event.data;
      if (event.source !== recipient || frame.current?.contentWindow !== recipient) return;
      if (data?.source !== 'warungindie-bridge' || data.type !== 'WI_SNAPSHOT_RESULT') return;
      if (night && (event.origin !== location.origin || data.gameId !== game.id)) return;
      controller.abort(); // one result per click, including while a native share sheet is open
      if (!data.ok || typeof data.dataUrl !== 'string' || (night && !data.dataUrl.startsWith('data:image/png;base64,'))) {
        done(t('Layar game belum bisa dijepret saat ini.', 'Cannot capture snapshot right now.'));
        return;
      }
      const mode = await exportGameplaySnapshot(data.dataUrl, game);
      done(mode === 'shared'
        ? t('Momen dibagikan!', 'Moment shared!')
        : mode === 'downloaded'
          ? t('Momen disimpan (PNG)!', 'Moment saved (PNG)!')
          : mode === 'cancelled'
            ? t('Batal berbagi.', 'Sharing cancelled.')
            : t('Gagal menyimpan momen.', 'Failed to save moment.'));
    };
    window.addEventListener('message', receive);
    controller.signal.addEventListener('abort', () => {
      clearTimeout(timeout);
      window.removeEventListener('message', receive);
    }, { once: true });
    recipient.postMessage({ target: 'warungindie-bridge', type: 'WI_CAPTURE_SNAPSHOT' }, night ? location.origin : '*');
  }, [frame, game, notify, t]);
  return [busy, take] as const;
}
