import { isHorrorGame } from './collections.ts';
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
      qId: 'Apakah semua game indie di WarungIndie benar-benar gratis?',
      aId: `Ya. Seluruh ${gameCount} game indie Indonesia di WarungIndie—mulai dari horor Nusantara, balap satwa 3D, hingga strategi perang 2D & 3D lintas zaman—dapat dimainkan 100% gratis langsung di browser tanpa biaya langganan dan tanpa paywall.`,
      qEn: 'Are all Indonesian indie games on WarungIndie free to play?',
      aEn: `Yes. All ${gameCount} Indonesian indie games on WarungIndie—spanning Nusantara horror, 3D animal racing, and 2D/3D cross-era strategy—are 100% free to play directly in your web browser with no paywall or subscription.`,
    },
    {
      qId: 'Apakah harus download atau install aplikasi terlebih dahulu?',
      aId: 'Tidak perlu. Semua game berjalan instan di browser (Chrome, Safari, Firefox, Edge) memakai HTML5, Canvas2D, WebGL2, dan Three.js—tinggal klik Main dan langsung masuk ke dalam game.',
      qEn: 'Do I need to download or install anything to play?',
      aEn: 'No downloads or installations required. Every game runs instantly inside modern desktop and mobile browsers using HTML5, Canvas2D, WebGL2, and Three.js.',
    },
    {
      qId: 'Apakah game di WarungIndie bisa dimainkan di HP Android dan iPhone?',
      aId: `Bisa. Seluruh ${gameCount} game di katalog mendukung layar sentuh HP, termasuk game balap satwa 3D, strategi 2D/3D lintas zaman, horor found-phone potret, CCTV pos ronda, hingga game horor 3D WebGL2 dengan kontrol sentuh bawaan.`,
      qEn: 'Can I play WarungIndie games on Android or iPhone?',
      aEn: `Yes. All ${gameCount} games support mobile touchscreens, spanning 3D animal racing, 2D/3D cross-era strategy, portrait found-phone horror, CCTV night-watch games, and 3D WebGL2 games with built-in touch controls.`,
    },
    {
      qId: 'Bagaimana cara menyimpan progres main antara HP dan PC?',
      aId: 'Progres otomatis tersimpan di browser tanpa perlu akun. Jika ingin sinkronisasi otomatis lintas perangkat (HP ↔ PC), kamu bisa membuat akun gratis di WarungIndie untuk Cloud Save, atau memakai kode transfer manual WI1: di halaman Pustaka.',
      qEn: 'How does save progress work across mobile and PC?',
      aEn: 'Progress saves automatically in your browser with no account required. For automatic cross-device Cloud Save, you can create a free WarungIndie account or use the manual WI1: transfer code in your Library.',
    },
    {
      qId: 'Game indie 3D & 2D Indonesia apa saja yang populer di WarungIndie?',
      aId: 'Unggulan multi-genre kami mencakup Archipelago Wild: Nusantara Animal GP (balap satwa 3D Three.js), Age of War: Chronicles edisi 3D WebGL2 & 2D Hand-Painted HD (strategi perang 6 zaman), serta deretan horor 3D Indonesia seperti Jakarta Berdarah, Taman Satwa Kalang, Sketsa, Raga, Jamuan, Langsir, Musim Giling, Kampung Kosong, Pos Ronda, dan Malam Ketujuh.',
      qEn: 'What are the most popular 3D & 2D Indonesian indie games on WarungIndie?',
      aEn: 'Multi-genre highlights include Archipelago Wild: Nusantara Animal GP (3D Three.js animal racing), Age of War: Chronicles in both 3D WebGL2 and 2D Hand-Painted HD editions (6-era strategy), alongside 3D Indonesian horror hits like Jakarta Berdarah, Taman Satwa Kalang, Sketsa, Raga, Jamuan, Langsir, Musim Giling, Kampung Kosong, Pos Ronda, and Malam Ketujuh.',
    },
    {
      qId: 'Apakah developer game indie Indonesia bisa mendaftarkan gamenya ke WarungIndie?',
      aId: 'Bisa! Developer indie dari berbagai genre dapat mengirimkan tautan game web atau halaman studionya lewat tombol "Kirim game kamu" di bagian bawah situs. Game yang disetujui akan tampil di etalase partner lengkap dengan tautan situs & dukungan kreator.',
      qEn: 'Can independent game developers submit their games to WarungIndie?',
      aEn: 'Yes. Indie developers of any genre can submit browser-playable or external web games via the "Submit your game" button in the footer. Approved games are featured in the partner showcase with studio and creator support links.',
    },
  ];
}

export function buildGameFaqs(game: Game): Array<{ q: string; a: string }> {
  const onPc = suitsDevice(game, 'desktop');
  const onPhone = suitsDevice(game, 'mobile');
  const horror = isHorrorGame(game);
  const deviceText =
    onPc && onPhone
      ? `${game.title} bisa dimainkan langsung di HP (layar sentuh) maupun di PC/laptop (mouse & keyboard). ${game.deviceNote}.`
      : onPhone
        ? `${game.title} dirancang optimal untuk layar sentuh HP, dan tetap bisa dibuka dari browser PC. ${game.deviceNote}.`
        : `${game.title} paling nyaman dimainkan di PC/laptop dengan mouse & keyboard. ${game.deviceNote}.`;

  const thirdFaq = horror
    ? {
        q: `Berapa lama durasi main ${game.title} dan seberapa seram?`,
        a: `Perkiraan durasi bermain ${game.title} sekitar ${game.estimatedDuration} dengan tingkat keseraman ${game.scareLevel}/5 dan tingkat kesulitan ${game.difficultyLabel}${game.endingsLabel ? ` (${game.endingsLabel})` : ''}.`,
      }
    : {
        q: `Apa genre ${game.title} dan seberapa menantang tingkat kesulitannya?`,
        a: `${game.title} bergenre ${game.genres.join(', ')} dengan perkiraan durasi bermain ${game.estimatedDuration} dan tingkat kesulitan ${game.difficultyLabel}${game.endingsLabel ? ` (${game.endingsLabel})` : ''}.`,
      };

  return [
    {
      q: `Apakah ${game.title} gratis dan bisa dimainkan langsung di browser?`,
      a: `Ya, ${game.title} karya ${game.developer} bisa dimainkan 100% gratis langsung di browser lewat WarungIndie tanpa perlu download atau install.`,
    },
    {
      q: `Apakah ${game.title} bisa dimainkan di HP atau PC?`,
      a: deviceText,
    },
    thirdFaq,
  ];
}
