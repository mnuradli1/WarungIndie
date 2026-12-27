import { maxMinutes, suitsDevice, type Game } from '../types/game.ts';

export type CatalogFilter =
  | 'all'
  | 'mobile'
  | 'desktop'
  | 'both'
  | '3d'
  | 'cctv'
  | 'story'
  | 'short'
  | 'easy';

export type CatalogSort = 'newest' | 'popular' | 'device' | 'short' | 'az';

export interface CuratedCollection {
  slug: string;
  filter: CatalogFilter;
  title: string;
  heading: string;
  description: string;
  shortLabel: string;
}

const is3DGame = (g: Game) =>
  /3d|first-person|fps|webgl|three/i.test([g.specs.engine, ...g.genres, ...g.tags, g.subtitle].join(' '));

const isCctvGame = (g: Game) =>
  /cctv|pantau|kamera|ronda|radio|radar|lidar|sight/i.test(
    [g.title, g.subtitle, ...g.genres, ...g.tags].join(' ')
  );

const isStoryAudioGame = (g: Game) =>
  /cerita|narasi|chat|hp|audio|suara|bisik|ritual|wayang|telepon|kaset|co-op|coop/i.test(
    [g.title, g.subtitle, ...g.genres, ...g.tags].join(' ')
  );

export const CATALOG_FILTERS: Array<{
  id: CatalogFilter;
  label: string;
  labelEn: string;
  match: (g: Game) => boolean;
}> = [
  { id: 'all', label: 'Semua', labelEn: 'All', match: () => true },
  { id: 'mobile', label: 'Cocok di HP', labelEn: 'Mobile-friendly', match: (g) => suitsDevice(g, 'mobile') },
  { id: 'desktop', label: 'Cocok di PC', labelEn: 'PC-friendly', match: (g) => suitsDevice(g, 'desktop') },
  { id: 'both', label: 'HP & PC', labelEn: 'Mobile & PC', match: (g) => Boolean(g.bothDevices) },
  { id: '3d', label: '3D & Eksplorasi', labelEn: '3D & Exploration', match: is3DGame },
  { id: 'cctv', label: 'CCTV & Pantau', labelEn: 'CCTV & Watch', match: isCctvGame },
  { id: 'story', label: 'Cerita & Audio', labelEn: 'Story & Audio', match: isStoryAudioGame },
  { id: 'short', label: 'Main singkat', labelEn: 'Quick play', match: (g) => (maxMinutes(g) ?? 99) <= 20 },
  {
    id: 'easy',
    label: 'Lebih gampang',
    labelEn: 'Easier',
    match: (g) => g.difficultyLabel === 'Santai' || g.difficultyLabel === 'Sedang',
  },
];

export function matchCatalogFilter(filter: CatalogFilter, g: Game): boolean {
  const entry = CATALOG_FILTERS.find((f) => f.id === filter);
  return entry ? entry.match(g) : true;
}

export const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    slug: 'horor-hp',
    filter: 'mobile',
    title: 'Game Horor HP di Browser Gratis',
    heading: 'Game horor nyaman di HP',
    description:
      'Kumpulan game horor indie Indonesia yang dirancang khusus untuk layar sentuh HP. Langsung main di browser tanpa install.',
    shortLabel: 'Horor HP',
  },
  {
    slug: 'horor-3d-browser',
    filter: '3d',
    title: 'Game Horor 3D Langsung di Browser',
    heading: 'Horor 3D & eksplorasi di browser',
    description:
      'Jelajahi kebun binatang angker, terowongan tua, pabrik gula, hingga Jakarta yang mencekam dalam grafis 3D langsung dari browser.',
    shortLabel: 'Horor 3D',
  },
  {
    slug: 'horor-singkat',
    filter: 'short',
    title: 'Game Horor Singkat di Bawah 20 Menit',
    heading: 'Horor singkat untuk sekali duduk',
    description:
      'Pilihan game horor browser berdurasi singkat (10–20 menit) yang cocok dimainkan malam hari tanpa komitmen panjang.',
    shortLabel: 'Main Singkat',
  },
  {
    slug: 'cctv-dan-cerita',
    filter: 'cctv',
    title: 'Game Horor CCTV, Pos Ronda & Pantau Kamera',
    heading: 'Horor pantau CCTV & shift malam',
    description:
      'Jaga pos ronda, pantau kamera CCTV, dan tangkap anomali sebelum kehabisan daya. Gratis langsung di browser.',
    shortLabel: 'CCTV & Shift Malam',
  },
];

export function findCollectionBySlug(slug: string): CuratedCollection | undefined {
  return CURATED_COLLECTIONS.find((c) => c.slug === slug);
}
