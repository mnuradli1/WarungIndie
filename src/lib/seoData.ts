import { suitsDevice, type Game } from '../types/game.ts';

export const SITE_URL = 'https://warungindie.com';
export const SITE_NAME = 'WarungIndie';

export interface FaqEntry {
  qId: string;
  aId: string;
  qEn: string;
  aEn: string;
}

export function buildHomeFaqs(gameCount: number): FaqEntry[] {
  return [
    {
      qId: 'Apakah semua game horor di WarungIndie benar-benar gratis?',
      aId: `Ya. Seluruh ${gameCount} game horor indie Indonesia di WarungIndie dapat dimainkan 100% gratis langsung di browser tanpa biaya langganan dan tanpa paywall.`,
      qEn: 'Are all indie horror games on WarungIndie free to play?',
      aEn: `Yes. All ${gameCount} Indonesian indie horror games on WarungIndie are 100% free to play directly in your web browser with no paywall or subscription.`,
    },
    {
      qId: 'Apakah harus download atau install aplikasi terlebih dahulu?',
      aId: 'Tidak perlu. Semua game berjalan instan di browser (Chrome, Safari, Firefox, Edge) memakai HTML5, Canvas2D, WebGL2, dan Three.js—tinggal klik Main dan langsung masuk ke dalam game.',
      qEn: 'Do I need to download or install anything to play?',
      aEn: 'No downloads or installations required. Every game runs instantly inside modern desktop and mobile browsers using HTML5, Canvas2D, WebGL2, and Three.js.',
    },
    {
      qId: 'Apakah game di WarungIndie bisa dimainkan di HP Android dan iPhone?',
      aId: `Bisa. Seluruh ${gameCount} game di katalog mendukung layar sentuh HP, termasuk game horor found-phone potret, CCTV pos ronda, hingga game 3D WebGL2 dengan joystick sentuh bawaan.`,
      qEn: 'Can I play WarungIndie horror games on Android or iPhone?',
      aEn: `Yes. All ${gameCount} games support mobile touchscreens, spanning portrait found-phone horror, CCTV night-watch games, and 3D WebGL2 games with built-in touch controls.`,
    },
    {
      qId: 'Bagaimana cara menyimpan progres main antara HP dan PC?',
      aId: 'Progres otomatis tersimpan di browser tanpa perlu akun. Jika ingin sinkronisasi otomatis lintas perangkat (HP ↔ PC), kamu bisa membuat akun gratis di WarungIndie untuk Cloud Save, atau memakai kode transfer manual WI1: di halaman Pustaka.',
      qEn: 'How does save progress work across mobile and PC?',
      aEn: 'Progress saves automatically in your browser with no account required. For automatic cross-device Cloud Save, you can create a free WarungIndie account or use the manual WI1: transfer code in your Library.',
    },
    {
      qId: 'Game horor 3D Indonesia apa saja yang populer di WarungIndie?',
      aId: 'Beberapa judul 3D unggulan antara lain Jakarta Berdarah (3D FPS wabah Jakarta 02:17 WIB), Taman Satwa Kalang (3D horor kebun binatang malam), Sketsa, Raga, Jamuan (horor siang bolong), Langsir, Musim Giling, Kampung Kosong, Pos Ronda, dan Malam Ketujuh.',
      qEn: 'What are the most popular 3D Indonesian horror games on WarungIndie?',
      aEn: 'Highlights include Jakarta Berdarah (3D FPS outbreak horror in Jakarta), Taman Satwa Kalang (3D midnight zoo horror), Sketsa, Raga, Jamuan (daylight folk horror), Langsir, Musim Giling, Kampung Kosong, Pos Ronda, and Malam Ketujuh.',
    },
    {
      qId: 'Apakah developer game indie Indonesia bisa mendaftarkan gamenya ke WarungIndie?',
      aId: 'Bisa! Developer indie dapat mengirimkan tautan game web atau halaman studionya lewat tombol "Kirim game kamu" di bagian bawah situs. Game yang disetujui akan tampil di etalase partner lengkap dengan tautan situs & dukungan kreator.',
      qEn: 'Can independent game developers submit their games to WarungIndie?',
      aEn: 'Yes. Indie developers can submit browser-playable or external web games via the "Submit your game" button in the footer. Approved games are featured in the partner showcase with studio and creator support links.',
    },
  ];
}

export function buildGameFaqs(game: Game): Array<{ q: string; a: string }> {
  const onPc = suitsDevice(game, 'desktop');
  const onPhone = suitsDevice(game, 'mobile');
  const deviceText =
    onPc && onPhone
      ? `${game.title} bisa dimainkan langsung di HP (layar sentuh) maupun di PC/laptop (mouse & keyboard). ${game.deviceNote}.`
      : onPhone
        ? `${game.title} dirancang optimal untuk layar sentuh HP, dan tetap bisa dibuka dari browser PC. ${game.deviceNote}.`
        : `${game.title} paling nyaman dimainkan di PC/laptop dengan mouse & keyboard. ${game.deviceNote}.`;

  return [
    {
      q: `Apakah ${game.title} gratis dan bisa dimainkan langsung di browser?`,
      a: `Ya, ${game.title} karya ${game.developer} bisa dimainkan 100% gratis langsung di browser lewat WarungIndie tanpa perlu download atau install.`,
    },
    {
      q: `Apakah ${game.title} bisa dimainkan di HP atau PC?`,
      a: deviceText,
    },
    {
      q: `Berapa lama durasi main ${game.title} dan seberapa seram?`,
      a: `Perkiraan durasi bermain ${game.title} sekitar ${game.estimatedDuration} dengan tingkat keseraman ${game.scareLevel}/5 dan tingkat kesulitan ${game.difficultyLabel}${game.endingsLabel ? ` (${game.endingsLabel})` : ''}.`,
    },
  ];
}
