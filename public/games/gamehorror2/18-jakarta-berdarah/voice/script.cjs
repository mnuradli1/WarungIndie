// Compile the spoken script from the actual subtitles. Run offline.
const fs = require("node:fs"),
  path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file + ".js"), "utf8");
const cast = {
  RAKA: "Jakarta man, 32. Close warm baritone with slight grain. A composed older brother fighting to keep his breathing even.",
  SARI: "Jakarta woman, 26. Clear mid register with a slight airy catch, nurse speaking quietly to her older brother. Resolute under fear.",
  PILOT:
    "Indonesian man in his late forties. Clipped consonants, resonant low chest voice and precise measured instructions from a rescue pilot.",
  MIRA: "Jakarta woman around forty. An emergency doctor with a low alto, measured diction, restrained compassion and quiet fatigue.",
  BAYU: "Male Jakarta mechanic in his early forties. Textured, slightly nasal tenor with subtle Betawi inflection, plainspoken warmth.",
  RATIH:
    "Woman radio engineer, Jakarta, early thirties. Confident bright quick delivery, careful diction. A slight tremor when recalling her mother.",
  DINI: "Young adult woman from Jakarta. Bright light soprano with a tentative breath before speaking, getting braver as she speaks.",
  IWAN: "A male food stall owner in his thirties. A gentle Tegal inflection in conversational Indonesian, earthy middle register, unhurried vowel sounds.",
  YATI: "Jakarta woman, 58. Firm, dark rounded vowels, intimate and protective, worried for her family.",
  IBU: "A mother in her forties from Kampung Melayu. A soft velvety mezzo, speaking with a smile and affectionate familiarity.",
  DIMAS:
    "Soft youthful male voice, Jakarta. Light high tenor, short breath groups, speaking quietly while frightened, vulnerable and direct.",
  POSKO:
    "Field coordinator, Indonesian woman in her fifties. Low steady voice, brief urgent phrasing and crisp syllables.",
  GURU: "Indonesian woman in her late thirties. Primary school teacher with a clear projecting voice that falters as she counts the pupils.",
  ARSIP:
    "Male Indonesian hospital researcher in his sixties. Slightly dry high baritone, clinical and slow, unable to hide a sense of dread.",
};
const locals = ["DINI", "IWAN", "YATI"],
  contacts = ["BAYU", "MIRA", "RATIH"];
const bark = {
  low: "Darahnya nggak berhenti.",
  empty: "Kosong! Ganti senjata!",
  breath: "Pelan, Rak. Tarik napas.",
  lamp: "Senter mati.",
  chase: "Lari! Jangan nengok!",
  clear: "Aman.",
  lost: "Sinyal putus.",
  evac: "Amankan tiga sampel.",
  arrive: "Semua sampel sudah masuk! Kita berangkat!",
  wave: "Gelombang baru!",
  rear: "Jangan biarkan mereka mengepungmu!",
  surge: "Waspada!",
  final: "Tahan posisi!",
};
function spoken(s) {
  return s
    .replace(/\bHI\b/g, "Ha I")
    .replace(/\bIGD\b/g, "I Ge De")
    .replace(/\bHP\b/g, "Ha Pe")
    .replace(/\b17\b/g, "tujuh belas")
    .replace(/\b15\b/g, "lima belas")
    .replace(/\b31\b/g, "tiga puluh satu")
    .replace(/\b32\b/g, "tiga puluh dua")
    .replace(/\b12\b/g, "dua belas")
    .replace(/\b2\b/g, "dua")
    .replace(/\b02\.10\b/g, "dua lewat sepuluh")
    .replace(/\bJANGAN BALAS\b/g, "Jangan balas")
    .replace(/\bPANGGIL\b/g, "Panggil");
}
function compile() {
  const script = {};
  function add(id, role, text) {
    if (!cast[role] || !text?.trim() || script[id])
      throw Error("Invalid script line " + id + " / " + role);
    script[id] = { role, text: text.trim(), spoken: spoken(text.trim()) };
  }
  const keys = JSON.parse(
    read("dialogue")
      .match(/const voiceKeys\s*=\s*(\{[\s\S]*?\});/)[1]
      .replace(/,\s*}/, "}"),
  );
  const main = require("./build.cjs").cues();
  for (const { id, role, words } of Object.values(main)) {
    if (keys[words] !== id) throw Error("Check subtitle " + words);
    if (!script[id])
      add(
        id,
        { "ARSIP 01": "ARSIP", "93 FM": "SARI", INDUK: "SARI", PENJERIT: "RAKA" }[role] || role,
        words,
      );
  }
  const roles = {
    studio: "SARI",
    tape: "IBU",
    teacher: "GURU",
    post: "POSKO",
    echo: "SARI",
    family: "DINI",
    memory1: "RAKA",
    memory2: "RAKA",
    memory3: "SARI",
    "wait-mira": "MIRA",
    "wait-ratih": "RATIH",
    "mira-alert": "MIRA",
    "ratih-alert": "RATIH",
    "ratih-dual": "RATIH",
  };
  for (const [text, id] of Object.entries(keys)) {
    if (script[id]) continue;
    add(
      id,
      roles[id] ||
        (/^side/.test(id)
          ? contacts[+id[4] - 1]
          : /^npc/.test(id)
            ? locals[+id[3] - 1]
            : /^(death|alert)/.test(id)
              ? "POSKO"
              : null),
      text,
    );
  }
  const side = read("expedition"),
    memory = read("memori"),
    story = read("campaign");
  const quotes = (str) => Array.from(str.matchAll(/"([^"\n]+)"/g), (m) => m[1]);
  const block = (src, key) => quotes(src.split("const " + key + " = [")[1].split("];")[0]);
  const interview = quotes(side.split("function question(i)")[1].split("dialog(")[0]);
  const records = block(memory, "recovered");
  const names = ["Dini", "Iwan", "Bu Yati"];
  locals.forEach((role, i) => {
    add("ask" + i, "RAKA", interview[i * 2]);
    add("reply" + i, contacts[i], interview[i * 2 + 1]);
    add("wound" + i, role, memory.match(/<p>“([^”]+)”/)[1]);
    add("record" + i, i === 1 ? "DIMAS" : "RAKA", records[i * 2 + 1]);
  });
  for (const [key, prefix, count] of [
    ["voices", "trace", 12],
    ["finds", "find", 8],
  ]) {
    const lines = block(side, key);
    if (lines.length !== count) throw Error(key);
    lines.forEach((s, i) => add(prefix + i, "RAKA", s));
  }
  const tape = Array.from(side.split("function locker(")[1].matchAll(/<p>([^<]+)<\/p>/g), (m) => m[1]);
  add("tape-intro", "RAKA", tape[0]);
  add("tape-outro", "RAKA", tape[2]);
  const [dual, mother, convoy, lab] = quotes(
    story.split("function ending()")[1].split("const bossName")[0],
  );
  add("end-dual", "RAKA", dual);
  add("end-mother", "RAKA", mother);
  add("end-convoy", "RAKA", convoy);
  add("end-lab", "RAKA", lab.split("“")[0]);
  add("end-dimas", "DIMAS", lab.split("“")[1].split("”")[0]);
  const secret = quotes(memory.split("const lastSignal")[1])[0].split(
    "“" + script["film-13"].text + "”",
  );
  add("end-secret-a", "RAKA", secret[0]);
  add("end-secret-b", "RAKA", secret[1]);
  for (let i = 1; i <= 7; i++)
    add(
      "absent" + i,
      "RAKA",
      "Di tenda, kursi kosong itu masih bertuliskan " +
        names.filter((_, j) => i & (1 << j)).join(", ") +
        ".",
    );
  const districts = block(read("distrik").split("].map(")[0], "districtSites");
  for (let i = 0; i < districts.length; i += 5) add("site-" + districts[i], "POSKO", districts[i + 4]);
  for (const [id, text] of Object.entries(bark))
    add(id, ["evac", "arrive", "wave", "rear", "surge", "final"].includes(id) ? "PILOT" : "RAKA", text);
  return script;
}
module.exports = { compile, cast, bark };
if (require.main === module) {
  const script = compile(),
    lines = Object.values(script);
  fs.writeFileSync(path.join(__dirname, "script.json"), JSON.stringify(script, null, 2) + "\n");
  console.log(
    lines.length,
    "lines,",
    new Set(lines.map((l) => l.role)).size,
    "voices,",
    lines.reduce((s, l) => s + l.spoken.length, 0),
    "characters",
  );
}
