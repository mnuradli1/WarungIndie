import type { Game } from '../types/game';
import type { UiLang } from '../lib/i18n';

/** Ringkasan singkat bahasa Inggris untuk seluruh katalog game WarungIndie. */
export const GAME_DESCRIPTIONS_EN: Record<string, string> = {
  'rantang-goyang':
    'Balance two towering tiffin stacks across 3 Kampung Apes streets through 9 hazards, slow-mo knee, elbow, and headbutt saves, and lid catches with Oyen. Includes 6 album endings and local replay export.',
  'sebelum-apes':
    'Split-second reflex arcade starring Jaka across 9 Kampung Apes mishaps, from bursting hoses and flying martabak to loose tires and Oyen. Includes slow-mo practice mode and combo streaks.',
  cekrek:
    'Wedding photography arcade set in Kampung Apes. Read guest tells to snap 5 messy family portraits plus a 2-panel Oyen Satay bonus, then export your shots as PNG photos and collages.',
  'saksi-warung':
    'CCTV detective mystery in Kampung Apes RT 11. Scrub an 18-second timeline across 3 warung cameras, compare angles side by side, and crack two cases: The Swapped Tiffin and The Wet Ticket.',
  'silat-sambil-ngantar':
    'Pencak silat rhythm brawler with a bowl of bakso on the line. Read stances from Jambul, Ning Tika, and boss Bang Kumis across 21 combos to dodge, parry, or strike without spilling your meatballs.',
  'warung-jam-dua-belas':
    'Midnight warung observation horror in Kampung Apes. Memorize 4 regulars by day, then inspect 8 midnight guests across 2 nights through steam and spoon reflections before flipping the cup on anomalies.',
  'pulang-duluan':
    'Stealth comedy at Pak RT’s wedding. Duck behind catering trolleys, plot 4-point escape routes, and distract nosy aunties with Camera Pose decoys while collecting all 12 stars.',
  'masih-muat':
    'Spatial angkot-packing puzzle across 12 main routes and 3 transfer routes in Kampung Apes. Seat passengers and their bulky luggage so everyone can get off in stop order without blocking the door.',
  'pak-rt-tolong':
    'Branching neighborhood comic sim set in Kampung Apes RT 11. Run the block for 7 days across 14 decisions, track citizen promises in the RT Ledger, survive Thursday’s clash, and reach 7 endings.',
  'pindahan-kos':
    'One-screen physics couch-moving comedy for 1 or 2 players. Pivot a stubborn sofa with Udi and Bimo through 7 tight Kampung Apes alleys, 10 clotheslines, a stowaway Oyen, and the final doorway.',
  'salah-urutan':
    'Comic-strip logic puzzle across 6 episodes, including Stempel Oyen. Rearrange story panels to trigger 30 animated endings and compare cause and effect side by side.',
  'sky-train-nomad':
    'Side-scrolling action-survival on a flying train. Build 16 modular cars, assign 7 crew roles, grapple onto raiding airships, and push through 6 altitude biomes and 6 Apex Bosses.',
  'archipelago-wild-gp':
    '3D Nusantara animal racing across 5 tracks from Bali to Raja Ampat. Ride 5 mounts, including a Sumatran Tiger, Sumbawa Stallion, and Komodo Dragon, or race 3 chariot teams.',
  'age-of-war-chronicles':
    '3D lane-strategy tug-of-war across 7 eras, including the secret Cosmic Age VII. Command 35 units, 4 playable hero commanders, army synergies, and era ultimates in solo campaigns or 1v1 PvP quick-match.',
  'age-of-war-chronicles-2d':
    '2D hand-painted edition of Age of War: Chronicles with real-time 1v1 online duels. Runs smoothly on any phone or PC across 6 eras with 106+ painted sprites and no WebGL required.',
  '8-detik':
    'Watch over your father via a cheap home camera: live audio, but the picture updates only once every 8 seconds. The terror happens between frames.',
  genggam:
    'The power goes out at Grandma’s house. Hold the button to keep your little sibling’s hand in yours, and make sure it is really them.',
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
    'Trapped inside a windowless steel railcar in Karanglayung Tunnel (1948). Use hammer sonar, phone codes, and the air pump to survive The Long One.',
  'malam-ketujuh':
    'Memorize Grandma’s house on Night One, tell real anomalies from hallucinations, follow the taboo notes, and last until the Seventh Night.',
  'pos-ronda':
    'Guard a 3D village gate through the night. Check every visitor against the registry book, watch for crossed-out names, keep the oil lamp lit, and ward off what approaches.',
  'dalang-terakhir':
    'Javanese shadow-puppet rhythm horror. Hold the 8-beat saron tempo, strike the cempala, refill the oil lamp, and finish the tale before the shadow turns.',
  'foto-arwah':
    'Fatal Frame-inspired 3D first-person horror in a colonial photo studio. Collect 5 film negatives and banish spirits through an antique camera viewfinder.',
  'masih-mengetik':
    'Found-phone horror set in the "Suryanata Family" group chat on the 40th night after Mother’s passing. Watch the messages, GPS, and door cam, and know when to shut off the screen.',
  'musim-giling':
    '3D first-person stealth horror inside a derelict 1997 sugar mill. Outsmart an adaptive Foreman AI that learns your favorite hiding spots.',
  'ruang-pantau':
    '8-camera CCTV observation and fuse management horror across 4 nights in an abandoned hospital. Compare archive photos, report anomalies, and hold the door.',
  'sumur-tua':
    '3D first-person descent into an old well and flooded cavern. Keep your lantern lit to steady your nerves, or kill the light to hide from what moves in the water.',
  jamuan:
    'Midsommar-style broad-daylight 3D horror. Sit among 40 silent guests, mirror their wave of gestures on cue, and hide the fact that you are still alive.',
  raga:
    '5-night 3D psychological horror about your own sleepwalking body that knows everything you saw. Scramble items blindfolded by dusk and deduce the clues at dawn.',
  sketsa:
    'Sketch a suspect’s composite from witness clues by day. At night, the face comes hunting with only the eyes, ears, nose, and mouth you drew right.',
  'sketsa-versi-1':
    'Lightweight 2D edition of Sketsa built for older phones without WebGL. Includes full voice acting, 6 endings, touch and gamepad support, and its own save slot.',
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
    '3D midnight zoo horror inside Kalang Wildlife Park. Roam the enclosures to photograph 15 mutated beasts, fend them off with UV flashes, and recover 30 hidden archive tapes.',
  'jakarta-berdarah':
    '3D survival horror FPS set in Jakarta at 02:17 WIB. Push through infected districts, rescue survivors, ration ammo and decoys, and face the Outbreak Mother at Monas.',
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
