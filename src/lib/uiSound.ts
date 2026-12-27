/** Efek suara antarmuka bergaya konsol/Steam & haptik lembut untuk HP. */

const UI_SFX_KEY = 'warungindie_ui_sfx_v1';

export function isUiSoundEnabled(): boolean {
  try {
    return localStorage.getItem(UI_SFX_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setUiSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(UI_SFX_KEY, enabled ? 'on' : 'off');
  } catch {
    // ignore storage errors
  }
}

/** Getaran mikro lembut pada HP saat aksi penting (wishlist, pencapaian, ganti game). */
export function triggerHaptic(pattern: number | number[] = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // unsupported browser
  }
}

/** Chime harmonik hangat khas pembukaan pencapaian (Steam/Xbox feel) lewat Web Audio API. */
export function playAchievementChime(rarity: 'Umum' | 'Langka' | 'Epik' | 'Legendaris' = 'Umum'): void {
  triggerHaptic([16, 40, 22]);
  if (!isUiSoundEnabled()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      rarity === 'Legendaris'
        ? [523.25, 659.25, 783.99, 1046.5]
        : rarity === 'Epik'
          ? [493.88, 622.25, 739.99, 987.77]
          : [440, 554.37, 659.25];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      const t0 = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // autoplay policy or unsupported environment
  }
}

/** Klik halus untuk aksi wishlist/pin. */
export function playSoftPop(positive = true): void {
  triggerHaptic(10);
  if (!isUiSoundEnabled()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(positive ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(positive ? 740 : 240, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 250);
  } catch {
    // ignore
  }
}
