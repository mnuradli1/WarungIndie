export type GamePlayMode = 'web-free' | 'external-web' | 'web-demo' | 'download-only';

export type GameStatus =
  | 'In Development (@GameHorror2)'
  | 'Full Web Release (Games Horror 3D)'
  | 'Full Web Release (Games Horror)'
  | 'Full Web Release (GamesHorror3)'
  | 'Full Web Release (Senju Studio 3D)'
  | 'Full Web Release (Senju Studio 2D)'
  | 'Playable Beta'
  | 'Full Release'
  | 'Coming Soon';

export interface GameReview {
  id: string;
  dbId?: number;
  gameId?: string;
  author: string;
  /** null = komentar tanpa jempol */
  recommended: boolean | null;
  playtimeMinutes: number;
  date: string;
  content: string;
  helpfulCount?: number;
  funnyCount?: number;
}

export interface GameSpec {
  engine: string;
  size: string;
  controls: string;
  audio: string;
  platforms: string[];
  minSystem?: string;
  recSystem?: string;
}

export interface GameAchievement {
  id: string;
  title: string;
  description: string;
  rarity: 'Umum' | 'Langka' | 'Epik' | 'Legendaris';
  icon: string;
}

export interface GameKeymap {
  key: string;
  touchKey?: string;
  action: string;
}

export interface GameChangelog {
  version: string;
  date: string;
  highlights: string[];
}

export interface GameScreenshot {
  src: string;
  caption: string;
  badge?: string;
}

export interface GameStorySection {
  heading: string;
  body: string;
}

export interface GameLanguageSupport {
  name: string;
  ui: boolean;
  audio: boolean;
  sub: boolean;
}

export interface LiveTelemetry {
  gameId: string;
  status: 'menu' | 'playing' | 'victory' | 'gameover';
  clock: string;
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  episodeCode?: string;
  anthology?: string;
  sessionSource?: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  status: GameStatus;
  playMode: GamePlayMode;
  playUrl?: string;
  externalPlayUrl?: string;
  externalSiteLabel?: string;
  supportUrl?: string;
  supportLabel?: string;
  canBuyOnSite?: boolean;
  preferredViewport?: 'mobile' | 'desktop';
  deviceOptimization: 'mobile' | 'desktop';
  /** Nyaman di PC dan HP: masuk kedua filter dan tanpa peringatan perangkat. */
  bothDevices?: boolean;
  deviceNote: string;
  coverImage: string;
  screenshots: GameScreenshot[];
  taglineQuote: string;
  storySections: GameStorySection[];
  contentWarning?: string;
  languages: GameLanguageSupport[];
  accentColor: 'crimson' | 'amber' | 'emerald' | 'cyan';
  shortDescription: string;
  fullDescription: string[];
  rulesOrFeatures: string[];
  genres: string[];
  tags: string[];
  priceIdr: number;
  originalPriceIdr?: number;
  discountPercent?: number;
  webPlayFree: boolean;
  /** Lima isian ulasan di bawah tidak ditampilkan: situs hanya memakai ulasan pemain dari database. */
  ratingPercent: number;
  reviewLabel: string;
  reviewCount: number;
  activePlayers: number;
  estimatedDuration: string;
  scareLevel: number;
  difficultyLabel: 'Santai' | 'Sedang' | 'Tinggi' | 'Ekstrem';
  endingsLabel?: string;
  specs: GameSpec;
  keymaps: GameKeymap[];
  achievements: GameAchievement[];
  changelog: GameChangelog[];
  featured?: boolean;
  badgeText?: string;
  initialReviews: GameReview[];
}

/** Apakah game nyaman dimainkan di perangkat ini. */
export function suitsDevice(
  game: Pick<Game, 'deviceOptimization' | 'bothDevices'>,
  device: 'mobile' | 'desktop'
): boolean {
  return Boolean(game.bothDevices) || game.deviceOptimization === device;
}

/** Perkiraan durasi terlama dalam menit, atau null bila belum diukur. */
export function maxMinutes(game: Pick<Game, 'estimatedDuration'>): number | null {
  const nums = game.estimatedDuration.match(/\d+/g);
  return nums ? Math.max(...nums.map(Number)) : null;
}

export interface LibraryEntry {
  gameId: string;
  addedAt: string;
  ownedEdition: 'web-free' | 'supporter-paid';
  playtimeSeconds: number;
  lastPlayedAt?: string;
}
