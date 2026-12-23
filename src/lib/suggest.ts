import { suitsDevice, type Game } from '../types/game';

/** Saran game berikutnya: yang cocok di perangkat ini dan belum dimainkan lebih dulu. */
export function suggestGames(
  games: Game[],
  playtime: (id: string) => number,
  device: 'mobile' | 'desktop',
  exceptId: string,
  count: number
): Game[] {
  const start = games.findIndex((g) => g.id === exceptId) + 1;
  // Mulai dari game sesudahnya, supaya saran tiap halaman berbeda.
  return [...games.slice(start), ...games.slice(0, start)]
    .filter((g) => g.id !== exceptId)
    .map((g) => ({ g, score: Number(suitsDevice(g, device)) * 2 + Number(playtime(g.id) < 60) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((x) => x.g);
}

export function formatPlaytime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} detik`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} menit`;
  return `${(mins / 60).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jam`;
}
