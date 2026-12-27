import { useEffect, useRef } from 'react';

interface GamepadNavOptions {
  disabled?: boolean;
  onBack?: () => void;
  onConnected?: (name: string) => void;
}

/**
 * Navigasi etalase WarungIndie memakai gamepad/controller (D-pad / stick kiri + tombol A & B).
 * Tidak menjalankan polling sama sekali sampai ada controller yang benar-benar terhubung.
 */
export function useGamepadNav({ disabled = false, onBack, onConnected }: GamepadNavOptions) {
  const onBackRef = useRef(onBack);
  const onConnectedRef = useRef(onConnected);
  const disabledRef = useRef(disabled);
  onBackRef.current = onBack;
  onConnectedRef.current = onConnected;
  disabledRef.current = disabled;

  useEffect(() => {
    if (typeof window === 'undefined' || !('getGamepads' in navigator)) return;

    let rafId = 0;
    let active = false;
    let lastMove = 0;
    let prevA = false;
    let prevB = false;

    const getTargets = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(
          'main a[href], main button:not([disabled]), header button:not([disabled])'
        )
      ).filter((el) => el.offsetParent !== null && el.getBoundingClientRect().width > 0);

    const moveFocus = (dx: number, dy: number) => {
      const targets = getTargets();
      if (targets.length === 0) return;
      const current = document.activeElement as HTMLElement | null;
      if (!current || !targets.includes(current)) {
        targets[0].focus();
        targets[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      const curRect = current.getBoundingClientRect();
      const cx = curRect.left + curRect.width / 2;
      const cy = curRect.top + curRect.height / 2;

      let best: HTMLElement | null = null;
      let bestScore = Infinity;

      for (const el of targets) {
        if (el === current) continue;
        const r = el.getBoundingClientRect();
        const ex = r.left + r.width / 2;
        const ey = r.top + r.height / 2;
        const vx = ex - cx;
        const vy = ey - cy;

        if (dx > 0 && vx <= 8) continue;
        if (dx < 0 && vx >= -8) continue;
        if (dy > 0 && vy <= 8) continue;
        if (dy < 0 && vy >= -8) continue;

        const primary = dx !== 0 ? Math.abs(vx) : Math.abs(vy);
        const cross = dx !== 0 ? Math.abs(vy) : Math.abs(vx);
        const score = primary + cross * 2.4;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }

      if (best) {
        best.focus();
        best.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };

    const tick = () => {
      if (!active) return;
      if (!disabledRef.current) {
        const pads = navigator.getGamepads?.() ?? [];
        const pad = Array.from(pads).find((p) => p && p.connected);
        if (pad) {
          const now = performance.now();
          const ax = pad.axes[0] ?? 0;
          const ay = pad.axes[1] ?? 0;
          const left = pad.buttons[14]?.pressed || ax < -0.55;
          const right = pad.buttons[15]?.pressed || ax > 0.55;
          const up = pad.buttons[12]?.pressed || ay < -0.55;
          const down = pad.buttons[13]?.pressed || ay > 0.55;

          if ((left || right || up || down) && now - lastMove > 180) {
            lastMove = now;
            if (right) moveFocus(1, 0);
            else if (left) moveFocus(-1, 0);
            else if (down) moveFocus(0, 1);
            else if (up) moveFocus(0, -1);
          }

          const aNow = Boolean(pad.buttons[0]?.pressed);
          const bNow = Boolean(pad.buttons[1]?.pressed);
          if (aNow && !prevA) {
            const focused = document.activeElement as HTMLElement | null;
            if (focused && (focused.tagName === 'BUTTON' || focused.tagName === 'A')) {
              focused.click();
            }
          }
          if (bNow && !prevB) {
            onBackRef.current?.();
          }
          prevA = aNow;
          prevB = bNow;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const startPolling = () => {
      if (active) return;
      active = true;
      rafId = requestAnimationFrame(tick);
    };

    const onGamepadConnected = (e: GamepadEvent) => {
      onConnectedRef.current?.(e.gamepad.id);
      startPolling();
    };

    const onGamepadDisconnected = () => {
      const stillAny = Array.from(navigator.getGamepads?.() ?? []).some((p) => p && p.connected);
      if (!stillAny) {
        active = false;
        cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('gamepadconnected', onGamepadConnected);
    window.addEventListener('gamepaddisconnected', onGamepadDisconnected);
    if (Array.from(navigator.getGamepads?.() ?? []).some((p) => p && p.connected)) {
      startPolling();
    }

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', onGamepadConnected);
      window.removeEventListener('gamepaddisconnected', onGamepadDisconnected);
    };
  }, []);
}
