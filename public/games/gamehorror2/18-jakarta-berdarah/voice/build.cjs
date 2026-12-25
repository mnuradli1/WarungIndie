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
      if (!words || words.length < 10 || words === "Sendirian, Mas.") continue;
      if (!ids.has(words)) ids.set(words, prefix + "-" + String(++i).padStart(2, "0"));
      lines[line] = { id: ids.get(words), role, words };
    }
  }
  return lines;
}
function embedDialogue() {
  const file = fs.readFileSync(path.join(__dirname, "bank.js"), "utf8");
  const bank = JSON.parse(
    file
      .slice(file.indexOf("const soundBank=") + 16)
      .trim()
      .replace(/;$/, ""),
  );
  const script = fs.readFileSync(path.join(__dirname, "../dialogue.js"), "utf8");
  const entries = JSON.parse(
    script.match(/const voiceKeys\s*=\s*(\{[\s\S]*?\});/)[1].replace(/,\s*}/, "}"),
  );
  for (const [line, { id, words }] of Object.entries(cues())) {
    if (bank[id] && entries[words] !== id) throw Error("Dialogue key mismatch: " + line);
    const f = path.join(__dirname, id + ".mp3");
    if (fs.existsSync(f)) bank[id] = [fs.readFileSync(f).toString("base64"), bank[id]?.[1] || 0];
  }
  for (const [id, [data, duration]] of Object.entries(bank)) {
    if (!data || duration <= 0) throw Error("Invalid audio: " + id);
  }
  return bank;
}
if (require.main === module)
  fs.writeFileSync(path.join(__dirname, "dialogue.json"), JSON.stringify(cues(), null, 2) + "\n");
module.exports = embedDialogue;
module.exports.cues = cues;
