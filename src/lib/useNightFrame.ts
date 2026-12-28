import { useEffect, useRef, type RefObject } from 'react';

// Only the first 16 games implement the pause / resume contract. The other
// catalog entries keep their existing iframe size, clock and shortcut behavior.
export function nightGame(url?: string) {
  return /^\/games\/gamehorror2\/(?:0[1-9]|1[0-6])-/.test(url ?? '');
}

export function useNightFrame(
  ref: RefObject<HTMLIFrameElement | null>,
  enabled: boolean,
  covered: boolean,
) {
  const held = useRef(false);
  const refresh = useRef<() => void>(() => {});
  const overlay = useRef(covered);
  overlay.current = covered;

  useEffect(() => {
    const frame = ref.current;
    held.current = false;
    if (!enabled || !frame) return;
    let inView = true;
    let hadFocus = false;
    const update = () => {
      const hold = overlay.current || !inView || document.hidden;
      if (hold === held.current) return;
      if (hold) hadFocus = document.activeElement === frame || overlay.current;
      held.current = hold;
      frame.contentWindow?.postMessage({ type: 'WARUNGINDIE_PAUSE', paused: hold }, location.origin);
      if (!hold && hadFocus && !document.hidden) {
        const active = document.activeElement;
        if (active === document.body || active === frame || !active?.isConnected) {
          frame.focus({ preventScroll: true });
        }
      }
    };
    refresh.current = update;
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio <= .15) inView = false;
      if (entry.intersectionRatio >= .5) inView = true;
      update();
    }, { threshold: [0, .15, .5] });
    observer?.observe(frame);
    document.addEventListener('visibilitychange', update);
    const loaded = () => { held.current = false; update(); };
    frame.addEventListener('load', loaded);
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
      frame.removeEventListener('load', loaded);
      refresh.current = () => {};
      held.current = false;
    };
  }, [enabled, ref]);
  useEffect(() => { refresh.current(); }, [covered]);
  return held;
}
