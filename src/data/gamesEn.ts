import type { Game } from '../types/game';
import type { UiLang } from '../lib/i18n';

/** Ringkasan singkat bahasa Inggris untuk seluruh katalog game WarungIndie. */
export const GAME_DESCRIPTIONS_EN: Record<string, string> = {
  'archipelago-wild-gp':
    '3D Three.js Nusantara animal racing! Ride 5 Indonesian mounts (Sumatran Tiger, Sumbawa Stallion, Komodo Dragon) or drive 3 chariot teams across 5 iconic tracks from Bali to Raja Ampat.',
  'age-of-war-chronicles':
    '3D tug-of-war strategy & tower defense across 6 eras—evolve from Stone Age Dino Riders & Alpha War-Rex to Future Age Titans, build 4 base turrets, and unleash era ultimates!',
  '8-detik':
    'Watch over your father via a cheap home camera: live audio, but the picture updates only once every 8 seconds. The terror happens between frames.',
  genggam:
    'The power goes out at Grandma’s house. Hold the button to hold your little sibling’s hand—and make sure it is really them.',
  hitung:
    'A 1998 photo-lab operator receives seven family tapes. Watch them, count everyone in the frame, and never ignore the sound behind you.',
  'air-hitam':
    'Survive a flooded dam stalked by a Spinosaurus. Open three floodgate valves, raise the water level, and swim to the exit.',
  'jangan-padam':
    'Trapped inside an old mine with light-fearing Troodons. Keep your lantern alive, power four panels, and escape on the minecart.',
  'kandang-13':
    '3D stealth horror in an underground hatchery. Gather four fuses and restore the elevator before the escaped raptors find you.',
  'jangan-bergerak':
    '3D survival horror against a T-Rex that only detects movement. Scavenge four jeep parts through a storm and escape the gate.',
  kiriman:
    'House-sit for one night alongside a recording left by the previous caretaker. Finish the checklist, then decide your own tape’s fate.',
  'kampung-kosong':
    '3D first-person hide-and-seek horror in an abandoned Indonesian village. Collect 7 children’s relics while surviving two entities with opposite rules.',
  langsir:
    'Trapped inside a windowless steel railcar in Karanglayung Tunnel (1948). Navigate by hammer sonar, phone codes, air pump, and survive The Long One.',
  'malam-ketujuh':
    'Memorize Grandma’s house on Night One, spot real anomalies from hallucinations, obey the taboo notes, and survive until the Seventh Night.',
  'pos-ronda':
    'Guard a 3D village gate at night! Verify every villager against the Registry Book (watch for crossed-out names!), pump the oil lamp, and ward off shadows.',
  'dalang-terakhir':
    'Javanese shadow-puppet rhythm horror. Hold the 8-beat saron tempo, strike the cempala, refill the oil lamp, and finish the tale before the shadow turns.',
  'foto-arwah':
    'Fatal Frame-inspired 3D first-person horror in a colonial photo studio. Collect 5 film negatives and banish spirits through an antique camera viewfinder.',
  'masih-mengetik':
    'Indonesian found-phone horror in the "Suryanata Family" group chat on the 40th night after Mother’s passing. Watch chats, GPS, door cam—and turn off the screen.',
  'musim-giling':
    '3D first-person stealth horror inside a derelict 1997 sugar mill. Outsmart an adaptive Foreman AI that learns your favorite hiding spots.',
  'ruang-pantau':
    '8-camera CCTV observation and fuse management horror across 4 nights in an abandoned hospital. Compare archive photos, report anomalies, and hold the door.',
  'sumur-tua':
    '3D first-person descent into an old well and flooded cavern. Balance lantern light for sanity against hiding in darkness from what lives in the water.',
  jamuan:
    'Midsommar-style broad-daylight 3D horror. Sit among 40 silent guests, mirror their wave of gestures on cue, and hide the fact that you are still alive.',
  raga:
    '5-night 3D psychological horror about your own sleepwalking body that knows everything you saw. Scramble items blindfolded by dusk and deduce the clues at dawn.',
  sketsa:
    'Draw a suspect’s facial composite from witness clues by day—at night, the face comes alive with only the eyes, ears, nose, or mouth you drew accurately!',
  'sketsa-versi-1':
    'Classic pure-Canvas2D lightweight edition of Sketsa without WebGL for older phones—still featuring full voice acting, 6 endings, touch & gamepad controls, and a separate save slot.',
  'kamar-07-ketindihan':
    'Found-phone OS horror (boarding-house chats, landlady DMs, fake calls) blended with sleep paralysis terror, flash-camera defense, and closing your eyes.',
  'kosan-meteran-mati':
    'Darkwood-style top-down survival with 2D flashlight shadow raycasting. Keep the prepaid power meter alive, check door knocks, and obey boarding-house taboos.',
  'hp-hilang-kamar-07':
    'You find a cracked phone left by a missing tenant. Crack the PIN, read final messages, wipe fogged photos, play voice notes, and repel entities with the flash.',
  'cctv-pos-ronda':
    'Monitor 6 grainy 12 FPS analog security cameras around a neighborhood night post while guarding the watchtower window from creeping anomalies.',
  'gang-buntu-0200':
    'Pure-code 2.5D first-person raycaster without WebGL! Walk home through a looping midnight alley, smack your flickering flashlight, and think twice before turning 180°.',
  'ketindihan-0230':
    'Awake at 02:30 AM and unable to move. Shift your gaze between door, wardrobe, window, and ceiling; hold to shut your eyes whenever a shadow closes in.',
  'gema-bunker-belanda':
    '100% pitch darkness! Emit Lidar sonar pulses to map bunker walls and 3 rusted keys—but every echo lures a blind hunter. Throw pebbles and crouch to survive.',
  'sightjack-bangsal-13':
    'Sneak through Hospital Ward 13 for 3 elevator fuses. Hold Sense to hijack the Faceless Nurse’s 2.5D vision—and see the exact second she looks at your back.',
  'shift-kamar-jenazah':
    '01:00–04:00 AM morgue shift at Melati Hospital. Inspect temperature tags, shrouds, and camphor across 3 tables to deduce which corpse is no longer empty.',
  'meja-jelangkung-lilin':
    'Sit across from a hooded entity in a turn-based candle-wager ritual. Use incense, coarse salt, cracked mirrors, and charms across 3 rounds or Kliwon Mode!',
  'kereta-terakhir-06':
    'Wake aboard a midnight train bound for nowhere. Spot 10 terrifying window-reflection anomalies, duck during tunnel blackouts, and reach the locomotive brake!',
  'siaran-996fm-malam':
    'Late-night forest radio operator (00:00–04:30). Tune an analog FM dial with live oscilloscope, filter 14 human vs spectral callers, and block hijacked broadcasts.',
  'lingkaran-lilin-coop':
    'Pass-and-play co-op for 2–6 friends on one phone! One player is secretly Possessed and snuffs candles by night—debate, sense auras, and expose them in time.',
  'alas-roban-0100':
    'Drive at 1 AM through the fog-choked Alas Roban forest road (KM 0–10). Manage high beams, check the rearview mirror for a backseat figure, and avoid stalling!',
  'angkringan-0200':
    'Run a midnight street-food cart beside a graveyard (00:00–04:30). Brew orders, peek under the table, inspect leaf-money—serve humans and banish ghosts with prayers!',
  'petak-umpet-boneka':
    'Midnight hide-and-seek ritual against a cursed cloth doll in an empty house. Switch hiding spots, track tiny footsteps via 3D audio, gather 3 salt packs, and strike!',
  'taman-satwa-kalang':
    '3D midnight zoo horror powered by Three.js. Explore Kalang Wildlife Park enclosures, photograph 15 mutated beasts, fire UV flashes, and gather 30 secret archive tapes.',
  'jakarta-berdarah':
    '3D FPS survival horror action set in Jakarta at 02:17 WIB. Traverse city districts, rescue survivors, manage ammo & decoys, and face the Outbreak Mother at Monas!',
};

const GENRE_EN: Record<string, string> = {
  Horor: 'Horror',
  'Horor 3D': '3D Horror',
  'Horor Psikologis': 'Psychological Horror',
  Stealth: 'Stealth',
  'Bertahan Hidup': 'Survival',
  Misteri: 'Mystery',
  CCTV: 'CCTV',
  'Found Phone': 'Found Phone',
  Ritme: 'Rhythm',
  Aksi: 'Action',
  'Co-op': 'Co-op',
  Deduksi: 'Deduction',
  Balap: 'Racing',
  'Arkade 3D': '3D Arcade',
  Strategi: 'Strategy',
  'Pertahanan Menara': 'Tower Defense',
};

export function gameSummary(game: Pick<Game, 'id' | 'shortDescription'>, lang: UiLang): string {
  if (lang === 'en' && GAME_DESCRIPTIONS_EN[game.id]) {
    return GAME_DESCRIPTIONS_EN[game.id];
  }
  return game.shortDescription;
}

export function genreLabel(genre: string, lang: UiLang): string {
  if (lang === 'en' && GENRE_EN[genre]) return GENRE_EN[genre];
  return genre;
}
