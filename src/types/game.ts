export type GamePlayMode = 'web-free' | 'web-demo' | 'download-only';

export type GameStatus =
  | 'In Development (@GameHorror2)'
  | 'Playable Beta'
  | 'Full Release'
  | 'Coming Soon';

export interface GameReview {
  id: string;
  author: string;
  recommended: boolean;
  playtimeMinutes: number;
  date: string;
  content: string;
}

export interface GameSpec {
  engine: string;
  size: string;
  controls: string;
  audio: string;
  platforms: string[];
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
  action: string;
}

export interface GameChangelog {
  version: string;
  date: string;
  highlights: string[];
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
  preferredViewport?: 'mobile' | 'desktop';
  coverImage: string;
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
  ratingPercent: number;
  reviewLabel: string;
  reviewCount: number;
  activePlayers: number;
  estimatedDuration: string;
  scareLevel: number; // 1 to 5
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

export interface GameBundle {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  gameIds: string[];
  priceIdr: number;
  originalPriceIdr: number;
  discountPercent: number;
  coverImage: string;
  perks: string[];
}

export interface CartItem {
  id: string;
  type: 'game' | 'bundle';
  title: string;
  priceIdr: number;
  originalPriceIdr?: number;
  coverImage: string;
  subtitle: string;
}

export interface LibraryEntry {
  gameId: string;
  addedAt: string;
  ownedEdition: 'web-free' | 'supporter-paid';
  playtimeSeconds: number;
  lastPlayedAt?: string;
}
