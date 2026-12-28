import type { Game } from '../types/game';
import { urlForPage } from './route';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

export interface ShareCardOptions {
  game: Game;
  playtimeMinutes?: number;
  achievementTitle?: string;
  unlockedCount?: number;
  totalAchievements?: number;
  streakDays?: number;
}

/**
 * Menghasilkan "Kartu Nyali" PNG (1080×608) bergaya WarungIndie untuk dibagikan ke
 * WhatsApp Status, IG Story, atau X. Menggunakan Web Share API file di HP, atau unduh PNG di PC.
 */
export async function shareKartuNyali(opts: ShareCardOptions): Promise<'shared' | 'downloaded' | 'failed'> {
  try {
    const W = 1080;
    const H = 608;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'failed';

    // Latar malam warung
    ctx.fillStyle = '#0f1512';
    ctx.fillRect(0, 0, W, H);

    // Cover game di latar belakang kanan
    const cover = await loadImage(opts.game.coverImage);
    if (cover) {
      const scale = Math.max(W / cover.width, H / cover.height);
      const dw = cover.width * scale;
      const dh = cover.height * scale;
      ctx.globalAlpha = 0.78;
      ctx.drawImage(cover, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Gradasi gelap hangat agar teks terbaca tajam
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgba(10, 14, 12, 0.96)');
    grad.addColorStop(0.55, 'rgba(15, 21, 18, 0.84)');
    grad.addColorStop(1, 'rgba(10, 14, 12, 0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Strip terpal merah-krem di sisi atas
    const stripeW = 45;
    for (let x = 0; x < W; x += stripeW) {
      ctx.fillStyle = (x / stripeW) % 2 === 0 ? '#a93a28' : '#e5d9c0';
      ctx.fillRect(x, 0, stripeW, 14);
    }

    // Label brand
    ctx.fillStyle = '#f5b13d';
    ctx.font = 'bold 26px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText('KARTU NYALI  •  WARUNGINDIE.COM', 58, 76);

    // Judul game
    ctx.fillStyle = '#f3ead9';
    ctx.font = 'bold 64px "Protest Guerrilla", "Arial Black", sans-serif';
    const titleLines = wrapLines(ctx, opts.game.title, 760, 2);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, 58, 166 + idx * 72);
    });

    const bodyTop = 166 + titleLines.length * 72 + 12;

    // Sorotan pencapaian / durasi / tingkat seram
    const headline = opts.achievementTitle
      ? `Pencapaian terbuka: "${opts.achievementTitle}"`
      : opts.playtimeMinutes && opts.playtimeMinutes > 0
        ? `Bertahan ${opts.playtimeMinutes} menit di malam ini`
        : `Tingkat seram ${opts.game.scareLevel}/5 • Siap uji nyali di browser`;

    ctx.fillStyle = '#ffc766';
    ctx.font = 'bold 30px "Averia Sans Libre", Arial, sans-serif';
    wrapLines(ctx, headline, 860, 2).forEach((line, i) => {
      ctx.fillText(line, 58, bodyTop + i * 40);
    });

    // Pil statistik ringkas
    const pills: string[] = [
      `Seram ${opts.game.scareLevel}/5`,
      opts.game.estimatedDuration,
    ];
    if (opts.totalAchievements && opts.totalAchievements > 0) {
      pills.push(`Pencapaian ${opts.unlockedCount ?? 0}/${opts.totalAchievements}`);
    }
    if (opts.streakDays && opts.streakDays > 0) {
      pills.push(`Streak ${opts.streakDays} malam`);
    }

    let px = 58;
    const py = H - 154;
    ctx.font = 'bold 22px "Averia Sans Libre", Arial, sans-serif';
    for (const label of pills) {
      const tw = ctx.measureText(label).width;
      const bw = tw + 36;
      if (px + bw > W - 58) break;
      ctx.fillStyle = 'rgba(26, 35, 30, 0.92)';
      ctx.strokeStyle = 'rgba(245, 177, 61, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, bw, 46, 23);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f3ead9';
      ctx.fillText(label, px + 18, py + 31);
      px += bw + 14;
    }

    // Footer ajakan
    ctx.fillStyle = '#a8a396';
    ctx.font = '22px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText('Main gratis langsung di browser tanpa install:', 58, H - 72);
    ctx.fillStyle = '#f5b13d';
    ctx.font = 'bold 24px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText(`warungindie.com${urlForPage(`#game/${opts.game.slug}`)}`, 58, H - 38);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return 'failed';

    const filename = `kartu-nyali-${opts.game.slug}.png`;
    const file = new File([blob], filename, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `Kartu Nyali — ${opts.game.title}`,
          text: `${headline}. Berani coba di https://warungindie.com${urlForPage(`#game/${opts.game.slug}`)}`,
        });
        return 'shared';
      } catch {
        // Pengguna membatalkan atau share file tidak didukung -> lanjut unduh PNG
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}

export async function shareProfileCard(opts: {
  rankTitle: string;
  playedCount: number;
  totalGames: number;
  unlockedCount: number;
  totalAchievements: number;
  playtimeLabel: string;
  bestStreak: number;
}): Promise<'shared' | 'downloaded' | 'failed'> {
  try {
    const W = 1080;
    const H = 608;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'failed';

    const bg = ctx.createRadialGradient(W * 0.5, -40, 40, W * 0.5, H * 0.5, W * 0.85);
    bg.addColorStop(0, '#3b2d17');
    bg.addColorStop(0.5, '#161f1a');
    bg.addColorStop(1, '#0a0e0c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const stripeW = 45;
    for (let x = 0; x < W; x += stripeW) {
      ctx.fillStyle = (x / stripeW) % 2 === 0 ? '#a93a28' : '#e5d9c0';
      ctx.fillRect(x, 0, stripeW, 14);
    }

    ctx.fillStyle = '#f5b13d';
    ctx.font = 'bold 26px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText('KARTU PENJAGA MALAM  •  WARUNGINDIE.COM', 64, 86);

    ctx.fillStyle = '#f3ead9';
    ctx.font = 'bold 76px "Protest Guerrilla", "Arial Black", sans-serif';
    ctx.fillText(opts.rankTitle, 64, 184);

    ctx.fillStyle = '#d8d1c2';
    ctx.font = '26px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText('Catatan nyali bermain game horor indie Indonesia di browser', 64, 234);

    const stats: Array<[string, string]> = [
      ['Game Dicoba', `${opts.playedCount} / ${opts.totalGames}`],
      ['Pencapaian', `${opts.unlockedCount} / ${opts.totalAchievements}`],
      ['Waktu Main', opts.playtimeLabel],
      ['Streak Terbaik', `${opts.bestStreak} malam`],
    ];

    const boxW = 224;
    const boxH = 140;
    stats.forEach(([label, val], idx) => {
      const bx = 64 + idx * (boxW + 18);
      const by = 288;
      ctx.fillStyle = 'rgba(26, 35, 30, 0.94)';
      ctx.strokeStyle = 'rgba(245, 177, 61, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a8a396';
      ctx.font = '21px "Averia Sans Libre", Arial, sans-serif';
      ctx.fillText(label, bx + 20, by + 44);

      ctx.fillStyle = '#f5b13d';
      ctx.font = 'bold 34px "Averia Sans Libre", Arial, sans-serif';
      ctx.fillText(val, bx + 20, by + 98);
    });

    ctx.fillStyle = '#a8a396';
    ctx.font = '22px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText('Uji nyalimu gratis tanpa install di:', 64, H - 72);
    ctx.fillStyle = '#f5b13d';
    ctx.font = 'bold 26px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText('https://warungindie.com', 64, H - 36);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return 'failed';
    const filename = 'kartu-penjaga-warungindie.png';
    const file = new File([blob], filename, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `Gelar ${opts.rankTitle} — WarungIndie`,
          text: `Gelarku di WarungIndie: ${opts.rankTitle} (${opts.playedCount} game dicoba, ${opts.unlockedCount} pencapaian)! Main gratis di https://warungindie.com`,
        });
        return 'shared';
      } catch {
        // fallback download
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}

export async function exportGameplaySnapshot(
  rawDataUrl: string,
  game: Game
): Promise<'shared' | 'downloaded' | 'cancelled' | 'failed'> {
  try {
    const img = await loadImage(rawDataUrl);
    if (!img) return 'failed';
    const W = Math.max(640, Math.min(1280, img.width));
    const barH = 56;
    const H = Math.round((img.height / Math.max(1, img.width)) * W) + barH;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'failed';

    ctx.fillStyle = '#0a0e0c';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H - barH);

    // Strip watermark tipis di bawah gambar
    ctx.fillStyle = '#0a0e0c';
    ctx.fillRect(0, H - barH, W, barH);
    ctx.fillStyle = '#f5b13d';
    ctx.font = 'bold 20px "Averia Sans Libre", Arial, sans-serif';
    ctx.fillText(`WARUNGINDIE.COM  •  ${game.title}`, 22, H - 20);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return 'failed';
    const filename = `momen-${game.slug}.png`;
    const file = new File([blob], filename, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `Momen ${game.title} — WarungIndie`,
          text: `Baru main ${game.title} di https://warungindie.com${urlForPage(`#game/${game.slug}`)}`,
        });
        return 'shared';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
        // fallback download
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}
