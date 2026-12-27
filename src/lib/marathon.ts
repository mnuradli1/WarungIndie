export interface MarathonPlaylist {
  id: string;
  titleId: string;
  titleEn: string;
  subtitleId: string;
  subtitleEn: string;
  durationLabel: string;
  gameIds: string[];
}

export const MARATHON_PLAYLISTS: MarathonPlaylist[] = [
  {
    id: '3d-seram',
    titleId: 'Maraton 3D Paling Seram',
    titleEn: 'Scariest 3D Marathon',
    subtitleId: '3 petualangan 3D intens beruntun — cocok pakai headphone.',
    subtitleEn: '3 intense 3D horror adventures back-to-back — headphones recommended.',
    durationLabel: '~60 menit',
    gameIds: ['jakarta-berdarah', 'taman-satwa-kalang', 'langsir'],
  },
  {
    id: 'singkat-hp',
    titleId: 'Maraton Singkat HP',
    titleEn: 'Quick Mobile Marathon',
    subtitleId: '3 teror cepat ramah jempol untuk sekali duduk di HP.',
    subtitleEn: '3 bite-sized touch-friendly scares in one sitting.',
    durationLabel: '~35 menit',
    gameIds: ['angkringan-0200', 'hp-hilang-kamar-07', 'kamar-07-ketindihan'],
  },
  {
    id: 'cctv-malam',
    titleId: 'Maraton Shift Malam & CCTV',
    titleEn: 'Night Shift & CCTV Marathon',
    subtitleId: 'Pantau kamera, tahan daya, dan tangkap anomali hingga subuh.',
    subtitleEn: 'Watch cameras, manage power, and catch anomalies until dawn.',
    durationLabel: '~45 menit',
    gameIds: ['cctv-pos-ronda', 'ruang-pantau', 'pos-ronda'],
  },
];
