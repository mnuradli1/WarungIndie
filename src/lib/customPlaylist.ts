import type { Game } from '../types/game';

export interface CustomPlaylist {
  slugs: string[];
  curator: string;
  title: string;
}

export function readCustomPlaylistFromUrl(games: Game[]): CustomPlaylist | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('daftar');
  if (!raw) return null;
  const validSlugs = new Set(games.map((g) => g.slug));
  const slugs = Array.from(
    new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => validSlugs.has(s))
    )
  ).slice(0, 8);
  if (slugs.length === 0) return null;
  const curator = (params.get('oleh') || '').trim().slice(0, 32);
  const title = (params.get('judul') || '').trim().slice(0, 60);
  return { slugs, curator, title };
}

export function buildCustomPlaylistUrl(opts: {
  slugs: string[];
  curator?: string;
  title?: string;
}): string {
  const qs = new URLSearchParams();
  qs.set('daftar', opts.slugs.slice(0, 8).join(','));
  if (opts.curator?.trim()) qs.set('oleh', opts.curator.trim().slice(0, 32));
  if (opts.title?.trim()) qs.set('judul', opts.title.trim().slice(0, 60));
  return `https://warungindie.com/?${qs.toString()}`;
}
