// Collect dialogue cues without evaluating the game or contacting an audio service.
const fs = require("node:fs"),
  path = require("node:path");
function cues() {
  const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const lines = {},
    ids = new Map();
  for (const [file, prefix] of [
    ["cinema.js", "film"],
    ["campaign.js", "radio"],
    ["escape.js", "relay"],
  ]) {
    let i = 0;
    const body = read(file);
    const pattern =
      file === "cinema.js"
        ? /"([^"\n]*“[^"\n]*”|Tujuh menit sejak jaringan telepon Jakarta mati\.|Di radio, hanya hujan\.|Dimas masih menunggu jawaban\.|Dua ketuk lagi\. Kali ini dari bawah lantai heli\.)"/g
        : /"([A-Z0-9 .]+ · [^"\n]*)"/g;
    for (const [, line] of body.matchAll(pattern)) {
      const [role, words] = line.includes(" · ")
        ? line.split(" · ")
        : line.includes("“")
          ? [line.split("“")[0].trim(), line.split("“")[1].slice(0, -1)]
          : ["RAKA", line];
      if (!words || words.length < 10) continue;
      if (!ids.has(words)) ids.set(words, prefix + "-" + String(++i).padStart(2, "0"));
      lines[line] = { id: ids.get(words), role, words };
    }
  }
  return lines;
}
function embedDialogue() {
  const out = {};
  for (const [line, { id }] of Object.entries(cues())) {
    const file = path.join(__dirname, id + ".mp3");
    if (fs.existsSync(file)) out[line] = fs.readFileSync(file).toString("base64");
  }
  return JSON.stringify(out);
}
if (require.main === module)
  fs.writeFileSync(path.join(__dirname, "dialogue.json"), JSON.stringify(cues(), null, 2) + "\n");
module.exports = embedDialogue;
