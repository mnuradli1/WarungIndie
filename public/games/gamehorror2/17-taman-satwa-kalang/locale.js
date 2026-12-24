"use strict";
// Keep clues, location signage and field recordings in their original language.
const english17 = new Map(
  `Isi A|Fill A
Isi B|Fill B
Buang A|Empty A
Buang B|Empty B
Mulai|Start
Ulang|Reset
Ekspedisi|Expedition
Cerita|Story
Mode lain|Other modes
Simpanan|Save slots
Galeri|Gallery
Cara main|How to play
Prestasi|Achievements
Pengaturan|Settings
Gerakan tenang|Reduce motion
Sudut pandang|Field of view
Normal • Lebar • Minimal|Normal • Wide • Minimal
Grafis|Graphics
Hening|Mute
Musik|Music
Kepekaan kamera|Sensitivity
Potato dan Low menghemat daya. Medium dan High memakai bayangan dinamis.|Potato and Low save power. Medium and High use dynamic shadows.
Redam goyangan kamera, hilangkan petir dan gerakan kamera sinematik.|Reduce head bob, lightning and cinematic motion.
Musik eksplorasi dan pengejaran.|Exploration and chase music.
Matikan semua suara.|Mute all audio.
Atur kecepatan mouse atau geser layar.|Adjust mouse and swipe speed.
Kembali|Back
Semua satwa sudah masuk kandang.|All the animals are locked away.
Kenapa masih ada yang berjalan di luar?|Then what's walking out there?
Ratri sudah pulang. Siapa yang masih mengetuk?|Ratri is home. Who's still knocking?
Kau sudah keluar. Kenapa gerbangnya terkunci dari luar?|You got out. Why is the gate locked from outside?
Peringatan|Warning
Suara mendadak, kilatan cahaya & jumpscare|Sudden sounds, flashes and jump scares
Divisi penjaga|Keeper division
Lewati|Skip
Mulai baru|Start over
Mulai cerita|Start story
Mulai shift baru?|Start a new shift?
Progres shift lama dan foto akan diganti. Koleksi akhir dan prestasi tetap tersimpan.|This will replace the current shift and photos. Endings and achievements are kept.
Lanjutkan|Resume
Lanjut|Continue
Menu utama|Main menu
Pilih shift|Choose shift
Klasik|Classic
Teknisi|Technician
Shift teknisi|Technician shift
Jeda|Pause
Shift ditunda|Shift paused
Buku piket|Logbook
Buku penjaga|Keeper guide
Shift malam|Night shift
Tas penjaga|Keeper kit
Peta|Map
Buku|Log
Foto|Photo
Tas|Bag
Lari|Run
Aksi|Use
Napas|Breath
Tahan napas|Hold breath
Luruskan|Recenter
Tutup peta|Close map
Taman|Park
Utara|North
Timur|East
Selatan|South
Barat|West
Semua|All
Bab|Chapter
Kampanye|Campaign
Malam|Night
Prolog|Prologue
Misi|Missions
Arsip|Archive
Catatan|Notes
Bestiarium|Bestiary
Lacak|Track
Kaset|Tape
Permainan|Game
Peralatan lapangan|Field tools
Peralatan|Gear
Taktik|Tactics
Regu|Squad
Senter|Torch
Perban|Bandage
Suar|Flare
Termal|Thermal
Botol|Bottle
Merunduk|Crouch
Merangkak|Crawl
Berdiri|Stand
Barikade|Barricade
Kiri|Left
Tengah|Center
Kanan|Right
Genset|Generator
Putus|Disconnect
Sambungan langsung|Live feed
Merunduk untuk meredam langkah. Botol memancing pemburu. Barikade menghentikan pengejar pertama. Kamera dan termal menguras baterai.|Crouch to soften your footsteps. Bottles lure hunters. A barricade stops one pursuer. CCTV and thermal drain your battery.
Genset memasok lampu dan mempercepat pemulihan mental di satu sektor.|The generator powers lights and restores composure in one sector.
Alihkan daya ke lampu sektor pilihan.|Route power to one sector.
Waktu terus berjalan. Tekan E atau PUTUS untuk kembali. Kamera terputus otomatis saat ada bahaya.|Time keeps running. Press E or DISCONNECT to return. The feed cuts when danger approaches.
Matikan senter agar baterai terisi. Peti bertanda + hijau berisi baterai, perban dan suar. Sorot UV tetap berfungsi saat baterai habis.|Turn off the torch to recharge. Green + crates hold batteries, bandages and flares. UV works on an empty battery.
Suar mengalihkan pemburu dan mutan darat selama 9 detik. Hindari jalurnya. Di loker, tahan napas untuk memutus jejak lebih cepat.|Flares distract hunters and ground mutants for 9 seconds. Stay out of their way. Hold your breath in lockers to lose your trail.
Masuki 6 kandang pilihan. Cari terminal kuning di tengah.|Enter any six enclosures. Find the yellow terminal in each.
Gerbang selatan|South gate
Pintu|Entrance
Kandang aman|Secured
Cari pintu hijau|Find green gate
Kandang|Enclosure
Aman|Safe
Isolasi mutan|Contain mutant
Isolasi|Containment
Lumpuh|Stunned
Berembun|Misty
Ke gerbang selatan|South gate
Kartu di karantina|Get keycard
Relai aktif|Relays online
Sembunyi|Hide
Ambil perbekalan|Take supplies
Ambil kartu|Take card
Buka gerbang|Open gate
UV siap|UV ready
Cari cincin emas|Gold ring
Bidik mata putih|Aim at white eye
Karcis terakhir|Last ticket
Pagar rusa|Deer fence
Bel kebakaran|Fire alarm
Rawat satwa|Care for animal
Bantu petugas|Help keeper
Peti pakan|Feed crate
Palung kosong|Empty trough
Gelang biru|Blue bracelet
Gelang kuning|Yellow bracelet
Kunci lab|Lab key
Pintu lab|Lab entrance
Sekering barat|West fuse
Sekering peron|Platform fuse
Sekering pompa|Pump fuse
Coba lagi|Retry
Main lagi|Play again
Taman sebelum kebakaran. Tujuh malam setelahnya. Dan satu malam yang dicoret dari buku piket.|The park before the fire. Seven nights after it. One night crossed out of the logbook.
Ikuti penanda emas. Pilihanmu memengaruhi persediaan, pemburu, dan epilog. Progres otomatis tersimpan di slot|Follow gold markers. Choices affect supplies, hunters and the epilogue. Autosave slot
Buka Buku untuk meninjau rute.|Open Log to review the route.
Dua karcis, satu untukmu. Temui Ratri di pagar rusa.|Two tickets. One is yours. Meet Ratri at the deer fence.
Asap dari rumah pompa. Tekan bel merah di persimpangan!|Smoke at the pump house. Ring the red bell at the crossroads!
Geser layar untuk melihat.|Swipe to look.
Dorong stik melewati batas atas untuk lari. Tekan AKSI untuk berinteraksi.|Push the stick all the way up to run. Tap USE to interact.
Pilih satu misi untuk mengikuti arah dan jarak garis lurus. Gunakan peta untuk mencari jalan memutar.|Choose a mission for a straight-line bearing. Use the map to find a path.
Amankan satu kandang.|Secure one enclosure.
Buka sepuluh lokasi di timur untuk menemukan bab tersembunyi.|Complete all ten eastern sites for the hidden chapter.`
    .split("\n")
    .map((l) => l.split("|")),
);
[
  [
    "In the daylight beneath the clock, Ratri hands you two tickets. You smell burning wire by the deer fence.",
    "We're the last visitors. Keep this ticket.",
  ],
  [
    "The lights fail. Follow the radio's closing orders. Enter a green gate, use UV on the mutant and activate the terminal.",
    "Fifteen voices answer the closing call.",
  ],
  [
    "Two feeding pens stand open. Blood draws the pack into the street. Find the feed crate and choose who eats.",
    "One ration left for two enclosures.",
  ],
  [
    "Two school bracelets have turned up in the eastern passage. Follow the trail of the missing class.",
    "One name appears twice on the register.",
  ],
  [
    "The ranger's key unlocks the lab. Recover Ratri's tape and listen to the end.",
    "Please don't read this patient's name.",
  ],
  [
    "A northern fuse blew. Restore three emergency circuits. Two need power from the habitats.",
    "No power. Just the torch.",
  ],
  [
    "Collect three assigned tapes, restore six relays and take the quarantine card. Meet the Operator east of the lab.",
    "If you're 017, who's wearing your uniform?",
  ],
  [
    "Take the card to the south gate or enter Sector Zero. Choose who remembers tonight.",
    "An extermination permit is printed on the back.",
  ],
  [
    "Before the fire, Ratri hid two things in Sector Zero. Reunite them before returning to the gate.",
    "Someone scratched a date off this ticket.",
  ],
].forEach(([brief, line], i) => {
  english17.set(chapters[i][2], brief);
  english17.set(chapters[i][4], line);
});
const lookup17 = new Map([...english17].map(([s, v]) => [s.toLowerCase(), v]));
const rx17 = new RegExp(
  "(?<![a-z])(" +
    [...english17.keys()]
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")(?![a-z])",
  "gi",
);
const original17 = new WeakMap();
function localize17(root) {
  if (root.nodeType === 3) {
    const state = original17.get(root);
    if (config.lang !== "en") {
      if (state && root.data === state.to) root.data = state.from;
      original17.delete(root);
      return;
    }
    if (state && state.to === root.data) return;
    const from = root.data;
    if (!from.trim()) return;
    const to = from.replace(rx17, (s) => {
      const word = lookup17.get(s.toLowerCase()) || s;
      return s === s.toUpperCase() ? word.toUpperCase() : word;
    });
    if (to !== from) {
      original17.set(root, { from, to });
      root.data = to;
    }
  } else if (
    root.nodeType === 1 &&
    !["SCRIPT", "STYLE", "CANVAS"].includes(root.tagName)
  )
    for (const n of root.childNodes) localize17(n);
}
const observer17 = new MutationObserver((records) => {
  for (let m of records) for (let n of m.addedNodes) localize17(n);
});
window.refreshLanguage = () => {
  observer17.disconnect();
  localize17(document.body);
  if (config.lang === "en")
    observer17.observe(document.body, { childList: true, subtree: true });
};

const puzzleText17 = [
  "Follow prints 1 to 6. Correct prints disappear.",
  "Memorize the four symbols. Press START and repeat in order.",
  "Choose weights totaling exactly 22 kg.",
  "A holds 5 L, B holds 3 L. Leave exactly 4 L in A.",
  "Move every ring to C. Pick a source and destination. Move only the top (rightmost) ring onto a larger ring or empty pole.",
  "Mirror the prints. Enter them in reverse order.",
  "Start at ● and visit each tile once, horizontally or vertically. Finish at ◆.",
  "Sort by height from shortest to tallest. Each button swaps adjacent posts.",
  "Take 1–3 bamboo sticks each turn. Take the last stick to win.",
  "Swap the frog groups. Move one space forward or jump one frog into the empty space.",
  "Tap to cycle each lens color. Match the code below.",
  "B is immediately after D. C is last. A is before D. Order the pack.",
  "Slide tiles into numerical order. The empty tile belongs at bottom right.",
  "Extinguish every node. Each tap flips the node and its horizontal and vertical neighbors.",
  "Match card pairs. Unmatched cards turn over on your next move.",
];
