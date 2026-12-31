import type { Game } from '../types/game';
import type { UiLang } from '../lib/i18n';

/** Ringkasan singkat bahasa Inggris untuk seluruh katalog game WarungIndie. */
export const GAME_DESCRIPTIONS_EN: Record<string, string> = {
  'rantang-goyang':
    'V3 Nyaris Viral! (Tutup Balik) — Balance two towering tiffin stacks across 3 Kampung Apes locations with 9 random hazards, slow-mo Perfect Saves (Knee/Elbow/Headbutt), lid-catch bonuses with Oyen, 6 Album endings, and local Replay/Video export!',
  'sebelum-apes':
    'Split-second Indonesian reflex arcade! Save Jaka across 9 chaotic Kampung Apes mishaps (from bursting hoses and flying martabak to loose tires and Oyen) with slow-mo practice mode and combo streaks.',
  cekrek:
    'Hilarious Indonesian wedding photography arcade! Snap 5 chaotic Kampung Apes family portraits plus the 2-panel Oyen Satay Comic bonus, read guest tells, and export real PNG photos & collages.',
  'saksi-warung':
    'Visual detective mystery in Kampung Apes RT 11! Scrub an 18-second timeline across 3 warung cameras, pin dual-camera comparisons, and solve two cases: The Swapped Tiffin & The Wet Ticket.',
  'silat-sambil-ngantar':
    'Indonesian pencak silat rhythm brawler! Read stances from Jambul, Ning Tika, and boss Bang Kumis across 21 combo strikes—dodge, parry, or break through without spilling your meatballs!',
  'warung-jam-dua-belas':
    'Midnight Indonesian warung observation horror in Kampung Apes! Memorize 4 regulars by day, watch 8 midnight guests per night across 2 nights, inspect steam & spoon reflections, and flip the cup on anomalies.',
  'pulang-duluan':
    'Comedy stealth game at Pak RT’s wedding! Sneak past nosey aunties asking when you’re getting married, hide behind food trolleys, plan 4-point routes, flash Camera Pose decoys, and grab all 12 stars.',
  'masih-muat':
    'Spatial angkot-packing puzzle in Kampung Apes! Fit quirky passengers and their luggage across 12 main routes plus 3 Transfer Routes so everyone can exit in stop order without blocking the door.',
  'pak-rt-tolong':
    'Interactive branching comic sim! Rule Kampung Apes RT 11 for 7 chaotic days across 14 decisions, track citizen promises in the RT Ledger, survive Thursday’s clash, and unlock 7 distinct endings.',
  'pindahan-kos':
    'Physics couch-moving comedy for 1 or 2 players on one screen! Pivot a stubborn sofa with Udi & Bimo through 7 narrow Kampung Apes alleys, 10 clotheslines, Oyen hopping on board, and the Final Door challenge.',
  'salah-urutan':
    'Hilarious Indonesian comic-strip logic puzzle! Swap story panels across 6 episodes (including Stempel Oyen) to trigger 30 wildly different animated endings and compare cause-and-effect side by side.',
  'sky-train-nomad':
    '2D side-scrolling action-survival & moving sky-train base builder! Assemble 16 modular train cars, recruit 7 autonomous crew roles, swing your Sky-Grapple onto raiding airships, and conquer 6 altitude biomes & 6 Apex Bosses.',
  'archipelago-wild-gp':
    '3D Three.js Nusantara animal racing! Ride 5 Indonesian mounts (Sumatran Tiger, Sumbawa Stallion, Komodo Dragon) or drive 3 chariot teams across 5 iconic tracks from Bali to Raja Ampat.',
  'age-of-war-chronicles':
    '3D WebGL2 Studio Edition of Age of War: Chronicles! Command 35 6-clip animated 3D units across 7 dynamic eras (including Secret Cosmic Age VII: Astral Singularity!) with 4 Playable 3D Hero Commanders, Army Synergies, 7 3D Era Ultimates, 3D Barracks, 360° Photo Mode, Global Ranks & 1v1 PvP Quick-Match.',
  'age-of-war-chronicles-2d':
    '2D Hand-Painted HD Edition of Age of War: Chronicles — now with Real-Time 1v1 Online Duel PvP! 106+ painted sprites & attack frames on an ultra-fast Canvas2D engine across 6 eras with zero WebGL overhead on any phone or PC.',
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
    'Rina calls from two numbers. Compare the boarding-house chat with the sounds in the room. Take the key off the wardrobe and keep the door bolted until dawn.',
  'kosan-meteran-mati':
    'Trace the power drain to an empty room. Cross a dark hall, switch the breakers and wait for the latch before leaving cover. Footsteps can fake a retreat.',
  'hp-hilang-kamar-07':
    'Someone is answering messages on Raka’s missing phone. Wipe condensation from his photos, compare timestamps and decide who gets Laras’s files.',
  'cctv-pos-ronda':
    'Check six camera feeds against neighborhood reports. Choose a floodlight or a wooden alarm to drive intruders back. None of the cameras cover your window.',
  'gang-buntu-0200':
    'The main road is only 160 meters away. Read the street signs, uncover marks in the dark and let the footsteps pass without looking back.',
  'ketindihan-0230':
    'The clock in Grandma’s room reads 2:30. Move a finger, control your breathing and test the room each time you think you have woken up.',
  'gema-bunker-belanda':
    'Clap to reveal a flooded bunker and its three steel keys. Every sound maps the route for you and gives a blind hunter a lead.',
  'sightjack-bangsal-13':
    'See the ward through the nurse’s eyes. Break contact and slip away before she reaches your last known position. Three fuses power the emergency lift.',
  'shift-kamar-jenazah':
    'Six cold lockers and one permanent seal. Check wristbands, scars and temperature readings before committing. A drawer can move while your back is turned.',
  'meja-jelangkung-lilin':
    'Count the slats, watch the shadows and call a bluff by candlelight. Draw for yourself to steal a turn or risk a flame by passing the next draw across the table.',
  'kereta-terakhir-06':
    'Compare the carriage with its reflection. Check passengers who share a name, return lost belongings and reach the emergency brake in the locomotive.',
  'siaran-996fm-malam':
    'Two voices share one phone line. Match a reply to the code on the tape, put the right caller on air and talk them home before someone hijacks the frequency.',
  'lingkaran-lilin-coop':
    'Pass one device between 2–6 players or play solo against bots. Keep three candles burning, compare alibis and work out whose hand blackened the wick.',
  'alas-roban-0100':
    'Your car rolls downhill on its own. Watch the brakes and fuel, decide when to pull over and remember which back seat was occupied in the mirror.',
  'angkringan-0200':
    'Check shoes and banknotes before brewing an order by the cemetery. Make change, protect the salt and think twice before writing a customer’s name in the debt book.',
  'petak-umpet-boneka':
    'Tiny footsteps cross the hall. Wedge a door, gather salt and unravel the thread on Mother’s sewing machine. The doll remembers where you hide.',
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
  Arkade: 'Arcade',
  'Arkade 3D': '3D Arcade',
  Kasual: 'Casual',
  Komedi: 'Comedy',
  'Teka-teki': 'Puzzle',
  Detektif: 'Detective',
  Cerita: 'Narrative',
  Fotografi: 'Photography',
  Refleks: 'Reflex',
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
