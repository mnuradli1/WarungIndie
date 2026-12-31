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
  shortLabelEn?: string;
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
    title: 'Kampung Apes Universe: Gang Gara-Gara (11 Game Komik Gratis)',
    heading: 'Kampung Apes Universe · Gang Gara-Gara',
    description:
      'Satu gang, sebelas perkara. Kumpulan 11 game komik Kampung Apes RT 11 buatan Senju Studio, dari Rantang Goyang! V3, Satu Detik Sebelum Apes, Cekrek!, Saksi Warung, Silat Sambil Ngantar, sampai Salah Urutan. Gratis di browser HP dan PC.',
    shortLabel: 'Kampung Apes (11)',
    shortLabelEn: 'Kampung Apes (11)',
    customMatch: isKampungApesGame,
  },
  {
    slug: 'horor-hp',
    filter: 'mobile',
    title: 'Game Horor HP di Browser Gratis (Tanpa Download)',
    heading: 'Game horor nyaman di HP',
    description:
      'Pilihan game horor lokal dengan kontrol layar sentuh yang pas buat Android dan iPhone. Buka di browser, langsung main tanpa install.',
    shortLabel: 'Horor HP',
    shortLabelEn: 'Mobile Horror',
  },
  {
    slug: 'horor-3d-browser',
    filter: '3d',
    title: 'Game Horor 3D Langsung di Browser Gratis',
    heading: 'Horor 3D & eksplorasi di browser',
    description:
      'Susuri kebun binatang gelap, terowongan tua, pabrik gula 1997, sampai Jakarta pukul 02:17 WIB dalam 3D WebGL2 dan Three.js, langsung di browser.',
    shortLabel: 'Horor 3D',
    shortLabelEn: '3D Browser Horror',
  },
  {
    slug: 'horor-indonesia',
    filter: 'all',
    title: 'Game Horor Lokal & Cerita Rakyat Indonesia Gratis di Browser',
    heading: 'Horor lokal & mistis Nusantara',
    description:
      'Dari pos ronda kampung, panggung wayang kulit, pabrik gula 1997, kebun binatang terbengkalai, sampai rumah nenek. Semuanya horor lokal Indonesia yang gratis di browser.',
    shortLabel: 'Horor Nusantara',
    shortLabelEn: 'Indonesian Folklore',
    customMatch: isIndonesianFolkloreGame,
  },
  {
    slug: 'cctv-dan-cerita',
    filter: 'cctv',
    title: 'Game Horor CCTV, Pos Ronda & Pantau Kamera Gratis',
    heading: 'Horor pantau CCTV & shift malam',
    description:
      'Jaga pos ronda, pantau 8 kamera CCTV rumah sakit, simak siaran radio tengah malam, dan tandai anomali sebelum baterai habis. Gratis di browser.',
    shortLabel: 'CCTV & Shift Malam',
    shortLabelEn: 'CCTV & Night Shift',
  },
  {
    slug: 'horor-singkat',
    filter: 'short',
    title: 'Game Horor Singkat di Bawah 20 Menit di Browser',
    heading: 'Horor singkat untuk sekali duduk',
    description:
      'Game horor 10–20 menit yang selesai dalam sekali duduk. Pas buat selingan malam tanpa perlu main berjam-jam.',
    shortLabel: 'Main Singkat',
    shortLabelEn: 'Quick Play (<20m)',
  },
  {
    slug: 'horor-pc-dan-hp',
    filter: 'both',
    title: 'Game Horor Lintas Perangkat (HP & PC) Gratis di Browser',
    heading: 'Horor bebas main di HP & PC',
    description:
      'Jalan di layar sentuh HP maupun mouse, keyboard, dan gamepad di PC. Progresnya juga bisa disinkronkan lewat Cloud Save.',
    shortLabel: 'HP & PC',
    shortLabelEn: 'Mobile & PC',
  },
  {
    slug: 'horor-terseram',
    filter: 'all',
    title: 'Game Horor Paling Seram (Level 5/5) Gratis di Browser',
    heading: 'Pilihan horor paling seram (5/5)',
    description:
      'Daftar horor level seram 5/5 dengan audio spasial 3D dan teror paling rapat. Disarankan pakai headphone.',
    shortLabel: 'Paling Seram',
    shortLabelEn: 'Scariest (5/5)',
    customMatch: (g) => g.scareLevel >= 5,
  },
  {
    slug: 'balap-dan-strategi-3d',
    filter: '3d',
    title: 'Game Aksi 2D, Balap & Strategi Gratis di Browser (Senju Studio)',
    heading: 'Aksi, balap & strategi di browser',
    description:
      'Deretan game non-horor buatan Senju Studio: jaga keseimbangan rantang di Rantang Goyang!, rakit kereta langit di Sky-Train Nomad, balapan satwa di Archipelago Wild GP, sampai perang 6 zaman di Age of War: Chronicles (versi 3D dan 2D HD).',
    shortLabel: 'Arkade, Balap & Strategi',
    shortLabelEn: 'Arcade, Racing & Strategy',
    customMatch: (g) => g.genres.some((gn) => /Balap|Strategi|Pertahanan Menara|Arkade/i.test(gn)),
  },
  {
    slug: 'indonesian-browser-horror-games',
    filter: 'all',
    title: 'Free Indonesian Indie Browser Games (No Download)',
    heading: 'Free Indonesian Indie Games in Your Browser',
    description:
      'Play 55 free Indonesian indie games in your desktop or mobile browser with no download. Includes all 11 Kampung Apes (Gang Gara-Gara) comic games, Sky-Train Nomad, 3D WebGL2 horror and Antologi Malam 02:00, Nusantara animal racing, and 6-era 2D/3D strategy.',
    shortLabel: 'English Catalog',
    shortLabelEn: 'English Catalog',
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
