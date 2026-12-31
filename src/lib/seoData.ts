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
      qId: 'Apakah semua game di WarungIndie benar-benar gratis?',
      aId: `Ya, semuanya gratis. Seluruh ${gameCount} game indie Indonesia di WarungIndie, dari komik Kampung Apes, horor Nusantara, balap satwa 3D, sampai strategi 6 zaman, bisa langsung dimainkan di browser tanpa langganan atau paywall.`,
      qEn: 'Are all Indonesian indie games on WarungIndie free to play?',
      aEn: `Yes. All ${gameCount} Indonesian indie games on WarungIndie, from Kampung Apes comic games and Nusantara horror to 3D animal racing and 6-era strategy, are free to play in your browser with no paywall or subscription.`,
    },
    {
      qId: 'Perlu download atau install aplikasi dulu?',
      aId: 'Tidak perlu. Semua game jalan langsung di browser (Chrome, Safari, Firefox, Edge) lewat HTML5, Canvas2D, WebGL2, dan Three.js. Klik Main, gamenya langsung terbuka.',
      qEn: 'Do I need to download or install anything to play?',
      aEn: 'No downloads or installs needed. Every game runs right in Chrome, Safari, Firefox, or Edge using HTML5, Canvas2D, WebGL2, and Three.js.',
    },
    {
      qId: 'Apakah game di WarungIndie bisa dimainkan di HP Android dan iPhone?',
      aId: `Bisa. Seluruh ${gameCount} game mendukung layar sentuh Android dan iPhone, mulai dari game komik Kampung Apes, balap satwa 3D, strategi 6 zaman, horor found-phone potret, CCTV pos ronda, sampai horor 3D WebGL2 dengan kontrol sentuh bawaan.`,
      qEn: 'Can I play WarungIndie games on Android or iPhone?',
      aEn: `Yes. All ${gameCount} games work on mobile touchscreens, including Kampung Apes comic games, 3D animal racing, 6-era strategy, portrait found-phone horror, CCTV night-watch games, and 3D WebGL2 titles with built-in touch controls.`,
    },
    {
      qId: 'Bagaimana cara menyimpan progres main antara HP dan PC?',
      aId: 'Progres otomatis tersimpan di browser tanpa akun. Kalau mau lanjut main dari HP ke PC atau sebaliknya, buat akun gratis untuk Cloud Save, atau pindahkan manual pakai kode WI1: di halaman Pustaka.',
      qEn: 'How does save progress work across mobile and PC?',
      aEn: 'Progress saves automatically in your browser with no account needed. To carry saves between phone and PC, create a free account for Cloud Save or use the manual WI1: transfer code in your Library.',
    },
    {
      qId: 'Game indie apa saja yang ramai dimainkan di WarungIndie?',
      aId: 'Di luar 11 game komik Kampung Apes seperti Rantang Goyang! V3, pemain banyak memilih Archipelago Wild: Nusantara Animal GP (balap satwa 3D Three.js), Age of War: Chronicles edisi 3D WebGL2 dan 2D Hand-Painted HD (strategi 6 zaman), serta horor 3D lokal seperti Jakarta Berdarah, Taman Satwa Kalang, Sketsa, Raga, Jamuan, Langsir, Musim Giling, Kampung Kosong, Pos Ronda, dan Malam Ketujuh.',
      qEn: 'Which games are most popular on WarungIndie?',
      aEn: 'Alongside the 11 Kampung Apes comic games such as Rantang Goyang! V3, player favorites include Archipelago Wild: Nusantara Animal GP (3D Three.js animal racing), Age of War: Chronicles in 3D WebGL2 and 2D Hand-Painted HD (6-era strategy), and Indonesian 3D horror titles like Jakarta Berdarah, Taman Satwa Kalang, Sketsa, Raga, Jamuan, Langsir, Musim Giling, Kampung Kosong, Pos Ronda, and Malam Ketujuh.',
    },
    {
      qId: 'Apakah developer indie bisa mengirim gamenya ke WarungIndie?',
      aId: 'Bisa. Developer indie dari genre apa pun bisa mengirim link game web atau halaman studionya lewat tombol "Kirim Game Kamu" di bagian bawah situs. Game yang lolos kurasi akan tampil di etalase partner beserta link situs dan dukungan kreator.',
      qEn: 'Can indie developers submit their games to WarungIndie?',
      aEn: 'Yes. Indie devs of any genre can send a browser game or studio page via the "Submit Your Game" button in the footer. Approved entries appear in the partner showcase with direct play and creator support links.',
    },
  ];
}

export function buildGameFaqs(game: Game): Array<{ q: string; a: string }> {
  const onPc = suitsDevice(game, 'desktop');
  const onPhone = suitsDevice(game, 'mobile');
  const horror = isHorrorGame(game);
  const deviceText =
    onPc && onPhone
      ? `${game.title} bisa dimainkan langsung di HP (layar sentuh) maupun di PC atau laptop (mouse dan keyboard). ${game.deviceNote}.`
      : onPhone
        ? `${game.title} dibuat untuk layar sentuh HP, dan tetap bisa dibuka dari browser PC. ${game.deviceNote}.`
        : `${game.title} paling enak dimainkan di PC atau laptop dengan mouse dan keyboard. ${game.deviceNote}.`;

  const thirdFaq = horror
    ? {
        q: `Berapa lama durasi main ${game.title} dan seberapa seram?`,
        a: `Satu sesi ${game.title} makan waktu sekitar ${game.estimatedDuration}, dengan level seram ${game.scareLevel}/5 dan tingkat kesulitan ${game.difficultyLabel}${game.endingsLabel ? ` (${game.endingsLabel})` : ''}.`,
      }
    : {
        q: `Apa genre ${game.title} dan seberapa sulit gamenya?`,
        a: `${game.title} bergenre ${game.genres.join(', ')}. Satu sesi butuh sekitar ${game.estimatedDuration} dengan tingkat kesulitan ${game.difficultyLabel}${game.endingsLabel ? ` (${game.endingsLabel})` : ''}.`,
      };

  return [
    {
      q: `Apakah ${game.title} gratis dan bisa dimainkan langsung di browser?`,
      a: `Ya. ${game.title} buatan ${game.developer} gratis dimainkan langsung di browser lewat WarungIndie, tanpa download atau install.`,
    },
    {
      q: `Apakah ${game.title} bisa dimainkan di HP atau PC?`,
      a: deviceText,
    },
    thirdFaq,
  ];
}
