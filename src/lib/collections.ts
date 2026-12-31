import { maxMinutes, suitsDevice, type Game } from '../types/game.ts';

export type CatalogFilter =
  | 'all'
  | 'kampung-apes'
  | 'horror'
  | 'racing-strategy'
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
  lang?: 'id' | 'en';
  customMatch?: (g: Game) => boolean;
}

export function isHorrorGame(g: Pick<Game, 'genres' | 'tags' | 'scareLevel'>): boolean {
  return g.genres.some((x) => /horor|horror/i.test(x)) || g.scareLevel >= 3;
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

const isIndonesianFolkloreGame = (g: Game) =>
  /lokal|folk|kampung|kosan|kamar|ronda|wayang|jelangkung|angkringan|alas roban|jakarta|kalang|pamali|nenek|keluarga|pabrik gula|sumur|ketindihan/i.test(
    [g.title, g.subtitle, g.shortDescription, ...g.genres, ...g.tags].join(' ')
  );

export function isKampungApesGame(g: Pick<Game, 'anthology' | 'tags'>): boolean {
  return /kampung apes|gang gara-gara/i.test(`${g.anthology} ${g.tags.join(' ')}`);
}

export const CATALOG_FILTERS: Array<{
  id: CatalogFilter;
  label: string;
  labelEn: string;
  match: (g: Game) => boolean;
}> = [
  { id: 'all', label: 'Semua', labelEn: 'All', match: () => true },
  { id: 'kampung-apes', label: 'Kampung Apes', labelEn: 'Kampung Apes', match: isKampungApesGame },
  { id: 'horror', label: 'Horor', labelEn: 'Horror', match: isHorrorGame },
  {
    id: 'racing-strategy',
    label: 'Arkade, Balap & Strategi',
    labelEn: 'Arcade, Racing & Strategy',
    match: (g) => g.genres.some((gn) => /Balap|Strategi|Pertahanan Menara|Arkade|Komedi|Teka-teki|Detektif|Fotografi|Refleks/i.test(gn)),
  },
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
    slug: 'kampung-apes',
    filter: 'kampung-apes',
    title: 'Kampung Apes Universe — Gang Gara-Gara (11 Game Komik Gratis di Browser)',
    heading: 'Kampung Apes Universe · Gang Gara-Gara',
    description:
      'Satu gang, sebelas perkara! Jelajahi semesta komik Kampung Apes RT 11 karya Senju Studio — mulai dari Rantang Goyang! V3, Satu Detik Sebelum Apes, Cekrek!, Saksi Warung, Silat Sambil Ngantar, hingga Salah Urutan. Semua gratis di browser HP & PC!',
    shortLabel: 'Kampung Apes (11)',
    customMatch: isKampungApesGame,
  },
  {
    slug: 'horor-hp',
    filter: 'mobile',
    title: 'Game Horor HP di Browser Gratis (Tanpa Download)',
    heading: 'Game horor nyaman di HP',
    description:
      'Kumpulan game horor indie Indonesia yang dirancang nyaman untuk layar sentuh HP Android & iPhone. Langsung main di browser tanpa install.',
    shortLabel: 'Horor HP',
  },
  {
    slug: 'horor-3d-browser',
    filter: '3d',
    title: 'Game Horor 3D Langsung di Browser Gratis',
    heading: 'Horor 3D & eksplorasi di browser',
    description:
      'Jelajahi kebun binatang angker, terowongan tua, pabrik gula 1997, hingga Jakarta 02:17 WIB dalam grafis 3D WebGL2 & Three.js langsung dari browser.',
    shortLabel: 'Horor 3D',
  },
  {
    slug: 'horor-indonesia',
    filter: 'all',
    title: 'Game Horor Lokal & Cerita Rakyat Indonesia Gratis di Browser',
    heading: 'Horor lokal & mistis Nusantara',
    description:
      'Dari pos ronda kampung, wayang kulit, pabrik gula 1997, kebun binatang angker, hingga rumah nenek—game horor asli Indonesia gratis di browser.',
    shortLabel: 'Horor Nusantara',
    customMatch: isIndonesianFolkloreGame,
  },
  {
    slug: 'cctv-dan-cerita',
    filter: 'cctv',
    title: 'Game Horor CCTV, Pos Ronda & Pantau Kamera Gratis',
    heading: 'Horor pantau CCTV & shift malam',
    description:
      'Jaga pos ronda, pantau 8 kamera CCTV rumah sakit, siaran radio tengah malam, dan tangkap anomali sebelum kehabisan daya. Gratis langsung di browser.',
    shortLabel: 'CCTV & Shift Malam',
  },
  {
    slug: 'horor-singkat',
    filter: 'short',
    title: 'Game Horor Singkat di Bawah 20 Menit di Browser',
    heading: 'Horor singkat untuk sekali duduk',
    description:
      'Pilihan game horor browser berdurasi singkat (10–20 menit) yang cocok dimainkan malam hari atau saat santai tanpa komitmen panjang.',
    shortLabel: 'Main Singkat',
  },
  {
    slug: 'horor-pc-dan-hp',
    filter: 'both',
    title: 'Game Horor Lintas Perangkat (HP & PC) Gratis di Browser',
    heading: 'Horor bebas main di HP & PC',
    description:
      'Game horor pilihan yang mendukung kontrol sentuh layar HP sekaligus mouse, keyboard, dan gamepad di PC—progres bisa disinkronkan lewat Cloud Save.',
    shortLabel: 'HP & PC',
  },
  {
    slug: 'horor-terseram',
    filter: 'all',
    title: 'Game Horor Paling Seram (Level 5/5) Gratis di Browser',
    heading: 'Pilihan horor paling seram (5/5)',
    description:
      'Khusus yang bernyali tinggi: daftar game horor indie dengan tingkat ketegangan maksimal (5/5) dan audio spasial 3D. Wajib pakai headphone.',
    shortLabel: 'Paling Seram',
    customMatch: (g) => g.scareLevel >= 5,
  },
  {
    slug: 'balap-dan-strategi-3d',
    filter: '3d',
    title: 'Game Aksi 2D, Balap & Strategi Gratis di Browser (Senju Studio)',
    heading: 'Aksi, balap & strategi di browser',
    description:
      'Mainkan game non-horor karya Senju Studio langsung di browser: seimbangkan rantang di Rantang Goyang!, bangun kereta langit HD di Sky-Train Nomad, pacu satwa Nusantara di Archipelago Wild GP, hingga perang lintas 6 zaman di Age of War: Chronicles (3D & 2D HD).',
    shortLabel: 'Arkade, Balap & Strategi',
    customMatch: (g) => g.genres.some((gn) => /Balap|Strategi|Pertahanan Menara|Arkade/i.test(gn)),
  },
  {
    slug: 'indonesian-browser-horror-games',
    filter: 'all',
    title: 'Best Free Indonesian Indie Browser Games (No Download)',
    heading: 'Free Indonesian Indie Games in Your Browser',
    description:
      'Play 55 free Indonesian indie games instantly in your desktop or mobile browser with no download—featuring all 11 Kampung Apes Universe (Gang Gara-Gara) comic games, 2D HD sky-train action-survival, 3D WebGL2 horror & Antologi Malam 02:00 3D, Nusantara animal racing, and 6-era 2D/3D strategy.',
    shortLabel: 'English Catalog',
    lang: 'en',
    customMatch: () => true,
  },
];

export function getCollectionGames(c: CuratedCollection, games: Game[]): Game[] {
  return c.customMatch ? games.filter(c.customMatch) : games.filter((g) => matchCatalogFilter(c.filter, g));
}

export function findCollectionBySlug(slug: string): CuratedCollection | undefined {
  return CURATED_COLLECTIONS.find((c) => c.slug === slug);
}
