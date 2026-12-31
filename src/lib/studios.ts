import type { Game } from '../types/game.ts';

export interface StudioProfile {
  slug: string;
  name: string;
  bio: string;
  supportUrl?: string;
  supportLabel?: string;
  gameCount: number;
}

const STUDIO_META: Record<string, { bio: string; supportUrl?: string; supportLabel?: string }> = {
  'senju-studio': {
    bio: 'Studio indie Indonesia pembuat koleksi game browser WarungIndie, dari horor lokal dan Antologi Malam sampai game santai. Semua bisa dimainkan langsung tanpa install.',
  },
};

export function studioSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getStudios(games: Game[]): StudioProfile[] {
  const map = new Map<string, { name: string; count: number }>();
  for (const g of games) {
    const slug = studioSlug(g.developer);
    if (!slug) continue;
    const prev = map.get(slug);
    if (prev) prev.count += 1;
    else map.set(slug, { name: g.developer, count: 1 });
  }
  return [...map.entries()].map(([slug, { name, count }]) => ({
    slug,
    name,
    bio:
      STUDIO_META[slug]?.bio ??
      `Semua game karya ${name} yang bisa dimainkan di WarungIndie.`,
    supportUrl: STUDIO_META[slug]?.supportUrl,
    supportLabel: STUDIO_META[slug]?.supportLabel,
    gameCount: count,
  }));
}

export function findStudioBySlug(games: Game[], slug: string): StudioProfile | undefined {
  return getStudios(games).find((s) => s.slug === slug);
}
